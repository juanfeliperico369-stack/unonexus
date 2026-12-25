/* NEXUS CAOS · Idiomas (3.0): español (el original) y nueve más. El juego se escribe en español llano y esta capa traduce lo
 * que se ve, texto por texto. Los textos viven en src/textos/: es.txt manda y cada idioma tiene el mismo número de renglones,
 * en el mismo orden (tools/build.js lo comprueba). Un renglón con {0}, {1}… es una plantilla: lo que encierra se traduce aparte.
 * Si algo no está, se queda en español: nunca rompe la pantalla. Uso: I18N.poner('en'), I18N.t(texto), I18N.idioma. */
(function (raiz) {
  'use strict';
  const IDIOMAS = [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['it', 'Italiano'], ['de', 'Deutsch'], ['ru', 'Русский'], ['ja', '日本語'], ['zh', '中文'], ['hi', 'हिन्दी']];
  const TXT = raiz.NEXUS_TEXTOS || {}, CODIGOS = IDIOMAS.map(x => x[0]);
  const DIC = new Map(), PLANTILLAS = [], FALTAN = new Set(), IGUALES = new Set();
  let ES = null, SAL = [];
  // El español se parte una sola vez y cada idioma solo cuando se elige
  function preparar(c) {
    if (!ES) {
      ES = (TXT.es || '').split('\n');
      ES.forEach((t, k) => {
        if (t.indexOf('{0}') < 0) { if (!DIC.has(t.toLowerCase())) DIC.set(t.toLowerCase(), k); return; }
        PLANTILLAS.push({ k, n: t === '{0} de {1}' ? 0 : t.replace(/\{\d\}/g, '').length, re: new RegExp('^' + t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}(?=\S|$)|\{\d\}/g, '(.+?)') + '$', 'i') });
      });
      PLANTILLAS.sort((a, b) => b.n - a.n);
    }
    SAL = (TXT[c] || '').split('\n');
  }
  const LETRAS = /\p{L}/u;
  const esMayus = s => s !== s.toLowerCase() && s === s.toUpperCase();
  function caso(fuente, clave, sal) {
    if (esMayus(fuente) && !esMayus(clave)) return sal.toUpperCase();
    if (fuente === clave) return sal;
    const f0 = fuente.match(LETRAS), k0 = clave.match(LETRAS);
    if (f0 && k0 && f0[0] !== f0[0].toUpperCase() && k0[0] === k0[0].toUpperCase()) return sal.replace(LETRAS, c => c.toLowerCase());
    if (f0 && k0 && f0[0] === f0[0].toUpperCase() && k0[0] !== k0[0].toUpperCase()) return sal.replace(LETRAS, c => c.toUpperCase());
    return sal;
  }
  // Verbo + elemento («Evapora Agua»): el japonés y el hindi dicen primero lo que recibe la acción
  const ORDEN_VO = { ja: (v, o) => 'が' + o + 'を' + v, hi: (v, o) => o + ' को ' + v, zh: (v, o) => v + o };
  const VERBO = /^(arde|evapora|incendia|absorbe|apaga|debilita|seca|funde|quema|derrite|aterriza|oxida|derriba|electriza|ioniza|magnetiza|astilla|tala|quiebra|corta|conduce|arraiga|bebe|aísla|congela|marchita|enfría) (\p{L}+)$/iu;
  let FALLO = false;
  let L = 0; // posición en CODIGOS (0 es español)
  let CACHE = new Map();
  const BORDE = /^([\s·:¡¿!?.…,;*✦✓]*)([\s\S]*?)([\s·:!?.…,;*✦✓]*)$/;
  function T(s) {
    if (!L || !s || !LETRAS.test(s)) return s;
    const c = CACHE; if (c.has(s)) return c.get(s);
    FALLO = false; let r = traducir(s, 0); if (FALLO && FALTAN.size < 6000) FALTAN.add(s);
    if (r !== s && (CODIGOS[L] === 'ja' || CODIGOS[L] === 'zh')) r = r.replace(/\.(?=\s|$|»|」)/g, '。').replace(/,\s/g, '、').replace(/([。！？、：])\s+/g, '$1');
    else if (r !== s && CODIGOS[L] === 'hi') r = r.replace(/([\u0900-\u097F])\.(?=\s|$|»)/g, '$1।');
    if (c.size > 4000) c.clear(); c.set(s, r); return r;
  }
  function patron(s, sub) {
    for (const p of PLANTILLAS) {
      const m = s.match(p.re); if (!m || !SAL[p.k] || p.n < 3 && /[.!?] /.test(m[1])) continue; // «X: Y» no cruza de una frase a otra
      let r = SAL[p.k].replace(/\{(\d)\}/g, (_, k) => sub(m[+k + 1] || ''));
      if (r === s) { IGUALES.add(s); continue; } // hay plantilla y en este idioma se escribe igual
      return esMayus(s) ? r.toUpperCase() : r;
    }
    return null;
  }
  function traducir(s, prof) {
    if (prof > 8 || !LETRAS.test(s)) return s;
    const sub = x => traducir(x, prof + 1);
    if (s.indexOf('\n') >= 0) return s.split('\n').map(sub).join('\n');
    const d = DIC.get(s.toLowerCase()); if (d != null && SAL[d]) return caso(s, ES[d], SAL[d]);
    let q = s.match(/^(.+?) \(([^()]+)\)$/); if (q && DIC.has(q[1].toLowerCase())) return sub(q[1]) + ' (' + sub(q[2]) + ')';
    if (s[0] === '«') { const pp = patron(s, sub); if (pp != null) return pp; }
    const b = s.match(BORDE);
    if (b && (b[1] || b[3]) && b[2]) {
      let pre = b[1].replace(/[¡¿]/g, ''); const nucleo = sub(b[2]);
      if (nucleo !== b[2] || DIC.has(b[2].toLowerCase()) || pre !== b[1]) return pre + nucleo + b[3];
    }
    const s2 = b && b[2] ? b[2] : s;
    if (s2.indexOf(' · ') >= 0) return (b ? b[1].replace(/[¡¿]/g, '') : '') + s2.split(' · ').map(sub).join(' · ') + (b ? b[3] : '');
    const p2 = patron(s2, sub);
    if (p2 != null) return (b ? b[1].replace(/[¡¿]/g, '') : '') + p2 + (b ? b[3] : '');
    const borde = x => (b ? b[1].replace(/[¡¿]/g, '') : '') + x + (b ? b[3] : '');
    if (IGUALES.has(s2)) return borde(s2);
    q = s2.match(VERBO);
    if (q) { const f = ORDEN_VO[CODIGOS[L]], v = sub(q[1]), o = sub(q[2]); return borde(f ? f(v, o) : v + ' ' + o); }
    if (/^\p{L}+(\+\p{L}+)+$/u.test(s2)) return borde(s2.split('+').map(sub).join('+'));
    if ((q = s2.match(/^(.+?) \(([^()]+)\)$/))) return borde(sub(q[1]) + ' (' + sub(q[2]) + ')');
    if ((q = s2.match(/^([^\p{L}\s«»()]+) (.+)$/u))) return borde(q[1] + ' ' + sub(q[2]));
    if ((q = s2.match(/^(.+?) ([^\p{L}\s«»()]+)$/u))) return borde(sub(q[1]) + ' ' + q[2]);
    if (/[.!?] /.test(s2)) { const ps = s2.split(/([.!?] )/), tr = ps.map((x, i) => i % 2 ? x : sub(x)); if (tr.some((x, i) => x !== ps[i])) return borde(tr.join('')); }
    if (s2.indexOf(', ') >= 0) return s2.split(', ').map(sub).join(', ');
    const pal = s2.split(' ');
    if (pal.length > 1 && pal.every(p => DIC.has(p.toLowerCase()))) return pal.map(sub).join(' ');
    if (!IGUALES.has(s2) && !IGUALES.has(s)) FALLO = true;
    return s;
  }
  // ── La capa sobre la página: traduce cada texto y los atributos que se leen en voz alta ──
  const ORIG = new WeakMap(), ATRS = ['aria-label', 'placeholder', 'title'];
  const SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1 };
  function nodoTexto(n) {
    const p = n.parentNode; if (!p || SALTAR[p.nodeName] || (p.closest && p.closest('[data-no-tr]'))) return;
    const v = n.nodeValue, o = ORIG.get(n);
    if (o && o.sal === v) return;
    const es = v, sal = T(es);
    ORIG.set(n, { es, sal }); if (sal !== v) n.nodeValue = sal;
  }
  function elemento(e) {
    if (!e.getAttribute) return;
    let o = ORIG.get(e);
    for (const a of ATRS) {
      const v = e.getAttribute(a); if (v == null) continue;
      if (o && o[a] && o[a].sal === v) continue;
      const sal = T(v); o = o || {}; o[a] = { es: v, sal }; ORIG.set(e, o);
      if (sal !== v) e.setAttribute(a, sal);
    }
  }
  function recorrer(raizN) {
    if (raizN.nodeType === 3) return nodoTexto(raizN);
    if (raizN.nodeType !== 1 && raizN.nodeType !== 9 && raizN.nodeType !== 11) return;
    if (raizN.nodeType === 1) { if (SALTAR[raizN.nodeName]) return; elemento(raizN); }
    const w = document.createTreeWalker(raizN, 5 /* elementos y textos */);
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) nodoTexto(n); else elemento(n); }
  }
  // Al cambiar de idioma: cada nodo vuelve a su español y se traduce otra vez
  function retraducir() {
    const w = document.createTreeWalker(document.body, 5); let n;
    while ((n = w.nextNode())) {
      const o = ORIG.get(n);
      if (n.nodeType === 3) { if (o && o.sal === n.nodeValue) { n.nodeValue = o.es; ORIG.delete(n); } nodoTexto(n); }
      else { if (o) ATRS.forEach(a => { if (o[a] && n.getAttribute(a) === o[a].sal) n.setAttribute(a, o[a].es); }); ORIG.delete(n); elemento(n); }
    }
  }
  let obs = null;
  function vigilar() {
    if (obs || typeof MutationObserver === 'undefined' || !document.body) return;
    obs = new MutationObserver(ms => {
      if (!L) return;
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(recorrer);
        else if (m.type === 'characterData') nodoTexto(m.target);
        else if (m.type === 'attributes') elemento(m.target);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS });
  }
  const I18N = {
    CODIGOS, IDIOMAS, FALTAN,
    get idioma() { return CODIGOS[L]; },
    t: s => T(s),
    poner(c) {
      const k = Math.max(0, CODIGOS.indexOf(c));
      if (k === L && obs) return;
      L = k; CACHE = new Map(); IGUALES.clear(); preparar(c);
      if (typeof document === 'undefined') return;
      document.documentElement.lang = CODIGOS[L];
      if (document.body) { vigilar(); retraducir(); }
    },
    traducir: (s, c) => { const a = L; L = Math.max(0, CODIGOS.indexOf(c)); preparar(CODIGOS[L]); const r = L ? traducir(s, 0) : s; L = a; preparar(CODIGOS[L]); return r; }
  };
  // Los diálogos del sistema también
  if (typeof window !== 'undefined' && window.confirm) {
    const c0 = window.confirm.bind(window), a0 = window.alert.bind(window);
    window.confirm = s => c0(T(String(s))); window.alert = s => a0(T(String(s)));
  }
  raiz.I18N = I18N;
  if (typeof module !== 'undefined' && module.exports) module.exports = I18N;
})(typeof window !== 'undefined' ? window : globalThis);
