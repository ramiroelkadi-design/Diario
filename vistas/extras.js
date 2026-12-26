// Pantallas a cielo abierto: el cierre del día, el registro en un minuto, la pausa para respirar y el resumen del mes.
import * as V from '../js/boveda.js';
import { $, $$, esc, ico, clima, hoy, mas, dif, D, dSem, cap, fDia, fLarga, fMes, fCorta, MES, ANIMO, pl, num, vibra, ahora, momento, media, norm, espera, pad } from '../js/util.js';
import { S, vivas, ordenadas, sellada, datos, rachas, listas, dia, guardarDia, guardar, entradasDe, animoDe, animos, habito, toca, nueva, contar, porDia, local } from '../js/estado.js';
import { A, aviso, hoja, area } from '../js/ui.js';
import { altoTotal, ponerCielo, estampas, horaDe, elCielo, cieloDeHoy } from '../js/marco.js';
import { estampa, semilla, estado, css } from '../js/cielo.js';
import { vistas, ir, cambiar, volver, refrescar, partes, mostrar, reemplazar } from '../js/ruta.js';
import { preguntas, GUIAS } from '../js/compas.js';
import { animosFila, semana, habitoBoton, medidas, cabeza } from './piezas.js';
import { dictar, callar, dictando, hayDictado, acomodar } from '../js/voz.js';
import { verFotos } from '../js/fotos.js';
import { RAROS, raro, nuevos, anotar, descubiertos } from '../js/raros.js';

const cerrar = (h = '#/hoy') => `<div class="cab-b" style="margin:0 -8px"><span class="e"></span><button class="i" data-a="irse" data-h="${h}" aria-label="Cerrar">${ico('x')}</button></div>`;
A.irse = b => { callar(); cambiar(b.dataset.h || '#/hoy'); };

