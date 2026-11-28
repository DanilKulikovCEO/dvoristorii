const name='dvoristorii-shell-v2';
const files=['./','index.html','style.css','app.mjs','model.mjs','ui.mjs','map.mjs','views.mjs','account.mjs','manifest.webmanifest',
 'assets/icon.png','assets/icon-512.png','assets/hero.webp','assets/cafe.webp','assets/nevsky-archive.webp',
 ...['sea','fairy','color','time','forest'].flatMap(id=>['assets/'+id+'.webp','assets/'+id+'-art.webp'])];
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('dvoristorii-shell-')&&key!==name).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(request).catch(async()=>{
   const cached=await caches.match(request);
   if(cached)return cached;
   if(request.mode==='navigate')return (await caches.match('index.html'))||Response.error();
   return Response.error();
 }));
});
