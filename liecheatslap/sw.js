// All gameplay, art and fonts are in one page. A refresh must never replace
// that copy with a login screen, truncated page or a different deployment.
const HOME = self.registration.scope;
const V = 'lcs-846eac82962e', STORE = V + ':' + HOME;
const EXTRA = ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png']
  .map(file => new URL(file, HOME).href);
const helper = '../sync.js';
const SYNC = helper && new URL(helper, HOME).href;
if (SYNC) EXTRA.push(SYNC);

async function valid(response, url) {
  if (response?.status !== 200 || response.redirected) return false;
  const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (url === HOME) {
    if (mime !== 'text/html') return false;
    const bytes = await response.clone().arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return V === 'lcs-' + Array.from(hash.slice(0, 6), b => b.toString(16).padStart(2, '0')).join('');
  }
  if (url === SYNC) return /^(text|application)\/(java|ecma)script$/.test(mime);
  if (url.endsWith('.png')) return mime === 'image/png';
  return !!(await response.clone().json()).start_url;
}

// Bound the download through the body read, including on a half-open connection.
async function download(url, timeout) {
  const ctrl = new AbortController(), limit = setTimeout(() => ctrl.abort(), timeout);
  try {
    const r = await fetch(url, { cache: 'no-cache', signal: ctrl.signal });
    if (!await valid(r, url)) return null;
    if (url !== HOME) await r.clone().arrayBuffer();
    return r;
  } catch { return null; }
  finally { clearTimeout(limit); }
}
async function install() {
  const page = await download(HOME, 20000);
  if (!page) throw new Error('Incomplete or mismatched game download.');
  const cache = await caches.open(STORE);
  await cache.put(HOME, page);
  await Promise.allSettled(EXTRA.map(async url => {
    const r = await download(url, 1800);
    if (r) await cache.put(url, r);
  }));
  await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(install()));

async function retire(key) {
  if (key === STORE) return;
  if (/^lcs-[0-9a-f]{12}:/.test(key) && key.slice(17) === HOME) return caches.delete(key);
  // Before 3.5, caches lacked a scope suffix. Retire only those belonging
  // entirely to this game. Other games and side-by-side installs share an origin.
  if (!/^lcs-[0-9a-f]{12}$/.test(key)) return;
  const urls = (await (await caches.open(key)).keys()).map(q => q.url);
  if (urls.includes(HOME) && urls.every(url => url === HOME || EXTRA.includes(url))) await caches.delete(key);
}
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  await Promise.allSettled((await caches.keys()).map(retire));
})()));

async function saved(url) {
  try {
    const r = await caches.match(url, { cacheName: STORE });
    return await valid(r, url) ? r : null;
  } catch { return null; }
}
self.addEventListener('message', e => {
  if (e.data === 'offline-check' && e.ports[0]) {
    e.waitUntil(saved(HOME).then(r => e.ports[0].postMessage(!!r)));
  }
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  url.search = ''; url.hash = '';
  const page = e.request.mode === 'navigate' && (url.href === HOME || url.href === HOME + 'index.html');
  if (!page && !EXTRA.includes(url.href)) return;
  const key = page ? HOME : url.href;
  const local = saved(key);
  // The browser checks sw.js on navigation. Only a fully installed worker
  // can switch the game version. Never block a saved launch on the network.
  const network = (async () => {
    if (self.navigator.onLine === false || (page && await local)) return null;
    return download(key, page ? 20000 : 1200);
  })();
  e.waitUntil(network.then(async r => {
    if (!r) return;
    const copy = r.clone();
    await (await caches.open(STORE)).put(key, copy);
  }).catch(() => {}));
  e.respondWith((async () => {
    const r = await network || await local;
    if (r) return r;
    if (key === SYNC) return new Response('', { headers: { 'Content-Type': 'application/javascript' } });
    // Cache storage can be evicted independently of the service worker.
    // Let an uncached online navigation fetch the current deployment.
    if (page && self.navigator.onLine !== false) return fetch(e.request);
    return Response.error();
  })());
});
