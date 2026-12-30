/* data files (d/*.json?v=…) come from the reader's downloads when they are there; the page itself is fetched fresh and falls back to the last copy */
const SHELL='mutun-shell',DATA='mutun-data',FONTS='mutun-fonts';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(['./','index.json','manifest.webmanifest','icon-192.png','icon-180.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return; const u=new URL(r.url);
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(async c=>await c.match(r.url)||fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r.url,x.clone());return x})));return}
  if(u.origin!==location.origin)return;
  if(u.pathname.includes('/d/')){
    e.respondWith(caches.open(DATA).then(async c=>await c.match(r.url)||fetch(r).catch(async x=>{const o=await c.match(r.url,{ignoreSearch:true});if(o)return o;throw x})));return}
  const key=r.mode==='navigate'?new URL('./',self.registration.scope).href:u.origin+u.pathname;
  e.respondWith(caches.open(SHELL).then(async c=>{
    const old=await c.match(key),net=fetch(r).then(x=>{if(x.ok)c.put(key,x.clone());return x});
    if(!old)return net;
    return Promise.race([net,new Promise((_,n)=>setTimeout(n,6000))]).catch(()=>old)}));
});
