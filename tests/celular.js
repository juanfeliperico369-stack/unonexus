// La APK en un Android de verdad (emulador o celular con depuración): bordes, botones o gestos, arrastre, teclado, giro y «atrás».
// node tests/celular.js <apk> <paquete> [carpeta de fotos]
'use strict';
const { _android } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const [apk, pkg, FOTOS = 'fotos'] = process.argv.slice(2); fs.mkdirSync(FOTOS, { recursive: true });
let fallos = 0; const ok = (c, t, x) => { console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || x == null ? '' : ' → ' + JSON.stringify(x).slice(0, 900))); if (!c) fallos++; };
const z = ms => new Promise(r => setTimeout(r, ms)), sh = (...a) => execFileSync('adb', ['shell', ...a], { encoding: 'utf8' }).trim();
const MESA = (modo, tu, mesa) => { const U = NexusUI; U.AJ && Object.assign(U.AJ, { tutorial: true }); U.iniciar({ modo, jugadores: [{ nombre: 'Tú', tipo: 'humano' }, { nombre: 'Ígnea', tipo: 'bot', nivel: 1 }, { nombre: 'Marea', tipo: 'bot', nivel: 1 }], semilla: 5 }); clearTimeout(U.G.timer);
  const J = U.G.J; let n = 900; J.p.turno = 0; J.jug[0].mano = tu.map(e => ({ id: n++, e })); J.p.mesa[J.p.mesa.length - 1].e = mesa; U.G.ritualPend = false; const c = document.getElementById('capa'); if (c) c.remove(); document.querySelectorAll('.vuelo').forEach(x => x.remove()); U.pintarMesaSegura(); clearTimeout(U.G.timer); };
const VER = () => { const G = NexusUI.G, v = G && NexusUI.vistaActual(), q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, s = getComputedStyle(document.documentElement);
  return { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, pantalla: NexusUI.pantalla, bordes: ['--st', '--sr', '--sb', '--sl'].map(k => parseFloat(s.getPropertyValue(k)) || 0), mano: v ? v.mano.length : 0, mesa: v ? v.mesa[v.mesa.length - 1].e : '', carta: q('.mano .c'), tablero: q('.tablero'), capa: !!document.getElementById('capa'), corre: [scrollY, document.getElementById('app').scrollTop], cartas: [...document.querySelectorAll('.mano .c')].map(c => c.getAttribute('aria-label')),
    fuera: [...document.querySelectorAll('#app button')].filter(x => { const r = x.getBoundingClientRect(), k = ['--st', '--sr', '--sb', '--sl'].map(k => parseFloat(s.getPropertyValue(k)) || 0); return r.width && (r.top < k[0] - 1 || r.right > innerWidth - k[1] + 1 || r.bottom > innerHeight - k[2] + 1 || r.left < k[3] - 1); }).length }; };
