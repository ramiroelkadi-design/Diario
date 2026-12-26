// Escribir: hoja en blanco, dictado, fotos, notas de voz, guías y etiquetas.
import * as V from '../js/boveda.js';
import { $, $$, esc, ico, hoy, ahora, mas, fRel, fLarga, norm, cap, momento, pl, clima, vibra, ANIMO } from '../js/util.js';
import { S, nueva, vacia, guardar, contar, datos, borrar, revivir, entradasDe, animoDe, dia, guardarDia } from '../js/estado.js';
import { A, hoja, menu, aviso, campo } from '../js/ui.js';
import { ponerCielo, elCielo } from '../js/marco.js';
import { semilla } from '../js/cielo.js';
import { vistas, ir, reemplazar, cambiar, volver } from '../js/ruta.js';
import { elegir, sumarFoto, url, verFotos, achicar } from '../js/fotos.js';
import { dictar, callar, dictando, grabar, hayDictado, hayGrabador, acomodar } from '../js/voz.js';
import { GUIAS, RETOMAR, PREG, preguntas } from '../js/compas.js';
import { animosFila } from './piezas.js';

export let ed = null; let reloj, borrador = null, cola = null, graba = null;
export const editando = () => ed;
A.escribir = (p = {}) => { borrador = p; ir('#/escribir'); };
A.contar = () => A.escribir({ voz: 1 }); A.fotoya = async () => { const L = await elegir('image/*', true); if (L.length) A.escribir({ fotos: L }); };

// La hoja nueva arranca con niebla y se despeja a medida que escribís
const niebla = e => ed?.nueva ? Math.max(0, .9 * (1 - (e.text.match(/[\p{L}\p{N}]+/gu) || []).length / 45)) : 0;
const cieloDe = e => ({ fecha: momento(e.date, e.time || ahora()), animo: e.mood || 0, semilla: semilla(e.id), velo: niebla(e) }); let vel = 0;
const despejar = () => { const v = niebla(ed.e); if (Math.abs(v - vel) > .015) { vel = v; elCielo().poner({ velo: v }, 1200); } };
vistas.escribir = {
  nav: null, hero: 104, cielo: () => ed && cieloDe(ed.e),
  html(id, b) {
    if (id && id !== 'nueva' && id !== 'voz') { if (ed?.e.id !== id) { const o = S.E.get(id); if (!o || o.del) { queueMicrotask(() => cambiar('#/hoy')); return ''; } ed = { e: structuredClone(o), orig: structuredClone(o) }; } if (b === 'mas') ed.e.text = (ed.e.text || '').trimEnd() + (ed.e.text ? `\n\n${ahora()} hs\n` : ''); }
    else { const { voz, fotos, q, ...p } = borrador || {}; cola = { voz: voz || id === 'voz', fotos }; borrador = null; ed = { nueva: 1, e: nueva({ time: ahora(), mood: entradasDe(p.date || hoy()).length ? 0 : dia(p.date || hoy()).mood || 0, ...(q ? { q } : {}), ...p }) }; }
    const e = ed.e; e.photos ||= []; e.audios ||= [];
    return `<header class="cab"><div class="cab-b"><button class="i" data-a="cerrarhoja" aria-label="Volver">${ico('arrow-left')}</button><button class="fch" data-a="fecha" id="fch">${fechaTxt(e)}</button><span class="e"></span><span id="guardado" aria-live="polite"></span><button class="b claro" data-a="listo">Listo</button></div></header>
    <div class="hoja escr"><input class="tit" id="tit" placeholder="Título, si querés" value="${esc(e.title)}" aria-label="Título" autocomplete="off" enterkeyhint="next">${e.q ? `<div class="qed"><q>${esc(e.q)}</q><button class="i" data-a="sinq" aria-label="Quitar la pregunta">${ico('x')}</button></div>` : ''}<div class="ta"><div class="esp" id="esp" aria-hidden="true"></div><textarea id="tx" aria-label="Texto" placeholder="${e.q ? 'Con una línea alcanza' : 'Contá qué pasó'}" autocapitalize="sentences" spellcheck="true">${esc(e.text)}</textarea></div><div class="adj" id="adj">${adjuntos()}</div>${e.openOn ? `<p class="sua peq" style="margin-top:18px">${ico('envelope-simple')}Es una carta: se cierra hasta el ${fLarga(e.openOn).toLowerCase()}.</p>` : ''}</div>
    <div class="suger" id="suger" hidden></div>
    <div class="barra" role="toolbar" aria-label="Agregar"><button class="i" data-a="foto" aria-label="Foto">${ico('image')}</button><button class="i" data-a="chk" aria-label="Checklist">${ico('list-checks')}</button><button class="i" data-a="guias" aria-label="Guías para escribir">${ico('sparkle')}</button>${hayDictado ? `<button class="i mi" data-a="dictar" aria-label="Dictar">${ico('microphone')}</button>` : ''}<button class="i" data-a="cieloed" id="bcielo" aria-label="Tu cielo">${e.mood ? clima(e.mood) : ico('cloud-sun')}</button><button class="i" data-a="formato" aria-label="Formato">${ico('text-aa')}</button><button class="i" data-a="masop" aria-label="Más opciones">${ico('dots-three-vertical')}</button></div>`;
  },
  tras(id, b) {
    const t = $('#tx'); if (!t) return; crecer(); if (!id || id === 'nueva' || id === 'voz' || b === 'mas') reemplazar('#/escribir/' + ed.e.id);
    const al = () => { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); if (b === 'mas') scrollTo({ top: document.body.scrollHeight }); }; if (ed.nueva || b === 'mas') { al(); if (b === 'mas') sucia(); }
    const c = cola; cola = null; if (c?.fotos?.length) agregarFotos(c.fotos); if (c?.voz && hayDictado) A.dictar();
  },
  async sale(n, a) { if (n === 'escribir' && a && a === ed?.e.id) return; callar(); graba?.tirar(); graba = null; panel(''); await cerrarEd(); }
};
const fechaTxt = e => `<span>${fRel(e.date)}${e.time ? ', ' + e.time : ''}</span>${ico('caret-down')}`;
export async function cerrarEd() { if (!ed) return; await flush(); ed = null; }

