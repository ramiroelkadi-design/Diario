// Lee un diario escrito en Word (.docx, lo que baja Google Docs), .txt, .html o texto pegado, y lo separa en entradas por fecha.
// Todo pasa en el teléfono: el archivo no se sube a ningún lado.

/* ---------- .docx ---------- */
async function unzip(buf) {
  const d = new DataView(buf), u = new Uint8Array(buf); let e = u.length - 22;
  while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('El archivo no es un Word (.docx) válido');
  const files = {}; let p = d.getUint32(e + 16, true);
  for (let i = 0, n = d.getUint16(e + 10, true); i < n; i++) {
    const m = d.getUint16(p + 10, true), cs = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), o = d.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
    files[name] = async () => {
      const s = o + 30 + d.getUint16(o + 26, true) + d.getUint16(o + 28, true), raw = new Blob([u.subarray(s, s + cs)]);
      return m === 0 ? raw : new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
    };
    p += 46 + nl + xl + cl;
  }
  return files;
}
const kid = (n, name) => n && [...n.children].find(c => c.localName === name);
const attr = (n, name) => n && [...n.attributes].find(a => a.localName === name)?.value;
const on = n => !!n && !/^(0|false|none)$/.test(attr(n, 'val') || '1');

async function fromDocx(buf) {
  const z = await unzip(buf);
  if (!z['word/document.xml']) throw new Error('El archivo no es un Word (.docx) válido');
  const xml = async f => z[f] ? new DOMParser().parseFromString(await (await z[f]()).text(), 'text/xml') : null;
  const doc = await xml('word/document.xml'), rels = await xml('word/_rels/document.xml.rels'), num = await xml('word/numbering.xml');
  const rel = {}; if (rels) for (const r of rels.getElementsByTagName('Relationship')) rel[r.getAttribute('Id')] = r.getAttribute('Target');
  const absn = {}, sym = {};
  if (num) {
    for (const a of num.getElementsByTagNameNS('*', 'abstractNum')) { const l = {}; for (const v of a.children) if (v.localName === 'lvl') l[attr(v, 'ilvl')] = { t: attr(kid(v, 'lvlText'), 'val') || '', f: attr(kid(v, 'numFmt'), 'val') }; absn[attr(a, 'abstractNumId')] = l; }
    for (const a of num.getElementsByTagNameNS('*', 'num')) sym[attr(a, 'numId')] = absn[attr(kid(a, 'abstractNumId'), 'val')];
  }
  const out = [];
  for (const p of doc.getElementsByTagNameNS('*', 'p')) {
    if (p.namespaceURI.indexOf('wordprocessingml') < 0 || p.closest('Fallback')) continue;
    const pr = kid(p, 'pPr'), style = attr(kid(pr, 'pStyle'), 'val') || ''; let text = '', imgs = [], bold = 0, strike = 0, runs = 0;
    const walk = n => { for (const c of n.children) {
      const l = c.localName;
      if (l === 'pPr' || l === 'del' || l === 'Fallback' || l === 'p') continue;
      if (l === 'r') { const rp = kid(c, 'rPr'); if ([...c.children].some(x => x.localName === 't' && x.textContent.trim())) { runs++; if (on(kid(rp, 'b'))) bold++; if (on(kid(rp, 'strike')) ) strike++; } walk(c); }
      else if (l === 't') text += c.textContent;
      else if (l === 'tab') text += '\t';
      else if (l === 'br' || l === 'cr') text += attr(c, 'type') === 'page' ? '' : '\n';
      else if (l === 'noBreakHyphen') text += '-';
      else if (l === 'blip') { const f = rel[attr(c, 'embed')]; if (f) imgs.push(f.startsWith('/') ? f.slice(1) : 'word/' + f); }
      else walk(c);
    } };
    walk(p);
    const np = kid(pr, 'numPr'); let pre = '';
    if (np && attr(kid(np, 'numId'), 'val') !== '0') {
      const lv = sym[attr(kid(np, 'numId'), 'val')]?.[attr(kid(np, 'ilvl'), 'val') || 0];
      pre = lv && /[☐❏□◻▢☑☒✓✔]/.test(lv.t) ? (/[☑☒✓✔]/.test(lv.t) || (runs && strike === runs) ? '[x] ' : '[ ] ') : '- ';
    }
    const photos = []; for (const f of imgs) if (z[f]) photos.push(await z[f]());
    const lines = text.split('\n');
    lines.forEach((t, i) => out.push({ t: t.replace(/\u00a0/g, ' ').trimEnd(), pre: i ? '' : pre, h: /^(heading|t[ií]tulo|title|ttulo)/i.test(style) || (runs > 0 && bold === runs), photos: i === lines.length - 1 ? photos : [] }));
  }
  return out;
}
const fromText = s => s.replace(/^\ufeff/, '').split(/\r\n|\r|\n/).map(t => ({ t: t.replace(/\u00a0/g, ' ').trimEnd(), pre: '', h: false, photos: [] }));
function fromHtml(s) {
  const d = new DOMParser().parseFromString(s, 'text/html'); d.querySelectorAll('script,style,head').forEach(n => n.remove());
  const out = []; let cur = '';
  const flush = (h, pre = '') => { out.push({ t: cur.replace(/[ \t\n\u00a0]+/g, ' ').trim(), pre, h, photos: [] }); cur = ''; };
  const walk = n => { for (const c of n.childNodes) {
    if (c.nodeType === 3) cur += c.data; else if (c.nodeType === 1) {
      const T = c.tagName;
      if (T === 'BR') flush(false); else if (/^(P|DIV|H[1-6]|LI|TR|BLOCKQUOTE)$/.test(T)) { if (cur.trim()) flush(false); cur = ''; walk(c); if (cur.trim() || T === 'P') flush(/^H/.test(T), T === 'LI' ? '- ' : ''); } else walk(c);
    } } };
  walk(d.body); if (cur.trim()) flush(false); return out;
}

