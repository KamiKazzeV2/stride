const C='coach-demo2-v1.0.3';const MEDIA='stride-demo-illustrations-v7-1'; const AVATARS='stride-demo-avatars-v1';
const pinnedImage=url=>url.origin==='https://raw.githubusercontent.com'&&!url.search&&/^\/MarvinNazari\/exercise-images\/2786aefa4b36a08faeca8114e0d1eb0af3ef6732\/images\/[a-z\d_./%-]+\.(?:webp|png|jpe?g)$/i.test(url.pathname);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./avatars-validated.js?v=0.42.5','./avatar-amethyste-v1.js','./amethyste-aura-v2.webp','./exercise-mannequins-v7.js','./stride-session-ui.js?v=0.44.53','./stride-session-ui.css?v=0.44.52','./stride-offline-media.js','./stride-home-card.css?v=1.0.3','./stride-home-card-roster.js?v=1.0.3','./stride-home-card.js?v=1.0.3','./stride-gym-reports.js','./stride-gym-expansion.js','./gym-expansion-art/reverse-lunge-start.webp','./gym-expansion-art/reverse-lunge-end.webp','./gym-expansion-art/split-squat-start.webp','./gym-expansion-art/split-squat-end.webp','./gym-expansion-art/rdl-start.webp','./gym-expansion-art/rdl-end.webp','./gym-expansion-art/barpullover-start.webp','./gym-expansion-art/barpullover-end.webp','./gym-expansion-art/smithbench-start.webp','./gym-expansion-art/smithbench-end.webp','./gym-expansion-art/smithsquat-start.webp','./gym-expansion-art/smithsquat-end.webp','./manifest.webmanifest','./release-history.json','./release-history.js','./release-history.css','./avatar-roster-v1.js?v=0.44.55','./avatar-roster-v1.css?v=0.44.55','./avatars-monochrome-themes.css?v=0.44.54','./theme-spectrolite.css?v=0.44.55','./apple-touch-icon.png','./icon-192.png','./icon-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('coach-demo2-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,url=new URL(r.url);if(r.method!=='GET')return;
  if(url.origin===location.origin&&(url.pathname.startsWith(new URL('./avatar-pack/v1/',self.location).pathname)||url.pathname.startsWith(new URL('../home-card-art/v181/',self.location).pathname))){
   e.respondWith(caches.open(AVATARS).then(async c=>{
    const saved=await c.match(r);if(saved)return saved;
    const response=await fetch(r);if(response.ok)await c.put(r,response.clone()).catch(()=>{});
    return response;
   }).catch(()=>fetch(r)));return;
  }
  if(url.origin===location.origin){e.respondWith(fetch(r).catch(()=>caches.open(C).then(async c=>await c.match(r)||(r.mode==='navigate'?await c.match('./index.html'):null)||Response.error())));return;}
  if(r.destination==='image'&&pinnedImage(url))e.respondWith(caches.open(MEDIA).then(c=>c.match(r)).catch(()=>null).then(match=>match||fetch(r)));
});
