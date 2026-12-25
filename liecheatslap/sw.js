// The whole game, including art and fonts, lives in one HTML file.
// A missing icon or optional sync helper shouldn't prevent offline play.
const V = 'lcs-06d4166382c9', HOME = new URL('./', self.registration.scope).href;
const EXTRA = ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', '../sync.js']
  .map(file => new URL(file, HOME).href);
const SYNC = EXTRA[EXTRA.length - 1];

async function install() {
  const cache = await caches.open(V);
  const page = await fetch(HOME, { cache: 'reload' });
  if (!page.ok) throw new Error('Could not download the game.');
  await cache.put(HOME, page);
  await Promise.allSettled(EXTRA.map(async url => {
    const ctrl = new AbortController(), limit = setTimeout(() => ctrl.abort(), 5000);
    try {
      const response = await fetch(url, { cache: 'reload', signal: ctrl.signal });
      if (response.ok) await cache.put(url, response);
    } finally { clearTimeout(limit); }
  }));
  await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('lcs-') && key !== V) await caches.delete(key);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const url = new URL(q.url);
  url.search = ''; url.hash = '';
  const page = q.mode === 'navigate' && (url.href === HOME || url.href === HOME + 'index.html');
  if (!page && !EXTRA.includes(url.href)) return;
  const key = page ? HOME : url.href;
  // Keep network requests out of the way on an offline launch. When online
  // the newest page wins, with a short fallback on unreliable connections.
  const cache = caches.open(V).catch(() => null);
  const local = cache.then(c => c?.match(key)).catch(() => null);
  const network = (async () => {
    if (self.navigator.onLine === false && await local) return null;
    try {
      const r = await fetch(q, page ? { cache: 'no-cache' } : undefined);
      return r.ok ? r : null;
    } catch { return null; }
  })();
  const fresh = network.then(r => {
    if (!r) return null;
    const copy = r.clone();
    return cache.then(c => c?.put(key, copy)).catch(() => null);
  });
  e.waitUntil(fresh);
  e.respondWith((async () => {
    const saved = await local;
    const result = saved ? await Promise.race([network,
      new Promise(resolve => setTimeout(() => resolve(null), page ? 2400 : 1200))]) : await network;
    if (result || saved) return result || saved;
    if (url.href === SYNC) return new Response('', { headers: { 'Content-Type': 'application/javascript' } });
    return Response.error();
  })());
});
