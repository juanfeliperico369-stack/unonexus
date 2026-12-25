// Versión de Google Play con una tienda simulada (window.NexusPuente): precios, compras, restaurar, devolución y anuncios.
//   node tests/play.js      El cobro y los anuncios reales solo se pueden probar en un celular, desde la prueba interna de Play.
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), H = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-play-')), 'index.html'); let mal = 0;
const ok = (c, t) => { if (!c) mal++; console.log('  ' + (c ? '✓ ' : '✗ ') + t); };
(async () => {
  execFileSync('node', [path.join(R, 'tools/build.js'), '--android', '--canal=play', '--salida=' + H]);
  // Por http y no file://: con el equipo cargado, Chromium pierde el guardado al recargar un archivo suelto (también en una página vacía)
  const srv = require('http').createServer((q, a) => { a.setHeader('Content-Type', 'text/html; charset=utf-8'); a.end(fs.readFileSync(H)); }); await new Promise(z => srv.listen(0, '127.0.0.1', z));
  const URL = 'http://127.0.0.1:' + srv.address().port + '/', b = await chromium.launch(), errores = [];
  const abrir = async (idioma, sin) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await c.newPage(); p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(([idioma, sin]) => {
      if (!localStorage.getItem('nexus.ajustes')) localStorage.setItem('nexus.ajustes', JSON.stringify({ idioma, tutorial: true, quieto: true, sonido: false, musica: false }));
      window.PEDIDO = []; window.LISTO = true; window.PRIV = true; const anota = k => x => { PEDIDO.push(k + (x == null ? '' : ':' + x)); };
      if (!sin) window.NexusPuente = { comprar: anota('comprar'), restaurar: anota('restaurar'), preparar: anota('preparar'), privacidad: anota('privacidad'), pidePrivacidad: () => PRIV, anuncio: n => { PEDIDO.push('anuncio:' + n); return LISTO; } };
    }, [idioma, sin]);
    await p.goto(URL); await p.waitForTimeout(300); return p;
  };
  const toca = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, s), texto = p => p.evaluate(() => document.body.innerText), pedido = p => p.evaluate(() => PEDIDO.join(' '));
  const p = await abrir('es');
  console.log('Tienda');
  await p.evaluate(() => NexusUI.ir('tienda'));
  ok(!(await p.$('[data-a="comprar"][data-v^="item_"]')), 'Sin productos creados en Play no se ofrecen objetos sueltos');
  await p.evaluate(() => { NexusTienda.precios({ completo: '$ 12.900', donar_1: '$ 4.300', item_1: '$ 2.100', item_2: '<img src=x onerror=alert(1)>', otro: 'x' }); NexusTienda.alCambiar(); });
  const t = await texto(p); ok(t.includes('$ 12.900') && t.includes('$ 4.300'), 'Los precios salen en la moneda de la tienda');
  ok(!(await p.$('img[src="x"]')) && await p.evaluate(() => !Progreso.PRECIO.otro), 'Un precio raro no mete código');
  ok(await toca(p, '[data-a="comprar"][data-v="completo"]') && (await pedido(p)).includes('comprar:completo'), 'El botón pide la compra');
  ok(!(await p.evaluate(() => Progreso.todoAbierto())), 'Pedir no entrega nada: falta que la tienda confirme');
  await p.evaluate(() => { NexusTienda.aviso('pendiente'); }); ok((await texto(p)).includes('pendiente'), 'Avisa si el pago queda pendiente');
  ok(await p.evaluate(() => NexusTienda.entregar('item_1') && Progreso.CAMINO[0] && Progreso.tiene(Progreso.CAMINO[0].tipo, Progreso.CAMINO[0].id)), 'Un objeto suelto llega');
  ok(await p.evaluate(() => { const a = Progreso.P.donante; NexusTienda.entregar('donar_3'); return Progreso.P.donante === a + 3 && !Progreso.todoAbierto(); }), 'Donar no abre nada');
  ok(await p.evaluate(() => !NexusTienda.entregar('completo; alert(1)') && !NexusTienda.entregar('item_0') && !NexusTienda.entregar('item_101')), 'Rechaza códigos que no existen');
  console.log('Anuncios');
  ok(!(await pedido(p)).includes('preparar'), 'Quien apenas abre el juego no ve permisos de anuncios');
  await p.evaluate(() => NexusUI.disparar('finPartida', { v: { np: 1, modo: 'clasico', fin: { ganador: 0 }, jug: [] }, locales: [0] })).catch(() => {});
  ok((await pedido(p)).includes('preparar'), 'Se preparan después de la primera partida');
  ok(await p.evaluate(() => new Promise(r => { let s = 0; NexusJuego.anuncio(3, () => { s++; }); setTimeout(() => { const antes = s; NexusAnuncios.cerrado(); NexusAnuncios.cerrado(); r(antes === 0 && s === 1); }, 200); })), 'El juego espera a que se cierre el anuncio y sigue una sola vez');
  ok(await p.evaluate(() => new Promise(r => { LISTO = false; let s = 0; NexusJuego.anuncio(4, () => { s++; }); setTimeout(() => { const e = document.querySelector('[data-a="cerrarAnuncio"]'); if (e) e.click(); r(!!e && s === 1); }, 200); })), 'Sin anuncio listo sale la página de descanso');
  await p.evaluate(() => NexusUI.ir('ajustes')); ok(await toca(p, '[data-a="privacidadAnuncios"]') && (await pedido(p)).includes('privacidad'), 'Ajustes deja cambiar la privacidad de los anuncios');
  console.log('Todo abierto');
  await p.evaluate(() => { NexusTienda.entregar('completo'); NexusUI.ir('tienda'); });
  ok(await p.evaluate(() => Progreso.todoAbierto() && !Progreso.tocaAnuncio(5)), 'Comprar «Todo abierto» abre todo y quita los anuncios');
  await p.reload(); await p.waitForTimeout(300); ok(await p.evaluate(() => Progreso.P.completo === 'compra'), 'La compra queda guardada');
  await p.evaluate(() => NexusTienda.vigentes(['completo', 'item_1'])); ok(await p.evaluate(() => Progreso.todoAbierto()), 'Sigue abierto mientras la tienda diga que está pagado');
  await p.evaluate(() => NexusTienda.vigentes(['item_1'])); ok(await p.evaluate(() => !Progreso.todoAbierto() && Progreso.tiene(Progreso.CAMINO[0].tipo, Progreso.CAMINO[0].id)), 'Si lo devolvieron, se cierra, y lo demás queda');
  await p.evaluate(() => localStorage.removeItem('nexus.progreso')); await p.reload(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const antes = Progreso.todoAbierto(); return !antes && NexusTienda.entregar('completo') && NexusTienda.entregar('completo') && Progreso.todoAbierto(); }), 'Si el celular pierde el guardado, la tienda devuelve la compra al abrir');
  console.log('Idiomas y sin tienda');
  for (const l of ['en', 'pt', 'fr', 'it', 'de', 'ru', 'ja', 'zh', 'hi']) {
    const q = await abrir(l); await q.evaluate(() => { NexusTienda.precios({ completo: '$ 3', donar_1: '$ 1', donar_3: '$ 3', donar_5: '$ 5', donar_10: '$ 10' }); });
    const f = []; for (const v of ['tienda', 'ajustes']) { await q.evaluate(v => NexusUI.ir(v), v); await q.waitForTimeout(80); for (const a of v === 'tienda' ? ['pendiente', 'restaurado', 'nada', 'error'] : []) { await q.evaluate(a => NexusTienda.aviso(a), a); await q.waitForTimeout(60); } f.push(...(await q.evaluate(() => [...I18N.FALTAN])).filter(x => !/unonexus|v\d+\.\d/.test(x)) /* direcciones y versión */); }
    ok(!f.length, l + ' sin textos en español' + (f.length ? ': ' + [...new Set(f)].slice(0, 5).join(' | ') : '')); await q.context().close();
  }
  const z = await abrir('es', true); await z.evaluate(() => NexusUI.ir('tienda')); ok((await texto(z)).includes('Las compras se activan'), 'Sin puente lo explica y no ofrece cobros');
  ok(!errores.length, 'Sin errores de consola ' + errores.slice(0, 3).join(' | '));
  await b.close(); srv.close(); fs.rmSync(path.dirname(H), { recursive: true }); console.log(mal ? 'FALLÓ ✘ ' + mal : 'OK ✔'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
