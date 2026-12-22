# Entrega y peticiones vigentes · Nexus Caos

Corte del 17 de diciembre de 2026. Rama de producto `main`, commit `110317b4399701a814807f53d0559e4d3871eba3`.

Juego elemental físico y digital para grupos de 2 a 12. El azar del robo convive con la obligación de jugar una carta válida. Original y Eclipse 2.1.0. Cartas para Historias es un prototipo independiente incluido.

## Peticiones y criterios de cierre

- **Distribución inventariada.** 3 HTML entregados para uso local y 2 APK identificadas por paquete, versión, certificado y SHA-256. La comparación de firmas sirve para planear actualizaciones.
- **Pendiente de la sección.** Validar Bluetooth y LAN entre dos equipos físicos. Cotejar las llaves estables del titular. Probar el reglamento impreso sin explicación del creador. Separar gamas y solicitar cotización antes de imprimir.
- **Prueba con el titular.** Cuatro de cinco mesas acaban una partida sin ayuda y las reservas cubren el costo mínimo del impresor.
- **Derechos antes de comercializar.** Las reglas aisladas tienen una protección distinta del texto y el arte. Revisar semejanzas de nombre y diseño con juegos conocidos; usar diseño propio.

## Cómo continuar

Asume la sección de Nexus Caos en https://github.com/juanfeliperico369-stack/unonexus. Trabaja desde la rama main; el corte de entrega es 110317b4399701a814807f53d0559e4d3871eba3. Comprueba primero si cambió HEAD y revisa las PR y peticiones nuevas. Lee docs/BIBLIA.md, docs/GUIA.md, docs/RELEVO.md, ideas/cartas-para-historias/DISENO.md. Original y Eclipse 2.1.0. Cartas para Historias es un prototipo independiente incluido.

El objetivo jugable o de uso es el siguiente. Robar, contrarrestar elementos, administrar la Caos y sumar puntos. En Eclipse la Caos remata con dos cartas o menos. La implementación está organizada así. src/ comparte reglas. tools/build.js genera web y variantes. android/java contiene los puentes nativos de red y Bluetooth.

Tu primer encargo es reproducir la distribución entregada y resolver la primera tarea comprobable de esta lista. Validar Bluetooth y LAN entre dos equipos físicos. Cotejar las llaves estables del titular. Probar el reglamento impreso sin explicación del creador. Separar gamas y solicitar cotización antes de imprimir. Usa estos puntos de entrada según la rama: node tools/build.js --web; node tools/build.js --web --variante=eclipse; node tests/simular.js 400 1. Registra dispositivo, versión, pasos y resultado observado. Conserva las partidas y la compatibilidad de la edición original. Las reglas aisladas tienen una protección distinta del texto y el arte. Revisar semejanzas de nombre y diseño con juegos conocidos; usar diseño propio.

Abre una rama pequeña y entrega por PR si modificas código. Concluye con el commit de base y el nuevo, diferencias de edición, prueba ejecutada, hallazgos y siguiente decisión del titular. Vincula los archivos o enlaces verificables. Una prueba en un navegador de escritorio no acredita una instalación en teléfono ni una publicación en tienda.

## Fuentes y distribución

- [docs/BIBLIA.md](https://github.com/juanfeliperico369-stack/unonexus/blob/110317b4399701a814807f53d0559e4d3871eba3/docs/BIBLIA.md)
- [docs/GUIA.md](https://github.com/juanfeliperico369-stack/unonexus/blob/110317b4399701a814807f53d0559e4d3871eba3/docs/GUIA.md)
- [docs/RELEVO.md](https://github.com/juanfeliperico369-stack/unonexus/blob/110317b4399701a814807f53d0559e4d3871eba3/docs/RELEVO.md)
- [ideas/cartas-para-historias/DISENO.md](https://github.com/juanfeliperico369-stack/unonexus/blob/110317b4399701a814807f53d0559e4d3871eba3/ideas/cartas-para-historias/DISENO.md)

- [NEXUS CAOS](https://juanfeliperico369-stack.github.io/unonexus/)
- [NEXUS CAOS](https://juanfeliperico369-stack.github.io/unonexus/eclipse/)
- [Cartas para Historias · prototipo](https://juanfeliperico369-stack.github.io/unonexus/historias/)
