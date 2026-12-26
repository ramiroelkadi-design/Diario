// Aviso diario en el celular. Lo manda el script de Google a la hora elegida, solo si ese día todavía no escribiste.
import * as V from './boveda.js';
import { conexion } from './drive.js';
const C = self.Copia;
export const hayAvisos = () => 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
export const aviso_ = () => V.getMeta('aviso');
const bytes = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); };
export async function activar(op) {
  const d = await conexion(); if (!d) throw new Error('Primero conectá tu Drive'); if (!hayAvisos()) throw new Error('Este navegador no tiene avisos');
  if (await Notification.requestPermission() !== 'granted') throw new Error('Falta el permiso de notificaciones. Activalo en los permisos del sitio.');
  const reg = await navigator.serviceWorker.ready, k = bytes((await C.pedir(d, { a: 'clave' })).clave); let sub = await reg.pushManager.getSubscription();
  if (sub && sub.options?.applicationServerKey && String(new Uint8Array(sub.options.applicationServerKey)) !== String(k)) { await sub.unsubscribe(); sub = null; }
  sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); const a = await aviso_() || {}, id = a.id || V.uid(), v = await V.vault();
  await C.pedir(d, { a: 'aviso', id, v: v.id, sub: sub.toJSON(), hora: op.hora, hora2: op.hora2 || '', dias: op.dias, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  await V.setMeta('aviso', { id, on: 1, hora: op.hora, hora2: op.hora2 || '', dias: op.dias, momento: op.momento || '' });
}
export async function apagar() { const a = await aviso_(), d = await conexion(); if (a && d) try { await C.pedir(d, { a: 'aviso', id: a.id, sub: null }); } catch { } if (a) await V.setMeta('aviso', { ...a, on: 0 }); }
export const probar = async () => { const a = await aviso_(), d = await conexion(); return C.pedir(d, { a: 'probar', id: a.id }); };
// Si el navegador cambió la dirección del aviso, se vuelve a registrar al abrir
export async function revisar(pend) { try { const a = await aviso_(); if (a?.on && pend && String(a.pend) !== String(pend)) await V.setMeta('aviso', { ...a, pend }); if (!a?.on || Notification.permission !== 'granted') return; const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!s) await activar(a); } catch (e) { console.warn(e); } }
