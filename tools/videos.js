// Los seis videos verticales de lanzamiento (1080×1920, 30 cuadros), hechos con el juego de verdad: node tools/videos.js [1 3 6]
// El reloj del juego avanza a mano, cuadro por cuadro, así nada se traba. La música y los golpes son los del juego. → dist/videos/
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const R = path.join(__dirname, '..'), D = path.join(R, 'dist', 'videos'), leer = f => fs.readFileSync(path.join(R, 'src', f), 'utf8');
fs.mkdirSync(D, { recursive: true });
const FPS = 30;
const MARCO = '<!doctype html><html lang="es"><meta charset="utf-8"><style>' + leer('fuentes.css') + `
body{margin:0;background:#1c1230;overflow:hidden;font:22px/1.25 Cuerpo;color:#1c1230}#v{position:relative;width:540px;height:960px;overflow:hidden}
.fondo,.fondo svg{position:absolute;inset:0;width:100%;height:100%}iframe{position:absolute;left:58px;top:176px;width:412px;height:690px;border:6px solid #1c1230;border-radius:9px 26px 10px 22px;background:#1c1230;box-shadow:0 0 0 5px #e4ead9}
.di{position:absolute;left:28px;right:28px;top:44px;min-height:78px;display:grid;place-items:center;text-align:center;font:40px/1.02 Titulos;background:#e4ead9;border:5px solid #1c1230;border-radius:5px 20px 7px 17px;box-shadow:8px 8px 0 var(--c,#c42222);padding:12px 16px 9px;rotate:-1deg;animation:cae .28s cubic-bezier(.2,1.5,.4,1)}
@keyframes cae{from{transform:translateY(-34px) rotate(-3deg);opacity:0}}@keyframes sube{from{transform:translateY(60px);opacity:0}}@keyframes crece{from{transform:scale(.2);opacity:0}}@keyframes gira{to{transform:rotate(1turn)}}
.fin{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:22px;background:#1c1230}.fin .fondo{opacity:.5}.fin .rotulo{width:430px;position:relative;animation:crece .4s cubic-bezier(.2,1.4,.4,1)}
.fin b{position:relative;font:38px/1 Titulos;background:#c42222;color:#f7faee;border:5px solid #e4ead9;border-radius:5px 20px 7px 17px;padding:15px 26px 10px;animation:sube .4s .25s backwards}.fin i{position:relative;font:700 20px Cuerpo;color:#e4ead9;background:#1c1230;padding:6px 14px;border-radius:4px 14px 5px 12px;animation:sube .4s .4s backwards}
.num{position:absolute;left:0;right:0;top:420px;text-align:center;font:230px/1 Titulos;color:#f0b323;-webkit-text-stroke:16px #1c1230;paint-order:stroke;animation:crece .25s}
.carta{position:absolute;width:210px;filter:drop-shadow(8px 9px 0 #1c1230)}.carta svg{width:100%;display:block}.voz{position:absolute;left:34px;right:34px;background:#e4ead9;border:5px solid #1c1230;border-radius:18px 6px 20px 7px;padding:18px 22px;font:33px/1.25 Voz;animation:sube .4s}
.ret{position:absolute;border:7px solid #1c1230;border-radius:8px 24px 9px 20px;overflow:hidden;background:#e4ead9;box-shadow:9px 10px 0 #1c1230}.ret svg{display:block;width:100%;height:100%}@keyframes tiembla{0%,100%{translate:0 0}20%{translate:-13px 8px}40%{translate:11px -9px}60%{translate:-8px -6px}80%{translate:6px 7px}}.todo{position:absolute;inset:0;z-index:8;animation:tiembla .32s 3}.todo .cz{position:absolute;left:32px;top:110px;width:458px;border:9px solid #1c1230;border-radius:9px 30px 11px 24px;overflow:hidden;background:#e4ead9;box-shadow:0 0 0 7px #e4ead9;animation:crece .22s}.cz svg{display:block;width:100%}.gol{position:absolute;left:20px;width:500px;animation:crece .3s cubic-bezier(.2,1.6,.4,1)}.gol svg{width:100%}
</style><body><div id="v"></div><script>` + leer('comic.js') + '</script><script>' + leer('arte.js') + '</script></body></html>';