/* ---------- cierre: el cielo de hoy queda guardado ---------- */
const HITOS = { 1: 'Tu primer cielo.', 7: 'Siete días escritos.', 30: 'Treinta días escritos.', 50: 'Cincuenta días escritos.', 100: 'Cien días escritos.', 150: '150 días escritos.', 200: 'Doscientos días escritos.', 300: 'Trescientos días escritos.', 365: 'Un año entero de cielos.', 500: 'Quinientos días escritos.' };
const DICHOS = ['Tu cielo de hoy quedó guardado.', 'Un día más, un cielo más.', 'Listo. Este día ya no se pierde.', 'Guardado. Hoy cuenta.', 'Otro cielo para tu colección.'];
let salen = null; // cielos recién descubiertos, se muestran de a uno antes del cierre
vistas.cierre = {
  nav: null, hero: () => altoTotal(), cielo: id => { const e = S.E.get(id); if (salen?.length) return salen[0].op; return e && { fecha: momento(e.date, e.time || ahora()), animo: e.mood || animoDe(e.date), semilla: semilla(e.id) }; },
  html(id) {
    const e = S.E.get(id); if (!e) { queueMicrotask(() => cambiar('#/hoy')); return ''; } salen ||= nuevos().slice(0, 2); if (salen.length) return aparicion(salen[0], descubiertos().R[salen[0].k]);
    const r = rachas(), w = datos(e).words, vuelta = (() => { const d = vivas().filter(x => x.date < e.date).reduce((a, x) => x.date > a ? x.date : a, ''); return d ? dif(d, e.date) : 0; })(), metaS = S.C.meta || 7;
    const t = HITOS[r.dias] && r.dias > 1 || r.dias === 1 ? HITOS[r.dias] : vuelta > 4 ? 'Volviste. Eso es lo que cuenta.' : r.semana === metaS && metaS > 1 ? metaS === 7 ? 'Semana completa.' : 'Cumpliste tu semana.' : r.cur > 2 && r.cur % 5 === 0 ? `${r.cur} días seguidos.` : DICHOS[Math.floor(D(e.date).getTime() / 864e5) % DICHOS.length];
    const sub = [w ? `Escribiste ${pl(w, 'palabra', 'palabras')}.` : '', r.cur > 1 && !(r.cur % 5 === 0 && r.cur > 2) ? `Llevás ${r.cur} días seguidos.` : ''].filter(Boolean).join(' '), hb = listas('daily').flatMap(l => l.items.map(i => [l, i])).filter(([, i]) => toca(i, e.date) && !i.days?.includes(e.date)).slice(0, 5), h = hoy();
    return `<div class="plena">${cerrar()}<div class="cm"><div class="sube"><h1>${t}</h1>${sub ? `<p class="gde" style="margin-top:12px">${sub}</p>` : ''}</div><div class="sube">${semana()}</div>
      ${e.mood ? '' : `<div class="cielos sube" id="cmood" style="margin:0"><p>¿Cómo está tu cielo?</p>${animosFila(0, 'animocierre')}</div>`}${hb.length ? `<div class="vid sube"><p style="font-weight:500;margin-bottom:12px">¿Hiciste algo de esto hoy?</p><div class="habs" style="grid-template-columns:repeat(${Math.max(3, hb.length)},1fr)">${hb.map(([l, i]) => habitoBoton(l, i, e.date)).join('')}</div></div>` : ''}${e.mood && !hb.length || new Date().getHours() >= 18 && !(!e.mood && hb.length) ? `<div class="sube" id="manana">${manana()}</div>` : ''}</div>
      <button class="b claro ancho sube" data-a="irse" data-h="#/hoy">Listo</button></div>`;
  }, tras() { vibra(salen?.length ? [20, 70, 20, 70, 40] : [14, 60, 20]); }, sale(n) { if (n !== 'cierre') salen = null; }
};
const aparicion = (x, d) => `<div class="plena"><div class="cab-b"></div><div class="cm" style="justify-content:flex-end"><div class="sube"><p style="font-weight:500;margin-bottom:6px">Apareció un cielo que casi nunca se ve</p><h1>${x.n}</h1><p class="gde" style="margin-top:10px">${x.y}</p></div></div><button class="b claro ancho sube" data-a="cielovisto">Guardarlo en mi colección</button></div>`;
A.cielovisto = async () => { const x = salen.shift(); await anotar([x.k]); mostrar({ cielo: 2200 }); };
// Una pregunta para uno mismo, que espera en la pantalla de mañana
const manana = () => { const q = dia(mas(hoy(), 1)).q; return `<button class="vid" data-a="paramanana" style="display:flex;width:100%;gap:14px;align-items:center;text-align:left">${ico(q ? 'check-circle' : 'paper-plane-tilt')}<span style="flex:1"><b style="font-weight:600">${q ? 'Mañana te espera' : 'Dejate una pregunta para mañana'}</b><small style="display:block;font-size:.9375rem">${q ? esc(q) : 'La vas a encontrar cuando abras el diario'}</small></span></button>`; };
A.paramanana = async () => {
  const o = dia(mas(hoy(), 1)), P = ['¿Qué quiero sostener de hoy?', '¿Hice lo que venía postergando?', '¿Cómo amanecí?'], r = await hoja({ titulo: 'Para mañana', clase: 'escribe', cuerpo: `${area('Tu pregunta', 'q', o.q || '', 'rows="3" autofocus placeholder="¿Cómo me fue con…?"')}<div class="chips">${P.map(p => `<button type="button" class="chip" data-p>${p}</button>`).join('')}</div>`, ok: 'Dejarla lista', alAbrir: d => $$('[data-p]', d).forEach(b => { b.onclick = () => { $('textarea', d).value = b.textContent; }; }) });
  if (!r) return; o.q = r.q.trim(); await guardarDia(o); const n = $('#manana'); if (n) n.innerHTML = manana(); if (o.q) aviso('Te espera mañana', { ico: 'paper-plane-tilt' });
};

