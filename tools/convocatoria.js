// Afiches para buscar a los doce probadores (docs/COMUNIDAD.md): node tools/convocatoria.js [enlace] → dist/convocatoria/
// Sin enlace, el código QR lleva al juego en la página oficial.
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), D = path.join(R, 'dist', 'convocatoria'), leer = f => fs.readFileSync(path.join(R, 'src', f), 'utf8');
const URL = process.argv[2] || 'https://juanfeliperico369-stack.github.io/unonexus/';
const X = {
  es: { t: 'Busco a doce personas', b: 'Hice un juego de cartas y necesito doce que lo jueguen catorce días.', p: ['Celular Android', 'Cinco minutos al día', 'Tu nombre en los créditos'], q: 'Pruébalo ya, gratis y sin instalar' },
  en: { t: 'I need twelve people', b: 'I made a card game and need twelve people to play it for fourteen days.', p: ['An Android phone', 'Five minutes a day', 'Your name in the credits'], q: 'Try it now, free, nothing to install' }
};
const CSS = `body{margin:0}#q{position:relative;overflow:hidden;background:#1c1230;color:#1c1230;font-family:Cuerpo,sans-serif}.f,.f svg{position:absolute;inset:0;width:100%;height:100%}
.c{position:absolute;filter:drop-shadow(12px 13px 0 #1c1230)}.r{position:absolute;box-sizing:border-box;background:#e4ead9;border:8px solid #1c1230}
h1{margin:0;font:700 118px/1 Titulos,serif}.b{margin:20px 0 0;font-size:52px;line-height:1.16;font-weight:700}ul{margin:0;padding:0;list-style:none;font-size:47px;font-weight:700;line-height:1.25}li{display:flex;align-items:center;gap:18px}li::before{content:"";flex:none;width:24px;height:24px;background:#c42222;transform:rotate(45deg)}.g{font:700 41px/1.1 Titulos,serif;margin:0 0 16px}`;
(async () => {
  fs.mkdirSync(D, { recursive: true }); const b = await require('playwright').chromium.launch(), p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  await p.setContent('<!doctype html><meta charset="utf-8"><style>' + leer('fuentes.css') + CSS + '</style><body><script>' + ['comic.js', 'arte.js', 'qr.js'].map(leer).join('</script><script>') + '</script>');
  await p.evaluate(() => { Arte.instalar(); Arte.estilo = 'tinta'; return document.fonts.ready; });
  for (const [k, x] of Object.entries(X)) for (const [n, h] of [['publicacion', 1350], ['historia', 1920]]) {
    await p.evaluate(([x, h, url]) => {
      document.querySelectorAll('#q').forEach(e => e.remove()); const q = document.createElement('div'), alto = h > 1500; q.id = 'q'; q.style.cssText = 'width:1080px;height:' + h + 'px';
      const y0 = alto ? 250 : 44, cy = alto ? 560 : 262, carta = (e, i) => '<div class="c" style="left:' + (64 + i * 192) + 'px;top:' + (cy + Math.abs(i - 2) * 22) + 'px;transform:rotate(' + (i - 2) * 7 + 'deg)"><svg viewBox="0 0 140 200" width="184" height="263">' + Arte.frente(e, 'tinta') + '</svg></div>', y1 = alto ? 905 : 585;
      q.innerHTML = '<div class="f">' + Comic.lugar('nexo') + '</div><div id="rot" style="position:absolute;left:0;right:0;top:' + y0 + 'px;text-align:center">' + Comic.rotulo() + '</div>' + ['fuego', 'agua', 'caos', 'tierra', 'aire'].map(carta).join('') +
        '<div class="r" style="left:56px;top:' + y1 + 'px;width:968px;padding:36px 44px 34px;box-shadow:14px 14px 0 #c42222"><h1>' + x.t + '</h1><p class="b">' + x.b + '</p></div>' +
        '<div class="r" style="left:56px;bottom:' + (alto ? 250 : 48) + 'px;width:968px;padding:28px 34px;box-shadow:14px 14px 0 #257ca2;display:flex;gap:38px;align-items:center"><div style="width:270px;flex:none;line-height:0">' + QR.svg(url) + '</div><div><p class="g">' + x.q + '</p><ul>' + x.p.map(t => '<li>' + t + '</li>').join('') + '</ul></div></div>';
      document.body.appendChild(q); q.querySelector('.f svg').setAttribute('preserveAspectRatio', 'xMidYMid slice'); const s = q.querySelector('#rot svg'); s.setAttribute('height', alto ? 270 : 200); s.setAttribute('width', alto ? 400 : 296);
      const t = q.querySelector('h1'); let f = 118; t.style.whiteSpace = 'nowrap'; while (t.scrollWidth > t.clientWidth && f > 60) t.style.fontSize = --f + 'px';
      const [a, z] = q.querySelectorAll('.r'), A = a.getBoundingClientRect(), Z = z.getBoundingClientRect(); if (A.bottom + 14 > Z.top || Z.bottom > h) throw new Error('No cabe: ' + A.bottom + ' / ' + Z.top);
    }, [x, h, URL]);
    await (await p.$('#q')).screenshot({ path: path.join(D, k + '-' + n + '.png') });
  }
  await b.close(); console.log('afiches en dist/convocatoria/ → ' + fs.readdirSync(D).join(', '));
})().catch(e => { console.error(e.message); process.exit(1); });
