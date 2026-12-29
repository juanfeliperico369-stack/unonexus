/* El motor de luz (4.0): enciende, dibuja los quince lugares sin errores, obedece los ajustes y, si falla, el juego sigue con el fondo de siempre.
 * Uso: node tests/luz.js — fuerza WebGL por procesador, así que las imágenes son pequeñas. */
const path = require('path'); let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }
const F = 'file://' + path.resolve(__dirname, '../index.html'); let mal = 0; const ok = (c, t) => { console.log((c ? '  ✓ ' : '  ✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const abrir = async (q, aj) => { const c = await b.newContext({ viewport: { width: 260, height: 460 }, deviceScaleFactor: 1 }), p = await c.newPage(); p.errores = []; p.on('pageerror', e => p.errores.push(e.message)); p.on('console', m => { if (/^luz /.test(m.text())) p.errores.push(m.text()); }); await p.addInitScript(a => { window.NEXUS_LUZ_AVISA = 1; localStorage.setItem('nexus.ajustes', JSON.stringify(Object.assign({ tutorial: true, sonido: false, musica: false, idioma: 'es' }, a))); }, aj || {}); await p.goto(F + q); await p.waitForFunction(() => window.NexusUI && document.querySelector('.rueda')); return p; };
  const media = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => { const l = document.getElementById('luz'), c = document.createElement('canvas'); c.width = 24; c.height = 40; const x = c.getContext('2d'); Luz.foto(.5); const z = () => { x.drawImage(l, 0, 0, 24, 40); const d = x.getImageData(0, 0, 24, 40).data; let s = 0, m = 0; for (let k = 0; k < d.length; k += 4) { const v = d[k] + d[k + 1] + d[k + 2]; s += v; m = Math.max(m, v); } return [s / 960 / 7.65, m / 7.65]; }; let n = 0; const t = () => { const q = z(); if (q[1] > 8 || n++ > 40) r(q); else requestAnimationFrame(t); }; t(); })));
  const LUG = async (p, L) => { for (const l of L) { await p.evaluate(l => Escena.poner(l), l); const s = await p.waitForFunction(l => Luz.lista === l, l, { timeout: 30000 }).then(() => 1, () => 0); const [m, mx] = s ? await media(p) : [0, 0]; ok(s && mx > 8, l + ': se dibuja (luz media ' + m.toFixed(0) + ', máxima ' + mx.toFixed(0) + ')'); } };
  const p1 = await abrir('?graficos=bajos&hora=0.5'), todos = await p1.evaluate(() => Object.keys(Luz.LUGARES)), mitad = Math.ceil(todos.length / 3), p2 = await abrir('?graficos=bajos&hora=0.5'), p3 = await abrir('?graficos=altos&hora=0.8');
  await Promise.all([LUG(p1, todos.slice(0, mitad)), LUG(p2, todos.slice(mitad, 2 * mitad)), LUG(p3, todos.slice(2 * mitad))]);
  // Una mesa entera con todo encendido: tirar, golpe, Caos
  await p3.evaluate(() => { NexusUI.iniciar({ modo: 'clasico', semilla: 4, jugadores: [{ nombre: 'Tú', tipo: 'humano' }, { nombre: 'Marea', tipo: 'bot', nivel: 1 }] }); }); await p3.waitForSelector('.mesa');
  await p3.evaluate(() => { const e = document.querySelector('.mano .c'); Escena.rastro(e, '#c42222', 400); Luz.golpe(130, 200, '#c42222', 1); Luz.caos(500); }); await p3.waitForTimeout(1500);
  // Se pierde la tarjeta gráfica: el juego sigue. Desde aquí el motor avisa que se rindió, y eso es lo esperado
  await p3.evaluate(() => { window.NEXUS_LUZ_AVISA = 0; }); await p3.evaluate(() => { document.getElementById('luz').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); });
  ok(await p3.waitForFunction(() => !document.getElementById('luz') && !document.body.classList.contains('gl'), null, { timeout: 8000 }).then(() => 1, () => 0) && await p3.isVisible('.mesa'), 'si la tarjeta gráfica falla, queda el fondo dibujado y la partida sigue');
  [p1, p2, p3].forEach((p, k) => ok(!p.errores.length, 'página ' + (k + 1) + ' sin errores ' + p.errores.join(' | ').slice(0, 200)));
  // Sin tarjeta gráfica y en automático: ni se intenta. Y el ajuste se guarda.
  const p4 = await abrir(''); ok(!(await p4.$('#luz')), 'en automático, sin tarjeta gráfica, se queda el fondo dibujado');
  await p4.evaluate(() => NexusUI.ir('ajustes')); await p4.click('[data-a="graficos"][data-v="ligeros"]'); ok(await p4.evaluate(() => JSON.parse(localStorage.getItem('nexus.ajustes')).graficos === 'ligeros' && document.querySelector('[data-a="graficos"][data-v="ligeros"]').classList.contains('on')), 'el ajuste de gráficos se guarda');
  ok(!p4.errores.length, 'ajustes sin errores ' + p4.errores.join(' | ').slice(0, 200));
  await b.close(); console.log(mal ? 'FALLAS: ' + mal : 'OK ✔'); process.exit(mal ? 1 : 0);
})();
