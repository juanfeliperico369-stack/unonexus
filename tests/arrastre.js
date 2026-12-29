// Colocar, tirar y acomodar cartas con el dedo y con el ratón, y pantallas con muesca, botones o gestos: node tests/arrastre.js [carpeta de fotos]
'use strict';
const { chromium } = require('playwright'), path = require('path'), FOTOS = process.argv[2];
let fallos = 0; const ok = (c, t, x) => { console.log((c ? '  ✓ ' : '  ✗ ') + t + (c || x == null ? '' : ' → ' + JSON.stringify(x))); if (!c) fallos++; };
// Tú y dos rivales quietos, con las manos puestas a dedo; las reglas son las del motor
const MESA = (modo, tu, mesa, turno) => { const U = NexusUI; U.iniciar({ modo, jugadores: [{ nombre: 'Tú', tipo: 'humano' }, { nombre: 'Ígnea', tipo: 'bot', nivel: 1 }, { nombre: 'Marea', tipo: 'bot', nivel: 1 }], semilla: 5 }); clearTimeout(U.G.timer);
  const J = U.G.J; let n = 900; J.p.turno = turno || 0; J.jug[0].mano = tu.map(e => ({ id: n++, e })); const m = J.p.mesa[J.p.mesa.length - 1]; m.e = mesa; U.G.ritualPend = false; document.querySelectorAll('.vuelo').forEach(x => x.remove()); U.pintarMesaSegura(); clearTimeout(U.G.timer); };
