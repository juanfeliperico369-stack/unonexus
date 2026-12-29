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
