const C='coach-demo2-v0.44.50';const MEDIA='stride-demo-illustrations-v7-1';
const pinnedImage=url=>url.origin==='https://raw.githubusercontent.com'&&!url.search&&/^\/MarvinNazari\/exercise-images\/2786aefa4b36a08faeca8114e0d1eb0af3ef6732\/images\/[a-z\d_./%-]+\.(?:webp|png|jpe?g)$/i.test(url.pathname);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./avatars-validated.js?v=0.42.5','./avatar-amethyste-v1.js','./amethyste-aura-v2.webp','./exercise-mannequins-v7.js','./stride-session-ui.js?v=0.44.44','./stride-session-ui.css?v=0.44.44','./stride-offline-media.js','./stride-gym-reports.js','./manifest.webmanifest','./release-history.json','./release-history.js','./release-history.css','./apple-touch-icon.png','./icon-192.png','./icon-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('coach-demo2-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,url=new URL(r.url);if(r.method!=='GET')return;
  if(url.origin===location.origin){e.respondWith(fetch(r).catch(()=>caches.open(C).then(async c=>await c.match(r)||(r.mode==='navigate'?await c.match('./index.html'):null)||Response.error())));return;}
  if(r.destination==='image'&&pinnedImage(url))e.respondWith(caches.open(MEDIA).then(c=>c.match(r)).catch(()=>null).then(match=>match||fetch(r)));
});
