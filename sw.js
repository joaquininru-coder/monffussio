/* Monffussio · v7 · primero busca en internet (para que las actualizaciones lleguen) y si no hay señal usa lo guardado · al tocar un aviso abre la app */
const C='monffussio-v7';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon-192.png','icon-512.png']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.pathname.endsWith('acceso.json')){e.respondWith(fetch(r).catch(()=>caches.match(r)));return}
 if(u.origin!==location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x})));return}
 e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();const k=(e.notification.data||{}).k||'',a=e.action||'';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const w=L[0];if(w){w.postMessage({nt:1,k:k,a:a});return w.focus()}return self.clients.openWindow('./?nt='+encodeURIComponent(k)+'&a='+encodeURIComponent(a))}))});
