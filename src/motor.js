/* NEXUS CAOS — Motor de reglas (sin interfaz, sin DOM).
 * Fuente de verdad de las reglas del documento "NEXUS CAOS" (ver docs/GUIA.md §Reglas).
 * Estado 100% serializable a JSON (sirve para guardar partida y para LAN).
 * API: crearJuego, nuevaPartida, acciones, esValida, aplicar, vista, verificar, cima, siguiente, formarJugada, vence. */
(function (raiz) {
  'use strict';
  const ELEM = ['fuego', 'tierra', 'agua', 'aire'];
  // Expansión «Combos Ataque» (3.0): los otros elementos del todo. Con los cuatro primeros suman ocho, como los trigramas del Bagua.
  const NUEVOS = ['rayo', 'metal', 'madera', 'hielo'], TODOS = ELEM.concat(NUEVOS);
  const POR_ELEMENTO = 25; // 3.0: 25 cartas por elemento (100) + 2 Caos. La expansión suma otras 100.
  const NOMBRE = { fuego: 'Fuego', tierra: 'Tierra', agua: 'Agua', aire: 'Aire', caos: 'Caos', rayo: 'Rayo', metal: 'Metal', madera: 'Madera', hielo: 'Hielo' };
  // REGLAS DE ORDEN (documento): atacante -> { defensor: verbo }. Mismo elemento NO vence.
  // Los cuatro primeros conservan sus reglas; los nuevos solo aparecen en Combos Ataque. Incluye completo el ciclo de
  // control del Wu Xing: madera→tierra→agua→fuego→metal→madera.
  const VENCE = {
    fuego: { aire: 'Arde', agua: 'Evapora', tierra: 'Incendia', metal: 'Funde', madera: 'Quema', hielo: 'Derrite' },
    tierra: { agua: 'Absorbe', fuego: 'Apaga', rayo: 'Aterriza' },
    agua: { fuego: 'Apaga', tierra: 'Debilita', metal: 'Oxida' },
    aire: { tierra: 'Seca', fuego: 'Apaga', madera: 'Derriba' },
    rayo: { agua: 'Electriza', aire: 'Ioniza', metal: 'Magnetiza', hielo: 'Astilla' },
    metal: { madera: 'Tala', hielo: 'Quiebra', aire: 'Corta', rayo: 'Conduce' },
    madera: { tierra: 'Arraiga', agua: 'Bebe', rayo: 'Aísla' },
    hielo: { agua: 'Congela', madera: 'Marchita', aire: 'Enfría' }
  };
  // FUSIONES de Combos Ataque: cualquier par de elementos distintos es un combo; tres distintos, un súper combo.
  const PARES = { 'aire+fuego': 'Oxígeno maligno', 'agua+tierra': 'Lodo', 'fuego+tierra': 'Fogata máxima', 'agua+fuego': 'Evaporación masiva', 'aire+tierra': 'Vendaval', 'agua+aire': 'Tormenta',
    'fuego+rayo': 'Plasma', 'fuego+metal': 'Forja', 'fuego+madera': 'Incendio', 'fuego+hielo': 'Choque térmico', 'rayo+tierra': 'Fulgurita', 'metal+tierra': 'Mina', 'madera+tierra': 'Bosque', 'hielo+tierra': 'Permafrost',
    'agua+rayo': 'Descarga', 'agua+metal': 'Óxido', 'agua+madera': 'Manglar', 'agua+hielo': 'Iceberg', 'aire+rayo': 'Aurora', 'aire+metal': 'Campanada', 'aire+madera': 'Polen', 'aire+hielo': 'Ventisca',
    'metal+rayo': 'Electroimán', 'madera+rayo': 'Astilla', 'hielo+rayo': 'Granizo', 'madera+metal': 'Hacha', 'hielo+metal': 'Filo helado', 'hielo+madera': 'Invierno' };
  const TRIOS = { 'agua+fuego+tierra': 'Génesis', 'agua+aire+rayo': 'Supercelda', 'fuego+metal+rayo': 'Reactor', 'agua+madera+tierra': 'Selva', 'agua+aire+hielo': 'Era de hielo', 'aire+fuego+madera': 'Mar de fuego', 'fuego+metal+tierra': 'Volcán de hierro', 'hielo+metal+rayo': 'Superconductor',
    'aire+fuego+tierra': 'Tormenta de ceniza', 'fuego+rayo+tierra': 'Erupción', 'fuego+madera+tierra': 'Carbón', 'fuego+hielo+tierra': 'Deshielo', 'agua+aire+fuego': 'Nube ardiente', 'agua+fuego+rayo': 'Monzón', 'agua+fuego+metal': 'Caldera', 'agua+fuego+madera': 'Alambique', 'agua+fuego+hielo': 'Niebla espesa',
    'aire+fuego+rayo': 'Tormenta solar', 'aire+fuego+metal': 'Soplete', 'aire+fuego+hielo': 'Equinoccio', 'fuego+madera+rayo': 'Árbol partido', 'fuego+hielo+rayo': 'Estrella fugaz', 'fuego+madera+metal': 'Locomotora', 'fuego+hielo+metal': 'Temple', 'fuego+hielo+madera': 'Hoguera de invierno',
    'agua+aire+tierra': 'Ciclón', 'agua+rayo+tierra': 'Diluvio', 'agua+metal+tierra': 'Acueducto', 'agua+hielo+tierra': 'Glaciar', 'aire+rayo+tierra': 'Tormenta de arena', 'aire+metal+tierra': 'Meteorito', 'aire+madera+tierra': 'Otoño', 'aire+hielo+tierra': 'Tundra', 'metal+rayo+tierra': 'Brújula', 'madera+rayo+tierra': 'Micelio',
    'hielo+rayo+tierra': 'Cristal de roca', 'madera+metal+tierra': 'Arado', 'hielo+metal+tierra': 'Cripta', 'hielo+madera+tierra': 'Semilla dormida', 'agua+aire+metal': 'Campana de buzo', 'agua+aire+madera': 'Bosque de niebla', 'agua+metal+rayo': 'Batería', 'agua+madera+rayo': 'Raíz de tormenta', 'agua+hielo+rayo': 'Cometa',
    'agua+madera+metal': 'Astillero', 'agua+hielo+metal': 'Rompehielos', 'agua+hielo+madera': 'Rocío', 'aire+metal+rayo': 'Pararrayos', 'aire+madera+rayo': 'Chispa al viento', 'aire+hielo+rayo': 'Tormenta blanca', 'aire+madera+metal': 'Flauta', 'aire+hielo+metal': 'Viento cortante', 'aire+hielo+madera': 'Pino nevado',
    'madera+metal+rayo': 'Telégrafo', 'hielo+madera+rayo': 'Rama de cristal', 'hielo+madera+metal': 'Trineo' };
  const claveDe = es => es.slice().sort().join('+');
  const nombreFusion = es => es.length === 3 ? (TRIOS[claveDe(es)] || 'Súper combo') : (PARES[claveDe(es)] || 'Combo');
  // MODO COMBOS (documento, tabla literal). "vence" mezcla ids de combo y elementos sueltos.
  const COMBOS = {
    oxigeno: { n: 'Oxígeno maligno', e: ['aire', 'fuego'], vence: ['lodo', 'aire', 'tormenta'] },
    lodo: { n: 'Lodo', e: ['agua', 'tierra'], vence: ['fogata', 'tierra', 'fuego'] },
    fogata: { n: 'Fogata máxima', e: ['tierra', 'fuego'], vence: ['aire', 'tierra'] },
    evaporacion: { n: 'Evaporación masiva', e: ['agua', 'fuego'], vence: ['vendaval'] },
    vendaval: { n: 'Vendaval', e: ['aire', 'tierra'], vence: ['fuego'] },
    tormenta: { n: 'Tormenta', e: ['aire', 'agua'], vence: ['vendaval'] }
  };
  const COMBO_DE = {};
  for (const k in COMBOS) COMBO_DE[COMBOS[k].e.slice().sort().join('+')] = k;

  // mano: cartas al repartir · tope: máximo en mano (Infinity = sin tope: se reparten 3, pero al robar 1 o 2 se pasa de 3)
  // desc: descalifica en -5 · piso: marcador no baja de 0
  const MODOS = {
    clasico: { n: 'Clásico', min: 2, max: 12, mano: 3, tope: Infinity, caos: true, combos: false, desc: true, piso: false },
    sincaos: { n: 'Sin Caos', min: 2, max: 12, mano: 3, tope: Infinity, caos: false, combos: false, desc: true, piso: false },
    familiar: { n: 'Familiar y niños', min: 2, max: 12, mano: 3, tope: Infinity, caos: false, combos: false, desc: false, piso: true },
    combos: { n: 'Combos', min: 2, max: 6, mano: 6, tope: 9, caos: false, combos: true, desc: true, piso: false },
    ataque: { n: 'Combos Ataque', min: 2, max: 6, mano: 8, tope: 12, caos: false, combos: true, ataque: true, desc: true, piso: false },
    solitario: { n: 'Solitario', min: 1, max: 1, mano: 3, tope: Infinity, caos: true, combos: false, desc: false, piso: false }
  };
  const META = 10, DESCALIFICA = -5, CANSA = 6;

  // ---------- azar reproducible (mulberry32, estado en J.rs) ----------
  function rnd(J) {
    let t = (J.rs = (J.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function barajar(J, a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(J) * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  const elementos = modo => (MODOS[modo] || {}).ataque ? TODOS : ELEM;
  // Campaña «Las cien mezclas»: cada nivel puede cambiar algo de la mesa de Combos Ataque (cfg.reto, ya saneado en crearJuego)
  const elemsDe = J => (J.cfg.reto && J.cfg.reto.elems) || elementos(J.modo);
  function sanearReto(x) {
    if (!x || typeof x !== 'object') return null;
    const lista = (a, n) => (Array.isArray(a) ? a.filter(e => TODOS.indexOf(e) >= 0).slice(0, n) : []), el = TODOS.filter(e => ELEM.indexOf(e) >= 0 || lista(x.elems, 8).indexOf(e) >= 0);
    return { elems: el, mano: Math.max(4, Math.min(10, x.mano | 0 || 8)), golpe: x.golpe ? 1 : 0, sinEscudo: !!x.sinEscudo, siembra: lista(x.siembra, 4).filter(e => el.indexOf(e) >= 0), don: lista(x.don, 4).filter(e => el.indexOf(e) >= 0) };
  }
  function crearMazo(conCaos, modo, elems) {
    const m = []; let id = 0;
    for (const e of elems || elementos(modo)) for (let i = 0; i < POR_ELEMENTO; i++) m.push({ id: id++, e });
    if (conCaos) { m.push({ id: id++, e: 'caos' }); m.push({ id: id++, e: 'caos' }); }
    return m;
  }
  const totalMazo = (conCaos, modo) => elementos(modo).length * POR_ELEMENTO + (conCaos ? 2 : 0);

  // ---------- utilidades ----------
  function activos(J) { const r = []; J.jug.forEach((j, i) => { if (!j.fuera) r.push(i); }); return r; }
  function siguiente(J, i) {
    const n = J.jug.length;
    for (let k = 1; k <= n; k++) { const x = (((i + J.cfg.dir * k) % n) + n) % n; if (!J.jug[x].fuera) return x; }
    return i;
  }
  function cima(p) { return p.mesa[p.mesa.length - 1]; }
  function tope(J) { return J.cfg.topeMano || MODOS[J.modo].tope; }
  // Edición Eclipse (opcional): la Caos es un REMATE: solo se lanza cuando te quedan 2 cartas o menos en la mano.
  function caosPermitida(J) {
    if (!J.cfg.caosRemate || J.modo === 'solitario') return true;
    const j = J.jug[J.p.turno];
    return !j || j.mano.length <= 2;
  }

  // Convierte cartas elegidas en una jugada (o null si no es jugada posible en este modo).
  function formarJugada(J, cartas) {
    if (!cartas || !cartas.length || cartas.some(c => !c)) return null;
    if (cartas.length === 1) return cartas[0].e === 'caos' ? { k: 'caos' } : { k: 'carta', e: cartas[0].e };
    if (MODOS[J.modo].ataque) { // 2 o 3 elementos distintos se funden
      const es = cartas.map(c => c.e);
      if (cartas.length > 3 || new Set(es).size !== es.length || es.indexOf('caos') >= 0) return null;
      if (J.p.helado === J.p.turno) return null; // congelado: este turno solo cartas sueltas
      return { k: 'fusion', es };
    }
    if (cartas.length === 2 && MODOS[J.modo].combos) {
      const a = cartas[0].e, b = cartas[1].e;
      if (a === b || a === 'caos' || b === 'caos') return null;
      const c = COMBO_DE[[a, b].sort().join('+')];
      return c ? { k: 'combo', c } : null;
    }
    // Regla de la casa «Dobles» (4.0, apagada de entrada): dos cartas iguales caen juntas y valen como una
    if (cartas.length === 2 && J.cfg.dobles && cartas[0].e === cartas[1].e && cartas[0].e !== 'caos') return { k: 'carta', e: cartas[0].e };
    return null;
  }
  // ¿La jugada j se sobrepone a la carta/combo de la mesa?
  function vence(j, top) {
    if (!j || !top) return false;
    if (j.k === 'caos') return true; // Caos vence a todo: victoria inmediata
    if (j.k === 'fusion' || top.k === 'fusion') { // cada elemento de la mesa debe caer ante alguno de los tuyos, con igual o mayor número de cartas
      const mios = j.k === 'fusion' ? j.es : j.k === 'carta' ? [j.e] : [], suyos = top.k === 'fusion' ? top.es : top.k === 'carta' ? [top.e] : null;
      return !!suyos && mios.length >= suyos.length && suyos.every(t => mios.some(m => VENCE[m][t]));
    }
    if (j.k === 'carta') return top.k === 'carta' && !!VENCE[j.e][top.e];
    const lista = COMBOS[j.c].vence;
    return top.k === 'combo' ? lista.indexOf(top.c) >= 0 : lista.indexOf(top.e) >= 0;
  }
  function verbo(j, top) {
    if (j.k === 'caos') return 'Caos total';
    if (j.k === 'carta') return VENCE[j.e][top.e] || '';
    return 'Vence';
  }
  // Jugadas válidas sin repetir tipo (una por elemento / combo). Devuelve acciones {t:'jugar', ids}.
  function jugadasValidas(J, mano, top) {
    const r = [], visto = {};
    for (const c of mano) {
      if (visto[c.e]) continue; visto[c.e] = 1;
      const j = formarJugada(J, [c]);
      if (j && j.k === 'caos' && !caosPermitida(J)) continue;
      if (!j || !vence(j, top)) continue;
      r.push({ t: 'jugar', ids: [c.id] });
      const par = J.cfg.dobles && c.e !== 'caos' && mano.find(x => x.e === c.e && x.id !== c.id);
      if (par) r.push({ t: 'jugar', ids: [c.id, par.id] });
    }
    if (MODOS[J.modo].ataque) {
      const tipos = Object.keys(visto).filter(e => e !== 'caos'), uno = {}, n = tipos.length;
      mano.forEach(c => { if (uno[c.e] == null) uno[c.e] = c; });
      const prueba = es => { const cs = es.map(e => uno[e]), j = formarJugada(J, cs); if (j && vence(j, top)) r.push({ t: 'jugar', ids: cs.map(c => c.id) }); };
      for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) {
        prueba([tipos[x], tipos[y]]);
        for (let z = y + 1; z < n; z++) prueba([tipos[x], tipos[y], tipos[z]]);
      }
    } else if (MODOS[J.modo].combos) {
      const vc = {};
      for (let x = 0; x < mano.length; x++) for (let y = x + 1; y < mano.length; y++) {
        const j = formarJugada(J, [mano[x], mano[y]]);
        if (!j || vc[j.c]) continue; vc[j.c] = 1;
        if (vence(j, top)) r.push({ t: 'jugar', ids: [mano[x].id, mano[y].id] });
      }
    }
    return r;
  }
  // Cerrado: tomas 1 o 2 cartas (a tu elección), aunque ya tengas 3. En Combos sin pasar del tope de 9.
  function capacidadRobo(J, j) { return Math.max(0, Math.min(2, tope(J) - j.mano.length, J.p.mazo.length)); }

  // ---------- creación ----------
  function crearJuego(cfg) {
    cfg = cfg || {};
    const modo = MODOS[cfg.modo] ? cfg.modo : 'clasico', M = MODOS[modo];
    const lista = Array.isArray(cfg.jugadores) ? cfg.jugadores : [];
    const nuevo = (j, i) => ({
      nombre: String((j && j.nombre) || ('Jugador ' + (i + 1))).slice(0, 16),
      tipo: (j && ['humano', 'bot', 'red', 'mazo'].indexOf(j.tipo) >= 0) ? j.tipo : 'bot',
      nivel: Math.max(1, Math.min(3, (j && j.nivel) | 0 || 2)),
      puntos: 0, ganadas: 0, fuera: false, mano: []
    });
    let jug;
    if (modo === 'solitario') {
      jug = [nuevo(lista[0] || { nombre: 'Tú', tipo: 'humano' }, 0), nuevo({ nombre: 'El Mazo', tipo: 'mazo' }, 1)];
      if (jug[0].tipo === 'mazo') jug[0].tipo = 'bot';
    } else {
      jug = lista.slice(0, M.max).map(nuevo).map(j => { if (j.tipo === 'mazo') j.tipo = 'bot'; return j; });
      if (jug.length < M.min) throw new Error('Se necesitan al menos ' + M.min + ' jugadores');
    }
    const J = {
      v: 1, modo,
      cfg: {
        castigoCaos: cfg.castigoCaos === 'fijo' ? 'fijo' : 'cartas',
        dir: cfg.dir === -1 ? -1 : 1,
        // Regla de la casa (NO está en el documento): si todos pasan y el turno vuelve a quien puso la carta
        // de la mesa, se saca una carta nueva del mazo. Por defecto solo en Combos (sin ella nadie gana en Combos).
        mesaLimpia: cfg.mesaLimpia != null ? !!cfg.mesaLimpia : true, // si todos pasan y vuelve a quien puso la carta: sale carta nueva
        // Cartas Caos: el Clásico y el Solitario permiten elegir jugar con ellas o sin ellas; Familiar y Combos no las usan.
        caos: modo === 'solitario' || modo === 'clasico' ? cfg.caos !== false : M.caos || !!(M.ataque && cfg.reto && cfg.reto.caos),
        reto: M.ataque ? sanearReto(cfg.reto) : null,
        dobles: !!cfg.dobles && !M.combos && modo !== 'solitario',
        caosRemate: !!cfg.caosRemate,                                   // Eclipse: Caos solo con 2 cartas o menos
        topeMano: cfg.topeMano > 0 ? Math.max(3, Math.min(9, cfg.topeMano | 0)) : 0   // Eclipse: tope de cartas en mano (0 = sin tope)
      },
      rs: (cfg.semilla >>> 0) || ((Math.random() * 4294967296) >>> 0),
      jug, np: 0, inicia: -1, campeon: -1, terminado: false, p: null,
      racha: { j: -1, n: 0 } // partidas seguidas ganadas por el mismo jugador ("mantener su racha")
    };
    if (cfg.dir === 0) J.cfg.dir = rnd(J) < 0.5 ? 1 : -1; // dirección al azar
    nuevaPartida(J);
    return J;
  }

  // La partida "siempre se da iniciado por una carta sacada del mazo". Caos no puede abrir:
  // vuelve al mazo en posición al azar (nunca arriba) y se saca otra.
  // La carta inicial nunca es una Caos: si sale, vuelve al mazo en un lugar al azar y se voltea otra.
  // Si el mazo no tiene cartas elementales (imposible con el mazo del juego) no se queda en un bucle.
  function voltearInicial(J, mazo) {
    if (!mazo.length) throw new Error('Mazo vacío al voltear la carta inicial');
    const hayElemental = mazo.some(x => x.e !== 'caos');
    let c = mazo.pop();
    while (hayElemental && c.e === 'caos') { mazo.splice(Math.floor(rnd(J) * (mazo.length + 1)), 0, c); c = mazo.pop(); }
    return { k: 'carta', e: c.e, ids: [c.id], por: -1 };
  }

  function nuevaPartida(J) {
    if (J.terminado) throw new Error('El juego ya terminó');
    const M = MODOS[J.modo];
    J.np++;
    J.jug.forEach(j => { j.mano = []; });
    const p = J.p = { mazo: [], mesa: [], turno: 0, fase: 'turno', quietos: 0, robo: 0, fin: null, rival: null, puestasJ: 0, n: 0, helado: -1 };
    if (J.modo === 'solitario') {
      // Solitario: 2 mitades de 51 (50 sin Caos). A = tu mazo (carta inicial y auxiliares). B = tus 3 cartas + el mazo rival (48/47).
      const todo = barajar(J, crearMazo(J.cfg.caos, J.modo)), mitad = todo.length / 2;
      const A = todo.slice(0, mitad), B = todo.slice(mitad);
      J.jug[0].mano = B.splice(B.length - 3, 3);
      p.mazo = A;
      p.mesa.push(voltearInicial(J, p.mazo));
      p.rival = { mazo: B, puestas: 0, apartadas: [] };
      p.turno = 1; // El mazo rival sale primero
      return J;
    }
    const act = activos(J);
    p.mazo = barajar(J, crearMazo(J.cfg.caos, J.modo, elemsDe(J)));
    const reto = J.cfg.reto;
    if (J.inicia < 0) J.inicia = act[Math.floor(rnd(J) * act.length)];
    else if (J.jug[J.inicia].fuera) J.inicia = siguiente(J, J.inicia);
    const orden = []; let x = J.inicia;
    for (let k = 0; k < act.length; k++) { orden.push(x); x = siguiente(J, x); }
    if (reto) { // la campaña siembra: tú recibes las cartas de la mezcla; el guardián, las de su don
      const sembrar = (i, es) => es.forEach(e => { let k = p.mazo.length - 1; while (k >= 0 && p.mazo[k].e !== e) k--; if (k >= 0 && J.jug[i]) J.jug[i].mano.push(p.mazo.splice(k, 1)[0]); });
      sembrar(0, reto.siembra); sembrar(1, reto.don);
    }
    const cuantas = reto ? reto.mano : M.mano;
    for (let r = 0; r < cuantas; r++) for (const i of orden) if (J.jug[i].mano.length < cuantas) J.jug[i].mano.push(p.mazo.pop());
    p.mesa.push(voltearInicial(J, p.mazo));
    p.turno = J.inicia;
    return J;
  }

  // ---------- acciones ----------
  // Acciones canónicas del jugador en turno (una por tipo de jugada).
  function acciones(J) {
    const p = J.p;
    if (!p || p.fase === 'fin') return [];
    const j = J.jug[p.turno];
    if (j.tipo === 'mazo') return [{ t: 'voltear' }];
    const jug = jugadasValidas(J, j.mano, cima(p));
    if (p.fase === 'robado') return jug.length ? jug : [{ t: 'pasar' }]; // tras robar: si una carta sirve, DEBES jugarla; si no, pasa el turno
    if (jug.length) return jug;
    const cab = capacidadRobo(J, j); // cerrado: roba 1 o 2; solo pasa si el mazo está vacío (o en Combos con 9)
    if (cab > 0) { const r = []; for (let n = 1; n <= cab; n++) r.push({ t: 'robar', n }); return r; }
    return [{ t: 'pasar' }];
  }
  // Valida cualquier acción (acepta cualquier carta del tipo válido, no solo la canónica).
  function esValida(J, a, quien) {
    const p = J.p;
    if (!p || p.fase === 'fin') return 'La partida terminó';
    if (quien != null && quien !== p.turno) return 'No es tu turno';
    if (!a || typeof a !== 'object') return 'Acción vacía';
    const j = J.jug[p.turno];
    if (j.tipo === 'mazo') return a.t === 'voltear' ? '' : 'El mazo solo voltea';
    if (a.t === 'voltear') return 'Solo el mazo voltea';
    const jugs = jugadasValidas(J, j.mano, cima(p));
    if (a.t === 'jugar') {
      const ids = Array.isArray(a.ids) ? a.ids : [];
      if (ids.length < 1 || ids.length > (MODOS[J.modo].ataque ? 3 : 2) || new Set(ids).size !== ids.length) return 'Cartas inválidas';
      const cartas = ids.map(id => j.mano.find(c => c.id === id));
      if (cartas.some(c => !c)) return 'Esa carta no está en tu mano';
      const jg = formarJugada(J, cartas);
      if (!jg) return 'Esa combinación no existe';
      if (jg.k === 'caos' && !caosPermitida(J)) return 'La Caos es un remate: lánzala cuando te queden 2 cartas o menos';
      if (!vence(jg, cima(p))) return 'No se sobrepone a la mesa';
      return '';
    }
    if (a.t === 'robar') {
      if (p.fase !== 'turno') return 'Ya robaste este turno';
      if (jugs.length) return 'Tienes jugada: no estás cerrado';
      const n = a.n | 0, cab = capacidadRobo(J, j);
      if (cab < 1) return 'No puedes robar';
      if (n < 1 || n > cab) return 'Cantidad inválida';
      return '';
    }
    if (a.t === 'pasar') {
      if (jugs.length) return 'Tienes jugada: debes jugar una carta';
      if (p.fase === 'robado') return '';
      if (capacidadRobo(J, j) > 0) return 'Estás cerrado: debes robar';
      return '';
    }
    return 'Acción desconocida';
  }

  // Aplica una acción. Devuelve {ok, ev} o {ok:false, error}. Nunca lanza por acciones inválidas.
  function aplicar(J, a, quien) {
    const r = aplicarBase(J, a, quien);
    if (r.ok) { const n = rebarajar(J); if (n) r.ev.rebarajado = n; }
    return r;
  }
  function aplicarBase(J, a, quien) {
    const err = esValida(J, a, quien);
    if (err) return { ok: false, error: err };
    const p = J.p, i = p.turno, j = J.jug[i];
    p.n++;
    if (a.t === 'voltear') return voltearRival(J);
    if (a.t === 'jugar') {
      const top = cima(p), cartas = a.ids.map(id => j.mano.find(c => c.id === id));
      const jg = formarJugada(J, cartas);
      jg.ids = a.ids.slice(); jg.es = cartas.map(c => c.e); jg.por = i; jg.verbo = verbo(jg, top);
      j.mano = j.mano.filter(c => a.ids.indexOf(c.id) < 0);
      p.mesa.push(jg); p.quietos = 0;
      if (J.modo === 'solitario') p.puestasJ++;
      const ev = { t: 'jugar', p: i, jugada: jg, sobre: top };
      if (p.helado === i) p.helado = -1;
      if (jg.k === 'fusion' && !j.mano.length) finPartida(J, cartas.length === 3 ? 'super' : 'normal', i); // cerrar con súper combo: +3
      else if (jg.k === 'fusion') { atacar(J, i, jg, ev); avanzar(J); }
      else if (jg.k === 'caos') finPartida(J, 'caos', i);
      else if (!j.mano.length || (J.modo === 'solitario' && p.puestasJ >= 3)) finPartida(J, 'normal', i);
      else avanzar(J);
      return { ok: true, ev };
    }
    if (a.t === 'robar') {
      const n = a.n | 0;
      for (let k = 0; k < n; k++) j.mano.push(p.mazo.pop());
      p.robo = n; p.fase = 'robado'; p.quietos = 0;
      return { ok: true, ev: { t: 'robar', p: i, n } };
    }
    // pasar
    if (p.helado === i) p.helado = -1;
    const robo = p.robo;
    if (!robo) p.quietos++;
    const ev = { t: 'pasar', p: i, robo };
    // "El juego se cierra por lógica": una vuelta completa sin jugar ni robar.
    if (J.modo !== 'solitario' && p.quietos >= activos(J).length) finPartida(J, 'cierre', -1);
    else {
      avanzar(J);
      const top = cima(p);
      if (J.cfg.mesaLimpia && J.modo !== 'solitario' && top.por === p.turno && !p.mazo.length) ev.rebarajado = rebarajar(J);
      if (J.cfg.mesaLimpia && J.modo !== 'solitario' && cima(p).por === p.turno && p.mazo.length) {
        p.mesa.push(voltearInicial(J, p.mazo)); p.quietos = 0; ev.limpia = cima(p).e;
      }
    }
    return { ok: true, ev };
  }

  // Combos Ataque: la fusión golpea. Par: el siguiente rival roba 1. Súper combo: todos los rivales roban 2.
  // Rayo: el siguiente roba 1 más. Hielo: el siguiente queda congelado (su próximo turno, sin combos).
  // Metal en la mano: te blinda del golpe y del hielo. Madera: devuelves al mazo una carta tuya (nunca la última).
  function atacar(J, i, jg, ev) {
    const p = J.p, sig = siguiente(J, i), hay = e => jg.es.indexOf(e) >= 0;
    const blancos = jg.es.length === 3 ? activos(J).filter(x => x !== i) : [sig];
    const escudo = x => !(J.cfg.reto && J.cfg.reto.sinEscudo) && J.jug[x].mano.some(c => c.e === 'metal');
    ev.golpes = blancos.filter(x => x !== i).map(x => {
      const r = J.jug[x], g = { p: x, n: 0, escudo: escudo(x) };
      if (g.escudo) return g;
      if (J.cfg.reto && (p.turnos || 0) >= CANSA * activos(J).length) return g; // campaña: a las seis vueltas la mesa se cansa y los golpes ya no hacen robar
      const n = Math.max(0, Math.min((jg.es.length - 1) + (J.cfg.reto ? J.cfg.reto.golpe : 0) + (x === sig && hay('rayo') ? 1 : 0), tope(J) - r.mano.length, p.mazo.length));
      for (let k = 0; k < n; k++) r.mano.push(p.mazo.pop());
      g.n = n;
      return g;
    });
    if (hay('hielo') && sig !== i && !escudo(sig)) { p.helado = sig; ev.helado = sig; }
    const mano = J.jug[i].mano;
    if (hay('madera') && mano.length > 1) {
      const cuenta = {}; mano.forEach(c => { cuenta[c.e] = (cuenta[c.e] || 0) + 1; });
      let k = 0; mano.forEach((c, x) => { if (cuenta[c.e] > cuenta[mano[k].e]) k = x; });
      const c = mano.splice(k, 1)[0];
      p.mazo.splice(Math.floor(rnd(J) * (p.mazo.length + 1)), 0, c); ev.brota = 1;
    }
  }

  // Solitario: el mazo rival voltea su carta. Si se sobrepone, la pone; si no (repetida/no vence), se aparta.
  function voltearRival(J) {
    const p = J.p, R = p.rival;
    if (!R.mazo.length) {
      const g = p.puestasJ > R.puestas ? 0 : R.puestas > p.puestasJ ? 1 : -1;
      finPartida(J, 'agotado', g);
      return { ok: true, ev: { t: 'agotado', p: 1 } };
    }
    const c = R.mazo.pop(), top = cima(p);
    const jg = c.e === 'caos' ? { k: 'caos' } : { k: 'carta', e: c.e };
    if (vence(jg, top)) {
      jg.ids = [c.id]; jg.por = 1; jg.verbo = verbo(jg, top);
      p.mesa.push(jg); R.puestas++;
      if (jg.k === 'caos') finPartida(J, 'caos', 1);
      else if (R.puestas >= 3) finPartida(J, 'normal', 1);
      else avanzar(J);
      return { ok: true, ev: { t: 'jugar', p: 1, jugada: jg, sobre: top } };
    }
    R.apartadas.push(c);
    avanzar(J);
    return { ok: true, ev: { t: 'apartar', p: 1, carta: { id: c.id, e: c.e }, sobre: top } };
  }

  // Mazo vacío (decisión del creador): se barajan las cartas jugadas en la mesa, menos la de arriba, y forman un mazo nuevo.
  function rebarajar(J) {
    const p = J.p;
    if (J.modo === 'solitario' || p.fase === 'fin' || p.mazo.length || p.mesa.length < 2) return 0;
    const top = p.mesa.pop(), cartas = [];
    p.mesa.forEach(m => (m.ids || []).forEach((id, k) => {
      const e = (m.es && m.es[k]) || (m.k === 'caos' ? 'caos' : m.k === 'combo' ? COMBOS[m.c].e[k] : m.k === 'fusion' ? m.es[k] : m.e);
      cartas.push({ id, e });
    }));
    p.mazo = barajar(J, cartas);
    p.mesa = [top];
    return cartas.length;
  }
  function avanzar(J) { const p = J.p; p.turno = siguiente(J, p.turno); p.fase = 'turno'; p.robo = 0; p.turnos = (p.turnos || 0) + 1; }

  // Castigo por cartas en mano al terminar (sin Caos). Ver tabla en docs/GUIA.md.
  function castigo(modo, n) {
    if (modo === 'familiar') return n >= 3 ? -1 : 0;
    if (modo === 'combos') return n >= 2 ? -n : 0;
    if (modo === 'ataque') return -Math.min(4, Math.floor(n / 2)); // cada 2 cartas, −1 (máximo −4)
    return n >= 2 ? -(n - 1) : 0; // clásico: 1→0, 2→-1, 3→-2, 4→-3, 5→-4…
  }
  // Con Caos (según cartas): 1→-1, 2→-2, 3 o más→-3 ("pierden 3 los que quedaron con 4 carta"; la sinopsis: máximo 3)
  function castigoCaosCartas(n) { return -Math.min(n, 3); }

  // Puntaje de una partida (función pura). La usan finPartida y el Anotador de cartas físicas.
  // js: [{ puntos, fuera, n: cartas en mano, caos: tiene la otra carta Caos }]
  function puntuarPartida(modo, castigoCaos, tipo, g, js) {
    const MD = MODOS[modo];
    const delta = js.map((j, i) => {
      if (j.fuera) return 0;
      if (i === g) return tipo === 'caos' ? 5 : tipo === 'super' ? 3 : 2;
      if (tipo === 'caos') return j.caos ? 0 : (castigoCaos === 'fijo' ? -3 : castigoCaosCartas(j.n)); // se salva quien tenga la otra Caos
      return castigo(modo, j.n);
    });
    const puntos = js.map((j, i) => {
      if (j.fuera) return j.puntos;
      let q = j.puntos + delta[i];
      if (MD.piso && q < 0) { delta[i] -= q; q = 0; }
      return q;
    });
    let reparte = -1, peor = 1; // reparte el que más perdió (regla Extra 1)
    js.forEach((j, i) => { if (!j.fuera && delta[i] < peor) { peor = delta[i]; reparte = i; } });
    const fuera = [];
    if (MD.desc) js.forEach((j, i) => { if (!j.fuera && puntos[i] <= DESCALIFICA) fuera.push(i); });
    const sigue = i => !js[i].fuera && fuera.indexOf(i) < 0;
    let campeon = -1;
    js.forEach((j, i) => { if (sigue(i) && puntos[i] >= META) campeon = i; });
    const act = js.map((j, i) => i).filter(sigue);
    if (campeon < 0 && act.length === 1) campeon = act[0];
    if (reparte >= 0 && !sigue(reparte)) reparte = -1;
    return { delta, puntos, fuera, campeon, terminado: campeon >= 0 || act.length <= 1, reparte };
  }

  function finPartida(J, tipo, g) {
    const p = J.p, M = MODOS[J.modo];
    const manos = J.jug.map(j => j.mano.length);
    const cartas = J.jug.map(j => j.mano.map(c => c.e));
    p.fase = 'fin';
    const r = J.racha || (J.racha = { j: -1, n: 0 });
    if (g >= 0) { if (r.j === g) r.n++; else { r.j = g; r.n = 1; } } else { r.j = -1; r.n = 0; }
    if (J.modo === 'solitario') {
      if (g >= 0) J.jug[g].ganadas++;
      p.fin = { tipo, ganador: g, delta: J.jug.map(() => 0), manos, cartas, fuera: [], reparte: -1, mesaN: p.mesa.length, racha: r.n };
      return;
    }
    const R = puntuarPartida(J.modo, J.cfg.castigoCaos, tipo, g, J.jug.map(j => ({ puntos: j.puntos, fuera: j.fuera, n: j.mano.length, caos: j.mano.some(c => c.e === 'caos') })));
    J.jug.forEach((j, i) => { j.puntos = R.puntos[i]; });
    if (g >= 0) J.jug[g].ganadas++;
    R.fuera.forEach(i => { J.jug[i].fuera = true; });
    if (R.terminado) { J.terminado = true; J.campeon = R.campeon; }
    // Inicia la próxima: el ganador (mantiene su racha). Sin ganador: el siguiente de quien inició.
    if (!J.terminado) J.inicia = (g >= 0 && !J.jug[g].fuera) ? g : siguiente(J, J.inicia);
    const delta = R.delta, fuera = R.fuera, reparte = R.reparte;
    J.reparte = reparte; // el que más perdió reparte la siguiente (regla Extra 1)
    p.fin = { tipo, ganador: g, delta, manos, cartas, fuera, reparte, mesaN: p.mesa.length, racha: r.n };
  }

  // ---------- vista (lo que un jugador puede ver) ----------
  function vista(J, yo) {
    const p = J.p, R = p.rival;
    return {
      modo: J.modo, np: J.np, dir: J.cfg.dir, caosRemate: !!J.cfg.caosRemate, dobles: !!J.cfg.dobles, topeMano: J.cfg.topeMano || 0, caosDespierta: caosPermitida(J), castigoCaos: J.cfg.castigoCaos, mesaLimpia: J.cfg.mesaLimpia, yo,
      jug: J.jug.map(j => ({ nombre: j.nombre, tipo: j.tipo, nivel: j.nivel, puntos: j.puntos, ganadas: j.ganadas, fuera: j.fuera, n: j.mano.length })),
      mano: (yo >= 0 && J.jug[yo]) ? J.jug[yo].mano.map(c => ({ id: c.id, e: c.e })) : [],
      mesa: p.mesa.slice(-8).map(m => JSON.parse(JSON.stringify(m))),
      mazo: p.mazo.length, mesaN: p.mesa.length, racha: J.racha || { j: -1, n: 0 }, turno: p.turno, fase: p.fase, robo: p.robo, quietos: p.quietos,
      rival: R ? { mazo: R.mazo.length, puestas: R.puestas, apartadas: R.apartadas.length, ultApartada: R.apartadas.length ? R.apartadas[R.apartadas.length - 1].e : null } : null,
      reparte: J.reparte == null ? -1 : J.reparte,
      puestasJ: p.puestasJ, helado: p.helado == null ? -1 : p.helado,
      fin: p.fin ? JSON.parse(JSON.stringify(p.fin)) : null,
      terminado: J.terminado, campeon: J.campeon, inicia: J.inicia,
      acciones: (p.turno === yo) ? acciones(J) : []
    };
  }

  // ---------- verificación de invariantes (la usa el bot de pruebas) ----------
  function verificar(J) {
    const e = [], p = J.p, M = MODOS[J.modo];
    if (!p) return ['Sin partida'];
    const ids = [];
    J.jug.forEach(j => j.mano.forEach(c => ids.push(c.id)));
    p.mazo.forEach(c => ids.push(c.id));
    p.mesa.forEach(m => (m.ids || []).forEach(id => ids.push(id)));
    if (p.rival) { p.rival.mazo.forEach(c => ids.push(c.id)); p.rival.apartadas.forEach(c => ids.push(c.id)); }
    const total = elemsDe(J).length * POR_ELEMENTO + (J.cfg.caos ? 2 : 0);
    if (ids.length !== total) e.push('Cartas totales ' + ids.length + ' ≠ ' + total);
    if (new Set(ids).size !== ids.length) e.push('Carta duplicada');
    J.jug.forEach((j, i) => {
      if (Number.isFinite(M.tope) && j.mano.length > M.tope) e.push(j.nombre + ' supera el tope: ' + j.mano.length);
      if (j.fuera && p.fase !== 'fin' && j.mano.length) e.push(j.nombre + ' está fuera y tiene cartas');
      if (M.piso && j.puntos < 0) e.push(j.nombre + ' bajo 0 en Familiar');
      if (!J.cfg.caos && J.modo !== 'solitario' && j.mano.some(c => c.e === 'caos')) e.push('Caos en modo sin Caos');
      if (!Number.isFinite(j.puntos)) e.push('Puntos no numéricos');
      if (i === p.turno && j.fuera && p.fase !== 'fin') e.push('Turno de un descalificado');
    });
    const top = cima(p);
    if (!top) e.push('Mesa vacía');
    else if (top.k === 'caos' && p.fase !== 'fin') e.push('Caos en mesa sin fin');
    if (p.fase !== 'fin' && !acciones(J).length) e.push('Sin acciones posibles');
    if (p.fase === 'fin' && !p.fin) e.push('Fin sin resultado');
    return e;
  }

  const Motor = {
    ELEM, NUEVOS, TODOS, POR_ELEMENTO, elementos, elemsDe, sanearReto, totalMazo, PARES, TRIOS, nombreFusion, NOMBRE, VENCE, COMBOS, COMBO_DE, MODOS, META, DESCALIFICA,
    crearJuego, nuevaPartida, acciones, esValida, aplicar, vista, verificar,
    cima, siguiente, activos, formarJugada, vence, jugadasValidas, castigo, puntuarPartida, crearMazo, rnd
  };
  raiz.Motor = Motor;
  if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
})(typeof window !== 'undefined' ? window : globalThis);