/* ---------- un cielo de la colección ---------- */
vistas.cielo = {
  nav: null, hero: () => altoTotal(), cielo: k => raro(k)?.op,
  html(k) {
    const x = raro(k), d = S.C.raros?.[k]; if (!x || !d) { queueMicrotask(() => cambiar('#/numeros')); return ''; } const es = entradasDe(d), L = RAROS.filter(r => S.C.raros?.[r.k]), i = L.indexOf(x), on = S.loc.fondo === k;
    return `<div class="plena"><div class="cab-b" style="margin:0 -10px"><button class="i" data-a="atras" data-h="#/numeros" aria-label="Volver">${ico('arrow-left')}</button><span class="e"></span>${L.length > 1 ? `<button class="i" data-a="otrocielo" data-h="${L[(i + L.length - 1) % L.length].k}" aria-label="Cielo anterior">${ico('caret-left')}</button><button class="i" data-a="otrocielo" data-h="${L[(i + 1) % L.length].k}" aria-label="Cielo siguiente">${ico('caret-right')}</button>` : ''}</div><div class="cm" style="justify-content:flex-end"><div class="sube"><h1>${x.n}</h1><p class="gde" style="margin-top:10px">${x.y} Fue el ${fDia(d)}.</p></div></div><div class="ent-p sube"><button class="b ${on ? 'vidrio' : 'claro'} ancho" data-a="fondo" data-k="${k}">${on ? 'Quitarlo de la pantalla de entrada' : 'Usarlo en la pantalla de entrada'}</button>${es.length ? `<a class="lnk claro" href="#/e/${es[0].id}">Leer ese día</a>` : ''}</div></div>`;
  }
};
A.otrocielo = b => { reemplazar('#/cielo/' + b.dataset.h); vibra(6); mostrar({ cielo: 1400 }); };
A.fondo = async b => { const k = b.dataset.k, on = S.loc.fondo === k; await local({ fondo: on ? '' : k }); aviso(on ? 'La entrada vuelve a mostrar el cielo del momento' : 'Lo ves la próxima vez que abras el diario', { ico: 'check-circle' }); mostrar(); };
A.animocierre = async b => {
  const e = S.E.get(partes()[1]), m = +b.dataset.m; e.mood = m; vibra(10); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); ponerCielo({ fecha: momento(e.date, e.time || ahora()), animo: m, semilla: semilla(e.id) }, 1500); await guardar('entry', e);
  const o = dia(e.date); o.mood = m; await guardarDia(o); cieloDeHoy(m); const s = $('.plena .semana'); if (s) { s.outerHTML = semana(); estampas(); }
};

