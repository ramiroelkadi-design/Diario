// La pregunta del día: se elige según la hora, el día y lo que venís escribiendo. Todo se calcula en el teléfono.
import { hoy, mas, dif, D, MES, dSem, norm, DIA, fDia } from './util.js';
import { S, vivas, ordenadas, rachas, listas, habito, animoDe, sellada, datos, dia } from './estado.js';

export const PREG = ['¿Qué fue lo mejor de hoy?', '¿Qué te sacó una sonrisa?', '¿Qué te preocupa y cuánto depende de vos?', '¿Con quién hablaste hoy y qué te quedó de esa charla?', '¿Qué aprendiste esta semana?', '¿Qué harías distinto si hoy empezara de nuevo?', '¿De qué estás orgulloso y no se lo contaste a nadie?', 'Contá un detalle chiquito de hoy que no querés olvidarte.', '¿Qué estás postergando? ¿Por qué?', '¿Qué te dio energía y qué te la sacó?', '¿Qué le agradecerías a alguien, si lo tuvieras enfrente?', '¿Cómo está tu cuerpo hoy?', '¿Qué canción, serie o libro te acompaña en estos días?', 'Describí el lugar donde estás ahora mismo.', '¿Qué decisión tenés dando vueltas?', '¿Qué comiste rico últimamente, y con quién?', '¿Qué cosa difícil resolviste bien?', '¿A qué le dirías que no?', '¿Qué cambió en vos en el último año?', '¿Qué conversación te debés?', '¿Qué te hizo reír fuerte?', '¿Qué lugar extrañás?', '¿Qué le contarías a tu yo de hace cinco años?', '¿Qué hiciste hoy solamente porque tenías ganas?', '¿Qué te sorprendió de alguien?', 'Tres cosas buenas de hoy, aunque sean mínimas.', '¿Qué plan te entusiasma?', '¿Cómo sería un domingo perfecto?', '¿Qué hábito te está haciendo bien?', '¿Qué te gustaría recordar de esta época?', '¿Qué te enseñó la última vez que algo salió mal?', '¿En qué momento de hoy te sentiste más vos?', '¿Qué cosa chiquita mejoraría tu mañana?', '¿Qué estás haciendo bien y no te lo reconocés?', '¿Qué idea te viene rondando?', '¿Qué te gustaría crear, aunque sea para vos solo?', '¿Qué ruido podrías sacar de tu día?', '¿Qué te calma cuando estás pasado de vueltas?', '¿Cuál fue la mejor charla del mes?', '¿Qué te diría un amigo que te quiere sobre cómo venís?', '¿Qué dejaste de hacer y te hizo bien?', '¿Qué te falta para dormir tranquilo hoy?', '¿Qué te gustaría que pase antes de fin de mes?'];
const TEMA_OK = { trabajo: 'el trabajo', ejercicio: 'el ejercicio', comida: 'la comida', casa: 'la casa', plata: 'la plata', juegos: 'los juegos', lectura: 'la lectura', salidas: 'las salidas', viajes: 'los viajes', descanso: 'el descanso' };

export function preguntas() {
  const t = hoy(), h = new Date().getHours(), d = D(t), r = rachas(), L = []; const suma = (p, q) => L.push([p, q]);
  const mia = dia(t).q || (!r.hoy && r.ult !== mas(t, -1) && dia(mas(t, -1)).q); if (mia) suma(200, mia);
  if (r.ult && !r.hoy) { const n = dif(r.ult, t); if (n > 3) suma(100, `Pasaron ${n} días. ¿Qué es lo más importante que pasó desde el ${fDia(r.ult)}?`); }
  const ay = animoDe(mas(t, -1)); if (ay && ay <= 2) suma(60, `Ayer fue un día ${ay === 1 ? 'pesado' : 'nublado'}. ¿Cómo amaneció hoy?`); if (ay === 5) suma(48, 'Ayer estuvo radiante. ¿Qué ayudó a que fuera así?');
  if (d.getDate() === 1) suma(58, `Empieza ${MES[d.getMonth()]}. ¿Qué te gustaría que pase este mes?`); if (d.getMonth() === 11 && d.getDate() >= 27) suma(56, 'Se termina el año. ¿Qué te llevás y qué dejás acá?');
  if (h >= 5 && h < 11) { suma(46, '¿Soñaste algo? Contalo antes de que se borre.'); suma(44, '¿Qué haría que hoy sea un buen día?'); suma(38, '¿Cómo te despertaste?'); } else if (h >= 11 && h < 18) { suma(42, '¿Cómo viene el día hasta ahora?'); suma(36, '¿Qué te está ocupando la cabeza?'); } else { suma(46, '¿Qué te llevás de hoy?'); suma(44, '¿Qué fue lo mejor del día?'); suma(38, '¿Qué querés soltar antes de dormir?'); }
  const w = d.getDay(); if (w === 1) suma(50, '¿Qué querés que pase esta semana?'); if (w === 5) suma(43, '¿Qué te dejó la semana?'); if (w === 0 && h >= 16) suma(49, '¿Con qué ánimo cerrás la semana?');
  for (const l of listas('daily')) for (const i of l.items) { const x = habito(i); if (!i.xs && x.n >= 5) { suma(40, `Van ${x.n} días seguidos con «${i.t}». ¿Qué notás?`); break; } }
  const p = listas('once').flatMap(l => l.items).find(i => i.hoy === mas(t, -1)); if (p) suma(47, `Ayer querías ocuparte de «${p.t}». ¿Cómo fue?`);
  const v = vivas().find(e => e.date === mas(t, -30) && !sellada(e)); if (v) { const k = datos(v).tags.find(x => TEMA_OK[norm(x)]); if (k) suma(41, `Hace un mes escribías sobre ${TEMA_OK[norm(k)]}. ¿Cómo viene eso?`); }
  const s = Math.floor(D(t).getTime() / 864e5), gen = PREG.map((q, i) => [30 - ((i * 17 + s * 7) % PREG.length) / 2, q]);
  return [...L, ...gen].sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
// Guías: esqueletos para arrancar. [nombre, para qué sirve, texto]
export const GUIAS = [
  ['Tres líneas', 'Para cuando no hay tiempo', 'Lo mejor de hoy: \n\nLo que me costó: \n\nMañana quiero: \n'],
  ['Un sueño', 'Antes de que se borre', 'Soñé que \n\nMe hizo sentir \n\nPuede venir de \n\n#sueños'],
  ['En tercera persona', 'Mirarte desde afuera, como a un amigo', 'Qué le está pasando: \n\nQué siente y qué necesita: \n\nQué le recomendaría: \n'],
  ['Lo que pasó y lo que imaginé', 'Para bajar la ansiedad por algo que todavía no pasó', 'Qué pasó realmente: \n\nQué me estoy imaginando: \n\nQué depende de mí: \n\nQué puedo soltar: \n'],
  ['Gracias', 'Tres cosas, aunque sean mínimas', 'Hoy agradezco: \n- \n- \n- \n'],
  ['Repaso de la semana', 'Qué mantener y qué ajustar', 'Qué quiero mantener: \n\nQué quiero ajustar: \n\nQué me dio energía y qué me la sacó: \n\nPrioridades: \n[ ] '],
  ['Cierre del mes', 'Lo que quedó y lo que viene', 'Lo más importante del mes: \n\nDe qué estoy orgulloso: \n\nQué aprendí: \n\nPara el mes que viene: \n']
];
export const RETOMAR = 'Lo más importante de estos días: \n\nQué se sostuvo: \n\nCon qué arranco hoy: \n';
