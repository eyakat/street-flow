const CACHE='street-flow-gh-v822';
const shell=['./','./play.html','./manifest.webmanifest','./stunt-icon512.png','./stunt-icon192.png','./stunt-touch.png','./stunt-splash.png','./icon75.svg','./hero.svg','./launch-hero75.svg','./display.ttf','./bold.ttf','./style.css','./launch.js','./play.js','./fflate.js','./play.audio.worklet.js','./play.audio.position.worklet.js','./play-v822.pck','./engine-0.bin','./engine-1.bin','./engine-2.bin','./engine-3.bin','./sound-motor74.wav','./sound-air74.wav','./sound-combustion75.wav','./sound-land74.wav','./sound-crash74.wav','./sound-scrape74.wav','./sound-confetti81.wav'];
// Never pre-cache the engine while a player is loading it. Keep previously
// downloaded binary parts available and fetch missing parts only on demand.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim()})()));
// Native Safari media requests frequently use two-byte metadata ranges.
// A cached full WAV can answer those requests even in standalone/offline use.
const audioFiles=new Set(['sound-motor74.wav','sound-air74.wav','sound-combustion75.wav','sound-land74.wav','sound-crash74.wav','sound-scrape74.wav','sound-confetti81.wav']);
async function cachedAudioRange(req){
 const cache=await caches.open(CACHE);
 const fullReq=new Request(req.url,{credentials:'same-origin'});
 let full=await cache.match(fullReq);
 if(!full){
  try{
   full=await fetch(fullReq);
   if(full.ok&&full.status===200&&!full.redirected)await cache.put(fullReq,full.clone()).catch(()=>{});
  }catch{return new Response('',{status:503})}
 }
 if(!full||full.status!==200)return full||new Response('',{status:404});
 const blob=await full.blob(),total=blob.size;
 const raw=req.headers.get('range')||'',m=/^bytes=(\d*)-(\d*)$/i.exec(raw.trim());
 if(!m||(!m[1]&&!m[2])||total===0)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+total,'Accept-Ranges':'bytes'}});
 let start,end;
 if(!m[1]){
  const suffix=Number(m[2]);
  if(!Number.isSafeInteger(suffix)||suffix<=0)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+total,'Accept-Ranges':'bytes'}});
  start=Math.max(0,total-suffix);end=total-1;
 }else{
  start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),total-1):total-1;
 }
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=total||end<start)
  return new Response('',{status:416,headers:{'Content-Range':'bytes */'+total,'Accept-Ranges':'bytes'}});
 const headers=new Headers(full.headers);headers.delete('Content-Encoding');
 headers.set('Content-Type',full.headers.get('Content-Type')||'audio/wav');
 headers.set('Accept-Ranges','bytes');headers.set('Content-Range','bytes '+start+'-'+end+'/'+total);
 headers.set('Content-Length',String(end-start+1));
 return new Response(blob.slice(start,end+1),{status:206,headers});
}
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||req.method!=='GET')return;
 if(req.headers.has('range')){
  if(audioFiles.has(u.pathname.split('/').pop()))e.respondWith(cachedAudioRange(req));
  return;
 }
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
