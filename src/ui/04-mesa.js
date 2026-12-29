  // ---------- texto del cartel ----------
  const ap = t => ' <span class="ap">' + t + '</span>'; // un aparte del cartel: lo que pasó además de la jugada
  function textoEvento(ev, v) {
    const t = textoEvento0(ev, v);
    return ev && ev.rebarajado ? t + ap('<b>Se baraja la mesa</b> (+' + ev.rebarajado + ')') : t;
  }
  function textoEvento0(ev, v) {
    const n = i => i >= 0 && v.jug[i] ? esc(v.jug[i].nombre) : 'Mesa';
    if (!ev) {
      const top = v.mesa[v.mesa.length - 1];
      return 'La mesa abre con <b>' + nombreJugada(top) + '</b>' + ap('Inicia: ' + n(v.turno)) + (v.reparte >= 0 && v.jug[v.reparte] ? ap('Reparte: ' + n(v.reparte)) : '');
    }
    if (ev.t === 'jugar') {
      const j = ev.jugada;
      if (j.k === 'caos') return n(ev.p) + ': <b>Caos</b>' + ap('¡Final total!');
      if (j.k === 'combo') return n(ev.p) + ': <b>' + nombreJugada(j) + '</b> vence a ' + nombreJugada(ev.sobre);
      if (j.k === 'fusion') return n(ev.p) + ': <b>' + nombreJugada(j) + '</b> vence a ' + nombreJugada(ev.sobre) + (ev.golpes || []).filter(g => g.escudo || g.n > 0).map(g => ap(n(g.p) + (g.escudo ? ': escudo de metal' : ' +' + g.n))).join('') +
        (ev.helado != null ? ap(n(ev.helado) + ': congelado') : '') + (ev.brota ? ap('La madera recoge una carta') : '');
      const vb = ev.sobre && ev.sobre.k === 'carta' && M.VENCE[j.e] ? (M.VENCE[j.e][ev.sobre.e] || '') : ''; // verbo calculado aquí, nunca recibido
      return n(ev.p) + ': <b>' + (j.ids && j.ids.length > 1 ? 'Doble ' : '') + Nom(j.e) + '</b> ' + vb.toLowerCase() + ' ' + nombreJugada(ev.sobre);
    }
    if (ev.t === 'robar') return n(ev.p) + ': sin salida, roba ' + ev.n;
    if (ev.t === 'pasar') return (ev.robo ? n(ev.p) + ': cede el turno' : n(ev.p) + ': pasa') + (ev.limpia ? ap('Mesa limpia: sale ' + Nom(ev.limpia)) : '');
    if (ev.t === 'apartar') return 'El mazo saca ' + Nom(ev.carta.e) + (ev.sobre && ev.sobre.e === ev.carta.e ? ': repetida' : ': no se sobrepone a ' + nombreJugada(ev.sobre)) + ', se aparta' + ap('<b>Sigues tú</b>');
    if (ev.t === 'agotado') return 'El mazo se agotó';
    return '';
  }

  // ---------- mesa ----------
  const cartaMano = c => c.id == null ? '<div class="c">' + c.html + '</div>' : '<button class="' + c.cls + '" data-a="carta" data-id="' + c.id + '" aria-label="' + c.n + '">' + c.html + '</button>';
  const mesaHTML = v => armarMesa(partesMesa(v));
  function partesMesa(v) {
    const MD = M.MODOS[v.modo], yo = v.yo, top = v.mesa[v.mesa.length - 1], miTurno = v.turno === yo && v.fase !== 'fin';
    const rev = PR.equipado('reverso'), ocho = { ocho: !!MD.ataque };
    // rivales en orden de juego a partir de mí
    const orden = []; const n = v.jug.length;
    for (let k = 1; k < n; k++) orden.push((((yo + v.dir * k) % n) + n) % n);
    const rivales = orden.map(i => {
      const j = v.jug[i], esMazo = j.tipo === 'mazo';
      const cnt = esMazo ? v.rival.mazo : j.n;
      const fan = Array.from({ length: Math.min(esMazo ? 3 : cnt, 5) }, () => A.reverso(rev)).join('');
      const racha = v.racha && v.racha.j === i && v.racha.n >= 2 ? ' racha ×' + v.racha.n : '';
      const est = esMazo ? 'Puestas ' + v.rival.puestas + '/3 · Apartadas ' + v.rival.apartadas : (j.fuera ? 'Fuera' : '★' + j.ganadas + racha + (j.tipo === 'bot' ? ' ' + NIVEL[j.nivel] : j.tipo === 'red' ? ' LAN' : ''));
      const ultima = !esMazo && !j.fuera && j.n === 1 && v.fase !== 'fin';
      const animo = j.fuera ? 'derrota' : v.fase === 'fin' ? (v.fin && v.fin.ganador === i ? 'alegre' : 'derrota') : ultima ? 'alegre' : v.turno === i ? 'pensar' : j.n > 5 ? 'furia' : 'calma';
      return '<div class="rival' + (v.turno === i && v.fase !== 'fin' ? ' turno' : '') + (j.fuera ? ' fuera' : '') + (ultima ? ' ultima' : '') + (v.helado === i ? ' helado' : '') + '" data-j="' + i + '" style="--gi:' + (((i * 37) % 5) - 2) * .6 + 'deg">' + (ultima ? '<span class="aviso1">¡ÚLTIMA!</span>' : '') +
        '<div class="retrato">' + C.cara(j.nombre, animo) + (esMazo ? '' : '<span class="pt' + (j.puntos < 0 ? ' neg' : '') + '">' + j.puntos + '</span>') + '</div><span class="n">' + cnt + '</span>' +
        '<div class="nm" data-no-tr>' + esc(j.nombre) + '</div><div class="abanico">' + fan + '</div><div class="est">' + est + '</div>' +
        (G && G.globos && G.globos[i] && G.globos[i].hasta > Date.now() ? '<span class="globo">' + esc(G.globos[i].t) + '</span>' : '') + '</div>';
    });
    // pila realista: las últimas jugadas apiladas, cada carta con su propio giro
    const ult = v.mesa.slice(-5);
    let pila = '';
    ult.forEach((m, k) => {
      const es = elemsJugada(m), id0 = (m.ids && m.ids[0]) || 0, arriba = k === ult.length - 1;
      const giro = arriba ? ((id0 * 37) % 9) - 4 : ((id0 * 37) % 23) - 11, dx = ((id0 * 13) % 11) - 5, dy = ((id0 * 7) % 9) - 4;
      pila += '<div class="pc' + (arriba ? ' arriba' : '') + '" data-e="' + es[0] + '"><div class="gi" style="transform:translate(' + dx + 'px,' + dy + 'px) rotate(' + giro + 'deg)">' + A.carta(es[0], '', ocho) + (es[1] ? A.carta(es[1], 'combo2', ocho) : '') + (es[2] ? A.carta(es[2], 'combo3', ocho) : '') + '</div></div>';
    });
    const mazoN = v.mazo, solo = v.modo === 'solitario';
    const mazo = (mazoN ? Array.from({ length: Math.min(4, Math.ceil(mazoN / 20)) }, () => A.reverso(rev)).join('') : '<div class="vacio"></div>') + '<span class="cnt">' + (solo ? 'Auxiliar ' : 'Mazo ') + mazoN + '</span>';
    let zonaRival = rivales;
    if (solo) { // Solitario: el mazo rival, sus 3 casillas y las cartas apartadas
      const R = v.rival, cas = k => [0, 1, 2].map(x => '<i class="casilla' + (x < k ? ' on' : '') + '"></i>').join('');
      zonaRival = ['<div class="solo-rival' + (v.turno === 1 && v.fase !== 'fin' ? ' turno' : '') + '" data-j="1">' +
        '<div class="sr-pila">' + (R.mazo ? A.reverso(rev) : '<div class="vacio"></div>') + '<span class="cnt">RIVAL ' + R.mazo + '</span></div>' +
        '<div class="sr-info"><b>EL MAZO</b><div class="casillas">' + cas(R.puestas) + '</div></div>' +
        '<div class="sr-pila">' + (R.ultApartada ? A.carta(R.ultApartada) : '<div class="vacio"></div>') + '<span class="cnt">APARTADAS ' + R.apartadas + '</span></div></div>'];
    }
    // mano
    const jugables = {}, enCombo = {};
    (v.acciones || []).forEach(a => {
      if (a.t !== 'jugar') return;
      const es = a.ids.map(id => (v.mano.find(c => c.id === id) || {}).e);
      if (es.length === 1) jugables[es[0]] = 1; else es.forEach(e => { enCombo[e] = 1; });
    });
    const cubierta = G && G.cubierto;
    const ORD = { fuego: 0, tierra: 1, agua: 2, aire: 3, rayo: 4, metal: 5, madera: 6, hielo: 7, caos: 8 };
    const mio = G && G.orden && G.orden.k === v.np + ':' + yo ? G.orden.ids : [], pos = c => { const k = mio.indexOf(c.id); return k < 0 ? 99 : k; }; // el orden que le dio el jugador manda
    const manoOrd = v.mano.slice().sort((a, b) => pos(a) - pos(b) || ORD[a.e] - ORD[b.e] || a.id - b.id);
    // Con cartas ya elegidas solo brillan las que completan una mezcla que sí vence. Las que solas no alcanzan se marcan aparte.
    const elegidas = MD.combos && G ? G.sel.map(id => (v.mano.find(c => c.id === id) || {}).e).filter(Boolean) : [];
    const completa = e => elegidas.indexOf(e) < 0 && (v.acciones || []).some(a => { if (a.t !== 'jugar' || a.ids.length <= elegidas.length) return false; const es = a.ids.map(id => (v.mano.find(c => c.id === id) || {}).e); return es.indexOf(e) >= 0 && elegidas.every(x => es.indexOf(x) >= 0); });
    const mano = cubierta ? v.mano.map(() => ({ id: null, cls: 'c', html: A.reverso(rev) })) : manoOrd.map(c => {
      const sel = G && G.sel.indexOf(c.id) >= 0;
      const ok = miTurno && (elegidas.length ? sel || completa(c.e) : jugables[c.e] || enCombo[c.e]);
      return { id: c.id, cls: 'c' + (miTurno ? (ok ? jugables[c.e] || elegidas.length ? ' ok' : ' ok mez' : ' no') : '') + (sel ? ' sel' : ''), n: M.NOMBRE[c.e], html: A.carta(c.e, '', ocho) };
    });
    // acciones
    let acc = '', pista = '', puedeRobar = false;
    const nt = v.jug[v.turno];
    if (v.fase === 'fin') { pista = 'Fin de la partida'; }
    else if (miTurno && !cubierta) {
      const robos = v.acciones.filter(a => a.t === 'robar'), pasa = v.acciones.find(a => a.t === 'pasar'), hayJ = v.acciones.some(a => a.t === 'jugar');
      puedeRobar = robos.length > 0;
      robos.forEach(a => { acc += '<button class="btn ms" data-a="robar" data-n="' + a.n + '">Robar ' + a.n + '</button>'; });
      const unaSel = !MD.combos && G.sel.length === 1 && v.mano.find(c => c.id === G.sel[0]);
      if (unaSel) acc += '<button class="btn rj" data-a="lanzar">Lanzar ' + Nom(unaSel.e) + '</button>';
      const dosIguales = !MD.combos && G.sel.length === 2;
      if (dosIguales) acc += '<button class="btn rj" data-a="lanzar">Lanzar ' + esc(seleccionValida(v)) + '</button>';
      if (MD.combos && G.sel.length) acc += '<button class="btn rj" data-a="lanzar"' + (seleccionValida(v) ? '' : ' disabled') + '>Lanzar ' + (seleccionValida(v) ? esc(seleccionValida(v)) : '') + '</button>';
      if (pasa) acc += '<button class="btn" data-a="pasar">' + (v.fase === 'robado' ? 'Pasar turno' : 'Pasar') + '</button>';
      if (unaSel) pista = '<b>' + Nom(unaSel.e) + '</b> ' + (unaSel.e === 'caos' ? '— ¡final total! +5' : (M.VENCE[unaSel.e][top.e] || '').toLowerCase() + ' ' + nombreJugada(top)) + ap(v.dobles && unaSel.e !== 'caos' && v.mano.filter(c => c.e === unaSel.e).length > 1 ? 'Toca la otra igual para lanzar las dos' : 'Toca otra vez para lanzar');
      else if (dosIguales) pista = '<b>' + esc(seleccionValida(v)) + '</b>: dos cartas menos en tu mano' + ap('Toca otra vez para lanzar');
      else if (MD.combos && G.sel.length && seleccionValida(v)) pista = 'Lanzar <b>' + esc(seleccionValida(v)) + '</b>' + ap('Vence a ' + nombreJugada(top));
      else if (MD.combos && G.sel.length) pista = 'Esa mezcla no vence a ' + nombreJugada(top) + '.';
      else if (v.helado === yo) pista = 'Estás congelado: este turno solo puedes jugar cartas sueltas.';
      else if (MD.ataque && hayJ && top.k !== 'carta') pista = 'Para vencer a ' + nombreJugada(top) + ' usa ' + elemsJugada(top).length + ' cartas o más que venzan a cada elemento.';
      else if (v.fase === 'robado') pista = hayJ ? '¡Te sirve! Debes jugar una carta resaltada.' : 'No te sirvió: pasa el turno.';
      else if (hayJ) pista = (v.mano.some(c => c.e === 'caos') ? (v.caosRemate && !v.caosDespierta ? 'Tu CAOS es un remate: lánzala con 2 cartas o menos. ' : '¡Tienes CAOS! ') : '') + 'Para vencer a ' + nombreJugada(top) + ': ' + quienVence(top, v.modo).join(', ') + (MD.ataque ? '. O mezcla 2 o 3 distintas que las cubran.' : MD.combos ? '. Toca 1 o 2 cartas y lanza.' : '.');
      else if (robos.length) pista = 'Estás cerrado: roba ' + (robos.length > 1 ? '1 o 2 cartas (más cartas, más opciones… y más castigo si pierdes).' : '1 carta.');
      else pista = 'Estás cerrado' + (v.mazo ? ' con el tope de cartas' : ' y el mazo está vacío') + ': pasa.';
      const gu = guia(v, top, hayJ, robos); if (gu) pista = '<span class="guia">' + gu + '</span>';
    } else if (nt) pista = 'Turno de ' + esc(nt.nombre) + '…';
    const yoJ = v.jug[yo] || { nombre: '', puntos: 0, ganadas: 0 };
    const info = v.modo === 'solitario' ? '<span class="casillas">' + [0, 1, 2].map(x => '<i class="casilla' + (x < v.puestasJ ? ' on' : '') + '"></i>').join('') + '</span>' : yoJ.puntos + ' pts';
    const miRacha = v.racha && v.racha.j === yo && v.racha.n >= 2 ? ' racha ×' + v.racha.n : '';
    const dirTxt = v.dir === 1 ? '↻' : '↺';
    const muchas = v.mano.length > 3;
    const animoYo = v.fase === 'fin' ? (v.fin && v.fin.ganador === yo ? 'alegre' : 'derrota') : v.mano.length === 1 ? 'alegre' : 'calma';
    const meta = G && G.prob && EXTRA.meta ? EXTRA.meta(v) : '';
    return {
      clave: [v.modo, v.np, yo, n, !!cubierta, !!meta, PR.equipado('tapete')].join('|'), modo: v.modo, tapete: E.tapete(PR.equipado('tapete')), miTurno, solo, muchos: n > 5, meta,
      cab: '<button data-a="menuMesa" aria-label="Menú">☰</button><span class="t"><b>' + MD.n + '</b> <span>Partida ' + v.np + '</span> ' + (solo ? '' : '<span>Meta 10</span> ') + (G && G.red ? '<span>LAN</span>' : '') + '</span>' + (MD.combos ? '<button data-a="verCombos" aria-label="Tabla de combos">⁂</button>' : '<button data-a="verVence" aria-label="Quién vence a quién">?</button>') + '<span class="dir" aria-label="Dirección">' + dirTxt + '</span>',
      rivales: zonaRival, mazo: (puedeRobar ? '<i class="toma" data-a="mazo"></i>' : '') + mazo, pila: pila + '<span class="cnt">' + (solo ? 'Mesa ' + v.mesaN : 'Mesa') + '</span>', cartel: textoEvento(G ? G.ultimo : null, v), pista,
      yo: C.cara(PR.equipado('avatar'), animoYo) + '<span class="quien"><b' + (yoJ.nombre === 'Tú' ? '' : ' data-no-tr') + '>' + esc(yoJ.nombre) + '</b><small>' + (solo ? '' : '★' + yoJ.ganadas + miRacha) + (miTurno ? ' Tu turno' : '') + '</small></span><span class="pts">' + info + '</span>',
      mano, manoCls: 'mano' + (muchas ? ' muchas' : '') + (miTurno ? '' : ' espera'), n: Math.min(v.mano.length, 7), acc,
      cubre: cubierta ? '<div class="cubre">' + A.logo() + '<p class="maq">Pasa el dispositivo a</p><h2>' + esc(yoJ.nombre) + '</h2><button class="btn ms" style="max-width:320px" data-a="destapar">Soy ' + esc(yoJ.nombre) + ': ver mis cartas</button></div>' : ''
    };
  }
  function armarMesa(p) {
    return '<div class="mesa m-' + p.modo + '"><div class="msup">' + p.cab + '</div><div class="rivales' + (p.solo ? ' solo' : '') + (p.muchos ? ' muchos' : '') + '">' + p.rivales.join('') + '</div>' +
      (p.meta ? '<div class="meta-c">' + p.meta + '</div>' : '') + '<div class="centro"><div class="tablero">' + p.tapete + '<div class="mazo">' + p.mazo + '</div><div class="pila">' + p.pila + '</div></div>' +
      '<div class="cartel">' + p.cartel + '</div></div><div class="abajo"><div class="pista">' + p.pista + '</div><div class="yo' + (p.miTurno ? ' turno' : '') + '">' + p.yo + '</div>' +
      '<div class="' + p.manoCls + '" style="--n:' + p.n + '">' + p.mano.map(cartaMano).join('') + '</div><div class="acc">' + p.acc + '</div></div></div>' + p.cubre;
  }
  function seleccionValida(v, ids) {
    const cartas = (ids || G.sel).map(id => v.mano.find(c => c.id === id)).filter(Boolean);
    if (!cartas.length) return '';
    const a = v.acciones.find(x => x.t === 'jugar' && x.ids.length === cartas.length && x.ids.map(id => (v.mano.find(c => c.id === id) || {}).e).sort().join('+') === cartas.map(c => c.e).sort().join('+'));
    if (!a) return '';
    if (cartas.length === 1) return NOM(cartas[0].e);
    if (!M.MODOS[v.modo].combos) return 'Doble ' + Nom(cartas[0].e);
    if (M.MODOS[v.modo].ataque) return M.nombreFusion(cartas.map(c => c.e));
    const k = M.COMBO_DE[cartas.map(c => c.e).sort().join('+')];
    return k ? M.COMBOS[k].n : '';
  }

