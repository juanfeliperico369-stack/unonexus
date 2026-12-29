  // ======================================================================
  // JUEGO (controlador)
  // ======================================================================
  function iniciar(cfg, red, extra) {
    if (G) clearTimeout(G.timer);
    cerrarNivel(); if (VARIANTE === 'eclipse' && cfg.caosRemate == null) cfg = Object.assign({}, cfg, { caosRemate: true });
    const nuevo = !AJ.tutorial, guiada = nuevo && !red && /^(clasico|sincaos|familiar)$/.test(cfg.modo) && !cfg.semilla;
    const J = (guiada && manoFacil(cfg)) || M.crearJuego(cfg);
    const locales = []; J.jug.forEach((j, i) => { if (j.tipo === 'humano') locales.push(i); });
    G = Object.assign({ J, locales, viendo: locales.length ? locales[0] : 0, cubierto: false, ultimo: null, sel: [], timer: 0, red: red || null, contado: 0, cfg, mapaRed: {}, ritualPend: true }, extra || {});
    G.cubierto = locales.length > 1 && J.jug[J.p.turno].tipo === 'humano';
    if (G.cubierto) G.viendo = J.p.turno;
    pantalla = 'mesa';
    cerrarCapa();
    if (nuevo) { AJ.tutorial = true; guardaAJ(); }
    if (guiada) G.guia = { jugo: 0, robo: 0 };
    else if (nuevo && !red) { G.espera = true; pintarMesaSegura(); tutorial(); return; } // nadie juega mientras se leen las reglas
    ciclo();
  }
  // Primera partida: empiezas tú y tienes una sola carta que sirve. Nada más está arreglado: es un reparto normal del mismo mazo.
  function manoFacil(cfg) {
    for (let k = 0; k < 900; k++) {
      const J = M.crearJuego(cfg), p = J.p, j = J.jug[p.turno], ac = M.acciones(J);
      if (j.tipo === 'humano' && !j.mano.some(c => c.e === 'caos') && ac.length === 1 && ac[0].t === 'jugar') return J;
    }
    return null;
  }
  // Lo que dice la guía en cada momento de esa primera partida
  function guia(v, top, hayJ, robos) {
    const g = G && G.guia; if (!g || v.np > 1) return '';
    const t = nombreJugada(top), n = v.mano.length;
    if (v.fase === 'robado') return hayJ ? '¡Te sirvió! Lánzala.' : 'No te sirvió. Pasa: ya vendrá otra.';
    if (robos.length) return 'Ninguna tuya vence a ' + t + '. Toca el mazo para robar.';
    if (!hayJ) return '';
    if (n === 1) return '¡Es la última! Si la lanzas, ganas la partida.';
    if (!g.jugo) return 'Gana quien se quede sin cartas. La que brilla vence a ' + t + ': arrástrala a la mesa.';
    if (/^(fuego|agua)$/.test(top.e) && !g.doble && v.mano.some(c => c.e === (top.e === 'fuego' ? 'agua' : 'fuego'))) return 'Fuego y Agua se vencen entre sí: manda la que llega después.';
    if (g.jugo === 1) return '¡Bien! Lanza otra de las que brillan. Con el botón ? ves quién vence a quién.';
    return '';
  }
  const cerrarNivel = () => document.querySelectorAll('.vuelo,.flash,.impacto').forEach(n => n.remove());
  function tutorial() {
    capa('<div class="cuerpo"><h2 class="tit">ANTES DE EMPEZAR</h2>' + tablaVence(vistaActual().modo) +
      '<p class="ital">Arrastra a la mesa una carta que brille, tírala hacia ella o tócala dos veces. Si ninguna te sirve, toca el mazo para robar. Gana quien se quede sin cartas.</p>' +
      '<button class="btn rj" data-a="cerrar">¡A jugar!</button></div>');
  }
  function vistaActual() { return G.J ? M.vista(G.J, G.viendo) : G.vista; }
  // Cuánto tarda en decidir un rival: más si tiene varias salidas, menos si solo le queda una
  function pensar(J) {
    const ac = M.acciones(J), t = J.jug[J.p.turno];
    if (t.tipo === 'mazo') return ritmo(1300);
    return ritmo((J.p.fase === 'robado' ? 900 : ac.length > 3 ? 2100 : ac.length > 1 ? 1700 : 1250) + Math.random() * 1300);
  }
  // Reserva tiempo para que se vea lo que acaba de pasar; lo siguiente espera hasta entonces
  function pausa(ms) { if (G) G.libre = Math.max(Date.now(), G.libre || 0) + ms; }
  const faltan = () => G ? Math.max(0, (G.libre || 0) - Date.now()) : 0;
  function luego(f, ms) { clearTimeout(G.timer); G.salta = () => { if (!G) return; clearTimeout(G.timer); G.salta = null; G.libre = 0; f(); }; G.timer = setTimeout(G.salta, ms); }
  // ---------- realismo: vuelos de cartas, reparto y volteo de la primera carta ----------
  function volar(desde, hacia, html, retraso, dur) {
    const d = document.createElement('div');
    d.className = 'vuelo'; d.innerHTML = html;
    d.style.cssText = 'left:' + desde.left + 'px;top:' + desde.top + 'px;width:' + desde.width + 'px;height:' + desde.height + 'px';
    document.body.appendChild(d);
    const k = hacia.width / desde.width, dx = hacia.left - desde.left, dy = hacia.top - desde.top;
    const a = d.animate([{ transform: 'none' }, { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + k + ')' }], { delay: retraso, duration: dur, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'both' });
    a.onfinish = a.oncancel = () => d.remove(); E.calma(retraso + dur);
  }
  function rectChico(r, base) { const w = base.width * 0.36; return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - w * 0.7, width: w }; }
  // Al empezar cada partida: el que reparte da las cartas una por una y luego voltea la primera carta del mazo.
  function ritual() {
    if (!G || !G.ritualPend) return;
    G.ritualPend = false;
    const v = vistaActual();
    if (AJ.quieto || G.cubierto || pantalla !== 'mesa') return;
    const mz = document.querySelector('.mazo .carta-svg'); if (!mz) return;
    const o = mz.getBoundingClientRect(); if (!o.width) return;
    const MD = M.MODOS[v.modo], n = v.jug.length, mias = [...document.querySelectorAll('.mano .c')], destinos = [];
    if (v.modo === 'solitario') mias.forEach(el => destinos.push({ el }));
    else {
      const orden = []; let x = v.inicia >= 0 ? v.inicia : v.turno;
      for (let k = 0; k < n; k++) { if (!v.jug[x].fuera) orden.push(x); x = (((x + v.dir) % n) + n) % n; }
      let mia = 0;
      for (let ronda = 0; ronda < MD.mano; ronda++) orden.forEach(i => {
        if (i === v.yo) { if (mias[mia]) destinos.push({ el: mias[mia++] }); }
        else { const el = document.querySelector('[data-j="' + i + '"]'); if (el) destinos.push({ chip: el }); }
      });
    }
    mias.forEach(el => el.classList.add('oculta'));
    const arriba = document.querySelector('.pila .arriba'); if (arriba) arriba.classList.add('tapada');
    const paso = ritmo(Math.max(70, Math.min(170, 3400 / Math.max(1, destinos.length)))), dur = ritmo(520), rev = A.reverso(PR.equipado('reverso'));
    destinos.forEach((d, k) => {
      const r = (d.el || d.chip).getBoundingClientRect();
      volar(o, d.el ? r : rectChico(r, o), rev, k * paso, dur);
      setTimeout(() => { if (d.el) d.el.classList.remove('oculta'); if (k % 2 === 0) SND.reparte(); }, k * paso + dur);
    });
    const total = destinos.length * paso + dur;
    setTimeout(() => { const t = document.querySelector('.pila .arriba'); if (t) { t.classList.remove('tapada'); t.classList.add('volteo'); } SND.carta(); }, total + ritmo(420));
    G.libre = Date.now() + total + ritmo(1500);
  }
  // Cuando un rival roba, sus cartas viajan del mazo a su lugar.
  function vueloRobo(ev, v) {
    if (AJ.quieto || !ev || ev.t !== 'robar' || ev.p === v.yo) return;
    const mz = document.querySelector('.mazo .carta-svg') || document.querySelector('.mazo'), chip = document.querySelector('[data-j="' + ev.p + '"]');
    if (!mz || !chip) return;
    const o = mz.getBoundingClientRect(), r = chip.getBoundingClientRect(), rev = A.reverso(PR.equipado('reverso'));
    for (let k = 0; k < ev.n; k++) volar(o, rectChico(r, o), rev, k * ritmo(380), ritmo(620));
  }
  function guardar() {
    if (!G || !G.J || G.red) return;
    if (G.J.terminado && G.J.p.fase === 'fin') LS.del('partida');
    else LS.set('partida', { J: G.J, locales: G.locales, viendo: G.viendo, cfg: G.cfg, reto: G.reto || null, prob: G.prob || null });
  }
  function ciclo() {
    if (!G) return;
    clearTimeout(G.timer);
    if (!G.J) { pintarMesaSegura(); return; }
    const J = G.J, p = J.p;
    guardar();
    if (G.red && window.Red) difundirVistas();
    if (p.fase === 'fin') {
      pintarMesaSegura();
      contarStats();
      luego(mostrarFin, faltan() + ritmo(1500));
      return;
    }
    const t = J.jug[p.turno];
    if (t.tipo === 'humano') {
      if (G.locales.length > 1 && G.viendo !== p.turno) { G.viendo = p.turno; G.cubierto = true; }
      pintarMesaSegura(); ritual();
      if (!G.cubierto) { const g = G; setTimeout(() => { if (G === g && G.J && !G.J.p.fin) SND.turno(); }, Math.max(0, faltan() - ritmo(500))); }
      G.salta = null;
    } else {
      pintarMesaSegura(); ritual();
      if (t.tipo === 'bot' || t.tipo === 'mazo') { cavilar(J); luego(() => { if (!G || G.J !== J || J.p.fase === 'fin') return; const x = cavilar(J), a = x && x.fin ? x.fin() : x; if (a) hacer(a, p.turno); }, faltan() + pensar(J)); }
    }
  }
  // El rival Difícil simula muchas partidas: lo hace en ratos de 5 ms mientras «piensa», para que la mesa no se atasque
  function cavilar(J) {
    const clave = [J.np, J.p.n, J.p.turno].concat(J.jug[J.p.turno].mano.map(c => c.id)).join(), g = G; if (G.cavila && G.cavila.clave === clave && G.cavila.J === J) return G.cavila.x;
    const x = IA.elegir(J, G.rngIA, true); G.cavila = { clave, J, x };
    if (x && x.paso) { const moler = () => { if (G !== g || g.cavila.x !== x) return; const h = performance.now(); let ya; do ya = x.paso(); while (!ya && performance.now() - h < 5); if (!ya) setTimeout(moler, 14); }; setTimeout(moler, 60); }
    return x;
  }
  // El lugar es el del modo (o el del capítulo) y el elemento de la mesa manda en el clima y en la tinta
  function ambientar(v) {
    const m = v.mesa[v.mesa.length - 1], e = elemsJugada(m)[0];
    document.body.dataset.p = 'mesa'; document.body.dataset.e = e; document.body.style.setProperty('--ac', A.COLOR[e] === '#FFFFFF' ? '#e4ead9' : A.COLOR[e]);
    E.poner(G && G.lugar || C.MODO_LUGAR[v.modo] || 'nexo', e);
  }
  // En la mesa, el gesto de «atrás» de Android no se roba las cartas que se arrastran cerca del borde
  let conGestos = null;
  function gestos(si) { if (si === conGestos) return; conGestos = si; if (window.AndroidApp && window.AndroidApp.gestos) try { window.AndroidApp.gestos(si); } catch (e) {} }
  function pintarMesaSegura() {
    if (pantalla !== 'mesa') return;
    gestos(true);
    try { const v = vistaActual(); ambientar(v); ponerMesa(v); marcarNuevas(v); } catch (e) { console.error(e); aviso('Error al pintar: ' + e.message); }
  }
  // La mesa se cambia por partes: solo se toca lo que de verdad cambió. Lo demás se queda como está, con sus animaciones.
  const LUGARES = { cab: '.msup', meta: '.meta-c', mazo: '.mazo', pila: '.pila', cartel: '.cartel', pista: '.pista', acc: '.acc' };
  function ponerMesa(v) {
    const app = $('#app'), p = partesMesa(v), vieja = app.firstElementChild, a = vieja && vieja.partes;
    if (!a || a.clave !== p.clave || a.G !== G) { soltarCarta(true); app.innerHTML = armarMesa(p); }
    else {
      for (const k in LUGARES) if (a[k] !== p[k]) app.querySelector(LUGARES[k]).innerHTML = p[k];
      const yo = app.querySelector('.yo'); if (a.yo !== p.yo) yo.innerHTML = p.yo; yo.classList.toggle('turno', p.miTurno);
      const R = app.querySelector('.rivales'); p.rivales.forEach((h, k) => { if (a.rivales[k] !== h) { const t = document.createElement('template'); t.innerHTML = h; R.children[k].replaceWith(t.content.firstChild); } });
      const m = app.querySelector('.mano');
      if (lleva && lleva.clon) p.mano = a.mano; // la mano no se toca mientras una carta va en el dedo; al soltarla se pone al día
      else {
        const hay = [...m.children]; m.className = p.manoCls; m.style.setProperty('--n', p.n);
        if (hay.length === p.mano.length && hay.every((el, k) => el.dataset.id === String(p.mano[k].id))) hay.forEach((el, k) => { const c = p.mano[k].cls + (el.classList.contains('nueva') ? ' nueva' : '') + (el.classList.contains('oculta') ? ' oculta' : ''); if (el.className !== c) el.className = c; });
        else m.innerHTML = p.mano.map(cartaMano).join('');
      }
    }
    p.G = G; app.firstElementChild.partes = p;
  }
  // Animación de reparto/robo: las cartas nuevas de mi mano entran desde el mazo; el contador del rival que robó salta.
  function marcarNuevas(v) {
    if (!G) return;
    const clave = v.np + ':' + v.yo, prev = G.manoPrev && G.manoPrev.k === clave ? G.manoPrev.ids : [];
    const nuevas = v.mano.filter(c => prev.indexOf(c.id) < 0).map(c => c.id);
    if (!G.cubierto) G.manoPrev = { k: clave, ids: v.mano.map(c => c.id) };
    const nPrev = G.nPrev && G.nPrev.np === v.np ? G.nPrev.n : null;
    G.nPrev = { np: v.np, n: v.jug.map(j => j.n) };
    if (AJ.quieto || G.cubierto) return;
    let k = 0;
    nuevas.forEach(id => { const el = document.querySelector('.mano .c[data-id="' + id + '"]'); if (el) { el.classList.add('nueva'); el.style.animationDelay = (k++ * ritmo(200)) + 'ms'; el.addEventListener('animationend', () => { el.classList.remove('nueva'); el.style.animationDelay = ''; }, { once: true }); } });
    if (nPrev) v.jug.forEach((j, i) => { if (j.n > nPrev[i]) { const el = document.querySelector('.rival[data-j="' + i + '"]'); if (el) { el.classList.add('robo'); el.addEventListener('animationend', () => el.classList.remove('robo'), { once: true }); } } });
  }
  function rectDe(sel) { const el = document.querySelector(sel); return el ? el.getBoundingClientRect() : null; }
  // Aplica una acción (local o anfitrión). quien = asiento que actúa.
  function hacer(a, quien, rectOrigen) {
    if (!G || !G.J) return { ok: false };
    const origen = rectOrigen || rectDe('[data-j="' + quien + '"]') || rectDe('.yo');
    const r = M.aplicar(G.J, a, quien);
    if (!r.ok) {
      const t = G.J.jug[quien];
      if (t && t.tipo === 'humano') { aviso(r.error); SND.error(); }
      return r;
    }
    G.ultimo = r.ev; G.sel = [];
    if (r.ev.t === 'jugar' && (G.red ? quien === (G.asientoLocal || 0) : G.locales.indexOf(quien) >= 0)) { G.jugados = G.jugados || {}; elemsJugada(r.ev.jugada).forEach(e => { G.jugados[e] = 1; }); }
    if (G.guia && G.locales.indexOf(quien) >= 0) { if (r.ev.t === 'jugar') { if (/^(fuego|agua)$/.test(r.ev.jugada.e) && /^(fuego|agua)$/.test(r.ev.sobre.e)) G.guia.doble = 1; G.guia.jugo++; } }
    disparar('evento', r.ev, M.vista(G.J, -1));
    const tv = rectOrigen && rectOrigen.tv;
    tiempos(r.ev, tv);
    ciclo();
    efectos(r.ev, tv);
    animar(r.ev, r.ev.t === 'jugar' ? origen : null);
    vueloRobo(r.ev, vistaActual());
    return r;
  }
  // Tiempo que necesita cada suceso para verse y leerse
  const vuelo = tv => tv ? Math.min(tv, ritmo(T_VUELO)) : ritmo(T_VUELO); // una carta soltada con la mano llega antes
  function tiempos(ev, tv) {
    if (!ev) return; G.libre = 0;
    if (ev.t === 'jugar') pausa(vuelo(tv) + (ev.jugada.k === 'caos' ? (AJ.quieto ? 200 : T_CAOS) : ritmo(T_LEER + (ev.golpes && ev.golpes.length ? 900 : 0))));
    else if (ev.t === 'robar') pausa(ritmo(420 + ev.n * 400));
    else pausa(ritmo(ev.limpia ? 1700 : 800));
  }
  const mio = p => misAsientos().indexOf(p) >= 0;
  function efectos(ev, tv) {
    if (!ev) return;
    if (ev.t === 'jugar') {
      const llega = vuelo(tv), e = elemsJugada(ev.jugada)[0];
      E.calma(llega); if (!tv) SND.carta();
      if (ev.jugada.k === 'caos') setTimeout(() => { if (pantalla !== 'mesa') return; SND.caos(); if (!AJ.quieto) E.remate(mio(ev.p) ? PR.equipado('remate') : 'vortice', T_CAOS); }, llega);
      else setTimeout(() => {
        if (pantalla !== 'mesa') return; SND.golpe(e); SND.carta(e);
        if (AJ.quieto) return;
        const m = document.querySelector('.mesa'); if (m) { m.classList.add('tiembla'); setTimeout(() => m.classList.remove('tiembla'), 260); }
        const j = ev.jugada, txt = j.k === 'fusion' ? '¡' + M.nombreFusion(j.es).toUpperCase() + '!' : j.k === 'combo' ? '¡' + M.COMBOS[j.c].n.toUpperCase() + '!' : C.VOZ[e];
        E.impacto(window.I18N ? I18N.t(txt) : txt, A.COLOR[e], mio(ev.p) ? PR.equipado('golpe') : (C.GENTE[(vistaActual().jug[ev.p] || {}).nombre] ? Object.keys(C.FORMAS)[ev.p % 8] : 'estallido'), ritmo(1150));
      }, llega);
    } else if (ev.t === 'robar') SND.robar();
    else if (ev.t === 'pasar' || ev.t === 'apartar') SND.pasar();
  }
  function animar(ev, origen) {
    if (AJ.quieto || !origen) return;
    const el = document.querySelector('.pila .arriba'); if (!el) return;
    const d = el.getBoundingClientRect(); if (!d.width) return;
    const dx = origen.left + origen.width / 2 - (d.left + d.width / 2), dy = origen.top + origen.height / 2 - (d.top + d.height / 2);
    const s = Math.max(0.25, Math.min(1.2, origen.width / d.width));
    el.classList.add('vuela'); const jv = ev.jugada && elemsJugada(ev.jugada)[0]; E.rastro(el, A.COLOR[jv] || '#e4ead9', ritmo(T_VUELO));
    el.animate([{ transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + s + ') rotate(' + (origen.giro || 0) + 'deg)' }, { transform: 'none' }],
      { duration: vuelo(origen.tv), easing: origen.tv ? 'cubic-bezier(.15,.75,.3,1)' : 'cubic-bezier(.3,.7,.2,1)' }).onfinish = () => el.classList.remove('vuela');
  }
  // Acción del jugador de este dispositivo
  function jugadorActua(a, rect) {
    if (!G) return;
    const v = vistaActual();
    if (v.turno !== v.yo || v.fase === 'fin') { aviso('No es tu turno'); return; }
    if (G.J) hacer(a, v.yo, rect);
    else if (window.Red) { G.rectPend = rect; window.Red.enviar({ t: 'accion', a }); }
  }
  function contarStats() {
    const J = G.J; if (!J || G.contado === J.np || !J.p.fin) return;
    G.contado = J.np;
    const f = J.p.fin, loc = G.red ? [G.asientoLocal || 0] : G.locales;
    if (!loc.length) return;
    const datos = { v: M.vista(J, loc[0]), locales: loc, red: !!G.red, jugados: G.jugados || {}, G };
    if (J.modo === 'solitario') { if (f.ganador === 0) ST.soloG++; else if (f.ganador === 1) ST.soloP++; guardaST(); disparar('finPartida', datos); return; }
    ST.partidas++;
    if (loc.indexOf(f.ganador) >= 0) { ST.ganadas++; if (f.tipo === 'caos') ST.caos++; }
    if (J.terminado && loc.indexOf(J.campeon) >= 0) ST.coronas++;
    guardaST();
    if (J.terminado) registrarHistorial(M.vista(J, -1));
    disparar('finPartida', datos);
    if (J.terminado) disparar('finJuego', datos);
  }
  // Historial de juegos terminados (se guarda en el dispositivo y se exporta con tus datos)
  function registrarHistorial(v) {
    const h = LS.get('historial', []);
    h.unshift({ fecha: new Date().toISOString(), modo: v.modo, partidas: v.np, campeon: v.campeon >= 0 ? v.jug[v.campeon].nombre : null, lan: !!(G && G.red),
      jugadores: v.jug.map(j => ({ nombre: j.nombre, tipo: j.tipo, puntos: j.puntos, ganadas: j.ganadas, fuera: j.fuera })) });
    LS.set('historial', h.slice(0, 100));
  }

