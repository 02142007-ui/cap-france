// Newest files first; the saved copy is only for when there is no connection.
const FILES=['./','index.html','style.css','content.js','grammar-more.js','grammar-b2.js','reads.js','france.js','vocab-more.js','vocab-b2.js','vocab.js','path.js','gem.js','dict.js','icons.js','art.js','sync.js','qr.js','core.js','app.js','pwa.js','worklet.js','manifest.webmanifest','icons/192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open('cap-france').then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open('cap-france').then(x=>x.put(e.request,c)))}return r}).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error()))});
