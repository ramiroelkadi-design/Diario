// Lo que la app tiene en memoria mientras está abierta, y todo lo que se calcula a partir de eso.
import * as V from './boveda.js';
import { norm, hoy, mas, dif, lunes, media, D } from './util.js';

export const S = { E: new Map(), L: new Map(), F: new Map(), M: new Map(), C: {}, loc: {} };
const CONF0 = { id: 'conf', topics: [], measures: [{ id: 'energia', t: 'Energía', k: 'scale' }, { id: 'sueno', t: 'Cómo dormí', k: 'scale' }, { id: 'desperte', t: 'Veces que me desperté', k: 'num' }], guias: [], meta: 7 };
export const LOC0 = { cierre: 1, letra: 'serif', tam: 1, tema: 'auto', memo: 1, discreto: 0, directo: 0 };
const cache = new Map(); let trx = null, onError = () => { }, onGuardar = () => { };
export const alFallar = f => { onError = f; }, alGuardar = f => { onGuardar = f; };

/* ---------- cargar y guardar ---------- */
const MAPA = { entry: 'E', list: 'L', phrase: 'F', day: 'M' };
export async function cargar() {
  const a = await V.loadAll(); for (const k in MAPA) S[MAPA[k]] = new Map(a[k].map(o => [o.id, o]));
  const c = a.conf[0] || {}; S.C = { ...CONF0, ...c }; trx = null; cache.clear();
  if (!S.loc.v) await local({ v: 2, ...(c.autolock != null ? { cierre: c.autolock } : {}), ...(c.size != null ? { tam: c.size } : {}), ...(c.mem === 0 ? { memo: 0 } : {}), ...(c.lastBackup ? { copia: c.lastBackup } : {}) }); // ajustes que en la primera versión viajaban con el diario
  return a.bad;
}
export function vaciar() { for (const k in MAPA) S[MAPA[k]] = new Map(); S.C = {}; trx = null; cache.clear(); }
export async function guardar(k, o) {
  o.upd = Math.max(Date.now(), (o.upd || 0) + 1); if (MAPA[k]) S[MAPA[k]].set(o.id, o);
  try { await V.put(k, o); } catch (e) { onError(e); throw e; }
  if (k === 'entry') anotarUltima(); onGuardar(k, o);
}
export const conf = p => { Object.assign(S.C, p); return guardar('conf', S.C); };
export async function leerLocal() { S.loc = { ...LOC0, ...(await V.getMeta('local') || {}) }; return S.loc; }
export async function local(p) { Object.assign(S.loc, p); await V.setMeta('local', { ...S.loc }); }
// Fecha de la última entrada, sin contenido: la usan el aviso diario y la copia
const anotarUltima = () => { const u = vivas().reduce((a, e) => e.date > a && e.date <= hoy() ? e.date : a, ''); return V.setMeta('ultima', u).catch(() => { }); };

/* ---------- entradas ---------- */
export const vivas = () => [...S.E.values()].filter(e => !e.del);
export const ordenadas = () => vivas().sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')) || (b.crt || 0) - (a.crt || 0));
export const sellada = e => e.openOn && e.openOn > hoy() && !e.opened;
export const nueva = (p = {}) => ({ id: V.uid(), date: hoy(), time: '', title: '', text: '', mood: 0, fav: false, photos: [], audios: [], openOn: '', crt: Date.now(), ...p });
export const vacia = e => !(e.text || '').trim() && !(e.title || '').trim() && !e.photos?.length && !e.audios?.length;
const grab = (t, ch) => [...new Set([...t.matchAll(new RegExp(`(?:^|[\\s(¡¿"])${ch}([\\p{L}\\p{N}_-]*\\p{L}[\\p{L}\\p{N}_-]*)`, 'gu'))].map(m => m[1]))];
// Temas y personas que la app reconoce sin que escribas # ni @
const topicRx = () => trx ||= (S.C.topics || []).map(p => ({ ...p, rx: new RegExp(`(?<![\\p{L}\\p{N}])(?:${p.w.map(w => norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}])`, 'u') }));
export const ponerTemas = l => { trx = null; cache.clear(); return conf({ topics: l }); };
export const olvidarCache = () => { trx = null; cache.clear(); };
export function datos(e) {
  let c = cache.get(e.id); if (c && c.upd === e.upd) return c;
  const t = (e.title || '') + '\n' + (e.text || '');
  c = { upd: e.upd, tags: grab(t, '#').map(x => x.toLowerCase()), who: grab(t, '@'), n: norm(t), words: (t.match(/[\p{L}\p{N}]+/gu) || []).length };
  for (const p of topicRx()) { const l = c[p.k]; if (!l.some(x => norm(x) === norm(p.t)) && p.rx.test(c.n)) l.push(p.t); }
  cache.set(e.id, c); return c;
}
export function contar(k, es = vivas()) { const c = new Map(); for (const e of es) if (!sellada(e)) for (const t of datos(e)[k]) { const n = norm(t), o = c.get(n) || { t, n: 0, m: 0, mn: 0, ult: '' }; o.n++; if (e.date > o.ult) o.ult = e.date; if (e.mood) { o.m += e.mood; o.mn++; } c.set(n, o); } return [...c.values()].sort((a, b) => b.n - a.n); }

