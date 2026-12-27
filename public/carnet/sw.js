// Le carnet s'ouvre sans connexion : fichiers gardés au premier passage, puis rafraîchis quand le réseau répond.
const C='carnet-1',F=['/carnet/','/carnet/carnet.css','/carnet/carnet.js','/carnet/manifest.webmanifest','/carnet/icone.png','/carnet/outfit.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('carnet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/carnet'))return;const cle=e.request.mode==='navigate'?'/carnet/':u.pathname;
 e.respondWith(caches.open(C).then(async c=>{const g=await c.match(cle),n=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)c.put(cle,r.clone());return r});if(g){e.waitUntil(n.catch(()=>{}));return g}return n}))});
