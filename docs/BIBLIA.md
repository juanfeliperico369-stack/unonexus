# NEXUS CAOS — Biblia del proyecto
**"Solo un verdadero ganador"** · Un juego de **OneZero** por **Infinite Tree** · Versión del documento: 2.3 (2026-12-19)

> Fuente única de verdad del juego (físico y videojuego). Si algo aquí contradice al código, manda este documento
> y el código se corrige. Las decisiones del creador están marcadas con ✔.

---
## 1. Ficha
| | |
|---|---|
| Título | NEXUS CAOS (edición **Original**) · NEXUS CAOS **Eclipse** (edición alternativa) |
| Género | Juego de cartas rápido, de azar y estrategia ligera ("piedra, papel o tijera a nivel elemental y cósmico") |
| Jugadores | 2 a 12 (Combos 2 a 6; Solitario 1) |
| Edad | De 5 años en adelante (modo Familiar para niños) |
| Duración | Partidas de 1 a 3 minutos; un juego completo (hasta 10 puntos) de 10 a 25 minutos |
| Formatos | Cartas físicas (gamas baja, media y alta) · Web/PWA · Android (APK) · PC (navegador) |
| Creación | 20 al 23 de agosto de 2025 (juego físico) · noviembre–diciembre de 2026 (videojuego) |
| Versión del videojuego | 2.4.1 «Elementos», estable (21‑dic‑2026) · APK y web en `/descargas/` de la web · notas en `docs/versiones/` |
| Créditos | Un juego de OneZero por Infinite Tree |
| Referencias | Piedra, papel o tijera; UNO; los 4 elementos clásicos; el Tao |

## 2. Visión y pilares
1. **La suerte es el enganche** ✔: partida tras partida hasta que alguien llega a 10 o solo queda uno.
2. **Rápido y adictivo**: se entiende en 10 segundos ("el agua apaga el fuego").
3. **Elemental y cósmico**: 4 elementos y el Caos (agujero negro y agujero blanco, el Tao).
4. **Social primero**: se disfruta en grupo; el videojuego acompaña (anotador, LAN, Bluetooth, pasar el celular).
5. **Cada jugador es dueño de su partida y sus datos** ✔: sin cuentas ni servidores; exportar e importar.

## 3. Componentes físicos
- **Mazo de 50 cartas**: 12 Fuego, 12 Tierra, 12 Agua, 12 Aire y 2 Caos.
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

### 4.4 Otros modos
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
- **Solitario**: baraja en dos mitades de 25 (24 sin Caos). Mitad 1: tu mazo auxiliar (carta inicial y robos).
  Mitad 2: tus 3 cartas y el mazo rival (22 o 21). El mazo rival sale primero: si su carta se sobrepone la pone; si
  es repetida (o no se sobrepone) la aparta y sigues tú. Gana quien gaste primero sus 3 cartas: la carta ganadora
  siempre es la 4.ª, 5.ª o 6.ª de la mesa, contando la inicial.

## 5. Edición Eclipse (propuesta de diseño)
Mismo juego, mismas cartas y mismo código, publicada con **otra firma** (`com.infinitetree.nexuscaos.eclipse`) y en
`/unonexus/eclipse/`. Única regla distinta: **la Caos es un remate**, que solo se lanza cuando te quedan **2 cartas o menos**.
Por qué (simulación de 640 juegos con 4 jugadores, bots Normal):
| | Original | Eclipse |
|---|---|---|
| Partidas que gana la Caos | 46 % | 34 % |
| Jugadas por partida | 8,8 | 12,3 |
| Partidas por juego | 6,9 | 8,4 |
| Campeones que remontaron desde −2 o menos | 42 % | 45 % |

La Caos sigue siendo el gran momento, pero exige jugar la partida: menos "ganar en el primer turno", más decisiones.
Una prueba descartada: que la Caos solo se pudiera lanzar desde la 2.ª vuelta no cambió nada (gana el 47 %).

## 6. Videojuego
- **Pantallas**: Inicio · Jugar ya (tú + 3 bots) · Reto del día · Nueva partida · Multijugador · Anotador · Liga · Logros · Reglas · Ajustes.
- **Mesa**: rivales arriba (cartas, puntos, racha, "¡ÚLTIMA!"), mazo y pila realista (últimas 5 jugadas), cartel de
  lo que pasó, pista de qué vence, tu mano (ordenada, en dos filas si es grande) y acciones.
- **Realismo**: el que reparte da carta por carta, se voltea la primera carta, los robos viajan, los bots piensan
  un tiempo variable, lanzar en dos toques (el 1.º muestra el efecto).
- **IA**: Fácil (azar), Normal (heurística: bloquear al siguiente, conservar Fuego), Difícil (Monte Carlo con
  determinización y números aleatorios comunes; presupuesto según la mesa).
- **Bots con personalidad**: cada uno con su elemento y frases (Ígnea, Marea, Céfiro, Raíz…).
- **Reto del día**: las mismas barajas para todos (semilla = fecha), resultado con cuadritos para WhatsApp y racha de días.
- **Anotador** para las cartas físicas: calcula puntos, descalificados, campeón, quién reparte y quién inicia.
- **Liga de amigos** (desde la 2.3.0): una temporada con nombre. Cada juego completo suma a la tabla, en la app,
  por LAN o Bluetooth, o anotado con las cartas físicas. Puntos de liga: campeón 5, 2.º 3, 3.º 2, los demás 1 y el
  descalificado 0. La tabla se comparte por WhatsApp. Al cerrar la temporada, su podio queda guardado. El Solitario
  y el Reto del día no cuentan.
- **Logros** (16), **historial** de juegos, **exportar e importar** datos.
- **Multijugador sin internet**: Wi-Fi/LAN por WebRTC con código o QR; Bluetooth (APK) entre celulares emparejados;
  pasar el celular en un mismo dispositivo.
- **Estética**: estilos y colores de la revista "Evolución Musical" (crema `#efe9d6`, petróleo `#164a64`, rojo,
  mostaza, tiras de película, máquina de escribir) sin su contenido ✔; símbolos alquímicos 🜂🜄🜁🜃 y ☯ dibujados en SVG.
- **Sonido**: sintetizado (sin archivos) y vibración. **Música** (desde la 2.4.0): un tema original por elemento
  que sigue a la carta de la mesa (Fuego pentatónica rápida, Agua dórica con eco, Tierra eólica grave, Aire lidia
  aguda, Caos por tonos enteros); con «¡ÚLTIMA!» entra la percusión. Se apaga en Ajustes.

## 7. Técnica
Ver `docs/GUIA.md` (mapa de archivos, construcción y pruebas) y `SECURITY.md`. Un solo HTML (~400 KB), sin
dependencias. Android sin Gradle (aapt2 + d8 + apksigner). PWA en GitHub Pages con service worker por versión.
Desde la 2.2.0: pruebas automáticas en GitHub (`.github/workflows/pruebas.yml`) y publicación firmada con secretos
(`publicar-apk.yml`); las ventanas de fin de partida y de campeón son fijas (Escape y atrás no las cierran).
Desde la 2.3.0: la política de privacidad en `privacidad.html` (la exige Google Play), Dependabot para las
acciones de la CI y la APK de prueba (`NEXUS_PRUEBA=1`), con otro paquete, que nunca reemplaza a la oficial.

## 8. Negocio
Ver `docs/MERCADO-Y-LANZAMIENTO.md`. Edición normal gratuita (anuncios entre partidas en tiendas), edición de pago
sin anuncios (3 USD), donaciones, cartas físicas. Lanzamiento escalonado: web → Play Store → PC (itch.io/Steam) → iOS.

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
