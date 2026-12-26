// Mi diario. Subí el número de V al actualizar la app.
const V = 'diario-v1';
const SHELL = ['./', './index.html', './app.css', './app.js', './boveda.js', './importar.js', './arana.svg', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './fonts/literata.woff2', './fonts/literata-italic.woff2', './fonts/familjen.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Solo borra cachés propias (prefijo diario-): el sitio comparte dominio con otras apps.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('diario-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Siempre desde la caché de esta versión, así los archivos nunca se mezclan entre versiones. Funciona sin internet.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(caches.open(V).then(c => c.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true })).then(m => m || fetch(r)));
});