/* ---------- en un minuto ---------- */
let mm = null;
const PASOS = () => ['cielo', (S.C.measures || []).length && 'cuerpo', listas('daily').some(l => l.items.some(i => toca(i, hoy()))) && 'habitos', 'linea'].filter(Boolean);
vistas.minuto = {
  nav: null, hero: () => altoTotal(), cielo: () => ({ fecha: new Date(), animo: animoDe(hoy()), semilla: elCielo().op.semilla }),
  html() {
    const t = hoy(); mm ||= { i: 0, t: '', q: preguntas()[0] }; const P = PASOS(), p = P[mm.i], o = dia(t), ult = mm.i === P.length - 1;
    const c = { cielo: () => `<h1 class="sube">¿Cómo está tu cielo?</h1><div class="cielos sube" style="margin:0">${animosFila(o.mood || 0, 'animomin')}</div>`, cuerpo: () => `<h1 class="sube">¿Cómo venís?</h1><div class="vid sube">${medidas(t)}</div>`,
      habitos: () => `<h1 class="sube">¿Qué hiciste hoy?</h1><div class="vid sube"><div class="habs" style="grid-template-columns:repeat(3,1fr)">${listas('daily').flatMap(l => l.items.filter(i => toca(i, t)).map(i => habitoBoton(l, i, t))).join('')}</div></div>`,
      linea: () => `<h1 class="sube" style="font-size:2rem">${esc(mm.q)}</h1><div class="vid sube"><textarea id="mtx" placeholder="Una línea alcanza" aria-label="Tu línea">${esc(mm.t)}</textarea>${hayDictado ? `<div style="display:flex;justify-content:flex-end;align-items:center;gap:12px"><small id="mpar" style="flex:1"></small><button class="i" style="background:#ffffff2e" data-a="mdictar" aria-label="Dictar" id="mmic">${ico('microphone')}</button></div>` : ''}</div>` }[p]();
    return `<div class="plena"><div class="cab-b" style="margin:0 -10px 6px"><button class="i" data-a="mvolver" aria-label="Volver">${ico(mm.i ? 'arrow-left' : 'x')}</button><span class="e"></span></div><div class="pasos">${P.map((_, i) => `<i class="${i <= mm.i ? 'si' : ''}"></i>`).join('')}</div><div class="cm">${c}</div><button class="b claro ancho" data-a="mseguir">${ult ? 'Guardar el día' : 'Seguir'}</button></div>`;
  }, tras() { $('#mtx')?.addEventListener('input', e => { mm.t = e.target.value; }); }, sale(n) { callar(); if (n !== 'minuto') mm = null; }
};
Object.assign(A, {
  animomin: async b => { const o = dia(hoy()); o.mood = +b.dataset.m; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); vibra(10); ponerCielo({ fecha: new Date(), animo: o.mood }, 1400); await guardarDia(o); await espera(850); if (mm?.i === 0 && partes()[0] === 'minuto') A.mseguir(); },
  mvolver: () => { if (mm.i) { mm.i--; refrescar(); } else volver('#/hoy'); },
  mseguir: async () => {
    const P = PASOS(); if (mm.i < P.length - 1) { mm.i++; return refrescar(); } callar(); const t = mm.t.trim(); if (!t) { mm = null; aviso('Guardado. Cuando quieras, una línea completa el cielo.', { ms: 5000 }); return cambiar('#/hoy'); }
    const e = nueva({ time: ahora(), text: t, mood: dia(hoy()).mood || 0, q: mm.q, src: 'minuto' }); mm = null; await guardar('entry', e); cambiar('#/cierre/' + e.id);
  },
  mdictar: () => {
    if (dictando()) return callar(); document.activeElement?.blur(); vibra(12); const b = $('#mmic'); dictar({ alParcial: p => { const n = $('#mpar'); if (n) n.textContent = p; }, alTexto: (s, pausa) => { const t = $('#mtx'); if (!t || !mm) return; t.value += acomodar(t.value, s, pausa); mm.t = t.value; }, alEstado: on => { const n = $('#mmic'); if (n) { n.style.background = on ? '#fff' : '#ffffff2e'; n.style.color = on ? '#17223f' : ''; n.innerHTML = ico(on ? 'stop' : 'microphone'); } }, alError: m => aviso(m, { ms: 6000 }) });
  }
});

