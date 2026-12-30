# Bitácora — NEXUS CAOS

Formato: fecha · etapa · qué cambió · qué se probó · qué falta.

## 2026-11-03 · Etapa 1: motor de reglas, IA y bot de pruebas
- Analizados: `NEXUS-CAOS-1.docx` (reglas, colores, bocetos de símbolos/cartas/reversos/logo), PDF "EVOLUCIÓN MUSICAL" (estética de revista), `index-13.html` (juego de referencia del usuario: fuentes embebidas y LAN por WebRTC con códigos).
- El usuario pidió **reglas originales del documento**, sin inventar. Decisiones en huecos: ver GUIA §4.
- Creado `src/motor.js` (reglas, 4 modos, puntaje, descalificación, campeón, cierre por lógica, vista por jugador, invariantes).
- Creado `src/ia.js` (3 niveles; Difícil = Monte Carlo con números aleatorios comunes).
- Creado `src/prueba.js` + `tests/simular.js`: 31 casos fijos + simulación con fuzz y guardar/cargar.
- Hallazgo: Combos literal → 0 ganadores en 600 juegos (todo termina en cierre). Se añadió regla de la casa `mesaLimpia` (activa por defecto solo en Combos, desactivable). **Preguntar al usuario.**
- Hallazgo: el Clásico es de mucha suerte (3 cartas, jugada obligatoria): azar 29.7 % vs Normal 32.0 % vs Difícil 32.1 % de partidas ganadas (3 jugadores). Es propio del diseño.
- Probado: `node tests/simular.js 1500 11` → 1500 juegos, 13203 partidas, 209 014 acciones, 31 079 acciones inválidas rechazadas, 0 errores.
- Falta: arte, interfaz, sonido, LAN, pruebas de interfaz.