/* ---------- Fechas ---------- */
const MES = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|june|july|august|september|october|november|december|may|ene|jan|feb|mar|abr|apr|jun|jul|ago|aug|sept|sep|set|oct|nov|dic|dec';
const MN = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
const DIA = 'domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|sunday|monday|tuesday|wednesday|thursday|friday|saturday|dom|lun|mar|mi[eé]|jue|vie|s[aá]b|sun|mon|tue|wed|thu|fri|sat';
const DN = { dom: 0, sun: 0, lun: 1, mon: 1, mar: 2, tue: 2, mie: 3, wed: 3, jue: 4, thu: 4, vie: 5, fri: 5, sab: 6, sat: 6 };
const W = `(?:(${DIA})(?![\\p{L}])\\.?,?\\s+)?(?:d[ií]a\\s+)?`, Y4 = '((?:19|20)\\d{2})(?!\\d)';
const RX = [
  [new RegExp(`^${W}${Y4}-(\\d{1,2})-(\\d{1,2})(?!\\d)`, 'iu'), m => [m[1], m[4], +m[3], m[2]]],
  [new RegExp(`^${W}(\\d{1,2})(?:ro|°|º)?\\s*(?:de\\s+|[/.-]\\s*|\\s)(${MES})(?![\\p{L}])\\.?(?:\\s*(?:del?\\s+|,\\s*|[/.-]\\s*)?(?:${Y4}|['’/-](\\d{2})(?!\\d)))?`, 'iu'), m => [m[1], m[2], mon(m[3]), m[4] || (m[5] && 2000 + +m[5])]],
  [new RegExp(`^${W}(\\d{1,2})([/.-])(\\d{1,2})\\3((?:19|20)\\d{2}|\\d{2})(?!\\d)`, 'iu'), m => [m[1], m[2], +m[4], +m[5] < 100 ? 2000 + +m[5] : m[5]]],
  [new RegExp(`^${W}(\\d{1,2})/(\\d{1,2})(?![\\d/])`, 'iu'), m => [m[1], m[2], +m[3], null]],
  [new RegExp(`^${W}(${MES})(?![\\p{L}])\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(?:,?\\s+(?:de\\s+)?${Y4})?`, 'iu'), m => [m[1], m[3], mon(m[2]), m[4]]]
];
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mon = s => MN[plain(s).slice(0, 3)];
const pad = n => String(n).padStart(2, '0');
const okDay = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= new Date(y || 2024, m, 0).getDate();
const wdOf = (y, m, d) => new Date(y, m - 1, d).getDay();

