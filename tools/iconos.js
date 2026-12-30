// Genera íconos (web y Android) e imagen para compartir a partir del arte SVG del juego. node tools/iconos.js
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const WEB = path.join(R, 'web'), RES = path.join(R, 'android', 'res');
fs.mkdirSync(WEB, { recursive: true });
const PET = '#1c1230'; // tinta
const pagina = `<!doctype html><meta charset="utf-8"><style>${fs.readFileSync(path.join(R, 'src/fuentes.css'), 'utf8')}
body{margin:0;background:transparent}.i{position:absolute;left:0;top:0;display:grid;place-items:center;overflow:hidden}
.i svg.l{display:block}</style><body><script>${fs.readFileSync(path.join(R, 'src/comic.js'), 'utf8')}</script><script>${fs.readFileSync(path.join(R, 'src/arte.js'), 'utf8')}</script>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.setContent(pagina);
  await p.evaluate(() => window.Arte.instalar());
  await p.evaluate(() => document.fonts.ready);
  // El ícono (4.0): la carta de Ígnea sobre la del Caos. En lo más pequeño (la pestaña del navegador) va el emblema solo, que ahí se lee mejor.
  await p.evaluate(() => {
    window.EMBLEMA = () => {
      const C = window.Comic, cara = C.cara('Ígnea', 'alegre').replace(/<svg[^>]*>/, '<svg x="15" y="14" width="56" height="62" viewBox="8 0 84 93" preserveAspectRatio="xMidYMid slice">');
      const naipe = (fill, d) => '<rect x="9" y="8" width="68" height="87" rx="9" fill="' + fill + '" stroke="#1c1230" stroke-width="3.6"/>' + d;
      return '<g transform="rotate(17 50 55) translate(18 -3) scale(.9)">' + naipe('#e4ead9', '<rect x="14" y="13" width="58" height="77" rx="5" fill="#5a5254" stroke="#1c1230" stroke-width="2.4"/><g transform="translate(47 14) scale(.3)">' + C.logoSVG() + '</g>') + '</g>' +
        '<g transform="rotate(-8 46 52) translate(-1 2)">' + naipe('#e4ead9', cara + '<path d="M15 14H71V76H15Z" fill="none" stroke="#1c1230" stroke-width="2.6"/><path d="M15 80H71V89H15Z" fill="#1c1230"/><path d="M43 81.4l4.4 6.6h-8.8Z" fill="#c42222"/>') + '</g>';
    };
  });
  // fondo: '' transparente; radio: esquinas; t: tamaño del logo relativo
  async function icono(archivo, tam, fondo, t, radio, solo) {
    await p.evaluate(([tam, fondo, t, radio, solo]) => {
      document.querySelectorAll('.i').forEach(x => x.remove());
      const d = document.createElement('div'); d.className = 'i';
      d.style.cssText += ';width:' + tam + 'px;height:' + tam + 'px;background:' + (fondo || 'transparent') + ';border-radius:' + (radio || 0) + 'px';
      d.innerHTML = '<svg class="l" viewBox="0 0 100 100" width="' + Math.round(tam * t) + '" height="' + Math.round(tam * t) + '">' + (solo ? window.Arte.logoSVG() : window.EMBLEMA()) + '</svg>';
      document.body.appendChild(d);
    }, [tam, fondo, t, radio, solo]);
    const el = await p.$('.i');
    await el.screenshot({ path: archivo, omitBackground: !fondo || radio > 0 });
  }
  await icono(path.join(WEB, 'icon-192.png'), 192, PET, 0.9, 40);
  await icono(path.join(WEB, 'icon-512.png'), 512, PET, 0.9, 108);
  await icono(path.join(WEB, 'icon-maskable-512.png'), 512, PET, 0.7, 0);
  await icono(path.join(WEB, 'apple-touch-icon.png'), 180, PET, 0.86, 0);
  await icono(path.join(WEB, 'favicon-32.png'), 32, '', 1, 0, true);
  // Android: íconos clásicos + adaptativo (frente transparente; el fondo es un color)
  const dens = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const k in dens) {
    const dir = path.join(RES, 'mipmap-' + k); fs.mkdirSync(dir, { recursive: true });
    await icono(path.join(dir, 'ic_launcher.png'), dens[k], PET, 0.84, Math.round(dens[k] * 0.22));
    await icono(path.join(dir, 'ic_frente.png'), Math.round(dens[k] * 2.25), '', 0.56, 0);
  }
  // Imagen para compartir 1200x630 (Open Graph / WhatsApp): una viñeta del Nexo con el rótulo y cinco cartas
  await p.evaluate(() => {
    document.querySelectorAll('.i').forEach(x => x.remove());
    const A = window.Arte, C = window.Comic, d = document.createElement('div');
    d.className = 'i'; d.id = 'og'; A.estilo = 'tinta';
    d.style.cssText += ';width:1200px;height:630px;background:#1c1230;display:block';
    const carta = (e, x, y, r) => '<div style="position:absolute;left:' + x + 'px;top:' + y + 'px;width:182px;height:260px;transform:rotate(' + r + 'deg);filter:drop-shadow(9px 11px 0 #1c1230)"><svg viewBox="0 0 140 200" width="182" height="260">' + A.frente(e, 'tinta') + '</svg></div>';
    d.innerHTML = '<div class="fondo" style="position:absolute;inset:0">' + C.lugar('nexo') + '</div><div class="rot" style="position:absolute;left:52px;top:44px;width:560px">' + C.rotulo() + '</div>' +
      carta('fuego', 560, 300, -16) + carta('agua', 672, 272, -8) + carta('rayo', 786, 260, 0) + carta('tierra', 900, 272, 8) + carta('caos', 1000, 300, 16) +
      '<div style="position:absolute;left:44px;bottom:36px;background:#e4ead9;color:#1c1230;border:5px solid #1c1230;box-shadow:7px 7px 0 #c42222;transform:rotate(-1.2deg);font:700 33px Titulos,Impact,sans-serif;padding:12px 20px 9px">SOLO UN VERDADERO GANADOR</div>';
    document.body.appendChild(d);
    const L = d.querySelector('.fondo svg'); L.setAttribute('width', 1200); L.setAttribute('height', 630); L.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const Q = d.querySelector('.rot svg'); Q.setAttribute('width', 500);
  });
  await (await p.$('#og')).screenshot({ path: path.join(WEB, 'compartir.png') });
  await b.close();
  console.log('íconos listos en web/ y android/res/');
})().catch(e => { console.error(e); process.exit(1); });
