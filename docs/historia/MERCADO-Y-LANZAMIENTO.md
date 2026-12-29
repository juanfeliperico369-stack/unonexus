# NEXUS CAOS — Mercado, futuro y plan de lanzamiento

> **Historia.** Desde la 3.0 mandan [`NEGOCIO.md`](../NEGOCIO.md), [`LANZAMIENTO.md`](../LANZAMIENTO.md) y [`COMUNIDAD.md`](../COMUNIDAD.md). Aquí queda el estudio de mercado de la 2.x.
*Investigación de escritorio y simulación propia (diciembre de 2026). Los números de mercado son **estimaciones**
para decidir estrategia; verifica tarifas y políticas vigentes de cada tienda antes de lanzar.*

## 1. Dónde compite Nexus Caos
| Referente | Qué enseña | Cómo se diferencia Nexus Caos |
|---|---|---|
| UNO (Mattel) | Juego de descarte universal; la app vive de partidas rápidas, temporadas y eventos | Identidad elemental y cósmica, reglas más cortas, juego sin cuentas y sin internet |
| Exploding Kittens | Juego de cartas de azar con humor; nació físico y se volvió app y franquicia | Mismo camino: cartas físicas + app compañera |
| Love Letter / Sushi Go | Pocas cartas, partidas de minutos, fácil de enseñar | 50 cartas, de 2 a 12 jugadores (muy pocos juegos aguantan 12) |
| Piedra, papel o tijera | Se entiende sin explicar | Profundidad extra: dominancias asimétricas, robar 1 o 2, Caos, modos |

**Ventajas reales**: se entiende en segundos; de 2 a 12 jugadores; funciona sin internet (LAN, Bluetooth, pasar el
celular); cero costo de servidores; un solo archivo de unos 400 KB (va bien en celulares modestos y en Latinoamérica).
**Riesgos**: muy dependiente de la suerte (es el enganche, pero cansa jugando solo contra bots), arte aún sencillo
frente a juegos con estudio, y el mercado de cartas casuales está dominado por marcas grandes.

## 2. Cómo debería evolucionar (próximos 12–24 meses)
1. **Jugar en grupo es el centro**: pulir LAN y Bluetooth en celulares reales; salas por código corto; en el futuro,
   multijugador en línea con un servidor pequeño (solo cuando haya comunidad).
2. **Arte**: contratar o colaborar con un ilustrador para cartas animadas y versiones de colección (las gamas
   media y alta del documento), sin perder el diseño original.
3. **Contenido que se renueva**: reto del día (ya está), temporadas mensuales con un elemento destacado, logros
   nuevos y torneos entre amigos.
4. **Edición Eclipse como laboratorio**: probar reglas nuevas (como la Caos de remate) con jugadores reales y
   pasar a la edición Original solo lo que el creador apruebe.
5. **Producto físico**: la app como anotador y tutorial del mazo físico; un código QR en la caja que abre la web.
6. **Accesibilidad e idiomas**: inglés y portugués; modo de alto contraste; textos más grandes.

## 3. Simulación de 12 meses (`node tools/simular-lanzamiento.js`)
Monte Carlo de 3.000 corridas por escenario. Supuestos (rangos): usuarios nuevos orgánicos al mes, factor de
difusión por WhatsApp (reto del día), retención a 30 días del 2–8 %, eCPM de anuncios intersticiales de 0,8 a
4,5 USD (Latinoamérica más bajo que EE. UU.), 3 anuncios por jugador al día con 80 % de relleno, compra de la
edición de pago del 0,3–2 % de los nuevos usuarios a 2,99 USD (comisión de tienda del 15 %), ventas en Steam con
precio regional (comisión del 30 %) y efecto de creadores de contenido.

| Escenario | Usuarios en 12 meses (P10 / P50 / P90) | Jugadores diarios en el mes 12 (P50) | Ingresos totales 12 meses USD (P10 / P50 / P90) |
|---|---|---|---|
| Pesimista (sin promoción) | 5.190 / 8.211 / 11.096 | 123 | 734 / 1.207 / 1.675 |
| Base (lanzamiento ordenado) | 32.706 / 51.910 / 71.146 | 974 | 6.274 / 9.196 / 12.129 |
| Optimista (viral + creadores) | 172.836 / 266.055 / 362.345 | 6.154 | 44.333 / 64.541 / 83.734 |

Desglose del escenario base (P50): anuncios ≈ 1.558 USD, edición de pago ≈ 1.130 USD y Steam ≈ 6.350 USD.
**Lecturas clave**:
- En los escenarios base y pesimista, **Steam (pago único) pesa más que los anuncios**: con pocos jugadores
  diarios, los anuncios rinden poco.
- Lo que más mueve los resultados es la **difusión** (reto del día compartible y creadores de contenido) y la
  **retención** (contenido que se renueva), no el precio.
- Las **cartas físicas** no están en la simulación y pueden ser la mayor fuente de ingresos si el juego gusta en
  grupo (margen por mazo mucho mayor que el de un anuncio).

## 4. Plan de lanzamiento escalonado
**Fase 0 — Preparar (mes 0)**
- Registrar derechos de autor (DNDA, gratis) y radicar la marca (SIC); ver `docs/legal/`.
- Probar la APK y el Bluetooth en 3 o 4 celulares reales; jugar 2 tardes con grupos y anotar qué emociona y qué aburre.
- Página oficial sencilla (la web actual + "comprar cartas" + "donar").

**Fase 1 — Web y comunidad (meses 1–2)**
- Compartir el enlace por WhatsApp (ya genera la vista previa con imagen) y el **reto del día** en grupos.
- Videos cortos (TikTok, Reels, Shorts): "¿Agua o Fuego? 10 segundos para decidir", remontadas, momentos Caos.
- Meta: 1.000 jugadores, retención a 7 días mayor del 10 % y opiniones de los primeros grupos.

