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
    '<h3 class="tit">Tu turno</h3><ol class="pasos"><li>Se reparten 3 cartas y se voltea una del mazo.</li><li>Lanza una carta que venza a la de la mesa.</li><li>¿Ninguna te sirve? Estás cerrado: roba 1 o 2, aunque ya tengas 3.</li><li>Si lo que robaste sirve, juégalo. Si no, pasa.</li><li>Si todos pasan, sale una carta nueva del mazo.</li><li>Si el mazo se acaba, se barajan las cartas de la mesa.</li></ol><p class="nota">Hay parejas que se vencen entre sí, como Fuego y Agua: manda la que llega después. El Aire es escurridizo: solo el Fuego lo alcanza.</p>' +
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

