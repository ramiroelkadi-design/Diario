/* Mi diario: copia automática en Google Drive y aviso diario.
   Este script corre en la cuenta de Google del dueño del diario. Recibe el diario YA CIFRADO desde la app y lo guarda siempre en
   el mismo archivo. Nunca tiene la clave: acá no se puede leer nada de lo escrito.
   Permisos: solo los archivos que él mismo crea (drive.file) y conectarse a Google para guardarlos y mandar el aviso.
   Nadie puede usarlo sin una llave, y las llaves se dan con un código de un solo uso (función nuevoCodigo). */

var CARPETA = 'Mi diario (copia automática)', APP = 'https://ramiroelkadi-design.github.io/Diario/';
var PR_ = function () { return PropertiesService.getScriptProperties(); };

/* Ejecutar a mano para conectar un equipo por primera vez: el código sale en el registro. Vale 30 días. */
function nuevoCodigo() { var c = darCodigo_(30, 6); console.log('CODIGO ' + c); return c; }

function doGet() { return ContentService.createTextOutput('Mi diario'); }
function doPost(e) {
  var r; try { r = atender_(JSON.parse(e.postData.contents)); } catch (x) { r = { ok: false, error: String(x && x.message || x), cod: x && x.cod || '' }; if (!r.cod) console.error(x && x.stack || x); }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
function falla_(cod, msg) { var e = new Error(msg); e.cod = cod; return e; }

function atender_(p) {
  if (p.a === 'conectar') return conBloqueo_(function () { return conectar_(p); });
  var k = 't_' + huella_(String(p.token || '')), t = p.token ? PR_().getProperty(k) : null; if (!t) throw falla_('token', 'Este equipo no está conectado');
  var f = { estado: estado_, lista: lista_, leer: leer_, guardar: guardar_, fotos: fotos_, tandas: tandas_, leertanda: leerTanda_, documento: documento_, sindocumento: sinDocumento_, invitar: invitar_, olvidar: olvidar_, clave: clave_, aviso: aviso_, probar: probar_ }[p.a];
  if (!f) throw falla_('pedido', 'Pedido desconocido'); return /^(guardar|fotos|documento|aviso|invitar|olvidar)$/.test(p.a) ? conBloqueo_(function () { return f(p, k); }) : f(p, k);
}
function conBloqueo_(fn) { var L = LockService.getScriptLock(); if (!L.tryLock(28000)) throw falla_('ocupado', 'Google está ocupado, se reintenta solo'); try { return fn(); } finally { L.releaseLock(); } }
function jp_(k) { var x = PR_().getProperty(k); return x ? JSON.parse(x) : null; }
function idOk_(v) { if (!/^[\w-]{12,40}$/.test(String(v || ''))) throw falla_('pedido', 'Falta el diario'); return v; }

/* ---------- llaves ---------- */
function huella_(t) { return b64u_(sha_(utf8_(t))); }
function darCodigo_(dias, usos) { var c = b64u_(azar_(15)); PR_().setProperty('c_' + huella_(c), JSON.stringify({ h: Date.now() + dias * 864e5, n: usos })); return c; }
function conectar_(p) {
  var pr = PR_(), m = jp_('fallos') || { n: 0, t: 0 }; if (Date.now() - m.t > 36e5) m = { n: 0, t: Date.now() }; if (m.n >= 40) throw falla_('codigo', 'Demasiados intentos. Probá en una hora.');
  var k = 'c_' + huella_(String(p.codigo || '')), c = jp_(k); if (!c || c.h < Date.now()) { m.n++; pr.setProperty('fallos', JSON.stringify(m)); if (c) pr.deleteProperty(k); throw falla_('codigo', 'Ese enlace ya venció o no es correcto'); }
  c.n--; if (c.n > 0) pr.setProperty(k, JSON.stringify(c)); else pr.deleteProperty(k);
  var t = b64u_(azar_(32)); pr.setProperty('t_' + huella_(t), JSON.stringify({ e: String(p.equipo || '').slice(0, 40), f: Date.now() })); return { ok: true, token: t, diarios: lista_().diarios };
}
function invitar_() { return { ok: true, codigo: darCodigo_(1, 3) }; }
function olvidar_(p, k) { PR_().deleteProperty(k); if (p.id) PR_().deleteProperty('a_' + p.id); return { ok: true }; }

/* ---------- Drive ---------- */
function api_(url, op) {
  op = op || {}; var crudo = op.crudo; delete op.crudo; op.muteHttpExceptions = true; op.headers = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  for (var i = 0; ; i++) {
    var r = UrlFetchApp.fetch(url, op), c = r.getResponseCode(); if ((c === 429 || c >= 500) && i < 3) { Utilities.sleep(800 * Math.pow(2, i)); continue; }
    if (c === 404) return null; if (c >= 300) throw new Error('Drive respondió ' + c + ': ' + r.getContentText().slice(0, 180)); return crudo ? r.getContentText('UTF-8') : JSON.parse(r.getContentText() || '{}');
  }
}
var F_ = 'https://www.googleapis.com/drive/v3/files', U_ = 'https://www.googleapis.com/upload/drive/v3/files/';
function crear_(nombre, tipo, padre) { return api_(F_ + '?fields=id', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ name: nombre, mimeType: tipo, parents: padre ? [padre] : undefined }) }).id; }
/* Reescribe el archivo; si lo borraron o está en la papelera, hace uno nuevo */
function escribir_(id, nombre, texto, tipo, padre, mime) {
  var x = id && api_(U_ + id + '?uploadType=media&fields=id,trashed', { method: 'patch', contentType: tipo + '; charset=utf-8', payload: texto }); if (x && !x.trashed) return id;
  id = crear_(nombre, mime || tipo, padre); api_(U_ + id + '?uploadType=media&fields=id', { method: 'patch', contentType: tipo + '; charset=utf-8', payload: texto }); return id;
}
function bajar_(id) { return api_(F_ + '/' + id + '?alt=media', { crudo: true }); }
function carpeta_(clave, nombre, padre) {
  var id = PR_().getProperty(clave), x = id && api_(F_ + '/' + id + '?fields=id,trashed'); if (x && !x.trashed) return id;
  id = crear_(nombre, 'application/vnd.google-apps.folder', padre); PR_().setProperty(clave, id); return id;
}
var raiz_ = function () { return carpeta_('carpeta', CARPETA); };

