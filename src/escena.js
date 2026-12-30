/* NEXUS CAOS — Escena (3.0): el fondo vivo del juego. Una capa fija con el lugar (SVG), el clima (canvas, 30 cuadros por segundo
 * y 40 partículas como mucho), los tapetes de la mesa y los remates de la Caos. Se apaga con «Reducir animaciones». */
(function (raiz) {
  'use strict';
  const Z = raiz.Luz, C = raiz.Comic, T = C.T, P = C.P;
  let fondo = null, lienzo = null, cx = null, lugar = '', clima = '', part = [], activo = false, reloj = 0, antes = 0, paso = 0, vivas = [], calmo = 0, lento = 0, liviano = false;
  const quieto = () => document.body.classList.contains('quieto');
  function montar() {
    if (fondo) return;
    fondo = document.createElement('div'); fondo.id = 'fondo'; fondo.setAttribute('aria-hidden', 'true');
    lienzo = document.createElement('canvas'); fondo.appendChild(lienzo); document.body.prepend(fondo); cx = lienzo.getContext('2d'); encender();
    const medir = () => { lienzo.width = Math.min(960, innerWidth); lienzo.height = Math.round(lienzo.width * innerHeight / Math.max(1, innerWidth)); };
    addEventListener('resize', medir); medir();
    document.addEventListener('visibilitychange', animar);
  }
  // 4.0 · La luz: con WebGL el lugar lo dibuja luz.js; sin él, o si el equipo no alcanza, queda la lámina de siempre.
  // Se puede pedir en la dirección con ?graficos=altos (o medios, bajos, ligeros), que es lo que usan las capturas.
  function encender() {
    if (!Z) return; let g = (/[?&]graficos=(\w+)/.exec(location.search) || [])[1]; Z.fijo = !!g;
    if (!g) try { g = JSON.parse(localStorage.getItem('nexus.ajustes') || '{}').graficos; } catch (e) { }
    if (g === 'ligeros') return; const h = /[?&]hora=([\d.]+)/.exec(location.search); if (h) raiz.NEXUS_HORA_FIJA = +h[1];
    Z.alRendirse = () => { if (lugar) plano(lugar); if (cx) animar(); };
    Z.iniciar(fondo, { altos: 3, medios: 2, bajos: 1 }[g]);
  }
  function plano(id) { const d = document.createElement('div'); d.className = 'plano'; d.innerHTML = id ? C.lugar(id) : ''; fondo.insertBefore(d, lienzo); tomar(); return d; }
  // Cambia de lugar con un fundido; el mismo lugar no se repinta
  function poner(id, cl) {
    montar(); if (cl !== undefined) tiempo(cl);
    if (id === lugar) return; lugar = id;
    const viejo = fondo.querySelector('.plano:not(.sale)'), gl = Z && Z.activa;
    if (gl) Z.poner(id); if (!gl || !document.body.classList.contains('gl')) plano(id);
    if (viejo) { viejo.classList.add('sale'); setTimeout(() => { viejo.remove(); tomar(); }, quieto() ? 0 : 900); }
    if (raiz.Sonido && raiz.Sonido.ambiente) raiz.Sonido.ambiente(AMB[id] || '');
  }
  const AMB = { nexo: 'vacio', jardin: 'viento', fogata: 'fuego', faro: 'lluvia', taller: 'taller', tormenta: 'tormenta', volcan: 'fuego', monte: 'viento', mar: 'mar', aire: 'viento', bosque: 'noche', engranes: 'taller', glaciar: 'viento', orden: 'vacio', caos: 'vacio' };
  // --- clima ---
  const CL = {
    fuego: { c: ['#eb7a2b', '#f2a04a', '#c42222'], n: 26, vx: [-.3, .3], vy: [-1.6, -.6], z: [1, 3.4], f: 'punto' }, agua: { c: ['#9fd0e2', '#e4ead9'], n: 34, vx: [-1.6, -1], vy: [6, 9], z: [8, 16], f: 'raya' },
    tierra: { c: ['#8fb35a', '#c9a23a'], n: 16, vx: [-.8, .5], vy: [.4, 1.1], z: [3, 6], f: 'hoja' }, aire: { c: ['#e4ead9', '#c9d6da'], n: 14, vx: [4, 8], vy: [-.2, .2], z: [26, 60], f: 'linea' },
    madera: { c: ['#b8793a', '#7a9a2e', '#e6b45a'], n: 20, vx: [-1, -.2], vy: [.5, 1.3], z: [4, 7], f: 'hoja' }, metal: { c: ['#d9cfee', '#f0c419'], n: 18, vx: [-1.8, 1.8], vy: [1, 3], z: [1, 2.6], f: 'punto' },
    hielo: { c: ['#eefaf7', '#ffffff'], n: 38, vx: [-.6, .4], vy: [.5, 1.6], z: [1.2, 3.6], f: 'punto' }, rayo: { c: ['#f0c419', '#b9aede'], n: 34, vx: [-2, -1.2], vy: [7, 11], z: [8, 18], f: 'raya' },
    caos: { c: ['#e4ead9', '#C42222', '#257CA2', '#308936'], n: 30, f: 'giro', z: [1.4, 4], vx: [0, 0], vy: [0, 0] }, calma: { c: ['#e4ead9', '#e6b45a'], n: 16, vx: [-.25, .25], vy: [-.3, .1], z: [1, 2.6], f: 'luz' }
  };
  const al = ([a, b]) => a + Math.random() * (b - a), una = l => l[Math.floor(Math.random() * l.length)];
  function nace(k, dentro) {
    const K = CL[clima], W = lienzo.width, H = lienzo.height;
    return { x: Math.random() * W, y: dentro ? Math.random() * H : K.vy[0] < 0 ? H + 8 : -10, vx: al(K.vx), vy: al(K.vy), z: al(K.z), c: una(K.c), a: Math.random() * 6.28, r: 60 + Math.random() * Math.max(W, H) * .6 };
  }
  function tiempo(e) { montar(); e = CL[e] ? e : 'calma'; if (e === clima) return; clima = e; part = Array.from({ length: CL[e].n }, (_, k) => nace(k, true)); if (Z && Z.activa) Z.clima(Object.assign({ vivo: e === 'fuego' || e === 'caos' }, CL[e])); animar(); }
  // Las piezas del dibujo (humo, astros, llamas…) se mueven a mano, nueve veces por segundo, como un grabado que respira. Así el
  // celular no repinta la pantalla entera en cada cuadro: es lo que más batería gastaba.
  const oculto = () => document.hidden || (fondo && getComputedStyle(fondo).visibility === 'hidden');
  function tomar() { vivas = fondo.getAnimations ? fondo.getAnimations({ subtree: true }).filter(a => a.effect && a.effect.target && (a.effect.target.ownerSVGElement || a.animationName === 'pasea')) : []; vivas.forEach(a => a.pause()); }
  function mover(ms) { for (const a of vivas) a.currentTime = (a.currentTime || 0) + ms; }
  function animar() {
    const debe = !document.hidden && !quieto() && !!clima && !(Z && Z.activa); if (Z && Z.activa) Z.pedir();
    if (debe && !activo) { activo = true; antes = 0; reloj = setTimeout(turno, 30); }
    if (!debe) { activo = false; clearTimeout(reloj); if (cx) cx.clearRect(0, 0, lienzo.width, lienzo.height); }
  }
  // Mientras una carta vuela o va en el dedo, todo el procesador es para ella
  function calma(ms) { calmo = Math.max(calmo, performance.now() + ms); }
  function graficos() { if (Z.activa) Z.apagar(); encender(); if (Z.activa) { Z.clima(CL[clima]); Z.poner(lugar); } animar(); }
  const turno = () => { if (activo) requestAnimationFrame(cuadro); };
  function cuadro(t) {
    if (!activo) return;
    const dt0 = antes ? t - antes : 33; antes = t;
    if (oculto()) { reloj = setTimeout(turno, 400); return; }
    // Si el equipo no alcanza a dibujar a tiempo, el fondo se queda quieto y el juego sigue fluido
    if (dt0 < 500) { lento = lento * .95 + (dt0 > 75 ? .05 : 0); if (lento > .55 && !liviano) { liviano = true; document.body.classList.add('liviano'); part.length = Math.min(part.length, 12); } }
    reloj = setTimeout(turno, liviano ? 58 : 34);
    if (t < calmo) return;
    paso += Math.min(200, dt0); if (paso > 110) { if (!liviano) mover(paso); paso = 0; }
    const dt = Math.min(3, dt0 / 33);
    const W = lienzo.width, H = lienzo.height, K = CL[clima]; cx.clearRect(0, 0, W, H);
    for (let k = 0; k < part.length; k++) {
      const p = part[k]; cx.fillStyle = cx.strokeStyle = p.c;
      if (K.f === 'giro') { p.a += .02 * dt * (90 / (p.r + 40) + .3); p.r -= .7 * dt; if (p.r < 24) p.r = Math.max(W, H) * .62; cx.globalAlpha = .75; cx.beginPath(); cx.rect(W / 2 + Math.cos(p.a) * p.r, H * .44 + Math.sin(p.a) * p.r, p.z * 1.6, p.z); cx.fill(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += .05 * dt;
      if (p.y > H + 20 || p.y < -20 || p.x < -70 || p.x > W + 70) { part[k] = nace(k, false); if (Math.abs(p.vx) > Math.abs(p.vy)) { part[k].x = p.vx > 0 ? -60 : W + 60; part[k].y = Math.random() * H; } continue; }
      cx.globalAlpha = K.f === 'luz' ? .35 + .4 * Math.sin(p.a) : K.f === 'raya' || K.f === 'linea' ? .38 : .8;
      cx.beginPath();
      if (K.f === 'punto' || K.f === 'luz') { cx.arc(p.x, p.y, p.z, 0, 6.3); cx.fill(); }
      else if (K.f === 'raya' || K.f === 'linea') { cx.lineWidth = K.f === 'raya' ? 1.4 : 2; cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * p.z * .16, p.y - (K.f === 'raya' ? p.z : 0)); cx.stroke(); }
      else { const s = Math.sin(p.a), c = Math.cos(p.a), z = p.z; cx.moveTo(p.x + z * c, p.y + z * s); cx.lineTo(p.x - z * .5 * s, p.y + z * .5 * c); cx.lineTo(p.x - z * c, p.y - z * s); cx.lineTo(p.x + z * .5 * s, p.y - z * .5 * c); cx.fill(); }
    }
    cx.globalAlpha = 1;
  }

  // ====================================================================== TAPETES (400×230)
  const ovalo = (c, b) => '<path d="M18 122C10 58 92 14 204 12 318 10 396 60 390 120 386 186 300 220 196 219 96 218 26 184 18 122Z" fill="' + c + '" stroke="' + T + '" stroke-width="8"/>' + (b ? '<path d="M36 121C32 72 104 32 204 30 304 29 374 68 370 118 368 170 292 202 198 201 108 200 42 172 36 121Z" fill="none" stroke="' + b + '" stroke-width="3" stroke-dasharray="22 9 4 9"/>' : '');
  const eq = (n, f) => Array.from({ length: n }, (_, k) => f(k, k / n * 6.2832)).join('');
  const TAPETE = {
    piedra: () => ovalo('#2b2527', P) + '<path d="M60 90l40 20 20-14M330 150l-34-8-14 22M200 30l6 26-20 14" fill="none" stroke="' + T + '" stroke-width="5"/>',
    volcan: () => ovalo('#2a1210', '#eb7a2b') + '<path d="M40 130l50-16 30 22 44-30 40 26 52-24 36 20 60-16M120 60l24 30-10 40M270 180l-20-40 24-30" fill="none" stroke="#eb7a2b" stroke-width="5"/>',
    pradera: () => ovalo('#3f5f33', '#cfe0a0') + eq(34, (k) => '<path d="M' + (50 + (k * 61) % 310) + ' ' + (60 + (k * 37) % 130) + 'l4-14 4 14" stroke="#8fb35a" stroke-width="3" fill="none"/>'),
    marea: () => ovalo('#174c66', '#bfe4ef') + eq(5, k => '<path d="M46 ' + (66 + k * 26) + 'q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#5fa9c4" stroke-width="4"/>'),
    nubes: () => ovalo('#8fa5ad', P) + eq(6, k => '<path d="M' + (60 + (k * 97) % 250) + ' ' + (70 + (k * 41) % 110) + 'q10-20 28-8 20-14 30 6 18 2 10 14h-70q-12-4 2-12z" fill="' + P + '" stroke="' + T + '" stroke-width="3"/>'),
    anillos: () => ovalo('#7a4b2a') + eq(6, k => '<ellipse cx="' + (204 - k * 3) + '" cy="' + (116 + k * 2) + '" rx="' + (160 - k * 25) + '" ry="' + (84 - k * 13) + '" fill="none" stroke="#40261a" stroke-width="' + (k % 2 ? 3 : 6) + '"/>'),
    yunque: () => ovalo('#3a3158', '#d9cfee') + eq(12, (k, a) => '<circle cx="' + (204 + 172 * Math.cos(a)).toFixed(0) + '" cy="' + (116 + 90 * Math.sin(a)).toFixed(0) + '" r="6" fill="#8d7bc4" stroke="' + T + '" stroke-width="3"/>'),
    escarcha: () => ovalo('#2b7780', '#eefaf7') + eq(8, (k, a) => '<path d="M204 116L' + (204 + 160 * Math.cos(a)).toFixed(0) + ' ' + (116 + 84 * Math.sin(a)).toFixed(0) + 'M' + (204 + 90 * Math.cos(a)).toFixed(0) + ' ' + (116 + 47 * Math.sin(a)).toFixed(0) + 'L' + (204 + 120 * Math.cos(a + .25)).toFixed(0) + ' ' + (116 + 63 * Math.sin(a + .25)).toFixed(0) + '" stroke="#bfe9e6" stroke-width="3"/>'),
    tormenta: () => ovalo('#2b2150', '#b9aede') + '<path d="M96 50L70 112H98L78 176M320 44L296 104H322L300 170M210 40L196 90H214L200 130" fill="none" stroke="#f0c419" stroke-width="5"/>',
    compas: () => ovalo('#d9cfae', T) + '<g fill="none" stroke="' + T + '" stroke-width="2.6"><ellipse cx="204" cy="116" rx="110" ry="62"/><path d="M204 30V202M40 116H368M94 116L204 54 314 116 204 178Z"/></g>',
    nexo: () => ovalo('#1c1230', '#c42222') + eq(8, (k, a) => '<path d="M' + (204 + 132 * Math.cos(a)).toFixed(0) + ' ' + (116 + 70 * Math.sin(a)).toFixed(0) + 'l14-9 10 11-12 12z" fill="' + ['#C42222', '#F0C419', '#308936', '#5FD0D8', '#257CA2', '#8D7BC4', '#B8793A', '#A7B7BB'][k] + '" stroke="' + P + '" stroke-width="2"/>')
  };
  const tapete = (id, cls) => '<svg class="tapete ' + (cls || '') + '" data-t="' + (TAPETE[id] ? id : 'piedra') + '" viewBox="0 0 408 232" preserveAspectRatio="none" aria-hidden="true">' + (TAPETE[id] || TAPETE.piedra)() + '</svg>';

  // ====================================================================== REMATES: la entrada de la Caos en la mesa
  const COLS = ['#C42222', '#257CA2', '#308936', '#A7B7BB', '#F0C419', '#8D7BC4', '#B8793A', '#5FD0D8'];
  const esquirlas = (n, r) => eq(n, (k, a) => { const d = r + (k % 4) * 46; return '<i style="--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d) + 'px;--c:' + COLS[k % 8] + ';--d:' + (k % 6) * .07 + 's"></i>'; });
  const REMATE = {
    vortice: () => '<b class="anillo"></b><b class="anillo a2"></b><span class="orbita"><b class="hn"></b><b class="hb"></b></span>' + esquirlas(24, 150),
    tinta: () => eq(9, (k, a) => '<b class="mancha" style="--x:' + Math.round(Math.cos(a) * (k ? 34 : 0)) + 'vmax;--y:' + Math.round(Math.sin(a) * (k ? 34 : 0)) + 'vmax;--d:' + k * .09 + 's"></b>') + '<b class="hb solo"></b>',
    bigbang: () => '<b class="nucleo"></b>' + esquirlas(40, 190),
    eclipse: () => '<b class="astro"></b><b class="luna"></b>',
    uroboros: () => '<svg class="sierpe" viewBox="0 0 200 200"><circle cx="100" cy="100" r="74" fill="none" stroke="' + P + '" stroke-width="20" stroke-dasharray="430 40"/><circle cx="100" cy="100" r="74" fill="none" stroke="' + T + '" stroke-width="7" stroke-dasharray="7 9 "/><path d="M166 84l22 4 8 20-14 18-22-6z" fill="' + P + '" stroke="' + T + '" stroke-width="4"/><circle cx="182" cy="104" r="4" fill="#c42222"/></svg><b class="hn solo"></b>'
  };
  function remate(id, dur) {
    const f = document.createElement('div'); id = REMATE[id] ? id : 'vortice';
    f.className = 'flash caos r-' + id; f.setAttribute('aria-hidden', 'true'); f.style.setProperty('--dur', dur + 'ms');
    f.innerHTML = '<div class="vortice">' + REMATE[id]() + '</div><div class="grande">' + C.golpe('¡CAOS!', '#c42222', 'grieta', 5) + '</div>';
    document.body.appendChild(f); setTimeout(() => f.remove(), dur); if (Z) { Z.golpe(innerWidth / 2, innerHeight * .4, '#e4ead9', 1.6); Z.caos(dur * .8); }
  }
  // Golpe con onomatopeya sobre la mesa
  function impacto(texto, color, forma, dur) {
    const m = document.querySelector('.pila'); if (!m) return; const r = m.getBoundingClientRect(), d = document.createElement('div'); if (Z) Z.golpe(r.left + r.width / 2, r.top + r.height / 2, color, 1);
    d.className = 'impacto'; d.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height * .3) + 'px;--dur:' + dur + 'ms;--g:' + Math.round(Math.random() * 16 - 8) + 'deg';
    d.innerHTML = C.golpe(texto, color, forma, 1 + Math.floor(Math.random() * 30)); document.body.appendChild(d); setTimeout(() => d.remove(), dur);
  }
  // Desenfoque de movimiento de la carta que vuela: su recorrido queda pintado en el fondo mientras se desvanece
  function rastro(el, color, dur) {
    if (!Z || !Z.activa || quieto()) return; const fin = performance.now() + dur;
    const f = () => { if (!el.isConnected || performance.now() > fin) return; const r = el.getBoundingClientRect(); if (r.width) Z.estela(r.left + r.width / 2, r.top + r.height / 2, color); requestAnimationFrame(f); }; f();
  }
  raiz.Escena = { rastro, sigue: (x, y, c) => { if (Z && Z.activa) Z.estela(x, y, c); }, graficos, poner, tiempo, animar, calma, tapete, TAPETE, REMATE, remate, impacto, get lugar() { return lugar; } };
})(window);
