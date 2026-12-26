// Bóveda: todo lo que se guarda pasa por acá y se escribe cifrado (AES-GCM 256).
// Una clave maestra al azar cifra los datos. Esa clave se guarda "envuelta" por:
//   - la contraseña (PBKDF2-SHA256), - el código de recuperación, - la huella (WebAuthn).
const ITER = 600000;
const enc = new TextEncoder(), dec = new TextDecoder();
export const b64 = u => { u = new Uint8Array(u); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
export const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
export const uid = () => b64(rnd(12)).replace(/[+/]/g, c => c === '+' ? '-' : '_');

/* ---------- IndexedDB ---------- */
let dbp;
function db() {
  return dbp ||= new Promise((ok, no) => {
    const r = indexedDB.open('diario', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('meta'); r.result.createObjectStore('items', { keyPath: 'id' }); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); };
    r.onerror = () => { dbp = null; no(r.error); };
  });
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction(store, mode); const r = fn(t.objectStore(store));
    t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('No se pudo guardar'));
  });
}
export const getMeta = k => tx('meta', 'readonly', s => s.get(k));
export const setMeta = (k, v) => tx('meta', 'readwrite', s => s.put(v, k));
const allRaw = () => tx('items', 'readonly', s => s.getAll());
const rawKeys = () => tx('items', 'readonly', s => s.getAllKeys());
const rawGet = id => tx('items', 'readonly', s => s.get(id));
export const delItem = id => tx('items', 'readwrite', s => s.delete(id));
export async function wipe() {
  const d = await db(); d.close(); dbp = null;
  await new Promise((ok, no) => { const r = indexedDB.deleteDatabase('diario'); r.onsuccess = ok; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('Cerrá las otras pestañas del diario y probá de nuevo')); });
}

/* ---------- Cifrado ---------- */
let K = null; // clave maestra, solo en memoria mientras está abierto
export const isOpen = () => !!K;
export const close = () => { K = null; };
const impMaster = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']);
const impWrap = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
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

export const vault = () => getMeta('vault');
export async function create(pass) {
  const raw = rnd(32), code = newCode();
  const v = { v: 1, pw: await wrapPass(raw, pass, 'pw'), rec: await wrapPass(raw, cleanCode(code), 'rec') };
  await setMeta('vault', v); K = await impMaster(raw); return code;
}
export async function openWithPassword(pass) { const v = await vault(); K = await openPass(v.pw, pass, 'pw'); }
export async function openWithCode(code) { const v = await vault(); K = await openPass(v.rec, cleanCode(code), 'rec'); }
export async function checkPassword(pass) { const v = await vault(); try { await openPass(v.pw, pass, 'pw'); return true; } catch { return false; } }
export async function setPassword(pass) { const v = await vault(); v.pw = await wrapPass(await crypto.subtle.exportKey('raw', K), pass, 'pw'); await setMeta('vault', v); }
export async function renewCode() { const v = await vault(), code = newCode(); v.rec = await wrapPass(await crypto.subtle.exportKey('raw', K), cleanCode(code), 'rec'); await setMeta('vault', v); return code; }

/* ---------- Huella ---------- */
export async function bioAvailable() { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; } }
const prfKey = async out => {
  const k = await crypto.subtle.importKey('raw', out, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: enc.encode('diario-huella') }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};
async function assertBio(credId, salt, signal) {
  const c = await navigator.credentials.get({ signal, publicKey: { challenge: rnd(32), timeout: 60000, userVerification: 'required', allowCredentials: [{ type: 'public-key', id: credId, transports: ['internal'] }], extensions: { prf: { eval: { first: salt } } } } });
  // bit 2 de los flags: el teléfono verificó huella / cara / PIN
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
  const ext = c.getClientExtensionResults().prf; const credId = new Uint8Array(c.rawId);
  let out = ext?.results?.first;
  if (!out && ext?.enabled) out = await assertBio(credId, salt);
  const raw = await crypto.subtle.exportKey('raw', K);
  let bio;
  if (out) bio = { mode: 'prf', credId, salt, ...(await seal(await prfKey(out), raw, 'bio')) };
  else { // el teléfono no deriva claves con la huella: clave no exportable guardada en este dispositivo
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    bio = { mode: 'device', credId, salt, key, ...(await seal(key, raw, 'bio')) };
  }
  const v = await vault(); v.bio = bio; await setMeta('vault', v); return bio.mode;
}
export async function disableBio() { const v = await vault(); delete v.bio; await setMeta('vault', v); }
export async function openWithBio(signal) {
  const v = await vault(), b = v.bio, out = await assertBio(b.credId, b.salt, signal);
  if (b.mode === 'prf' && !out) throw new Error('La huella no devolvió la clave. Entrá con la contraseña.');
  K = await impMaster(await unseal(b.mode === 'prf' ? await prfKey(out) : b.key, b, 'bio'));
}

