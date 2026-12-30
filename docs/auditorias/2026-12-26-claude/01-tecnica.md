# 01 · Técnica

Marcas: **[C]** comprobado, **[D]** deducido del código, **[O]** opinión. Notas: 5 = normal en una tienda, 8 = destacable.
Máquina: Linux en la nube, 2 núcleos, sin gráfica, Chromium sin pantalla a 412×860 (densidad 2). **No es un celular real.** «4×» es el procesador frenado cuatro veces.

## Rendimiento · 7/10
Método: `evidencia/perf.js` → `evidencia/perf.log`. [C]

| Escena | Hilo ocupado (normal / 4×) | Cuadros por segundo | Peor cuadro | Memoria JS |
|---|---|---|---|---|
| Carga de la página | 143–220 ms / 580–800 ms | — | — | — |
| Inicio quieto | 5,3 % / 19,9 % | 60 / 60 | 17 ms | 16 MB |
| Mesa esperando | 5,1 % / 18,3 % | 60 / 59 | 17 / 117 ms | 9 MB |
| 6 bots, Combos Ataque | 10,3 % / 37,7 % | 58 / 51 | 283 / 1300 ms | 11 MB |
| Inicio con «reducir animaciones» | 5,8 % / 27,1 % | 60 / 55 | 33 / 417 ms | 9–12 MB |

- Peso: un solo archivo de 1,06 MB (399 KB comprimido). APK de 0,5 MB. [C]
- Memoria tras 30 minutos de bots jugando: de 4,1 a 4,9 MB, 8 partidas, sin errores ni crecimiento sostenido (`evidencia/soak.log`). [C]
- Batería: **no la medí.** No tengo celular.
- Tres razones: carga casi al instante; quieto gasta poco; con muchos jugadores y equipo lento hay tirones de hasta 1,3 s.
- Qué la subiría: repartir el trabajo del turno de los bots en Combos Ataque para que ningún cuadro pase de 100 ms. Y revisar por qué «reducir animaciones» gasta **más** que sin él a 4×.

## Optimización · 7/10
Sin librerías, sin imágenes pesadas, sonido y música hechos por código. [C] El inicio tiene 265 escuchas de eventos y 3900–6500 nodos, mucho para una portada. [C] Mejora: dibujar solo la pantalla visible.

## Calidad del código · 5/10
- [C] `src/ui.js`: 100 KB y 1205 líneas; 93 pasan de 200 caracteres. `arte.js`, `comic.js` e `historia.js` igual de apretados. `estilo.css` tiene reglas de hasta 540 caracteres.
- [C] Bien: módulos separados (motor, red, seguridad, progreso), motor sin pantalla que se puede probar, mensajes de fuera validados en un solo sitio (`src/seguridad.js`).
- [O] Solo lo mantiene cómodo una IA. Una persona nueva tardaría días en `ui.js`.
- [C] Las 102 acciones `data-a` de la interfaz tienen manejador aparente (revisión automática por nombre, no prueba de que funcionen). No busqué a fondo código muerto ni duplicado.
- Mejora: partir `ui.js` por pantallas y poner un formateador.

## Motor frente a la Biblia §4 · 7/10
- [C] 1.500 partidas simuladas y 80 niveles de campaña sin fallos; en mi simulación ninguna partida quedó sin fin.
- [C] Hay reglas en el código que la Biblia §4 no cuenta: el supercombo suma +3 al cerrar, y para vencer una fusión hay que usar al menos tantas cartas como ella (`src/motor.js:130`).
- [C] El mazo vacío y el empate se resuelven con el «cierre por lógica».
- Mejora: escribir esas dos reglas en la Biblia y en la ayuda.

## Conexión entre archivos · 8/10
[C] Las pruebas de idiomas no hallan textos sin traducir ni desbordes; los 10 idiomas tienen las 768 líneas base y los mismos huecos `{0}`.

## Wi‑Fi y Bluetooth · 5/10
- [C] El anfitrión manda a cada quien solo su vista (`src/ui.js:763`): no se ven cartas ajenas. Los mensajes se validan.
- [D] `src/red.js:43`: un corte momentáneo (`disconnected`, que en WebRTC suele recuperarse solo) expulsa al jugador para siempre. No vi reconexión.
- **No probado entre dos aparatos.**
- Mejora: esperar 10–15 s antes de expulsar y permitir volver.

