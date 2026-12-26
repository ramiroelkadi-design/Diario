// Navegación: cada pantalla es {nav, hero, cielo, html, tras, sale}
import { $, $$ } from './util.js';
import { ventana, ponerCielo, estampas } from './marco.js';
import { verFotos } from './fotos.js';
import { tip } from './ui.js';

export const vistas = {}; let abierta = () => false, act = null, pila = [], saltos = new Map(), vieja = '';
export const siAbierta = f => { abierta = f; };
export const actual = () => act;
export const partes = () => (location.hash || '#/hoy').slice(2).split('/').map(decodeURIComponent);
export const ir = h => { if (location.hash === h) mostrar(); else location.hash = h; };
export const reemplazar = h => { history.replaceState(null, '', h); if (pila.length) pila[pila.length - 1] = h; vieja = h; };
// Cambia de pantalla sin dejar la actual en el historial
export const cambiar = h => { history.replaceState(null, '', h); pila.pop(); vieja = ''; return mostrar(); };
// Vuelve por el historial si se puede; si no, a la pantalla que corresponde
export const volver = a => { if (pila.length > 1) history.back(); else ir(a || '#/hoy'); };
export async function mostrar(op = {}) {
  if (!abierta()) return; const h = location.hash || '#/hoy', [n = 'hoy', a, b] = partes(), v = vistas[n] || vistas.hoy, misma = h === vieja && !op.nueva;
  if (act?.sale && !misma) { const r = await act.sale(n, a); if (r === false) return; }
  if (!misma) saltos.set(vieja, scrollY); const atras = pila.length > 1 && pila.at(-2) === h; if (atras) pila.pop(); else if (!misma) pila.push(h); vieja = h; act = v; act.n = n;
  const pinta = () => {
    const app = $('#app'); app.className = 'v v-' + (vistas[n] ? n : 'hoy'); app.innerHTML = v.html(a, b) || ''; tip(null);
    const px = typeof v.hero === 'function' ? v.hero(a, b) : v.hero ?? 148; ventana(px, misma ? 1 : 900); ponerCielo(v.cielo?.(a, b), op.cielo ?? (misma ? 1 : 1200));
    const nav = $('#nav'); nav.hidden = v.nav === null; $$('a', nav).forEach(x => { const on = x.dataset.n === v.nav; on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); });
    scrollTo(0, misma ? op.y ?? scrollY : atras ? saltos.get(h) || 0 : 0); v.tras?.(a, b); estampas(app); verFotos(app);
  };
  const y = scrollY; if (misma) { op.y = y; pinta(); return; }
  document.documentElement.dataset.dir = atras ? 'atras' : 'adelante';
  if (document.startViewTransition && !op.seco && !matchMedia('(prefers-reduced-motion: reduce)').matches && document.visibilityState === 'visible') { const t = document.startViewTransition(pinta); t.finished.catch(() => { }); t.ready.catch(() => { }); await t.updateCallbackDone.catch(e => { throw e; }); } else pinta();
}
export const refrescar = () => mostrar();
export const olvidar = () => { pila = []; saltos.clear(); vieja = ''; act = null; };
addEventListener('hashchange', () => mostrar());