function dateAt(line, head, ctx) {
  const s = line.replace(/^[^\p{L}\p{N}]+/u, ''); let hit;
  for (const [rx, f] of RX) {
    const m = rx.exec(s); if (!m) continue;
    let [w, d, mo, y] = f(m); d = +d; y = y ? +y : null;
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    if (!okDay(y, mo, d)) continue;
    hit = { w: w ? DN[plain(w).slice(0, 3)] : null, d, mo, y, len: m[0].length }; break;
  }
  if (!hit && ctx.mo) { const m = new RegExp(`^(${DIA})(?![\\p{L}])\\.?,?\\s+(\\d{1,2})(?!\\d)`, 'iu').exec(s); if (m && okDay(ctx.y, ctx.mo, +m[2])) hit = { w: DN[plain(m[1]).slice(0, 3)], d: +m[2], mo: ctx.mo, y: ctx.y, len: m[0].length }; }
  if (!hit) return null;
  let rest = s.slice(hit.len), time = '';
  const t = /^[\s,.|()–—-]*(?:a\s+las\s+)?(\d{1,2})[:.](\d{2})\s*(hs?\b\.?|a\.?\s?m\b\.?|p\.?\s?m\b\.?)?/i.exec(rest);
  if (t && +t[1] < 24 && +t[2] < 60) { let h = +t[1]; if (/^p/i.test(t[3] || '') && h < 12) h += 12; if (/^a/i.test(t[3] || '') && h === 12) h = 0; time = pad(h) + ':' + t[2]; rest = rest.slice(t[0].length); }
  const sep = !rest.trim() || time || /^\s*[:\-–—|.,;)\]*]/.test(rest);
  if (!(sep || head || hit.y || hit.w != null)) return null;
  return { ...hit, time, rest: rest.replace(/^[\s:\-–—|.,;)\]*]+/, '').trim() };
}
function context(line) { // "2025", "Diciembre 2026", "Diciembre"
  const m = new RegExp(`^(?:a[nñ]o\\s+)?(?:(${MES})\\.?)?\\s*(?:del?\\s+)?((?:19|20)\\d{2})?\\s*:?$`, 'iu').exec(line.trim());
  return m && (m[1] || m[2]) ? { mo: m[1] ? mon(m[1]) : null, y: m[2] ? +m[2] : null } : null;
}

