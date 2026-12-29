// Construye el juego desde src/.
//   node tools/build.js                      → index.html (un solo archivo, funciona con doble clic)
//   node tools/build.js --web                → dist/web/ (GitHub Pages: PWA con manifest, service worker e íconos)
//   node tools/build.js --android            → dist/android/index.html (para la APK)
//   --edicion=normal|pago  · --salida=ruta
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), src = f => path.join(R, 'src', f);
// La interfaz (ui.js) vive en src/ui/, un archivo por tema, y aquí se pega en orden: por dentro sigue siendo una sola pieza
const leer = f => f === 'ui.js' ? fs.readdirSync(src('ui')).filter(x => x.endsWith('.js')).sort().map(x => fs.readFileSync(src('ui/' + x), 'utf8')).join('') : fs.readFileSync(src(f), 'utf8');
const VERSION = '3.2.0';
const URL_BASE = 'https://juanfeliperico369-stack.github.io/unonexus/';
const URL_WEB = URL_BASE + (process.argv.includes('--variante=eclipse') ? 'eclipse/' : '');
const ORDEN = ['i18n.js', 'config.js', 'motor.js', 'ia.js', 'prueba.js', 'seguridad.js', 'comic.js', 'relieve.js', 'arte.js', 'progreso.js', 'historia.js', 'campana.js', 'sonido.js', 'musica.js', 'qr.js', 'red.js', 'luz.glsl.js', 'luz.js', 'escena.js', 'ui.js', 'juego.js', 'camino.js', 'extras.js', 'arranque.js'];
const opt = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : null; };
const web = process.argv.includes('--web'), android = process.argv.includes('--android');
const edicion = opt('edicion') === 'pago' ? 'pago' : 'normal';
const variante = opt('variante') === 'eclipse' ? 'eclipse' : 'original';
const ECL = variante === 'eclipse';
const canal = ['web', 'play', 'ios', 'pago'].includes(opt('canal')) ? opt('canal') : edicion === 'pago' ? 'pago' : 'web';
// Textos: cada idioma tiene tres archivos en src/textos/: xx.txt (la interfaz), xx-historia.txt (la historia) y xx-campana.txt (la campaña).
// Los de «es» mandan: los demás llevan los mismos renglones, en el mismo orden, y las mismas plantillas {0}
const TEXTOS = {};
{
  const PARTES = ['', '-historia', '-campana'], partir = f => leer('textos/' + f + '.txt').replace(/\n+$/, '').split('\n');
  const plantillas = x => (x.match(/\{\d\}/g) || []).sort().join();
  fs.readdirSync(src('textos')).filter(f => /^[a-z]{2}\.txt$/.test(f)).forEach(f => {
    const c = f.slice(0, 2);
    TEXTOS[c] = PARTES.map(p => {
      const es = partir('es' + p), l = partir(c + p);
      if (l.length !== es.length) throw new Error('textos/' + c + p + '.txt tiene ' + l.length + ' renglones y es' + p + '.txt ' + es.length);
      l.forEach((t, k) => { if (!t.trim() || plantillas(t) !== plantillas(es[k])) throw new Error('textos/' + c + p + '.txt:' + (k + 1) + ' no corresponde a «' + es[k] + '»: ' + t); });
      return l.join('\n');
    }).join('\n');
  });
}
const js = 'window.NEXUS_TEXTOS = ' + JSON.stringify(TEXTOS) + ';\n' + ORDEN.map(f => '/* ===== ' + f + ' ===== */\n' + leer(f)).join('\n');
if (/<\/script/i.test(js)) throw new Error('El JS contiene </script>');
const ICONO_DATA = '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'%3E%3Ccircle cx=\'50\' cy=\'50\' r=\'46\' fill=\'%23e4ead9\' stroke=\'%231c1230\' stroke-width=\'6\'/%3E%3Ccircle cx=\'62\' cy=\'38\' r=\'16\' fill=\'%23000\'/%3E%3Ccircle cx=\'38\' cy=\'60\' r=\'11\' fill=\'%23fff\' stroke=\'%231c1230\' stroke-width=\'4\'/%3E%3C/svg%3E">';
const DESC = 'Un duelo de elementos en tinta y papel: Fuego, Agua, Tierra, Aire y Caos. Seis modos, una historia jugable y todo se gana jugando. Gratis y sin internet.';
const HEAD_WEB = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">',
  '<meta property="og:type" content="website">',
  '<meta property="og:site_name" content="Nexus Caos">',
  '<meta property="og:title" content="NEXUS CAOS · Solo un verdadero ganador">',
  '<meta property="og:description" content="' + DESC + '">',
  '<meta property="og:url" content="' + URL_WEB + '">',
  '<meta property="og:image" content="' + URL_WEB + 'compartir.png">',
  '<meta property="og:image:type" content="image/png">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta property="og:image:alt" content="Nexus Caos: cartas de Fuego, Agua y Caos">',
  '<meta property="og:locale" content="es_CO">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<meta name="twitter:image" content="' + URL_WEB + 'compartir.png">',
  '<script>if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",function(){navigator.serviceWorker.register("./sw.js").catch(function(){})});</script>'
].join('\n');
let html = leer('plantilla.html').replace('/*@edicion*/', edicion).replace('/*@variante*/', variante).replace('/*@canal*/', canal).replace('/*@version*/', VERSION)
  .replace('<!--@icono-->', web ? '<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">' : ICONO_DATA)
  .replace('<!--@web-->', web ? HEAD_WEB : '')
  .replace('/*@fuentes*/', () => leer('fuentes.css')).replace('/*@css*/', () => leer('estilo.css')).replace('/*@js*/', () => js);
