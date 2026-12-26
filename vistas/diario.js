// Diario: todas las entradas, el calendario de cielos, las fotos y las frases.
import { $, $$, esc, ico, lleno, clima, norm, hoy, mas, D, pad, ymd, MES, fMes, fLarga, fDia, fCorta, pl, ANIMO, vibra } from '../js/util.js';
import { S, vivas, ordenadas, sellada, datos, contar, animoDe, porDia, guardar, borrar, revivir } from '../js/estado.js';
import { A, hoja, aviso, segm, campo, tilde } from '../js/ui.js';
import { est, estampas, horaDe } from '../js/marco.js';
import { vistas, ir, refrescar, reemplazar, partes } from '../js/ruta.js';
import { verFotos, visor } from '../js/fotos.js';
import { tarjeta, resaltar, animosFila } from './piezas.js';
import { formFrase } from './leer.js';

const B0 = () => ({ q: '', mood: 0, fav: false, foto: false, tag: '', who: '', from: '', to: '', n: 30 });
let B = B0(), mes = '', fq = '', ojo; export const limpiarBusqueda = () => { B = B0(); mes = ''; fq = ''; };
const terminos = q => [...norm(q).matchAll(/"([^"]+)"|(\S+)/g)].map(m => (m[1] || m[2]).replace(/"/g, '')).filter(Boolean);
const activos = () => (B.mood ? 1 : 0) + (B.fav ? 1 : 0) + (B.foto ? 1 : 0) + (B.tag ? 1 : 0) + (B.who ? 1 : 0) + (B.from || B.to ? 1 : 0);
function buscar() {
  const T = terminos(B.q); return ordenadas().filter(e => {
    if (B.mood && e.mood !== B.mood || B.fav && !e.fav || B.foto && !e.photos?.length || B.from && e.date < B.from || B.to && e.date > B.to) return false; if (!T.length && !B.tag && !B.who) return true; if (sellada(e)) return false;
    const m = datos(e); return (!B.tag || m.tags.some(t => norm(t) === norm(B.tag))) && (!B.who || m.who.some(w => norm(w) === norm(B.who))) && T.every(t => m.n.includes(t));
  });
}
const PEST = [['entradas', 'Entradas'], ['mes', 'Mes'], ['fotos', 'Fotos'], ['frases', 'Frases']];
vistas.diario = {
  nav: 'diario', hero: 150,
  html(a, b) {
    if (a === 'tema') B = { ...B0(), tag: b }; else if (a === 'quien') B = { ...B0(), who: b }; else if (a === 'buscar') B = { ...B0(), q: b }; if (a === 'mes' && b) mes = b; if (['tema', 'quien', 'buscar'].includes(a) || (a === 'mes' && b)) { reemplazar(a === 'mes' ? '#/diario/mes' : '#/diario'); if (a !== 'mes') a = ''; }
    const p = ['mes', 'fotos', 'frases'].includes(a) ? a : 'entradas';
    return `<header class="cab"><div class="cab-b"><span class="e"></span>${p === 'frases' ? `<button class="i" data-a="nfrase" aria-label="Frase nueva">${ico('plus')}</button>` : ''}</div><div class="cab-f" style="margin-top:-14px"><h1 style="font-size:2.25rem">Diario</h1></div></header><div class="hoja">${segm(PEST, p, 'pest')}${{ entradas, mes: calendario, fotos: galeria, frases }[p]()}</div>`;
  },
  tras(a) { if (a === 'frases') { pintarFrases(); const q = $('#fq'); if (q) q.oninput = () => { fq = q.value; pintarFrases(); }; return; } if ($('#res')) { resultados(); const q = $('#q'); let t; q.oninput = () => { B.q = q.value; B.n = 30; $('#limpia').hidden = !B.q; clearTimeout(t); t = setTimeout(resultados, 110); }; } }, sale() { ojo?.disconnect(); }
};
A.pest = b => { const v = b.dataset.v; vibra(6); reemplazar(v === 'entradas' ? '#/diario' : '#/diario/' + v); const s = b.parentNode; s.style.setProperty('--i', PEST.findIndex(x => x[0] === v)); $$('button', s).forEach(x => x.setAttribute('aria-selected', x === b)); setTimeout(() => refrescar(), 130); };