## Guardado · 7/10
[C] Cuatro formas de datos corruptos: arranca sin errores. Almacenamiento lleno: se puede jugar, pero **no avisa que nada se guarda**. Cerrar justo al ganar: al continuar se ven los resultados. No probé importar un archivo de una versión vieja real.

## Android, computador y tiendas · 7/10
- [C] Google exige API 36 para apps nuevas y actualizaciones desde el 31‑ago‑2026 ([Google](https://support.google.com/googleplay/android-developer/answer/11926878), consultado 26‑dic‑2026). La versión de Play cumple. La APK directa usa 35; no va a Play.
- [C] La versión de Play desactiva el «atrás predictivo» ([Android 16](https://developer.android.com/about/versions/16/behavior-changes-16)). Es una salida temporal: habrá que cambiar `onBackPressed`.
- [C] Cuentas personales nuevas: 12 probadores durante 14 días ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)).
- [C] `android/play/nexus.properties:6`: la clave de licencia está vacía, así que las compras **no se comprueban con firma**. Los anuncios usan los códigos de prueba de Google.
- [C] Permisos: cámara, Bluetooth, red, Wi‑Fi, vibración. Coherentes con la política de privacidad.
- **No probado:** compras, anuncios, instaladores de Windows y Mac, ningún celular.

## Seguridad y privacidad · 7/10
- [C] No encontré llaves ni almacenes de firma en el historial. CSP presente. Nombres con HTML o guiones no se ejecutan.
- [C] Un correo personal aparece en los datos de autor de 22 confirmaciones (no lo copio). El repositorio es **público**.
- [C] `web/privacidad.html:17` dice «versión 3.0»; `SECURITY.md:6` dice que la versión con soporte es 2.2.x. Van por la 3.2.0.
- [D] La política de privacidad coincide con lo que hace el código que leí. No es revisión legal.
- Mejora: usar el correo «noreply» de GitHub y poner la clave de licencia antes de vender.

## Pruebas · 7/10
- [C] Toda la tanda pasó (`evidencia/tests.log`).
- [C] `tests/arrastre.js` falló 2 y 8 veces con la máquina cargada y pasó 3 de 3 en reposo: es frágil.
- [C] Ninguna prueba vio el fallo más grave (error n.º 1).
- [C] `tools/videos.js` falló aquí con «Cannot fast-forward to the past»; en una copia cambié un margen de 50 a 3000 ms. Puede ser mi versión de Playwright (1.66).
- Mejora: una prueba de «primera vez»: con la hoja de reglas abierta, nada se mueve.

## Nota, tres razones y mejora
| Punto | Nota | Tres razones | Lo que más la subiría |
|---|---|---|---|
| Rendimiento | 7 | carga rápida; gasta poco quieto; tirones con 6 bots en equipo lento | repartir el turno de los bots |
| Optimización | 7 | 1 MB; sin librerías; muchos nodos en el inicio | dibujar solo lo visible |
| Código | 5 | módulos separados; archivos muy apretados; mantenimiento casi solo con IA | partir `ui.js` |
| Motor | 7 | sin partidas infinitas; pruebas pasan; dos reglas sin escribir | completar la Biblia §4 |
| Conexión | 8 | sin textos faltantes; líneas alineadas; acciones con manejador | prueba que toque cada botón |
| Wi‑Fi/Bluetooth | 5 | no se ven cartas ajenas; mensajes validados; sin reconexión | permitir volver |
| Guardado | 7 | aguanta datos corruptos; conserva el final; no avisa si está lleno | avisar |
| Android y tiendas | 7 | cumple API 36; clave de compras vacía; nada probado en aparato | probar en celular real |
| Seguridad | 7 | valida lo externo; sin llaves en el historial; repositorio público con correo y planes | volverlo privado |
| Pruebas | 7 | son muchas; una es frágil; no vieron el error n.º 1 | prueba de primera vez |

No revisé a fondo: funciones enredadas una por una, nombres, comentarios que mientan, manejo de errores en cada archivo, ni importar un guardado.
