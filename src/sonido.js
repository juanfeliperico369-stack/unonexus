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
  function tono(f, dur, tipo, vol, cuando, f2) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (cuando || 0), o = c.createOscillator(), g = c.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function chss(dur, vol, frec, cuando) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (cuando || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = frec || 2500; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + 0.02);
  }
  function vib(p) { if (S.vibrar && raiz.navigator && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  const ELEM = { fuego: [330, 'sawtooth'], agua: [392, 'sine'], tierra: [196, 'triangle'], aire: [523, 'sine'] };
  Object.assign(S, {
    toque() { tono(880, 0.05, 'square', 0.04); },
    carta(e) { chss(0.12, 0.25, 3000); const x = ELEM[e]; if (x) tono(x[0], 0.18, x[1], 0.07, 0.03); vib(15); },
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
  // MÚSICA (v2.4): un tema corto y original por elemento, sintetizado al vuelo (sin archivos).
  // El tema sigue a la carta de la mesa y cambia al empezar el compás; con «¡ÚLTIMA!» entra la percusión.
  // Escalas: Fuego pentatónica menor y rápida; Agua dórica con eco; Tierra eólica grave y lenta;
  // Aire lidia y aguda; Caos por tonos enteros, lenta y desafinada.
  // ======================================================================
  const _ = null;
  const TEMAS = {
    fuego: { bpm: 128, raiz: 220, esc: [0, 3, 5, 7, 10], ob: 'sawtooth', om: 'square', fc: 1100, eco: 0.12,
      bajo: [0, _, 0, _, 0, _, 7, _, 5, _, 5, _, 3, _, 7, _], mel: [4, _, 3, 2, _, 3, _, 0, 2, _, 3, 4, _, 5, 4, _] },
    agua: { bpm: 92, raiz: 293.66, esc: [0, 2, 3, 5, 7, 9, 10], ob: 'sine', om: 'sine', fc: 1600, eco: 0.38,
      bajo: [0, _, _, _, 7, _, _, _, 3, _, _, _, 5, _, _, _], mel: [0, 2, 4, 6, 7, 6, 4, 2, 1, 3, 5, 7, 8, 7, 5, 3] },
    tierra: { bpm: 80, raiz: 164.81, esc: [0, 2, 3, 5, 7, 8, 10], ob: 'triangle', om: 'triangle', fc: 700, eco: 0.1,
      bajo: [0, _, _, 0, _, _, 0, _, 5, _, _, 5, _, _, 7, _], mel: [_, _, 4, _, 3, _, 2, _, _, _, 0, _, 2, _, _, _] },
    aire: { bpm: 112, raiz: 392, esc: [0, 2, 4, 6, 7, 9, 11], ob: 'sine', om: 'sine', fc: 2600, eco: 0.28,
      bajo: [0, _, _, _, _, _, 4, _, 7, _, _, _, _, _, 4, _], mel: [7, 4, 2, 4, 9, 7, 4, 2, 8, 6, 3, 6, 9, 8, 6, 4] },
    caos: { bpm: 70, raiz: 130.81, esc: [0, 2, 4, 6, 8, 10], ob: 'sawtooth', om: 'sine', fc: 500, eco: 0.45,
      bajo: [0, _, _, _, _, _, _, _, 6, _, _, _, _, _, _, _], mel: [_, 5, _, _, 9, _, 2, _, _, 11, _, 7, _, _, 4, _] }
  };
  const MU = { activa: true, tema: null, intensidad: 0, cuando: () => false, TEMAS };
  let reloj = 0, sig = 0, paso = 0, actual = null, bus = null, eco = null, envio = null;
  const hz = (t, grado, oct) => { const e = t.esc, n = e.length, o = Math.floor(grado / n); return t.raiz * Math.pow(2, (e[((grado % n) + n) % n] + 12 * (o + (oct || 0))) / 12); };
  function cadena(c) {
    if (bus && bus.context === c) return;
    bus = c.createGain(); bus.gain.value = 0.0001;
    eco = c.createDelay(1); const fb = c.createGain(); fb.gain.value = 0.32; envio = c.createGain(); envio.gain.value = 0.2;
    bus.connect(c.destination); envio.connect(eco); eco.connect(fb); fb.connect(eco); eco.connect(c.destination);
  }
  function voz(c, f, t, dur, tipo, vol, fc) {
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = tipo; o.frequency.setValueAtTime(f, t); fl.type = 'lowpass'; fl.frequency.value = fc;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl); fl.connect(g); g.connect(bus); g.connect(envio); o.start(t); o.stop(t + dur + 0.05);
    if (actual === TEMAS.caos) { const o2 = c.createOscillator(); o2.type = tipo; o2.frequency.setValueAtTime(f * 1.013, t); o2.connect(fl); o2.start(t); o2.stop(t + dur + 0.05); }
  }
  function programar(c, t) {
    const T = actual, p = paso % 16, compas = Math.floor(paso / 16) % 4, sem = 60 / T.bpm / 4;
    const b = T.bajo[p]; if (b != null) voz(c, T.raiz / 2 * Math.pow(2, b / 12), t, sem * 3.2, T.ob, 0.11, T.fc * 0.6);
    let m = T.mel[p];
    if (m != null && !(compas === 3 && p >= 12)) {
      if (compas === 1) m += 1; else if (compas === 2) m -= 1;
      voz(c, hz(T, m, 0), t, sem * (T.bpm < 90 ? 3 : 1.8), T.om, 0.06, T.fc * 2);
    }
    if (MU.intensidad > 0) {
      if (p % 4 === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
        g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.16); }
      if (p % 4 === 2 && ruido) { const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = ruido; f.type = 'highpass'; f.frequency.value = 7000;
        g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); n.connect(f); f.connect(g); g.connect(bus); n.start(t); n.stop(t + 0.06); }
    }
  }
  function tic() {
    const quiere = MU.activa && S.activo && MU.tema && TEMAS[MU.tema] && !(raiz.document && raiz.document.hidden) && MU.cuando();
    const c = quiere ? ac() : ctx;
    if (!c) return;
    if (!quiere) { if (bus && bus.gain.value > 0.001) { bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setTargetAtTime(0.0001, c.currentTime, 0.15); } actual = null; return; }
    cadena(c);
    if (!actual) { actual = TEMAS[MU.tema]; paso = 0; sig = c.currentTime + 0.08; bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setTargetAtTime(0.9, c.currentTime, 0.4); envio.gain.value = actual.eco; }
    if (sig < c.currentTime) sig = c.currentTime + 0.02;
    while (sig < c.currentTime + 0.15) {
      if (paso % 16 === 0 && TEMAS[MU.tema] !== actual) { actual = TEMAS[MU.tema]; paso = 0; envio.gain.setTargetAtTime(actual.eco, sig, 0.2); }
      programar(c, sig); sig += 60 / actual.bpm / 4; paso = (paso + 1) % 64;
    }
  }
  MU.iniciar = () => { if (!reloj) reloj = setInterval(tic, 45); };
  S.musica = MU;
  raiz.Sonido = S;
})(typeof window !== 'undefined' ? window : globalThis);
