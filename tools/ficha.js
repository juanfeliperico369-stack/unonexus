// Ficha de Google Play en diez idiomas: comprueba los textos (tienda/textos.js), saca las imágenes del juego real y arma dist/tienda/.
//   node tools/ficha.js [idioma…] [--textos]     Cada idioma: título, descripciones, portada 1024×500, 7 de celular y 3 de tableta.
// La estructura de carpetas es la de fastlane (metadata/android), por si algún día se sube sola.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), T = require('../tienda/textos.js'), D = path.join(R, 'dist', 'tienda'), arg = process.argv.slice(2), L = arg.filter(a => T[a]).length ? arg.filter(a => T[a]) : Object.keys(T);
let mal = 0; const largo = s => Array.from(s).length;
for (const k of Object.keys(T)) {
  const x = T[k]; [['t', 30], ['c', 80], ['d', 4000]].forEach(([c, m]) => { if (largo(x[c]) > m) { mal++; console.log('✗ ' + k + '.' + c + ' mide ' + largo(x[c]) + ' y el tope es ' + m); } });
  if (x.v.length !== 7 || (x.d.match(/^• /gm) || []).length !== 6 || x.d.split('\n\n').length !== T.es.d.split('\n\n').length) { mal++; console.log('✗ ' + k + ': le falta una parte'); }
}
if (mal) process.exit(1);
console.log('textos: ' + Object.keys(T).length + ' idiomas dentro de los topes de Google Play');
for (const k of L) for (const q of T[k].play) { const d = path.join(D, q); fs.mkdirSync(d, { recursive: true }); [['title', 't'], ['short_description', 'c'], ['full_description', 'd']].forEach(([f, c]) => fs.writeFileSync(path.join(d, f + '.txt'), T[k][c] + '\n')); }
if (arg.includes('--textos')) process.exit(0);
const HTML = path.join(D, 'juego.html'), LUGAR = ['volcan', 'tormenta', 'nexo', 'monte', 'bosque', 'mar', 'aire'], COLOR = ['#c42222', '#257ca2', '#e8a51c', '#308936', '#c42222', '#257ca2', '#308936'];
execFileSync('node', [path.join(R, 'tools/build.js'), '--android', '--canal=play', '--salida=' + HTML]);
const leer = f => fs.readFileSync(path.join(R, 'src', f), 'utf8');
const MARCO = '<!doctype html><meta charset="utf-8"><style>' + leer('fuentes.css') + `body{margin:0;background:#1c1230}#q{position:relative;overflow:hidden}
.f,.f svg{position:absolute;inset:0;width:100%;height:100%}.r{position:absolute;display:grid;place-items:center;text-align:center;color:#1c1230;background:#e4ead9;border:7px solid #1c1230;font:700 74px/1.06 Titulos,"Noto Sans CJK SC","Noto Sans JP","Noto Sans Devanagari",Impact,sans-serif;text-transform:uppercase;transform:rotate(-1.4deg);padding:14px 34px 10px;box-sizing:border-box;text-wrap:balance;word-break:auto-phrase}
.s{position:absolute;display:block;border:9px solid #1c1230;border-radius:34px;box-sizing:border-box}</style><body><script>` + leer('comic.js') + '</script><script>' + leer('arte.js') + '</script>';