**Fase 2 — Google Play (meses 2–4)**
- Cuenta de desarrollador (pago único de 25 USD), compilación AAB con Capacitor y Gradle, política de privacidad
  ("no recopilamos datos").
- Edición gratuita con anuncios solo entre partidas y edición de pago sin anuncios por 2,99 USD.
- Si se marca para niños, cumplir la **política de Familias** de Google (solo SDK de anuncios certificados).

**Fase 3 — PC (meses 4–8)**
- itch.io (gratis, sin costo de publicación) con web y descarga.
- **Steam**: tarifa de Steam Direct (100 USD por juego), página con tráiler y "Próximamente" 2–3 meses antes para
  juntar listas de deseos; precio de 2,99 USD con precios regionales. Festivales de demos (Steam Next Fest).

**Fase 4 — iOS y físico (meses 6–12)**
- App Store (cuenta de 99 USD al año y una Mac) o PWA mientras tanto.
- Preventa de cartas físicas (gama baja accesible, gama alta de coleccionista) con un código QR a la app.

## 5. Indicadores a seguir (sin recopilar datos personales)
Descargas e instalaciones (consolas de las tiendas), calificaciones, listas de deseos en Steam, resultados del reto
compartidos y ventas. Si algún día se agregan analíticas, que sean opcionales, anónimas y declaradas.

## 6. Recomendación final
Lanzar primero donde **el grupo** juega (web + WhatsApp + cartas físicas), medir con amigos y creadores, y llegar a
Steam con un tráiler que muestre el momento Caos. El juego tiene identidad propia; su crecimiento depende más de
la difusión y del producto físico que de los anuncios.

## 7. Revisión del 19‑dic‑2026 (Claude, relevo)
**Lo que cambió desde la 2.1.0:**
- Ya hay versiones descargables y verificables en la página `/descargas/`, con su SHA‑256 y su firma. Antes no
  había ninguna. Sin eso no se puede anunciar nada.
- La CI prueba cada cambio y firma con secretos. El riesgo de perder otra vez las llaves queda cerrado si el
  titular las sube como secretos.

**Los próximos 90 días, en orden** (todo es barato o gratis):
1. **Semana 1 · Prueba en mesa:**
   - 5 grupos de 3 a 6 personas, con el celular y con las cartas impresas en casa;
   - métrica: 4 de 5 terminan una partida sin ayuda (lo pidió la sección del 17‑dic).
2. **Semanas 2 a 4 · Lanzamiento silencioso:**
   - itch.io gratis (web y APK) y un grupo de WhatsApp de jugadores;
   - el «Reto del día» compartible es el motor de boca a boca.
3. **Mes 2 · Google Play:**
   - cuenta de 25 USD, AAB con la misma llave, política de privacidad («no recogemos datos»);
   - decidir si se declara para niños, porque cambia los anuncios.
4. **Mes 2 · Contenido corto:**
   - 3 videos verticales por semana: «la Caos me salvó», «rey de reyes con 12», la Eclipse contra la Original;
   - el gancho es la frase «piedra, papel o tijera a nivel elemental y cósmico».
5. **Mes 3 · Producto físico:**
   - preventa de 50 a 100 cajas de gama baja con un QR que abre la web;
   - solo se imprime si la preventa cubre el mínimo del impresor.
6. **Mes 3 · Familia de juegos:**
   - HILVANA (Cartas para Historias) se lanza como el juego hermano;
   - venta cruzada en la caja, la web y las redes;
   - un público, el de docentes y familias, que también lleva a Nexus Caos.

**Lo que no hacer todavía:** el multijugador en línea (servidor y costos), Steam (100 USD) e iOS nativo (99 USD al
año). Se hacen cuando el reto diario tenga uso constante.

## 8. Revisión del 19‑dic‑2026, tarde (Claude, relevo · 2.3.0 «Liga»)
**Lo que se movió del plan:**
- **«Torneos entre amigos»** (§ 2, punto 3) ya está: es la **Liga**. Es la pieza que faltaba para la retención en
  grupo. El Reto del día trae a cada jugador una vez al día. La Liga trae **al grupo** cada semana, y además une
  la app con las **cartas físicas**, porque el Anotador suma a la misma tabla.
- **La política de privacidad** del paso 3 de los 90 días ya existe: `/privacidad.html` en la web. Dice «no
  recogemos datos», como pide la ficha de Google Play.

**Lo que conviene cambiar o mejorar después, por impacto:**
1. **Inglés y portugués**, antes de itch.io y Steam. Los textos están en `ui.js` y `extras.js`; hace falta
   juntarlos en una tabla de idioma.
2. **El AAB para Play.** Capacitor y Gradle con la llave Original. Es la única pieza técnica que falta para la
   tienda.
3. **Temporadas oficiales mensuales.** Un elemento destacado cada mes, con un logro de temporada y la semilla del
   Reto. Se hace sin servidor.
4. **El momento Caos como clip.** Una repetición de 5 s, lista para compartir, al ganar con una Caos. Es el video
   corto que vende el juego.
5. **Un arte de gama media** con un ilustrador, sin perder el diseño original.

**Cómo competirá:** el juego no le gana a las marcas grandes en presupuesto. Le gana en tres cosas: funciona sin
internet ni cuentas, aguanta de 2 a 12 jugadores y se juega igual con el celular que con las cartas físicas (el
Anotador y la Liga). El mensaje del lanzamiento es «tu grupo, tu liga, sin internet».
