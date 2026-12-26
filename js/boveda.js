// Bóveda: todo lo que se guarda pasa por acá y se escribe cifrado (AES-GCM 256).
// Una clave maestra al azar cifra los datos. Esa clave se guarda "envuelta" por la contraseña (PBKDF2-SHA256),
// por el código de recuperación y, si se activa, por la huella (WebAuthn).
const { tx, lee, pone, marca, BIN, b64, unb64, caja, abre, cabecera, linea } = self.Copia;
export { lee as getMeta, pone as setMeta, b64 };
export const cambiaMeta = self.Copia.cambia;
const ITER = 600000;
const enc = new TextEncoder(), dec = new TextDecoder();
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
export const uid = () => b64(rnd(12)).replace(/[+/]/g, c => c === '+' ? '-' : '_');

export async function wipe() {
  await self.Copia.cerrar();
  await new Promise((ok, no) => { const r = indexedDB.deleteDatabase('diario'); r.onsuccess = ok; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('Cerrá las otras pestañas del diario y probá de nuevo')); });
}

/* ---------- Cifrado ---------- */
let K = null; // clave maestra, solo en memoria mientras está abierto
export const isOpen = () => !!K;
export const close = () => { K = null; };
const impMaster = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']);
const rawK = () => crypto.subtle.exportKey('raw', K);
async function seal(key, bytes, aad) { const iv = rnd(12); return { iv, ct: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, key, bytes)) }; }
const unseal = (key, box, aad) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.iv, additionalData: enc.encode(aad) }, key, box.ct);
async function passKey(pass, salt, iter) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function wrapPass(raw, pass, aad) { const salt = rnd(16); return { salt, iter: ITER, ...(await seal(await passKey(pass, salt, ITER), raw, aad)) }; }
const openPass = async (w, pass, aad) => impMaster(await unseal(await passKey(pass, w.salt, w.iter), w, aad));

const ALF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() { let s = ''; while (s.length < 24) { const b = rnd(1)[0]; if (b < 248) s += ALF[b % 31]; } return s.match(/.{4}/g).join('-'); }
const cleanCode = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const vault = () => lee('vault');
// El sello prueba que las llaves de la copia las escribió alguien con el diario abierto (así otro equipo puede tomar una contraseña nueva)
const huellaLlaves = v => crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify([caja(v.pw), caja(v.rec), v.pwAt || 0])));
// El identificador sale de la clave: es el mismo en todos los equipos que comparten el diario y no revela nada
const idDe = async () => { const r = new Uint8Array(await rawK()), b = new Uint8Array(r.length + 9); b.set(r); b.set(enc.encode('diario-id'), r.length); return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', b)).slice(0, 15)).replace(/[+/]/g, c => c === '+' ? '-' : '_'); };
async function guardaVault(v) { v.v = 1; v.id ||= await idDe(); v.pwAt ||= Date.now(); v.sello = await seal(K, await huellaLlaves(v), 'sello:' + v.id); await tx(['meta'], 'readwrite', m => { m.put(v, 'vault'); marca(m, ['llaves']); }); return v; }
async function selloOk(h) { try { const a = new Uint8Array(await unseal(K, h.sello, 'sello:' + h.id)), b = new Uint8Array(await huellaLlaves(h)); return a.length === b.length && a.every((x, i) => x === b[i]); } catch { return false; } }
// Los diarios creados con la primera versión no tenían identificador ni sello
export async function completar() { const v = await vault(); if (!v.id || !v.sello) await guardaVault(v); }

export async function create(pass) {
  const raw = rnd(32), code = newCode(), v = { pw: await wrapPass(raw, pass, 'pw'), rec: await wrapPass(raw, cleanCode(code), 'rec') };
  K = await impMaster(raw); await guardaVault(v); return code;
}
export async function openWithPassword(pass) { const v = await vault(); K = await openPass(v.pw, pass, 'pw'); }
export async function openWithCode(code) { const v = await vault(); K = await openPass(v.rec, cleanCode(code), 'rec'); }
export async function checkPassword(pass) { const v = await vault(); try { await openPass(v.pw, pass, 'pw'); return true; } catch { return false; } }
export async function setPassword(pass) { const v = await vault(); v.pw = await wrapPass(await rawK(), pass, 'pw'); v.pwAt = Date.now(); await guardaVault(v); }
export async function renewCode() { const v = await vault(), code = newCode(); v.rec = await wrapPass(await rawK(), cleanCode(code), 'rec'); v.pwAt = Date.now(); await guardaVault(v); return code; }

/* ---------- Huella ---------- */
export async function bioAvailable() { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; } }
const prfKey = async out => {
  const k = await crypto.subtle.importKey('raw', out, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: enc.encode('diario-huella') }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};
