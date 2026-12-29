# NEXUS CAOS · Reporte del estado del proyecto (24‑dic‑2026, versión 2.6.0)

> **Historia.** Desde la 3.0 mandan [`NEGOCIO.md`](../NEGOCIO.md), [`LANZAMIENTO.md`](../LANZAMIENTO.md) y [`COMUNIDAD.md`](../COMUNIDAD.md). Aquí queda el estudio de mercado de la 2.x.
*Para el titular. Junta en un solo lugar lo que se hizo, dónde estamos, qué falta, lo que hay que mejorar, cuánto vale
el proyecto, el plan de lanzamiento con la simulación de ganancias y los pasos que siguen. Las cifras de dinero son
estimaciones para decidir, no promesas. Los dólares se pasan a pesos a 4.000 COP por USD, solo como referencia.*

## 1. En una frase
El juego está **completo, estable y publicado en la web**. Tiene APK firmadas y tres idiomas. **No está listo para
venderse en tiendas**, por cuatro cosas:
- nadie lo ha probado en celulares reales ni en mesa con grupos;
- falta el paquete para Google Play (AAB);
- todavía no tiene una forma de cobrar;
- los registros legales están sin hacer.

Lo técnico va en un **80 %** del camino a la tienda. Lo que falta es más de pruebas, decisiones y trámites que de
código.

## 2. En qué fase estamos

| Fase | Qué es | Estado |
|---|---|---|
| F1 · Estabilizar | Errores arreglados, pruebas automáticas, llaves de firma, web publicada | ✅ Completa (quedan 2 pasos tuyos de GitHub) |
| **F2 · Profesional y propio** | Arte rico, animación de la Caos, música por elemento, Liga, privacidad, inglés y portugués | **✅ Casi completa**: falta tu prueba en celulares reales |
| F3 · Producto | AAB para Play, cobro, prueba en mesa con cartas impresas, registros DNDA y SIC | ⏳ Sin empezar: **es la siguiente** |
| Final | Auditoría completa y, aparte, la publicación en tiendas | ⏳ |

**Lo que el juego tiene hoy** (2.6.0, web y APK):
- **Modos:** Clásico (el tuyo), Familiar, Combos y Solitario. Juega de 2 a 12 personas, con bots de 3 niveles.
- **Formas de jugar juntos:** pasar el celular, LAN por Wi‑Fi sin internet (con código o QR) y Bluetooth en la APK.
- **Para volver cada día:** el Reto del día que se comparte por WhatsApp, 16 logros y la Liga de amigos por
  temporadas.
- **Puente con el juego físico:** el Anotador, que lleva el puntaje de las cartas físicas y suma a la Liga.
- **Dos ediciones:** la Original (tus reglas) y la Eclipse (la Caos como remate).
- **Arte, sonido e idiomas:** arte vectorial propio, la animación de la Caos, música sintetizada por elemento y
  tres idiomas.
- **Privacidad:** no recoge datos, no tiene cuentas ni publicidad y funciona sin internet.
- **Calidad:** pruebas automáticas de reglas (más de 400 partidas simuladas), interfaz, red, Bluetooth, seguridad e
  idiomas. Todas pasan.

**Lo que hay escrito:**
- la biblia del juego, la guía técnica y el relevo;
- el plan por fases y la bitácora;
- los documentos de propiedad intelectual: el registro y el reclamo de derechos;
- el estudio de mercado.

## 3. Lo que falta para lanzar (en orden)

| # | Qué | Quién | Tiempo | Por qué importa |
|---|---|---|---|---|
| 1 | Crear la Release `v2.6.0`, subir las llaves como secretos de GitHub y unir el PR #10 | 👤 Tú | 1 hora | Respaldo de las llaves y prueba de autoría |
| 2 | **Probar la APK en 3 o 4 celulares reales:** Bluetooth, QR, LAN y la pantalla en celulares baratos | 👤 Tú + IA arregla | 1 semana | Nunca se ha probado fuera del computador |
| 3 | **Prueba en mesa:** 5 grupos, con el celular y con las cartas impresas en casa, sin explicarles | 👤 Tú | 2 semanas | Saber si engancha; la meta es que 4 de 5 terminen sin ayuda |
| 4 | **Decidir cómo se cobra** (ver § 6) | 👤 Tú decides, IA lo hace | 1–3 días | Hoy la app no cobra nada: no hay anuncios ni compra |
| 5 | **AAB para Google Play** con la llave Original | IA | 2–4 días | La tienda exige AAB, no APK |
| 6 | **Ficha de Play en 3 idiomas:** capturas, tráiler de 30 s, formulario de datos, clasificación de edad | IA prepara, tú subes | 1 semana | Sin esto no se publica |
| 7 | Registrar en la **DNDA** el juego, el reglamento y el arte | 👤 Tú | 1 día (gratis, en línea) | Prueba legal de autoría |
| 8 | Radicar la **marca «Nexus Caos» en la SIC** (clases 9 y 28) | 👤 Tú | 1 día radicar, unos 6 meses en salir | Que nadie te quite el nombre en tiendas |
| 9 | **Cartas físicas:** archivos para imprenta (50 cartas, caja y reglamento), cotizar y abrir la preventa | IA prepara archivos, tú cotizas | 2–3 semanas | En la simulación es la mayor fuente de ingresos |
| 10 | La auditoría final de todo, y después publicar | IA | 2–3 días | Lo pide tu regla de trabajo |

