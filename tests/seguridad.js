// Prueba de seguridad: intentos de inyección por LAN/Bluetooth (anfitrión malicioso), por archivo importado y
// cumplimiento de la Content-Security-Policy. node tests/seguridad.js
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const fallos = [];
const ok = (c, m) => { if (!c) { fallos.push(m); console.log('  ✗', m); } else console.log('  ✓', m); };
const XSS = '<img src=x onerror="window.__xss=1">';
(async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  ok(/http-equiv="Content-Security-Policy"/.test(html) && /script-src 'sha256-/.test(html) && !/script-src[^;]*unsafe-inline/.test(html), 'CSP con hashes y sin scripts en línea permitidos');
  ok(!/eval\(|new Function\(/.test(html.replace(/\/\*[\s\S]*?\*\//g, '')), 'Sin eval ni new Function');
  const b = await chromium.launch();
  const p = await (await b.newContext({ locale: 'es-CO', viewport: { width: 360, height: 740 }, acceptDownloads: true })).newPage();
  const errores = [], csp = [];
  p.on('pageerror', e => errores.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
  await p.addInitScript(() => { localStorage.setItem('nexus.ajustes', JSON.stringify({ tutorial: true, quieto: true, sonido: false, velocidad: 'rapida', toqueRapido: true })); });
  await p.goto(URL);
  console.log('LAN: anfitrión malicioso');
  const r = await p.evaluate(x => {
    window.NexusUI.ACC.lan();
    const R = window.Red; R.rol = 'invitado';
    const v = { modo: 'clasico', np: '<b>1</b>', yo: 0, dir: 1, turno: 0, fase: 'turno', mazo: '9<img src=x onerror=window.__xss=2>', mesaN: 1, mesa: [{ k: 'carta', e: x, ids: [1], por: -1 }],
      mano: [{ id: 2, e: x }, { id: 3, e: 'agua' }], jug: [{ nombre: x, tipo: 'humano', puntos: x, ganadas: x, n: 2 }, { nombre: 'B', tipo: x, puntos: 0, n: '3' }],
      acciones: [{ t: 'jugar', ids: [3] }], rival: null, fin: null, racha: { j: 0, n: x } };
    const ev = { t: 'jugar', p: 1, jugada: { k: 'carta', e: 'agua', verbo: x }, sobre: { k: 'carta', e: 'fuego' } };
    (R._h.mensaje || []).forEach(f => f('h', { t: 'vista', v, ev }));
    (R._h.mensaje || []).forEach(f => f('h', { t: 'error', e: x }));
    return { mesa: !!document.querySelector('.mesa'), img: document.querySelectorAll('.mesa img').length };
  }, XSS);
  await p.waitForTimeout(400);
  ok(r.mesa, 'La vista se pinta tras limpiarla');
  ok(r.img === 0 && !(await p.evaluate(() => window.__xss)), 'Ninguna etiqueta inyectada ni código ejecutado');
  ok(await p.evaluate(() => { const v = window.NexusUI.vistaActual(); return v.jug[0].nombre.indexOf('<') >= 0 && typeof v.mazo === 'number' && v.mesa[0].e === 'fuego' && v.mano[0].e === 'caos'; }), 'Nombres como texto, números como números, elementos solo de la lista permitida');
  console.log('Mensajes de red');
  const m = await p.evaluate(() => [window.Seguro.mensaje('x'.repeat(300000)), window.Seguro.mensaje('{"t":1}'), window.Seguro.mensaje('{"t":"vista"}'), window.Seguro.accion({ t: 'jugar', ids: [1, 2, 3, 4] }), window.Seguro.accion({ t: 'hack' })]);
  ok(m[0] === null && m[1] === null && m[2] && m[3].ids.length === 3 && m[4] === null, 'Mensajes gigantes o con forma inválida se descartan');
  console.log('Archivo importado malicioso');
  await p.evaluate(() => window.NexusUI.ACC.salir());
  const f = path.join(require('os').tmpdir(), 'nexus-malo-' + process.pid + '.json');
  fs.writeFileSync(f, JSON.stringify({ juego: 'nexus-caos', datos: { ajustes: { nombre: XSS + '‮abc', velocidad: '<script>', sonido: 'x' }, stats: { ganadas: XSS }, partida: { J: { modo: 'clasico', p: {}, jug: [] } }, __proto__: { malo: 1 } } }));
  await p.evaluate(() => window.NexusUI.ir('ajustes'));
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a="importar"]')]);
  await fc.setFiles(f);
  await p.waitForTimeout(1500);
  const aj = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.ajustes')));
  ok(aj.nombre.length <= 16 && aj.velocidad !== '<script>' && typeof aj.sonido === 'boolean', 'Ajustes importados limpios: ' + JSON.stringify(aj.nombre));
  ok(!(await p.evaluate(() => localStorage.getItem('nexus.partida'))), 'Partida dañada importada: descartada');
  ok(!(await p.evaluate(() => ({}).malo)) && !(await p.evaluate(() => window.__xss)), 'Sin contaminación de prototipos ni código ejecutado');
  fs.unlinkSync(f);
  console.log('CSP durante una partida');
  await p.click('[data-a="inicio"]').catch(() => {});
  await p.evaluate(() => window.NexusUI.ACC.rapida());
  await p.waitForTimeout(2500);
  ok(!csp.length, 'Sin bloqueos de la CSP (' + csp.length + ') ' + csp.slice(0, 2).join(' | '));
  ok(!errores.filter(e => !/Content Security Policy/.test(e)).length, 'Sin errores de consola ' + errores.slice(0, 3).join(' | '));
  await b.close();
  console.log(fallos.length ? 'FALLÓ ✘ (' + fallos.length + ')' : 'OK ✔');
  process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
