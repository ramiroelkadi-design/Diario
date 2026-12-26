// El marco de la app: el cielo de fondo, los colores según la hora y el tamaño de la ventana al cielo.
import { Cielo, colores, css, sol, fase, semilla, estampa } from './cielo.js';
import { $, $$, hoy } from './util.js';
import { S } from './estado.js';
import { raro } from './raros.js';

let cielo, alto = 0, alto0 = 0, propia = null, heroPx = 300, tope = null, animoHoy = 0;
export const elCielo = () => cielo;
export function iniciarMarco() {
  const c = $('#cielo'); medirAlto(); cielo = new Cielo($('canvas', c), { fecha: new Date(), animo: 0, semilla: semilla(hoy()), hy: .2 });
  addEventListener('resize', medirAlto); tema(); setInterval(() => { tema(); if (!propia && !document.hidden) cielo.poner({ fecha: new Date() }, 4000); }, 12e4);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => tema());
  addEventListener('scroll', visible, { passive: true }); document.addEventListener('visibilitychange', visible); visible();
}
// El teclado achica la ventana: el cielo se queda con la altura completa
function medirAlto() { const h = innerHeight, w = innerWidth; if (w !== alto0 || h > alto) { alto = h; alto0 = w; $('#cielo').style.height = h + 'px'; if (cielo) { cielo.medir(); ventana(tope ?? heroPx, 0); } } }
export const altoTotal = () => alto;
// px visibles de cielo. Con ventanas chicas el horizonte queda escondido detrás de la hoja y se ve solo cielo.
export function ventana(px, ms = 900) {
  heroPx = Math.round(px); const lleno = heroPx >= alto - 2, yh = lleno ? alto * .80 : heroPx >= 230 ? heroPx - 40 : Math.max(280, heroPx + 90);
  document.documentElement.style.setProperty('--hero', heroPx + 'px'); if (!cielo) return; const antes = cielo.corte, ahora = lleno ? 1 : Math.min(1, (heroPx + 40) / alto);
  cielo.corte = Math.max(antes, ahora); cielo.poner({ hy: Math.max(.04, 1 - yh / alto) }, ms || 1); clearTimeout(ventana.t); ventana.t = setTimeout(() => { cielo.corte = ahora; }, ms + 80); visible();
}
function visible() { if (!cielo) return; const v = !document.hidden && scrollY < heroPx; if (v && !cielo.vivo) cielo.animar(); else if (!v && cielo.vivo) cielo.parar(); }
// Sin argumentos vuelve al cielo de este momento. Con {fecha, animo, semilla} muestra el de una entrada.
export function ponerCielo(o, ms = 1400) { propia = o || null; cielo?.poner(o ? { fecha: o.fecha, animo: o.animo || 0, semilla: o.semilla ?? cielo.op.semilla, estrellas: .05, raro: o.raro || 0, velo: o.velo || 0, texto: lleno_() } : { fecha: new Date(), animo: animoHoy, semilla: semilla(hoy()), estrellas: estrellas(), raro: 0, velo: 0, texto: lleno_() }, ms); tema(o?.fecha); }
const lleno_ = () => heroPx >= alto - 2 ? 2 : 1;
export const cieloDeHoy = (m, ms = 1600) => { const cambia = m !== animoHoy; animoHoy = m; if (cambia && !propia) tema(); if (!propia) cielo?.poner({ animo: m, fecha: new Date(), estrellas: estrellas() }, ms); };
const estrellas = () => Math.min(.12, .035 + S.E.size / 4000); // cuantas más entradas, más estrellas

export function tema(fecha) {
  const f = fecha || propia?.fecha || new Date(), h = document.documentElement, t = S.loc.tema || 'auto', osc = t === 'oscuro' || (t === 'cielo' ? sol(f).alt < -2 : t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  h.dataset.modo = osc ? 'oscuro' : 'claro'; h.dataset.fase = fase(f); const s = sol(f), c = colores(s.alt, s.am, propia ? propia.animo || 0 : animoHoy);
  h.style.setProperty('--cz', css(c[0])); h.style.setProperty('--cm', css(c[1])); h.style.setProperty('--ch', css(c[2])); $('meta[name=theme-color]').content = css(c[0]); const l = c[1].concat(c[2]).reduce((a, x) => a + x, 0) / 6; h.style.setProperty('--velo', l < .27 ? 'rgba(150,172,255,.13)' : `rgba(13,24,58,${(.26 + .22 * Math.max(0, Math.min(1, (l - .25) / .5))).toFixed(2)})`); // vidrio más oscuro cuanto más claro es el cielo
  const m = propia ? propia.animo || 0 : animoHoy; h.style.setProperty('--som', `rgba(10,20,48,${(.05 + .20 * Math.max(0, Math.min(1, (l - .3) / .45)) + (m === 2 || m === 3 ? .22 : 0)).toFixed(2)})`);
  h.dataset.letra = S.loc.letra || 'serif'; h.style.setProperty('--txt', ['1.0625rem', '1.1875rem', '1.375rem'][S.loc.tam ?? 1]);
}

/* ---------- estampas: se pintan cuando están por verse ---------- */
const ojo = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { ojo.unobserve(x.target); cola.push(x.target); } if (cola.length && !turno) turno = requestAnimationFrame(pintar); }, { rootMargin: '250px' }), cola = []; let turno = 0;
function pintar() { const t0 = performance.now(); turno = 0; while (cola.length && performance.now() - t0 < 10) { const c = cola.shift(); if (!c.isConnected) continue; const [f, h, m, s] = c.dataset.est.split('|'), x = c.dataset.raro && raro(c.dataset.raro); try { estampa(c, x ? { ...x.op, hy: .16 } : { fecha: new Date(`${f}T${h}:00`), animo: +m, semilla: semilla(s), hy: +(c.dataset.hy || .2) }); c.classList.add('lista'); } catch (e) { console.warn(e); } } if (cola.length) turno = requestAnimationFrame(pintar); }
export const estampas = (r = document) => $$('canvas[data-est]:not(.lista)', r).forEach(c => ojo.observe(c));
// Las entradas importadas no traen hora: se les da una, siempre la misma para cada una
const HS = ['05:45', '06:20', '07:30', '09:10', '11:00', '15:20', '17:40', '18:50', '19:45', '20:20', '20:45', '22:10'];
export const horaDe = e => e.time || HS[Math.floor(semilla(e.id) * 100) % HS.length];
export const est = (e, w = 112, h = 112, c = '') => `<canvas class="est ${c}" width="${w}" height="${h}" data-est="${e.date}|${horaDe(e)}|${e.mood || 0}|${e.id}" aria-hidden="true"></canvas>`;
