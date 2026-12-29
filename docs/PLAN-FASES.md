# NEXUS CAOS · Plan por fases (flexible)
Estados: ✅ Completado · 🔄 En proceso · ⏳ No completado · 💡 Idea · 👤 Le toca al titular. Las reglas de trabajo
están en `docs/REGLAS-DE-TRABAJO.md`.

## F1 · Estabilizar (20‑dic‑2026)

| Pedido | Estado |
|---|---|
| 2.2.0: ventanas fijas, `salir()` limpio, carta inicial robusta, accesibilidad, IA sin JSON | ✅ |
| CI de pruebas y CI de publicación firmada con secretos | ✅ (escritas; falta verlas correr en *Actions*) |
| APK 2.2.0 Original y Eclipse con llaves nuevas, más las sumas y las firmas | ✅ (en `gh-pages/descargas/`) |
| Web en GitHub Pages | ✅ 2.4.0 en vivo; `.github/workflows/pages.yml` la reconstruye al unir a `main` |
| Etiqueta y Release `v2.2.0` | 👤 Las sesiones de IA no pueden crearlas (pasos en `RELEVO.md`) |
| Llaves como secretos y ajustes de seguridad de GitHub | 👤 (`SECURITY.md`) |
| HILVANA movido a su repositorio (Trivia-H) | ✅ |
| Skills compartidas e instrucciones por IA (`docs/SKILLS.md`, `docs/SKILLS-IA.md`, `skills-externas.json`) | ✅ (PR #8 integrado en la 2.4.1) |
| 2.4.1 · Estabilizar: relevo en un solo estado, deshacer en el Anotador que también saca el juego de la liga | ✅ |
| PR #10 de Dependabot (`actions/checkout` 7.0.1), en verde | 👤 Unirlo |

## F2 · Profesional y propio (siguiente)

| Pedido | Estado |
|---|---|
| Arte original de cartas más rico: una textura por elemento, el aura y las marcas de a quién vence; la animación nueva de la Caos (vórtice) | ✅ 2.5.0 |
| Música corta original por elemento (sintetizada, sin archivos) | ✅ 2.4.0 |
| Liga entre amigos (temporada con tabla, también con el Anotador) | ✅ 2.3.0 |
| Política de privacidad (`/privacidad.html`) y Dependabot | ✅ 2.3.0 |
| APK oficiales: la 2.5.0 está firmada con las llaves de la 2.2.0 (las del titular) y está en `/descargas/` | ✅ 2.5.0 (la Release, 👤) |
| Inglés y portugués (portada y Ajustes, `?lang=`) | ✅ 2.6.0 |
| Prueba con el autor en celulares reales: APK, Bluetooth, QR y LAN | 👤 |

## F3 · Producto

| Pedido | Estado |
|---|---|
| AAB para Play Store (Capacitor y Gradle) con la llave Original | ⏳ |
| Prueba en mesa con cartas impresas y la preventa de la caja | 👤 |
| Registros DNDA y SIC | 👤 |

## F4 · 3.0 «El juego completo» (24 y 25‑dic‑2026)

| Pedido | Estado |
|---|---|
| Clásico: 25 cartas por elemento y 2 Caos, ritmo real de mesa | ✅ |
| Modo Sin Caos | ✅ |
| Gráficos vectoriales, novela gráfica, logotipo, rueda de modos, vertical y horizontal | ✅ |
| Cada modo como un lugar de inmersión | ✅ |
| Historia interactiva con mitos, ciencia y Wu Xing | ✅ (el titular la lee: `docs/HISTORIA.md`) |
| Combos Ataque, la expansión de ocho elementos | ✅ |
| Campaña de 100 niveles sobre Combos Ataque | ✅ |
| Modelo gratis: niveles, 100 objetos, tienda, donación, un anuncio por nivel | ✅ en el juego · ⏳ conectar AdMob y el cobro de cada tienda |
| Diez idiomas | ✅ · 👤 revisión de personas nativas |
| Música nueva | ✅ · 👤 oírla |
| APK, web, Windows, Mac y Linux | ✅ · 👤 probarlos en equipos reales |
| Negocio, lanzamiento, comunidad, historia y diseños | ✅ |

## F5 · A las tiendas

| Pedido | Estado |
|---|---|
| Registros DNDA y SIC, cuentas de tiendas, enlace de donación | 👤 |
| AAB para Google Play con anuncios y compras (`docs/PLAY.md`) | ✅ construido y firmado, con anuncios de prueba · 👤 probarlo en la prueba interna y pasar los códigos de AdMob |
| Ficha de Google Play en diez idiomas: textos, capturas y portada (`tools/ficha.js`) | ✅ · 👤 que una persona nativa lea cada idioma |
| Mesa e inicio sin textos encimados en celulares bajitos, tabletas y portátiles (3.0.1) | ✅ |
| Diseño propio: grabado en linóleo, tipografías nuevas y la mesa en frases (3.1.0) | ✅ |
| Ventana propia en Windows, Mac y Linux (3.1.0), probada en equipos de GitHub (`.github/workflows/escritorio.yml`) | ✅ · 👤 abrirla en tu computador |
| Arrastrar, tirar y acomodar cartas; pantalla completa con botones o gestos; mitad de procesador (3.2.0) | ✅ |
| Plan para conseguir a los 12 probadores, con afiches (`tools/convocatoria.js`) y enlace en el juego | ✅ · 👤 crear los grupos y publicar |
| APK completa para Amazon | ✅ |
| Prompt para la auditoría independiente (`docs/PROMPT-AUDITORIA.md`) | ✅ · 👤 pasárselo a la otra IA |
| Mudanza a un repositorio privado (`docs/MUDANZA.md`) | ⏳ 👤 empieza el titular |
| Plan de negocios y simulación definitivos | ✅ 4.0.0 |
| Primeros seis videos verticales (`tools/videos.js`) | ✅ · 👤 publicarlos |
| App de iPhone (necesita una Mac y la cuenta de Apple, 99 USD al año) | ⏳ |

## F6 · 4.0 «Luz propia» (26 al 29‑dic‑2026)

| Pedido | Estado |
|---|---|
| Las técnicas de luz y render, sin perder el arte (lista en `docs/versiones/v4.0.0.md`) | ✅ · 👤 verla en celulares reales |
| Auditoría: «Jugar» directo y primera partida guiada | ✅ |
| Auditoría: más decisión por turno | ✅ «Dobles», opcional. El titular decidió dejarla apagada (29‑dic) |
| Auditoría: rivales sin trabar la pantalla, Wi‑Fi paciente, aviso de memoria llena, atrás de Android | ✅ |
| Auditoría: Códice y textos corregidos en diez idiomas | ✅ · 👤 lectura de personas nativas |
| Auditoría: ícono, videos y ficha | ✅ |
| Auditoría: interfaz en archivos por tema, documentos al día y uno por tema | ✅ |
| Auditoría: plan de negocios prudente, por pasos | ✅ |
| Baraja para imprimir, con reglas, puntos y hoja de notas (`tools/baraja.js`) | ✅ |
| Auditoría: jugar con cinco grupos y con doce personas | 👤 |
| Aclarar si hubo coautoría antes de registrar | 👤 |
| Mudanza al repositorio privado (`docs/MUDANZA.md`) | 👤 empieza el titular |

## Al final (cuando todo esté por quedar completo)
- La auditoría y la prueba completa de documentos, HTML, APK y enlaces. ✅ (4.0.0, 29‑dic) · 👤 falta en equipos reales
- Después, la publicación, que es un punto aparte.