**Cuánto falta:** con dedicación normal, son **4 a 6 semanas** hasta un producto preciso y listo para Google Play y
para la preventa de cajas. La parte de IA son 2 semanas. El resto son pruebas y trámites tuyos, y lo que más
demora son las pruebas con personas.

## 4. Lo que hay que mejorar (con honestidad)

**Débil hoy:**
1. **Nadie de afuera lo ha jugado.** No sabemos si engancha. Es el riesgo número uno, y se resuelve con los pasos 2 y
   3.
2. **Jugar solo contra bots cansa.** La suerte es el gancho en grupo, pero sola se siente repetitiva. Las ayudas son
   el Reto del día, los logros y las temporadas (punto 3 de abajo).
3. **No cobra.** Sin el paso 4 la app no genera dinero.
4. **El arte es propio y limpio, pero sencillo** al lado de juegos de estudio. Para tienda alcanza; para la caja de
   coleccionista conviene un ilustrador.
5. **No hay forma de medir:** no hay analítica, por decisión de privacidad. Se medirá con las consolas de las
   tiendas y con las ventas.
6. La página de privacidad está solo en español.

**Mejoras que más rinden, por impacto:**
1. **El clip del momento Caos:** al ganar con una Caos, una repetición de 5 segundos lista para compartir. Es la
   publicidad gratis del juego.
2. **Un tutorial jugado:** la primera partida guiada, mano a mano.
3. **Temporadas mensuales** sin servidor: un elemento destacado, un logro de temporada y un reto especial.
4. **Modo de alto contraste y letra grande.**
5. **El arte de gama media con un ilustrador,** para la caja física y las cartas animadas.
6. **Más adelante, cuando haya comunidad:** multijugador en línea (cuesta servidor), iPhone nativo y Steam.

## 5. Cuánto vale el proyecto hoy

Hay tres formas de medirlo, y dan números muy distintos:

| Forma de medirlo | Valor | Qué significa |
|---|---|---|
| **Lo que costaría rehacerlo** (costo de reposición) | **9.000 a 22.000 USD** con programadores de Colombia (36 a 88 millones COP); **24.000 a 63.000 USD** a tarifas internacionales | Unas 600 a 900 horas de trabajo. Incluye el motor de reglas y los bots, la LAN, el Bluetooth nativo, el arte, la música, tres idiomas, las APK firmadas, las pruebas y la documentación legal. No incluye el diseño del juego, que es tuyo |
| **Lo que alguien pagaría hoy** (valor de mercado sin lanzar) | **1.000 a 8.000 USD** (4 a 32 millones COP) | Un juego sin usuarios ni ventas se vende barato, aunque esté bien hecho. No conviene venderlo ahora |
| **Lo que valdría lanzado** (por lo que gana) | Base: **25.000 a 40.000 USD**. Optimista: **250.000 a 400.000 USD** o más, con la marca y el producto físico | Los juegos pequeños se venden por unas 2 a 3 veces su ganancia de un año, que sale de la simulación del § 6 |

**Lectura:** hoy el valor está en el **costo de reposición** y en **tu propiedad intelectual** (el juego, el
reglamento, el arte y el nombre). Ese valor solo se vuelve dinero si se lanza y se demuestra que la gente juega. Por
eso los registros de la DNDA y la SIC van antes de mostrarlo mucho.

## 6. Plan de lanzamiento y simulación de ganancias

### 6.1 Cómo cobrar (decisión tuya; mi recomendación primero)
1. **Recomendado: dos fichas en Play.** «Nexus Caos» gratis, con un anuncio solo entre partidas, y «Nexus Caos
   Completo» de pago único, a 2,99 USD (unos 12.000 COP), sin anuncios y con la edición Eclipse.
   - El código ya separa las ediciones (`--edicion=pago`).
   - Para los anuncios hay que integrar AdMob en el envoltorio de Android.
2. Una sola app de pago (2,99 USD). Es lo más simple, pero tiene menos descargas.
3. Gratis del todo, para vender la caja física. La app es la puerta y la caja es el negocio.

