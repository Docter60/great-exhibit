# The Great Exhibit

A one-page holiday puzzle, live at **https://docter60.github.io/great-exhibit/**.

Visitors see a lock screen. The exhibit opens only when someone enters the full passphrase. Each holder of a key has one piece of it, so the team has to put the pieces together.

## How it works

`index.html` is the whole site: no build step, no dependencies. The exhibit itself is stored in the page only as ciphertext (the `const P = {...}` line). The browser derives a key from the phrase (PBKDF2-SHA-256) and decrypts the exhibit (AES-256-GCM). Nothing is checked on a server, so the plaintext never needs to exist anywhere public.

The Earth in the orbit is the real Earth right now, as seen from straight above Middle River, Maryland, with north up: lit where it's day and dark where it's night, with the sun's real position for the date and time (so in winter the north is in shadow even at noon). On the night side the lights of real cities come on through dusk: North America fills the middle, with Europe and West Africa on the right-hand edge and South America at the bottom. The NEM dish sits over the lights, which are dimmed in a soft oval behind it, with a pale edge and a soft dark halo so the logo stays clear. It's redrawn every minute.

The line above the title counts down to opening day, mission-control style (`T−5d 07:00:56`). On Christmas Day it reads **Now open · Merry Christmas** and it snows on the lock screen. From then on it says **Now open**, and after Twelfth Night (from January 7) **Season over · Open for latecomers**; everything still opens.

Every so often something drifts across the lock screen behind everything else: a present, candy cane, bauble, tree, star, snowflake, gingerbread person, stocking or bell, a glowing vacuum tube, a beetle-shaped soldering kit like the WeevilEye from the workshop, and now and then one of two pups (one in a space helmet, one flying a sleigh). Every 18 to 40 seconds a burst of long silver tinsel strands sprays in from one side, each one a jointed rope of short segments that flexes at the joints, catching the light as it turns, while it streams straight across until it leaves the screen.

Flybys can be caught: click one and it spins away in a burst of sparkles with a little bell. Catching both pups sends them past together in a pup parade, and catching every kind sets off a tinsel shower. Once the vault is open, something from it turns up now and then among the flybys; catching it gets a cheer, but it isn't counted or saved. Its name comes from the vault key the visitor typed, so the key isn't spelled out in the source. The classic arcade cheat code (up, up, down, down, left, right, left, right, B, A) sends every flyby caught so far past at once.

Once something has been found, a counter in the corner of the lock screen shows rooms found (the exhibit and each back room) and flybys caught, e.g. `Rooms 3/7 · Caught 5/16`. Clicking it opens **Your finds**: each room found, with its name and the phrase that opened it, and the rest left as undiscovered; and the 16 flybys, pictured once caught and as plain gray boxes until then. Clicking a found room closes the log, enters its phrase and sends it, so the transmission plays and the room opens. Progress is saved in that browser only, and **Start over** clears it. **Copy my finds** copies the counts (rooms, flybys, stars and the vault) and the site's link, for bragging in the team chat; it never includes a phrase. A room sealed from one file under two phrases counts once: `seal-room` gives each room an id from its file name.

Each back room also hides a piece of the **vault key**: a letter or two set in bold capitals inside a word on one of its cards, with a small number beside it for the piece's place in the key. **Your finds** has a slot for every letter of the key, and visitors fill them in by hand (letters are saved as they go). When the slots spell the right phrase, the key turns and a final room, the vault, opens. The page checks the letters against the vault's stored hash (the same slow hash as the room phrases), so the phrase isn't in the source, and typing the vault's phrase at the lock screen doesn't work until the key has turned in the log. The vault has a certificate that takes a name, fills in the date and prints on its own. It isn't counted among the rooms.

The phrase is normalized before use: uppercase, letters only. `Red green-blue`, `REDGREENBLUE` and `red green blue` are the same phrase.

