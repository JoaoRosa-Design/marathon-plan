// Network first (so updates land on the next open), cache fallback (so it works offline).
var CACHE="marathon-v1";
var FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","marathon-plan.ics"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin) return;
  e.respondWith(
    Promise.race([
      fetch(r).then(function(res){
        if(res&&res.ok){ var cp=res.clone(); caches.open(CACHE).then(function(c){c.put(r,cp);}); }
        return res;
      }),
      new Promise(function(_,rej){ setTimeout(rej,3000); })
    ]).catch(function(){
      return caches.match(r,{ignoreSearch:true}).then(function(m){ return m||caches.match("index.html"); });
    })
  );
});
