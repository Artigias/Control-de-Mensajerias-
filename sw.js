const C="mensajeria-v2";
const G="https://www.gstatic.com/firebasejs/10.12.2/";
const FILES=["./","index.html","manifest.webmanifest","icon.png",G+"firebase-app.js",G+"firebase-auth.js",G+"firebase-firestore.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!="GET"||!(u.origin==location.origin||u.hostname=="www.gstatic.com"))return;
  e.respondWith(caches.open(C).then(async c=>{
    const m=await c.match(e.request,{ignoreSearch:true});
    const n=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>m);
    return m||n;
  }));
});
