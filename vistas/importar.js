// Traer lo que ya estaba escrito: Doc de Google, Word, texto o fotos compartidas desde otra app.
import * as V from '../js/boveda.js';
import * as I from '../js/importar.js';
import { $, esc, ico, norm, hoy, pl, fDia, fCorta, D, ahora, espera } from '../js/util.js';
import { S, vivas, sellada, datos, guardar, ponerTemas, nueva, cargar, listas } from '../js/estado.js';
import { A, hoja, aviso, sinAviso, area } from '../js/ui.js';
import { vistas, ir, refrescar, cambiar } from '../js/ruta.js';
import { elegir, achicar } from '../js/fotos.js';
import * as Dr from '../js/drive.js';
import { asoman } from './ajustes.js';

let imp = null, ver = 60; export let ocupado = 0;
const clave = e => e.date + '|' + norm((e.title || '') + (e.text || '')).replace(/\s+/g, '').slice(0, 200);
vistas.importar = {
  nav: null, hero: 150, sale(n) { if (n !== 'importar') { imp = null; } },
  html() {
    const cab = (t, x = '') => `<header class="cab"><div class="cab-b"><button class="i" data-a="atras" data-h="#/ajustes" aria-label="Volver">${ico('arrow-left')}</button><span class="e"></span>${x}</div><div class="cab-f"><h1 style="font-size:2rem">${t}</h1></div></header>`;
    if (!imp) return cab('Traer lo que ya escribiste') + `<div class="hoja"><section><h2>Desde Documentos de Google</h2><ol class="guia"><li><span>Abrí tu diario en la app <b>Documentos</b>, tocá los tres puntos y elegí <b>Compartir y exportar</b>.</span></li><li><span>Tocá <b>Enviar una copia</b>, <b>Word (.docx)</b>, y en la lista de apps elegí <b>Diario</b>. Si no aparece, usá <b>Guardar como</b> y seguí acá abajo.</span></li><li><span>Revisás las entradas y las guardás. La app las separa sola por fecha.</span></li></ol><button class="b ancho" data-a="ielegir">${ico('file-arrow-up')}Elegir un archivo</button><button class="b gris ancho" style="margin-top:10px" data-a="ipegar">${ico('clipboard-text')}Pegar el texto</button><p class="sua peq" style="margin-top:16px">Sirve un Word, un texto o una página web, del teléfono o de tu Drive. Reconoce fechas como 26/12/2026, 26 de diciembre o Sábado 26/12, y trae las fotos. El archivo se lee en este equipo, no se sube a ningún lado.</p></section></div>`;
    const k = imp.filter(e => e.keep), ds = k.map(e => e.date).filter(Boolean).sort(), sf = k.filter(e => !e.date).length, g = k.filter(e => e.guess).length, dup = imp.filter(e => e.dup).length, ph = k.reduce((a, e) => a + e.photos.length, 0), fx = k.filter(e => e.fixed).length;
    return cab('Revisá las entradas', `<button class="b vidrio" data-a="icancelar">Cancelar</button>`) + `<div class="hoja" style="padding-bottom:130px"><section><p class="resu"><b>${pl(k.length, 'entrada', 'entradas')}</b>${ds.length ? `, del ${fDia(ds[0])} al ${fDia(ds.at(-1))}` : ''}${ph ? `, con ${pl(ph, 'foto', 'fotos')}` : ''}.</p>${g ? `<p class="sua" style="margin-top:10px">${pl(g, 'fecha no tenía', 'fechas no tenían')} año: lo deduje por las de al lado. Están marcadas.</p>` : ''}${fx ? `<p class="sua" style="margin-top:10px">${pl(fx, 'fecha estaba fuera de orden y la corregí', 'fechas estaban fuera de orden y las corregí')}. Fijate si está bien.</p>` : ''}${dup ? `<p class="sua" style="margin-top:10px">${pl(dup, 'entrada ya estaba', 'entradas ya estaban')} en el diario y no se repiten.</p>` : ''}${sf ? `<p class="tarj mal" style="margin-top:14px">${ico('warning')}<span>${pl(sf, 'entrada no tiene', 'entradas no tienen')} fecha. Poné una o destildala.</span></p>` : ''}</section>
      <section>${imp.map((e, i) => i < ver || (!e.date && e.keep) ? `<div class="imp ${e.keep ? '' : 'no'}" id="i${i}"><div class="f1"><label class="tilde"><input type="checkbox" data-c="ikeep" data-i="${i}" ${e.keep ? 'checked' : ''} aria-label="Traer esta entrada"></label><input type="date" data-c="idate" data-i="${i}" value="${e.date}" aria-label="Fecha">${e.guess ? '<small>año deducido</small>' : e.fixed ? `<small>decía ${esc(e.head.slice(0, 12))}</small>` : ''}${i ? `<button class="lnk peq" data-a="iunir" data-i="${i}">Unir a la anterior</button>` : ''}</div>${e.title ? `<b>${esc(e.title)}</b>` : ''}<p>${esc(e.text.slice(0, 260))}</p></div>` : '').join('')}${imp.length > ver ? `<button class="b gris ancho" data-a="imas">Ver ${Math.min(100, imp.length - ver)} más</button>` : ''}</section></div><div class="barra"><button class="b ancho" style="max-width:640px" data-a="itraer" ${k.length ? '' : 'disabled'}>Traer ${pl(k.length, 'entrada', 'entradas')}</button></div>`;
  }
};
export function revisar(l) {
  if (!l.length) return aviso('El archivo no tiene texto'); if (!l.some(e => e.date)) aviso('No encontré fechas al principio de los renglones. Quedó como una sola entrada.', { ms: 8000 });
  const have = new Set(vivas().map(clave)), dato = l.some(e => e.date); imp = l.map(e => { const dup = !!e.date && have.has(clave(e)); return { ...e, dup, keep: !dup && !(!e.date && dato && (e.title + e.text).length < 80 && !e.photos.length) }; }); ver = 60; if (location.hash === '#/importar') refrescar(); else ir('#/importar');
}
export async function leerArchivo(f) { ocupado++; try { aviso('Leyendo el archivo…', { ms: 60000 }); const l = await I.readFile(f); sinAviso(); revisar(l); } catch (e) { aviso(e.message || 'No se pudo leer el archivo', { ms: 8000 }); } finally { ocupado--; } }
// Suma a Listas unos pendientes; si la lista ya existe agrega solo lo que falta
export async function sumarLista(h) {
  const o = [...S.L.values()].find(l => !l.del && l.kind === 'once' && norm(l.title) === norm(h.name)) || { id: V.uid(), title: h.name.replace(/^./, c => c.toUpperCase()), kind: 'once', due: '', items: [], log: [], crt: Date.now() }; let n = 0;
  for (const i of h.items) if (!o.items.some(x => I.same(x.t) === I.same(i.t))) { o.items.push({ id: V.uid(), t: i.t, d: i.done ? D(i.done).getTime() + 432e5 : 0 }); n++; } await guardar('list', o); return n;
}