export function split(paras, today = new Date()) {
  const out = []; let cur = { pre: true, body: [], photos: [] }, ctx = { mo: null, y: null };
  for (const p of paras) {
    const line = p.t.trim();
    const c = line && !p.pre && line.length < 30 ? context(line) : null;
    if (c) { ctx = { mo: c.mo, y: c.y || (c.mo ? ctx.y : null) }; if (ctx.y || p.h) continue; }
    const d = line && p.pre !== '[ ] ' && p.pre !== '[x] ' ? dateAt(line, p.h, ctx) : null;
    if (d) { out.push(cur); if (!d.y && ctx.y && (!ctx.mo || ctx.mo === d.mo)) d.y = ctx.y; cur = { ...d, body: [], photos: [...p.photos], head: line, first: d.rest }; }
    else { cur.body.push(p.pre + p.t); cur.photos.push(...p.photos); }
  }
  out.push(cur);
  // Años que faltan: se toma el más cercano a la entrada vecina (y que coincida el día de la semana, si está escrito).
  const L = out.filter(e => !e.pre), now = today.getTime(), time = (e, y) => new Date(y, e.mo - 1, e.d).getTime();
  const near = (e, ref) => {
    const Y = new Date(ref).getFullYear(); let c = [Y - 1, Y, Y + 1].filter(y => okDay(y, e.mo, e.d) && time(e, y) <= now + 864e5);
    if (!c.length) c = [Y - 1];
    const w = e.w == null ? [] : c.filter(y => wdOf(y, e.mo, e.d) === e.w); if (w.length) c = w;
    return c.sort((a, b) => Math.abs(time(e, a) - ref) - Math.abs(time(e, b) - ref))[0];
  };
  for (const e of L) e.guess = !e.y;
  const a = L.findIndex(e => e.y);
  if (a >= 0) {
    for (let i = a - 1; i >= 0; i--) L[i].y = near(L[i], time(L[i + 1], L[i + 1].y));
    for (let i = a + 1; i < L.length; i++) if (!L[i].y) L[i].y = near(L[i], time(L[i - 1], L[i - 1].y));
  } else if (L.length) {
    // Ningún año en todo el texto: el extremo más nuevo es el último posible antes de hoy.
    const steps = L.slice(1).map((e, i) => Math.sign((((time(e, 2024) - time(L[i], 2024)) / 864e5 + 549) % 366) - 183)), asc = steps.filter(s => s > 0).length >= steps.filter(s => s < 0).length;
    const seq = asc ? [...L].reverse() : L; let ref = now;
    for (const e of seq) { e.y = near(e, ref); if (time(e, e.y) > ref + 40 * 864e5) e.y--; ref = time(e, e.y); }
  }
  // Fecha escrita con el mes o el año equivocado: queda fuera de orden, y con el mes de la entrada vecina encaja justo.
  const asc = L.filter((e, i) => i && time(e, e.y) >= time(L[i - 1], L[i - 1].y)).length >= L.length / 2;
  for (let i = 1; i < L.length - 1; i++) {
    const a = L[asc ? i - 1 : i + 1], b = L[asc ? i + 1 : i - 1], e = L[i], A = time(a, a.y), B = time(b, b.y), t = time(e, e.y);
    if (A > B || (t >= A && t <= B)) continue;
    for (const v of [a, b]) { const n = { ...e, mo: v.mo, y: v.y }; if (okDay(n.y, n.mo, n.d) && time(n, n.y) >= A && time(n, n.y) <= B) { e.mo = n.mo; e.y = n.y; e.fixed = true; break; } }
  }
  const res = [];
  for (const e of out) {
    const body = e.body.join('\n').replace(/^\s*\n+|\s+$/g, '').replace(/\n{3,}/g, '\n\n');
    let title = '', text = body;
    if (e.first) { if (e.first.length <= 60 && body && !/[.!?…]$/.test(e.first)) title = e.first; else text = e.first + (body ? '\n' + body : ''); }
    if (!text.trim() && !title && !e.photos.length) continue;
    res.push({ date: e.pre ? '' : `${e.y}-${pad(e.mo)}-${pad(e.d)}`, time: e.time || '', title, text, photos: e.photos, guess: !!e.guess, fixed: !!e.fixed, head: e.head || '' });
  }
  return res;
}
export async function readFile(file) {
  const buf = await file.arrayBuffer(), u = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
  if (u[0] === 0x50 && u[1] === 0x4b) return split(await fromDocx(buf));
  if (u[0] === 0x25 && u[1] === 0x50) throw new Error('Es un PDF. Bajá el documento como Word (.docx) y elegí ese archivo');
  const s = new TextDecoder().decode(buf);
  return split(/^\s*(<!doctype|<html|<meta)/i.test(s) ? fromHtml(s) : fromText(s));
}
export const readText = s => split(fromText(s));

