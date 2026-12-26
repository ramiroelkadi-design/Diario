import * as V from './boveda.js';
import * as I from './importar.js';

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date()), nowT = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return ymd(d); };
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const fLarga = s => { const d = D(s); return `${cap(DIA[d.getDay()])} ${d.getDate()} de ${MES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''}`; };
const fCorta = s => { const d = D(s); return `${d.getDate()} ${MES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
const num = n => n.toLocaleString('es-AR');
const pl = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`;
// Normaliza sin cambiar el largo, para poder resaltar sobre el texto original
const norm = s => s.replace(/[\u00C0-\u024F]/g, c => c.normalize('NFD')[0]).toLowerCase();
const ico = {
  hoy: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5h-5v5H4z"/>', diario: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 3v18M12 8h4M12 12h4"/>',
  listas: '<path d="m4 6 1.5 1.5L8.5 4.500M4 13l1.500 1.500 3-3M4 20l1.500 1.500 3-3M12 6h8M12 13h8M12 20h8"/>', frases: '<path d="M10 7H5v6h5V7zm0 6c0 3-1.500 4.500-4 5M19 7h-5v6h5V7zm0 6c0 3-1.500 4.500-4 5"/>',
  numeros: '<path d="M5 20v-7M10 20V5M15 20v-10M20 20v-5"/>', ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>',
  lapiz: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/>', atras: '<path d="M14.500 5 7.500 12l7 7"/>', candado: '<rect x="5" y="11" width="14" height="9" rx="1.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  huella: '<path d="M6 17c1-2 1-3.500 1-5a5 5 0 0 1 10 0c0 3-.300 5-1 7M9.500 20c1.500-3 1.500-5.500 1.500-8a1 1 0 0 1 2 0c0 3.500-.300 6-1.500 9M4 13.500V12a8 8 0 0 1 13-6.200M20 10.500V13"/>',
  estrella: '<path d="m12 4 2.400 5.200 5.600.700-4.100 3.900 1 5.600L12 16.700l-4.900 2.700 1-5.600L4 9.900l5.600-.700z"/>', foto: '<path d="M4 7h4l1.500-2.500h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.500"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', check: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', borrar: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>', carta: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>', buscar: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', puntos: '<path d="M12 6v.010M12 12v.010M12 18v.010" stroke-width="3"/>', otra: '<path d="M19 9a7.500 7.500 0 1 0 .500 5M19.500 4v5h-5"/>', lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.010M4 12h.010M4 18h.010"/>', mes: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ico[n]}</svg>`;
const ANIMO = ['', 'Muy mal', 'Mal', 'Normal', 'Bien', 'Muy bien'];
const cara = (m, c = '') => `<svg class="cara m${m} ${c}" viewBox="0 0 32 32" role="img" aria-label="${ANIMO[m]}"><circle cx="16" cy="16" r="14"/><path d="M11 12.500v1.500M21 12.500v1.500M10 ${21 - (m - 3) * 1.2}Q16 ${21 + (m - 3) * 3.2} 22 ${21 - (m - 3) * 1.2}"/></svg>`;
const PREG = ['¿Qué fue lo mejor de hoy?', '¿Qué te sacó una sonrisa hoy?', '¿Qué te preocupa y cuánto depende de vos?', '¿Con quién hablaste hoy y qué te quedó de esa charla?', '¿Qué aprendiste esta semana?', '¿Qué harías distinto si hoy empezara de nuevo?', '¿De qué estás orgulloso y no se lo contaste a nadie?', 'Contá un detalle chiquito de hoy que no querés olvidarte.', '¿Qué estás postergando? ¿Por qué?', '¿Qué te dio energía hoy y qué te la sacó?', '¿Qué le agradecerías a alguien, si lo tuvieras enfrente?', '¿Cómo está tu cuerpo hoy?', '¿Qué canción, serie o libro te acompaña en estos días?', 'Describí el lugar donde estás ahora mismo.', '¿Qué decisión tenés dando vueltas?', '¿Qué te gustaría que pase la semana que viene?', '¿Qué comiste rico últimamente, y con quién?', '¿Qué cosa difícil resolviste bien?', '¿A qué le dirías que no?', '¿Qué cambió en vos en el último año?', '¿Qué conversación te debés?', '¿Qué te hizo reír fuerte?', '¿Qué lugar extrañás?', '¿Qué te contarías a vos mismo hace cinco años?', '¿Qué hiciste hoy solamente porque tenías ganas?', '¿Qué te sorprendió de alguien?', 'Tres cosas buenas de hoy, aunque sean mínimas.', '¿Qué querés soltar antes de dormir?', '¿Qué plan te entusiasma?', '¿Cómo sería un domingo perfecto?', '¿Qué hábito te está haciendo bien?', '¿Qué te gustaría recordar de esta época?'];

/* ================= estado ================= */
let E = new Map(), L = new Map(), F = new Map(), M = new Map(), C = {}, cache = new Map();
const CONF0 = { id: 'conf', autolock: 1, size: 1, lastBackup: 0, changes: 0, topics: [], measures: [{ id: 'energia', t: 'Energía', k: 'scale' }, { id: 'sueno', t: 'Cómo dormí', k: 'scale' }, { id: 'desperte', t: 'Veces que me desperté', k: 'num' }] };
const live = () => [...E.values()].filter(e => !e.del);
const sorted = () => live().sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')) || b.crt - a.crt);
const sealed = e => e.openOn && e.openOn > today() && !e.opened;
const grab = (t, ch) => [...new Set([...t.matchAll(new RegExp(`(?:^|[\\s(¡¿"])${ch}([\\p{L}\\p{N}_-]*\\p{L}[\\p{L}\\p{N}_-]*)`, 'gu'))].map(m => m[1]))];
let trx = null; // temas y personas que la app reconoce sin que escribas # ni @
const topicRx = () => trx ||= (C.topics || []).map(p => ({ ...p, rx: new RegExp(`(?<![\\p{L}\\p{N}])(?:${p.w.map(w => norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}])`, 'u') }));
const setTopics = l => { trx = null; cache.clear(); return conf({ topics: l }); };
function meta(e) { // datos derivados, con caché
  let c = cache.get(e.id); if (c && c.upd === e.upd) return c;
  const t = (e.title || '') + '\n' + (e.text || '');
  c = { upd: e.upd, tags: grab(t, '#').map(x => x.toLowerCase()), who: grab(t, '@'), n: norm(t), words: (t.match(/[\p{L}\p{N}]+/gu) || []).length };
  for (const p of topicRx()) { const l = c[p.k]; if (!l.some(x => norm(x) === norm(p.t)) && p.rx.test(c.n)) l.push(p.t); }
  cache.set(e.id, c); return c;
}
async function save(k, o, bump = true) {
  o.upd = Date.now(); ({ entry: E, list: L, phrase: F, day: M })[k]?.set(o.id, o);
  try { await V.put(k, o); if (bump && k !== 'conf') { C.changes++; await V.put('conf', C); } } catch (e) { toast('No se pudo guardar: ' + (e.message || e) + '. Liberá espacio en el teléfono.', null, 9000); throw e; }
}
const conf = p => { Object.assign(C, p); return save('conf', C); };

/* ================= avisos y diálogos ================= */
let tt;
function toast(msg, undo, ms = 5000) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Deshacer</button>' : ''}`; t.classList.add('ver');
  if (undo) $('button', t).onclick = () => { t.classList.remove('ver'); undo(); };
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('ver'), ms);
}
function ask({ title, body = '', ok = 'Aceptar', no = 'Cancelar', danger, more = '', setup }) {
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${body}<div class="dbt">${more}${no ? `<button type="button" class="b plano" data-no>${esc(no)}</button>` : ''}${ok ? `<button class="b ${danger ? 'rojo' : 'pri'}" value="ok">${esc(ok)}</button>` : ''}</div></form>`;
    document.body.append(d); const f = $('form', d);
    const no_ = $('[data-no]', d); if (no_) no_.onclick = () => d.close('');
    d.onclose = () => { const v = d.returnValue; const o = v ? { ...Object.fromEntries(new FormData(f)), _: v } : null; d.remove(); res(o); };
    d.addEventListener('click', e => { if (e.target === d) d.close(''); });
    d.showModal(); setup?.(d);
  });
}

/* ================= abrir / cerrar ================= */
let hidAt = 0, pickUntil = 0, busy = 0, idle, bioAb;
const picking = () => { pickUntil = Date.now() + 5 * 60e3; };
async function lock() {
  if (!V.isOpen()) return;
  micStop(); try { await flush(); } catch { }
  V.close(); E = new Map(); L = new Map(); F = new Map(); M = new Map(); C = {}; trx = null; cache.clear(); rate = null; ed = null; imp = null;
  for (const u of urls.values()) URL.revokeObjectURL(u); urls.clear();
  S = S0(); $$('dialog').forEach(d => d.remove()); $('#app').innerHTML = ''; $('#nav').hidden = true; $('#toast').classList.remove('ver');
  showLock(document.visibilityState === 'visible');
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    hidAt = Date.now(); if (!V.isOpen()) return;
    flush().catch(() => { });
    if (Date.now() < pickUntil || busy) return;
    document.body.classList.add('tapado'); if (C.autolock === 0) lock();
  } else {
    const away = Date.now() - hidAt, p = Date.now() < pickUntil; pickUntil = 0;
    if (V.isOpen() && !p && !busy && away > (C.autolock || 0) * 60e3) lock().then(() => document.body.classList.remove('tapado')); else { document.body.classList.remove('tapado'); if (!V.isOpen() && $('#tapa .huella')) tryBio(true); }
  }
});
const touch = () => { clearTimeout(idle); idle = setTimeout(() => busy ? touch() : lock(), 10 * 60e3); };
['pointerdown', 'keydown'].forEach(t => addEventListener(t, touch, { passive: true }));

const fails = () => { try { return JSON.parse(localStorage.getItem('diario.fallos')) || { n: 0, t: 0 }; } catch { return { n: 0, t: 0 }; } };
const setFails = f => { try { localStorage.setItem('diario.fallos', JSON.stringify(f)); } catch { } };
const cover = inner => { const t = $('#tapa'); t.hidden = false; t.innerHTML = `<div class="etiqueta"><h1>Diario</h1>${inner}</div>`; return t; };
const err = m => { const p = $('#tapa .err'); if (p) p.textContent = m; };

async function showLock(auto) {
  const v = await V.vault(); if (!v) return welcome();
  cover(`<form id="fl"><label>Contraseña<input name="p" type="password" autocomplete="current-password" required></label><p class="err" role="alert"></p>
    <button class="b pri ancho">Abrir</button>${v.bio ? `<button type="button" class="b huella ancho">${ic('huella')}Abrir con la huella</button>` : ''}
    <button type="button" class="enlace" id="olv">Olvidé la contraseña</button></form>`);
  $('#fl').onsubmit = async ev => {
    ev.preventDefault(); const f = fails(), wait = f.n >= 5 ? Math.min(300, 15 * 2 ** (f.n - 5)) * 1000 - (Date.now() - f.t) : 0;
    if (wait > 0) return err(`Esperá ${Math.ceil(wait / 1000)} segundos y probá de nuevo.`);
    const b = $('#fl .pri'); b.disabled = true; b.textContent = 'Abriendo…'; bioAb?.abort();
    try { await V.openWithPassword(ev.target.p.value); setFails({ n: 0, t: 0 }); await enter(); }
    catch { setFails({ n: f.n + 1, t: Date.now() }); err('Contraseña incorrecta.'); b.disabled = false; b.textContent = 'Abrir'; ev.target.p.select(); }
  };
  $('#olv').onclick = async () => {
    const r = await ask({ title: 'Entrar con el código', body: '<p>Es el código de 24 letras y números que guardaste al crear el diario. Después vas a elegir una contraseña nueva.</p><label>Código<input name="c" autocomplete="off" autocapitalize="characters" required></label>', ok: 'Entrar' });
    if (!r) return;
    try { await V.openWithCode(r.c); } catch { return err('Ese código no es correcto.'); }
    setFails({ n: 0, t: 0 }); await enter(); await changePass(true);
  };
  const h = $('#tapa .huella'); if (h) { h.onclick = () => tryBio(false); if (auto) tryBio(true); }
}
async function tryBio(silent) {
  bioAb?.abort(); const ab = bioAb = new AbortController();
  try { await V.openWithBio(ab.signal); await enter(); }
  catch (e) { if (V.isOpen()) V.close(); if (!silent && !ab.signal.aborted) err(e.name === 'NotAllowedError' ? 'No se leyó la huella. Probá de nuevo o usá la contraseña.' : (e.message || 'No se pudo usar la huella.')); }
}
function welcome() {
  cover(`<p>Todo lo que escribas se guarda cifrado en este teléfono. Solo se abre con tu contraseña o tu huella.</p>
    <form id="fn"><label>Elegí una contraseña<input name="p" type="password" autocomplete="new-password" minlength="6" required></label>
    <label>Repetila<input name="q" type="password" autocomplete="new-password" required></label><p class="err" role="alert"></p>
    <button class="b pri ancho">Crear mi diario</button></form><button class="enlace" id="recu">Ya tengo una copia de seguridad</button>`);
  $('#fn').onsubmit = async ev => {
    ev.preventDefault(); const p = ev.target.p.value; if (p !== ev.target.q.value) return err('Las dos contraseñas no coinciden.');
    const b = $('#fn .pri'); b.disabled = true; b.textContent = 'Creando…';
    try { const code = await V.create(p); navigator.storage?.persist?.(); await enter(); await showCode(code); await offerBio(); const r = await ask({ title: '¿Traemos lo que ya escribiste?', body: '<p>Podés pasar tu Doc de Google completo. La app lo separa sola por fecha.</p>', ok: 'Traer mi Doc', no: 'Después' }); if (r) go('#/importar'); }
    catch (e) { if (!V.isOpen()) { err('No se pudo crear: ' + (e.message || e)); b.disabled = false; b.textContent = 'Crear mi diario'; } else console.error(e); }
  };
  $("#recu").onclick = restore;
}
async function showCode(code) {
  await ask({ title: 'Guardá este código', body: `<p>Es la única forma de entrar si te olvidás la contraseña. Nadie más lo tiene y no se puede recuperar.</p><p class="codigo">${code}</p><button type="button" class="b ancho" id="cc">Copiar código</button><label class="tilde"><input type="checkbox" required>Ya lo guardé fuera de este teléfono</label>`, ok: 'Listo', no: '',
    setup: d => { d.addEventListener('cancel', e => e.preventDefault()); $('#cc', d).onclick = async () => { try { await navigator.clipboard.writeText(code); $('#cc', d).textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('.codigo', d)); } }; } });
}
async function offerBio() {
  if (!await V.bioAvailable()) return;
  const r = await ask({ title: 'Abrir con la huella', body: '<p>Usás la misma huella que desbloquea el teléfono. La contraseña sigue funcionando.</p>', ok: 'Activar huella', no: 'Ahora no' });
  if (r) await bioOn();
}
async function bioOn() {
  picking();
  try { const m = await V.enableBio(); toast('Huella activada'); if (m === 'device') await ask({ title: 'Huella activada', body: '<p>Tu teléfono no puede cifrar directamente con la huella, así que la llave queda guardada en este navegador y la huella la habilita. Es cómodo, pero menos fuerte que la contraseña. Si preferís lo más seguro, desactivala en Ajustes.</p>', ok: 'Entendido', no: '' }); }
  catch (e) { toast(e.name === 'NotAllowedError' ? 'No se activó la huella. Podés probar de nuevo en Ajustes.' : 'No se pudo activar: ' + e.message); }
}
async function changePass(forced) {
  const r = await ask({ title: 'Contraseña nueva', body: `${forced ? '' : '<label>Contraseña actual<input name="o" type="password" autocomplete="current-password" required></label>'}<label>Contraseña nueva<input name="p" type="password" minlength="6" autocomplete="new-password" required></label><label>Repetila<input name="q" type="password" autocomplete="new-password" required></label>`, ok: 'Cambiar' });
  if (!r) return; if (r.p !== r.q) { toast('Las dos contraseñas no coinciden.'); return changePass(forced); }
  if (!forced && !await V.checkPassword(r.o)) return toast('La contraseña actual no es correcta.');
  await V.setPassword(r.p); toast('Contraseña cambiada. Hacé una copia nueva: las anteriores se abren con la contraseña vieja.', null, 8000);
}
async function enter() {
  const a = await V.loadAll();
  E = new Map(a.entry.map(e => [e.id, e])); L = new Map(a.list.map(e => [e.id, e])); F = new Map(a.phrase.map(e => [e.id, e])); M = new Map(a.day.map(e => [e.id, e])); trx = null; cache.clear();
  C = { ...CONF0, ...a.conf[0] }; applySize(); $('#tapa').innerHTML = ''; $('#tapa').hidden = true; $('#nav').hidden = false; touch(); purge();
  if (a.bad) toast(`${a.bad} elementos están dañados y no se pudieron abrir.`);
  route();
}
async function purge() { // papelera: 30 días
  for (const [m, k] of [[E, 'entry'], [L, 'list'], [F, 'phrase']]) for (const o of [...m.values()]) if (o.del && !o.gone && Date.now() - o.del > 30 * 864e5) await vanish(k, o);
}
async function vanish(k, o) { for (const p of o.photos || []) await V.delItem(p); await save(k, { id: o.id, del: o.del, gone: 1 }); }
const applySize = () => { document.documentElement.style.setProperty('--txt', ['1rem', '1.125rem', '1.3rem'][C.size]); };
const theme = t => { if (t) try { localStorage.setItem('diario.tema', t); } catch { } let v = 'auto'; try { v = localStorage.getItem('diario.tema') || 'auto'; } catch { } document.documentElement.dataset.t = v; return v; };

/* ================= navegación ================= */
const go = h => { if (location.hash === h) route(); else location.hash = h; };
const VIEWS = {};
async function route() {
  if (!V.isOpen()) return;
  const [, v = 'hoy', a, b] = (location.hash || '#/hoy').split('/');
  if (ed && !(v === 'escribir' && (a === ed.e.id || (a === 'nueva' && !ed.used)))) { micStop(); await flush(); ed = null; }
  $('#sel').hidden = true;
  const f = VIEWS[v] || VIEWS.hoy, app = $('#app');
  app.className = 'v-' + v; app.innerHTML = f(a && decodeURIComponent(a), b) || ''; scrollTo(0, v === 'diario' ? S.y || 0 : 0);
  $$('#nav a').forEach(n => { const on = n.hash === '#/' + ({ e: 'diario', escribir: 'diario', l: 'listas', ajustes: '', importar: '', papelera: '', temas: '', animo: 'numeros' }[v] ?? v); on ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'); });
  $('#fab').hidden = !['hoy', 'diario', 'e'].includes(VIEWS[v] ? v : 'hoy');
  AFTER[v]?.(a, b); photos();
}
addEventListener('hashchange', route);
addEventListener('scroll', () => { if ($('#app').className === 'v-diario') S.y = scrollY; }, { passive: true });
const AFTER = {};
const top = (t, back, right = '') => `<header class="top">${back ? `<button class="i" data-a="back" data-to="${back}" aria-label="Volver">${ic('atras')}</button>` : ''}<h1>${t}</h1><div class="der">${right}</div></header>`;

/* ================= fotos ================= */
const urls = new Map();
async function photoUrl(id) { if (!urls.has(id)) { const b = await V.getPhoto(id); if (!b) return ''; urls.set(id, URL.createObjectURL(b)); } return urls.get(id); }
const io = new IntersectionObserver(es => es.forEach(async x => { if (x.isIntersecting) { io.unobserve(x.target); const u = await photoUrl(x.target.dataset.foto).catch(() => ''); if (u) x.target.src = u; else x.target.alt = 'Foto no disponible'; } }), { rootMargin: '300px' });
const photos = () => $$('img[data-foto]:not([src])').forEach(i => io.observe(i));
async function shrink(file) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close();
  return new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('foto')), 'image/jpeg', .82));
}

/* ================= tarjetas ================= */
function hl(text, terms) {
  if (!terms.length) return esc(text);
  const n = norm(text), hits = []; for (const t of terms) for (let i = n.indexOf(t); i >= 0; i = n.indexOf(t, i + t.length)) hits.push([i, i + t.length]);
  hits.sort((a, b) => a[0] - b[0]); let o = '', p = 0; for (const [a, b] of hits) { if (b <= p) continue; const s = Math.max(a, p); o += esc(text.slice(p, s)) + '<mark>' + esc(text.slice(s, b)) + '</mark>'; p = b; } return o + esc(text.slice(p));
}
function snip(e, terms) {
  let t = (e.text || '').replace(/\[[ x]\] /g, '').replace(/\*\*/g, '').replace(/\s+/g, ' '); if (terms.length) { const n = norm(t), i = Math.min(...terms.map(x => n.indexOf(x)).filter(i => i >= 0)); if (isFinite(i) && i > 90) t = '…' + t.slice(t.indexOf(' ', i - 60) + 1); }
  return hl(t.length > 190 ? t.slice(0, 190).replace(/\s\S*$/, '') + '…' : t, terms);
}
function card(e, terms = [], fecha = false) {
  const d = D(e.date), cerrada = sealed(e);
  return `<a class="ent" href="#/e/${e.id}"><span class="dia"><b>${d.getDate()}</b>${fecha ? MES[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : DIA[d.getDay()].slice(0, 3)}</span><span class="cu">${cerrada ? `<strong>${ic('carta')}Carta para el ${fCorta(e.openOn)}</strong>` : `${e.title ? `<strong>${hl(e.title, terms)}</strong>` : ''}<span class="sn">${snip(e, terms)}</span>`}</span><span class="se">${e.mood ? cara(e.mood) : ''}${e.fav ? ic('estrella').replace('ic"', 'ic on"') : ''}${e.photos?.length && !cerrada ? `<img data-foto="${e.photos[0]}" alt="">` : ''}</span></a>`;
}
const moodRow = (sel, a) => `<div class="animos" role="group" aria-label="¿Cómo estás?">${[1, 2, 3, 4, 5].map(m => `<button data-a="${a}" data-m="${m}" aria-pressed="${sel === m}">${cara(m)}<small>${ANIMO[m]}</small></button>`).join('')}</div>`;

/* ================= hoy ================= */
let preg = Math.floor(Date.now() / 864e5) % PREG.length;
function streaks() {
  const ds = [...new Set(live().map(e => e.date))].sort(); let best = 0, run = 0, prev;
  for (const d of ds) { run = prev && addD(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  const set = new Set(ds); let cur = 0, d = set.has(today()) ? today() : addD(today(), -1); while (set.has(d)) { cur++; d = addD(d, -1); }
  return { cur, best, days: ds.length };
}
VIEWS.hoy = () => {
  const t = today(), all = sorted(), hoy = all.filter(e => e.date === t), s = streaks();
  const calm = e => C.mem !== 0 && !sealed(e) && !(e.mood && e.mood < 3); // los días malos no vuelven solos
  const past = all.filter(e => calm(e) && e.date.slice(5) === t.slice(5) && e.date < t && !sealed(e));
  let mem = past, mt = 'Un día como hoy'; if (!mem.length) { const old = all.filter(e => e.date < addD(t, -30) && calm(e) && meta(e).words > 15); if (old.length) { mem = [old[Math.floor(Date.now() / 864e5) * 7919 % old.length]]; mt = 'Un recuerdo'; } }
  const lastE = all.find(e => e.date < t && !e.openOn), gap = !hoy.length && lastE ? Math.round((D(t) - D(lastE.date)) / 864e5) : 0, fr = [...F.values()].filter(f => !f.del), f = fr.length && fr[Math.floor(Date.now() / 864e5) % fr.length];
  const letters = all.filter(e => e.openOn && e.openOn <= t && !e.opened);
  const stale = C.changes > 0 && Date.now() - C.lastBackup > 7 * 864e5 && all.length > 2;
  return top(fLarga(t), '', `<button class="i" data-a="lock" aria-label="Cerrar con llave">${ic('candado')}</button><a class="i" href="#/ajustes" aria-label="Ajustes">${ic('ajustes')}</a>`) +
    letters.map(e => `<a class="aviso" href="#/e/${e.id}">${ic('carta')}<span><b>Tenés una carta tuya para abrir.</b> La escribiste el ${fCorta(e.date)}.</span></a>`).join('') +
    `<section class="hoja">${hoy.length ? `<h2>Lo de hoy</h2>${hoy.map(e => card(e)).join('')}${sealed(hoy[0]) ? '' : `<a class="enlace izq" href="#/escribir/${hoy[0].id}/mas">${ic('lapiz')}Seguir escribiendo</a>`}` : `<h2>¿Cómo estás?</h2>${moodRow(0, 'newmood')}${gap > 3 ? `<button class="preg" data-a="volver">Pasaron ${gap} días. ¿Qué pasó desde el ${D(all.find(e => e.date < t).date).getDate()} de ${MES[D(all.find(e => e.date < t).date).getMonth()]}?</button><p class="pista">No hace falta ponerse al día con todo. Con tres líneas alcanza.</p>` : ''}<button class="preg ${gap > 3 ? 'nov' : ''}" data-a="newq">${PREG[preg]}</button><button class="enlace izq" data-a="otraq">${ic('otra')}Otra pregunta</button>${hasMic ? `<a class="enlace izq" href="#/escribir/voz">${ic('mic')}Contarlo por voz</a>` : ''}`}</section>` +
    (s.cur > 1 ? `<p class="racha">Llevás <b>${s.cur} días seguidos</b> escribiendo${s.cur >= s.best && s.cur > 2 ? ', tu mejor racha' : ''}.</p>` : '') +
    (stale ? `<a class="aviso" href="#/ajustes/copia">${ic('candado')}<span><b>Hacé una copia de seguridad.</b> ${C.lastBackup ? 'La última fue el ' + fCorta(ymd(new Date(C.lastBackup))) : 'Todavía no hiciste ninguna'}. Si perdés el teléfono, es lo que te salva el diario.</span></a>` : '') +
    `<section id="dia" data-d="${t}">${dayPanel(t)}</section>` +
    (f ? `<section class="fdia"><blockquote>${esc(f.text)}</blockquote>${f.by ? `<cite>${esc(f.by)}</cite>` : ''}</section>` : '') +
    (mem.length ? `<section><h2>${mt}</h2>${mem.slice(0, 5).map(e => card(e, [], true)).join('')}</section>` : '') +
    (!all.length ? `<section><h2>Traé lo que ya escribiste</h2><p>Pasá tu Doc de Google y la app lo separa sola por fecha.</p><a class="b" href="#/importar">Traer mi Doc</a></section>` : '');
};

/* ================= tu día: medidas, hábitos y pendientes ================= */
const hasMic = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
const lists = k => [...L.values()].filter(l => l.kind === k && !l.del && !l.arch).sort((a, b) => b.crt - a.crt);
const dayOf = d => M.get('d-' + d)?.v || {};
function dayPanel(d) {
  const v = dayOf(d), av = lists('avoid'), hb = lists('daily'), td = lists('once').filter(l => l.items.some(i => !i.d));
  return `<h2>Tu día</h2>${C.measures.map(m => `<div class="med"><span>${esc(m.t)}</span>${m.k === 'num' ? `<span class="paso"><button class="i" data-a="med" data-i="${m.id}" data-n="-1" aria-label="Menos">−</button><b>${v[m.id] ?? '–'}</b><button class="i" data-a="med" data-i="${m.id}" data-n="1" aria-label="Más">${ic('mas')}</button></span>` : `<span class="esc" role="group" aria-label="${esc(m.t)}, de 1 a 5">${[1, 2, 3, 4, 5].map(n => `<button data-a="med" data-i="${m.id}" data-v="${n}" aria-pressed="${v[m.id] === n}">${n}</button>`).join('')}</span>`}</div>`).join('')}
    ${hb.map(l => `<h3><a href="#/l/${l.id}">${esc(l.title)}</a></h3>${l.items.map(i => habRow(l, i, d)).join('')}`).join('')}
    ${av.length ? `<h3>Lo que quiero evitar</h3>${av.map(l => `<a class="med" href="#/l/${l.id}"><span>${esc(l.title)}</span><b>${avoidTxt(l)}</b></a>`).join('')}` : ''}
    ${td.length ? `<h3>Pendientes</h3>${td.map(l => { const o = l.items.filter(i => !i.d); return `<details class="pen" data-l="${l.id}" ${openPen.has(l.id) ? 'open' : ''}><summary>${esc(l.title.replace(/^Pendientes (?=.)/, '').replace(/^./, c => c.toUpperCase()))}<b>${o.length}</b></summary>${o.map(i => `<button class="ck" data-a="pit" data-l="${l.id}" data-i="${i.id}" role="checkbox" aria-checked="false"><span>${esc(i.t)}</span></button>`).join('')}<a href="#/l/${l.id}" class="enlace">Ver la lista</a></details>`; }).join('')}` : ''}`;
}
const openPen = new Set();
document.addEventListener('toggle', e => { const l = e.target.dataset?.l; if (l) e.target.open ? openPen.add(l) : openPen.delete(l); }, true);
const redrawDay = () => { const p = $('#dia'); if (p) p.innerHTML = dayPanel(p.dataset.d); else redraw(); };

/* ================= cosas a evitar ================= */
const slips = l => (l.ev || []).filter(e => e.k === 'si').map(e => e.date).sort();
const daysB = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const monday = d => addD(d, -((D(d).getDay() + 6) % 7));
function avoidInfo(l) {
  const s = slips(l), t = today(), last = s.at(-1), cur = daysB(last || l.since, t), pts = [l.since, ...s, t]; let best = 0;
  for (let i = 1; i < pts.length; i++) best = Math.max(best, daysB(pts[i - 1], pts[i])); const w = monday(t);
  return { last, cur, best, week: s.filter(d => d >= w).length, held: (l.ev || []).filter(e => e.k === 'no').length };
}
const avoidTxt = l => { const a = avoidInfo(l); return l.max ? `${a.week} de ${l.max} esta semana` : a.cur ? pl(a.cur, 'día', 'días') : 'Empieza hoy'; };
function avoidView(l) {
  const a = avoidInfo(l), s = slips(l), w0 = monday(today()), wk = []; for (let i = 11; i >= 0; i--) { const d = addD(w0, -7 * i), e = addD(d, 7); wk.push([String(D(d).getDate()), s.filter(x => x >= d && x < e).length, 'Semana del ' + fCorta(d)]); }
  return `<section class="hoja"><p class="cuenta">${l.max ? `<b>${a.week}</b> de ${l.max} esta semana` : `<b>${a.cur}</b> ${a.cur === 1 ? 'día' : 'días'}${a.last ? ' desde la última vez' : ' desde que empezaste'}`}</p><p class="cant">${l.max ? `${pl(a.cur, 'día', 'días')} desde la última vez. ` : ''}Tu mejor tramo fue de ${pl(a.best, 'día', 'días')}.${a.held ? ` Aguantaste las ganas ${pl(a.held, 'vez', 'veces')}.` : ''}</p>
    <button class="b pri ancho" data-a="ganas">Tengo ganas ahora</button><button class="b ancho" data-a="paso">Anotar que pasó</button></section>
    ${l.why ? `<section><h2>Por qué lo hago</h2><p class="mio">${esc(l.why)}</p></section>` : ''}${l.help ? `<section><h2>Qué me ayuda</h2><p class="mio">${esc(l.help)}</p></section>` : ''}
    ${s.length ? `<section class="gr"><h2>Semana a semana</h2>${bars(wk, { u: n => pl(n, 'vez', 'veces') })}</section>` : ''}
    <section><h2>Registro</h2><ul class="log">${(l.ev || []).map((e, i) => ({ ...e, i })).sort((x, y) => y.date.localeCompare(x.date) || y.i - x.i).slice(0, 60).map(e => `<li><time>${fCorta(e.date)}</time><span>${e.k === 'no' ? 'Aguantaste las ganas' : 'Pasó'}${e.n ? `<small>${esc(e.n)}</small>` : ''}</span><button class="i" data-a="delev" data-i="${e.i}" aria-label="Borrar registro">${ic('x')}</button></li>`).join('') || '<li><span>Anotar qué estaba pasando antes ayuda a ver qué lo dispara.</span></li>'}</ul></section>`;
}

/* ================= temas y personas ================= */
const TEMAS = [['trabajo', 'trabajo,laburo,oficina,ofi,cliente,clienta,reunion'], ['ejercicio', 'gym,gimnasio,entrene,entrenar,correr,caminar,camine'], ['sueños', 'soñe,soñaba,pesadilla'], ['descanso', 'dormi,insomnio,siesta,desperte'], ['salud', 'medico,medica,analisis,turno,estudio,dolor'], ['comida', 'cocine,cocinar,comida,cena,almuerzo,dieta'], ['casa', 'limpiar,limpie,ordenar,ordene,arreglar'], ['plata', 'plata,ahorrar,ahorro,gastos,tarjetas,alquiler'], ['familia', 'papa,mama,viejo,hermano,hermana,tio,tia,primo,prima,abuela'], ['juegos', 'jugar,jugando,jugue,juego,juegos'], ['lectura', 'leer,lei,libro,libros,kindle'], ['salidas', 'cine,fiesta,joda,recital,cumple,bar'], ['viajes', 'viaje,viajar,vacaciones,valijas']].map(([t, w]) => ({ t, k: 'tags', w: w.split(',') }));
VIEWS.temas = () => { const l = C.topics || [], n = p => live().filter(e => !sealed(e) && meta(e)[p.k].some(x => norm(x) === norm(p.t))).length, row = p => `<div class="op"><button class="nom" data-a="tema1" data-t="${esc(p.t)}" data-k="${p.k}">${p.k === 'who' ? '@' : '#'}${esc(p.t)}<small>${esc(p.w.join(', '))}</small></button><span>${n(p)}</span></div>`;
  return top('Temas y personas', '#/ajustes', `<button class="b pri" data-a="tema1">${ic('mas')}Nuevo</button>`) + `<p class="cant">La app los reconoce en todo lo que escribís, sin que pongas # ni @. Sirven para buscar y para los números.</p>${l.filter(p => p.k === 'who').map(row).join('')}${l.filter(p => p.k === 'tags').map(row).join('')}<p><button class="b" data-a="detectar">Buscar en lo que escribí</button></p>`; };
async function detect(extra = {}) {
  const es = live().filter(e => !sealed(e)), have = new Set((C.topics || []).map(p => p.k + norm(p.t))), nm = I.names(es, STOP).filter(x => !have.has('who' + norm(x.t))), tx = es.map(e => norm(e.title + ' ' + e.text));
  const tm = TEMAS.map(p => ({ p, n: tx.filter(t => p.w.some(w => new RegExp(`(?<![\\p{L}])${norm(w)}(?![\\p{L}])`, 'u').test(t))).length })).filter(x => x.n >= 3 && !have.has('tags' + norm(x.p.t))), H = extra.lists || [];
  if (!nm.length && !tm.length && !H.length) { if (!extra.quiet) toast('No encontré temas ni personas nuevas.'); return; }
  const op = H.reduce((a, l) => a + l.items.filter(i => !i.done).length, 0), dn = H.reduce((a, l) => a + l.items.filter(i => i.done).length, 0), chk = (n, v, l, on) => `<label class="tilde"><input type="checkbox" name="${n}${v}" ${on ? 'checked' : ''}>${l}</label>`;
  const r = await ask({ title: 'Encontré esto en tu diario', ok: 'Sumar', no: 'Ahora no', body: `${H.length ? `<fieldset><legend>Pendientes</legend>${chk('L', '', `${pl(H.length, 'lista', 'listas')}: ${op} sin hacer y ${dn} que dejaste de anotar, las doy por resueltas`, 1)}</fieldset>` : ''}${nm.length ? `<fieldset class="dos"><legend>Personas. Destildá lo que no sea una persona</legend>${nm.map((x, i) => chk('n', i, `${esc(x.t)} (${x.n})`, x.n >= 5)).join('')}</fieldset>` : ''}${tm.length ? `<fieldset class="dos"><legend>Temas</legend>${tm.map((x, i) => chk('t', i, `${x.p.t} (${x.n})`, 1)).join('')}</fieldset>` : ''}` });
  if (!r) return; await setTopics([...(C.topics || []), ...nm.filter((x, i) => r['n' + i]).map(x => ({ t: x.t, k: 'who', w: [x.t] })), ...tm.filter((x, i) => r['t' + i]).map(x => x.p)]);
  if (r.L) for (const h of H) await mergeList(h); route(); toast('Listo, ya lo vas a ver en la búsqueda, en Listas y en Números.');
}
async function mergeList(h) {
  const o = [...L.values()].find(l => !l.del && l.kind === 'once' && norm(l.title) === norm(h.name)) || { id: V.uid(), title: h.name.replace(/^./, c => c.toUpperCase()), kind: 'once', due: '', items: [], log: [], crt: Date.now() }; let n = 0;
  for (const i of h.items) if (!o.items.some(x => I.same(x.t) === I.same(i.t))) { o.items.push({ id: V.uid(), t: i.t, d: i.done ? D(i.done).getTime() + 432e5 : 0 }); n++; }
  await save('list', o); return n;
}

/* ================= ponerle ánimo a lo ya escrito ================= */
let rate = null;
VIEWS.animo = () => { rate ||= sorted().filter(e => !e.mood && !sealed(e)).map(e => e.id); const e = rate.map(i => E.get(i)).find(e => e && !e.del && !e.mood); if (!e) { rate = null; return top('Ánimo', '#/numeros') + '<div class="vacio"><p>Todas tus entradas tienen ánimo.</p><a class="b" href="#/numeros">Ver los números</a></div>'; }
  return top('¿Cómo estabas?', '#/numeros') + `<p class="cant">Quedan ${rate.length}. Podés cortar cuando quieras y seguir otro día.</p><article class="hoja leer"><p class="fe">${fLarga(e.date)}</p><div class="tx corto">${rich(e.text)}</div></article><div class="barra col">${moodRow(0, 'rate')}<button class="enlace" data-a="saltar">Saltar esta</button></div>`; };

/* ================= diario: buscar ================= */
const S0 = () => ({ q: '', mood: 0, fav: false, foto: false, tag: '', who: '', from: '', to: '', mode: 'lista', month: today().slice(0, 7), n: 40, y: 0, more: false });
let S = S0();
const terms = q => [...norm(q).matchAll(/"([^"]+)"|(\S+)/g)].map(m => (m[1] || m[2]).replace(/"/g, '')).filter(Boolean);
const nf = () => (S.mood ? 1 : 0) + (S.fav ? 1 : 0) + (S.foto ? 1 : 0) + (S.tag ? 1 : 0) + (S.who ? 1 : 0) + (S.from || S.to ? 1 : 0);
function find() {
  const T = terms(S.q);
  return sorted().filter(e => {
    if (S.mood && e.mood !== S.mood || S.fav && !e.fav || S.foto && !e.photos?.length || S.from && e.date < S.from || S.to && e.date > S.to) return false;
    if (!T.length && !S.tag && !S.who) return true; if (sealed(e)) return false;
    const m = meta(e); return (!S.tag || m.tags.includes(S.tag)) && (!S.who || m.who.some(w => norm(w) === norm(S.who))) && T.every(t => m.n.includes(t));
  });
}
function counts(k) { const c = new Map(); for (const e of live()) if (!sealed(e)) for (const t of meta(e)[k]) { const n = norm(t), o = c.get(n) || { t, n: 0, m: 0, mn: 0 }; o.n++; if (e.mood) { o.m += e.mood; o.mn++; } c.set(n, o); } return [...c.values()].sort((a, b) => b.n - a.n); }
VIEWS.diario = (a, b) => {
  if (a === 'tag') S = { ...S0(), tag: decodeURIComponent(b) }; if (a === 'quien') S = { ...S0(), who: decodeURIComponent(b) };
  if (a === 'mes') { S = { ...S0(), mode: 'mes', month: b }; }
  if (a) history.replaceState(null, '', '#/diario');
  const tg = counts('tags'), wh = counts('who'), opt = (l, s) => l.map(o => `<option ${norm(o.t) === norm(s) ? 'selected' : ''} value="${esc(o.t)}">${esc(o.t)} (${o.n})</option>`).join('');
  return top('Diario', '', `<button class="i" data-a="modo" aria-label="${S.mode === 'lista' ? 'Ver por mes' : 'Ver como lista'}">${ic(S.mode === 'lista' ? 'mes' : 'lista')}</button>`) +
    `<div class="bus"><label class="cb">${ic('buscar')}<input id="q" type="search" placeholder="Buscar en todo el diario" value="${esc(S.q)}" aria-label="Buscar" enterkeyhint="search"></label><button class="b" data-a="filtros" aria-expanded="${S.more}">Filtros<span id="nf">${nf() ? ' (' + nf() + ')' : ''}</span></button></div>
    <div class="fil" ${S.more ? '' : 'hidden'}><div class="animos chico">${[1, 2, 3, 4, 5].map(m => `<button data-a="fm" data-m="${m}" aria-pressed="${S.mood === m}" aria-label="${ANIMO[m]}">${cara(m)}</button>`).join('')}</div>
      <div class="fila"><button class="chip" data-a="ff" data-k="fav" aria-pressed="${S.fav}">Favoritas</button><button class="chip" data-a="ff" data-k="foto" aria-pressed="${S.foto}">Con fotos</button><button class="chip" data-a="limpiar">Borrar filtros</button></div>
      <div class="fila"><label>Etiqueta<select data-s="tag"><option value="">Todas</option>${opt(tg, S.tag)}</select></label><label>Persona<select data-s="who"><option value="">Todas</option>${opt(wh, S.who)}</select></label></div>
      <div class="fila"><label>Desde<input type="date" data-s="from" value="${S.from}"></label><label>Hasta<input type="date" data-s="to" value="${S.to}"></label></div></div><div id="res"></div>`;
};
AFTER.diario = () => { results(); if (S.y) scrollTo(0, S.y); const q = $('#q'); let t; q.oninput = () => { S.q = q.value; S.n = 40; clearTimeout(t); t = setTimeout(results, 120); }; };
function results() {
  const r = $('#res'); if (!r) return; $('#nf').textContent = nf() ? ` (${nf()})` : '';
  const l = find(), T = terms(S.q), act = T.length || nf();
  if (S.mode === 'mes' && !act) { r.innerHTML = month(l); photos(); return; }
  let h = '', m = '';
  if (act) { h += `<p class="cant">${l.length ? pl(l.length, 'entrada', 'entradas') : 'Ninguna entrada coincide. Probá con menos palabras o sacá filtros.'}</p>`;
    if (T.length) {
      const ph = [...F.values()].filter(f => !f.del && T.every(t => norm(f.text + ' ' + (f.by || '')).includes(t))), li = [...L.values()].filter(x => !x.del && T.every(t => norm(x.title + ' ' + x.items.map(i => i.t).join(' ')).includes(t)));
      if (ph.length || li.length) h += `<p class="cant">También en ${[...ph.slice(0, 4).map(f => `<a href="#/frases">la frase «${esc(f.text.slice(0, 40))}${f.text.length > 40 ? '…' : ''}»</a>`), ...li.slice(0, 4).map(x => `<a href="#/l/${x.id}">la lista ${esc(x.title)}</a>`)].join(', ')}</p>`; } }
  else if (!l.length) h = `<div class="vacio"><p>Todavía no hay nada escrito.</p><a class="b pri" href="#/escribir/nueva">Escribir la primera</a> <a class="b" href="#/importar">Traer mi Doc</a></div>`;
  for (const e of l.slice(0, S.n)) { const k = e.date.slice(0, 7); if (k !== m) { m = k; h += `<h2 class="mes">${cap(MES[+k.slice(5) - 1])} ${k.slice(0, 4)}</h2>`; } h += card(e, T); }
  if (l.length > S.n) h += '<div id="fin"></div>'; r.innerHTML = h; photos();
  const f = $('#fin'); if (f) new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); S.n += 40; const y = scrollY; results(); scrollTo(0, y); } }, { rootMargin: '600px' }).observe(f);
}
function month(all) {
  const [y, m] = S.month.split('-').map(Number), first = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate(), by = {};
  const l = all.filter(e => e.date.startsWith(S.month)); for (const e of l) (by[e.date] ||= []).push(e);
  let g = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<i>${d}</i>`).join('') + '<span></span>'.repeat(first);
  for (let d = 1; d <= n; d++) { const k = `${S.month}-${pad(d)}`, es = by[k], mo = es?.find(e => e.mood)?.mood; g += es ? `<a href="#/e/${es[0].id}" class="hay ${k === today() ? 'h' : ''}" aria-label="${d}, ${pl(es.length, 'entrada', 'entradas')}">${d}${mo ? cara(mo) : '<u></u>'}</a>` : `<button data-a="nuevodia" data-d="${k}" class="${k === today() ? 'h' : ''}" ${k > today() ? 'disabled' : ''} aria-label="Escribir el ${d}">${d}</button>`; }
  return `<div class="mesnav"><button class="i" data-a="mesmov" data-n="-1" aria-label="Mes anterior">${ic('atras')}</button><label>${cap(MES[m - 1])} ${y}<input type="month" value="${S.month}" data-a="mesir" aria-label="Ir a un mes"></label><button class="i gira" data-a="mesmov" data-n="1" aria-label="Mes siguiente">${ic('atras')}</button></div><div class="cal">${g}</div>${l.map(e => card(e)).join('') || '<p class="cant">No escribiste este mes. Tocá un día para agregar una entrada.</p>'}`;
}

/* ================= leer ================= */
function rich(t) {
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(¡¿])#([\p{L}\p{N}_-]*\p{L}[\p{L}\p{N}_-]*)/gu, (m, a, b) => `${a}<a href="#/diario/tag/${encodeURIComponent(b.toLowerCase())}">#${b}</a>`).replace(/(^|[\s(¡¿])@([\p{L}\p{N}_-]*\p{L}[\p{L}\p{N}_-]*)/gu, (m, a, b) => `${a}<a href="#/diario/quien/${encodeURIComponent(b)}">@${b}</a>`);
  return t.split('\n').map((l, i) => { const c = /^\[([ x])\] (.*)$/.exec(l); if (c) return `<button class="ck" data-a="ck" data-i="${i}" role="checkbox" aria-checked="${c[1] === 'x'}"><span>${inl(c[2])}</span></button>`; if (/^- /.test(l)) return `<p class="li">${inl(l.slice(2))}</p>`; return l.trim() ? `<p>${inl(l)}</p>` : '<p class="nada"></p>'; }).join('');
}
VIEWS.e = id => {
  const e = E.get(id); if (!e || e.del) return top('Diario', '#/diario') + '<p class="cant">Esta entrada ya no existe.</p>';
  if (sealed(e)) return top('Carta cerrada', '#/diario') + `<section class="sobre">${ic('carta')}<p>La escribiste el ${fCorta(e.date)} para abrirla el <b>${fCorta(e.openOn)}</b>.</p><button class="b" data-a="abrirya" data-id="${id}">Abrirla antes</button></section>`;
  if (e.openOn && !e.opened) { e.opened = 1; save('entry', e, false); }
  const l = sorted(), i = l.findIndex(x => x.id === id), w = meta(e).words;
  return top('', '#/diario', `<button class="i" data-a="fav" data-id="${id}" aria-pressed="${!!e.fav}" aria-label="Favorita">${ic('estrella')}</button><button class="i" data-a="borrar" data-id="${id}" aria-label="Borrar">${ic('borrar')}</button><a class="i" href="#/escribir/${id}" aria-label="Editar">${ic('lapiz')}</a>`) +
    `<article class="hoja leer"><p class="fe">${fLarga(e.date)}${e.time ? ', ' + e.time : ''}</p>${e.title ? `<h2>${esc(e.title)}</h2>` : ''}${e.mood ? `<p class="mo">${cara(e.mood)} ${ANIMO[e.mood]}</p>` : ''}<div class="tx">${rich(e.text || '')}</div>${e.photos?.length ? `<div class="fotos">${e.photos.map(p => `<button data-a="ver" data-p="${p}"><img data-foto="${p}" alt="Foto"></button>`).join('')}</div>` : ''}</article>
    ${(m => m.tags.length || m.who.length ? `<p class="chips">${m.who.map(t => `<a class="chip" href="#/diario/quien/${encodeURIComponent(t)}">@${esc(t)}</a>`).join('')}${m.tags.map(t => `<a class="chip" href="#/diario/tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</p>` : '')(meta(e))}${I.todos(e.text || '').length ? `<button class="b" data-a="alistas" data-id="${id}">Pasar los pendientes a Listas</button>` : ''}${e.date === today() ? `<a class="b" href="#/escribir/${id}/mas">Seguir escribiendo</a>` : ''}
    <p class="cant">${pl(w, 'palabra', 'palabras')}</p><nav class="pn">${l[i + 1] ? `<a href="#/e/${l[i + 1].id}">Anterior<b>${fCorta(l[i + 1].date)}</b></a>` : '<span></span>'}${l[i - 1] ? `<a href="#/e/${l[i - 1].id}">Siguiente<b>${fCorta(l[i - 1].date)}</b></a>` : ''}</nav>`;
};
let selTxt = '', selSrc = '';
document.addEventListener('selectionchange', () => {
  const s = getSelection(), n = s.anchorNode, box = $('.leer .tx'), t = s.toString().trim();
  if (box && n && box.contains(n) && t.length > 3) { selTxt = t; selSrc = location.hash.split('/')[2]; $('#sel').hidden = false; } else if (!t) setTimeout(() => { if (!getSelection().toString().trim()) $('#sel').hidden = true; }, 250);
});

/* ================= escribir ================= */
let ed = null, edT, rec = null, draft = null;
const newEntry = (p = {}) => ({ id: V.uid(), date: today(), time: nowT(), title: '', text: '', mood: 0, fav: false, photos: [], openOn: '', crt: Date.now(), ...p });
const start = p => { draft = p; go('#/escribir/nueva'); };
VIEWS.escribir = (id, b) => {
  if (id === 'nueva' || id === 'voz') { ed = { e: newEntry(draft || {}), isNew: true, dirty: !!draft?.mood && false, used: false }; draft = null; }
  else { const o = E.get(id); if (!o || o.del) return VIEWS.e(id); ed = { e: structuredClone(o), dirty: false }; if (b === 'mas') ed.e.text = ed.e.text.trimEnd() + `\n\n${nowT()} hs\n`; }
  const e = ed.e, mic = hasMic;
  return top('', '#/diario', `<span id="est" aria-live="polite"></span><button class="b pri" data-a="listo">Listo</button>`) +
    `<div class="hoja edit"><div class="fila fe"><input type="date" data-e="date" value="${e.date}" aria-label="Fecha" required><input type="time" data-e="time" value="${e.time}" aria-label="Hora"></div>
    <input class="tit" data-e="title" placeholder="Título, si querés" value="${esc(e.title)}" aria-label="Título"><textarea id="tx" data-e="text" placeholder="${esc(ed.e._q || 'Contá qué pasó')}" aria-label="Texto" autocapitalize="sentences">${esc(e.text)}</textarea><div class="fotos" id="edf">${edPhotos()}</div></div>
    ${moodRow(e.mood, 'edmood')}
    <section id="dia" data-d="${e.date}">${dayPanel(e.date)}</section>
    <details class="mas" ${e.openOn ? 'open' : ''}><summary>Convertir en carta para el futuro</summary><p>La entrada queda cerrada hasta la fecha que elijas.</p><label>Abrir el<input type="date" data-e="openOn" min="${addD(today(), 1)}" value="${e.openOn || ''}"></label></details>
    <p class="pista">Escribí #etiqueta o @persona en el texto y después las encontrás en la búsqueda y en Números.</p>
    <div class="barra" role="toolbar" aria-label="Agregar">${mic ? `<button data-a="mic" aria-pressed="false">${ic('mic')}Dictar</button>` : ''}<button data-a="foto">${ic('foto')}Foto</button><button data-a="chk">${ic('check')}Checklist</button><button data-a="guias">${ic('frases')}Guías</button></div>`;
};
const GUIAS = [['Tres líneas', 'Para cuando no hay tiempo', 'Lo mejor de hoy: \n\nLo que me costó: \n\nMañana quiero: \n'], ['Un sueño', 'Antes de que se borre', 'Soñé que \n\nMe hizo sentir \n\nPuede venir de \n\n#sueños'], ['En tercera persona', 'Mirarte desde afuera, como a un amigo', 'Qué le está pasando: \n\nQué siente y qué necesita: \n\nQué le recomendaría: \n'], ['Lo que pasó y lo que imaginé', 'Para bajar la ansiedad por algo que todavía no pasó', 'Qué pasó realmente: \n\nQué me estoy imaginando: \n\nQué depende de mí: \n\nQué puedo soltar: \n'], ['Repaso de la semana', 'Qué mantener y qué ajustar', 'Qué quiero mantener: \n\nQué quiero ajustar: \n\nQué me dio energía y qué me la sacó: \n\nPrioridades: \n[ ] ']];
const RETOMAR = 'Lo más importante de estos días: \n\nQué se sostuvo: \n\nCon qué arranco hoy: \n';
const edPhotos = () => ed.e.photos.map(p => `<span><img data-foto="${p}" alt="Foto"><button class="i" data-a="sacarfoto" data-p="${p}" aria-label="Sacar foto">${ic('x')}</button></span>`).join('');
const grow = () => { const t = $('#tx'); if (!t) return; const y = scrollY; t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; scrollTo(0, y); };
AFTER.escribir = (id, b) => { grow(); if (b === 'mas') { history.replaceState(null, '', '#/escribir/' + id); const t = $('#tx'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); } if (id === 'nueva' || id === 'voz') { ed.used = true; history.replaceState(null, '', '#/escribir/' + ed.e.id); const t = $('#tx'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); if (id === 'voz' && hasMic) micStart(); } };
const dirty = () => { ed.dirty = true; $('#est').textContent = ''; clearTimeout(edT); edT = setTimeout(() => flush().catch(() => { }), 700); };
async function flush() {
  clearTimeout(edT); if (!ed || !ed.dirty) return; const e = ed.e; ed.dirty = false; delete e._q;
  const empty = !e.text.trim() && !e.title.trim() && !e.photos.length && !e.mood;
  if (empty && !E.has(e.id)) return; if (!e.date) e.date = today(); if (e.openOn && e.openOn > today()) delete e.opened;
  await save('entry', structuredClone(e)); const s = $('#est'); if (s) s.textContent = 'Guardado';
}
function insert(s) { const t = $('#tx'), a = t.selectionStart, b = t.selectionEnd; t.setRangeText(s, a, b, 'end'); ed.e.text = t.value; dirty(); grow(); }
function micStop() { if (rec) { const r = rec; rec = null; r.onend = null; try { r.stop(); } catch { } } const b = $('[data-a=mic]'); if (b) b.setAttribute('aria-pressed', 'false'); }
function micStart() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = rec = new R(); r.lang = 'es-AR'; r.continuous = false; r.interimResults = false;
  r.onresult = ev => { if (!ed || !$('#tx')) return; for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) { const t = $('#tx'), pre = t.value.slice(0, t.selectionStart); let s = ev.results[i][0].transcript.trim(); if (!pre || /[.!?…\n]\s*$/.test(pre)) s = cap(s); insert((pre && !/\s$/.test(pre) ? ' ' : '') + s); } };
  r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { micStop(); toast('Falta el permiso del micrófono. Activalo en los permisos del sitio.'); } else if (e.error === 'network') { micStop(); toast('El dictado necesita internet.'); } };
  r.onend = () => { if (rec === r) try { r.start(); } catch { micStop(); } };
  r.start(); $('[data-a=mic]').setAttribute('aria-pressed', 'true');
}
async function addPhotos(files) {
  for (const f of files) try { const id = V.uid(), b = await shrink(f); await V.putPhoto(id, b); if (!ed) return V.delItem(id); ed.e.photos.push(id); dirty(); } catch (e) { toast(e.name === 'QuotaExceededError' ? 'No queda espacio para más fotos en el teléfono.' : `No se pudo abrir ${f.name}. Probá con una foto JPG o PNG.`); }
  if (ed) { $('#edf').innerHTML = edPhotos(); photos(); }
}

/* ================= listas ================= */
const prog = l => l.items.length ? l.items.filter(i => i.d).length / l.items.length : 0;
const week = () => [6, 5, 4, 3, 2, 1, 0].map(n => addD(today(), -n));
function habStreak(i) { const s = new Set(i.days || []); let n = 0, d = s.has(today()) ? today() : addD(today(), -1); while (s.has(d)) { n++; d = addD(d, -1); } return n; }
const habRow = (l, i, day = today()) => { const n = habStreak(i); return `<div class="hab"><button class="ck" data-a="hab" data-l="${l.id}" data-i="${i.id}" data-d="${day}" role="checkbox" aria-checked="${!!i.days?.includes(day)}"><span>${esc(i.t)}${n > 1 ? `<small>${n} días seguidos</small>` : ''}</span></button></div>`; };
VIEWS.listas = () => {
  const l = [...L.values()].filter(x => !x.del).sort((a, b) => b.crt - a.crt), act = l.filter(x => !x.arch), ar = l.filter(x => x.arch);
  const row = x => { if (x.kind === 'avoid') return `<a class="lis" href="#/l/${x.id}"><strong>${esc(x.title)}</strong><span>${avoidTxt(x)}</span></a>`; const p = Math.round(prog(x) * 100), h = x.items.filter(i => i.days?.includes(today())).length; return `<a class="lis" href="#/l/${x.id}"><strong>${esc(x.title)}</strong><span>${x.kind === 'daily' ? `${h} de ${x.items.length} hoy` : `${x.items.filter(i => i.d).length} de ${x.items.length}`}${x.due && p < 100 ? `, para el ${fCorta(x.due)}${x.due < today() ? ' (vencida)' : ''}` : ''}</span><span class="bar"><i style="width:${x.kind === 'daily' ? x.items.length ? h / x.items.length * 100 : 0 : p}%"></i></span></a>`; };
  return top('Listas', '', `<button class="b pri" data-a="nlista">${ic('mas')}Nueva</button>`) + (act.map(row).join('') || '<div class="vacio"><p>Armá listas de pendientes o metas y seguí el avance. Una lista diaria, para hábitos. O algo que querés evitar, para contar los días.</p></div>') + (ar.length ? `<details class="mas"><summary>Archivadas (${ar.length})</summary>${ar.map(row).join('')}</details>` : '');
};
VIEWS.l = id => {
  const l = L.get(id); if (!l || l.del) return top('Listas', '#/listas') + '<p class="cant">Esta lista ya no existe.</p>';
  if (l.kind === 'avoid') return top(esc(l.title), '#/listas', `<button class="i" data-a="lmenu" data-id="${id}" aria-label="Opciones">${ic('puntos')}</button>`) + avoidView(l);
  const W = week(), p = Math.round(prog(l) * 100); let b;
  if (l.kind === 'daily') b = `<div class="sem"><span></span>${W.map(d => `<i>${DIA[D(d).getDay()][0].toUpperCase()}<br>${D(d).getDate()}</i>`).join('')}</div>` + l.items.map(i => { const m = (i.days || []).filter(d => d > addD(today(), -30)).length, s = habStreak(i); return `<div class="sem it"><button class="nom" data-a="item" data-i="${i.id}">${esc(i.t)}<small>${m} de los últimos 30 días${s > 1 ? `, ${s} seguidos` : ''}</small></button>${W.map(d => `<button class="q" data-a="hab" data-l="${id}" data-i="${i.id}" data-d="${d}" role="checkbox" aria-checked="${!!i.days?.includes(d)}" aria-label="${esc(i.t)}, ${fLarga(d)}"></button>`).join('')}</div>`; }).join('');
  else b = `<div class="pro"><b>${p}%</b><span class="bar"><i style="width:${p}%"></i></span></div>` + l.items.map(i => `<div class="it fila"><button class="ck" data-a="it" data-i="${i.id}" role="checkbox" aria-checked="${!!i.d}"><span>${esc(i.t)}${i.d ? `<small>${fCorta(ymd(new Date(i.d)))}</small>` : ''}</span></button><button class="i" data-a="item" data-i="${i.id}" aria-label="Opciones de ${esc(i.t)}">${ic('puntos')}</button></div>`).join('');
  const log = [...(l.log || []).map((x, i) => ({ ...x, i })), ...(l.kind === 'daily' ? [] : l.items.filter(i => i.d).map(i => ({ ts: i.d, t: i.t, auto: 1 })))].sort((a, b) => b.ts - a.ts);
  return top(esc(l.title), '#/listas', `<button class="i" data-a="lmenu" data-id="${id}" aria-label="Opciones de la lista">${ic('puntos')}</button>`) + (l.due ? `<p class="cant">Para el ${fLarga(l.due)}</p>` : '') + `<section class="hoja">${b}<form class="fila add" data-f="additem"><input name="t" placeholder="${l.kind === 'daily' ? 'Agregar un hábito' : 'Agregar un ítem'}" aria-label="Agregar" autocomplete="off" required><button class="i" aria-label="Agregar">${ic('mas')}</button></form></section>
    <section><h2>Avances</h2><form class="fila add" data-f="addlog"><input name="t" placeholder="Anotar un avance" aria-label="Anotar un avance" autocomplete="off" required><button class="i" aria-label="Agregar avance">${ic('mas')}</button></form><ul class="log">${log.slice(0, 80).map(x => `<li><time>${fCorta(ymd(new Date(x.ts)))}</time><span>${x.auto ? `Completaste <b>${esc(x.t)}</b>` : esc(x.t)}</span>${x.auto ? '' : `<button class="i" data-a="dellog" data-i="${x.i}" aria-label="Borrar avance">${ic('x')}</button>`}</li>`).join('') || '<li><span>Lo que completes y lo que anotes aparece acá con su fecha.</span></li>'}</ul></section>`;
};
const curL = () => L.get(location.hash.split('/')[2]);
const redraw = () => { const y = scrollY; route().then(() => scrollTo(0, y)); };
async function listForm(l) {
  if (l?.kind === 'avoid') return avoidForm(l);
  const r = await ask({ title: l ? 'Editar lista' : 'Lista nueva', ok: l ? 'Guardar' : 'Crear', body: `<label>Nombre<input name="t" required value="${esc(l?.title || '')}"></label>${l ? '' : '<fieldset><legend>Tipo</legend><label class="tilde"><input type="radio" name="k" value="once" checked>Pendientes o meta, se completa una vez</label><label class="tilde"><input type="radio" name="k" value="daily">Diaria, se marca todos los días</label><label class="tilde"><input type="radio" name="k" value="avoid">Algo que quiero evitar o hacer menos</label></fieldset><label data-it>Ítems, uno por línea<textarea name="i" rows="4"></textarea></label>'}<label>Fecha límite, si tiene<input type="date" name="d" value="${l?.due || ''}"></label>`,
    setup: d => d.addEventListener('change', () => { const a = $('[value=avoid]', d)?.checked; $$('[data-it],[name=d]', d).forEach(n => (n.matches('label') ? n : n.closest('label')).hidden = a); }) });
  if (!r) return; if (r.k === 'avoid') return avoidForm(null, r.t.trim()); if (l) { l.title = r.t.trim() || l.title; l.due = r.d; await save('list', l); return redraw(); }
  const o = { id: V.uid(), title: r.t.trim() || 'Lista', kind: r.k, due: r.d, items: r.i.split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ id: V.uid(), t })), log: [], crt: Date.now() }; await save('list', o); go('#/l/' + o.id);
}

async function avoidForm(l, title = '') {
  const r = await ask({ title: l ? 'Editar' : 'Algo que quiero evitar', ok: 'Guardar', body: `<label>Qué<input name="t" required value="${esc(l?.title || title)}"></label><label>Meta<select name="m"><option value="0">Nada</option>${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${l?.max === n ? 'selected' : ''}>Hasta ${pl(n, 'vez', 'veces')} por semana</option>`).join('')}</select></label><label>Por qué lo hago<textarea name="w" rows="3">${esc(l?.why || '')}</textarea></label><label>Qué me ayuda cuando tengo ganas<textarea name="h" rows="3">${esc(l?.help || '')}</textarea></label>${l ? '' : `<label>Última vez que pasó, si te acordás<input type="date" name="d" max="${today()}"></label>`}` });
  if (!r) return; const o = l || { id: V.uid(), kind: 'avoid', items: [], ev: [], since: r.d || today(), crt: Date.now() };
  Object.assign(o, { title: r.t.trim() || o.title, max: +r.m, why: r.w.trim(), help: r.h.trim() }); await save('list', o); if (location.hash === '#/l/' + o.id) redraw(); else go('#/l/' + o.id);
}