const VER = () => { const J = NexusUI.G && NexusUI.G.J, v = J && NexusUI.vistaActual(); return { mano: v ? v.mano.map(c => c.e) : [], orden: [...document.querySelectorAll('.mano .c')].map(c => c.getAttribute('aria-label')), mesa: v ? v.mesa[v.mesa.length - 1] : 0, copias: document.querySelectorAll('.lleva').length, huecos: document.querySelectorAll('.hueco').length, sel: NexusUI.G ? NexusUI.G.sel.length : 0, aviso: document.querySelector('#aviso.on') ? document.querySelector('#aviso').textContent : '' }; };
(async () => {
  const b = await chromium.launch(), errores = [];
  async function abrir(w, h, tactil) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tactil, isMobile: tactil, deviceScaleFactor: 1 }), p = await c.newPage(); p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('nexus.ajustes', JSON.stringify({ idioma: 'es', velocidad: 'rapida', sonido: false, musica: false, tutorial: true })); } catch (e) {} });
    await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.NexusUI && document.querySelector('.rueda'));
    const cdp = await c.newCDPSession(p), tq = (t, x, y) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' || t === 'touchCancel' ? [] : [{ x, y }] });
    const D = tactil ? { baja: (x, y) => tq('touchStart', x, y), va: (x, y) => tq('touchMove', x, y), sube: () => tq('touchEnd'), corta: () => tq('touchCancel') } : { baja: async (x, y) => { await p.mouse.move(x, y); await p.mouse.down(); }, va: (x, y) => p.mouse.move(x, y), sube: () => p.mouse.up() };
    const caja = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, b: r.bottom, r: r.right }; }, s);
    const carta = k => caja('.mano .c:nth-child(' + k + ')');
    const ruta = async (a, z, n, ms) => { for (let k = 1; k <= n; k++) { await D.va(a.x + (z.x - a.x) * k / n, a.y + (z.y - a.y) * k / n); await p.waitForTimeout(ms); } };
    // Un tiro completo con la hora exacta de cada punto, para que un equipo cargado no lo vuelva lento
    const tiro = (a, z) => { const t0 = Date.now() / 1000, L = [], manda = (q, x, y, dt) => L.push(tactil ? cdp.send('Input.dispatchTouchEvent', { type: q, touchPoints: q === 'touchEnd' ? [] : [{ x, y }], timestamp: t0 + dt })
      : cdp.send('Input.dispatchMouseEvent', { type: { touchStart: 'mousePressed', touchMove: 'mouseMoved', touchEnd: 'mouseReleased' }[q], x, y, button: 'left', buttons: q === 'touchEnd' ? 0 : 1, clickCount: 1, timestamp: t0 + dt }));
      manda('touchStart', a.x, a.y, 0); for (let k = 1; k <= 6; k++) manda('touchMove', a.x + (z.x - a.x) * k / 6, a.y + (z.y - a.y) * k / 6, k * .016); manda('touchEnd', z.x, z.y, .106); return Promise.all(L); };
    // Se espera por estado, no por reloj: hasta que la carta soltada llegó o volvió a su puesto
    const quieta = async () => { await p.waitForTimeout(140); await p.waitForFunction(() => !document.querySelector('.lleva,.mano .hueco'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(120); };
    const hay = s => p.waitForSelector(s, { state: 'attached', timeout: 6000 }).then(() => true, () => false);
    return { quieta, hay, p, D, caja, carta, ruta, tiro, ver: () => p.evaluate(VER), poner: (...a) => p.evaluate('(' + MESA + ')(...' + JSON.stringify(a) + ')').then(() => p.waitForTimeout(700)), foto: n => FOTOS ? p.screenshot({ path: path.join(FOTOS, n + '.png') }) : 0, cierra: () => c.close() };
  }
  async function lote(nombre, w, h, tactil) {
    const T = await abrir(w, h, tactil), { p, D } = T, q = n => nombre + ': ' + n; let v, c, m;
    // Colocar
    await T.poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); c = await T.carta(1); m = await T.caja('.tablero');
    await D.baja(c.x, c.y); await T.ruta(c, { x: m.x, y: m.y + (tactil ? c.h * .3 : 0) }, 12, 12); await p.waitForTimeout(350);
    ok(await T.hay('.tablero.recibe'), q('la mesa se enciende al acercar una carta que sirve')); await T.foto(nombre + '-lleva');
    await D.sube(); await T.quieta(); v = await T.ver();
    ok(v.mano.length === 2 && v.mesa.e === 'fuego' && !v.copias && !v.huecos, q('soltarla en la mesa la juega'), v);
    // Tirar: el dedo suelta antes de llegar
    await T.poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); c = await T.carta(1); m = await T.caja('.tablero'); const u = { x: c.x + (m.x - c.x) * .3, y: c.y + (m.y - c.y) * .3 };
    await T.tiro(c, u); await T.quieta(); v = await T.ver();
    ok(v.mano.length === 2 && v.mesa.e === 'fuego', q('tirarla hacia la mesa la juega'), v);
    // Soltarla a medio camino, sin apuntar ni tirar: si sirve, se juega; si no, vuelve callada
    for (const [e, n] of [['fuego', 2], ['tierra', 3]]) { await T.poner('clasico', [e, 'agua', 'aire'], 'aire'); c = await T.carta(1); m = await T.caja('.tablero'); const h = await T.caja('.mano'), k = { x: c.x + (m.x - c.x) * .5, y: Math.min(c.y + (m.y - c.y) * .5, w > h.w * 1.6 ? 1e4 : h.t - 12) };
      await D.baja(c.x, c.y); await T.ruta(c, k, 8, 14); await p.waitForTimeout(220); await D.sube(); await T.quieta(); v = await T.ver(); ok(v.mano.length === n && !v.copias && !v.huecos, q('a medio camino, ' + (n === 2 ? 'la que sirve se juega' : 'la que no sirve vuelve')), v); }
    // Celular atascado: la página se congela mientras el dedo va y suelta
    await T.poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); c = await T.carta(1); m = await T.caja('.tablero'); await D.baja(c.x, c.y); await p.waitForTimeout(60); const atasco = p.evaluate(() => { const f = performance.now() + 500; while (performance.now() < f); });
    await Promise.all([D.va(c.x + 14, c.y - 14), D.va((c.x + m.x) / 2, (c.y + m.y) / 2), D.va(m.x, m.y), D.sube(), atasco]); await T.quieta(); v = await T.ver();
    ok(v.mano.length === 2 && v.mesa.e === 'fuego' && !v.copias, q('si el celular se atasca, vale donde se soltó'), v);
    // Llevarla despacio a medio camino y soltar: no se juega
    await T.poner('clasico', ['fuego', 'tierra', 'agua'], 'aire'); c = await T.carta(1); await D.baja(c.x, c.y); await T.ruta(c, { x: c.x, y: c.y - 24 }, 6, 20); await p.waitForTimeout(160); await D.sube(); await T.quieta(); v = await T.ver();
    ok(v.mano.length === 3 && !v.copias && !v.huecos, q('soltarla sin querer la devuelve a la mano'), v);
    // Carta que no sirve
    c = await T.carta(2); m = await T.caja('.tablero'); await D.baja(c.x, c.y); await T.ruta(c, { x: m.x, y: m.y + 20 }, 10, 12); await p.waitForTimeout(300);
    ok(await T.hay('.tablero.niega'), q('la mesa avisa si no sirve')); await D.sube(); await T.quieta(); v = await T.ver();
    ok(v.mano.length === 3 && !v.copias && !v.huecos && /no vence/.test(v.aviso), q('la que no sirve vuelve y dice por qué'), v);
    // Acomodar la mano, y que siga así después de repintar
    const antes = (await T.ver()).orden; c = await T.carta(1); const z = await T.carta(3); await D.baja(c.x, c.y); await T.ruta(c, { x: z.x + 6, y: z.y }, 16, 24); await p.waitForTimeout(250); await D.sube(); await T.quieta(); v = await T.ver();
    ok(v.orden.join() === [antes[1], antes[2], antes[0]].join(), q('se puede cambiar una carta de lugar'), [antes, v.orden]);
    await p.evaluate(() => NexusUI.pintarMesaSegura()); ok((await T.ver()).orden.join() === v.orden.join() && v.mano.length === 3, q('la mano recuerda el orden'));
    // Robar del mazo
    await T.poner('clasico', ['tierra', 'agua'], 'aire'); m = await T.caja('.mazo .toma'); c = await T.caja('.mano'); await D.baja(m.x, m.y); await T.ruta(m, { x: c.x, y: c.y }, 10, 12); await T.foto(nombre + '-robar'); await D.sube(); await T.quieta(); v = await T.ver();
    ok(v.mano.length === 3 && !v.copias, q('del mazo a la mano roba una'), v);
    // Fuera de turno
    await T.poner('clasico', ['fuego', 'tierra', 'agua'], 'aire', 1); c = await T.carta(1); m = await T.caja('.tablero'); await D.baja(c.x, c.y); await T.ruta(c, m, 10, 12); await p.evaluate(() => { NexusUI.G.globos = { 1: { t: 'Hola', hasta: Date.now() + 9e3 } }; NexusUI.pintarMesaSegura(); });
    ok((await T.ver()).copias === 1, q('la mesa se repinta sin quitar la carta del dedo')); await D.sube(); await T.quieta(); v = await T.ver(); ok(v.mano.length === 3 && /turno/.test(v.aviso) && !v.copias, q('fuera de turno vuelve a la mano'), v);
    // Mezcla: elegir una y arrastrar la otra
    await T.poner('ataque', ['fuego', 'agua', 'metal', 'madera'], 'aire'); const par = await p.evaluate(() => { const v = NexusUI.vistaActual(), a = v.acciones.find(a => a.t === 'jugar' && a.ids.length === 2); return a && a.ids; });
    if (par) { const de = id => T.caja('.mano .c[data-id="' + id + '"]'); await p.click('.mano .c[data-id="' + par[0] + '"]'); await p.waitForTimeout(250); c = await de(par[1]); m = await T.caja('.tablero'); await D.baja(c.x, c.y); await T.ruta(c, { x: m.x, y: m.y + 20 }, 10, 12); await p.waitForTimeout(200); await D.sube(); await T.quieta(); v = await T.ver(); ok(v.mano.length === 2 && v.mesa.k !== 'carta', q('elegir una y arrastrar la otra lanza la mezcla'), v); } else ok(false, q('hay mezcla de prueba'));
    // Salir con una carta en el dedo
    await T.poner('clasico', ['fuego', 'tierra'], 'aire'); c = await T.carta(1); await D.baja(c.x, c.y); await T.ruta(c, { x: c.x, y: c.y - 60 }, 6, 10); await p.evaluate(() => NexusUI.ir('inicio')); await p.waitForTimeout(80); ok(!(await T.ver()).copias, q('al salir no queda ninguna carta suelta')); await D.sube();
    if (D.corta) { await T.poner('clasico', ['fuego', 'tierra'], 'aire'); c = await T.carta(1); m = await T.caja('.tablero'); await D.baja(c.x, c.y); await T.ruta(c, m, 6, 10); await D.corta(); await p.waitForTimeout(400); v = await T.ver(); ok(v.mano.length === 2 && !v.copias && !v.huecos, q('si el sistema corta el gesto, la carta vuelve'), v); }
    await T.cierra();
  }
  // Bordes: nada importante debajo de la muesca ni de la barra, y la página no se mueve
  async function bordes(w, h, st, sr, sb, sl) {
    const T = await abrir(w, h, true), { p, D } = T, n = w + '×' + h + ' [' + [st, sr, sb, sl] + ']'; await p.evaluate(a => NexusBordes(...a), [st, sr, sb, sl]);
    const fuera = () => p.evaluate(([w, h, st, sr, sb, sl]) => [...document.querySelectorAll('#app button,#app .mano .c')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.left < sl - 1 || r.right > w - sr + 1 || r.top < st - 1 || r.bottom > h - sb + 1); }).map(x => (x.dataset.a || x.className) + ' ' + JSON.stringify(x.getBoundingClientRect())), [w, h, st, sr, sb, sl]);
    await p.waitForTimeout(500); let f = await fuera(); ok(!f.length, n + ': inicio dentro de los bordes', f); await T.foto('borde-' + w + 'x' + h + '-' + sb + '-inicio');
    for (const m of ['clasico', 'ataque']) { await T.poner(m, m === 'ataque' ? ['fuego', 'agua', 'metal', 'madera', 'hielo', 'rayo', 'aire'] : ['fuego', 'tierra', 'agua'], 'aire'); f = await fuera(); ok(!f.length, n + ': ' + m + ' dentro de los bordes', f); await T.foto('borde-' + w + 'x' + h + '-' + sb + '-' + m); }
    await D.baja(w / 2, h / 3); await T.ruta({ x: w / 2, y: h / 3 }, { x: w / 2, y: h * .8 }, 8, 8); await D.sube(); const s = await p.evaluate(() => [scrollY, document.getElementById('app').scrollTop, document.body.getBoundingClientRect().top]); ok(s.join() === '0,0,0', n + ': la mesa no se mueve como una página', s);
    await T.cierra();
  }
  const cual = process.env.PARTE;
  await Promise.all([lote('dedo', 412, 860, true), lote('raton', 1280, 720, false), lote('acostado', 800, 360, true),
    (async () => { await bordes(360, 640, 24, 0, 48, 0); await bordes(412, 915, 40, 0, 16, 0); await bordes(915, 412, 0, 0, 16, 40); })(),
    (async () => { await bordes(780, 360, 0, 48, 0, 30); await bordes(673, 841, 30, 0, 16, 0); await bordes(1280, 800, 24, 0, 48, 0); await bordes(320, 568, 0, 0, 0, 0); })()].map(x => x.catch(e => ok(false, 'prueba interrumpida', String(e.message).slice(0, 300)))));
  ok(!errores.length, 'Sin errores de consola', errores); await b.close(); console.log(fallos ? 'FALLAS: ' + fallos : 'OK ✔'); process.exit(fallos ? 1 : 0);
})();
