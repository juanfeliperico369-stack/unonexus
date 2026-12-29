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

