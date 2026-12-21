#!/usr/bin/env node
// Edit the encrypted exhibit and its back rooms without committing their plaintext.
//
//   node tools/seal.mjs open  [file]       decrypt index.html's payload into file (default exhibit.html)
//   node tools/seal.mjs seal  [file]       encrypt file back into index.html with a fresh salt and IV
//   node tools/seal.mjs check              confirm a phrase unlocks index.html
//   node tools/seal.mjs open-room [file]   decrypt a back room into file (default rooms/<phrase>.html)
//   node tools/seal.mjs seal-room [file]   encrypt file as the back room for a room phrase
//   node tools/seal.mjs remove-room        take the room for a room phrase out of index.html
//   node tools/seal.mjs rehash             re-key how room phrases are recognized (EXHIBIT_ROOMS)
//
// The phrase comes from EXHIBIT_PHRASE or a hidden prompt, and is normalized exactly as the
// page does it: uppercase, letters only. `seal` refuses a phrase that doesn't unlock the current
// payload, so a typo can't silently lock the team out; pass --new-phrase to change it on purpose.
// A room phrase (EXHIBIT_ROOM, or the older EXHIBIT_DECOY) is a near-miss that opens a bonus
// room instead of the exhibit; each room is sealed under its own phrase. `seal-room` replaces
// the room for a phrase it already knows, and adds a room only with --new, so a typo can't
// quietly create a stray one.
//
// Everything is compressed (raw DEFLATE) before it's encrypted, which shrinks the page by about
// two thirds of the sealed text; a compressed box is marked z: 1. Boxes sealed before that
// (no z) still open.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.join(ROOT, 'index.html');
const LINE = /^const P = (\{.*\});$/m;
const { subtle } = globalThis.crypto;
const enc = new TextEncoder();

const normalize = s => s.toUpperCase().replace(/[^A-Z]/g, '');
// The rooms: [{hash, id, salt, iv, ct}]. Older pages kept one room as {decoy, room}.
// id names the room for the page's tally of rooms found. It comes from the room's file
// name, so a room sealed from one file under two phrases counts as one room, and editing
// a room doesn't reset anyone's progress.
const roomsOf = P => P.rooms ?? (P.decoy && P.room ? [{ hash: P.decoy, ...P.room }] : []);
const withRooms = (P, rooms) => { const { decoy, room, rooms: _, ...rest } = P; return { ...rest, rooms }; };
const b64 = buf => Buffer.from(buf).toString('base64');
const unb64 = s => new Uint8Array(Buffer.from(s, 'base64'));
const roomId = async file => (await sha256(`room:${path.basename(file, '.html')}`)).slice(0, 12);
const sha256 = async s => Buffer.from(await subtle.digest('SHA-256', enc.encode(s))).toString('hex');
// How the page recognizes a room's phrase (and the vault key): PBKDF2 salted with P.lookup, as
// slow to guess as the rooms' own encryption. Pages from before P.lookup used plain SHA-256;
// `rehash` moves one over.
async function lookupHash(P, phrase) {
  if (!P.lookup) return sha256(phrase);
  const base = await subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'PBKDF2', salt: unb64(P.lookup), iterations: P.iter, hash: 'SHA-256' }, base, 256);
  return Buffer.from(bits).toString('hex');
}
const freshSalt = () => b64(crypto.getRandomValues(new Uint8Array(16)));

async function deriveKey(phrase, salt, iter, usage) {
  const base = await subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, [usage]);
}

async function decrypt(P, phrase) {
  const key = await deriveKey(phrase, unb64(P.salt), P.iter, 'decrypt');
  let bytes;
  try {
    bytes = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(P.iv) }, key, unb64(P.ct)));
  } catch {
    return null;
  }
  return new TextDecoder().decode(P.z ? inflateRawSync(bytes) : bytes);
}

async function encrypt(plaintext, phrase, iter) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(phrase, salt, iter, 'encrypt');
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, deflateRawSync(enc.encode(plaintext), { level: 9 }));
  return { salt: b64(salt), iv: b64(iv), ct: b64(ct), z: 1 };
}

function promptHidden(question) {
  const { stdin, stderr } = process;
  if (!stdin.isTTY) throw new Error('No terminal for a prompt: set EXHIBIT_PHRASE instead.');
  return new Promise(resolve => {
    stderr.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    stdin.resume();
    let s = '';
    const finish = () => { stdin.off('data', onData); stdin.setRawMode(false); stdin.pause(); stderr.write('\n'); };
    const onData = chunk => {
      for (const c of chunk) {
        if (c === '\u0003') { finish(); process.exit(130); }
        if (c === '\r' || c === '\n') { finish(); return resolve(s); }
        s = (c === '\u007f' || c === '\b') ? s.slice(0, -1) : s + c;
      }
    };
    stdin.on('data', onData);
  });
}

