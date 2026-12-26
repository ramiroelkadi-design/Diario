// Conexión con Drive: vincular, traer lo que cambió en otro equipo y subir lo de este.
import * as V from './boveda.js';
import { S, cargar, local } from './estado.js';
import { hoy } from './util.js';
const C = self.Copia;

export const est = { estado: 'no', msg: '', at: 0 }; // no, bien, yendo, espera, error, sinred
const oyentes = new Set(); export const alCambiar = f => { oyentes.add(f); return () => oyentes.delete(f); };
const pon = (e, msg = '') => { est.estado = e; est.msg = msg; oyentes.forEach(f => f(est)); };
let alUnir = () => { }; export const alTraer = f => { alUnir = f; };
export const conexion = () => C.lee('drive');
export async function mirar() { const d = await conexion(); est.at = d?.at || 0; est.d = d; if (!d) return pon('no'); const cam = Object.keys(await C.lee('cambios') || {}).length; pon(d.error ? 'error' : cam || !d.at ? 'espera' : 'bien', d.error || ''); }

const equipo = () => { const u = navigator.userAgent; return /Android/.test(u) ? 'celular Android' : /iPhone|iPad/.test(u) ? 'iPhone' : /Windows/.test(u) ? 'compu con Windows' : /Mac/.test(u) ? 'Mac' : 'otro equipo'; };
// enlace: #/conectar/<implementación>/<código de un solo uso>
export const leerEnlace = t => { const m = /conectar\/([\w-]{20,})\/([\w-]{8,})/.exec(String(t)); return m && { url: `https://script.google.com/macros/s/${m[1]}/exec`, id: m[1], codigo: m[2] }; };
export async function vincular({ url, id, codigo }) {
  const u = self.DRIVE_PRUEBA || url, r = await C.pedir({ url: u }, { a: 'conectar', codigo, equipo: equipo() }); if (!r.token) throw new Error('Google no aceptó el enlace');
  await C.pone('drive', { url: u, id, token: r.token, rev: 0, at: 0, fotos: {}, desde: Date.now() }); await mirar(); return r;
}
export async function desvincular() { const d = await conexion(); try { if (d) await C.pedir(d, { a: 'olvidar' }, 15000); } catch { } await C.cambia('drive', () => undefined); await C.cambia('aviso', () => undefined); await mirar(); }
export const invitar = async () => { const d = await conexion(), r = await C.pedir(d, { a: 'invitar' }); return `${location.origin}${location.pathname}#/conectar/${d.id}/${r.codigo}`; };
export const diarios = async () => (await C.pedir(await conexion(), { a: 'lista' })).diarios || [];
export const leerDiario = async v => { const r = await C.pedir(await conexion(), { a: 'leer', v }); return r; };
export async function fijarRev(rev, fotos) { await C.cambia('drive', d => d && ({ ...d, rev, fotos: Object.fromEntries((fotos || []).map(i => [i, 1])) })); }

