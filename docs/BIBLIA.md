# NEXUS CAOS — Biblia del proyecto
**"Solo un verdadero ganador"** · Un juego de **OneZero** por **Infinite Tree** · Versión del documento: 4.0 (2026-12-29)

> Fuente única de verdad del juego (físico y videojuego). Si algo aquí contradice al código, manda este documento
> y el código se corrige. Las decisiones del creador están marcadas con ✔.

---
## 1. Ficha
| | |
|---|---|
| Título | NEXUS CAOS. Eclipse ya no es otra edición: es una regla y una tinta (§ 5) |
| Género | Juego de cartas rápido, de azar y estrategia ligera ("piedra, papel o tijera a nivel elemental y cósmico") |
| Jugadores | 2 a 12 (Combos y Combos Ataque 2 a 6; Solitario 1) |
| Edad | De 5 años en adelante (modo Familiar para niños) |
| Duración | Partidas de 1 a 3 minutos; un juego completo (hasta 10 puntos) de 10 a 25 minutos |
| Formatos | Cartas físicas (gamas baja, media y alta) · Web/PWA · Android (APK) · Windows, Mac y Linux |
| Creación | 20 al 23 de agosto de 2025 (juego físico) · noviembre–diciembre de 2026 (videojuego) |
| Versión del videojuego | 4.0.0 «Luz propia» (29‑dic‑2026) · notas en `docs/versiones/` |
| Créditos | Un juego de OneZero por Infinite Tree |
| Referencias | Piedra, papel o tijera; UNO; los 4 elementos clásicos; el Tao |

## 2. Visión y pilares
1. **La suerte es el enganche** ✔: partida tras partida hasta que alguien llega a 10 o solo queda uno.
2. **Rápido y fácil**: se entiende en 10 segundos ("el agua apaga el fuego"). La primera partida se aprende jugándola, con una mano que guía.
3. **Elemental y cósmico**: 4 elementos y el Caos (agujero negro y agujero blanco, el Tao).
4. **Social primero**: se disfruta en grupo; el videojuego acompaña (anotador, LAN, Bluetooth, pasar el celular).
5. **Cada jugador es dueño de su partida y sus datos** ✔: sin cuentas ni servidores; exportar e importar.

## 3. Componentes físicos
- **Mazo de 102 cartas** ✔ (desde la 3.0): 25 Fuego, 25 Tierra, 25 Agua, 25 Aire y 2 Caos. La edición física anterior era de 50 (12 por elemento).
- **Medidas**: carta de 7 × 10 cm, grosor de 2–3 mm (todas las gamas). Caja de 8 × 11 cm, grosor de 3–4 cm,
  con dos tapas que cierran a presión; cada tapa con el símbolo del Caos en la cara y los elementos en sus 4 lados.
- **Frente "universal"** (igual en todas las gamas): fondo negro alternativo `#3D3939`, símbolo del elemento en el
  centro y su dibujo en las 4 esquinas, en trazo de color (sin rellenar) y subrayado en negro.
- **Reversos**:
  - *Gama baja*: negro alternativo; "CAOS" arriba y abajo; los 4 símbolos en vertical (plata `#C0C0C0`, aire `#A7B7BB`).
  - *Gama media*: plata en 3 capas (`#CBC7C7` fondo, `#C0C0C0` letras, `#A8A2A2` símbolos); 10 líneas de la palabra
    "caos" en varios idiomas; símbolos en cuadrado.
  - *Gama alta*: dorado en 3 capas con relieve (`#BFAF5B`, `#C8BC7A`, `#BFB893`); 10 líneas × 4 palabras "caos" en
    distintos idiomas; símbolos en losange invertido.
- **Colores**: Fuego `#C42222` · Agua `#257CA2` · Tierra `#308936` · Aire `#A7B7BB` · Blanco `#FFFFFF` (agujero
  blanco) · Negro `#000000` (agujero negro) · Negro alternativo `#3D3939`.
- **Símbolos**: Fuego (círculo con llamas / llama), Agua (círculo con olas / gota con ondas), Tierra (círculo con
  nervaduras / hoja), Aire (espiral / viento), Caos (dos agujeros en órbita). Logo: círculo con agujero negro,
  agujero blanco, llama, hoja, viento y gota.
- **Gamas de producto**: alta (coleccionista), media (profesional), baja (accesible, para competir con la piratería).

## 4. Reglas — edición Original (la del creador)
### 4.1 Quién vence a quién
| Atacante | Vence a (verbo) |
|---|---|
| Fuego | Aire (arde), Agua (evapora), Tierra (incendia) |
| Tierra | Agua (absorbe), Fuego (apaga) |
| Agua | Fuego (apaga), Tierra (debilita) |
| Aire | Tierra (seca), Fuego (apaga) |
| **Caos** | Todo: victoria inmediata de la partida ("final total, nada puede detenerlo") |

El mismo elemento no se vence a sí mismo.

