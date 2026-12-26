// Arranque: abrir y cerrar el diario, copia automática, actualizaciones y lo que llega de afuera.
import * as V from './boveda.js';
import { $, $$, esc, hoy, espera, ahora } from './util.js';
import { S, cargar, vaciar, leerLocal, alFallar, alGuardar, purgar, entradasDe, vivas } from './estado.js';
import { A, escuchar, aviso, sinAviso, cerrarHojas, hoja, fila, campo } from './ui.js';
import { iniciarMarco, ventana, tema, ponerCielo } from './marco.js';
import { vistas, mostrar, siAbierta, olvidar, ir, partes, actual, reemplazar, refrescar } from './ruta.js';
import { eligiendo, elegido_, soltarUrls } from './fotos.js';
import * as Dr from './drive.js';
import * as Av from './avisos.js';
import { mostrarEntrada, ocultar, alEntrar, conBio, conectar, conectadoAntes, activarHuella, puedeAvisar, prenderAviso } from '../vistas/entrar.js';
import { botonNube } from '../vistas/hoy.js';
import { editando, cerrarEd, flush } from '../vistas/escribir.js';
import { callar } from './voz.js';
import { ocupado, recibir, detectar } from '../vistas/importar.js';
import { limpiarBusqueda } from '../vistas/diario.js';
import { asoman } from '../vistas/ajustes.js';
import '../vistas/leer.js'; import '../vistas/listas.js'; import '../vistas/numeros.js'; import '../vistas/extras.js';

const fallo = e => aviso(e?.name === 'QuotaExceededError' ? 'No queda espacio en el teléfono. Liberá un poco para seguir guardando.' : 'Algo falló: ' + (e?.message || e), { ms: 9000 });
escuchar(fallo); alFallar(e => aviso('No se pudo guardar: ' + (e.message || e) + '. Liberá espacio en el teléfono.', { ms: 9000 })); alGuardar(() => Dr.pronto());
siAbierta(() => V.isOpen()); let abierto = false;

/* ---------- abrir y cerrar ---------- */
async function entrar(sigue) {
  await V.completar(); const mal = await cargar(); abierto = true; document.body.classList.toggle('discreto', !!S.loc.discreto); tema(); if (!sigue) olvidar(); $('#nav').hidden = false; ocultar(); toque();
  if (/^#\/conectar\//.test(location.hash)) reemplazar('#/hoy'); const [n] = partes(); if (!sigue && S.loc.directo && (!location.hash || n === 'hoy') && !entradasDe(hoy()).length && vivas().length) reemplazar('#/escribir');
  navigator.storage?.persisted?.().then(p => p || navigator.storage.persist()).catch(() => { }); await mostrar({ seco: 1 }); if (mal) aviso(`${mal} elementos están dañados y no se pudieron abrir.`); purgar();
  await Dr.mirar(); if (Dr.est.estado !== 'no') { Dr.sincronizar().then(r => r.trajo && !editando() && refrescar()); Dr.diaria(); Av.revisar(['luna'].filter(k => !S.C.raros?.[k])); } await conectadoAntes(); await recibir(); await novedades(); if (V.isOpen()) asoman();
}
alEntrar(entrar);
async function cerrar(auto) {
  if (!V.isOpen()) return; callar(); try { await cerrarEd(); } catch { } abierto = false; Dr.alSalir(); V.close(); vaciar(); limpiarBusqueda(); soltarUrls(); cerrarHojas(); sinAviso(); $$('.oyendo').forEach(n => n.remove()); $('#sel').hidden = true; $('#app').innerHTML = ''; $('#nav').hidden = true; olvidar(); if (!/^#\/(escribir|minuto|respirar)/.test(location.hash)) history.replaceState(null, '', '#/hoy');
  await mostrarEntrada(auto && document.visibilityState === 'visible'); aplicarNueva();
}
A.cerrojo = () => cerrar(false);
let salio = 0, quieto; const toque = () => { clearTimeout(quieto); quieto = setTimeout(() => ocupado || eligiendo() ? toque() : cerrar(false), 10 * 6e4); }; ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => V.isOpen() && toque(), { passive: true }));
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('tapado', document.visibilityState === 'hidden'); // en la lista de apps recientes se ve el cielo, no lo escrito
  if (document.visibilityState === 'hidden') { salio = Date.now(); if (!V.isOpen()) return; flush().catch(() => { }).then(() => Dr.alSalir()); if (eligiendo() || ocupado) return; if (!S.loc.cierre) cerrar(false); }
  else { const t = Date.now() - salio, p = eligiendo(); elegido_(); if (V.isOpen() && !p && !ocupado && t > S.loc.cierre * 6e4) cerrar(true); else if (!V.isOpen()) { if ($('#entrar .dedo')) conBio(true); } else if (Dr.est.estado !== 'no' && t > 6e4) Dr.sincronizar().then(r => r.trajo && !editando() && refrescar()); }
});