async function assertBio(credId, salt, signal) {
  const c = await navigator.credentials.get({ signal, publicKey: { challenge: rnd(32), timeout: 60000, userVerification: 'required', allowCredentials: [{ type: 'public-key', id: credId, transports: ['internal'] }], extensions: { prf: { eval: { first: salt } } } } });
  // bit 2 de los flags: el teléfono verificó huella, cara o PIN
  if (!(new Uint8Array(c.response.authenticatorData)[32] & 4)) throw new Error('El teléfono no verificó la huella');
  return c.getClientExtensionResults().prf?.results?.first;
}
export async function enableBio() {
  const salt = rnd(32);
  const c = await navigator.credentials.create({ publicKey: {
    challenge: rnd(32), rp: { name: 'Mi diario' }, user: { id: rnd(16), name: 'Mi diario', displayName: 'Mi diario' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], timeout: 60000,
    authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
    extensions: { prf: { eval: { first: salt } } } } });
  const ext = c.getClientExtensionResults().prf, credId = new Uint8Array(c.rawId);
  let out = ext?.results?.first;
  if (!out && ext?.enabled) out = await assertBio(credId, salt);
  const raw = await rawK(); let bio;
  if (out) bio = { mode: 'prf', credId, salt, ...(await seal(await prfKey(out), raw, 'bio')) };
  else { // el teléfono no deriva claves con la huella: clave no exportable guardada en este dispositivo
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    bio = { mode: 'device', credId, salt, key, ...(await seal(key, raw, 'bio')) };
  }
  await self.Copia.cambia('vault', v => ({ ...v, bio })); return bio.mode;
}
export const disableBio = () => self.Copia.cambia('vault', v => { const n = { ...v }; delete n.bio; return n; });
export async function openWithBio(signal) {
  const v = await vault(), b = v.bio, out = await assertBio(b.credId, b.salt, signal);
  if (b.mode === 'prf' && !out) throw new Error('La huella no devolvió la clave. Entrá con la contraseña.');
  K = await impMaster(await unseal(b.mode === 'prf' ? await prfKey(out) : b.key, b, 'bio'));
}

