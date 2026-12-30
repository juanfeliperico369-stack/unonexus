# 03 · Jugabilidad

Método del azar contra habilidad: `evidencia/habilidad.js` (IA «Difícil» de `src/ia.js` contra jugadores al azar), salida en `hab.log` y `hab1.log`. No es un humano: es el techo y el suelo de dos programas.

## Por qué dijeron «muy genial» y no volvieron [O, apoyado en C]
1. **La primera partida puede perderse antes de jugar** (error n.º 1).
2. **Se decide poco.** En Clásico a dos, solo en 26 % de los turnos hay elección; 46 % la jugada es obligada y 28 % no hay jugada.
3. **Termina antes de engancharse.** Mediana de 6 turnos por partida; 10 % se acaba en una vuelta.
4. **El golpe de gracia es ajeno.** El Caos cierra 18 % de las partidas a dos y 23–26 % a cuatro. A cuatro, hasta 27 % de las veces el primer asiento no llega a jugar.
5. **No hay un «mañana» visible** en la primera sesión: el Reto del día, niveles y cromos existen, pero no vi que nada te citara.

## Diversión y profundidad · 4/10
Jugador bueno contra azar (lo justo es 50 % a dos, 25 % a cuatro):

| Modo | 2 jugadores | 4 jugadores (1 bueno) |
|---|---|---|
| Clásico | 70 % | 34 % |
| Familiar | 81 % | 42 % |
| Sin Caos | 83 % | 61 % |
| Combos | 76 % | 51 % |
| Combos Ataque | 97 % | 88 % |

[C] En Clásico a cuatro, pensar casi no se nota. En Combos Ataque se nota muchísimo: es otro juego.
Mejora: en Clásico, dar una decisión por turno (por ejemplo, poder cambiar una carta en vez de no hacer nada).

## Equilibrio · 4/10
- [C] **Aire y Fuego no son iguales que Agua y Tierra** (`src/motor.js:16-19`). En Clásico, Sin Caos, Familiar y Solitario, sobre Aire solo entra Fuego (25 cartas + 2 Caos). Sobre Agua entran Fuego y Tierra. Sobre Tierra y sobre Fuego entran tres elementos. Así, **Aire es con mucho la mejor carta para dejar en la mesa** y Tierra de las peores. La Biblia lo presenta como reglas, sin avisarlo.
- [C] Empezar da ventaja en varios modos a dos: 54–67 % según modo (con el jugador bueno en el grupo).
- [O] Si el desequilibrio es querido, decirlo («el Aire es escurridizo») y dejar que sea estrategia. Si no, cerrar el círculo: que Agua o Tierra venzan a Aire.
- No medí combos sin uso ni la duración en minutos con personas.

## Modos y campaña · 6/10
- [O] Brillan Combos Ataque (profundidad) y Familiar (claridad). Sobra, para empezar, tener seis a la vista: Sin Caos, Familiar y Clásico se parecen.
- [C] Los capítulos 2 y 3 piden nivel 3 y 6: la historia se frena enseguida.
- [C] Campaña: jugué hasta el nivel 8 con la IA del juego ayudando (dilo así: no fui un humano). Niveles 2, 5 y 8 pidieron repetir. Las pruebas del proyecto dan victorias de 73–94 % y tres estrellas 18–38 %. **No vi la curva de los 100 niveles jugando.**

## Aprendizaje · 4/10
[C] Sin botón «Jugar» en la portada: tres toques más la hoja de reglas. La hoja dice que Fuego vence a Agua y que Agua vence a Fuego, sin explicar que las dos valen. En Combos Ataque hay muros de texto.
Mejora: primera partida guiada de tres jugadas, sin hoja.

## Mandos y sensación · 7/10
Arrastrar y tirar la carta se siente bien, con ¡FUUSH! y ¡SWOOSH! [C/O]. La espera y el «sin salida» aburren.

## Volver mañana · 3/10
Referencia: la mediana de juegos móviles ronda 22 % al día siguiente, menos de 4 % a los 7 días ([GameAnalytics 2026](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks), consultado 26‑dic‑2026). Las metas de `docs/NEGOCIO.md` (30 % «bien») están por encima de la mediana. [O] Con lo que vi, esperaría la mediana o menos.

## Accesibilidad · 7/10
[C] Cada elemento tiene símbolo y nombre, no solo color (probado simulando daltonismo). Botones de 44 px o más; letra mínima 11 px a 320 de ancho. Hay «reducir animaciones», ventanas marcadas como diálogo y cartas con nombre para lector de pantalla. **No probé un lector de pantalla real**, ni medí bien el contraste (mi medida automática no sirve sobre fondos dibujados).

## Nota, tres razones y mejora
| Punto | Nota | Tres razones | Lo que más la subiría |
|---|---|---|---|
| Diversión y profundidad | 4 | poca elección; el azar manda en Clásico; Ataque sí premia pensar | una decisión por turno |
| Equilibrio | 4 | Aire muy fuerte; empezar ayuda; Caos cierra muchas partidas | decidir sobre Aire |
| Modos y campaña | 6 | hay variedad; tres modos se parecen; la historia se frena por nivel | mostrar dos modos al empezar |
| Aprendizaje | 4 | sin botón Jugar; hoja confusa; la partida corre detrás | primera partida guiada |
| Mandos | 7 | arrastrar agrada; buenas señales; esperas sin jugada | acortar el «sin salida» |
| Volver mañana | 3 | nada cita al jugador; primera impresión frágil; no hay datos reales | medir con 12 personas |
| Accesibilidad | 7 | símbolos además de color; botones grandes; lector sin probar | probar con TalkBack |
