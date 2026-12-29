// La baraja para imprimir en casa y jugar en la mesa: node tools/baraja.js → dist/baraja/Nexus-Caos-Baraja-para-imprimir.pdf
// Cartas de 7 × 10 cm (la medida del creador), ocho por hoja A4 acostada. 102 cartas y dos de ayuda, más las hojas de reglas, puntos y notas.
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), D = path.join(R, 'dist', 'baraja'), leer = f => fs.readFileSync(path.join(R, 'src', f), 'utf8'), M = require('../src/motor.js');
fs.mkdirSync(D, { recursive: true });
const MAZO = ['fuego', 'agua', 'tierra', 'aire'].flatMap(e => Array(M.POR_ELEMENTO || 25).fill(e)).concat('caos', 'caos');
if (MAZO.length !== 102) throw new Error('El mazo debe tener 102 cartas y tiene ' + MAZO.length);
// La ayuda sale de las reglas del motor, no se escribe a mano
const ayuda = ['fuego', 'agua', 'tierra', 'aire'].map(e => '<p><b class="' + e + '">' + M.NOMBRE[e] + '</b> vence a ' + Object.keys(M.VENCE[e]).filter(x => ['fuego', 'agua', 'tierra', 'aire'].includes(x)).map(x => M.NOMBRE[x]).join(', ') + '</p>').join('');
const CSS = leer('fuentes.css') + `@page{size:A4 landscape;margin:0}@page alta{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;color:#1c1230;font:12pt/1.4 Cuerpo,sans-serif;-webkit-print-color-adjust:exact}
.h{width:297mm;height:209.5mm;padding:4.7mm 8.5mm;display:grid;grid-template:repeat(2,100mm)/repeat(4,70mm);break-after:page;overflow:hidden}.k{width:70mm;height:100mm;outline:.2mm dashed #9a9aa6}.k svg{width:70mm;height:100mm;display:block}
.ay{padding:7mm 6mm;font-size:11pt;line-height:1.3}.ay h3{font:17pt/1 Titulos;margin:0 0 3mm}.ay p{margin:0 0 2.2mm}.fuego{color:#c42222}.agua{color:#257ca2}.tierra{color:#308936}.aire{color:#66757a}
.a{page:alta;width:210mm;height:296mm;padding:15mm 16mm;break-after:page;overflow:hidden}.a:last-child{break-after:auto}.a h1{font:34pt/1 Titulos;margin:0 0 4mm}.a h2{font:19pt/1.1 Titulos;margin:6mm 0 2mm}.a p{margin:0 0 2.5mm}.a ol,.a ul{margin:0;padding-left:6mm}.a li{margin:0 0 1.6mm}
table{border-collapse:collapse;width:100%}td,th{border:.35mm solid #1c1230;padding:1.6mm 2.2mm;text-align:left;font-size:11pt}th{background:#e4ead9}.pt td{height:8.6mm}.ren{border-bottom:.3mm solid #1c1230;height:9mm}`;
const cuerpo = `
const f=(h,c)=>{const d=document.createElement(h);d.className=c;return d};Arte.instalar();const carta=s=>'<svg viewBox="0 0 140 200">'+s+'</svg>',hoja=L=>{const h=f('div','h');h.innerHTML=L.map(x=>'<div class="k">'+x+'</div>').join('');document.body.appendChild(h)};
const L=MAZO.map(e=>carta(Arte.frente(e,'tinta'))).concat(Array(2).fill(AYUDA));document.body.insertAdjacentHTML('afterbegin',INICIO);for(let i=0;i<L.length;i+=8)hoja(L.slice(i,i+8));
hoja(Array(8).fill(carta(Arte.reversoSVG(REV))));document.body.insertAdjacentHTML('beforeend',FINAL);`;
const AYUDA = '<div class="ay"><h3>Quién vence a quién</h3>' + ayuda + '<p><b>Caos</b> vence a todo y termina la partida.</p><p>¿Ninguna sirve? Roba 1 o 2. Si alguna sirve ahora, tírala.</p></div>';
const INICIO = `<section class="a"><h1>Nexus Caos en la mesa</h1><p>Edición de prueba para imprimir en casa. De 2 a 12 personas, de 10 a 25 minutos.</p>
<h2>Cómo imprimirla</h2><ol><li>Imprime a <b>tamaño real (100 %)</b>, sin «ajustar a la página». Las hojas 2 a 14 son las cartas.</li><li>Usa papel grueso si puedes. Cada carta mide 7 × 10 cm: corta por la línea punteada.</li><li>El reverso (hoja 15) es opcional: imprímelo 13 veces por detrás. Sin él también se juega, con las cartas dentro de fundas.</li><li>Para gastar menos tinta, imprime en borrador. Los símbolos y los nombres se leen igual.</li></ol>
<h2>Cómo se juega</h2><ol><li>Reparte <b>3 cartas</b> a cada persona y voltea una en el centro. Si sale Caos, devuélvela al mazo y saca otra.</li><li>En tu turno, si una carta tuya vence a la del centro, <b>debes tirarla</b> encima.</li><li>Si ninguna sirve, <b>roba 1 o 2</b>, las que quieras. Si alguna sirve ahora, tírala; si no, pasa.</li><li>Si todos pasan y el turno vuelve a quien puso la última, voltea una carta nueva del mazo.</li><li>Quien se queda sin cartas gana la partida. Se anotan los puntos y se reparte otra vez.</li></ol>
<h2>Quién vence a quién</h2>${ayuda}<p><b>Caos</b> vence a todo: quien la tira gana la partida en ese momento.</p>
<h2>Los puntos</h2><table><tr><th>Al terminar</th><th>Partida normal</th><th>Ganaron con Caos</th></tr><tr><td>Quien ganó</td><td>+2</td><td>+5</td></tr><tr><td>Te quedó 1 carta</td><td>0</td><td>−1</td></tr><tr><td>Te quedaron 2</td><td>−1</td><td>−2</td></tr><tr><td>Te quedaron 3</td><td>−2</td><td>−3</td></tr><tr><td>Te quedaron 4 o más</td><td>Una menos que tus cartas: con 4, −3</td><td>−3</td></tr></table>
<p style="margin-top:3mm">Si tienes la otra Caos cuando alguien gana con la suya, no pierdes puntos. <b>Con 10 puntos ganas el juego. Con −5 quedas fuera.</b></p></section>`;
const filas = (n, c) => Array(n).fill('<tr>' + '<td></td>'.repeat(c) + '</tr>').join('');
const FINAL = `<section class="a"><h1>Hoja de puntos</h1><p>Un renglón por partida. Escribe el total que llevas, no lo de esa partida. Con 10 ganas; con −5 quedas fuera.</p><table class="pt"><tr><th style="width:20mm">Partida</th>${'<th></th>'.repeat(6)}</tr>${Array.from({ length: 25 }, (_, k) => '<tr><td>' + (k + 1) + '</td>' + '<td></td>'.repeat(6) + '</tr>').join('')}</table></section>
<section class="a"><h1>Lo que vi en la mesa</h1><p>Una hoja por grupo. <b>Entrega las reglas y no expliques nada:</b> lo que no entiendan es lo que hay que arreglar. No escribas nombres, solo cuántas personas y su edad.</p>
<table><tr><td style="width:50%">Grupo n.º:</td><td>Fecha:</td></tr><tr><td>Cuántas personas y qué edades:</td><td>¿Ya jugaban juegos de mesa?</td></tr><tr><td>Hora en que abrieron las reglas:</td><td>Hora de la primera carta:</td></tr><tr><td>Partidas que jugaron:</td><td>Minutos en total:</td></tr></table>
${['¿Qué regla preguntaron o hicieron mal?', '¿Cuándo se rieron o gritaron?', '¿Cuándo miraron el celular o se distrajeron?', 'Al final: ¿qué fue lo que más les gustó y qué les aburrió?'].map(q => '<h2>' + q + '</h2>' + '<div class="ren"></div>'.repeat(3)).join('')}
<h2>Marca lo que pasó</h2><p>☐ Terminaron un juego sin ayuda &nbsp; ☐ Pidieron otro sin que yo lo propusiera &nbsp; ☐ Preguntaron dónde se consigue</p></section>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { throw e; });
  await p.setContent('<!doctype html><html lang="es"><meta charset="utf-8"><title>Nexus Caos: baraja para imprimir</title><style>' + CSS + '</style><body><script>' + leer('comic.js') + '</script><script>' + leer('arte.js') + '</script></body></html>');
  await p.evaluate(([MAZO, AYUDA, INICIO, FINAL, c]) => new Function('MAZO', 'AYUDA', 'INICIO', 'FINAL', 'REV', c)(MAZO, AYUDA, INICIO, FINAL, Object.keys(Arte.REVERSOS || {})[0]), [MAZO, AYUDA, INICIO, FINAL, cuerpo]);
  await p.evaluate(() => document.fonts.ready); const s = path.join(D, 'Nexus-Caos-Baraja-para-imprimir.pdf');
  await p.pdf({ path: s, preferCSSPageSize: true, printBackground: true }); await b.close(); console.log('✓ ' + path.relative(R, s) + ' ' + (fs.statSync(s).size / 1048576).toFixed(1) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
