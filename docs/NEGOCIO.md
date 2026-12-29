# Nexus Caos · Plan de negocios y simulación de ganancias

*Versión 4.0.0 · 29 de diciembre de 2026. Plan definitivo, rehecho con las cifras de la auditoría independiente (`docs/auditorias/2026-12-26-claude/`). Son estimaciones para decidir, no promesas.*

## Lo esencial

- **Lo más probable es que el juego no dé para vivir.** Seis de cada diez juegos en esta situación (sin público previo, sin plata para promoción) casi no se instalan.
- **Abrir todas las tiendas de una vez sale mal:** en 9 de cada 10 simulaciones se pierde plata, unos **750 USD** en dos años.
- **Ir por pasos arregla casi todo el riesgo:** el mismo juego, con la misma suerte, pierde **unos 20 USD** en el caso típico y conserva casi toda la ganancia si le va bien.
- **Por eso el plan es:** la página gratis, Google Play (25 USD) y nada más hasta que haya gente jugando. **Tope de gasto hasta marzo de 2027: 100 USD.**
- **La decisión grande tiene fecha: 31 de marzo de 2027.**

## Qué se vende y a quién

**La frase:** «Que una familia juegue junta, sin internet, un juego de elementos que se aprende en un minuto».

**Para quién primero:** quien organiza la mesa en su casa. Entre 30 y 45 años, con hijos o sobrinos, en Colombia o Latinoamérica, y que ya está en grupos de juegos de mesa, colegios o ludotecas.

| De dónde sale | Dónde | Cómo |
|---|---|---|
| Anuncio por nivel | Google Play | Uno al subir de nivel, nunca en medio de una partida. Máximo 100 por persona en toda la vida del juego |
| Todo abierto | Google Play | 3 USD, una sola vez, y sin anuncios |
| Objetos sueltos y donaciones | Google Play | De 0,49 a 10 USD. No dan ventaja |
| Versión completa | Steam, Epic, Microsoft, solo si hay señal | 3 USD, sin anuncios ni compras |
| Baraja de papel | Preventa, solo si la piden | Se imprime cuando ya esté pagada |

**La página oficial es gratis y lo abre todo.** No cobra ni lleva red de anuncios: sirve para que la gente llegue.

## La simulación · 24 meses

Son 2.000 corridas por caso. Cada celda trae la mediana y, entre paréntesis, el rango en el que cae el 80 %.

| Caso | Qué tan probable | Personas que lo prueban | Todas las tiendas de una vez | **Por pasos (el plan)** |
|---|---|---|---|---|
| Casi nadie llega | 60 % | 1.800 (800–2.700) | −775 USD (−825 a −727) | **−20 USD** (−23 a −16) |
| Modesto | 30 % | 10.000 (4.400–16.200) | −659 USD (−837 a −484) | **73 USD** (18 a 145) |
| Bueno | 9 % | 108.000 (61.000–153.000) | 4.100 USD (1.900 a 6.600) | **3.900 USD** (1.800 a 6.000) |
| Excepcional | 1 % | 1,2 millones | 124.000 USD (79.000 a 179.000) | **115.600 USD** (73.000 a 167.000) |
| **Mezclando los cuatro** | | | **−752 USD**; pierde el 90 % | **−17 USD**; pierde el 60 %, y casi siempre son los 25 de la cuenta |

- **«Por pasos»** quiere decir: primero solo Google Play. La marca, Steam, Epic, Microsoft y iPhone se pagan únicamente si en el primer mes ahí lo instalan **1.500 personas o más**.
- En pesos (a 4.000 COP por dólar, como referencia): el riesgo pasa de unos 3 millones a unos 70.000 pesos.
- **No incluye** impuestos, tu tiempo ni las cartas físicas. El trabajo va de 100 a 500 horas en los dos casos más probables.
- Las probabilidades son un juicio de la auditoría, no un dato medido.

Para repetirla: `node tools/simular-lanzamiento.js`. Si supones que paga entre 1 y 3 % de la gente (`PAGAN=1-3`), con todas las tiendas la pérdida típica apenas baja a unos 700 USD: el problema es cuántos llegan, no cuántos pagan.

### Por qué cambió frente al plan del 25 de diciembre

Aquel plan decía «el juego no pierde plata aunque le vaya mal», y su propia tabla daba −170 USD. Su caso «base» suponía 2.600 copias de computador: unas quince veces lo que vende el juego mediano de Steam. La cuenta estaba bien hecha; los supuestos eran optimistas. Lo que antes era «base» hoy es el caso «bueno», con 9 % de probabilidad.

## Lo que más mueve el resultado

