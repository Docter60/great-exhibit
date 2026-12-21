// The Great Exhibit, offline. After the first visit the page, its pictures and its fonts are
// kept, so it opens with no signal (a basement, a bad wifi day). The page itself always comes
// fresh from the network when there is one, so updates show up straight away; the kept copy is
// only for when there isn't. Everything else is served from what's kept and refreshed behind
// the scenes. PDFs are left to the browser.
const CACHE = 'great-exhibit-v1';
const CORE = ['./', 'ctree.webp', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('great-exhibit-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.pathname.endsWith('.pdf') || url.pathname.endsWith('/sw.js')) return;
  if (req.mode === 'navigate') {  // the page: the network first, the kept copy without it
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', copy))); }
      return res;
    }).catch(() => caches.match('./')));
    return;
  }
  if (url.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const kept = await c.match(req);
    const fresh = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    });
    if (kept) { e.waitUntil(fresh.catch(() => {})); return kept; }
    return fresh;
  }));
});