/* ---------- deslizar: entre entradas, meses y cielos ---------- */
let tq = null; addEventListener('touchstart', e => { tq = e.touches.length === 1 && !e.target.closest('.desl,.graf,.tira,dialog,textarea,input') ? [e.touches[0].clientX, e.touches[0].clientY, Date.now()] : null; }, { passive: true });
addEventListener('touchend', e => { if (!tq) return; const t = e.changedTouches[0], x = t.clientX - tq[0], y = t.clientY - tq[1], ms = Date.now() - tq[2], [n, a] = partes(); tq = null; if (Math.abs(x) < 70 || Math.abs(y) > 50 || ms > 600 || getSelection().toString()) return; const s = x < 0, b = n === 'e' ? $(s ? '.pn .ps' : '.pn .pa') : n === 'diario' && a === 'mes' && scrollY < 420 ? $$('[data-a=mesmov]')[s ? 1 : 0] : n === 'cielo' ? $$('[data-a=otrocielo]')[s ? 1 : 0] : null; if (b && !b.disabled) b.click(); }, { passive: true });

/* ---------- copia ---------- */
Dr.alCambiar(() => { const n = $('#nube'); if (n) n.outerHTML = botonNube(); }); Dr.alTraer(r => { if (editando()) return; if (r.fotos) return $$('img.falta').forEach(i => { i.classList.remove('falta'); i.removeAttribute('src'); }); });
async function porEnlace() { const l = Dr.leerEnlace(location.hash); if (!l) return false; history.replaceState(null, '', '#/hoy'); await conectar(l); return true; }
addEventListener('hashchange', () => { if (/^#\/conectar\//.test(location.hash)) porEnlace(); });

/* ---------- primeros pasos ---------- */
A.primeros = async () => {
  const con = puedeAvisar(), r = await hoja({ titulo: '¿Cuándo vas a escribir?', no: 'Ahora no', ok: con ? 'Avisame a esa hora' : 'Seguir', cuerpo: `<p>Los diarios se sostienen cuando van pegados a algo que ya hacés: después del gimnasio, con el café, antes de dormir.${con ? ' El aviso llega solo si ese día todavía no escribiste.' : ''}</p>${campo('Mi momento', 'm', 'autocomplete="off" placeholder="Después de…"')}${campo('A qué hora más o menos', 'h', 'type="time" required', '09:30')}` }); if (r) { await V.setMeta('aviso', { on: 0, momento: r.m.trim(), hora: r.h || '09:30' }); if (con) await prenderAviso(r.h || '09:30', r.m.trim()); }
  if (vivas().length) return; const t = await hoja({ titulo: '¿Ya tenías un diario?', no: 'Empiezo de cero', ok: 'Traerlo', cuerpo: '<p>Podés pasar tu Doc de Google o un Word completo. La app lo separa sola por fecha y lo revisás antes de guardar.</p>' }); if (t) ir('#/importar');
};
// Al pasar de la primera versión a esta, una sola vez
async function novedades() {
  if (S.loc.nov === 2) return; const vieja = S.loc.nov == null && vivas().length > 0 && !vivas().some(e => 'audios' in e); S.loc.nov = 2; await V.setMeta('local', { ...S.loc }); if (!vieja) return;
  await hoja({ titulo: 'Tu diario cambió por completo', no: '', ok: 'Ver mi diario', cuerpo: `<p>Está todo lo que ya tenías. Ahora <b>cada día tiene su propio cielo</b>, según la hora en que escribís y cómo estás. Con una línea alcanza para guardarlo.</p>` }); if (!(S.C.topics || []).length && vivas().length > 8) detectar({ callado: 1 });
}

/* ---------- versión nueva: se aplica al cerrar el diario, nunca mientras se escribe ---------- */
let espera_ = null; const aplicarNueva = () => { if (espera_ && !V.isOpen()) espera_.postMessage('activar'); };
if ('serviceWorker' in navigator) {
  let habia = !!navigator.serviceWorker.controller, ya = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!habia) { habia = true; return; } if (!ya && !V.isOpen()) { ya = true; location.reload(); } });
  navigator.serviceWorker.register('./sw.js').then(r => { const m = w => { if (!w) return; const l = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { espera_ = w; if (!V.isOpen()) aplicarNueva(); else aviso('Hay una versión nueva', { texto: 'Actualizar', hacer: async () => { await cerrar(false); }, ms: 9000 }); } }; w.addEventListener('statechange', l); l(); }; m(r.waiting); m(r.installing); r.addEventListener('updatefound', () => m(r.installing)); setInterval(() => r.update().catch(() => { }), 36e5); }).catch(() => { });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.ir && V.isOpen()) ir(e.data.ir); else if (e.data?.ir) history.replaceState(null, '', e.data.ir); if (e.data === 'copiado') Dr.mirar(); if (e.data === 'compartido' && V.isOpen()) recibir(); });
}

/* ---------- arranque ---------- */
(async () => {
  if (!window.isSecureContext || !crypto.subtle) { document.body.textContent = 'El cifrado necesita una dirección segura (https). Abrí la app desde su dirección de GitHub.'; return; }
  await leerLocal().catch(() => { }); if (!S.loc.v) try { const t = localStorage.getItem('diario.tema'); if (t) S.loc.tema = t; } catch { } iniciarMarco();
  try { await Dr.mirar(); if (await porEnlace()) { if (await V.vault() && !V.isOpen()) await mostrarEntrada(false); return; } await mostrarEntrada(true); } catch (e) { console.error(e); $('#entrar').innerHTML = `<div class="plena"><div class="cm"><h1>No se pudo abrir el diario</h1><p class="gde">${esc(e.message)}. Si estás en modo incógnito, abrilo en una ventana normal.</p></div></div>`; }
})();