/* ================= frases ================= */
let fq = '';
VIEWS.frases = () => top('Frases', '', `<button class="b pri" data-a="nfrase">${ic('mas')}Nueva</button>`) + `${[...F.values()].some(f => !f.del) ? `<div class="bus"><label class="cb">${ic('buscar')}<input id="fq" type="search" placeholder="Buscar frases" value="${esc(fq)}" aria-label="Buscar frases"></label></div>` : ''}<div id="fr"></div>`;
const phr = () => { const T = terms(fq), l = [...F.values()].filter(f => !f.del && T.every(t => norm(f.text + ' ' + (f.by || '')).includes(t))).sort((a, b) => !!b.fav - !!a.fav || b.crt - a.crt); $('#fr').innerHTML = l.map(f => `<figure class="frase"><blockquote>${hl(f.text, T)}</blockquote><figcaption>${f.by ? `<cite>${hl(f.by, T)}</cite>` : ''}${f.src && E.get(f.src) && !E.get(f.src).del ? `<a href="#/e/${f.src}">${fCorta(E.get(f.src).date)}</a>` : ''}<span></span><button class="i" data-a="favf" data-id="${f.id}" aria-pressed="${!!f.fav}" aria-label="Favorita">${ic('estrella')}</button><button class="i" data-a="edf" data-id="${f.id}" aria-label="Editar">${ic('lapiz')}</button><button class="i" data-a="delf" data-id="${f.id}" aria-label="Borrar">${ic('borrar')}</button></figcaption></figure>`).join('') || `<div class="vacio"><p>${fq ? 'Ninguna frase coincide.' : 'Guardá frases de libros, canciones o de alguien que quieras. También podés seleccionar un pedazo de tu diario y guardarlo como frase. Cada día aparece una en Hoy.'}</p></div>`; };
AFTER.frases = () => { phr(); const q = $('#fq'); if (q) q.oninput = () => { fq = q.value; phr(); }; };
async function phraseForm(f, pre = {}) {
  const r = await ask({ title: f ? 'Editar frase' : 'Frase nueva', ok: 'Guardar', body: `<label>Frase<textarea name="t" rows="4" required>${esc(f?.text || pre.text || '')}</textarea></label><label>De quién es<input name="b" value="${esc(f?.by || pre.by || '')}"></label>` });
  if (!r || !r.t.trim()) return; const o = f || { id: V.uid(), crt: Date.now(), src: pre.src || '' }; o.text = r.t.trim(); o.by = r.b.trim(); await save('phrase', o); toast('Frase guardada'); if ($('#fr')) route();
}

