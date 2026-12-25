// Simulación del negocio de NEXUS CAOS a 24 meses (Monte Carlo), con el modelo de la 3.0: gratis con un anuncio por nivel
// (tope de 100 por jugador), desbloqueo de 3 USD, cosméticos sueltos, donaciones, y la versión de pago en computador.
//   node tools/simular-lanzamiento.js [corridas] [--json]
// Son ESTIMACIONES para comparar caminos, no una promesa. Los supuestos se explican en docs/NEGOCIO.md.
// Los anuncios por jugador no se inventan: salen de cuántas partidas juega y de la curva real de niveles (src/progreso.js).
'use strict';
const PR = require('../src/progreso.js');
const CORRIDAS = +process.argv[2] || 2000, MESES = 24;
function prng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = prng(300), U = ([a, b]) => a + (b - a) * r(), normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
const XP = +(process.env.XP || 24); // experiencia media por partida, contando lo que dan los capítulos
const SUMA = []; { let s = 0; for (let n = 0; n < PR.TOPE; n++) { s += PR.cuesta(n); SUMA.push(s); } }
const nivelCon = partidas => { let n = 0; const xp = partidas * XP; while (n < PR.TOPE && SUMA[n] <= xp) n++; return n; };
// Anuncios promedio por persona que instala: la mayoría juega poco y unos pocos juegan muchísimo (lognormal)
function anunciosPorPersona(mediana, sigma) { let s = 0; const N = 600; for (let i = 0; i < N; i++) s += nivelCon(mediana * Math.exp(sigma * normal())); return s / N; }
const ESC = {
  pesimista: { movil: [250, 700], partidas: [4, 7], sigma: 1.35, relleno: [.7, .85], ecpm: [1.2, 2.5], completo: [.002, .005], cosm: [.001, .004], dona: [.0001, .0004], steam: [6, 25], otras: [.1, .25], promo: 0, viral: [0, .03] },
  base: { movil: [1500, 4000], partidas: [7, 13], sigma: 1.45, relleno: [.75, .9], ecpm: [2, 4.5], completo: [.006, .014], cosm: [.004, .01], dona: [.0003, .001], steam: [50, 170], otras: [.15, .35], promo: 100, viral: [.03, .1] },
  optimista: { movil: [8000, 20000], partidas: [11, 20], sigma: 1.5, relleno: [.8, .95], ecpm: [3.5, 8], completo: [.012, .025], cosm: [.008, .02], dona: [.0006, .002], steam: [350, 1200], otras: [.2, .4], promo: 300, viral: [.08, .18] }
};
const PRECIO = 3, TICKET = .75, DONA = 3, CEL = .15, STEAM = .30, OTRAS = .10, REGIONAL = .72, DEVOL = .08; // comisiones y descuento medio por país
// Calendario (meses desde que se abre la web): Play en el 3, Steam en el 6, Epic y Microsoft en el 8, iPhone en el 9
const INI = { play: 3, steam: 6, otras: 8, ios: 9 };
function corrida(e) {
  const m0 = U(e.movil), ads = anunciosPorPersona(U(e.partidas), e.sigma), rell = U(e.relleno), ecpm = U(e.ecpm), comp = U(e.completo), cosm = U(e.cosm), dona = U(e.dona), st = U(e.steam), otras = U(e.otras), viral = U(e.viral);
  let jug = 0, iA = 0, iC = 0, iS = 0, iD = 0, iP = 0, cop = 0, costos = 300, base = 0; const mes = [];
  for (let m = 1; m <= MESES; m++) {
    const web = m0 * .5 * (1 + viral * 2) * Math.pow(.985, m - 1), estreno = i => m === i ? 1.8 : m === i + 1 ? 1.3 : Math.pow(.975, Math.max(0, m - i - 1));
    const play = m >= INI.play ? m0 * estreno(INI.play) + base * viral * .1 : 0, ios = m >= INI.ios ? m0 * .22 * estreno(INI.ios) : 0, cel = play + ios;
    base = base * .82 + cel; jug += web + cel;
    const eIos = play + ios ? (play + ios * 2) / cel : 1; // en iPhone el anuncio paga alrededor del doble
    const a = cel * (1 - comp) * ads * rell * ecpm * (cel ? eIos : 0) / 1000, c = cel * comp * PRECIO * REGIONAL * (1 - CEL), s = cel * cosm * 1.6 * TICKET * (1 - CEL), d = (web * .92 + cel * (1 - CEL)) * dona * DONA;
    const uS = m >= INI.steam ? st * (m === INI.steam ? 4 : m === INI.steam + 1 ? 1.8 : 1) * Math.pow(.98, m - INI.steam) : 0, uO = m >= INI.otras ? st * otras : 0, p = (uS * (1 - STEAM) + uO * (1 - OTRAS)) * PRECIO * REGIONAL * (1 - DEVOL);
    cop += uS + uO; iA += a; iC += c; iS += s; iD += d; iP += p; mes.push(a + c + s + d + p);
    costos += e.promo + 5 + (m === 2 ? 25 : 0) + (m === 5 ? 100 : 0) + (m === 7 ? 100 : 0) + (m === 8 || m === 20 ? 99 : 0);
  }
  const ing = mes.reduce((x, y) => x + y, 0);
  return { jugadores: jug, anunciosPers: ads, anuncios: iA, completo: iC, cosmeticos: iS, donaciones: iD, computador: iP, copias: cop, ano1: mes.slice(0, 12).reduce((x, y) => x + y, 0), ingresos: ing, costos, neto: ing - costos, mes24: mes[23] };
}
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))], salida = {};
for (const [n, e] of Object.entries(ESC)) { const R = Array.from({ length: CORRIDAS }, () => corrida(e)); salida[n] = {}; Object.keys(R[0]).forEach(k => { const c = R.map(x => x[k]).sort((a, b) => a - b); salida[n][k] = [.1, .5, .9].map(p => pct(c, p)); }); }
if (process.argv.includes('--json')) { console.log(JSON.stringify(salida)); process.exit(0); }
const f = x => x < 100 ? x.toFixed(1).replace('.', ',') : Math.round(x).toLocaleString('es-CO');
console.log('USD en 24 meses · P10 / P50 / P90 · ' + CORRIDAS + ' corridas por escenario');
for (const [n, s] of Object.entries(salida)) { console.log('\n' + n.toUpperCase()); Object.keys(s).forEach(k => console.log('  ' + k.padEnd(13) + s[k].map(f).join(' / '))); }
