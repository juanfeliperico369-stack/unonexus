// Simulación de mercado de NEXUS CAOS (Monte Carlo, 12 meses). node tools/simular-mercado.js [corridas]
// Todos los parámetros son ESTIMACIONES de referencia para juegos casuales de cartas en Latinoamérica;
// sirven para comparar estrategias, no son una promesa de resultados. Ver docs/MERCADO-Y-LANZAMIENTO.md.
'use strict';
const CORRIDAS = +process.argv[2] || 3000;
function prng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = prng(2026);
const U = (a, b) => a + (b - a) * r(); // uniforme
// Escenarios: rangos [mín, máx] de cada supuesto
const ESC = {
  pesimista: { base: [300, 800], viral: [0.03, 0.08], d30: [0.02, 0.035], ecpm: [0.8, 1.6], compra: [0.003, 0.006], steam: [20, 80], creador: [0, 0.2] },
  base: { base: [1500, 4000], viral: [0.08, 0.16], d30: [0.035, 0.055], ecpm: [1.4, 2.8], compra: [0.006, 0.012], steam: [150, 500], creador: [0.2, 0.5] },
  optimista: { base: [6000, 15000], viral: [0.15, 0.28], d30: [0.05, 0.08], ecpm: [2.5, 4.5], compra: [0.01, 0.02], steam: [800, 3000], creador: [0.5, 1] }
};
const PRECIO = 2.99, COMISION_TIENDA = 0.15, COMISION_STEAM = 0.30, IMPR_DIA = 3, RELLENO = 0.8;
function corrida(e) {
  const base = U(...e.base), viral = U(...e.viral), d30 = U(...e.d30), ecpm = U(...e.ecpm), compra = U(...e.compra), steamMes = U(...e.steam), creador = U(...e.creador);
  // Retención mensual aproximada a partir de D30: activos del mes m de una cohorte = cohorte · d30 · 0.75^(m-1)
  const cohortes = []; let usuarios = 0, ingAds = 0, ingPago = 0, ingSteam = 0, dauMes12 = 0;
  for (let m = 1; m <= 12; m++) {
    const activosPrev = cohortes.reduce((s, c, i) => s + c * (i === m - 2 ? 0.35 : d30 * Math.pow(0.75, m - 2 - i)), 0);
    const empuje = m <= 2 ? 1.6 : 1; // lanzamiento
    const nuevos = base * empuje * (1 + creador) + activosPrev * viral;
    cohortes.push(nuevos); usuarios += nuevos;
    const dau = cohortes.reduce((s, c, i) => { const edad = m - 1 - i; return s + c * (edad === 0 ? 0.12 : d30 * 0.6 * Math.pow(0.8, edad - 1)); }, 0);
    ingAds += dau * 30 * IMPR_DIA * RELLENO * ecpm / 1000;
    ingPago += nuevos * compra * PRECIO * (1 - COMISION_TIENDA);
    ingSteam += steamMes * (m <= 3 ? 1.5 : 1) * PRECIO * 0.7 * (1 - COMISION_STEAM); // 0.7: precio regional promedio
    if (m === 12) dauMes12 = dau;
  }
  return { usuarios, dau12: dauMes12, ads: ingAds, pago: ingPago, steam: ingSteam, total: ingAds + ingPago + ingSteam };
}
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
const fmt = x => x >= 1000 ? Math.round(x).toLocaleString('es-CO') : x.toFixed(0);
const salida = {};
for (const [nom, e] of Object.entries(ESC)) {
  const res = Array.from({ length: CORRIDAS }, () => corrida(e));
  const col = k => res.map(x => x[k]).sort((a, b) => a - b);
  salida[nom] = {};
  ['usuarios', 'dau12', 'ads', 'pago', 'steam', 'total'].forEach(k => { const c = col(k); salida[nom][k] = [pct(c, 0.1), pct(c, 0.5), pct(c, 0.9)]; });
}
console.log('Escenario | Usuarios 12 meses (P10/P50/P90) | Jugadores diarios mes 12 | Anuncios USD | Edición de pago USD | Steam USD | TOTAL USD');
for (const [nom, s] of Object.entries(salida)) {
  console.log(nom + ' | ' + ['usuarios', 'dau12', 'ads', 'pago', 'steam', 'total'].map(k => s[k].map(fmt).join(' / ')).join(' | '));
}
