/* HILVANA (nombre provisional) · Cartas para Historias — prototipo jugable (pasar el celular). Un juego de OneZero por Infinite Tree.
 * Modos: Clásico (3 cartas), En orden (usar las 3 en el orden sacado), Cadena (una historia entre todos),
 * Rápido (cadena con 10 o 5 s) y Clasificatoria (cadena con 3 vidas: el último en pie gana). */
(function () {
  'use strict';
  const H = window.HISTORIAS, $ = s => document.querySelector(s), app = () => $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const limpiar = s => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 16);
  const MODOS = {
    clasico: { n: 'Clásico', d: 'Cada jugador recibe un personaje, un objeto y un lugar, y cuenta una historia con los tres.', t: 60, cadena: false },
    orden: { n: 'En orden', d: 'Como el clásico, pero debes usar las cartas en el orden en que salieron. Más difícil, más puntos.', t: 75, cadena: false },
    cadena: { n: 'Cadena', d: 'Una sola historia entre todos: cada turno sacas una carta y continúas la historia.', t: 20, cadena: true },
    rapido: { n: 'Rápido', d: 'Cadena a toda velocidad: 10 o 5 segundos para decir algo con tu carta.', t: 10, cadena: true },
    clasificatoria: { n: 'Clasificatoria', d: 'Cadena con 3 vidas. Si no logras continuar, pierdes una. El último en pie es el más pro.', t: 20, cadena: true, vidas: 3 }
  };
  let CFG = { modo: 'clasico', tiempo: 60, meta: 10, jugadores: ['Jugador 1', 'Jugador 2', 'Jugador 3'] };
  let S = null, reloj = 0, ctx = null;
  const barajar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function sacar(tipo) {
    if (!S.mazo.length) S.mazo = barajar(H.cartas.slice());
    if (!tipo) return S.mazo.pop();
    const i = S.mazo.findIndex(c => c[0] === tipo);
    return i >= 0 ? S.mazo.splice(i, 1)[0] : (S.mazo = barajar(H.cartas.slice()), sacar(tipo));
  }
  const proposito = () => { if (!S.props.length) S.props = barajar(H.propositos.slice()); return S.props.pop(); };
  function pitido(f, d) { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + d); } catch (e) {} }
  const carta = c => '<div class="carta ' + c[0] + '"><span class="emo">' + c[1] + '</span><b>' + esc(c[2]) + '</b><small>' + c[0].toUpperCase() + '</small></div>';
  const activos = () => S.jug.filter(j => !j.fuera);
  // ---------- pantallas ----------
  function inicio() {
    const M = MODOS[CFG.modo];
    app().innerHTML = '<div class="pag"><h1>HILVANA<b>CARTAS PARA HISTORIAS</b></h1><p class="lema">Inventa rápido. Que tenga lógica. <small>(nombre provisional)</small></p>' +
      '<span class="campo">Modo</span><div>' + Object.keys(MODOS).map(k => '<button class="chip' + (CFG.modo === k ? ' on' : '') + '" data-a="modo" data-v="' + k + '">' + MODOS[k].n + '</button>').join('') + '</div>' +
      '<p class="nota">' + M.d + '</p>' +
      '<span class="campo">Tiempo por turno</span><div>' + (CFG.modo === 'rapido' ? [10, 5] : [20, 30, 45, 60, 75, 90]).map(t => '<button class="chip' + (CFG.tiempo === t ? ' on' : '') + '" data-a="tiempo" data-v="' + t + '">' + t + ' s</button>').join('') + '</div>' +
      (M.vidas ? '' : '<span class="campo">Gana quien llegue a</span><div>' + [5, 10, 15].map(m => '<button class="chip' + (CFG.meta === m ? ' on' : '') + '" data-a="meta" data-v="' + m + '">' + m + ' puntos</button>').join('') + '</div>') +
      '<span class="campo">Jugadores (' + CFG.jugadores.length + ' de 2–10)</span>' +
      CFG.jugadores.map((n, i) => '<div class="fila"><input data-i="' + i + '" value="' + esc(n) + '" maxlength="16" aria-label="Nombre"><button class="mini" data-a="quitar" data-i="' + i + '"' + (CFG.jugadores.length <= 2 ? ' disabled' : '') + '>✕</button></div>').join('') +
      '<button class="btn" data-a="mas"' + (CFG.jugadores.length >= 10 ? ' disabled' : '') + '>+ Jugador</button>' +
      '<button class="btn rj" data-a="empezar">Empezar</button><p class="creditos">Prototipo · un juego de <b>OneZero</b> por <b>Infinite Tree</b></p></div>';
  }
  function empezar() {
    const M = MODOS[CFG.modo];
    S = { modo: CFG.modo, M, t: CFG.tiempo, meta: CFG.meta, mazo: barajar(H.cartas.slice()), props: barajar(H.propositos.slice()), turno: 0, hilo: [], prop: '',
      jug: CFG.jugadores.map(n => ({ nombre: limpiar(n) || 'Jugador', pts: 0, vidas: M.vidas || 0, fuera: false })) };
    S.prop = proposito();
    cubierta();
  }
  // Pasa el celular al siguiente
  function cubierta() {
    clearInterval(reloj);
    const j = S.jug[S.turno];
    app().innerHTML = '<div class="pag centro">' + marcador() + '<p class="campo">Propósito de la historia</p><div class="papel">' + esc(S.prop) + '</div>' +
      (S.M.cadena && S.hilo.length ? '<p class="campo">La historia va así</p><div class="hilo">' + S.hilo.map(x => '<span>' + x.c[1] + ' ' + esc(x.c[2]) + ' <i>(' + esc(x.j) + ')</i></span>').join(' → ') + '</div>' : '') +
      '<p class="maq">Turno de</p><h2>' + esc(j.nombre) + '</h2><button class="btn ms" data-a="ver">' + (S.M.cadena ? 'Sacar mi carta' : 'Ver mis cartas') + '</button>' +
      '<button class="btn" data-a="nuevoProp">Cambiar propósito</button><button class="btn" data-a="salir">Salir</button></div>';
  }
  function ver() {
    const j = S.jug[S.turno];
    if (S.M.cadena) { S.mias = [sacar()]; }
    else { S.mias = barajar([sacar('personaje'), sacar('objeto'), sacar('lugar')]); }
    app().innerHTML = '<div class="pag centro"><p class="campo">' + esc(j.nombre) + ' · ' + esc(S.prop) + '</p><div class="cartas">' +
      S.mias.map((c, i) => (S.modo === 'orden' ? '<div class="num">' + (i + 1) + '</div>' : '') + carta(c)).join('') + '</div>' +
      '<p class="nota">' + (S.M.cadena ? 'Continúa la historia usando tu carta. Que tenga lógica con lo anterior y con el propósito.' : S.modo === 'orden' ? 'Usa las 3 cartas en este orden: 1, 2 y 3.' : 'Usa las 3 cartas en una historia verosímil.') + '</p>' +
      '<button class="btn rj" data-a="contar">¡A contar! (' + S.t + ' s)</button></div>';
  }
  function contar() {
    let quedan = S.t;
    const pinta = () => { const r = $('#reloj'); if (r) { r.textContent = quedan; r.style.setProperty('--p', (quedan / S.t * 100) + '%'); r.classList.toggle('urge', quedan <= 3); } };
    app().innerHTML = '<div class="pag centro"><div class="cartas peq">' + S.mias.map(carta).join('') + '</div><div id="reloj" class="reloj">' + quedan + '</div>' +
      '<p class="papel peq">' + esc(S.prop) + '</p><button class="btn ms" data-a="termine">Terminé</button></div>';
    pinta(); pitido(660, 0.12);
    reloj = setInterval(() => {
      quedan--; pinta();
      if (quedan <= 3 && quedan > 0) pitido(880, 0.08);
      if (quedan <= 0) { clearInterval(reloj); pitido(330, 0.4); try { navigator.vibrate && navigator.vibrate([200, 80, 200]); } catch (e) {} votar(true); }
    }, 1000);
  }
  // El grupo juzga: ¿tuvo lógica y usó sus cartas?
  function votar(tiempoAgotado) {
    clearInterval(reloj);
    const j = S.jug[S.turno];
    app().innerHTML = '<div class="pag centro"><h2>' + (tiempoAgotado ? '¡Tiempo!' : esc(j.nombre) + ' terminó') + '</h2>' +
      '<p class="lema">El grupo decide: ¿la historia fue verosímil y usó ' + (S.M.cadena ? 'su carta' : 'sus cartas') + '?</p>' +
      '<button class="btn ok" data-a="voto" data-v="si">Sí, ¡bien contada!</button>' +
      (S.M.cadena ? '' : '<button class="btn ms" data-a="voto" data-v="medio">A medias</button>') +
      '<button class="btn rj" data-a="voto" data-v="no">' + (tiempoAgotado ? 'No alcanzó a decir nada' : 'No, sin lógica') + '</button></div>';
  }
  function voto(v) {
    const j = S.jug[S.turno];
    if (v === 'si') j.pts += S.M.cadena ? 1 : (S.modo === 'orden' ? 3 : 2);
    else if (v === 'medio') j.pts += 1;
    else { j.pts -= 1; if (S.M.vidas) { j.vidas--; if (j.vidas <= 0) j.fuera = true; } }
    if (S.M.cadena && v === 'si') S.hilo.push({ c: S.mias[0], j: j.nombre });
    // ¿terminó?
    const vivos = activos();
    if (S.M.vidas ? vivos.length <= 1 : S.jug.some(x => x.pts >= S.meta)) return final();
    do { S.turno = (S.turno + 1) % S.jug.length; } while (S.jug[S.turno].fuera);
    if (!S.M.cadena) S.prop = proposito();
    cubierta();
  }
  function final() {
    const orden = S.jug.slice().sort((a, b) => (a.fuera - b.fuera) || (b.pts - a.pts));
    pitido(523, 0.15); setTimeout(() => pitido(784, 0.25), 150);
    app().innerHTML = '<div class="pag centro"><p class="maq">' + (S.M.vidas ? 'El último en pie' : 'Primero en llegar a ' + S.meta) + '</p><h1 class="corona">' + esc(orden[0].nombre) + '</h1>' +
      '<p class="lema">¡Mejor cuentacuentos!</p>' + marcador() + (S.hilo.length ? '<p class="campo">La historia completa</p><div class="hilo">' + S.hilo.map(x => x.c[1] + ' ' + esc(x.c[2])).join(' → ') + '</div>' : '') +
      '<button class="btn rj" data-a="empezar">Otra vez</button><button class="btn" data-a="salir">Inicio</button></div>';
  }
  function marcador() {
    return '<table class="marc">' + S.jug.map((j, i) => '<tr class="' + (i === S.turno ? 'yo' : '') + (j.fuera ? ' fuera' : '') + '"><td>' + esc(j.nombre) + '</td><td>' + (S.M.vidas ? '❤'.repeat(Math.max(0, j.vidas)) + (j.fuera ? ' FUERA' : '') : '') + '</td><td class="pts">' + j.pts + '</td></tr>').join('') + '</table>';
  }
  // ---------- eventos ----------
  const ACC = {
    modo: b => { CFG.modo = b.dataset.v; CFG.tiempo = MODOS[CFG.modo].t; inicio(); },
    tiempo: b => { CFG.tiempo = +b.dataset.v; inicio(); },
    meta: b => { CFG.meta = +b.dataset.v; inicio(); },
    mas: () => { CFG.jugadores.push('Jugador ' + (CFG.jugadores.length + 1)); inicio(); },
    quitar: b => { CFG.jugadores.splice(+b.dataset.i, 1); inicio(); },
    empezar, ver, contar, termine: () => votar(false), voto: b => voto(b.dataset.v),
    nuevoProp: () => { S.prop = proposito(); cubierta(); },
    salir: () => { clearInterval(reloj); S = null; inicio(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && ACC[b.dataset.a]) ACC[b.dataset.a](b); });
  document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.i != null && e.target.tagName === 'INPUT') CFG.jugadores[+e.target.dataset.i] = limpiar(e.target.value); });
  window.Historias = { ACC, get S() { return S; } };
  inicio();
})();