function entradas() {
  if (!vivas().length) return `<div class="vacio">${ico('notebook')}<p>Todavía no hay nada escrito. El primer cielo es el de hoy.</p><button class="b" data-a="escribirq">Escribir la primera</button><p style="margin-top:22px"><button class="lnk" data-a="irimportar">Traer lo que ya escribí en otro lado</button></p></div>`;
  return `<div class="bus"><label>${ico('magnifying-glass')}<input id="q" type="search" placeholder="Buscar en todo el diario" value="${esc(B.q)}" aria-label="Buscar" enterkeyhint="search" autocomplete="off"><button type="button" data-a="limpiaq" id="limpia" ${B.q ? '' : 'hidden'} aria-label="Borrar la búsqueda">${ico('x')}</button></label><button class="i" id="bfil" data-a="filtros" ${activos() ? `data-n="${activos()}"` : ''} aria-label="Filtros">${ico('sliders-horizontal')}</button></div><div id="atajos"></div><div id="res"></div>`;
}
function atajos() {
  const n = $('#atajos'); if (!n) return; const c = (t, on, at) => `<button class="chip" aria-pressed="${on}" ${at}>${t}</button>`, w = contar('who').slice(0, 5), t = contar('tags').slice(0, 7), act = activos(); let h = '';
  if (act) h += c(`${ico('x')}Quitar filtros`, false, 'data-a="sinfiltros"') + (B.mood ? c(clima(B.mood) + ANIMO[B.mood], true, 'data-a="qf" data-k="mood"') : '') + (B.from || B.to ? c([B.from && 'desde ' + fCorta(B.from), B.to && 'hasta ' + fCorta(B.to)].filter(Boolean).join(' '), true, 'data-a="qf" data-k="fechas"') : '');
  h += c('Favoritas', B.fav, 'data-a="qf" data-k="fav"') + c('Con fotos', B.foto, 'data-a="qf" data-k="foto"'); const pone = (L, k, s) => { const v = B[k]; if (v && !L.some(x => norm(x.t) === norm(v))) L.unshift({ t: v }); return L.map(x => c(s + esc(x.t), norm(x.t) === norm(v || ''), `data-a="qf" data-k="${k}" data-v="${esc(x.t)}"`)).join(''); };
  n.innerHTML = `<div class="desl">${h}${pone(w, 'who', '@')}${pone(t, 'tag', '#')}</div>`; const b = $('#bfil'); act ? b.dataset.n = act : delete b.dataset.n;
}
function resultados() {
  const r = $('#res'); if (!r) return; atajos(); const l = buscar(), T = terminos(B.q), act = T.length || activos(); let h = '', m = '';
  if (act) {
    h += `<p class="sua" style="margin:16px 0 4px">${l.length ? pl(l.length, 'entrada', 'entradas') : 'Ninguna entrada coincide. Probá con menos palabras o quitá filtros.'}</p>`;
    if (T.length) { const ph = [...S.F.values()].filter(f => !f.del && T.every(t => norm(f.text + ' ' + (f.by || '')).includes(t))), li = [...S.L.values()].filter(x => !x.del && T.every(t => norm(x.title + ' ' + (x.items || []).map(i => i.t).join(' ')).includes(t))); h += li.slice(0, 3).map(x => `<a class="tarj" style="margin-top:10px" href="#/l/${x.id}">${ico('list-checks')}<span><b>${esc(x.title)}</b>En tus listas</span></a>`).join('') + ph.slice(0, 3).map(f => `<a class="tarj" style="margin-top:10px" href="#/diario/frases">${ico('quotes')}<span><b>${esc(f.text.slice(0, 70))}</b>En tus frases</span></a>`).join(''); }
  }
  const c = {}; for (const e of l) { const k = e.date.slice(0, 7); c[k] = (c[k] || 0) + 1; }
  for (const e of l.slice(0, B.n)) { const k = e.date.slice(0, 7); if (k !== m) { m = k; h += `<h2 class="mes"><span>${fMes(k + '-01')}</span><small>${pl(c[k], 'entrada', 'entradas')}</small></h2>`; } h += tarjeta(e, T); }
  if (l.length > B.n) h += '<div id="fin" style="height:60px"></div>'; r.innerHTML = h; estampas(r); verFotos(r); ojo?.disconnect(); const f = $('#fin'); if (f) { ojo = new IntersectionObserver(x => { if (x[0].isIntersecting) { ojo.disconnect(); B.n += 40; const y = scrollY; resultados(); scrollTo(0, y); } }, { rootMargin: '700px' }); ojo.observe(f); }
}

