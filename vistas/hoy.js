// Hoy: el cielo de este momento, la hoja para escribir y lo que acompaña el día.
import { $, esc, ico, hoy, mas, dif, D, dSem, cap, fDia, fLarga, fMes, MES, pl, vibra, clima, ANIMO, fCorta, ahora } from '../js/util.js';
import { S, vivas, ordenadas, sellada, datos, rachas, listas, dia, guardarDia, guardar, entradasDe, animoDe, habito, toca, nueva, local } from '../js/estado.js';
import { A, hoja, aviso, tilde, menu, campo } from '../js/ui.js';
import { altoTotal, cieloDeHoy, est } from '../js/marco.js';
import { vistas, ir, refrescar, partes } from '../js/ruta.js';
import { preguntas } from '../js/compas.js';
import { est as copia } from '../js/drive.js';
import { tarjeta, animosFila, semana, habitoBoton, medidas, evitarTxt, marcaCk, cabeza } from './piezas.js';
import { hayDictado } from '../js/voz.js';
import { alcance } from '../js/raros.js';
import { sePuede, instalar } from '../js/instalar.js';

let nq = 0, dq = ''; const pregunta = () => { if (dq !== hoy()) { dq = hoy(); nq = 0; } const P = preguntas(); return P[nq % P.length]; };
const nubeIco = () => ({ no: ['cloud-slash', 'La copia automática no está conectada'], bien: ['cloud-check', 'Copia al día'], yendo: ['cloud-arrow-up', 'Copiando'], espera: ['cloud-arrow-up', 'Copia pendiente'], sinred: ['cloud-slash', 'Sin conexión, se copia después'], error: ['cloud-warning', 'La copia tiene un problema'] })[copia.estado] || ['cloud-slash', ''];
export const botonNube = () => { const [i, t] = nubeIco(); return `<a class="i" id="nube" href="#/ajustes/copia" aria-label="${t}">${ico(i)}</a>`; };
const frasePie = (r, n) => !n ? 'Tu primer cielo está por empezar.' : r.hoy ? r.cur > 1 ? `Llevás ${r.cur} días seguidos${r.cur >= r.best && r.cur > 3 ? ', tu mejor racha' : ''}.` : 'Tu cielo de hoy ya está guardado.' : r.cur > 1 ? r.libreUsado === mas(hoy(), -1) ? `Llevás ${r.cur} días. Ayer usaste tu día libre, hoy te espera.` : `Llevás ${r.cur} días seguidos. Falta el de hoy.` : r.cur === 1 && todasDe(mas(hoy(), -1)) ? 'Ayer escribiste. Con el de hoy ya son dos.' : 'El cielo de hoy te espera.';
const todasDe = d => entradasDe(d).length;

