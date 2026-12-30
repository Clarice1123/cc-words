const v='0d66e9fe5d',prefix='ccwords-'+new URL('./',self.location.href).pathname+'-',key=prefix+v;
const root=new URL('./',self.location.href).href;
const urls=['','app.js?v='+v,'style.css?v='+v,'icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'].map(p=>root+p);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 await Promise.all(urls.map(async url=>{
  const response=await fetch(url,{credentials:'same-origin',cache:'default'});
  if(!response.ok||response.redirected)throw Error('静态资源尚未就绪');
  if(url===root&&!(await response.clone().text()).includes('app.js?v='+v))throw Error('未取得应用主页');
  if(url!==root&&response.headers.get('content-type')?.includes('text/html'))throw Error('未取得应用资源');
  await cache.put(url,response);
 }));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const x of await caches.keys())if(x.startsWith(prefix)&&x!==key)await caches.delete(x);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);
 if(u.origin!==self.location.origin)return;
 const url=event.request.mode==='navigate'&&(u.href===root||u.href===root+'index.html')?root:u.href;
 if(!urls.includes(url))return;
 event.respondWith((async()=>{const c=await caches.open(key);return await c.match(url,{ignoreVary:true})||fetch(event.request)})())
});