/* ---------- respirar ---------- */
const AIRE = { calma: ['Calma', 'Inhalá en 4, exhalá en 6', [['Inhalá', 4, 1], ['Exhalá', 6, 0]]], cuadrada: ['Cuadrada', 'Cuatro tiempos iguales, para enfocarte', [['Inhalá', 4, 1], ['Sostené', 4, 1], ['Exhalá', 4, 0], ['Sostené', 4, 0]]], sueno: ['Para dormir', '4, 7 y 8: baja el ritmo', [['Inhalá', 4, 1], ['Sostené', 7, 1], ['Exhalá', 8, 0]]] };
let aire = null, luzW = null;
vistas.respirar = {
  nav: null, hero: () => altoTotal(),
  html: () => `<div class="plena">${cerrar()}<div class="cm" id="rcm"><h1 class="sube">Una pausa.</h1><p class="gde sube">Seguí el círculo con la respiración. El resto puede esperar.</p><div class="vid sube">${Object.entries(AIRE).map(([k, a]) => `<label class="tilde" style="min-height:58px"><input type="radio" name="aire" value="${k}" ${k === 'calma' ? 'checked' : ''} style="accent-color:#fff"><span>${a[0]}<small style="display:block">${a[1]}</small></span></label>`).join('')}</div><div class="chips sube">${[1, 3, 5].map(m => `<button class="b ${m === 3 ? 'claro' : 'vidrio'}" style="flex:1" data-a="respira" data-m="${m}">${m} min</button>`).join('')}</div></div></div>`,
  sale() { clearTimeout(aire); aire = null; luzW?.release?.(); luzW = null; }
};
A.respirar = () => ir('#/respirar');
A.respira = async b => {
  const k = $('[name=aire]:checked').value, P = AIRE[k][2], fin = Date.now() + +b.dataset.m * 6e4, c = $('#rcm'); c.innerHTML = `<div class="aire"><b>Preparate</b></div><p class="gde" id="rres" style="text-align:center"></p>`; try { luzW = await navigator.wakeLock?.request('screen'); } catch { }
  const n = $('.aire'), t = $('b', n); let i = 0; const paso = async () => {
    if (!n.isConnected) return; if (Date.now() >= fin && i % P.length === 0) { luzW?.release?.(); vibra([20, 80, 20]); let sumo = ''; for (const l of listas('daily')) for (const h of l.items) if (/medit|respir/.test(norm(h.t)) && !h.days?.includes(hoy())) { h.days = [...(h.days || []), hoy()].sort(); await guardar('list', l); sumo = h.t; }
      c.innerHTML = `<h1 class="sube">Listo.</h1><p class="gde sube">${sumo ? `Marqué «${esc(sumo)}» en tus hábitos.` : '¿Notás algo distinto?'}</p><div class="cielos sube" style="margin:0"><p>¿Cómo está tu cielo ahora?</p>${animosFila(0, 'animohoyfin')}</div>`; return; }
    const [x, s, g] = P[i % P.length]; n.style.setProperty('--dur', s + 's'); n.classList.toggle('gr', !!g); t.textContent = x; vibra(g ? 24 : 12); const q = Math.max(0, Math.round((fin - Date.now()) / 1000)); $('#rres').textContent = `${Math.floor(q / 60)}:${pad(q % 60)}`; i++; aire = setTimeout(paso, s * 1000);
  }; aire = setTimeout(paso, 1300);
};
A.animohoyfin = async b => { const o = dia(hoy()); o.mood = +b.dataset.m; ponerCielo({ fecha: new Date(), animo: o.mood }); await guardarDia(o); await espera(900); cambiar('#/hoy'); };

