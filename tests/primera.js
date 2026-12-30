/* La primera vez: un aparato sin nada guardado. «Jugar» empieza de una, los rivales no juegan sin ti y la guía acompaña.
 * Uso: node tests/primera.js [captura.png] */
const path = require('path'); let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }
const F = 'file://' + path.resolve(__dirname, '../index.html'); let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await pw.chromium.launch(), nueva = async () => { const c = await b.newContext({ viewport: { width: 375, height: 760 }, hasTouch: true, locale: 'es-CO' }), p = await c.newPage(); p.on('pageerror', e => ok(false, 'error de página: ' + e.message)); await p.goto(F); await p.waitForSelector('[data-a="jugarYa"]'); return p; };
  let p = await nueva();
  ok(await p.evaluate(() => !document.querySelector('.arranque [data-a="reto"]')), 'la primera vez la portada solo ofrece «Jugar»');
  ok(await p.evaluate(() => { const W = innerWidth; return [...document.querySelectorAll('.muelle,.muelle button,.arranque')].every(x => x.getBoundingClientRect().right <= W && x.getBoundingClientRect().left >= 0); }), 'nada se sale de la pantalla');
  await p.click('[data-a="jugarYa"]'); await p.waitForSelector('.guia'); if (process.argv[2]) { await p.waitForTimeout(3500); await p.screenshot({ path: process.argv[2] }); }
  const est = () => p.evaluate(() => { const J = NexusUI.G.J; return { n: J.p.n, turno: J.p.turno, fase: J.p.fase, guia: (document.querySelector('.guia') || {}).textContent || '', ac: Motor.acciones(J).length }; });
  let e = await est(); ok(e.n === 0 && e.turno === 0 && e.ac === 1 && /brilla/.test(e.guia), 'empiezas tú, con una sola carta que sirve y la guía a la vista');
  await p.waitForTimeout(4000); e = await est(); ok(e.n === 0, 'nadie juega mientras lees');
  await p.evaluate(() => { const c = document.querySelector('.mano .c.ok'); c.click(); document.querySelector('.mano .c.sel').click(); });
  await p.waitForFunction(() => NexusUI.G.J.p.n > 0); ok(true, 'la primera carta se lanza');
  await p.waitForFunction(() => { const J = NexusUI.G.J; return J.p.fase === 'fin' || (J.p.turno === 0 && J.p.n > 1); }, null, { timeout: 40000 }); ok(true, 'los rivales juegan y vuelve a ti');
  // Si lo primero es un modo de mezclas, sale la hoja de reglas y la mesa espera
  p = await nueva(); await p.evaluate(() => { NexusUI.NP.modo = 'ataque'; NexusUI.iniciar({ modo: 'ataque', jugadores: [{ nombre: 'A', tipo: 'humano' }, { nombre: 'B', tipo: 'bot', nivel: 1 }, { nombre: 'C', tipo: 'bot', nivel: 1 }], semilla: 5 }); });
  await p.waitForSelector('#capa'); await p.waitForTimeout(5000); ok(await p.evaluate(() => NexusUI.G.J.p.n) === 0, 'con la hoja de reglas abierta nada se mueve');
  await p.click('#capa [data-a="cerrar"]'); await p.waitForFunction(() => { const J = NexusUI.G.J; return J.p.turno === 0 || J.p.n > 0; }); ok(true, 'al cerrarla empieza la partida');
  // Guardado bloqueado: avisa
  p = await nueva(); ok(await p.evaluate(async () => { Storage.prototype.setItem = () => { throw new Error('lleno'); }; NexusUI.LS.set('x', 1); await new Promise(r => setTimeout(r, 1200)); return /no deja guardar/.test(document.body.textContent); }), 'avisa si el aparato no deja guardar');
  // Dobles
  ok(await p.evaluate(() => { const J = Motor.crearJuego({ modo: 'clasico', dobles: true, semilla: 3, jugadores: [{ nombre: 'A', tipo: 'humano' }, { nombre: 'B', tipo: 'bot' }] }), p = J.p; p.turno = 0; p.mesa = [{ k: 'carta', e: 'aire', ids: [900], por: -1 }]; J.jug[0].mano = [{ id: 901, e: 'fuego' }, { id: 902, e: 'fuego' }, { id: 903, e: 'agua' }]; const r = Motor.aplicar(J, { t: 'jugar', ids: [901, 902] }, 0); return r.ok && J.jug[0].mano.length === 1 && !Motor.aplicar(Object.assign(J, { cfg: Object.assign({}, J.cfg, { dobles: false }) }), { t: 'jugar', ids: [901, 902] }, 0).ok; }), 'Dobles: dos iguales caen juntas solo si la regla está encendida');
  await b.close(); console.log(mal ? 'FALLA: ' + mal : 'PRIMERA VEZ: todo bien'); process.exit(mal ? 1 : 0);
})();