When a phrase is submitted, the title and form drop away and the view zooms in on the orbit. The phrase is then "sent" to the satellite by the NEM dish on the Earth: a faint beam links the two, and white signal packets travel up it. The satellite's beacon flashes the phrase in **Morse code**, exactly as typed (spaces become word gaps), sending a comms ripple as each letter's packet lands, while the dots and dashes appear under the zoomed view. A typical phrase takes about two and a half seconds; longer ones key faster, down to a limit. Then it shows the answer for two seconds (red for a wrong phrase, soft green for the right one, soft amber for a room phrase), sends it back down to the dish as a packet of the same colour, and goes dark. After a wrong phrase the view zooms back out and the form returns with the reply. The right phrase then plays a short **Telstar transmission**: static while the signal is acquired, a lock, then the picture tube collapses to reveal the exhibit. A click or any key skips it, and it's skipped entirely for visitors who prefer reduced motion.

A few seasonal phrases aren't misses at all: the beacon answers in icy blue, the form comes back with a reply, and something happens on the lock screen. They're left for visitors to find, and one of them gets its answer flashed back by the beacon.

The **radio** is in one of the back rooms: a 2-meter transceiver on a card, with a power switch, a dial, arrows that step 5 kHz (hold to speed up) and a signal meter. Switching it on also turns on sound everywhere: the Morse is keyed as audible tones and each answer gets its own little chord. Sound starts off and the choice is remembered in that browser; the **Radio** switch in the lobby's corner (a speaker icon on a phone) turns the same sound off and on. Away from a station there's only static. Tuning closer, the static thins, a station calling CQ comes through (its pitch falling as it comes into tune) and the meter climbs. Resting on the radio club's talk-in frequency (a card in another room gives it) patches through to ARCNEM's **ham shack**, a back room that opens only from the radio. Its card in **Your finds** shows the frequency, and clicking it tunes straight back in.

The stars behind the lock screen include one **zodiac constellation** at a time, drawn from real star positions and brightnesses, as seen from the ground. While a visitor is in a back room or the exhibit, the sky turns to another sign not named yet, picked at random. Typing the name of the constellation that's up (its Latin name or its English one) gets a purple answer; back in the lobby its stars connect, a simple figure of the sign appears in faint gold, and it acts itself out: water pours, the fish swim off, the ram charges, the scales tip, and so on. Then the sky moves on to another sign. Named signs go into a **Star chart** in **Your finds**, which appears once the first one is named; clicking a charted sign brings it up in the sky and plays its show again, then puts back the sign that was up. A sign that isn't up is just a miss. Once all twelve are charted, a thirteenth constellation comes up and stays until it's named, and naming it opens one more back room.