vistas.hoy = {
  nav: 'hoy', hero: () => Math.min(400, Math.max(360, altoTotal() * .44)),
  html() {
    const t = hoy(), todas = ordenadas(), deHoy = entradasDe(t), r = rachas(), m = animoDe(t, deHoy); cieloDeHoy(m, 10);
    const cartas = todas.filter(e => e.openOn && e.openOn <= t && !e.opened), sem = S.C.meta || 7;
    return `<header class="cab"><div class="cab-b"><span class="e"></span>${botonNube()}<button class="i" data-a="cerrojo" aria-label="Cerrar con llave">${ico('lock-simple')}</button><a class="i" href="#/ajustes" aria-label="Ajustes">${ico('gear-six')}</a></div>
      <div class="cab-f"><i>${cap(dSem(t))}</i><h1>${fDia(t)}</h1><p>${frasePie(r, todas.length)}</p></div><div class="cielos"><p id="preganimo">${m ? 'Tu cielo de hoy' : '¿Cómo está tu cielo?'}</p>${animosFila(m, 'animohoy')}</div></header>
    <div class="hoja">${semana()}
      ${cartas.map(e => `<a class="tarj" style="margin-bottom:14px" href="#/e/${e.id}">${ico('envelope-open')}<span><b>Tenés una carta tuya para abrir</b>La escribiste el ${fDia(e.date)}.</span></a>`).join('')}
      ${deHoy.length ? `<section>${deHoy.map(e => tarjeta(e, [], 'hora')).join('')}<div class="chips" style="margin-top:8px"><a class="chip on" href="#/escribir/${deHoy.at(-1).id}/mas">${ico('pencil-simple')}Seguir</a><button class="chip" data-a="contar">${ico('microphone')}Por voz</button><a class="chip" href="#/escribir">Otra entrada</a></div></section>`
        : `<section class="papel"><button class="pregunta" data-a="escribirq">${pregunta() === propiaQ() && !nq ? '<small class="tuya">Te la dejaste para hoy</small>' : ''}<q>${esc(pregunta())}</q><span class="linea" style="position:static">Con una línea alcanza<i class="cursor"></i></span></button><div class="tiras">${hayDictado ? `<button data-a="contar">${ico('microphone')}Contarlo</button>` : ''}<button data-a="fotoya">${ico('camera')}Una foto</button><button data-a="minuto">${ico('timer')}En un minuto</button><button data-a="otraq" aria-label="Otra pregunta">${ico('shuffle')}</button></div></section>`}
      ${cerca()}${sinCopia(todas)}${sePuede() && !S.loc.sininst ? `<div class="tarj" style="margin-bottom:30px">${ico('device-mobile')}<span><b>Ponela en tu pantalla de inicio</b>Se abre con un toque, sin el navegador.<span class="chips" style="margin-top:12px"><button class="b" data-a="instalar">Instalar</button><button class="b" style="background:none;color:inherit" data-a="noinstalar">Ahora no</button></span></span></div>` : ''}
      <div id="tudia">${tuDia(t)}</div>
      ${resumenes(t, todas)}${memoria(t, todas)}${fraseDia()}
      ${!todas.length ? `<section>${`<button class="tarj" data-a="irimportar">${ico('file-arrow-up')}<span><b>Traé lo que ya escribiste</b>De un Doc de Google o un Word. Se separa solo por fecha.</span></button>`}</section>` : ''}
    </div>`;
  }
};
const propiaQ = () => dia(hoy()).q || dia(mas(hoy(), -1)).q;
const cerca = () => { const x = alcance(); return x ? `<div class="tarj cerca" style="margin-bottom:30px">${ico(x.i)}<span><b>${x.n}</b>${x.s}</span></div>` : ''; };
const sinCopia = todas => todas.length > 2 && copia.estado === 'no' && (!S.loc.copia || Date.now() - S.loc.copia > 7 * 864e5) ? `<a class="tarj" style="margin-bottom:30px" href="#/ajustes/copia">${ico('cloud-slash')}<span><b>Tu diario vive solo en este equipo</b>Conectá tu Drive y la copia se hace sola todos los días.</span></a>` : copia.estado === 'error' ? `<a class="tarj mal" style="margin-bottom:30px" href="#/ajustes/copia">${ico('cloud-warning')}<span><b>La copia en Drive se frenó</b>${esc(copia.msg)}</span></a>` : '';
export function tuDia(t) {
  const hb = listas('daily').filter(l => l.items.length), its = hb.flatMap(l => l.items.map(i => [l, i])), tocan = its.filter(([, i]) => toca(i, t)), hechos = tocan.filter(([, i]) => i.days?.includes(t)).length;
  const once = listas('once'), ph = once.flatMap(l => l.items.filter(i => i.hoy && (!i.d ? i.hoy <= t : i.hoy === t)).map(i => [l, i])), ab = once.reduce((a, l) => a + l.items.filter(i => !i.d).length, 0), av = listas('avoid');
  return `${its.length ? `<section><h2><a href="#/listas">Hábitos</a><em>${hechos} de ${tocan.length}</em></h2><div class="habs">${its.map(([l, i]) => habitoBoton(l, i, t)).join('')}</div></section>` : ''}
    ${ab || ph.length ? `<section><h2><span>Para hoy</span>${ph.length ? `<button class="i" data-a="elegirhoy" aria-label="Elegir pendientes" style="margin:-10px -12px -10px 0">${ico('plus')}</button>` : ''}</h2>${ph.length ? ph.map(([l, i]) => marcaCk(`data-a="pit" data-l="${l.id}" data-i="${i.id}"`, i.d, `${esc(i.t)}<small>${esc(corta(l.title))}${!i.d && i.hoy < t ? ', viene de antes' : ''}</small>`)).join('') : `<button class="inv" data-a="elegirhoy">${ico('target')}<span>Elegí hasta tres cosas para hoy. Tenés ${pl(ab, 'pendiente', 'pendientes')} en tus listas.</span></button>`}</section>` : ''}
    ${(S.C.measures || []).length ? `<section><h2><span>Cómo venís</span></h2>${medidas(t)}</section>` : ''}
    ${av.length ? `<section><h2><a href="#/listas">Lo que quiero evitar</a></h2><div class="evs">${av.map(l => { const [a, b] = evitarTxt(l); return `<a class="ev" href="#/l/${l.id}"><b>${a}</b><span>${esc(l.title)}</span><em>${b}</em></a>`; }).join('')}</div></section>` : ''}`;
}
export const corta = t => t.replace(/^Pendientes (?=.)/, '').replace(/^./, c => c.toUpperCase());
export const redibujarDia = () => { const p = $('#tudia'); if (p) p.innerHTML = tuDia(hoy()); else refrescar(); };