/* ---------- mes ---------- */
function calendario() {
  mes ||= hoy().slice(0, 7); const [y, m] = mes.split('-').map(Number), pr = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate(), P = porDia(), L = ordenadas().filter(e => e.date.startsWith(mes));
  let g = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<i>${d}</i>`).join('') + '<span></span>'.repeat(pr);
  for (let d = 1; d <= n; d++) { const k = `${mes}-${pad(d)}`, es = P.get(k), e = es?.at(-1), a = animoDe(k, es || []); g += `<button data-a="dia" data-d="${k}" class="${es ? 'hay' : ''} ${k === hoy() ? 'h' : ''}" ${k > hoy() ? 'disabled' : ''} aria-label="${d}${es ? ', ' + pl(es.length, 'entrada', 'entradas') : ''}">${es ? est({ ...e, mood: a || e.mood }, 100, 116) : ''}<b>${d}</b></button>`; }
  const dias = new Set(L.map(e => e.date)).size;
  return `<section><div class="mnav"><button class="i" data-a="mesmov" data-n="-1" aria-label="Mes anterior">${ico('caret-left')}</button><label>${fMes(mes + '-01')}<input type="month" value="${mes}" max="${hoy().slice(0, 7)}" data-c="mesir" aria-label="Ir a un mes"></label><button class="i" data-a="mesmov" data-n="1" aria-label="Mes siguiente" ${mes >= hoy().slice(0, 7) ? 'disabled style="opacity:.3"' : ''}>${ico('caret-right')}</button></div><div class="cal">${g}</div>${dias >= 3 ? `<a class="tarj" href="#/resumen/${mes}">${ico('sparkle')}<span><b>Ver el resumen de ${MES[m - 1]}</b>${pl(dias, 'día escrito', 'días escritos')}</span></a>` : ''}</section><section>${L.map(e => tarjeta(e)).join('') || '<p class="sua">No escribiste este mes. Tocá un día para agregar una entrada.</p>'}</section>`;
}
/* ---------- fotos ---------- */
function galeria() {
  const L = ordenadas().filter(e => e.photos?.length && !sellada(e)); if (!L.length) return `<div class="vacio">${ico('images')}<p>Las fotos que sumes a tus entradas aparecen acá, mes por mes.</p><button class="b" data-a="fotoya">Sumar una foto de hoy</button></div>`; let h = '', m = '', k = 0;
  for (const e of L) { const q = e.date.slice(0, 7); if (q !== m) { h += (m ? '</div>' : '') + `<h2 class="mes">${fMes(q + '-01')}</h2><div class="gal">`; m = q; } for (const p of e.photos) h += `<button data-a="verde" data-k="${k++}" aria-label="Foto del ${fDia(e.date)}"><img data-foto="${p}" alt=""></button>`; } return h + '</div>';
}
A.verde = b => visor(ordenadas().filter(e => e.photos?.length && !sellada(e)).flatMap(e => e.photos.map(id => ({ id, e }))), +b.dataset.k);
/* ---------- frases ---------- */
const frases = () => `${[...S.F.values()].some(f => !f.del) ? `<div class="bus"><label>${ico('magnifying-glass')}<input id="fq" type="search" placeholder="Buscar frases" value="${esc(fq)}" aria-label="Buscar frases" autocomplete="off"></label><button class="i" data-a="nfrase" aria-label="Frase nueva">${ico('plus')}</button></div>` : ''}<div id="fr"></div>`;
function pintarFrases() {
  const T = terminos(fq), l = [...S.F.values()].filter(f => !f.del && T.every(t => norm(f.text + ' ' + (f.by || '')).includes(t))).sort((a, b) => !!b.fav - !!a.fav || b.crt - a.crt), n = $('#fr'); if (!n) return;
  n.innerHTML = l.map(f => { const e = f.src && S.E.get(f.src); return `<figure class="frase"><blockquote>${resaltar(f.text, T)}</blockquote><figcaption><span>${f.by ? resaltar(f.by, T) : e && !e.del ? `<a class="lnk" href="#/e/${f.src}">${fDia(e.date)}</a>` : ''}</span><button class="i" data-a="favf" data-id="${f.id}" aria-pressed="${!!f.fav}" aria-label="Favorita">${f.fav ? lleno('star') : ico('star')}</button><button class="i" data-a="menuf" data-id="${f.id}" aria-label="Opciones">${ico('dots-three-vertical')}</button></figcaption></figure>`; }).join('') || `<div class="vacio">${ico('quotes')}<p>${fq ? 'Ninguna frase coincide.' : 'Guardá frases de libros, canciones o de alguien que quieras. También podés seleccionar un pedazo de tu diario mientras lo leés.'}</p>${fq ? '' : '<button class="b" data-a="nfrase">Guardar la primera</button>'}</div>`;
}

document.addEventListener('change', e => { if (e.target.dataset?.c === 'mesir' && e.target.value) { mes = e.target.value; refrescar(); } });
Object.assign(A, {
  limpiaq: () => { B.q = ''; $('#q').value = ''; $('#limpia').hidden = true; resultados(); }, sinfiltros: () => { B = { ...B0(), q: B.q }; resultados(); },
  qf: b => { const k = b.dataset.k; if (k === 'fav' || k === 'foto') B[k] = !B[k]; else if (k === 'fechas') B.from = B.to = ''; else if (k === 'mood') B.mood = 0; else B[k] = norm(B[k]) === norm(b.dataset.v) ? '' : b.dataset.v; B.n = 30; vibra(6); resultados(); },
  filtros: async () => {
    const w = contar('who').slice(0, 24), t = contar('tags').slice(0, 24), sel = (n, L, v, s) => L.length ? `<label class="campo"><span>${n}</span><select name="${s}"><option value="">Todas</option>${L.map(x => `<option value="${esc(x.t)}" ${norm(x.t) === norm(v) ? 'selected' : ''}>${esc(x.t)} (${x.n})</option>`).join('')}</select></label>` : '';
    const r = await hoja({ titulo: 'Filtrar', cuerpo: `<div class="cielos" style="margin:0 0 16px"><div>${[1, 2, 3, 4, 5].map(m => `<label class="c${m} rad"><input type="radio" name="mood" value="${m}" ${B.mood === m ? 'checked' : ''}>${clima(m)}${ANIMO[m]}</label>`).join('')}</div></div><div class="dos">${sel('Persona', w, B.who, 'who')}${sel('Tema', t, B.tag, 'tag')}${campo('Desde', 'from', 'type="date"', B.from)}${campo('Hasta', 'to', 'type="date"', B.to)}</div><label class="tilde"><input type="checkbox" name="fav" ${B.fav ? 'checked' : ''}>Solo favoritas</label><label class="tilde"><input type="checkbox" name="foto" ${B.foto ? 'checked' : ''}>Solo con fotos</label>`, ok: 'Ver resultados', no: '' }); if (!r) return;
    B = { ...B, n: 30, mood: +r.mood || 0, who: r.who || '', tag: r.tag || '', from: r.from, to: r.to, fav: !!r.fav, foto: !!r.foto }; resultados();
  },
  mesmov: b => { const [y, m] = mes.split('-').map(Number); mes = ymd(new Date(y, m - 1 + +b.dataset.n, 1)).slice(0, 7); vibra(6); refrescar(); },
  nfrase: async () => { if (await formFrase()) ir('#/diario/frases'); },
  favf: async b => { const f = S.F.get(b.dataset.id); f.fav = !f.fav; await guardar('phrase', f); pintarFrases(); },
  menuf: async b => { const { menu } = await import('../js/ui.js'), f = S.F.get(b.dataset.id), e = f.src && S.E.get(f.src), v = await menu('', [{ v: 'ed', t: 'Editar', i: 'pencil-simple' }, e && !e.del && { v: 'ver', t: 'Ver la entrada', i: 'notebook' }, { v: 'cop', t: 'Copiar', i: 'copy' }, { v: 'rm', t: 'Borrar', i: 'trash', rojo: 1 }]); if (v === 'ed') { await formFrase(f); pintarFrases(); } if (v === 'ver') ir('#/e/' + f.src); if (v === 'cop') { await navigator.clipboard.writeText(f.text + (f.by ? '\n' + f.by : '')); aviso('Frase copiada', { ico: 'copy' }); } if (v === 'rm') { await borrar('phrase', f); pintarFrases(); aviso('Frase en la papelera', { deshacer: async () => { await revivir('phrase', f); pintarFrases(); } }); } }
});
