// Página de descargas: node tools/descargas.js carpeta (con los archivos de la versión y SHA256SUMS.txt adentro). La usa tools/paquete.sh
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2], V = require('../package.json').version, F = fs.readdirSync(D);
const w = { NexusConfig: null }; new Function('window', fs.readFileSync(path.join(__dirname, '../src/config.js'), 'utf8'))(w); const C = w.NexusConfig;
const peso = f => (fs.statSync(path.join(D, f)).size / 1048576).toFixed(1).replace('.', ',') + ' MB';
const boton = (fin, t, s) => { const f = F.find(x => x === 'NexusCaos-' + V + fin); return f ? '<a class="b" href="' + f + '" download><b>' + t + '</b><small>' + s + ' · ' + peso(f) + '</small></a>' : ''; };
const T = [['play', 'Google Play'], ['ios', 'App Store'], ['steam', 'Steam'], ['epic', 'Epic Games'], ['microsoft', 'Microsoft Store'], ['amazon', 'Amazon']];
const tiendas = T.map(([k, n]) => C.tiendas[k] ? '<a class="b t" href="' + C.tiendas[k] + '"><b>' + n + '</b></a>' : '<span class="b t no"><b>' + n + '</b><small>pronto</small></span>').join('');
fs.writeFileSync(path.join(D, 'index.html'), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0d0b0a">
<title>Descargar NEXUS CAOS ${V}</title><link rel="icon" href="../favicon-32.png">
<style>
body{margin:0;background:#0d0b0a;color:#0d0b0a;font:17px/1.5 system-ui,sans-serif}
main{max-width:860px;margin:0 auto;background:#efe6d0;padding:0 22px 48px}
.cab{display:block;width:calc(100% + 44px);margin:0 -22px 22px;border-bottom:6px solid #0d0b0a}
h1{font:900 2.1rem/1.05 Impact,"Arial Narrow",sans-serif;letter-spacing:.02em;margin:.2em 0}h1 b{color:#c42222}
h2{font:900 1.25rem/1.1 Impact,"Arial Narrow",sans-serif;letter-spacing:.03em;margin:1.8em 0 .6em}
.r{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.b{display:block;padding:14px 16px;border:4px solid #0d0b0a;border-radius:3px 12px 5px 10px;background:#fff8e6;color:#0d0b0a;text-decoration:none;box-shadow:6px 6px 0 #0d0b0a}
.b b{display:block;font-size:1.12rem}.b small{color:#4a443d}.b.p{background:#c42222;color:#efe6d0}.b.p small{color:#f3d9c4}
.b.no{box-shadow:none;background:none;border-style:dashed;opacity:.72}a.b:hover{transform:translate(2px,2px);box-shadow:4px 4px 0 #0d0b0a}
a:focus-visible{outline:4px solid #2a78b8;outline-offset:3px}pre{font:12px/1.5 monospace;white-space:pre-wrap;word-break:break-all;background:#ddd2b6;padding:12px}
</style></head><body><main>
<img class="cab" src="../compartir.png" alt="Nexus Caos: cinco cartas de elementos bajo un sol negro" width="1200" height="630" style="height:auto">
<h1>NEXUS <b>CAOS</b> ${V}</h1>
<p>El juego completo, gratis. Funciona sin internet y la partida se guarda en tu equipo.</p>
<div class="r"><a class="b p" href="../"><b>Jugar ya en el navegador</b><small>Se puede instalar como app</small></a>
${boton('.apk', 'Android', 'APK para Android 7 o más nuevo')}${boton('-Windows.zip', 'Windows', 'Windows 10 y 11')}${boton('-Mac.zip', 'Mac', 'Intel y Apple, macOS 11 o más nuevo')}${boton('-Linux.tar.gz', 'Linux', '64 bits')}${boton('-un-archivo.html', 'Un solo archivo', 'Se abre con doble clic en cualquier equipo')}</div>
<h2>La primera vez que lo abras</h2>
<p><b>Android</b> pide permiso para instalar apps de tu navegador. <b>Windows</b> muestra «Protegió su PC»: elige <i>Más información</i> y <i>Ejecutar de todas formas</i>. En <b>Mac</b>, ábrelo una vez y luego permítelo en <i>Ajustes del Sistema → Privacidad y seguridad</i>. Salen esos avisos porque las descargas directas aún no llevan la firma de pago de Microsoft ni de Apple. En <b>Linux</b>, <code>instalar.sh</code> lo pone en el menú.</p>
<h2>Cómpralo para apoyarnos</h2>
<p>El mismo juego, sin anuncios y con todo abierto para siempre, por ${C.precios.completo}.</p>
<div class="r">${tiendas}</div>${C.donar ? '<h2>Donar</h2><div class="r"><a class="b" href="' + C.donar + '"><b>Hacer una donación</b><small>Es opcional</small></a></div>' : ''}
<h2>Comprueba que es auténtico</h2>
<p>${F.includes('NOTAS.md') ? '<a href="NOTAS.md">Notas de la versión</a> · ' : ''}${F.includes('FIRMAS.txt') ? '<a href="FIRMAS.txt">Firma de la APK</a> · ' : ''}<a href="SHA256SUMS.txt">Sumas SHA-256</a></p>
<pre>${fs.readFileSync(path.join(D, 'SHA256SUMS.txt'), 'utf8').trim()}</pre>
<p><a href="../privacidad.html">Política de privacidad</a></p>
<p><small>© 2026 OneZero · Infinite Tree. Todos los derechos reservados.</small></p>
</main></body></html>
`);