/* ---------- resumen del mes ---------- */
let rs = null; const HORAS = ['06:15', '08:40', '11:10', '14:30', '18:50', '19:50', '20:25', '22:10'];
function laminas(k) {
  const [y, m] = k.split('-').map(Number), nd = new Date(y, m, 0).getDate(), es = vivas().filter(e => e.date.startsWith(k)).sort((a, b) => a.date.localeCompare(b.date)), dias = new Set(es.map(e => e.date)), ant = mas(k + '-01', -1).slice(0, 7), da = new Set(vivas().filter(e => e.date.startsWith(ant)).map(e => e.date)).size, w = es.reduce((a, e) => a + datos(e).words, 0), an = [...animos()].filter(([d]) => d.startsWith(k)), nom = MES[m - 1], L = [];
  if (!es.length) return [];
  const primero = (new Date(y, m - 1, 1).getDay() + 6) % 7, P = porDia(); let g = '<i></i>'.repeat(primero); for (let d = 1; d <= nd; d++) { const f = `${k}-${pad(d)}`, e = P.get(f)?.at(-1); g += e ? `<div class="hay"><canvas class="est" width="88" height="102" data-est="${f}|${horaDe(e)}|${animoDe(f)}|${e.id}"></canvas><b>${d}</b></div>` : `<div style="background:#ffffff1c;color:#ffffffa0">${d}</div>`; }
  L.push(`<h1>Tu ${nom}</h1><div class="cal" style="margin:0">${g}</div>`);
  L.push(`<h1>Escribiste ${pl(dias.size, 'día', 'días')} de ${nd}.</h1><p class="gde">${num(w)} palabras${da ? dias.size > da ? `, y ${pl(dias.size - da, 'día', 'días')} más que en ${MES[+ant.slice(5) - 1]}` : dias.size === da ? `, igual que en ${MES[+ant.slice(5) - 1]}` : '' : ''}.</p>`);
  if (an.length >= 4) { const c = [0, 0, 0, 0, 0, 0]; an.forEach(([, v]) => c[Math.round(v)]++); const top = c.indexOf(Math.max(...c)), sol = es.filter(e => (e.mood || animoDe(e.date)) === 5).at(-1); L.push(`<h1>El clima de ${nom}: ${ANIMO[top].toLowerCase()}.</h1><div class="vid"><div class="hbar">${[5, 4, 3, 2, 1].map(i => `<div><span>${clima(i)}${ANIMO[i]}</span><i><b style="width:${c[i] / Math.max(...c) * 100}%;min-width:0;background:var(--m${i})"></b></i><em>${c[i]}</em></div>`).join('')}</div></div>${sol ? `<a class="b vidrio" href="#/e/${sol.id}">Volver al ${fDia(sol.date)}</a>` : ''}`); }
  const wh = contar('who', es).slice(0, 5), tg = contar('tags', es).slice(0, 5); if (wh.length + tg.length > 2) L.push(`<h1>${wh.length ? 'Quiénes estuvieron' : 'De qué escribiste'}.</h1>${wh.length ? `<div class="chips">${wh.map(x => `<span class="b vidrio">@${esc(x.t)}<small>${x.n}</small></span>`).join('')}</div>` : ''}${tg.length ? `${wh.length ? '<p class="gde">Y de qué escribiste más:</p>' : ''}<div class="chips">${tg.map(x => `<span class="b vidrio">#${esc(x.t)}<small>${x.n}</small></span>`).join('')}</div>` : ''}`);
  const hb = listas('daily').flatMap(l => l.items).map(i => [i.t, (i.days || []).filter(d => d.startsWith(k)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4); if (hb.length) L.push(`<h1>Lo que sostuviste.</h1><div class="vid">${hb.map(([t, n]) => `<div class="me" style="min-height:50px"><span>${esc(t)}</span><b>${pl(n, 'vez', 'veces')}</b></div>`).join('')}</div>`);
  const fav = es.filter(e => (e.fav || e.mood >= 4) && !sellada(e) && e.text).sort((a, b) => !!b.fav - !!a.fav || b.mood - a.mood)[0], fr = [...S.F.values()].find(f => !f.del && S.E.get(f.src)?.date?.startsWith(k)); if (fav || fr) { const tx = fr ? fr.text : cabeza(fav)[0]; L.push(`<p class="gde">Una línea que quedó</p><h1 style="font-style:italic;font-size:2rem">${esc(tx)}</h1><p style="font-weight:500">${fLarga((fr ? S.E.get(fr.src) : fav).date)}</p>`); }
  L.push(`<h1>¿Qué te llevás de ${nom}?</h1><p class="gde">Escribir el cierre del mes lleva cinco minutos y se lee toda la vida.</p><div class="ent-p"><button class="b claro ancho" data-a="cierremes">Escribir el cierre</button><button class="b vidrio ancho" data-a="imagenmes" data-k="${k}">${ico('download-simple')}Guardar el mes como imagen</button></div>`); return L;
}
vistas.resumen = {
  nav: null, hero: () => altoTotal(), cielo: k => rs?.L.length && { fecha: new Date(`${k}-15T${HORAS[Math.round(rs.i / Math.max(1, rs.L.length - 1) * (HORAS.length - 1))]}:00`), animo: 4, semilla: semilla(k) }, // el día avanza con cada lámina
  html(k) { if (rs?.k !== k) rs = { k, i: 0, L: laminas(k) }; if (!rs.L.length) { queueMicrotask(() => cambiar('#/numeros')); return ''; } return `<div class="plena"><div class="pasos">${rs.L.map((_, i) => `<i class="${i <= rs.i ? 'si' : ''}"></i>`).join('')}</div>${cerrar('#/numeros')}<div class="cm" data-a="lamina" style="cursor:pointer">${rs.L[rs.i].replace(/^<(h1|p)/, '<$1 class="sube"')}</div></div>`; },
  sale(n) { if (n !== 'resumen') rs = null; }
};
A.lamina = (b, e) => { if (e.target.closest('a,button.b')) return; const at = e.clientX < innerWidth * .3; if (at ? rs.i > 0 : rs.i < rs.L.length - 1) { rs.i += at ? -1 : 1; vibra(6); mostrar({ cielo: 1500 }); } };
A.cierremes = () => A.escribir({ text: GUIAS.at(-1)[2] });
// El mes como una sola imagen: cada día escrito, su cielo
export async function imagenMes(k) {
  await document.fonts.load('600 60px Piazzolla'); const [y, m] = k.split('-').map(Number), nd = new Date(y, m, 0).getDate(), pr = (new Date(y, m - 1, 1).getDay() + 6) % 7, W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'), P = porDia(); c.width = W; c.height = H;
  estampa(c, { fecha: new Date(y, m - 1, 15, 20, 5), animo: 4, semilla: semilla(k), hy: .1 }); g.fillStyle = 'rgba(8,14,38,.34)'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '600 92px Piazzolla'; g.fillText(cap(MES[m - 1]), 70, 160); g.font = '500 40px Archivo'; g.globalAlpha = .9; g.fillText(`${y}. ${new Set([...P.keys()].filter(d => d.startsWith(k))).size} días escritos`, 72, 222); g.globalAlpha = 1;
  const f = Math.ceil((pr + nd) / 7), s = 124, gp = 12, x0 = 70, y0 = 300, hh = Math.min(s * 1.16, (H - y0 - 90 - gp * (f - 1)) / f), t = document.createElement('canvas'); t.width = s; t.height = Math.round(hh); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let d = 1; d <= nd; d++) { const i = pr + d - 1, x = x0 + (i % 7) * (s + gp), yy = y0 + Math.floor(i / 7) * (hh + gp), q = `${k}-${pad(d)}`, e = P.get(q)?.at(-1); g.save(); g.beginPath(); g.roundRect(x, yy, s, hh, 26); g.clip(); if (e) { estampa(t, { fecha: momento(q, horaDe(e)), animo: animoDe(q), semilla: semilla(e.id) }); g.drawImage(t, x, yy); } else { g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x, yy, s, hh); } g.restore(); g.fillStyle = e ? '#fff' : 'rgba(255,255,255,.55)'; g.font = `600 ${e ? 44 : 34}px Piazzolla`; g.shadowColor = 'rgba(8,14,38,.5)'; g.shadowBlur = e ? 12 : 0; g.fillText(d, x + s / 2, yy + hh / 2 + 3); g.shadowBlur = 0; }
  return new Promise(r => c.toBlob(r, 'image/png'));
}
A.imagenmes = async b => { const k = b.dataset.k, B = await imagenMes(k), f = new File([B], `mi-${MES[+k.slice(5) - 1]}-${k.slice(0, 4)}.png`, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(B); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
