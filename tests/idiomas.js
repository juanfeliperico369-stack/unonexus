// Prueba de 2.6: idiomas. Inglés y portugués en todas las vistas y en una partida corta, sin restos en español;
// cambiar de idioma y volver al español deja el texto original. node tests/idiomas.js
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const fallos = [];
const ok = (c, m) => { if (!c) { fallos.push(m); console.log('  ✗', m); } else console.log('  ✓', m); };
// Palabras que solo deberían verse en español (los nombres de los bots y de la marca no cuentan)
const COMUN = /\b(del|las|los|una|con|partida|partidas|mazo|jugador|ganó|eres|juego|reto|racha|turno|quién|cómo|más|robar|lanzar|reglas|nueva|nuevo)\b|[ñ¿¡]/i;
const SOLO_EN = /\b(de|la|el|en|y|para|está|toca|ajustes|sin|que|por)\b/i; // en portugués también existen
const ES = { en: t => COMUN.test(t) || SOLO_EN.test(t), pt: t => COMUN.test(t) };
const limpio = t => t.replace(/^(ES|EN|PT)$/, '').replace(/Ígnea|Céfiro|Marea|Raíz|Nexus Caos|NEXUS CAOS|unonexus|privacidad\.html|Español|«[^»]*»/gi, '');
(async () => {
  const b = await chromium.launch();
  for (const L of ['en', 'pt']) {
    console.log('Idioma', L);
    const p = await (await b.newContext({ viewport: { width: 412, height: 860 } })).newPage();
    const err = []; p.on('pageerror', e => err.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('nexus.ajustes', JSON.stringify({ velocidad: 'rapida', quieto: true, sonido: false, musica: false, tutorial: true })); } catch (e) {} });
    await p.goto(URL + '?lang=' + L);
    await p.waitForFunction(() => window.NexusUI && document.querySelector('#app .btn'));
    ok(await p.evaluate(L => document.documentElement.lang === L && I18N.idioma === L, L), 'la página queda en ' + L);
    const restos = new Set();
    const mirar = async () => (await p.evaluate(() => document.body.innerText.split('\n'))).forEach(s => { s = s.trim(); if (s && ES[L](limpio(s))) restos.add(s); });
    for (const v of ['inicio', 'nueva', 'reglas', 'ajustes', 'lan', 'logros', 'reto', 'anotador', 'liga']) { await p.evaluate(v => NexusUI.ir(v), v); await mirar(); }
    // Una partida corta contra 3 bots
    await p.evaluate(() => NexusUI.ir('inicio')); await p.click('[data-a="rapida"]');
    for (let k = 0; k < 300; k++) {
      const r = await p.evaluate(() => {
        const q = s => document.querySelector(s);
        if (q('[data-a="campeon"]') || q('[data-a="siguiente"]')) return 'fin';
        const c = document.querySelectorAll('.mano .c.ok'); if (c.length) { c[0].click(); if (q('[data-a="lanzar"]')) q('[data-a="lanzar"]').click(); return 'c'; }
        const r = q('[data-a="robar"]'); if (r) { r.click(); return 'r'; }
        const s = q('[data-a="pasar"]'); if (s) { s.click(); return 'p'; }
        return '';
      });
      await mirar();
      if (r === 'fin') break;
      await p.waitForTimeout(60);
    }
    ok(!restos.size, 'sin restos en español' + (restos.size ? ': ' + [...restos].slice(0, 6).join(' | ') : ''));
    // Volver al español devuelve el texto original
    await p.evaluate(() => NexusUI.ir('ajustes')); await p.click('[data-a="idioma"][data-v="es"]');
    ok(await p.evaluate(() => /Tu nombre/i.test(document.body.innerText) && document.documentElement.lang === 'es'), 'vuelve al español');
    ok(!err.length, 'sin errores de página' + (err.length ? ': ' + err[0] : ''));
    await p.context().close();
  }
  await b.close();
  if (fallos.length) { console.log('FALLAS:', fallos.length); process.exit(1); }
  console.log('OK ✔');
})().catch(e => { console.error(e); process.exit(1); });
