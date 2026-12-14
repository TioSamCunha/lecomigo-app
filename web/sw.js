/* Lê Comigo: guarda o jogo no aparelho para abrir sem internet. Gerado por scripts/montar-sw.py */
const V='lecomigo-93247764f514';
const FILES=['./',"icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-192.png","icons/maskable-512.png","index.html","manifest.webmanifest","native.js","vendor/capacitor.js","vendor/fonts/andika-400.woff2","vendor/fonts/andika-700.woff2","vendor/fonts/fonts.css","vendor/fonts/fredoka.woff2","vendor/mammoth.browser.min.js","vendor/pdf.min.js","vendor/pdf.worker.min.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lecomigo-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic')c.put(r,res.clone());return res});
    if(hit){net.catch(()=>{});return hit}
    return net.catch(()=>r.mode==='navigate'?c.match('./'):Response.error())})))});
