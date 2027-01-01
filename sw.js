// Macht die App ohne Internet nutzbar und liefert die Fotos aus der Datenbank auf dem Gerät.
// Nach einer Änderung an der App die Zahl erhöhen.
const V='badregal-1';
const SHELL=['./','manifest.webmanifest','zxing.min.js','icon-180.png','icon-192.png','icon-512.png','fonts/figtree-latin-wght-normal.woff2','fonts/gabarito-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('badregal-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const foto=id=>new Promise((ok,no)=>{const r=indexedDB.open('badregal');
 r.onupgradeneeded=()=>r.transaction.abort(); // noch keine Datenbank: nicht hier anlegen
 r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,g=d.transaction('fotos').objectStore('fotos').get(id);g.onsuccess=()=>{d.close();ok(g.result)};g.onerror=()=>{d.close();no(g.error)}}});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 const m=/\/foto\/([\w-]{8,64})$/.exec(u.pathname);
 if(m)return e.respondWith(foto(m[1]).then(x=>x?new Response(x.b,{headers:{'content-type':/^image\/(jpeg|png|webp)$/.test(x.t)?x.t:'image/jpeg','cache-control':'no-store'}}):new Response('',{status:404}),()=>new Response('',{status:404})));
 // Seite: neueste Fassung, wenn Internet da ist, sonst die gespeicherte
 if(q.mode==='navigate')return e.respondWith(fetch(q).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put('./',c)))}return r}).catch(()=>caches.match('./')));
 e.respondWith(caches.match(q).then(r=>r||fetch(q)))});
