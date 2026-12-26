import { LINEA, LLENO } from './iconos.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const num = n => n.toLocaleString('es-AR'), dec1 = n => n.toFixed(1).replace('.', ',');
export const pl = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`;
export const vibra = p => { try { navigator.vibrate?.(p); } catch { } };
export const espera = ms => new Promise(r => setTimeout(r, ms));
// Normaliza sin cambiar el largo, para poder resaltar sobre el texto original
export const norm = s => String(s).replace(/[\u00C0-\u024F]/g, c => c.normalize('NFD')[0]).toLowerCase();
export const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

/* ---------- fechas ---------- */
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hoy = () => ymd(new Date()), ahora = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
export const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const mas = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dif = (a, b) => Math.round((D(b) - D(a)) / 864e5);
export const lunes = d => mas(d, -((D(d).getDay() + 6) % 7));
export const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const dSem = s => DIA[D(s).getDay()];
export const fDia = s => { const d = D(s); return `${d.getDate()} de ${MES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''}`; };
export const fLarga = s => `${cap(dSem(s))} ${fDia(s)}`;
export const fCorta = s => { const d = D(s); return `${d.getDate()} ${MES[d.getMonth()].slice(0, 3)}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };
export const fMes = k => { const y = +k.slice(0, 4); return cap(MES[+k.slice(5, 7) - 1]) + (y !== new Date().getFullYear() ? ' ' + y : ''); };
export const fRel = s => { const n = dif(s, hoy()); return n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : n === -1 ? 'Mañana' : n > 1 && n < 7 ? cap(dSem(s)) : fCorta(s); };
export const hace = ts => { const m = Math.round((Date.now() - ts) / 6e4); return m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : ymd(new Date(ts)) === hoy() ? `hoy a las ${pad(new Date(ts).getHours())}:${pad(new Date(ts).getMinutes())}` : ymd(new Date(ts)) === mas(hoy(), -1) ? 'ayer' : `el ${fCorta(ymd(new Date(ts)))}`; };
export const momento = (fecha, hora) => new Date(`${fecha}T${hora || '12:00'}:00`);

/* ---------- íconos ---------- */
export const ico = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 256 256" aria-hidden="true">${LINEA[n] || ''}</svg>`;
export const lleno = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 256 256" aria-hidden="true">${LLENO[n] || LINEA[n] || ''}</svg>`;

/* ---------- ánimo como clima ---------- */
export const ANIMO = ['', 'Tormenta', 'Nublado', 'Variable', 'Despejado', 'Radiante'];
export const SENTIR = ['', 'Muy mal', 'Mal', 'Normal', 'Bien', 'Muy bien'];
const CL = ['', 'cloud-lightning', 'cloud', 'cloud-sun', 'sun-dim', 'sun'];
export const clima = (m, c = '') => m ? `<span class="cl a${m} ${c}" role="img" aria-label="${SENTIR[m]}">${lleno(CL[m])}</span>` : '';
