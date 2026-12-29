/* NEXUS CAOS — Arte vectorial (SVG) basado en los bocetos del documento.
 * Frente "universal": negro alternativo #3D3939, símbolos en trazo con su color (sin rellenar) y subrayado negro.
 * Reversos: gama baja (negro + plata), media (plata, símbolos en cuadrado), alta (dorado con relieve, losango invertido).
 * Uso: Arte.instalar() una vez (crea el sprite <svg> oculto); luego Arte.carta('fuego'), Arte.reverso('alta'), Arte.logo(). */
(function (raiz) {
  'use strict';
  const COLOR = { fuego: '#C42222', agua: '#257CA2', tierra: '#308936', aire: '#A7B7BB', caos: '#FFFFFF', rayo: '#F0C419', metal: '#8D7BC4', madera: '#B8793A', hielo: '#5FD0D8' };
  const NOMBRE = { fuego: 'FUEGO', agua: 'AGUA', tierra: 'TIERRA', aire: 'AIRE', caos: 'CAOS', rayo: 'RAYO', metal: 'METAL', madera: 'MADERA', hielo: 'HIELO' };
  const LOS9 = ['fuego', 'agua', 'tierra', 'aire', 'caos', 'rayo', 'metal', 'madera', 'hielo'];
  // Espiral de Aire (calculada)
  function espiral(cx, cy, vueltas, rmax) {
    let d = '';
    const pasos = 70;
    for (let k = 0; k <= pasos; k++) {
      const t = k / pasos, a = t * vueltas * Math.PI * 2, r = 2 + t * rmax;
      d += (k ? ' L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
    }
    return d;
  }
  // Trazos en viewBox 0 0 100 100. "s" = símbolo (en círculo), "d" = dibujo (esquinas).
  const TRAZO = {
    fuego_s: '<circle cx="50" cy="50" r="42"/><path d="M40 80 C26 70 28 54 38 44 C36 54 40 58 44 56 C38 44 44 30 54 20 C54 34 66 40 66 54 C70 50 70 44 68 40 C78 52 76 70 62 80"/><path d="M50 80 C44 74 44 66 50 60 C52 66 56 68 58 64 C62 70 58 78 50 80"/>',
    fuego_d: '<path d="M50 94 C26 94 14 74 24 54 C28 62 34 64 36 60 C28 44 38 24 52 8 C52 28 64 32 66 48 C70 44 72 38 70 30 C86 46 88 70 76 84 C70 90 60 94 50 94 Z"/><path d="M50 94 C40 88 40 78 48 70 C50 76 54 78 56 74 C62 82 58 92 50 94"/>',
    agua_s: '<circle cx="50" cy="50" r="42"/><path d="M14 36 Q22 26 30 36 T46 36 T62 36 T78 36 T90 34"/><path d="M10 54 Q18 44 26 54 T42 54 T58 54 T74 54 T90 52"/><path d="M14 72 Q22 62 30 72 T46 72 T62 72 T78 72 T86 70"/>',
    agua_d: '<path d="M52 8 C50 26 64 38 64 54 C64 64 58 70 50 70 C42 70 36 64 36 56 C36 42 52 30 52 8 Z"/><path d="M12 64 C14 86 86 90 90 64"/><path d="M22 70 C30 82 70 84 80 70"/><path d="M32 74 C40 80 60 80 68 74"/>',
    tierra_s: '<circle cx="50" cy="50" r="42"/><path d="M50 10 V92"/><path d="M50 30 C40 26 30 30 22 40"/><path d="M50 30 C60 26 70 30 78 40"/><path d="M50 54 C38 50 24 56 14 66"/><path d="M50 54 C62 50 76 56 86 66"/><path d="M50 74 C42 74 34 80 30 88"/><path d="M50 74 C58 74 66 80 70 88"/>',
    tierra_d: '<path d="M34 92 C16 62 28 28 68 8 C84 42 78 76 42 90 Z"/><path d="M42 82 C46 66 54 50 62 36"/>',
    aire_s: '<circle cx="50" cy="50" r="42"/><path d="' + espiral(50, 50, 2.6, 30) + '"/>',
    aire_d: '<path d="M6 28 H58 C78 28 86 48 74 58 C64 66 50 58 56 48"/><path d="M6 44 H50"/><path d="M12 62 H48 C62 62 70 76 60 86 C52 92 42 84 46 76"/>',
    // 3.0 · los otros elementos del todo (expansión Combos Ataque)
    rayo_s: '<circle cx="50" cy="50" r="42"/><path d="M58 12 L32 52 H50 L40 88 L70 44 H52 Z"/><path d="M20 34 L28 38 M18 56 H27 M74 24 L68 30 M80 60 L72 58"/>',
    rayo_d: '<path d="M62 4 L22 54 H46 L30 96 L80 40 H54 Z"/><path d="M12 20 L22 28 M84 66 L92 74 M10 70 H20"/>',
    metal_s: '<circle cx="50" cy="50" r="42"/><path d="M50 12 L60 28 V62 H40 V28 Z"/><path d="M50 14 V62"/><path d="M28 62 H72"/><path d="M50 62 V82"/><path d="M42 84 H58"/>',
    metal_d: '<path d="M50 4 L64 26 V60 H36 V26 Z"/><path d="M50 8 V60 M18 60 H82 M50 60 V86 M36 92 H64"/>',
    madera_s: '<circle cx="50" cy="50" r="42"/><path d="M50 22 C68 20 80 34 78 52 C76 70 62 80 48 78 C30 76 20 62 23 46 C26 32 36 23 50 22"/><path d="M50 34 C60 33 68 42 66 53 C64 62 57 67 48 66 C38 64 33 56 35 47 C37 39 42 35 50 34"/><path d="M50 46 C55 46 57 50 55 54 C52 58 45 56 46 50"/><path d="M78 52 L58 54"/>',
    madera_d: '<path d="M48 96 C48 70 50 50 52 30"/><path d="M51 44 C36 42 24 32 20 14 C40 14 50 26 51 44 Z"/><path d="M50 62 C64 60 76 50 80 32 C62 32 52 44 50 62 Z"/><path d="M52 30 C48 20 50 10 56 4 C62 12 60 22 52 30"/>',
    hielo_s: '<circle cx="50" cy="50" r="42"/><path d="M50 14 V86 M19 32 L81 68 M19 68 L81 32"/><path d="M41 22 L50 31 L59 22 M41 78 L50 69 L59 78 M22 45 L34 41 L31 28 M78 55 L66 59 L69 72 M22 55 L34 59 L31 72 M78 45 L66 41 L69 28"/>',
    hielo_d: '<path d="M50 4 L72 34 L64 92 H36 L28 34 Z"/><path d="M28 34 H72 M50 4 L44 34 L50 92 M44 34 L58 60"/>',
    caos_s: '<ellipse cx="50" cy="50" rx="44" ry="26" transform="rotate(-35 50 50)"/><ellipse cx="50" cy="50" rx="40" ry="30" transform="rotate(-35 50 50)"/>'
  };
  function grupo(id, color, ancho) {
    // subrayado negro debajo + trazo del color encima (resalta sin rellenar)
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<g stroke="#000" stroke-width="' + (ancho + 3.5) + '" opacity=".85">' + TRAZO[id] + '</g>' +
      '<g stroke="' + color + '" stroke-width="' + ancho + '">' + TRAZO[id] + '</g></g>';
  }
  function hoyos() { // agujero negro y agujero blanco del Caos
    return '<circle cx="34" cy="36" r="15" fill="#000" stroke="#fff" stroke-width="3"/><circle cx="34" cy="36" r="6" fill="#3D3939"/>' +
      '<circle cx="66" cy="64" r="15" fill="#fff" stroke="#000" stroke-width="3"/><circle cx="66" cy="64" r="6" fill="#fff" stroke="#000" stroke-width="2"/>';
  }
  const PALABRAS = ['CAOS', 'CHAOS', 'KAOS', 'ХАОС', 'ΧΆΟΣ', 'HAOS', 'KÁOSZ', 'KAAOS', 'CHAOSAS', 'HAOSS', 'ĤAOSO', 'XAOS', 'KAOSI', 'CAOSU', 'KHAOS', 'CHAOSU'];
  function lineas(color, sombra, n) {
    let s = '';
    for (let k = 0; k < n; k++) {
      const y = 22 + k * 17.5, ws = [];
      for (let w = 0; w < 4; w++) ws.push(PALABRAS[(k * 4 + w * 3 + k) % PALABRAS.length]);
      const t = ws.join('  ');
      if (sombra) s += '<text x="70.6" y="' + (y + 0.8) + '" fill="' + sombra + '">' + t + '</text>';
      s += '<text x="70" y="' + y + '" fill="' + color + '">' + t + '</text>';
    }
    return '<g clip-path="url(#nx-clip)" font-family="Titulos,Impact,Arial Narrow,sans-serif" font-size="9.5" text-anchor="middle" letter-spacing=".6">' + s + '</g>';
  }
  function mini(e, x, y, t, color, ancho) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + t / 100 + ')">' + grupoColor(e + '_s', color, ancho) + '</g>';
  }
  function grupoColor(id, color, ancho) {
    return '<g fill="none" stroke="' + color + '" stroke-width="' + ancho + '" stroke-linecap="round" stroke-linejoin="round">' + TRAZO[id] + '</g>';
  }
  function marco(fondo, borde, tinte) {
    return '<rect x="1.5" y="1.5" width="137" height="197" rx="11" fill="' + fondo + '" stroke="#000" stroke-width="3"/>' +
      (tinte ? '<rect x="3" y="3" width="134" height="194" rx="10" fill="url(#nx-t-' + tinte + ')"/>' : '') +
      '<rect x="7" y="7" width="126" height="186" rx="8" fill="none" stroke="' + borde + '" stroke-width="1.2" opacity=".7"/>';
  }
  // 2.5 · Arte más rico (original, sobre el diseño del documento): textura propia por elemento, aura detrás del
  // símbolo y las marcas de a quién vence cada carta. Posiciones fijas (pseudoazar con semilla): siempre igual.
  const VENCE_A = { fuego: ['aire', 'agua', 'tierra'], tierra: ['agua', 'fuego'], agua: ['fuego', 'tierra'], aire: ['tierra', 'fuego'], rayo: ['agua', 'aire', 'metal', 'hielo'], metal: ['madera', 'hielo', 'aire', 'rayo'], madera: ['tierra', 'agua', 'rayo'], hielo: ['agua', 'madera', 'aire'], caos: ['fuego', 'agua', 'tierra', 'aire'] };
  // En Combos Ataque los cuatro primeros vencen además a los nuevos
  const VENCE_8 = { fuego: ['aire', 'agua', 'tierra', 'metal', 'madera', 'hielo'], tierra: ['agua', 'fuego', 'rayo'], agua: ['fuego', 'tierra', 'metal'], aire: ['tierra', 'fuego', 'madera'] };
  function azar(n) { let x = n * 9301 + 49297; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); }
  function textura(e) {
    const c = COLOR[e], r = azar(e.length * 7 + e.charCodeAt(0));
    let t = '';
    if (e === 'fuego') {
      for (let k = 0; k < 22; k++) { const x = 12 + r() * 116, y = 14 + r() * 172, z = .7 + r() * 1.8; t += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + z.toFixed(1) + '" fill="' + c + '"/>'; }
      for (let k = 0; k < 5; k++) { const x = 18 + k * 26; t += '<path d="M' + x + ' 196 C' + (x - 8) + ' 170 ' + (x + 8) + ' 150 ' + x + ' 124 S' + (x - 6) + ' 92 ' + (x + 2) + ' 70" fill="none" stroke="' + c + '" stroke-width="1.1"/>'; }
    } else if (e === 'agua') {
      for (let k = 1; k <= 7; k++) t += '<ellipse cx="70" cy="204" rx="' + (k * 19) + '" ry="' + (k * 8) + '" fill="none" stroke="' + c + '" stroke-width="1.1"/>';
      for (let k = 0; k < 16; k++) { const x = 14 + r() * 112, y = 12 + r() * 90; t += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l-2 7" stroke="' + c + '" stroke-width="1.2" stroke-linecap="round"/>'; }
    } else if (e === 'tierra') {
      for (let k = 0; k < 13; k++) { const y = 14 + k * 14, a = 3 + r() * 5; t += '<path d="M6 ' + y + ' Q35 ' + (y - a) + ' 70 ' + y + ' T134 ' + (y + a / 2) + '" fill="none" stroke="' + c + '" stroke-width="1"/>'; }
      for (let k = 0; k < 10; k++) { const x = 14 + r() * 112, y = 16 + r() * 170; t += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l3 -2 3 2 -1 3 -4 0z" fill="' + c + '"/>'; }
    } else if (e === 'aire') {
      for (let k = 0; k < 9; k++) { const y = 18 + k * 21, x = 8 + r() * 30, L = 50 + r() * 50; t += '<path d="M' + x.toFixed(1) + ' ' + y + ' H' + (x + L).toFixed(1) + ' c8 0 10 -9 3 -10" fill="none" stroke="' + c + '" stroke-width="1.1" stroke-linecap="round"/>'; }
    } else if (e === 'rayo') {
      for (let k = 0; k < 9; k++) { let x = 10 + r() * 120, y = 8 + r() * 60; let d = 'M' + x.toFixed(1) + ' ' + y.toFixed(1); for (let q = 0; q < 5; q++) { x += (q % 2 ? 9 : -7) + r() * 4; y += 12 + r() * 10; d += 'L' + x.toFixed(1) + ' ' + y.toFixed(1); } t += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.1"/>'; }
    } else if (e === 'metal') {
      for (let k = 0; k < 16; k++) t += '<path d="M' + (-60 + k * 14) + ' 200 L' + (40 + k * 14) + ' 0" stroke="' + c + '" stroke-width="' + (k % 3 ? .8 : 2) + '"/>';
      for (let k = 0; k < 12; k++) t += '<circle cx="' + (k % 2 ? 14 : 126) + '" cy="' + (16 + k * 15) + '" r="1.8" fill="' + c + '"/>';
    } else if (e === 'madera') {
      for (let k = 0; k < 13; k++) { const x = 10 + k * 10, a = 3 + r() * 7; t += '<path d="M' + x + ' 4 C' + (x - a).toFixed(1) + ' 60 ' + (x + a).toFixed(1) + ' 120 ' + x + ' 196" fill="none" stroke="' + c + '" stroke-width="' + (k % 3 ? .9 : 1.8) + '"/>'; }
    } else if (e === 'hielo') {
      for (let k = 0; k < 15; k++) { const x = 12 + r() * 116, y = 12 + r() * 176, z = 5 + r() * 12, z2 = z * .5; t += '<path d="M' + x.toFixed(1) + ' ' + (y - z).toFixed(1) + 'l' + z2.toFixed(1) + ' ' + z.toFixed(1) + ' -' + z2.toFixed(1) + ' ' + z.toFixed(1) + ' -' + z2.toFixed(1) + ' -' + z.toFixed(1) + 'z" fill="none" stroke="' + c + '" stroke-width="1"/>'; }
    } else {
      let d = '';
      for (let brazo = 0; brazo < 2; brazo++) for (let k = 0; k <= 60; k++) { const a = brazo * Math.PI + k * .16, rr = 4 + k * 1.45; d += (k ? ' L' : ' M') + (70 + rr * Math.cos(a)).toFixed(1) + ' ' + (98 + rr * Math.sin(a) * 1.3).toFixed(1); }
      t += '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 3"/>';
      for (let k = 0; k < 26; k++) { const x = 10 + r() * 120, y = 10 + r() * 180; t += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.5 + r() * 1.1).toFixed(1) + '" fill="#fff"/>'; }
    }
    return '<g clip-path="url(#nx-clip)" opacity="' + (e === 'caos' ? '.42' : '.32') + '">' + t + '</g>';
  }
  function aura(e, cx, cy) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="url(#nx-aura-' + e + ')"/>';
  }
  function marcasVence(e, ocho) {
    const v = (ocho && VENCE_8[e]) || VENCE_A[e], paso = 17, x0 = 70 - (v.length - 1) * paso / 2;
    return '<g aria-hidden="true">' + v.map((x, k) => '<g transform="translate(' + (x0 + k * paso - 6.5) + ' 158) scale(.13)"><g fill="none" stroke="' + COLOR[x] + '" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">' + ALQ[x] + '</g></g>').join('') + '</g>';
  }
  // 3.0 · Trazos: diez maneras más de dibujar las mismas cartas (cosméticos). Misma información siempre: símbolo, nombre y a quién vence.
  const cmc = () => raiz.Comic || require('./comic.js');
  const pt = (n, a) => '<rect x="3" y="3" width="134" height="194" rx="10" fill="url(#nx-' + n + ')" ' + (a || '') + '/>';
  const TRAZOS = {
    // La carta de la casa: una plancha de linóleo del color del elemento, tallada con su gesto, y el símbolo impreso encima
    tinta: { fondo: '#e4ead9', nombre: '#1c1230', baja: 1, x: (c, e) => { const K = cmc(), r = K.azar(e.length * 5 + e.charCodeAt(0)), g = e === 'caos' ? 'caos' : e; return K.poli([[10, 36], [71, 32], [131, 37], [129, 96], [132, 147], [66, 150], [9, 146], [12, 92]], 'fill="' + c + '" stroke="#1c1230" stroke-width="3" stroke-linejoin="round"') + '<g clip-path="url(#nx-plancha)"><g transform="translate(6 24) scale(1.28)">' + K.cortes(K.AURA[g](r), '#1c1230', .42) + '</g></g>'; }, sim: (e, c) => '<g transform="translate(-13.6 -14.4) scale(1.2)">' + simple(e, '#1c1230', e === 'caos' ? 17 : 14) + simple(e, '#e4ead9', e === 'caos' ? 9 : 5.6) + '</g>' },
    grabado: { fondo: '#e2d7bb', nombre: '#3a2c1c', x: () => { let t = ''; for (let k = 0; k < 40; k++) t += '<path d="M6 ' + (8 + k * 4.8) + 'H134" stroke="#3a2c1c" stroke-width="' + (0.3 + Math.abs(20 - k) * 0.075).toFixed(2) + '"/>'; return '<g clip-path="url(#nx-clip)">' + t + '</g><circle cx="70" cy="92" r="44" fill="#e2d7bb" stroke="#3a2c1c" stroke-width="2"/>'; }, sim: (e, c) => simple(e, c, 6.5) + '<g opacity=".9">' + simple(e, '#3a2c1c', 1.6) + '</g>' },
    pleno: { fondo: 'c', nombre: '#e4ead9', x: () => pt('puntos', 'opacity=".9"') + '<path d="M3 14Q3 3 14 3H137V60L3 130Z" fill="#fff" opacity=".13"/>', sim: (e, c) => simple(e, '#1c1230', 11) + simple(e, '#e4ead9', 5) },
    nocturna: { fondo: '#07070c', nombre: 'c', x: (c, e) => { const r = azar(e.length * 3 + 5); let t = ''; for (let k = 0; k < 40; k++) t += '<circle cx="' + (8 + r() * 124).toFixed(1) + '" cy="' + (8 + r() * 184).toFixed(1) + '" r="' + (.4 + r()).toFixed(1) + '" fill="#e4ead9"/>'; return t + '<circle cx="70" cy="92" r="52" fill="none" stroke="' + c + '" stroke-width=".8" stroke-dasharray="3 4"/>'; }, sim: (e, c) => '<g opacity=".28">' + simple(e, c, 13) + '</g>' + simple(e, c, 2.8) },
    vitral: { fondo: '#1c1230', nombre: '#e4ead9', x: (c, e) => { const r = azar(e.charCodeAt(0) + 3); let t = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) t += '<path d="M' + (8 + x * 25 + r() * 7).toFixed(1) + ' ' + (9 + y * 26.4 + r() * 7).toFixed(1) + 'h' + (15 + r() * 6).toFixed(1) + 'l' + (r() * 6 - 3).toFixed(1) + ' ' + (17 + r() * 5).toFixed(1) + 'h-' + (15 + r() * 6).toFixed(1) + 'z" fill="' + c + '" opacity="' + (.25 + r() * .75).toFixed(2) + '"/>'; return '<g clip-path="url(#nx-clip)">' + t + '</g>'; }, sim: (e) => simple(e, '#1c1230', 14) + simple(e, '#fff6dc', 5) },
    codice: { fondo: '#d9b777', nombre: '#5a1f14', x: c => { let t = ''; for (let k = 0; k < 11; k++) t += '<path d="M8 ' + (10 + k * 16.6) + 'h10v8h-6v-4M132 ' + (10 + k * 16.6) + 'h-10v8h6v-4" fill="none" stroke="#5a1f14" stroke-width="2.2"/>'; return t + '<circle cx="70" cy="92" r="46" fill="' + c + '" stroke="#5a1f14" stroke-width="4"/><circle cx="70" cy="92" r="40" fill="#f0dcae"/>'; }, sim: (e, c) => simple(e, '#5a1f14', 6.5) + simple(e, c, 2) },
    runa: { fondo: '#7d7970', nombre: '#e8e2d2', x: () => pt('trama', 'opacity=".12"') + '<path d="M3 60l22 12 8 26-14 20M137 130l-26-8-12-24 10-18M50 197l6-24 20-10" fill="none" stroke="#2c2a26" stroke-width="2.4"/>', sim: (e, c) => '<g transform="translate(1.6 1.8)">' + simple(e, '#cfc9ba', 7) + '</g>' + simple(e, '#24221f', 7) + simple(e, c, 2.4) },
    roto: { fondo: '#e4ead9', nombre: '#e4ead9', x: () => '<path d="M137 3V186Q137 197 126 197H14Q3 197 3 186V152L22 146 30 128 48 130 58 104 78 100 86 76 106 74 114 44 126 40 130 14Z" fill="#1c1230"/>', sim: (e, c) => simple(e, '#1c1230', 11) + simple(e, c, 6) },
    acuarela: { fondo: '#f3ecdb', nombre: '#1c1230', x: (c, e) => { const r = azar(e.length + 11); let t = ''; for (let k = 0; k < 9; k++) { const x = 20 + r() * 100, y = 25 + r() * 140, z = 18 + r() * 30; t += '<path d="M' + (x - z).toFixed(0) + ' ' + y.toFixed(0) + 'q' + (z * .2).toFixed(0) + '-' + (z * 1.1).toFixed(0) + ' ' + z.toFixed(0) + '-' + (z * .8).toFixed(0) + 't' + z.toFixed(0) + ' ' + (z * .7).toFixed(0) + '-' + (z * .6).toFixed(0) + ' ' + z.toFixed(0) + '-' + (z * 1.4).toFixed(0) + '-' + (z * .9).toFixed(0) + 'z" fill="' + c + '" opacity=".22"/>'; } return '<g clip-path="url(#nx-clip)">' + t + '</g>'; }, sim: (e, c) => simple(e, c, 9) + simple(e, '#1c1230', 2.2) },
    eclipse: { fondo: '#0b0b10', nombre: '#d8b24a', x: () => '<circle cx="70" cy="92" r="58" fill="none" stroke="#d8b24a" stroke-width="1.2"/><circle cx="70" cy="92" r="62" fill="none" stroke="#d8b24a" stroke-width=".6"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => '<path transform="rotate(' + k * 30 + ' 70 92)" d="M70 26l2.4 8h-4.8z" fill="#d8b24a"/>').join(''), sim: (e, c) => simple(e, '#d8b24a', 5.5) + simple(e, c, 1.8) }
  };
  // Símbolo solo, centrado en la carta, a un color y un grosor
  function simple(e, col, w) {
    if (e === 'caos') return '<g transform="translate(22 44) scale(.96)">' + grupoColor('caos_s', col, w * .7) + '<circle cx="34" cy="36" r="15" fill="#000" stroke="' + col + '" stroke-width="3"/><circle cx="66" cy="64" r="15" fill="#fff" stroke="' + col + '" stroke-width="3"/></g>';
    return '<g transform="translate(30 52) scale(.8)">' + grupoColor(e + '_s', col, w) + '</g>';
  }
  function frente(e, estilo, ocho) {
    const c = COLOR[e], Z = TRAZOS[estilo];
    if (Z) {
      const cc = e === 'caos' ? (estilo === 'tinta' || estilo === 'pleno' || estilo === 'acuarela' || estilo === 'codice' ? '#5a5254' : '#e4ead9') : c, nom = Z.nombre === 'c' ? cc : Z.nombre;
      return '<rect x="1.5" y="1.5" width="137" height="197" rx="11" fill="' + (Z.fondo === 'c' ? cc : Z.fondo) + '" stroke="#000" stroke-width="3"/>' + Z.x(cc, e) + Z.sim(e, cc) +
        '<text x="70" y="24" text-anchor="middle" font-family="Titulos,Impact,Arial Narrow,sans-serif" font-size="' + (Z.baja ? 21 : 18) + '" letter-spacing=".8" fill="' + nom + '" stroke="#000" stroke-width="' + (nom === '#1c1230' || nom === '#3a2c1c' || nom === '#5a1f14' ? 0 : 2.6) + '" paint-order="stroke">' + NOMBRE[e] + '</text>' +
        (Z.baja ? '<path d="M9 154L70 155 131 153 130 181 72 183 10 181Z" fill="#1c1230"/><g transform="translate(-14 -30) scale(1.2)">' + marcasVence(e, ocho) + '</g>' : '<path d="M14 154H126V178H14Z" fill="#1c1230" opacity=".86"/>' + marcasVence(e, ocho));
    }
    let s = marco('#3D3939', c, e) + textura(e) + aura(e, 70, e === 'caos' ? 94 : 92);
    if (e === 'caos') {
      s += '<g opacity=".55" fill="#fff">' + [[20, 30], [112, 22], [30, 170], [116, 160], [70, 24], [24, 100], [118, 96], [64, 178]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3"/>').join('') + '</g>';
      s += '<g transform="translate(22 46) scale(.96)">' + grupo('caos_s', '#fff', 3.2) + hoyos() + '</g>';
    } else {
      const d = e + '_d';
      s += '<g transform="translate(12 12) scale(.24)">' + grupo(d, c, 6) + '</g>';
      s += '<g transform="translate(104 12) scale(.24)">' + grupo(d, c, 6) + '</g>';
      s += '<g transform="translate(36 188) scale(.24) rotate(180)">' + grupo(d, c, 6) + '</g>';
      s += '<g transform="translate(128 188) scale(.24) rotate(180)">' + grupo(d, c, 6) + '</g>';
      s += '<g transform="translate(30 52) scale(.8)">' + grupo(e + '_s', c, 4.5) + '</g>';
    }
    s += '<text x="70" y="152" text-anchor="middle" font-family="Titulos,Impact,Arial Narrow,sans-serif" font-size="17" letter-spacing=".8" fill="' + c + '" stroke="#000" stroke-width=".6" paint-order="stroke">' + NOMBRE[e] + '</text>';
    return s + marcasVence(e, ocho);
  }
  // 3.0 · Reversos: dibujo + fondo + tinta + acento. Todos llevan el logotipo al centro.
  const MOTIVO = {
    espiral: (a) => { let d = ''; for (let k = 0; k < 190; k++) { const t = k * .2, q = k * .72; d += (k ? 'L' : 'M') + (70 + q * Math.cos(t)).toFixed(1) + ' ' + (100 + q * Math.sin(t)).toFixed(1); } return '<path d="' + d + '" fill="none" stroke="' + a + '" stroke-width="3"/>'; },
    olas: (a, b) => { let t = ''; for (let y = 0; y < 14; y++) for (let x = -1; x < 6; x++) { const cx = x * 28 + (y % 2) * 14, cy = 14 + y * 15; t += '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="' + b + '" stroke="' + a + '" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="7" fill="none" stroke="' + a + '" stroke-width="1.6"/>'; } return t; },
    escamas: (a, b) => { let t = ''; for (let y = 13; y >= 0; y--) for (let x = -1; x < 7; x++) t += '<path d="M' + (x * 24 + (y % 2) * 12) + ' ' + y * 15 + 'v10l12 13 12-13v-10z" fill="' + b + '" stroke="' + a + '" stroke-width="2"/>'; return t; },
    rayos: (a) => { let t = ''; for (let k = 0; k < 24; k += 2) { const u = k / 24 * 6.2832, v = (k + 1) / 24 * 6.2832; t += '<path d="M70 100L' + (70 + 150 * Math.cos(u)).toFixed(0) + ' ' + (100 + 150 * Math.sin(u)).toFixed(0) + 'L' + (70 + 150 * Math.cos(v)).toFixed(0) + ' ' + (100 + 150 * Math.sin(v)).toFixed(0) + 'Z" fill="' + a + '"/>'; } return t; },
    laberinto: (a) => { const r = azar(17); let d = ''; for (let y = 0; y < 16; y++) for (let x = 0; x < 11; x++) d += r() < .5 ? 'M' + (6 + x * 12) + ' ' + (6 + y * 12) + 'l12 12' : 'M' + (18 + x * 12) + ' ' + (6 + y * 12) + 'l-12 12'; return '<path d="' + d + '" stroke="' + a + '" stroke-width="3" stroke-linecap="round"/>'; },
    ojos: (a, b, c) => { let t = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const X = 14 + x * 36 + (y % 2) * 18, Y = 18 + y * 24; t += '<path d="M' + (X - 13) + ' ' + Y + 'q13-13 26 0q-13 13-26 0z" fill="' + b + '" stroke="' + a + '" stroke-width="2"/><circle cx="' + X + '" cy="' + Y + '" r="4" fill="' + c + '"/>'; } return t; },
    trigramas: (a) => { let t = ''; for (let k = 0; k < 32; k++) { const x = 12 + (k % 4) * 31, y = 14 + Math.floor(k / 4) * 23; for (let l = 0; l < 3; l++) t += (k >> l) & 1 ? '<path d="M' + x + ' ' + (y + l * 5) + 'h22"/>' : '<path d="M' + x + ' ' + (y + l * 5) + 'h9m4 0h9"/>'; } return '<g stroke="' + a + '" stroke-width="2.8">' + t + '</g>'; },
    estrellas: (a) => { const r = azar(23); let t = ''; for (let k = 0; k < 54; k++) { const x = 10 + r() * 120, y = 10 + r() * 180, z = 1.4 + r() * 4.4; t += '<path d="M' + x.toFixed(1) + ' ' + (y - z).toFixed(1) + 'L' + (x + z * .28).toFixed(1) + ' ' + (y - z * .28).toFixed(1) + ' ' + (x + z).toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x + z * .28).toFixed(1) + ' ' + (y + z * .28).toFixed(1) + ' ' + x.toFixed(1) + ' ' + (y + z).toFixed(1) + ' ' + (x - z * .28).toFixed(1) + ' ' + (y + z * .28).toFixed(1) + ' ' + (x - z).toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x - z * .28).toFixed(1) + ' ' + (y - z * .28).toFixed(1) + 'Z"/>'; } return '<g fill="' + a + '">' + t + '</g>'; },
    grecas: (a) => { let t = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) t += '<path d="M' + (8 + x * 26) + ' ' + (30 + y * 23) + 'v-18h20v13h-13v-6h6"/>'; return '<g fill="none" stroke="' + a + '" stroke-width="3.2">' + t + '</g>'; },
    raices: (a) => { const r = azar(9); let d = ''; const rama = (x, y, g, l, n) => { const X = x + Math.cos(g) * l, Y = y + Math.sin(g) * l; d += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + X.toFixed(1) + ' ' + Y.toFixed(1) + '" stroke-width="' + (n * 1.1).toFixed(1) + '"/>'; if (n > 1) { rama(X, Y, g - .3 - r() * .35, l * .8, n - 1); rama(X, Y, g + .3 + r() * .35, l * .8, n - 1); } }; rama(70, 100, -1.57, 26, 6); rama(70, 100, 1.57, 26, 6); return '<g stroke="' + a + '" stroke-linecap="round">' + d + '</g>'; },
    grietas: (a) => { const r = azar(31); let t = ''; for (let k = 0; k < 11; k++) { let g = k / 11 * 6.28, x = 70, y = 100, d = 'M70 100'; for (let q = 0; q < 7; q++) { g += r() - .5; x += Math.cos(g) * 19; y += Math.sin(g) * 19; d += 'L' + x.toFixed(1) + ' ' + y.toFixed(1); } t += '<path d="' + d + '"/>'; } return '<g fill="none" stroke="' + a + '" stroke-width="2.8">' + t + '</g>'; },
    engranes: (a, b) => { const E = (x, y, R) => { let d = ''; for (let k = 0; k < 40; k++) { const u = k / 40 * 6.2832, q = k % 4 < 2 ? R : R * .8; d += (k ? 'L' : 'M') + (x + q * Math.cos(u)).toFixed(1) + ' ' + (y + q * Math.sin(u)).toFixed(1); } return '<path d="' + d + 'Z" fill="' + b + '" stroke="' + a + '" stroke-width="2.4"/><circle cx="' + x + '" cy="' + y + '" r="' + R * .35 + '" fill="none" stroke="' + a + '" stroke-width="2.4"/>'; }; return E(30, 36, 30) + E(106, 52, 34) + E(26, 158, 32) + E(104, 162, 36) + E(70, 100, 30); },
    luna: (a, b) => { let t = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) { const X = 18 + x * 26, Y = 18 + y * 27.4, q = (x + y) % 5; t += '<circle cx="' + X + '" cy="' + Y + '" r="9" fill="' + a + '"/>' + (q === 2 ? '' : '<circle cx="' + (X + (q - 2) * 4.6) + '" cy="' + Y + '" r="9" fill="' + b + '"/>'); } return t; },
    copos: (a) => { let t = ''; for (let k = 0; k < 24; k++) { const x = 18 + (k % 4) * 35 + (Math.floor(k / 4) % 2) * 9, y = 18 + Math.floor(k / 4) * 32; for (let q = 0; q < 3; q++) t += '<path transform="rotate(' + q * 60 + ' ' + x + ' ' + y + ')" d="M' + x + ' ' + (y - 11) + 'v22m-4-18l4 4 4-4m-8 14l4-4 4 4"/>'; } return '<g fill="none" stroke="' + a + '" stroke-width="1.8">' + t + '</g>'; },
    trama: (a) => { let t = ''; for (let y = 0; y < 22; y++) for (let x = 0; x < 15; x++) t += '<circle cx="' + (8 + x * 9 + (y % 2) * 4.5) + '" cy="' + (8 + y * 9) + '" r="' + (.7 + y * .21).toFixed(1) + '"/>'; return '<g fill="' + a + '">' + t + '</g>'; },
    uroboros: (a, b) => '<circle cx="70" cy="100" r="54" fill="none" stroke="' + a + '" stroke-width="14"/><circle cx="70" cy="100" r="54" fill="none" stroke="' + b + '" stroke-width="5" stroke-dasharray="6 5"/><path d="M58 38l26 4 14 16-20 2-22-6z" fill="' + a + '"/><circle cx="80" cy="50" r="2.4" fill="' + b + '"/>',
    rombos: (a, b, c) => { let t = ''; for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) t += '<path d="M' + (8 + x * 25) + ' ' + (y * 25) + 'l12.5 12.5-12.5 12.5-12.5-12.5z" fill="' + ((x + y) % 3 ? a : c) + '" stroke="' + b + '" stroke-width="2.4"/>'; return t; }
  };
  const REVERSOS = {
    brasa: ['grietas', '#1a0c0a', '#eb7a2b', '#c42222'], marea: ['olas', '#123c50', '#e4ead9', '#257ca2'], raiz: ['raices', '#1c2a17', '#8fb35a', '#308936'], brisa: ['espiral', '#8ea3a9', '#e4ead9', '#3d3939'],
    tinta: ['trama', '#e4ead9', '#1c1230', '#c42222'], trigrama: ['trigramas', '#c42222', '#e4ead9', '#1c1230'], veta: ['escamas', '#40261a', '#b8793a', '#e6b45a'], forja: ['engranes', '#1b1730', '#8d7bc4', '#f0c419'],
    escarcha: ['copos', '#2b7780', '#eefaf7', '#5fd0d8'], trueno: ['rayos', '#2b2150', '#f0c419', '#e4ead9'], greca: ['grecas', '#d9b777', '#5a1f14', '#c42222'], vigia: ['ojos', '#1c1230', '#c9a23a', '#c42222'],
    luna: ['luna', '#101d33', '#e4ead9', '#c9a23a'], laberinto: ['laberinto', '#e4ead9', '#164a64', '#c42222'], cosmos: ['estrellas', '#1a1020', '#e4ead9', '#8d7bc4'], arlequin: ['rombos', '#c42222', '#1c1230', '#e4ead9'],
    jade: ['escamas', '#0f3d33', '#5fbf95', '#c9a23a'], sol: ['rayos', '#c9632b', '#e4ead9', '#1c1230'], uroboros: ['uroboros', '#1c1230', '#c9a23a', '#c42222'], abismo: ['espiral', '#1c1230', '#5fd0d8', '#257ca2'], caos: ['grietas', '#e4ead9', '#1c1230', '#c42222']
  };
  function reversoSVG(g) {
    let s;
    if (REVERSOS[g]) {
      const [m, fondo, a, ac] = REVERSOS[g];
      return '<rect x="1.5" y="1.5" width="137" height="197" rx="11" fill="' + fondo + '" stroke="#000" stroke-width="3"/><g clip-path="url(#nx-clip)">' + MOTIVO[m](a, fondo, ac) + '</g><rect x="7" y="7" width="126" height="186" rx="8" fill="none" stroke="' + a + '" stroke-width="2.4"/>' +
        '<circle cx="70" cy="100" r="31" fill="' + ac + '" stroke="#000" stroke-width="3"/>' + (raiz.Comic ? '<g transform="translate(43 73) scale(.54)">' + raiz.Comic.logoSVG() + '</g>' : '');
    }
    if (g === 'alta') {
      s = marco('#BFAF5B', '#C8BC7A') + lineas('#C8BC7A', '#9c8d3f', 10);
      const R = '#BFB893', sh = '#8f8236';
      [['fuego', 48, 30], ['agua', 18, 74], ['tierra', 78, 74], ['aire', 48, 118]].forEach(([e, x, y]) => { s += mini(e, x + 1.2, y + 1.2, 44, sh, 7) + mini(e, x, y, 44, R, 7); });
    } else if (g === 'media') {
      s = marco('#CBC7C7', '#A8A2A2') + lineas('#C0C0C0', null, 10);
      [['fuego', 22, 46], ['agua', 76, 46], ['tierra', 22, 100], ['aire', 76, 100]].forEach(([e, x, y]) => { s += mini(e, x, y, 42, '#A8A2A2', 8); });
    } else {
      s = marco('#3D3939', '#C0C0C0');
      s += '<g font-family="Titulos,Impact,Arial Narrow,sans-serif" font-size="24" text-anchor="middle" letter-spacing="6" fill="#C0C0C0"><text x="72" y="34">CAOS</text><text x="72" y="186" transform="rotate(180 70 178)">CAOS</text></g>';
      [['fuego', 44], ['agua', 76], ['tierra', 108], ['aire', 140]].forEach(([e, y], k) => { s += mini(e, 56, y - 4, 28, '#A7B7BB', 9); });
    }
    return s;
  }
  // 3.0 · El logotipo vive en comic.js
  const logoSVG = () => (raiz.Comic || require('./comic.js')).logoSVG();
  // Símbolos alquímicos clásicos de los 4 elementos + Tao (☯) para la interfaz (no para las cartas).
  const ALQ = {
    fuego: '<path d="M50 12 L90 84 H10 Z"/>',
    agua: '<path d="M10 16 H90 L50 88 Z"/>',
    aire: '<path d="M50 12 L90 84 H10 Z"/><path d="M22 60 H78"/>',
    tierra: '<path d="M10 16 H90 L50 88 Z"/><path d="M22 40 H78"/>',
    rayo: '<path d="M60 8 L22 54 H48 L38 92 L78 42 H54 Z"/>', metal: '<path d="M12 74 L30 26 H70 L88 74 Z"/><path d="M30 26 L42 50 H58 L70 26"/>',
    madera: '<path d="M50 92 V44"/><path d="M50 58 C26 56 16 40 16 16 C40 18 50 34 50 58 Z"/><path d="M50 44 C52 26 64 14 84 12 C84 34 72 44 50 44 Z"/>', hielo: '<path d="M50 8 V92 M14 29 L86 71 M14 71 L86 29"/><path d="M36 14 L50 28 L64 14 M36 86 L50 72 L64 86"/>'
  };
  const TAO = '<circle cx="50" cy="50" r="44" fill="#fff" stroke="#000" stroke-width="5"/><path d="M50 6 A44 44 0 0 1 50 94 A22 22 0 0 1 50 50 A22 22 0 0 0 50 6 Z" fill="#000"/><circle cx="50" cy="28" r="7" fill="#fff"/><circle cx="50" cy="72" r="7" fill="#000"/>';
  let caja = null, DEFS = '';
  const hechos = {};
  // Los símbolos se dibujan la primera vez que se usan (así caben cien cosméticos sin pesar al arrancar)
  function def(id, vb, hacer) {
    if (hechos[id] || !caja) return;
    hechos[id] = 1;
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); const h = hacer(); t.innerHTML = '<symbol id="' + id + '" viewBox="' + vb + '">' + h + '</symbol>';
    const s = caja.appendChild(t.firstChild); if (raiz.Relieve && /^nx-[cr]-/.test(id)) raiz.Relieve.poner(s, h, DEFS);
  }
  function instalar() {
    if (caja || typeof document === 'undefined') return;
    const ns = 'http://www.w3.org/2000/svg';
    // Brillo suave del color del elemento en el centro y viñeta oscura en los bordes (frente "universal" #3D3939)
    let defs = LOS9.map(e => '<radialGradient id="nx-t-' + e + '" cx="50%" cy="42%" r="68%">' +
      '<stop offset="0" stop-color="' + COLOR[e] + '" stop-opacity="' + (e === 'caos' ? '.16' : '.24') + '"/><stop offset=".55" stop-color="' + COLOR[e] + '" stop-opacity=".05"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>' +
      '<radialGradient id="nx-aura-' + e + '"><stop offset=".55" stop-color="#3D3939" stop-opacity=".85"/><stop offset=".72" stop-color="' + COLOR[e] + '" stop-opacity="' + (e === 'caos' ? '.18' : '.28') + '"/><stop offset="1" stop-color="' + COLOR[e] + '" stop-opacity="0"/></radialGradient>').join('');
    defs += '<clipPath id="nx-plancha"><path d="M12 38L71 34 129 39 127 96 130 145 66 148 11 144 14 92Z"/></clipPath><clipPath id="nx-carta"><rect x="1" y="1" width="138" height="198" rx="11"/></clipPath><clipPath id="nx-clip"><rect x="7" y="7" width="126" height="186" rx="8"/></clipPath>' + (raiz.Comic ? raiz.Comic.DEFS : '');
    DEFS = defs; const div = document.createElement('div');
    div.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    div.setAttribute('aria-hidden', 'true');
    div.innerHTML = '<svg xmlns="' + ns + '" width="0" height="0"><defs>' + defs + '</defs></svg>';
    document.body.prepend(div); caja = div.querySelector('defs');
  }
  const usar = (id, vb, cls, titulo) => '<svg class="' + (cls || '') + '" viewBox="' + vb + '"' + (titulo ? ' role="img" aria-label="' + titulo + '"' : ' aria-hidden="true"') + '><use href="#' + id + '"/></svg>';
  const Arte = {
    COLOR, NOMBRE, LOS9, TRAZOS, REVERSOS, instalar, frente, reversoSVG, logoSVG,
    estilo: 'universal', // el trazo que tiene puesto el jugador
    // Solo nombres permitidos llegan a los id del SVG (los datos de red nunca se insertan crudos)
    carta(e, cls, op) {
      e = COLOR[e] ? e : 'caos'; const z = op && op.estilo || Arte.estilo, est = TRAZOS[z] ? z : 'universal', o8 = !!(op && op.ocho && VENCE_8[e]), id = 'nx-c-' + e + '-' + est + (o8 ? '-8' : '');
      def(id, '0 0 140 200', () => frente(e, est, o8)); return usar(id, '0 0 140 200', 'carta-svg ' + (cls || ''), NOMBRE[e]);
    },
    reverso(g, cls) { g = REVERSOS[g] || g === 'media' || g === 'alta' ? g : 'baja'; def('nx-r-' + g, '0 0 140 200', () => reversoSVG(g)); return usar('nx-r-' + g, '0 0 140 200', 'carta-svg ' + (cls || ''), 'Reverso'); },
    simbolo(e, cls) { e = COLOR[e] ? e : 'caos'; def('nx-s-' + e, '0 0 100 100', () => e === 'caos' ? grupo('caos_s', '#fff', 4) + hoyos() : grupo(e + '_s', COLOR[e], 6)); return usar('nx-s-' + e, '0 0 100 100', 'sim ' + (cls || ''), NOMBRE[e]); },
    logo: cls => raiz.Comic.logo(cls),
    alq(e, cls) { e = (COLOR[e] && e !== 'caos') ? e : 'tao'; def('nx-a-' + e, '0 0 100 100', () => e === 'tao' ? TAO : '<g fill="none" stroke="' + COLOR[e] + '" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">' + ALQ[e] + '</g>'); return usar('nx-a-' + e, '0 0 100 100', 'alq ' + (e === 'tao' ? 'tao ' : '') + (cls || ''), e === 'tao' ? 'Tao' : NOMBRE[e]); },
    alqs: () => '<div class="alqs" aria-hidden="true">' + ['fuego', 'agua', 'aire', 'tierra', 'tao'].map(e => Arte.alq(e)).join('') + '</div>'
  };
  raiz.Arte = Arte;
  if (typeof module !== 'undefined' && module.exports) module.exports = Arte;
})(typeof window !== 'undefined' ? window : globalThis);