### 6.2 Plan por etapas (24 meses)

| Mes | Etapa | Qué se hace | Costo |
|---|---|---|---|
| 0 | Preparar | Pruebas en celulares y en mesa, registros DNDA y SIC, decisión de cobro | ~300–600 USD (SIC) |
| 1–2 | Web y comunidad | La web y el Reto del día por WhatsApp, itch.io gratis, 3 videos cortos por semana (el momento Caos, el rey de reyes con 12) | 0 |
| 2–3 | Google Play | AAB, la ficha en 3 idiomas, las dos versiones | 25 USD |
| 3 | Preventa física | 50–100 cajas con un QR a la app; solo se imprime si la preventa cubre el mínimo de la imprenta | Se paga con la preventa |
| 6 | PC | Steam (100 USD) con tráiler y lista de deseos; itch.io sigue | 100 USD |
| 6–12 | Crecer | Temporadas mensuales, creadores de contenido, tiendas de juegos de mesa | 100–300 USD/mes de promoción |
| 12–24 | Familia | HILVANA como juego hermano; iPhone y multijugador en línea solo si hay comunidad | Según resultados |

### 6.3 Simulación de ganancias a 24 meses (`node tools/simular-lanzamiento.js`)
Monte Carlo de 3.000 corridas por escenario. Cuenta los anuncios, la app de pago, PC (itch.io y Steam) y las cajas
físicas (11 USD cada una, con una ganancia de unos 4,75 USD por caja después de imprenta, pasarela y envío). Resta
los costos: tiendas, la SIC, la promoción, el dominio y la impresión. Las cajas impresas que no se venden cuentan
como gasto.

| Escenario | Jugadores en 24 meses | Jugadores diarios al mes 24 | Ingresos año 1 | Ingresos 24 meses | Costos 24 meses | **Ganancia neta 24 meses** |
|---|---|---|---|---|---|---|
| **Pesimista** (sin promoción) | ~11.400 | ~66 | ~1.600 USD | ~3.500 USD | ~1.600 USD | **~1.400 USD** (5,6 millones COP) |
| **Base** (este plan, ordenado) | ~73.000 | ~540 | ~12.600 USD | ~27.700 USD | ~11.300 USD | **~16.400 USD** (66 millones COP) |
| **Optimista** (un video pega y entran tiendas) | ~383.000 | ~3.600 | ~107.000 USD | ~240.000 USD | ~77.000 USD | **~163.000 USD** (650 millones COP) |

*Los valores son la mediana (P50). El rango de 10 % a 90 % de la ganancia neta es: pesimista 700–2.100 USD,
base 11.400–21.600 USD y optimista 121.000–205.000 USD.*

**De dónde viene el dinero en el escenario base:**

| Fuente | Ingresos | Parte del total |
|---|---|---|
| Cajas físicas (~2.200 cajas) | 18.400 USD | 66 % |
| PC | 5.100 USD | 18 % |
| Anuncios | 2.500 USD | 9 % |
| App de pago | 1.600 USD | 6 % |

**Lo que dice la simulación:**
- **El negocio está en el juego físico.** La app es la puerta de entrada y el puntaje de la Liga.
- Lo que más mueve el resultado es **la difusión y que la gente vuelva**, no el precio. Por eso importan el Reto
  del día, el clip de la Caos y las temporadas.
- En el escenario pesimista el proyecto apenas cubre sus costos, pero no pierde dinero, porque los gastos son
  muy bajos. El riesgo económico es pequeño.

## 7. Los pasos que siguen (desde hoy)
1. **Tú, esta semana:**
   - crear la Release `v2.6.0` y subir las llaves como secretos (los pasos están en `docs/RELEVO.md`);
   - instalar la APK en tu celular y en el de 2 o 3 personas;
   - probar una partida por Bluetooth y otra por Wi‑Fi;
   - contarme qué falla.
2. **Tú decides:** cómo se cobra (§ 6.1).
3. **Yo, en cuanto decidas:**
   - el AAB para Play y la integración del cobro;
   - la ficha de la tienda en 3 idiomas, con capturas y el tráiler;
   - el clip del momento Caos y el tutorial jugado.
4. **Tú, en paralelo:**
   - el registro en la DNDA, gratis y en línea;
   - radicar la marca en la SIC;
   - imprimir un mazo en casa y hacer las 5 pruebas en mesa.
5. **Yo:** los archivos de imprenta de las cartas y la caja, y la página de preventa.
6. **Al final:** la auditoría completa. Después, publicar en Play y abrir la preventa.

Con eso, en **4 a 6 semanas** Nexus Caos queda listo para lanzar: probado con personas, en Google Play, con una
forma de cobrar, registrado y con la caja física en preventa.
