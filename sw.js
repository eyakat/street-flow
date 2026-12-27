const CACHE='street-flow-gh-v51';
const shell=['./','./play.html','./manifest.webmanifest','./play.icon.png','./icon192.png','./play.apple-touch-icon.png','./play.png','./icon.svg','./hero.svg','./launch-hero.svg','./display.ttf','./bold.ttf','./style.css','./launch.js','./play.js','./fflate.js','./play.audio.worklet.js','./play.audio.position.worklet.js','./play-v51.pck','./engine-0.bin','./engine-1.bin','./engine-2.bin','./engine-3.bin'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const file of shell){try{const req=new Request(new URL(file,self.registration.scope),{cache:'reload'});const res=await fetch(req);if(res.ok&&!res.redirected)await cache.put(req,res)}catch{}}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('street-flow-gh-v')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||req.method!=='GET'||req.headers.has('range'))return;
 e.respondWith((async()=>{
 const cache=await caches.open(CACHE);if(req.mode!=='navigate'){const c=await cache.match(req);if(c)return c}
 try{const response=await fetch(req);if(response.ok&&!response.redirected)await cache.put(req,response.clone()).catch(()=>{});return response}
 catch(err){const c=await cache.match(req);if(c)return c;if(req.mode==='navigate'){const f=await cache.match(new URL((u.pathname.endsWith('/play')||u.pathname.endsWith('/play.html'))?'play.html':'./',self.registration.scope));if(f)return f}throw err}
 })());
});
