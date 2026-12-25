/* NEXUS CAOS — Progreso (3.0): niveles, temporadas, esencia, colección y tienda. Sin interfaz.
 * Todo se consigue jugando: 100 niveles, un objeto por nivel. Quien quiera, lo compra uno por uno o abre todo de una vez.
 * Se guarda en este dispositivo (nexus.progreso). El dinero solo entra por el puente de cada tienda (NexusPuente). */
(function (raiz) {
  'use strict';
  const TOPE = 100;
  const TEMPORADAS = ['fuego', 'tierra', 'agua', 'aire', 'madera', 'metal', 'hielo', 'rayo', 'orden', 'caos'];
  // Tipo de objeto: nombre, precio en esencia, precio en dinero (USD) y lo que se trae puesto al empezar
  const TIPOS = {
    avatar: { n: 'Rostros', es: 90, usd: '0.49', base: 'Nadie' }, reverso: { n: 'Reversos', es: 80, usd: '0.49', base: 'baja' },
    trazo: { n: 'Trazos', es: 140, usd: '0.99', base: 'tinta' }, tapete: { n: 'Mesas', es: 80, usd: '0.49', base: 'piedra' },
    tema: { n: 'Tintas', es: 120, usd: '0.99', base: 'papel' }, golpe: { n: 'Golpes', es: 60, usd: '0.49', base: 'estallido' },
    remate: { n: 'Remates', es: 200, usd: '0.99', base: 'vortice' }, titulo: { n: 'Títulos', es: 40, usd: '0.49', base: 'nadie' }
  };
  const NOMBRE = {
    reverso: { baja: 'Original', media: 'Plata', alta: 'Oro', brasa: 'Brasa viva', sol: 'Sol de tinta', raiz: 'Raíces', greca: 'Greca', marea: 'Mareas', abismo: 'Abismo', jade: 'Escama de jade', brisa: 'Brisa', luna: 'Lunario', veta: 'Vetas', laberinto: 'Laberinto', forja: 'Forja', escarcha: 'Escarcha', cosmos: 'Cosmos', trueno: 'Trueno', vigia: 'Mil ojos', trigrama: 'Trigramas', tinta: 'Trama', arlequin: 'Arlequín', uroboros: 'Uróboros', caos: 'Grieta blanca' },
    trazo: { tinta: 'Tinta', universal: 'Original', grabado: 'Grabado', acuarela: 'Acuarela', codice: 'Códice', vitral: 'Vitral', runa: 'Runa', nocturna: 'Nocturna', pleno: 'Color pleno', roto: 'Papel roto', eclipse: 'Eclipse' },
    tapete: { piedra: 'Piedra', volcan: 'Volcán', pradera: 'Pradera', marea: 'Marea', nubes: 'Nubes', anillos: 'Anillos', yunque: 'Yunque', escarcha: 'Escarcha', tormenta: 'Tormenta', compas: 'Compás', nexo: 'Nexo' },
    tema: { papel: 'Papel', sangre: 'Sangre', musgo: 'Musgo', abisal: 'Abisal', niebla: 'Niebla', pergamino: 'Pergamino', acero: 'Acero', aurora: 'Aurora', neon: 'Neón', eclipse: 'Eclipse' },
    golpe: { estallido: 'Estallido', brocha: 'Brochazo', salpicadura: 'Salpicadura', velo: 'Velo', sello: 'Sello', anillos: 'Eco', grieta: 'Grieta', aguja: 'Púas' },
    remate: { vortice: 'Vórtice', tinta: 'Mar de tinta', bigbang: 'Gran estallido', eclipse: 'Eclipse', uroboros: 'Uróboros' },
    titulo: { nadie: 'Sin título', chispa: 'Chispa', brasa: 'Mano de brasa', raiz: 'Raíz terca', arcilla: 'Arcilla fresca', marea: 'Marea baja', soplo: 'Soplo', savia: 'Savia vieja', herrero: 'Herrero', filo: 'Filo sin funda', invierno: 'Invierno largo', trueno: 'Trueno tardío', regla: 'Regla rota', arquitecto: 'Arquitecto', vientre: 'Hijo del bostezo', rey: 'Rey de reyes' }
  };
  // Un objeto por nivel, del 1 al 100, en el orden de la historia
  const CAMINO = ('reverso:brasa avatar:Brasa golpe:brocha titulo:chispa tema:sangre avatar:Ígnea tapete:volcan reverso:sol titulo:brasa avatar:Lava ' +
    'reverso:raiz avatar:Raíz titulo:raiz tapete:pradera trazo:grabado avatar:Musgo reverso:greca tema:musgo titulo:arcilla avatar:Roca ' +
    'reverso:marea avatar:Marea golpe:salpicadura titulo:marea trazo:acuarela tema:abisal tapete:marea reverso:abismo avatar:Ola reverso:jade ' +
    'reverso:brisa avatar:Céfiro golpe:velo titulo:soplo tapete:nubes avatar:Ráfaga reverso:luna avatar:Bruma tema:niebla avatar:Niebla ' +
    'reverso:veta avatar:Savia titulo:savia tapete:anillos trazo:codice avatar:Corteza golpe:sello reverso:laberinto tema:pergamino trazo:vitral ' +
    'reverso:media avatar:Filo golpe:anillos titulo:herrero reverso:forja tapete:yunque avatar:Yunque titulo:filo tema:acero trazo:runa ' +
    'reverso:escarcha avatar:Escarcha golpe:grieta titulo:invierno tapete:escarcha trazo:nocturna avatar:Témpano reverso:cosmos tema:aurora remate:tinta ' +
    'reverso:trueno avatar:Centella golpe:aguja titulo:trueno tapete:tormenta avatar:Trueno reverso:vigia trazo:pleno tema:neon remate:bigbang ' +
    'reverso:trigrama titulo:regla reverso:tinta avatar:Orden tapete:compas reverso:arlequin titulo:arquitecto reverso:alta avatar:El_Mazo remate:eclipse ' +
    'reverso:uroboros titulo:vientre tema:eclipse trazo:roto tapete:nexo reverso:caos trazo:eclipse avatar:Caos remate:uroboros titulo:rey').split(' ').map((s, k) => {
    const [tipo, id0] = s.split(':'), id = id0.replace('_', ' ');
    return { clave: tipo + ':' + id, tipo, id, nivel: k + 1, n: tipo === 'avatar' ? id : NOMBRE[tipo][id] };
  });
  const POR_CLAVE = {}; CAMINO.forEach(o => { POR_CLAVE[o.clave] = o; });
  const GRATIS = Object.keys(TIPOS).map(t => t + ':' + TIPOS[t].base).concat('trazo:universal');
  const nombreDe = (tipo, id) => tipo === 'avatar' ? id : (NOMBRE[tipo] || {})[id] || '';

  // Experiencia para pasar del nivel n al n+1: empieza corta y crece despacio
  const cuesta = n => 50 + 5 * n;
  const entero = (x, a, b, d) => { x = Math.floor(Number(x)); return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d; };
  function vacio() { return { v: 1, xp: 0, nivel: 0, esencia: 0, items: {}, equipo: {}, caps: {}, completo: '', anuncios: 0, donante: 0, prologo: 0, fin: 0, camp: {} }; }
  // Reconstruye el progreso con tipos y valores permitidos (sirve también para lo importado)
  function sanear(x) {
    const o = vacio(); if (!x || typeof x !== 'object') return o;
    o.nivel = entero(x.nivel, 0, TOPE, 0); o.xp = o.nivel >= TOPE ? 0 : entero(x.xp, 0, cuesta(o.nivel) - 1, 0); o.esencia = entero(x.esencia, 0, 1e6, 0);
    Object.keys(x.items || {}).forEach(k => { if (POR_CLAVE[k]) o.items[k] = 1; });
    Object.keys(TIPOS).forEach(t => { const id = x.equipo && x.equipo[t]; if (typeof id === 'string' && (GRATIS.indexOf(t + ':' + id) >= 0 || POR_CLAVE[t + ':' + id])) o.equipo[t] = id; });
    Object.keys(x.caps || {}).slice(0, 60).forEach(k => { const c = x.caps[k]; if (/^\d{1,2}\.\d$/.test(k) && c) o.caps[k] = { h: c.h ? 1 : 0, o: c.o === 0 || c.o === 1 ? c.o : -1, r: c.r ? 1 : 0 }; });
    Object.keys(x.camp || {}).slice(0, 120).forEach(k => { if (/^[1-9]\d?$|^100$/.test(k)) o.camp[k] = entero(x.camp[k], 0, 3, 0); }); // campaña: estrellas por nivel
    o.completo = x.completo === 'compra' || x.completo === 'web' ? x.completo : '';
    o.anuncios = entero(x.anuncios, 0, TOPE, 0); o.prologo = x.prologo ? 1 : 0; o.fin = x.fin ? 1 : 0; o.donante = entero(x.donante, 0, 1e4, 0);
    return o;
  }
  let P = vacio(), guardar = () => {};
  const PENDIENTES = []; // subidas de nivel por celebrar
  const CFG = () => raiz.NexusConfig || { canal: 'web' };
  const esPago = () => CFG().canal === 'pago' || raiz.NEXUS_EDICION === 'pago';
  const todoAbierto = () => esPago() || !!P.completo;
  const tiene = (tipo, id) => { const k = tipo + ':' + id; return GRATIS.indexOf(k) >= 0 || todoAbierto() || !!P.items[k]; };
  const equipado = tipo => { const id = P.equipo[tipo]; return id && tiene(tipo, id) ? id : TIPOS[tipo].base; };
  function equipar(tipo, id) { if (!TIPOS[tipo] || !tiene(tipo, id)) return false; P.equipo[tipo] = id; guardar(); return true; }
  function dar(clave) { if (!POR_CLAVE[clave] || P.items[clave]) return false; P.items[clave] = 1; return true; }
  function sumar(xp, esencia) {
    P.esencia = Math.min(1e6, P.esencia + (esencia || 0));
    if (P.nivel >= TOPE) { guardar(); return []; }
    P.xp += Math.max(0, xp | 0); const sub = [];
    while (P.nivel < TOPE && P.xp >= cuesta(P.nivel)) {
      P.xp -= cuesta(P.nivel); P.nivel++;
      const o = CAMINO[P.nivel - 1], nuevo = dar(o.clave), es = 10 + (nuevo ? 0 : TIPOS[o.tipo].es);
      P.esencia += es; const s = { nivel: P.nivel, item: o, nuevo, esencia: es }; sub.push(s); PENDIENTES.push(s);
    }
    if (P.nivel >= TOPE) P.xp = 0;
    guardar(); return sub;
  }
  function comprarEsencia(clave) {
    const o = POR_CLAVE[clave]; if (!o || tiene(o.tipo, o.id)) return 'Ya lo tienes';
    const c = TIPOS[o.tipo].es; if (P.esencia < c) return 'Te falta esencia';
    P.esencia -= c; dar(clave); guardar(); return '';
  }
  // --- dinero: lo cobra la tienda (Play, App Store); el juego solo pide y recibe lo entregado ---
  const puente = () => raiz.NexusPuente || null;
  const haySku = () => { const b = puente(); return !!(b && b.comprar && (CFG().canal === 'play' || CFG().canal === 'ios')); };
  const skuDe = clave => 'item_' + (POR_CLAVE[clave].nivel);
  function entregar(sku) { // la tienda confirma una compra (o una restauración). Devuelve true si el juego la reconoce
    sku = String(sku || '');
    const o = /^item_\d{1,3}$/.test(sku) && CAMINO[+sku.slice(5) - 1];
    if (sku === 'completo' ? P.completo === 'compra' : o && P.items[o.clave]) return true; // ya la tenía: sin festejo
    if (sku === 'completo') P.completo = 'compra';
    else if (/^item_\d{1,3}$/.test(sku) && CAMINO[+sku.slice(5) - 1]) dar(CAMINO[+sku.slice(5) - 1].clave);
    else if (/^donar_\d{1,2}$/.test(sku)) P.donante += +sku.slice(6);
    else return false;
    guardar(); if (raiz.NexusTienda.alEntregar) raiz.NexusTienda.alEntregar(sku); return true;
  }
  // Lo que la tienda dice que sigue pagado: si devolvieron «completo», se cierra (los objetos sueltos se quedan)
  function vigentes(skus) { if (P.completo === 'compra' && Array.isArray(skus) && skus.indexOf('completo') < 0) { P.completo = ''; guardar(); } }
  // Precios en la moneda de cada país, como los manda la tienda
  const PRECIO = {};
  function precios(x) { Object.keys(x || {}).slice(0, 200).forEach(k => { if (/^(completo|donar_\d{1,2}|item_\d{1,3})$/.test(k)) PRECIO[k] = String(x[k]).replace(/[<>&"']/g, '').slice(0, 24); }); }
  function abrirTodoWeb() { if (CFG().canal !== 'web') return false; P.completo = P.completo || 'web'; guardar(); return true; }
  // --- anuncios: uno al terminar cada nivel, nunca dentro de una partida; 100 por jugador en total ---
  function tocaAnuncio(nivel) { return !esPago() && P.completo !== 'compra' && P.anuncios < TOPE && nivel > 0; }
  function anuncioVisto() { P.anuncios = Math.min(TOPE, P.anuncios + 1); guardar(); }

  const Progreso = {
    TOPE, TEMPORADAS, TIPOS, CAMINO, NOMBRE, POR_CLAVE, PENDIENTES, GRATIS, cuesta, sanear, nombreDe, skuDe,
    get P() { return P; }, cargar(x, f) { P = sanear(x); guardar = () => f(P); }, sumar, tiene, equipado, equipar, comprarEsencia,
    PRECIO, todoAbierto, esPago, haySku, puente, entregar, abrirTodoWeb, tocaAnuncio, anuncioVisto, guardar: () => guardar(),
    temporada: n => Math.min(9, Math.floor(Math.max(0, n) / 10)),
    // experiencia de una partida terminada
    premio(v, gano) {
      const f = v.fin || {}, largo = v.modo === 'combos' || v.modo === 'ataque' ? 1.6 : 1, base = v.modo === 'solitario' ? 10 : 14;
      let xp = base + (gano ? (f.tipo === 'caos' ? 34 : f.tipo === 'super' ? 32 : 26) : 0) + (gano && f.racha >= 2 ? 4 * Math.min(5, f.racha - 1) : 0);
      return { xp: Math.round(xp * largo), es: 1 + (gano ? 3 : 0) };
    }
  };
  raiz.Progreso = Progreso;
  raiz.NexusTienda = Object.assign(raiz.NexusTienda || {}, { entregar, vigentes, precios });
  if (typeof module !== 'undefined' && module.exports) module.exports = Progreso;
})(typeof window !== 'undefined' ? window : globalThis);
