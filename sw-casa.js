const CACHE = 'casa-v1';
const ARCHIVOS = ['./casa.html', './casa-icono.svg', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('casa-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Solo el mismo origen y www.gstatic.com (SDK de Firebase). Firestore y Authentication no se tocan.
  if (url.origin !== self.location.origin && url.hostname !== 'www.gstatic.com') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const guardado = await cache.match(req, { ignoreSearch: true });
      const red = fetch(req).then(r => {
        if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone());
        return r;
      }).catch(() => null);
      if (guardado) { e.waitUntil(red); return guardado; }
      const r = await red;
      if (r) return r;
      if (req.mode === 'navigate') return (await cache.match('./casa.html')) || Response.error();
      return Response.error();
    })
  );
});
