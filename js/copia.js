// Copia en Drive. Este archivo lo usan la página y el service worker, por eso no es un módulo.
// Solo mueve datos ya cifrados: acá nunca está la clave del diario.
(function (g) {
  'use strict';
  let dbp;
  const BIN = k => k === 'photo' || k === 'audio';
  const db = () => dbp ||= new Promise((ok, no) => {
    const r = indexedDB.open('diario', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('meta'); r.result.createObjectStore('items', { keyPath: 'id' }); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); };
    r.onerror = () => { dbp = null; no(r.error); };
  });
  const cerrar = async () => { if (dbp) { (await dbp).close(); dbp = null; } };
  // Una transacción sobre uno o varios almacenes: se guarda todo o nada.
  async function tx(st, modo, fn) {
    const d = await db(), L = [].concat(st);
    return new Promise((ok, no) => {
      const t = d.transaction(L, modo); let r;
      t.oncomplete = () => ok(r && typeof r === 'object' && 'readyState' in r ? r.result : r); t.onerror = t.onabort = () => no(t.error || new Error('No se pudo guardar'));
      r = fn(...L.map(s => t.objectStore(s)));
    });
  }
  const lee = k => tx('meta', 'readonly', s => s.get(k)), pone = (k, v) => tx('meta', 'readwrite', s => { s.put(v, k); });
  // Cambia un valor de meta leyendo y escribiendo en la misma transacción
  const cambia = (k, fn) => tx('meta', 'readwrite', s => { const q = s.get(k); q.onsuccess = () => { const v = fn(q.result); v === undefined ? s.delete(k) : s.put(v, k); }; });
  const marca = (meta, ids) => { const q = meta.get('cambios'), t = Date.now(); q.onsuccess = () => { const c = q.result || {}; for (const i of ids) c[i] = t; meta.put(c, 'cambios'); }; };

  const b64 = u => { u = new Uint8Array(u.buffer || u, u.byteOffset || 0, u.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const caja = o => { const r = {}; for (const k in o) r[k] = o[k] instanceof Uint8Array ? { $: b64(o[k]) } : o[k]; return r; };
  const abre = o => { const r = {}; for (const k in o) r[k] = o[k] && o[k].$ !== undefined ? unb64(o[k].$) : o[k]; return r; };
  // Primera línea de la copia: con la contraseña (o el código) se abre todo lo demás. La huella no sale del teléfono.
  const cabecera = v => JSON.stringify({ app: 'mi-diario', v: 2, id: v.id, fecha: new Date().toISOString(), pwAt: v.pwAt, sello: v.sello && caja(v.sello), pw: caja(v.pw), rec: caja(v.rec) });
  const linea = r => JSON.stringify(caja({ id: r.id, k: r.k, iv: r.iv, ct: r.ct }));
  const cursor = (fn) => tx('items', 'readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const q = c.result; if (q) { fn(q.value); q.continue(); } }; });

  async function pedir(d, cuerpo, ms = 90000) {
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), ms); let r, x;
    try { r = await fetch(d.url, { method: 'POST', body: JSON.stringify({ ...cuerpo, token: d.token }), credentials: 'omit', signal: ab.signal }); x = await r.text(); }
    catch (e) { const er = new Error(ab.signal.aborted ? 'Google tardó demasiado en responder' : 'Sin conexión'); er.red = true; throw er; } finally { clearTimeout(t); }
    try { x = JSON.parse(x); } catch { const er = new Error('Google no respondió bien (' + r.status + ')'); er.red = r.status >= 500 || r.status === 429; throw er; }
    if (!x.ok && !x.conflicto) { const er = new Error(x.error || 'Google rechazó la copia'); er.cod = x.cod; throw er; }
    return x;
  }

  // Sube lo que cambió. Devuelve {nada}, {ok} o {conflicto} (otro equipo escribió antes: hay que unir con el diario abierto).
  async function subir(op = {}) {
    const d = await lee('drive'), v = await lee('vault'); if (!d || !v || !v.id) return { nada: 1 };
    const cam = await lee('cambios') || {}, ids = Object.keys(cam); if (!ids.length && d.rev && !op.forzar) return { nada: 1 };
    const texto = [cabecera(v)], fotos = []; let n = 0;
    await cursor(r => { if (BIN(r.k)) { if (!(d.fotos || {})[r.id]) fotos.push(r.id); } else { texto.push(linea(r)); if (r.k === 'entry') n++; } });
    const solo = ids.length && ids.every(i => fotos.includes(i)) && d.rev;
    if (!solo) {
      const x = await pedir(d, { a: 'guardar', v: v.id, base: d.rev || 0, texto: texto.join('\n') + '\n', n, ult: await lee('ultima') || '' });
      if (x.conflicto) return { conflicto: x.rev };
      await cambia('drive', q => q && ({ ...q, rev: x.rev, at: Date.now(), error: '', nombre: x.nombre || q.nombre }));
      await cambia('cambios', q => { const c = { ...q }; for (const i of ids) if (c[i] === cam[i] && !fotos.includes(i)) delete c[i]; return c; });
    }
    // Fotos y audios: cada uno sube una sola vez, de a tandas
    let tanda = [], tam = 0, hechas = 0;
    const manda = async () => {
      if (!tanda.length) return; const L = tanda; tanda = []; tam = 0;
      await pedir(d, { a: 'fotos', v: v.id, ids: L.map(x => x[0]), texto: L.map(x => x[1]).join('\n') + '\n' }, 180000); hechas += L.length;
      await cambia('drive', q => q && ({ ...q, at: Date.now(), fotos: { ...q.fotos, ...Object.fromEntries(L.map(x => [x[0], 1])) } })); await cambia('cambios', q => { const c = { ...q }; for (const [i] of L) delete c[i]; return c; });
    };
    for (const id of fotos) { const r = await tx('items', 'readonly', s => s.get(id)); if (!r) continue; const l = linea(r); if (tam + l.length > 4e6) await manda(); tanda.push([id, l]); tam += l.length; }
    await manda(); return { ok: 1, n, fotos: hechas };
  }
  const conCandado = fn => g.navigator.locks ? g.navigator.locks.request('diario-copia', fn) : fn();
  g.Copia = { db, cerrar, tx, lee, pone, cambia, marca, BIN, b64, unb64, caja, abre, cabecera, linea, pedir, subir: op => conCandado(() => subir(op)) };
})(self);
