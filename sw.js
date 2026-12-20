const CACHE='imagebench-shell-v1';
const ASSETS=['./','./index.html','./styles.css','./app.js','./icon.svg','./apple-touch-icon.png','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 const refresh=fetch(event.request).then(response=>{
  if(response&&response.ok)return caches.open(CACHE).then(cache=>cache.put(event.request,response.clone())).then(()=>response);
  return response;
 });
 event.waitUntil(refresh.then(()=>undefined).catch(()=>undefined));
 event.respondWith(caches.match(event.request).then(cached=>cached||refresh));
});