// Resumen de la semana (domingo y lunes) y del mes (los primeros días del siguiente)
function resumenes(t, todas) {
  const d = D(t), w = d.getDay(), pm = mas(t.slice(0, 8) + '01', -1).slice(0, 7), nm = todas.filter(e => e.date.startsWith(pm)).length; let h = '';
  if (d.getDate() <= 6 && nm >= 3) h += `<a class="tarj" href="#/resumen/${pm}">${ico('sparkle')}<span><b>Tu ${fMes(pm + '-01').toLowerCase()} está listo</b>${pl(nm, 'entrada', 'entradas')}, cielo por cielo.</span></a>`;
  if (w === 0 || w === 1) { const ini = mas(t, w === 0 ? -6 : -7), n = new Set(todas.filter(e => e.date >= ini && e.date <= mas(ini, 6)).map(e => e.date)).size; if (n >= 2) h += `<a class="tarj" href="#/numeros">${ico('chart-line-up')}<span><b>Tu semana</b>Escribiste ${pl(n, 'día', 'días')} de 7.</span></a>`; }
  return h ? `<section>${h}</section>` : '';
}
function memoria(t, todas) {
  if (S.loc.memo === 0) return ''; const ok = e => !sellada(e) && !(e.mood && e.mood < 3) && datos(e).words > 6, mm = t.slice(5); // los días malos no vuelven solos
  let e = todas.find(e => ok(e) && e.date < t && e.date.slice(5) === mm), tt = e ? `Hace ${pl(+t.slice(0, 4) - +e.date.slice(0, 4), 'año', 'años')}` : ''; if (!e) { e = todas.find(e => ok(e) && e.date === mas(t, -30)); tt = 'Hace un mes'; }
  if (!e) { const v = todas.filter(e => ok(e) && e.date < mas(t, -21)); if (!v.length) return ''; e = v[Math.floor(D(t).getTime() / 864e5) * 7919 % v.length]; tt = `Hace ${dif(e.date, t) < 60 ? pl(Math.round(dif(e.date, t) / 7), 'semana', 'semanas') : pl(Math.round(dif(e.date, t) / 30.4), 'mes', 'meses')}`; }
  const [c, r] = cabeza(e); return `<section><h2><span>Un recuerdo</span></h2><a class="rec" href="#/e/${e.id}"><div class="ban">${est(e, 700, 250)}<b><small>${tt}</small>${fLarga(e.date)}</b></div><p>${esc((c + (r ? (/[.!?…]$/.test(c) ? ' ' : '. ') + r : '')).slice(0, 300))}</p></a></section>`;
}
function fraseDia() { const F = [...S.F.values()].filter(f => !f.del), fav = F.filter(f => f.fav), L = fav.length >= 3 ? fav : F; if (!L.length) return ''; const f = L[Math.floor(D(hoy()).getTime() / 864e5) % L.length]; return `<section><a class="fr1" href="#/diario/frases"><blockquote>${esc(f.text)}</blockquote>${f.by ? `<cite>${esc(f.by)}</cite>` : ''}</a></section>`; }