/* ---------- texto con estilo en vivo ---------- */
const inl = s => esc(s).replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<span class="m">**</span><span class="n">$1</span><span class="m">**</span>').replace(/(^|[\s(¡¿])([#@][\p{L}\p{N}_-]*\p{L}[\p{L}\p{N}_-]*)/gu, '$1<span class="t">$2</span>');
const vestir = t => t.split('\n').map(l => { let m; if (m = /^\[([ x])\] (.*)$/.exec(l)) return `<span class="c ${m[1] === 'x' ? 'x' : ''}">[${m[1]}] </span><span class="h">${inl(m[2])}</span>`; if (l.startsWith('- ')) return `<span class="g">- </span>${inl(l.slice(2))}`; if (m = /^(#{1,3} )(.*)$/.exec(l)) return `<span class="m">${m[1]}</span><span class="s">${inl(m[2])}</span>`; return inl(l); }).join('\n') + '\n';
function crecer() { const t = $('#tx'); if (!t) return; const y = scrollY; t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; if (scrollY !== y) scrollTo(0, y); $('#esp').innerHTML = vestir(t.value); requestAnimationFrame(seguir); }
// El renglón que se escribe queda siempre arriba de la barra
function seguir() { const t = $('#tx'), b = $('.barra'); if (!t || !b || document.activeElement !== t || t.selectionStart !== t.selectionEnd) return; const r = document.createRange(), w = document.createTreeWalker($('#esp'), NodeFilter.SHOW_TEXT); let n, k = t.selectionStart; while ((n = w.nextNode()) && n.length < k) k -= n.length; if (!n) return; r.setStart(n, Math.min(k, n.length)); r.collapse(true); const c = r.getClientRects()[0] || n.parentNode.getBoundingClientRect(), tope = b.getBoundingClientRect().top - 26, s = $('#suger'); const f = c.bottom - (tope - (s && !s.hidden ? 56 : 0)); if (f > 0) scrollBy(0, f); }
const marcaG = s => { const g = $('#guardado'); if (g) g.textContent = s; };
export const sucia = () => { if (!ed) return; despejar(); ed.viva = 1; ed.sucio = 1; marcaG(''); clearTimeout(reloj); reloj = setTimeout(() => flush().catch(() => { }), 650); };
export async function flush() {
  clearTimeout(reloj); if (!ed?.sucio) return; const e = ed.e; ed.sucio = 0; if (vacia(e) && !S.E.has(e.id)) return; if (!e.date) e.date = hoy(); if (e.openOn && e.openOn > hoy()) delete e.opened; if (!e.openOn) delete e.opened;
  try { await guardar('entry', structuredClone(e)); marcaG('Guardado'); } catch (x) { if (ed) ed.sucio = 1; throw x; }
}
export function poner(s) { const t = $('#tx'), a = t.selectionStart, b = t.selectionEnd; t.setRangeText(s, a, b, 'end'); ed.e.text = t.value; sucia(); crecer(); }
const antes = () => { const t = $('#tx'); return t.value.slice(0, t.selectionStart); };
const renglon = () => { const t = $('#tx'), a = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1; let b = t.value.indexOf('\n', t.selectionStart); if (b < 0) b = t.value.length; return [a, b, t.value.slice(a, b)]; };
function prefijo(p, rx) { const t = $('#tx'), [a, b, l] = renglon(), c = t.selectionStart, sin = l.replace(/^(\[[ x]\] |- |#{1,3} )/, ''), nl = rx.test(l) ? sin : p + sin; t.setRangeText(nl, a, b); const d = nl.length - l.length; t.setSelectionRange(Math.max(a, c + d), Math.max(a, c + d)); ed.e.text = t.value; sucia(); crecer(); t.focus(); }

document.addEventListener('input', e => { if (!ed) return; if (e.target.id === 'tx') { ed.e.text = e.target.value; crecer(); sugerir(); sucia(); } else if (e.target.id === 'tit') { ed.e.title = e.target.value; sucia(); } });
document.addEventListener('selectionchange', () => { if (ed && document.activeElement?.id === 'tx') sugerir(); });
document.addEventListener('click', e => { if (e.target.id !== 'tx' || !ed) return; const t = e.target; if (t.selectionStart !== t.selectionEnd) return; const [a, , l] = renglon(); if (/^\[[ x]\] /.test(l) && t.selectionStart - a <= 3) { const x = l[1] === 'x'; t.setRangeText(x ? ' ' : 'x', a + 1, a + 2); vibra(8); ed.e.text = t.value; sucia(); crecer(); } });
document.addEventListener('keydown', e => {
  if (!ed) return; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return A.listo(); } if (e.target.id === 'tit' && e.key === 'Enter') { e.preventDefault(); return $('#tx').focus(); }
});
// Enter sigue la lista; dos veces la termina. Va por beforeinput porque el teclado del celular no siempre avisa la tecla.
document.addEventListener('beforeinput', e => {
  if (!ed || e.target.id !== 'tx' || e.inputType !== 'insertLineBreak' || !e.cancelable) return; const t = e.target, s = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1, m = /^(\[[ x]\] |- )(.*)$/.exec(t.value.slice(s, t.selectionStart)); if (!m) return;
  e.preventDefault(); if (!m[2].trim()) { t.setRangeText('', s, t.selectionStart, 'end'); ed.e.text = t.value; sucia(); crecer(); } else poner('\n' + (m[1] === '- ' ? '- ' : '[ ] '));
});
document.addEventListener('paste', e => { if (!ed || e.target.id !== 'tx') return; const L = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/')); if (L.length) { e.preventDefault(); agregarFotos(L); } });
document.addEventListener('dragover', e => { if (ed) e.preventDefault(); }); document.addEventListener('drop', e => { if (!ed) return; const L = [...(e.dataTransfer?.files || [])].filter(f => f.type.startsWith('image/')); if (L.length) { e.preventDefault(); agregarFotos(L); } });
function sugerir() {
  const s = $('#suger'), t = $('#tx'); if (!s || !t || t.selectionStart !== t.selectionEnd) return s && (s.hidden = true); const m = /(?:^|[\s(¡¿"])([#@])([\p{L}\p{N}_-]*)$/u.exec(antes().slice(-60)); if (!m) { s.hidden = true; return; }
  const q = norm(m[2]), L = contar(m[1] === '#' ? 'tags' : 'who').filter(x => norm(x.t).startsWith(q) && norm(x.t) !== q).slice(0, 8); s.hidden = !L.length; s.innerHTML = L.map(x => `<button class="chip" data-a="sugiere" data-t="${esc(x.t)}">${m[1]}${esc(x.t)}</button>`).join('');
}

/* ---------- adjuntos ---------- */
const adjuntos = () => ed.e.photos.map(p => `<span><img data-foto="${p}" alt="Foto"><button class="i" data-a="sacarfoto" data-p="${p}" aria-label="Sacar foto">${ico('x')}</button></span>`).join('') + ed.e.audios.map(a => audio(a, `<button class="i" data-a="sacaraudio" data-p="${a.id}" aria-label="Borrar nota de voz">${ico('trash')}</button>`)).join('');
const reAdj = () => { const n = $('#adj'); if (n) { n.innerHTML = adjuntos(); verFotos(n); } };
export const audio = (a, der = '') => `<div class="aud"><button class="pl" data-a="oir" data-p="${a.id}" data-m="${esc(a.m || 'audio/webm')}" aria-label="Escuchar">${ico('play')}</button><div class="ba"><i></i></div><span>${Math.floor(a.s / 60)}:${String(a.s % 60).padStart(2, '0')}</span>${der}</div>`;
async function agregarFotos(L) { for (const f of L) { try { const id = await sumarFoto(f); if (!ed) return V.delItem(id); ed.e.photos.push(id); sucia(); reAdj(); } catch (e) { aviso(e.name === 'QuotaExceededError' ? 'No queda espacio para más fotos en el teléfono' : `No se pudo abrir ${f.name || 'la foto'}. Probá con una JPG o PNG.`, { ms: 6000 }); } } }
let son = null; A.oir = async b => {
  const caja = b.closest('.aud'), para = () => { son?.a.pause(); const c = son?.caja; if (c?.isConnected) { c.querySelector('.pl').innerHTML = ico('play'); } son = null; }; if (son?.id === b.dataset.p) return para(); para();
  const u = await url(b.dataset.p, b.dataset.m); if (!u) return aviso('Esa nota de voz todavía no llegó a este equipo'); const a = new Audio(u); son = { a, id: b.dataset.p, caja }; b.innerHTML = ico('pause'); a.ontimeupdate = () => { caja.querySelector('.ba i').style.width = (a.currentTime / (isFinite(a.duration) ? a.duration : 1e9) * 100) + '%'; }; a.onended = () => { para(); caja.querySelector('.ba i').style.width = 0; }; a.play();
};

/* ---------- panel de voz ---------- */
const panel = h => { $('.oyendo')?.remove(); if (h) { const d = document.createElement('div'); d.className = 'oyendo'; d.innerHTML = h; document.body.append(d); } };
const ondas = c => `<div class="ondas ${c}">${'<i></i>'.repeat(15)}</div>`;

Object.assign(A, {
  cerrarhoja: async () => { const id = ed?.e.id, n = ed?.nueva; callar(); await flush(); if (n && !S.E.has(id)) return volver('#/hoy'); volver(S.E.has(id) ? '#/e/' + id : '#/hoy'); },
  listo: async () => {
    callar(); await flush(); const e = ed.e, primera = ed.nueva && e.date === hoy(); if (!S.E.has(e.id)) { ed = null; return volver('#/hoy'); }
    if (e.mood && !dia(e.date).mood) { const o = dia(e.date); o.mood = e.mood; await guardarDia(o); } ed = null; if (primera) return cambiar('#/cierre/' + e.id); volver('#/e/' + e.id);
  },
  fecha: async () => {
    const e = ed.e, r = await hoja({ titulo: 'Fecha y hora', cuerpo: campo('Fecha', 'd', `type="date" max="${hoy()}" required`, e.date) + campo('Hora', 't', 'type="time"', e.time), ok: 'Cambiar' }); if (!r) return; e.date = r.d || e.date; e.time = r.t; $('#fch').innerHTML = fechaTxt(e); ponerCielo(cieloDe(e)); sucia();
  },
  cieloed: async () => {
    const e = ed.e, r = await hoja({ titulo: '¿Cómo está tu cielo?', ok: '', no: '', clase: 'clima', cuerpo: `<div class="cielos">${animosFila(e.mood, '').replace(/data-a="" data-m="(\d)"/g, 'value="$1"')}</div>` }); if (!r) return; const m = +r._; e.mood = e.mood === m ? 0 : m; $('#bcielo').innerHTML = e.mood ? clima(e.mood) : ico('cloud-sun'); ponerCielo(cieloDe(e)); sucia();
  },
  sinq: b => { delete ed.e.q; b.parentNode.remove(); sucia(); $('#tx').focus(); },
  foto: async () => agregarFotos(await elegir('image/*', true)),
  sacarfoto: async b => { const p = b.dataset.p; ed.e.photos = ed.e.photos.filter(x => x !== p); sucia(); await flush(); await V.delItem(p); reAdj(); },
  sacaraudio: async b => { const p = b.dataset.p; ed.e.audios = ed.e.audios.filter(x => x.id !== p); sucia(); await flush(); await V.delItem(p); reAdj(); },
  chk: () => prefijo('[ ] ', /^\[[ x]\] /),
  sugiere: b => { const t = $('#tx'), a = antes(), m = /([#@])([\p{L}\p{N}_-]*)$/u.exec(a); if (!m) return; t.setSelectionRange(a.length - m[0].length, t.selectionStart); poner(m[1] + b.dataset.t + ' '); t.focus(); $('#suger').hidden = true; },
  formato: async () => {
    const t = $('#tx'), i = t.selectionStart, j = t.selectionEnd, v = await menu('Formato', [{ v: 'n', t: 'Negrita', i: 'text-aa', d: i === j ? 'Seleccioná antes el texto' : '' }, { v: 't', t: 'Subtítulo', i: 'hash', d: 'El renglón donde estás' }, { v: 'l', t: 'Lista', i: 'list-bullets', d: 'El renglón donde estás' }]); if (!v) return; t.focus(); t.setSelectionRange(i, j);
    if (v === 't') return prefijo('## ', /^#{1,3} /); if (v === 'l') return prefijo('- ', /^- /); if (i !== j) { const s = t.value.slice(i, j); poner(/^\*\*.*\*\*$/s.test(s) ? s.slice(2, -2) : `**${s.trim()}**${/\s$/.test(s) ? ' ' : ''}`); } else { poner('****'); t.setSelectionRange(i + 2, i + 2); }
  },
  guias: async () => {
    const mias = S.C.guias || [], L = [...mias.map(g => [g.t, g.d || 'Tuya', g.x]), ...GUIAS], v = await menu('Guías para escribir', [...L.map((g, i) => ({ v: i, t: g[0], d: g[1] })), { v: 'p', t: 'Una pregunta al azar', d: 'Para arrancar con algo' }, { v: '+', t: 'Crear una guía mía', i: 'plus' }]); if (v == null) return; if (v === '+') { const g = await A.guianueva(); if (!g) return; return aplicar(g.x); }
    if (v === 'p') { const a = antes(); return aplicar(PREG[Math.floor(Math.random() * PREG.length)] + '\n', 1); } aplicar(L[+v][2]);
  },
  dictar: () => {
    if (dictando()) return callar(); document.activeElement?.blur(); vibra(12); const t = $('#tx');
    panel(`${ed.e.text || ed.e.q ? '' : `<q>${esc(preguntas()[0])}</q>`}${ondas('')}<p id="parcial">Te escucho</p><button class="b" data-a="callar">${ico('check')}Terminar</button>`);
    dictar({ alParcial: p => { const n = $('#parcial'); if (n) n.textContent = p || 'Te escucho'; }, alTexto: (s, pausa) => { if (!ed) return; const x = acomodar(antes(), s, pausa); if (x) poner(x); scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, alEstado: on => { if (!on) panel(''); }, alError: m => aviso(m, { ms: 6000 }) });
  },
  callar: () => { callar(); panel(''); },
  masop: async () => {
    const e = ed.e, cambio = ed.orig && (ed.orig.text !== e.text || ed.orig.title !== e.title), v = await menu('', [hayGrabador && { v: 'voz', t: 'Grabar una nota de voz', i: 'waveform', d: 'Queda tu voz guardada y cifrada' }, { v: 'carta', t: e.openOn ? 'Cambiar la carta para el futuro' : 'Convertir en carta para el futuro', i: 'envelope-simple', d: 'Se cierra hasta la fecha que elijas' }, cambio && { v: 'volver', t: 'Volver a como estaba', i: 'clock-counter-clockwise', d: 'Descarta lo que cambiaste ahora' }, { v: 'borrar', t: ed.nueva ? 'Descartar' : 'Borrar la entrada', i: 'trash', rojo: 1 }]);
    if (v === 'voz') return A.grabarnota(); if (v === 'volver') { e.text = ed.orig.text; e.title = ed.orig.title; $('#tx').value = e.text; $('#tit').value = e.title; crecer(); sucia(); return aviso('Quedó como estaba'); }
    if (v === 'carta') { const r = await hoja({ titulo: 'Carta para el futuro', cuerpo: `<p>La entrada queda cerrada hasta ese día. Cuando llegue, te espera en Hoy.</p>${campo('Se abre el', 'd', `type="date" min="${mas(hoy(), 1)}"`, e.openOn || mas(hoy(), 365))}${e.openOn ? '<button class="b gris ancho" value="no">Ya no es una carta</button>' : ''}`, ok: 'Cerrar hasta ese día' }); if (!r) return; e.openOn = r._ === 'no' ? '' : r.d; sucia(); await flush(); return aviso(e.openOn ? `Se abre el ${fLarga(e.openOn).toLowerCase()}` : 'Volvió a ser una entrada común'); }
    if (v === 'borrar') { const id = e.id; callar(); if (S.E.has(id)) { ed.sucio = 0; const o = S.E.get(id); ed = null; await borrar('entry', o); aviso('Entrada en la papelera', { deshacer: async () => { await revivir('entry', o); ir('#/e/' + id); } }); } else ed = null; ir('#/hoy'); }
  },
  grabarnota: async () => {
    try { document.activeElement?.blur(); panel(`${ondas('fija')}<p id="tgr">0:00</p><div class="chips"><button class="b gris" data-a="tirarnota">Descartar</button><button class="b" data-a="pararnota">${ico('stop')}Guardar</button></div>`); const L = $$('.oyendo .ondas i'); let k = 0; graba = await grabar((n, s) => { const x = L[k++ % L.length]; if (x) x.style.transform = `scaleY(${Math.max(.12, n)})`; const t = $('#tgr'); if (t) t.textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }); }
    catch (e) { panel(''); aviso(e.name === 'NotAllowedError' ? 'Falta el permiso del micrófono' : 'No se pudo grabar: ' + e.message); }
  },
  tirarnota: () => { graba?.tirar(); graba = null; panel(''); },
  pararnota: async () => { if (!graba) return; const g = graba; graba = null; const r = await g.parar(); panel(''); const id = V.uid(); await V.putBin(id, 'audio', r.blob); if (!ed) return V.delItem(id); ed.e.audios.push({ id, s: r.s, m: r.tipo }); sucia(); reAdj(); },
  volvera: () => A.escribir({ text: RETOMAR })
});
function aplicar(g, fin) { const t = $('#tx'), p = antes(), at = p.length; poner((p ? p.endsWith('\n') ? '\n' : '\n\n' : '') + g); const n = fin ? -1 : t.value.indexOf('\n', at + (p ? p.endsWith('\n') ? 1 : 2 : 0)); t.focus(); if (n >= 0) t.setSelectionRange(n, n); else t.setSelectionRange(t.value.length, t.value.length); }
addEventListener('beforeunload', e => { if (ed?.sucio) { flush(); e.preventDefault(); } });
