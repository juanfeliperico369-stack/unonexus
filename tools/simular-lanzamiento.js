// Simulación del lanzamiento de NEXUS CAOS a 24 meses (Monte Carlo), con app, PC y cartas físicas, y con costos.
// node tools/simular-lanzamiento.js [corridas]
// Todos los números son ESTIMACIONES de referencia (juegos casuales de cartas, Latinoamérica primero). Sirven para
// comparar caminos, no son una promesa. Explicación y supuestos: docs/REPORTE-ESTADO.md.
'use strict';
const CORRIDAS = +process.argv[2] || 3000;
function prng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = prng(2412);
const U = (a, b) => a + (b - a) * r();
// Rangos [mín, máx] por escenario
const ESC = {
  // Sin dinero para promoción: solo amigos, WhatsApp y Play
  pesimista: { nuevos: [300, 800], viral: [0.03, 0.08], d30: [0.02, 0.035], ecpm: [0.8, 1.6], compra: [0.003, 0.006], pc: [10, 40], cajas: [5, 20], promo: 0, creador: [0, 0.2] },
  // El plan de abajo, ordenado: prueba en mesa, itch.io, Play, videos cortos, preventa pequeña
  base: { nuevos: [1500, 4000], viral: [0.08, 0.16], d30: [0.035, 0.055], ecpm: [1.4, 2.8], compra: [0.006, 0.012], pc: [80, 250], cajas: [40, 120], promo: 100, creador: [0.2, 0.5] },
  // Un video que pega, creadores y tiendas físicas que reciben la caja
  optimista: { nuevos: [6000, 15000], viral: [0.15, 0.28], d30: [0.05, 0.08], ecpm: [2.5, 4.5], compra: [0.01, 0.02], pc: [500, 1800], cajas: [250, 700], promo: 300, creador: [0.5, 1] }
};
const MESES = 24;
const PRECIO_APP = 2.99, TIENDA = 0.15, PC = 0.30, IMPR_DIA = 3, RELLENO = 0.8, PRECIO_REGIONAL = 0.7;
// La caja física: precio de venta 11 USD (unos 45.000 COP); costo de imprimir 3,5 USD por caja en tiradas de 300+;
// pasarela, empaque y envío absorbidos: 25 % del precio. Ganancia por caja ≈ 4,75 USD.
const CAJA_PRECIO = 11, CAJA_COSTO = 3.5, CAJA_GASTOS = 0.25, TIRADA_MIN = 300;
// Costos fijos: Play 25 USD (una vez), Steam 100 USD (mes 6), dominio y varios 5 USD/mes, registros SIC ≈ 300 USD (mes 1).
function corrida(e) {
  const nuevosBase = U(...e.nuevos), viral = U(...e.viral), d30 = U(...e.d30), ecpm = U(...e.ecpm), compra = U(...e.compra), pcMes = U(...e.pc), cajasMes = U(...e.cajas), creador = U(...e.creador);
  const coh = []; let usuarios = 0, ads = 0, app = 0, pc = 0, fisico = 0, costos = 25 + 300, cajasV = 0, stock = 0, dau12 = 0, dau24 = 0;
  const mensual = [];
  for (let m = 1; m <= MESES; m++) {
    const activosPrev = coh.reduce((s, c, i) => s + c * (i === m - 2 ? 0.35 : d30 * Math.pow(0.75, m - 2 - i)), 0);
    const empuje = m <= 2 ? 1.6 : 1;
    const nuevos = nuevosBase * empuje * (1 + creador) * Math.pow(0.97, m - 1) + activosPrev * viral; // el alcance orgánico cae poco a poco
    coh.push(nuevos); usuarios += nuevos;
    const dau = coh.reduce((s, c, i) => { const edad = m - 1 - i; return s + c * (edad === 0 ? 0.12 : d30 * 0.6 * Math.pow(0.8, edad - 1)); }, 0);
    const iA = dau * 30 * IMPR_DIA * RELLENO * ecpm / 1000;
    const iP = nuevos * compra * PRECIO_APP * (1 - TIENDA);
    const iC = m >= 6 ? pcMes * (m <= 8 ? 1.5 : 1) * PRECIO_APP * PRECIO_REGIONAL * (1 - PC) : m >= 3 ? pcMes * 0.2 * PRECIO_APP * PRECIO_REGIONAL : 0; // itch.io desde el mes 3, Steam desde el 6
    // Cajas: preventa en el mes 3, ventas desde el 4; se imprime de a TIRADA_MIN cuando el stock no alcanza
    let cajas = 0;
    if (m === 3) cajas = cajasMes * 1.5; else if (m > 3) cajas = cajasMes * (1 + Math.min(1, usuarios / 200000));
    while (stock < cajas) { stock += TIRADA_MIN; costos += TIRADA_MIN * CAJA_COSTO; }
    stock -= cajas; cajasV += cajas;
    const iF = cajas * CAJA_PRECIO * (1 - CAJA_GASTOS);
    costos += e.promo + 5 + (m === 6 ? 100 : 0);
    ads += iA; app += iP; pc += iC; fisico += iF;
    if (m === 12) dau12 = dau; if (m === 24) dau24 = dau;
    mensual.push(iA + iP + iC + iF);
  }
  const ingresos = ads + app + pc + fisico;
  const ing12 = mensual.slice(0, 12).reduce((a, b) => a + b, 0);
  return { usuarios, dau12, dau24, ads, app, pc, fisico, cajasV, ing12, ingresos, costos, neto: ingresos - costos };
}
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
const fmt = x => Math.round(x).toLocaleString('es-CO');
const CAMPOS = ['usuarios', 'dau24', 'ads', 'app', 'pc', 'fisico', 'cajasV', 'ing12', 'ingresos', 'costos', 'neto'];
const salida = {};
for (const [nom, e] of Object.entries(ESC)) {
  const res = Array.from({ length: CORRIDAS }, () => corrida(e));
  salida[nom] = {};
  CAMPOS.forEach(k => { const c = res.map(x => x[k]).sort((a, b) => a - b); salida[nom][k] = [pct(c, 0.1), pct(c, 0.5), pct(c, 0.9)]; });
}
if (process.argv.includes('--json')) { console.log(JSON.stringify(salida)); process.exit(0); }
console.log('USD, 24 meses, P10 / P50 / P90 (' + CORRIDAS + ' corridas por escenario)');
for (const [nom, s] of Object.entries(salida)) {
  console.log('\n' + nom.toUpperCase());
  CAMPOS.forEach(k => console.log('  ' + k.padEnd(9) + s[k].map(fmt).join(' / ')));
}