// Lleva el juego a cada escena. Son partidas de verdad, jugadas por los bots hasta que la mesa se ve interesante
async function escena(p, n, ancho) {
  await p.evaluate(async ([n, ancho]) => {
    const U = NexusUI, A = U.ACC, z = ms => new Promise(r => setTimeout(r, ms)), P = Progreso.P; if (U.G) { clearTimeout(U.G.timer); A.salir(); } U.cerrarCapa(); localStorage.removeItem('nexus.partida');
    const mesa = async (modo, rivales, bien) => {
      for (let s = 3; s < 160; s++) {
        U.iniciar({ modo, jugadores: [{ nombre: I18N.t('Tú'), tipo: 'humano' }].concat(rivales.map(r => ({ nombre: r, tipo: 'bot', nivel: 2 }))), semilla: s }); const J = U.G.J; let ev = null;
        for (let k = 0; k < 40 && J.p.fase !== 'fin'; k++) { clearTimeout(U.G.timer); if (k > 2 && J.p.turno === 0 && bien(J, ev)) { U.G.ultimo = ev; U.pintarMesaSegura(); clearTimeout(U.G.timer); return; } const r = Motor.aplicar(J, IA.elegir(J)); ev = r.ev; }
        clearTimeout(U.G.timer); A.salir(); U.cerrarCapa();
      }
      throw new Error('no salió una mesa buena en ' + modo);
    };
    const distintos = J => new Set(J.jug[0].mano.map(c => c.e)).size, puede = J => Motor.acciones(J).some(a => a.t === 'jugar');
    if (n === 0) await mesa('clasico', ['Ígnea', 'Marea', 'Raíz'], J => J.jug[0].mano.length === 4 && distintos(J) === 4 && puede(J));
    if (n === 1) await mesa('ataque', ['Centella', 'Savia'], (J, ev) => ev && ev.t === 'jugar' && ev.jugada && ev.jugada.k === 'fusion' && J.jug[0].mano.length >= 3 && distintos(J) >= 3 && Motor.acciones(J).some(a => a.t === 'jugar' && a.ids.length > 1));
    if (n === 2) U.ir('inicio');
    if (n === 3) { A.capitulo({ dataset: { v: '2.0' } }); await z(60); A.pasa(); await z(60); A.pasa(); }
    if (n === 4) { for (let k = 1; k <= 33; k++) P.camp[k] = k % 5 ? 3 : 2; A.campana(); }
    if (n === 5) { A.tipoC({ dataset: { v: 'trazo' } }); U.ir('coleccion'); }
    if (n === 6) await mesa('clasico', ['Ígnea', 'Marea', 'Raíz', 'Céfiro'], J => J.jug[0].mano.length >= 3 && distintos(J) >= 3 && puede(J));
    await z(500); document.getElementById('app').scrollTop = 0; document.querySelectorAll('.aviso,.toast').forEach(x => x.remove());
  }, [n, ancho]);
}
// La imagen espera a que el lugar esté dibujado con la luz del juego (4.0)
const luz = p => p.waitForFunction(() => window.Luz && Luz.activa && Luz.lista === Escena.lugar, null, { timeout: 30000 }).then(() => p.evaluate(() => new Promise(r => { Luz.pedir(); setTimeout(r, 900); })));
async function idioma(b, k) {
  const x = T[k], img = f => path.join(D, x.play[0], 'images', f); ['phoneScreenshots', 'tenInchScreenshots'].forEach(d => fs.mkdirSync(img(d), { recursive: true }));
  const juego = async (w, h, e) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: e }), p = await c.newPage(); p.setDefaultTimeout(12e4); p.on('pageerror', er => { mal++; console.log('✗ ' + k + ': ' + er.message); });
    await p.addInitScript(l => { try { if (!localStorage.getItem('nexus.ajustes')) localStorage.setItem('nexus.ajustes', JSON.stringify({ idioma: l, velocidad: 'normal', quieto: true, sonido: false, musica: false, tutorial: true })); } catch (er) {} }, k);
    await p.goto('file://' + HTML + '?lang=' + k + '&graficos=medios&hora=0.42'); await p.waitForFunction(() => window.NexusUI && document.querySelector('.rueda')); await p.evaluate(() => { const P = Progreso.P; P.nivel = 24; P.prologo = 1; Progreso.CAMINO.slice(0, 24).forEach(o => { P.items[o.clave] = 1; }); NexusUI.ir('inicio'); }); return p;
  };
  const m = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage(); await m.setContent(MARCO); await m.evaluate(() => { window.Arte.instalar(); window.Arte.estilo = 'tinta'; return document.fonts.ready; });
  const cel = await juego(412, 736, 2.13);
  for (let n = 0; n < 7; n++) {
    await escena(cel, n); await luz(cel); const s = 'data:image/png;base64,' + (await cel.screenshot()).toString('base64');
    await m.evaluate(async ([s, t, lugar, col, k, caos]) => {
      document.querySelectorAll('#q').forEach(e => e.remove()); const q = document.createElement('div'); q.id = 'q'; q.style.cssText = 'width:1080px;height:1920px';
      q.innerHTML = '<div class="f">' + Comic.lugar(lugar) + '</div><div class="r" style="left:50px;top:46px;width:980px;height:238px;box-shadow:12px 12px 0 ' + col + '"><span></span></div><img class="s" style="left:101px;top:326px;width:878px;height:1568px;box-shadow:16px 16px 0 #1c1230">';
      q.querySelector('svg').setAttribute('preserveAspectRatio', 'xMidYMid slice'); const e = q.querySelector('.r span'), i = q.querySelector('img'); document.documentElement.lang = k; e.textContent = t; i.src = s; if (caos) q.insertAdjacentHTML('beforeend', '<div style="position:absolute;left:40px;top:1010px;width:430px;height:430px;border:9px solid #1c1230;border-radius:10px 34px 12px 28px;overflow:hidden;background:#e4ead9;box-shadow:0 0 0 7px #e4ead9,18px 18px 0 7px #1c1230;transform:rotate(-5deg)">' + Comic.cara('Caos', 'alegre') + '</div><div style="position:absolute;left:400px;top:1040px;width:660px;transform:rotate(4deg)">' + Comic.golpe(caos, '#c42222', 'estallido') + '</div>'); document.body.appendChild(q); await i.decode(); await document.fonts.ready;
      let f = 88; const R = q.querySelector('.r'); while (f > 40) { R.style.fontSize = f + 'px'; if (e.scrollWidth <= 900 && e.offsetHeight <= 200) break; f -= 2; }
    }, [s, x.v[n], LUGAR[n], COLOR[n], k, n ? '' : (k === 'es' ? '¡' : '') + leer('textos/' + k + '.txt').split('\n')[leer('textos/es.txt').split('\n').indexOf('Caos')].toUpperCase() + '!']);
    await (await m.$('#q')).screenshot({ path: img('phoneScreenshots/' + (n + 1) + '.jpg'), type: 'jpeg', quality: 88 });
  }
  await cel.context().close();
  const tab = await juego(1280, 720, 1.5); for (const [i, n] of [0, 2, 4].entries()) { await escena(tab, n); await luz(tab); await tab.screenshot({ path: img('tenInchScreenshots/' + (i + 1) + '.jpg'), type: 'jpeg', quality: 88 }); } await tab.context().close();
  // Portada 1024×500
  await m.setViewportSize({ width: 1080, height: 600 });
  const linea = i => leer('textos/' + k + '.txt').split('\n')[i], es = leer('textos/es.txt').split('\n'), nom = {}; ['Fuego', 'Agua', 'Caos', 'Tierra', 'Aire'].forEach(q => { nom[q.toUpperCase()] = linea(es.indexOf(q)).toUpperCase(); });
  await m.evaluate(([t, nom]) => {
    document.querySelectorAll('#q').forEach(e => e.remove()); const A = window.Arte, q = document.createElement('div'); q.id = 'q'; q.style.cssText = 'width:1024px;height:500px';
    const carta = (e, x, y, r) => '<div style="position:absolute;left:' + x + 'px;top:' + y + 'px;transform:rotate(' + r + 'deg);filter:drop-shadow(8px 9px 0 #1c1230)"><svg viewBox="0 0 140 200" width="150" height="214">' + A.frente(e, 'tinta') + '</svg></div>';
    q.innerHTML = '<div class="f">' + Comic.lugar('nexo') + '</div><div style="position:absolute;left:46px;top:34px">' + Comic.rotulo() + '</div>' + carta('fuego', 500, 222, -16) + carta('agua', 594, 200, -8) + carta('caos', 688, 190, 0) + carta('tierra', 782, 200, 8) + carta('aire', 870, 222, 16) +
      '<div class="r" style="left:44px;bottom:38px;border-width:5px;padding:12px 20px 9px;max-width:430px;box-shadow:7px 7px 0 #c42222"><span></span></div>';
    q.querySelector('.f svg').setAttribute('preserveAspectRatio', 'xMidYMid slice'); q.querySelectorAll('svg')[1].setAttribute('width', 420); q.querySelectorAll('text').forEach(x => { if (nom[x.textContent]) x.textContent = nom[x.textContent]; }); document.body.appendChild(q);
    const e = q.querySelector('.r span'), R = q.querySelector('.r'); e.textContent = t; let f = 30; e.style.whiteSpace = 'nowrap'; while (f > 16) { R.style.fontSize = f + 'px'; if (R.scrollWidth <= 425) break; f--; }
  }, [x.l, nom]);
  await (await m.$('#q')).screenshot({ path: img('featureGraphic.png') }); await m.context().close();
  fs.copyFileSync(path.join(R, 'web/icon-512.png'), img('icon.png'));
  x.play.slice(1).forEach(q => fs.cpSync(path.join(D, x.play[0], 'images'), path.join(D, q, 'images'), { recursive: true }));
  console.log('  ✓ ' + k + ' → ' + x.play.join(', '));
}
(async () => {
  const b = await require('playwright').chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), cola = L.slice();
  await Promise.all([0, 1, 2].map(async () => { while (cola.length) await idioma(b, cola.shift()); })); await b.close(); fs.rmSync(HTML);
  console.log(mal ? 'FALLÓ ✘' : 'ficha lista en dist/tienda/'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
