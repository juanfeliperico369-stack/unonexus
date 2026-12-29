// Documentos para leer: la historia y los diseños, sacados del código del juego para que siempre coincidan con él.
//   node tools/documentos.js    → docs/HISTORIA.md y dist/documentos/Nexus-Caos-{Historia,Disenos,Planes}.{html,pdf}
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..'), V = require('../package.json').version, S = path.join(R, 'dist', 'documentos');
const H = require('../src/historia.js'), M = require('../src/motor.js'), K = (globalThis.Motor = M, require('../src/campana.js'));
fs.mkdirSync(S, { recursive: true });
const FRASES = ['El caos crea y destruye.', 'Toda la belleza surge de lo caótico, y del orden también rompe en caos.', 'Así el espacio temporal inicia sin un fin, y el fin sin un inicio.'];
const HILOS = [
  ['Tú eres Nadie', 'La figura sin rostro que te recibe es quien termina la historia: tú, al final de la vuelta anterior. Se siembra en el volcán (alguien detrás del humo), en el mar (Nadie en tu reflejo), en la forja (la taza con tu dibujo), en el glaciar (la carta con tu letra) y se cierra cuando te pones la capa. Es la tercera frase hecha personaje.'],
  ['Las dos cartas que nadie puso', 'El mazo ordenado tiene cien cartas. Las dos que faltan son las Caos. El Orden las quiere para que el juego no vuelva a empezar. Es la regla del Clásico contada como historia: 25 por elemento y 2 Caos.'],
  ['Los guardianes', 'Cada elemento tiene quien lo cuida. Ninguno es malo: cada uno perdió la medida a su manera, y ganarle una mano es ayudarle a encontrarla.'],
  ['El Orden no es el villano', 'Quiere que nada se dañe, y por eso lo deja todo quieto. Caos tampoco es el héroe: es el espacio donde cabe lo que sigue. La segunda frase vive en esa discusión.'],
  ['El Tao', 'Cada decisión inclina la balanza. La primera opción pesa hacia el Orden y la segunda hacia el Caos. Las treinta juntas deciden el final. Ninguna es la correcta.']
];
const FUENTES = [
  ['Chispa', 'Heráclito, fragmento B30 · Hesíodo, «Los trabajos y los días» (Prometeo y el hinojo)'], ['Arcilla', 'Xu Zheng, «Sanwu Liji» (Pangu) · Ying Shao, «Fengsu Tongyi» (Nüwa) · tradición andina de la Pachamama'],
  ['Marea', '«Enuma Elish» (Tiamat) · tradición muisca de Bochica en los cronistas de Indias · Heráclito, según Platón («Crátilo»)'], ['Aliento', 'Homero, «Odisea», canto X · Edward Lorenz, 1963 y 1972'],
  ['Savia', '«Edda» (Yggdrasil) · «Shangshu», capítulo Hong Fan (Wu Xing) · Suzanne Simard, 1997 (redes de hongos)'], ['Filo', 'Juan Rodríguez Freyle, «El carnero» (Guatavita) · tradición japonesa del kintsugi'],
  ['Escarcha', 'Snorri Sturluson, «Gylfaginning» (Ginnungagap) · hielo de Dome C, Antártida, proyecto EPICA'], ['Trueno', 'Relámpago del Catatumbo · Stanley Miller y Harold Urey, experimento de 1952'],
  ['La regla', '«Libro de los muertos» (el peso del corazón) · «Zhuangzi», capítulo 7 (Hundun)'], ['Vórtice', 'Hesíodo, «Teogonía», verso 116 · cuenta de 52 factorial · uróboros en papiros griegos y egipcios']
];
const PREGUNTAS = ['¿Nadie debe quedar explicado al final, o prefieres que cada jugador lo adivine?', '¿El Orden te cae bien? Hoy se despide sonriendo. Podría quedar solo como rival.', '¿Te gustan los nombres de las cien mezclas? Son fáciles de cambiar uno por uno.', '¿Falta algún lugar de Colombia? Hoy salen la sabana, el Tequendama, Guatavita y, aquí al lado, el Catatumbo.', '¿Quieres un guardián con el nombre o la cara de alguien tuyo? Hay espacio para uno más sin tocar las cuentas.', '¿Los tres finales te parecen parejos? Ninguno debe sentirse como castigo.'];
const nomNivel = x => x.tipo === 'guardian' ? x.rivales[0] : x.es.length === 1 ? M.NOMBRE[x.es[0]] : M.nombreFusion(x.es);
const mez = x => x.tipo === 'guardian' ? 'duelo' : x.es.map(e => M.NOMBRE[e]).join(' + ');
const CAMP = 'Es la campaña de Combos Ataque y va aparte de las diez temporadas. Con ocho elementos se pueden hacer 92 mezclas de una, dos o tres cartas. Sumando los ocho guardianes dan cien niveles exactos: ninguno se repite. Cada región suma un elemento y trae todas sus mezclas con los anteriores. La primera estrella es lograr la mezcla; las otras dos, ganar y ganar bien.';
const metaTxt = p => { const n = p.dato; return { gana: n > 1 ? 'gana ' + n + ' partidas' : 'gana una partida', racha: 'gana ' + n + ' partidas seguidas', cierra: 'gana poniendo ' + (M.NOMBRE[n] || n) + ' de última', combo: 'juega ' + n + ' combos', fusion: n > 1 ? 'lanza ' + n + ' fusiones' : 'lanza una fusión', campeon: 'llega a ' + n + ' puntos' }[p.meta]; };
const prob = p => M.MODOS[p.modo].n + ' · ' + metaTxt(p) + (p.rivales.length ? ' · contra ' + p.rivales.join(', ') : ' · a solas');

