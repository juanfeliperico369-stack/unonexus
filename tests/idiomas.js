// Prueba de 3.0: los nueve idiomas además del español. Recorre todas las vistas y una partida corta de cada modo, y falla si algo
// queda en español (I18N.FALTAN lo anota). También: volver al español devuelve el texto original. node tests/idiomas.js [idioma…]
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const fallos = [];
const ok = (c, m) => { if (!c) { fallos.push(m); console.log('  ✗', m); } else console.log('  ✓', m); };
// Marcas, direcciones y los nombres de «Caos» en otras lenguas que adornan la carta: no se traducen
const IGUAL = /^(Nexus Caos|OneZero|Infinite Tree|Wi-Fi|Bluetooth|Windows|Google Play|App Store|Steam|Epic Games|Microsoft Store|Amazon)|unonexus|v\d+\.\d|KAOS|HAOS|ХАОС|XAOS|KAAOS|CAOSU/i;
const IDIOMAS = process.argv.length > 2 ? process.argv.slice(2) : ['en', 'pt', 'fr', 'it', 'de', 'ru', 'ja', 'zh', 'hi'];
async function revisar(b, L) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage();
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('nexus.ajustes', JSON.stringify({ velocidad: 'prueba', quieto: true, sonido: false, musica: false, tutorial: true })); } catch (e) {} });
  await p.goto(URL + '?lang=' + L);
  await p.waitForFunction(() => window.NexusUI && document.querySelector('.rueda'));
  ok(await p.evaluate(L => document.documentElement.lang === L && I18N.idioma === L, L), L + ': la página queda en el idioma');
  const anchas = await p.evaluate(async () => {
    const U = NexusUI, A = U.ACC, z = ms => new Promise(r => setTimeout(r, ms)), mal = [];
    const ver = async s => { U.ir(s); await z(15); if (document.getElementById('app').scrollWidth > innerWidth) mal.push(s); };
    for (const s of ['inicio', 'reglas', 'ajustes', 'mas', 'historia', 'codice', 'tienda', 'reto', 'anotador', 'logros', 'liga', 'lan']) await ver(s);
    for (const t of Object.keys(Progreso.TIPOS)) { A.tipoC({ dataset: { v: t } }); await ver('coleccion'); }
    Historia.textos().forEach(t => I18N.t(t));
    // La guía de la primera partida, los dobles y los avisos de señal
    ['ANTES DE EMPEZAR', 'Ninguna tuya vence a Agua. Toca el mazo para robar.', 'Gana quien se quede sin cartas. La que brilla vence a Fuego: arrástrala a la mesa.', '¡Es la última! Si la lanzas, ganas la partida.', '¡Te sirvió! Lánzala.', 'No te sirvió. Pasa: ya vendrá otra.', 'Fuego y Agua se vencen entre sí: manda la que llega después.', '¡Bien! Lanza otra de las que brillan. Con el botón ? ves quién vence a quién.', 'Lanzar Doble Fuego', 'Doble Tierra', ': dos cartas menos en tu mano', 'Toca la otra igual para lanzar las dos', 'Marea: señal débil, lo esperamos', 'Señal débil: esperando que vuelva', 'Volvió la señal', 'Llevas 3 días seguidos', 'Llevas 1 día', ': le faltan 2 para ganar el juego', ': le faltan 1 para quedar fuera', 'Este aparato no deja guardar: tu avance se pierde al cerrar. Libera espacio.'].forEach(t => I18N.t(t));
    for (const m of Object.keys(Motor.MODOS)) {
      NexusJuego.abrirModo(m); await z(15); await ver('nueva');
      const jug = m === 'solitario' ? [{ nombre: 'Tú', tipo: 'humano' }] : ['Tú', 'Ígnea', 'Marea'].map((n, i) => ({ nombre: n, tipo: i ? 'bot' : 'humano', nivel: 1 }));
      U.iniciar({ modo: m, jugadores: jug, semilla: 11 }); clearTimeout(U.G.timer);
      for (let k = 0; k < 60 && U.G && U.G.J.p.fase !== 'fin'; k++) { const r = Motor.aplicar(U.G.J, IA.elegir(U.G.J)); U.G.ultimo = r.ev; U.pintarMesaSegura(); await z(0); }
      A.menuMesa(); await z(5); clearTimeout(U.G.timer); U.cerrarCapa();
    }
    return mal;
  });
  ok(!anchas.length, L + ': nada se sale de la pantalla ' + anchas.join(' '));
  const faltan = (await p.evaluate(() => [...I18N.FALTAN])).filter(t => !IGUAL.test(t.trim()));
  ok(!faltan.length, L + ': sin restos en español' + (faltan.length ? ': ' + faltan.slice(0, 6).join(' | ') : ''));
  await p.evaluate(() => { NexusUI.G && NexusUI.ACC.salir(); NexusUI.ir('ajustes'); }); await p.click('[data-a="idioma"][data-v="es"]');
  ok(await p.evaluate(() => /Tu nombre/i.test(document.body.innerText) && document.documentElement.lang === 'es'), L + ': vuelve al español');
  ok(!err.length, L + ': sin errores de página' + (err.length ? ': ' + err[0] : ''));
  await ctx.close();
}
(async () => {
  const b = await chromium.launch(), cola = IDIOMAS.slice();
  await Promise.all([0, 1, 2].map(async () => { while (cola.length) await revisar(b, cola.shift()); }));
  await b.close();
  if (fallos.length) { console.log('FALLAS:', fallos.length); process.exit(1); }
  console.log('OK ✔');
})().catch(e => { console.error(e); process.exit(1); });
