// Mi diario. Subí el número de V al cambiar cualquier archivo de la app.
importScripts('./js/copia.js');
const V = 'diario-v2.3';
const APP = ['./', './index.html', './manifest.webmanifest', './css/app.css', './fuentes/piazzolla.woff2', './fuentes/piazzolla-italica.woff2', './fuentes/archivo.woff2', './iconos/icono-192.png', './iconos/icono-512.png', './iconos/insignia.png',
  ...['copia', 'app', 'util', 'iconos', 'boveda', 'estado', 'ui', 'marco', 'cielo', 'ruta', 'fotos', 'voz', 'drive', 'avisos', 'compas', 'importar', 'qr', 'qr-lib', 'raros', 'instalar'].map(n => `./js/${n}.js`), ...['entrar', 'piezas', 'hoy', 'escribir', 'leer', 'diario', 'listas', 'numeros', 'ajustes', 'importar', 'extras'].map(n => `./vistas/${n}.js`)];
const RAIZ = new URL('./', self.registration.scope).pathname;
const llenar = async () => { const c = await caches.open(V); await c.addAll(APP.map(u => new Request(u, { cache: 'reload' }))); };
self.addEventListener('install', e => e.waitUntil(llenar().then(async () => { if (!(await caches.keys()).some(k => /^diario-v2/.test(k) && k !== V)) await self.skipWaiting(); }))); // desde la primera versión se pasa directo; después espera a que el diario se cierre
// Solo borra cachés propias (prefijo diario-): el sitio comparte dominio con otras apps
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ks = (await caches.keys()).filter(k => k.startsWith('diario-') && k !== V); for (const k of ks) await caches.delete(k); await self.clients.claim();
  if (ks.includes('diario-v1')) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => { }); // la primera versión no sabe recargarse sola
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (u.origin !== location.origin || !u.pathname.startsWith(RAIZ)) return;
  if (r.method === 'POST' && u.pathname === RAIZ + 'compartir') return e.respondWith(recibir(r)); if (r.method !== 'GET') return;
  // Siempre desde la caché de esta versión, así los archivos no se mezclan entre versiones y anda sin internet
  e.respondWith((async () => { const c = await caches.open(V), k = r.mode === 'navigate' ? './index.html' : r, m = await c.match(k, { ignoreSearch: true }); if (m) return m; const x = await fetch(r.mode === 'navigate' ? './index.html' : r); if (x.ok) { e.waitUntil(c.match('./js/app.js').then(h => h ? c.put(k, x.clone()).catch(() => { }) : llenar().catch(() => { }))); } return x.clone(); })()); // otra app del mismo dominio puede vaciar la caché: se repone sola
});
// Compartir desde otra app: queda en el teléfono hasta que se abre el diario
async function recibir(r) {
  try { const f = await r.formData(), A = []; for (const x of f.getAll('archivos')) if (x && x.size) A.push({ name: x.name, type: x.type, blob: new Blob([await x.arrayBuffer()], { type: x.type }) }); await Copia.pone('compartido', { t: Date.now(), titulo: f.get('titulo') || '', texto: f.get('texto') || '', url: f.get('url') || '', archivos: A }); } catch (e) { console.warn(e); }
  return Response.redirect(RAIZ + '#/hoy', 303);
}
self.addEventListener('message', e => { if (e.data === 'activar') self.skipWaiting(); if (e.data === 'copia') e.waitUntil(copiar()); });
// Copia en Drive con la app cerrada: sube lo que quedó pendiente, ya cifrado
const copiar = async () => { const r = await Copia.subir(); if (r.ok) for (const c of await clients.matchAll({ type: 'window' })) c.postMessage('copiado'); return r; };
self.addEventListener('sync', e => { if (e.tag === 'copia') e.waitUntil(copiar()); });
self.addEventListener('periodicsync', e => { if (e.tag === 'copia') e.waitUntil(copiar().catch(() => { })); });

/* ---------- aviso diario ---------- */
const DICE = [['Tu cielo de hoy todavía está vacío', 'Una línea alcanza para guardarlo.'], ['¿Cómo está tu cielo?', 'Contalo en un minuto.'], ['Hoy también cuenta', 'Dos renglones y queda guardado.'], ['¿Qué te llevás de hoy?', 'Escribilo antes de que se borre.'], ['Tu diario te espera', 'Por voz o escrito, como te salga.'], ['Un minuto para vos', 'Lo que sea que tengas en la cabeza sirve.'], ['¿Qué fue lo mejor de hoy?', 'Una sola cosa ya es una entrada.']];
const llena = d => { const h = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 21), p = ((h / 864e5 + 2440587.5 - 2451550.1) / 29.530588853) % 1; return Math.abs(p - .5) < .022; };
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch { } const a = await Copia.lee('aviso').catch(() => null) || {}, u = await Copia.lee('ultima').catch(() => '') || '', n = new Date(), t = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`, k = Math.floor(n / 864e5) % DICE.length;
  let [ti, tx] = DICE[k]; if (d.k === 'prueba') { ti = 'Así te va a llegar el aviso'; tx = 'Solo aparece si ese día todavía no escribiste.'; } else if (u === t) { ti = 'Ya guardaste tu cielo de hoy'; tx = '¿Algo más para sumar?'; } else if (d.n === 2) { ti = 'Todavía estás a tiempo'; tx = 'Una línea y el día queda guardado.'; } else if (a.pend?.includes('luna') && llena(n)) { ti = 'Hoy hay luna llena'; tx = 'Si escribís, aparece un cielo que no tenés.'; } else if (a.momento && k % 2 === 0) { ti = a.momento[0].toUpperCase() + a.momento.slice(1) + ', una línea'; }
  await self.registration.showNotification(ti, { body: tx, icon: 'iconos/icono-192.png', badge: 'iconos/insignia.png', tag: 'diario', renotify: true, lang: 'es-AR', data: { ir: '#/hoy' }, actions: [{ action: 'escribir', title: 'Escribir' }, { action: 'minuto', title: 'En un minuto' }] });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const h = e.action ? '#/' + e.action : e.notification.data?.ir || '#/hoy'; e.waitUntil((async () => { for (const c of await clients.matchAll({ type: 'window', includeUncontrolled: true })) if (c.url.startsWith(self.registration.scope)) { try { await c.focus(); c.postMessage({ ir: h }); return; } catch { } } await clients.openWindow('./' + h); })()); });