// Seguridad: Content-Security-Policy con hash de cada <script> en línea (no se ejecuta ningún otro script)
{
  const crypto = require('crypto');
  const hashes = [];
  html.replace(/<script>([\s\S]*?)<\/script>/g, (m, c) => { hashes.push("'sha256-" + crypto.createHash('sha256').update(c, 'utf8').digest('base64') + "'"); return m; });
  const csp = ["default-src 'none'", 'script-src ' + hashes.join(' '), "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:",
    "connect-src 'self'", "media-src 'self' blob:", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  html = html.replace('<!--@csp-->', '<meta http-equiv="Content-Security-Policy" content="' + csp + '">');
}
let salida = opt('salida');
if (web) {
  const D = salida || path.join(R, 'dist', ECL ? 'web-eclipse' : 'web');
  fs.mkdirSync(D, { recursive: true });
  fs.writeFileSync(path.join(D, 'index.html'), html);
  fs.writeFileSync(path.join(D, '.nojekyll'), '');
  const ICONOS = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png', 'compartir.png'];
  ICONOS.forEach(f => fs.copyFileSync(path.join(R, 'web', f), path.join(D, f)));
  fs.copyFileSync(path.join(R, 'web', 'privacidad.html'), path.join(D, 'privacidad.html')); // política de privacidad (Play Store)
  fs.writeFileSync(path.join(D, 'manifest.webmanifest'), JSON.stringify({
    id: './', name: ECL ? 'NEXUS CAOS ECLIPSE' : 'NEXUS CAOS', short_name: ECL ? 'Caos Eclipse' : 'Nexus Caos', description: DESC, lang: 'es', dir: 'ltr',
    start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'any',
    background_color: '#1c1230', theme_color: '#1c1230', categories: ['games', 'entertainment'],
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  }, null, 2));
  const CACHE = 'nexus-caos-' + (ECL ? 'eclipse-' : '') + 'v' + VERSION + '-' + edicion;
  fs.writeFileSync(path.join(D, 'sw.js'), fs.readFileSync(path.join(R, 'web', 'sw.plantilla.js'), 'utf8')
    .replace('@CACHE@', CACHE).replace('@ARCHIVOS@', JSON.stringify(['./', './index.html', './manifest.webmanifest'].concat(ICONOS.filter(f => f !== 'compartir.png').map(f => './' + f)))));
  console.log('dist web →', D, '·', (html.length / 1024).toFixed(0) + ' KB · caché', CACHE);
} else {
  if (!salida) salida = android ? path.join(R, 'dist', 'android', 'index.html') : path.join(R, 'index.html');
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.writeFileSync(salida, html);
  console.log(path.relative(R, salida), 'edición ' + edicion, (html.length / 1024).toFixed(0) + ' KB');
}