/* ---------- Datos ---------- */
const aad = r => r.k + ':' + r.id;
async function pack(id, k, val, key = K) { const bytes = BIN(k) ? new Uint8Array(await val.arrayBuffer()) : enc.encode(JSON.stringify(val)); return { id, k, ...(await seal(key, bytes, k + ':' + id)) }; }
const guarda = rs => tx(['items', 'meta'], 'readwrite', (s, m) => { for (const r of rs) s.put(r); marca(m, rs.map(r => r.id)); });
export const put = async (k, obj) => guarda([await pack(obj.id, k, obj)]);
export async function putMany(list) { const rs = []; for (const [k, id, v] of list) rs.push(await pack(id, k, v)); await guarda(rs); }
export const putBin = async (id, k, blob) => guarda([await pack(id, k, blob)]);
export async function getBin(id, tipo = 'image/jpeg') { const r = await tx('items', 'readonly', s => s.get(id)); return r ? new Blob([await unseal(K, r, aad(r))], { type: tipo }) : null; }
export const delItem = id => tx(['items', 'meta'], 'readwrite', (s, m) => { s.delete(id); const q = m.get('cambios'); q.onsuccess = () => { const c = q.result; if (c && c[id]) { delete c[id]; m.put(c, 'cambios'); } }; });
export async function loadAll() {
  const out = { entry: [], list: [], phrase: [], day: [], conf: [] }, recs = []; let bad = 0;
  await tx('items', 'readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const q = c.result; if (q) { if (!BIN(q.value.k)) recs.push(q.value); q.continue(); } }; }); // fotos y audios no se cargan en memoria
  await Promise.all(recs.map(async r => { try { out[r.k]?.push(JSON.parse(dec.decode(await unseal(K, r, aad(r))))); } catch { bad++; } }));
  return { ...out, bad };
}
export const binIds = () => tx('items', 'readonly', s => s.getAllKeys());

/* ---------- Copia: una línea por elemento, todo cifrado ---------- */
export async function exportBackup() {
  const parts = [cabecera(await vault()) + '\n'];
  for (const id of await binIds()) { const r = await tx('items', 'readonly', s => s.get(id)); if (r) parts.push(new Blob([linea(r) + '\n'])); }
  return new Blob(parts, { type: 'text/plain' });
}
async function* lineasDe(file) {
  const rd = file.stream().pipeThrough(new TextDecoderStream()).getReader(); let buf = [];
  for (;;) { const { value, done } = await rd.read(); if (done) break; const p = value.split('\n'); buf.push(p[0]); for (let i = 1; i < p.length; i++) { yield buf.join(''); buf = [p[i]]; } }
  const last = buf.join(''); if (last.trim()) yield last;
}
const leerCabecera = s => { try { const h = JSON.parse(s); if (h.app !== 'mi-diario') return null; h.pw = abre(h.pw); h.rec = abre(h.rec); if (h.sello) h.sello = abre(h.sello); return h; } catch { return null; } };
async function abrirCabecera(h, secreto) {
  try { return await openPass(h.pw, secreto, 'pw'); } catch { } try { return await openPass(h.rec, cleanCode(secreto), 'rec'); } catch { throw Object.assign(new Error('La contraseña no corresponde a esa copia'), { cod: 'clave' }); }
}
// Suma a este diario lo que venga de afuera. Gana lo más nuevo; si acá había cambios sin copiar en la misma entrada, se conservan las dos versiones.
async function unir(it, bk, misma) {
  const propio = await loadAll(), mine = new Map(), kinds = ['entry', 'list', 'phrase', 'day', 'conf'], cam = await lee('cambios') || {}, bins = new Set(await binIds()), r0 = { n: 0, dobles: 0, malos: 0, cambio: 0 };
  for (const k of kinds) for (const o of propio[k]) mine.set(o.id, o);
  let lote = [], nuevos = []; const suelta = async () => { if (!lote.length) return; const L = lote, N = nuevos; lote = []; nuevos = []; await tx(['items', 'meta'], 'readwrite', (s, m) => { for (const r of L) s.put(r); if (N.length) marca(m, N); }); };
  for await (const ln of it) {
    if (!ln.trim()) continue; let r, plain; try { r = abre(JSON.parse(ln)); if (BIN(r.k) && bins.has(r.id)) continue; plain = await unseal(bk, r, aad(r)); } catch { r0.malos++; continue; }
    if (!BIN(r.k)) {
      const o = JSON.parse(dec.decode(plain)), a = mine.get(o.id); if (a && (a.upd || 0) >= (o.upd || 0)) continue;
      if (r.k === 'entry') { if (!a && !o.del) r0.n++; if (a && misma && cam[o.id] && !a.del && !o.del && a.text !== o.text && a.text.trim()) { const c = { ...a, id: uid(), title: (a.title ? a.title + ' ' : '') + '(otra versión)', upd: Date.now() }; lote.push(await pack(c.id, 'entry', c)); nuevos.push(c.id); r0.dobles++; } }
      r0.cambio++;
    }
    lote.push(misma ? { id: r.id, k: r.k, iv: r.iv, ct: r.ct } : { id: r.id, k: r.k, ...(await seal(K, plain, aad(r))) }); if (!misma) nuevos.push(r.id);
    if (lote.length >= 60 || BIN(r.k)) await suelta();
  }
  await suelta(); return r0;
}
// Con el diario abierto, une una copia del mismo diario (viene de otro equipo). No pide contraseña: es la misma clave.
export async function unirMismo(texto) {
  const i = texto.indexOf('\n'), h = leerCabecera(texto.slice(0, i)), v = await vault(); if (!h || h.id !== v.id) throw new Error('La copia de Drive es de otro diario');
  if (h.sello && !(await selloOk(h))) throw new Error('La copia de Drive no coincide con este diario');
  if ((h.pwAt || 0) > (v.pwAt || 0) && h.sello) await self.Copia.cambia('vault', q => ({ ...q, pw: h.pw, rec: h.rec, pwAt: h.pwAt, sello: h.sello }));
  return unir((async function* () { yield* texto.slice(i + 1).split('\n'); })(), K, true);
}
export const unirBinarios = texto => unir((async function* () { yield* texto.split('\n'); })(), K, true);
export const cabeceraDe = async file => leerCabecera((await lineasDe(file).next()).value || '');
// Abre una copia con su contraseña o código. En un equipo nuevo toma esa bóveda; si ya hay diario, combina.
export async function importBackup(file, secreto) {
  const it = lineasDe(file), h = leerCabecera((await it.next()).value || ''); if (!h) throw new Error('Ese archivo no es una copia de Mi diario');
  const v = await vault();
  if (v && K && h.id && h.id === v.id && h.sello && await selloOk(h)) return { ...(await unir(it, K, true)), nuevo: false };
  const bk = await abrirCabecera(h, secreto || '');
  if (v) return { ...(await unir(it, bk, false)), nuevo: false };
  K = bk; const nv = { v: 1, id: h.id, pwAt: h.pwAt, sello: h.sello, pw: h.pw, rec: h.rec };
  try { const r = await unir(it, bk, true); await pone('vault', nv); await completar(); return { ...r, nuevo: true }; } catch (e) { K = null; throw e; }
}
// Pasa este diario a la bóveda de otro (el que ya está en Drive), para que los dos equipos compartan la misma clave.
export async function adoptar(texto, secreto) {
  const i = texto.indexOf('\n'), h = leerCabecera(texto.slice(0, i)); if (!h?.id) throw new Error('No se pudo leer la copia de Drive');
  const bk = await abrirCabecera(h, secreto), viejo = K, recs = await tx('items', 'readonly', s => s.getAll()), nuevos = [];
  for (const r of recs) nuevos.push({ id: r.id, k: r.k, ...(await seal(bk, await unseal(viejo, r, aad(r)), aad(r))) });
  await tx(['items', 'meta'], 'readwrite', (s, m) => { for (const r of nuevos) s.put(r); m.put({ v: 1, id: h.id, pwAt: h.pwAt, sello: h.sello, pw: h.pw, rec: h.rec }, 'vault'); marca(m, nuevos.map(r => r.id)); });
  K = bk; await completar(); return unir((async function* () { yield* texto.slice(i + 1).split('\n'); })(), K, true);
}
