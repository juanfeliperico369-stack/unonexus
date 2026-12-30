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
// Los cuatro casos y su probabilidad son los de la auditoría independiente del 26-dic-2026 (docs/auditorias/2026-12-26-claude/supuestos.json)
const A = require('../docs/auditorias/2026-12-26-claude/supuestos.json'), ESC = A.casos, PROB = A.probabilidad;
if (process.env.PAGAN) Object.values(ESC).forEach(e => { e.completo = process.env.PAGAN.split('-').map(x => x / 100); }); // PAGAN=1-3: que pague entre 1 y 3 %
const PRECIO = 3, TICKET = .75, DONA = 3, CEL = .15, STEAM = .30, OTRAS = .10, REGIONAL = .72, DEVOL = .08; // comisiones y descuento medio por país
// Dos caminos (meses desde que se abre la web; 99 = no se abre):
//   todas   todo de una vez: Google Play en el 3, Steam en el 6, Epic y Microsoft en el 8, iPhone en el 9, y el registro de la marca
//   pasos   primero Google Play. Lo demás solo se paga si en su primer mes ahí lo instalan 1.500 personas o más
const CAMINOS = {
  todas: { play: 3, steam: 6, otras: 8, ios: 9, marca: 300, puerta: 0 },
  pasos: { play: 3, steam: 8, otras: 11, ios: 14, marca: 300, puerta: 1500 }
};
function corrida(e, camino) {
  const INI = Object.assign({}, CAMINOS[camino]); let abre = !INI.puerta; if (!abre) INI.steam = INI.otras = INI.ios = 99;
  const m0 = U(e.movil), ads = anunciosPorPersona(U(e.partidas), e.sigma), rell = U(e.relleno), ecpm = U(e.ecpm), comp = U(e.completo), cosm = U(e.cosm), dona = U(e.dona), st = U(e.steam), otras = U(e.otras), viral = U(e.viral);
  let jug = 0, iA = 0, iC = 0, iS = 0, iD = 0, iP = 0, cop = 0, costos = abre ? INI.marca : 0, base = 0; const mes = [];
  for (let m = 1; m <= MESES; m++) {
    const web = m0 * .5 * (1 + viral * 2) * Math.pow(.985, m - 1), estreno = i => m === i ? 1.8 : m === i + 1 ? 1.3 : Math.pow(.975, Math.max(0, m - i - 1));
    const play = m >= INI.play ? m0 * estreno(INI.play) + base * viral * .1 : 0, ios = m >= INI.ios ? m0 * .22 * estreno(INI.ios) : 0, cel = play + ios;
    base = base * .82 + cel; jug += web + cel;
    const eIos = play + ios ? (play + ios * 2) / cel : 1; // en iPhone el anuncio paga alrededor del doble
    const a = cel * (1 - comp) * ads * rell * ecpm * (cel ? eIos : 0) / 1000, c = cel * comp * PRECIO * REGIONAL * (1 - CEL), s = cel * cosm * 1.6 * TICKET * (1 - CEL), d = (web * .92 + cel * (1 - CEL)) * dona * DONA;
    const uS = m >= INI.steam ? st * (m === INI.steam ? 4 : m === INI.steam + 1 ? 1.8 : 1) * Math.pow(.98, m - INI.steam) : 0, uO = m >= INI.otras ? st * otras : 0, p = (uS * (1 - STEAM) + uO * (1 - OTRAS)) * PRECIO * REGIONAL * (1 - DEVOL);
    cop += uS + uO; iA += a; iC += c; iS += s; iD += d; iP += p; mes.push(a + c + s + d + p);
    if (!abre && m === INI.play && play >= INI.puerta) { abre = true; const C = CAMINOS[camino]; INI.steam = C.steam; INI.otras = C.otras; INI.ios = C.ios; costos += INI.marca; }
    costos += (abre ? e.promo + 5 : 0) + (m === INI.play - 1 ? 25 : 0) + (m === INI.steam - 1 ? 100 : 0) + (m === INI.otras - 1 ? 100 : 0) + (m === INI.ios - 1 || m === INI.ios + 11 ? 99 : 0);
  }
  const ing = mes.reduce((x, y) => x + y, 0);
  return { jugadores: jug, anunciosPers: ads, anuncios: iA, completo: iC, cosmeticos: iS, donaciones: iD, computador: iP, copias: cop, ano1: mes.slice(0, 12).reduce((x, y) => x + y, 0), ingresos: ing, costos, neto: ing - costos, mes24: mes[23] };
}
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))], salida = {}, res = R => { const o = {}; Object.keys(R[0]).forEach(k => { const c = R.map(x => x[k]).sort((a, b) => a - b); o[k] = [.1, .5, .9].map(p => pct(c, p)); }); o.pierde = R.filter(x => x.neto < 0).length / R.length; return o; };
for (const c of Object.keys(CAMINOS)) { salida[c] = {}; const M = []; for (const [n, e] of Object.entries(ESC)) { const R = Array.from({ length: CORRIDAS }, () => corrida(e, c)); salida[c][n] = res(R); M.push(...R.slice(0, Math.round(PROB[n] * CORRIDAS))); } salida[c].mezcla = res(M); salida[c].mezcla.promedio = M.reduce((s, x) => s + x.neto, 0) / M.length; }
if (process.argv.includes('--json')) { console.log(JSON.stringify(salida)); process.exit(0); }
const f = x => Math.abs(x) < 10 ? x.toFixed(1).replace('.', ',') : Math.round(x).toLocaleString('es-CO');
console.log('USD en 24 meses · P10 / P50 / P90 · ' + CORRIDAS + ' corridas por caso');
for (const c of Object.keys(salida)) { console.log('\n=== ' + c.toUpperCase()); for (const [n, s] of Object.entries(salida[c])) { console.log('\n' + n + (PROB[n] ? ' (' + PROB[n] * 100 + ' %)' : '') + ' · pierde plata en el ' + Math.round(s.pierde * 100) + ' % de las corridas' + (s.promedio ? ' · promedio ' + f(s.promedio) : '')); Object.keys(s).filter(k => Array.isArray(s[k])).forEach(k => console.log('  ' + k.padEnd(13) + s[k].map(f).join(' / '))); } }
