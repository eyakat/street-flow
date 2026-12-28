const CACHE='street-flow-gh-v823';
const shell=['./','./play.html','./manifest.webmanifest','./stunt-icon512.png','./stunt-icon192.png','./stunt-touch.png','./stunt-splash.png','./icon75.svg','./hero.svg','./launch-hero75.svg','./display.ttf','./bold.ttf','./style.css','./launch.js','./play.js','./fflate.js','./play-v823.pck','./engine-0.bin','./engine-1.bin','./engine-2.bin','./engine-3.bin'];
// Never pre-cache the engine while a player is loading it. Keep previously
// downloaded binary parts available and fetch missing parts only on demand.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||req.method!=='GET')return;
 if(req.headers.has('range'))return;
 e.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 if(/\/engine-[0-3]\.bin$/.test(u.pathname)){
  const cached=await caches.match(req);if(cached)return cached;
  const response=await fetch(req);if(response.ok){e.waitUntil(cache.put(req,response.clone()).catch(()=>{}));}return response;
 }
 if(req.mode!=='navigate'){const c=await cache.match(req);if(c)return c}
 try{const response=await fetch(req);if(response.ok&&!response.redirected)await cache.put(req,response.clone()).catch(()=>{});return response}
 catch(err){const c=await cache.match(req);if(c)return c;if(req.mode==='navigate'){const f=await cache.match(new URL((u.pathname.endsWith('/play')||u.pathname.endsWith('/play.html'))?'play.html':'./',self.registration.scope));if(f)return f}throw err}
 })());
});