### 4.2 Turno (Clásico) ✔
1. Se reparten 3 cartas a cada jugador; la partida abre con una carta del mazo (si sale Caos, vuelve al mazo).
2. Dirección izquierda→derecha o derecha→izquierda.
3. Si tienes una carta que se sobrepone a la de la mesa, **debes** jugarla.
4. Si estás **cerrado** (ninguna sirve), tomas **1 o 2 cartas**, aunque ya tengas 3 (no hay tope de 3) ✔.
5. Si después de robar alguna carta te sirve, **debes** jugarla; si no, pasa el turno ✔.
6. Si todos pasan y el turno vuelve a quien puso la carta de la mesa, **sale una carta nueva** del mazo y esa persona
   debe sobreponerse a ella ✔.
7. Si se acaba el mazo, **se barajan las cartas de la mesa** (menos la de arriba) y forman un mazo nuevo ✔.
8. Cierre por lógica: si da una vuelta completa sin que nadie pueda jugar ni robar, la partida termina sin ganador.

### 4.3 Puntos (Clásico)
| Al terminar la partida | Normal | Ganó alguien con Caos |
|---|---|---|
| Ganador (0 cartas) | +2 | +5 |
| 1 carta | 0 | −1 |
| 2 cartas | −1 | −2 |
| 3 cartas | −2 | −3 |
| 4 o más (n) | −(n−1) | −3 |
| Tiene la otra Caos | — | 0 (se salva) |

Variante del documento: con Caos, "−3 a todos" (ajuste opcional). Se resta aunque tengas 0. En **−5 o menos quedas
descalificado**; con **10 puntos eres el campeón, el rey de reyes**; si queda uno solo, es el campeón.
**Extras**: el ganador tira primero la siguiente partida (mantiene su racha); el que más perdió reparte; se cuentan
las partidas ganadas para presumir. El Clásico se puede jugar **con o sin las 2 cartas Caos** ✔.

**Dobles** (opcional y apagada: así lo decidió el creador ✔, 29‑dic‑2026): si tienes dos cartas iguales que sirven, puedes tirarlas juntas.
Vale en Clásico, Sin Caos y Familiar. Da más que pensar: en el Clásico de cuatro, los turnos en que hay que escoger carta
pasan del 28 % al 45 %, y jugar bien gana más seguido (de 36 % a 51 % contra tres que juegan al azar). La duración no cambia.

### 4.4 Otros modos
- **Sin Caos** ✔ (desde la 3.0): las reglas del Clásico sin las dos cartas Caos.
- **Combos Ataque** (la expansión, desde la 3.0): 2 a 6 jugadores, 8 cartas, tope 12, sin Caos y ocho elementos (200 cartas).
  - Se juegan una, dos o tres cartas distintas. Una fusión vence si cada elemento de la mesa queda vencido por alguno tuyo **y pones al menos tantas cartas como ella** (a una de tres solo la vence otra de tres).
  - Cada fusión golpea: hace robar a los rivales. Metal en la mano protege; Hielo congela al siguiente; Madera devuelve una carta tuya al mazo.
  - Ganar la partida cerrando con una fusión de tres (súper combo) da **+3** en vez de +2.
  - Hay 28 pares y 56 tríos, todos con nombre (`PARES` y `TRIOS` en `src/motor.js`).
- **Familiar y niños**: sin Caos; nadie queda fuera; el marcador no baja de 0; solo pierde 1 quien quede con 3 o más cartas; el ganador suma 2.
- **Combos** (2–6 jugadores, 6 cartas, tope 9, sin Caos): dos cartas de elementos distintos forman un combo.
  | Combo | Elementos | Vence a |
  |---|---|---|
  | Oxígeno maligno | Aire + Fuego | Lodo, Aire, Tormenta |
  | Lodo | Agua + Tierra | Fogata máxima, Tierra, Fuego |
  | Fogata máxima | Tierra + Fuego | Aire, Tierra |
  | Evaporación masiva | Agua + Fuego | Vendaval |
  | Vendaval | Aire + Tierra | Fuego |
  | Tormenta | Aire + Agua | Vendaval |

  Una carta suelta no vence a un combo. Al final: 1 carta 0; con n ≥ 2 cartas pierdes n.
- **Solitario**: baraja en dos mitades de 51 (50 sin Caos). Mitad 1: tu mazo auxiliar (carta inicial y robos).
  Mitad 2: tus 3 cartas y el mazo rival (48 o 47). El mazo rival sale primero: si su carta se sobrepone la pone; si
  es repetida (o no se sobrepone) la aparta y sigues tú. Gana quien gaste primero sus 3 cartas: la carta ganadora
  siempre es la 4.ª, 5.ª o 6.ª de la mesa, contando la inicial.

## 5. Eclipse
Desde la 3.0 es una regla opcional del Clásico, **Caos como remate** (la Caos solo se lanza con 2 cartas o menos), y una
tinta del juego. `/eclipse/` sigue en línea con esa regla puesta. No sale APK nueva de Eclipse.