// Lo que cada video hace en la página de afuera
const AYUDA = `Arte.instalar(); window.$v = document.getElementById('v');
window.fondo = id => { const d = document.createElement('div'); d.className = 'fondo'; d.innerHTML = Comic.lugar(id); $v.prepend(d); };
window.quita = s => document.querySelectorAll(s).forEach(x => x.remove());
window.pon = h => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; $v.appendChild(e); return e; };
window.di = (t, c) => { quita('.di'); pon('<div class="di" style="--c:' + (c || '#c42222') + '">' + t + '</div>'); };
window.fin = () => { quita('#v>*'); pon('<div class="fin"><div class="fondo">' + Comic.lugar('nexo') + '</div>' + Comic.rotulo() + '<b>Juega gratis</b><i>Búscalo: Nexus Caos. Sin internet y en diez idiomas</i></div>'); };
window.carta = (e, x, y, r, w, s) => pon('<div class="carta" style="left:' + x + 'px;top:' + y + 'px;rotate:' + r + 'deg;width:' + (w || 210) + 'px;animation:sube .35s ' + (s || 0) + 's backwards"><svg viewBox="0 0 140 200">' + Arte.frente(e, 'tinta') + '</svg></div>');`;

// En la mesa: Tú y dos rivales, con las manos puestas a dedo pero jugadas por el motor
const MESA = (tu, mesa, ig, ma) => `(() => { const U = NexusUI; U.iniciar({ modo: 'clasico', jugadores: [{ nombre: 'Tú', tipo: 'humano' }, { nombre: 'Ígnea', tipo: 'bot', nivel: 2 }, { nombre: 'Marea', tipo: 'bot', nivel: 2 }], semilla: 21 }); clearTimeout(U.G.timer);
  const J = U.G.J; let n = 900; const c = L => L.map(e => ({ id: n++, e })); J.p.turno = 0; J.jug[0].mano = c(${JSON.stringify(tu)}); J.jug[1].mano = c(${JSON.stringify(ig)}); J.jug[2].mano = c(${JSON.stringify(ma)}); window.J = J; window.MESA0 = ${JSON.stringify(mesa)}; const m = J.mesa || J.p.mesa, u = m[m.length - 1]; u.e = MESA0; if (u.c) u.c.e = MESA0; if (u.cartas) u.cartas[0].e = MESA0; U.G.ultimo = null; U.pintarMesaSegura(); })()`;