/* ---------- personas y temas ---------- */
const TEMAS = [['trabajo', 'trabajo,laburo,oficina,ofi,cliente,clienta,reunion'], ['ejercicio', 'gym,gimnasio,entrene,entrenar,correr,caminar,camine'], ['sueños', 'soñe,soñaba,pesadilla'], ['descanso', 'dormi,insomnio,siesta,desperte'], ['salud', 'medico,medica,analisis,turno,estudio,dolor'], ['comida', 'cocine,cocinar,comida,cena,almuerzo,dieta'], ['casa', 'limpiar,limpie,ordenar,ordene,arreglar'], ['plata', 'plata,ahorrar,ahorro,gastos,tarjetas,alquiler'], ['familia', 'papa,mama,viejo,hermano,hermana,tio,tia,primo,prima,abuela'], ['juegos', 'jugar,jugando,jugue,juego,juegos'], ['lectura', 'leer,lei,libro,libros,kindle'], ['salidas', 'cine,fiesta,joda,recital,cumple,bar'], ['viajes', 'viaje,viajar,vacaciones,valijas']].map(([t, w]) => ({ t, k: 'tags', w: w.split(',') }));
const COMUN = new Set('hoy ayer mañana manana despues ahora igual bueno pero cuando como para porque tambien ademas entonces aunque mientras antes luego siempre nunca nada todo toda todos esta este esto ese eso tengo quiero creo siento estoy estuve fue fui hice hago hay sin con por que quien cual donde sobre entre hasta desde dios linkedin whatsapp google youtube instagram twitter facebook netflix claude chrome android excel word'.split(' '));
export async function detectar(extra = {}) {
  const es = vivas().filter(e => !sellada(e)), have = new Set((S.C.topics || []).map(p => p.k + norm(p.t))), nm = I.names(es, COMUN).filter(x => !have.has('who' + norm(x.t))), tx = es.map(e => norm(e.title + ' ' + e.text));
  const tm = TEMAS.map(p => ({ p, n: tx.filter(t => p.w.some(w => new RegExp(`(?<![\\p{L}])${norm(w)}(?![\\p{L}])`, 'u').test(t))).length })).filter(x => x.n >= 3 && !have.has('tags' + norm(x.p.t))), H = extra.listas || [];
  if (!nm.length && !tm.length && !H.length) { if (!extra.callado) aviso('No encontré temas ni personas nuevas'); return; }
  const op = H.reduce((a, l) => a + l.items.filter(i => !i.done).length, 0), dn = H.reduce((a, l) => a + l.items.filter(i => i.done).length, 0), chk = (n, l, on) => `<label class="tilde"><input type="checkbox" name="${n}" ${on ? 'checked' : ''}><span>${l}</span></label>`;
  const r = await hoja({ titulo: 'Encontré esto en tu diario', ok: 'Sumarlo', no: 'Ahora no', cuerpo: `${H.length ? `<h3>Pendientes</h3>${chk('L', `${pl(H.length, 'lista', 'listas')}: ${op} sin hacer y ${dn} que dejaste de anotar y doy por resueltos`, 1)}` : ''}${nm.length ? `<h3>Personas</h3><p>Destildá lo que no sea una persona.</p><div class="dos">${nm.map((x, i) => chk('n' + i, `${esc(x.t)} <small>${x.n}</small>`, x.n >= 4)).join('')}</div>` : ''}${tm.length ? `<h3>Temas</h3><div class="dos">${tm.map((x, i) => chk('t' + i, `${x.p.t} <small>${x.n}</small>`, 1)).join('')}</div>` : ''}` });
  if (!r) return; await ponerTemas([...(S.C.topics || []), ...nm.filter((x, i) => r['n' + i]).map(x => ({ t: x.t, k: 'who', w: [x.t] })), ...tm.filter((x, i) => r['t' + i]).map(x => x.p)]); if (r.L) for (const h of H) await sumarLista(h); refrescar(); aviso('Listo. Ya aparece en la búsqueda, en Listas y en Números.', { ico: 'check-circle' });
}

