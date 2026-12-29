/* NEXUS CAOS — El juego alrededor de la mesa (3.0): portada con la rueda, lugares de cada modo, historia y códice,
 * colección, tienda, subida de nivel y anuncios. Se cuelga de ui.js por window.NexusUI; las reglas no se tocan aquí. */
(function () {
  'use strict';
  const U = window.NexusUI, M = window.Motor, A = window.Arte, C = window.Comic, E = window.Escena, PR = window.Progreso, H = window.Historia, SND = window.Sonido, CFG = window.NexusConfig;
  const { esc, LS, AJ, VISTAS, ACC, EXTRA, on } = U, $ = s => document.querySelector(s);
  const tr = t => window.I18N ? window.I18N.t(t) : t;
  PR.cargar(LS.get('progreso', null), p => LS.set('progreso', p));

  // ====================================================================== LUGARES DE LOS MODOS
  const MODO = {
    clasico: ['Clásico', 'El Nexo', 'El original. Tres cartas, dos Caos sueltas en el mazo y un solo rey.', '#c42222', 'caos'],
    sincaos: ['Sin Caos', 'El jardín en calma', 'Las reglas del Clásico, sin las cartas Caos. Nadie termina la partida de golpe.', '#5f9a93', 'calma'],
    familiar: ['Familiar', 'La fogata', 'Para la casa y los niños: sin Caos, nadie queda fuera y nadie baja de cero.', '#e2662c', 'fuego'],
    solitario: ['Solitario', 'El faro', 'Tú contra el mazo. Gana quien ponga primero tres cartas.', '#4f86a6', 'agua'],
    combos: ['Combos', 'El taller', 'Seis cartas en la mano. Junta dos elementos en una sola jugada.', '#c98f45', 'madera'],
    ataque: ['Combos Ataque', 'La tormenta', 'Ocho elementos. Mezcla dos o tres cartas, golpea, congela y protégete.', '#8d7bc4', 'rayo']
  };
  const RUEDA = ['sincaos', 'familiar', 'solitario', 'combos', 'ataque'];
  let modo = 'clasico', giro = 0, foco = 0, fila = [];

  const barraNivel = () => { const p = PR.P, tope = p.nivel >= PR.TOPE; return '<div class="xp" role="progressbar" aria-label="Experiencia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + (tope ? 100 : Math.floor(p.xp / PR.cuesta(p.nivel) * 100)) + '"><i style="width:' + (tope ? 100 : p.xp / PR.cuesta(p.nivel) * 100).toFixed(1) + '%"></i></div>'; };
  const cabeza = () => { const p = PR.P, ti = PR.equipado('titulo'); return '<header class="cab"><button class="yo-ficha" data-a="coleccion" aria-label="Tu colección">' + C.cara(PR.equipado('avatar'), 'calma') + '<span><b' + (AJ.nombre === 'Tú' ? '' : ' data-no-tr') + '>' + esc(AJ.nombre) + '</b><small>' + (ti !== 'nadie' ? PR.nombreDe('titulo', ti) : 'Nivel ' + p.nivel) + '</small>' + barraNivel() + '</span></button><span class="moneda" aria-label="Esencia">' + gota() + p.esencia + '</span><button class="redondo" data-a="ajustes" aria-label="Ajustes">⚙</button></header>'; };
  const gota = () => '<svg class="gota" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1L18 12 14 22H6L2 12Z" fill="var(--ac)" stroke="#1c1230" stroke-width="2"/><path d="M10 1L7 12 10 22" fill="none" stroke="#1c1230" stroke-width="1.4"/></svg>';

  // --- la rueda ---
  function aro() {
    const EL = ['fuego', 'madera', 'rayo', 'tierra', 'hielo', 'agua', 'metal', 'aire'], pol = (r, a) => (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1);
    return '<svg class="aro" viewBox="0 0 200 200" aria-hidden="true">' + EL.map((e, k) => { const a = k / 8 * 6.2832 - 1.5708, w = .3927, d = 'M' + pol(52, a - w) + 'L' + pol(96 + (k % 3), a - w) + 'A97 97 0 0 1 ' + pol(97, a + w) + 'L' + pol(53, a + w) + 'A52 52 0 0 0 ' + pol(52, a - w) + 'Z'; return '<path d="' + d + '" fill="' + A.COLOR[e] + '" stroke="#1c1230" stroke-width="2.6"/><path d="' + d + '" fill="url(#nx-puntos2)" opacity=".7"/>'; }).join('') + '</svg>';
  }
  VISTAS.inicio = () => {
    const hay = !!LS.get('partida', null), sig = H.siguiente(PR.P.caps), listo = sig && abierto(sig[0], sig[1]), R = AJ.tutorial && EXTRA.retoHoy ? EXTRA.retoHoy() : null;
    const aparte = R && !R.hecho ? '<button class="btn cap" data-a="reto"><small>' + (R.dias ? 'Llevas ' + R.dias + (R.dias > 1 ? ' días seguidos' : ' día') : 'Uno nuevo cada día') + '</small> Reto del día</button>' : listo && AJ.tutorial ? '<button class="btn cap" data-a="capitulo" data-v="' + H.id(sig[0], sig[1]) + '"><small>Sigue la historia</small> ' + H.cap(sig[0], sig[1]).titulo + '</button>' : '';
    return '<div class="portada">' + cabeza() + '<h1 class="marca">' + C.rotulo() + '</h1>' +
      '<div class="rueda" id="rueda">' + aro() + RUEDA.map((m, k) => '<button class="nodo" data-a="lugar" data-v="' + m + '" data-k="' + k + '" style="--mc:' + MODO[m][3] + '"><span class="ojo">' + C.lugar(C.MODO_LUGAR[m]) + '</span><b>' + MODO[m][0] + '</b></button>').join('') +
      '<button class="nucleo" data-a="lugar" data-v="clasico"><span class="ojo">' + C.lugar('nexo') + '</span><b>Clásico</b></button></div>' +
      '<div class="bajo"><p class="lema" id="lema" aria-live="polite"></p>' +
      '<div class="arranque' + (aparte ? ' dos' : '') + '">' + (hay ? '<button class="btn ms" data-a="continuar">Continuar partida</button>' : '<button class="btn rj" data-a="jugarYa">Jugar</button>') + aparte + '</div>' +
      '<nav class="muelle">' + [['historia', 'Historia', '<path d="M4 5l8 3 8-3v14l-8 3-8-3zM12 8v14"/>'], ['coleccion', 'Colección', '<path d="M5 4h10v15H5zM15 6l5 1-3 14-5-1"/>'], ['tienda', 'Tienda', '<path d="M4 9l2-5h12l2 5v2H4zM6 11v9h12v-9M10 20v-5h4v5"/>'], ['mas', 'Más', '<path d="M5 6h14M5 12h14M5 18h14"/>']].map(q => '<button data-a="' + q[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + q[2] + '</svg>' + q[1] + (q[0] === 'historia' && listo ? '<i class="punto"></i>' : '') + '</button>').join('') + '</nav></div></div>';
  };
  function colocar() {
    const r = $('#rueda'); if (!r) return;
    r.querySelector('.aro').style.transform = 'rotate(' + giro.toFixed(2) + 'deg)';
    let mejor = 0, dist = 1e9;
    r.querySelectorAll('.nodo').forEach((n, k) => { const a = k * 72 + giro; n.style.setProperty('--a', (a - 90).toFixed(2) + 'deg'); const d = Math.abs((((a % 360) + 540) % 360) - 180); if (d < dist) { dist = d; mejor = k; } });
    if (mejor !== foco || !colocar.dicho) { if (colocar.dicho) { SND.toque(); } foco = mejor; decir(); }
  }
  function decir() { colocar.dicho = 1; const l = $('#lema'), m = MODO[RUEDA[foco]]; if (l) l.innerHTML = '<b>' + m[1] + '</b> ' + m[2]; document.querySelectorAll('.nodo').forEach((n, k) => n.classList.toggle('foco', k === foco)); }
  let dedo = null, vel = 0, rueda2 = 0;
  const angulo = (e, r) => Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958;
  document.addEventListener('pointerdown', e => { const r = e.target.closest && e.target.closest('#rueda'); if (!r) return; cancelAnimationFrame(rueda2); dedo = { r, id: e.pointerId, a: angulo(e, r.getBoundingClientRect()), g: giro, x: e.clientX, y: e.clientY, movio: false, t: e.timeStamp }; vel = 0; });
  document.addEventListener('pointermove', e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    if (!dedo.movio && Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) < 10) return;
    const a = angulo(e, dedo.r.getBoundingClientRect()); let d = a - dedo.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    dedo.movio = true; dedo.a = a; vel = d / Math.max(6, e.timeStamp - dedo.t) * 16; dedo.t = e.timeStamp; giro += d; colocar();
  });
  const alzar = e => { if (!dedo || e.pointerId !== dedo.id) return; const m = dedo.movio; dedo = null; if (m) { alzar.hubo = true; setTimeout(() => { alzar.hubo = false; }, 80); rodar(); } };
  document.addEventListener('pointerup', alzar); document.addEventListener('pointercancel', alzar);
  document.addEventListener('click', e => { if (alzar.hubo && e.target.closest('#rueda')) { e.stopPropagation(); e.preventDefault(); alzar.hubo = false; } }, true);
  // Inercia y luego se acomoda en el modo más cercano
  function rodar(meta) {
    cancelAnimationFrame(rueda2); vel = Math.max(-22, Math.min(22, vel));
    const paso = () => {
      if (!$('#rueda')) return;
      if (meta == null && Math.abs(vel) > 1.2) { giro += vel; vel *= .94; }
      else { if (meta == null) meta = Math.round(giro / 72) * 72; giro += (meta - giro) * (AJ.quieto ? 1 : .16); if (Math.abs(meta - giro) < .15) { giro = meta; colocar(); return; } }
      colocar(); rueda2 = requestAnimationFrame(paso);
    }; paso();
  }
  document.addEventListener('wheel', e => { if (U.pantalla === 'inicio' && e.target.closest('#rueda')) rodar(Math.round(giro / 72) * 72 + (e.deltaY > 0 ? 72 : -72)); }, { passive: true });
  document.addEventListener('keydown', e => {
    if (U.pantalla !== 'inicio' || $('#capa')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { rodar(Math.round(giro / 72) * 72 + (e.key === 'ArrowRight' ? -72 : 72)); e.preventDefault(); }
    else if (e.key === 'Enter' && (e.target === document.body || !e.target.closest('button'))) abrirModo(RUEDA[foco]);
  });

  // --- el lugar de un modo ---
  const mesaDe = m => { const MD = M.MODOS[m]; return Math.max(1, Math.min(MD.max - 1, AJ.rivales || 3)); };
  function elegirFila() {
    const n = mesaDe(modo), base = M.MODOS[modo].ataque ? U.NOMBRES_8.concat(U.NOMBRES_BOT) : U.NOMBRES_BOT.concat(U.NOMBRES_8);
    fila = fila.filter(x => base.indexOf(x) >= 0).slice(0, n);
    const libres = base.slice(0, 12).filter(x => fila.indexOf(x) < 0); while (fila.length < n) fila.push(libres.splice(Math.floor(Math.random() * Math.min(6, libres.length)), 1)[0]);
  }
  function abrirModo(m) { if (m !== modo) fila = []; modo = M.MODOS[m] ? m : 'clasico'; U.NP.modo = modo; LS.set('config', U.NP); SND.pagina(); U.ir('modo'); }
  EXTRA.modo = abrirModo;
  // «Jugar» de la portada: un Clásico de una vez, sin pasar por ninguna otra pantalla
  ACC.jugarYa = () => { modo = 'clasico'; U.NP.modo = modo; LS.set('config', U.NP); fila = []; elegirFila(); if (!AJ.tutorial) fila = fila.slice(0, 2); EXTRA.rapida(); fila = []; };
  VISTAS.modo = () => {
    const D = MODO[modo], MD = M.MODOS[modo], solo = modo === 'solitario'; if (!solo) elegirFila();
    return '<div class="sitio" style="--mc:' + D[3] + '">' + U.barra(D[1]) + '<div class="sitio-c"><div class="viso"></div><div class="panel">' + '<h2 class="tit grande">' + D[0] + '</h2><p class="narra">' + D[2] + '</p>' +
      (solo ? '<div class="datos"><span>1 jugador</span><span>3 cartas</span><span>Sin puntos</span></div>' + '<label class="tg"><span>Con las 2 cartas Caos</span><input type="checkbox" data-c="caos"' + (U.NP.caos ? ' checked' : '') + '></label>'
        : '<div class="rivs">' + fila.map((n, i) => '<button data-a="otroRival" data-i="' + i + '" aria-label="Cambiar rival">' + C.cara(n, 'calma') + '<small>' + esc(n) + '</small></button>').join('') + '</div><div class="paso-r"><button class="mini-btn" data-a="menosR" aria-label="Menos rivales"' + (fila.length <= Math.max(1, MD.min - 1) ? ' disabled' : '') + '>−</button><b>' + (fila.length + 1) + ' jugadores</b><button class="mini-btn" data-a="masR" aria-label="Más rivales"' + (fila.length >= MD.max - 1 ? ' disabled' : '') + '>+</button></div>' +
        '<div class="chips">' + [1, 2, 3].map(n => '<button class="chip' + ((AJ.dif || 2) === n ? ' on' : '') + '" data-a="dif" data-v="' + n + '">' + U.nivelTxt[n] + '</button>').join('') + '</div>' + (MD.combos ? '' : U.doblesHTML())) +
      (modo === 'ataque' && EXTRA.campana ? EXTRA.campana() : '') + '<button class="btn rj grande" data-a="rapida">Jugar</button><div class="fila-btn"><button class="btn" data-a="nueva">A tu manera</button><button class="btn" data-a="reglas">Reglas</button></div></div></div></div>';
  };
  EXTRA.rapida = () => {
    const caos = modo !== 'solitario' || U.NP.caos;
    U.iniciar({ modo, jugadores: [{ nombre: AJ.nombre, tipo: 'humano' }].concat(modo === 'solitario' ? [] : (fila.length ? fila : (elegirFila(), fila)).map(n => ({ nombre: n, tipo: 'bot', nivel: AJ.dif || 2 }))), dir: 0, caos, caosRemate: modo === 'clasico' && !!U.NP.remate ? true : null, dobles: !!U.NP.dobles });
  };
  VISTAS.mas = () => '<div class="pag">' + U.barra('Más') + '<div class="cuerpo rejilla-mas">' + [['reto', 'Reto del día', 'El mismo mazo para todos'], ['lan', 'Multijugador', 'Wi-Fi o Bluetooth, sin internet'], ['anotador', 'Anotador', 'Lleva los puntos con cartas físicas'], ['liga', 'Liga', 'La tabla de tus amigos'], ['logros', 'Logros', 'Metas para presumir'], ['reglas', 'Reglas', 'Todo en una página'], ['ajustes', 'Ajustes', 'Ritmo, sonido y tus datos'], ['compartir', 'Compartir', 'Pásalo a alguien']]
    .map((q, k) => '<button class="tarjeta" data-a="' + q[0] + '" style="--gi:' + ((k * 7 % 5 - 2) * .35) + 'deg"><b>' + q[1] + '</b><small>' + q[2] + '</small></button>').join('') + '</div><div class="cuerpo"><span class="campo">Idioma</span>' + U.idiomasHTML() + enlaces() +
    '<p class="maq record">★ ' + U.ST.ganadas + ' partidas · ♛ ' + U.ST.coronas + ' coronas · ☯ ' + U.ST.caos + ' caos</p><p class="creditos">Un juego de <b>OneZero</b> por <b>Infinite Tree</b></p></div></div>';
  const enlace = (u, t, c) => u ? '<a class="btn ' + (c || '') + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>' : '';
  const TIENDA_N = { play: 'Google Play', ios: 'App Store', steam: 'Steam', epic: 'Epic Games', microsoft: 'Microsoft Store', amazon: 'Amazon' };
  function enlaces() {
    const web = CFG.canal === 'web', t = web ? Object.keys(CFG.tiendas).map(k => enlace(CFG.tiendas[k], TIENDA_N[k])).join('') : '';
    return (web && !window.AndroidApp ? enlace(CFG.descargas, 'Descargar gratis <small>Windows, Mac, Linux, Android</small>', 'pt') : '') + (t ? '<span class="campo">Cómpralo para apoyarnos</span>' + t : '') + (web ? enlace(CFG.probadores, 'Ayúdame a probarlo <small>Google Play, 14 días</small>', 'ms') : '') + enlace(CFG.comunidad, 'Comunidad') + (web ? enlace(CFG.donar, 'Donar', 'ms') : '');
  }

  // ====================================================================== HISTORIA
  const abierto = (t, c) => { if (PR.todoAbierto()) return true; if (PR.P.nivel < H.nivelDe(t, c)) return false; const ant = c ? H.id(t, c - 1) : t ? H.id(t - 1, 2) : null; return !ant || !!(PR.P.caps[ant] && PR.P.caps[ant].r); };
  const resuelto = (t, c) => !!(PR.P.caps[H.id(t, c)] || {}).r;
  let verT = -1, CAP = null;
  const colorT = t => C.COL[PR.TEMPORADAS[t]] === '#e4ead9' ? '#c9a23a' : C.COL[PR.TEMPORADAS[t]];
  const taoHTML = () => { const x = H.tao(PR.P.caps); return '<div class="tao"><span>Orden</span><div><i style="left:' + (50 + x * 50).toFixed(1) + '%"></i></div><span>Caos</span></div>'; };
  VISTAS.historia = () => {
    if (verT < 0) { const s = H.siguiente(PR.P.caps); verT = s ? s[0] : 9; }
    const T = H.TIERRAS[verT], abre = PR.todoAbierto() || PR.P.nivel >= verT * 10;
    return '<div class="sitio" style="--mc:' + colorT(verT) + '">' + U.barra('Historia') + '<div class="sitio-c"><div class="viso"><div class="tomo"><small>Temporada ' + (verT + 1) + '</small><b>' + T[0] + '</b><i>' + T[1] + '</i></div></div><div class="panel"><div class="tira" role="tablist">' +
      H.TIERRAS.map((x, k) => '<button role="tab" aria-selected="' + (k === verT) + '" class="' + (k === verT ? 'on' : '') + (PR.todoAbierto() || PR.P.nivel >= k * 10 ? '' : ' cerrada') + ([0, 1, 2].every(c => resuelto(k, c)) ? ' hecha' : '') + '" style="--mc:' + colorT(k) + '" data-a="verTemp" data-v="' + k + '" aria-label="' + x[0] + '">' + (k + 1) + '</button>').join('') + '</div>' +
      (verT === 0 ? '<button class="fila-cap" data-a="capitulo" data-v="pro"><span class="num">0</span><b>' + H.PROLOGO[0] + '</b><small>Prólogo</small></button>' : '') +
      [0, 1, 2].map(c => { const x = H.cap(verT, c), ok = abierto(verT, c), r = resuelto(verT, c); return '<button class="fila-cap' + (r ? ' hecho' : '') + '" data-a="capitulo" data-v="' + x.id + '"' + (ok ? '' : ' disabled') + '><span class="num">' + (r ? '✓' : c + 1) + '</span><b>' + (ok || abre ? x.titulo : '···') + '</b><small>' + (ok ? r ? 'Resuelto' : 'Leer y jugar' : PR.P.nivel < H.nivelDe(verT, c) ? 'Nivel ' + H.nivelDe(verT, c) : 'Resuelve el anterior') + '</small></button>'; }).join('') +
      (verT === 9 && (PR.P.fin || PR.todoAbierto()) ? '<button class="fila-cap" data-a="capitulo" data-v="fin"><span class="num">∞</span><b>' + H.FINALES[H.final(PR.P.caps)][0] + '</b><small>Final</small></button>' : '') + taoHTML() + (EXTRA.campana ? EXTRA.campana() : '') + '<button class="btn" data-a="codice">Códice <small>' + cuantos() + ' de 40 datos</small></button></div></div></div>';
  };
  const dato = (t, k) => PR.todoAbierto() || (k < 3 ? resuelto(t, k) : [0, 1, 2].every(c => resuelto(t, c)));
  const cuantos = () => H.DATOS.reduce((s, d, t) => s + d.filter((_, k) => dato(t, k)).length, 0);
  VISTAS.codice = () => '<div class="pag">' + U.barra('Códice', cuantos() + '/40') + '<div class="cuerpo"><p class="lead">Mitos, ciencia y Wu Xing. Cada capítulo resuelto abre un dato.</p>' + H.DATOS.map((d, t) => '<h3 class="tit" style="--ac:' + colorT(t) + '">' + H.TIERRAS[t][0] + '</h3><div class="datos-c">' + d.map((x, k) => dato(t, k) ? '<p>' + x + '</p>' : '<p class="tapado" aria-label="Sin descubrir">? ? ?</p>').join('') + '</div>').join('') + '</div></div>';

  const CORTES = ['0 0 1000 1000', '180 240 640 520', '300 420 460 460'];
  const vineta = (lugar, k, t, quien, animo, cls) => '<figure class="vineta v' + k + ' ' + (cls || '') + '">' + C.lugar(lugar).replace('viewBox="0 0 1000 1000"', 'viewBox="' + CORTES[k % 3] + '"') + (quien ? C.cara(quien, animo) : '') + '<figcaption class="' + (t[0] === '«' ? 'globo-t' : '') + '">' + t + '</figcaption></figure>';
  const metaTxt = p => { const n = p.dato; return { gana: n > 1 ? 'Gana ' + n + ' partidas' : 'Gana una partida', racha: 'Gana ' + n + ' partidas seguidas', cierra: 'Gana poniendo ' + (M.NOMBRE[n] || '').toUpperCase() + ' de última', combo: 'Juega ' + n + ' combos', fusion: n > 1 ? 'Lanza ' + n + ' fusiones' : 'Lanza una fusión', campeon: 'Llega a ' + n + ' puntos' }[p.meta]; };
  VISTAS.capitulo = () => {
    if (!CAP) CAP = { id: 'pro', paso: 0 };
    const id = CAP.id, seguir = (a, t) => '<button class="btn rj" data-a="' + a + '">' + t + '</button>';
    if (id === 'pro' || id === 'fin') {
      const F = H.FINALES[H.final(PR.P.caps)], tx = id === 'pro' ? H.PROLOGO : F.slice(0, 3).concat(H.CIERRE), lg = id === 'pro' ? ['caos', 'orden', 'nexo'] : [F[3], F[3], 'nexo', 'nexo', 'caos', 'caos'], q = id === 'pro' ? [0, 'El Mazo', 0] : [0, 0, PR.equipado('avatar'), 'Nadie', 0, 0];
      const n = tx.length - 1, v = Math.min(n, CAP.paso + 1);
      return '<div class="pag tebeo">' + U.barra(tx[0]) + '<div class="hojas" data-a="pasa">' + tx.slice(1, v + 1).map((t, k) => vineta(lg[k], k, t, q[k], 'calma', k === v - 1 ? 'entra' : '')).join('') + '</div><div class="cuerpo">' + (v < n ? '<button class="btn" data-a="pasa">Seguir</button>' : id === 'pro' ? seguir('capitulo" data-v="0.0', 'Abrir la mano') : seguir('historia', 'Volver al principio')) + '</div></div>';
    }
    const [t, c] = id.split('.').map(Number), x = H.cap(t, c), e = PR.P.caps[id] || {}, v = Math.min(3, CAP.paso + 1), elegido = CAP.o != null ? CAP.o : -1;
    let h = '<div class="pag tebeo" style="--ac:' + colorT(t) + '">' + U.barra(x.titulo, (t + 1) + '.' + (c + 1)) + '<div class="hojas"' + (v < 3 ? ' data-a="pasa"' : '') + '>' + x.v.slice(0, v).map((q, k) => vineta(x.lugar, k, q, k === 1 ? x.quien : 0, 'calma', k === v - 1 && elegido < 0 ? 'entra' : '')).join('') + '</div><div class="cuerpo">';
    if (v < 3) return h + '<button class="btn" data-a="pasa">Seguir</button></div></div>';
    h += '<div class="opciones">' + x.op.map((o, k) => '<button class="btn opcion' + (elegido === k ? ' on' : elegido >= 0 ? ' no' : '') + '" data-a="decide" data-v="' + k + '">' + o + '</button>').join('') + '</div>';
    if (elegido >= 0) h += '<p class="narra eco">' + x.res[elegido] + '</p><div class="problema"><small>Problema</small><b>' + metaTxt(x.p) + '</b><span>' + M.MODOS[x.p.modo].n + ' · ' + (x.p.n > 1 ? x.p.n + ' jugadores · ' : '') + U.nivelTxt[x.p.dif] + '</span><div class="rivs">' + x.p.rivales.map(n => '<span>' + C.cara(n, 'furia') + '<small>' + esc(n) + '</small></span>').join('') + '</div></div>' + seguir('jugarCap', e.r ? 'Jugarlo otra vez' : 'Enfrentarlo') + (PR.todoAbierto() && !e.r ? '<button class="btn" data-a="saltarCap">Saltar el problema</button>' : '');
    return h + '</div></div>';
  };
  function empezarProblema(id) { const [t, c] = id.split('.').map(Number), x = H.cap(t, c); U.iniciar({ modo: x.p.modo, jugadores: [{ nombre: AJ.nombre, tipo: 'humano' }].concat(x.p.rivales.map(n => ({ nombre: n, tipo: 'bot', nivel: x.p.dif }))), dir: 0 }, null, { prob: { id, gan: 0, logrado: false }, lugar: x.lugar }); }
  EXTRA.repetir = pr => empezarProblema(pr.id);
  EXTRA.lugarDe = pr => { const [t, c] = pr.id.split('.').map(Number); return H.cap(t, c).lugar; };
  const deProb = () => { const G = U.G; if (!G || !G.prob || !G.prob.id) return null; const [t, c] = G.prob.id.split('.').map(Number); return { G, pr: G.prob, x: H.cap(t, c), t, c }; };
  EXTRA.meta = () => { const d = deProb(); if (!d) return ''; const n = d.x.p.meta === 'cierra' || d.x.p.meta === 'campeon' ? '' : ' ' + Math.min(d.pr.gan, d.x.p.dato) + '/' + d.x.p.dato; return '<div class="meta' + (d.pr.logrado ? ' si' : '') + '"><span>' + metaTxt(d.x.p) + '</span><b>' + (d.pr.logrado ? '✓' : n) + '</b></div>'; };
  on('evento', (ev, v) => {
    const d = deProb(); if (!d || !ev || ev.t !== 'jugar' || !U.mio(ev.p) || d.pr.logrado) return;
    if (d.x.p.meta === ev.jugada.k) { d.pr.gan++; if (d.pr.gan >= d.x.p.dato) d.pr.logrado = true; }
  });
  function cerrarCap(id) {
    const [t, c] = id.split('.').map(Number), e = PR.P.caps[id] = PR.P.caps[id] || { h: 1, o: -1, r: 0 }, nuevo = !e.r; e.h = 1; e.r = 1;
    if (t === 9 && c === 2) PR.P.fin = 1;
    if (nuevo) PR.sumar(80 + t * 12, 6 + t); else PR.guardar(); return nuevo;
  }
  ACC.capitulo = b => { const id = b.dataset.v; CAP = { id, paso: 0, o: null }; const e = PR.P.caps[id]; if (e && e.r) { CAP.paso = 3; CAP.o = e.o >= 0 ? e.o : null; } if (id !== 'pro' && id !== 'fin') verT = +id.split('.')[0]; SND.pagina(); U.ir('capitulo'); };
  ACC.pasa = () => { CAP.paso++; SND.pagina(); U.pintar(); const u = document.querySelector('.vineta.entra'); if (u) u.scrollIntoView({ behavior: AJ.quieto ? 'auto' : 'smooth', block: 'center' }); if (CAP.id === 'pro' && CAP.paso >= 2) { PR.P.prologo = 1; PR.guardar(); } };
  ACC.decide = b => { CAP.o = +b.dataset.v; const e = PR.P.caps[CAP.id] = PR.P.caps[CAP.id] || { h: 1, o: -1, r: 0 }; e.h = 1; e.o = CAP.o; PR.guardar(); SND.turno(); U.pintar(); const u = $('.problema'); if (u) u.scrollIntoView({ behavior: AJ.quieto ? 'auto' : 'smooth', block: 'center' }); };
  ACC.jugarCap = () => empezarProblema(CAP.id);
  ACC.saltarCap = () => { cerrarCap(CAP.id); alAvanzar(CAP.id); };
  ACC.verTemp = b => { verT = +b.dataset.v; SND.pagina(); U.pintar(); };
  ACC.probListo = () => { const id = U.G && U.G.prob && U.G.prob.id; if (EXTRA.nivel(() => ACC.probListo())) return; ACC.salir(); if (id) alAvanzar(id); };
  function alAvanzar(id) { const s = H.siguiente(PR.P.caps); if (id === '9.2' && PR.P.fin) { CAP = { id: 'fin', paso: 0 }; U.ir('capitulo'); return; } verT = s ? s[0] : 9; U.ir('historia'); }
  ACC.historia = () => { if (!PR.P.prologo && !Object.keys(PR.P.caps).length) { CAP = { id: 'pro', paso: 0 }; U.ir('capitulo'); return; } SND.pagina(); U.ir('historia'); };
  ACC.codice = () => U.ir('codice');

  // ====================================================================== PREMIOS Y NIVELES
  let ganado = null;
  on('finPartida', d => {
    const v = d.v, gano = d.locales.indexOf(v.fin.ganador) >= 0, pr = PR.premio(v, gano), dp = deProb(); let nota = '';
    if (dp && !dp.pr.logrado) {
      const p = dp.x.p, top = v.mesa[v.mesa.length - 1], es = top.k === 'fusion' ? top.es : top.k === 'combo' ? M.COMBOS[top.c].e : [top.e];
      if (p.meta === 'gana' && gano) dp.pr.gan++;
      if (p.meta === 'racha') dp.pr.gan = gano ? dp.pr.gan + 1 : 0;
      if (p.meta === 'cierra' && gano && es.indexOf(p.dato) >= 0) dp.pr.logrado = true;
      if (p.meta === 'campeon' && v.jug[d.locales[0]].puntos >= p.dato) dp.pr.logrado = true;
      if ((p.meta === 'gana' || p.meta === 'racha') && dp.pr.gan >= p.dato) dp.pr.logrado = true;
    }
    if (dp && dp.pr.logrado) setTimeout(U.pintarMesaSegura, 0); // que la meta de arriba ya salga con su ✓
    if (dp && dp.pr.logrado && !dp.pr.dado) { dp.pr.dado = true; const nuevo = cerrarCap(dp.pr.id); nota = '<div class="caja resuelto"><b>Problema resuelto</b>' + (nuevo ? '<p><small>Códice</small> ' + H.DATOS[dp.t][dp.c] + '</p>' : '') + '</div>'; if (nuevo) pr.xp += 80 + dp.t * 12; const r = pr.xp - (nuevo ? 80 + dp.t * 12 : 0); PR.sumar(r, pr.es); }
    else PR.sumar(pr.xp, pr.es);
    ganado = { np: v.np, xp: pr.xp, nota };
  });
  on('finJuego', d => { if (d.locales.indexOf(d.v.campeon) >= 0 && d.v.modo !== 'solitario') { PR.sumar(80, 8); if (ganado) ganado.xp += 80; } });
  EXTRA.premio = v => ganado && ganado.np === v.np ? ganado.nota + '<div class="gana-xp"><b>+' + ganado.xp + ' XP</b>' + barraNivel() + '<small>Nivel ' + PR.P.nivel + '</small></div>' : '';

  // Muestra de un objeto de la colección
  function muestra(o) {
    const { tipo, id } = o;
    if (tipo === 'avatar') return C.cara(id, 'calma'); if (tipo === 'reverso') return A.reverso(id); if (tipo === 'trazo') return A.carta('fuego', '', { estilo: id }) + A.carta('agua', '', { estilo: id });
    if (tipo === 'tapete') return E.tapete(id); if (tipo === 'golpe') return C.golpe('¡ZAS!', '#c42222', id, 9);
    if (tipo === 'tema') return '<span class="mini-tema" data-tema="' + id + '"><i></i><i></i><i></i></span>'; if (tipo === 'remate') return '<span class="mini-remate r-' + id + '"><span class="vortice">' + E.REMATE[id]() + '</span></span>';
    return '<span class="mini-titulo">' + (PR.nombreDe('titulo', id)) + '</span>';
  }
  EXTRA.nivel = cb => {
    const s = PR.PENDIENTES.shift(); if (!s) return false;
    const T = s.nivel % 10 === 0, t = PR.temporada(s.nivel), o = s.item; SND.nivel();
    U.capa('<div class="subida"><div class="rayos"></div><p class="maq">Subiste de nivel</p><div class="num-nivel">' + s.nivel + '</div>' + (T && s.nivel < 100 ? '<p class="narra">Se abre la temporada ' + (t + 1) + ': <b>' + H.TIERRAS[t][0] + '</b></p>' : s.nivel === 100 ? '<p class="narra">Ya es tuyo todo. El final se parece mucho al principio.</p>' : '') +
      '<div class="premio">' + muestra(o) + '</div><p class="premio-n"><small>' + PR.TIPOS[o.tipo].n + '</small><b>' + o.n + '</b></p><p class="maq">' + gota() + ' +' + s.esencia + '</p>' +
      '<button class="btn ms" data-a="ponerPremio" data-v="' + o.clave + '">Usarlo ya</button><button class="btn rj" data-a="tomarPremio">Seguir</button></div>', 'nivel-h', true);
    EXTRA.nivel.cb = () => { U.cerrarCapa(); if (PR.tocaAnuncio(s.nivel)) anuncio(s.nivel, () => { if (!EXTRA.nivel(cb)) cb(); }); else if (!EXTRA.nivel(cb)) cb(); };
    return true;
  };
  ACC.ponerPremio = b => { const [t, id] = b.dataset.v.split(':'); PR.equipar(t, id); aplicar(); b.disabled = true; b.textContent = '✓'; SND.moneda(); };
  ACC.tomarPremio = () => { const f = EXTRA.nivel.cb; EXTRA.nivel.cb = null; if (f) f(); };

  // ====================================================================== ANUNCIOS: uno al terminar un nivel, nunca en medio de una partida
  // Con el puente nativo (Play, App Store) lo muestra la red de anuncios. Sin puente sale una página propia del juego, que se cierra al instante.
  const PROPIOS = () => [['Nació en una mesa', 'Nexus Caos se inventó con cartas de verdad. Las mismas reglas sirven con 102 cartas y gente al lado.', ''], ['Un anuncio por nivel', 'Así se sostiene el juego. Nunca en medio de una partida.', ''], ['Se juega mejor con alguien', 'Pásalo por Wi-Fi o Bluetooth. No hace falta internet.', '<button class="btn" data-a="compartir">Compartir</button>']]
    .concat(CFG.donar && CFG.canal === 'web' ? [['¿Te gusta?', 'Una donación pequeña paga mucho tiempo de dibujo y código.', enlace(CFG.donar, 'Donar', 'ms')]] : []).concat(PR.haySku() ? [['Todo abierto', 'Una sola compra de ' + precio('completo') + ': todo lo del juego y sin anuncios.', '<button class="btn ms" data-a="tienda">Ver la tienda</button>']] : []);
  const precio = k => PR.PRECIO[k] || CFG.precios[k.replace('donar_', 'd')];
  let alCerrar = null;
  function anuncio(nivel, listo) {
    let hecho = false; const fin = () => { if (hecho) return; hecho = true; clearTimeout(reloj); alCerrar = null; listo(); }; let reloj = 0;
    PR.anuncioVisto(); alCerrar = fin;
    const b = PR.puente();
    if (b && b.anuncio) { window.NexusAnuncios.cerrado = fin; reloj = setTimeout(fin, 90000); try { if (b.anuncio(nivel) !== false) return; } catch (e) {} clearTimeout(reloj); }
    const l = PROPIOS(), p = l[nivel % l.length];
    U.capa('<div class="cuerpo respiro">' + C.lugar(Object.values(C.MODO_LUGAR)[nivel % 6]) + '<p class="maq">Un respiro · anuncio de la casa</p><h2 class="tit">' + p[0] + '</h2><p class="lead">' + p[1] + '</p>' + p[2] + '<button class="btn rj" data-a="cerrarAnuncio">Seguir jugando</button></div>', '', true);
  }
  ACC.cerrarAnuncio = () => { U.cerrarCapa(); if (alCerrar) alCerrar(); };
  window.NexusAnuncios = Object.assign(window.NexusAnuncios || {}, { cerrado: () => {} });

  // ====================================================================== COLECCIÓN Y TIENDA
  let tipo = 'avatar';
  const tipos = a => '<div class="chips tira-c">' + Object.keys(PR.TIPOS).map(t => '<button class="chip' + (tipo === t ? ' on' : '') + '" data-a="' + a + '" data-v="' + t + '">' + PR.TIPOS[t].n + '</button>').join('') + '</div>';
  const objetos = () => (tipo === 'trazo' ? ['tinta', 'universal'] : [PR.TIPOS[tipo].base]).map(id => ({ clave: tipo + ':' + id, tipo, id, nivel: 0, n: PR.nombreDe(tipo, id) })).concat(PR.CAMINO.filter(o => o.tipo === tipo));
  VISTAS.coleccion = () => { const n = PR.CAMINO.filter(o => PR.tiene(o.tipo, o.id)).length; return '<div class="pag">' + U.barra('Colección', n + '/100') + '<div class="cuerpo"><div class="perfil">' + C.cara(PR.equipado('avatar'), 'alegre') + '<div><b' + (AJ.nombre === 'Tú' ? '' : ' data-no-tr') + '>' + esc(AJ.nombre) + '</b><small>' + (PR.equipado('titulo') !== 'nadie' ? PR.nombreDe('titulo', PR.equipado('titulo')) : '') + '</small><span>Nivel ' + PR.P.nivel + '</span>' + barraNivel() + '</div></div>' + tipos('tipoC') +
    '<div class="vitrina t-' + tipo + '">' + objetos().map(o => { const si = PR.tiene(tipo, o.id), on = PR.equipado(tipo) === o.id; return '<button class="pieza' + (on ? ' on' : '') + (si ? '' : ' falta') + '" data-a="usar" data-v="' + o.clave + '"' + (si ? '' : ' disabled') + ' aria-pressed="' + on + '"><span class="muestra">' + muestra(o) + '</span><b>' + o.n + '</b><small>' + (on ? 'Puesto' : si ? 'Usar' : 'Nivel ' + o.nivel) + '</small></button>'; }).join('') + '</div></div></div>'; };
  VISTAS.tienda = () => {
    const todo = PR.todoAbierto(), web = CFG.canal === 'web', sku = PR.haySku();
    let h = '<div class="pag">' + U.barra('Tienda', gota() + PR.P.esencia) + '<div class="cuerpo"><p class="lead">Todo se consigue jugando. Aquí puedes adelantarte.</p><div class="caja completo"><h2 class="tit">Todo abierto</h2><p>Los 100 objetos, las 10 temporadas y la historia entera. Sigues donde ibas o saltas a donde quieras.</p>';
    if (PR.esPago() || PR.P.completo === 'compra') h += '<p class="maq">Ya es tuyo. Gracias por apoyar.</p>';
    else if (web) h += todo ? '<button class="btn" data-a="cerrarTodo">Prefiero ganarlo jugando</button>' : '<button class="btn ms" data-a="abrirTodo">Abrir todo <small>gratis en la web</small></button>';
    else if (sku) h += '<button class="btn ms" data-a="comprar" data-v="completo">Abrir todo <small>' + precio('completo') + ', una vez, sin anuncios</small></button><button class="btn" data-a="restaurar">Restaurar compras</button>';
    else h += '<p class="nota">Las compras se activan al instalar el juego desde la tienda.</p>';
    h += '</div>' + (web ? enlaces() : '') + (sku ? '<div class="caja"><b>Donar</b><p class="nota">Es opcional y no cambia el juego.</p><div class="chips">' + [1, 3, 5, 10].map(n => '<button class="chip" data-a="comprar" data-v="donar_' + n + '">' + precio('donar_' + n) + '</button>').join('') + '</div></div>' : '') + tipos('tipoT') + '<div class="vitrina t-' + tipo + '">';
    return h + objetos().filter(o => o.nivel).map(o => { const si = PR.tiene(tipo, o.id), p = PR.TIPOS[tipo]; return '<div class="pieza' + (si ? ' on' : '') + '"><span class="muestra">' + muestra(o) + '</span><b>' + o.n + '</b>' + (si ? '<small>Lo tienes</small>' : '<button class="chip" data-a="gastar" data-v="' + o.clave + '"' + (PR.P.esencia < p.es ? ' disabled' : '') + '>' + gota() + p.es + '</button>' + (sku && PR.PRECIO[PR.skuDe(o.clave)] ? '<button class="chip" data-a="comprar" data-v="' + PR.skuDe(o.clave) + '">' + PR.PRECIO[PR.skuDe(o.clave)] + '</button>' : '') + '<small>o en el nivel ' + o.nivel + '</small>') + '</div>'; }).join('') + '</div></div></div>';
  };
  ACC.tipoC = ACC.tipoT = b => { tipo = b.dataset.v; const y = $('#app').scrollTop; U.pintar(); $('#app').scrollTop = y; };
  ACC.usar = b => { const [t, id] = b.dataset.v.split(':'); if (PR.equipar(t, id)) { aplicar(); SND.moneda(); const y = $('#app').scrollTop; U.pintar(); $('#app').scrollTop = y; if (t === 'remate' && !AJ.quieto) { SND.caos(); E.remate(id, 2600); } } };
  ACC.gastar = b => { const e = PR.comprarEsencia(b.dataset.v); if (e) { U.aviso(e); SND.error(); return; } SND.moneda(); U.aviso('Ya es tuyo'); const y = $('#app').scrollTop; U.pintar(); $('#app').scrollTop = y; };
  ACC.comprar = b => { try { PR.puente().comprar(b.dataset.v); } catch (e) { U.aviso('La tienda no respondió'); } };
  ACC.restaurar = () => { try { PR.puente().restaurar(); } catch (e) { U.aviso('La tienda no respondió'); } };
  // Avisos del puente de la tienda (android/play). Los objetos sueltos solo se ofrecen si la tienda ya los tiene creados
  window.NexusTienda.aviso = q => { const t = { pendiente: 'Tu pago quedó pendiente. Lo recibes apenas se confirme.', restaurado: 'Compras restauradas', nada: 'No encontramos compras en esta cuenta', error: 'La tienda no respondió' }[q]; if (t) U.aviso(t); };
  window.NexusTienda.alCambiar = () => { if (U.pantalla === 'tienda') U.pintar(); };
  // La red de anuncios se despierta después de la primera partida, y nunca si ya compró: quien apenas llega no ve permisos
  on('finPartida', () => { const b = PR.puente(); if (b && b.preparar && PR.tocaAnuncio(1)) { try { b.preparar(); } catch (e) {} } });
  EXTRA.privacidad = () => { const b = PR.puente(); try { return b && b.pidePrivacidad && b.pidePrivacidad() ? '<button class="btn" data-a="privacidadAnuncios">Privacidad de los anuncios</button>' : ''; } catch (e) { return ''; } };
  ACC.privacidadAnuncios = () => { try { PR.puente().privacidad(); } catch (e) {} };
  window.NexusTienda.alEntregar = () => { SND.nivel(); U.aviso('Gracias, ya es tuyo'); aplicar(); if (U.pantalla !== 'mesa') U.pintar(); };
  ACC.abrirTodo = () => { PR.abrirTodoWeb(); SND.nivel(); aplicar(); U.pintar(); };
  ACC.cerrarTodo = () => { PR.P.completo = ''; PR.guardar(); aplicar(); U.pintar(); };
  ACC.compartir = () => { const d = { title: 'Nexus Caos', text: tr('Fuego, agua, tierra, aire y Caos. Gratis y sin internet.'), url: CFG.web }; const copiar = () => { try { navigator.clipboard.writeText(CFG.web).then(() => U.aviso('Enlace copiado')); } catch (e) { U.aviso(CFG.web); } }; if (navigator.share) navigator.share(d).catch(() => {}); else copiar(); };
  ['modo', 'coleccion', 'tienda', 'mas'].forEach(v => { ACC[v === 'modo' ? 'verModo' : v] = () => { U.cerrarCapa(); SND.pagina(); U.ir(v); }; });
  ACC.lugar = b => abrirModo(b.dataset.v);
  ACC.otroRival = b => { const base = (M.MODOS[modo].ataque ? U.NOMBRES_8.concat(U.NOMBRES_BOT) : U.NOMBRES_BOT.concat(U.NOMBRES_8)), i = +b.dataset.i; let k = base.indexOf(fila[i]); do k = (k + 1) % base.length; while (fila.indexOf(base[k]) >= 0); fila[i] = base[k]; SND.toque(); U.pintar(); };
  ACC.menosR = () => { AJ.rivales = Math.max(1, mesaDe(modo) - 1); U.guardaAJ(); U.pintar(); };
  ACC.masR = () => { AJ.rivales = Math.min(M.MODOS[modo].max - 1, mesaDe(modo) + 1); U.guardaAJ(); U.pintar(); };
  ACC.dif = b => { AJ.dif = +b.dataset.v; U.guardaAJ(); U.pintar(); };

  // ====================================================================== PUESTA EN ESCENA
  function aplicar() { A.estilo = PR.equipado('trazo'); document.body.dataset.tema = U.VARIANTE === 'eclipse' && !PR.P.equipo.tema ? 'eclipse' : PR.equipado('tema'); }
  // Cada lugar tiene su música: el jardín, la hoguera, el taller, el faro y la tormenta
  const SON = { sincaos: 'aire', familiar: 'madera', combos: 'metal', solitario: 'agua', ataque: 'rayo' };
  EXTRA.fondo = p => {
    const MU = SND.musica; let ac = '#c42222';
    if (p !== 'mesa' && p !== 'capitulo') { MU.tema = p === 'modo' ? SON[modo] || 'nexo' : 'nexo'; MU.intensidad = 0; }
    if (p === 'inicio') { E.poner('nexo', 'calma'); }
    else if (p === 'modo') { ac = MODO[modo][3]; E.poner(C.MODO_LUGAR[modo], MODO[modo][4]); }
    else if (p === 'historia') { const t = verT < 0 ? (H.siguiente(PR.P.caps) || [9])[0] : verT; ac = colorT(t); E.poner(H.TIERRAS[t][3], PR.TEMPORADAS[t]); MU.tema = PR.TEMPORADAS[t]; }
    else if (p === 'capitulo') { if (CAP && CAP.id === 'fin') MU.tema = 'nexo'; else if (CAP && CAP.id === 'pro') MU.tema = 'caos'; }
    document.body.style.setProperty('--ac', ac);
  };
  EXTRA.trasPintar = p => { if (p === 'inicio') { colocar.dicho = 0; colocar(); } };
  EXTRA.arrancar = () => { aplicar(); if (U.NP && M.MODOS[U.NP.modo]) modo = U.NP.modo; };
  window.NexusJuego = { abrirModo, empezarProblema, muestra, anuncio, aplicar, abierto, get CAP() { return CAP; } };
})();