/* ---------- Datos ---------- */
const aad = r => r.k + ':' + r.id;
async function pack(id, k, val) { const bytes = k === 'photo' ? new Uint8Array(await val.arrayBuffer()) : enc.encode(JSON.stringify(val)); return { id, k, ...(await seal(K, bytes, k + ':' + id)) }; }
export async function put(k, obj) { const r = await pack(obj.id, k, obj); await tx('items', 'readwrite', s => s.put(r)); }
export async function putMany(list) { const rs = []; for (const [k, id, v] of list) rs.push(await pack(id, k, v)); await tx('items', 'readwrite', s => { for (const r of rs) s.put(r); }); }
export async function putPhoto(id, blob) { const r = await pack(id, 'photo', blob); await tx('items', 'readwrite', s => s.put(r)); }
export async function getPhoto(id) { const r = await rawGet(id); return r ? new Blob([await unseal(K, r, aad(r))], { type: 'image/jpeg' }) : null; }
export async function loadAll() {
  const out = { entry: [], list: [], phrase: [], day: [], conf: [] }; let bad = 0;
  const d = await db();
  const recs = await new Promise((ok, no) => { // las fotos no se cargan en memoria
    const a = [], c = d.transaction('items').objectStore('items').openCursor();
    c.onsuccess = () => { const cur = c.result; if (!cur) return ok(a); if (cur.value.k !== 'photo') a.push(cur.value); cur.continue(); }; c.onerror = () => no(c.error);
  });
  await Promise.all(recs.map(async r => { try { out[r.k]?.push(JSON.parse(dec.decode(await unseal(K, r, aad(r))))); } catch { bad++; } }));
  return { ...out, bad };
}

/* ---------- Copia de seguridad: una línea por elemento, todo cifrado ---------- */
const box64 = o => { const r = {}; for (const k in o) r[k] = o[k] instanceof Uint8Array ? { $: b64(o[k]) } : o[k]; return r; };
const unbox = o => { const r = {}; for (const k in o) r[k] = o[k] && o[k].$ !== undefined ? unb64(o[k].$) : o[k]; return r; };
export async function exportBackup() {
  const v = await vault(), parts = [JSON.stringify({ app: 'mi-diario', v: 1, fecha: new Date().toISOString(), pw: box64(v.pw), rec: box64(v.rec) }) + '\n'];
  for (const id of await rawKeys()) { const r = await rawGet(id); if (r) parts.push(new Blob([JSON.stringify(box64(r)) + '\n'])); }
  return new Blob(parts, { type: 'text/plain' });
}
async function* lines(file) {
  const rd = file.stream().pipeThrough(new TextDecoderStream()).getReader(); let buf = [];
  for (;;) { const { value, done } = await rd.read(); if (done) break; const p = value.split('\n'); buf.push(p[0]); for (let i = 1; i < p.length; i++) { yield buf.join(''); buf = [p[i]]; } }
  const last = buf.join(''); if (last.trim()) yield last;
}
// Abre una copia con su contraseña (o código). En un teléfono nuevo adopta esa bóveda; si ya hay diario, combina y gana lo más nuevo.
export async function importBackup(file, secret) {
  const it = lines(file); let head;
  try { head = JSON.parse((await it.next()).value); } catch { }
  if (head?.app !== 'mi-diario') throw new Error('Ese archivo no es una copia de Mi diario');
  const pw = unbox(head.pw), rec = unbox(head.rec); let bk;
  try { bk = await openPass(pw, secret, 'pw'); } catch { try { bk = await openPass(rec, cleanCode(secret), 'rec'); } catch { throw new Error('La contraseña no corresponde a esa copia'); } }
  const fresh = !(await vault());
  let n = 0, skipped = 0;
  const mine = new Map(); if (!fresh) { const a = await loadAll(); for (const k of ['entry', 'list', 'phrase', 'day', 'conf']) for (const o of a[k]) mine.set(o.id, o.upd || 0); }
  const have = new Set(fresh ? [] : await rawKeys());
  if (fresh) K = bk;
  for await (const ln of it) {
    if (!ln.trim()) continue;
    let r, plain; try { r = unbox(JSON.parse(ln)); plain = await unseal(bk, r, aad(r)); } catch { skipped++; continue; }
    if (r.k !== 'photo') { const o = JSON.parse(dec.decode(plain)); if (mine.has(o.id) && mine.get(o.id) >= (o.upd || 0)) continue; if (r.k === 'entry') n++; }
    else if (have.has(r.id)) continue;
    const w = fresh ? { id: r.id, k: r.k, iv: r.iv, ct: r.ct } : { id: r.id, k: r.k, ...(await seal(K, plain, aad(r))) };
    await tx('items', 'readwrite', s => s.put(w));
  }
  if (fresh) await setMeta('vault', { v: 1, pw, rec });
  return { n, skipped, fresh };
}