## 6. Videojuego
- **Inicio:** un botón rojo «Jugar» que empieza de una, y una rueda de modos que gira con el dedo, con el Clásico grande en el centro.
- **Primera partida guiada:** sin leer reglas antes. La mano dice qué carta sirve y por qué, y se aparta sola.
- **Cada modo es un lugar:** el Nexo (Clásico), el jardín (Sin Caos), la fogata (Familiar), el faro (Solitario), el taller (Combos) y la tormenta (Combos Ataque). Cada uno con su color, su clima y su música.
- **Ritmo real** ✔: el juego debe sentirse como en la mesa, no en cámara rápida. Los rivales piensan de 1,2 a 3,4 segundos. Ajuste: Tranquilo, Real o Ágil.
- **Historia:** 10 temporadas, 30 capítulos con una decisión (Orden o Caos) y un problema de cartas, 3 finales y 40 datos de códice. Texto completo en `docs/HISTORIA.md`.
- **Campaña «Las cien mezclas»** ✔ (pedida por el autor): cien niveles de Combos Ataque.
  - 8 elementos + 28 pares + 56 tríos + 8 guardianes = 100. Ninguno se repite.
  - Cada región suma un elemento, en este orden: Fuego, Aire, Agua, Tierra, Madera, Metal, Hielo y Rayo.
  - Las cartas de la mezcla vienen en la mano. ★ lograrla · ★★ ganar esa partida · ★★★ ganar sin robar o en pocos turnos. A un guardián hay que ganarle dos partidas.
  - Con una estrella se sigue; tras tres intentos fallidos se puede saltar.
  - Algunos niveles cambian la mesa: mano corta o larga, golpe doble, sin escudo o con la Caos.
  - A las seis vueltas los golpes dejan de hacer robar, para que ninguna partida se eternice.
- **Progreso:** 100 niveles de jugador, 100 objetos y esencia. Todo se consigue jugando ✔.
- **También:** Reto del día, Liga, Anotador para cartas físicas, logros, historial, y exportar e importar datos.
- **En grupo sin internet:** pasar el celular, Wi‑Fi local con código o QR, y Bluetooth en la APK.
- **Rivales:** Fácil, Normal y Difícil. Cada uno con su cara, su elemento y sus frases.
- **Estética** ✔: novela gráfica ruda y cambiante, tallada como un grabado en linóleo: tinta morada `#1c1230`, papel verdoso `#e4ead9`, marcas de gubia en vez de tramas y el color un poco corrido, como impreso a mano. Cada elemento talla distinto y ese gesto se repite en su carta y en sus personajes. Letras: Piedra (títulos), Macondo (historia) y Alegreya Sans (lectura). Todo es vector dibujado con código.
- **Luz propia (4.0):** los lugares y la mesa se dibujan con un motor de luz hecho para el juego: relieve, sol que camina y noche, niebla, nubes, reflejos y cáusticas, sin perder el grabado en linóleo. Si el equipo no alcanza, queda el fondo dibujado de siempre.
- **Música y sonido:** los crea el propio juego, sin archivos.
- **Idiomas:** diez (es, en, pt, fr, it, de, ru, ja, zh, hi).

## 7. Técnica
Ver `docs/GUIA.md` (mapa de archivos, construcción y pruebas) y `SECURITY.md`. Un solo HTML (cerca de 1 MB), sin
dependencias. Android sin Gradle (aapt2 + d8 + apksigner). PWA en GitHub Pages con service worker por versión.
Desde la 2.2.0: pruebas automáticas en GitHub (`.github/workflows/pruebas.yml`) y publicación firmada con secretos
(`publicar-apk.yml`); las ventanas de fin de partida y de campeón son fijas (Escape y atrás no las cierran).
Desde la 2.3.0: la política de privacidad en `privacidad.html` (la exige Google Play), Dependabot para las
acciones de la CI y la APK de prueba (`NEXUS_PRUEBA=1`), con otro paquete, que nunca reemplaza a la oficial.

## 8. Negocio
Gratis con un anuncio por nivel de jugador, «Todo abierto» por 3 USD, objetos sueltos y donaciones (celular); 3 USD sin
anuncios en tiendas de computador; la web, gratis. Ver `docs/NEGOCIO.md`, `docs/LANZAMIENTO.md` y `docs/COMUNIDAD.md`.

## 9. Propiedad intelectual
Ver `docs/legal/`. Derechos de autor (reglamento, arte, software), marca "Nexus Caos" y, si conviene, diseño
industrial de cartas y caja. Las reglas de un juego no son patentables en la Comunidad Andina.

## 9b. Juego hermano en incubación
**HILVANA** (nombre provisional) · Cartas para Historias: `ideas/cartas-para-historias/` (diseño, prototipo y el
prompt de su propia sesión, `PROMPT-SESION-HILVANA.md`). Comparte autor, estilo de trabajo y reglas de la casa.

## 10. Glosario
**Partida**: una ronda hasta que alguien se queda sin cartas. **Juego**: partidas hasta 10 puntos o hasta que queda uno.
**Cerrado**: no tienes carta que se sobreponga. **Mesa limpia**: carta nueva cuando todos pasan.
**Cierre por lógica**: nadie puede jugar ni robar. **Rey de reyes**: el campeón. **Remate**: en Eclipse, la Caos
solo con 2 cartas o menos.
