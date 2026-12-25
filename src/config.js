/* NEXUS CAOS — Datos que pone el dueño del proyecto (3.0). Lo que está vacío no se muestra en el juego.
 * canal: 'web' (página oficial y descargas directas) · 'play' · 'ios' · 'pago' (Steam, Epic, Microsoft, Amazon).
 * Lo fija tools/build.js --canal= ; los enlaces y precios se cambian aquí. Nunca poner llaves ni datos personales. */
(function (raiz) {
  'use strict';
  raiz.NexusConfig = {
    canal: raiz.NEXUS_CANAL || 'web',
    web: 'https://juanfeliperico369-stack.github.io/unonexus/',
    descargas: 'https://juanfeliperico369-stack.github.io/unonexus/descargas/',
    donar: '',                      // enlace público de donaciones (Ko-fi, PayPal.me, Mercado Pago…)
    comunidad: '',                  // invitación a la comunidad (Discord, WhatsApp, Telegram)
    probadores: '',                 // enlace para unirse a la prueba cerrada de Google Play (docs/COMUNIDAD.md). Vacío: no se muestra
    tiendas: { play: '', ios: '', steam: '', epic: '', microsoft: '', amazon: '' }, // enlace de la ficha cuando exista
    precios: { completo: '3 USD', d1: '1 USD', d3: '3 USD', d5: '5 USD', d10: '10 USD' }
  };
})(typeof window !== 'undefined' ? window : globalThis);
