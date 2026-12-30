# 09 · Negocio

## Datos recientes (consultados el 26‑dic‑2026)
| Qué | Dato | Fuente |
|---|---|---|
| Retención móvil, mediana 2025 | día 1 ≈ 22 %, día 7 < 4 %, día 30 ≈ 0,7–0,8 % | [GameAnalytics](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks) |
| Anuncio intersticial, Android Latinoamérica (por mil) | 1,07 a 1,3 USD de media regional; Brasil y México 2–3 | [AdsOnDrama](https://adsondrama.com/guides/video-ad-cpm-benchmarks), [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026), [CAS/Tenjin](https://www.appadrevenue.com/guides/mobile-ad-ecpm-by-country) |
| Primera compra en apps, Latinoamérica | 6,5 % (apps que ya venden; **no** comparable con un desbloqueo que la web regala) | [AppsFlyer](https://gamedevreports.substack.com/p/appsflyer-app-monetization-in-2026) |
| Juego indie mediano en Steam 2025 | 347 USD en toda su vida; 4 de cada 10 no llegan a 100 | [Gamalytic](https://intheindie.com/articles/gamalytic-2026-steam-indie-revenue-report) |
| Juego físico de 110 cartas en caja | 8,32 USD/unidad (500), 5,25 (1.000), sin envío | [PrintNinja](https://printninja.com/card-calculator/) |
| Costo por jugador comprado | no hallé un dato fiable para este caso; no lo invento | — |

## Comparables
| Juego | Qué pasó | Qué enseña |
|---|---|---|
| [Card Crawl](http://www.arnoldrauers.com/card-crawl-1st-anniversary/) | ~100.000 USD el primer año, destacado por las tiendas | El éxito vino con vitrina |
| [Card Crawl Adventure](https://newsletter.gamediscover.co/p/tiktok-practical-advice-for-big-discovery) | ~2.000 USD el primer mes, con público previo | Aun con público es modesto |
| [Tinytouchtales, 2025](http://www.arnoldrauers.com/end-of-year-2025/) | ~160.000 EUR entre 8 juegos tras unos 10 años | Vive el catálogo, no un juego |
| [Extraneum](https://davidjalbert.itch.io/extraneum/devlog/1090186/extraneum-post-mortem-one-year-later) | 3 años, ~2.400 copias, ~12.000 USD | Decepcionante para su autor y aun así muy sobre la mediana |
| [Missile Cards](https://www.goodreads.com/author/show/7209551.Nathan_Meunier/blog?page=4) | 164 copias la primera semana | Un juego de cartas sin público |
| [Primer juego de un equipo pequeño](https://medium.com/kolektif-gamedev/post-mortem-publishing-my-first-ambitious-game-as-a-solo-developer-kind-of-3c468e9270d2) | ~700 en lista de deseos, pocas ventas | Sin mercadeo no hay lista |
| [CloverPit](https://en.wikipedia.org/wiki/CloverPit) | 1 millón de copias | La excepción: 100.000 deseos antes de salir |

## Mis números
Mismo modelo del proyecto (`tools/simular-lanzamiento.js`), con mis supuestos (`supuestos.json`), 2.000 corridas por caso, 24 meses. `evidencia/sim4.js` → `sim4.txt`. USD: mediana (rango 80 %).

| Caso | Probabilidad | Jugadores | Ingresos | Costos | Neto | Horas (juicio) |
|---|---|---|---|---|---|---|
| Fracaso | 60 % | 2.000 (900–3.000) | 68 (18–116) | 843 | **−775** | 100–250 |
| Modesto | 30 % | 11.400 (5.000–18.000) | 424 (245–597) | 1.083 | **−659** | 250–500 |
| Bueno | 9 % | 110.000 (62.000–158.000) | 6.900 (4.700–9.300) | 2.763 | 4.100 | 700–1.400 |
| Excepcional | 1 % | 1,2 millones | 132.000 (87.000–187.000) | 8.043 | 124.000 | 2.000–4.000 |

Mezclando todo: mediana **−750 USD** (de −830 a −330 en el 80 %); **90 % de probabilidad de perder plata** si se abren todas las tiendas. Sin contar tu tiempo ni impuestos. Las probabilidades son mi juicio.

## Comparación con `docs/NEGOCIO.md`
- Su caso «base» (neto 3.700) es casi mi caso **«bueno»**. [C] Al correr su herramienta salen sus cifras: la cuenta está bien; el problema son los supuestos.
- Su base vende 2.600 copias de computador (línea 37): a 3 USD con descuentos es unas quince veces el ingreso de la mediana de Steam. [D]
- Afirma que no pierde plata; su pesimista da −170.

## Qué mueve más el resultado
En el caso modesto: **copias en Steam** (190 → 3.200 USD), luego **cuánta gente llega al celular** (310 → 1.400). Anuncios, donaciones y cosméticos casi no mueven nada. De tus tres preguntas: llegar > retener > cuánto paga el anuncio.
Cómo medirlo barato: (1) página «próximamente» en Steam solo **después** de la prueba con personas, y contar deseos en 60 días (menos de 500: no pagues más tiendas); (2) tres videos cortos y contar clics; (3) los 12 probadores, días 1 y 7.

## Plan en dos páginas, resumido
- **Qué:** un juego de elementos para jugar en familia sin internet; versión chica y clara.
- **A quién:** familias y grupos de juegos de mesa en Colombia y Latinoamérica.
- **Canal:** la web (ya está), grupos cercanos, videos cortos, ferias o ludotecas. Google Play después de la señal. Steam, Apple, Epic y Microsoft: **no todavía**.
- **Precio:** web gratis; Play con anuncio por nivel y 3 USD para quitarlo, sabiendo que dará poco. Baraja física solo con pedidos pagados por adelantado.
- **Costo:** primero 0; Google Play 25 USD. Tope hasta marzo: 100 USD.
- **Hitos:** enero, errores arreglados; febrero, 5 mesas; marzo, 12 probadores.
- **Cuándo parar:** si el 31‑mar‑2027 menos de 4 de 12 vuelven al día siguiente tras dos rondas de cambios, se deja como portafolio. Si tras un mes en Play hay menos de 500 instalaciones y día 7 bajo 4 %, no se abren más tiendas.
