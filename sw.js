/* CKR Jogos — service worker: permite instalar e abrir rápido/offline (partes sem servidor) */
const CACHE='ckr-jogos-v3';
const ARQUIVOS=["./", "index.html", "style.css", "common.js", "game-common.js", "sound.js", "pwa.js", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "sinuca.html", "futebol.html", "domino.html", "tron.html", "fogoagua.html"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ARQUIVOS.map(a=>c.add(a).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return; // Supabase/CDN passam direto
  // rede primeiro (sempre pega a versão nova do jogo); se estiver sem internet, usa o cache
  e.respondWith(fetch(req).then(res=>{
    if(res.ok){const copia=res.clone();caches.open(CACHE).then(c=>c.put(req,copia))}return res;
  }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
