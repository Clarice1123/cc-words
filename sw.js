const version='65a2ccd287cf',root=new URL('./',self.location.href).href;
const prefix='ccwords-'+new URL(root).pathname+'-',key=prefix+version;
const shell=['','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'].map(p=>root+p);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key);
 await Promise.all(shell.map(async u=>{
  let r=await fetch(u);
  if(u===root&&!(await r.clone().text()).includes('content="'+version+'"'))r=await fetch(root+'?v='+version,{cache:'reload'});
  if(!r.ok||r.redirected||(u!==root&&r.headers.get('Content-Type')?.includes('text/html')))throw Error('未收到应用资源');
  if(u===root&&!(await r.clone().text()).includes('content="'+version+'"'))throw Error('版本更新中');
  await c.put(u,r)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const x of await caches.keys())if(x.startsWith(prefix)&&x!==key)await caches.delete(x);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin)return;
 let url=u.href;
 if(e.request.mode==='navigate'&&(u.pathname===new URL(root).pathname||u.pathname===new URL(root).pathname+'index.html')){
  if(u.search&&u.search!=='?v='+version)return;
  url=root
 }
 if(!shell.includes(url))return;
 e.respondWith((async()=>await (await caches.open(key)).match(url,{ignoreVary:true})||fetch(e.request))())
});
