// Cradle to Glory School: app shell cache. Network first, so updates always arrive.
const CACHE = "ctg-shell-v1";
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"]).catch(function(){});
  }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  const req = e.request;
  if(req.method !== "GET") return;
  if(new URL(req.url).origin !== location.origin) return; // never touch database or login calls
  if(req.mode === "navigate"){
    e.respondWith(fetch(req).then(function(r){
      const copy = r.clone();
      caches.open(CACHE).then(function(c){ c.put("./", copy); });
      return r;
    }).catch(function(){ return caches.match("./"); }));
    return;
  }
  e.respondWith(fetch(req).catch(function(){ return caches.match(req); }));
});
