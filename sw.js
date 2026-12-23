// Guarda o app no tablet para funcionar sem internet.
// Quando houver internet, busca a versão nova em segundo plano;
// ela aparece na próxima vez que o app for aberto.
const CACHE='colorir-08ab854bc6';
const ARQS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const pagina=r.mode==='navigate';
  if(pagina){   // a página vem primeiro da internet (versão nova na hora); sem internet, usa a guardada
    e.respondWith(caches.open(CACHE).then(async c=>{
      try{const resp=await Promise.race([fetch(r.url,{cache:'no-cache'}),new Promise((_,n)=>setTimeout(()=>n(0),4000))]);
        if(resp&&resp.ok){c.put('index.html',resp.clone());return resp}}catch(x){}
      return (await c.match('index.html'))||new Response('Sem internet',{status:503})}));
    return}
  e.respondWith(caches.open(CACHE).then(async c=>{
    const chave=pagina?'index.html':r;
    const guardado=await c.match(chave,{ignoreSearch:true});
    const daRede=fetch(r).then(resp=>{if(resp&&resp.ok)c.put(chave,resp.clone());return resp}).catch(()=>null);
    if(guardado){e.waitUntil(daRede);return guardado}
    return (await daRede)||new Response('Sem internet',{status:503});
  }));
});
