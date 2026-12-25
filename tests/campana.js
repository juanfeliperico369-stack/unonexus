// Campaña «Las cien mezclas»: comprueba que los cien niveles existen, no se repiten y se pueden pasar.
//   node tests/campana.js [intentos por nivel]
// Juega cada nivel un bot que busca la mezcla como lo haría una persona atenta. Mide cuántas veces consigue 1, 2 y 3 estrellas.
'use strict';
const path = require('path'), src = f => path.join(__dirname, '../src', f);
global.Motor = require(src('motor.js')); global.IA = require(src('ia.js')); const M = global.Motor, IA = global.IA, C = require(src('campana.js'));
IA.iteraciones = 6;
const N = +process.argv[2] || 40; let mal = 0; const ok = (c, t) => { if (!c) { mal++; console.log('  ✗ ' + t); } };
const claves = new Set(C.NIVELES.filter(x => x.tipo === 'mezcla').map(x => x.es.slice().sort().join('+')));
ok(C.TOTAL === 100, 'son ' + C.TOTAL + ' niveles'); ok(claves.size === 92, 'mezclas distintas: ' + claves.size); ok(C.NIVELES.filter(x => x.tipo === 'guardian').length === 8, 'ocho guardianes');
C.NIVELES.forEach(x => { if (x.es.length === 3) ok(M.nombreFusion(x.es) !== 'Súper combo', 'sin nombre: ' + x.es); });
let largas = 0; let s = 7; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
// Persona: si puede lanzar la mezcla, la lanza; si no, juega lo que no gasta sus cartas; con la mezcla hecha, juega a ganar
function persona(J, x, pr) {
  const ac = M.acciones(J), mano = J.jug[0].mano, ju = ac.filter(a => a.t === 'jugar'); if (!ju.length || x.tipo === 'guardian' || pr.hecho) return IA.elegir(J, r);
  const es = a => a.ids.map(id => mano.find(c => c.id === id).e), directa = ju.find(a => { const q = es(a); return x.es.length === 1 ? q.indexOf(x.es[0]) >= 0 : q.length === x.es.length && x.es.every(e => q.indexOf(e) >= 0); }); if (directa) return directa;
  const cuenta = {}; mano.forEach(c => { cuenta[c.e] = (cuenta[c.e] || 0) + 1; });
  const gasta = a => es(a).reduce((k, e) => k + (x.es.indexOf(e) >= 0 && cuenta[e] < 2 ? 10 : 0), 0) - a.ids.length * .5;
  return ju.slice().sort((a, b) => gasta(a) - gasta(b))[0];
}
const jugar = (x, V) => {
  const c = [0, 0, 0, 0];
  for (let k = 0; k < V; k++) {
    const J = M.crearJuego({ modo: 'ataque', reto: C.reto(x), dir: 0, semilla: 1 + k * 97 + x.n * 1009, jugadores: [{ nombre: 'Tú', tipo: 'humano', nivel: 2 }].concat(x.rivales.map(n => ({ nombre: n, tipo: 'bot', nivel: x.dif }))) }), pr = C.nuevo(); let q = null;
    for (let z = 0; z < 9; z++) {
      let g = 0; while (J.p.fase !== 'fin' && g++ < 900) { const yo = J.p.turno === 0, a = yo ? persona(J, x, pr) : IA.elegir(J, r), R = M.aplicar(J, a); if (!R.ok) { ok(false, x.n + ': ' + R.error); break; } if (yo) C.anota(x, pr, R.ev); }
      if (k < 3) M.verificar(J).forEach(e => ok(false, x.n + ': ' + e)); if (!J.p.fin) { largas++; q = { listo: true, estrellas: pr.hecho ? 1 : 0 }; break; }
      q = C.cierra(x, pr, J.p.fin.ganador === 0, J.p.fin.ganador < 0, J.terminado); if (q.listo || J.terminado) break; M.nuevaPartida(J);
    }
    for (let e = 1; e <= q.estrellas; e++) c[e]++;
  }
  return { x, p: c.map(v => v / V) };
};
// Con pocas partidas un nivel puede parecer malo por azar: el dudoso se vuelve a medir con 400
const dudoso = q => q.p[1] < .25 || (q.x.dif < 3 && !q.p[3]);
const res = C.NIVELES.map(x => { const q = jugar(x, x.dif === 3 ? Math.ceil(N / 4) : N); return dudoso(q) ? jugar(x, x.dif === 3 ? 60 : 400) : q; });
C.TIERRAS.forEach((T, t) => { const g = res.filter(q => q.x.t === t), m = e => Math.round(100 * g.reduce((a, q) => a + q.p[e], 0) / g.length); console.log('  ' + T[0].padEnd(7) + String(g.length).padStart(3) + ' niveles · ★ ' + m(1) + ' % · ★★ ' + m(2) + ' % · ★★★ ' + m(3) + ' %'); });
res.forEach(q => { ok(q.p[1] >= .2, 'nivel ' + q.x.n + ' (' + q.x.es + ', ' + q.x.regla + ', ' + q.x.jug + 'j) muy difícil: ' + q.p[1]); if (q.x.dif < 3) ok(q.p[3] > 0, 'nivel ' + q.x.n + ' (' + q.x.es + ', ' + q.x.regla + ', ' + q.x.fina + ') sin tres estrellas'); });
ok(largas <= N * 100 * .005, 'partidas que no terminan: ' + largas);
console.log('  partidas de más de 900 turnos: ' + largas);
console.log(mal ? 'FALLÓ ✘ ' + mal : 'OK ✔'); process.exit(mal ? 1 : 0);