## 2026-11-03 · Etapas 2–4: arte, interfaz, sonido y LAN
- `src/arte.js`: símbolos y cartas SVG desde los bocetos (frente #3D3939 con trazos de color + subrayado negro; 3 reversos baja/media/alta; logo).
- `src/estilo.css`: estética revista (crema, petróleo, rojo, mostaza, tiras de película, máquina de escribir) + mesa oscura con semitono.
- `src/ui.js`: Inicio, Nueva partida (modos, asientos humano/bot, dirección, castigo Caos, mesa limpia), Mesa, Fin de partida, Campeón, Reglas, Ajustes, LAN. Pasa-el-celular para varios humanos. Guardado/continuar. Tutorial al primer juego. Bot de pruebas interno.
- `src/sonido.js`: sonidos sintetizados (WebAudio) + vibración.
- `src/qr.js`: QR propio (validado con un decodificador externo: 12/12 tamaños) + lector con cámara (BarcodeDetector).
- `src/red.js`: LAN WebRTC sin servidor, código comprimido (~530 caracteres) por QR o copiar/pegar; anfitrión autoritativo; aviso "chao" al cerrar; si un invitado se va, lo reemplaza un bot.
- `tools/build.js` genera `index.html` (~210 KB, un solo archivo). `package.json` con scripts.
- Probado: `tests/ui.js` (360x740: juego clásico completo hasta campeón, Combos con 2 humanos, Solitario, Familiar, continuar, pantallas sin desbordamiento, bot interno 120 juegos, 0 errores de consola). `tests/lan.js` (2 navegadores conectados por código, juego completo sincronizado, desconexión → bot). OK.
- Falta: probar en celulares reales (cámara/QR y mDNS de WebRTC varían por red), empaquetado Capacitor.

## 2026-11-03 · Pulido 1 (pedido del usuario)
- Usuario: la suerte es el enganche, no tocarla; el juego sigue hasta 10 puntos o hasta que quede uno. Créditos: solo "OneZero".
- Solitario releído: mitad 1 = mazo auxiliar (inicial + robos); mitad 2 = tus 3 cartas + mazo rival; gana quien gaste primero sus 3 cartas → la ganadora siempre es la 4ª/5ª/6ª de la mesa (verificado por el bot en cada solitario). La mesa muestra "AUXILIAR", "MESA · Nª", "TÚ x/3 · MAZO y/3" y explica "repetida, se aparta · sigues tú".
- Nuevo: racha (motor `J.racha`), camino a la corona en resultados, avisos de suspenso, "¡ÚLTIMA!" en rivales con 1 carta, siguiente partida automática (6 s, pausable), sonido de barajar, estadísticas del invitado LAN.
- Probado: simulación 800 juegos (34 casos), UI y LAN: todo OK, 0 errores de consola.

## 2026-11-03 · Pulido 2 + visión de producto
- Registrada la visión del producto del usuario en GUIA §1b (ediciones normal/pago, tiendas, datos del jugador, referencias).
- Nuevo: frase "piedra, papel o tijera a nivel elemental y cósmico" en portada; Exportar/Importar datos (probado ida y vuelta); bandera de edición en build (`--edicion=pago|normal`) + gancho de anuncios vacío; versión 1.1 visible en Ajustes.
- Nuevo: animación de reparto/robo (cartas entran desde el mazo), contador del rival que roba salta, mano ordenada por elemento, destello "¡REY DE REYES!".
- Probado: UI y LAN OK, exportar/importar OK, 0 errores de consola.

## 2026-11-03 · Pulido 3 (captura del usuario en su Android)
- Logo: los dibujos se salían del círculo → recompuesto y recortado dentro del contorno.
- Su celular reemplazaba las fuentes de sistema (máquina de escribir e itálica salían manuscritas) → embebidas Courier Prime ("Maquina") y Playfair Display itálica ("Revista"), OFL. index.html ≈ 330 KB.
- Símbolos de la página que compartió: se usan los alquímicos de los elementos (🜂 🜄 🜁 🜃) y el Tao ☯, dibujados en SVG (portada, reglas, separadores) y ✦ en subtítulos.
- Créditos: "Un juego de OneZero por Infinite Tree".
- Confirmado por el usuario: Combos con mesa limpia activada; castigo Caos según cartas. Todo lo demás tal cual el documento.
- Botones: el título ya no se parte en dos líneas.
- Nuevo: Marcador en el menú de la mesa (camino a la corona de todos, cartas en mano, racha, quién está en turno). Indicador "pensando…" en el rival en turno.
- Probado: simulación 500 juegos (34 casos), UI y LAN OK, 0 errores de consola.

## 2026-11-04 · v1.2.0: Bluetooth, GitHub Pages (PWA) y APK
- Bluetooth: puente nativo RFCOMM en la APK (`PuenteBT.java`) + transporte en `red.js` + pantalla Multijugador (Wi-Fi y Bluetooth). En navegador se explica la alternativa por anclaje Bluetooth. Probado con puente simulado (`tests/bt.js`): OK.
- Web: build `--web` con manifest, service worker (`nexus-caos-v1.2.0-normal`), íconos 192/512/maskable, apple-touch-icon 180 sin transparencia, favicon, Open Graph + `compartir.png` 1200×630. Publicado en rama `gh-pages` → https://juanfeliperico369-stack.github.io/unonexus/
- Verificado en el enlace publicado (`tests/pwa.js`): carga, SW activo y controlando, 0 errores de instalabilidad, manifest válido, abre y se juega sin conexión, 0 errores de consola.
- APK `dist/NexusCaos-1.2.0.apk` (329 KB, firma v2+v3) construida sin Gradle (`tools/apk.sh`). Keystore entregado al usuario en privado, fuera del repo.
- Historial de juegos + exportar (incluye historial). Botón atrás de Android. Versión 1.2.
- Pruebas: reglas (34 casos + 400 juegos), UI, LAN, Bluetooth simulado, PWA publicada: todo OK.
- Falta: probar APK y Bluetooth en celulares reales.

## 2026-11-04 · Sugerencias
- Creado `docs/SUGERENCIAS.md` con sugerencias priorizadas (pedido del usuario).

## 2026-11-05 · v1.3.0: reto del día, anotador, logros, personalidades
- Motor: `puntuarPartida()` puro (refactor de `finPartida`, validado por el oráculo independiente del bot de pruebas).
- Nuevo `src/extras.js`: Reto del día compartible, Anotador para las cartas físicas, 16 logros y frases de los bots. Exportar ahora incluye anotador, logros y reto. APK: compartir con el menú de Android.
- Probado: reglas (34 casos y 400 juegos), interfaz, LAN, Bluetooth simulado y extras: todo OK y 0 errores de consola. Publicado en gh-pages (caché `nexus-caos-v1.3.0-normal`). APK `NexusCaos-1.3.0.apk` firmada con la misma llave.

## 2026-11-10 · v1.4.0: reglas de robo corregidas por el creador
- Error de interpretación: con 3 cartas se pasaba. En realidad, cerrado = tomas 1 o 2 aunque tengas 3 (sin tope; Combos tope 9), y si una carta te sirve debes jugarla. Si todos pasan: sale carta nueva (todos los modos). Caos según cartas: −1/−2/−3 como máximo.
- Bot de pruebas actualizado (casos de robo y oráculo de castigos). Simulación: 600 juegos OK; cierres en Clásico 0 % (antes ≈ 8 %).
- Pruebas UI, LAN, Bluetooth simulado y extras: OK. Publicado en gh-pages (v1.4.0) y APK 1.4.0 con la misma llave.

## 2026-11-11 · v2.0.0: peso, realismo y diseño limpio
- La Caos no estaba sesgada: la frecuencia es la matemática (43 % con 4 jugadores). El creador decidió dejarla tal cual el documento; se agregó jugar sin Caos en Clásico.
- Mazo vacío → se rebaraja la mesa (decisión del creador).
- Reparto animado, volteo, pila realista, robos visibles, ritmo de bots, lanzar en dos toques, avance automático apagado.
- Solitario y Combos con interfaz propia. Diseño sin contenido de revista.
- Pruebas: reglas 36 casos + 300 juegos, UI, extras, LAN, Bluetooth simulado: OK.

## 2026-12-15 · v2.1.0: seguridad, ediciones Original y Eclipse, publicación y documentos
- Contenedor nuevo: la llave de firma anterior no estaba disponible → el creador eligió llave nueva (Original) y otra para Eclipse.
- Seguridad: validación de toda entrada externa, CSP con hashes, Android endurecido, LICENSE, SECURITY.md y licencias de terceros.
- Eclipse: la Caos como remate (simulación: gana la Caos 34 % vs 46 %, partidas 40 % más largas). Se descartó "Caos desde la 2.ª vuelta" (no cambiaba nada).
- Biblia, propiedad intelectual (patentes no aplican a reglas: Decisión 486 art. 15), registro DNDA, plantillas de reclamo, mercado con simulación Monte Carlo y plan de lanzamiento, informe de relevo.
- Cartas para Historias: documento de diseño, 50 cartas, 100 propósitos y prototipo con 5 modos (probado).
- Pruebas: reglas 38 casos + 500 juegos, seguridad, interfaz, extras, LAN y Bluetooth simulado: OK.

## 2026-12-19 · v2.2.0 «Relevo firme» (Claude, toma el mando de la sección)
- Diagnóstico: el código estaba en la 2.1.0 y las pruebas en verde, pero **GitHub no tenía etiquetas ni Releases**,
  aunque el README las anunciaba. Había 2 PR documentales abiertos (Eón y el estado del portafolio) y hallazgos
  sin revisar de Antigravity.
- Arreglado:
  - las ventanas de fin de partida y de campeón ya no se cierran con Escape ni con el botón atrás de Android, que
    dejaba la mesa trabada; hay una prueba nueva para eso;
  - `salir()` limpia los temporizadores y las animaciones;
  - la carta inicial es robusta.
- Mejoras:
  - el foco se ve con el teclado y se respeta «menos movimiento»;
  - las ventanas tienen `role=dialog`;
  - la IA difícil copia sin JSON, con resultados idénticos (comprobado con la simulación).
- Publicación:
  - CI de pruebas y CI de publicación firmada con secretos;
  - `tools/paquete.sh` arma la entrega y el sitio;
  - **llaves nuevas** (el titular lo eligió) y la página `/descargas/` en gh-pages con las APK, la web, las sumas
    y las firmas.
  - Crear la Release y subir la etiqueta están bloqueados para las sesiones de IA (403 y el proxy); quedan para el
    titular (pasos en el relevo).
- HILVANA es el nombre provisional de Cartas para Historias, con el prompt de su sesión. Los 5 modos del
  prototipo se jugaron de principio a fin en Chromium a 360 px, sin errores.
- Documentos:
  - la biblia 2.2;
  - SECURITY, con las huellas y los ajustes que debe activar el titular;
  - propiedad intelectual, con la evidencia de autoría por etiquetas y huellas;
  - mercado, con el plan de 90 días;
  - el relevo, reescrito.
- Pruebas, todo OK:
  - reglas: 38 casos y 400 juegos;
  - seguridad, interfaz (con las ventanas fijas), LAN, Bluetooth simulado y extras;
  - las 2 APK verificadas con apksigner v2 y v3.

## 2026-12-20 · Estabilizar
- Las reglas de trabajo del autor y el plan por fases con estados.
- HILVANA se movió a `Trivia-H` (F0 completa).
- Skills compartidas con las instrucciones por IA.
- CLAUDE.md, AGENTS.md y GEMINI.md.
- Pendiente del titular: el despliegue de Pages, la Release `v2.2.0` y los secretos.
## 2026-12-19 (tarde) · v2.3.0 «Liga» (Claude, relevo en `claude/dreamy-cerf-09jrrj`)
- El autor volvió a mandar el pedido de la sección. La 2.2.0 ya cubría casi todo (dos ediciones, biblia, legal,
  mercado, relevo, HILVANA). Se retomó lo que faltaba.
- **Liga de amigos** (`src/extras.js`): temporada con nombre y tabla (5/3/2/1/0). Suman los juegos completos de
  la app, la LAN, el Bluetooth y el Anotador. Se puede compartir, quitar el último juego y cerrar la temporada,
  que deja su podio guardado. El Solitario y el Reto no cuentan.
- **Seguridad:**
  - `Seguro.importar('liga'|'ligaPasadas')` con esquema exacto (nombres de 24 como máximo, modos permitidos,
    descalificados que estén en los puestos);
  - las nuevas claves se exportan, se importan y se borran con las demás;
  - Dependabot vigila las acciones de la CI.
- **Privacidad:** `web/privacidad.html` (CSP sin scripts), copiada por `build.js --web`, y un resumen en Ajustes.
- **APK:** `NEXUS_PRUEBA=1` en `tools/apk.sh`, porque las llaves oficiales no estaban en el contenedor. Se
  construyeron las APK de prueba Original y Eclipse 2.3.0 (otro paquete, llave temporal sin guardar, apksigner v2
  y v3 OK).
- **Portada:** Anotador, Liga y Logros en una fila que cabe en 360 px.
- **Documentos:** biblia 2.3, legal (obra de software 2.3.0 y APK de prueba), mercado § 8 (qué cambiar y cómo
  competir), relevo, notas `v2.3.0.md` y el prompt de HILVANA (§ 0).
- **Pruebas:** `npm test` completo en verde (reglas, seguridad, interfaz, LAN, Bluetooth simulado y extras). La
  prueba de extras ahora cubre la liga: un juego anotado suma, la tabla, la pantalla a 360 px y una importación
  maliciosa saneada.
- **Hallazgo:** GitHub Pages no se reconstruía desde el 15‑dic. La web en vivo seguía en la 2.1.0 y
  `/descargas/` daba 404. Se agregó `.github/workflows/pages.yml`, que pide la construcción (`POST pages/builds`)
  al unir a `main` o a mano.
- **2026-12-21:** HILVANA 1.0.0 está en Trivia-H; `/historias/` de esta web ahora sirve esa versión.

## 2026-12-21 · v2.4.0 «Elementos» (Claude, `claude/dreamy-cerf-09jrrj`)
- Música original por elemento, sintetizada, que sigue a la mesa y suma la percusión en «¡ÚLTIMA!». ✅ Comprobado: sintaxis, construcción, 50 juegos y una partida en Chromium (cambian los 5 temas, 0 errores).
- APK de prueba 2.4.0 y web publicadas. ✅

## 2026-12-21 · v2.5.0 «Cartas vivas» (Claude, `claude/optimistic-cerf-jtnb9w`)
- El arte: una textura por elemento, el aura y las marcas de a quién vence en cada carta. La Caos: vórtice con los dos agujeros en órbita. ✅
- APK **oficiales** 2.5.0, firmadas con las llaves 2.2.0 del titular. ✅
- Comprobado: la construcción, 50 juegos, la interfaz y la captura de las cartas y la Caos. ✅
## 2026-12-21 · v2.4.1 estable (Claude)
- Pedido: «Continúa y estabiliza el proyecto». ✅
- Integrado el kit de skills del PR #8 (antes con la CI en rojo, ahora sobre la 2.4.0). ✅
- Arreglado: deshacer en el Anotador saca de la liga el juego que se deshizo. ✅
- Relevo en un solo estado, con los pasos para publicar. README, SECURITY y el plan al día. ✅
- PR #10 (Dependabot): en verde; el control de permisos de la sesión no dejó unirlo. 👤
- 2026-12-21 · Estabilizar (Claude, `dreamy-cerf`): el estado del relevo queda en la 2.5.0 (sin las tablas viejas de la 2.4); `main` se comprobó (sintaxis, construcción y 50 juegos). ✅ Desde el reparto del titular, esta sesión pasa a HILVANA (Trivia-H).
- 2026-12-22 · Integrada la skill `industry-art` (rama `claude/eager-cerf-k4d4w0`). ✅ Inglés y portugués: pide un esfuerzo alto (unos 1.500 textos en `ui.js` y `extras.js`); queda ⏳ para la sesión que lleva Nexus Caos.

## 2026-12-22 · v2.6.0 «Tres idiomas» (Claude, `claude/optimistic-cerf-jtnb9w`)
- Inglés y portugués con `src/i18n.js` (diccionario y patrones), el selector en la portada y en Ajustes, y `?lang=`. ✅
- La fuente de los títulos con las letras del portugués. ✅
- Prueba nueva `tests/idiomas.js` (en `npm test`). APK oficiales 2.6.0. ✅
- 2026-12-24 · Reporte del estado, valoración y plan de lanzamiento a 24 meses (`docs/REPORTE-ESTADO.md`, `tools/simular-lanzamiento.js`). ✅

## 2026-12-25 · v3.0.0 «El juego completo» (Claude, `claude/optimistic-cerf-jtnb9w`)
- Mazo de 102, ritmo real, Sin Caos y Combos Ataque con ocho elementos. ✅
- Arte de novela gráfica, rueda de modos, lugares, historia de 30 capítulos, 100 niveles y 100 objetos. ✅
- Campaña «Las cien mezclas»: cien niveles; un bot los jugó todos y ninguno queda imposible. ✅
- Diez idiomas, música nueva, programas de Windows, Mac y Linux. ✅
- Documentos: historia, diseños, negocio, lanzamiento y comunidad. ✅
- Pruebas en verde: reglas, seguridad, interfaz, LAN, Bluetooth simulado, extras, idiomas y campaña. ✅ Equipos reales: 👤
- 2026-12-25 · Google Play: app en `android/play/` con compras (Billing 9) y un anuncio por nivel (AdMob con permiso UMP), API 36, firmada con la llave Original. Prueba nueva `tests/play.js` con tienda simulada. Guía `docs/PLAY.md`. ✅ Compra y anuncio reales en un celular: 👤
- 2026-12-25 · 3.0.1: mesa e inicio sin textos encimados (medido en 11 tamaños y 4 idiomas), dos columnas en tabletas y portátiles, y ficha de Google Play en diez idiomas (`tienda/textos.js`, `tools/ficha.js`). ✅
- 2026-12-25 · `tests/play.js` va por http: con `file://` y el equipo cargado, Chromium pierde el guardado al recargar, incluso en una página vacía (53 de 120; por http, 0 de 120). No es fallo del juego. ✅
- 2026-12-25 · 3.1.0 «A mano»: rediseño de grabado en linóleo, tipografías nuevas (103 KB en vez de 192), mesa en frases, ventana propia en el computador (WebView2, WebKit, WebKitGTK) y seis videos verticales. Ventana probada en Windows, Mac y Linux de GitHub: abre dos veces y conserva lo guardado. ✅ Auditoría: enlaces, firmas, sumas y secretos en orden. ✅ Fluidez igual a la 3.0.1 (60 cuadros con el procesador cuatro veces más lento). ✅ Celulares y equipos del titular: 👤
- 2026-12-25 · 3.2.0 «En la mano»: cartas que se arrastran, se tiran y se acomodan; pantalla completa con botones o gestos; mesa por partes y fondo a mano (procesador en reposo: Clásico 39 → 20 %, Combos Ataque 53 → 24 %; elegir una carta con el equipo cuatro veces más lento: 69 → 16 ms). La APK se probó en Android 14 y 16 emulados dentro de GitHub (`tests/celular.js`), jugando con el dedo. Plan y afiches para los doce probadores. APK completa para Amazon. ✅ Celulares del titular: 👤
- 2026-12-26 · Prompt para una auditoría independiente (`docs/PROMPT-AUDITORIA.md`), carpeta `docs/auditorias/` y plan de mudanza a un repositorio privado (`docs/MUDANZA.md`). ✅
- 2026-12-26 · La prueba del Reto del día fallaba solo los días en que empieza un rival: miraba la mesa un instante tarde. Ahora mira al repartir y revisa cinco fechas. El juego estaba bien. ✅
- 2026-12-26 · El titular decidió auditar primero y mudarse después. El prompt ahora cubre también videos, ficha, afiches, instaladores y PDF. ✅
- 2026-12-26 · Auditoría independiente (Claude) en `docs/auditorias/2026-12-26-claude/`: empieza por `RESUMEN.md`. No se cambió el juego. Lo grave: la primera partida avanza detrás de la hoja de reglas, y la ficha e historia dicen que el aire aviva el fuego cuando en la mesa lo apaga. Falta: decidir qué arreglar y probar en celulares reales.
- 2026-12-29 · 4.0.0 «Luz propia»: motor de luz propio en WebGL2 (`src/luz.js`), relieve en las cartas, portada con «Jugar», primera partida guiada, regla opcional «Dobles», Wi‑Fi paciente, rivales sin tirones, atrás de Android 13+, Códice corregido en diez idiomas, ícono y videos nuevos, interfaz en `src/ui/` y plan de negocios por pasos. Los estudios de la 2.x pasaron a `docs/historia/`.
- 2026-12-29 · Baraja para imprimir en casa (`tools/baraja.js`), estado del proyecto en una página (`docs/ESTADO.md`) y «Dobles» apagada por decisión del titular.