function lista_() { var P = PR_().getProperties(), L = []; Object.keys(P).forEach(function (k) { if (k.slice(0, 2) !== 'v_') return; var v = JSON.parse(P[k]); L.push({ v: k.slice(2), rev: v.rev, at: v.at, n: v.n, ult: v.ult, nombre: v.nombre }); }); return { ok: true, diarios: L.sort(function (a, b) { return b.at - a.at; }) }; }
function segm_(v) { var P = PR_().getProperties(), pre = 'f_' + v + '_', L = []; Object.keys(P).forEach(function (k) { if (k.indexOf(pre) === 0) { var s = JSON.parse(P[k]); s.k = +k.slice(pre.length); L.push(s); } }); return L.sort(function (a, b) { return a.k - b.k; }); }
function estado_(p) { var v = jp_('v_' + idOk_(p.v)), ids = []; if (v) segm_(p.v).forEach(function (s) { ids = ids.concat(s.ids); }); return { ok: true, rev: v ? v.rev : 0, at: v ? v.at : 0, fotos: ids }; }
function leer_(p) { var v = jp_('v_' + idOk_(p.v)); if (!v) throw falla_('falta', 'No hay copia de este diario'); var t = bajar_(v.fid); if (t == null) throw falla_('falta', 'El archivo de la copia ya no está en Drive'); return { ok: true, rev: v.rev, at: v.at, texto: t }; }