// ---------------------------------------------------------------- Historia en Markdown (la copia que se edita con comentarios)
let md = '# Nexus Caos · La historia\n\n> Documento generado del juego (versión ' + V + ') con `node tools/documentos.js`. Los textos viven en `src/historia.js`: se cambian allá.\n\n## Las tres frases del autor\n\n' + FRASES.map(f => '- «' + f + '»').join('\n') +
  '\n\n## Los hilos\n\n' + HILOS.map(h => '- **' + h[0] + '.** ' + h[1]).join('\n') + '\n\n## Prólogo · ' + H.PROLOGO[0] + '\n\n' + H.PROLOGO.slice(1).join('\n\n') + '\n';
H.TIERRAS.forEach((T, t) => {
  md += '\n## Temporada ' + (t + 1) + ' · ' + T[0] + '\n\n*' + T[1] + '.* Niveles ' + (t * 10 + 1) + ' a ' + (t * 10 + 10) + '. Con ' + T[2] + '.\n';
  for (let c = 0; c < 3; c++) { const x = H.cap(t, c); md += '\n### ' + (t + 1) + '.' + (c + 1) + ' ' + x.titulo + '\n\n' + x.v.join('\n\n') + '\n\n- **' + x.op[0] + '** (Orden) → ' + x.res[0] + '\n- **' + x.op[1] + '** (Caos) → ' + x.res[1] + '\n\n*Problema:* ' + prob(x.p) + '.\n'; }
  md += '\n**Códice:** ' + H.DATOS[t].join(' · ') + '\n';
});
md += '\n## Los tres finales\n\n' + Object.values(H.FINALES).map(f => '### ' + f[0] + '\n\n' + f[1] + '\n\n' + f[2]).join('\n\n') + '\n\n## Cierre\n\n' + H.CIERRE.join('\n\n') + '\n\n## La campaña · Las cien mezclas\n\n' + CAMP + '\n' + K.TIERRAS.map((T, t) => '\n### ' + (t + 1) + ' · ' + M.NOMBRE[T[0]] + ', con ' + T[1] + '\n\n- Al llegar: ' + T[3] + '\n- Al terminar: ' + T[4] + '\n- Niveles: ' + K.deTierra(t).map(x => x.n + ' ' + nomNivel(x) + ' (' + mez(x) + ')').join(' · ') + '\n').join('') + '\n## De dónde sale\n\n' + FUENTES.map(f => '- **' + f[0] + ':** ' + f[1]).join('\n') + '\n\n## Preguntas para el autor\n\n' + PREGUNTAS.map((p, i) => (i + 1) + '. ' + p).join('\n') + '\n';
fs.writeFileSync(path.join(R, 'docs', 'HISTORIA.md'), md);

