/* NEXUS CAOS — Campaña de Combos Ataque: «Las cien mezclas» (3.0). Solo datos y cuentas; la pinta camino.js.
 * Ocho elementos, 28 pares y 56 tríos son 92 mezclas; con los ocho guardianes, cien niveles exactos. Cada tierra suma un
 * elemento y trae todas sus mezclas con los anteriores: 2 + 3 + 5 + 8 + 12 + 17 + 23 + 30 = 100.
 * Estrellas: ★ la mezcla (o vencer al guardián) · ★★ además ganar esa partida · ★★★ además la prueba fina del nivel. */
(function (raiz) {
  'use strict';
  const M = raiz.Motor || (typeof require !== 'undefined' ? require('./motor.js') : null);
  // elemento, guardián, lugar, lo que dice al recibirte y al perder
  const TIERRAS = [
    ['fuego', 'Ígnea', 'volcan', '«Todo empieza con algo que arde. Enséñame que no te quema la prisa.»', '«Bien. El fuego ya sabe tu nombre.»'],
    ['aire', 'Céfiro', 'aire', '«Sin aire no hay fuego, y con mucho aire tampoco. Busca el punto.»', '«Respiraste a tiempo. Casi nadie lo hace.»'],
    ['agua', 'Marea', 'mar', '«Mézclame con lo que quieras. Siempre vuelvo a ser agua.»', '«Me venciste. Mañana sube la marea otra vez.»'],
    ['tierra', 'Raíz', 'monte', '«Pon algo encima de mí y espera. Esa es toda mi técnica.»', '«Buen suelo. Aquí ya puede crecer algo.»'],
    ['madera', 'Savia', 'bosque', '«Desde aquí la mesa tiene más de cuatro lados. Crece despacio.»', '«Te doblaste y no te partiste.»'],
    ['metal', 'Filo', 'engranes', '«Todo metal fue piedra con paciencia y calor. Muéstrame las dos cosas.»', '«Buen temple. Lo digo poco.»'],
    ['hielo', 'Escarcha', 'glaciar', '«No corras. Lo que se congela no se pierde: espera su turno.»', '«Hiciste crujir el lago sin caerte.»'],
    ['rayo', 'Centella', 'tormenta', '«Ya tienes siete. Conmigo todo pasa a la vez.»', '«Cien mezclas. Las hiciste todas. El Caos sonríe y vuelve a barajar.»']
  ];
  const REGLAS = {
    normal: null, corta: ['Mano corta', 'Se reparten 5 cartas.'], larga: ['Mano larga', 'Se reparten 10 cartas.'], doble: ['Golpe doble', 'Cada fusión hace robar una carta más.'],
    sinescudo: ['Sin escudo', 'El Metal no protege a nadie.'], caos: ['El Caos entra', 'Hay 2 cartas Caos en el mazo.'], don: ['Don del guardián', 'Empieza con 3 cartas de su elemento.']
  };
  const ORDEN = TIERRAS.map(t => t[0]), BOTS = { fuego: ['Ígnea', 'Brasa', 'Lava'], aire: ['Céfiro', 'Ráfaga', 'Bruma'], agua: ['Marea', 'Ola', 'Niebla'], tierra: ['Raíz', 'Roca', 'Musgo'], madera: ['Savia', 'Corteza', 'Musgo'], metal: ['Filo', 'Yunque', 'Roca'], hielo: ['Escarcha', 'Témpano', 'Bruma'], rayo: ['Centella', 'Trueno', 'Ráfaga'] };
  const RITMO = ['normal', 'corta', 'normal', 'doble', 'normal', 'larga', 'normal', 'sinescudo', 'normal', 'caos'];
  const NIVELES = [], INICIO = [];
  TIERRAS.forEach((T, t) => {
    const e = T[0], antes = ORDEN.slice(0, t), mezclas = [[e]].concat(antes.map(a => [a, e]));
    for (let x = 0; x < t; x++) for (let y = x + 1; y < t; y++) mezclas.push([antes[x], antes[y], e]);
    INICIO.push(NIVELES.length);
    mezclas.forEach((es, k) => {
      let r = t < 2 ? 'normal' : RITMO[(k + t) % 10]; if (r === 'sinescudo' && t < 5) r = 'larga'; if (r === 'caos' && t < 3) r = 'normal'; if (r === 'corta' && es.length === 3) r = 'larga';
      const n = r === 'corta' ? 2 : es.length === 3 || t > 3 ? 2 + (k % (t > 5 && es.length === 3 ? 3 : 2)) : 2, dif = t < 4 ? 1 : t < 7 ? 1 + (k % 3 ? 1 : 0) : 2;
      NIVELES.push({ n: NIVELES.length + 1, t, tipo: 'mezcla', es, regla: r, jug: n, dif, fina: k % 2 || r === 'sinescudo' ? 'veloz' : 'limpia', turnos: r === 'larga' || t < 4 ? 9 : 7, rivales: BOTS[ORDEN[(t + k) % (t + 1)]].slice(0, n - 1) });
    });
    NIVELES.push({ n: NIVELES.length + 1, t, tipo: 'guardian', es: [e], regla: 'don', jug: 2, dif: t < 3 ? 1 : t < 6 ? 2 : 3, rivales: [T[1]] });
  });
  const Campana = {
    TIERRAS, REGLAS, NIVELES, INICIO, TOTAL: NIVELES.length,
    nivel: n => NIVELES[n - 1] || null,
    deTierra: t => NIVELES.filter(x => x.t === t),
    // Lo que se le pide al motor (motor.js, cfg.reto)
    reto: x => ({ elems: ORDEN.slice(0, Math.max(4, x.t + 1)), mano: x.regla === 'corta' ? 5 : x.regla === 'larga' ? 10 : 8, golpe: x.regla === 'doble', sinEscudo: x.regla === 'sinescudo', caos: x.regla === 'caos',
      siembra: x.tipo === 'guardian' ? [] : x.es.length === 1 ? [x.es[0], x.es[0]] : x.es, don: x.tipo === 'guardian' ? [x.es[0], x.es[0], x.es[0]] : [] }),
    // Marcador del intento. pr: { hecho, puestas, robos, turnos, yo, rival }
    nuevo: () => ({ hecho: false, puestas: 0, robos: 0, turnos: 0, yo: 0, rival: 0 }),
    // Lo que hizo el jugador: devuelve true si con esto cumplió la mezcla
    anota(x, pr, ev) {
      if (ev.t === 'robar') { pr.robos++; return false; }
      if (ev.t !== 'jugar') return false;
      pr.turnos++; if (x.tipo === 'guardian' || pr.hecho) return false;
      const j = ev.jugada, es = j.k === 'fusion' ? j.es : j.k === 'carta' ? [j.e] : [];
      if (x.es.length === 1) { if (es.indexOf(x.es[0]) >= 0) pr.puestas++; pr.hecho = pr.puestas >= 3; }
      else pr.hecho = es.length === x.es.length && x.es.every(e => es.indexOf(e) >= 0);
      return pr.hecho;
    },
    // Al terminar una partida: { listo, estrellas }
    cierra(x, pr, gane, empate, terminado) {
      if (x.tipo === 'guardian') {
        if (gane) pr.yo++; else if (!empate) pr.rival++;
        if (pr.yo >= 2) return { listo: true, estrellas: pr.rival ? pr.rival > 1 ? 1 : 2 : 3 };
        if (terminado && pr.yo > pr.rival) return { listo: true, estrellas: 3 }; // el guardián quedó por fuera
        return { listo: false, estrellas: 0 };
      }
      const e = !pr.hecho ? 0 : !gane ? 1 : (x.fina === 'limpia' ? !pr.robos : pr.turnos <= x.turnos) ? 3 : 2;
      return { listo: true, estrellas: e };
    },
    total: c => Object.values(c || {}).reduce((s, v) => s + (v > 0 ? v : 0), 0),
    siguiente: c => { const x = NIVELES.find(q => !c || c[q.n] == null); return x ? x.n : 0; },
    abierto: (c, n) => n === 1 || !!(c && c[n - 1] != null) || !!(c && c[n] != null),
    textos: () => TIERRAS.reduce((s, t) => s.concat(t[3], t[4]), []).concat(...Object.values(REGLAS).filter(Boolean))
  };
  raiz.Campana = Campana;
  if (typeof module !== 'undefined' && module.exports) module.exports = Campana;
})(typeof window !== 'undefined' ? window : globalThis);
