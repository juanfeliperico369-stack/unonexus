/* NEXUS CAOS — Luz (4.0): el motor gráfico del fondo y de la mesa. WebGL 2, sin librerías ni archivos.
 * Las láminas siguen siendo las de comic.js: aquí se separan en capas con profundidad, se les saca relieve y se iluminan.
 * Orden de cada cuadro: componer capas → iluminar → mesa y piezas 3D → partículas y estela → revelar (resplandor, ACES…).
 * Si el equipo no puede, baja de calidad solo, y al final deja el fondo de siempre (escena.js). Los programas: luz.glsl.js.
 * Luz.iniciar(caja) · poner(lugar) · clima(conf) · golpe(x, y, color, fuerza) · estela(x, y, color) · caos(ms) · nivel */
(function (raiz) {
  'use strict';
  const C = raiz.Comic, G = raiz.LuzGLSL, T = C.T;
  // Cada lugar: a, b tintes del cielo · agua: altura de la línea (0–1000) · astro: de dónde nace la luz · em: colores que brillan solos
  // hoja: colores que dejan pasar luz · sol, amb: cuánta luz del día recibe · pieza: geometría que flota junto a la mesa
  const OCHO = ['#c42222', '#257ca2', '#308936', '#a7b7bb', '#f0c419', '#8d7bc4', '#b8793a', '#5fd0d8'];
  const L = {
    nexo: { a: '#3a2338', b: '#5a3350', astro: [500, 330], sol: .85, amb: .95, em: [['#a7343a', .5]], rayos: .5, niebla: .6, nubes: .5, pieza: 'roca', col: OCHO, mat: [.55, 0, 0, 1], brillo: 1 },
    jardin: { a: '#a9c9c0', b: '#f0e6c4', agua: 590, astro: [640, 300], sol: 0.8, amb: 1, hoja: [['#d8493c', 1], ['#b93a32', 1]], rayos: .34, niebla: .5, nubes: .62, pieza: 'hoja', col: ['#e0563f', '#c42222', '#e88a4a'], mat: [.6, 0, 1, 0] },
    fogata: { a: '#17304f', b: '#2c4d72', astro: [790, 190], sol: .5, amb: .85, em: [['#c42222', .75], ['#eaa23c', 1], ['#c9632b', .55]], rayos: .3, niebla: .55, nubes: .45, pieza: 'roca', col: ['#5b5450', '#4a4340'], mat: [.85, 0, 0, 1.4], brasa: '#eb7a2b' },
    faro: { a: '#4a6473', b: '#6d8894', agua: 330, astro: [600, 300], sol: .8, amb: .95, em: [['#f2dfa0', .8]], rayos: .55, niebla: .8, nubes: .85, pieza: 'gota', col: ['#5fa9c4', '#9fd0e2'], mat: [.06, 0, .8, 0] },
    taller: { a: '#7a4b2a', b: '#7a4b2a', cielo: 0, astro: [500, 300], sol: .95, amb: .85, em: [['#e6b45a', .28]], rayos: .6, niebla: .35, nubes: .5, pieza: 'engrane', col: ['#c98f45', '#b8793a', '#d9b777'], mat: [.32, 1, 0, 0] },
    tormenta: { a: '#4b3a72', b: '#6a52a0', astro: [760, 380], sol: .6, amb: .9, em: [['#f0c419', 1], ['#e2662c', 1]], rayos: .42, niebla: .7, nubes: .95, pieza: 'cristal', col: ['#f0c419', '#8d7bc4', '#b9aede'], mat: [.16, 0, .7, .5], brasa: '#f0c419' },
    volcan: { a: '#8c2f23', b: '#c4552e', astro: [500, 330], sol: .7, amb: .8, em: [['#eb7a2b', 1], ['#eaa23c', 1]], rayos: .5, niebla: .7, nubes: .7, pieza: 'roca', col: ['#3a2320', '#4a2a22'], mat: [.8, 0, 0, 2], brasa: '#eb5a1b' },
    monte: { a: '#c9b27a', b: '#f0dfae', astro: [300, 260], sol: 0.88, amb: .95, hoja: [['#7b8f56', .4], ['#4a6b3a', .4]], rayos: .4, niebla: .7, nubes: .6, pieza: 'roca', col: ['#6d8a4a', '#8b7f6a', '#4a6b3a'], mat: [.9, 0, .2, 0] },
    mar: { a: '#1d5470', b: '#3d8cab', agua: 440, astro: [500, 330], sol: .8, amb: .95, rayos: .45, niebla: .6, nubes: .55, pieza: 'gota', col: ['#3d8cab', '#9fd0e2'], mat: [.05, 0, .9, 0] },
    aire: { a: '#8fb6c6', b: '#e6e2c8', astro: [700, 200], sol: 0.78, amb: 1, hoja: [['#e4ead9', .5]], rayos: .3, niebla: .75, nubes: .9, pieza: 'roca', col: ['#5b7078', '#8ea3a9'], mat: [.8, 0, 0, 0] },
    bosque: { a: '#a8824f', b: '#f0dfae', astro: [560, 330], sol: 0.95, amb: .8, hoja: [['#7a9a2e', 1]], em: [['#e2a03a', .8]], rayos: .85, niebla: .7, nubes: .5, pieza: 'hoja', col: ['#7a9a2e', '#b8793a', '#e6b45a'], mat: [.6, 0, 1, 0] },
    engranes: { a: '#6f6296', b: '#9b8cc9', astro: [500, 330], sol: .9, amb: .95, em: [['#f0c419', 1]], rayos: .4, niebla: .5, nubes: .6, pieza: 'engrane', col: ['#8d7bc4', '#b9a9e6', '#c9a23a'], mat: [.22, 1, 0, 0] },
    glaciar: { a: '#5cbcc8', b: '#d4efe8', agua: 215, astro: [780, 190], sol: 0.78, amb: 1, hoja: [['#eefaf7', .55], ['#3aa3ae', .9]], rayos: .3, niebla: .55, nubes: .5, pieza: 'cristal', col: ['#bfe9e6', '#5fd0d8', '#eefaf7'], mat: [.12, 0, 1, 0] },
    orden: { a: '#e9e2cc', b: '#e9e2cc', cielo: 0, astro: [500, 380], sol: 0.72, amb: .95, rayos: .15, niebla: .15, nubes: .3, pieza: 'cubo', col: ['#e4ead9', '#d9cfae', '#1c1230'], mat: [.3, 0, .2, 0] },
    caos: { a: '#1c1230', b: '#3a2338', cielo: 0, astro: [500, 440], sol: 1, amb: .95, em: [['#f0c419', .5], ['#c42222', .4]], rayos: .7, niebla: .3, nubes: .5, pieza: 'cristal', col: OCHO, mat: [.18, .1, .6, .2], brillo: 1 }
  };
  // Material de cada tapete: rugosidad, metal, subsuperficie, brasa · color de la piedra de la mesa
  const MESA = {
    piedra: [[.42, 0, 0, 0], '#4a4246'], volcan: [[.7, 0, 0, 1.6], '#3a1f1a', '#eb7a2b'], pradera: [[.9, 0, .5, 0], '#5a4a30'], marea: [[.1, 0, .5, 0], '#2f6f8d', 0, 1], nubes: [[.95, 0, .8, 0], '#a7b7bb'],
    anillos: [[.45, 0, .1, 0], '#5a3a22'], yunque: [[.24, 1, 0, 0], '#4a4070'], escarcha: [[.14, 0, .9, 0], '#7fc4c8', 0, .5], tormenta: [[.3, .3, 0, 1.2], '#3a3060', '#f0c419'], compas: [[.6, 0, .3, 0], '#8b7a56'], nexo: [[.26, .3, 0, .5], '#2a1d40', '#c42222']
  };
  const rgb = h => [1, 3, 5].map(k => parseInt(h.substr(k, 2), 16) / 255), mezcla = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t), lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  let gl = null, lz = null, caja = null, hdr = false, P = {}, nivel = 0, W = 0, H = 0, ruido = null, G0 = null, Lu = [], cual = 0, pano = [], mallas = {}, vacio = null;
  let lugar = '', capas = [], pedido = 0, listo = false, brillo = 0, t0 = 0, antes = 0, activo = false, espera = 0, lento = 0, horaPano = -9, mz = 1, mesa = null, tapete = null, cajas = [], centro = null, revisado = 0;
  let conf = null, dest = [0, 0, 0], destC = [1, 1, 1], mov = [0, 0], radial = 0, hasta = 0, hilo = [], hiloC = [1, 1, 1], cam = [0, 0], dedo = [0, 0], calmo = 0, alCaer = null;
  const quieto = () => document.body.classList.contains('quieto');
  const NIV = { 3: { d: 1.5, som: 12, nub: 12, part: 90, ms: 32, pano: [512, 256] }, 2: { d: 1, som: 9, nub: 9, part: 60, ms: 33, pano: [384, 192] }, 1: { d: .66, som: 6, nub: 6, part: 34, ms: 48, pano: [256, 128] } };

  // ---------- WebGL ----------
  function programa(v, f) {
    const p = gl.createProgram(), cab = hdr ? '#define HDR\n' : '';
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s.replace('#version 300 es\n', '#version 300 es\n' + cab)); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    ['aP', 'aN'].forEach((n, k) => gl.bindAttribLocation(p, k, n)); gl.bindAttribLocation(p, 0, 'aE'); gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let k = 0; k < n; k++) { const a = gl.getActiveUniform(p, k), id = a.name.replace('[0]', ''); u[id] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
    return { p, u };
  }
  // Pone todos los valores de un programa de una vez; las texturas van como { t: textura }
  function usar(q, v) {
    gl.useProgram(q.p); let s = 0;
    for (const k in q.u) {
      const u = q.u[k], x = k === 'uRuido' ? { t: ruido } : v[k]; if (x === undefined) continue;
      if (x && x.t) { gl.activeTexture(gl.TEXTURE0 + s); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(u.l, s++); }
      else if (u.t === gl.FLOAT) gl.uniform1f(u.l, x); else if (u.t === gl.INT) gl.uniform1i(u.l, x); else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, x); else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, x); else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, x); else gl.uniformMatrix3fv(u.l, false, x);
    }
  }
  function textura(w, h, f, mip, rep) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const n = mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1; gl.texStorage2D(gl.TEXTURE_2D, n, f, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t;
  }
  function destino(w, h, fs, mip, fondo, rep) {
    const o = { w, h, f: gl.createFramebuffer(), t: fs.map(f => textura(w, h, f, mip, rep)) }; gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
    o.t.forEach((t, k) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(o.t.map((_, k) => gl.COLOR_ATTACHMENT0 + k));
    if (fondo) { o.r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o.r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, o.r); }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo'); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return o;
  }
  const soltar = o => { if (!o) return; o.t.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(o.f); if (o.r) gl.deleteRenderbuffer(o.r); };
  const mips = t => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); };
  const pleno = () => { gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  // ---------- geometría procedural ----------
  const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return a.map(x => x / l); };
  const azar = n => { let x = (n * 9301 + 49297) % 233280; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
  function malla(caras, suaveN) { // caras: triángulos de puntos; suaveN: normal por punto o por cara
    const d = []; caras.forEach(c => { const n = uni(cruz(res(c[1], c[0]), res(c[2], c[0]))); c.forEach(p => { const m = suaveN ? suaveN(p, n) : n; d.push(p[0], p[1], p[2], m[0], m[1], m[2]); }); });
    const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindVertexArray(null); return { v, b, n: d.length / 6 };
  }
  const convexa = (c) => { const m = c.reduce((s, t) => s.map((x, k) => x + t[0][k] / c.length), [0, 0, 0]); return c.map(t => { const n = cruz(res(t[1], t[0]), res(t[2], t[0])), d = res(t[0], m); return n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0 ? [t[0], t[2], t[1]] : t; }); };
  function esfera(sub, deforma) {
    const f = (1 + Math.sqrt(5)) / 2, v = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]].map(uni);
    let c = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(t => t.map(k => v[k]));
    for (let k = 0; k < sub; k++) c = c.flatMap(([a, b, d]) => { const m = (p, q) => uni([p[0] + q[0], p[1] + q[1], p[2] + q[2]]), x = m(a, b), y = m(b, d), z = m(d, a); return [[a, x, z], [x, b, y], [z, y, d], [x, y, z]]; });
    return deforma ? c.map(t => t.map(deforma)) : c;
  }
  const FORMA = {
    roca: s => { const r = azar(s * 7 + 3), g = Array.from({ length: 9 }, () => [uni([r() - .5, r() - .5, r() - .5]), .62 + r() * .3]); return malla(esfera(2, p => { let k = 1; g.forEach(([n, d]) => { const x = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]; if (x > d) k = Math.min(k, d / x); }); return [p[0] * k, p[1] * k * 1.15, p[2] * k]; })); },
    gota: () => malla(esfera(3), p => p),
    cristal: s => { const r = azar(s * 5 + 1), n = 6, c = [], A = [], B = []; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, q = .42 + r() * .12; A.push([Math.cos(a) * q, .5 + r() * .12, Math.sin(a) * q]); B.push([Math.cos(a) * q * .92, -.55 - r() * .1, Math.sin(a) * q * .92]); } for (let k = 0; k < n; k++) { const j = (k + 1) % n; c.push([A[k], A[j], B[k]], [A[j], B[j], B[k]], [A[k], A[j], [.06, 1.25, 0]], [B[k], B[j], [0, -1.05, .05]]); } return malla(convexa(c)); },
    engrane: s => { const n = 9 + s % 3 * 2, c = [], h = .2, o = [], pi = []; for (let k = 0; k < n * 4; k++) { const a = k / (n * 4) * 6.2832, q = k % 4 < 2 ? 1 : .78; o.push([Math.cos(a) * q, Math.sin(a) * q]); pi.push([Math.cos(a) * .36, Math.sin(a) * .36]); } const N = o.length; for (let k = 0; k < N; k++) { const j = (k + 1) % N, a = o[k], b = o[j], d = pi[k], e = pi[j], z = (p, t) => [p[0], p[1], t]; c.push([z(a, h), z(b, h), z(d, h)], [z(b, h), z(e, h), z(d, h)], [z(b, -h), z(a, -h), z(d, -h)], [z(e, -h), z(b, -h), z(d, -h)], [z(a, -h), z(b, -h), z(a, h)], [z(b, -h), z(b, h), z(a, h)], [z(e, -h), z(d, -h), z(e, h)], [z(d, -h), z(d, h), z(e, h)]); } return malla(c); },
    hoja: () => { const c = [], n = 8, pt = (u, l) => { const w = Math.sin(u * 3.1416) ** .8 * .5 * (1 - u * .25); return [u * 2 - 1, .28 * Math.sin(u * 3) + Math.abs(l) * .16, l * w]; }; for (let k = 0; k < n; k++) [-1, 1].forEach(l => { const a = pt(k / n, 0), b = pt((k + 1) / n, 0), d = pt(k / n, l), e = pt((k + 1) / n, l), q = [[a, b, d], [b, e, d]]; q.forEach(t => { c.push(l > 0 ? [t[0], t[2], t[1]] : t, l > 0 ? t : [t[0], t[2], t[1]]); }); }); return malla(c); },
    cubo: s => { const e = s % 2 ? .72 : .8, v = [-1, 1], c = []; if (s % 3 === 2) { const p = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]; return malla(convexa([[p[0], p[1], p[2]], [p[0], p[1], p[3]], [p[0], p[2], p[3]], [p[1], p[2], p[3]]])); } for (let k = 0; k < 3; k++) v.forEach(z => { const f = (a, b) => { const q = [0, 0, 0]; q[k] = z * e; q[(k + 1) % 3] = a * e; q[(k + 2) % 3] = b * e; return q; }; c.push([f(-1, -1), f(1, -1), f(1, 1)], [f(-1, -1), f(1, 1), f(-1, 1)]); }); return malla(convexa(c)); }
  };
  // La mesa: una losa con el contorno a mano del tapete, canto biselado y roca por debajo
  function losa() {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('d', 'M18 122C10 58 92 14 204 12 318 10 396 60 390 120 386 186 300 220 196 219 96 218 26 184 18 122Z');
    const n = 72, l = s.getTotalLength(), r = azar(8), q = Array.from({ length: n }, (_, k) => { const p = s.getPointAtLength(l * k / n); return [(p.x - 204) / 204, (p.y - 116) / 204 / .5686]; }), ruidoB = q.map(() => r());
    const anillo = (k, y, v) => q.map((p, i) => { const e = k * (1 + (v || 0) * (ruidoB[i] - .5)); return [p[0] * e, y * (1 + (v || 0) * (ruidoB[(i * 7) % n] - .5)), p[1] * e]; }), A = [], B = [], R = [anillo(.955, 0), anillo(1, -.028), anillo(1.005, -.1), anillo(.93, -.17, .1), anillo(.72, -.3, .22), anillo(.4, -.44, .34), anillo(.08, -.56, .5)];
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; A.push([[0, 0, 0], R[0][j], R[0][k]]); for (let i = 0; i < R.length - 1; i++) B.push([R[i][k], R[i][j], R[i + 1][k]], [R[i][j], R[i + 1][j], R[i + 1][k]]); }
    const cor = c => { const n0 = cruz(res(c[1], c[0]), res(c[2], c[0])), m = [c[0][0], .5, c[0][2]]; return n0[0] * m[0] + n0[1] * m[1] + n0[2] * m[2] < 0 ? [c[0], c[2], c[1]] : c; };
    return { top: malla(A.map(c => cor(c))), lado: malla(B.map(c => { const m = uni(cruz(res(c[1], c[0]), res(c[2], c[0]))), d = [c[0][0] + c[1][0] + c[2][0], 0, c[0][2] + c[1][2] + c[2][2]]; return m[0] * d[0] + m[2] * d[2] < 0 ? [c[0], c[2], c[1]] : c; })) };
  }

  // ---------- las láminas ----------
  const SVG = (reg, w, h, dentro) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + reg.join(' ') + '" preserveAspectRatio="none"><defs>' + C.DEFS + '</defs>' + dentro + '</svg>';
  const pintar = (reg, w, h, dentro) => new Promise((si, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); si(c); }; i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(SVG(reg, w, h, dentro)); });
  const gris = (s, d) => { const g = '#' + Math.round(d * 255).toString(16).padStart(2, '0').repeat(3); return s.replace(/(fill|stroke)="(#[0-9a-fA-F]+|url\([^)]*\))"/g, '$1="' + g + '"').replace(/ opacity="[^"]*"/g, ''); };
  function subir(c, w, h) { const t = textura(w, h, gl.RGBA8, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); return t; }
  async function capa(reg, w, h, color, alto, fuerza) {
    const [a, b] = await Promise.all([pintar(reg, w, h, color), pintar(reg, w, h, alto)]); if (!gl || gl.isContextLost()) throw new Error('sin luz');
    const c = subir(a, w, h), d = subir(b, w, h), r = destino(w, h, [gl.RGBA8], true); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); usar(P.hornear, { uC: { t: c }, uD: { t: d }, uTam: [w, h], uFuerza: fuerza || 3 }); pleno(); mips(r.t[0]); gl.deleteTexture(d); gl.deleteFramebuffer(r.f);
    return { c, r: r.t[0], reg };
  }
  const ANIM = ['gira', 'lento', 'haz', 'llama', 'late', 'vaiven', 'deriva', 'humo', 'flota', 'mece', 'destella', 'vapor'];
  function vista() { const s = Math.max(W, H) / 1000 * 1.05, w = W / s, h = H / s; return { s, v: [500 - w / 2, 500 - h / 2, w, h] }; }
  async function preparar(id) {
    const mio = ++pedido, q = L[id], div = document.createElement('div'); div.style.cssText = 'position:absolute;width:1000px;height:1000px;left:-3000px;top:0;visibility:hidden'; div.innerHTML = C.lugar(id); document.body.appendChild(div);
    const svg = div.firstChild, hijos = Array.from(svg.children), { s, v } = vista(), n = hijos.length, tajos = []; svg.setAttribute('width', 1000); svg.setAttribute('height', 1000);
    const esCielo = (e, k) => e.hasAttribute('data-z') || (!q.cielo && q.cielo === 0 && k === 0 && e.tagName === 'rect'), talla = e => e.tagName === 'path' && e.getAttribute('stroke') === 'none';
    let prof = 0; const solidos = hijos.filter((e, k) => !esCielo(e, k) && !talla(e)).length;
    hijos.forEach((e, k) => {
      const cl = (e.getAttribute('class') || '').split(' '), an = ANIM.find(a => cl.indexOf(a) >= 0) || '', cielo = esCielo(e, k); if (!cielo && !talla(e)) prof++;
      const lej = an === 'deriva' || an === 'humo' || an === 'haz', z = cielo ? 0 : lej ? .14 : .16 + .8 * prof / solidos, d = talla(e) ? z - .035 : z; let u = tajos[tajos.length - 1];
      const st = e.getAttribute('style') || '', or = /transform-origin:([\d.-]+)px ([\d.-]+)px/.exec(st);
      if (!u || an || u.an || u.cielo !== cielo || (!talla(e) && u.n >= Math.ceil(solidos / 4))) tajos.push(u = { an, b: cl.indexOf('b') >= 0, cielo, col: '', alt: '', n: 0, z, el: e, or: or ? [+or[1], +or[2]] : null });
      const h = e.outerHTML.replace(/ (class|style)="[^"]*"/g, ''); u.col += h; u.alt += gris(h, d); if (!talla(e)) u.n++; u.z = z;
    });
    const nuevas = [];
    try {
      for (const u of tajos) {
        let r = [v[0] - 40, v[1] - 40, v[2] + 80, v[3] + 80];
        if (u.an) { const b = u.el.getBBox(), m = 14, x0 = Math.max(b.x - m, u.an === 'gira' ? -200 : r[0] - 60), y0 = Math.max(b.y - m, u.an === 'gira' ? -200 : r[1] - 60), x1 = Math.min(b.x + b.width + m, u.an === 'gira' ? 1200 : r[0] + r[2] + 60), y1 = Math.min(b.y + b.height + m, u.an === 'gira' ? 1200 : r[1] + r[3] + 60); if (x1 - x0 < 4 || y1 - y0 < 4) continue; r = [x0, y0, x1 - x0, y1 - y0]; if (!u.or) u.or = u.an === 'mece' ? [b.x + b.width / 2, b.y + b.height] : [b.x + b.width / 2, b.y + b.height / 2]; }
        const w = lim(Math.round(r[2] * s), 8, 2048), h = lim(Math.round(r[3] * s), 8, 2048), k = await capa(r, w, h, u.col, u.alt); if (mio !== pedido) { gl.deleteTexture(k.c); gl.deleteTexture(k.r); nuevas.forEach(borrarCapa); return false; }
        nuevas.push(Object.assign(k, { an: u.an, b: u.b, z: u.z, or: u.or || [500, 500], cielo: u.cielo }));
      }
    } finally { div.remove(); }
    capas.forEach(borrarCapa); capas = nuevas; lugar = id; horaPano = -9; return true;
  }
  const borrarCapa = k => { gl.deleteTexture(k.c); gl.deleteTexture(k.r); };
  // Movimiento de cada pieza de la lámina: [giro, escala x, escala y, corrimiento x, corrimiento y, transparencia]
  function anima(k, t) {
    const s = k.b ? -1 : 1;
    switch (k.an) {
      case 'gira': return [t * .07 * s, 1, 1, 0, 0, 1]; case 'lento': return [Math.sin(t * .11) * .12, 1, 1, 0, 0, 1]; case 'haz': return [Math.sin(t * .35) * .2, 1, 1, 0, 0, .8 + .2 * Math.sin(t * 1.3)];
      case 'llama': return [Math.sin(t * 5.1) * .035, 1 + Math.sin(t * 7.3) * .035, 1 + Math.sin(t * 6.1) * .06 + Math.sin(t * 11) * .03, 0, 0, 1]; case 'late': return [0, 1 + Math.sin(t * 2.1) * .03, 1, 0, 0, .85 + .15 * Math.sin(t * 3.7)];
      case 'vaiven': return [0, 1, 1, Math.sin(t * .8 + (k.b ? 2 : 0)) * 22 * s, Math.sin(t * .6 + (k.b ? 1 : 0)) * 5, 1]; case 'deriva': return [0, 1, 1, Math.sin(t * .07 * (k.b ? 1.3 : 1) + (k.b ? 2 : 0)) * 90 * s, 0, 1]; case 'humo': return [0, 1 + Math.sin(t * .3) * .05, 1, Math.sin(t * .16) * 26, Math.sin(t * .23) * 10, .9];
      case 'flota': return [Math.sin(t * .4) * .012, 1, 1, 0, Math.sin(t * .7 + (k.b ? 2 : 0) + k.or[0]) * 13, 1]; case 'mece': return [Math.sin(t * .9) * .035, 1, 1, 0, 0, 1]; case 'vapor': return [0, 1, 1, Math.sin(t * .9) * 5, -((t * 14) % 40), .75 * (1 - ((t * 14) % 40) / 44)];
      case 'destella': { const f = (t * .31 + (k.b ? .47 : 0)) % 1; return [0, 1, 1, 0, 0, f < .05 || (f > .08 && f < .13) ? 1 : f < .3 ? .55 * (1 - (f - .13) / .17) + .12 : .12]; }
    }
    return [0, 1, 1, 0, 0, 1];
  }

  // ---------- la hora: un día completo cada ocho minutos, empezando por la hora de quien juega ----------
  const DIA = 480; let inicio = 0;
  const hora = t => { const d = new Date(); if (!inicio) inicio = (d.getHours() + d.getMinutes() / 60) / 24 || 1e-4; return (inicio + t / DIA + (raiz.NEXUS_HORA || 0)) % 1; };
  function luces(t, q) {
    const h = raiz.NEXUS_HORA_FIJA != null ? raiz.NEXUS_HORA_FIJA : hora(t), a = (h - .25) * 6.2832, alto = Math.sin(a), lado = -Math.cos(a), dia = suave(-.16, .2, alto), oro = suave(.42, .02, Math.abs(alto));
    const ast = uni([lado * .8, .22 + Math.abs(alto) * .6, .5]), cs = mezcla([.34, .43, .72], mezcla([1.62, 1.5, 1.3], [1.95, 1.02, .52], oro), dia), ca = mezcla([.36, .4, .62], mezcla([.62, .68, .76], [.6, .5, .58], oro), dia);
    return { h, alto, dia, oro, sol: ast, cielo: uni([lado * .75, alto * .8, .62]), cs: cs.map(x => x * q.sol), ca: ca.map(x => x * q.amb) };
  }

  // ---------- el sitio: dónde quedó la mesa en la pantalla ----------
  function medir() {
    const d = Math.min(NIV[nivel].d, (raiz.devicePixelRatio || 1)), tope = nivel === 3 ? 1.15e6 : nivel === 2 ? 7.5e5 : 3.6e5; let w = innerWidth * d, h = innerHeight * d; const k = Math.min(1, Math.sqrt(tope / Math.max(1, w * h))); w = Math.max(64, Math.round(w * k)); h = Math.max(64, Math.round(h * k));
    if (w === W && h === H && G0) return false; W = w; H = h; lz.width = W; lz.height = H; soltar(G0); Lu.forEach(soltar);
    const F = hdr ? gl.RGBA16F : gl.RGBA8; G0 = destino(W, H, [gl.RGBA8, gl.RGBA8, gl.RGBA8], true); Lu = [0, 1].map(() => destino(W, H, [F], true, true)); return true;
  }
  function sitio() {
    const k = W / innerWidth, px = r => [(r.left + r.width / 2) * k, H - (r.top + r.height / 2) * k, r.width / 2 * k, r.height / 2 * k], tp = document.querySelector('.tablero .tapete'), pag = document.body.dataset.p;
    cajas = []; mesa = null;
    if (tp && pag === 'mesa') {
      const r = tp.getBoundingClientRect(); if (r.width > 20) mesa = { m: px(r), id: tp.dataset.t || 'piedra' };
      document.querySelectorAll('.tablero .mazo,.tablero .pila .arriba').forEach(e => { const q = e.getBoundingClientRect(); if (q.width > 4 && cajas.length < 4 && !e.classList.contains('tapada')) cajas.push([px(q), e.classList.contains('mazo') ? '#3a3440' : raiz.Arte.COLOR[e.dataset.e] || '#e4ead9']); });
      centro = null; if (mesa && (!tapete || tapete.id !== mesa.id)) ponerTapete(mesa.id);
    } else { const e = document.querySelector('.rueda'), r = e && e.getBoundingClientRect(); centro = r && r.width ? px(r) : [W / 2, H * .5, Math.min(W, H) * .5, Math.min(W, H) * .3]; }
  }
  function ponerTapete(id) {
    const m = tapete = { id }; const E = raiz.Escena.TAPETE[id] || raiz.Escena.TAPETE.piedra, d = E();
    capa([0, 0, 408, 232], 816, 464, d, d.replace(/(fill|stroke)="(#[0-9a-fA-F]+)"/g, (x, a, c) => { const q = rgb(c), y = q[0] * .3 + q[1] * .59 + q[2] * .11; return a + '="#' + Math.round((c === T ? .3 : .45 + y * .4) * 255).toString(16).padStart(2, '0').repeat(3) + '"'; }), 3.4).then(k => { if (tapete !== m) return borrarCapa(k); m.k = k; pedirCuadro(); }).catch(() => {});
  }

  // ---------- un cuadro ----------
  function panorama(t, q, z) {
    const V = NIV[nivel], cada = nivel === 3 ? 1.6 : 3; if (t - horaPano < cada && horaPano >= 0) { mz = suave(0, 1, (t - horaPano) / cada); return; }
    const nueva = horaPano < 0; horaPano = t; pano.reverse(); const p = pano[1], b = rgb(q.b); gl.bindFramebuffer(gl.FRAMEBUFFER, p.f); gl.viewport(0, 0, p.w, p.h); gl.disable(gl.BLEND);
    usar(P.pano, { uTam: [p.w, p.h], uSol: z.cielo, uTinteA: rgb(q.a), uTinteB: b, uDia: z.dia, uT: t, uNubes: q.nubes, uPasos: V.nub }); pleno(); mips(p.t[0]); mz = nueva ? 1 : 0;
  }
  const giro = (x, y, z) => { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c]; };
  function cuadro(t, dt) {
    const q = L[lugar], V = NIV[nivel], z = luces(t, q), { v } = vista(), mesaP = document.body.dataset.p === 'mesa', tenue = (document.body.dataset.p === 'inicio' ? .62 : 1) * brillo;
    cam[0] += (dedo[0] * .5 + Math.sin(t * .13) * .6 - cam[0]) * Math.min(1, dt * 1.6); cam[1] += (dedo[1] * .4 + Math.sin(t * .17 + 1) * .35 - cam[1]) * Math.min(1, dt * 1.6);
    panorama(t, q, z);
    // componer
    gl.bindFramebuffer(gl.FRAMEBUFFER, G0.f); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(vacio);
    const em = [], ho = []; for (let k = 0; k < 3; k++) { const e = (q.em || [])[k]; em.push.apply(em, e ? rgb(e[0]).concat(e[1]) : [9, 9, 9, 0]); } for (let k = 0; k < 2; k++) { const e = (q.hoja || [])[k]; ho.push.apply(ho, e ? rgb(e[0]).concat(e[1]) : [9, 9, 9, 0]); }
    for (const k of capas) {
      const [g, sx, sy, dx, dy, al] = anima(k, t), c = Math.cos(g), s = Math.sin(g), [ox, oy] = k.or, px = dx + cam[0] * (k.z - .3) * 34, py = dy + cam[1] * (k.z - .3) * 20;
      usar(P.componer, { uReg: k.reg, uVista: v, uMx: [c * sx, -s * sy, ox - c * sx * ox + s * sy * oy + px], uMy: [s * sx, c * sy, oy - s * sx * ox - c * sy * oy + py], uGiro: [c, s], uAlfa: al, uC: { t: k.c }, uR: { t: k.r }, uEm: em, uHoja: ho }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND); mips(G0.t[2]);
    // iluminar
    const an = Lu[cual], lu = Lu[cual = 1 - cual], ast = [(q.astro[0] - v[0]) / v[2], 1 - (q.astro[1] - v[1]) / v[3]], D = [dest[0] / W, dest[1] / H, dest[2], 0], nieb = mezcla(rgb(q.b), rgb(q.a), .4).map(x => Math.pow(x, 2.2) * .9 + .02);
    gl.bindFramebuffer(gl.FRAMEBUFFER, lu.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    usar(P.iluminar, { uG0: { t: G0.t[0] }, uG1: { t: G0.t[1] }, uG2: { t: G0.t[2] }, uPanoA: { t: pano[0].t[0] }, uPanoB: { t: pano[1].t[0] }, uAntes: { t: an.t[0] }, uRes: [W, H], uAstro: ast, uCam: [cam[0] * .04, cam[1] * .02], uSol: z.sol, uColSol: z.cs, uAmb: z.ca, uPalA: rgb(q.a), uPalB: rgb(q.b), uNieblaC: nieb, uDest: D, uDestC: destC, uT: t, uMezcla: mz, uAgua: q.agua ? 1 - ((q.agua > 400 ? q.agua : 1000 - q.agua) - v[1]) / v[3] : 0, uCielo: q.cielo === 0 ? 0 : 1, uNiebla: q.niebla * (mesaP ? .5 : .7), uRayos: q.rayos * (.42 + .5 * z.oro + .12 * z.dia), uCaus: q.agua ? 1 : 0, uTenue: tenue, uHor: .5, uN: V.som }); pleno();
    // mesa y piezas
    const el = mesa ? Math.asin(lim(mesa.m[3] / mesa.m[2], .3, .95)) : .5, M = mesa ? [mesa.m[0], mesa.m[1], mesa.m[2], 0] : [centro[0], centro[1], centro[2] * 1.02, 0];
    const com = { uRes: [W, H], uMarco: M, uElev: el, uSol: z.sol, uColSol: z.cs, uAmb: z.ca, uPanoA: { t: pano[0].t[0] }, uPanoB: { t: pano[1].t[0] }, uMezcla: mz, uT: t, uTenue: tenue, uDest: D, uDestC: destC, uAlfa: 1, uEspejo: 0, uJit: quieto() ? [0, 0] : [[-.3, .1], [.2, .35], [.35, -.2], [-.15, -.35]][vuelta = (vuelta + 1) & 3], uBorde: 0, uHondo: 0, uCaus: 0, uBrasa: [0, 0, 0], uC: { t: tapete && tapete.k ? tapete.k.c : ruido }, uR: { t: tapete && tapete.k ? tapete.k.r : ruido }, uCaja: cajas.concat([0, 0, 0, 0]).slice(0, 4).flatMap(b => b ? b[0] : [0, 0, 0, 0]), uCajaC: cajas.concat([0, 0, 0, 0]).slice(0, 4).flatMap(b => b ? rgb(b[1]) : [0, 0, 0]) };
    const poner3 = (m, x) => { usar(P.malla, Object.assign({}, com, x)); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); }, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const formas = mallas[q.pieza] || (mallas[q.pieza] = [0, 1, 2].map(k => FORMA[q.pieza](k))), n = nivel === 1 ? 5 : 8, piezas = [];
    for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + t * (mesaP ? .05 : .035), R = mesa ? 1.16 + (k % 3) * .1 : 1.12 + (k % 2) * .16, e = (.052 + (k * 37 % 5) * .009) * (mesa ? 1 : .95), y = (mesa ? .1 : 0) + Math.sin(t * .7 + k * 2.1) * .05 + (k % 3) * .05; piezas.push({ f: formas[k % 3], uPos: [Math.cos(a) * R, y, Math.sin(a) * R], uEsc: q.pieza === 'engrane' ? [e * 1.25, e * 1.25, e * 1.25] : q.pieza === 'gota' ? [e * .8, e * (.8 + .06 * Math.sin(t * 3 + k)), e * .8] : [e, e, e], uGiro3: giro(t * .3 + k, t * .22 + k * 1.7, k), uColor: rgb(q.col[k % q.col.length]), uMat: q.mat, uBrasa: rgb(q.brasa || q.col[k % q.col.length]) }); }
    const conBorde = (p, x) => { if (nivel > 1) { gl.cullFace(gl.FRONT); poner3(p.f, Object.assign({}, p, x, { uTipo: 9, uBorde: .0095 })); gl.cullFace(gl.BACK); } poner3(p.f, Object.assign({}, p, x, { uTipo: 0 })); };
    if (mesa) {
      const m = MESA[mesa.id] || MESA.piedra, b = { uGiro3: I, uPos: [0, 0, 0], uEsc: [1, 1, 1], uColor: rgb(m[1]), uMat: m[0], uBrasa: rgb(m[2] || '#000000'), uCaus: m[3] || 0 }, X = mallas.losa || (mallas.losa = losa());
      gl.cullFace(gl.FRONT); poner3(X.lado, Object.assign({}, b, { uTipo: 9, uBorde: .013 })); gl.cullFace(gl.BACK); poner3(X.lado, Object.assign({}, b, { uTipo: 2 }));
      gl.disable(gl.CULL_FACE); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); poner3(X.top, Object.assign({}, b, { uTipo: 1 }));
      // Reflejo planar: las piezas se dibujan otra vez, boca abajo, y solo donde está la mesa
      if (nivel > 1 && m[0][0] < .8) { gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); piezas.forEach(p => poner3(p.f, Object.assign({}, p, { uTipo: 0, uEspejo: 1, uAlfa: .62 * (1 - m[0][0]) }))); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); }
      gl.disable(gl.STENCIL_TEST); gl.enable(gl.CULL_FACE);
    }
    piezas.forEach(p => conBorde(p, {})); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    // partículas y estela
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (conf) { const f = conf.f, cs = []; for (let k = 0; k < 4; k++) cs.push.apply(cs, rgb(conf.c[k % conf.c.length])); const hoja = f === 'hoja', luz = f === 'luz' || conf.vivo, raya = f === 'raya' || f === 'linea', g = hoja ? [conf.z[0] * 1.1, conf.z[1] * 1.1] : raya ? [.8, 1.5] : [conf.z[0] * 1.1, conf.z[1] * 1.25], cu = Math.round(conf.n * (V.part / 60));
      usar(P.part, { uRes: [W, H], uVel: [conf.vx[0], conf.vx[1], -conf.vy[1], -conf.vy[0]], uTamP: [g[0], g[1], 0, hoja ? 2 : f === 'luz' ? 1 : 0], uT: t, uGiro: f === 'giro' ? 1 : 0, uObt: raya ? 1.6 : 1, uCuantas: cu, uCols: cs, uFormaP: hoja ? 2 : luz ? 1 : 0, uTenue: tenue, uColSol: z.cs, uAmb: z.ca }); gl.bindVertexArray(vacio); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cu + 1); }
    dibujarEstela(t); gl.disable(gl.BLEND); mips(lu.t[0]);
    // revelar
    const caosK = t < hasta ? suave(0, .5, hasta - t) : 0; radial += ((caosK * .22) - radial) * Math.min(1, dt * 8); if (radial < 1e-4) radial = 0; mov[0] *= Math.exp(-dt * 9); mov[1] *= Math.exp(-dt * 9); if (Math.hypot(mov[0], mov[1]) < 4e-4) mov = [0, 0]; dest[2] *= Math.exp(-dt * 3.4); if (dest[2] < .004) dest[2] = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    usar(P.revelar, { uL: { t: lu.t[0] }, uRes: [W, H], uMov: mov, uRadial: radial, uT: t, uBloom: .9 + caosK, uExpo: .66 + (1 - z.dia) * .34, uNoche: 1 - z.dia, uSat: 1.32, uSombraC: mezcla([.62, .62, 1.12], [.86, .74, 1.02], z.dia), uLuzC: mezcla([.86, .95, 1.14], mezcla([1.04, 1.02, .96], [1.14, 1, .82], z.oro), z.dia) }); pleno();
  }
  function dibujarEstela(t) {
    hilo = hilo.filter(p => t - p[2] < .34); if (hilo.length < 2) return; const d = [], n = hilo.length, g = W * .03;
    hilo.forEach((p, k) => { const a = hilo[Math.max(0, k - 1)], b = hilo[Math.min(n - 1, k + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, w = g * (.3 + k / n) * lim(l / 26, .15, 1.5), e = k / (n - 1); d.push(p[0] - y / l * w, p[1] + x / l * w, e, -1, p[0] + y / l * w, p[1] - x / l * w, e, 1); });
    usar(P.estela, { uRes: [W, H], uColor: hiloC }); gl.bindVertexArray(mallas.hilo.v); gl.bindBuffer(gl.ARRAY_BUFFER, mallas.hilo.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
  }

  // ---------- el reloj ----------
  const visible = () => !document.hidden && getComputedStyle(caja).visibility !== 'hidden';
  function turno() {
    if (!activo) return; requestAnimationFrame(turno); const a = performance.now(), dt = a - antes; if (dt < NIV[nivel].ms - 5) return;
    if (quieto() && !espera) return; if (a < calmo && !espera) return;
    if (a - revisado > 260) { revisado = a; if (!visible()) { antes = a; vio = false; return; } vio = true; if (medir()) preparar(lugar).then(pedirCuadro).catch(rendirse); sitio(); } if (!vio) { antes = a; return; }
    antes = a; if (espera) espera--;
    // Si el equipo se queda corto, baja un nivel; en el último, vuelve al fondo de siempre
    if (dt < 600 && !quieto()) { vistos++; if (vistos > 6) lento = lento * .94 + (dt > NIV[nivel].ms * 1.75 ? Math.min(.25, .06 * Math.max(1, dt / NIV[nivel].ms / 2)) : 0); if (lento > .6 && !Luz.fijo) { lento = 0; vistos = 0; if (nivel > 1 && dt < 150) { cambiarNivel(nivel - 1); } else { descansar(); return rendirse(); } } }
    if (!listo || !capas.length) return; if (gl.isContextLost()) return rendirse();
    const s = Math.min(.1, dt / 1000); t0 += quieto() ? 0 : s; brillo = lim(brillo + (alCaer ? -s * 4 : s * 2.4), 0, 1); if (quieto()) brillo = 1; if (alCaer && (brillo <= 0 || quieto())) { const f = alCaer; alCaer = null; f(); }
    try { if (!mesa && !centro) sitio(); cuadro(t0, s); } catch (e) { rendirse(e); }
  }
  let vio = true, vuelta = 0;
  const pedirCuadro = () => { espera = Math.max(espera, 6); };
  // Un equipo que no puede ni con lo más ligero vuelve al fondo de siempre, y no se le vuelve a pedir en una semana
  const NO = 'nexus.luz.no', descansar = () => { try { localStorage.setItem(NO, String(Date.now())); } catch (e) { } };
  const SIN_TARJETA = /swiftshader|llvmpipe|softpipe|software|basic render/i;
  let vistos = 0;
  function cambiarNivel(n) { nivel = n; Luz.nivel = n; try { localStorage.setItem('nexus.luz', String(n)); } catch (e) { } pano.forEach(soltar); pano = [0, 1].map(() => destino(NIV[n].pano[0], NIV[n].pano[1], [hdr ? gl.RGBA16F : gl.RGBA8], true, false, 1)); horaPano = -9; G0 && medir() && lugar && preparar(lugar).then(pedirCuadro).catch(rendirse); }
  // Soltar todo y dejar el fondo dibujado, sin que se note
  function rendirse(e) { if (e && raiz.NEXUS_LUZ_AVISA) console.log('luz', e && e.message); if (!activo && !lz) return; activo = false; listo = false; document.body.classList.remove('gl'); if (lz) { lz.remove(); const x = gl && gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); } lz = null; gl = null; Luz.activa = false; Luz.nivel = 0; if (Luz.alRendirse) Luz.alRendirse(); }
  function iniciar(donde, pedidoN) {
    if (pedidoN === 0) return false; if (!pedidoN) try { if (Date.now() - (+localStorage.getItem(NO) || 0) < 6048e5) return false; } catch (e) { } caja = donde; lz = document.createElement('canvas'); lz.id = 'luz';
    const forzar = Luz.fijo; gl = lz.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !forzar }); if (!gl) { lz = null; return false; }
    // Sin tarjeta gráfica (todo por el procesador) no vale la pena: se queda el fondo dibujado
    if (!forzar) { const x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (SIN_TARJETA.test(n)) { const y = gl.getExtension('WEBGL_lose_context'); if (y) y.loseContext(); gl = lz = null; return false; } }
    try {
      hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear');
      vacio = gl.createVertexArray(); ruido = textura(256, 256, gl.RGBA8, true, 2); const d = new Uint8Array(262144), r = azar(41); for (let k = 0; k < d.length; k++) d[k] = Math.floor(r() * 256); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
      try { P.pano = programa(G.PLENO, G.PANORAMA); pano = [destino(64, 32, [hdr ? gl.RGBA16F : gl.RGBA8], true, false, 1)]; } catch (e) { if (!hdr) throw e; hdr = false; }
      Object.assign(P, { pano: programa(G.PLENO, G.PANORAMA), hornear: programa(G.PLENO, G.HORNEAR), componer: programa(G.V_CAPA, G.COMPONER), iluminar: programa(G.PLENO, G.ILUMINAR), malla: programa(G.V_MALLA, G.MALLA), part: programa(G.V_PART, G.PART), estela: programa(G.V_ESTELA, G.ESTELA), revelar: programa(G.PLENO, G.REVELAR) });
      const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); mallas = { hilo: { v, b } };
      let n = pedidoN || 0; if (!n) { try { n = +localStorage.getItem('nexus.luz') || 0; } catch (e) { } } if (!n) n = (navigator.hardwareConcurrency || 4) >= 8 && (navigator.deviceMemory || 4) >= 6 ? 3 : (navigator.hardwareConcurrency || 4) >= 6 ? 2 : 1;
      cambiarNivel(lim(n, 1, 3)); medir();
    } catch (e) { rendirse(e); lz = null; return false; }
    lz.addEventListener('webglcontextlost', e => { e.preventDefault(); rendirse(); });
    donde.appendChild(lz); addEventListener('pointermove', e => { dedo = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true }); addEventListener('resize', pedirCuadro);
    activo = true; Luz.activa = true; requestAnimationFrame(turno); return true;
  }
  function poner(id) { if (!activo) return; id = L[id] ? id : 'nexo'; const ir = () => preparar(id).then(ok => { if (ok) { listo = true; document.body.classList.add('gl'); horaPano = -9; pedirCuadro(); } }).catch(rendirse); if (listo && !quieto()) { alCaer = ir; pedirCuadro(); } else ir(); }
  const aqui = (x, y) => [x * W / innerWidth, H - y * W / innerWidth];
  const Luz = {
    activa: false, nivel: 0, get lista() { return listo && !alCaer ? lugar : ''; }, fijo: false, alRendirse: null, LUGARES: L, iniciar, poner, pedir: pedirCuadro, apagar: () => rendirse(),
    clima(c) { conf = c; pedirCuadro(); },
    calma(ms) { calmo = Math.max(calmo, performance.now() + ms); },
    golpe(x, y, color, f) { if (!activo || quieto()) return; const p = aqui(x, y); dest = [p[0], p[1], f || 1]; destC = rgb(color).map(v => Math.pow(v, 2.2) * 3 + .25); mov = [(Math.random() - .5) * .012 * (f || 1), .014 * (f || 1)]; },
    estela(x, y, color) { if (!activo || quieto()) return; const p = aqui(x, y); hilo.push([p[0], p[1], t0]); if (hilo.length > 24) hilo.shift(); if (color) hiloC = rgb(color); },
    caos(ms) { if (activo && !quieto()) hasta = t0 + ms / 1000; },
    // Para las pruebas y las capturas: dibuja a una hora fija
    foto(h, t) { raiz.NEXUS_HORA_FIJA = h; if (t != null) t0 = t; horaPano = -9; pedirCuadro(); }
  };
  raiz.Luz = Luz;
})(window);
