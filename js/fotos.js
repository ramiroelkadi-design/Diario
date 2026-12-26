// Fotos: se achican, se cifran y se muestran sin salir del teléfono.
import * as V from './boveda.js';
import { $, $$, esc, ico, fLarga, norm, hoy } from './util.js';
import { S } from './estado.js';

const urls = new Map();
export async function url(id, tipo) { if (!urls.has(id)) { const b = await V.getBin(id, tipo); if (!b) return ''; urls.set(id, URL.createObjectURL(b)); } return urls.get(id); }
export function soltarUrls() { for (const u of urls.values()) URL.revokeObjectURL(u); urls.clear(); }
const ojo = new IntersectionObserver(es => es.forEach(async x => { if (!x.isIntersecting) return; ojo.unobserve(x.target); const n = x.target, u = await url(n.dataset.foto).catch(() => ''); if (u) { n.onload = () => n.classList.add('lista'); n.src = u; } else { n.classList.add('falta'); n.alt = 'Esta foto todavía no llegó a este equipo'; } }), { rootMargin: '400px' });
export const verFotos = (r = document) => $$('img[data-foto]:not([src])', r).forEach(i => ojo.observe(i));

export async function achicar(file, lado = 1600) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, lado / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close();
  return new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('No se pudo leer la foto')), 'image/jpeg', .82));
}
export async function sumarFoto(file) { const id = V.uid(), b = await achicar(file); await V.putBin(id, 'photo', b); return id; }

let elegido = 0; export const eligiendo = () => Date.now() < elegido; export const elegir_ = (ms = 5 * 6e4) => { elegido = Date.now() + ms; }; export const elegido_ = () => { elegido = 0; };
export const elegir = (accept, multi, camara) => new Promise(r => {
  elegir_(); const i = document.createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.multiple = !!multi; if (camara) i.capture = 'environment'; i.hidden = true;
  i.onchange = () => { r([...i.files]); i.remove(); }; i.oncancel = () => { r([]); i.remove(); }; document.body.append(i); i.click(); // en el documento: suelto, el navegador lo puede descartar
});

// Visor a pantalla completa, se pasa deslizando
export async function visor(L, i = 0) { // L: [{id, e}]
  const d = document.createElement('dialog'); d.className = 'visor'; d.innerHTML = `<div class="tira">${L.map(x => `<figure><img data-foto="${x.id}" alt="Foto"></figure>`).join('')}</div><header><button class="i" data-x aria-label="Cerrar">${ico('x')}</button><span></span>${L[0].e ? `<a class="i" aria-label="Ver la entrada">${ico('arrow-right')}</a>` : ''}</header>`;
  document.body.append(d); d.showModal(); const t = $('.tira', d), s = $('header span', d), a = $('header a', d); verFotos(d);
  const pone = () => { const k = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)), x = L[k]; if (!x) return; s.textContent = [x.e ? fLarga(x.e.date) : '', L.length > 1 ? `${k + 1} de ${L.length}` : ''].filter(Boolean).join(', '); if (a && x.e) a.href = '#/e/' + x.e.id; };
  t.scrollLeft = i * t.clientWidth; pone(); t.addEventListener('scroll', pone, { passive: true }); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target.closest('[data-x],a') || e.target.tagName === 'FIGURE') d.close(); });
}
