// Cielos por descubrir: doce cielos que casi nunca se ven. Aparecen solos según lo que se escribe.
import { hoy, mas, dif, D, norm, pl, num } from './util.js';
import { S, vivas, sellada, datos, animos, conf } from './estado.js';
import { luna, sol } from './cielo.js';

// [clave, número en el dibujo, nombre, cómo se descubre, hora, clima, qué pasó, ícono]
const L = [
  ['fugaz', 7, 'Estrella fugaz', 'Escribí siete días seguidos', '22:40', 4, 'Escribiste siete días seguidos.', 'shooting-star'], ['luna', 4, 'Luna llena', 'Escribí un día de luna llena', '21:40', 4, 'Escribiste un día de luna llena.', 'moon'], ['bandada', 2, 'Bandada', 'Nombrá a cinco personas en tus entradas', '19:52', 4, 'Ya pasaron cinco personas por tu diario.', 'bird'],
  ['halo', 6, 'Halo de sol', 'Escribí en un solsticio o un equinoccio', '10:00', 4, 'Escribiste justo cuando cambiaba la estación.', 'sun'], ['alba', 5, 'Primera luz', 'Escribí antes de que salga el sol', '05:26', 4, 'Escribiste antes de que saliera el sol.', 'sun-horizon'], ['relampago', 1, 'Relámpago', 'Escribí un día de tormenta. También cuentan', '20:35', 1, 'Escribiste en un día de tormenta. Esos también cuentan.', 'lightning'],
  ['arcoiris', 3, 'Arcoíris', 'Que después de una tormenta venga un día despejado', '16:30', 3, 'Después de una tormenta, despejó.', 'rainbow'], ['lactea', 8, 'Vía Láctea', 'Juntá cincuenta días escritos', '23:50', 5, 'Juntaste cincuenta días escritos.', 'star-four'], ['cometa', 9, 'Cometa', 'Llegá a diez mil palabras', '21:12', 4, 'Llegaste a diez mil palabras.', 'planet'],
  ['eclipse', 11, 'Eclipse', 'Juntá cien días escritos', '20:42', 4, 'Juntaste cien días escritos.', 'circle'], ['aurora', 10, 'Aurora austral', 'Escribí treinta días seguidos', '23:20', 4, 'Escribiste treinta días seguidos.', 'wind'], ['lluvia', 12, 'Lluvia de estrellas', 'Escribí en las cuatro estaciones', '03:10', 5, 'Tu diario ya vio las cuatro estaciones.', 'sparkle']
];
export const RAROS = L.map(([k, r, n, h, hora, animo, y, i]) => ({ k, r, n, h, y, i, op: { fecha: new Date(`2026-12-20T${hora}:00-03:00`), animo, raro: r, semilla: 1 + r * .73 } }));
export const raro = k => RAROS.find(x => x.k === k);
export const llena = d => { const p = luna(new Date(D(d).getTime() + 21 * 36e5)); return Math.abs(p - .5) < .022; };
// Solsticios y equinoccios caen en estos días, según el año
export const bisagra = d => ({ '03-20': 'equinoccio', '03-21': 'equinoccio', '06-20': 'solsticio', '06-21': 'solsticio', '09-22': 'equinoccio', '09-23': 'equinoccio', '12-21': 'solsticio', '12-22': 'solsticio' })[d.slice(5)];
const estacion = d => { const m = d.slice(5); return m >= '12-21' || m < '03-21' ? 0 : m < '06-21' ? 1 : m < '09-21' ? 2 : 3; };
const alba = e => { if (!e.time || e.time < '03:30' || e.time > '08:30') return false; return sol(new Date(`${e.date}T${e.time}:00`)).alt < 0; };

// Para cada cielo: el día en que apareció, o cuánto falta
export function descubiertos() {
  const es = vivas().filter(e => e.date <= hoy()).sort((a, b) => a.date.localeCompare(b.date) || a.crt - b.crt), ds = [...new Set(es.map(e => e.date))], an = animos(), R = {}, pone = (k, d) => { R[k] ||= d; };
  let seg = 0, ant = ''; const quien = new Set(), est = new Set(); let w = 0;
  for (const d of ds) { seg = ant && dif(ant, d) === 1 ? seg + 1 : 1; ant = d; if (seg >= 7) pone('fugaz', d); if (seg >= 30) pone('aurora', d); if (llena(d)) pone('luna', d); if (bisagra(d)) pone('halo', d); est.add(estacion(d)); if (est.size === 4) pone('lluvia', d); }
  if (ds.length >= 50) R.lactea = ds[49]; if (ds.length >= 100) R.eclipse = ds[99];
  for (const e of es) { if (!sellada(e)) { const m = datos(e); w += m.words; m.who.forEach(x => quien.add(norm(x))); } if (w >= 1e4) pone('cometa', e.date); if (quien.size >= 5) pone('bandada', e.date); if (alba(e)) pone('alba', e.date); }
  const A = [...an].filter(([d]) => ds.includes(d)).sort((a, b) => a[0].localeCompare(b[0])); A.forEach(([d, m], i) => { if (Math.round(m) === 1) pone('relampago', d); if (Math.round(m) >= 4 && i && Math.round(A[i - 1][1]) === 1 && dif(A[i - 1][0], d) <= 3) pone('arcoiris', d); });
  const cur = ant && dif(ant, hoy()) <= 1 ? seg : 0, falta = { fugaz: [cur, 7, 'días seguidos'], aurora: [cur, 30, 'días seguidos'], lactea: [ds.length, 50, 'días'], eclipse: [ds.length, 100, 'días'], cometa: [w, 1e4, 'palabras'], bandada: [quien.size, 5, 'personas'], lluvia: [est.size, 4, 'estaciones'] };
  return { R, falta, dias: ds.length, cur, hoy: ant === hoy() };
}
// Lo que ya estaba descubierto y no se mostró todavía. Al mostrarlo queda anotado.
export const nuevos = () => { const { R } = descubiertos(), v = S.C.raros || {}; return RAROS.filter(x => R[x.k] && !v[x.k]); };
export const anotar = ks => { const { R } = descubiertos(); return conf({ raros: { ...(S.C.raros || {}), ...Object.fromEntries(ks.map(k => [k, R[k] || hoy()])) } }); };
// El que está al alcance hoy mismo, para contarlo en la pantalla de Hoy
export function alcance() {
  const { R, falta, hoy: ya } = descubiertos(), t = hoy(), v = k => !R[k] && !S.C.raros?.[k], x = (k, s) => ({ ...raro(k), s }); if (ya) return null;
  if (v('luna') && llena(t)) return x('luna', 'Hoy hay luna llena. Si escribís, aparece un cielo que no tenés.'); if (v('halo') && bisagra(t)) return x('halo', `Hoy es ${bisagra(t)}. Si escribís, aparece un cielo que no tenés.`);
  for (const k of ['fugaz', 'lactea', 'eclipse', 'aurora']) if (v(k)) { const [a, b, u] = falta[k], f = b - a; if (f >= 1 && f <= (u === 'días' ? 3 : 2)) return x(k, f === 1 ? 'Con la entrada de hoy aparece un cielo que no tenés.' : `Faltan ${f} días para un cielo que no tenés.`); }
  return null;
}