// ---------------------------------------------------------------- Páginas dibujadas con el arte del juego
const fuente = n => fs.readFileSync(path.join(R, 'src', n), 'utf8');
const CSS = fuente('fuentes.css') + `
:root{--tinta:#1c1230;--papel:#e4ead9;--rojo:#c42222}
*{box-sizing:border-box}body{margin:0;background:#120b22;color:var(--tinta);font:18px/1.45 Cuerpo,system-ui,sans-serif;font-variant-numeric:lining-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{max-width:860px;margin:0 auto;background:var(--papel);padding:0 34px 40px}h1,h2,h3,.s{font-family:Titulos,Impact,'Arial Narrow',sans-serif;line-height:1.05;letter-spacing:.01em}h1{font-size:46px;margin:22px 0 6px}h2{font-size:34px;margin:0}h3{font-size:24px;margin:22px 0 8px}p{margin:.55em 0}
.lug{position:relative;height:250px;margin:36px -34px 20px;border-block:7px solid var(--tinta);overflow:hidden;background:#000;break-after:avoid}.lug>svg{position:absolute;inset:0;width:100%;height:100%}.lug .cara{position:absolute;right:28px;bottom:-6px;width:190px;height:190px;inset:auto 28px -6px auto}
.lug .cap{position:absolute;left:24px;bottom:22px;background:var(--papel);border:4px solid var(--tinta);box-shadow:7px 7px 0 var(--tinta);padding:10px 18px 8px;transform:rotate(-1.2deg)}.lug small{display:block;font:17px Voz,Cuerpo,sans-serif}
.port{height:430px;margin-top:0}.port .rotulo{position:absolute;inset:auto;left:34px;top:34px;width:440px;height:auto}
.op{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0}.op div,.caja{border:3.5px solid var(--tinta);border-radius:3px 11px 5px 9px;padding:10px 14px;background:#f7faee;break-inside:avoid}.op b{display:block;font-family:Titulos,Impact,sans-serif;font-size:19px}.op .k{background:var(--tinta);color:var(--papel)}
.prob{border-left:9px solid var(--rojo);padding:3px 0 3px 12px;font-size:15.5px}.cod{background:#c3cfba;border:3px dashed var(--tinta);padding:12px 18px;margin:18px 0;break-inside:avoid}.cod li{margin:.35em 0}ul,ol{padding-left:22px}article{break-inside:avoid}
.g{display:grid;gap:14px;margin:14px 0}.g figure{margin:0;text-align:center;break-inside:avoid;font-size:14px}.g figure>svg,.g figure>img{display:block;width:100%;height:auto}figcaption{padding-top:6px;line-height:1.25}figcaption b{display:block;font-family:Titulos,Impact,sans-serif;font-size:17px;font-weight:400}
.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}.g5{grid-template-columns:repeat(5,1fr)}.g6{grid-template-columns:repeat(6,1fr)}.mar{border:4px solid var(--tinta);background:#000;overflow:hidden;aspect-ratio:16/10}.mar svg{width:100%!important;height:100%!important;display:block;position:static!important}
.col{height:74px;border:3.5px solid var(--tinta)}.tema{border:3.5px solid var(--tinta);display:grid;grid-template-columns:2fr 1fr 1fr 1fr;height:78px}.osc{background:var(--tinta);padding:16px}.osc svg{max-width:100%}
.rem{position:relative;height:150px;overflow:hidden;background:#1c1230;border:4px solid var(--tinta)}.rem svg{position:absolute;inset:0;margin:auto;width:100%;height:100%}
.reg{display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:center;margin-top:22px;break-after:avoid}.reg h3{margin:0}.reg .cara{width:96px;height:96px}.cien{columns:2;font-size:15px;line-height:1.35;margin:8px 0;padding-left:34px}.cien b{font-family:Titulos,Impact,sans-serif;font-weight:400;font-size:16.5px}table{width:100%;border-collapse:collapse;font-size:15px;margin:12px 0;line-height:1.35}td,th{border:2px solid var(--tinta);padding:6px 9px;text-align:left;vertical-align:top}th{background:var(--tinta);color:var(--papel)}tr{break-inside:avoid}blockquote{margin:12px 0;padding:4px 16px;border-left:9px solid var(--rojo);background:#f7faee}code{font-size:.88em;background:#c3cfba;padding:1px 4px}a{color:#8f1a2c;overflow-wrap:anywhere}
h1{break-after:avoid}.nueva{break-before:page;margin-top:0}main{-webkit-box-decoration-break:clone}footer{border-top:5px solid var(--tinta);margin-top:34px;padding-top:12px;font-size:14px}@page{size:A4;margin:9mm 0;background:#e4ead9}@page:first{margin-top:0}@media print{body{background:var(--papel)}main{max-width:none}.g3 .carta-svg{max-width:150px;margin:auto}h3{break-after:avoid}}
`;
// Markdown sencillo (el de docs/): títulos, tablas, listas, citas, negrilla, código y enlaces
const html = md => {
  const li = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, a, u) => /^https/.test(u) ? '<a href="' + u + '">' + a + '</a>' : a);
  return md.replace(/^# .*\n/, '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => {
    const l = b.split('\n'), h = b.match(/^(#{2,3}) (.*)/); if (h) { const n = h[1].length - 1; return '<h' + (n === 1 ? 1 : 3) + '>' + li(h[2]) + '</h' + (n === 1 ? 1 : 3) + '>' + (l.length > 1 ? html(l.slice(1).join('\n')) : ''); }
    if (l[0][0] === '|') { const f = l.filter(x => !/^\|[-| ]+\|$/.test(x)).map(x => x.slice(1, -1).split('|').map(c => li(c.trim()))); return '<table><tr>' + f[0].map(c => '<th>' + c + '</th>').join('') + '</tr>' + f.slice(1).map(x => '<tr>' + x.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table>'; }
    if (l[0][0] === '>') return '<blockquote>' + li(l.map(x => x.replace(/^> ?/, '')).join(' ')) + '</blockquote>';
    if (/^(- |\d+\. )/.test(l[0])) { const t = l[0][0] === '-' ? 'ul' : 'ol'; return '<' + t + '>' + l.join('\n').split(/\n(?=- |\d+\. )/).map(x => '<li>' + li(x.replace(/^(- |\d+\. )/, '')) + '</li>').join('') + '</' + t + '>'; }
    return '<p>' + li(l.join(' ')) + '</p>';
  }).join('');
};
const REMATES = fuente('estilo.css').split('\n').filter(l => /^\.(vortice|mini-remate|r-\w+ )|^\.flash\.r-tinta/.test(l)).join('\n') + '.mini-remate{width:100%;height:150px;border:4px solid #1c1230;border-radius:0;--tr:0}.mini-remate .vortice{scale:.5;display:block}';
const pagina = (t, cuerpo, sprite) => '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + t + '</title><style>' + CSS + REMATES + '@media(max-width:640px){main{padding:0 16px 30px}.lug{margin-inline:-16px;height:210px}.lug .cara{width:130px;height:130px;right:8px}.port{height:300px}.port .rotulo{left:16px;width:250px}.op{grid-template-columns:1fr}.g5,.g6,.g4,.g3{grid-template-columns:repeat(2,1fr)}h1{font-size:34px}}</style></head><body>' + sprite + '<main>' + cuerpo + '<footer>Nexus Caos ' + V + ' · Un juego de OneZero por Infinite Tree · © 2026, todos los derechos reservados.</footer></main></body></html>';

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 1200 } });
  await p.setContent('<!doctype html><meta charset="utf-8"><body></body>');
  for (const f of ['i18n', 'config', 'motor', 'seguridad', 'comic', 'arte', 'progreso', 'historia', 'escena']) await p.addScriptTag({ content: fuente(f + '.js') });
  const r = await p.evaluate(({ FRASES, HILOS, FUENTES, PREGUNTAS, V }) => {
    const C = window.Comic, A = window.Arte, H = window.Historia, E = window.Escena, PR = window.Progreso, M = window.Motor; A.instalar();
    const lug = (id, cap, extra, cls) => '<div class="lug ' + (cls || '') + '">' + C.lugar(id) + (extra || '') + (cap ? '<div class="cap">' + cap + '</div>' : '') + '</div>';
    const fig = (h, n, s) => '<figure>' + h + '<figcaption><b>' + n + '</b>' + (s || '') + '</figcaption></figure>', g = (n, a) => '<div class="g g' + n + '">' + a.join('') + '</div>';
    // ---- Historia
    let h = lug('nexo', '<h2>La historia</h2><small>Para leer de principio a fin</small>', C.rotulo(), 'port') +
      '<h1>Las tres frases</h1><p>Todo sale de tus tres frases. No se agregó otra idea central: lo demás son personajes, lugares y mitos que las discuten.</p><ul>' + FRASES.map(f => '<li><b>«' + f + '»</b></li>').join('') + '</ul><h3>Cómo se juega</h3><p>Son diez temporadas de tres capítulos. Cada capítulo tiene tres viñetas, una decisión y un problema que se resuelve jugando cartas. Se abren al subir de nivel, y cada temporada termina con cuatro datos ciertos para el códice.</p>' +
      '<h1>Los hilos</h1><p>Esta parte cuenta el secreto de la historia. Si prefieres leerla como la vive el jugador, sáltala y vuelve al final.</p>' + HILOS.map(x => '<p><b>' + x[0] + '.</b> ' + x[1] + '</p>').join('') +
      lug('caos', '<h2>Prólogo</h2><small>' + H.PROLOGO[0] + '</small>') + H.PROLOGO.slice(1).map(x => '<p>' + x + '</p>').join('');
    H.TIERRAS.forEach((T, t) => {
      h += lug(T[3], '<h2>' + (t + 1) + ' · ' + T[0] + '</h2><small>' + T[1] + '</small>', C.cara(T[2], 'calma'), 'nueva');
      for (let c = 0; c < 3; c++) { const x = H.cap(t, c); h += '<article><h3>' + (t + 1) + '.' + (c + 1) + ' ' + x.titulo + '</h3>' + x.v.map(v => '<p>' + v + '</p>').join('') + '<div class="op"><div><b>' + x.op[0] + '</b>' + x.res[0] + '</div><div class="k"><b>' + x.op[1] + '</b>' + x.res[1] + '</div></div><p class="prob"><!--P' + t + c + '--></p></article>'; }
      h += '<div class="cod"><b class="s">Códice</b><ul>' + H.DATOS[t].map(d => '<li>' + d + '</li>').join('') + '</ul></div>';
    });
    Object.values(H.FINALES).forEach(f => { h += '<article>' + lug(f[3], '<h2>' + f[0] + '</h2><small>Final</small>') + '<p>' + f[1] + '</p><p>' + f[2] + '</p></article>'; });
    h += '<h1>Cierre</h1>' + H.CIERRE.map(x => '<p>' + x + '</p>').join('') + lug('tormenta', '<h2>Las cien mezclas</h2><small>La campaña de Combos Ataque</small>', C.cara('Centella', 'furia'), 'nueva') + '<!--CAMP--><h1>De dónde sale</h1><p>Los mitos se cuentan con respeto y como lo que son: relatos de sus pueblos. La ciencia va aparte y dicha como ciencia. La alquimia se presenta como intento que falló y dejó algo.</p><ul>' + FUENTES.map(f => '<li><b>' + f[0] + ':</b> ' + f[1] + '</li>').join('') + '</ul><h1>Preguntas para ti</h1><ol>' + PREGUNTAS.map(q => '<li>' + q + '</li>').join('') + '</ol>';
    // ---- Diseños
    const EL = ['fuego', 'agua', 'tierra', 'aire', 'rayo', 'metal', 'madera', 'hielo', 'caos'], INTENCION = { fuego: 'impulso', agua: 'calma', tierra: 'peso', aire: 'soltura', rayo: 'sobresalto', metal: 'filo', madera: 'paciencia', hielo: 'pausa', orden: 'medida', caos: 'hueco' };
    const LN = { nexo: ['El Nexo', 'Clásico · inicio y final'], jardin: ['El jardín', 'Sin Caos · final del Orden'], fogata: ['La fogata', 'Familiar'], faro: ['El faro', 'Solitario'], taller: ['El taller', 'Combos'], tormenta: ['La tormenta', 'Combos Ataque · Trueno'], volcan: ['El volcán', 'Temporada 1'], monte: ['El monte', 'Temporada 2'], mar: ['El mar', 'Temporada 3'], aire: ['Las islas del aire', 'Temporada 4'], bosque: ['El bosque', 'Temporada 5'], engranes: ['La forja', 'Temporada 6'], glaciar: ['El glaciar', 'Temporada 7'], orden: ['El templo del Orden', 'Temporada 9'], caos: ['El vórtice', 'Temporada 10'] };
    const de = t => [PR.TIPOS[t].base].concat(t === 'trazo' ? ['universal'] : []).concat(PR.CAMINO.filter(o => o.tipo === t).map(o => o.id)), nv = (t, id) => { const o = PR.CAMINO.find(q => q.tipo === t && q.id === id); return o ? 'Nivel ' + o.nivel : 'De entrada'; };
    let d = lug('nexo', '<h2>Los diseños</h2><small>Todo lo dibujado, sacado del juego</small>', C.rotulo(), 'port') +
      '<h1>La idea</h1><p>Un cómic impreso a dos tintas: negro que manda, papel crudo y un color que cambia según el lugar. Las líneas son desparejas a propósito, los paneles no son rectángulos perfectos y las letras parecen cortadas a cincel. La rudeza va en el dibujo; el ritmo y los textos van tranquilos.</p><ul><li><b>Todo es vector.</b> No hay una sola imagen adentro del juego: se dibuja con código, pesa poco y se ve nítido en cualquier pantalla.</li><li><b>Un color por lugar.</b> Al cambiar de modo cambia la escena, la luz, la música y la tinta.</li><li><b>Nunca solo el color.</b> Cada elemento tiene su símbolo y su nombre, para quien no distingue los colores.</li></ul>' +
      '<h1>Logotipo</h1><p>Un Tao roto a brochazos. Lo negro y lo blanco se muerden y cada lado guarda un punto del otro. Las ocho esquirlas son los ocho elementos. El rótulo está dibujado letra por letra: no usa ninguna fuente.</p>' + g(2, [fig('<div class="osc">' + C.rotulo() + '</div>', 'Rótulo'), fig('<div style="padding:16px">' + C.logo() + '</div>', 'Símbolo e ícono')]) +
      '<h1>Colores</h1>' + g(5, EL.concat('orden').map(e => fig('<div class="col" style="background:' + C.COL[e] + '"></div>', e[0].toUpperCase() + e.slice(1), C.COL[e].toUpperCase() + ' · ' + INTENCION[e]))) + '<p>Las bases son la tinta <b>#0D0B0A</b> y el papel <b>#e4ead9</b>.</p>' +
      '<h1>Los elementos</h1>' + g(5, EL.map(e => fig(A.carta(e, '', { estilo: 'universal', ocho: true }), M.NOMBRE[e] || e))) +
      '<h1>Trazos</h1><p>El mismo mazo con once manos distintas. Se cambia la forma de dibujar, nunca el símbolo.</p>' + g(4, de('trazo').map(id => fig(A.carta('fuego', '', { estilo: id }), PR.nombreDe('trazo', id), nv('trazo', id)))) +
      '<h1>Lugares</h1>' + g(3, C.LUGARES ? Object.keys(LN).map(id => fig('<div class="mar">' + C.lugar(id) + '</div>', LN[id][0], LN[id][1])) : []) +
      '<h1>Personajes</h1><p>Rostros de tres rasgos: silueta, peinado y marca. Se reconocen en pequeño y cambian de ánimo durante la partida.</p>' + g(6, Object.keys(C.GENTE).map(n => fig(C.cara(n, 'calma'), n, n === 'El Mazo' ? '' : ''))) + g(4, ['calma', 'alegre', 'furia', 'susto'].map(a => fig(C.cara('Ígnea', a), a[0].toUpperCase() + a.slice(1)))) +
      '<h1>Reversos</h1>' + g(5, de('reverso').map(id => fig(A.reverso(id), PR.nombreDe('reverso', id), nv('reverso', id)))) +
      '<h1>Mesas</h1>' + g(3, de('tapete').map(id => fig('<div class="mar">' + E.tapete(id) + '</div>', PR.nombreDe('tapete', id), nv('tapete', id)))) +
      '<h1>Tintas</h1><p>Cambian el papel, la tinta y el acento de todo el juego.</p>' + g(2, de('tema').map(id => fig('<!--T' + id + '-->', PR.nombreDe('tema', id), nv('tema', id)))) +
      '<h1>Golpes</h1><p>Cada elemento suena distinto y se escribe distinto.</p>' + g(4, de('golpe').map((id, k) => { const e = EL[k % 9]; return fig(C.golpe(C.VOZ[e], C.COL[e], id, 9), PR.nombreDe('golpe', id), nv('golpe', id)); })) +
      '<h1>Remates</h1><p>Lo que pasa en la pantalla cuando una partida termina.</p>' + g(3, de('remate').map(id => fig('<div class="mini-remate r-' + id + '"><span class="vortice">' + E.REMATE[id]() + '</span></div>', PR.nombreDe('remate', id), nv('remate', id)))) +
      '<h1>Títulos</h1><p>' + de('titulo').slice(1).map(id => PR.nombreDe('titulo', id)).join(' · ') + '</p><h1>Pantallas</h1><!--PANT--><h1>Letra</h1><p><b>Piedra</b> para los títulos, <b>Macondo</b> para la voz de la historia, <b>Alegreya Sans</b> para la lectura y <b>Underdog</b> para la historia en ruso, todas con licencia libre (ver <code>docs/LICENCIAS-TERCEROS.md</code>). En japonés, chino, ruso e hindi se usa la letra del propio equipo.</p>';
    const caras = {}; ['Ígnea', 'Céfiro', 'Marea', 'Raíz', 'Savia', 'Filo', 'Escarcha', 'Centella'].forEach(n => { caras[n] = C.cara(n, 'calma'); });
    return { h, d, caras, sprite: document.body.firstElementChild.outerHTML };
  }, { FRASES, HILOS, FUENTES, PREGUNTAS, V });
  r.h = r.h.replace('<!--CAMP-->', '<p>' + CAMP + '</p>' + K.TIERRAS.map((T, t) => '<article class="reg"><div>' + r.caras[T[1]] + '</div><div><h3>' + (t + 1) + ' · ' + M.NOMBRE[T[0]] + '</h3><p>' + T[3] + '<br><i>Al terminar:</i> ' + T[4] + '</p></div></article><ol class="cien" start="' + (K.INICIO[t] + 1) + '">' + K.deTierra(t).map(x => '<li><b>' + nomNivel(x) + '</b> ' + mez(x) + '</li>').join('') + '</ol>').join(''));
  r.h = r.h.replace(/<!--P(\d)(\d)-->/g, (_, t, c) => prob(H.cap(+t, +c).p));
  const css = fuente('estilo.css'), var_ = (id, v) => { const m = (id === 'papel' ? css : (css.match(new RegExp('\\[data-tema=' + id + '\\]\\{[^}]*')) || [''])[0]).match(new RegExp('--' + v + ':([^;}]+)')); return m ? m[1] : '#000'; };
  r.d = r.d.replace(/<!--T(\w+)-->/g, (_, id) => '<div class="tema">' + ['papel', 'papel2', 'tinta', 'rojo'].map(v => '<span style="background:' + var_(id, v) + '"></span>').join('') + '</div>');
  // Pantallas del juego compilado
  const G = 'file://' + path.join(R, 'index.html') + '?lang=es', foto = async (q, w, h, f) => {
    const x = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'es-CO' }); await x.goto(G); await x.waitForTimeout(700); await x.evaluate(() => { NexusUI.AJ.tutorial = true; });
    await x.evaluate(f); await x.waitForTimeout(q); const s = (await x.screenshot({ type: 'jpeg', quality: 72 })).toString('base64'); await x.close(); return '<img alt="" src="data:image/jpeg;base64,' + s + '" style="border:4px solid #1c1230">';
  };
  const mesa = "NexusUI.iniciar({modo:'ataque',jugadores:[{nombre:'Tú',tipo:'humano'},{nombre:'Ígnea',tipo:'bot',nivel:1},{nombre:'Marea',tipo:'bot',nivel:1}],semilla:5})";
  const F = await Promise.all([foto(200, 390, 800, '0'), foto(500, 390, 800, "NexusJuego.abrirModo('sincaos')"), foto(3500, 390, 800, mesa), foto(2600, 390, 800, "NexusUI.ACC.capitulo({dataset:{v:'0.0'}})"), foto(300, 390, 800, "NexusUI.ir('historia')"), foto(300, 390, 800, "NexusUI.ir('coleccion')"), foto(3500, 960, 480, mesa), foto(400, 390, 800, "for(let i=1;i<22;i++)Progreso.P.camp[i]=1+i%3;NexusUI.ACC.campana()"), foto(500, 390, 800, "NexusUI.ACC.campana();NexusCamino.hoja(26)"), foto(4500, 390, 800, "NexusCamino.empezar(48)")]);
  const fg = (x, n) => '<figure>' + x + '<figcaption><b>' + n + '</b></figcaption></figure>';
  r.d = r.d.replace('<!--PANT-->', '<div class="g g3">' + ['Inicio: la rueda', 'Entrar a un modo', 'La mesa', 'Un capítulo', 'El mapa de la historia', 'La colección'].map((n, k) => fg(F[k], n)).concat(['La campaña', 'Un nivel de la campaña', 'La campaña en la mesa'].map((n, k) => fg(F[7 + k], n))).join('') + '</div><div class="g">' + fg(F[6], 'La mesa, acostada') + '</div>');
  const PLAN = [['ESTADO', 'Estado', 'nexo', 'Marea'], ['NEGOCIO', 'Negocio', 'taller', 'Filo'], ['LANZAMIENTO', 'Lanzamiento', 'faro', 'Centella'], ['COMUNIDAD', 'Comunidad', 'fogata', 'Ígnea']], lugares = await p.evaluate(a => a.map(x => window.Comic.lugar(x[2]) + window.Comic.cara(x[3], 'calma')), PLAN);
  r.p = PLAN.map((x, k) => '<div class="lug ' + (k ? 'nueva' : '') + '">' + lugares[k] + '<div class="cap"><h2>' + x[1] + '</h2><small>Nexus Caos</small></div></div>' + html(fs.readFileSync(path.join(R, 'docs', x[0] + '.md'), 'utf8'))).join('');
  await Promise.all([['Planes', 'Nexus Caos · Estado, negocio, lanzamiento y comunidad', r.p], ['Historia', 'Nexus Caos · La historia', r.h], ['Disenos', 'Nexus Caos · Los diseños', r.d]].map(async ([n, t, c]) => {
    const a = path.join(S, 'Nexus-Caos-' + n + '.html'); fs.writeFileSync(a, pagina(t, c, r.sprite));
    const q = await b.newPage(); await q.goto('file://' + a); await q.evaluate(() => document.fonts.ready); await q.pdf({ path: a.replace('.html', '.pdf'), format: 'A4', printBackground: true }); await q.close();
  }));
  await b.close(); console.log(fs.readdirSync(S).map(f => f + ' ' + Math.round(fs.statSync(path.join(S, f)).size / 1024) + ' KB').join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