Object.assign(A, {
  detectar: () => detectar(),
  ielegir: async () => { const [f] = await elegir('.docx,.txt,.html,.htm,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/html'); if (f) await leerArchivo(f); },
  ipegar: async () => { const r = await hoja({ titulo: 'Pegar el texto', clase: 'escribe', cuerpo: area('Todo tu diario, con las fechas', 't', '', 'rows="9" required autofocus'), ok: 'Seguir' }); if (r) revisar(I.readText(r.t)); },
  icancelar: () => { imp = null; refrescar(); }, imas: () => { ver += 100; refrescar(); },
  iunir: b => { const i = +b.dataset.i, a = imp[i - 1], e = imp[i]; a.text = [a.text, [e.head, e.title && !e.head?.includes(e.title) ? e.title : '', e.head && e.text && e.head.includes(e.text.split('\n')[0]) ? e.text.split('\n').slice(1).join('\n') : e.text].filter(Boolean).join('\n')].filter(Boolean).join('\n\n'); a.photos.push(...e.photos); imp.splice(i, 1); refrescar(); },
  itraer: async () => {
    const k = imp.filter(e => e.keep), i = imp.findIndex(e => e.keep && !e.date); if (i >= 0) { $('#i' + i)?.scrollIntoView({ block: 'center' }); return aviso('Falta la fecha de esta entrada'); }
    ocupado++; const b = $('[data-a=itraer]'); b.disabled = true; let mal = 0, n = 0; const t0 = Date.now();
    try {
      let lote = []; for (const e of k) {
        const ps = []; for (const f of e.photos) try { const id = V.uid(); await V.putBin(id, 'photo', await achicar(f)); ps.push(id); } catch { mal++; }
        const o = nueva({ date: e.date, time: e.time, title: e.title, text: e.text, photos: ps, src: 'doc', crt: t0 + n }); o.upd = Date.now(); lote.push(['entry', o.id, o]); n++; if (lote.length >= 100) { await V.putMany(lote); lote = []; b.textContent = `Guardando ${n} de ${k.length}…`; }
      }
      if (lote.length) await V.putMany(lote); const H = I.history(k); imp = null; await cargar(); const u = vivas().reduce((a, e) => e.date > a && e.date <= hoy() ? e.date : a, ''); await V.setMeta('ultima', u); Dr.pronto(1500); cambiar('#/diario'); aviso(`${pl(n, 'entrada', 'entradas')} en tu diario${mal ? `. ${pl(mal, 'foto', 'fotos')} no se pudieron leer` : ''}.`, { ico: 'check-circle' }); await espera(1100); await detectar({ listas: H, callado: 1 }); const L = await asoman(true); if (L.length) { await espera(900); aviso(`Con lo que ya escribiste ${L.length === 1 ? 'apareció un cielo' : `aparecieron ${L.length} cielos`} que casi nunca se ven`, { ico: 'sparkle', ms: 9000, texto: 'Ver', hacer: () => ir('#/cielo/' + L[0].k) }); }
    } catch (e) { aviso('Se cortó al guardar: ' + e.message + '. Volvé a traer el archivo: lo que ya entró no se repite.', { ms: 9000 }); await cargar(); imp = null; refrescar(); } finally { ocupado--; }
  }
});
document.addEventListener('change', e => { const t = e.target, c = t.dataset?.c; if (!imp || !c) return; if (c === 'ikeep') { imp[+t.dataset.i].keep = t.checked; refrescar(); } if (c === 'idate') { const x = imp[+t.dataset.i]; x.date = t.value; x.guess = x.fixed = false; refrescar(); } });

/* ---------- lo que llega con "Compartir" desde otra app ---------- */
export async function recibir() {
  const x = await V.getMeta('compartido'); if (!x) return; await V.cambiaMeta('compartido', () => undefined); if (Date.now() - x.t > 36e5) return; const F = x.archivos || [], im = F.filter(f => /^image\//.test(f.type)), doc = F.find(f => !/^image\//.test(f.type));
  if (doc) return leerArchivo(new File([doc.blob], doc.name || 'archivo', { type: doc.type })); const tx = [x.titulo, x.texto, x.url].filter(Boolean).filter((s, i, a) => a.findIndex(y => y.includes(s)) === i).join('\n');
  if (tx.length > 1500 && I.readText(tx).filter(e => e.date).length > 1) return revisar(I.readText(tx)); A.escribir({ text: tx, fotos: im.map(f => new File([f.blob], f.name || 'foto', { type: f.type })) });
}
