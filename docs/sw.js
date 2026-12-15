'use strict';
const cacheName='litang-docs-v1';
const files=['./','index.html','styles.css','app.js','docs-data.js','packer.js','templates/catppuccin-theme.ltplug'];
const urls=files.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!urls.includes(request.url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const response=await fetch(request);
      if(response.ok)await cache.put(request,response.clone());
      return response;
    }catch{
      return await cache.match(request)||Response.error();
    }
  })());
});
