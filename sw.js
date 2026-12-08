/* Monffussio · service worker v5 (8 dic 2026)
   - Abre la app desde la copia guardada: casi no gasta internet ni batería.
   - La app revisa sola si hay versión nueva y te muestra "Actualizar".
   - acceso.json siempre se pide fresco (para pausar o activar celulares). */
const C = 'monffussio-v5';

self.addEventListener('install', e => { self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.endsWith('acceso.json') || u.search.includes('v=') || r.headers.has('range')) return;
  e.respondWith(
    caches.open(C).then(c =>
      c.match(r, { ignoreSearch: true }).then(hit => {
        if (hit) return hit;
        return fetch(r).then(res => {
          if (res.ok && res.status === 200) c.put(r, res.clone());
          return res;
        }).catch(() => c.match('./', { ignoreSearch: true }).then(m => m || c.match('index.html')));
      })
    )
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const k = (e.notification.data || {}).k, a = e.action || '';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
      if (cs.length) { cs[0].postMessage({ nt: 1, k: k, a: a }); return cs[0].focus(); }
      return clients.openWindow('./').then(c => { if (c) setTimeout(() => c.postMessage({ nt: 1, k: k, a: a }), 1500); });
    })
  );
});