/* ---------- días ---------- */
export const dia = d => S.M.get('d-' + d) || { id: 'd-' + d, date: d, v: {} };
export const guardarDia = o => guardar('day', o);
export const entradasDe = d => vivas().filter(e => e.date === d).sort((a, b) => (a.time || '').localeCompare(b.time || '') || a.crt - b.crt);
export function animoDe(d, es) { const m = S.M.get('d-' + d)?.mood; if (m) return m; const a = (es || entradasDe(d)).filter(e => e.mood).map(e => e.mood); return a.length ? Math.round(media(a)) : 0; }
export function animos() { const m = new Map(); for (const e of vivas()) if (e.mood) m.set(e.date, [...(m.get(e.date) || []), e.mood]); const r = new Map([...m].map(([d, a]) => [d, media(a)])); for (const o of S.M.values()) if (o.mood) r.set(o.date, o.mood); return r; }
export const porDia = () => { const m = new Map(); for (const e of vivas()) (m.get(e.date) || m.set(e.date, []).get(e.date)).push(e); return m; };
// Racha: cuenta los días escritos y perdona uno cada siete
export function rachas(hasta = hoy()) {
  const ds = [...new Set(vivas().map(e => e.date))].filter(d => d <= hasta).sort(), set = new Set(ds);
  const tramo = fin => { let d = fin, n = 0, desdeLibre = 99, libre = ''; for (;;) { if (set.has(d)) { n++; desdeLibre++; } else if (desdeLibre >= 6 && set.has(mas(d, -1))) { desdeLibre = 0; libre ||= d; } else break; d = mas(d, -1); } return { n, libre }; };
  const cur = set.has(hasta) ? tramo(hasta) : set.has(mas(hasta, -1)) || set.has(mas(hasta, -2)) ? (() => { const t = tramo(mas(hasta, -1)); return t; })() : { n: 0, libre: '' };
  let best = 0; for (let i = ds.length - 1; i >= 0; i--) if (!set.has(mas(ds[i], 1))) best = Math.max(best, tramo(ds[i]).n);
  const w = lunes(hasta); return { cur: cur.n, best: Math.max(best, cur.n), dias: ds.length, hoy: set.has(hasta), libreUsado: cur.libre && dif(cur.libre, hasta) < 7 ? cur.libre : '', semana: ds.filter(d => d >= w).length, ult: ds.at(-1) || '' };
}

/* ---------- listas ---------- */
export const listas = (k, arch = false) => [...S.L.values()].filter(l => (l.kind === k) && !l.del && !!l.arch === arch).sort((a, b) => (a.pos ?? 1e15 - a.crt) - (b.pos ?? 1e15 - b.crt));
export const avance = l => l.items.length ? l.items.filter(i => i.d).length / l.items.length : 0;
// Un hábito puede ser diario, de ciertos días (wd: 1 lunes ... 7 domingo) o de tantas veces por semana (xs)
export const toca = (i, d) => !i.wd?.length || i.wd.includes(((D(d).getDay() + 6) % 7) + 1);
export function habito(i, t = hoy()) {
  const s = new Set(i.days || []), w = lunes(t), sem = [...s].filter(d => d >= w && d <= t).length;
  let n = 0;
  if (i.xs) { const cuenta = l => { let k = 0; for (let j = 0; j < 7; j++) if (s.has(mas(l, j))) k++; return k; }; if (cuenta(w) >= i.xs) n++; for (let l = mas(w, -7); cuenta(l) >= i.xs; l = mas(l, -7)) n++; }
  else { const min = [...s].sort()[0]; let d = s.has(t) ? t : mas(t, -1); while (min && d >= min) { if (s.has(d)) n++; else if (toca(i, d)) break; d = mas(d, -1); } }
  return { hecho: s.has(t), n, sem, meta: i.xs || (i.wd?.length || 7), mes: [...s].filter(d => d > mas(t, -30)).length };
}
const caidas = l => (l.ev || []).filter(e => e.k === 'si').map(e => e.date).sort();
export function evitar(l) {
  const s = caidas(l), t = hoy(), last = s.at(-1), desde = l.since || t, cur = dif(last || desde, t), pts = [desde, ...s, t]; let best = 0;
  for (let i = 1; i < pts.length; i++) best = Math.max(best, dif(pts[i - 1], pts[i])); const w = lunes(t);
  return { s, last, cur: Math.max(0, cur), best, semana: s.filter(d => d >= w).length, aguante: (l.ev || []).filter(e => e.k === 'no').length };
}

/* ---------- papelera ---------- */
export async function borrar(k, o) { o.del = Date.now(); await guardar(k, o); }
export async function revivir(k, o) { delete o.del; await guardar(k, o); }
export async function eliminar(k, o) { for (const p of [...(o.photos || []), ...(o.audios || []).map(a => a.id)]) await V.delItem(p); await guardar(k, { id: o.id, del: o.del || Date.now(), gone: 1 }); }
export async function purgar() { for (const [m, k] of [['E', 'entry'], ['L', 'list'], ['F', 'phrase']]) for (const o of [...S[m].values()]) if (o.del && !o.gone && Date.now() - o.del > 30 * 864e5) await eliminar(k, o); }
