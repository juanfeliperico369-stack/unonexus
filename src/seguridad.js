/* NEXUS CAOS — Seguridad: todo dato que llega de afuera (LAN/Bluetooth, códigos QR, archivos importados)
 * se valida y se reconstruye aquí con tipos y valores permitidos antes de usarse o pintarse.
 * Regla: nada externo llega al HTML sin pasar por estas funciones (y los textos además se escapan al pintar). */
(function (raiz) {
  'use strict';
  const M = raiz.Motor || require('./motor.js');
  const MAX_MSG = 256 * 1024;      // tamaño máximo de un mensaje de red (bytes aprox.)
  const MAX_ARCHIVO = 2 * 1024 * 1024; // tamaño máximo de un archivo importado
  const ELS = M.TODOS.concat('caos');
  const TIPOS = ['humano', 'bot', 'red', 'mazo'];
  const num = (x, d) => { x = Number(x); return Number.isFinite(x) ? Math.round(x) : (d || 0); };
  const rango = (x, a, b, d) => { x = num(x, d); return x < a || x > b ? d : x; };
  const elem = e => ELS.indexOf(e) >= 0 ? e : 'caos';
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Caracteres de control e invisibles (escritos como escapes para no meter caracteres raros en el código)
  const INVISIBLES = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff\\u3164\\u115f\\u1160\\uffa0\\u2800\\u00ad]', 'g');
  // Nombres: texto plano, sin caracteres de control ni invisibles, máximo 16
  function nombre(t, d, max) {
    const s = String(t == null ? '' : t).replace(INVISIBLES, '').trim().slice(0, max === 24 ? 24 : 16);
    return s || d || 'Jugador';
  }
  function jugada(m) {
    if (!obj(m)) return null;
    const k = m.k === 'combo' || m.k === 'caos' || m.k === 'fusion' ? m.k : 'carta';
    const o = { k, ids: (Array.isArray(m.ids) ? m.ids : []).slice(0, 3).map(x => num(x)), por: rango(m.por, -1, 11, -1) };
    if (k === 'carta') o.e = ELS.indexOf(m.e) >= 0 && m.e !== 'caos' ? m.e : 'fuego';
    if (k === 'combo') { if (!M.COMBOS[m.c]) return null; o.c = m.c; }
    if (k === 'fusion') { o.es = (Array.isArray(m.es) ? m.es : []).filter(e => M.TODOS.indexOf(e) >= 0).slice(0, 3); if (o.es.length < 2 || new Set(o.es).size !== o.es.length) return null; }
    return o;
  }
  // Acción que manda un invitado: solo forma y tipos permitidos (el motor vuelve a validar las reglas)
  function accion(a) {
    if (!obj(a)) return null;
    if (a.t === 'jugar') return { t: 'jugar', ids: (Array.isArray(a.ids) ? a.ids : []).slice(0, 3).map(x => num(x, -1)) };
    if (a.t === 'robar') return { t: 'robar', n: rango(a.n, 1, 2, 1) };
    if (a.t === 'pasar') return { t: 'pasar' };
    return null;
  }
  // Vista de la partida que manda el anfitrión (el invitado la reconstruye entera)
  function vista(v) {
    if (!obj(v) || !Array.isArray(v.jug) || v.jug.length < 1 || v.jug.length > 12 || !M.MODOS[v.modo]) return null;
    const jug = v.jug.map((j, i) => ({
      nombre: nombre(j && j.nombre, 'Jugador ' + (i + 1)), tipo: TIPOS.indexOf(j && j.tipo) >= 0 ? j.tipo : 'bot',
      nivel: rango(j && j.nivel, 1, 3, 2), puntos: rango(j && j.puntos, -999, 999, 0), ganadas: rango(j && j.ganadas, 0, 9999, 0),
      fuera: !!(j && j.fuera), n: rango(j && j.n, 0, 210, 0)
    }));
    const n = jug.length, idx = (x, d) => rango(x, -1, n - 1, d);
    const mesa = (Array.isArray(v.mesa) ? v.mesa : []).slice(-8).map(jugada).filter(Boolean);
    if (!mesa.length) return null;
    const out = {
      modo: v.modo, np: rango(v.np, 1, 99999, 1), dir: v.dir === -1 ? -1 : 1, castigoCaos: v.castigoCaos === 'fijo' ? 'fijo' : 'cartas',
      mesaLimpia: !!v.mesaLimpia, caosRemate: !!v.caosRemate, dobles: !!v.dobles, caosDespierta: v.caosDespierta !== false, yo: idx(v.yo, 0), jug, mesa,
      mano: (Array.isArray(v.mano) ? v.mano : []).slice(0, 110).map(c => ({ id: num(c && c.id), e: elem(c && c.e) })),
      mazo: rango(v.mazo, 0, 210, 0), mesaN: rango(v.mesaN, 1, 999, mesa.length),
      racha: { j: idx(v.racha && v.racha.j, -1), n: rango(v.racha && v.racha.n, 0, 999, 0) },
      turno: idx(v.turno, 0), fase: ['turno', 'robado', 'fin'].indexOf(v.fase) >= 0 ? v.fase : 'turno',
      robo: rango(v.robo, 0, 2, 0), quietos: rango(v.quietos, 0, 99, 0), puestasJ: rango(v.puestasJ, 0, 9, 0), helado: idx(v.helado, -1),
      reparte: idx(v.reparte, -1), terminado: !!v.terminado, campeon: idx(v.campeon, -1), inicia: idx(v.inicia, -1),
      acciones: (Array.isArray(v.acciones) ? v.acciones : []).slice(0, 100).map(a => (obj(a) && a.t === 'voltear') ? { t: 'voltear' } : accion(a)).filter(Boolean),
      rival: null, fin: null
    };
    if (obj(v.rival)) out.rival = { mazo: rango(v.rival.mazo, 0, 210, 0), puestas: rango(v.rival.puestas, 0, 9, 0), apartadas: rango(v.rival.apartadas, 0, 210, 0), ultApartada: v.rival.ultApartada ? elem(v.rival.ultApartada) : null };
    if (out.modo === 'solitario' && !out.rival) out.rival = { mazo: 0, puestas: 0, apartadas: 0, ultApartada: null };
    if (obj(v.fin)) {
      const f = v.fin;
      out.fin = {
        tipo: ['normal', 'super', 'caos', 'cierre', 'agotado'].indexOf(f.tipo) >= 0 ? f.tipo : 'normal', ganador: idx(f.ganador, -1),
        delta: jug.map((_, i) => rango(f.delta && f.delta[i], -99, 99, 0)), manos: jug.map((_, i) => rango(f.manos && f.manos[i], 0, 210, 0)),
        cartas: jug.map((_, i) => (Array.isArray(f.cartas && f.cartas[i]) ? f.cartas[i] : []).slice(0, 110).map(elem)),
        fuera: (Array.isArray(f.fuera) ? f.fuera : []).map(x => idx(x, -1)).filter(x => x >= 0),
        reparte: idx(f.reparte, -1), mesaN: rango(f.mesaN, 0, 999, 0), racha: rango(f.racha, 0, 999, 0)
      };
    }
    return out;
  }
  // Evento que acompaña la vista (para textos y animaciones)
  function evento(ev, n) {
    if (!obj(ev)) return null;
    const t = ['jugar', 'robar', 'pasar', 'apartar', 'agotado'].indexOf(ev.t) >= 0 ? ev.t : null;
    if (!t) return null;
    const o = { t, p: rango(ev.p, -1, (n || 12) - 1, 0) };
    if (t === 'jugar') { o.jugada = jugada(ev.jugada); o.sobre = jugada(ev.sobre); if (!o.jugada || !o.sobre) return null;
      if (Array.isArray(ev.golpes)) o.golpes = ev.golpes.slice(0, 11).filter(obj).map(g => ({ p: rango(g.p, 0, (n || 12) - 1, 0), n: rango(g.n, 0, 3, 0), escudo: !!g.escudo }));
      if (ev.helado != null) o.helado = rango(ev.helado, 0, (n || 12) - 1, 0);
      if (ev.brota) o.brota = 1; }
    if (t === 'robar') o.n = rango(ev.n, 1, 2, 1);
    if (t === 'pasar') { o.robo = rango(ev.robo, 0, 2, 0); if (ev.limpia) o.limpia = elem(ev.limpia); }
    if (t === 'apartar') { o.carta = { e: elem(ev.carta && ev.carta.e) }; o.sobre = jugada(ev.sobre); }
    if (ev.rebarajado) o.rebarajado = rango(ev.rebarajado, 0, 210, 0);
    return o;
  }
  // Mensaje de red: texto JSON de tamaño acotado → objeto, o null
  function mensaje(texto) {
    if (typeof texto !== 'string' || texto.length > MAX_MSG) return null;
    try { const o = JSON.parse(texto); return obj(o) && typeof o.t === 'string' && o.t.length < 16 ? o : null; } catch (e) { return null; }
  }
  // Ajustes importados: solo claves y valores conocidos
  function ajustes(a) {
    if (!obj(a)) return null;
    const b = {};
    ['sonido', 'musica', 'ambiente', 'vibrar', 'quieto', 'tutorial', 'auto', 'toqueRapido'].forEach(k => { if (typeof a[k] === 'boolean') b[k] = a[k]; });
    if (['lenta', 'normal', 'rapida'].indexOf(a.velocidad) >= 0) b.velocidad = a.velocidad;
    if (['auto', 'altos', 'medios', 'ligeros'].indexOf(a.graficos) >= 0) b.graficos = a.graficos;
    if (typeof a.idioma === 'string' && /^(es|en|pt|fr|it|de|ru|ja|zh|hi)$/.test(a.idioma)) b.idioma = a.idioma;
    if (a.rivales != null) b.rivales = rango(a.rivales, 1, 11, 3);
    if (a.dif != null) b.dif = rango(a.dif, 1, 3, 2);
    if (a.nombre != null) b.nombre = nombre(a.nombre, 'Tú');
    return b;
  }
  // Partida guardada: debe ser un estado válido del motor (si no, se descarta)
  function partida(s) {
    if (!obj(s) || !obj(s.J) || !M.MODOS[s.J.modo] || !obj(s.J.p) || !Array.isArray(s.J.jug)) return null;
    try {
      s.J.jug.forEach(j => { j.nombre = nombre(j.nombre); if (TIPOS.indexOf(j.tipo) < 0) j.tipo = 'bot'; });
      if (s.J.cfg && s.J.cfg.reto) s.J.cfg.reto = M.sanearReto(s.J.cfg.reto);
      if (M.verificar(s.J).length) return null;
    } catch (e) { return null; }
    return { J: s.J, locales: (Array.isArray(s.locales) ? s.locales : [0]).map(x => num(x)).filter(x => x >= 0 && x < s.J.jug.length), viendo: rango(s.viendo, 0, s.J.jug.length - 1, 0), cfg: obj(s.cfg) ? s.cfg : {}, prob: obj(s.prob) && Number.isInteger(s.prob.camp) && s.prob.camp > 0 && s.prob.camp <= 100 && obj(s.prob.m) ? { camp: s.prob.camp, logrado: !!s.prob.logrado, listo: !!s.prob.listo, m: { hecho: !!s.prob.m.hecho, puestas: rango(s.prob.m.puestas, 0, 99, 0), robos: rango(s.prob.m.robos, 0, 9999, 0), turnos: rango(s.prob.m.turnos, 0, 9999, 0), yo: rango(s.prob.m.yo, 0, 9, 0), rival: rango(s.prob.m.rival, 0, 9, 0) } } : obj(s.prob) && /^[0-9]\.[0-2]$/.test(s.prob.id) ? { id: s.prob.id, gan: rango(s.prob.gan, 0, 99, 0), logrado: !!s.prob.logrado, dado: !!s.prob.dado } : null, reto: typeof s.reto === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.reto) ? s.reto : null };
  }
  // Datos generales (récord, historial, anotador, logros, reto): estructura simple y textos acotados
  function plano(x, prof) {
    if (prof > 6) return null;
    if (x == null || typeof x === 'boolean') return x;
    if (typeof x === 'number') return Number.isFinite(x) ? x : 0;
    if (typeof x === 'string') return x.slice(0, 200);
    if (Array.isArray(x)) return x.slice(0, 200).map(y => plano(y, prof + 1));
    if (obj(x)) { const o = {}; Object.keys(x).slice(0, 60).forEach(k => { if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = plano(x[k], prof + 1); }); return o; }
    return null;
  }
  // Importación: cada clave tiene su esquema exacto (lo demás se descarta)
  const ent = (x, a, b) => rango(x, a, b, a);
  const fechaOk = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}([T ][0-9:.]{0,15}Z?)?$/.test(x) ? x.slice(0, 30) : null;
  const EMOJIS = ['🟩', '🌀', '🟨', '🟥', '⬛', '💀'];
  function importar(k, x) {
    if (x == null) return null;
    if (k === 'ajustes') return ajustes(x);
    if (k === 'partida') return partida(x);
    if (k === 'progreso') return obj(x) && raiz.Progreso ? raiz.Progreso.sanear(x) : null;
    if (k === 'stats') { if (!obj(x)) return null; const o = {}; ['partidas', 'ganadas', 'coronas', 'caos', 'soloG', 'soloP'].forEach(c => { o[c] = ent(x[c], 0, 1e7); }); return o; }
    if (k === 'historial') return Array.isArray(x) ? x.slice(0, 100).filter(obj).map(h => ({
      fecha: fechaOk(h.fecha) || '2026-01-01', modo: M.MODOS[h.modo] ? h.modo : 'clasico', partidas: ent(h.partidas, 0, 99999),
      campeon: h.campeon == null ? null : nombre(h.campeon), lan: !!h.lan,
      jugadores: (Array.isArray(h.jugadores) ? h.jugadores : []).slice(0, 12).filter(obj).map(j => ({ nombre: nombre(j.nombre), tipo: TIPOS.indexOf(j.tipo) >= 0 ? j.tipo : 'bot', puntos: rango(j.puntos, -999, 999, 0), ganadas: ent(j.ganadas, 0, 9999), fuera: !!j.fuera }))
    })) : null;
    if (k === 'anotador') {
      if (!obj(x) || !Array.isArray(x.jug) || x.jug.length < 2 || x.jug.length > 12) return null;
      const n = x.jug.length;
      return { modo: ['clasico', 'sincaos', 'familiar', 'combos', 'ataque'].indexOf(x.modo) >= 0 ? x.modo : 'clasico', castigo: x.castigo === 'fijo' ? 'fijo' : 'cartas',
        jug: x.jug.map((j, i) => ({ nombre: nombre(j && j.nombre, 'Jugador ' + (i + 1)), puntos: 0, ganadas: 0, fuera: false })),
        hist: (Array.isArray(x.hist) ? x.hist : []).slice(0, 500).filter(obj).map(h => ({ tipo: ['normal', 'super', 'caos', 'cierre'].indexOf(h.tipo) >= 0 ? h.tipo : 'normal', g: rango(h.g, -1, n - 1, -1),
          n: Array.from({ length: n }, (_, i) => ent(Array.isArray(h.n) ? h.n[i] : 0, 0, 60)), caos: Array.from({ length: n }, (_, i) => !!(Array.isArray(h.caos) && h.caos[i])) })) };
    }
    if (k === 'logros') { if (!obj(x)) return null; const o = {}; Object.keys(x).slice(0, 50).forEach(c => { if (/^[A-Za-z0-9]{1,20}$/.test(c) && fechaOk(x[c])) o[c] = fechaOk(x[c]); }); return o; }
    if (k === 'reto') {
      if (!obj(x) || !fechaOk(x.fecha)) return null;
      const r = x.resultado;
      return { fecha: x.fecha.slice(0, 10), num: ent(x.num, 1, 99999), intentos: ent(x.intentos, 0, 999), hist: (Array.isArray(x.hist) ? x.hist : []).slice(0, 200).filter(e => EMOJIS.indexOf(e) >= 0),
        resultado: obj(r) ? { campeon: !!r.campeon, puntos: rango(r.puntos, -999, 999, 0), partidas: ent(r.partidas, 0, 99999), fuera: !!r.fuera, puesto: ent(r.puesto, 1, 12), ganador: r.ganador == null ? null : nombre(r.ganador) } : null };
    }
    if (k === 'liga') {
      if (!obj(x) || !Array.isArray(x.juegos)) return null;
      return { nombre: nombre(x.nombre, 'Liga de amigos', 24), inicio: (fechaOk(x.inicio) || '2026-01-01').slice(0, 10),
        juegos: x.juegos.slice(-200).filter(obj).map(g => {
          const p = (Array.isArray(g.puestos) ? g.puestos : []).slice(0, 12).map(n => nombre(n));
          return { fecha: fechaOk(g.fecha) || '2026-01-01', modo: ['clasico', 'sincaos', 'familiar', 'combos', 'ataque'].indexOf(g.modo) >= 0 ? g.modo : 'clasico',
            origen: ['app', 'red', 'anotador'].indexOf(g.origen) >= 0 ? g.origen : 'app', puestos: p,
            fuera: (Array.isArray(g.fuera) ? g.fuera : []).slice(0, 12).map(n => nombre(n)).filter(n => p.indexOf(n) >= 0) };
        }).filter(g => g.puestos.length >= 2) };
    }
    if (k === 'ligaPasadas') return Array.isArray(x) ? x.slice(0, 20).filter(obj).map(t => ({ nombre: nombre(t.nombre, 'Liga', 24),
      inicio: (fechaOk(t.inicio) || '2026-01-01').slice(0, 10), fin: (fechaOk(t.fin) || '2026-01-01').slice(0, 10),
      podio: (Array.isArray(t.podio) ? t.podio : []).slice(0, 3).map(n => nombre(n)) })) : null;
    if (k === 'retoRacha') { if (!obj(x)) return null; return { ultima: x.ultima ? (fechaOk(x.ultima) || null) : null, dias: ent(x.dias, 0, 99999), mejor: ent(x.mejor, 0, 99999) }; }
    if (k === 'config') {
      if (!obj(x)) return null;
      return { modo: M.MODOS[x.modo] ? x.modo : 'clasico', dir: [1, -1, 0].indexOf(x.dir) >= 0 ? x.dir : 1, castigoCaos: x.castigoCaos === 'fijo' ? 'fijo' : 'cartas',
        mesaLimpia: x.mesaLimpia == null ? null : !!x.mesaLimpia, caos: x.caos !== false, remate: !!x.remate, dobles: !!x.dobles,
        asientos: (Array.isArray(x.asientos) ? x.asientos : []).slice(0, 12).filter(obj).map(a => ({ nombre: nombre(a.nombre), tipo: a.tipo === 'humano' ? 'humano' : 'bot', nivel: rango(a.nivel, 1, 3, 2) })) };
    }
    return null;
  }
  const Seguro = { MAX_MSG, importar, MAX_ARCHIVO, nombre, accion, vista, evento, jugada, mensaje, ajustes, partida, plano, elem };
  raiz.Seguro = Seguro;
  if (typeof module !== 'undefined' && module.exports) module.exports = Seguro;
})(typeof window !== 'undefined' ? window : globalThis);