/* ---------- Pendientes escritos dentro del diario ---------- */
export const same = s => plain(s).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9ñ]+/g, ' ').trim();
export function todos(text) { // "Pendientes casa:" y los renglones "- ..." que siguen, o "Pendientes: a, b, c"
  const out = []; let cur = null;
  for (const raw of text.split('\n')) {
    const l = raw.trim(), h = /^(?:temas\s+|cosas\s+)?(pendientes?|tareas|por hacer)\b\s*(?:de\s+la\s+|del?\s+|en\s+)?([^:]{0,30}):\s*(.*)$/i.exec(l);
    if (h) { cur = { name: ('Pendientes ' + h[2].trim().toLowerCase()).trim(), items: [] }; out.push(cur); if (h[3]) { cur.items = h[3].replace(/\.$/, '').split(/[,.]\s+/).map(t => ({ t: t.trim(), d: false })).filter(x => x.t); cur = null; } continue; }
    const m = cur && /^(?:[-•*]|\d+[).]|\[([ xX])\])\s*(.+)$/.exec(l);
    if (m) cur.items.push({ t: m[2].trim(), d: /x/i.test(m[1] || '') }); else if (l) cur = null;
  }
  return out.filter(b => b.items.length);
}
// Sigue cada lista a lo largo del diario: si la lista continúa y un ítem deja de aparecer, o falta tres veces seguidas, se toma como resuelto ese día.
export function history(entries) {
  const L = new Map();
  for (const e of entries.filter(e => e.date).sort((a, b) => a.date.localeCompare(b.date))) for (const b of todos(e.text)) {
    const l = L.get(b.name) || { name: b.name, items: new Map(), prev: [], n: 0 }, now = new Set(b.items.map(i => same(i.t))); L.set(b.name, l);
    l.n++;
    const kept = l.prev.filter(k => now.has(k)).length;
    if (l.prev.length && kept >= l.prev.length * .4) for (const k of l.prev) if (!now.has(k)) l.items.get(k).done = e.date;
    for (const i of b.items) { const k = same(i.t), o = l.items.get(k); const v = { t: i.t, done: i.d ? e.date : '', seen: l.n }; if (o) Object.assign(o, v); else l.items.set(k, v); }
    for (const o of l.items.values()) if (!o.done && l.n - o.seen >= 3) o.done = e.date;
    l.prev = [...now];
  }
  return [...L.values()].map(l => ({ name: l.name, items: [...l.items.values()] }));
}
/* ---------- Personas: palabras con mayúscula que no arrancan una oración ---------- */
export function names(entries, skip) {
  const c = new Map(), low = new Map();
  for (const e of entries) {
    const seen = new Set();
    for (const m of e.text.matchAll(/(?<![\p{L}\p{N}])\p{L}{3,}(?![\p{L}\p{N}])/gu)) {
      const w = m[0], k = plain(w), mid = /[\p{L}\p{N},;)][ ]$/u.test(e.text.slice(Math.max(0, m.index - 2), m.index));
      if (/^\p{Lu}\p{Ll}+$/u.test(w)) { if (mid) seen.add(w); } else if (w === w.toLowerCase()) low.set(k, (low.get(k) || 0) + 1);
    }
    for (const w of seen) { const k = plain(w), o = c.get(k) || { t: w, n: 0 }; o.n++; c.set(k, o); }
  }
  const mm = new RegExp(`^(?:${MES}|${DIA})$`, 'iu');
  return [...c].filter(([k, o]) => o.n >= 3 && !skip.has(k) && !mm.test(o.t) && (low.get(k) || 0) < o.n).map(x => x[1]).sort((a, b) => b.n - a.n).slice(0, 24);
}
