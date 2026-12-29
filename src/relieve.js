/* NEXUS CAOS — Relieve (4.0): la carta como objeto impreso. Del propio dibujo se sacan altura, normales, rugosidad y oclusión, se
 * iluminan una sola vez con la luz de arriba a la izquierda y queda una lámina transparente encima del símbolo. No depende de WebGL.
 * Relieve.poner(símbolo SVG, dibujo, defs) — trabaja en los ratos libres; si algo falla, la carta queda como estaba. */
(function (raiz) {
  'use strict';
  const W = 210, H = 300, cola = []; let vivo = false, fibra = null;
  const libre = f => (raiz.requestIdleCallback ? raiz.requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60));
  // Papel: fibras largas en una dirección y motas finas
  function papel() {
    if (fibra) return fibra; fibra = new Float32Array(W * H); let s = 77; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < 1500; k++) { let x = r() * W, y = r() * H, a = (r() - .5) * .9; const l = 6 + r() * 22, v = (r() - .5) * .16; for (let j = 0; j < l; j++) { x += Math.cos(a); y += Math.sin(a); a += (r() - .5) * .14; const i = (y | 0) * W + (x | 0); if (x >= 0 && x < W && y >= 0 && y < H) fibra[i] += v; } }
    for (let k = 0; k < fibra.length; k++) fibra[k] += (r() - .5) * .05; return fibra;
  }
  function iluminar(px) {
    const h = new Float32Array(W * H), b = new Float32Array(W * H), f = papel(), o = new ImageData(W, H), d = o.data;
    for (let k = 0; k < h.length; k++) { const y = (px[k * 4] * .3 + px[k * 4 + 1] * .59 + px[k * 4 + 2] * .11) / 255; h[k] = (1 - y) * .8 + f[k]; } // la tinta queda en alto; el papel, hundido
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; b[k] = (h[k] * 2 + h[k - 1] + h[k + 1] + h[k - W] + h[k + W]) / 6; }
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      const k = y * W + x; if (px[k * 4 + 3] < 200) continue;
      const nx = (b[k - 1] - b[k + 1]) * 1.5 + (b[k - 2] - b[k + 2]) * .5, ny = (b[k - W] - b[k + W]) * 1.5 + (b[k - 2 * W] - b[k + 2 * W]) * .5, l = Math.sqrt(nx * nx + ny * ny + 1);
      const dif = (-.48 * nx - .62 * ny + .62) / l - .62, alta = Math.max(b[k - 2], b[k + 2], b[k - 2 * W], b[k + 2 * W]) - b[k];
      const borde = Math.min(x, y, W - x, H - y), ao = Math.max(0, alta) * .22 + Math.max(0, 1 - borde / 26) * .16; // oclusión al pie de la tinta y en el canto
      const brillo = Math.pow(Math.max(0, 1 - Math.abs(x * .62 + y * .5 - 88 + nx * 60) / 74), 2) * (.075 + (1 - (px[k * 4] + px[k * 4 + 1] + px[k * 4 + 2]) / 765) * .11); // la tinta refleja más que el papel
      const v = dif * .8 + brillo - ao, i = k * 4; d[i] = d[i + 1] = d[i + 2] = v > 0 ? 255 : 0; if (v < 0) { d[i] = 14; d[i + 2] = 28; } d[i + 3] = Math.min(105, Math.abs(v) * 255);
    }
    return o;
  }
  function sigue() {
    const t = cola.shift(); if (!t) { vivo = false; return; } vivo = true; const i = new Image(), otro = () => libre(sigue);
    i.onerror = otro; i.onload = () => { try {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, W, H); const o = iluminar(x.getImageData(0, 0, W, H).data); x.clearRect(0, 0, W, H); x.putImageData(o, 0, 0);
      const m = document.createElementNS('http://www.w3.org/2000/svg', 'image'); m.setAttribute('width', 140); m.setAttribute('height', 200); m.setAttribute('preserveAspectRatio', 'none'); m.setAttribute('clip-path', 'url(#nx-carta)'); m.setAttribute('href', c.toDataURL('image/png')); t.s.appendChild(m);
    } catch (e) { } otro(); };
    i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 140 200"><defs>' + t.defs + '</defs>' + t.d.replace(/<text[\s\S]*?<\/text>/g, '') + '</svg>');
  }
  const Relieve = { activo: true, poner(s, d, defs) { if (!Relieve.activo || typeof Image === 'undefined') return; cola.push({ s, d, defs }); if (!vivo) { vivo = true; libre(sigue); } } };
  raiz.Relieve = Relieve;
})(typeof window !== 'undefined' ? window : globalThis);
