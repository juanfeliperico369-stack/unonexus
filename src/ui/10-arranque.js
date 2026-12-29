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