async function askPhrase(label, envName) {
  const raw = process.env[envName] ?? await promptHidden(`${label}: `);
  const phrase = normalize(raw);
  if (!phrase) throw new Error(`${label} has no letters in it.`);
  return phrase;
}

function warnIfTracked(file) {
  try {
    execFileSync('git', ['check-ignore', '-q', file], { cwd: ROOT });
  } catch {
    console.error(`Warning: ${path.relative(ROOT, file)} is not git-ignored. The repo is public: never commit the plaintext.`);
  }
}

async function sealBox(plaintext, phrase, iter) {
  const box = await encrypt(plaintext, phrase, iter);
  if (await decrypt({ ...box, iter }, phrase) !== plaintext) throw new Error('Round-trip check failed; index.html was not changed.');
  return box;
}

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter(a => a.startsWith('--')));
  const [cmd = 'help', fileArg] = args.filter(a => !a.startsWith('--'));
  const file = path.resolve(fileArg ?? path.join(ROOT, 'exhibit.html'));
  const save = next => writeFile(PAGE, page.replace(LINE, () => `const P = ${JSON.stringify(next)};`));

  const page = await readFile(PAGE, 'utf8');
  const m = page.match(LINE);
  if (!m) throw new Error('Could not find the `const P = {...};` line in index.html.');
  const P = JSON.parse(m[1]);
  const rooms = roomsOf(P);
  if (!P.lookup && !rooms.length) P.lookup = freshSalt();  // a page with no rooms yet starts slow

  if (cmd === 'rehash') {
    // Re-key how every room's phrase is recognized, under a fresh lookup salt. It needs every
    // room phrase (EXHIBIT_ROOMS, comma-separated), so no room is left unrecognizable.
    const phrases = (process.env.EXHIBIT_ROOMS ?? '').split(',').map(normalize).filter(Boolean);
    if (!phrases.length) throw new Error('Set EXHIBIT_ROOMS to every room phrase, comma-separated.');
    const next = { ...P, lookup: freshSalt() }, hashes = new Map();  // room index -> new hash
    for (const phrase of phrases) {
      const old = await lookupHash(P, phrase), i = rooms.findIndex(r => r.hash === old);
      if (i < 0) throw new Error(`No room opens with ${phrase}; index.html was not changed.`);
      hashes.set(i, await lookupHash(next, phrase));
    }
    const missing = rooms.length - hashes.size;
    if (missing) throw new Error(`${missing} room phrase${missing === 1 ? ' is' : 's are'} missing from EXHIBIT_ROOMS; index.html was not changed.`);
    await save(withRooms(next, rooms.map((r, i) => ({ ...r, hash: hashes.get(i) }))));
    return console.log(`Rehashed all ${rooms.length} room phrases under a fresh lookup salt. Run check, then commit index.html only.`);
  }

  if (cmd === 'check' || cmd === 'open') {
    const phrase = await askPhrase('Phrase', 'EXHIBIT_PHRASE');
    const hash = await lookupHash(P, phrase);
    if (rooms.some(r => r.hash === hash)) throw new Error('That is a room phrase, not the real one.');
    const pt = await decrypt(P, phrase);
    if (pt === null) throw new Error('That phrase does not unlock index.html.');
    if (cmd === 'check') {
      const n = rooms.length;
      return console.log(`OK: the phrase unlocks index.html (${pt.length} characters of exhibit). ` +
        `${n || 'No'} back room${n === 1 ? ' is' : 's are'} sealed.`);
    }
    warnIfTracked(file);
    await writeFile(file, pt);
    return console.log(`Wrote ${path.relative(process.cwd(), file)}. Edit it, then run: node tools/seal.mjs seal`);
  }

  if (cmd === 'seal') {
    const plaintext = await readFile(file, 'utf8');
    warnIfTracked(file);
    let phrase;
    if (flags.has('--new-phrase')) {
      phrase = await askPhrase('New phrase', 'EXHIBIT_PHRASE');
      if (!process.env.EXHIBIT_PHRASE && normalize(await promptHidden('Again: ')) !== phrase) throw new Error('The phrases do not match.');
    } else {
      phrase = await askPhrase('Phrase', 'EXHIBIT_PHRASE');
      if (await decrypt(P, phrase) === null) {
        throw new Error('That phrase does not unlock the current index.html. Check it, or pass --new-phrase to change it.');
      }
    }
    const hash = await lookupHash(P, phrase);
    if (rooms.some(r => r.hash === hash)) throw new Error('That is a room phrase; the exhibit would never open.');

    const { z: _z, ...unsealed } = P;
    await save(withRooms({ ...unsealed, ...(await sealBox(plaintext, phrase, P.iter)) }, rooms));
    return console.log(`Sealed ${path.relative(process.cwd(), file)} into index.html. Review with git diff, then commit index.html only.`);
  }

  if (cmd === 'open-room' || cmd === 'seal-room' || cmd === 'remove-room') {
    const adding = cmd === 'seal-room' && flags.has('--new');
    const phrase = await askPhrase(adding ? 'New room phrase' : 'Room phrase', process.env.EXHIBIT_ROOM ? 'EXHIBIT_ROOM' : 'EXHIBIT_DECOY');
    if (await decrypt(P, phrase) !== null) throw new Error('That is the real phrase; it has to open the exhibit, not a room.');
    const hash = await lookupHash(P, phrase), at = rooms.findIndex(r => r.hash === hash);
    if (at < 0 && !adding) {
      throw new Error(`No room opens with that phrase (${rooms.length} sealed).` +
        (cmd === 'seal-room' ? ' To add a room under it, pass --new.' : ''));
    }
    const file = path.resolve(fileArg ?? path.join(ROOT, 'rooms', `${phrase.toLowerCase()}.html`));
    const shown = path.relative(process.cwd(), file);

    if (cmd === 'remove-room') {
      await save(withRooms(P, rooms.filter((_, i) => i !== at)));
      return console.log(`Removed that room; ${rooms.length - 1} left. Review with git diff, then commit index.html only.`);
    }

    if (cmd === 'open-room') {
      const pt = await decrypt({ ...rooms[at], iter: P.iter }, phrase);
      if (pt === null) throw new Error('The room does not open with that phrase.');
      warnIfTracked(file);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, pt);
      return console.log(`Wrote ${shown}. Edit it, then run: node tools/seal.mjs seal-room`);
    }

    const plaintext = await readFile(file, 'utf8').catch(() => {
      throw new Error(`No ${shown} to seal. Start from one of the examples in tools/rooms/, e.g.\n` +
        `  mkdir -p rooms && cp tools/rooms/storage.example.html ${shown}`);
    });
    warnIfTracked(file);
    // --uncounted marks a room the page leaves out of its tally of rooms to find (the vault,
    // which opens once its key has been filled in). A replaced room keeps the mark.
    const uncounted = flags.has('--uncounted') || rooms[at]?.uncounted;
    // --gate=<name> marks a room the page opens only its own way, never from a phrase typed at
    // the lock screen: gate=radio (tuned in on the radio), gate=stars (the thirteenth sign,
    // named while it's in the sky) gate=lights (a door in a dark room, once its lights are
    // on) or gate=uv (by name, once every blacklight mark has been seen). A replaced room keeps its gate.
    const gate = [...flags].find(f => f.startsWith('--gate='))?.slice(7) || rooms[at]?.gate;
    const room = { hash, id: await roomId(file), ...(uncounted ? { uncounted: true } : {}), ...(gate ? { gate } : {}), ...(await sealBox(plaintext, phrase, P.iter)) };
    const next = at < 0 ? [...rooms, room] : rooms.map((r, i) => i === at ? room : r);
    await save(withRooms(P, next));
    return console.log(`Sealed ${shown} as ${at < 0 ? 'a new' : 'the'} back room (${next.length} in all). ` +
      'Review with git diff, then commit index.html only.');
  }

  console.log(`Usage:
  node tools/seal.mjs open  [file]       decrypt index.html into file (default exhibit.html)
  node tools/seal.mjs seal  [file]       encrypt file back into index.html
  node tools/seal.mjs check              confirm a phrase unlocks index.html
  node tools/seal.mjs open-room [file]   decrypt a back room into file (default rooms/<phrase>.html)
  node tools/seal.mjs seal-room [file]   encrypt file as the back room for a room phrase
  node tools/seal.mjs remove-room        take a back room out of index.html
  node tools/seal.mjs rehash             re-key how room phrases are recognized (needs EXHIBIT_ROOMS)
Options: --new-phrase (seal: use a different phrase), --new (seal-room: add a room under a new phrase),
         --uncounted (seal-room: leave the room out of the page's tally of rooms to find)
         --gate=radio|stars|lights|uv (seal-room: the room opens only from the radio, the sky, a
           door in a dark room, or once every blacklight mark is found)
Env:     EXHIBIT_PHRASE, EXHIBIT_ROOM (skip the prompts; EXHIBIT_DECOY still works for EXHIBIT_ROOM),
         EXHIBIT_ROOMS (rehash: every room phrase, comma-separated)`);
}

main().catch(err => { console.error(err.message); process.exit(1); });
