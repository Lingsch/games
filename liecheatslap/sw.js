// Lie, Cheat and Slap, kept on the device so it plays without a connection. Online, the newest page always wins.
const V = 'lcs-85eb5655938d', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await Promise.all(FILES.map(async f => { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); })); try { const r = await fetch('../sync.js', { cache: 'reload' }); if (r.ok) await c.put('../sync.js', r); } catch {} self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('lcs-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return; const home = new URL('./', self.registration.scope), sync = new URL('../sync.js', home).href, page = q.mode === 'navigate' && u.href.startsWith(home.href);
  if (!page && u.href.split('?')[0] !== sync && !u.href.startsWith(home.href)) return; const key = page ? './' : u.href === sync ? '../sync.js' : u.href;
  e.respondWith((async () => { const c = await caches.open(V), have = await c.match(key); const net = fetch(q, page ? { cache: 'no-cache' } : undefined).then(r => { if (r.ok) c.put(key, r.clone()); return r; }); if (!have) return net; net.catch(() => 0); return Promise.race([net.catch(() => have), new Promise(r => setTimeout(r, page ? 3500 : 2000, have))]).then(r => r.ok ? r : have); })());
});
