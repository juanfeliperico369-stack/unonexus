/* NEXUS CAOS — IA de bots. Solo usa información visible: su mano, la mesa jugada y cuántas cartas tiene cada rival.
 * Niveles: 1 Fácil (al azar) · 2 Normal (heurística) · 3 Difícil (heurística + cuenta cartas). */
(function (raiz) {
  'use strict';
  const M = raiz.Motor || (typeof require !== 'undefined' ? require('./motor.js') : null);

  // Cartas desconocidas para el jugador i (nivel 3 cuenta las vistas en mesa y las propias).
  function desconocidas(J, i, nivel) {
    const pool = { caos: J.cfg.caos ? 2 : 0 }, els = M.elemsDe(J);
    els.forEach(e => { pool[e] = M.POR_ELEMENTO; });
    if (nivel >= 3) {
      const resta = e => { if (pool[e] > 0) pool[e]--; };
      J.p.mesa.forEach(m => {
        if (m.k === 'carta') resta(m.e);
        else if (m.k === 'caos') resta('caos');
        else if (m.k === 'combo') M.COMBOS[m.c].e.forEach(resta);
        else if (m.k === 'fusion') m.es.forEach(resta);
      });
      J.jug[i].mano.forEach(c => resta(c.e));
      if (J.p.rival) J.p.rival.apartadas.forEach(c => resta(c.e));
    }
    pool.total = els.reduce((s, e) => s + pool[e], pool.caos) || 1;
    return pool;
  }
  // Probabilidad de que UNA carta desconocida venza a la jugada (aprox. combos por pares).
  function probVence(J, jg, pool, h) {
    const f = e => pool[e] / pool.total;
    let q = f('caos');
    if (M.MODOS[J.modo].ataque) { // cuanto más grande la fusión, más difícil de cubrir
      const es = jg.k === 'fusion' ? jg.es : [jg.e];
      return Math.min(0.99, es.reduce((s, t) => s * M.TODOS.reduce((a, x) => a + (M.VENCE[x][t] && pool[x] ? f(x) : 0), 0) * (es.length > 1 ? 1.1 : 1), 1));
    }
    if (jg.k === 'carta') {
      for (const a of M.ELEM) if (M.VENCE[a][jg.e]) q += f(a);
      if (M.MODOS[J.modo].combos) for (const c in M.COMBOS) if (M.COMBOS[c].vence.indexOf(jg.e) >= 0) q += f(M.COMBOS[c].e[0]) * f(M.COMBOS[c].e[1]) * h;
    } else if (jg.k === 'combo') {
      for (const c in M.COMBOS) if (M.COMBOS[c].vence.indexOf(jg.c) >= 0) q += f(M.COMBOS[c].e[0]) * f(M.COMBOS[c].e[1]) * h;
    }
    return Math.min(0.99, q);
  }
  function puntuar(J, i, a, nivel) {
    const yo = J.jug[i], cartas = a.ids.map(id => yo.mano.find(c => c.id === id));
    const jg = M.formarJugada(J, cartas);
    if (jg.k === 'caos') return 1000;
    const resto = yo.mano.length - cartas.length;
    if (resto === 0) return 900;
    const pool = desconocidas(J, i, nivel);
    const sig = M.siguiente(J, i), hs = Math.max(1, J.jug[sig].mano.length);
    const bloqueo = Math.pow(1 - probVence(J, jg, pool, hs), hs);
    let amenaza = 0;
    J.jug.forEach((j, k) => { if (k !== i && !j.fuera && j.mano.length <= 1) amenaza++; });
    if (J.jug[sig].mano.length <= 1) amenaza += 1;
    // Conservar Fuego (vence a los otros 3) y conservar variedad para no quedar cerrado.
    const quedan = yo.mano.filter(c => a.ids.indexOf(c.id) < 0);
    const tipos = new Set(quedan.map(c => c.e)).size;
    if (M.MODOS[J.modo].ataque) {
      const golpe = jg.k === 'fusion' ? (jg.es.length === 3 ? 1.6 : 1) * (1 + amenaza * 0.6) + (jg.es.indexOf('rayo') >= 0 ? 0.4 : 0) + (jg.es.indexOf('hielo') >= 0 ? 0.4 : 0) + (jg.es.indexOf('madera') >= 0 ? 0.9 : 0) : 0;
      return bloqueo * 1.5 + cartas.length * 1.4 + golpe + tipos * 0.25 + (quedan.some(c => c.e === 'metal') ? 0.5 : 0);
    }
    const flex = quedan.reduce((s, c) => s + (c.e === 'fuego' ? 1.3 : c.e === 'caos' ? 3 : 1), 0);
    return bloqueo * (2 + amenaza * 1.5) + (cartas.length - 1) * 1.6 + flex * 0.15 + tipos * 0.2;
  }
  // Difícil: Monte Carlo con "determinización": reparte al azar las cartas que no ve (manos rivales + mazo)
  // respetando cuántas tiene cada uno, juega el resto de la partida con la heurística Normal y mide su puntaje.
  // Copia profunda de datos simples (equivale a JSON.parse(JSON.stringify(o)), unas 3 veces más rápida).
  function clonar(o) {
    if (o === null || typeof o !== 'object') return typeof o === 'number' && !isFinite(o) ? null : o;
    if (Array.isArray(o)) { const a = new Array(o.length); for (let k = 0; k < o.length; k++) { const v = o[k]; a[k] = v === undefined || typeof v === 'function' ? null : clonar(v); } return a; }
    const r = {};
    for (const k in o) { const v = o[k]; if (v !== undefined && typeof v !== 'function') r[k] = clonar(v); }
    return r;
  }
  function simulada(J, i, r) {
    const K = clonar(J);
    K.rs = (r() * 4294967296) >>> 0;
    const ocultas = [];
    K.jug.forEach((j, k) => { if (k !== i) ocultas.push(...j.mano); });
    ocultas.push(...K.p.mazo);
    if (K.p.rival) ocultas.push(...K.p.rival.mazo);
    for (let x = ocultas.length - 1; x > 0; x--) { const y = Math.floor(r() * (x + 1)); const t = ocultas[x]; ocultas[x] = ocultas[y]; ocultas[y] = t; }
    K.jug.forEach((j, k) => { if (k !== i) j.mano = ocultas.splice(0, j.mano.length); });
    if (K.p.rival) K.p.rival.mazo = ocultas.splice(0, K.p.rival.mazo.length);
    K.p.mazo = ocultas;
    K.jug.forEach(j => { if (j.nivel > 2) j.nivel = 2; });
    return K;
  }
  function valorFinal(K, i, antes) {
    const f = K.p.fin;
    if (!f) { // partida sin terminar en la simulación: estimar por cartas en mano frente al promedio rival
      const otros = K.jug.filter((j, k) => k !== i && !j.fuera), media = otros.reduce((s, j) => s + j.mano.length, 0) / Math.max(1, otros.length);
      return (media - K.jug[i].mano.length) * 0.5;
    }
    return (K.jug[i].puntos - antes) + (f.ganador === i ? 1 : 0);
  }
  function prng(seed) {
    let x = seed >>> 0;
    return () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ (x >>> 15), x | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // Números aleatorios comunes: cada iteración usa la MISMA mano simulada y la misma semilla para todas las opciones.
  // Devuelve una tarea que avanza de a una partida simulada: la pantalla la reparte en ratos cortos y nunca se atasca (4.0).
  function montecarlo(J, cands, r, iter) {
    const i = J.p.turno, antes = J.jug[i].puntos, suma = cands.map(() => 0);
    // Presupuesto según la mesa: menos simulaciones con muchos jugadores o en Combos (partidas largas) → rápido en celulares modestos.
    const act = J.jug.filter(j => !j.fuera).length;
    iter = Math.max(6, Math.round(iter * Math.min(1, 4 / act) * (M.MODOS[J.modo].combos ? 0.5 : 1)));
    const tope = M.MODOS[J.modo].combos ? 90 : 160;
    let it = 0, c = 0, base = null, sem = 0;
    const paso = () => {
      if (it >= iter) return true;
      if (!c) { base = simulada(J, i, r); sem = (r() * 4294967296) >>> 0; }
      const K = clonar(base), rr = prng(sem);
      M.aplicar(K, cands[c]);
      let pasos = 0;
      while (K.p.fase !== 'fin' && pasos++ < tope) { const a = elegir(K, rr); if (!a || !M.aplicar(K, a).ok) break; }
      suma[c] += valorFinal(K, i, antes);
      if (++c >= cands.length) { c = 0; it++; }
      return it >= iter;
    };
    const fin = () => { while (!paso()); let m = 0; for (let k = 1; k < cands.length; k++) if (suma[k] > suma[m]) m = k; return cands[m]; };
    return { paso, fin };
  }
  // porRatos: si hay que simular, devuelve la tarea ({paso, fin}) en vez de la acción
  function elegir(J, rng, porRatos) {
    const elegirMC = (...x) => { const t = montecarlo(...x); return porRatos ? t : t.fin(); };
    const r = rng || Math.random;
    const acc = M.acciones(J);
    if (acc.length <= 1) return acc[0] || null;
    const i = J.p.turno, nivel = J.jug[i].nivel || 2;
    const jugadas = acc.filter(a => a.t === 'jugar');
    if (jugadas.length) {
      if (nivel <= 1) return jugadas[Math.floor(r() * jugadas.length)];
      if (nivel >= 3) {
        const inmediata = jugadas.find(a => { const c = J.jug[i].mano.find(x => x.id === a.ids[0]); return (c && c.e === 'caos') || J.jug[i].mano.length === a.ids.length; });
        if (inmediata) return inmediata;
        const cands = acc.length > 1 && J.p.fase === 'robado' ? acc : jugadas;
        if (cands.length > 1) return elegirMC(J, cands, r, IA.iteraciones);
      }
      let mejor = jugadas[0], ms = -Infinity;
      for (const a of jugadas) {
        const s = puntuar(J, i, a, nivel) + r() * (nivel >= 3 ? 0.01 : 0.25);
        if (s > ms) { ms = s; mejor = a; }
      }
      return mejor;
    }
    const robos = acc.filter(a => a.t === 'robar');
    if (robos.length) {
      if (nivel <= 1 || robos.length === 1) return robos[Math.floor(r() * robos.length)];
      if (nivel >= 3) return elegirMC(J, robos, r, IA.iteraciones); // Difícil: simula robar 1 o 2
      return robos[IA.roboNormal(J, i)]; // Normal: heurística
    }
    return acc.find(a => a.t === 'pasar') || acc[0];
  }
  // Normal: con 1 carta en mano roba 2 (más opciones para salir); si no, roba 1 (menos castigo si pierde).
  function roboNormal(J, i) { return J.jug[i].mano.length <= 1 ? 1 : 0; }
  const IA = { elegir, puntuar, desconocidas, roboNormal, iteraciones: 24 };
  raiz.IA = IA;
  if (typeof module !== 'undefined' && module.exports) module.exports = IA;
})(typeof window !== 'undefined' ? window : globalThis);
