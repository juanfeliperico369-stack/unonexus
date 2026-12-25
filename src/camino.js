/* NEXUS CAOS — Campaña «Las cien mezclas» (3.0): el mapa de las ocho tierras, la hoja de cada nivel y sus estrellas.
 * Los datos y las cuentas están en campana.js; aquí solo se pinta y se juega. */
(function () {
  'use strict';
  const U = window.NexusUI, M = window.Motor, A = window.Arte, C = window.Comic, E = window.Escena, PR = window.Progreso, SND = window.Sonido, K = window.Campana;
  const { esc, AJ, VISTAS, ACC, EXTRA, on } = U;
  const est = n => PR.P.camp[n], abierto = n => PR.todoAbierto() || K.abierto(PR.P.camp, n), color = t => C.COL[K.TIERRAS[t][0]];
  const EST = (n, de) => '<span class="strs" aria-label="' + n + ' de ' + (de || 3) + ' estrellas">' + [1, 2, 3].map(k => '<i class="' + (k <= n ? 'si' : '') + '">★</i>').join('') + '</span>';
  const nombre = x => x.tipo === 'guardian' ? x.rivales[0] : x.es.length === 1 ? M.NOMBRE[x.es[0]] : M.nombreFusion(x.es);
  const meta = x => x.tipo === 'guardian' ? 'Gana 2 partidas a ' + x.rivales[0] : x.es.length === 1 ? 'Juega 3 cartas de ' + M.NOMBRE[x.es[0]].toUpperCase() : 'Lanza ' + nombre(x).toUpperCase();
  const fina = x => x.tipo === 'guardian' ? ['Pierde una partida o ninguna', 'No pierdas ninguna'] : ['Gana esa misma partida', x.fina === 'limpia' ? 'Gana sin robar por tu cuenta' : 'Gana en ' + x.turnos + ' turnos o menos'];
  let verT = -1;
  const tierraDe = () => { if (verT < 0) { const n = K.siguiente(PR.P.camp); verT = n ? K.nivel(n).t : 7; } return verT; };

  EXTRA.campana = () => { const h = Object.keys(PR.P.camp).length; return '<button class="btn ms grande camp-b" data-a="campana">Campaña <small>' + (h ? h + '/100 · ★ ' + K.total(PR.P.camp) : 'Cien niveles, cien mezclas') + '</small></button>'; };
  VISTAS.campana = () => {
    const t = tierraDe(), T = K.TIERRAS[t], L = K.deTierra(t), hecha = L.every(x => est(x.n) != null);
    return '<div class="sitio camp" style="--mc:' + color(t) + '">' + U.barra('Las cien mezclas', '★ ' + K.total(PR.P.camp) + '/300') + '<div class="sitio-c"><div class="viso"><div class="tomo"><small>Región ' + (t + 1) + '</small><b>' + M.NOMBRE[T[0]] + '</b></div></div><div class="panel"><div class="tira ocho" role="tablist">' +
      K.TIERRAS.map((q, k) => '<button role="tab" aria-selected="' + (k === t) + '" class="' + (k === t ? 'on' : '') + (abierto(K.INICIO[k] + 1) ? '' : ' cerrada') + '" style="--mc:' + color(k) + '" data-a="verTierra" data-v="' + k + '" aria-label="' + M.NOMBRE[q[0]] + '">' + A.simbolo(q[0]) + '</button>').join('') + '</div>' +
      '<div class="dicho">' + C.cara(T[1], hecha ? 'alegre' : 'calma') + '<p class="globo-c">' + T[hecha ? 4 : 3] + '</p></div>' +
      '<div class="mapa-c">' + L.map(x => { const e = est(x.n), ok = abierto(x.n); return '<button class="niv' + (x.tipo === 'guardian' ? ' guardian' : '') + (e != null ? ' hecho' : '') + (ok && e == null ? ' toca' : '') + '" data-a="nivelC" data-v="' + x.n + '"' + (ok ? '' : ' disabled') + ' aria-label="Nivel ' + x.n + '"><b>' + x.n + '</b><span class="mz">' + (x.tipo === 'guardian' ? C.cara(T[1], 'furia') : x.es.map(q => A.simbolo(q, 'mini-s')).join('')) + '</span>' + EST(e || 0) + '</button>'; }).join('') + '</div></div></div></div>';
  };
  ACC.campana = () => { verT = -1; SND.pagina(); U.ir('campana'); };
  ACC.verTierra = b => { verT = +b.dataset.v; SND.pagina(); U.pintar(); };
  // La hoja del nivel: qué mezcla es, qué se pide, cómo cambia la mesa y contra quién
  function hoja(n) {
    const x = K.nivel(n), r = K.REGLAS[x.regla], f = fina(x), e = est(n) || 0;
    U.capa('<div class="franja"><span>Nivel ' + n + ' de 100</span><span class="der">' + M.MODOS.ataque.n + '</span></div><div class="cuerpo nivel-c" style="--ac:' + color(x.t) + '"><h2 class="tit">' + nombre(x) + '</h2>' +
      (x.tipo === 'guardian' ? '<div class="premio">' + C.cara(x.rivales[0], 'furia') + '</div>' : '<div class="mezcla n' + x.es.length + '">' + x.es.map(q => A.carta(q, '', { ocho: true })).join('<b>+</b>') + '</div>') +
      '<ol class="pide">' + [meta(x)].concat(f).map((q, k) => '<li class="' + (k < e ? 'si' : '') + '"><i>★</i><span>' + q + '</span></li>').join('') + '</ol>' + (r ? '<p class="regla-c"><b>' + r[0] + '</b> <span>' + r[1] + '</span></p>' : '') +
      (x.tipo === 'guardian' ? '' : '<p class="nota">Las cartas de la mezcla ya vienen en tu mano. Con una estrella sigues.</p>') +
      '<div class="rivs">' + x.rivales.map(q => '<span>' + C.cara(q, 'calma') + '<small>' + esc(q) + '</small></span>').join('') + '</div><p class="maq cen">' + U.nivelTxt[x.dif] + '</p>' +
      '<button class="btn rj grande" data-a="jugarNivel" data-v="' + n + '">Jugar</button><button class="btn" data-a="cerrar">Volver</button></div>');
  }
  ACC.nivelC = b => { SND.pagina(); hoja(+b.dataset.v); };
  let fallos = { n: 0, k: 0 };
  function empezar(n) {
    const x = K.nivel(n); if (!x) return; verT = x.t; if (fallos.n !== n) fallos = { n, k: 0 };
    U.iniciar({ modo: 'ataque', reto: K.reto(x), jugadores: [{ nombre: AJ.nombre, tipo: 'humano' }].concat(x.rivales.map(q => ({ nombre: q, tipo: 'bot', nivel: x.dif }))), dir: 0 }, null, { prob: { camp: n, m: K.nuevo(), logrado: false, listo: false }, lugar: K.TIERRAS[x.t][2] });
  }
  ACC.jugarNivel = b => empezar(+b.dataset.v);

  // ---------- durante la partida ----------
  const actual = () => { const G = U.G, p = G && G.prob; const x = p && p.camp ? K.nivel(p.camp) : null; return x && p.m ? { G, p, x } : null; };
  const conBase = (k, f) => { const antes = EXTRA[k]; EXTRA[k] = (...a) => f(antes, ...a); };
  conBase('repetir', (b, p) => p.camp ? empezar(p.camp) : b(p));
  conBase('lugarDe', (b, p) => { const x = p.camp && K.nivel(p.camp); return x ? K.TIERRAS[x.t][2] : p.id ? b(p) : 'tormenta'; });
  conBase('meta', (b, v) => {
    const d = actual(); if (!d) return b(v); const { p, x } = d, hecho = p.m.hecho;
    return '<div class="meta' + (hecho ? ' si' : '') + '"><span>' + (hecho ? 'Ahora gana la partida' : meta(x)) + '</span><b>' + (x.tipo === 'guardian' ? p.m.yo + '–' + p.m.rival : hecho ? '★' : x.es.length === 1 ? p.m.puestas + '/3' : '') + '</b></div>';
  });
  on('evento', ev => {
    const d = actual(); if (!d || !ev || !U.mio(ev.p) || d.p.listo) return;
    if (K.anota(d.x, d.p.m, ev)) { SND.logro ? SND.logro() : SND.turno(); U.aviso('★ ' + nombre(d.x)); }
  });
  let nota = null;
  on('finPartida', d0 => {
    const d = actual(); if (!d || d.p.listo) return; const { p, x } = d, v = d0.v, gane = d0.locales.indexOf(v.fin.ganador) >= 0, r = K.cierra(x, p.m, gane, v.fin.ganador < 0, v.terminado);
    nota = { np: v.np, h: '' }; if (!r.listo) { if (v.terminado) p.listo = true; nota.h = '<p class="maq cen">' + x.rivales[0] + ' · ' + p.m.yo + '–' + p.m.rival + '</p>'; if (p.listo) fallos.k++; return; }
    p.listo = true; const e = r.estrellas, antes = est(x.n);
    if (e) {
      p.logrado = true; if (e > (antes || 0)) { PR.P.camp[x.n] = e; const nuevas = e - (antes || 0); PR.sumar(antes ? 6 * nuevas : 40 + x.t * 8 + (x.tipo === 'guardian' ? 60 : 0), nuevas * 2 + (x.tipo === 'guardian' && !antes ? 15 : 0)); }
      const ult = K.deTierra(x.t).every(q => est(q.n) != null) && !antes;
      nota.h = '<div class="caja resuelto cen">' + EST(e) + '<b>Nivel superado</b>' + (ult ? '<p>' + K.TIERRAS[x.t][4] + '</p>' : '') + '</div>';
    } else { fallos.k++; nota.h = '<div class="caja cen">' + EST(0) + '<b>Todavía no</b><p>' + meta(x) + '</p></div>'; }
  });
  conBase('premio', (b, v) => (nota && nota.np === v.np && actual() ? nota.h : '') + b(v));
  EXTRA.finNivel = () => {
    const d = actual(); if (!d) return ''; const n = d.x.n, gano = d.p.logrado, puede = !gano && fallos.k >= 3 && est(n) == null, sig = '<button class="btn rj" data-a="sigNivel">' + (n < K.TOTAL ? 'Siguiente nivel' : 'Ver el mapa') + '</button>';
    return gano ? sig + '<button class="btn" data-a="otraVez">Otra vez</button>' : '<button class="btn rj" data-a="otraVez">Otra vez</button>' + (puede ? '<button class="btn" data-a="saltaNivel">Saltar este nivel</button>' : '');
  };
  const tras = f => { if (!(EXTRA.nivel && EXTRA.nivel(() => tras(f)))) f(); };
  ACC.otraVez = () => tras(() => { const d = actual(); if (d) empezar(d.x.n); });
  ACC.sigNivel = () => tras(() => { const d = actual(), n = d ? d.x.n : 0; ACC.salir(); if (n && n < K.TOTAL) { verT = K.nivel(n + 1).t; U.pintar(); hoja(n + 1); } });
  ACC.saltaNivel = () => { const d = actual(); if (!d) return; if (est(d.x.n) == null) { PR.P.camp[d.x.n] = 0; PR.guardar(); } ACC.sigNivel(); };

  conBase('fondo', (b, p) => { b(p); if (p !== 'campana') return; const T = K.TIERRAS[tierraDe()]; E.poner(T[2], T[0]); SND.musica.tema = T[0]; document.body.style.setProperty('--ac', color(verT)); });
  window.NexusCamino = { empezar, hoja };
})();
