// Leer una entrada, con el cielo de ese día.
import { $, esc, ico, lleno, clima, fDia, fLarga, dSem, cap, pl, hoy, momento, ANIMO, dif, fCorta, vibra } from '../js/util.js';
import { S, ordenadas, sellada, datos, guardar, borrar, revivir, listas } from '../js/estado.js';
import { A, aviso, menu, hoja, campo, area } from '../js/ui.js';
import { horaDe } from '../js/marco.js';
import { semilla } from '../js/cielo.js';
import { vistas, ir, volver, refrescar, partes } from '../js/ruta.js';
import { visor } from '../js/fotos.js';
import { audio } from './escribir.js';
import * as I from '../js/importar.js';

const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(¡¿])#([\p{L}\p{N}_-]*\p{L}[\p{L}\p{N}_-]*)/gu, (m, a, b) => `${a}<a href="#/diario/tema/${encodeURIComponent(b.toLowerCase())}">#${b}</a>`).replace(/(^|[\s(¡¿])@([\p{L}\p{N}_-]*\p{L}[\p{L}\p{N}_-]*)/gu, (m, a, b) => `${a}<a href="#/diario/quien/${encodeURIComponent(b)}">@${b}</a>`);
export const rico = t => t.split('\n').map((l, i) => {
  let m; if (m = /^\[([ x])\] (.*)$/.exec(l)) return `<button class="ck" data-a="ckt" data-i="${i}" role="checkbox" aria-checked="${m[1] === 'x'}"><i>${ico('check')}</i><span>${inl(m[2])}</span></button>`;
  if (/^- /.test(l)) return `<p class="li">${inl(l.slice(2))}</p>`; if (m = /^#{1,3} (.*)$/.exec(l)) return `<p class="sub">${inl(m[1])}</p>`; if (/^\d\d:\d\d hs$/.test(l.trim())) return `<p class="hora">${l.trim()}</p>`; if (/^\s*[-–—]{1,3}\s*$/.test(l)) return '<p class="nada"></p>';
  return l.trim() ? `<p>${inl(l)}</p>` : '<p class="nada"></p>';
}).join('');

vistas.e = {
  nav: 'diario', hero: id => { const e = S.E.get(id); return e && !e.del ? 252 : 140; },
  cielo: id => { const e = S.E.get(id); return e && !e.del && !e.gone ? { fecha: momento(e.date, horaDe(e)), animo: sellada(e) ? 0 : e.mood || 0, semilla: semilla(e.id) } : null; },
  html(id) {
    const e = S.E.get(id); if (!e || e.del) return `<header class="cab"><div class="cab-b"><button class="i" data-a="atras" data-h="#/diario" aria-label="Volver">${ico('arrow-left')}</button></div></header><div class="hoja"><div class="vacio"><p>Esta entrada ya no existe.</p></div></div>`;
    const barra = (der = '') => `<div class="cab-b"><button class="i" data-a="atras" data-h="#/diario" aria-label="Volver">${ico('arrow-left')}</button><span class="e"></span>${der}</div>`;
    if (sellada(e)) return `<header class="cab">${barra(`<button class="i" data-a="masentrada" data-id="${id}" aria-label="Más opciones">${ico('dots-three-vertical')}</button>`)}<div class="cab-f"><h1>Carta cerrada</h1></div></header><div class="hoja"><div class="vacio">${ico('envelope-simple')}<p>La escribiste el ${fDia(e.date)} para abrirla el ${fDia(e.openOn)}. Faltan ${pl(dif(hoy(), e.openOn), 'día', 'días')}.</p><button class="b suave" data-a="abrirya" data-id="${id}">Abrirla antes</button></div></div>`;
    if (e.openOn && !e.opened) { e.opened = 1; guardar('entry', e); }
    const L = ordenadas(), i = L.findIndex(x => x.id === id), m = datos(e), ant = L[i + 1], sig = L[i - 1];
    return `<header class="cab">${barra(`<button class="i" data-a="fav" data-id="${id}" aria-pressed="${!!e.fav}" aria-label="Favorita">${e.fav ? lleno('star') : ico('star')}</button><a class="i" href="#/escribir/${id}" aria-label="Editar">${ico('pencil-simple')}</a><button class="i" data-a="masentrada" data-id="${id}" aria-label="Más opciones">${ico('dots-three-vertical')}</button>`)}<div class="cab-f"><i>${cap(dSem(e.date))}${e.time ? ', ' + e.time : ''}</i><h1>${fDia(e.date)}</h1></div></header>
    <div class="hoja"><article>${e.title ? `<h2 style="font-size:1.625rem">${esc(e.title)}</h2>` : ''}${e.audios?.length ? e.audios.map(a => audio(a)).join('') : ''}${e.q ? `<p class="qed"><q>${esc(e.q)}</q></p>` : ''}<div class="leer" id="lectura">${rico(e.text || '')}</div>${e.photos?.length ? `<div class="fotos">${e.photos.map((p, k) => `<button data-a="verfoto" data-k="${k}" aria-label="Ver foto"><img data-foto="${p}" alt="Foto"></button>`).join('')}</div>` : ''}</article>
      <section style="margin-top:22px"><div class="chips">${e.mood ? `<span class="chip">${clima(e.mood)}${ANIMO[e.mood]}</span>` : ''}${m.who.map(t => `<a class="chip" href="#/diario/quien/${encodeURIComponent(t)}">@${esc(t)}</a>`).join('')}${m.tags.map(t => `<a class="chip" href="#/diario/tema/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>
      ${e.date === hoy() ? `<a class="b suave" style="margin-top:16px" href="#/escribir/${id}/mas">${ico('pencil-simple')}Seguir escribiendo</a>` : ''}${I.todos(e.text || '').length ? `<button class="b suave" style="margin-top:16px" data-a="alistas" data-id="${id}">${ico('list-checks')}Pasar los pendientes a Listas</button>` : ''}<p class="sua peq" style="margin-top:16px">${m.words ? pl(m.words, 'palabra', 'palabras') : ''}</p></section>
      <nav class="pn" aria-label="Otras entradas">${ant ? `<a class="pa" href="#/e/${ant.id}">Anterior<b>${fCorta(ant.date)}</b></a>` : ''}${sig ? `<a class="ps" href="#/e/${sig.id}">Siguiente<b>${fCorta(sig.date)}</b></a>` : ''}</nav></div>`;
  },
  sale() { $('#sel').hidden = true; }
};

/* Guardar como frase lo que se selecciona al leer */
let selT = '', selId = '';
document.addEventListener('selectionchange', () => {
  const s = getSelection(), n = s.anchorNode, c = $('#lectura'), t = s.toString().trim(), b = $('#sel');
  if (c && n && c.contains(n) && t.length > 3) { selT = t; selId = partes()[1]; b.hidden = false; } else if (!t && !b.hidden) setTimeout(() => { if (!getSelection().toString().trim()) b.hidden = true; }, 250);
});
export async function formFrase(f, pre = {}) {
  const r = await hoja({ titulo: f ? 'Editar frase' : 'Frase nueva', clase: 'escribe', cuerpo: area('Frase', 't', f?.text || pre.text || '', `rows="4" required ${pre.text ? '' : 'autofocus'}`) + campo('De quién es', 'b', 'autocomplete="off" placeholder="Opcional"', f?.by || pre.by || ''), ok: 'Guardar' }); if (!r || !r.t.trim()) return;
  const o = f || { id: (await import('../js/boveda.js')).uid(), crt: Date.now(), src: pre.src || '' }; o.text = r.t.trim(); o.by = r.b.trim(); await guardar('phrase', o); aviso('Frase guardada', { ico: 'quotes' }); return o;
}
Object.assign(A, {
  atras: b => volver(b.dataset.h),
  frasesel: () => { const t = selT; getSelection().removeAllRanges(); $('#sel').hidden = true; formFrase(null, { text: t, src: selId }); },
  ckt: async b => { const e = S.E.get(partes()[1]), l = e.text.split('\n'), i = +b.dataset.i, x = l[i].startsWith('[x]'); l[i] = (x ? '[ ]' : '[x]') + l[i].slice(3); e.text = l.join('\n'); b.setAttribute('aria-checked', !x); vibra(8); await guardar('entry', e); },
  fav: async b => { const e = S.E.get(b.dataset.id); e.fav = !e.fav; b.setAttribute('aria-pressed', e.fav); b.innerHTML = e.fav ? lleno('star') : ico('star'); vibra(8); await guardar('entry', e); },
  verfoto: b => { const e = S.E.get(partes()[1]); visor(e.photos.map(id => ({ id })), +b.dataset.k); },
  abrirya: async b => { if (await hoja({ titulo: '¿Abrir la carta ahora?', cuerpo: '<p>La dejaste cerrada para más adelante.</p>', ok: 'Abrirla', no: 'Dejarla cerrada' })) { const e = S.E.get(b.dataset.id); e.opened = 1; await guardar('entry', e); refrescar(); } },
  alistas: async b => { const { sumarLista } = await import('./importar.js'); let n = 0; for (const h of I.todos(S.E.get(b.dataset.id).text)) n += await sumarLista({ name: h.name, items: h.items.map(i => ({ t: i.t, done: i.d ? hoy() : '' })) }); aviso(n ? `${pl(n, 'pendiente nuevo', 'pendientes nuevos')} en Listas` : 'Ya estaban todos en Listas', { ico: 'list-checks' }); },
  masentrada: async b => {
    const e = S.E.get(b.dataset.id), v = await menu('', [!sellada(e) && { v: 'copiar', t: 'Copiar el texto', i: 'copy' }, !sellada(e) && navigator.share && { v: 'compartir', t: 'Compartir', i: 'share-network', d: 'Sale sin cifrar' }, { v: 'borrar', t: 'Borrar', i: 'trash', rojo: 1, d: 'Queda 30 días en la papelera' }]); if (!v) return; const tx = `${fLarga(e.date)}\n\n${e.title ? e.title + '\n\n' : ''}${e.text}`;
    if (v === 'copiar') { await navigator.clipboard.writeText(tx); return aviso('Texto copiado', { ico: 'copy' }); } if (v === 'compartir') { try { await navigator.share({ text: tx }); } catch { } return; }
    await borrar('entry', e); aviso('Entrada en la papelera', { deshacer: async () => { await revivir('entry', e); ir('#/e/' + e.id); } }); volver('#/diario');
  }
});
