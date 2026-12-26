// Pantalla de entrada: abrir con huella o contraseña, crear el diario o traerlo de otro equipo.
import * as V from '../js/boveda.js';
import { $, esc, ico, hoy, dSem, fDia, cap, espera, pl } from '../js/util.js';
import { S } from '../js/estado.js';
import { A, hoja, menu, aviso, sinAviso, campo, fila } from '../js/ui.js';
import { ventana, altoTotal, ponerCielo } from '../js/marco.js';
import { elegir } from '../js/fotos.js';
import * as Dr from '../js/drive.js';
import { raro } from '../js/raros.js';
import * as Av from '../js/avisos.js';
import { ir, olvidar } from '../js/ruta.js';

let entrar = async () => { }, bioAb = null; export const alEntrar = f => { entrar = f; };
const cj = $('#entrar'), err = m => { const p = $('.err', cj); if (p) p.textContent = m; };
const marca = `<div class="ent-m"><img src="iconos/icono-192.png" alt="">Diario</div>`;
const pantalla = (medio, pie) => { cj.hidden = false; cj.classList.remove('sale'); cj.innerHTML = `<div class="plena">${marca}<div class="cm">${medio}</div><div class="ent-p">${pie}</div></div>`; ventana(altoTotal()); ponerCielo(raro(S.loc.fondo)?.op, 900); };
export function ocultar() { cj.classList.add('sale'); setTimeout(() => { cj.hidden = true; cj.innerHTML = ''; }, 380); }

const fallos = () => { try { return JSON.parse(localStorage.getItem('diario.fallos')) || { n: 0, t: 0 }; } catch { return { n: 0, t: 0 }; } };
const ponerFallos = f => { try { localStorage.setItem('diario.fallos', JSON.stringify(f)); } catch { } };

export async function mostrarEntrada(solo) {
  const v = await V.vault(); if (!v) return bienvenida(); const h = hoy(), conClave = () => {
    pantalla(fecha(h), `<form id="fl"><label class="cla"><input name="p" type="password" autocomplete="current-password" placeholder="Contraseña" aria-label="Contraseña" required><button class="i" aria-label="Abrir">${ico('arrow-right')}</button></label></form><p class="err" role="alert"></p>${v.bio ? `<button class="lnk claro" data-a="conhuella">${ico('fingerprint')}Usar la huella</button>` : ''}<button class="lnk claro" data-a="olvide">Olvidé la contraseña</button>`);
    $('#fl').onsubmit = async ev => {
      ev.preventDefault(); const f = fallos(), esp = f.n >= 5 ? Math.min(300, 15 * 2 ** (f.n - 5)) * 1000 - (Date.now() - f.t) : 0, inp = ev.target.p; if (esp > 0) return err(`Esperá ${Math.ceil(esp / 1000)} segundos y probá de nuevo.`);
      const b = $('#fl button'); b.disabled = true; err('Abriendo…'); bioAb?.abort(); try { await V.openWithPassword(inp.value); } catch { ponerFallos({ n: f.n + 1, t: Date.now() }); err('Contraseña incorrecta'); b.disabled = false; inp.select(); return; }
      ponerFallos({ n: 0, t: 0 }); await entrar();
    };
  };
  A.conclave = () => { conClave(); $('#fl input').focus(); }; A.conhuella = () => mostrarEntrada(true);
  if (!v.bio) return conClave();
  pantalla(fecha(h), `<button class="dedo" data-a="huella" aria-label="Abrir con la huella">${ico('fingerprint')}</button><p class="err" role="alert">Tocá para abrir</p><button class="lnk claro" data-a="conclave">Usar la contraseña</button>`); if (solo) conBio(true);
}
const fecha = h => `<div class="cab-f"><i style="font:italic 400 1.5rem var(--serif)">${cap(dSem(h))}</i><h1 style="font-size:3rem">${fDia(h)}</h1></div>`;
export async function conBio(callado) {
  bioAb?.abort(); const ab = bioAb = new AbortController(); try { await V.openWithBio(ab.signal); } catch (e) { if (V.isOpen()) V.close(); if (!callado && !ab.signal.aborted) err(e.name === 'NotAllowedError' ? 'No se leyó la huella. Probá de nuevo o usá la contraseña.' : (e.message || 'No se pudo usar la huella')); return; }
  await entrar();
}
A.huella = () => conBio(false);
A.olvide = async () => {
  const r = await hoja({ titulo: 'Entrar con el código', clase: 'escribe', cuerpo: `<p>Es el código de 24 letras y números que guardaste al crear el diario. Después elegís una contraseña nueva.</p>${campo('Código', 'c', 'autocomplete="off" autocapitalize="characters" required autofocus')}`, ok: 'Entrar' }); if (!r) return;
  try { await V.openWithCode(r.c); } catch { return err('Ese código no es correcto'); } ponerFallos({ n: 0, t: 0 }); await entrar(); await cambiarClave(true);
};

