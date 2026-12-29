/* NEXUS CAOS — Cómic (3.0): lugares, personajes, onomatopeyas y logotipo, todo en vector propio (SVG, sin archivos).
 * Estética de novela gráfica: tinta negra gruesa, papel, trama de puntos y un color que cambia con el elemento.
 * Comic.lugar(id) · Comic.cara(nombre, ánimo) · Comic.golpe(texto, color, estilo) · Comic.logo() · Comic.rotulo() */
(function (raiz) {
  'use strict';
  const T = '#1c1230', P = '#e4ead9';
  const azar = n => { let x = (n * 9301 + 49297) % 233280; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  const f = n => Math.round(n * 10) / 10;
  // Gubia: la marca que deja la herramienta en el linóleo. Cada corte es una hoja afilada; van todos en un solo trazo.
  // cortes([[x, y, largo, ancho, ángulo], …], color, opacidad)
  const corte = (x, y, l, w, g) => { const c = Math.cos(g), z = Math.sin(g), X = x + l * c, Y = y + l * z, mx = x + l * .4 * c, my = y + l * .4 * z; return 'M' + f(x) + ' ' + f(y) + 'Q' + f(mx - w * z) + ' ' + f(my + w * c) + ' ' + f(X) + ' ' + f(Y) + 'Q' + f(mx + w * z) + ' ' + f(my - w * c) + ' ' + f(x) + ' ' + f(y); };
  const cortes = (L, c, o) => '<path d="' + L.map(q => corte(q[0], q[1], q[2], q[3], q[4])).join('') + '" fill="' + c + '" stroke="none"' + (o ? ' opacity="' + o + '"' : '') + '/>';
  // Borde cortado a mano: ningún lado largo sale perfectamente recto
  function mano(pts, sem) {
    const r = azar(sem), o = [];
    pts.forEach((p, k) => {
      const q = pts[(k + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); o.push(p);
      if (l < 14 || p[0] < 0 || p[1] > 1000) return;
      const n = l > 160 ? 4 : l > 60 ? 3 : 2;
      for (let j = 1; j < n; j++) { const t = (j + (r() - .5) * .4) / n, h = (r() - .5) * Math.min(l * .045, 11); o.push([p[0] + dx * t - dy / l * h, p[1] + dy * t + dx / l * h]); }
    });
    return o;
  }
  const semilla = pts => Math.abs(Math.round(pts[0][0] * 7 + pts[0][1] * 13 + pts.length * 31)) + 3;
  const trazo = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  // Las figuras con contorno se imprimen en dos planchas: la tinta debajo y el color encima, un poco corrido
  function poli(pts, a) {
    const n = semilla(pts), m = a && /stroke-width="(\d+)"/.exec(a), grueso = m && +m[1] >= 7, base = trazo(mano(pts, n));
    if (!grueso || a.indexOf('fill="' + T + '"') >= 0 || /fill="none"/.test(a) || a.indexOf('stroke="' + T + '"') < 0) return '<path d="' + base + '"' + (a ? ' ' + a : '') + '/>';
    const d = f(m[1] * .34), color = /fill="([^"]+)"/.exec(a)[1], resto = a.replace(/fill="[^"]+"/, 'fill="' + T + '"');
    return '<g' + (/class="[^"]*"/.exec(a) ? ' ' + /class="[^"]*"/.exec(a)[0] : '') + '><path d="' + base + '" ' + resto.replace(/class="[^"]*"/, '') + '/><path d="' + trazo(mano(pts, n + 5)) + '" fill="' + color + '" transform="translate(-' + d + ' -' + d + ')"/></g>';
  }
  // Línea de montes quebrada: de izquierda a derecha y cerrada por abajo, con la ladera en sombra tallada
  function cresta(y, alto, n, sem, a) {
    const r = azar(sem), pts = [[-20, 1020]], S = [], L = [];
    for (let k = 0; k <= n; k++) pts.push([-20 + 1040 * k / n, y - (k % 2 ? 1 : 0.25) * alto * (0.45 + r() * 0.75)]);
    for (let k = 2; k < pts.length - 1; k++) { const p = pts[k], ant = pts[k - 1], sig = pts[k + 1]; if (p[1] > ant[1] || p[1] > sig[1]) continue;
      const w = sig[0] - p[0], h = Math.max(30, sig[1] - p[1]);
      for (let j = 0; j < 6; j++) { const t = .08 + j * .15; S.push([p[0] + w * t, p[1] + h * t + 10, 34 + alto * (.55 - j * .05), 5 + alto * .02, 1.25 + r() * .3]); if (j < 4) L.push([p[0] - (p[0] - ant[0]) * t, p[1] + (ant[1] - p[1]) * t + 16, 24 + alto * (.35 - j * .05), 3.5 + alto * .012, 1.9 + r() * .3]); } }
    pts.push([1020, 1020]); return poli(pts, a) + cortes(S, T, .5) + cortes(L, P, .32);
  }
  const rayas = (x, y, w, h, n, sem, a) => { const r = azar(sem); let d = ''; for (let k = 0; k < n; k++) { const x0 = x + r() * w, y0 = y + r() * h, l = 14 + r() * 40; d += 'M' + f(x0) + ' ' + f(y0) + 'l' + f(-l * 0.5) + ' ' + f(l); } return '<path d="' + d + '" fill="none" stroke-width="4" ' + a + '/>'; };
  const estrellas = (n, sem, y1, c) => { const r = azar(sem); let s = ''; for (let k = 0; k < n; k++) { const x = r() * 1000, y = r() * y1, z = 1.5 + r() * 4; s += '<path d="M' + f(x) + ' ' + f(y - z * 2) + 'l' + z * .5 + ' ' + z * 1.5 + ' ' + z * 1.5 + ' ' + z * .5 + '-' + z * 1.5 + ' ' + z * .5 + '-' + z * .5 + ' ' + z * 1.5 + '-' + z * .5 + '-' + z * 1.5 + '-' + z * 1.5 + '-' + z * .5 + ' ' + z * 1.5 + '-' + z * .5 + 'z"/>'; } return '<g data-z="astros" fill="' + (c || P) + '">' + s + '</g>'; };
  const pino = (x, y, h, c) => poli([[x, y - h], [x + h * .16, y - h * .62], [x + h * .09, y - h * .63], [x + h * .24, y - h * .3], [x + h * .12, y - h * .31], [x + h * .32, y], [x - h * .32, y], [x - h * .12, y - h * .31], [x - h * .24, y - h * .3], [x - h * .09, y - h * .63], [x - h * .16, y - h * .62]], 'fill="' + (c || T) + '"');
  const nube = (x, y, w, c, cls) => '<path class="' + (cls || '') + '" d="M' + (x - w) + ' ' + y + 'l' + f(w * .22) + '-' + f(w * .16) + ' ' + f(w * .2) + ' ' + f(w * .04) + ' ' + f(w * .2) + '-' + f(w * .26) + ' ' + f(w * .3) + ' ' + f(w * .02) + ' ' + f(w * .16) + ' ' + f(w * .14) + ' ' + f(w * .3) + '-' + f(w * .06) + ' ' + f(w * .2) + ' ' + f(w * .18) + ' ' + f(w * .3) + ' ' + f(w * .1) + 'z" fill="' + c + '" stroke="' + T + '" stroke-width="7" stroke-linejoin="round"/>';
  const olas = (y, sem, c, cls) => { const r = azar(sem), X = []; let d = 'M-60 ' + y; for (let k = 0; k < 13; k++) { const w = 92; X.push([-60 + k * w + 10, y + 16 + r() * 26, 50 + r() * 50, 6, .12 - r() * .2], [-60 + k * w + r() * 60, y + 62 + r() * 60, 40 + r() * 70, 4.5, .1 - r() * .2]); d += 'c' + f(w * .3) + ' ' + f(-18 - r() * 26) + ' ' + f(w * .62) + ' ' + f(-20 - r() * 14) + ' ' + f(w * .72) + ' 0 ' + f(w * .02) + ' 9 ' + f(w * .16) + ' 10 ' + f(w * .28) + ' 0'; } return '<g class="' + (cls || '') + '"><path d="' + d + 'V1020H-60Z" fill="' + c + '" stroke="' + T + '" stroke-width="8" stroke-linejoin="round"/>' + cortes(X, P, .42) + '</g>'; };
  const rayo = (x, y, h, c, cls) => poli([[x + h * .1, y], [x - h * .14, y + h * .5], [x + h * .02, y + h * .47], [x - h * .1, y + h], [x + h * .22, y + h * .36], [x + h * .05, y + h * .39], [x + h * .26, y]], 'class="' + (cls || '') + '" fill="' + c + '" stroke="' + T + '" stroke-width="7" stroke-linejoin="round"');
  // Cielo tallado: los cortes nacen espaciados arriba y se aprietan donde cambian los dos colores
  function vetas(a, b) {
    const r = azar(a.charCodeAt(2) + b.charCodeAt(3) * 3), A = [], B = [];
    for (let k = 0; k < 44; k++) { const y = 340 * Math.sqrt(r()), x = r() * 1040 - 60; A.push([x, y, 50 + r() * 150, 4 + y * .018, Math.sin(x / 180 + y / 90) * .13]); }
    for (let k = 0; k < 34; k++) { const q = r(), y = 335 + q * q * 330, x = r() * 1040 - 60; B.push([x, y, 60 + r() * 170, 9 - q * 6, Math.sin(x / 180 + y / 90) * .13]); }
    return cortes(A, a) + cortes(B, b);
  }
  const cielo = (a, b) => '<g data-z="cielo"><rect width="1000" height="1000" fill="' + a + '"/><path d="M0 0H1000V330L820 300 640 350 430 310 210 362 0 322Z" fill="' + b + '"/>' + vetas(a, b) + '</g>';
  const engrane = (x, y, R, n, c, cls) => { const pts = []; for (let k = 0; k < n * 4; k++) { const a = k / (n * 4) * 6.2832, q = k % 4 < 2 ? R : R * .82; pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } return '<g class="' + (cls || '') + '" style="transform-origin:' + x + 'px ' + y + 'px">' + poli(pts, 'fill="' + c + '" stroke="' + T + '" stroke-width="8"') + '<circle cx="' + x + '" cy="' + y + '" r="' + f(R * .45) + '" fill="' + T + '"/><path d="M' + f(x - R * .7) + ' ' + y + 'H' + f(x + R * .7) + 'M' + x + ' ' + f(y - R * .7) + 'V' + f(y + R * .7) + '" stroke="' + T + '" stroke-width="' + f(R * .1) + '"/></g>'; };
  const piedra = (x, y, w, h, sem, c) => { const r = azar(sem); return poli([[x - w * .5, y], [x - w * (.42 + r() * .08), y - h * .6], [x - w * .3, y - h * (.92 + r() * .08)], [x + w * .1, y - h], [x + w * .4, y - h * .86], [x + w * .46, y - h * .4], [x + w * .52, y]], 'fill="' + c + '" stroke="' + T + '" stroke-width="8" stroke-linejoin="round"') + poli([[x + w * .1, y - h], [x + w * .4, y - h * .86], [x + w * .46, y - h * .4], [x + w * .52, y], [x + w * .08, y], [x + w * .2, y - h * .45]], 'fill="' + T + '"') + cortes([.2, .36, .52, .68, .82].map((t, k) => [x + w * (.13 + (k % 2) * .03) , y - h * t, w * (.2 + r() * .12), Math.max(2.4, h * .022), -.25 + r() * .3]), c) + cortes([.3, .5, .72].map(t => [x - w * .38, y - h * t, w * (.14 + r() * .14), Math.max(2, h * .016), .1 + r() * .3]), T, .7); };

  const LUGARES = {
    // --- los lugares de los modos ---
    nexo: () => { let s = cielo('#3a2338', '#1a1020') + estrellas(46, 3, 560);
      s += '<g class="lento"><circle cx="500" cy="330" r="178" fill="' + P + '"/><circle cx="500" cy="330" r="150" fill="' + T + '"/><path d="M500 118l14 40M500 542l-12-36M288 330l38 10M712 330l-38-12M352 182l26 34M650 480l-26-30M350 480l30-26M648 180l-28 30" stroke="' + P + '" stroke-width="12"/></g><circle cx="556" cy="276" r="34" fill="' + P + '"/>';
      s += cresta(650, 120, 9, 5, 'fill="#241726"') + '<ellipse cx="500" cy="800" rx="640" ry="190" fill="' + T + '"/><ellipse cx="500" cy="792" rx="460" ry="120" fill="none" stroke="#a7343a" stroke-width="9"/><ellipse cx="500" cy="792" rx="330" ry="80" fill="none" stroke="' + P + '" stroke-width="4" stroke-dasharray="26 14"/>';
      [[150, 760, 96, 250, '#c42222'], [330, 690, 70, 190, '#a7b7bb'], [670, 690, 70, 190, '#257ca2'], [850, 760, 96, 250, '#308936']].forEach((q, k) => { s += piedra(q[0], q[1], q[2], q[3], k + 2, '#8b7f86') + '<circle cx="' + (q[0] - 14) + '" cy="' + (q[1] - q[3] * .62) + '" r="13" fill="' + q[4] + '" stroke="' + T + '" stroke-width="5"/>'; });
      return s; },
    jardin: () => { let s = cielo('#a9c9c0', '#d9dfc6') + '<circle cx="640" cy="300" r="120" fill="#f6efd9" stroke="' + T + '" stroke-width="8"/>' + cresta(560, 150, 7, 12, 'fill="#6f9a95"') + cresta(600, 80, 11, 8, 'fill="#3f6f70"');
      s += '<rect y="590" width="1000" height="430" fill="#7fb4b2"/><g class="vaiven" stroke="' + P + '" stroke-width="7" stroke-linecap="round"><path d="M560 640h170M600 676h100M520 712h200M610 750h70"/></g><g stroke="#2f5f62" stroke-width="5" stroke-linecap="round"><path d="M60 660h120M240 720h160M80 790h180M760 700h190M800 780h130M420 830h180"/></g>';
      s += '' + poli([[-20, 690], [30, 610], [44, 520], [20, 400], [58, 392], [82, 470], [150, 410], [168, 428], [100, 520], [104, 620], [160, 700]], 'fill="' + T + '"') + [[60, 330, 150], [215, 390, 120], [-10, 440, 90], [170, 270, 110], [300, 330, 74]].map((q, k) => { const r = azar(q[0] + 40), n = 13, o = []; for (let j = 0; j < n; j++) { const a = j / n * 6.283, z = q[2] * (j % 2 ? 1 : .8) * (.92 + r() * .16); o.push([q[0] + z * Math.cos(a), q[1] + z * .62 * Math.sin(a)]); } return poli(o, 'fill="' + (k % 2 ? '#d8604a' : '#b8433f') + '" stroke="' + T + '" stroke-width="8" stroke-linejoin="round"') + cortes(Array.from({ length: 11 }, () => { const a = r() * 6.283, z = r() * q[2] * .6; return [q[0] + z * Math.cos(a), q[1] + z * .55 * Math.sin(a), 18 + r() * 22, 6, .6 + r() * .5]; }), T, .55); }).join('') + '';
      s += piedra(230, 900, 190, 70, 4, '#cfc8b2') + piedra(480, 940, 230, 60, 7, '#cfc8b2') + piedra(790, 910, 170, 64, 9, '#cfc8b2');
      s += '<g class="mece" stroke="' + T + '" stroke-width="9" stroke-linecap="round" fill="none"><path d="M900 1000C905 860 890 780 930 690M940 1000C950 880 950 830 985 760M870 1000C865 900 850 860 840 800"/></g>'; return s; },
    fogata: () => { let s = cielo('#203a55', '#101d33') + estrellas(60, 9, 520) + '<path d="M760 130a78 78 0 1 0 60 128a92 92 0 0 1-60-128z" fill="' + P + '" stroke="' + T + '" stroke-width="7"/>' + cresta(620, 150, 8, 21, 'fill="#17283f"');
      [[60, 730, 340], [190, 700, 260], [300, 690, 180], [720, 690, 200], [830, 710, 300], [950, 740, 370]].forEach(q => { s += pino(q[0], q[1], q[2], '#0a121d'); });
      s += '<path d="M-20 700C200 660 800 660 1020 700V1020H-20Z" fill="#2a2320"/><ellipse class="late" cx="500" cy="800" rx="330" ry="110" fill="#c9632b" opacity=".55"/><ellipse class="late" cx="500" cy="800" rx="210" ry="66" fill="#eaa23c" opacity=".75"/>';
      s += '<g class="llama" style="transform-origin:500px 810px">' + poli([[500, 560], [540, 650], [566, 620], [592, 720], [570, 800], [500, 826], [430, 800], [404, 712], [440, 640], [462, 672]], 'fill="#c42222" stroke="' + T + '" stroke-width="8" stroke-linejoin="round"') + poli([[506, 650], [536, 724], [552, 770], [500, 812], [452, 774], [474, 716]], 'fill="#eaa23c"') + poli([[500, 716], [520, 770], [500, 800], [478, 772]], 'fill="' + P + '"') + '</g>';
      s += '<g stroke="' + T + '" stroke-width="8" fill="#7a4a2c">' + poli([[370, 850], [390, 822], [640, 786], [650, 812]]) + poli([[350, 800], [362, 776], [630, 846], [620, 872]]) + '</g>' + piedra(300, 860, 80, 44, 3, '#6b6460') + piedra(705, 862, 90, 46, 5, '#6b6460') + piedra(420, 916, 80, 36, 6, '#6b6460') + piedra(590, 918, 84, 38, 8, '#6b6460'); return s; },
    faro: () => { let s = cielo('#4a6473', '#26343f') + '<path class="haz" style="transform-origin:600px 300px" d="M600 300L-300 120V330Z" fill="#f2dfa0" opacity=".55"/><path class="haz" style="transform-origin:600px 300px" d="M600 300L1500 470V260Z" fill="#f2dfa0" opacity=".35"/>' + nube(230, 230, 210, '#384a56', 'deriva') + nube(870, 180, 180, '#384a56', 'deriva b');
      s += rayas(0, 0, 1000, 700, 60, 14, 'stroke="#c4d0d2" opacity=".5"') + olas(700, 4, '#31546a', 'vaiven') ;
      s += '<path d="M440 1020L470 760 520 700 560 640 700 630 770 720 860 760 910 1020Z" fill="#2c2724" stroke="' + T + '" stroke-width="8"/>' + poli([[560, 650], [574, 350], [626, 350], [652, 650]], 'fill="' + P + '" stroke="' + T + '" stroke-width="8"') + poli([[602, 350], [626, 350], [652, 650], [612, 650]], 'fill="' + T + '"') + '<path d="M567 480l66 0 5 60-74 0z M562 590l80 0 4 40-86 0z" fill="#c42222" stroke="' + T + '" stroke-width="6"/><rect x="568" y="272" width="64" height="70" fill="#f2dfa0" stroke="' + T + '" stroke-width="8"/>' + poli([[552, 274], [600, 222], [648, 274]], 'fill="' + T + '"') + '<path d="M556 348h88" stroke="' + T + '" stroke-width="14"/>';
      return s + olas(800, 7, '#24465a', 'vaiven b') + olas(900, 11, '#16303f', 'vaiven'); },
    taller: () => { let s = '<rect width="1000" height="1000" fill="#7a4b2a"/><rect width="1000" height="1000" fill="url(#nx-trama)" opacity=".35"/><circle cx="500" cy="300" r="190" fill="#e6b45a" stroke="' + T + '" stroke-width="16"/><path d="M500 110V490M310 300H690M366 166L634 434M634 166L366 434" stroke="' + T + '" stroke-width="10"/><circle cx="500" cy="300" r="60" fill="none" stroke="' + T + '" stroke-width="10"/>';
      s += engrane(180, 200, 120, 12, '#a06c38', 'gira') + engrane(330, 80, 66, 9, '#c98f45', 'gira b') + engrane(850, 170, 110, 11, '#a06c38', 'gira b');
      s += '<path d="M0 470H300V494H0ZM700 470H1000V494H700Z" fill="' + T + '"/>';
      const frasco = (x, y, c) => '<path d="M' + (x - 12) + ' ' + (y - 100) + 'h24v34l30 50q8 16-10 16h-64q-18 0-10-16l30-50z" fill="' + P + '" stroke="' + T + '" stroke-width="7" stroke-linejoin="round"/><path d="M' + (x - 30) + ' ' + (y - 34) + 'l60 0 10 18q6 14-8 14h-64q-14 0-8-14z" fill="' + c + '"/>';
      s += frasco(60, 470, '#c42222') + frasco(160, 470, '#257ca2') + frasco(250, 470, '#308936') + frasco(760, 470, '#8d7bc4') + frasco(850, 470, '#f0c419') + frasco(945, 470, '#5fd0d8');
      s += '<path d="M-20 760H1020V1020H-20Z" fill="#40261a" stroke="' + T + '" stroke-width="10"/><path d="M0 800H1000M0 860H1000M0 930H1000" stroke="' + T + '" stroke-width="5" opacity=".6"/><g class="vapor" fill="none" stroke="' + P + '" stroke-width="9" stroke-linecap="round" opacity=".7"><path d="M440 640C410 600 470 580 440 530M500 640C470 590 530 570 500 510M560 640C530 600 590 580 560 530"/></g>' + poli([[380, 660], [620, 660], [590, 770], [410, 770]], 'fill="' + T + '"') + '<path d="M360 660H640" stroke="#c98f45" stroke-width="16" stroke-linecap="round"/>'; return s; },
    tormenta: () => { let s = cielo('#4b3a72', '#1d1636') + nube(260, 200, 300, '#2b2150', 'deriva') + nube(780, 160, 290, '#2b2150', 'deriva b') + rayo(330, 230, 330, '#f0c419', 'destella') + rayo(720, 190, 420, '#f0c419', 'destella b') + rayas(0, 200, 1000, 700, 50, 31, 'stroke="#b9aede" opacity=".45"');
      s += cresta(700, 230, 9, 17, 'fill="#2c2149"');
      const torre = (x, h, w) => poli([[x - w, 1020], [x - w * .7, 1000 - h], [x - w * .9, 980 - h], [x - w * .3, 940 - h], [x + w * .3, 940 - h], [x + w * .9, 980 - h], [x + w * .7, 1000 - h], [x + w, 1020]], 'fill="#13101f" stroke="' + T + '" stroke-width="8"') + '<path d="M' + x + ' ' + (940 - h) + 'v-70" stroke="' + T + '" stroke-width="9"/><circle cx="' + x + '" cy="' + (866 - h) + '" r="14" fill="#f0c419" stroke="' + T + '" stroke-width="6"/><path d="M' + (x - w * .3) + ' ' + (1010 - h) + 'h' + w * .6 + 'v40h-' + w * .6 + 'z" fill="#e2662c"/>';
      s += torre(130, 330, 74) + torre(300, 200, 56) + torre(870, 350, 80) + torre(700, 210, 54) + '<path d="M-20 860C240 810 760 810 1020 860V1020H-20Z" fill="' + T + '"/><path class="late" d="M430 900l70-26 70 26-20 40h-100z" fill="#e2662c"/>'; return s; },
    // --- las tierras de la historia ---
    volcan: () => cielo('#8c2f23', '#3b1512') + '<g class="humo">' + nube(560, 190, 220, '#3a2320') + nube(420, 120, 160, '#57302a') + '</g>' + cresta(640, 120, 9, 33, 'fill="#5a1f18"') + poli([[120, 800], [330, 520], [430, 330], [560, 318], [680, 520], [900, 800]], 'fill="#2a1614" stroke="' + T + '" stroke-width="10"') + poli([[430, 330], [560, 318], [585, 372], [548, 420], [560, 520], [520, 610], [540, 720], [500, 800], [486, 640], [456, 560], [480, 450], [440, 400]], 'class="late" fill="#eb7a2b" stroke="' + T + '" stroke-width="7"') + cortes([[410, 380, 190, 12, 2.15], [390, 440, 210, 12, 2.2], [420, 470, 260, 12, 2.05], [440, 560, 210, 10, 2], [620, 400, 150, 10, 1.0], [640, 470, 230, 12, .95], [610, 520, 250, 12, 1.05], [600, 620, 170, 10, 1.1]], '#8c2f23', .75) + '<path d="M-20 780C220 740 780 740 1020 790V1020H-20Z" fill="#1c100e"/>' + rayas(40, 100, 900, 520, 36, 5, 'stroke="#f2a04a" opacity=".6"'),
    monte: () => cielo('#c9b27a', '#e2d3a2') + '<circle cx="300" cy="260" r="92" fill="#f4ecd2" stroke="' + T + '" stroke-width="8"/>' + cresta(560, 260, 6, 41, 'fill="#7b8f56"') + cresta(660, 240, 7, 44, 'fill="#4a6b3a" stroke="' + T + '" stroke-width="8"') + cresta(790, 180, 5, 47, 'fill="#26391f" stroke="' + T + '" stroke-width="8"') + '<path d="M480 1020C500 900 420 860 470 780 510 720 470 690 490 640L520 640C510 700 560 730 530 790 500 860 600 900 600 1020Z" fill="#e2d3a2" stroke="' + T + '" stroke-width="7"/>' + piedra(200, 930, 180, 130, 5, '#8c8672') + piedra(830, 950, 220, 170, 8, '#8c8672'),
    mar: () => cielo('#2f6f8d', '#174257') + '<circle cx="500" cy="330" r="110" fill="' + P + '" stroke="' + T + '" stroke-width="8"/>' + estrellas(20, 8, 260) + olas(560, 3, '#3d8cab', 'vaiven') + '<path d="M470 660C482 590 480 540 462 500 420 500 372 478 340 420 392 432 440 424 474 446 492 456 500 470 504 484 512 468 524 456 544 446 580 428 628 432 676 414 646 474 596 500 552 502 532 540 536 600 552 660Z" fill="#22384f" stroke="' + T + '" stroke-width="9" stroke-linejoin="round"/>' + cortes([[372, 434, 84, 8, .35], [404, 462, 62, 6, .3], [560, 470, 84, 8, -.42], [494, 520, 110, 7, 1.5], [514, 530, 90, 6, 1.45], [482, 560, 70, 5, 1.55]], '#7fb4cc', .8) + '<path d="M400 668q40-26 80-8M540 660q50-22 90 4" fill="none" stroke="' + P + '" stroke-width="8" stroke-linecap="round"/>' + olas(660, 9, '#2a7394', 'vaiven b') + olas(770, 5, '#1c5571', 'vaiven') + olas(890, 13, '#0f3548', 'vaiven b'),
    aire: () => cielo('#b9cdd3', '#e6ebe2') + nube(200, 260, 200, P, 'deriva') + nube(800, 340, 230, P, 'deriva b') + [[500, 560, 230], [190, 760, 130], [840, 740, 150]].map((q, k) => '<g class="flota ' + (k % 2 ? 'b' : '') + '">' + poli([[q[0] - q[2], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2] * .5, q[1] + q[2] * .5], [q[0] + q[2] * .12, q[1] + q[2] * .95], [q[0] - q[2] * .4, q[1] + q[2] * .55]], 'fill="#5b7078" stroke="' + T + '" stroke-width="9" stroke-linejoin="round"') + poli([[q[0] + q[2], q[1]], [q[0] + q[2] * .5, q[1] + q[2] * .5], [q[0] + q[2] * .12, q[1] + q[2] * .95], [q[0] + q[2] * .2, q[1]]], 'fill="' + T + '"') + pino(q[0] - q[2] * .4, q[1], q[2] * .7) + pino(q[0] + q[2] * .15, q[1], q[2] * .9) + '</g>').join('') + '<g class="deriva" fill="none" stroke="' + T + '" stroke-width="7" stroke-linecap="round"><path d="M60 480h260c60 0 60-70 10-66M640 200h240c50 0 50-56 8-54M420 900h330c60 0 60-66 14-62"/></g>',
    bosque: () => { let s = cielo('#a8824f', '#d3b877') + '<circle cx="560" cy="330" r="130" fill="#f0dfae"/>'; const r = azar(77);
      for (let k = 0; k < 9; k++) { const x = 40 + k * 118 + r() * 40, w = 18 + r() * 18; s += '<path d="M' + f(x) + ' 1020L' + f(x + 8) + ' -20h' + f(w) + 'L' + f(x + w + 20) + ' 1020Z" fill="#6a4a2b"/>'; }
      [[90, 74], [330, 60], [720, 66], [930, 84]].forEach((q, k) => { s += '<path d="M' + (q[0] - q[1]) + ' 1020C' + (q[0] - q[1] * .4) + ' 800 ' + (q[0] - q[1] * .5) + ' 300 ' + (q[0] - q[1] * .7) + ' -20H' + (q[0] + q[1] * .5) + 'C' + (q[0] + q[1] * .2) + ' 400 ' + (q[0] + q[1] * .5) + ' 820 ' + (q[0] + q[1]) + ' 1020Z" fill="#2b1a10" stroke="' + T + '" stroke-width="8"/><path d="M' + q[0] + ' 340q26 40 0 84q-28-40 0-84z" fill="#eaa23c" class="destella' + (k % 2 ? ' b' : '') + '"/>' + cortes(Array.from({ length: 13 }, (_, j) => [q[0] - q[1] * (.5 - (j % 4) * .26), 20 + j * 66 + r() * 30, 80 + r() * 90, 8, 1.52 + r() * .08]).filter(z => Math.abs(z[0] - q[0]) > 14 || z[1] > 430 || z[1] < 200), '#8a5a32', .8); });
      return s + '<path d="M-20 860C200 800 420 900 620 840 780 800 900 850 1020 830V1020H-20Z" fill="' + T + '"/><g class="mece" fill="#7a9a2e" stroke="' + T + '" stroke-width="6"><path d="M480 860C470 780 500 740 560 720 560 790 540 830 480 860ZM480 860C400 850 370 810 360 760 420 760 470 800 480 860Z"/></g>'; },
    engranes: () => cielo('#6f6296', '#3a3158') + engrane(500, 330, 230, 16, '#8d7bc4', 'gira') + engrane(180, 560, 170, 13, '#5b4e86', 'gira b') + engrane(840, 560, 180, 14, '#5b4e86', 'gira b') + cresta(800, 120, 12, 6, 'fill="#1b1730" stroke="' + T + '" stroke-width="8"') + '<path d="M330 900h340l-40 40h40v30H330v-30h40z M300 860h300c60 0 110 0 130-20v40c-30 30-90 30-130 30H380c-50 0-80-20-80-50z" fill="#b9a9e6" stroke="' + T + '" stroke-width="10" stroke-linejoin="round"/>' + cortes([[360, 872, 250, 7, .02], [400, 886, 190, 5, 0], [450, 912, 110, 6, .05], [350, 952, 280, 7, 0]], T, .8) + '<g class="destella"><path d="M500 840l-40-60M500 840l10-80M500 840l70-50" stroke="#f0c419" stroke-width="9" stroke-linecap="round"/></g>',
    glaciar: () => cielo('#7fd0d6', '#c8ecea') + '<path class="deriva" d="M-60 180C200 60 360 260 600 150 800 60 900 200 1080 120V210C900 290 780 170 600 250 380 350 220 160 -60 280Z" fill="#8d7bc4" opacity=".55"/>' + cresta(640, 330, 8, 52, 'fill="#e9f6f2" stroke="' + T + '" stroke-width="8"') + poli([[430, 800], [480, 480], [520, 420], [560, 500], [640, 800]], 'fill="#eefaf7" stroke="' + T + '" stroke-width="9"') + poli([[520, 420], [560, 500], [640, 800], [540, 800], [530, 560]], 'fill="#3aa3ad"') + poli([[150, 860], [200, 620], [240, 590], [320, 860]], 'fill="#eefaf7" stroke="' + T + '" stroke-width="9"') + poli([[720, 870], [790, 640], [820, 600], [900, 870]], 'fill="#bfe9e6" stroke="' + T + '" stroke-width="9"') + '<path d="M-20 820L180 850 420 800 640 850 860 810 1020 850V1020H-20Z" fill="#2b7780" stroke="' + T + '" stroke-width="8"/><path d="M120 920h180M420 890h240M720 940h200" stroke="' + P + '" stroke-width="7"/>',
    orden: () => { let s = '<rect width="1000" height="1000" fill="#e9e2cc"/>'; for (let k = 0; k <= 20; k++) s += '<path d="M' + k * 50 + ' 0V1000M0 ' + k * 50 + 'H1000" stroke="' + T + '" stroke-width="1.5" opacity=".28"/>';
      s += '<circle cx="500" cy="380" r="260" fill="none" stroke="' + T + '" stroke-width="6"/><path d="M500 120L725 510H275Z" fill="none" stroke="' + T + '" stroke-width="6"/><circle cx="500" cy="380" r="86" fill="' + T + '"/><circle cx="500" cy="380" r="30" fill="' + P + '"/>';
      for (let k = 0; k < 6; k++) { const x = 75 + k * 170; s += '<path d="M' + (x - 34) + ' 1000V660h68V1000ZM' + (x - 50) + ' 660h100v-28h-100z" fill="' + P + '" stroke="' + T + '" stroke-width="7"/><path d="M' + (x + 6) + ' 1000V662h26V1000Z" fill="' + T + '"/>'; }
      return s + '<path d="M0 610H1000V632H0Z" fill="' + T + '"/>'; },
    caos: () => { let s = '<rect width="1000" height="1000" fill="' + T + '"/>' + estrellas(70, 19, 1000); const r = azar(6), C = ['#C42222', '#257CA2', '#308936', '#A7B7BB', '#F0C419', '#8D7BC4', '#B8793A', '#5FD0D8']; s += '<g class="gira" style="transform-origin:500px 440px">';
      for (let k = 0; k < 44; k++) { const a = k * .55, R = 110 + k * 11, w = 20 + r() * 34; s += '<g transform="translate(' + f(500 + R * Math.cos(a)) + ' ' + f(440 + R * Math.sin(a)) + ') rotate(' + f(a * 57.3 + 80) + ')">' + poli([[-w, -w * .3], [w * .2, -w * .5], [w, 0], [w * .1, w * .5], [-w * .8, w * .3]], 'fill="' + C[k % 8] + '" stroke="' + P + '" stroke-width="3"') + '</g>'; }
      return s + '</g><circle cx="500" cy="440" r="104" fill="' + P + '"/><circle cx="500" cy="440" r="88" fill="' + T + '"/><circle cx="534" cy="404" r="20" fill="' + P + '"/>'; }
  };
  const ELEM_LUGAR = { fuego: 'volcan', tierra: 'monte', agua: 'mar', aire: 'aire', madera: 'bosque', metal: 'engranes', hielo: 'glaciar', rayo: 'tormenta', orden: 'orden', caos: 'caos' };
  const MODO_LUGAR = { clasico: 'nexo', sincaos: 'jardin', familiar: 'fogata', solitario: 'faro', combos: 'taller', ataque: 'tormenta' };
  const memo = {};
  const lugar = (id, cls) => { id = LUGARES[id] ? id : 'nexo'; if (!memo[id]) memo[id] = LUGARES[id](); return '<svg class="lugar ' + (cls || '') + '" data-l="' + id + '" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + memo[id] + '</svg>'; };

  // ====================================================================== PERSONAJES
  const COL = { fuego: '#C42222', agua: '#257CA2', tierra: '#308936', aire: '#A7B7BB', rayo: '#F0C419', metal: '#8D7BC4', madera: '#B8793A', hielo: '#5FD0D8', orden: '#e4ead9', caos: '#5a5254' };
  const CABEZA = {
    angulo: [[31, 36], [50, 27], [69, 36], [71, 57], [61, 76], [50, 84], [39, 76], [29, 57]],
    ancho: [[27, 38], [50, 30], [73, 38], [75, 60], [66, 78], [50, 84], [34, 78], [25, 60]],
    fino: [[35, 34], [50, 26], [65, 34], [66, 58], [58, 77], [50, 86], [42, 77], [34, 58]],
    bloque: [[28, 34], [72, 34], [74, 62], [66, 82], [34, 82], [26, 62]]
  };
  const PELO = {
    llama: c => poli([[24, 52], [20, 30], [31, 36], [30, 14], [42, 25], [50, 4], [57, 24], [70, 12], [68, 34], [81, 28], [76, 52], [69, 40], [50, 33], [31, 40]], 'fill="' + c + '"'),
    ola: c => '<path d="M22 74C10 50 22 16 52 14 82 12 92 40 78 56 80 40 70 32 58 36 66 26 48 22 40 34 32 42 34 60 22 74Z" fill="' + c + '"/><path d="M34 24C44 18 60 18 70 28" fill="none"/>',
    viento: c => poli([[29, 48], [26, 30], [42, 18], [66, 16], [98, 6], [84, 20], [99, 22], [80, 32], [94, 38], [71, 42], [60, 32], [40, 36]], 'fill="' + c + '"'),
    roca: c => poli([[24, 46], [22, 26], [34, 14], [48, 18], [60, 10], [76, 20], [78, 46], [68, 36], [50, 32], [32, 37]], 'fill="' + c + '"') + '<path d="M34 14L40 28M60 10L56 26M76 20L64 30" fill="none"/>',
    hojas: c => [[-52, 28, 34], [-26, 38, 20], [0, 50, 15], [26, 62, 20], [52, 72, 34]].map(q => '<path transform="translate(' + q[1] + ' ' + (q[2] + 14) + ') rotate(' + q[0] + ')" d="M0 0C-11 -10 -9 -22 0 -32 9 -22 11 -10 0 0ZM0 0V-26" fill="' + c + '"/>').join('') ,
    casco: c => poli([[25, 50], [25, 28], [38, 14], [50, 8], [62, 14], [75, 28], [75, 50], [66, 42], [56, 44], [50, 62], [44, 44], [34, 42]], 'fill="' + c + '"') + '<path d="M50 8V44M25 32H75" fill="none"/>',
    cristal: c => poli([[25, 50], [14, 30], [30, 32], [28, 10], [41, 24], [50, 2], [58, 22], [73, 8], [70, 32], [87, 26], [75, 50], [64, 36], [50, 34], [36, 37]], 'fill="' + c + '"') + '<path d="M28 10L37 34M50 2V32M73 8L63 34" fill="none"/>',
    zigzag: c => poli([[26, 50], [30, 38], [14, 34], [32, 26], [22, 8], [44, 20], [52, 2], [58, 20], [82, 6], [70, 26], [90, 34], [70, 38], [75, 50], [60, 34], [40, 34]], 'fill="' + c + '"'),
    capucha: c => '<path d="M8 102L13 70 17 42 30 20 47 9 62 2 60 13 74 24 84 44 87 70 92 102 70 88 77 66 73 45 62 34 50 31 38 34 27 45 23 66 30 88Z" fill="' + c + '"/>' + poli([[27, 45], [38, 34], [50, 31], [62, 34], [73, 45], [69, 40], [50, 37], [31, 40]], 'fill="' + T + '"'),
    calva: () => '<path d="M36 30C42 24 58 24 64 30" fill="none"/>',
    moño: c => '<circle cx="50" cy="13" r="11" fill="' + c + '"/>' + poli([[27, 48], [29, 28], [50, 19], [71, 28], [73, 48], [62, 35], [38, 35]], 'fill="' + c + '"'),
    corona: c => poli([[27, 40], [24, 14], [37, 26], [50, 8], [63, 26], [76, 14], [73, 40], [50, 33]], 'fill="' + c + '"')
  };
  // Cortes que dan volumen al pelo, al casco y a la capucha
  const MECHA = {
    llama: [[27, 42, 13, 2, -1.9], [36, 32, 16, 2.4, -1.75], [48, 29, 20, 2.6, -1.5], [57, 30, 13, 2.2, -1.2], [66, 34, 15, 2.2, -1.2], [73, 43, 11, 2, -1]],
    ola: [[25, 62, 26, 2.2, -1.35], [33, 34, 20, 2.2, -.7], [46, 25, 22, 2.2, -.1], [62, 30, 16, 2, .35], [76, 48, 16, 2, -1.3]],
    viento: [[34, 36, 26, 2.2, -.45], [46, 30, 34, 2.4, -.36], [58, 30, 32, 2, -.15], [70, 36, 20, 1.8, .02]],
    roca: [[27, 40, 12, 2, -1.7], [41, 32, 12, 2, -1.6], [53, 30, 11, 2, -1.3], [69, 34, 12, 2, -1.1]],
    casco: [[30, 38, 14, 2, -1.2], [36, 40, 18, 2, -1.2], [56, 38, 20, 2, -1.6], [64, 38, 16, 2, -1.75], [71, 40, 11, 2, -1.7]],
    cristal: [[24, 44, 12, 1.8, -2.2], [45, 32, 20, 2, -1.35], [54, 32, 18, 1.8, -1.7], [77, 42, 12, 1.8, -.9]],
    zigzag: [[33, 34, 14, 2, -2.1], [45, 32, 18, 2.2, -1.3], [56, 32, 13, 2, -1.2], [66, 34, 18, 2.2, -.9]],
    capucha: [[17, 92, 34, 2.4, -1.45], [21, 52, 26, 2.4, -1.05], [30, 34, 24, 2, -.75], [58, 12, 18, 2.2, 1], [70, 27, 20, 2.2, 1.1], [80, 50, 28, 2.4, 1.45], [84, 80, 16, 2, 1.35]],
    'moño': [[32, 36, 13, 1.9, -.7], [43, 30, 13, 1.9, -.3], [58, 28, 13, 1.9, .5], [45, 10, 9, 1.6, .2], [46, 15, 9, 1.4, -.1]],
    corona: [[30, 35, 13, 1.8, -1.8], [44, 31, 15, 1.8, -1.2], [56, 30, 15, 1.8, -1.7], [69, 35, 13, 1.8, -1.3]]
  };
  // Nariz según la cabeza y, en cada personaje, ropa y joya propias
  const NARIZ = { angulo: 'M50 45L44 60 48 64 53 63', ancho: 'M49 51C43 58 43 64 48 65 51 66 54 65 55 62', fino: 'M51 44L46 62 51 64', bloque: 'M46 48V60L43 64H54' };
  const TRAJE = {
    solapa: c => poli([[16, 84], [34, 77], [50, 100], [30, 102], [4, 102]], 'fill="' + c + '"') + poli([[84, 84], [66, 77], [50, 100], [70, 102], [96, 102]], 'fill="' + c + '"') + '<path d="M24 88L36 100M76 88L64 100" fill="none"/>',
    ruana: c => poli([[4, 102], [14, 84], [36, 76], [50, 92], [64, 76], [86, 84], [96, 102]], 'fill="' + c + '"') + '<path d="M20 82L30 102M27 79L40 102M80 82L70 102M73 79L60 102" fill="none" stroke="' + P + '" stroke-width="2.6"/>',
    panuelo: c => poli([[28, 80], [50, 88], [72, 80], [75, 90], [54, 97], [60, 104], [40, 104], [46, 97], [25, 90]], 'fill="' + c + '"') + '<path d="M36 86L48 94M64 86L53 94" fill="none"/>',
    escamas: c => [[22, 90], [36, 86], [50, 89], [64, 86], [78, 90], [29, 98], [43, 97], [57, 97], [71, 98]].map(q => '<path d="M' + (q[0] - 7) + ' ' + (q[1] - 4) + 'Q' + (q[0] - 6) + ' ' + (q[1] + 6) + ' ' + q[0] + ' ' + (q[1] + 7) + 'Q' + (q[0] + 6) + ' ' + (q[1] + 6) + ' ' + (q[0] + 7) + ' ' + (q[1] - 4) + 'Z" fill="' + c + '"/>').join(''),
    hombreras: c => poli([[2, 102], [6, 84], [26, 76], [36, 84], [30, 102]], 'fill="' + c + '"') + poli([[98, 102], [94, 84], [74, 76], [64, 84], [70, 102]], 'fill="' + c + '"') + '<path d="M11 88l4-2M20 84l4-2M89 88l-4-2M80 84l-4-2" stroke-width="3.6" stroke-linecap="round" fill="none"/>',
    gola: c => poli([[24, 102], [27, 74], [40, 84], [50, 87], [60, 84], [73, 74], [76, 102]], 'fill="' + c + '"') + '<path d="M50 87V102M35 82L33 102M65 82L67 102" fill="none"/>',
    cadena: c => [[24, 82], [31, 89], [40, 94], [50, 96], [60, 94], [69, 89], [76, 82]].map((q, k) => '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + (k % 2 ? 3.4 : 5.6) + '" ry="' + (k % 2 ? 5 : 3.6) + '" fill="none" stroke="' + T + '" stroke-width="5"/><ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + (k % 2 ? 3.4 : 5.6) + '" ry="' + (k % 2 ? 5 : 3.6) + '" fill="none" stroke="' + c + '" stroke-width="2.2"/>').join(''),
    cuentas: c => [[27, 83], [33, 89], [41, 93], [50, 95], [59, 93], [67, 89], [73, 83]].map((q, k) => k === 3 ? poli([[50, 90], [56, 97], [50, 106], [44, 97]], 'fill="' + P + '"') : '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="' + (k % 2 ? P : c) + '" stroke-width="2.2"/>').join(''),
    cuerda: c => '<path d="M22 84Q50 104 78 84" fill="none" stroke-width="10"/><path d="M22 84Q50 104 78 84" fill="none" stroke="' + c + '" stroke-width="5.4"/><path d="M27 85l4 6M35 89l4 6M44 92l3 6M54 92l3 6M63 90l3 5M71 86l3 5" stroke-width="1.8" fill="none"/>',
    jirones: c => poli([[4, 102], [16, 84], [24, 92], [30, 79], [38, 94], [44, 84], [50, 98], [57, 84], [62, 95], [70, 79], [76, 93], [84, 84], [96, 102]], 'fill="' + c + '"')
  };
  const JOYA = {
    aro: c => '<circle cx="27.5" cy="66" r="4" fill="none" stroke="' + T + '" stroke-width="4.6"/><circle cx="27.5" cy="66" r="4" fill="none" stroke="' + c + '" stroke-width="2"/>',
    gota: c => '<path d="M27.5 61V66" fill="none" stroke-width="2"/><path d="M27.5 64Q23 71 27.5 74 32 71 27.5 64Z" fill="' + c + '" stroke-width="2"/>',
    pluma: c => '<path d="M27 61Q17 68 21 80 29 76 27 61ZM26 64L22 78" fill="' + c + '" stroke-width="2"/>',
    rama: c => '<path d="M27 62V74M27 67L22 64M27 70L32 67" fill="none" stroke-width="4.4" stroke-linecap="round"/><path d="M27 62V74M27 67L22 64M27 70L32 67" fill="none" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round"/>',
    rayo: c => poli([[29, 61], [22, 69], [27, 69], [24, 77], [33, 67], [28, 67]], 'fill="' + c + '" stroke-width="2"')
  };
  // Fondo tallado de cada elemento, detrás de la cabeza
  const AURA = {
    fuego: (r) => Array.from({ length: 26 }, (_, k) => { const a = -3.3 + k * .14; return [50 + 30 * Math.cos(a), 62 + 34 * Math.sin(a), 22 + r() * 26, 2.6, a + (r() - .5) * .2]; }),
    agua: (r) => { const L = []; for (let y = 5; y < 90; y += 7.5) for (let x = -8 + r() * 8; x < 100; x += 19) L.push([x, y + 2 * Math.sin(x / 9 + y), 16, 1.9, .28 * Math.cos(x / 9)]); return L; },
    tierra: (r) => Array.from({ length: 44 }, () => [r() * 100, r() * 90, 6 + r() * 8, 2, .75 + (r() < .5 ? 1.5 : 0)]),
    aire: (r) => Array.from({ length: 20 }, (_, k) => [r() * 60 - 10, 3 + k * 4.6, 26 + r() * 50, 1.7, -.08]),
    rayo: () => Array.from({ length: 17 }, (_, k) => { const a = -3.4 + k * .225; return [50 + 28 * Math.cos(a), 55 + 28 * Math.sin(a), k % 2 ? 60 : 24, k % 2 ? 5 : 2.4, a]; }),
    metal: (r) => Array.from({ length: 22 }, (_, k) => [2 + k * 4.7, r() * 8, 36 + r() * 60, 1.7, 1.57]),
    madera: () => { const L = []; for (let q = 0; q < 7; q++) for (let k = 0; k < 8 + q * 2; k++) { const R = 20 + q * 10, a = k / (8 + q * 2) * 6.283 + q * .3; L.push([24 + R * Math.cos(a), 24 + R * Math.sin(a), R * .5, 1.9, a + 1.8]); } return L; },
    hielo: (r) => { const L = []; for (let k = 0; k < 12; k++) { const x = r() * 100, y = r() * 80, z = 7 + r() * 7; for (let q = 0; q < 3; q++) { const a = q * 1.047 + .5; L.push([x - z * Math.cos(a), y - z * Math.sin(a), z * 2, 1.4, a]); } } return L; },
    orden: () => { const L = []; for (let k = 0; k < 10; k++) L.push([5 + k * 10, 2, 92, 1, 1.57], [2, 5 + k * 10, 96, 1, 0]); return L; },
    caos: (r) => { const L = []; for (let k = 0; k < 46; k++) { const a = k * .5, R = 24 + k * 1.1; L.push([50 + R * Math.cos(a), 48 + R * Math.sin(a), 9 + r() * 8, 2.2, a + 1.9]); } return L; }
  };
  // Cada personaje: [elemento, cabeza, pelo, marca, ropa, joya]
  const GENTE = {
    'Ígnea': ['fuego', 'fino', 'llama', 'cicatriz', 'solapa', 'aro'], 'Brasa': ['fuego', 'ancho', 'capucha', 'pintura', 'ruana', 'nada'], 'Lava': ['fuego', 'bloque', 'calva', 'grietas', 'hombreras', 'nada'],
    'Marea': ['agua', 'angulo', 'ola', 'gotas', 'escamas', 'gota'], 'Ola': ['agua', 'fino', 'moño', 'pintura', 'ruana', 'aro'], 'Céfiro': ['aire', 'fino', 'viento', 'nada', 'panuelo', 'pluma'], 'Ráfaga': ['aire', 'angulo', 'zigzag', 'banda', 'solapa', 'aro'],
    'Bruma': ['aire', 'ancho', 'capucha', 'nada', 'cuerda', 'nada'], 'Niebla': ['aire', 'fino', 'capucha', 'venda', 'panuelo', 'nada'], 'Raíz': ['tierra', 'ancho', 'hojas', 'pintura', 'cuentas', 'rama'], 'Roca': ['tierra', 'bloque', 'roca', 'grietas', 'hombreras', 'nada'], 'Musgo': ['tierra', 'ancho', 'capucha', 'barba', 'cuerda', 'nada'],
    'Centella': ['rayo', 'fino', 'zigzag', 'cicatriz', 'solapa', 'rayo'], 'Trueno': ['rayo', 'bloque', 'zigzag', 'barba', 'hombreras', 'aro'], 'Filo': ['metal', 'angulo', 'casco', 'nada', 'gola', 'nada'], 'Yunque': ['metal', 'bloque', 'casco', 'barba', 'cadena', 'aro'],
    'Savia': ['madera', 'fino', 'hojas', 'gotas', 'cuentas', 'gota'], 'Corteza': ['madera', 'ancho', 'roca', 'barba', 'ruana', 'rama'], 'Escarcha': ['hielo', 'fino', 'cristal', 'pintura', 'gola', 'gota'], 'Témpano': ['hielo', 'bloque', 'cristal', 'grietas', 'cadena', 'nada'],
    'Orden': ['orden', 'angulo', 'corona', 'geometria', 'gola', 'nada'], 'Caos': ['caos', 'angulo', 'llama', 'mitad', 'jirones', 'aro'], 'Nadie': ['caos', 'fino', 'capucha', 'vacio', 'cuerda', 'nada'],
    'El Mazo': ['orden', 'bloque', 'capucha', 'vacio', 'cadena', 'nada']
  };
  const NOMBRES = Object.keys(GENTE).filter(n => ['Orden', 'Caos', 'Nadie', 'El Mazo'].indexOf(n) < 0);
  function ojos(m, c) {
    const L = 'stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round"', b = 'stroke="' + c + '" stroke-width="1.6"';
    if (m === 'alegre') return '<path d="M34 55Q40 47 46 55" fill="none" stroke="' + T + '" stroke-width="3.4" stroke-linecap="round"/><path d="M54 55Q60 47 66 55" fill="none" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/>';
    if (m === 'derrota') return '<path d="M34 51L45 57M45 51L34 57" stroke="' + T + '" stroke-width="3" stroke-linecap="round"/><path d="M55 57L66 51M55 51L66 57" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    if (m === 'furia') return poli([[33, 48], [47, 55], [44, 59], [35, 56]], 'fill="' + P + '" ' + L) + '<path d="M31 43L48 51" stroke="' + T + '" stroke-width="4.5"/><circle cx="41" cy="55" r="1.8" fill="' + T + '"/>' + poli([[67, 48], [53, 55], [56, 59], [65, 56]], 'fill="' + c + '" ' + b);
    if (m === 'pensar') return poli([[33, 52], [47, 52], [45, 57], [35, 57]], 'fill="' + P + '" ' + L) + '<circle cx="43" cy="54" r="2.2" fill="' + T + '"/><path d="M32 47L47 45" stroke="' + T + '" stroke-width="3.4"/>' + poli([[53, 52], [67, 52], [65, 57], [55, 57]], 'fill="' + c + '" ' + b) + '<circle cx="63" cy="54" r="2" fill="' + T + '"/>';
    return poli([[33, 53], [40, 50], [47, 54], [40, 58]], 'fill="' + P + '" ' + L) + '<circle cx="40.5" cy="54" r="2.2" fill="' + T + '"/><path d="M32 47L46 48" stroke="' + T + '" stroke-width="3.4"/>' + poli([[67, 53], [60, 50], [53, 54], [60, 58]], 'fill="' + c + '" ' + b);
  }
  const BOCA = { calma: 'M42 71H57', alegre: 'M39 68Q50 79 61 68Z', furia: 'M40 74L45 69 50 73 55 69 61 74', pensar: 'M44 72L56 69', derrota: 'M41 75Q50 67 59 75' };
  // Cada rostro se dibuja una vez por ánimo: la mesa los repite en cada jugada
  const caras = new Map();
  function cara(nombre, animo, cls) {
    const k = nombre + '|' + animo + '|' + (cls || ''); let s = caras.get(k);
    if (!s) { if (caras.size > 300) caras.clear(); caras.set(k, s = dibujarCara(nombre, animo, cls)); }
    return s;
  }
  function dibujarCara(nombre, animo, cls) {
    const g = GENTE[nombre] || GENTE[NOMBRES[Math.abs([...String(nombre || 'x')].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7)) % NOMBRES.length]];
    const [e, cab, pelo, marca, traje, joya] = g, r = azar([...nombre || 'x'].reduce((a, x) => a + x.charCodeAt(0), 5)), c = COL[e], m = BOCA[animo] ? animo : 'calma', H = CABEZA[cab], claro = e === 'orden' ? T : c;
    const oscuro = pelo !== 'capucha' ? c : marca === 'vacio' ? '#3a2c5a' : e === 'aire' ? '#7f939c' : c;
    let s = '<rect width="100" height="100" fill="' + (e === 'orden' ? '#cfc4a4' : c) + '"/><path d="M0 0H100V40L0 88Z" fill="' + T + '" opacity=".16"/>' + cortes(AURA[e](r), T, .5);
    s += '<g stroke="' + T + '" stroke-width="3" stroke-linejoin="round">' + poli([[4, 102], [16, 84], [40, 78], [60, 78], [84, 84], [96, 102]], 'fill="' + T + '"') + poli([[41, 70], [59, 70], [60, 86], [50, 92], [40, 86]], 'fill="' + P + '"') + TRAJE[traje](e === 'orden' ? '#c9a23a' : c);
    if (pelo !== 'capucha' && pelo !== 'casco') s += poli([[33, 48], [25, 47], [24, 55], [28, 62], [34, 62]], 'fill="' + P + '" stroke-width="2.4"') + (JOYA[joya] ? JOYA[joya](claro) : '');
    s += poli(H, 'fill="' + (marca === 'vacio' ? T : P) + '"');
    // media cara en sombra
    const der = H.filter(p => p[0] >= 50);
    s += poli([[52, H === CABEZA.bloque ? 34 : 28]].concat(der.filter(p => p[0] > 50 || p[1] > 60), [[50, 78], [54, 68], [49, 60], [55, 50], [50, 42]]), 'fill="' + T + '"');
    // la sombra se talla: cortes que entran desde la luz y una mejilla rayada
    if (marca !== 'vacio') s += cortes([[50, 43, 13], [52.5, 47, 9], [51, 61, 12], [49, 64.5, 15], [51, 68, 12], [51, 75, 9], [50, 78.5, 8]].map(q => [q[0], q[1], q[2] + r() * 4, 1.7, .05 + r() * .12]), P) + cortes([[33, 63, 6], [34, 66, 7], [36, 69, 6], [44, 86, 8], [45, 89, 7]].map(q => [q[0], q[1], q[2] + r() * 2, 1.1, .5]), T);
    if (marca === 'barba') s += poli([[30, 62], [40, 66], [50, 63], [60, 66], [71, 62], [66, 84], [50, 97], [34, 84]], 'fill="' + oscuro + '"');
    s += (PELO[pelo] || PELO.calva)(oscuro) + '</g>';
    if (MECHA[pelo]) s += cortes(MECHA[pelo], T, .75);
    if (marca === 'vacio') s += '<circle cx="42" cy="54" r="3.4" fill="' + P + '"/><circle cx="59" cy="54" r="3.4" fill="' + c + '"/>';
    else {
      s += ojos(m, claro);
      s += '<path d="' + NARIZ[cab] + '" fill="none" stroke="' + T + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="' + BOCA[m] + '" fill="' + (m === 'alegre' ? T : 'none') + '" stroke="' + (marca === 'barba' ? P : T) + '" stroke-width="3" stroke-linejoin="round"/><path d="M51 71H57" stroke="' + (m === 'calma' ? claro : 'none') + '" stroke-width="2.4"/>';
    }
    if (marca === 'cicatriz') s += '<path d="M35 42L44 66M36 52l6-2M39 60l6-2" stroke="' + claro + '" stroke-width="2.2" fill="none"/>';
    if (marca === 'pintura') s += '<path d="M31 62L42 64M32 67L41 68" stroke="' + claro + '" stroke-width="3.2"/>';
    if (marca === 'grietas') s += '<path d="M36 36L41 44 37 48M33 66L40 70" stroke="' + claro + '" stroke-width="2.4" fill="none"/>';
    if (marca === 'gotas') s += '<path d="M36 62q-3 5 0 7q4-2 0-7z M42 65q-3 5 0 7q4-2 0-7z" fill="' + claro + '"/>';
    if (marca === 'banda') s += '<path d="M29 41L71 41L71 46L29 46Z" fill="' + claro + '" stroke="' + T + '" stroke-width="2"/>';
    if (marca === 'venda') s += '<path d="M50 48L30 46V60L50 60Z" fill="' + P + '" stroke="' + T + '" stroke-width="2.4"/><path d="M32 50L49 58M32 56L46 48" stroke="' + T + '" stroke-width="1.6"/>';
    if (marca === 'geometria') s += '<path d="M38 38L50 44 62 38M50 44V28" stroke="' + T + '" stroke-width="2.4" fill="none"/><circle cx="50" cy="38" r="4" fill="#c9a23a" stroke="' + T + '" stroke-width="2"/>';
    if (marca === 'mitad') s += '<circle cx="60" cy="54" r="5" fill="' + P + '"/><circle cx="60" cy="54" r="2" fill="' + T + '"/><circle cx="40" cy="54" r="5" fill="' + T + '"/>';
    return '<svg class="cara ' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + s + '</svg>';
  }
  const colorDe = nombre => COL[(GENTE[nombre] || [])[0]] || null;

  // ====================================================================== ONOMATOPEYAS
  const VOZ = { fuego: '¡FUUSH!', agua: '¡SPLASH!', tierra: '¡BROOM!', aire: '¡SWOOSH!', rayo: '¡KRAK!', metal: '¡CLANG!', madera: '¡CROC!', hielo: '¡CRISS!', caos: '¡CAOS!' };
  function estallido(n, r1, r2, sem) { const r = azar(sem), p = []; for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * 6.2832, q = (k % 2 ? r2 : r1) * (.82 + r() * .3); p.push([100 + q * Math.cos(a), 60 + q * .62 * Math.sin(a)]); } return p; }
  const FORMAS = {
    estallido: (c, s) => poli(estallido(13, 96, 62, s), 'fill="' + T + '" transform="translate(5 6)"') + poli(estallido(13, 96, 62, s), 'fill="' + P + '" stroke="' + T + '" stroke-width="4"') + poli(estallido(13, 78, 52, s), 'fill="' + c + '"'),
    brocha: (c, s) => '<path d="M6 74L18 40 40 46 52 26 96 34 120 20 176 30 170 44 196 50 178 66 190 82 140 84 120 98 70 88 40 98 34 82Z" fill="' + T + '"/><path d="M18 70L30 46 92 40 168 36 176 58 164 76 90 82 38 86Z" fill="' + c + '"/>',
    aguja: (c, s) => { let h = ''; const r = azar(s); for (let k = 0; k < 26; k++) { const a = k / 26 * 6.2832, l = 62 + r() * 44; h += poli([[100 + 34 * Math.cos(a - .05), 60 + 20 * Math.sin(a - .05)], [100 + l * Math.cos(a), 60 + l * .6 * Math.sin(a)], [100 + 34 * Math.cos(a + .05), 60 + 20 * Math.sin(a + .05)]], 'fill="' + (k % 3 ? T : c) + '"'); } return h + '<ellipse cx="100" cy="60" rx="70" ry="32" fill="' + c + '" stroke="' + T + '" stroke-width="4"/>'; },
    salpicadura: (c, s) => { const r = azar(s); let h = '<path d="M30 60C30 30 60 34 74 24 96 10 120 22 132 28 160 24 178 40 172 58 184 78 156 94 134 88 112 106 84 98 70 92 44 98 26 82 30 60Z" fill="' + c + '" stroke="' + T + '" stroke-width="4"/>'; for (let k = 0; k < 11; k++) { const a = r() * 6.28, l = 84 + r() * 18; h += '<circle cx="' + f(100 + l * Math.cos(a)) + '" cy="' + f(60 + l * .55 * Math.sin(a)) + '" r="' + f(2 + r() * 6) + '" fill="' + c + '" stroke="' + T + '" stroke-width="2.4"/>'; } return h; },
    grieta: (c, s) => poli([[10, 54], [40, 30], [58, 44], [80, 12], [104, 34], [136, 8], [146, 36], [190, 30], [166, 58], [194, 80], [150, 82], [140, 110], [112, 88], [84, 112], [70, 86], [30, 96], [40, 70]], 'fill="' + c + '" stroke="' + T + '" stroke-width="5"'),
    anillos: (c) => '<g fill="none" stroke="' + T + '"><ellipse cx="100" cy="60" rx="96" ry="54" stroke-width="3"/><ellipse cx="100" cy="60" rx="86" ry="46" stroke-width="7"/></g><ellipse cx="100" cy="60" rx="76" ry="38" fill="' + c + '" stroke="' + T + '" stroke-width="4"/>',
    sello: (c) => '<path d="M22 24H178V96H22Z" transform="rotate(-4 100 60)" fill="' + P + '" stroke="' + c + '" stroke-width="9"/><path d="M32 34H168V86H32Z" transform="rotate(-4 100 60)" fill="none" stroke="' + T + '" stroke-width="2.4"/>',
    velo: (c) => '<path d="M0 78C40 30 70 90 110 44 140 14 170 50 200 34V80C160 100 150 70 110 92 70 116 40 80 0 104Z" fill="' + T + '"/><path d="M8 72C46 34 74 86 112 42 140 18 168 46 194 36V70C158 88 146 62 110 84 72 104 42 72 8 92Z" fill="' + c + '"/>'
  };
  function golpe(texto, color, forma, sem) {
    const n = Math.max(4, texto.length), t = Math.min(46, 235 / n);
    return '<svg class="golpe" viewBox="-6 -6 212 132" aria-hidden="true">' + (FORMAS[forma] || FORMAS.estallido)(color, sem || 7) + '<text x="100" y="' + f(60 + t * .36) + '" text-anchor="middle" font-family="Titulos,Impact,Arial Narrow,sans-serif" font-weight="700" font-size="' + f(t) + '" fill="' + P + '" stroke="' + T + '" stroke-width="7" stroke-linejoin="round" paint-order="stroke" transform="rotate(-5 100 60)">' + texto + '</text></svg>';
  }

  // ====================================================================== LOGOTIPO (3.0)
  // Un Tao roto a brochazos: el agujero negro y el blanco se muerden, y las ocho esquirlas son los elementos.
  function logoSVG(sinFondo) {
    const C = ['fuego', 'rayo', 'tierra', 'hielo', 'agua', 'metal', 'madera', 'aire'], r = azar(12);
    let s = sinFondo ? '' : '<circle cx="50" cy="50" r="49" fill="' + P + '"/>';
    C.forEach((e, k) => { const a = k / 8 * 6.2832 - 1.5708, w = .30, R1 = 38.5, R2 = 47.5 + (k % 2) * 1.6; s += poli([[50 + R1 * Math.cos(a - w), 50 + R1 * Math.sin(a - w)], [50 + R2 * Math.cos(a - w * .8), 50 + R2 * Math.sin(a - w * .8)], [50 + (R2 + 1) * Math.cos(a + w * .3), 50 + (R2 + 1) * Math.sin(a + w * .3)], [50 + (R1 + 2) * Math.cos(a + w), 50 + (R1 + 2) * Math.sin(a + w)]], 'fill="' + COL[e] + '" stroke="' + T + '" stroke-width="2" stroke-linejoin="round"'); });
    s += '<circle cx="50" cy="50" r="35" fill="' + P + '" stroke="' + T + '" stroke-width="3"/>';
    s += '<path d="M50 15.5C70 16 84.5 31 84.5 50 84.5 69 70 84 51 84.5L46 80 52 76 44 71 51 66 47 60C40 58 34 52 35 44 36 37 42 33 47 32L44 27 52 23Z" fill="' + T + '"/>';
    s += '<circle cx="57" cy="35" r="7.5" fill="' + P + '"/><circle cx="57" cy="35" r="3" fill="' + T + '"/><circle cx="40" cy="65" r="8" fill="' + T + '"/><circle cx="40" cy="65" r="3.2" fill="' + P + '"/>';
    s += '<path d="M66 60l9 5M64 66l8 5M61 72l6 4" stroke="' + P + '" stroke-width="1.8" stroke-linecap="round"/><path d="M24 38l8-5M22 45l7-3M22 52l6-1" stroke="' + T + '" stroke-width="1.8" stroke-linecap="round"/>';
    return s;
  }
  const logo = cls => '<svg class="logo ' + (cls || '') + '" viewBox="0 0 100 100" role="img" aria-label="Logo Nexus Caos">' + logoSVG() + '</svg>';
  // Rótulo dibujado a cincel: cada letra es un polígono propio (no usa fuentes)
  const LETRA = {
    N: ['M0 60L2 0 14 1 27 34 26 0 38 2 37 60 25 59 12 27 13 61Z', 40], E: ['M0 1L30 0 29 13 13 14 13 24 26 23 25 36 13 36 13 47 31 46 30 60 1 59Z', 33],
    X: ['M0 1L14 0 21 18 29 0 42 1 28 29 43 60 29 60 20 41 12 60 -1 59 13 29Z', 44], U: ['M0 0L13 1 13 42 19 48 25 42 25 1 38 0 38 46 27 60 10 61 0 48Z', 41],
    S: ['M33 4L30 17 18 13 13 17 32 30 36 44 25 60 9 61 -1 55 3 42 15 48 22 44 3 32 0 17 11 1 23 -1Z', 38], C: ['M35 6L31 19 20 13 13 20 13 41 20 48 32 42 36 54 24 62 9 60 0 47 1 15 11 1 25 0Z', 38],
    A: ['M12 0L28 1 42 60 28 59 26 47 14 47 11 61 -2 60ZM19 18L16 35 24 35Z', 43], O: ['M12 0L29 1 40 14 39 47 28 60 11 61 0 46 1 13ZM17 14L13 20 13 41 18 47 24 46 27 40 27 19 23 13Z', 43]
  };
  function palabra(t, c, y, x0) { let x = x0 || 0, s = ''; [...t].forEach((l, k) => { const L = LETRA[l]; s += '<path transform="translate(' + x + ' ' + (y + (k % 2 ? 1.5 : -1)) + ') rotate(' + ((k * 37 % 5) - 2) + ' 20 30)" d="' + L[0] + '" fill="' + c + '" fill-rule="evenodd"/>'; x += L[1] + 3; }); return { s, w: x }; }
  const rotuloLetras = () => palabra('NEXUS', P, 6).s + palabra('CAOS', '#c42222', 74, 16).s;
  function rotulo(cls) {
    const t = rotuloLetras(), r = azar(41), M = [];
    for (let k = 0; k < 46; k++) { const y = k < 24 ? 8 + r() * 56 : 76 + r() * 56; M.push([-2 + r() * 200, y, 7 + r() * 13, 1.5 + r(), -.5 + r() * .5]); }
    return '<svg class="rotulo ' + (cls || '') + '" viewBox="-10 -4 226 152" role="img" aria-label="Nexus Caos"><g stroke="' + T + '" stroke-width="13" stroke-linejoin="round" fill="' + T + '">' + t + '</g><g transform="translate(4 5)" fill="' + T + '">' + t.replace(/fill="#[0-9a-f]+"/g, 'fill="' + T + '"') + '</g><g stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round">' + t + '</g><g clip-path="url(#nx-rotulo)">' + cortes(M, T, .8) + '</g>' + cortes([[176, 84, 34, 5, -.2], [178, 98, 28, 4.4, -.1], [176, 112, 32, 4.4, .08], [179, 125, 24, 4, .24]], '#c42222') + '</svg>';
  }
  // Las tramas también son cortes de gubia, no puntos ni líneas de imprenta
  const DEFS = '<pattern id="nx-puntos" width="34" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">' + cortes([[1, 5, 20, 3, 0], [17, 14, 16, 2.4, .06]], T, .42) + '</pattern>' +
    '<pattern id="nx-puntos2" width="11" height="5.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">' + cortes([[.3, 1.4, 6.4, 1, 0], [5.4, 4, 5.2, .8, .08]], T, .5) + '</pattern>' +
    '<pattern id="nx-trama" width="30" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">' + cortes([[0, 4, 27, 3.4, 0], [13, 11.5, 16, 2.6, .05]], T) + '</pattern>' +
    '<clipPath id="nx-rotulo">' + rotuloLetras() + '</clipPath>';
  const Comic = { T, P, COL, DEFS, cortes, mano, AURA, LUGARES, ELEM_LUGAR, MODO_LUGAR, GENTE, NOMBRES, VOZ, FORMAS, lugar, cara, colorDe, golpe, logo, logoSVG, rotulo, poli, azar, estallido };
  raiz.Comic = Comic;
  if (typeof module !== 'undefined' && module.exports) module.exports = Comic;
})(typeof window !== 'undefined' ? window : globalThis);