const JUEGA = e => `(() => { const b = document.querySelector('.mano .c[data-id="' + J.jug[0].mano.find(c => c.e === '${e}').id + '"]'); (b.querySelector('button') || b).click(); setTimeout(() => { const l = document.querySelector('[data-a="lanzar"]'); if (l) l.click(); }, 420); })()`;
// [segundo, 'f' (afuera) o 'j' (juego), código]
const V = {
  1: { n: 'El-momento-Caos', seg: 15, tema: 'rayo', juego: 1, guion: [[0, 'f', "fondo('caos');di('Te quedan dos cartas')"], [0, 'j', MESA(['fuego', 'tierra'], 'aire', ['caos', 'agua'], ['tierra', 'aire', 'agua'])], [0, 'j', "IA.elegir=((o)=>(J,r)=>{const c=J.jug[J.p.turno].mano.find(x=>x.e==='caos'),a=c&&Motor.acciones(J).find(a=>a.t==='jugar'&&a.ids[0]===c.id);return a||o(J,r)})(IA.elegir)"],
    [0, 'f', "pon('<div class=\"todo\"><div class=\"fondo\">'+Comic.lugar('caos')+'</div><div class=\"cz\">'+Comic.cara('Caos','alegre')+'</div></div>')", 'caos'], [.3, 'f', "const g=pon('<div class=\"gol\" style=\"top:560px;z-index:9\">'+Comic.golpe('¡CAOS!','#c42222','estallido')+'</div>')", 'golpe:caos'], [1.7, 'f', "quita('.todo,.gol');di('Diez segundos antes…','#5a5254')", 'pagina'], [2.8, 'f', "di('Te quedan dos cartas')"], [3.3, 'j', JUEGA('fuego')], [4.2, 'f', "di('Te queda una')"], [5.6, 'f', "di('Y entonces…','#5a5254')"], [9.6, 'f', "di('Caos vence a todo')"], [12.2, 'f', 'fin()']] },
  2: { n: 'Cual-juegas', seg: 14, tema: 'metal', juego: 1, guion: [[0, 'f', "fondo('nexo');di('¿Cuál juegas?','#257ca2')"], [0, 'j', MESA(['tierra', 'aire', 'fuego'], 'agua', ['agua', 'aire', 'tierra'], ['fuego', 'aire'])], [0, 'j', 'clearTimeout(NexusUI.G.timer)'],
    [2, 'f', "di('En la mesa hay Agua','#257ca2')"], ...[5, 4, 3, 2, 1].map((n, k) => [3.6 + k, 'f', "quita('.num');pon('<div class=\"num\">" + n + "</div>')", 'toque']), [8.6, 'f', "quita('.num');di('Servían dos. ¿Cuál era la tuya?','#308936')"], [8.7, 'j', JUEGA('tierra')], [11.3, 'f', 'fin()']] },
  3: { n: 'Un-dato-del-codice', seg: 13, tema: 'nexo', guion: [[0, 'f', "fondo('caos');di('¿De dónde salió la palabra gas?')"], [2.2, 'f', "pon('<div class=\"ret\" style=\"left:120px;top:210px;width:300px;height:300px;animation:crece .35s\">'+Comic.cara('Caos','alegre')+'</div>')", 'pagina'], [3.2, 'f', "pon('<div class=\"voz\" style=\"top:560px\">En el siglo XVII, Van Helmont buscaba nombre para lo que no cabía en ningún frasco.</div>')", 'pagina'], [6.6, 'f', "quita('.voz');pon('<div class=\"voz\" style=\"top:560px\">Pensó en la palabra griega «caos» y la escribió como le sonaba: gas.</div>')", 'pagina'], [9.8, 'f', 'fin()', 'nivel']] },
  4: { n: 'Orden-o-Caos', seg: 14, tema: 'orden', juego: 1, guion: [[0, 'f', "fondo('orden');di('¿Orden o Caos?')"], [0, 'j', "Progreso.P.prologo=1;NexusUI.ACC.capitulo({dataset:{v:'0.0'}})"], [2.2, 'j', 'NexusUI.ACC.pasa()', 'pagina'], [4.4, 'j', 'NexusUI.ACC.pasa()', 'pagina'], [4.5, 'j', "document.getElementById('app').scrollTop=1e5"], [6.2, 'j', "NexusUI.ACC.pasa();document.getElementById('app').scrollTop=1e5", 'pagina'], [6.4, 'f', "di('¿Tú qué harías?','#f0b323')"], [10.8, 'f', 'fin()', 'corona']] },
  5: { n: 'La-mezcla-del-dia', seg: 12, tema: 'madera', guion: [[0, 'f', "fondo('taller');di('La mezcla del día','#b8793a')"], [1, 'f', "carta('fuego',26,240,-7,170)", 'carta:fuego'], [1.7, 'f', "carta('tierra',185,215,1,170)", 'carta:tierra'], [2.4, 'f', "carta('madera',344,240,7,170)", 'carta:madera'], [3.4, 'f', "di('¿Qué sale?','#b8793a')"], ...[3, 2, 1].map((n, k) => [4 + k, 'f', "quita('.num');pon('<div class=\"num\" style=\"top:560px\">" + n + "</div>')", 'toque']), [7, 'f', "quita('.num');const g=pon('<div class=\"gol\" style=\"top:540px\">'+Comic.golpe('¡CARBÓN!','#b8793a','grieta')+'</div>');di('Quedan otras 99','#b8793a')", 'golpe:madera'], [9.4, 'f', 'fin()', 'nivel']] },
  6: { n: 'Como-se-dibuja', seg: 14, tema: 'agua', guion: [[0, 'f', `fondo('mar');di('Así nace Marea','#257ca2');pon('<div class="ret" id="r" style="left:60px;top:200px;width:420px;height:420px">'+Comic.cara('Marea','calma')+'</div>');
      window.P=[...document.querySelectorAll('#r svg>*')].flatMap(x=>x.tagName==='g'?[...x.children]:[x]);P.forEach((x,k)=>x.animate([{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:170,delay:250+k*6200/P.length,fill:'backwards'}))`], ...Array.from({ length: 12 }, (_, k) => [.4 + k * .52, 'f', '0', 'reparte']), [7, 'f', "di('Todo tallado con código','#257ca2')"], [8.2, 'f', "quita('#r');Comic.NOMBRES.slice(0,20).forEach((n,k)=>pon('<div class=\"ret\" style=\"left:'+(29+k%4*122)+'px;top:'+(176+Math.floor(k/4)*122)+'px;width:102px;height:102px;border-width:5px;box-shadow:none;animation:crece .25s '+k*.06+'s backwards\">'+Comic.cara(n,['calma','alegre','furia','pensar'][k%4])+'</div>'));di('Veinte rivales te esperan')", 'nivel'], [11.2, 'f', 'fin()']] }
};
// Cada cuadro: los relojes avanzan y las animaciones CSS también, a la misma mano
const PASO = ms => { document.getAnimations().forEach(a => { try { if (a.playState !== 'paused') { a.pause(); a.__n = 1; } const f = a.effect.getComputedTiming().endTime, t = (a.currentTime || 0) + ms; if (t >= f) a.finish(); else a.currentTime = t; } catch (e) {} }); };
async function hacer(b, k) {
  const v = V[k], c = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 }), p = await c.newPage(), N = Math.round(v.seg * FPS), sonidos = [];
  p.on('pageerror', e => console.log('✗ video ' + k + ': ' + e.message));
  await p.clock.install({ time: new Date('2026-12-25T12:00:00') });
  await p.addInitScript(() => { try { localStorage.setItem('nexus.ajustes', JSON.stringify({ idioma: 'es', velocidad: 'normal', quieto: false, sonido: false, musica: false, tutorial: true })); } catch (e) {} });
  const marco = path.join(D, '.marco-' + k + '.html'); fs.writeFileSync(marco, MARCO); await p.goto('file://' + marco); await p.evaluate(AYUDA); await p.evaluate(() => document.fonts.ready);
  let t = 0, j = null; await p.exposeFunction('nxSuena', (n, a) => sonidos.push([t, n, a]));
  if (v.juego) {
    await p.evaluate(u => { const f = document.createElement('iframe'); f.src = u; document.getElementById('v').appendChild(f); }, 'file://' + path.join(R, 'index.html') + (process.env.GRAFICOS ? '?graficos=' + process.env.GRAFICOS : ''));
    for (let q = 0; q < 200 && !(j && await j.evaluate(() => !!(window.NexusUI && document.querySelector('.rueda'))).catch(() => 0)); q++) { await p.clock.runFor(50); j = p.frames().find(f => /index\.html/.test(f.url())); }
    await j.evaluate(() => { ['carta', 'golpe', 'robar', 'pasar', 'turno', 'caos', 'ganar', 'perder', 'reparte'].forEach(n => { window.Sonido[n] = a => window.nxSuena(n, a || ''); }); });
  }
  // Desde aquí el tiempo solo pasa cuadro a cuadro. En un equipo ocupado el reloj se adelanta mientras se le pide parar: se intenta con más margen
  for (let ms = 3000; ; ms *= 3) try { await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + ms)); break; } catch (e) { if (ms > 2e5) throw e; }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', path.join(D, '.' + k + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), listo = new Promise(r => ff.on('close', r));
  const cola = v.guion.slice().sort((x, y) => x[0] - y[0]);
  for (let n = 0; n < N; n++) {
    t = n / FPS;
    while (cola.length && cola[0][0] <= t + 1e-6) { const [, d, cod, s] = cola.shift(); if (s) sonidos.push([t].concat(s.split(':'))); if (d === 'j' && p.frames().indexOf(j) < 0) continue; await (d === 'j' ? j : p).evaluate(cod + ';0'); }
    await p.clock.runFor(n % 3 ? 33 : 34); for (const f of p.frames()) await f.evaluate(PASO, 1000 / FPS).catch(() => {});
    if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 93 }))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await listo; await c.close();
  // Sonido: el tema del juego más los golpes, calculados sin parlante
  const s = await b.newPage(); await s.goto('file://' + marco); await s.addScriptTag({ content: leer('sonido.js') }); await s.addScriptTag({ content: leer('musica.js') });
  const wav = await s.evaluate(async ([tema, seg, L]) => {
    const MU = Sonido.musica, mus = await MU.rendir(tema, seg, false, 8), c = new OfflineAudioContext(2, Math.ceil(44100 * seg), 44100); window.AudioContext = function () { return c; };
    const m = c.createBufferSource(), g = c.createGain(); m.buffer = mus; g.gain.setValueAtTime(.9, 0); g.gain.setValueAtTime(.9, seg - 1.2); g.gain.linearRampToValueAtTime(.0001, seg); m.connect(g); g.connect(c.destination); m.start();
    c.resume = () => Promise.resolve(); const porT = {}; L.forEach(x => { const q = Math.max(.01, Math.round(x[0] * 100) / 100); (porT[q] = porT[q] || []).push(x); });
    Object.keys(porT).forEach(q => c.suspend(+q).then(() => { try { porT[q].forEach(x => Sonido[x[1]] && Sonido[x[1]](x[2])); } catch (e) {} OfflineAudioContext.prototype.resume.call(c); }));
    const r = await c.startRendering(), a = r.getChannelData(0), z = r.getChannelData(1); let pico = .01; for (let i = 0; i < a.length; i++) pico = Math.max(pico, Math.abs(a[i]), Math.abs(z[i]));
    const o = new Int16Array(a.length * 2), k = 29000 / pico; for (let i = 0; i < a.length; i++) { o[2 * i] = a[i] * k; o[2 * i + 1] = z[i] * k; }
    const u = new Uint8Array(o.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(t);
  }, [v.tema, v.seg, sonidos]); await s.close();
  fs.writeFileSync(path.join(D, '.' + k + '.pcm'), Buffer.from(wav, 'base64'));
  const sal = path.join(D, k + '-' + v.n + '.mp4');
  const cod = await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(D, '.' + k + '.mp4'), '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', path.join(D, '.' + k + '.pcm'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', sal], { stdio: 'inherit' }).on('close', r)); if (cod) throw new Error('No salió el video ' + k);
  fs.readdirSync(D).filter(f => f.startsWith('.' + k + '.')).forEach(f => fs.unlinkSync(path.join(D, f)));
  if (process.env.TIEMPOS) console.log(sonidos.map(x => x[0].toFixed(1) + ' ' + x[1]).join(', '));
  console.log('✓ ' + path.basename(sal) + ' ' + v.seg + ' s, ' + (fs.statSync(sal).size / 1048576).toFixed(1) + ' MB, ' + sonidos.length + ' sonidos');
}
(async () => {
  const b = await chromium.launch(process.env.GRAFICOS ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), cola = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(V);
  await Promise.all([0, 1, 2].map(async () => { while (cola.length) await hacer(b, cola.shift()); })); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
