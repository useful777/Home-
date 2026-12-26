const C='mwm-simple53',A=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!='mwm-ocr'&&x!='mwm-share').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;if(new URL(e.request.url).origin!=location.origin)return;if(/(?:\/ocr-[^\/]+|\/tesseract-core[^\/]*|\/[a-z]{3}\.traineddata\.gz)$/.test(new URL(e.request.url).pathname))return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});

self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='POST'||!u.pathname.endsWith('/share-target'))return;
 e.respondWith((async()=>{try{const fd=await e.request.formData(),c=await caches.open('mwm-share'),base=self.registration.scope;
  for(const k of await c.keys())await c.delete(k);
  await c.put(new URL('_share/meta',base).href,new Response(JSON.stringify({title:fd.get('title')||'',text:fd.get('text')||'',url:fd.get('url')||''})));
  let i=0;for(const f of fd.getAll('files')){if(f&&f.name)await c.put(new URL('_share/f'+(i++)+'|'+encodeURIComponent(f.name),base).href,new Response(f,{headers:{'content-type':f.type||'application/octet-stream'}}))}
 }catch(err){}
 return Response.redirect(new URL('index.html?share=1',self.registration.scope).href,303)})())});

self.addEventListener('notificationclick',e=>{e.notification.close();const a=e.action||(e.notification.data&&e.notification.data.a)||'speak';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c){c.postMessage({sambhalGo:a});return c.focus()}}return self.clients.openWindow('./index.html?a='+a)}))});

self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;const u=new URL(e.request.url);if(u.origin!=location.origin||!/(?:\/ocr-[^\/]+|\/tesseract-core[^\/]*|\/[a-z]{3}\.traineddata\.gz)$/.test(u.pathname))return;e.respondWith(caches.open('mwm-ocr').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))))});
