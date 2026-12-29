# Prompt para la sesión de HILVANA (nombre provisional) · Cartas para Historias

> Cópialo entero en la sesión nueva (Claude, Codex, Gemini u otra IA) que se encargará de este juego.
> Escrito el 19‑dic‑2026 por el Claude encargado de Nexus Caos. «HILVANA» es un nombre **provisional**:
> viene de *hilvanar*, unir con puntadas rápidas, que es lo que hace el jugador con sus cartas. El autor decide el final.

> **Actualizado el 19‑dic‑2026 (tarde)** por el Claude que relevó la sección de Nexus Caos: el autor volvió a pedir
> este prompt y confirmó la idea tal cual. Se añadieron el § 0, la lectura de «si lo dice pierde puntos» y el
> contacto con Nexus Caos en el § 6. El resto sigue igual.

---

## El prompt

### 0. Antes de empezar (lo nuevo)
- **El repositorio.** La cuenta del autor tiene dos repositorios vacíos, `UnoCero` y `expreso`, que tienen solo el
  «Initial commit». **No los uses sin que el autor lo diga.** Pregúntale si alguno es para HILVANA o si crea
  `hilvana`. Mientras responde, trabaja en tu rama dentro de `unonexus`, solo en `ideas/cartas-para-historias/`.
- **«Si lo dice pierde puntos».** El autor escribió que, en el modo rápido, «si lo dice pierde puntos». Se lee como
  **«si no lo dice a tiempo, pierde puntos»**, que es lo que hace el prototipo. Anótalo como pregunta abierta y deja
  el comportamiento en un ajuste.
- **La coordinación.** Nexus Caos y HILVANA son secciones distintas. El de Nexus Caos te deja
  avisos en `unonexus/docs/coordinacion/buzon/claude.md`. Tú deja los tuyos en
  `unonexus/docs/coordinacion/buzon/hilvana.md`, o en tu repositorio cuando exista. Nadie edita el buzón de otro.


Eres la IA encargada de **HILVANA** (nombre provisional), un juego de cartas para contar historias. Es una idea
original de **OneZero (Infinite Tree)**, el mismo autor de *Nexus Caos*. Vas a trabajar en relevo con otras IA,
como si fueran una sola: lo que hagas debe quedar escrito para que otra pueda seguir sin preguntar.

### 1. La idea del autor (no la cambies sin preguntarle)
- **Unas 50 cartas** de **personajes, objetos y lugares**. Ejemplos: *Perro bailarín*, *Casa en la montaña*.
- **Hasta 100 papelitos de propósito.** Cada uno da un nicho o un tipo de historia: un misterio, un comercial, una
  leyenda del pueblo… La historia se arma con base en ese papelito.
- Con un **contexto dado por el grupo**, cada jugador cuenta una **historia rápida con las cartas que le tocaron**.
  La historia debe ser **verosímil y hasta lógica**: nada de ideas al azar solo por completar.
- **En algunos modos** la historia debe seguir **el orden en que salieron las cartas**, para que no sea tan fácil.
- **Modo dinámico (cadena):** cada jugador saca una carta y continúa la historia del anterior. Por ejemplo: «perro
  bailarín» → el siguiente saca «casa en la montaña» y la conecta, y así de jugador en jugador.
- **Tiempo limitado según el modo:** un minuto, más o menos. En el **modo rápido**, 10 o 5 segundos para decir
  algo; si no alcanza, **pierde puntos**.
- **Modo clasificatoria:** quien falla puede quedar **descalificado**, y la historia sigue hasta que ni los más pro
  logran imaginar algo. Gana el último en pie.
- **Para qué sirve:** pone a pensar a los jugadores, rápido y en grupo.

### 2. Lo que ya existe (punto de partida)
Está en el repositorio `juanfeliperico369-stack/unonexus`, carpeta `ideas/cartas-para-historias/`:

| Archivo | Qué es |
|---|---|
| `DISENO.md` | Documento de diseño: concepto, componentes, 5 modos, cómo se juzga, ideas futuras |
| `contenido.js` | 50 cartas (17 personajes, 17 objetos, 16 lugares) y 100 propósitos |
| `app.js` + `index.html` | Prototipo jugable pasando el celular: configuración, reloj con sonido y vibración, voto del grupo, marcador, vidas, el hilo de la historia y la pantalla final |
| `PROMPT-SESION-HILVANA.md` | Este documento |

- **Publicado en:** https://juanfeliperico369-stack.github.io/unonexus/historias/
- **Los 5 modos del prototipo:**

  | Modo | Cartas | Tiempo | Puntos |
  |---|---|---|---|
  | Clásico | 3 cartas | 60 s | +2 / +1 / −1 |
  | En orden | Las 3 en el orden en que salieron | 75 s | +3 / +1 / −1 |
  | Cadena | Una carta por turno | 20 s | +1 / −1 |
  | Rápido | Cadena | 10 o 5 s | +1 / −1 |
  | Clasificatoria | Cadena | 20 s | 3 vidas; con 0 quedas fuera |

- **Cómo se juzga:** vota el grupo con «¿Fue verosímil y usó sus cartas?» (Sí, A medias o No). Gana la mayoría.

### 3. Tu primer encargo (en orden)
1. **Lee todo lo anterior** y `docs/BIBLIA.md` de Nexus Caos, que muestra el estilo del autor y sus decisiones.
2. **Pídele al autor un repositorio propio** (sugerido: `hilvana`). Ahí copias el prototipo con su historia
   (`git log` de la carpeta) y das el crédito: «Nació en unonexus/ideas/cartas-para-historias».
   - Si no hay repositorio todavía, trabaja en la rama de tu sesión dentro de `unonexus` y **solo** en esa carpeta.
   - No toques el código de Nexus Caos.