(async () => {
  const [d] = await _android.devices(); if (!d) throw new Error('No hay ningún Android conectado'); const api = +sh('getprop', 'ro.build.version.sdk'); console.log('Android API ' + api + ' ' + d.model());
  execFileSync('adb', ['install', '-r', apk]); sh('settings', 'put', 'system', 'accelerometer_rotation', '0'); sh('settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
  // Gira de verdad y espera a que la página lo note (cada Android lo pide de una forma)
  const girar = async (k, p) => { sh('settings', 'put', 'system', 'user_rotation', String(k)); for (const c of [['cmd', 'window', 'user-rotation', 'lock', String(k)], ['cmd', 'window', 'set-user-rotation', 'lock', String(k)]]) try { sh(...c); } catch (e) {} await p.waitForFunction(k => (innerWidth > innerHeight) === !!k, k, { timeout: 20000 }).catch(() => {}); await z(1200); };
  const foto = n => d.screenshot({ path: path.join(FOTOS, 'api' + api + '-' + n + '.png') }).catch(() => {});
  await z(20000); // recién encendido, Android actualiza sus servicios y cierra apps
  const vuelta = async nav => {
    if (api >= 29) { sh('cmd', 'overlay', 'enable-exclusive', '--category', 'com.android.internal.systemui.navbar.' + nav); await z(5000); }
    sh('am', 'force-stop', pkg); sh('am', 'start', '-n', pkg + '/com.infinitetree.nexuscaos.MainActivity'); await z(6000);
    const vista = await d.webView({ pkg }, { timeout: 90000 }), p = await vista.page(), errores = []; p.on('pageerror', e => errores.push(e.message)); await p.waitForFunction(() => window.NexusUI && document.querySelector('.rueda'), null, { timeout: 60000 });
    await p.evaluate(() => { const c = document.getElementById('capa'); if (c) c.remove(); }); const n = nav + ': ', ver = () => p.evaluate(VER), poner = (...a) => p.evaluate('(' + MESA + ')(...' + JSON.stringify(a) + ')').then(() => z(1500));
    const desliza = (a, b, ms, v) => sh('input', 'swipe', ...[a[0], a[1], b[0], b[1]].map(x => String(Math.round(x * v.dpr))), String(ms));
    let v = await ver(); ok(!v.fuera, n + 'inicio dentro de los bordes', v); await foto(nav + '-inicio');
    const pant = sh('wm', 'size').match(/(\d+)x(\d+)/); ok(Math.abs(v.h * v.dpr - pant[2]) < 4 && Math.abs(v.w * v.dpr - pant[1]) < 4, n + 'ocupa la pantalla entera', [v.w * v.dpr, v.h * v.dpr, pant[0]]);
    await poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); v = await ver(); ok(!v.fuera, n + 'mesa dentro de los bordes', v); await foto(nav + '-mesa');
    desliza(v.carta, v.tablero, 500, v); await z(1200); v = await ver(); ok(v.mano === 2 && v.mesa === 'fuego', n + 'colocar una carta con el dedo', v); await foto(nav + '-jugada');
    await poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); v = await ver(); desliza(v.carta, [v.carta[0] + (v.tablero[0] - v.carta[0]) * .35, v.carta[1] + (v.tablero[1] - v.carta[1]) * .35], 90, v); await z(1200); v = await ver(); ok(v.mano === 2, n + 'tirar una carta', v);
    await poner('clasico', ['tierra', 'fuego', 'agua'], 'aire'); v = await ver(); const c0 = v.cartas.join(); desliza([6, v.carta[1]], [v.w * .55, v.carta[1]], 220, v); await z(900); v = await ver(); ok(v.pantalla === 'mesa' && !v.capa, n + 'deslizar desde el borde en la mano no sale del juego', v);
    desliza([v.w / 2, v.h * .3], [v.w / 2, v.h * .62], 200, v); await z(500); v = await ver(); ok(v.corre.join() === '0,0', n + 'la mesa no se corre como una página', v.corre);
    sh('input', 'keyevent', '4'); await z(900); v = await ver(); ok(v.capa && v.pantalla === 'mesa', n + '«atrás» abre el menú de la mesa', v);
    await p.evaluate(() => { document.getElementById('capa').remove(); }); await girar(1, p); await p.evaluate(() => NexusUI.pintarMesaSegura()); v = await ver(); ok(v.w > v.h && !v.fuera, n + 'acostado, dentro de los bordes', v); await foto(nav + '-acostado');
    await poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); v = await ver(); desliza(v.carta, v.tablero, 500, v); await z(1200); v = await ver(); ok(v.mano === 2, n + 'acostado, colocar una carta', v);
    await girar(0, p); await p.evaluate(() => NexusUI.ir('ajustes')); await z(600); const campo = await p.evaluate(() => { const i = document.querySelector('[data-c=minombre]'); i.scrollIntoView({ block: 'end' }); const r = i.getBoundingClientRect(); return [r.left + 30, r.top + r.height / 2]; });
    v = await ver(); const alto = v.h; sh('input', 'tap', String(Math.round(campo[0] * v.dpr)), String(Math.round(campo[1] * v.dpr))); await z(3000); await foto(nav + '-teclado');
    const tecl = await p.evaluate(() => { const r = document.querySelector('[data-c=minombre]').getBoundingClientRect(); return { alto: innerHeight, abajo: r.bottom, foco: document.activeElement.dataset.c }; }); ok(tecl.foco === 'minombre' && tecl.abajo <= tecl.alto, n + 'el teclado no tapa lo que se escribe', [alto, tecl]); if (tecl.alto < alto - 80) sh('input', 'keyevent', '4');
    ok(!errores.length, n + 'sin errores', errores);
  };
  for (const nav of api >= 29 ? ['threebutton', 'gestural'] : ['botones']) {
    const antes = fallos; try { await vuelta(nav); } catch (e) {
      const muerte = execFileSync('sh', ['-c', 'adb logcat -d | grep -E "Killing .*' + pkg + '|FATAL EXCEPTION|Fatal signal" | tail -3'], { encoding: 'utf8' }); console.log('  … ' + nav + ' se cortó: ' + String(e.message).split('\n')[0] + '\n' + muerte);
      if (/FATAL|Fatal signal/.test(muerte) || !/dying proc/.test(muerte)) throw e; fallos = antes; await z(15000); await vuelta(nav); } // solo se repite si el sistema cerró la app por un servicio suyo
  }
  await d.close(); console.log(fallos ? 'FALLAS: ' + fallos : 'OK ✔'); process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
