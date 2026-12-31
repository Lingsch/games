// Scope is restricted to this game. Updates become active between sessions.
const prefix='bell-hill-brawl-';
const cacheName=prefix+'0.2.0';
const files=['./','index.html','main.js','engine/core.js','engine/input.js','engine/motion.js','engine/render.js','game/run.js','art/actors.js','art/town.js','art/combat.js','vendor/three.module.min.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const origin=new URL(self.registration.scope);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(path=>new Request(new URL(path,origin),{cache:'reload'})));
  try{await cache.add(new Request(new URL('../sync.js',origin),{cache:'reload'}))}catch{}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==origin.origin)return;
  const isSync=url.pathname===new URL('../sync.js',origin).pathname;
  if(!isSync&&!url.pathname.startsWith(origin.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const hit=await cache.match(req,{ignoreSearch:true});
    if(isSync){
      try{const fresh=await fetch(req);if(fresh.ok)return fresh}catch{}
    }
    return hit||fetch(req);
  })());
});
