# Nexus Caos · Negocio y simulación de ganancias

*Versión 3.0.0 · 25 de diciembre de 2026. Las cifras son estimaciones para decidir, no promesas. Los pesos van a 4.000 COP por dólar, solo como referencia.*

## Lo esencial

- **El juego no pierde plata aunque le vaya mal:** el peor caso cuesta unos 850 USD en dos años y recupera casi todo.
- **En el caso base deja unos 3.700 USD netos en 24 meses** (unos 15 millones de pesos). Si un video pega, unos 54.000 USD (218 millones).
- **La versión de computador es la que más paga:** cerca de la mitad del ingreso en el caso base.
- **Los anuncios rinden poco** porque hay uno por nivel. Es el precio de que el juego se sienta tranquilo, y conviene mantenerlo: quien se queda es quien compra y quien invita.

## Cómo gana dinero

| Fuente | Dónde | Cómo |
|---|---|---|
| Anuncio por nivel | Google Play y App Store | Uno al subir de nivel. Máximo 100 por persona en toda la vida del juego |
| Todo abierto | Google Play y App Store | 3 USD, una sola vez: los 100 objetos, las 10 temporadas y sin anuncios |
| Objetos sueltos | Google Play y App Store | 0,49 o 0,99 USD. Todos se consiguen también jugando |
| Versión completa | Steam, Epic Games, Microsoft Store | 3 USD, sin anuncios ni compras |
| Donaciones | Página oficial y dentro de la app | Opcionales. En las tiendas pasan por el cobro de la tienda, porque así lo exigen |

**En la página oficial no hay ingresos por anuncios.** Ahí sale una página de descanso del propio juego. Una red de anuncios web pediría cookies, consentimiento e internet, y rompería la promesa de no recoger datos. La página sirve para que la gente llegue; las tiendas, para cobrar.

## Cuánto tarda alguien en conseguirlo todo

Llegar al nivel 100 toma unas 1.100 partidas contando lo que dan los capítulos, unas 45 horas. Los primeros cinco niveles salen en las primeras 12 partidas, para que el juego premie desde el comienzo. La campaña de cien niveles aporta cerca del 30 % de esa experiencia, así que quien la juega llega antes. Los números están en `src/progreso.js`.

## Simulación a 24 meses

Son 2.000 corridas por escenario. Cada celda trae la mediana y, entre paréntesis, el rango en el que cae el 80 % de los casos.

| | Pesimista | Base | Optimista |
|---|---|---|---|
| Qué pasa | Sin promoción | Este plan, en orden | Un video pega |
| Jugadores | 15.700 | 93.000 | 502.000 |
| Anuncios por persona | 3,8 | 6,8 | 9,6 |
| Copias en computador | 350 | 2.600 | 19.200 |
| Ingresos del año 1 | 335 USD | 3.400 USD | 30.400 USD |
| **Ingresos en 24 meses** | **680 USD** (430–930) | **6.900 USD** (4.700–9.000) | **62.400 USD** (45.100–82.000) |
| Costos en 24 meses | 840 USD | 3.200 USD | 8.000 USD |
| **Queda** | **−170 USD** (−420 a 80) | **3.700 USD** (1.500–5.700) | **54.400 USD** (37.100–74.000) |

De dónde sale el dinero en 24 meses (medianas, en USD):

| Fuente | Pesimista | Base | Optimista |
|---|---|---|---|
| Computador | 510 | 3.800 | 28.200 |
| Anuncios | 60 | 1.200 | 16.500 |
| Todo abierto (celular) | 65 | 1.050 | 10.600 |
| Objetos sueltos | 25 | 420 | 4.300 |
| Donaciones | 10 | 150 | 1.600 |

Para repetirla: `node tools/simular-lanzamiento.js`.

### Qué supone

- **Calendario:** Google Play en el mes 3, Steam en el 6, Epic y Microsoft en el 8, iPhone en el 9.
- **Instalaciones nuevas en celular al mes:** 250 a 700, 1.500 a 4.000, u 8.000 a 20.000 según el escenario.
- **Los anuncios por persona salen de la curva real de niveles del juego.** La mayoría prueba y se va; unos pocos llegan muy lejos.
- **Pago por mil anuncios:** 1,2 a 2,5 USD, 2 a 4,5 y 3,5 a 8. En Latinoamérica se paga menos que en Estados Unidos.
- **Compra de «todo abierto»:** entre 0,2 % y 2,5 % de quienes instalan.
- **Comisiones:** 15 % en Google Play y App Store, 30 % en Steam, y 10 % de promedio entre Epic y Microsoft.
- **Precio regional:** 28 % menos en promedio, porque en muchos países el juego costará menos de 3 USD.
- **Costos:** marca en la SIC (unos 300 USD), cuenta de Google (25), Steam (100), Epic (100), Apple (99 al año), 5 USD al mes de dominio y la promoción: 0, 100 o 300 USD al mes.

**No incluye** impuestos, tu tiempo ni las cartas físicas.

### Por qué da menos que el reporte del 24 de diciembre

Aquel reporte daba 16.400 USD netos en el caso base. Dos cosas cambiaron: dos tercios de ese ingreso venían de vender cajas de cartas físicas, que no están en tu plan nuevo, y suponía tres anuncios por día en vez de uno por nivel. **La caja sigue siendo la mejor oportunidad de sumar:** el juego ya nació en papel, y ahora el mazo es de 102 cartas.

## Lo que más mueve el resultado

1. **Que lleguen a Steam con lista de deseos.** Abrir la página de la tienda dos o tres meses antes vale más que cualquier anuncio.
2. **Que la primera partida enganche.** Por eso los primeros niveles y capítulos salen rápido.
3. **Que se comparta.** El Reto del día y la Liga ya traen el botón.
4. **Los idiomas.** Inglés y chino simplificado suman cerca del 61 % de los usuarios de Steam (encuesta de octubre de 2026); con ruso, español y portugués se pasa del 75 %.

## Metas para saber si va bien

| Señal | Mal | Bien | Muy bien |
|---|---|---|---|
| Vuelven al día siguiente | menos de 20 % | 30 % | 40 % |
| Vuelven a los 30 días | menos de 2 % | 4 % | 7 % |
| Compran «todo abierto» | menos de 0,3 % | 1 % | 2 % |
| Lista de deseos al salir en Steam | menos de 500 | 2.000 | 7.000 |
| Calificación en Google Play | menos de 4,0 | 4,4 | 4,7 |

Todo esto lo muestran las consolas de las tiendas. El juego no necesita medir a nadie.

## Fuentes

- Idiomas en Steam: [iXBT, noviembre de 2026](https://ixbt.games/en/news/2026/11/02/valve-nazvala-samye-populiarnye-videokarty-steam-v-oktiabre-2026-goda-i-podtverdila-vaznost-russkoi-lokalizacii.html).
- Pago por anuncios: [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026) y [RevenueFlex](https://revenueflex.com/blog/app-ad-revenue-benchmarks-2026).
- Reglas de anuncios de Google Play: [anuncios que interrumpen](https://support.google.com/googleplay/android-developer/answer/12271244) y [política de anuncios](https://support.google.com/googleplay/android-developer/answer/9857753).
- Donaciones: [Google Play](https://support.google.com/googleplay/android-developer/answer/9858738) y [foro de Apple](https://developer.apple.com/forums/thread/744611).
- Comisión de Epic: [0 % hasta el primer millón al año por producto](https://store.epicgames.com/en-US/news/epic-games-store-updates-revenue-share-keep-100-of-the-first-1m-per-product-per-year).
- Comisión de Microsoft para juegos de computador: [12 %, dato de 2021](https://pcgamer.com/microsoft-is-slashing-the-cut-it-takes-from-developers-by-18). Hay que confirmarla al crear la cuenta.
- El 30 % de Steam, el 15 % de Google y Apple para negocios pequeños y las metas de la tabla son referencias comunes del sector; confírmalas en cada consola.
