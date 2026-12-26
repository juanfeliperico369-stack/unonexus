// Cuánto pesa la habilidad y cómo se sienten las partidas. Uso: node habilidad.js <juegos> [modo,modo]
// Asiento 0 usa el nivel A (3 = Difícil), los demás el nivel B (1 = al azar). Se rota quién empieza por la semilla.
const path = require('path'), R = path.resolve(__dirname, '../../../../src');
global.window = global; const M = require(R + '/motor.js'); global.Motor = M; const IA = require(R + '/ia.js');
const N = +process.argv[2] || 400, modos = (process.argv[3] || 'clasico,sincaos,familiar,combos,ataque').split(',');
let s = 12345; const rng = () => (s = (s * 48271) % 2147483647) / 2147483647;
function jugar(modo, jugadores, nA, nB, semilla, st) {
  const J = M.crearJuego({ modo, semilla, jugadores: Array.from({ length: jugadores }, (_, i) => ({ nombre: 'J' + i, tipo: 'bot', nivel: i === 0 ? nA : nB })) });
  for (let p = 0; p < 200 && !J.terminado; p++) {
    let turnos = 0, actuo0 = false; const inicia = J.p.turno;
    while (J.p.fase !== 'fin' && turnos < 3000) {
      const t = J.p.turno, acc = M.acciones(J);
      if (J.p.fase === 'turno') { turnos++; st.turnos++; const j = acc.filter(a => a.t === 'jugar'); if (j.length > 1) st.eleccion++; else if (j.length === 1) st.forzada++; else st.cerrado++; }
      if (t === 0) actuo0 = true;
      const a = IA.elegir(J, rng); if (!a || !M.aplicar(J, a).ok) return false;
    }
    if (J.p.fase !== 'fin') { st.infinitas++; return false; }
    const f = J.p.fin; st.partidas++; st.largo.push(turnos);
    if (f.ganador === 0) st.gana0++; if (f.tipo === 'caos') st.caos++; if (f.tipo === 'cierre') st.cierre++;
    if (f.ganador === inicia) st.ganaInicia++; if (!actuo0) st.sinActuar++; if (turnos <= jugadores) st.unaVuelta++; if (turnos === 1) st.primerTurno++;
    if (!J.terminado) M.nuevaPartida(J);
  }
  if (!J.terminado) return false;
  st.juegos++; st.partidasPorJuego.push(J.np); if (J.campeon === 0) st.campeon0++; if (J.campeon < 0) st.sinCampeon++; return true;
}
for (const modo of modos) for (const [jug, nA, nB] of [[2, 3, 1], [4, 3, 1], [4, 2, 1], [4, 2, 2]]) {
  const st = { turnos: 0, eleccion: 0, forzada: 0, cerrado: 0, partidas: 0, gana0: 0, caos: 0, cierre: 0, ganaInicia: 0, sinActuar: 0, unaVuelta: 0, primerTurno: 0, infinitas: 0, juegos: 0, campeon0: 0, sinCampeon: 0, largo: [], partidasPorJuego: [] };
  const n = nA === 3 ? N : N * 3; let intentos = 0;
  for (let k = 0; k < n; k++) { intentos++; jugar(modo, jug, nA, nB, 1000 + k * 7919, st); }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1], pc = (x, d) => (100 * x / d).toFixed(1);
  console.log(JSON.stringify({ modo, jug, A: nA, B: nB, juegos: st.juegos, intentos, campeonA: pc(st.campeon0, st.juegos), justo: pc(1, jug), partidaA: pc(st.gana0, st.partidas), iniciaGana: pc(st.ganaInicia, st.partidas), caos: pc(st.caos, st.partidas), cierre: pc(st.cierre, st.partidas), asiento0SinActuar: pc(st.sinActuar, st.partidas), terminaEnUnaVuelta: pc(st.unaVuelta, st.partidas), terminaTurno1: pc(st.primerTurno, st.partidas), turnosMediana: med(st.largo), partidasPorJuego: med(st.partidasPorJuego), turnosConEleccion: pc(st.eleccion, st.turnos), turnosForzados: pc(st.forzada, st.turnos), turnosSinJugada: pc(st.cerrado, st.turnos), infinitas: st.infinitas }));
}
