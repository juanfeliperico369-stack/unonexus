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