/* ---------- acciones ---------- */
document.addEventListener('instalable', () => { if (partes()[0] === 'hoy' && $('.v-hoy')) refrescar(); });
Object.assign(A, {
  instalar: async () => { if (await instalar() === 'accepted') aviso('Listo. Buscá el ícono de Diario en tu pantalla de inicio.', { ico: 'check-circle', ms: 7000 }); refrescar(); }, noinstalar: async () => { await local({ sininst: 1 }); refrescar(); },
  otraq: () => { nq++; $('.tuya')?.remove(); const q = $('.pregunta q'); q.textContent = pregunta(); q.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 220); },
  escribirq: () => { A.escribir({ q: pregunta() }); },
  minuto: () => ir('#/minuto'), irimportar: () => ir('#/importar'),
  animohoy: async b => {
    const t = hoy(), m = +b.dataset.m, es = entradasDe(t), o = dia(t), igual = (o.mood || 0) === m; o.mood = igual ? 0 : m; vibra(10); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', !igual && x === b)); cieloDeHoy(o.mood);
    const p = $('#preganimo'); if (p) p.textContent = o.mood ? es.length ? 'Tu cielo de hoy' : 'Guardalo con una línea' : '¿Cómo está tu cielo?'; await guardarDia(o); if (es.length === 1 && !igual) { es[0].mood = m; await guardar('entry', es[0]); }
    const s = $('.hoja .semana'); if (s) { s.outerHTML = semana(); (await import('../js/marco.js')).estampas(); }
  },
  med: async b => { const d = b.dataset.d, o = dia(d), i = b.dataset.i; o.v = { ...o.v }; if (b.dataset.v) { const n = +b.dataset.v; if (o.v[i] === n) delete o.v[i]; else o.v[i] = n; b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('si', o.v[i] >= +x.dataset.v); x.setAttribute('aria-pressed', o.v[i] === +x.dataset.v); }); } else { const n = (o.v[i] ?? (+b.dataset.n > 0 ? -1 : 0)) + +b.dataset.n; if (n < 0) delete o.v[i]; else o.v[i] = n; b.parentNode.querySelector('b').textContent = o.v[i] ?? '–'; } tilde(); await guardarDia(o); },
  hab: async b => {
    const l = S.L.get(b.dataset.l), i = l.items.find(x => x.id === b.dataset.i), d = b.dataset.d, s = new Set(i.days || []), on = !s.has(d); on ? s.add(d) : s.delete(d); i.days = [...s].sort(); vibra(on ? [10, 40, 14] : 8); await guardar('list', l);
    if (b.classList.contains('hb')) { const n = document.createElement('div'); n.innerHTML = habitoBoton(l, i, d); b.replaceWith(n.firstChild); const e = $('#tudia h2 em'); if (e) { const T = listas('daily').flatMap(l => l.items).filter(i => toca(i, d)); e.textContent = `${T.filter(i => i.days?.includes(d)).length} de ${T.length}`; if (on && T.length > 1 && T.every(i => i.days?.includes(d))) aviso('Completaste los hábitos de hoy', { ico: 'confetti' }); } } else refrescar();
  },
  pit: async b => { const l = S.L.get(b.dataset.l), i = l.items.find(x => x.id === b.dataset.i); i.d = i.d ? 0 : Date.now(); b.setAttribute('aria-checked', !!i.d); vibra(i.d ? [10, 40, 14] : 8); await guardar('list', l); },
  elegirhoy: async () => {
    const t = hoy(), L = listas('once').map(l => [l, l.items.filter(i => !i.d)]).filter(x => x[1].length); if (!L.length) return aviso('No tenés pendientes abiertos');
    const r = await hoja({ titulo: 'Para hoy', cuerpo: `<p>Con dos o tres alcanza. Lo que no llegues a hacer pasa solo a mañana.</p>${L.map(([l, I]) => `<h3>${esc(corta(l.title))}</h3>${I.map(i => `<label class="tilde"><input type="checkbox" name="i${i.id}" ${i.hoy && i.hoy <= t ? 'checked' : ''}>${esc(i.t)}</label>`).join('')}`).join('')}`, ok: 'Listo' }); if (!r) return;
    for (const [l, I] of L) { let c = 0; for (const i of I) { const on = !!r['i' + i.id]; if (on !== !!(i.hoy && i.hoy <= t)) { c = 1; if (on) i.hoy = t; else delete i.hoy; } } if (c) await guardar('list', l); } redibujarDia();
  },
  dia: async b => {
    const d = b.dataset.d, es = entradasDe(d); if (es.length === 1) return ir('#/e/' + es[0].id); if (!es.length) return d > hoy() ? null : A.escribir(d === hoy() ? {} : { date: d, time: '' });
    const v = await menu(fLarga(d), [...es.map(e => ({ v: e.id, t: cabeza(e)[0] || 'Nota', d: e.time })), { v: '+', t: 'Otra entrada', i: 'plus' }]); if (v === '+') A.escribir({ date: d, time: d === hoy() ? ahora() : '' }); else if (v) ir('#/e/' + v);
  }
});