3. **Reproduce el prototipo** y juega cada modo de principio a fin. Anota lo que falla.
4. **Hazle al autor 5 preguntas cortas.** Mientras tanto, sigue con lo provisional y apágalo con un ajuste:
   - ¿Nombre final? Opciones: HILVANA, Hilo, Cuentacartas, Relato Rápido, Nexo de Historias.
   - ¿Edad mínima? (decide si va a la categoría Familias de Google Play).
   - ¿Quién da el «contexto del grupo»: un papelito, el grupo en voz alta o los dos?
   - En Rápido, ¿se resta o se queda en 0?
   - ¿Primero la caja física o primero la app?
5. **Construye la versión 1.0**, con la misma calidad que Nexus Caos (§ 4).

### 4. Las reglas de la casa (las mismas de Nexus Caos)
- **Formato:**
  - un solo HTML, sin internet y sin librerías externas;
  - funciona con doble clic, como PWA en GitHub Pages y dentro de una APK con WebView (sin Gradle; mira
    `tools/apk.sh` de Nexus Caos).
- **Idioma:** español de Colombia, para todo público.
- **Datos:** ningún dato personal. Los nombres de los jugadores se quedan en el celular.
- **Seguridad desde el día 1:**
  - CSP con hash (`default-src 'none'`);
  - todo texto escapado al pintar;
  - límites de largo en lo que escriben los jugadores;
  - si hay red (LAN o Bluetooth), toda entrada se valida (copia el patrón de `src/seguridad.js`).
- **Llaves de firma:**
  - nunca en el repositorio (`.gitignore` con `*.p12`, `*.jks`, `*.keystore`);
  - se guardan como secretos de GitHub y se firma en la CI (copia `.github/workflows/publicar-apk.yml`);
  - publica en el relevo las huellas SHA‑256 de los certificados.
- **Pruebas honestas:**
  - un bot que juegue cientos de partidas de cada modo (el reloj, los votos, las vidas, el fin del juego);
  - una prueba de interfaz con Playwright a 360 × 640 y 412 × 860, sin desbordes y sin errores de consola.
- **Dos ediciones con el mismo código**, si el autor lo aprueba:
  - **Original**, la idea tal cual;
  - **una segunda edición** con tus mejoras propuestas, otra firma y otro paquete Android.
- **Créditos:** «Un juego de OneZero por Infinite Tree». Ningún nombre de IA en lo que ve el jugador.
- **Juegos parecidos:** se toman solo mecánicas. Ningún nombre, arte ni texto de ellos (cuentacuentos con
  cartas o dados, juegos de improvisación).
- **Ramas:** nadie sube directo a `main`. Rama, PR y pruebas en verde.

### 5. Proyección (hacia dónde va)

**Fases:**

| Fase | Qué | Cómo se sabe que está lista |
|---|---|---|
| **F1 · 1.0 jugable** | Los 5 modos pulidos, el contexto del grupo (papelito o en voz alta), reloj de 5 a 90 s, voto con desempate, deshacer el último voto, «la historia va así» para compartir como texto | El bot juega 500 partidas por modo sin errores; 3 grupos reales terminan una partida sin explicación |
| **F2 · Cartas especiales** | Giro inesperado, Flashback, Narrador mentiroso y Comodín (eliges tu carta) | Se pueden apagar una por una; la simulación muestra que no alargan la partida más de un 20 % |
| **F3 · Mazos temáticos** | Colombia, terror, ciencia ficción, escuela, familia, cada uno con 50 cartas y 100 propósitos | Cada mazo pasa la revisión «para todo público» |
| **F4 · Multijugador local** | Una pantalla por jugador por LAN o Bluetooth, con el motor de red de Nexus Caos (`src/red.js`) | Prueba con 2 celulares reales anotada |
| **F5 · Juez asistido (opcional)** | Una ayuda que dice si la historia mencionó las cartas, a partir del texto que el grupo escribe o dicta. El grupo siempre decide | Apagado por defecto y sin enviar nada a internet sin permiso explícito |
| **F6 · Caja física** | 50 cartas, 100 papelitos y 2 relojes de arena (10 s y 60 s), en una caja como la de Nexus Caos | Cotización de 2 imprentas; reglamento de 1 página que se entiende sin el autor |

**Mercado y lanzamiento** (mismo plan que Nexus Caos, `docs/historia/MERCADO-Y-LANZAMIENTO.md`):
- **Su nicho:** juegos de fiesta y de aula.
  - Docentes de lenguaje (narrativa, coherencia, oralidad), talleres de escritura, familias y amigos.
  - Es **muy compartible**: el final de cada partida produce «la historia más loca de la noche».
- **Lanzamiento:**
  1. La web gratis.
  2. Videos cortos de grupos jugando el modo Rápido: el reloj de 5 s es el gancho.
  3. Kit para docentes (PDF imprimible).
  4. APK y Google Play.
  5. Precompra de la caja física.
  6. Mazos temáticos de pago (de 1 a 2 USD).
- **Derechos:**
  - registro en la DNDA del reglamento, del texto de las cartas y del software;
  - la marca en la SIC (clases 9, 28 y 41) cuando haya nombre final;
  - copia las plantillas de `docs/legal/` de Nexus Caos.
  - Las reglas por sí solas no se patentan. Se protegen la expresión (textos, arte, software) y la marca.

### 6. Al terminar cada sesión (el relevo)
- `docs/BITACORA.md`: qué hiciste, cómo lo probaste y qué falta.
- `docs/RELEVO.md`: el estado, las llaves (solo las huellas), los comandos y lo pendiente en orden.
- Un informe al autor de 5 a 10 líneas: qué hiciste, los enlaces que abren, las APK con su SHA‑256 y las preguntas
  que siguen abiertas.