/* ---------- primera vez ---------- */
export function bienvenida() {
  pantalla(`<h1 class="sube">Cada día tiene su cielo.</h1><p class="gde sube">Escribí una línea y guardás el tuyo. Queda cifrado en este equipo: solo lo abre tu contraseña o tu huella.</p>`, `<button class="b claro ancho sube" data-a="crear">Empezar mi diario</button><button class="lnk claro sube" data-a="yatengo">Ya tengo un diario</button>`);
}
A.crear = async () => {
  const r = await hoja({ titulo: 'Elegí una contraseña', clase: 'escribe', cuerpo: `<p>Es la llave del diario. Mejor una frase que te acuerdes que algo corto.</p>${campo('Contraseña', 'p', 'type="password" autocomplete="new-password" minlength="6" required autofocus')}${campo('Repetila', 'q', 'type="password" autocomplete="new-password" required')}<p class="err" role="alert" style="text-align:left"></p>`, ok: 'Crear mi diario', alAbrir: d => { const f = $('form', d); f.addEventListener('submit', e => { if (f.p.value !== f.q.value) { e.preventDefault(); e.stopImmediatePropagation(); $('.err', d).textContent = 'Las dos contraseñas no coinciden'; f.q.select(); } }, true); } });
  if (!r) return; aviso('Creando tu diario…', { ms: 20000 }); const code = await V.create(r.p); sinAviso(); navigator.storage?.persist?.(); await mostrarCodigo(code); await ofrecerHuella(); await entrar(); await A.primeros?.();
};
A.yatengo = async () => {
  const d = await Dr.conexion(), r = await hoja({ titulo: 'Traer mi diario', ok: '', no: 'Cancelar', cuerpo: (d ? fila('cloud-check', 'Desde mi Drive', 'Este equipo ya está conectado', '', 'value="drive"') : fila('link', 'Con un enlace de conexión', 'Lo creás desde el otro equipo, en Ajustes', '', 'value="enlace"')) + fila('file-arrow-up', 'Con el archivo de la copia', 'El que está en tu Drive o en Descargas', '', 'value="archivo"') }); if (!r) return;
  if (r._ === 'archivo') return abrirCopia(); if (r._ === 'drive') return desdeDrive();
  const e = await hoja({ titulo: 'Pegá el enlace', clase: 'escribe', cuerpo: campo('Enlace de conexión', 'u', 'type="url" required autofocus autocomplete="off"'), ok: 'Conectar' }), l = e && Dr.leerEnlace(e.u); if (e && !l) return aviso('Ese enlace no es de conexión'); if (l) await conectar(l);
};
// Vincula este equipo con Drive y, si allá hay un diario, ofrece abrirlo o unirlo
export async function conectar(l) {
  aviso('Conectando con tu Drive…', { ico: 'cloud-arrow-up', ms: 60000 }); let r; try { r = await Dr.vincular(l); } catch (e) { return aviso(e.message, { ms: 8000 }); } sinAviso();
  const v = await V.vault(); if (!v) { bienvenida(); if (r.diarios?.length) return desdeDrive(r.diarios); return aviso('Conectado con tu Drive. Creá tu diario y la copia se hace sola.', { ico: 'cloud-check', ms: 7000 }); }
  if (V.isOpen()) return despues(r.diarios); aviso('Conectado con tu Drive. Abrí el diario para hacer la primera copia.', { ico: 'cloud-check', ms: 7000 }); pendiente = r.diarios || [];
}
let pendiente = null; export const conectadoAntes = async () => { if (pendiente) { const p = pendiente; pendiente = null; await despues(p); } };
async function despues(L = []) {
  const v = await V.vault(), otro = L.find(d => d.v !== v.id && d.n), mismo = L.some(d => d.v === v.id);
  if (otro && !mismo) for (let mal = 0; ; mal = 1) {
    const r = await hoja({ titulo: 'En tu Drive ya hay un diario', clase: 'escribe', cuerpo: `<p>Tiene <b>${pl(otro.n, 'entrada', 'entradas')}</b>${otro.ult ? `, la última del ${fDia(otro.ult)}` : ''}. Si es tuyo, escribí la contraseña con la que lo creaste y los unimos: desde ahí este equipo y el otro comparten el mismo diario y la misma contraseña.</p>${campo('Contraseña de ese diario', 'p', 'type="password" autocomplete="current-password" required')}${noVa(mal)}`, ok: 'Unirlos', no: 'Dejarlos separados' }); if (!r) break;
    aviso('Uniendo los diarios…', { ms: 120000 });
    try { const x = await Dr.leerDiario(otro.v), q = await V.adoptar(x.texto, r.p); await Dr.fijarRev(x.rev); await entrar(true); aviso(`Listo, sumé ${pl(q.n, 'entrada', 'entradas')}.`, { ico: 'check-circle' }); if (await V.bioAvailable()) await ofrecerHuella(); break; }
    catch (e) { if (e.cod === 'clave') { sinAviso(); continue; } aviso(e.message, { ms: 7000 }); break; }
  }
  const s = await Dr.sincronizar({ forzar: 1 }); if (s.error) return aviso(s.error, { ms: 8000 }); if (!s.ok) return; aviso('Copia guardada en tu Drive. Desde ahora se hace sola.', { ico: 'cloud-check', ms: 7000 });
  const a = await Av.aviso_(); if (a?.on || !puedeAvisar()) return; await espera(1200); // con Drive conectado ya se puede mandar el aviso diario
  const r = await hoja({ titulo: '¿Te aviso para escribir?', cuerpo: `<p>Un aviso por día, y solo si todavía no escribiste. Lo cambiás cuando quieras en Ajustes.</p>${campo('A qué hora', 'h', 'type="time" required', a?.hora || '21:30')}`, ok: 'Activar el aviso', no: 'Ahora no' }); if (r) await prenderAviso(r.h, a?.momento);
}
export const puedeAvisar = () => Dr.est.estado !== 'no' && Av.hayAvisos() && Notification.permission !== 'denied';
export async function prenderAviso(hora, momento = '') { try { await Av.activar({ hora, dias: [1, 2, 3, 4, 5, 6, 7], momento }); aviso(`Listo. El aviso llega a las ${hora}, si no escribiste antes.`, { ico: 'bell-ringing', ms: 6000 }); return true; } catch (e) { aviso(e.message, { ms: 7000 }); } }
const noVa = mal => `<p class="err" role="alert" style="text-align:left">${mal ? 'Esa no es la contraseña de ese diario' : ''}</p>`;
async function desdeDrive(L, mal) {
  L ||= await Dr.diarios().catch(() => []); if (!L.length) return aviso('En tu Drive todavía no hay ninguna copia');
  if (L.length > 1) { const k = await menu('Hay más de un diario en tu Drive', L.map((x, i) => ({ v: String(i), t: pl(x.n, 'entrada', 'entradas'), i: 'book-open', d: x.ult ? 'La última, del ' + fDia(x.ult) : '' }))); if (!k) return; L = [L[+k]]; }
  const d = L[0], r = await hoja({ titulo: 'Encontré tu diario', clase: 'escribe', cuerpo: `<p><b>${pl(d.n, 'entrada', 'entradas')}</b>${d.ult ? `, la última del ${fDia(d.ult)}` : ''}.</p>${campo('Contraseña del diario', 'p', 'type="password" autocomplete="current-password" required autofocus')}${noVa(mal)}`, ok: 'Abrirlo acá' }); if (!r) return;
  aviso('Trayendo tu diario…', { ms: 120000 }); try { const x = await Dr.leerDiario(d.v); await V.importBackup(new Blob([x.texto]), r.p); await Dr.fijarRev(x.rev); sinAviso(); navigator.storage?.persist?.(); await ofrecerHuella(); await entrar(); Dr.sincronizar(); } catch (e) { if (e.cod === 'clave') { sinAviso(); return desdeDrive(L, 1); } aviso(e.message, { ms: 7000 }); }
}
export async function abrirCopia() {
  const L = await elegir('', true); if (!L.length) return; let cab = null; for (const f of L) { const h = await V.cabeceraDe(f).catch(() => null); if (h) { cab = f; break; } }
  if (!cab) return aviso('Ese archivo no es una copia de Mi diario', { ms: 6000 }); const h = await V.cabeceraDe(cab), v = await V.vault(), igual = v && V.isOpen() && h.id && h.id === v.id;
  for (let mal = 0; ; mal = 1) {
    const r = igual && !mal ? { p: '' } : await hoja({ titulo: 'Abrir la copia', clase: 'escribe', cuerpo: `<p>${esc(cab.name)}</p>${campo('Contraseña que tenía el diario en ese momento', 'p', 'type="password" autocomplete="current-password" required autofocus')}${noVa(mal)}`, ok: 'Abrir' }); if (!r) return;
    aviso('Abriendo la copia…', { ms: 120000 });
    try { const x = await V.importBackup(cab, r.p); for (const f of L) if (f !== cab) await V.unirBinarios(await f.text()); if (x.nuevo) { sinAviso(); navigator.storage?.persist?.(); await ofrecerHuella(); } await entrar(!x.nuevo); aviso((x.nuevo ? `Diario recuperado: ${pl(x.n, 'entrada', 'entradas')}.` : x.n ? `Copia combinada: ${pl(x.n, 'entrada nueva', 'entradas nuevas')}.` : 'Copia combinada. Ya tenías todas las entradas.') + (x.malos ? ` ${x.malos} elementos no se pudieron leer.` : ''), { ms: 7000 }); return; }
    catch (e) { if (e.cod === 'clave') { sinAviso(); continue; } return aviso(e.message, { ms: 7000 }); }
  }
}
A.abrircopia = abrirCopia;