/* ================= números ================= */
let sy = '';
const STOP = new Set('a al algo algun alguna algunas alguno algunos ahi ahora alla alli ante antes aca aqui asi aun aunque bien cada casi como con contra cosa cosas creo cual cuando cuanto da dar de del desde despues dia dias dice dijo dio donde dos el ella ellas ellos en entonces entre era eran eramos eres es esa esas ese eso esos esta estaba estaban estabamos estado estamos estan estar estas este esto estos estoy estuve estuvo fue fueron fui fuimos gran ha hace hacer haber habia han hasta hay haya he hice hicimos hizo hoy iba igual ir la las le les lo los luego mal manana mas me medio menos mi mientras mio mis misma mismo mucha muchas mucho muchos muy nada nadie ni no nos nosotros nuestra nuestro o os otra otras otro otros para parece pero poco poder por porque pude puede pues que queda quede queria quien quiero re sea ser si sido sin sino sobre solo somos son soy su sus tal tambien tampoco tan tanto te tener tenemos tenia tengo tenes tiene tienen toda todas todavia todo todos tras tres tu tus tuve tuvo un una unas uno unos usted va vamos van vaya ver vez veces voy vos vino y ya yo ayer noche tarde despues siempre nunca aparte ademas osea tipo quizas fin primer primera hora horas the and'.split(' '));
const bars = (d, o = {}) => { const m = Math.max(1, ...d.map(x => x[1])); return `<div class="bars" style="--n:${d.length}" role="img" aria-label="${esc(d.map(x => `${x[2] || x[0]}: ${x[1]}`).join(', '))}">${d.map(x => `<button data-tip="${esc(`${x[2] || x[0]}: ${o.u ? o.u(x[1]) : num(x[1])}`)}"><em>${x[1] === m && m > 0 ? num(x[1]) : ''}</em><i style="height:${x[1] / m * 100}%"></i><s>${esc(x[0])}</s></button>`).join('')}</div>`; };
const hbars = d => { const m = Math.max(1, ...d.map(x => x.n)); return `<div class="hb">${d.map(x => `${x.h ? `<a href="${x.h}">` : '<div>'}<span>${x.l}</span><i><b style="width:${x.n / m * 100}%"></b></i><em>${num(x.n)}</em>${x.h ? '</a>' : '</div>'}`).join('')}</div>`; };
VIEWS.numeros = () => {
  const all = live(), ys = [...new Set(all.map(e => e.date.slice(0, 4)))].sort().reverse(), l = sy ? all.filter(e => e.date.startsWith(sy)) : all;
  if (!all.length) return top('Números', '') + '<div class="vacio"><p>Cuando tengas entradas, acá ves tus rachas, cómo cambió tu ánimo y de qué escribís más.</p></div>';
  const s = streaks(), words = l.reduce((a, e) => a + meta(e).words, 0), withM = l.filter(e => e.mood), days = new Map(); for (const e of all) days.set(e.date, (days.get(e.date) || 0) + meta(e).words);
  const long = l.reduce((a, e) => !a || meta(e).words > meta(a).words ? e : a, null);
  // mapa de días
  const end = sy && sy !== today().slice(0, 4) ? sy + '-12-31' : today(), st = addD(end, -364), off = (D(st).getDay() + 6) % 7, mx = [...days].filter(([d]) => d >= st && d <= end).map(x => x[1]).sort((a, b) => a - b), q = p => mx[Math.floor(mx.length * p)] || 1;
  let hm = '<span></span>'.repeat(off), ml = '', col = 0, lm = -1; for (let i = 0, d = st; i < 365; i++, d = addD(d, 1)) { const w = days.get(d) || 0; hm += `<button class="n${!w ? 0 : w <= q(.25) ? 1 : w <= q(.5) ? 2 : w <= q(.75) ? 3 : 4}" data-tip="${fCorta(d)}: ${w ? pl(w, 'palabra', 'palabras') : 'sin escribir'}"></button>`; const mo = D(d).getMonth(); if (mo !== lm && D(d).getDate() <= 7) { lm = mo; col = Math.floor((i + off) / 7) + 1; ml += `<span style="grid-column:${col}/span 3">${MES[mo].slice(0, 3)}</span>`; } }
  // por mes (últimos 12 o el año elegido)
  const M = []; if (sy) for (let m = 1; m <= 12; m++) M.push(`${sy}-${pad(m)}`); else { const n = new Date(); for (let i = 11; i >= 0; i--) M.push(ymd(new Date(n.getFullYear(), n.getMonth() - i, 1)).slice(0, 7)); }
  const nm = k => `${cap(MES[+k.slice(5) - 1])} ${k.slice(0, 4)}`, perM = M.map(k => [MES[+k.slice(5) - 1][0].toUpperCase(), l.filter(e => e.date.startsWith(k)).length, nm(k)]);
  const mm = M.map(k => { const x = withM.filter(e => e.date.startsWith(k)); return x.length ? x.reduce((a, e) => a + e.mood, 0) / x.length : null; });
  const X = i => 48 + i * (290 / 11), Yy = v => 110 - (v - 1) * 24; let pth = '', pen = false; mm.forEach((v, i) => { if (v == null) { pen = false; return; } pth += `${pen ? 'L' : 'M'}${X(i).toFixed(1)} ${Yy(v).toFixed(1)}`; pen = true; });
  const line = `<svg class="lin" viewBox="0 0 350 136" role="img" aria-label="${esc(mm.map((v, i) => v ? `${nm(M[i])}: ${v.toFixed(1)}` : '').filter(Boolean).join(', '))}">${[1, 3, 5].map(v => `<line x1="38" x2="344" y1="${Yy(v)}" y2="${Yy(v)}"/>`).join('')}${[1, 3, 5].map(v => `<text x="0" y="${Yy(v) + 4}">${['', 'Mal', '', 'Medio', '', 'Bien'][v]}</text>`).join('')}<path d="${pth}"/>${mm.map((v, i) => v == null ? '' : `<circle cx="${X(i)}" cy="${Yy(v)}" r="4"/><circle class="hit" cx="${X(i)}" cy="${Yy(v)}" r="14" data-tip="${nm(M[i])}: ${v.toFixed(1).replace('.', ',')} de 5"/>`).join('')}${M.map((k, i) => `<text x="${X(i)}" y="132" text-anchor="middle">${MES[+k.slice(5) - 1][0].toUpperCase()}</text>`).join('')}</svg>`;
  const wd = [1, 2, 3, 4, 5, 6, 0].map(d => [cap(DIA[d].slice(0, 2)), l.filter(e => D(e.date).getDay() === d).length, cap(DIA[d])]);
  const hr = [[6, 'Mañana', '6 a 12'], [12, 'Tarde', '12 a 19'], [19, 'Noche', '19 a 24'], [0, 'Madrugada', '0 a 6']].map(([h, n, r], i) => ({ l: `${n}, ${r} h`, n: l.filter(e => e.time && ((x) => i === 3 ? x < 6 : x >= h && x < [12, 19, 24][i])(+e.time.slice(0, 2))).length }));
  const ent = k => { const c = new Map(); for (const e of l) if (!sealed(e)) for (const t of meta(e)[k]) { const n = norm(t), o = c.get(n) || { t, n: 0, m: 0, mn: 0 }; o.n++; if (e.mood) { o.m += e.mood; o.mn++; } c.set(n, o); } return [...c.values()].sort((a, b) => b.n - a.n); };
  const tg = ent('tags'), wh = ent('who'), avg = withM.length ? withM.reduce((a, e) => a + e.mood, 0) / withM.length : 0;
  const good = [...tg.map(x => ({ ...x, l: '#' + x.t })), ...wh.map(x => ({ ...x, l: '@' + x.t }))].filter(x => x.mn >= 3).map(x => ({ ...x, a: x.m / x.mn })).sort((a, b) => b.a - a.a);
  const wc = new Map(); for (const e of l) if (!sealed(e)) for (const w of e.text.toLowerCase().match(/\p{L}{4,}/gu) || []) if (!STOP.has(norm(w))) wc.set(w, (wc.get(w) || 0) + 1); const tw = [...wc].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 24), wm = tw[0]?.[1] || 1;
  const doneL = [...L.values()].filter(x => !x.del && x.kind !== 'daily').flatMap(x => x.items.filter(i => i.d && (!sy || ymd(new Date(i.d)).startsWith(sy)))).length;
  const sec = (t, h, p = '') => `<section class="gr"><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}${h}</section>`;
  return top('Números', '', `<select data-a="anio" aria-label="Período"><option value="">Todo</option>${ys.map(y => `<option ${y === sy ? 'selected' : ''}>${y}</option>`).join('')}</select>`) +
    `<p class="resumen">${sy ? `En ${sy} escribiste` : 'Llevás escritas'} <b>${pl(l.length, 'entrada', 'entradas')}</b> y <b>${pl(words, 'palabra', 'palabras')}</b>${words > 40000 ? `, más o menos ${pl(Math.round(words / 80000 * 10) / 10, 'novela', 'novelas')}` : ''}. ${s.cur ? `Tu racha actual es de <b>${pl(s.cur, 'día', 'días')}</b> y la` : 'La'} mejor fue de <b>${pl(s.best, 'día', 'días')}</b>.${doneL ? ` Completaste <b>${pl(doneL, 'ítem', 'ítems')}</b> de tus listas.` : ''}</p>` +
    weekSec() + sec('Días que escribiste', `<div class="hmw"><div class="hml">${ml}</div><div class="hm">${hm}</div></div>`, 'Cuanto más intenso el azul, más escribiste ese día.') +
    sec('Entradas por mes', bars(perM, { u: n => pl(n, 'entrada', 'entradas') })) +
    (withM.length ? sec('Tu ánimo mes a mes', line, `Promedio ${avg.toFixed(1).replace('.', ',')} de 5, sobre ${pl(withM.length, 'entrada', 'entradas')} con ánimo marcado.`) + sec('Cómo te sentiste', hbars([5, 4, 3, 2, 1].map(m => ({ l: cara(m) + ANIMO[m], n: withM.filter(e => e.mood === m).length })))) : sec('Tu ánimo', '<p>Marcá cómo estás cuando escribís y acá ves cómo va cambiando.</p>')) +
    (good.length ? sec('Tu ánimo según el tema', `<table><thead><tr><th>Cuando aparece</th><th>Ánimo</th><th>Veces</th></tr></thead><tbody>${good.slice(0, 12).map(x => `<tr><td>${esc(x.l)}</td><td>${cara(Math.round(x.a))} ${x.a.toFixed(1).replace('.', ',')}</td><td>${x.mn}</td></tr>`).join('')}</tbody></table>`, 'Promedio de las entradas con ánimo marcado donde aparece cada tema o persona, desde 3 veces. Que coincidan no quiere decir que una cosa cause la otra.') : '') +
    (all.some(e => !e.mood) ? `<p><a class="b" href="#/animo">Ponerle ánimo a ${pl(all.filter(e => !e.mood).length, 'entrada', 'entradas')}</a></p>` : '') + measSec() + nextSec() +
    sec('Qué días escribís', bars(wd, { u: n => pl(n, 'entrada', 'entradas') })) + (hr.some(x => x.n) ? sec('A qué hora', hbars(hr)) : '') +
    (tg.length ? sec('Etiquetas', hbars(tg.slice(0, 10).map(x => ({ l: '#' + esc(x.t), n: x.n, h: '#/diario/tag/' + encodeURIComponent(x.t) })))) : '') + (wh.length ? sec('Personas', hbars(wh.slice(0, 10).map(x => ({ l: esc(x.t), n: x.n, h: '#/diario/quien/' + encodeURIComponent(x.t) })))) : '') +
    (tw.length ? sec('Palabras que más usás', `<p class="nube">${tw.map(([w, n]) => `<button data-a="palabra" data-w="${esc(w)}" style="font-size:${(1 + n / wm * .9).toFixed(2)}rem">${esc(w)} <small>${n}</small></button>`).join(' ')}</p>`, 'Tocá una para buscarla.') : '') +
    (long ? sec('Tu entrada más larga', card(long, [], true)) : '');
};
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, f1 = n => n.toFixed(1).replace('.', ',');
const moodDays = () => { const m = new Map(); for (const e of live()) if (e.mood) m.set(e.date, [...(m.get(e.date) || []), e.mood]); return new Map([...m].map(([d, a]) => [d, mean(a)])); };
function weekSec() { // esta semana contra la anterior
  const w = monday(today()), p = addD(w, -7), md = moodDays(), R = (a, b) => d => d >= a && d < b, now = R(w, addD(w, 7)), bef = R(p, w), all = live(), rows = [], add = (t, a, b) => { if (a != null || b != null) rows.push([t, a ?? '–', b ?? '–']); };
  add('Días que escribiste', new Set(all.map(e => e.date).filter(now)).size, new Set(all.map(e => e.date).filter(bef)).size);
  const mv = f => { const x = mean([...md].filter(([d]) => f(d)).map(x => x[1])); return x == null ? null : f1(x); }; add('Ánimo', mv(now), mv(bef));
  for (const m of C.measures) { const g = f => { const x = mean([...M.values()].filter(o => f(o.date) && o.v[m.id] != null).map(o => o.v[m.id])); return x == null ? null : f1(x); }; add(m.t, g(now), g(bef)); }
  for (const l of lists('daily')) for (const i of l.items) add(i.t, (i.days || []).filter(now).length, (i.days || []).filter(bef).length);
  for (const l of lists('avoid')) add(l.title, slips(l).filter(now).length, slips(l).filter(bef).length);
  return `<section class="gr"><h2>Tu semana</h2><table><thead><tr><th></th><th>Esta</th><th>Anterior</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></section>`;
}
function measSec() { // últimos 30 días de cada medida
  const ds = []; for (let i = 29; i >= 0; i--) ds.push(addD(today(), -i));
  return C.measures.map(m => { const v = ds.map(d => dayOf(d)[m.id]), n = v.filter(x => x != null); if (n.length < 3) return ''; const mx = m.k === 'num' ? Math.max(1, ...n) : 5; return `<section class="gr"><h2>${esc(m.t)}</h2><p>Últimos 30 días. Promedio ${f1(mean(n))}${m.k === 'num' ? '' : ' de 5'}.</p><div class="mini">${ds.map((d, i) => `<button data-tip="${fCorta(d)}: ${v[i] ?? 'sin dato'}"><i style="height:${v[i] == null ? 0 : Math.max(4, v[i] / mx * 100)}%"></i></button>`).join('')}</div></section>`; }).join('');
}
function nextSec() { // ¿cómo estás el día después?
  const md = moodDays(); if (md.size < 12) return ''; const src = [...lists('daily').flatMap(l => l.items.map(i => [i.t, new Set(i.days || [])])), ...lists('avoid').map(l => [l.title, new Set(slips(l))])], rows = [];
  for (const [t, s] of src) { const a = [], b = []; for (const [d, m] of md) (s.has(addD(d, -1)) ? a : b).push(m); if (a.length >= 4 && b.length >= 4) rows.push([t, mean(a), mean(b), a.length]); }
  return rows.length ? `<section class="gr"><h2>El día después</h2><p>Tu ánimo promedio al día siguiente de cada cosa, comparado con el resto. Son pocos datos y coincidir no es causar, tomalo como una pista.</p><table><thead><tr><th></th><th>Al otro día</th><th>El resto</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])} (${r[3]})</td><td>${f1(r[1])}</td><td>${f1(r[2])}</td></tr>`).join('')}</tbody></table></section>` : '';
}
AFTER.numeros = () => { const h = $('.hmw'); if (h) h.scrollLeft = 1e4; };

/* ================= ajustes ================= */
VIEWS.ajustes = () => {
  const o = (v, l, c) => `<option value="${v}" ${String(v) === String(c) ? 'selected' : ''}>${l}</option>`, t = theme();
  return top('Ajustes', '#/hoy') + `<section id="copia"><h2>Copia de seguridad</h2><p>El diario vive solo en este teléfono. La copia es un archivo cifrado: guardala en tu Drive y abrila acá o en otro equipo con tu contraseña. ${C.lastBackup ? `Última copia: ${fCorta(ymd(new Date(C.lastBackup)))}.` : '<b>Todavía no hiciste ninguna.</b>'}</p><button class="b pri" data-a="copia">Hacer una copia</button> <button class="b" data-a="restaurar">Abrir una copia</button></section>
  <section><h2>Seguridad</h2><div class="op" id="opb"><span>Huella</span><span>…</span></div><label class="op">Cerrar al salir de la app<select data-c="autolock">${o(0, 'Enseguida', C.autolock)}${o(1, 'Después de 1 minuto', C.autolock)}${o(5, 'Después de 5 minutos', C.autolock)}${o(15, 'Después de 15 minutos', C.autolock)}</select></label><button class="b" data-a="pass">Cambiar contraseña</button> <button class="b" data-a="codigo">Código de recuperación nuevo</button></section>
  <section><h2>Traer lo que ya escribiste</h2><p>Desde un Doc de Google, un Word o un texto.</p><a class="b" href="#/importar">Traer entradas</a></section>
  <section><h2>Qué sigue la app</h2><a class="b" href="#/temas">Temas y personas</a> <button class="b" data-a="medidas">Medidas de cada día</button></section>
  <section><h2>Lectura</h2><label class="op">Tema<select data-a="tema">${o('auto', 'Como el teléfono', t)}${o('claro', 'Claro', t)}${o('oscuro', 'Oscuro', t)}</select></label><label class="op">Tamaño del texto<select data-c="size">${o(0, 'Chico', C.size)}${o(1, 'Mediano', C.size)}${o(2, 'Grande', C.size)}</select></label></section>
  <section><h2>Recuerdos</h2><label class="op">Mostrar recuerdos en Hoy<select data-c="mem">${o(1, 'Sí', C.mem ?? 1)}${o(0, 'No', C.mem ?? 1)}</select></label><p>Nunca aparecen entradas que marcaste como Mal o Muy mal.</p></section>
  <section><h2>Recordatorio</h2><p>Crea un evento que se repite todos los días en tu Google Calendar.</p><button class="b" data-a="record">Crear recordatorio</button></section>
  <section><h2>Tus datos</h2><button class="b" data-a="legible">Exportar para leer o imprimir</button> <a class="b" href="#/papelera">Papelera</a><p class="pista">La app no manda nada a internet. La excepción es el dictado: el reconocimiento de voz lo hace el navegador, y en Chrome el audio pasa por Google.</p><p class="pista" id="esp"></p><button class="enlace rojo izq" data-a="wipe">Borrar todo el diario de este teléfono</button></section>`;
};
AFTER.ajustes = async a => {
  if (a === 'copia') $('#copia').scrollIntoView();
  const v = await V.vault(), av = await V.bioAvailable(), b = $('#opb'); if (b) b.innerHTML = `<span>Huella${v.bio?.mode === 'device' ? '<small>Protegida por este navegador, sin cifrado por huella</small>' : ''}</span>${v.bio ? '<button class="b" data-a="biooff">Desactivar</button>' : av ? '<button class="b" data-a="bioon">Activar</button>' : '<span>No disponible en este equipo</span>'}`;
  const e = await navigator.storage?.estimate?.(), p = await navigator.storage?.persisted?.(); if (e && $('#esp')) $('#esp').textContent = `Ocupa ${(e.usage / 1048576).toFixed(1).replace('.', ',')} MB.${p ? '' : ' El navegador podría borrar los datos si falta espacio: instalá la app en la pantalla de inicio y hacé copias.'}`;
};
VIEWS.papelera = () => { const d = [...[...E.values()].map(o => ['entry', o]), ...[...L.values()].map(o => ['list', o]), ...[...F.values()].map(o => ['phrase', o])].filter(([, o]) => o.del && !o.gone).sort((a, b) => b[1].del - a[1].del); return top('Papelera', '#/ajustes') + '<p class="cant">Lo borrado se elimina del todo a los 30 días.</p>' + d.map(([k, o]) => `<div class="op"><span>${esc((k === 'entry' ? fCorta(o.date) + ': ' + (o.title || o.text) : o.title || o.text).slice(0, 80))}</span><span class="nw"><button class="b" data-a="vuelve" data-k="${k}" data-id="${o.id}">Recuperar</button><button class="i" data-a="chau" data-k="${k}" data-id="${o.id}" aria-label="Eliminar del todo">${ic('x')}</button></span></div>`).join(''); };
const download = (b, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3); };
async function backup() {
  busy++; let b; try { toast('Preparando la copia…', null, 60e3); await flush(); b = await V.exportBackup(); } catch (e) { return toast('No se pudo armar la copia: ' + e.message); } finally { busy--; $('#toast').classList.remove('ver'); }
  const n = `diario-copia-${today()}.txt`, f = new File([b], n, { type: 'text/plain' }), sh = navigator.canShare?.({ files: [f] }); let done = false;
  await ask({ title: 'Copia lista', body: `<p>${(b.size / 1048576).toFixed(1).replace('.', ',')} MB, cifrada. Se abre con la contraseña que tenés hoy.</p>${sh ? '<button type="button" class="b pri ancho" id="sh">Guardar en Drive o compartir</button>' : ''}<button type="button" class="b ancho" id="dl">Descargar</button>`, ok: '', no: 'Cerrar',
    setup: d => { $('#dl', d).onclick = () => { download(b, n); done = true; d.close(''); }; const s = $('#sh', d); if (s) s.onclick = async () => { picking(); try { await navigator.share({ files: [f], title: n }); done = true; d.close(''); } catch (e) { if (e.name !== 'AbortError') toast('No se pudo compartir. Probá con Descargar.'); } }; } });
  if (done && V.isOpen()) { await conf({ lastBackup: Date.now(), changes: 0 }); toast('Copia guardada'); if (location.hash.startsWith('#/ajustes')) redraw(); }
}
const pick = (accept, multi) => new Promise(r => { picking(); const i = document.createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.multiple = !!multi; i.hidden = true; i.onchange = () => { r([...i.files]); i.remove(); }; i.oncancel = () => { r([]); i.remove(); }; document.body.append(i); i.click(); }); // en el documento: suelto, el navegador lo puede descartar
async function restore() {
  const [f] = await pick(''); if (!f) return;
  const r = await ask({ title: 'Abrir la copia', body: `<p>${esc(f.name)}</p><label>Contraseña que tenía el diario en ese momento<input name="p" type="password" autocomplete="current-password" required></label>`, ok: 'Abrir' }); if (!r) return;
  busy++; toast('Abriendo la copia…', null, 60e3);
  try { const x = await V.importBackup(f, r.p); await enter(); toast(`${x.fresh ? 'Diario recuperado' : 'Copia combinada'}: ${pl(x.n, 'entrada', 'entradas')}${x.skipped ? `. ${x.skipped} elementos no se pudieron leer` : ''}.`, null, 7000); if (x.fresh) { navigator.storage?.persist?.(); await offerBio(); } }
  catch (e) { toast(e.message, null, 7000); if (!await V.vault()) V.close(); } finally { busy--; }
}
async function legible() {
  const r = await ask({ title: 'Exportar para leer', body: '<p>Crea una página con todas tus entradas, que podés abrir o imprimir en PDF. <b>No está cifrada:</b> cualquiera que tenga el archivo la puede leer.</p><label class="tilde"><input type="checkbox" name="f">Incluir fotos</label>', ok: 'Exportar' }); if (!r) return;
  busy++; try {
    const p = ['<!doctype html><meta charset="utf-8"><title>Mi diario</title><style>body{font:18px/1.6 Georgia,serif;max-width:680px;margin:40px auto;padding:0 20px}article{margin:0 0 48px;break-inside:avoid-page}h2{font-size:1em;color:#1f3c88}img{max-width:100%}p{white-space:pre-wrap}</style><h1>Mi diario</h1>'];
    for (const e of sorted().reverse()) { p.push(`<article><h2>${fLarga(e.date)} ${e.date.slice(0, 4)} ${e.time || ''}${e.mood ? `, ${ANIMO[e.mood].toLowerCase()}` : ''}</h2>${e.title ? `<h3>${esc(e.title)}</h3>` : ''}<p>${esc(sealed(e) ? `Carta cerrada hasta el ${fCorta(e.openOn)}` : e.text)}</p>`); if (r.f && !sealed(e)) for (const i of e.photos || []) { const b = await V.getPhoto(i); if (b) p.push(new Blob([`<img src="data:image/jpeg;base64,${V.b64(await b.arrayBuffer())}">`])); } p.push('</article>'); }
    const fr = [...F.values()].filter(f => !f.del); if (fr.length) p.push('<h1>Frases</h1>' + fr.map(f => `<p>${esc(f.text)}${f.by ? `\n(${esc(f.by)})` : ''}</p>`).join('')); download(new Blob(p, { type: 'text/html' }), `mi-diario-${today()}.html`);
  } finally { busy--; }
}

/* ================= traer entradas ================= */
let imp = null, impN = 60;
const key = e => e.date + '|' + norm((e.title || '') + (e.text || '')).replace(/\s+/g, '').slice(0, 200);
VIEWS.importar = () => {
  if (!imp) return top('Traer mi Doc', '#/ajustes') + `<section><ol class="pasos"><li>Abrí tu diario en la app <b>Documentos de Google</b>.</li><li>Tocá los tres puntos, <b>Compartir y exportar</b>, <b>Guardar como</b> y elegí <b>Word (.docx)</b>.</li><li>Volvé acá y elegí ese archivo. Si quedó en tu Drive, lo ves desde el mismo selector.</li></ol><button class="b pri ancho" data-a="ielegir">Elegir archivo</button><button class="b ancho" data-a="ipegar">Pegar el texto</button><p class="pista">El archivo se lee en el teléfono, no se sube a ningún lado. Reconoce fechas como 26/12/2026, 26 de diciembre o Sábado 26/12, y trae las fotos del Word.</p></section>`;
  const k = imp.filter(e => e.keep), ds = k.map(e => e.date).filter(Boolean).sort(), sf = k.filter(e => !e.date).length, g = k.filter(e => e.guess).length, dup = imp.filter(e => e.dup).length, ph = k.reduce((a, e) => a + e.photos.length, 0);
  return top('Revisá las entradas', '', `<button class="b" data-a="icancel">Cancelar</button>`) + `<p class="resumen"><b>${pl(k.length, 'entrada', 'entradas')}</b>${ds.length ? `, del ${fCorta(ds[0])} al ${fCorta(ds.at(-1))}` : ''}${ph ? `, con ${pl(ph, 'foto', 'fotos')}` : ''}.</p>${g ? `<p class="cant">${pl(g, 'fecha no tenía', 'fechas no tenían')} año y lo deduje por las de al lado. Están marcadas, dales una mirada.</p>` : ''}${(f => f ? `<p class="cant">${pl(f, 'fecha estaba fuera de orden y la corregí', 'fechas estaban fuera de orden y las corregí')} por las de al lado. Fijate si está bien.</p>` : '')(k.filter(e => e.fixed).length)}${dup ? `<p class="cant">${pl(dup, 'entrada ya estaba', 'entradas ya estaban')} en el diario y no se repiten.</p>` : ''}${sf ? `<p class="aviso">${pl(sf, 'entrada no tiene', 'entradas no tienen')} fecha. Poné una o destildala.</p>` : ''}
    ${imp.map((e, i) => i < impN || (!e.date && e.keep) ? `<div class="imp ${e.keep ? '' : 'no'}" id="i${i}"><div class="fila"><input type="checkbox" data-a="ikeep" data-i="${i}" ${e.keep ? 'checked' : ''} aria-label="Traer esta entrada"><input type="date" data-a="idate" data-i="${i}" value="${e.date}" aria-label="Fecha">${e.guess ? '<small>año deducido</small>' : e.fixed ? `<small>decía ${esc(e.head.slice(0, 12))}</small>` : ''}${i ? `<button class="enlace" data-a="iunir" data-i="${i}">Unir a la anterior</button>` : ''}</div>${e.title ? `<strong>${esc(e.title)}</strong>` : ''}<p>${esc(e.text.slice(0, 220))}${e.text.length > 220 ? '…' : ''}</p></div>` : '').join('')}${imp.length > impN ? `<button class="b ancho" data-a="imas">Ver ${Math.min(100, imp.length - impN)} más</button>` : ''}<div class="barra uno"><button class="b pri" data-a="itraer" ${k.length ? '' : 'disabled'}>Traer ${pl(k.length, 'entrada', 'entradas')}</button></div>`;
};
function review(l) {
  if (!l.length) return toast('El archivo no tiene texto.'); if (!l.some(e => e.date)) toast('No encontré fechas al principio de los renglones. Quedó como una sola entrada.', null, 8000);
  const have = new Set(live().map(key)); imp = l.map(e => { const dup = !!e.date && have.has(key(e)); return { ...e, dup, keep: !dup && !(!e.date && l.length > 1 && (e.title + e.text).length < 80 && !e.photos.length) }; }); impN = 60; route();
}
async function doImport() {
  const k = imp.filter(e => e.keep), i = imp.findIndex(e => e.keep && !e.date); if (i >= 0) { $('#i' + i)?.scrollIntoView({ block: 'center' }); return toast('Falta la fecha de esta entrada.'); }
  busy++; const b = $('[data-a=itraer]'); b.disabled = true; let bad = 0; const t0 = Date.now();
  try {
    let batch = [], n = 0; const out = [];
    for (const e of k) {
      const ps = []; for (const f of e.photos) try { const id = V.uid(); await V.putPhoto(id, await shrink(f)); ps.push(id); } catch { bad++; }
      const o = newEntry({ date: e.date, time: e.time, title: e.title, text: e.text, photos: ps, src: 'doc', crt: t0 + n }); o.upd = Date.now(); batch.push(['entry', o.id, o]); out.push(o); n++;
      if (batch.length >= 100) { await V.putMany(batch); batch = []; b.textContent = `Guardando ${n} de ${k.length}…`; }
    }
    if (batch.length) await V.putMany(batch); for (const o of out) E.set(o.id, o); C.changes += n; await V.put('conf', C);
    const H = I.history(k); imp = null; S = S0(); go('#/diario'); setTimeout(() => detect({ lists: H, quiet: 1 }), 900); toast(`${pl(n, 'entrada', 'entradas')} en tu diario${bad ? `. ${pl(bad, 'foto', 'fotos')} no se pudieron leer` : ''}.`, null, 7000);
  } catch (e) { toast('Se cortó al guardar: ' + e.message + '. Volvé a traer el archivo, lo que ya entró no se repite.', null, 9000); const a = await V.loadAll(); E = new Map(a.entry.map(e => [e.id, e])); imp = null; route(); } finally { busy--; }
}

/* ================= acciones ================= */
const curItem = b => { const l = L.get(b.dataset.l); return [l, l.items.find(x => x.id === b.dataset.i)]; };
const evAdd = async (l, k, n, date = today()) => { (l.ev ||= []).push({ ts: Date.now(), date, k, n }); if (k === 'si' && date < l.since) l.since = date; await save('list', l); redraw(); };
const softDel = async (k, m, id, to, msg) => { const o = m.get(id); o.del = Date.now(); await save(k, o); if (to) go(to); else route(); toast(msg, async () => { delete o.del; await save(k, o); route(); }); };
const A = {
  med: async b => { const p = $('#dia'), d = p.dataset.d, o = M.get('d-' + d) || { id: 'd-' + d, date: d, v: {} }, i = b.dataset.i; if (b.dataset.v) { const n = +b.dataset.v; if (o.v[i] === n) delete o.v[i]; else o.v[i] = n; } else { const n = (o.v[i] ?? (+b.dataset.n > 0 ? -1 : 0)) + +b.dataset.n; if (n < 0) delete o.v[i]; else o.v[i] = n; } await save('day', o); redrawDay(); },
  pit: async b => { const [l, i] = curItem(b); i.d = Date.now(); await save('list', l); redrawDay(); toast('Hecho: ' + i.t, async () => { i.d = 0; await save('list', l); redrawDay(); }); },
  volver: () => start({ text: RETOMAR }),
  guias: async () => { const r = await ask({ title: 'Guías para escribir', ok: '', no: 'Cerrar', body: `<div class="menu guias">${GUIAS.map((g, i) => `<button value="${i}"><b>${g[0]}</b><small>${g[1]}</small></button>`).join('')}<button value="p"><b>Una pregunta al azar</b><small>Para arrancar con algo</small></button></div>` }); if (!r) return; if (r._ === 'p') return A.preg(); const t = $('#tx'), p = t.value.slice(0, t.selectionStart), g = GUIAS[+r._][2], at = p.length; insert((p ? p.endsWith('\n') ? '\n' : '\n\n' : '') + g); const n = t.value.indexOf('\n', t.value.indexOf(g.slice(0, 6), at)); t.focus(); if (n >= 0) t.setSelectionRange(n, n); },
  ganas: async () => { const l = curL(), r = await ask({ title: 'Son ganas, y pasan', body: `${l.why ? `<p class="mio">${esc(l.why)}</p>` : '<p>Si querés, después anotá en Editar por qué lo hacés: aparece acá cuando más hace falta.</p>'}${l.help ? `<h3>Qué me ayuda</h3><p class="mio">${esc(l.help)}</p>` : '<p>Suele ayudar cambiar de lugar o ponerse con otra cosa por un rato.</p>'}<label>¿Qué está pasando? Es opcional<input name="n" autocomplete="off"></label>`, ok: 'Aguanté', no: 'Cerrar' }); if (r) { await evAdd(l, 'no', r.n.trim()); toast('Anotado. Bien ahí.'); } },
  paso: async () => { const l = curL(), r = await ask({ title: 'Anotar que pasó', body: `<label>Cuándo<input type="date" name="d" value="${today()}" max="${today()}" required></label><label>¿Qué estaba pasando antes? Es opcional<input name="n" autocomplete="off"></label>`, ok: 'Anotar' }); if (r) { await evAdd(l, 'si', r.n.trim(), r.d); toast('Anotado. Una vez no borra lo que venís haciendo.'); } },
  delev: async b => { const l = curL(); l.ev.splice(+b.dataset.i, 1); await save('list', l); redraw(); },
  alistas: async b => { let n = 0; const H = I.todos(E.get(b.dataset.id).text); for (const h of H) n += await mergeList({ name: h.name, items: h.items.map(i => ({ t: i.t, done: i.d ? today() : '' })) }); toast(n ? `${pl(n, 'pendiente nuevo', 'pendientes nuevos')} en Listas` : 'Ya estaban todos en Listas'); },
  rate: async b => { const e = E.get(rate.find(i => { const e = E.get(i); return e && !e.del && !e.mood; })); e.mood = +b.dataset.m; rate = rate.filter(i => i !== e.id); await save('entry', e); route(); }, saltar: () => { rate.push(rate.splice(rate.findIndex(i => { const e = E.get(i); return e && !e.del && !e.mood; }), 1)[0]); route(); },
  detectar: () => detect(), tema1: async b => { const l = C.topics || [], p = l.find(x => x.t === b.dataset.t && x.k === b.dataset.k), r = await ask({ title: p ? 'Editar' : 'Nuevo tema o persona', ok: 'Guardar', body: `<label>Nombre<input name="t" required value="${esc(p?.t || '')}"></label><label>Tipo<select name="k"><option value="who">Persona</option><option value="tags" ${p?.k === 'tags' ? 'selected' : ''}>Tema</option></select></label><label>Palabras que lo nombran, separadas por comas<textarea name="w" rows="3">${esc(p?.w.join(', ') || '')}</textarea></label>${p ? '<button class="b" value="rm">Borrar</button>' : ''}` }); if (!r) return; const o = l.filter(x => x !== p); if (r._ !== 'rm') { const t = r.t.trim().replace(/\s+/g, '-'); o.push({ t, k: r.k, w: [...new Set([...r.w.split(','), ...(r.w.trim() ? [] : [r.t])].map(x => x.trim()).filter(Boolean))] }); } await setTopics(o); route(); },
  medidas: async () => { const r = await ask({ title: 'Medidas de cada día', body: `<p>Una por renglón. Terminá con <b>#</b> las que son un número, el resto va de 1 a 5.</p><label>Medidas<textarea name="m" rows="6">${esc(C.measures.map(m => m.t + (m.k === 'num' ? ' #' : '')).join('\n'))}</textarea></label>`, ok: 'Guardar' }); if (!r) return; await conf({ measures: r.m.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 10).map(s => { const k = /#$/.test(s) ? 'num' : 'scale', t = s.replace(/\s*#$/, ''); return { id: C.measures.find(m => norm(m.t) === norm(t))?.id || V.uid(), t, k }; }) }); toast('Medidas guardadas'); },
  back: b => { if (imp && location.hash === '#/importar') imp = null; go(b.dataset.to); }, lock: () => lock(),
  newmood: b => start({ mood: +b.dataset.m }), newq: () => start({ _q: PREG[preg], text: PREG[preg] + '\n' }), otraq: () => { preg = (preg + 1 + Math.floor(Math.random() * (PREG.length - 1))) % PREG.length; $('.preg').textContent = PREG[preg]; }, nuevodia: b => start({ date: b.dataset.d, time: '' }),
  modo: () => { S.mode = S.mode === 'lista' ? 'mes' : 'lista'; S.y = 0; route(); }, filtros: b => { S.more = !S.more; $('.fil').hidden = !S.more; b.setAttribute('aria-expanded', S.more); },
  fm: b => { const m = +b.dataset.m; S.mood = S.mood === m ? 0 : m; $$('[data-a=fm]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.m === S.mood)); S.n = 40; results(); }, ff: b => { const k = b.dataset.k; S[k] = !S[k]; b.setAttribute('aria-pressed', S[k]); S.n = 40; results(); }, limpiar: () => { S = { ...S0(), q: S.q, more: true, mode: S.mode }; route(); },
  mesmov: b => { const [y, m] = S.month.split('-').map(Number); S.month = ymd(new Date(y, m - 1 + +b.dataset.n, 1)).slice(0, 7); results(); },
  ck: async b => { const e = E.get(location.hash.split('/')[2]), l = e.text.split('\n'), i = +b.dataset.i; l[i] = l[i].startsWith('[x]') ? '[ ]' + l[i].slice(3) : '[x]' + l[i].slice(3); e.text = l.join('\n'); b.setAttribute('aria-checked', l[i].startsWith('[x]')); await save('entry', e); },
  fav: async b => { const e = E.get(b.dataset.id); e.fav = !e.fav; b.setAttribute('aria-pressed', e.fav); await save('entry', e); }, borrar: b => softDel('entry', E, b.dataset.id, '#/diario', 'Entrada en la papelera'),
  abrirya: async b => { if (await ask({ title: '¿Abrir la carta ahora?', body: '<p>La dejaste cerrada para más adelante.</p>', ok: 'Abrir', no: 'Dejarla cerrada' })) { const e = E.get(b.dataset.id); e.opened = 1; await save('entry', e); route(); } },
  ver: async b => { const u = await photoUrl(b.dataset.p); const d = document.createElement('dialog'); d.className = 'visor'; d.innerHTML = `<img src="${u}" alt="Foto"><button class="i" aria-label="Cerrar">${ic('x')}</button>`; d.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); },
  frasesel: () => { const t = selTxt; getSelection().removeAllRanges(); $('#sel').hidden = true; phraseForm(null, { text: t, src: selSrc }); },
  listo: async () => { micStop(); await flush(); const e = ed.e; ed = null; go(E.has(e.id) ? '#/e/' + e.id : '#/hoy'); }, edmood: b => { const m = +b.dataset.m; ed.e.mood = ed.e.mood === m ? 0 : m; $$('[data-a=edmood]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.m === ed.e.mood)); dirty(); },
  mic: () => rec ? micStop() : micStart(), foto: async () => addPhotos(await pick('image/*', true)), sacarfoto: async b => { ed.e.photos = ed.e.photos.filter(p => p !== b.dataset.p); dirty(); await flush(); await V.delItem(b.dataset.p); $('#edf').innerHTML = edPhotos(); photos(); },
  chk: () => { const t = $('#tx'), p = t.value.slice(0, t.selectionStart); insert((p && !p.endsWith('\n') ? '\n' : '') + '[ ] '); t.focus(); }, preg: () => { const t = $('#tx'), p = t.value.slice(0, t.selectionStart), q = PREG[Math.floor(Math.random() * PREG.length)]; insert((p ? p.endsWith('\n') ? '\n' : '\n\n' : '') + q + '\n'); t.focus(); },
  nlista: () => listForm(), it: async b => { const l = curL(), i = l.items.find(x => x.id === b.dataset.i); i.d = i.d ? 0 : Date.now(); await save('list', l); redraw(); if (i.d && l.items.every(x => x.d)) toast('Lista completa'); },
  hab: async b => { const l = L.get(b.dataset.l), i = l.items.find(x => x.id === b.dataset.i), d = b.dataset.d, s = new Set(i.days || []); s.has(d) ? s.delete(d) : s.add(d); i.days = [...s].sort(); await save('list', l); redrawDay(); },
  item: async b => { const l = curL(), n = l.items.findIndex(x => x.id === b.dataset.i), i = l.items[n]; const r = await ask({ title: 'Editar ítem', body: `<label>Texto<input name="t" value="${esc(i.t)}" required></label><div class="fila"><button class="b" value="up" ${n ? '' : 'disabled'}>Subir</button><button class="b" value="dn" ${n < l.items.length - 1 ? '' : 'disabled'}>Bajar</button><button class="b" value="rm">Borrar</button></div>`, ok: 'Guardar' }); if (!r) return; if (r._ === 'rm') l.items.splice(n, 1); else { i.t = r.t.trim() || i.t; if (r._ !== 'ok') { l.items.splice(n, 1); l.items.splice(n + (r._ === 'up' ? -1 : 1), 0, i); } } await save('list', l); redraw(); },
  lmenu: async b => { const l = L.get(b.dataset.id), r = await ask({ title: l.title, ok: '', no: 'Cerrar', body: `<div class="menu"><button class="b" value="ed">Editar nombre y fecha</button><button class="b" value="ar">${l.arch ? 'Desarchivar' : 'Archivar'}</button><button class="b" value="rm">Borrar lista</button></div>` }); if (!r) return; if (r._ === 'ed') return listForm(l); if (r._ === 'rm') return softDel('list', L, l.id, '#/listas', 'Lista en la papelera'); l.arch = !l.arch; await save('list', l); go('#/listas'); },
  dellog: async b => { const l = curL(); l.log.splice(+b.dataset.i, 1); await save('list', l); redraw(); },
  nfrase: () => phraseForm(), edf: b => phraseForm(F.get(b.dataset.id)), favf: async b => { const f = F.get(b.dataset.id); f.fav = !f.fav; await save('phrase', f); phr(); }, delf: b => softDel('phrase', F, b.dataset.id, '', 'Frase en la papelera'),
  palabra: b => { S = { ...S0(), q: b.dataset.w }; go('#/diario'); },
  copia: backup, restaurar: restore, legible, pass: () => changePass(), bioon: async () => { await bioOn(); redraw(); }, biooff: async () => { await V.disableBio(); toast('Huella desactivada'); redraw(); },
  codigo: async () => { const r = await ask({ title: 'Código nuevo', body: '<p>El código anterior deja de servir en este teléfono.</p><label>Tu contraseña<input name="p" type="password" autocomplete="current-password" required></label>', ok: 'Crear código' }); if (!r) return; if (!await V.checkPassword(r.p)) return toast('Contraseña incorrecta.'); await showCode(await V.renewCode()); },
  record: async () => { const r = await ask({ title: 'Recordatorio diario', body: '<label>¿A qué hora?<input type="time" name="h" value="09:30" required></label>', ok: 'Abrir Google Calendar' }); if (!r) return; const d = today().replace(/-/g, ''), h = r.h.replace(':', '') + '00', [H, M] = r.h.split(':').map(Number), f = new Date(2000, 0, 1, H, M + 10), h2 = pad(f.getHours()) + pad(f.getMinutes()) + '00', d2 = f.getDate() > 1 ? addD(today(), 1).replace(/-/g, '') : d; open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Escribir')}&dates=${d}T${h}/${d2}T${h2}&recur=RRULE:FREQ=DAILY`, '_blank', 'noopener'); },
  wipe: async () => { const r = await ask({ title: 'Borrar todo', body: '<p>Se borran todas las entradas, fotos, listas y frases de este teléfono. Solo se recuperan si tenés una copia de seguridad.</p><label>Escribí tu contraseña para confirmar<input name="p" type="password" autocomplete="current-password" required></label>', ok: 'Borrar todo', danger: true }); if (!r) return; if (!await V.checkPassword(r.p)) return toast('Contraseña incorrecta. No se borró nada.'); V.close(); try { await V.wipe(); } catch (e) { toast(e.message); } location.hash = ''; location.reload(); },
  vuelve: async b => { const o = { entry: E, list: L, phrase: F }[b.dataset.k].get(b.dataset.id); delete o.del; await save(b.dataset.k, o); route(); toast('Recuperado'); },
  chau: async b => { if (!await ask({ title: '¿Eliminar del todo?', body: '<p>No se puede deshacer.</p>', ok: 'Eliminar', danger: true })) return; await vanish(b.dataset.k, { entry: E, list: L, phrase: F }[b.dataset.k].get(b.dataset.id)); route(); },
  ielegir: async () => { const [f] = await pick('.docx,.txt,.html,.htm,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/html'); if (!f) return; busy++; try { toast('Leyendo el archivo…', null, 60e3); const l = await I.readFile(f); $('#toast').classList.remove('ver'); review(l); } catch (e) { toast(e.message || 'No se pudo leer el archivo', null, 8000); } finally { busy--; } },
  ipegar: async () => { const r = await ask({ title: 'Pegar el texto', body: '<textarea name="t" rows="10" required aria-label="Texto"></textarea>', ok: 'Seguir' }); if (r) review(I.readText(r.t)); },
  icancel: () => { imp = null; route(); }, imas: () => { impN += 100; redraw(); }, itraer: doImport,
  iunir: b => { const i = +b.dataset.i, a = imp[i - 1], e = imp[i]; a.text = [a.text, [e.head, e.title && !e.head?.includes(e.title) ? e.title : '', e.head && e.text && e.head.includes(e.text.split('\n')[0]) ? e.text.split('\n').slice(1).join('\n') : e.text].filter(Boolean).join('\n')].filter(Boolean).join('\n\n'); a.photos.push(...e.photos); imp.splice(i, 1); redraw(); }
};
document.addEventListener('click', e => {
  const tip = e.target.closest('[data-tip]'); showTip(tip);
  const b = e.target.closest('[data-a]'); if (!b || /^(SELECT|INPUT)$/.test(b.tagName)) return;
  Promise.resolve(A[b.dataset.a]?.(b)).catch(x => { console.error(x); toast('Algo falló: ' + (x.message || x)); });
});
function showTip(n) { const t = $('#tip'); if (!n) { t.hidden = true; return; } t.textContent = n.dataset.tip; t.hidden = false; const r = n.getBoundingClientRect(), w = t.offsetWidth; t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = Math.max(8, r.top - t.offsetHeight - 6) + 'px'; }
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') showTip(e.target.closest('[data-tip]')); });
addEventListener('scroll', () => showTip(null), { passive: true, capture: true });
document.addEventListener('input', e => { const k = e.target.dataset?.e; if (k && ed) { if (k === 'date' && !e.target.value) return; ed.e[k] = e.target.value; if (k === 'text') grow(); if (k === 'date') { $('#dia').dataset.d = ed.e.date; redrawDay(); } dirty(); } });
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset; if (!d) return;
  if (d.s) { S[d.s] = t.value; S.n = 40; results(); } if (d.c) { conf({ [d.c]: +t.value }); applySize(); }
  if (d.a === 'tema') theme(t.value); if (d.a === 'anio') { sy = t.value; route(); } if (d.a === 'mesir' && t.value) { S.month = t.value; results(); }
  if (d.a === 'ikeep') { imp[+d.i].keep = t.checked; redraw(); } if (d.a === 'idate') { imp[+d.i].date = t.value; imp[+d.i].guess = imp[+d.i].fixed = false; redraw(); }
});
document.addEventListener('keydown', e => { // Enter sigue la checklist o la lista
  if (e.target.id !== 'tx' || e.key !== 'Enter' || e.isComposing) return; const t = e.target, s = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1, m = /^(\[[ x]\] |- )(.*)$/.exec(t.value.slice(s, t.selectionStart)); if (!m) return;
  e.preventDefault(); if (!m[2].trim()) { t.setRangeText('', s, t.selectionStart, 'end'); ed.e.text = t.value; dirty(); } else insert('\n' + (m[1] === '- ' ? '- ' : '[ ] '));
});
document.addEventListener('submit', async e => {
  const f = e.target.dataset.f; if (!f) return; e.preventDefault(); const l = curL(), t = e.target.t.value.trim(); if (!t) return;
  if (f === 'additem') l.items.push({ id: V.uid(), t }); else (l.log ||= []).push({ ts: Date.now(), t }); await save('list', l); await route(); $(`[data-f=${f}] input`)?.focus();
});
addEventListener('beforeunload', e => { if (ed?.dirty) { flush(); e.preventDefault(); } });

theme();
if (!window.isSecureContext || !crypto.subtle) cover('<p>El cifrado necesita una dirección segura (https). Abrí la app desde su dirección de GitHub.</p>');
else showLock(true).catch(e => cover(`<p>No se pudo abrir el almacenamiento del navegador (${esc(e.message)}). Si estás en modo incógnito, abrila en una ventana normal.</p>`));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => { });
