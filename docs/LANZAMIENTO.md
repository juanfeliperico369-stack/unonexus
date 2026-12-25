# Nexus Caos · Plan de lanzamiento por etapas

*Versión 3.2.0 · 25 de diciembre de 2026. Quién hace qué: 👤 tú · 🤖 la IA. Cada etapa empieza cuando la anterior cumple su señal, no por fecha.*

## Lo esencial

1. Primero la página oficial y las descargas, que ya están listas.
2. Al mismo tiempo, la prueba cerrada de Google Play: es lo que más tarda. El plan para conseguir a las doce personas está en `docs/COMUNIDAD.md`.
3. Luego Steam, con la página abierta dos o tres meses antes.
4. Epic, Microsoft y iPhone cuando ya haya gente jugando.

**Dos cosas cambian tu plan original:**

- **Amazon ya no tiene tienda para celulares ni para Windows.** Cerró la de Android el 20 de agosto de 2025 y la de Windows en marzo de ese año. Hoy solo sirve para tabletas Fire y Fire TV. La dejé de última y opcional.
- **Google va a exigir que quien haga una APK verifique su identidad, también por fuera de Play.** Empezó en septiembre de 2026 en Brasil, Indonesia, Singapur y Tailandia, y anunció el resto del mundo para 2027. Hay que registrarte para que la descarga directa siga funcionando.

## Etapa 0 · Antes de anunciar (2 a 4 semanas)

| Qué | Quién |
|---|---|
| Leer la historia y los diseños, y decir qué cambiar | 👤 |
| Probar en 3 o 4 celulares reales: Bluetooth, Wi‑Fi, código QR y sonido | 👤 |
| Probar en un Windows, un Mac y un Linux de verdad | 👤 |
| Registrar el juego, la historia y el arte en la DNDA (gratis, en línea) | 👤 |
| Radicar la marca «Nexus Caos» en la SIC, clases 9, 28 y 41 | 👤 |
| Guardar las llaves de firma como secretos de GitHub y crear la versión `v3.2.0` | 👤 |
| Que una persona nativa revise inglés, y ojalá chino, ruso y japonés | 👤 |
| Arreglar lo que salga de las pruebas | 🤖 |

**Señal para seguir:** cuatro de cada cinco personas terminan una partida sin que les expliques nada.

## Etapa 1 · Página oficial y comunidad (meses 1 y 2)

- La página, la APK y las descargas de Windows, Mac y Linux, gratis.
- Subirlo también a itch.io, que no cobra por publicar.
- Un enlace para donar (Ko‑fi, PayPal o Mercado Pago). Se pone en `src/config.js` y el botón aparece solo.
- El plan de `docs/COMUNIDAD.md`: tres videos cortos por semana y el Reto del día.

**Señal:** 1.000 jugadores y 100 personas en la comunidad.

## Etapa 2 · Google Play (meses 2 a 4)

| Qué | Quién |
|---|---|
| Cuenta de desarrollador (25 USD, una vez) y verificación de identidad | 👤 |
| Prueba cerrada: [12 personas inscritas durante 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465), si la cuenta es personal. Paso a paso en `docs/COMUNIDAD.md` | 👤 |
| Si Infinite Tree ya es una empresa registrada: abrir la cuenta como organización, que no pide la prueba. Necesita un número D‑U‑N‑S | 👤 |
| Cuenta de AdMob y de pagos, y crear los productos de la tabla de abajo | 👤 |
| Paquete AAB con anuncios y compras conectados | 🤖 ✅ hecho, con anuncios de prueba |
| Ficha en 10 idiomas, capturas y videos (🤖 ✅ listos) | 🤖 prepara, 👤 sube |

**Decisión tuya:** declarar el juego para mayores de 13 años, o también para niños. Mi recomendación es **13 en adelante**: con niños, solo se permiten redes de anuncios certificadas y se gana menos.

**Señal:** 4,3 de calificación y 30 % de regreso al día siguiente.

## Etapa 3 · Steam (página en el mes 3 o 4, venta en el mes 6)

- Abrir la página «Próximamente» apenas haya video. Cuesta 100 USD.
- Presentarlo a un Steam Next Fest con una demo: Clásico, Sin Caos, la primera temporada y las tres primeras regiones de la campaña.
- Salir con 10 % de descuento la primera semana.

**Señal:** 2.000 personas en la lista de deseos. Si hay menos, se aplaza un mes.

## Etapa 4 · Epic, Microsoft y iPhone (meses 8 y 9)

- **Epic Games:** 100 USD por juego, que se recuperan con las ventas. No cobra comisión hasta el primer millón al año.
- **Microsoft Store:** el mismo programa de Windows, empaquetado para la tienda.
- **iPhone:** 99 USD al año y una Mac para armar la app. Mientras tanto se instala desde Safari, en Compartir → Añadir a pantalla de inicio.

## Etapa 5 · Crecer (mes 10 en adelante)

- La caja de cartas físicas en preventa, si la comunidad la pide.
- Una temporada nueva o un modo cada tres o cuatro meses.
- Amazon solo si alguien lo pide para tabletas Fire.

## Qué versión va a cada lugar

| Lugar | Versión | Comando |
|---|---|---|
| Página oficial, itch.io y descargas directas | Normal, gratis | `bash tools/escritorio.sh && bash tools/paquete.sh` |
| Google Play | Normal, con anuncios y compras | `bash tools/aab.sh` (pasos en `docs/PLAY.md`) |
| App Store | Normal, con anuncios y compras | `node tools/build.js --canal=ios` (falta la app) |
| Steam, Epic, Microsoft | Completa, sin anuncios | `bash tools/escritorio.sh pago` |
| Amazon (tabletas Fire) | Completa, sin anuncios | `NEXUS_CANAL=pago bash tools/apk.sh` |

**Steam, Epic y Microsoft:** desde la 3.1.0 el programa de escritorio abre el juego en su propia ventana, sin navegador. En Linux y Steam Deck hace falta WebKitGTK; si no está, usa el navegador. La capa de Steam (Mayús + Tab) está sin probar: hay que verla dentro de Steam.

## Productos para las tiendas

| Código | Qué es | Precio |
|---|---|---|
| `completo` | Todo abierto y sin anuncios. Se compra una vez y se puede restaurar | 3 USD |
| `donar_1`, `donar_3`, `donar_5`, `donar_10` | Donación. No cambia el juego | 1, 3, 5 y 10 USD |
| `item_1` a `item_100` | Cosmético suelto. El número es el nivel en que se gana jugando | 0,49 o 0,99 USD |

## Texto corto para las fichas

> **Nexus Caos.** Fuego, agua, tierra y aire en una mesa. Dos cartas que nadie puso ahí. Vence a la carta de arriba, quédate sin mano y cuídate del Caos. Seis modos, una historia que cambia con tus decisiones, una campaña de cien niveles y cien cosas por ganar jugando. De 2 a 12 personas, sin internet.

## Riesgos

| Riesgo | Qué hacer |
|---|---|
| Que lo comparen con otros juegos de cartas famosos | Mostrar siempre el sol negro, los guardianes y la Caos. Nunca decir «es como…» en la publicidad |
| Que las traducciones suenen raras | Revisión de una persona nativa antes de pagar promoción en ese idioma |
| Que un celular viejo vaya lento | Probar en uno de gama baja en la etapa 0. En Ajustes ya hay opción para quitar movimiento |
| Perder las llaves de firma | Subirlas como secretos y guardar una copia fuera de internet |

## Fuentes

- Cierre de la tienda de Amazon: [aviso oficial](https://developer.amazon.com/apps-and-games/blogs/2025/02/upcoming-changes-to-amazon-appstore-for-android-devices-and-coins-program) y [TechCrunch](https://techcrunch.com/2025/02/20/amazon-is-shutting-down-its-app-store-on-android/).
- Verificación de quien hace apps: [guía de Android](https://developer.android.com/developer-verification/guides).
- Costo y comisión de Epic: [página de distribución](https://store.epicgames.com/en-US/distribution).
- La prueba cerrada de 12 personas y 14 días: [ayuda de Play Console](https://support.google.com/googleplay/android-developer/answer/14151465).
