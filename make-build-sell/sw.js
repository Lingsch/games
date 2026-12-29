'use strict';

// The page stores the complete, self-contained game once registration is ready.
// Installation must not depend on any network requests.
const scope = self.registration.scope;
const cacheName = 'garage-years:' + scope + ':2';
const standalone = new URL('Garage-Years.html', scope).href;
const pages = new Set([scope, new URL('index.html', scope).href, standalone]);

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function navigate(request) {
  let online;
  try {
    online = await fetch(request);
    // Preserve access denials, redirects and missing pages.
    if (online.status < 500) return online;
  } catch {
    // Network unavailable. Try the last complete copy.
  }

  try {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(standalone, { ignoreVary: true });
    if (saved && saved.status === 200 && !saved.redirected) return saved;
  } catch {
    // Cache storage may be unavailable in a private browsing session.
  }
  return online || Response.error();
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (pages.has(url.href)) event.respondWith(navigate(request));
});
