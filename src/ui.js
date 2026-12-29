/* NEXUS CAOS — Interfaz: pantallas, mesa, controlador de turnos (local, pasa-el-celular y LAN), guardado.
 * Depende de: Motor, IA, Arte, Sonido, Pruebas, Red (opcional), QR (opcional). */
(function () {
  'use strict';
  const M = window.Motor, IA = window.IA, A = window.Arte, SND = window.Sonido, Seguro = window.Seguro, C = window.Comic, E = window.Escena, PR = window.Progreso;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('nexus.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('nexus.' + k, JSON.stringify(v)); } catch (e) { sinEspacio(); } },
    del(k) { try { localStorage.removeItem('nexus.' + k); } catch (e) {} }
  };
  // Aparato lleno o guardado bloqueado: se dice una sola vez
  function sinEspacio() { if (sinEspacio.dicho) return; sinEspacio.dicho = true; setTimeout(() => aviso('Este aparato no deja guardar: tu avance se pierde al cerrar. Libera espacio.'), 900); }
  const AJ = Object.assign({ sonido: true, musica: true, ambiente: true, vibrar: true, velocidad: 'normal', quieto: false, nombre: 'Tú', tutorial: false, auto: false, toqueRapido: false }, LS.get('ajustes', {}));
  const ST = Object.assign({ partidas: 0, ganadas: 0, coronas: 0, caos: 0, soloG: 0, soloP: 0 }, window.Seguro.importar('stats', LS.get('stats', {})) || {});
  const guardaAJ = () => { LS.set('ajustes', AJ); SND.activo = AJ.sonido; SND.musica.activa = AJ.musica !== false; SND.ambienteActivo = AJ.ambiente !== false; SND.vibrar = AJ.vibrar; document.body.classList.toggle('quieto', !!AJ.quieto); E.animar(); };
  const guardaST = () => LS.set('stats', ST);
  const CLAVES_DATOS = ['ajustes', 'stats', 'config', 'partida', 'historial', 'anotador', 'logros', 'reto', 'retoRacha', 'liga', 'ligaPasadas', 'progreso'];
  const NOM = e => (M.NOMBRE[e] || '').toUpperCase(), Nom = e => M.NOMBRE[e] || '';
  const NIVEL = ['', 'Fácil', 'Normal', 'Difícil'];
  // 3.0 · Ritmo de mesa real: pensar, lanzar, que la carta caiga y leer lo que pasó. Un toque en la mesa salta la espera.
  const RITMO = { lenta: 1.4, normal: 1, rapida: 0.52, prueba: 0.03 }; // «prueba» solo la usan las pruebas
  const ritmo = ms => Math.round(ms * (RITMO[AJ.velocidad] || 1) * (AJ.quieto ? 0.3 : 1));
  const T_VUELO = 780, T_LEER = 1050, T_CAOS = 3600;
  const VERSION = window.NEXUS_VERSION || '3';
  // Ganchos para src/extras.js (reto del día, anotador, logros, personalidades)
  const HOOKS = {};
  const on = (e, f) => { (HOOKS[e] = HOOKS[e] || []).push(f); };
  const disparar = (e, ...a) => (HOOKS[e] || []).forEach(f => { try { f(...a); } catch (er) { console.error(er); } });
  const EXTRA = { inicio1: () => '', inicio2: () => '', frase: () => '', campeon: () => '' };
  // Edición ('normal' = con anuncios en tiendas, 'pago' = sin anuncios). La fija tools/build.js --edicion=.
  const EDICION = window.NEXUS_EDICION === 'pago' ? 'pago' : 'normal';
  // Variante: 'original' (dirección del creador) o 'eclipse' (propuesta: la Caos es un remate). Mismo juego, otra firma.
  const VARIANTE = window.NEXUS_VARIANTE === 'eclipse' ? 'eclipse' : 'original';
  const TEXTO_SOLO = 'Tú contra el mazo. La baraja se parte en dos mitades de 51 cartas (50 sin Caos). De la primera salen la carta inicial y las que robas. De la segunda salen tus 3 cartas y el mazo rival. El mazo rival voltea su carta: si se sobrepone a la mesa, la pone; si no, la aparta y sigues tú. Gana quien gaste primero sus 3 cartas.';

  // ---------- estado ----------
  let pantalla = 'inicio';
  let lleva = null; // la carta que va en el dedo
  let G = null; // sesión de juego: { J, locales, viendo, cubierto, ultimo, sel, timer, red, asientoRed, vista, contado }
  let NP = Object.assign({ modo: 'clasico', asientos: null, dir: 1, castigoCaos: 'cartas', mesaLimpia: null, caos: true, remate: false, dobles: false }, Seguro.importar('config', LS.get('config', {})) || {});
  if (!Array.isArray(NP.asientos) || !NP.asientos.length) NP.asientos = [{ nombre: AJ.nombre, tipo: 'humano', nivel: 2 }, { nombre: 'Ígnea', tipo: 'bot', nivel: 2 }, { nombre: 'Marea', tipo: 'bot', nivel: 2 }, { nombre: 'Céfiro', tipo: 'bot', nivel: 2 }];
  const NOMBRES_BOT = ['Ígnea', 'Marea', 'Céfiro', 'Raíz', 'Brasa', 'Bruma', 'Roca', 'Ola', 'Ráfaga', 'Lava', 'Musgo', 'Niebla'], NOMBRES_8 = ['Centella', 'Filo', 'Savia', 'Escarcha', 'Trueno', 'Yunque', 'Corteza', 'Témpano'];
  const misAsientos = () => G ? (G.red ? [G.J ? (G.asientoLocal || 0) : G.viendo] : G.locales) : [];

  // ---------- utilidades de UI ----------
  function aviso(t) {
    const a = $('#aviso'); if (!a) return;
    a.textContent = t; a.classList.add('on');
    clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 2600);
  }
  // fija = ventana obligatoria (fin de partida, campeón): Escape y el botón atrás no la cierran.
  function capa(html, cls, fija) {
    cerrarCapa();
    const d = document.createElement('div');
    d.className = 'capa'; d.id = 'capa';
    if (fija) d.dataset.fija = '1';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="hoja ' + (cls || '') + '" style="--giro:' + (Math.random() * 1.2 - .6).toFixed(2) + 'deg">' + html + '</div>';
    document.body.appendChild(d);
    return d;
  }
  function cerrarCapa() { const c = $('#capa'); if (c) c.remove(); if (c && G && G.espera) { G.espera = false; setTimeout(ciclo, 0); } if (window.QRScan) window.QRScan.parar(); }
  function capaFija() { const c = $('#capa'); return !!(c && c.dataset.fija); }
  function franja(izq, der) { return '<div class="franja"><span>' + izq + '</span><span class="der">' + der + '</span></div>'; }
  // Barra superior de cada pantalla: volver + título (sin adornos de revista)
  function barra(titulo, extra) {
    return '<div class="barra"><button class="atras" data-a="' + volverDe() + '" aria-label="Volver">‹</button><span class="bt">' + titulo + '</span>' + (extra ? '<span class="bx">' + extra + '</span>' : '') + '</div>';
  }
  const PADRE = { lan: 'lanSalir', nueva: 'volverModo', campana: 'volverModo', capitulo: 'historia', codice: 'historia', reglas: 'mas', ajustes: 'mas', logros: 'mas', liga: 'mas', anotador: 'mas', reto: 'mas' };
  const volverDe = () => ACC[PADRE[pantalla]] ? PADRE[pantalla] : 'inicio';
  function ir(p) { pantalla = p; cerrarCapa(); pintar(); $('#app').scrollTop = 0; }
  function pintar() {
    const app = $('#app');
    const f = VISTAS[pantalla] || VISTAS.inicio;
    document.body.dataset.p = pantalla; soltarCarta(true); gestos(pantalla === 'mesa');
    if (pantalla !== 'mesa' && EXTRA.fondo) EXTRA.fondo(pantalla);
    try { app.innerHTML = f(); } catch (e) { console.error(e); app.innerHTML = '<div class="pag cuerpo"><h2 class="tit">Error</h2><p>' + esc(e.message) + '</p><button class="btn" data-a="inicio">Inicio</button></div>'; }
    if (EXTRA.trasPintar) EXTRA.trasPintar(pantalla);
  }
  function quienVence(top, modo) {
    const r = [];
    if (top.k === 'carta') {
      M.elementos(modo).forEach(a => { if (M.VENCE[a][top.e]) r.push(NOM(a)); });
      if (M.MODOS[modo].ataque) return r;
      if (M.MODOS[modo].combos) for (const c in M.COMBOS) if (M.COMBOS[c].vence.indexOf(top.e) >= 0) r.push(M.COMBOS[c].n);
    } else if (top.k === 'combo') {
      for (const c in M.COMBOS) if (M.COMBOS[c].vence.indexOf(top.c) >= 0) r.push(M.COMBOS[c].n);
    }
    return r;
  }
  const elemsJugada = m => m.k === 'fusion' ? m.es : m.k === 'combo' ? M.COMBOS[m.c].e : [m.k === 'caos' ? 'caos' : m.e];
  const nombreJugada = m => m.k === 'fusion' ? M.nombreFusion(m.es) + ' (' + m.es.map(Nom).join('+') + ')' : m.k === 'combo' ? M.COMBOS[m.c].n + ' (' + M.COMBOS[m.c].e.map(Nom).join('+') + ')' : Nom(m.k === 'caos' ? 'caos' : m.e);

  // ---------- tabla "quién vence a quién" ----------
  function tablaVence(modo) {
    const EL = M.elementos(modo || 'clasico');
    return '<div class="vence">' + EL.map(e => {
      const v = Object.keys(M.VENCE[e]).filter(x => EL.indexOf(x) >= 0);
      return '<div style="--c:' + A.COLOR[e] + '">' + A.simbolo(e) + '<div><b>' + NOM(e) + '</b><div class="vv">' +
        v.map(x => '<span>' + A.simbolo(x, 'mini-s') + '<i>' + M.VENCE[e][x] + '</i></span>').join('') + '</div></div></div>';
    }).join('') + (modo === 'sincaos' || modo === 'familiar' ? '' : '<div class="ancha" style="--c:#e4ead9">' + A.simbolo('caos') + '<div><b>CAOS</b><p>Vence a todo y termina la partida: +5.' + (VARIANTE === 'eclipse' ? ' Aquí es un remate: solo se lanza cuando te quedan 2 cartas o menos.' : '') + '</p></div></div>') + '</div>';
  }

  // ======================================================================
  // VISTAS
  // ======================================================================
  const VISTAS = {};
  VISTAS.inicio = () => '<div class="pag"></div>'; // la portada vive en juego.js
  VISTAS.nueva = () => {
    const MD = M.MODOS[NP.modo];
    ajustarAsientos();
    let h = '<div class="pag">' + barra('A tu manera', MD.n) + '<div class="cuerpo">';
    if (NP.modo !== 'solitario') {
      h += '<span class="campo">Jugadores (' + NP.asientos.length + ' de ' + MD.min + '–' + MD.max + ')</span>';
      h += NP.asientos.map((s, i) => '<div class="asiento">' + C.cara(s.tipo === 'humano' && i === 0 ? PR.equipado('avatar') : s.nombre, 'calma') + '<input data-c="nombre" data-i="' + i + '" value="' + esc(s.nombre) + '" maxlength="16" aria-label="Nombre" data-no-tr>' +
        '<select data-c="tipo" data-i="' + i + '" aria-label="Tipo"><option value="humano"' + (s.tipo === 'humano' ? ' selected' : '') + '>Humano</option><option value="bot"' + (s.tipo === 'bot' ? ' selected' : '') + '>Bot</option></select>' +
        '<select data-c="nivel" data-i="' + i + '" aria-label="Nivel"' + (s.tipo === 'bot' ? '' : ' disabled') + '>' + [1, 2, 3].map(n => '<option value="' + n + '"' + (s.nivel === n ? ' selected' : '') + '>' + NIVEL[n] + '</option>').join('') + '</select>' +
        '<button class="mini-btn" data-a="quitar" data-i="' + i + '" aria-label="Quitar"' + (NP.asientos.length <= MD.min ? ' disabled' : '') + '>✕</button></div>').join('');
      h += '<div class="fila-btn"><button class="btn" data-a="mas" data-v="bot"' + (NP.asientos.length >= MD.max ? ' disabled' : '') + '>+ Bot</button><button class="btn" data-a="mas" data-v="humano"' + (NP.asientos.length >= MD.max ? ' disabled' : '') + '>+ Humano</button></div>';
      h += '<p class="nota">Con varios humanos, el dispositivo pasa de mano en mano.</p>';
      h += '<span class="campo">Dirección</span>' + [[1, 'Izq → Der'], [-1, 'Der → Izq'], [0, 'Al azar']].map(([v, n]) => '<button class="chip' + (NP.dir === v ? ' on' : '') + '" data-a="dir" data-v="' + v + '">' + n + '</button>').join('');
      if (NP.modo === 'clasico') {
        h += '<span class="campo">Castigo cuando ganan con Caos</span>' + [['cartas', 'Según cartas (−1/−2/−3)'], ['fijo', '−3 a todos']].map(([v, n]) => '<button class="chip' + (NP.castigoCaos === v ? ' on' : '') + '" data-a="castigo" data-v="' + v + '">' + n + '</button>').join('') +
          '<label class="tg"><span>Caos como remate <small>solo se lanza con 2 cartas o menos</small></span><input type="checkbox" data-c="remate"' + (NP.remate ? ' checked' : '') + '></label>';
      }
      if (!MD.combos) h += doblesHTML();
      h += '<label class="tg">Si todos pasan, sale carta nueva<input type="checkbox" data-c="mesaLimpia"' + (NP.mesaLimpia == null || NP.mesaLimpia ? ' checked' : '') + '></label>';
    } else {
      h += '<label class="tg">Con las 2 cartas Caos<input type="checkbox" data-c="caos"' + (NP.caos ? ' checked' : '') + '></label>' +
        '<p class="maq">Récord solitario · tú ' + ST.soloG + ' — mazo ' + ST.soloP + '</p>';
    }
    h += '<button class="btn rj" data-a="empezar">Empezar <small>' + MD.n + '</small></button></div></div>';
    return h;
  };
  const doblesHTML = () => '<label class="tg"><span>Dobles <small>lanza dos cartas iguales juntas: más para decidir</small></span><input type="checkbox" data-c="dobles"' + (NP.dobles ? ' checked' : '') + '></label>';
  function ajustarAsientos() {
    const MD = M.MODOS[NP.modo];
    if (NP.modo === 'solitario') return;
    while (NP.asientos.length < MD.min) NP.asientos.push(nuevoBot());
    if (NP.asientos.length > MD.max) NP.asientos.length = MD.max;
  }
  function nuevoBot() {
    const usados = NP.asientos.map(s => s.nombre);
    return { nombre: (M.MODOS[NP.modo].ataque ? NOMBRES_8 : []).concat(NOMBRES_BOT, NOMBRES_8).find(n => usados.indexOf(n) < 0) || ('Bot ' + (NP.asientos.length + 1)), tipo: 'bot', nivel: 2 };
  }

  VISTAS.reglas = () => '<div class="pag">' + barra('Reglas') + '<div class="cuerpo">' +
    '<p class="lead">Quédate sin cartas y ganas la partida. Llega a 10 puntos y ganas el juego.</p>' +
    '<h3 class="tit">Quién vence a quién</h3>' + tablaVence() + '<p class="nota">Un elemento no se vence a sí mismo.</p>' +
    '<h3 class="tit">Tu turno</h3><ol class="pasos"><li>Se reparten 3 cartas y se voltea una del mazo.</li><li>Lanza una carta que venza a la de la mesa.</li><li>¿Ninguna te sirve? Estás cerrado: roba 1 o 2, aunque ya tengas 3.</li><li>Si lo que robaste sirve, juégalo. Si no, pasa.</li><li>Si todos pasan, sale una carta nueva del mazo.</li><li>Si el mazo se acaba, se barajan las cartas de la mesa.</li></ol><p class="nota">Fuego y Agua se vencen entre sí, y Tierra y Fuego también: manda la que llega después. El Aire es escurridizo: solo el Fuego lo alcanza.</p>' +
    '<h3 class="tit">El mazo</h3><p>25 cartas de cada elemento y 2 de Caos: 102 en total.</p>' +
    '<h3 class="tit">Puntos</h3><table class="res"><tr><th>Al terminar</th><th>Normal</th><th>Con Caos</th></tr>' +
    '<tr><td>Ganador (0 cartas)</td><td class="d mas">+2</td><td class="d mas">+5</td></tr><tr><td>1 carta</td><td class="d">0</td><td class="d menos">−1*</td></tr>' +
    '<tr><td>2 cartas</td><td class="d menos">−1</td><td class="d menos">−2*</td></tr><tr><td>3 cartas</td><td class="d menos">−2</td><td class="d menos">−3*</td></tr><tr><td>4 cartas o más</td><td class="d menos">−3, −4…</td><td class="d menos">−3*</td></tr>' +
    '<tr><td>Tiene la otra Caos</td><td class="d">—</td><td class="d">0</td></tr></table>' +
    '<p class="nota">* O −3 a todos, según el ajuste. En −5 quedas fuera; con 10 eres rey de reyes.</p>' +
    '<h3 class="tit">Cierre por lógica</h3><p>Si da una vuelta completa sin que nadie pueda jugar ni robar, la partida se cierra sin ganador: 1 carta no pierde, 2 cartas −1, 3 cartas −2.</p>' +
    '<h3 class="tit">Dobles</h3><p>Regla de la casa para Clásico, Sin Caos y Familiar: lanza dos cartas iguales en una sola jugada. Se enciende antes de jugar.</p>' +
    '<h3 class="tit">Sin Caos</h3><p>Las reglas del Clásico, sin las 2 cartas Caos. Nadie termina la partida de golpe.</p>' +
    '<h3 class="tit">Familiar</h3><p>Sin Caos, nadie queda fuera y el marcador no baja de 0. Solo pierde 1 quien quede con 3 cartas.</p>' +
    '<h3 class="tit">Combos</h3><p>De 2 a 6 jugadores, 6 cartas y tope de 9. Junta dos elementos en una jugada.</p>' + tablaCombos() +
    '<h3 class="tit">Combos Ataque</h3><p>De 2 a 6 jugadores, 8 cartas y tope de 12. Llegan Rayo, Metal, Madera y Hielo: ocho elementos.</p>' + tablaVence('ataque') + reglasAtaque() +
    '<h3 class="tit">Solitario</h3><p>' + TEXTO_SOLO + '</p>' +
    '</div></div>';
  function tablaCombos() {
    return '<div class="combos">' + Object.keys(M.COMBOS).map(k => '<div><span class="par">' + M.COMBOS[k].e.map(x => A.simbolo(x, 'mini-s')).join('') + '</span><b>' + M.COMBOS[k].n + '</b><small>' + M.COMBOS[k].vence.map(v => M.COMBOS[v] ? M.COMBOS[v].n : M.NOMBRE[v]).join(', ') + '</small></div>').join('') + '</div>';
  }
  const reglasAtaque = () => '<ul class="golpes">' + [['fuego', 'Fusión de 2', 'Junta 2 elementos distintos. El siguiente rival roba 1.'], ['caos', 'Súper combo de 3', 'Junta 3 elementos distintos. Todos los rivales roban 2.'],
    ['tierra', 'Cubrir', 'Una fusión solo cae ante otra igual o mayor que venza cada uno de sus elementos.'], ['rayo', 'Rayo', 'En una fusión, el siguiente rival roba 1 más.'], ['hielo', 'Hielo', 'En una fusión, congela al siguiente: en su turno solo puede jugar cartas sueltas.'],
    ['metal', 'Metal', 'Si lo tienes en la mano, te protege de los golpes y del hielo.'], ['madera', 'Madera', 'En una fusión, devuelve una de tus cartas al mazo.'], ['agua', 'Cierre', 'Terminar con un súper combo vale +3. Con Caos, +5.']].map(q => '<li>' + A.simbolo(q[0], 'mini-s') + '<span><b>' + q[1] + '</b> ' + q[2] + '</span></li>').join('') + '</ul>';

  const interruptor = (c, t, on) => '<label class="tg"><span>' + t + '</span><input type="checkbox" data-c="' + c + '"' + (on ? ' checked' : '') + '></label>';
  const idiomasHTML = () => '<div class="idiomas" role="group" aria-label="Idioma">' + window.I18N.IDIOMAS.map(([v, n]) => '<button class="chip' + ((AJ.idioma || 'es') === v ? ' on' : '') + '" data-a="idioma" data-v="' + v + '" lang="' + v + '" data-no-tr>' + n + '</button>').join('') + '</div>';
  const ritmoHTML = () => '<span class="campo">Ritmo de la mesa</span>' + [['lenta', 'Tranquilo'], ['normal', 'Real'], ['rapida', 'Ágil']].map(([v, n]) => '<button class="chip' + (AJ.velocidad === v ? ' on' : '') + '" data-a="vel" data-v="' + v + '">' + n + '</button>').join('') + '<p class="nota">Toca la mesa para saltar una espera.</p>';
  VISTAS.ajustes = () => '<div class="pag">' + barra('Ajustes') + '<div class="cuerpo">' +
    '<span class="campo">Tu nombre</span><input class="texto" data-c="minombre" value="' + esc(AJ.nombre) + '" maxlength="16" aria-label="Tu nombre" data-no-tr>' +
    '<span class="campo">Idioma</span>' + idiomasHTML() + ritmoHTML() +
    interruptor('sonido', 'Sonido', AJ.sonido) + interruptor('musica', 'Música', AJ.musica !== false) + interruptor('ambiente', 'Sonido del lugar', AJ.ambiente !== false) + interruptor('vibrar', 'Vibración', AJ.vibrar) +
    '<span class="campo">Gráficos</span>' + [['auto', 'Automáticos'], ['altos', 'Altos'], ['medios', 'Medios'], ['ligeros', 'Ligeros']].map(([v, n]) => '<button class="chip' + ((AJ.graficos || 'auto') === v ? ' on' : '') + '" data-a="graficos" data-v="' + v + '">' + n + '</button>').join('') + '<p class="nota">Luz, sombras, reflejos y clima en vivo. Si el juego va lento o el equipo se calienta, usa los ligeros.</p>' +
    interruptor('quieto', 'Reducir animaciones', AJ.quieto) + interruptor('auto', 'Siguiente partida automática', AJ.auto) + interruptor('toqueRapido', 'Lanzar con un solo toque', AJ.toqueRapido) +
    '<h3 class="tit">Tus datos</h3><p class="nota">La partida es tuya: se guarda en este dispositivo y puedes llevártela a otro.</p>' + historialHTML() +
    '<div class="fila-btn"><button class="btn" data-a="exportar">Exportar</button><button class="btn" data-a="importar">Importar</button></div><input type="file" id="archivo" accept=".json,application/json" class="oculto">' +
    '<button class="btn" data-a="borrar">Borrar todo y empezar de cero</button>' +
    '<p class="nota">Privacidad: el juego no tiene cuentas ni analítica y no envía tu partida a ningún servidor. En las tiendas, los anuncios y las compras los maneja la tienda.</p><p class="nota">Política completa: juanfeliperico369-stack.github.io/unonexus/privacidad.html</p>' + (EXTRA.privacidad ? EXTRA.privacidad() : '') +
    '<p class="maq">' + (EDICION === 'pago' ? 'Edición completa' : 'Edición libre') + ' · v' + VERSION + '</p></div></div>';

  function historialHTML() {
    const h = Seguro.importar('historial', LS.get('historial', [])) || [];
    if (!h.length) return '<p class="maq">Aún no hay juegos terminados</p>';
    return '<table class="res"><tr><th>Fecha</th><th>Modo</th><th>Campeón</th></tr>' + h.slice(0, 5).map(x => '<tr><td>' + esc(String(x.fecha).slice(0, 10)) + '</td><td>' + esc((M.MODOS[x.modo] || {}).n || x.modo) + '</td><td>' + esc(x.campeon || '—') + ' <small>(' + (Number(x.partidas) | 0) + ' p.)</small></td></tr>').join('') + '</table><p class="maq">Historial · ' + h.length + ' juegos guardados</p>';
  }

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
    capa('<div class="cuerpo"><h2 class="tit">Antes de empezar</h2>' + tablaVence(vistaActual().modo) +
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
      if (t.tipo === 'bot' || t.tipo === 'mazo') { const x = cavilar(J); luego(() => { if (!G || G.J !== J || J.p.fase === 'fin') return; const a = x && x.fin ? x.fin() : x; if (a) hacer(a, p.turno); }, faltan() + pensar(J)); }
    }
  }
  // El rival Difícil simula muchas partidas: lo hace en ratos de 5 ms mientras «piensa», para que la mesa no se atasque
  function cavilar(J) {
    const clave = J.np + ':' + J.p.n, g = G; if (G.cavila && G.cavila.clave === clave && G.cavila.J === J) return G.cavila.x;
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

  // ---------- fin de partida / campeón ----------
  function mostrarFin() {
    if (!G || pantalla !== 'mesa') return;
    const v = vistaActual(); if (!v || !v.fin) return;
    const f = v.fin, gn = f.ganador >= 0 ? v.jug[f.ganador] : null, MD = M.MODOS[v.modo];
    let tit;
    if (v.modo === 'solitario') tit = f.ganador === 0 ? '¡GANASTE!' : f.ganador === 1 ? 'GANA EL MAZO' : 'EMPATE';
    else if (f.tipo === 'super') tit = '¡SÚPER COMBO! ' + esc(gn.nombre).toUpperCase() + ' +3';
    else if (f.tipo === 'caos') tit = '¡CAOS! ' + esc(gn.nombre).toUpperCase() + ' +5';
    else if (f.tipo === 'cierre') tit = 'CIERRE POR LÓGICA';
    else tit = 'GANA ' + esc(gn.nombre).toUpperCase();
    const localGana = G.J ? (G.red ? f.ganador === 0 : G.locales.indexOf(f.ganador) >= 0) : f.ganador === v.yo;
    if (localGana) SND.ganar(); else SND.perder();
    let h = '<div class="franja"><span>Partida ' + v.np + '</span><span class="der">' + MD.n + '</span></div><div class="cuerpo">';
    h += (gn ? '<div class="vineta-fin">' + C.lugar(E.lugar || 'nexo') + C.cara(localGana ? PR.equipado('avatar') : gn.nombre, 'alegre') + '</div>' : '') + '<h2 class="tit">' + tit + '</h2>';
    h += EXTRA.frase(v) + (EXTRA.premio ? EXTRA.premio(v) : '');
    if (f.racha >= 2 && gn) h += '<p class="maq rojo">Racha ×' + f.racha + ' · ' + esc(gn.nombre) + '</p>';
    if (f.tipo === 'cierre') h += '<p class="nota">Nadie pudo jugar ni robar en una vuelta completa: no hay ganador y se castiga por cartas.</p>';
    if (v.modo === 'solitario') {
      const mazoP = v.rival ? v.rival.puestas : 0;
      h += '<p class="ital">' + (f.tipo === 'caos' ? 'Una carta Caos decidió la batalla.' : f.tipo === 'agotado' ? 'El mazo rival se agotó: gana quien gastó más cartas.' : (f.ganador === 0 ? 'Gastaste tus 3 cartas primero' : 'El mazo gastó sus 3 cartas primero') + ', con la ' + f.mesaN + 'ª carta de la mesa.') + '</p>';
      h += '<div class="pelicula">Tú ' + v.puestasJ + '/3 · Mazo ' + mazoP + '/3 · Apartadas ' + (v.rival ? v.rival.apartadas : 0) + '</div>';
      h += '<p class="maq">Tú ' + v.jug[0].ganadas + ' — Mazo ' + v.jug[1].ganadas + '</p>';
    } else {
      const min = MD.desc ? M.DESCALIFICA : 0, rango = M.META - min;
      h += '<table class="res"><tr><th>Jugador</th><th>Mano</th><th style="text-align:right">±</th><th style="text-align:right">Total</th></tr>';
      v.jug.forEach((j, i) => {
        const d = f.delta[i], recien = f.fuera.indexOf(i) >= 0;
        if (j.fuera && !recien) return;
        const pos = Math.max(0, Math.min(100, (j.puntos - min) / rango * 100));
        h += '<tr class="' + (i === f.ganador ? 'gana' : '') + (recien ? ' fuera' : '') + '"><td>' + esc(j.nombre) + (recien ? ' · FUERA' : '') + ' <small>★' + j.ganadas + '</small>' +
          '<div class="camino' + (MD.desc ? '' : ' sin-desc') + '"><i style="left:' + pos.toFixed(1) + '%"></i></div></td><td><span class="mini-c">' + f.cartas[i].map(e => A.carta(e)).join('') + '</span></td>' +
          '<td class="d ' + (d > 0 ? 'mas' : d < 0 ? 'menos' : '') + '">' + (d > 0 ? '+' : '') + d + '</td><td class="tot">' + j.puntos + '</td></tr>';
      });
      h += '</table>';
      // Suspenso: quién está cerca de la corona o de quedar fuera
      const notas = [], suelta = G.prob && G.prob.camp && G.prob.listo; // un nivel de la campaña termina con su partida
      f.fuera.forEach(i => notas.push('<b>' + esc(v.jug[i].nombre) + '</b>: descalificado (' + v.jug[i].puntos + ')'));
      if (!v.terminado) v.jug.forEach(j => {
        if (j.fuera) return;
        if (j.puntos >= M.META - 3) notas.push('<b>' + esc(j.nombre) + '</b>: le faltan ' + (M.META - j.puntos) + ' para ganar el juego');
        else if (MD.desc && j.puntos <= M.DESCALIFICA + 2) notas.push('<b>' + esc(j.nombre) + '</b>: le faltan ' + (j.puntos - M.DESCALIFICA) + ' para quedar fuera');
      });
      if (notas.length && !suelta) h += '<div class="caja roja">' + notas.join('<br>') + '</div>';
      const rp = f.reparte >= 0 ? v.jug[f.reparte].nombre : '—', ini = v.inicia >= 0 && v.jug[v.inicia] ? v.jug[v.inicia].nombre : '—';
      if (!v.terminado && !suelta) h += '<p class="maq">Reparte: ' + esc(rp) + '<br>Inicia: ' + esc(ini) + '</p>';
    }
    const manda = !!G.J;
    if (G.prob && G.prob.camp && (G.prob.listo || v.terminado)) h += EXTRA.finNivel(v);
    else if (G.prob && G.prob.logrado) h += '<button class="btn rj" data-a="probListo">Volver a la historia</button>' + (v.terminado ? '' : '<button class="btn" data-a="siguiente" id="btnSig">Seguir jugando</button>');
    else if (v.terminado) h += '<button class="btn rj" data-a="campeon">Ver campeón</button>';
    else if (manda) h += '<button class="btn rj" data-a="siguiente" id="btnSig">Siguiente partida</button>' + (AJ.auto ? '<button class="btn" data-a="pausaAuto" id="btnPausa">Pausar</button>' : '');
    else h += '<p class="nota">Esperando al anfitrión…</p>';
    h += '<button class="btn" data-a="salir">Salir</button></div>';
    capa(h, '', true);
    // Partida rápida: avanza sola tras una cuenta regresiva (se puede pausar)
    if (manda && !v.terminado && AJ.auto && !(G.prob && (G.prob.logrado || G.prob.listo))) {
      let t = 9;
      const tick = () => {
        const b = $('#btnSig'); if (!b || !G || G.np0 !== v.np) return;
        if (--t <= 0) { ACC.siguiente(); return; }
        b.textContent = 'Siguiente partida (' + t + ')';
        G.auto = setTimeout(tick, 1000);
      };
      G.np0 = v.np; clearTimeout(G.auto); G.auto = setTimeout(tick, 10);
    }
  }
  function mostrarCampeon() {
    const v = vistaActual();
    const c = v.campeon >= 0 ? v.jug[v.campeon] : null;
    SND.corona();
    if (!AJ.quieto && c) { const f = document.createElement('div'); f.className = 'flash corona-f'; f.innerHTML = '<div class="grande">¡REY DE REYES!</div>'; document.body.appendChild(f); setTimeout(() => f.remove(), 2400); }
    const orden = v.jug.map((j, i) => ({ j, i })).sort((a, b) => b.j.puntos - a.j.puntos);
    let h = '<div class="franja"><span>Fin del juego</span><span class="der">' + v.np + ' partidas</span></div><div class="cuerpo" style="text-align:center">' + '<div class="vineta-fin alta">' + C.lugar(E.lugar || 'nexo') + (c ? C.cara(mio(v.campeon) ? PR.equipado('avatar') : c.nombre, 'alegre') : '') + '</div>' +
      '<p class="maq">El verdadero ganador</p><div class="corona">' + (c ? 'REY DE REYES' : 'SIN CAMPEÓN') + '</div><h2 class="tit">' + (c ? esc(c.nombre) : 'Todos fuera') + '</h2>' +
      '<table class="res">' + orden.map(o => '<tr class="' + (o.i === v.campeon ? 'gana' : '') + (o.j.fuera ? ' fuera' : '') + '"><td>' + esc(o.j.nombre) + '</td><td>★' + o.j.ganadas + '</td><td class="tot">' + o.j.puntos + '</td></tr>').join('') + '</table>';
    h += EXTRA.campeon(v);
    if (G.J) h += '<button class="btn rj" data-a="revancha">Revancha</button>';
    h += '<button class="btn" data-a="salir">Inicio</button></div>';
    capa(h, '', true);
  }
  function menuMesa() {
    const v = vistaActual();
    capa('<div class="franja"><span>Pausa</span><span class="der">' + M.MODOS[v.modo].n + '</span></div><div class="cuerpo"><h2 class="tit">MENÚ</h2>' +
      '<button class="btn ms" data-a="cerrar">Seguir jugando</button>' +
      (v.modo === 'solitario' ? '' : '<button class="btn" data-a="marcador">Marcador</button>') +
      '<button class="btn" data-a="verVence">Quién vence a quién</button>' +
      '<label class="tg">Sonido<input type="checkbox" data-c="sonido"' + (AJ.sonido ? ' checked' : '') + '></label>' +
      '<label class="tg">Música<input type="checkbox" data-c="musica"' + (AJ.musica !== false ? ' checked' : '') + '></label>' + ritmoHTML() +
      '<button class="btn rj" data-a="salir">' + (G && G.red ? 'Salir de la sala' : 'Guardar y salir') + '</button></div>');
  }
  function salir() {
    if (G) { clearTimeout(G.timer); clearTimeout(G.auto); clearTimeout(G.tGlobo); G.np0 = -1; }
    cerrarNivel(); const prob = G && G.prob;
    if (G && G.red && window.Red) window.Red.salir();
    if (G && G.J && (G.J.terminado || prob && prob.listo)) LS.del('partida');
    G = null; if (prob && prob.camp && VISTAS.campana) ir('campana'); else if (prob && VISTAS.historia) ir('historia'); else ir('inicio');
  }

  // ======================================================================
  // BOT DE PRUEBAS (dentro del juego)
  // ======================================================================
  function autoprueba() {
    capa('<div class="cuerpo"><h2 class="tit">BOT DE PRUEBAS</h2><div class="pelicula" id="ap">Probando reglas, puntajes y pantallas…</div></div>');
    setTimeout(() => {
      const it = IA.iteraciones; IA.iteraciones = 6;
      const r = window.Pruebas.ejecutar({ juegos: 120, semilla: (Date.now() % 100000) + 1 });
      IA.iteraciones = it;
      // pantallas
      const errUI = [];
      const guardaP = pantalla, guardaG = G;
      ['inicio', 'modo', 'nueva', 'reglas', 'ajustes', 'mas', 'historia', 'campana', 'capitulo', 'codice', 'coleccion', 'tienda', 'lan', 'reto', 'anotador', 'logros', 'liga'].filter(p => VISTAS[p]).forEach(p => { try { const h = VISTAS[p](); if (!h || h.length < 100) errUI.push('Pantalla vacía: ' + p); } catch (e) { errUI.push(p + ': ' + e.message); } });
      Object.keys(M.MODOS).forEach(modo => {
        try {
          const MD = M.MODOS[modo], js = [{ nombre: 'Yo', tipo: 'humano' }];
          for (let i = 1; i < Math.min(MD.max, 5); i++) js.push({ nombre: 'B' + i, tipo: 'bot', nivel: 1 });
          G = { J: M.crearJuego({ modo, jugadores: js, semilla: 99 }), locales: [0], viendo: 0, sel: [], ultimo: null };
          for (let k = 0; k < 60 && G.J.p.fase !== 'fin'; k++) {
            const h = mesaHTML(vistaActual()); if (!/class="mesa[" ]/.test(h)) errUI.push('Mesa mal: ' + modo);
            const a = IA.elegir(G.J); const res = M.aplicar(G.J, a); G.ultimo = res.ev;
            if (res.ok) textoEvento(res.ev, vistaActual());
          }
        } catch (e) { errUI.push('Mesa ' + modo + ': ' + e.message); }
      });
      G = guardaG; pantalla = guardaP;
      const ok = r.ok && !errUI.length;
      const lista = r.fallosCasos.concat(r.errores, errUI);
      const el = $('#ap'); if (!el) return;
      el.parentNode.innerHTML = '<h2 class="tit">' + (ok ? 'TODO <span class="rojo">OK</span>' : 'ERRORES') + '</h2>' +
        '<div class="pelicula">' + r.casos + ' casos de reglas · ' + r.juegos + ' juegos · ' + r.partidas + ' partidas · ' + r.acciones + ' acciones · ' + r.fuzz + ' acciones inválidas probadas · pantallas: ' + (errUI.length ? errUI.length + ' fallos' : 'ok') + ' · ' + r.ms + ' ms</div>' +
        (lista.length ? '<div class="caja roja">' + lista.slice(0, 15).map(esc).join('<br>') + '</div>' : '<p class="nota">Sin errores. Fines: ' + esc(JSON.stringify(r.fines)) + '</p>') +
        '<button class="btn" data-a="cerrar">Cerrar</button>';
      window.__autoprueba = { ok, r, errUI };
    }, 60);
  }

  // ======================================================================
  // LAN (interfaz; transporte en red.js)
  // ======================================================================
  let SALA = null; // { rol, asientos:[{nombre,tipo,nivel,par}], modo }
  VISTAS.lan = () => {
    const R = window.Red, disp = R && R.disponible();
    const bt = R && R.btDisponible();
    let h = '<div class="pag">' + barra('Multijugador', 'sin internet') + '<div class="cuerpo">';
    if (!disp && !bt) return h + '<div class="caja roja">Este navegador no permite conexiones directas (WebRTC). Prueba con Chrome, Edge o Firefox actualizados.</div><button class="btn" data-a="inicio">Volver</button></div></div>';
    if (!SALA) {
      h += '<h3 class="tit">Wi-Fi</h3>' +
        (disp ? '<button class="btn rj" data-a="crearSala">Crear sala <small>soy el anfitrión</small></button>' +
        '<button class="btn pt" data-a="unirme">Unirme <small>tengo un código</small></button>' +
        '<div class="pelicula">1 · El anfitrión crea la sala e invita · 2 · El invitado escanea o pega el código · 3 · El invitado muestra su respuesta · 4 · El anfitrión la escanea o pega · ¡Listo!</div>' : '<p class="nota">Este navegador no admite Wi-Fi directo (WebRTC).</p>');
      h += '<h3 class="tit">Bluetooth</h3>';
      if (bt) h += '<button class="btn ms" data-a="crearSalaBT">Crear sala Bluetooth <small>anfitrión</small></button><button class="btn ng" data-a="unirmeBT">Unirme por Bluetooth <small>celulares emparejados</small></button>' +
        '<p class="nota">Antes, empareja los celulares en Ajustes del sistema → Bluetooth. Hasta 7 invitados por Bluetooth.</p>';
      else h += '<div class="caja">El modo Bluetooth funciona en la <b>app Android (APK)</b>. Los navegadores no permiten conectar dos celulares por Bluetooth.<br><i>Alternativa en el navegador:</i> en el celular anfitrión activa «Compartir Internet por Bluetooth» (anclaje Bluetooth), conecta el otro celular a esa red y usa la sección Wi-Fi.</div>';
    } else if (SALA.rol === 'anfitrion') {
      const MD = M.MODOS[SALA.modo];
      h += '<span class="campo">Modo</span>' + [['clasico', 'Clásico'], ['sincaos', 'Sin Caos'], ['familiar', 'Familiar'], ['combos', 'Combos'], ['ataque', 'Combos Ataque']].map(([k, n]) => '<button class="chip' + (SALA.modo === k ? ' on' : '') + '" data-a="salaModo" data-v="' + k + '">' + n + '</button>').join('');
      h += '<span class="campo">Asientos (' + SALA.asientos.length + ' de ' + MD.min + '–' + MD.max + ')</span>';
      h += SALA.asientos.map((s, i) => '<div class="asiento" style="grid-template-columns:1fr auto"><span><b>' + esc(s.nombre) + '</b> <small class="maq">' + (i === 0 ? 'anfitrión' : s.tipo === 'red' ? (R.estado(s.par) || 'conectado') : 'bot ' + NIVEL[s.nivel]) + '</small></span>' +
        (i === 0 ? '<span></span>' : '<button class="mini-btn" data-a="salaQuitar" data-i="' + i + '">✕</button>') + '</div>').join('');
      h += '<div class="fila-btn"><button class="btn ms" data-a="invitar"' + (SALA.asientos.length >= MD.max || !disp ? ' disabled' : '') + '>+ Invitar Wi-Fi</button><button class="btn" data-a="salaBot"' + (SALA.asientos.length >= MD.max ? ' disabled' : '') + '>+ Bot</button></div>';
      if (SALA.bt) h += '<div class="pelicula">Bluetooth: ' + esc(SALA.btEstado || 'sala abierta') + ' · los invitados emparejados tocan «Unirme por Bluetooth»</div>';
      else if (bt) h += '<button class="btn" data-a="abrirBT">Abrir también por Bluetooth</button>';
      h += '<button class="btn rj" data-a="salaEmpezar"' + (SALA.asientos.length < MD.min ? ' disabled' : '') + '>Empezar</button>';
    } else {
      h += '<div class="pelicula">' + esc(SALA.estado || 'Conectando…') + '</div>';
    }
    return h + '<button class="btn" data-a="lanSalir">' + (SALA ? 'Salir de la sala' : 'Volver') + '</button></div></div>';
  };
  function btListo() {
    const R = window.Red; if (!R || !R.btDisponible()) { aviso('Bluetooth solo en la app Android'); return false; }
    const e = R.btEstado();
    if (e === 'sin-permiso') { R.btPedirPermiso(); aviso('Concede el permiso de Bluetooth y vuelve a tocar'); return false; }
    if (e === 'apagado') { R.btActivar(); aviso('Activa el Bluetooth y vuelve a tocar'); return false; }
    if (e !== 'ok') { aviso('Este dispositivo no tiene Bluetooth'); return false; }
    return true;
  }
  function codigoHTML(cod, titulo, texto) {
    const qr = window.QR ? window.QR.svg(cod) : '';
    return '<h2 class="tit">' + titulo + '</h2><p class="nota">' + texto + '</p>' + (qr ? qr.replace('<svg', '<svg class="qr"') : '') +
      '<textarea class="codigo" readonly id="micod">' + esc(cod) + '</textarea><button class="btn" data-a="copiar">Copiar código</button>';
  }
  function lectorHTML(boton) {
    const cam = window.QRScan && window.QRScan.disponible();
    return (cam ? '<button class="btn ms" data-a="escanear">Escanear con la cámara</button><video class="cam oculto" id="cam" playsinline muted></video>' : '') +
      '<span class="campo">O pega el código</span><textarea class="codigo" id="sucod" placeholder="Pega aquí el código"></textarea><button class="btn rj" data-a="' + boton + '">Conectar</button>';
  }
  function difundirVistas() {
    const R = window.Red; if (!R || !G || !G.J) return;
    G.J.jug.forEach((j, i) => { if (j.tipo === 'red' && G.mapaRed && G.mapaRed[i]) R.enviarA(G.mapaRed[i], { t: 'vista', v: M.vista(G.J, i), ev: G.ultimo }); });
  }
  // El primer mensaje puede perderse justo al abrirse el canal: el invitado repite su saludo hasta oír al anfitrión
  let saludo = 0;
  function saludar(k) {
    clearTimeout(saludo); const R = window.Red; if (!R || R.rol !== 'invitado' || R.estado('h') !== 'conectado') return;
    R.enviar({ t: 'hola', nombre: AJ.nombre }); if (k < 20) saludo = setTimeout(() => saludar(k + 1), 600);
  }
  function redEventos() {
    const R = window.Red; if (!R || R._ui) return; R._ui = true;
    R.on('conectado', id => {
      if (R.rol === 'anfitrion') { if (pantalla === 'lan') { cerrarCapa(); pintar(); } }
      else { if (SALA) SALA.estado = 'Conectado. Esperando a que el anfitrión empiece…'; cerrarCapa(); if (pantalla === 'lan') pintar(); saludar(0); }
    });
    R.on('mensaje', (id, o) => {
      if (!o || typeof o !== 'object') return;
      if (R.rol === 'anfitrion') {
        if (o.t === 'hola' && SALA) {
          const s = SALA.asientos.find(x => x.par === id);
          if (s) s.nombre = Seguro.nombre(o.nombre, 'Invitado');
          else if (SALA.asientos.length < M.MODOS[SALA.modo].max) SALA.asientos.push({ nombre: Seguro.nombre(o.nombre, 'Invitado'), tipo: 'red', par: id });
          R.enviarA(id, { t: 'sala' });
          if (pantalla === 'lan') pintar();
        } else if (o.t === 'accion' && G && G.J) {
          const i = +Object.keys(G.mapaRed).find(k => G.mapaRed[k] === id);
          const a = Seguro.accion(o.a);
          if (i >= 0 && a) { const r = hacer(a, i); if (!r.ok) R.enviarA(id, { t: 'error', e: r.error }); }
        }
      } else {
        clearTimeout(saludo);
        if (o.t === 'vista') {
          // Seguridad: la vista del anfitrión se reconstruye con tipos y valores permitidos antes de pintarla
          const vv = Seguro.vista(o.v); if (!vv) return;
          o = { t: 'vista', v: vv, ev: Seguro.evento(o.ev, vv.jug.length) };
          if (!G || G.J) { G = { J: null, vista: null, locales: [], viendo: 0, sel: [], ultimo: null, red: 'invitado' }; pantalla = 'mesa'; cerrarCapa(); }
          const antes = G.vista;
          if (antes && antes.np !== o.v.np) G.jugados = {};
          G.vista = o.v; G.ultimo = o.ev; G.viendo = o.v.yo; G.sel = [];
          if (o.ev && o.ev.t === 'jugar' && o.ev.p === o.v.yo) { G.jugados = G.jugados || {}; elemsJugada(o.ev.jugada).forEach(e => { G.jugados[e] = 1; }); }
          if (o.ev && (!antes || JSON.stringify(antes.mesa) !== JSON.stringify(o.v.mesa) || antes.fase !== o.v.fase)) disparar('evento', o.ev, o.v);
          const nuevo = !antes || antes.np !== o.v.np || JSON.stringify(antes.mesa) !== JSON.stringify(o.v.mesa) || antes.turno !== o.v.turno || antes.fase !== o.v.fase;
          const eco = nuevo && o.ev && (!antes || antes.fase !== 'fin' || o.v.fase !== 'fin'); const origen = o.ev && o.ev.t === 'jugar' ? (o.ev.p === o.v.yo ? G.rectPend : rectDe('[data-j="' + o.ev.p + '"]')) : null, tv = origen && origen.tv;
          if (eco) tiempos(o.ev, tv);
          if (!antes || antes.np !== o.v.np) { cerrarCapa(); G.ritualPend = true; }
          pintarMesaSegura();
          ritual();
          if (eco) efectos(o.ev, tv);
          if (nuevo) { animar(o.ev, origen); vueloRobo(o.ev, o.v); }
          if (o.v.turno === o.v.yo && o.v.fase !== 'fin' && nuevo) SND.turno();
          if (o.v.fase === 'fin' && (!antes || antes.fase !== 'fin' || antes.np !== o.v.np)) {
            setTimeout(mostrarFin, faltan() + ritmo(1500));
            const f = o.v.fin; ST.partidas++;
            if (f.ganador === o.v.yo) { ST.ganadas++; if (f.tipo === 'caos') ST.caos++; }
            if (o.v.terminado && o.v.campeon === o.v.yo) ST.coronas++;
            guardaST();
            if (o.v.terminado) registrarHistorial(o.v);
            const datos = { v: o.v, locales: [o.v.yo], red: true, jugados: G.jugados || {}, G };
            disparar('finPartida', datos);
            if (o.v.terminado) disparar('finJuego', datos);
          }
          if (o.v.terminado && o.v.fase === 'fin') { /* el campeón se ve desde el resumen */ }
        } else if (o.t === 'error') { aviso(String(o.e || '').slice(0, 120)); SND.error(); }
        else if (o.t === 'sala' && SALA) { SALA.estado = String(o.texto || '').slice(0, 120); if (pantalla === 'lan') pintar(); }
      }
    });
    R.on('error', (id, t) => { aviso(t || 'Error de conexión'); SND.error(); if (R.rol !== 'anfitrion' && SALA && !(G && G.vista)) { SALA.estado = t || 'Error de conexión'; if (pantalla === 'lan') pintar(); } });
    R.on('btsala', (id, t) => { if (SALA) { SALA.btEstado = t === 'abierta' ? 'sala abierta' : 'sala cerrada'; if (pantalla === 'lan') pintar(); } });
    R.on('inestable', id => { const k = G && G.mapaRed && Object.keys(G.mapaRed).find(q => G.mapaRed[q] === id); if (R.rol !== 'anfitrion' || k != null) aviso(k != null && G.J ? G.J.jug[k].nombre + ': señal débil, lo esperamos' : 'Señal débil: esperando que vuelva'); });
    R.on('volvio', id => { aviso('Volvió la señal'); if (R.rol === 'anfitrion' && G && G.J && window.Red) difundirVistas(); });
    R.on('desconectado', id => {
      if (R.rol === 'anfitrion') {
        if (SALA) SALA.asientos = SALA.asientos.filter(s => s.par !== id || (G && G.J));
        if (G && G.J && G.mapaRed) {
          for (const k in G.mapaRed) if (G.mapaRed[k] === id) { G.J.jug[k].tipo = 'bot'; G.J.jug[k].nivel = 2; delete G.mapaRed[k]; aviso(G.J.jug[k].nombre + ' se desconectó: lo reemplaza un bot'); ciclo(); }
        } else if (pantalla === 'lan') pintar();
      } else {
        aviso('Se perdió la conexión con el anfitrión'); SALA = null;
        if (G && !G.J) { G = null; ir('lan'); }
      }
    });
  }

  // ======================================================================
  // ACCIONES (delegación de eventos)
  // ======================================================================
  const ACC = {
    inicio: () => ir('inicio'),
    nueva: () => ir('nueva'),
    volverModo: () => { if (EXTRA.modo) EXTRA.modo(NP.modo); else ir('inicio'); },
    reglas: () => ir('reglas'),
    ajustes: () => ir('ajustes'),
    lan: () => { redEventos(); ir('lan'); },
    cerrar: () => cerrarCapa(),
    rapida: () => EXTRA.rapida ? EXTRA.rapida() : iniciar({ modo: 'clasico', jugadores: [{ nombre: AJ.nombre, tipo: 'humano' }, { nombre: 'Ígnea', tipo: 'bot', nivel: 2 }], dir: 0 }),
    continuar: () => {
      const s = Seguro.partida(LS.get('partida', null));
      if (!s) { LS.del('partida'); aviso('No hay una partida guardada válida'); pintar(); return; }
      G = { J: s.J, locales: s.locales || [0], viendo: s.viendo || 0, cubierto: false, ultimo: null, sel: [], timer: 0, red: null, contado: s.J.p.fase === 'fin' ? s.J.np : 0, cfg: s.cfg, reto: s.reto || null, prob: s.prob || null, lugar: s.prob && EXTRA.lugarDe ? EXTRA.lugarDe(s.prob) : null, jugados: {} };
      disparar('continuar', G);
      G.cubierto = G.locales.length > 1 && G.J.jug[G.J.p.turno].tipo === 'humano';
      if (G.cubierto) G.viendo = G.J.p.turno;
      pantalla = 'mesa'; ciclo();
    },
    modo: b => { NP.modo = b.dataset.v; NP.mesaLimpia = null; LS.set('config', NP); pintar(); },
    dir: b => { NP.dir = +b.dataset.v; LS.set('config', NP); pintar(); },
    castigo: b => { NP.castigoCaos = b.dataset.v; LS.set('config', NP); pintar(); },
    mas: b => { if (b.dataset.v === 'bot') NP.asientos.push(nuevoBot()); else NP.asientos.push({ nombre: 'Jugador ' + (NP.asientos.length + 1), tipo: 'humano', nivel: 2 }); LS.set('config', NP); pintar(); },
    quitar: b => { NP.asientos.splice(+b.dataset.i, 1); LS.set('config', NP); pintar(); },
    empezar: () => {
      LS.set('config', NP);
      const ml = NP.mesaLimpia == null ? true : NP.mesaLimpia;
      const jug = NP.modo === 'solitario' ? [{ nombre: AJ.nombre, tipo: 'humano' }] : NP.asientos.map(s => ({ nombre: s.nombre || 'Jugador', tipo: s.tipo, nivel: s.nivel }));
      try { iniciar({ modo: NP.modo, jugadores: jug, dir: NP.dir, castigoCaos: NP.castigoCaos, mesaLimpia: ml, caos: NP.modo === 'solitario' ? NP.caos : true, caosRemate: NP.modo === 'clasico' && !!NP.remate, dobles: !!NP.dobles }); } catch (e) { aviso(e.message); }
    },
    carta: b => {
      if (!G || G.cubierto) return;
      const v = vistaActual(), id = +b.dataset.id, c = v.mano.find(x => x.id === id);
      if (!c) return;
      if (v.turno !== v.yo || v.fase === 'fin') { aviso('Espera tu turno'); return; }
      const MD = M.MODOS[v.modo];
      if (MD.combos) {
        const k = G.sel.indexOf(id);
        if (k >= 0) G.sel.splice(k, 1); else { if (G.sel.length >= (MD.ataque ? 3 : 2)) G.sel.shift(); G.sel.push(id); }
        SND.toque(); pintarMesaSegura(); return;
      }
      const ok = v.acciones.some(a => a.t === 'jugar' && a.ids.length === 1 && (v.mano.find(x => x.id === a.ids[0]) || {}).e === c.e);
      if (!ok) { const top = v.mesa[v.mesa.length - 1]; aviso(Nom(c.e) + ' no vence a ' + nombreJugada(top)); SND.error(); return; }
      const otra = v.dobles && c.e !== 'caos' && G.sel.length === 1 && G.sel[0] !== id && (v.mano.find(x => x.id === G.sel[0]) || {}).e === c.e;
      if (otra) { G.sel.push(id); SND.toque(); pintarMesaSegura(); return; } // Dobles: dos iguales juntas
      if (!AJ.toqueRapido && G.sel.indexOf(id) < 0) { G.sel = [id]; SND.toque(); pintarMesaSegura(); return; } // 1.er toque: elegir y ver el efecto
      jugadorActua({ t: 'jugar', ids: G.sel.indexOf(id) >= 0 ? G.sel.slice() : [id] }, b.getBoundingClientRect());
    },
    lanzar: () => {
      const v = vistaActual();
      if (!seleccionValida(v)) { aviso('Esa jugada no vence a la mesa'); SND.error(); return; }
      const el = document.querySelector('.mano .c.sel');
      jugadorActua({ t: 'jugar', ids: G.sel.slice() }, el ? el.getBoundingClientRect() : null);
    },
    robar: b => jugadorActua({ t: 'robar', n: +b.dataset.n }),
    mazo: () => { const r = vistaActual().acciones.find(a => a.t === 'robar'); if (r) jugadorActua({ t: 'robar', n: r.n }); },
    pasar: () => jugadorActua({ t: 'pasar' }),
    destapar: () => { G.cubierto = false; SND.turno(); pintarMesaSegura(); },
    menuMesa: () => menuMesa(),
    marcador: () => {
      const v = vistaActual(), MD = M.MODOS[v.modo], min = MD.desc ? M.DESCALIFICA : 0, rango = M.META - min;
      const orden = v.jug.map((j, i) => ({ j, i })).sort((a, b) => (a.j.fuera - b.j.fuera) || (b.j.puntos - a.j.puntos));
      capa('<div class="franja"><span>Marcador</span><span class="der">Partida ' + v.np + '</span></div><div class="cuerpo"><h2 class="tit">CAMINO A LA <span class="rojo">CORONA</span></h2>' +
        '<table class="res"><tr><th>Jugador</th><th>Cartas</th><th style="text-align:right">Total</th></tr>' + orden.map(o => {
          const pos = Math.max(0, Math.min(100, (o.j.puntos - min) / rango * 100)), racha = v.racha && v.racha.j === o.i && v.racha.n >= 2 ? ' · racha ×' + v.racha.n : '';
          return '<tr class="' + (o.j.fuera ? 'fuera' : '') + (o.i === v.turno ? ' gana' : '') + '"><td>' + esc(o.j.nombre) + ' <small>★' + o.j.ganadas + racha + '</small><div class="camino' + (MD.desc ? '' : ' sin-desc') + '"><i style="left:' + pos.toFixed(1) + '%"></i></div></td><td>' + (o.j.fuera ? 'FUERA' : o.j.n) + '</td><td class="tot">' + o.j.puntos + '</td></tr>';
        }).join('') + '</table><p class="nota">' + (MD.desc ? 'Rojo: zona negativa. En −5 quedas fuera; con 10 eres el rey de reyes.' : 'Gana quien llegue a 10.') + '</p><button class="btn" data-a="menuMesa">Volver</button></div>');
    },
    verCombos: () => { const at = M.MODOS[vistaActual().modo].ataque; capa('<div class="cuerpo"><h2 class="tit">' + (at ? 'COMBOS ATAQUE' : 'COMBOS') + '</h2>' + (at ? reglasAtaque() + tablaVence('ataque') : tablaCombos() + '<p class="lead">Una carta suelta no vence a un combo. Toca 2 cartas para combinarlas.</p>' + tablaVence()) + '<button class="btn" data-a="cerrar">Volver</button></div>'); },
    verVence: () => capa('<div class="cuerpo"><h2 class="tit">QUIÉN VENCE</h2>' + tablaVence(G ? vistaActual().modo : 'clasico') + '<button class="btn" data-a="cerrar">Volver</button></div>'),
    pausaAuto: () => { if (G) { clearTimeout(G.auto); G.np0 = -1; } const b = $('#btnSig'); if (b) b.textContent = 'Siguiente partida'; const pz = $('#btnPausa'); if (pz) pz.remove(); },
    siguiente: () => {
      if (!G || !G.J || G.J.p.fase !== 'fin' || G.J.terminado) return;
      clearTimeout(G.auto); G.np0 = -1;
      if (EXTRA.nivel && EXTRA.nivel(() => ACC.siguiente())) return;
      cerrarCapa(); M.nuevaPartida(G.J); G.ultimo = null; G.sel = []; G.jugados = {}; G.ritualPend = true;
      SND.robar(); setTimeout(() => SND.robar(), 120);
      if (G.locales.length > 1 && G.J.jug[G.J.p.turno].tipo === 'humano') { G.viendo = G.J.p.turno; G.cubierto = true; }
      ciclo();
    },
    campeon: () => { if (EXTRA.nivel && EXTRA.nivel(() => ACC.campeon())) return; mostrarCampeon(); },
    revancha: () => {
      if (!G || !G.J) return;
      const cfg = Object.assign({}, G.cfg, { jugadores: G.J.jug.map(j => ({ nombre: j.nombre, tipo: j.tipo, nivel: j.nivel })), semilla: 0 });
      if (G.red) iniciar(cfg, 'anfitrion', { mapaRed: G.mapaRed, asientoLocal: 0 }); else if (G.prob && EXTRA.repetir) EXTRA.repetir(G.prob); else iniciar(cfg);
    },
    salir: () => { if (EXTRA.nivel && EXTRA.nivel(() => ACC.salir())) return; salir(); },
    idioma: b => { AJ.idioma = b.dataset.v; guardaAJ(); if (window.I18N) I18N.poner(AJ.idioma); pintar(); },
    graficos: b => { AJ.graficos = b.dataset.v; guardaAJ(); E.graficos(); pintar(); },
    vel: b => { AJ.velocidad = b.dataset.v; guardaAJ(); if (pantalla === 'ajustes') pintar(); else menuMesa(); },
    autoprueba: () => autoprueba(),
    exportar: () => {
      const d = { juego: 'nexus-caos', v: VERSION, fecha: new Date().toISOString(), datos: {} };
      CLAVES_DATOS.forEach(k => { const x = LS.get(k, null); if (x != null) d.datos[k] = x; });
      const nombre = 'nexus-caos-datos-' + d.fecha.slice(0, 10) + '.json';
      const casa = window.AndroidApp && window.AndroidApp.exportar ? window.AndroidApp : window.NexusEscritorio; // la app de Android o la ventana de computador
      if (casa) { try { aviso('Guardado en ' + casa.exportar(nombre, JSON.stringify(d))); } catch (e) { aviso('No se pudo exportar: ' + e.message); } return; }
      try {
        const url = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' }));
        const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000); aviso('Datos exportados');
      } catch (e) { aviso('No se pudo exportar: ' + e.message); }
    },
    importar: () => {
      const inp = $('#archivo'); if (!inp) return;
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        if (f.size > Seguro.MAX_ARCHIVO) { aviso('Archivo demasiado grande'); SND.error(); return; }
        const r = new FileReader();
        r.onload = () => {
          try {
            const d = JSON.parse(r.result);
            if (!d || d.juego !== 'nexus-caos' || typeof d.datos !== 'object') throw new Error('no es un archivo de Nexus Caos');
            // Seguridad: cada dato importado se valida; lo que no cumple se ignora
            CLAVES_DATOS.forEach(k => {
              if (d.datos[k] == null) return;
              const x = Seguro.importar(k, d.datos[k]);
              if (x != null) LS.set(k, k === 'ajustes' ? Object.assign({}, AJ, x) : x);
            });
            aviso('Datos importados'); setTimeout(() => location.reload(), 600);
          } catch (e) { aviso('Archivo inválido: ' + e.message); SND.error(); }
        };
        r.readAsText(f);
      };
      inp.click();
    },
    borrar: () => { if (!confirm(window.I18N ? I18N.t('¿Borrar todo tu progreso y empezar de cero?') : '¿Borrar todo?')) return; CLAVES_DATOS.forEach(LS.del); location.reload(); },
    // LAN
    crearSala: () => { window.Red.anfitrion(); SALA = { rol: 'anfitrion', modo: 'clasico', asientos: [{ nombre: AJ.nombre, tipo: 'humano' }] }; pintar(); },
    unirme: () => { SALA = { rol: 'invitado', estado: 'Escanea o pega el código del anfitrión' }; pintar(); capa('<div class="cuerpo"><h2 class="tit">UNIRME</h2><p class="nota">Pide al anfitrión que toque «+ Invitar» y te muestre su código.</p>' + lectorHTML('responder') + '<button class="btn" data-a="cerrar">Cancelar</button></div>'); },
    invitar: async () => {
      capa('<div class="cuerpo"><h2 class="tit">INVITAR</h2><div class="pelicula">Preparando código…</div></div>');
      try {
        const cod = await window.Red.invitar();
        capa('<div class="cuerpo">' + codigoHTML(cod, 'INVITAR', 'Paso 1: el invitado escanea o pega este código.') + '<h3 class="tit">Paso 2: su respuesta</h3>' + lectorHTML('aceptar') + '<button class="btn" data-a="cerrar">Cerrar</button></div>');
      } catch (e) { capa('<div class="cuerpo"><div class="caja roja">' + esc(e.message) + '</div><button class="btn" data-a="cerrar">Cerrar</button></div>'); }
    },
    responder: async (b, cod) => {
      const txt = cod || ($('#sucod') || {}).value || '';
      if (!txt.trim()) { aviso('Pega o escanea el código'); return; }
      try {
        const resp = await window.Red.unirse(txt.trim());
        SALA.estado = 'Esperando a que el anfitrión lea tu respuesta…';
        capa('<div class="cuerpo">' + codigoHTML(resp, 'TU RESPUESTA', 'Muéstrale este código al anfitrión para que lo escanee o pegue.') + '<button class="btn" data-a="cerrar">Listo</button></div>');
        pintar();
      } catch (e) { aviso('Código inválido: ' + e.message); SND.error(); }
    },
    aceptar: async (b, cod) => {
      const txt = cod || ($('#sucod') || {}).value || '';
      if (!txt.trim()) { aviso('Pega o escanea la respuesta'); return; }
      try { await window.Red.aceptar(txt.trim()); aviso('Conectando…'); } catch (e) { aviso('Respuesta inválida: ' + e.message); SND.error(); }
    },
    escanear: b => {
      const v = $('#cam'); if (!v || !window.QRScan) return;
      v.classList.remove('oculto'); b.disabled = true;
      const accion = document.querySelector('#capa [data-a="responder"]') ? 'responder' : 'aceptar';
      window.QRScan.iniciar(v, txt => { v.classList.add('oculto'); ACC[accion](null, txt); }, e => { aviso('Cámara: ' + e); b.disabled = false; });
    },
    copiar: () => {
      const t = $('#micod'); if (!t) return;
      t.select();
      const ok = () => aviso('Código copiado');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, () => { try { document.execCommand('copy'); ok(); } catch (e) {} });
      else { try { document.execCommand('copy'); ok(); } catch (e) {} }
    },
    salaModo: b => { SALA.modo = b.dataset.v; const MD = M.MODOS[SALA.modo]; if (SALA.asientos.length > MD.max) SALA.asientos.length = MD.max; pintar(); },
    salaBot: () => { const us = SALA.asientos.map(s => s.nombre); SALA.asientos.push({ nombre: NOMBRES_BOT.find(n => us.indexOf(n) < 0) || 'Bot', tipo: 'bot', nivel: 2 }); pintar(); },
    salaQuitar: b => { const s = SALA.asientos[+b.dataset.i]; if (s && s.par) window.Red.cerrar(s.par); SALA.asientos.splice(+b.dataset.i, 1); pintar(); },
    salaEmpezar: () => {
      const mapa = {};
      const jug = SALA.asientos.map((s, i) => { if (s.tipo === 'red') mapa[i] = s.par; return { nombre: s.nombre, tipo: s.tipo, nivel: s.nivel || 2 }; });
      try { iniciar({ modo: SALA.modo, jugadores: jug, dir: 0 }, 'anfitrion', { mapaRed: mapa, asientoLocal: 0 }); } catch (e) { aviso(e.message); }
    },
    crearSalaBT: () => { if (!btListo()) return; ACC.crearSala(); ACC.abrirBT(); },
    abrirBT: () => { if (!btListo() || !SALA) return; window.Red.btAbrirSala(); SALA.bt = true; SALA.btEstado = 'abriendo…'; pintar(); },
    unirmeBT: () => {
      if (!btListo()) return;
      const lista = window.Red.btEmparejados();
      capa('<div class="cuerpo"><h2 class="tit">UNIRME POR <span class="rojo">BLUETOOTH</span></h2><p class="nota">Elige el celular del anfitrión (debe haber tocado «Crear sala Bluetooth»).</p>' +
        (lista.length ? lista.map(d => '<button class="btn" data-a="btUnir" data-mac="' + esc(d.mac) + '" data-n="' + esc(d.nombre || d.mac) + '">' + esc(d.nombre || 'Sin nombre') + ' <small>' + esc(d.mac) + '</small></button>').join('')
          : '<div class="caja roja">No hay celulares emparejados. Emparéjalos en Ajustes del sistema → Bluetooth y vuelve aquí.</div>') +
        '<button class="btn" data-a="cerrar">Cancelar</button></div>');
    },
    btUnir: b => { redEventos(); SALA = { rol: 'invitado', estado: 'Conectando por Bluetooth con ' + b.dataset.n + '…' }; window.Red.btUnirse(b.dataset.mac); cerrarCapa(); pintar(); },
    lanSalir: () => { if (window.Red) window.Red.salir(); SALA = null; ir('inicio'); }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (arrastre.hubo) { arrastre.hubo = false; e.preventDefault(); return; }
    if (!b && e.target.closest('.mesa') && G && G.salta) { G.salta(); return; }
    if (b && !b.disabled && ACC[b.dataset.a]) { e.preventDefault(); try { ACC[b.dataset.a](b, null); } catch (er) { console.error(er); aviso('Error: ' + er.message); } return; }
    if (e.target.id === 'capa' && !document.querySelector('#capa [data-a="siguiente"],#capa [data-a="campeon"],#capa [data-a="revancha"]')) cerrarCapa();
  });
  document.addEventListener('change', e => {
    const t = e.target, c = t.dataset && t.dataset.c; if (!c) return;
    const i = +t.dataset.i;
    if (c === 'nombre') { NP.asientos[i].nombre = t.value = Seguro.nombre(t.value); LS.set('config', NP); }
    else if (c === 'tipo') { NP.asientos[i].tipo = t.value; LS.set('config', NP); pintar(); }
    else if (c === 'nivel') { NP.asientos[i].nivel = +t.value; LS.set('config', NP); }
    else if (c === 'mesaLimpia') { NP.mesaLimpia = t.checked; LS.set('config', NP); }
    else if (c === 'dobles') { NP.dobles = t.checked; LS.set('config', NP); }
    else if (c === 'remate') { NP.remate = t.checked; LS.set('config', NP); }
    else if (c === 'caos') { NP.caos = t.checked; LS.set('config', NP); pintar(); }
    else if (c === 'minombre') { AJ.nombre = t.value = Seguro.nombre(t.value, 'Tú'); if (NP.asientos[0] && NP.asientos[0].tipo === 'humano') NP.asientos[0].nombre = AJ.nombre; guardaAJ(); LS.set('config', NP); }
    else if (c === 'sonido' || c === 'musica' || c === 'ambiente' || c === 'vibrar' || c === 'quieto' || c === 'auto' || c === 'toqueRapido') { AJ[c] = t.checked; guardaAJ(); }
  });
  // 3.2 · La carta va en el dedo: se coloca sobre la mesa, se tira hacia ella o se cambia de lugar en la mano.
  // Del mazo también se puede arrastrar (o tocar) para robar. La carta que se ve es una copia: la mesa puede cambiar debajo sin que se caiga.
  const arrastre = { hubo: false };
  const centroDe = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  // Qué se lanzaría al soltar esta carta: con las que ya estaban elegidas, o ella sola
  function jugadaCon(v, id) {
    if (v.turno !== v.yo || v.fase === 'fin') return null;
    const MD = M.MODOS[v.modo], s = G.sel, L = (MD.combos || v.dobles) && s.length ? (s.indexOf(id) >= 0 ? [s.slice()] : s.length < (MD.ataque ? 3 : 2) ? [s.concat(id), [id]] : [[id]]) : [[id]];
    return L.find(ids => seleccionValida(v, ids)) || null;
  }
  function coger(e) {
    arrastre.hubo = false;
    if (lleva || e.button > 0 || pantalla !== 'mesa' || !G || G.cubierto || $('#capa') || !e.target.closest) return;
    const c = e.target.closest('.mano .c[data-id]'), t = c ? null : e.target.closest('.mazo .toma'); if (!c && !t) return;
    lleva = { ptr: e.pointerId, el: c || t.parentNode, id: c ? +c.dataset.id : null, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, h: [[e.timeStamp, e.clientX, e.clientY]], dedo: e.pointerType !== 'mouse' };
  }
  function levantar() {
    const a = lleva, v = vistaActual(), juntas = a.id != null && G.sel.length > 1 && G.sel.indexOf(a.id) >= 0 ? G.sel.slice() : [a.id];
    const w = a.el.offsetWidth, h = a.el.offsetHeight, q = centroDe(a.el.getBoundingClientRect());
    a.w = w; a.h1 = h; a.dx = q.x - a.x0; a.dy = q.y - a.y0; a.cx = q.x; a.cy = q.y; a.giro = 0; a.k = 1; a.ids = juntas;
    a.jug = a.id == null ? null : jugadaCon(v, a.id); a.e = a.id == null ? 'caos' : v.mano.find(c => c.id === a.id).e;
    const d = document.createElement('div'); d.className = 'lleva'; d.style.cssText = 'width:' + w + 'px;height:' + h + 'px;margin:' + -h / 2 + 'px 0 0 ' + -w / 2 + 'px';
    const ocho = { ocho: !!M.MODOS[v.modo].ataque };
    d.innerHTML = a.id == null ? A.reverso(PR.equipado('reverso')) : juntas.map((id, k) => '<span style="transform:rotate(' + (k - (juntas.length - 1) / 2) * 13 + 'deg) translateX(' + (k - (juntas.length - 1) / 2) * 34 + '%)">' + A.carta(v.mano.find(c => c.id === id).e, '', ocho) + '</span>').join('');
    a.clon = d; document.body.appendChild(d);
    if (a.id != null) juntas.forEach(id => { const c = document.querySelector('.mano .c[data-id="' + id + '"]'); if (c) c.classList.add('hueco'); });
    a.mesa = $('.tablero').getBoundingClientRect(); a.abajo = $('.mano').getBoundingClientRect();
    E.calma(60000); SND.levanta(); a.raf = requestAnimationFrame(seguir);
  }
  const enMesa = (a, x, y) => { const r = a.mesa, m = 26; return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
  const enMano = (a, y) => y > a.abajo.top - 26;
  function seguir() {
    const a = lleva; if (!a || !a.clon) return;
    // El dedo no tapa la carta: sube un poco. Se inclina hacia donde la llevan.
    a.dx *= .8; const alto = a.dedo ? -a.h1 * .42 : 0; a.dy += (alto - a.dy) * .2;
    const nx = a.x + a.dx, ny = a.y + a.dy, vx = nx - a.cx; a.cx = nx; a.cy = ny;
    a.giro += (Math.max(-16, Math.min(16, vx * 1.1)) - a.giro) * .18; a.k += (1.12 - a.k) * .25;
    a.clon.style.transform = 'translate3d(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px,0) rotate(' + a.giro.toFixed(2) + 'deg) scale(' + a.k.toFixed(3) + ')';
    if (a.id != null) {
      if (Math.abs(vx) > 1) E.sigue(nx, ny, A.COLOR[a.e]);
      const sobre = enMesa(a, nx, ny), t = $('.tablero');
      if (t && sobre !== a.sobre) { a.sobre = sobre; t.classList.toggle('recibe', sobre && !!a.jug); t.classList.toggle('niega', sobre && !a.jug); if (sobre && a.jug) SND.toque(); }
      if (!sobre && a.ids.length === 1 && enMano(a, ny)) acomodar(a, nx, ny);
    }
    a.raf = requestAnimationFrame(seguir);
  }
  // Cambiar de lugar en la mano: las vecinas se corren para hacerle campo
  function acomodar(a, x, y) {
    const m = $('.mano'), yo = m && m.querySelector('.hueco'); if (!yo || performance.now() < (a.quieta || 0)) return;
    const L = [...m.children], caja = L.map(c => ({ x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2 })), r = m.getBoundingClientRect(), o = m.offsetParent === m ? { left: 0, top: 0 } : m.offsetParent.getBoundingClientRect();
    let k = 0, d = 1e9; caja.forEach((q, i) => { const z = Math.hypot(q.x + o.left - x, (q.y + o.top - y) * (r.height > a.h1 * 1.9 ? 1 : .1)); if (z < d) { d = z; k = i; } });
    const de = L.indexOf(yo); if (k === de) return;
    m.insertBefore(yo, k > de ? L[k].nextSibling : L[k]); a.movio = true; a.quieta = performance.now() + 120;
    if (!AJ.quieto) L.forEach((c, i) => { if (c === yo) return; const dx = caja[i].x - (c.offsetLeft + c.offsetWidth / 2), dy = caja[i].y - (c.offsetTop + c.offsetHeight / 2); if (dx || dy) c.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' }); });
    SND.toque();
  }
  // Fin del arrastre. callado = la pantalla cambió debajo: solo se recoge
  function soltarCarta(callado) {
    const a = lleva; lleva = null; if (!a || !a.clon) return a;
    cancelAnimationFrame(a.raf); E.calma(0);
    const t = $('.tablero'); if (t) t.classList.remove('recibe', 'niega');
    if (callado) { a.clon.remove(); document.querySelectorAll('.mano .hueco').forEach(c => c.classList.remove('hueco')); }
    return a;
  }
  // La carta vuelve a su puesto
  function devolver(a, mal) {
    const h = document.querySelector('.mano .hueco') || a.el, r = h.isConnected ? centroDe(h.getBoundingClientRect()) : { x: a.x0, y: a.y0 };
    const fin = () => { a.clon.remove(); document.querySelectorAll('.mano .hueco').forEach(c => c.classList.remove('hueco')); };
    const g = G; if (AJ.quieto) fin();
    else a.clon.animate([{ transform: a.clon.style.transform }, { transform: 'translate3d(' + r.x + 'px,' + r.y + 'px,0) rotate(' + (mal ? -5 : 0) + 'deg) scale(1)' }], { duration: mal ? 260 : 170, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' }).onfinish = fin;
    if (G === g) pintarMesaSegura();
  }
  document.addEventListener('pointerdown', coger);
  document.addEventListener('pointermove', e => {
    const a = lleva; if (!a || e.pointerId !== a.ptr) return;
    a.x = e.clientX; a.y = e.clientY; a.h.push([e.timeStamp, a.x, a.y]); if (a.h.length > 12) a.h.shift();
    if (!a.clon && Math.hypot(a.x - a.x0, a.y - a.y0) > 9) { if (!a.el.isConnected) { lleva = null; return; } arrastre.hubo = true; levantar(); }
  }, { passive: true });
  function soltar(e) {
    if (!lleva || e.pointerId !== lleva.ptr) return;
    const a = soltarCarta(); if (!a.clon) return;
    setTimeout(() => { arrastre.hubo = false; }, 60);
    if (e.type !== 'pointerup' || !G || pantalla !== 'mesa') { devolver(a); return; }
    // Fuerza del tiro: lo que recorrió el dedo en la última décima de segundo (en un celular lento hay pocos puntos: sirve el anterior)
    const u = a.h[a.h.length - 1], p = a.h.find(q => q !== u && u[0] - q[0] < 100) || (a.h.length > 1 && u[0] - a.h[a.h.length - 2][0] < 260 ? a.h[a.h.length - 2] : u), dt = Math.max(16, u[0] - p[0]), quieto = e.timeStamp - u[0] > 120, vx = quieto ? 0 : (u[1] - p[1]) / dt, vy = quieto ? 0 : (u[2] - p[2]) / dt, vel = Math.hypot(vx, vy);
    // Manda dónde se soltó el dedo: en un celular atascado la carta que se ve puede venir atrás
    a.x = e.clientX; a.y = e.clientY; let cae = enMesa(a, a.cx, a.cy) || enMesa(a, a.x, a.y);
    if (!cae && vel > .45) for (let k = 60; k <= 420; k += 40) if (enMesa(a, a.cx + vx * k, a.cy + vy * k) || enMesa(a, a.x + vx * k, a.y + vy * k)) { cae = true; break; }
    const v = vistaActual();
    if (a.id == null) { // del mazo a la mano
      const r = v.acciones && v.acciones.find(x => x.t === 'robar'); a.clon.remove();
      const z = centroDe(a.abajo), dx = a.x - a.x0, dy = a.y - a.y0;
      if (r && Math.hypot(dx, dy) > 50 && dx * (z.x - a.x0) + dy * (z.y - a.y0) > 0) jugadorActua({ t: 'robar', n: r.n }); return;
    }
    if (a.movio) { const m = $('.mano'); G.orden = { k: v.np + ':' + v.yo, ids: [...m.children].map(c => +c.dataset.id) }; }
    // Si la carta sirve y ya iba para la mesa, basta soltarla fuera de la mano: no hay que apuntar
    const q = centroDe(a.mesa), lx = q.x - a.x0, ly = q.y - a.y0, va = ((a.x - a.x0) * lx + (a.y - a.y0) * ly) / (lx * lx + ly * ly || 1), o = a.abajo, fuera = a.y < o.top || a.y > o.bottom || a.x < o.left || a.x > o.right;
    const ids = (cae || (va > .3 && fuera)) && v.mano.some(c => c.id === a.id) ? jugadaCon(v, a.id) : null;
    if (ids) {
      const m = centroDe(a.mesa), lejos = Math.hypot(m.x - a.cx, m.y - a.cy), w = a.w * a.k;
      a.clon.remove();
      jugadorActua({ t: 'jugar', ids }, { left: a.cx - w / 2, top: a.cy - a.h1 * a.k / 2, width: w, height: a.h1 * a.k, giro: a.giro, tv: Math.round(Math.max(150, Math.min(420, lejos / Math.max(vel, .8)))) });
      if (vel > 1.4) SND.lanza(); return;
    }
    if (!cae) { devolver(a); return; }
    const c = v.mano.find(x => x.id === a.id), MD = M.MODOS[v.modo];
    if (v.turno !== v.yo || v.fase === 'fin') aviso('Espera tu turno');
    else if (c && MD.combos && v.acciones.some(x => x.t === 'jugar' && x.ids.length > 1 && x.ids.some(id => (v.mano.find(q => q.id === id) || {}).e === c.e))) {
      if (G.sel.indexOf(a.id) < 0) { if (G.sel.length >= (MD.ataque ? 3 : 2)) G.sel.shift(); G.sel.push(a.id); } // queda elegida: falta otra para la mezcla
      SND.toque(); devolver(a); return;
    } else if (c) { SND.error(); aviso(Nom(c.e) + ' no vence a ' + nombreJugada(v.mesa[v.mesa.length - 1])); }
    devolver(a, true);
  }
  document.addEventListener('pointerup', soltar); document.addEventListener('pointercancel', soltar);
  // El juego no es una página: sin menú de «copiar imagen» ni zoom de dos dedos
  document.addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA|A)$/.test(e.target.tagName)) e.preventDefault(); });
  document.addEventListener('gesturestart', e => e.preventDefault());
  // Bordes de la pantalla (muesca, esquinas, barra de gestos): en Android los dice la app; en la web, el navegador
  window.NexusBordes = (t, r, b, l) => { const s = document.documentElement.style; [['--st', t], ['--sr', r], ['--sb', b], ['--sl', l]].forEach(x => s.setProperty(x[0], (+x[1] || 0) + 'px')); medir(); };
  // Pantallas bajitas: el inicio cabe completo sin deslizar
  function medir() { const s = getComputedStyle(document.documentElement), q = k => parseFloat(s.getPropertyValue(k)) || 0; document.body.classList.toggle('bajita', innerHeight - q('--st') - q('--sb') < 610); }
  addEventListener('resize', medir);
  // Teclado (computador): 1–9 elige carta, Enter lanza, R roba, P pasa, Espacio salta la espera
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#capa')) window.NexusAtras(); else if (!capaFija()) cerrarCapa(); return; }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || pantalla !== 'mesa' || !G || $('#capa')) return;
    const toca = q => { const b = document.querySelector(q); if (b && !b.disabled) { b.click(); e.preventDefault(); } };
    if (/^[1-9]$/.test(e.key)) toca('.mano .c:nth-child(' + e.key + ')');
    else if (e.key === 'Enter' && !e.target.closest('button')) toca('.acc [data-a="lanzar"]');
    else if (/^r$/i.test(e.key)) toca('.acc [data-a="robar"]'); else if (/^p$/i.test(e.key)) toca('.acc [data-a="pasar"]');
    else if (e.key === ' ' && !e.target.closest('button') && G.salta) { G.salta(); e.preventDefault(); }
  });
  window.addEventListener('pagehide', guardar);

  // ---------- arranque ----------
  function arrancar() {
    A.instalar();
    if (window.AndroidApp && window.AndroidApp.bordes) try { window.NexusBordes.apply(null, String(window.AndroidApp.bordes()).split(',')); } catch (e) {}
    medir();
    // Idioma: el elegido, el de la dirección (?lang=en) o el del dispositivo la primera vez
    const hay = I18N.IDIOMAS.map(x => x[0]), qi = (location.search.match(/[?&](?:lang|idioma)=([a-z]{2})\b/) || []).slice(1).filter(x => hay.indexOf(x) >= 0)[0] || (!AJ.idioma && [String(navigator.language || 'es').slice(0, 2).toLowerCase()].filter(x => hay.indexOf(x) >= 0)[0]) || (AJ.idioma ? '' : 'en');
    if (qi) { AJ.idioma = qi; LS.set('ajustes', AJ); }
    if (window.I18N) I18N.poner(AJ.idioma || 'es');
    if (VARIANTE === 'eclipse') document.body.classList.add('eclipse');
    guardaAJ(); if (EXTRA.arrancar) EXTRA.arrancar();
    if (!$('#aviso')) { const a = document.createElement('div'); a.id = 'aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
    pintar();
  }
  // Botón "atrás" de Android (lo llama la app nativa): true = manejado.
  window.NexusAtras = () => {
    if ($('#capa')) { if (!capaFija()) cerrarCapa(); return true; }
    if (pantalla === 'mesa') { menuMesa(); return true; }
    if (pantalla !== 'inicio') { ACC[volverDe()](); return true; }
    return false;
  };
  window.NexusUI = { ir, iniciar, vistaActual, get G() { return G; }, get pantalla() { return pantalla; }, ACC, autoprueba, VISTAS,
    LS, AJ, ST, NP, VERSION, EDICION, VARIANTE, HOOKS, guardaAJ, guardaST, mio, ritmo, tablaVence, idiomasHTML, doblesHTML, NOMBRES_BOT, NOMBRES_8, nivelTxt: NIVEL, capa, cerrarCapa, aviso, esc, pintar, franja, barra, on, disparar, pintarMesaSegura, EXTRA, SND, URL_JUEGO: 'https://juanfeliperico369-stack.github.io/unonexus/' };
  // Arranca cuando ya cargaron los módulos que cuelgan de este (juego.js, extras.js)
  window.NexusUI.arrancar = arrancar;
})();
