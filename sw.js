/* Fetch current game files from the network with the previous copy available offline.
   The pinned 3D library has a new path for each version, so a cache hit is current. */
const CACHE = 'pocketfootball-v1';
const THREE_URL = new URL('vendor/three-0.159.0/three.min.js', self.registration.scope).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pocketfootball-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* only the game's own files, its libraries and its fonts: the chat and the head-to-head services answer live and
   must never be answered from an old copy */
const OURS = u => u.origin === self.location.origin || /^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url) || !OURS(new URL(req.url))) return;
  /* The game's own files are asked for fresh every time (the server answers "not changed" in a few bytes when they
     have not): an ordinary fetch let the phone reuse a copy for up to ten minutes after a push, so an update could
     run on an old career.js. The libraries and fonts have versions in their addresses and may come from the cache. */
  const own = new URL(req.url).origin === self.location.origin;
  if (req.url === THREE_URL) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE).catch(() => null);
      const hit = cache && await cache.match(req).catch(() => null);
      if (hit) return hit;
      const res = await fetch(req);
      if (cache && res.ok) e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
      return res;
    })());
    return;
  }
  e.respondWith(
    (own ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req)).then(res => {
      if (res && (res.ok || res.type === 'opaque')) {       // opaque: the library and the font come from other sites
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || Response.error()))
  );
});
