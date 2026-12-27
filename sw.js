const CACHE='vibely-v23';
const FILES=['./','./index.html','./app.js','./config.js','./logo.svg','./docs/estudar-melhor.pdf','./docs/pequeno-negocio.pdf','./docs/projeto-comunitario.pdf','./docs/programacao.pdf','./vibely.css','./ia.html','./grupos.html','./biblioteca.html','./reuniao.html','./live.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(ideiamais|vibely)-/.test(n)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// rede primeiro, para as atualizações chegarem; cache quando estiver offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))});
