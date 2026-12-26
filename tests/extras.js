// Prueba de v1.3: Reto del día (mismas barajas y resultado para compartir), Anotador de cartas físicas, Logros.
// node tests/extras.js
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const fallos = [];
const premios = async p => { for (let k = 0; k < 8; k++) { const h = await p.evaluate(() => { const b = document.querySelector('[data-a="tomarPremio"], [data-a="cerrarAnuncio"]:not([disabled])'); if (b) b.click(); return !!document.querySelector('[data-a="tomarPremio"], [data-a="cerrarAnuncio"]') || !!b; }); if (!h) return; await p.waitForTimeout(60); } }; // cierra la subida de nivel y su anuncio
const mas = async (p, a) => { await p.click('[data-a="mas"]'); await p.click('[data-a="' + a + '"]'); }; // en «Más» viven reto, sala, anotador, liga, logros, reglas y ajustes
const ok = (c, m) => { if (!c) { fallos.push(m); console.log('  ✗', m); } else console.log('  ✓', m); };
const AJ = () => { try { localStorage.setItem('nexus.ajustes', JSON.stringify({ velocidad: 'prueba', quieto: true, sonido: false, tutorial: true, auto: false, toqueRapido: true })); } catch (e) {} };
async function jugar(p, max) {
  for (let k = 0; k < max; k++) {
    const r = await p.evaluate(() => {
      const q = s => document.querySelector(s);
      { const pr = q('[data-a=\"tomarPremio\"], [data-a=\"cerrarAnuncio\"]:not([disabled])'); if (pr) { pr.click(); return 'premio'; } }
      if (q('[data-a="campeon"]')) return 'campeon';
      if (q('[data-a="siguiente"]')) { q('[data-a="siguiente"]').click(); return 's'; }
      const c = document.querySelectorAll('.mano .c.ok'); if (c.length) { c[0].click(); return 'c'; }
      const r = q('[data-a="robar"]'); if (r) { r.click(); return 'r'; }
      const s = q('[data-a="pasar"]'); if (s) { s.click(); return 'p'; }
      return '';
    });
    if (r === 'campeon') return true;
    await p.waitForTimeout(r ? 40 : 90);
  }
  return false;
}
(async () => {
  const b = await chromium.launch();
  const errores = [];
  const nueva = async () => {
    const ctx = await b.newContext({ locale: 'es-CO', viewport: { width: 360, height: 740 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errores.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
    await p.addInitScript(AJ);
    await p.goto(URL);
    return { ctx, p };
  };
  const { ctx, p } = await nueva();
  console.log('Inicio');
  await p.click('[data-a="mas"]');
  ok(await p.isVisible('[data-a="reto"]') && await p.isVisible('[data-a="anotador"]') && await p.isVisible('[data-a="logros"]'), 'Botones de Reto, Anotador y Logros');
  ok(await p.evaluate(() => document.getElementById('app').scrollWidth) <= 360, '«Más» sin desbordamiento');
  await p.evaluate(() => window.NexusUI.ir('inicio'));
  console.log('Reto del día');
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'reto');
  ok(await p.isVisible('text=RETO DEL'), 'Pantalla del reto');
  // Se mira en el mismo instante en que se reparte: si empieza un rival, un momento después ya jugó
  const repartir = () => { document.querySelector('[data-a="retoJugar"]').click(); const v = window.NexusUI.vistaActual(); return JSON.stringify([v.mesa, v.mano.map(c => c.e).sort(), v.turno]); };
  const mano1 = await p.evaluate(repartir);
  const otro = await nueva();
  await mas(otro.p, 'reto');
  const mano2 = await otro.p.evaluate(repartir);
  ok(mano1 === mano2, 'Mismas barajas para todos hoy (misma mesa, mano y turno inicial)');
  { // Lo mismo en otros días, empiece quien empiece
    const dias = ['2026-12-25', '2026-12-26', '2027-02-28', '2028-02-29', '2027-12-31'], un = async () => { const c = await b.newContext({ viewport: { width: 360, height: 740 } }), q = await c.newPage(), L = []; await q.clock.install({ time: new Date(dias[0] + 'T15:00:00Z') }); await q.goto(URL); await q.waitForFunction(() => window.NexusUI);
      for (const d of dias) { await q.clock.setSystemTime(new Date(d + 'T15:00:00Z')); await q.evaluate(() => { localStorage.removeItem('nexus.reto'); window.NexusUI.ir('reto'); }); L.push(await q.evaluate(repartir)); } await c.close(); return L; };
    const [x, y] = await Promise.all([un(), un()]); ok(x.join() === y.join() && new Set(x).size === dias.length, 'Cada día trae un reparto distinto, y es el mismo para todos'); }
  await otro.ctx.close();
  ok(await jugar(p, 2000), 'Reto jugado hasta el final');
  await p.click('[data-a="campeon"]'); await premios(p);
  const reto = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.reto')));
  ok(reto && reto.resultado && reto.hist.length === reto.resultado.partidas, 'Resultado guardado: ' + (reto && JSON.stringify(reto.resultado)) + ' ' + (reto && reto.hist.join('')));
  const texto = await p.evaluate(() => window.NexusExtras.textoReto(window.NexusExtras.estadoReto()));
  ok(/NEXUS CAOS · Reto #\d+/.test(texto) && texto.includes('https://juanfeliperico369-stack.github.io/unonexus/'), 'Texto para compartir:\n' + texto);
  ok(await p.isVisible('#capa [data-a="retoCompartir"]'), 'Botón Compartir en la pantalla de campeón');
  await p.evaluate(() => { window.__abierto = ''; window.__compartido = ''; window.open = u => { window.__abierto = u; return null; }; if (navigator.share) navigator.share = d => { window.__compartido = d.text; return Promise.resolve(); }; });
  await p.click('#capa [data-a="retoCompartir"]');
  const comp = await p.evaluate(() => window.__abierto || window.__compartido);
  ok(/wa\.me\/\?text=NEXUS%20CAOS|^NEXUS CAOS/.test(comp), 'Compartir abre WhatsApp (wa.me) o el menú de compartir: ' + comp.slice(0, 60));
  const logros = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.logros') || '{}'));
  ok(!!logros.reto, 'Logro «Reto cumplido» desbloqueado');
  await p.evaluate(() => window.NexusUI.ACC.salir()); await premios(p);
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'reto');
  ok(await p.isVisible('text=Próximo reto en'), 'El reto queda hecho por hoy (cuenta regresiva)');
  console.log('Anotador');
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'anotador');
  await p.click('[data-a="anQuitar"][data-i="3"]');
  await p.click('[data-a="anEmpezar"]');
  await p.click('[data-a="anAnotar"]');
  await p.click('[data-a="anG"][data-v="0"]');
  await p.click('[data-a="anN"][data-i="1"][data-v="2"]');
  await p.click('[data-a="anN"][data-i="2"][data-v="3"]');
  await p.click('[data-a="anGuardar"]');
  let T = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.anotador')));
  ok(T.jug.map(j => j.puntos).join() === '2,-1,-2', 'Partida normal: +2 / −1 / −2 (' + T.jug.map(j => j.puntos) + ')');
  await p.click('[data-a="anAnotar"]');
  await p.click('[data-a="anG"][data-v="1"]');
  await p.click('[data-a="anCaos"][data-v="1"]');
  await p.click('[data-a="anN"][data-i="0"][data-v="1"]');
  await p.click('[data-a="anN"][data-i="2"][data-v="3"]');
  await p.click('[data-a="anOtra"][data-i="0"]');
  await p.click('[data-a="anGuardar"]');
  T = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.anotador')));
  ok(T.jug.map(j => j.puntos).join() === '2,4,-5' && T.jug[2].fuera, 'Caos: +5, se salva quien tiene la otra Caos, −3 y queda fuera en −5 (' + T.jug.map(j => j.puntos) + ')');
  await p.click('[data-a="anDeshacer"]');
  T = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.anotador')));
  ok(T.jug.map(j => j.puntos).join() === '2,-1,-2' && !T.jug[2].fuera, 'Deshacer la última partida');
  ok(await p.evaluate(() => document.getElementById('app').scrollWidth) <= 360, 'Anotador sin desbordamiento');
  console.log('Lanzar en dos toques');
  await p.evaluate(() => { window.NexusUI.AJ.toqueRapido = false; window.NexusUI.ACC.rapida(); });
  let probado = false;
  for (let k = 0; k < 200 && !probado; k++) {
    const est = await p.evaluate(() => {
      const ok = document.querySelector('.mano .c.ok');
      if (ok) { const n = document.querySelectorAll('.mano .c').length; ok.click(); return { n, sel: !!document.querySelector('.mano .c.sel'), n1: document.querySelectorAll('.mano .c').length }; }
      const r = document.querySelector('[data-a="siguiente"]') || document.querySelector('[data-a="robar"]') || document.querySelector('[data-a="pasar"]'); if (r) r.click();
      if (document.querySelector('[data-a="campeon"]')) window.NexusUI.ACC.rapida();
      return null;
    });
    if (est) {
      ok(est.sel && est.n1 === est.n, '1.er toque elige la carta y muestra su efecto, sin lanzarla');
      await p.click('.mano .c.sel');
      const n2 = await p.evaluate(() => window.NexusUI.vistaActual().mano.length);
      ok(n2 === est.n - 1, '2.º toque la lanza (' + est.n + ' → ' + n2 + ' cartas)');
      probado = true;
    } else await p.waitForTimeout(250);
  }
  ok(probado, 'Se probó el lanzamiento en dos toques');
  await p.evaluate(() => window.NexusUI.ACC.salir()); await premios(p);
  console.log('Logros');
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'logros');
  const n = await p.evaluate(() => document.querySelectorAll('.logro.si').length);
  ok(n >= 2, 'Pantalla de logros (' + n + ' desbloqueados)');
  console.log('Frases de los bots');
  const fr = await p.evaluate(() => window.NexusUI.EXTRA.frase({ jug: [{ nombre: 'Ígnea', tipo: 'bot' }, { nombre: 'Marea', tipo: 'bot' }], fin: { ganador: 0, fuera: [1] } }));
  ok(/Ígnea/.test(fr) && /Marea/.test(fr), 'Frase del ganador y del eliminado: ' + fr.replace(/<[^>]+>/g, ' '));
  console.log('Liga de amigos (v2.3)');
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'liga');
  await p.click('[data-a="ligaEmpezar"]');
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'anotador');
  await p.click('[data-a="anOtros"]');
  await p.click('[data-a="anQuitar"][data-i="2"]');
  await p.click('[data-a="anEmpezar"]');
  for (let k = 0; k < 5; k++) {
    await p.click('[data-a="anAnotar"]');
    await p.click('[data-a="anG"][data-v="0"]');
    await p.click('[data-a="anN"][data-i="1"][data-v="1"]');
    await p.click('[data-a="anGuardar"]');
  }
  const L = await p.evaluate(() => JSON.parse(localStorage.getItem('nexus.liga')));
  ok(L && L.juegos.length === 1 && L.juegos[0].origen === 'anotador' && L.juegos[0].puestos[0] === 'Jugador 1', 'Juego anotado con cartas físicas sumado a la liga: ' + JSON.stringify(L && L.juegos[0]));
  const tabla = await p.evaluate(() => window.NexusExtras.tablaLiga(JSON.parse(localStorage.getItem('nexus.liga'))).map(x => x.nombre + ':' + x.pts).join());
  ok(tabla === 'Jugador 1:5,Jugador 2:3', 'Tabla de liga: campeón 5, 2.º 3 (' + tabla + ')');
  await p.evaluate(() => window.NexusUI.ir('inicio')); await mas(p, 'liga');
  ok(await p.isVisible('[data-a="ligaCompartir"]') && await p.evaluate(() => document.getElementById('app').scrollWidth) <= 360, 'Pantalla de liga con tabla y sin desbordamiento');
  const mala = await p.evaluate(() => window.Seguro.importar('liga', { nombre: '<img src=x onerror=alert(1)>'.repeat(3), juegos: [{ puestos: ['A'] }, { modo: 'x', puestos: ['A', 'B'], fuera: ['C', 'B'] }] }));
  ok(mala.nombre.length <= 24 && mala.juegos.length === 1 && mala.juegos[0].modo === 'clasico' && mala.juegos[0].fuera.join() === 'B', 'Liga importada se valida (nombre acotado, juegos de 1 jugador fuera, modo y descalificados saneados)');
  ok(!errores.length, 'Sin errores de consola ' + errores.slice(0, 3).join(' | '));
  await b.close();
  console.log(fallos.length ? 'FALLÓ ✘ (' + fallos.length + ')' : 'OK ✔');
  process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
