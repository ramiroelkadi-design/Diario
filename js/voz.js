// Dictado (el texto lo reconoce el navegador) y notas de voz (se graban y se cifran acá).
import { cap } from './util.js';

const R = window.SpeechRecognition || window.webkitSpeechRecognition;
export const hayDictado = !!R, hayGrabador = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
let rec = null, fin = 0;
export const dictando = () => !!rec;
// Órdenes habladas que no se confunden con palabras comunes
const ORDEN = [[/\s*\b(?:punto y aparte|nuevo párrafo)\b[.,]?\s*/gi, '.\n\n'], [/\s*\b(?:nueva línea|nuevo renglón)\b[.,]?\s*/gi, '\n'], [/\s*\bpunto y seguido\b[.,]?\s*/gi, '. '], [/\s*\bdos puntos\b\s*/gi, ': '], [/\s*\b(?:abrir|abre) (?:signo de )?pregunta\b\s*/gi, ' ¿'], [/\s*\b(?:cerrar|cierra|signo de) (?:signo de )?pregunta\b\s*/gi, '? ']];
export function acomodar(antes, dicho, pausa) {
  let s = dicho.trim(); for (const [a, b] of ORDEN) s = s.replace(a, b); s = s.replace(/^\s*\.\n/, '.\n').replace(/([.?]\s+|\n)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()).replace(/^ +/, '');
  const lim = antes.replace(/[ \t]+$/, ''), corte = !lim || /[.!?…\n]$/.test(lim); if (!s) return '';
  if (/^[.,:?]/.test(s)) return s; if (corte) return (lim && !/\n$/.test(antes) && !/\s$/.test(antes) ? ' ' : '') + cap(s);
  if (pausa && /[\p{L}\p{N}"»)]$/u.test(lim)) return '. ' + cap(s); return (/\s$/.test(antes) ? '' : ' ') + s; // una pausa larga cierra la oración
}
export function dictar({ alTexto, alParcial, alEstado, alError }) {
  const r = rec = new R(); r.lang = 'es-AR'; r.continuous = false; r.interimResults = true; let habla = 0, pend = '', ya = false; fin = 0;
  const firme = t => { pend = ''; ya = true; if (t.trim()) alTexto(t, fin && (habla || Date.now()) - fin > 1600); fin = Date.now(); habla = 0; };
  r.onstart = () => { ya = false; }; r.onspeechstart = () => { habla = Date.now(); };
  // En Android los parciales llegan marcados como finales, con confianza 0
  r.onresult = ev => { if (ya) return; let p = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal && x[0].confidence > 0) { firme(x[0].transcript); p = ''; break; } p += x[0].transcript; } if (!ya) pend = p; alParcial?.(p.trim()); };
  r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { parar(); alError('Falta el permiso del micrófono. Activalo en los permisos del sitio.'); } else if (e.error === 'network') { parar(); alError('El dictado necesita internet.'); } else if (e.error === 'audio-capture') { parar(); alError('No encontré un micrófono.'); } };
  r.onend = () => { if (pend) firme(pend); if (rec === r) try { r.start(); } catch { parar(); } };
  const parar = () => { if (rec === r) rec = null; r.onend = r.onresult = null; if (pend) firme(pend); try { r.stop(); } catch { } alParcial?.(''); alEstado?.(false); };
  r.start(); alEstado?.(true); r.parar = parar; return parar;
}
export const callar = () => { if (rec) rec.parar(); };

/* ---------- notas de voz ---------- */
export async function grabar(alNivel) {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }), tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  const m = new MediaRecorder(st, { mimeType: tipo, audioBitsPerSecond: 28000 }), L = [], t0 = Date.now(); m.ondataavailable = e => e.data.size && L.push(e.data); m.start(1000);
  let ctx, raf; try { ctx = new AudioContext(); const a = ctx.createAnalyser(), b = new Uint8Array(a.fftSize = 512); ctx.createMediaStreamSource(st).connect(a); const mira = () => { a.getByteTimeDomainData(b); let s = 0; for (const x of b) s += (x - 128) ** 2; alNivel(Math.min(1, Math.sqrt(s / b.length) / 34), (Date.now() - t0) / 1000); raf = requestAnimationFrame(mira); }; mira(); } catch { }
  const suelta = () => { cancelAnimationFrame(raf); ctx?.close(); st.getTracks().forEach(t => t.stop()); };
  return { parar: () => new Promise(ok => { m.onstop = () => { suelta(); ok({ blob: new Blob(L, { type: tipo.split(';')[0] }), tipo: tipo.split(';')[0], s: Math.max(1, Math.round((Date.now() - t0) / 1000)) }); }; m.stop(); }), tirar: () => { m.onstop = null; try { m.stop(); } catch { } suelta(); } };
}
