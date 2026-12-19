/* Tinky 2.12: la pagina resta sul telefono e si apre anche senza rete (scritto da prepara_pages_v4.py). L'installazione scarica
   i file uno alla volta, a pezzi, e dice alle pagine aperte quanto ha scaricato (tk-agg, p da 0 a 1); la pagina si scarica una
   volta e si salva come index.html e come ./ */
const C="tinky-2.12",F=["./", "index.html", "manifest.webmanifest", "icona-180.png", "icona-32.png", "icona-512.png"],N=5336874,X=["estesa_sp_915b103d.json", "estesa_w_a3c745d7.json"],CX="tinkyx";   /* X: i file della nuvola estesa, nella cache CX solo dopo la prima richiesta */
const avvisa=p=>self.clients.matchAll({includeUncontrolled:true,type:"window"}).then(cl=>cl.forEach(x=>x.postMessage({tipo:"tk-agg",p})));
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C);let fatto=0,ultimo=0;
  for(const u of F){if(u==="./")continue;
    const r=await fetch(new Request(u,{cache:"reload"}));if(!r.ok)throw new Error(u+" "+r.status);
    const tipo=r.headers.get("Content-Type")||"",pezzi=[];
    if(r.body&&r.body.getReader){const rd=r.body.getReader();
      for(;;){const {done,value}=await rd.read();if(done)break;pezzi.push(value);fatto+=value.byteLength;
        const p=Math.min(.99,fatto/N);if(p-ultimo>=.02){ultimo=p;avvisa(p);}}}
    else{const a=await r.arrayBuffer();pezzi.push(a);fatto+=a.byteLength;}
    const blob=new Blob(pezzi,{type:tipo}),risp=()=>new Response(blob,{headers:{"Content-Type":tipo}});
    await c.put(u,risp());if(u==="index.html")await c.put("./",risp());}
  await avvisa(1);})());});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("tinky-")&&n!==C).map(n=>caches.delete(n))))
  .then(()=>caches.open(CX)).then(c=>c.keys().then(ks=>Promise.all(ks.filter(r=>!X.some(x=>r.url.endsWith("/"+x))).map(r=>c.delete(r)))))
  .then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin!==location.origin||!r.url.startsWith(self.registration.scope)||u.pathname.endsWith("versione.json"))return;
  if(/\/estesa_[a-z]+_[0-9a-f]+\.json$/.test(u.pathname)){e.respondWith(caches.open(CX).then(c=>c.match(r,{ignoreSearch:true}).then(x=>x||
    fetch(r).then(y=>{if(y.ok)e.waitUntil(c.put(r,y.clone()));return y;}))));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("index.html"):null)).then(x=>x||fetch(r)));});
