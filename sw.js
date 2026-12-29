try{importScripts('./firebase-messaging-sw.js')}catch(e){}
const CACHE='vibely-v17';
const FILES=['./','./index.html','./app.js','./firebase-messaging-sw.js','./config.js','./logo.svg','./docs/estudar-melhor.pdf','./docs/pequeno-negocio.pdf','./docs/projeto-comunitario.pdf','./docs/programacao.pdf','./vibely.css','./grupos.html','./ia.html','./mensagens.html','./biblioteca.html','./reuniao.html','./live.html','./push.html','./denunciar.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>null)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(ideiamais|vibely)-/.test(n)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// rede primeiro, para as atualizações chegarem; cache quando estiver offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))});
