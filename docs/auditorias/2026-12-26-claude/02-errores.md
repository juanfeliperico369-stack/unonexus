# 02 · Errores

| N.º | Gravedad | Qué pasa | Cómo repetirlo | Dónde | Arreglo propuesto | Esfuerzo |
|---|---|---|---|---|---|---|
| 1 | Alta | La primera partida **corre detrás de la hoja de reglas**. Los rivales juegan mientras lees; a veces ya perdiste 3 puntos sin tocar nada. [C] 56 intentos en dos tandas: en 4 la partida terminó por Caos antes de cerrar la hoja; en la segunda tanda, 20 de 24 ya tenían jugadas. | Borrar datos → tocar Clásico → Jugar → esperar 25 s. `evidencia/tutorial.js`, `reglas-tapan-partida.jpg` | `src/ui.js:202` (`ciclo(); tutorial();`) | Llamar a `ciclo()` al cerrar la hoja | Muy poco |
| 2 | Alta | La historia dice «el agua apaga, **el aire aviva**» y la ficha de tienda abre igual. En el juego, **Aire vence a Fuego** («Apaga»). [C] | Capítulo 1.1; `node tools/ficha.js`; ver la ayuda | `src/historia.js:19`, `tienda/textos.js:7`, `src/motor.js:19` | Cambiar la frase (o la regla) | Muy poco |
| 3 | Media | La ficha promete en Combos «vapor, lava, **rayo o hielo**». Ese modo tiene Oxígeno maligno, Lodo, Fogata máxima, Evaporación masiva, Vendaval y Tormenta. [C] | Comparar ficha y modo | `tienda/textos.js:15`, `src/motor.js:40` | Nombrar los combos de verdad | Muy poco |
| 4 | Media | El título «ANTES DE EMPEZAR», partido en dos, queda roto: chino «在此之前 开始», japonés «その前に はじめに», hindi «इससे पहले शुरुआत». [C] | Cambiar idioma y abrir la primera partida. `titulo-partido.jpg` | líneas 230 y 98 de `src/textos/*.txt` | Una sola frase traducida entera | Poco |
| 5 | Media | Un corte breve de Wi‑Fi cambia al jugador por un bot, sin vuelta. [D] | No repetido con dos aparatos | `src/red.js:43` | Esperar y reconectar | Medio |
| 6 | Media | Códice: «Maat… pesaba menos que una pluma». Lo que se pesa es el corazón, **contra** la pluma de Maat. [C] | Códice, temporada 9 | `src/historia.js` (DATOS) | «Contra su pluma se pesaba el corazón» | Muy poco |
| 7 | Media | Las compras de Play no se verifican (clave vacía). [C] | Leer la configuración | `android/play/nexus.properties:6` | Poner la clave antes de vender | Muy poco |
| 8 | Baja | Si no se puede guardar (memoria llena), no avisa. [C] | `evidencia/br.js` | `src/ui.js` | Un aviso | Poco |
| 9 | Baja | Un nombre de solo espacios queda vacío (por código, no probé el teclado). [C] | `evidencia/br.js` | `src/seguridad.js` | Usar «Jugador» | Muy poco |
| 10 | Baja | Tirones de hasta 283 ms (1,3 s a 4×) con 6 bots. [C] | `evidencia/perf.js` | turnos de bots | Repartir el trabajo | Medio |
| 11 | Baja | Prueba de arrastre inestable con carga. [C] | correr dos pruebas a la vez | `tests/arrastre.js` | Esperar por estado, no por tiempo | Poco |
| 12 | Baja | A 360 y 375 px de ancho el menú inferior sobresale 1 px. [C] | cambiar tamaño | `src/estilo.css` | Ajuste | Muy poco |

## Lo que intenté romper y aguantó [C]
Toque triple, atrás en plena animación, cambiar idioma a media partida, girar a media arrastrada; 320×568, 4K y horizontal con 12 jugadores; nombres con HTML, escritura al revés y emojis; datos corruptos. No probé dos dedos a la vez ni memoria baja de un celular.