**Loose resistors** turn up in some of the back rooms, drawn on a card. Tapping one pockets it, and it goes into a **Parts bin** in **Your finds**. The workshop has a WeevilEye on its bench with one dead eye, a schematic and empty sockets. Visitors read the color bands, work out which part each socket needs (one is printed, one takes Ohm's law, two have to add up), put them in and press **Power on**. A wrong set lets out a little magic smoke, without saying which socket is wrong. The right set brings both eyes on, and they blink a room phrase in unhurried Morse, with extra-long gaps between letters and words, while the dots and dashes are written out underneath. The workshop's multimeter reads any resistor a visitor is carrying, a little off its marked value the way a real one measures, for anyone who'd rather not learn the color code. The word isn't in the page: it's sealed in the workshop room under a key made from the right values.

**A key tag**, torn into pieces, names one more room, a dark one: a flashlight circle follows the mouse or a finger, and keyboard focus brings it along too. Its breaker panel has lost its labels. Sticky notes about the panel are pinned up around the building and on the room's own walls; tapping one copies it to a **clipboard** that sits under the dark part of the room, with a tap-to-mark logic grid, and to **Your finds**. Worked out, the notes say which breaker is which, and the restart order inside the panel door says which ones go on, one at a time. Nothing is judged until the last one goes on, so flipping breakers to see what happens gives nothing away. A wrong order trips the main: a clunk, a moment of total dark, the building complaining upstairs and a cool-down before the reset. After a few trips a clamp meter turns up on the main, and after a few more, someone fills in a couple of squares of the grid. The right order brings the lights up, and what that reveals is sealed under the order itself.

Somewhere past that is a **blacklight**. Once it's been picked up, a switch in the corner of every room turns it on: the room dims to violet, a circle of light follows the pointer, a finger or keyboard focus, and marks in invisible ink glow where it passes. Some are jokes; the numbered ones are pieces of one last name, collected in Your finds, and after a few of them the log says which rooms the others are in. That last room opens only once every numbered mark has been seen. Finding it puts a gold seal on the vault's certificate. A note in it keeps track of what's still out there, and once there's nothing left, leaving it sets off a finale in the lobby (an aurora, every flyby at once, snow and tinsel).

The **Zoom in** and **Zoom to planet** buttons in the other corner take a closer look: the first gives the same view of the orbit that a sent phrase gets, and the second goes in until the Earth fills most of the screen, redrawn sharp at that size. The next click or key press anywhere brings the view back, without also pressing whatever is under it.

**Room phrases** are near-misses that open a bonus **back room** instead of the exhibit: outtakes and inside jokes, each sealed under its own phrase the same way the exhibit is sealed under the real one. The page stores only a hash of each room phrase to recognize it: PBKDF2-SHA-256 with the same iteration count as the exhibit, salted with `P.lookup`, so guessing a room phrase from the source is as slow as guessing at its sealed room. Until a visitor has found a back room, every third wrong phrase gets a reply that points at the rooms, since nothing else on the lock screen does. `tools/rooms/` has three starter rooms to build from: collections storage, index cards in an archive reading room, and parts drawers on a workshop pegboard. Each room's transmission title, lobby reply and look come from its own header. A room sealed with `--gate=radio`, `--gate=stars` or `--gate=lights` can't be opened by typing its phrase: it opens only from the radio, the sky, or a door in a lit room (and, for the last two, by name once the way to it has been found).

On a phone held sideways the lock screen puts the orbit beside the title and the phrase box, so the box is on screen without scrolling.

The site can be added to a phone's home screen (`icon.svg`, the three PNG icons and `manifest.webmanifest`). It opens full screen with its own icon. On an iPhone a home-screen copy keeps its own saved progress, separate from Safari's.

Each label in the exhibit gets a **Print this label** button that prints that label alone as a card. Printing the whole page gives a clean two-column catalog.

## Editing the exhibit

You need Node 20 or later and the phrase.

```sh
node tools/seal.mjs open      # decrypt the exhibit into exhibit.html (git-ignored)
# edit exhibit.html
node tools/seal.mjs seal      # encrypt it back into index.html
git diff index.html           # only the `const P` line should change
```

- `seal` refuses a phrase that doesn't unlock the current page, so a typo can't lock everyone out. To change the phrase on purpose, add `--new-phrase`.
- `node tools/seal.mjs check` confirms a phrase works without changing anything, and says how many back rooms are sealed.
- Set `EXHIBIT_PHRASE` (and `EXHIBIT_ROOM`) to skip the prompts.
- Each seal uses a fresh salt and IV, so the whole payload changes even for a one-word edit. That is expected.

The back rooms work the same way, each with its own phrase. A room's plaintext lives in `rooms/<phrase>.html` (git-ignored):

```sh
EXHIBIT_ROOM=<phrase> node tools/seal.mjs open-room   # decrypt that room into rooms/<phrase>.html
# edit rooms/<phrase>.html
EXHIBIT_ROOM=<phrase> node tools/seal.mjs seal-room   # encrypt it back into index.html
```

- To add a room, start from one of the examples in `tools/rooms/`, e.g. `cp tools/rooms/workshop.example.html rooms/<phrase>.html`, and run `EXHIBIT_ROOM=<phrase> node tools/seal.mjs seal-room --new`. Without `--new`, `seal-room` only replaces a room that already exists, so a typo can't create a stray one.
- `EXHIBIT_ROOMS=<phrase>,<phrase>,… node tools/seal.mjs rehash` re-keys how room phrases are recognized, under a fresh lookup salt. It needs every room phrase, and changes nothing if one is missing. (It also moves a page sealed before `P.lookup` existed off plain SHA-256.)
- `node tools/seal.mjs remove-room` takes a room out. To change a room's phrase, add it under the new phrase and remove the old one.
- The tool refuses to use the real phrase for a room, or a room phrase for the exhibit, since one of them could never open.

**This repository is public.** Never commit `exhibit.html`, anything in `rooms/` or any other decrypted copy. `.gitignore` covers those, `storage.html` and `*.plain.html`, and the tool warns you if you write the plaintext anywhere else.

The little tree at the bottom of the exhibit, `ctree.webp`, isn't sealed: the page adds it above the exhibit's footer once the exhibit opens, so it shows without a re-seal. Anyone can still fetch the image file from the site directly, so don't put anything secret there.

The exhibit's markup is styled by the CSS in `index.html` (`.ex-head`, `.labels`/`.label`, `.telstar`, `.note`, `.ex-foot`), so keep to those classes or add styles there. The back rooms use `.st-head`, `.crates`/`.crate`, `.bin`, `.stamp` and `.st-foot`. The header's `data-signal`, `data-status`, `data-reply` and `data-theme` (`archive`, `workshop`, `collections`, `conference` or `kitchen`; leave it out for storage) name the room and set its look; `tools/rooms/storage.example.html` explains each. A room's piece of the vault key goes in one card's text as `<b class="vk">X</b>` inside a word, followed after the word by `<sup class="vk-at">N</sup>`, the slot the piece starts in (counting from 1; for two letters write e.g. `6–7`). The key's shape, letters per word, is `KEY_WORDS` in `index.html`. A loose resistor is `<button data-part="<ohms>"></button>` on a card; the page draws its bands. The bench is a card with `data-bench` and `data-box` (a sealed box like the rooms', made under the key `R1=<ohms>;R2=<ohms>;<group>=<ohms>+<ohms>`), holding a `data-bench-board` with the schematic and a list of sockets (`data-slot`, and `data-group` for parts that can go either way round). A room sealed with `seal-room --new --uncounted` opens like any other but doesn't count toward the rooms total (the vault is sealed this way); the flag sticks through later re-seals. A torn tag piece is `<button data-tag="<n>">TEXT</button>`, and a note is `<button data-clue="<n>">text</button>`. The dark room is a section with `data-dark` and `data-box` (sealed under `breakers=<numbers in order>`, holding `{door, html}`: the lit cards, which go into its `data-lit` element, and the phrase a `data-door` button opens with `gate=lights`). Inside it, the panel is a card with `data-panel`, `data-main` (amps) and `data-hint` (`{category: {value: breaker}}`), listing `data-breaker` items with `data-amps`. The clipboard is a card with `data-grid` (`{category: [values]}`) and an empty `data-grid-face`. Invisible ink is `<span data-uv>text</span>` in a card (`data-uv="<slot>"` for a numbered piece), and the blacklight itself is `<button data-uv-torch>`. A room header with `data-finale` sets off the finale when the visitor leaves, once everything else is done (until then the lobby says its `data-reply-early`); a card with `data-mission` changes with their progress (`data-when`, `data-if`, `data-unless`, `data-left` and `data-list`, described above `mountMission` in `index.html`); a card with `data-stats` lists their finds.

## Deploying

GitHub Pages serves `main` from the repository root. A push to `main` goes live within a minute or two. Before you push a re-sealed page, run `check` to make sure it still opens.

## Limits

This keeps the surprise from casual visitors and from anyone who reads the source. It is not strong secrecy. The ciphertext is public, so a short or guessable phrase could be brute-forced offline. Room phrases are meant to be guessable; their slow hash only keeps the source from being a shortcut. Don't put anything in the exhibit that would matter if it leaked.