1. **Que llegue gente.** Nada más se le acerca.
2. **Que vuelva.** Por eso la 4.0 cambió la primera partida: un botón «Jugar» y una mano que te guía.
3. **Que un creador o una vitrina lo muestre.** Casi todos los juegos de cartas pequeños que vendieron bien tuvieron eso.

Los anuncios, los objetos sueltos y las donaciones casi no cambian nada. **No pagues publicidad:** traer a una persona cuesta cerca de 0,14 USD en Latinoamérica y deja entre 0,05 y 0,11.

## El plan con fechas

| Cuándo | Qué | Costo | Señal para seguir |
|---|---|---|---|
| Enero de 2027 | Imprimir la baraja en casa y jugar con cinco grupos, sin explicarles nada | Papel | 4 de 5 grupos terminan y piden otra |
| Febrero | Cambiar lo que aburra. Decidir si «Dobles» queda en el Clásico | 0 | |
| Marzo | Google Play: cuenta y 12 personas durante 14 días | 25 USD | **4 de 12 vuelven al día siguiente** sin que se lo pidas, y 2 siguen a la semana |
| **31 de marzo** | **La decisión** (abajo) | | |
| Abril a junio | Abierto en Google Play. Tres videos cortos por semana | 0 | 1.500 instalaciones el primer mes |
| Después, solo con señal | Página en Steam y contar los deseos durante 60 días | 100 USD | 500 deseos para seguir, 2.000 para poner fecha |

**Tres salidas el 31 de marzo:**

- **Vuelven 4 o más de 12:** se abre en Google Play y sigue el plan.
- **Piden las cartas para jugarlas en casa:** primero el papel. Preventa pequeña, vendida directo.
- **Vuelven menos de 4, después de dos rondas de cambios:** se deja publicado y gratis, como parte de tu portafolio. No es un fracaso: son dos mundos propios y un juego terminado para mostrar.

## La baraja de papel

- El mazo de 102 cartas hay que cotizarlo en Colombia. Los precios de catálogo que hay son para barajas de hasta 60: unos 9.900 COP por unidad si pides 100, y 6.400 si pides 500.
- En el exterior, una caja de 110 cartas cuesta unos 8,30 USD pidiendo 500, sin contar el envío.
- Una tienda se queda con cerca de la mitad del precio. **Vende directo y con preventa;** no imprimas para guardar.

## Los registros legales

| Trámite | Costo | Cuándo |
|---|---|---|
| Derechos de autor en la DNDA | Gratis | **Ya.** Los textos están en `docs/legal/` |
| Marca «Nexus Caos» en la SIC | Unos 300 USD | Cuando se cumpla la señal de Google Play, o antes si te preocupa el nombre |

## Metas para saber si va bien

| Señal | Mal | Normal | Bien |
|---|---|---|---|
| Vuelven al día siguiente | menos de 15 % | 22 % | 30 % |
| Vuelven a la semana | menos de 2 % | 4 % | 8 % |
| Vuelven al mes | menos de 0,5 % | 0,8 % | 3 % |
| Calificación en Google Play | menos de 4,0 | 4,3 | 4,6 |

Las consolas de las tiendas muestran todo esto. El juego no necesita medir a nadie.

## Cuánto tarda alguien en conseguirlo todo

Llegar al nivel 100 toma unas 1.100 partidas, cerca de 45 horas. Los primeros cinco niveles salen en las primeras 12 partidas. Los números están en `src/progreso.js`.

## Fuentes

- Cuánta gente vuelve: [GameAnalytics 2026](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks).
- Lo que gana el juego mediano de Steam, 347 USD en toda su vida: [Gamalytic](https://intheindie.com/articles/gamalytic-2026-steam-indie-revenue-report).
- Pago por mil anuncios en Latinoamérica: [AdsOnDrama](https://adsondrama.com/guides/video-ad-cpm-benchmarks), [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026).
- Costo de traer a una persona: [Moonetix, resumen de Adjust](https://moonetix.com/academy/strategy/cost-per-install-by-country).
- Baraja: [Grupo Grafcol](https://www.grupografcol.com/tienda/juegos-didacticos/juego-de-mesa-personalizado-x-500-unidades/), [PrintNinja](https://printninja.com/card-calculator/), [Stonemaier](https://stonemaiergames.com/kickstarter-lesson-59-the-myth-of-msrp/).
- Reglas de anuncios de Google Play: [anuncios que interrumpen](https://support.google.com/googleplay/android-developer/answer/12271244).
- Los demás supuestos, con su nivel de confianza: `docs/auditorias/2026-12-26-claude/supuestos.json`.
