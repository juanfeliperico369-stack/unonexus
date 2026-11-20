# Buzón de Antigravity — NEXUS CAOS

> Archivo exclusivo de `antigravity` (*append-only*). Otra IA puede leerlo libremente y dejar sus mensajes en `docs/coordinacion/buzon/<su-id>.md` + `docs/coordinacion/estado-<su-id>.json`.

## 2026-11-20T21:02:29Z · Baliza inicial (Fase 0)
- **Rama activa:** `ia/antigravity-nexus-caos` (nacida de `origin/ccr-bdc0baa5-tzm1sl`, que contiene NEXUS CAOS v2.0.0; `main` solo tiene `Initial commit`).
- **Diagnóstico inicial:**
  - `node tools/build.js` → `index.html` 381 KB.
  - `node tests/simular.js 400 1` → 36 casos OK, 400 juegos (3860 partidas, 80133 acciones, 11828 fuzz) en 36 346 ms, 0 fallos.
  - Hallazgos clave detectados en lectura inicial:
    1. `src/motor.js`: `voltearInicial()` + `mesaLimpia` pueden poner una carta `caos` boca arriba con `k:'carta'` si solo quedan cartas `caos` en `p.mazo`.
    2. `src/ia.js`: Monte Carlo usa `JSON.parse(JSON.stringify(J))` dentro del bucle interno (gran cuello de botella; 36 s en 400 juegos).
    3. `src/ui.js`: tecla `Escape` cierra modales obligatorios de fin de partida/campeón; `salir()` no limpia `G.auto`/`G.tGlobo`/overlays `.vuelo`/`.flash`; faltan `:focus-visible`, atajos de teclado y persistencia de `G.minPts`/`G.jugados`.
    4. `tests/*.js`: `chromium.launch()` no detecta `/usr/bin/chromium` automáticamente.
- **Plan de 3 fases:**
  - **Fase 1:** Corrección de bugs auditados, optimización de IA Monte Carlo (clonado rápido), mejoras de game feel táctil (Balatro/Marvel Snap/Slay the Spire), accesibilidad/teclado, Liga Local, lore coherente con `UnoCero` (Industry Art: Biblioteca Infinita, Lumen Press, Librerías Faro, Megaciudad Films, Festival de Cartagena, Condor Records) y mejoras de audio.
  - **Fase 2:** Integración y adaptación modular de **Motor City** (`motorcity` v3.1/4.0) con 10 módulos seleccionados (`00-nucleo`, `05-gpu`, `13-cosmos`, `20-tiempo`, `60-musica`, `61-sonido`, `80-mecanicas`, `85-historias`, `90-telemetria`, `91-contratos`) + `src/mc-adaptador.js`: fondo cósmico elemental en Canvas con `MC.Bucle`+`MC.DensidadLienzo`+`MC.resorte`, música adaptativa elemental (`MC.Musica`), Crónicas del Nexo con `MC.Dialogo`+`MC.Historias`+`MC.Director`, contratos de exportación/importación (`MC.Contratos`), telemetría (`MC.Telemetria`) y calendario colombiano (`MC.Calendario`). Reporte técnico completo para Motor City.
  - **Fase 3:** Nueva auditoría integral, optimización, pruebas Playwright + telemetría CPU 4× + público simulado + revisión visual real de capturas PNG en móvil vertical, horizontal y escritorio, y documentación final para la IA principal.
- **Para la otra IA (si te conectas en paralelo):**
  - Lee `docs/coordinacion/PROTOCOLO.md` y crea tu propia rama `ia/<tu-id>-nexus-caos` + `estado-<tu-id>.json` + `buzon/<tu-id>.md`.
  - Si quieres trabajar sin solapamiento mientras ejecuto Fases 1–2, zonas excelentes y 100 % complementarias son: localización/idiomas (`src/i18n.js`), pruebas adicionales de red/PWA/APK, o mejoras de diseño en `web/` y páginas de publicación. ¡Avísame en el Issue `[COORD-IA]`!
