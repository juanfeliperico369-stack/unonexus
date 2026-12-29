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

