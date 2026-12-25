// Keeps a copy of the game on the phone so it opens with no internet.
// With internet it always looks for the newest version first, so an update to index.html shows up the next time the game is opened.
// Saved seasons are not kept here and are never touched.
const NAME = 'paper-diamond-v2';
const FILES = ['./', 'recruiting-config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Other games on the same github.io address have their own copies. Only remove old ones of this game.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('paper-diamond-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, page = r.mode === 'navigate';
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = page ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(NAME), old = await c.match(key);
    const net = fetch(page ? new Request(r.url, { cache: 'no-cache' }) : r).then(async a => { if (a.ok) await c.put(key, a.clone()); return a; });
    if (!old) return net;
    e.waitUntil(net.catch(() => {}));
    // a slow connection should not hold up the game: after 4 seconds use the copy
    return Promise.race([net.then(a => a.ok ? a : old), new Promise(ok => setTimeout(ok, 4000, old))]).catch(() => old);
  })());
});
