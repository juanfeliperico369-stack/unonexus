/* NEXUS CAOS — Sonidos sintetizados con WebAudio (sin archivos) + vibración. */
(function (raiz) {
  'use strict';
  let ctx = null, ruido = null;
  const S = { activo: true, vibrar: true };
  function ac() {
    if (!S.activo) return null;
    try {
      if (!ctx) { const A = raiz.AudioContext || raiz.webkitAudioContext; if (!A) return null; ctx = new A(); }
      if (ctx.state === 'suspended') ctx.resume();
      if (!ruido) {
        ruido = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
        const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      return ctx;
    } catch (e) { return null; }
  }
  // Los efectos pasan por un limitador suave, junto con la música: nada salta de volumen
  let mesa = null;
  function salida(c) { if (!mesa || mesa.context !== c) { mesa = c.createDynamicsCompressor(); mesa.threshold.value = -9; mesa.ratio.value = 8; mesa.attack.value = 0.003; mesa.release.value = 0.2; mesa.connect(c.destination); } return mesa; }
  function tono(f, dur, tipo, vol, cuando, f2) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (cuando || 0), o = c.createOscillator(), g = c.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(salida(c)); o.start(t); o.stop(t + dur + 0.02);
  }
  function chss(dur, vol, frec, cuando) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (cuando || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = frec || 2500; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(salida(c)); s.start(t); s.stop(t + dur + 0.02);
  }
  function vib(p) { if (S.vibrar && raiz.navigator && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  const ELEM = { fuego: [330, 'sawtooth'], agua: [392, 'sine'], tierra: [196, 'triangle'], aire: [523, 'sine'], rayo: [740, 'sawtooth'], metal: [622, 'square'], madera: [220, 'triangle'], hielo: [1046, 'sine'] };
  Object.assign(S, {
    toque() { tono(880, 0.05, 'square', 0.04); },
    carta(e) { chss(0.12, 0.25, 3000); const x = ELEM[e]; if (x) tono(x[0], 0.18, x[1], 0.07, 0.03); vib(15); },
    levanta() { chss(0.06, 0.1, 4200); vib(8); },
    lanza() { chss(0.2, 0.22, 1500); },
    reparte() { chss(0.05, 0.12, 3400); },
    robar() { chss(0.09, 0.18, 1800); chss(0.09, 0.14, 2200, 0.08); },
    pasar() { tono(260, 0.12, 'triangle', 0.06, 0, 200); },
    error() { tono(140, 0.18, 'square', 0.06); vib([30, 40, 30]); },
    turno() { tono(660, 0.08, 'sine', 0.06); tono(990, 0.1, 'sine', 0.05, 0.07); },
    caos() { tono(55, 1.2, 'sawtooth', 0.18, 0, 30); chss(1.0, 0.3, 400); tono(1760, 0.5, 'sine', 0.05, 0.3, 220); vib([60, 40, 120, 40, 200]); },
    ganar() { [523, 659, 784, 1046].forEach((f, k) => tono(f, 0.22, 'triangle', 0.09, k * 0.1)); vib([40, 30, 40]); },
    perder() { [392, 330, 262].forEach((f, k) => tono(f, 0.25, 'triangle', 0.07, k * 0.12)); },
    corona() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, k) => tono(f, 0.26, 'square', 0.05, k * 0.11)); vib([80, 50, 80, 50, 200]); }
  });

  // ======================================================================
  // AMBIENTE (3.0): cada lugar suena bajito. Ruido filtrado en bucle más sucesos sueltos (brasas, gotas, truenos, grillos).
  // ======================================================================
  const AMB = {
    fuego: { t: 'lowpass', f: 420, v: .05, o: .25, s: () => chss(.03 + Math.random() * .05, .05 + Math.random() * .08, 1800 + Math.random() * 2600), c: .55 },
    lluvia: { t: 'highpass', f: 2600, v: .028, o: .1, s: () => tono(1400 + Math.random() * 900, .05, 'sine', .008), c: .5 },
    mar: { t: 'lowpass', f: 620, v: .085, o: .09, s: () => {}, c: 0 }, viento: { t: 'bandpass', f: 480, v: .06, o: .07, s: () => {}, c: 0 },
    noche: { t: 'lowpass', f: 300, v: .03, o: .05, s: () => [0, .07, .14].forEach(q => tono(4100, .035, 'sine', .006, q)), c: .22 },
    taller: { t: 'lowpass', f: 260, v: .04, o: .2, s: () => tono(300 + Math.random() * 500, .07, 'sine', .014, 0, 700 + Math.random() * 500), c: .3 },
    tormenta: { t: 'highpass', f: 1700, v: .034, o: .12, s: () => { tono(58, 1.8, 'sawtooth', .035, 0, 28); chss(1.4, .06, 180); }, c: .035 },
    vacio: { t: 'lowpass', f: 150, v: .075, o: .06, s: () => tono(180 + Math.random() * 200, 2.4, 'sine', .01), c: .06 }
  };
  let amb = '', nodo = null, relojAmb = 0;
  function callar() { if (!nodo) return; const n = nodo; nodo = null; try { n.g.gain.setTargetAtTime(.0001, n.c.currentTime, .3); setTimeout(() => { try { n.s.stop(); n.l.stop(); } catch (e) {} }, 1600); } catch (e) {} }
  function sonar() {
    const A = AMB[amb], debe = A && S.activo && S.ambienteActivo !== false && ctx && ctx.state === 'running' && !(raiz.document && raiz.document.hidden);
    if (!debe) { callar(); return; }
    if (nodo && nodo.id === amb) { if (Math.random() < A.c) A.s(); return; }
    callar();
    const c = ctx, b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
    s.buffer = b; s.loop = true; f.type = A.t; f.frequency.value = A.f; l.frequency.value = A.o; lg.gain.value = A.v * .45; g.gain.value = .0001;
    s.connect(f); f.connect(g); l.connect(lg); lg.connect(g.gain); g.connect(salida(c)); g.gain.setTargetAtTime(A.v, c.currentTime, .8); s.start(); l.start();
    nodo = { id: amb, s, l, g, c };
  }
  S.contexto = ac; S.salida = salida;
  S.ambiente = id => { amb = id; if (!relojAmb) relojAmb = setInterval(sonar, 420); };
  Object.assign(S, {
    golpe(e) { chss(.16, .3, e === 'agua' ? 900 : e === 'hielo' ? 5200 : 1500); tono(e === 'metal' ? 880 : 92, .22, e === 'metal' ? 'square' : 'triangle', e === 'metal' ? .05 : .16, 0, e === 'metal' ? 860 : 48); vib(25); },
    nivel() { [392, 523, 659, 784, 1046].forEach((f, k) => tono(f, .5, 'triangle', .07, k * .13)); vib([30, 40, 30, 40, 120]); },
    pagina() { chss(.18, .12, 2400); }, moneda() { tono(988, .08, 'square', .04); tono(1318, .22, 'square', .04, .08); }
  });
  raiz.Sonido = S;
})(typeof window !== 'undefined' ? window : globalThis);
