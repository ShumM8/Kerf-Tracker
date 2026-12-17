// KERF Tracker offline cache. Bump the version number when you upload a new build.
const VERSION='kerf-tracker-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  e.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    const hit=await cache.match(req,{ignoreSearch:true});
    if(hit) return hit;
    try{
      const res=await fetch(req);
      if(res&&(res.ok||res.type==='opaque')) cache.put(req,res.clone());
      return res;
    }catch(err){
      if(req.mode==='navigate') return cache.match('./index.html');
      throw err;
    }
  })());
});