/* ---------- llaves ---------- */
export async function mostrarCodigo(code) {
  await hoja({ titulo: 'Guardá este código', fija: true, no: '', ok: 'Listo', cuerpo: `<p>Es la única forma de entrar si te olvidás la contraseña. Nadie más lo tiene y no se puede recuperar.</p><p class="codigo">${code}</p><button type="button" class="b gris ancho" id="cc">${ico('copy')}Copiar código</button><label class="tilde" style="margin-top:12px"><input type="checkbox" required>Ya lo guardé fuera de este equipo</label>`, alAbrir: d => { $('#cc', d).onclick = async () => { try { await navigator.clipboard.writeText(code); $('#cc', d).lastChild.textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('.codigo', d)); } }; } });
}
export async function ofrecerHuella() {
  if (!await V.bioAvailable()) return; const r = await hoja({ titulo: 'Abrir con la huella', cuerpo: '<p>Es la misma que desbloquea el teléfono. La contraseña sigue funcionando.</p>', ok: 'Activar la huella', no: 'Ahora no' }); if (r) await activarHuella();
}
export async function activarHuella() {
  try { const m = await V.enableBio(); aviso('Huella activada', { ico: 'fingerprint' }); if (m === 'device') await hoja({ titulo: 'Un detalle sobre la huella', cuerpo: '<p>Tu equipo no puede cifrar directamente con la huella, así que la llave queda guardada en este navegador y la huella la habilita. Es cómodo, pero menos fuerte que la contraseña sola. Si preferís lo más seguro, desactivala en Ajustes.</p>', ok: 'Entendido', no: '' }); return true; }
  catch (e) { aviso(e.name === 'NotAllowedError' ? 'No se activó la huella. Podés probar de nuevo en Ajustes.' : 'No se pudo activar: ' + e.message, { ms: 6000 }); }
}
export async function cambiarClave(forzada) {
  const r = await hoja({ titulo: 'Contraseña nueva', clase: 'escribe', cuerpo: `${forzada ? '' : campo('Contraseña actual', 'o', 'type="password" autocomplete="current-password" required autofocus')}${campo('Contraseña nueva', 'p', 'type="password" minlength="6" autocomplete="new-password" required')}${campo('Repetila', 'q', 'type="password" autocomplete="new-password" required')}`, ok: 'Cambiar' }); if (!r) return;
  if (r.p !== r.q) { aviso('Las dos contraseñas no coinciden'); return cambiarClave(forzada); } if (!forzada && !await V.checkPassword(r.o)) return aviso('La contraseña actual no es correcta');
  await V.setPassword(r.p); Dr.pronto(500); aviso('Contraseña cambiada. La copia de Drive se actualiza sola; las copias viejas se abren con la anterior.', { ms: 8000 });
}