function guardar_(p) {
  var k = 'v_' + idOk_(p.v), v = jp_(k) || { rev: 0, tam: 0 }, t = String(p.texto || ''); if ((p.base || 0) !== v.rev) return { ok: false, conflicto: true, rev: v.rev };
  if (t.slice(0, 18) !== '{"app":"mi-diario"') throw falla_('pedido', 'La copia llegó mal');
  var pr = PR_(), dir = raiz_(), mes = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM'), otros = Object.keys(pr.getProperties()).filter(function (x) { return x.slice(0, 2) === 'v_' && x !== k; }).length;
  if (!v.nombre) v.nombre = 'Mi diario - copia' + (otros ? ' (' + (otros + 1) + ')' : '') + '.txt';
  /* Antes de pisar: una vez por mes, o si lo nuevo es mucho más chico, queda aparte la versión anterior */
  if (v.fid && (v.mes !== mes || (v.tam > 20000 && t.length < v.tam * 0.6))) { try { api_(F_ + '/' + v.fid + '/copy?fields=id', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ name: v.nombre.replace('.txt', '') + ' hasta ' + Utilities.formatDate(new Date(v.at || Date.now()), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm') + '.txt', parents: [carpeta_('viejas', 'Versiones anteriores', dir)] }) }); } catch (e) { console.warn(e); } }
  v.fid = escribir_(v.fid, v.nombre, t, 'text/plain', dir); v.rev++; v.at = Date.now(); v.tam = t.length; v.n = p.n || 0; v.ult = String(p.ult || '').slice(0, 10); v.mes = mes; pr.setProperty(k, JSON.stringify(v));
  return { ok: true, rev: v.rev, nombre: v.nombre };
}
/* Fotos y audios (cifrados): se van juntando en archivos de hasta 12 MB */
function fotos_(p) {
  var S = segm_(idOk_(p.v)), u = S[S.length - 1], t = String(p.texto || ''), ya = {}; S.forEach(function (s) { s.ids.forEach(function (i) { ya[i] = 1; }); });
  var L = t.split('\n').filter(function (x) { return x && !ya[JSON.parse(x).id]; }); if (!L.length) return { ok: true }; var ids = L.map(function (x) { return JSON.parse(x).id; }); t = L.join('\n') + '\n';
  if (u && u.tam + t.length < 12e6 && u.ids.length < 300) { var a = bajar_(u.fid); if (a != null) { u.fid = escribir_(u.fid, u.nombre, a + t, 'text/plain', raiz_()); u.tam = a.length + t.length; u.ids = u.ids.concat(ids); PR_().setProperty('f_' + p.v + '_' + u.k, JSON.stringify({ fid: u.fid, nombre: u.nombre, tam: u.tam, ids: u.ids })); return { ok: true }; } PR_().deleteProperty('f_' + p.v + '_' + u.k); }
  var n = u ? u.k + 1 : 1, nom = 'Mi diario - fotos ' + n + '.txt', f = escribir_('', nom, t, 'text/plain', raiz_()); PR_().setProperty('f_' + p.v + '_' + n, JSON.stringify({ fid: f, nombre: nom, tam: t.length, ids: ids })); return { ok: true };
}
function tandas_(p) { return { ok: true, tandas: segm_(idOk_(p.v)).map(function (s) { return { n: s.k, ids: s.ids }; }) }; }
function leerTanda_(p) { var s = jp_('f_' + idOk_(p.v) + '_' + (+p.n)); if (!s) throw falla_('falta', 'No está esa tanda de fotos'); return { ok: true, texto: bajar_(s.fid) || '' }; }
/* Versión para leer, sin cifrar: solo si se activó en la app. Siempre el mismo documento */
function documento_(p) { var k = 'd_' + idOk_(p.v), id = escribir_(PR_().getProperty(k), 'Mi diario (para leer)', String(p.html || ''), 'text/html', raiz_(), 'application/vnd.google-apps.document'); PR_().setProperty(k, id); return { ok: true, url: 'https://docs.google.com/document/d/' + id + '/edit' }; }
function sinDocumento_(p) { PR_().deleteProperty('d_' + idOk_(p.v)); return { ok: true }; }

/* ---------- aviso diario ---------- */
function clave_() { return { ok: true, clave: vapid_().p }; }
function aviso_(p) {
  if (!/^[\w-]{8,40}$/.test(String(p.id || ''))) throw falla_('pedido', 'Falta el equipo'); var k = 'a_' + p.id; if (!p.sub) { PR_().deleteProperty(k); return { ok: true }; }
  if (!/^https:\/\//.test(p.sub.endpoint || '') || !/^\d\d:\d\d$/.test(p.hora || '')) throw falla_('pedido', 'Falta la hora'); var a = jp_(k) || {};
  PR_().setProperty(k, JSON.stringify({ sub: p.sub, v: p.v, hora: p.hora, hora2: /^\d\d:\d\d$/.test(p.hora2 || '') ? p.hora2 : '', dias: (p.dias || []).join(''), tz: String(p.tz || 'America/Argentina/Buenos_Aires'), u1: a.u1 || '', u2: a.u2 || '' })); return { ok: true };
}
function probar_(p) { var a = jp_('a_' + p.id); if (!a) throw falla_('falta', 'El aviso no está activado'); var c = UrlFetchApp.fetchAll([pushPedido_(a.sub, JSON.stringify({ k: 'prueba' }), { ttl: 600 })])[0].getResponseCode(); if (c >= 300) throw falla_('aviso', 'El celular no aceptó el aviso (' + c + ')'); return { ok: true }; }
/* La corre un activador cada 10 minutos. Si ese día ya se escribió, no molesta */
function revisarAvisos() {
  var P = PR_().getProperties(), R = [], Q = []; Object.keys(P).forEach(function (k) {
    if (k.slice(0, 2) !== 'a_') return; var a = JSON.parse(P[k]), ah = new Date(), f = Utilities.formatDate(ah, a.tz, 'yyyy-MM-dd'), h = Utilities.formatDate(ah, a.tz, 'HH:mm'), d = Utilities.formatDate(ah, a.tz, 'u'), v = a.v && P['v_' + a.v] ? JSON.parse(P['v_' + a.v]) : {};
    if (a.dias && a.dias.indexOf(d) < 0) return; var min = function (x) { return +x.slice(0, 2) * 60 + +x.slice(3); }, pasa = function (x) { var y = min(h) - min(x); return y >= 0 && y < 75; }, n = 0;
    if (a.u1 !== f && pasa(a.hora)) { n = 1; a.u1 = f; } else if (a.hora2 && a.u2 !== f && pasa(a.hora2)) { n = 2; a.u2 = f; } if (!n) return;
    PR_().setProperty(k, JSON.stringify(a)); if (v.ult === f) return; try { R.push(pushPedido_(a.sub, JSON.stringify({ k: 'diario', n: n }), { ttl: 10800, tema: 'diario' })); Q.push(k); } catch (e) { console.warn(e); }
  });
  if (!R.length) return 0; UrlFetchApp.fetchAll(R).forEach(function (r, i) { var c = r.getResponseCode(); if (c === 404 || c === 410) PR_().deleteProperty(Q[i]); else if (c >= 300) console.warn('Aviso rechazado: ' + c + ' ' + r.getContentText().slice(0, 120)); }); return R.length;
}
