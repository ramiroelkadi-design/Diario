import { $, $$, esc, ico, vibra } from './util.js';

/* ---------- acciones: cualquier elemento con data-a llama a la función del mismo nombre ---------- */
export const A = {};
export const acciones = o => Object.assign(A, o);
let alFallo = () => { };
export function escuchar(fallo) {
  alFallo = fallo;
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tip]'); tip(t);
    const b = e.target.closest('[data-a]'); if (!b || b.disabled || /^(SELECT|INPUT|TEXTAREA)$/.test(b.tagName)) return;
    correr(b.dataset.a, b, e);
  });
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') tip(e.target.closest('[data-tip]')); });
  addEventListener('scroll', () => tip(null), { passive: true, capture: true });
}
export const correr = (n, b, e) => Promise.resolve().then(() => A[n]?.(b, e)).catch(x => { console.error(x); alFallo(x); });

/* ---------- etiqueta flotante de los gráficos ---------- */
export function tip(n) {
  const t = $('#tip'); if (!n || !n.dataset.tip) { t.hidden = true; return; } t.textContent = n.dataset.tip; t.hidden = false;
  const r = n.getBoundingClientRect(), w = t.offsetWidth; t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = Math.max(8, r.top - t.offsetHeight - 8) + 'px';
}

/* ---------- avisos breves ---------- */
let tt;
export function aviso(msg, op = {}) {
  const t = $('#aviso'), ms = op.ms || 4500; t.innerHTML = `${op.ico ? ico(op.ico) : ''}<span>${esc(msg)}</span>${op.deshacer ? '<button>Deshacer</button>' : op.hacer ? `<button>${esc(op.texto)}</button>` : ''}`;
  t.classList.add('ver'); t.onclick = () => t.classList.remove('ver'); const b = $('button', t); if (b) b.onclick = () => { t.classList.remove('ver'); (op.deshacer || op.hacer)(); };
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('ver'), ms);
}
export const sinAviso = () => $('#aviso').classList.remove('ver');

/* ---------- hojas: suben desde abajo ---------- */
const cerrarSuave = (d, v = '') => { if (d.dataset.yendo) return; d.dataset.yendo = 1; d.classList.add('baja'); setTimeout(() => d.close(v), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 190); };
// Devuelve los datos del formulario (con el valor del botón en _) o null si se cierra
export function hoja({ titulo = '', cuerpo = '', ok = 'Aceptar', no = 'Cancelar', peligro, clase = '', alAbrir, fija }) {
  return new Promise(res => {
    const d = document.createElement('dialog'); d.className = 'sh ' + clase;
    d.innerHTML = `<form method="dialog">${fija ? '' : '<div class="asa"></div>'}${titulo ? `<h2>${esc(titulo)}</h2>` : ''}<div class="cu">${cuerpo}</div>${ok || no ? `<div class="pie">${no ? `<button type="button" class="b gris" data-no>${esc(no)}</button>` : ''}${ok ? `<button class="b ${peligro ? 'rojo' : ''}" value="ok">${esc(ok)}</button>` : ''}</div>` : ''}</form>`;
    document.body.append(d); const f = $('form', d);
    d.cerrar = v => cerrarSuave(d, v);
    f.addEventListener('submit', e => { e.preventDefault(); d.datos = Object.fromEntries(new FormData(f)); cerrarSuave(d, e.submitter?.value || 'ok'); });
    d.addEventListener('click', e => { if (e.target.closest('[data-no]') || (e.target === d && !fija)) cerrarSuave(d); });
    d.addEventListener('cancel', e => { e.preventDefault(); if (!fija) cerrarSuave(d); });
    d.addEventListener('close', () => { const v = d.returnValue; d.remove(); res(v ? { ...(d.datos || Object.fromEntries(new FormData(f))), _: v } : null); });
    d.showModal(); if (!fija) arrastrar(d, $('.asa', d)); alAbrir?.(d);
    const a = $('[autofocus]', d); if (a) a.focus(); else if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && !op_teclado(d)) document.activeElement.blur();
  });
}
const op_teclado = d => d.classList.contains('escribe'); // las hojas no abren el teclado solas
function arrastrar(d, asa) {
  let y0 = null, dy = 0; const z = [asa, $('h2', d)].filter(Boolean);
  for (const n of z) { n.style.touchAction = 'none'; n.addEventListener('pointerdown', e => { y0 = e.clientY; n.setPointerCapture(e.pointerId); d.style.transition = 'none'; });
    n.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); d.style.transform = `translateY(${dy}px)`; });
    const fin = () => { if (y0 == null) return; y0 = null; d.style.transition = ''; if (dy > 90) { d.style.setProperty('--dy', dy + 'px'); cerrarSuave(d); } else d.style.transform = ''; dy = 0; }; n.addEventListener('pointerup', fin); n.addEventListener('pointercancel', fin); }
}
// Lista de opciones: [{v, t, d, i, rojo}] y devuelve la elegida
export async function menu(titulo, ops) {
  const r = await hoja({ titulo, ok: '', no: '', clase: 'menu', cuerpo: ops.filter(Boolean).map(o => `<button value="${esc(o.v)}" class="op1 ${o.rojo ? 'rojo' : ''} ${o.sel ? 'sel' : ''}">${o.i ? ico(o.i) : ''}<span>${esc(o.t)}${o.d ? `<small>${esc(o.d)}</small>` : ''}</span>${o.sel ? ico('check') : ''}</button>`).join('') });
  return r?._;
}
export const cerrarHojas = () => $$('dialog').forEach(d => d.remove());
export const tilde = () => vibra(8);

/* ---------- piezas repetidas ---------- */
export const campo = (l, n, at = '', v = '') => `<label class="campo"><span>${l}</span><input name="${n}" value="${esc(v)}" ${at}></label>`;
export const area = (l, n, v = '', at = 'rows="3"') => `<label class="campo"><span>${l}</span><textarea name="${n}" ${at}>${esc(v)}</textarea></label>`;
export const fila = (i, t, d, der = '', at = '') => `<button class="fila" ${at}>${i ? `<span class="fi">${ico(i)}</span>` : ''}<span class="ft">${t}${d ? `<small>${d}</small>` : ''}</span>${der || ico('caret-right', 'fl')}</button>`;
export const llave = (l, on, at = '', d = '') => `<label class="llave"><span>${l}${d ? `<small>${d}</small>` : ''}</span><input type="checkbox" role="switch" ${on ? 'checked' : ''} ${at}><i></i></label>`;
export const segm = (ops, sel, a) => `<div class="segm" role="tablist" style="--n:${ops.length};--i:${Math.max(0, ops.findIndex(o => o[0] === sel))}">${ops.map(o => `<button role="tab" data-a="${a}" data-v="${o[0]}" aria-selected="${o[0] === sel}">${o[1]}</button>`).join('')}</div>`;
