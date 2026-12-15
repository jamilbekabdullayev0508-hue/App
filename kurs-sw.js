// Kurs daftari: internetsiz ochilishi uchun. Faqat kurs fayllariga tegadi.
const C = 'kurs-v2', F = ['kurs.html', 'kurs-manifest.json', 'kurs-icon.png'];
const url = f => new URL(f, self.registration.scope).href;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(url)))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !F.some(f => url(f) === u)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(u);
    const net = fetch(u, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(u, r.clone()); return r.ok || !old ? r : old; });
    if (!old) return net;
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});