let corriendo = null, otra = false;
// Trae y sube. Si ya hay una en marcha, al terminar corre otra vez.
export function sincronizar(op = {}) { if (corriendo) { otra = true; return corriendo; } corriendo = pasar(op).finally(() => { corriendo = null; if (otra) { otra = false; sincronizar(); } }); return corriendo; }
async function pasar(op) {
  let d = await conexion(); if (!d) { pon('no'); return { nada: 1 }; } est.d = d;
  if (navigator.onLine === false) { pon('sinred'); return { nada: 1 }; }
  pon('yendo');
  try {
    const v = await V.vault(); let trajo = 0;
    for (let i = 0; i < 4; i++) {
      const e = await C.pedir(d, { a: 'estado', v: v.id }, 45000); if ((e.fotos || []).length !== Object.keys(d.fotos || {}).length) await C.cambia('drive', q => q && ({ ...q, fotos: Object.fromEntries((e.fotos || []).map(x => [x, 1])) }));
      if (e.rev && e.rev !== d.rev && V.isOpen()) { const x = await C.pedir(d, { a: 'leer', v: v.id }); const r = await V.unirMismo(x.texto); await C.cambia('drive', q => q && ({ ...q, rev: x.rev })); if (r.cambio) { trajo += r.cambio; await cargar(); await alUnir(r); } }
      else if (!e.rev && d.rev) await C.cambia('drive', q => q && ({ ...q, rev: 0, fotos: {} })); // borraron la copia: se sube entera de nuevo
      const s = await C.subir({ forzar: op.forzar && !i }); if (!s.conflicto) break; if (!V.isOpen()) { pon('espera'); return { nada: 1 }; } d = { ...await conexion(), rev: -1 };
    }
    await traerFotos(); await legible();
    await C.cambia('drive', q => q && ({ ...q, error: '', visto: Date.now() })); d = await conexion(); est.at = d.at; est.d = d; pon('bien'); return { ok: 1, trajo };
  } catch (e) {
    console.warn('Copia en Drive:', e.message); if (e.red) { pon(navigator.onLine === false ? 'sinred' : 'espera', e.message); return { error: e.message, red: 1 }; }
    const msg = e.cod === 'token' ? 'Este equipo ya no está conectado con tu Drive. Volvé a conectarlo.' : e.message; await C.cambia('drive', q => q && ({ ...q, error: msg })); pon('error', msg); return { error: msg };
  }
}
// Fotos y audios que subió otro equipo
async function traerFotos() {
  const d = await conexion(), v = await V.vault(), tengo = new Set(await V.binIds()), usadas = new Set([...S.E.values()].filter(e => !e.gone).flatMap(e => [...(e.photos || []), ...(e.audios || []).map(a => a.id)])), faltan = Object.keys(d.fotos || {}).filter(i => !tengo.has(i) && usadas.has(i));
  if (!faltan.length || !V.isOpen()) return; const r = await C.pedir(d, { a: 'tandas', v: v.id });
  for (const t of r.tandas.filter(t => t.ids.some(i => faltan.includes(i)))) { const x = await C.pedir(d, { a: 'leertanda', v: v.id, n: t.n }, 180000); await V.unirBinarios(x.texto); } alUnir({ fotos: 1 });
}
// Versión para leer: un documento de Google con todo el diario, sin cifrar. Solo si se activó.
export const hojaLegible = () => {
  const e = s => String(s || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), D = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const L = [...S.E.values()].filter(x => !x.del && (x.text || x.title) && !(x.openOn && x.openOn > hoy() && !x.opened)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  return '<html><head><meta charset="utf-8"></head><body>' + L.map(x => { const [y, m, d] = x.date.split('-').map(Number); return `<h2>${d}/${m}/${y}, ${D[new Date(y, m - 1, d).getDay()]}${x.time ? ' ' + x.time : ''}</h2>${x.title ? `<h3>${e(x.title)}</h3>` : ''}${e(x.text).split('\n').map(p => `<p>${p.replace(/^\[ \] /, '☐ ').replace(/^\[x\] /, '☑ ').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') || '&nbsp;'}</p>`).join('')}`; }).join('') + '</body></html>';
};
async function legible() {
  const d = await conexion(); if (!d.doc || !V.isOpen()) return; const h = hojaLegible(), k = await huella(h); if (k === d.docH) return;
  const r = await C.pedir(d, { a: 'documento', html: h, v: (await V.vault()).id }, 180000); await C.cambia('drive', q => q && ({ ...q, docH: k, docUrl: r.url }));
}
const huella = async t => { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))); return [...h.slice(0, 8)].map(x => x.toString(16).padStart(2, '0')).join(''); };
export async function ponerDocumento(on) { await C.cambia('drive', q => { if (!q) return; const n = { ...q, doc: on ? 1 : 0 }; if (!on) delete n.docH; return n; }); if (on) return sincronizar({ forzar: 0 }); const d = await conexion(); try { await C.pedir(d, { a: 'sindocumento', v: (await V.vault()).id }); } catch { } }

// Después de guardar algo se espera un rato y se sube junto. Al salir de la app sigue el service worker.
let reloj; export const pronto = (ms = 15000) => { clearTimeout(reloj); if (est.estado === 'no') return; if (est.estado === 'bien') pon('espera'); reloj = setTimeout(() => sincronizar(), ms); };
export async function alSalir() { clearTimeout(reloj); if (est.estado === 'no' || est.estado === 'bien') return; try { const r = await navigator.serviceWorker.ready; if (r.sync) await r.sync.register('copia'); else r.active?.postMessage('copia'); } catch { } }
export async function diaria() { try { const r = await navigator.serviceWorker.ready; if (r.periodicSync && (await navigator.permissions.query({ name: 'periodic-background-sync' })).state === 'granted') await r.periodicSync.register('copia', { minInterval: 20 * 36e5 }); } catch { } }
addEventListener('online', () => { if (est.estado !== 'no') sincronizar(); });
