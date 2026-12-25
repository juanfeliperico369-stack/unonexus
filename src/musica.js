/* NEXUS CAOS — La música (3.0). Sin archivos: una orquesta pequeña que compone y toca al vuelo.
 * Instrumentos: cuerda pulsada (Karplus-Strong), marimba, campana, cristal, flauta, colchón de cuerdas, bajo y percusión de mano,
 * en una sala con eco (convolución) y un compresor que evita saltos de volumen.
 * Cada elemento tiene su tono, su compás, sus acordes y sus instrumentos. Todos comparten el mismo motivo, el del Nexo (NEXO):
 * en cada vuelta vuelve a sonar en la escala de ese elemento, y así la historia se reconoce de oído.
 * La forma respira: entrada (colchón) · tema · tema con bajo y adorno · motivo del Nexo · descanso. Con «¡ÚLTIMA!» entra la percusión.
 * Uso: Sonido.musica.{activa, tema, intensidad, cuando, iniciar(), rendir(tema, segundos)}. */
(function (raiz) {
  'use strict';
  const _ = null, S = raiz.Sonido, NEXO = [[0, 0, 5], [4, 6, 5], [3, 12, 4], [1, 16, 2], [2, 18, 6]]; // [grado, inicio, duración] en doceavos de compás, a lo largo de dos compases
  // raiz: nota MIDI · esc: semitonos · pul: pulsos por compás (12 = seis por ocho, 16 = cuatro por cuatro) · ac: grado del acorde de cada compás
  // arp: dibujo del acompañamiento (posición en el acorde) · ia/im/ib: instrumento de acompañamiento, de melodía y del motivo · per: percusión
  const T = {
    nexo:   { bpm: 58, pul: 12, raiz: 50, esc: [0, 2, 3, 5, 7, 9, 10], ac: [0, 6, 3, 0, 2, 6, 3, 4], arp: [0, _, 1, _, 2, _, 3, _, 2, _, 1, _], ia: 'cuerda', im: 'flauta', ib: 'campana', per: 'mano', luz: 1700, sala: .42, col: .8 },
    fuego:  { bpm: 88, pul: 16, raiz: 45, esc: [0, 2, 3, 5, 7, 8, 10], ac: [0, 0, 5, 6, 0, 3, 6, 4], arp: [0, _, 2, 1, _, 3, _, 2, 0, _, 2, 1, _, 4, 3, _], ia: 'cuerda', im: 'cuerda', ib: 'flauta', per: 'cajon', luz: 2300, sala: .24, col: .55 },
    agua:   { bpm: 64, pul: 12, raiz: 50, esc: [0, 2, 3, 5, 7, 9, 10], ac: [0, 3, 2, 6, 0, 3, 4, 0], arp: [0, 1, 2, 3, 4, 3, 5, 4, 3, 2, 1, 2], ia: 'marimba', im: 'flauta', ib: 'cristal', per: 'gotas', luz: 1900, sala: .5, col: .75 },
    tierra: { bpm: 60, pul: 16, raiz: 40, esc: [0, 2, 3, 5, 7, 8, 10], ac: [0, 5, 2, 6, 0, 5, 3, 4], arp: [0, _, _, _, 2, _, _, 1, _, _, 3, _, 2, _, _, _], ia: 'cuerda', im: 'flauta', ib: 'marimba', per: 'tambor', luz: 1100, sala: .3, col: .9 },
    aire:   { bpm: 70, pul: 12, raiz: 55, esc: [0, 2, 4, 6, 7, 9, 11], ac: [0, 1, 0, 4, 5, 1, 2, 0], arp: [0, _, 2, _, 4, _, 3, _, 5, _, 2, _], ia: 'cristal', im: 'flauta', ib: 'cuerda', per: 'semillas', luz: 2600, sala: .5, col: .7 },
    rayo:   { bpm: 98, pul: 16, raiz: 47, esc: [0, 1, 3, 5, 7, 8, 10], ac: [0, 1, 0, 6, 0, 1, 3, 1], arp: [0, _, 0, 2, _, 0, 3, _, 0, 2, _, 0, 4, _, 2, _], ia: 'cuerda', im: 'marimba', ib: 'campana', per: 'cajon', luz: 2700, sala: .22, col: .45 },
    metal:  { bpm: 62, pul: 16, raiz: 43, esc: [0, 2, 3, 5, 7, 8, 11], ac: [0, 3, 4, 0, 5, 3, 4, 0], arp: [0, _, _, _, 2, _, _, _, 3, _, _, _, 2, _, 1, _], ia: 'campana', im: 'cuerda', ib: 'campana', per: 'yunque', luz: 1500, sala: .44, col: .7 },
    madera: { bpm: 72, pul: 12, raiz: 53, esc: [0, 2, 4, 5, 7, 9, 10], ac: [0, 6, 3, 0, 4, 6, 3, 0], arp: [0, _, 1, 2, _, 1, 3, _, 2, 1, _, 2], ia: 'marimba', im: 'cuerda', ib: 'flauta', per: 'palo', luz: 1800, sala: .28, col: .65 },
    hielo:  { bpm: 48, pul: 12, raiz: 57, esc: [0, 2, 3, 5, 7, 8, 10], ac: [0, 3, 0, 5, 0, 3, 6, 4], arp: [0, _, _, 3, _, _, 2, _, _, 4, _, _], ia: 'cristal', im: 'cristal', ib: 'flauta', per: 'gotas', luz: 1500, sala: .62, col: .85 },
    orden:  { bpm: 60, pul: 16, raiz: 48, esc: [0, 2, 4, 5, 7, 9, 11], ac: [0, 4, 5, 2, 3, 0, 3, 4], arp: [0, _, 2, _, 1, _, 2, _, 0, _, 2, _, 1, _, 2, _], ia: 'campana', im: 'cristal', ib: 'cuerda', per: 'reloj', luz: 1700, sala: .46, col: .7 },
    caos:   { bpm: 54, pul: 12, raiz: 43, esc: [0, 1, 3, 4, 6, 7, 9, 10], ac: [0, 2, 0, 5, 0, 3, 6, 1], arp: [0, _, _, 2, _, _, _, 3, _, 1, _, _], ia: 'campana', im: 'flauta', ib: 'cuerda', per: 'tambor', luz: 900, sala: .6, col: 1, torcido: 14 }
  };
  function azar(n) { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const nota = (t, g) => { const n = t.esc.length, o = Math.floor(g / n); return t.raiz + 12 * o + t.esc[g - o * n]; };
  // En escalas de ocho notas el acorde salta igual: tercera y quinta «por grados»
  const acorde = (t, r) => [r, r + 2, r + 4, r + 7, r + 9, r + 11];

  // ---------- la orquesta: sirve igual en vivo y en un contexto sin parlante (rendir) ----------
  function Orquesta(c, destino) {
    const O = { c }, sum = c.createGain(), sala = c.createConvolver(), env = c.createGain(), comp = c.createDynamicsCompressor(), sal = c.createGain(), R = azar(7);
    const n = Math.floor(c.sampleRate * 2.3), ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const x = i / n; y += ((R() * 2 - 1) - y) * (.75 - .6 * x); d[i] = y * Math.pow(1 - x, 2.6) * (i < 500 ? i / 500 : 1); } }
    sala.buffer = ir; comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    sum.connect(comp); env.connect(sala); sala.connect(comp); comp.connect(sal); sal.connect(destino); sal.gain.value = .0001;
    const rn = c.createBuffer(1, c.sampleRate, c.sampleRate); { const d = rn.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
    O.sal = sal; O.sala = env; env.gain.value = .4;
    const caja = (t, v, pan) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); let u = g; if (c.createStereoPanner) { u = c.createStereoPanner(); u.pan.value = pan || 0; g.connect(u); } u.connect(sum); u.connect(env); g.v = v; return g; };
    const osc = (f, t, fin, tipo, a) => { const o = c.createOscillator(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); o.connect(a); o.start(t); o.stop(fin); return o; };
    const golpe = (g, t, v, dur) => { g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
    // Cuerda pulsada: cada nota se calcula una vez y queda guardada
    const CUERDAS = new Map();
    function bufCuerda(m, brillo) {
      const k = m + ':' + brillo; if (CUERDAS.has(k)) return CUERDAS.get(k);
      const sr = c.sampleRate, f = hz(m), N = Math.max(2, Math.floor(sr / f - .5)), dur = Math.min(2.6, 1.1 + 160 / f), L = Math.floor(sr * dur), b = c.createBuffer(1, L, sr), d = b.getChannelData(0), a = new Float32Array(N);
      let y = 0, ex = 0; for (let i = 0; i < N; i++) { y += ((R() * 2 - 1) - y) * brillo; a[i] = y; ex += y; } ex /= N; for (let i = 0; i < N; i++) a[i] -= ex;
      const per = Math.pow(.001, 1 / (f * dur)); let p = 0; for (let i = 0; i < L; i++) { const q = p + 1 === N ? 0 : p + 1; d[i] = a[p]; a[p] = (a[p] + a[q]) * .5 * per; p = q; }
      let mx = .001; for (let i = 0; i < L; i++) { const z = Math.abs(d[i]); if (z > mx) mx = z; } const fin = L - 900; for (let i = 0; i < L; i++) d[i] = d[i] / mx * (i > fin ? (L - i) / 900 : 1);
      if (CUERDAS.size > 90) CUERDAS.clear(); b.af = f / (sr / (N + .5)); CUERDAS.set(k, b); return b;
    }
    O.tocar = {
      cuerda(m, t, dur, v, pan) { const b = bufCuerda(m, .55), s = c.createBufferSource(), g = caja(t, v, pan); s.buffer = b; s.playbackRate.value = b.af; s.connect(g); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(.0001, t + Math.max(dur, .5), .35); s.start(t); s.stop(t + Math.max(dur, .5) + 1.8); },
      marimba(m, t, dur, v, pan) { const f = hz(m), g = caja(t, v, pan), h = c.createGain(); golpe(g, t, v * 1.05, .75); h.gain.setValueAtTime(.35, t); h.gain.exponentialRampToValueAtTime(.0001, t + .09); h.connect(g); osc(f, t, t + .8, 'sine', g); osc(f * 3.93, t, t + .12, 'sine', h); },
      campana(m, t, dur, v, pan) { const f = hz(m), g = caja(t, v, pan); golpe(g, t, v * .62, 2.4); [[1, 1], [2.01, .45], [2.99, .22], [4.2, .12]].forEach(x => { const a = c.createGain(); a.gain.setValueAtTime(x[1], t); a.gain.exponentialRampToValueAtTime(.0001, t + 2.4 / x[0]); a.connect(g); osc(f * x[0], t, t + 2.4 / x[0] + .02, 'sine', a); }); },
      cristal(m, t, dur, v, pan) { const f = hz(m + 12), g = caja(t, v, pan), D = Math.max(1.4, dur * 1.6); g.gain.linearRampToValueAtTime(v * .5, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + D); osc(f, t, t + D, 'sine', g); osc(f * 1.003, t, t + D, 'sine', g); },
      flauta(m, t, dur, v, pan) {
        const f = hz(m + (m < 62 ? 12 : 0)), g = caja(t, v, pan), D = Math.max(.25, dur), vb = c.createOscillator(), vg = c.createGain(), a = c.createBiquadFilter(), s = c.createBufferSource(), sg = c.createGain(); a.type = 'lowpass'; a.frequency.value = f * 3; a.connect(g);
        g.gain.linearRampToValueAtTime(v * .7, t + .09); g.gain.setTargetAtTime(v * .5, t + .12, .3); g.gain.setTargetAtTime(.0001, t + D, .12);
        const o = osc(f, t, t + D + .8, 'triangle', a); vb.frequency.value = 4.7; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .006, t + Math.min(.6, D)); vb.connect(vg); vg.connect(o.frequency); vb.start(t); vb.stop(t + D + .8);
        const sf = c.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = f * 2; sf.Q.value = 2; s.buffer = rn; s.loop = true; sg.gain.value = .12; s.connect(sf); sf.connect(sg); sg.connect(g); s.start(t); s.stop(t + D + .8);
      },
      colchon(ms, t, dur, v, luz, torcido) {
        const f = c.createBiquadFilter(), g = caja(t, v, 0), e = dur * .35; f.type = 'lowpass'; f.Q.value = .4; f.frequency.setValueAtTime(luz * .35, t); f.frequency.linearRampToValueAtTime(luz * .6, t + dur * .5); f.frequency.linearRampToValueAtTime(luz * .35, t + dur + 1); f.connect(g);
        g.gain.linearRampToValueAtTime(v, t + e); g.gain.setValueAtTime(v, t + dur * .8); g.gain.linearRampToValueAtTime(.0001, t + dur + .9);
        ms.forEach((m, i) => { [-1, 1].forEach(q => { const o = osc(hz(m), t, t + dur + 1, 'sawtooth', f); o.detune.value = q * (4 + i) + (torcido ? q * torcido : 0); }); });
      },
      bajo(m, t, dur, v) { const g = caja(t, v, 0); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setTargetAtTime(.0001, t + dur * .7, .16); osc(hz(m), t, t + dur + .8, 'sine', g); const h = c.createGain(); h.gain.value = .22; h.connect(g); osc(hz(m) * 2, t, t + dur + .8, 'triangle', h); }
    };
    const parche = (f, t, v, dur, pan) => { const g = caja(t, v, pan), o = osc(f * 2.1, t, t + dur + .02, 'sine', g); o.frequency.exponentialRampToValueAtTime(f, t + .06); golpe(g, t, v, dur); };
    const roce = (tipo, f, q, t, v, dur, pan) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = caja(t, v, pan); s.buffer = rn; b.type = tipo; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); golpe(g, t, v, dur); s.start(t, R() * .5); s.stop(t + dur + .02); };
    O.pega = {
      mano(p, P, t, v) { if (p === 0) parche(88, t, v, .3, 0); if (p === P / 2) roce('bandpass', 900, 1.2, t, v * .3, .1, .2); },
      cajon(p, P, t, v) { if (p === 0 || p === 10) parche(74, t, v, .26, 0); if (p === 4 || p === 12) roce('bandpass', 1500, .9, t, v * .5, .11, .15); if (p % 2 === 1 && p % 4 !== 1) roce('highpass', 6000, .7, t, v * .09, .04, -.3); },
      tambor(p, P, t, v) { if (p === 0) parche(52, t, v * 1.1, .6, 0); if (p === P * 3 / 4) parche(66, t, v * .5, .35, .25); },
      yunque(p, P, t, v) { if (p === 0) parche(60, t, v, .4, 0); if (p === 8 || p === 14) O.tocar.campana(p === 8 ? 91 : 86, t, .3, v * .1, .4); },
      palo(p, P, t, v) { if (p === 0) parche(98, t, v * .8, .22, 0); if (p === 3 || p === 6 || p === 10) O.tocar.marimba(p === 6 ? 86 : 91, t, .1, v * .16, p === 6 ? .35 : -.35); },
      semillas(p, P, t, v) { if (p % 3 === 0) roce('highpass', 5200, .7, t, v * (p === 0 ? .16 : .09), .09, p % 2 ? .4 : -.4); if (p === 0) parche(92, t, v * .5, .25, 0); },
      gotas(p, P, t, v) { if (p === 0) parche(70, t, v * .6, .4, 0); if (p === 5 || p === 9) O.tocar.marimba(p === 5 ? 93 : 88, t, .1, v * .1, p === 5 ? -.5 : .5); },
      reloj(p, P, t, v) { if (p % 4 === 0) roce('bandpass', p % 8 ? 2600 : 3400, 6, t, v * .5, .04, p % 8 ? .3 : -.3); if (p === 0) parche(80, t, v * .5, .25, 0); }
    };
    return O;
  }

  // ---------- el compositor: una frase de 8 compases con pregunta y respuesta ----------
  const RITMO = { 12: [[0, 4, 6, 10], [0, 3, 6], [0, 2, 4, 6], [3, 6, 9], [0, 6, 8, 10]], 16: [[0, 6, 8, 12], [0, 4, 7, 10], [2, 4, 8, 14], [0, 3, 6, 8], [4, 8, 10, 12]] };
  function frase(t, R) {
    const P = t.pul, L = RITMO[P], ra = L[Math.floor(R() * L.length)], rb = L[Math.floor(R() * L.length)], dir = R() < .5 ? 1 : -1, F = [];
    const cerca = (g, a) => { let mejor = a[0], d = 99; a.forEach(x => [x - t.esc.length, x, x + t.esc.length].forEach(y => { const q = Math.abs(y - g); if (q < d) { d = q; mejor = y; } })); return mejor; };
    let g = t.esc.length + 2; const pasos = ra.map(() => (R() < .7 ? 1 : 2) * (R() < .6 ? dir : -dir));
    for (let k = 0; k < 8; k++) {
      const A = acorde(t, t.ac[k]).slice(0, 3), fin = k === 3 || k === 7, ritmo = fin ? [0] : k % 2 ? rb : ra, N = [];
      ritmo.forEach((p, i) => {
        if (fin || i === 0) g = cerca(g, k === 7 ? [0, t.esc.length] : A); else g += (k % 4 < 2 ? 1 : -1) * pasos[i % pasos.length];
        g = Math.max(t.esc.length - 2, Math.min(t.esc.length * 2 + 2, g)); const sig = ritmo[i + 1] != null ? ritmo[i + 1] : P; N.push([p, g, fin ? P * .8 : sig - p]);
      });
      if (R() < .12 && !fin) N.length = Math.min(N.length, 2); F.push(N);
    }
    return F;
  }
  // La partitura avanza pulso a pulso. e = estado {t, com (compás), p (pulso), f (frase), R}
  const nuevo = (id, semilla) => { const t = T[id]; return { id, t, com: 0, p: 0, f: null, R: azar(semilla) }; };
  const pulsoDe = t => 60 / t.bpm / (t.pul === 12 ? 6 : 4) * (t.pul === 12 ? 2 : 1);
  const FORMA = ['entrada', 'tema', 'tema2', 'nexo', 'descanso', 'tema', 'nexo2'];
  function paso(O, e, h, intens) {
    const t = e.t, P = t.pul, dp = pulsoDe(t), k = e.com % 8, parte = FORMA[Math.floor(e.com / 8) % FORMA.length], A = acorde(t, t.ac[k]), q = O.tocar, R = e.R, p = e.p;
    if (!e.f || p === 0 && k === 0 && parte !== 'tema2') e.f = frase(t, R); // «tema2» repite la frase
    const calma = parte === 'entrada' || parte === 'descanso', mano = () => (R() - .5) * .014, viva = .82 + R() * .3;
    if (p === 0) {
      q.colchon([nota(t, A[0]), nota(t, A[2]), nota(t, A[0] + (t.id === 'aire' ? 8 : t.esc.length + 2))], h, P * dp, .036 * t.col, t.luz, t.torcido);
      if (!calma || intens || k % 2 === 0) q.bajo(nota(t, A[0]) - 12 + (nota(t, A[0]) - 12 < 31 ? 12 : 0), h, P * dp * .5, calma ? .1 : .15);
    }
    if (p === P / 2 && (parte === 'tema2' || parte === 'nexo2' || intens)) q.bajo(nota(t, A[2]) - 12 + (nota(t, A[2]) - 12 < 31 ? 12 : 0), h, P * dp * .35, .09);
    const a = t.arp[p]; // el acompañamiento: en la entrada aparece poco a poco
    if (a != null && !(parte === 'entrada' && k < 2) && !(calma && R() < .35)) q[t.ia](nota(t, A[a % A.length]) + (t.raiz < 47 ? 12 : 0), Math.max(0, h + mano()), dp * 2.4, (calma ? .06 : .075) * viva * (p === 0 ? 1.2 : 1), (a % 2 ? .32 : -.32));
    if (parte === 'tema' || parte === 'tema2') (e.f[k] || []).forEach(n => {
      if (n[0] !== p) return; q[t.im](nota(t, n[1]) + (t.raiz < 47 ? 12 : 0), Math.max(0, h + mano()), n[2] * dp * .92, .12 * viva, .08);
      if (parte === 'tema2' && n[2] >= 3 && R() < .4) q[t.ia](nota(t, n[1] + 2) + (t.raiz < 47 ? 12 : 0), h + dp * 1.5, dp, .05, -.4); // un adorno responde
    });
    if (parte === 'nexo' || parte === 'nexo2') { const pos = (k % 2) * P + p, r = t.ac[k - k % 2], sube = r > 3 ? r - t.esc.length : r; NEXO.forEach(n => { if (Math.floor(n[1] * P / 12) === pos) q[t.ib](nota(t, t.esc.length + n[0] + sube) + (t.raiz < 47 ? 12 : 0), h, n[2] * P / 12 * dp, .13, 0); }); }
    if (intens || parte === 'tema2' || parte === 'nexo2') O.pega[t.per](p, P, h, intens ? .3 : .15);
    if (intens && p % (P / 4) === 0) O.pega.semillas(p, P, h, .22);
    e.p = (p + 1) % P; if (!e.p) e.com++;
    return dp;
  }

  // ---------- en vivo ----------
  const MU = { activa: true, tema: null, intensidad: 0, volumen: .85, cuando: () => false, TEMAS: T, tocado: false };
  let reloj = 0, O = null, e = null, sig = 0, desde = 0, vuelta = 1;
  function tic() {
    const quiere = MU.activa && S.activo && MU.tocado && T[MU.tema] && !(raiz.document && raiz.document.hidden) && MU.cuando(), c = quiere ? S.contexto() : O && O.c;
    if (!c) return;
    if (!quiere) { if (e) { O.sal.gain.cancelScheduledValues(c.currentTime); O.sal.gain.setTargetAtTime(.0001, c.currentTime, .35); e = null; } return; }
    if (!O || O.c !== c) O = Orquesta(c, S.salida ? S.salida(c) : c.destination);
    const entra = (id, h) => { e = nuevo(id, 97 * vuelta++ + id.length * 1013); e.t.id = id; desde = 0; O.sala.gain.setTargetAtTime(T[id].sala, h, .4); };
    if (!e) { entra(MU.tema, c.currentTime); sig = c.currentTime + .1; O.sal.gain.cancelScheduledValues(c.currentTime); O.sal.gain.setTargetAtTime(MU.volumen, c.currentTime, .9); }
    if (sig < c.currentTime) sig = c.currentTime + .03;
    while (sig < c.currentTime + .22) {
      // El tema cambia al terminar un compás y nunca antes de cuatro: la mesa cambia rápido, la música no
      if (e.p === 0 && MU.tema !== e.id && (desde >= 4 || MU.tema === 'caos' && desde >= 1)) { const f = FORMA[Math.floor(e.com / 8) % FORMA.length]; entra(MU.tema, sig); if (f !== 'entrada') e.com = 8; }
      if (e.p === 0) desde++;
      sig += paso(O, e, sig, MU.intensidad > 0);
    }
  }
  MU.iniciar = () => { if (!reloj) reloj = setInterval(tic, 60); };
  // Para revisar o grabar un tema sin parlante: devuelve un AudioBuffer
  MU.rendir = (id, seg, intens, compas) => {
    const A = raiz.OfflineAudioContext || raiz.webkitOfflineAudioContext, c = new A(2, Math.ceil(44100 * seg), 44100), o = Orquesta(c, c.destination); o.sal.gain.setValueAtTime(MU.volumen, 0); o.sala.gain.value = T[id].sala;
    const x = nuevo(id, 97 + id.length * 1013); x.t.id = id; x.com = compas || 0; let h = .05; while (h < seg) h += paso(o, x, h, !!intens); return c.startRendering();
  };
  if (raiz.addEventListener) ['pointerdown', 'keydown'].forEach(k => raiz.addEventListener(k, () => { MU.tocado = true; }, { capture: true, passive: true }));
  S.musica = MU;
})(typeof window !== 'undefined' ? window : globalThis);
