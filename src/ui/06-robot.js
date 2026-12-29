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

