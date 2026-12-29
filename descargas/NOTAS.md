# Nexus Caos 4.0.0 «Luz propia» · 29 de diciembre de 2026

El mismo juego y el mismo grabado en tinta, ahora con luz de verdad, y una primera partida que se entiende sola.

## La luz
- Los quince lugares y la mesa se dibujan con un motor de luz hecho para este juego, sin librerías.
- **Superficies:** ruido y geometría hechos con código, relieve (mapa de normales), rugosidad, sombra en los rincones y luz que atraviesa hojas, hielo y papel.
- **Luz:** sombras suaves, borde iluminado, reflejos sobre la mesa, cáusticas en el agua y resplandor en brasas y rayos.
- **Aire:** cielos panorámicos, nubes y niebla con volumen, rayos de luz, dispersión del color al atardecer y partículas.
- **Tiempo:** el sol camina y llega la noche.
- **Imagen:** desenfoque de movimiento, color de cine por lugar y mapeo de tonos ACES.
- **Las cartas tienen relieve de papel.**
- En Ajustes → Gráficos se escoge automático, altos, medios, bajos o ligeros. Si el equipo no alcanza, baja solo y al final deja el fondo dibujado de siempre.

## Lo que pidió la auditoría
- **Un botón rojo «Jugar»** en la portada, y la primera partida guiada sin leer reglas antes.
- **La regla «Dobles»**, opcional y apagada: tirar dos cartas iguales juntas. Da más que escoger en cada turno.
- Los rivales difíciles piensan sin trabar la pantalla.
- En Wi‑Fi, si alguien se corta un momento, la mesa lo espera doce segundos antes de poner un robot.
- Aviso si el celular se quedó sin espacio para guardar.
- 25 datos del Códice corregidos, en los diez idiomas, y textos más claros en la mesa y en la historia.
- El gesto de atrás de Android 13 en adelante.
- Ícono nuevo: una carta con el rostro de Ígnea.
- Videos que empiezan en el golpe del Caos.
- El plan de negocios y la simulación, rehechos con cifras prudentes: `docs/NEGOCIO.md`.

## Por dentro
- La interfaz pasó de un archivo de 1.258 renglones a diez archivos por tema (`src/ui/`).
- Dos pruebas nuevas: la primera vez (`tests/primera.js`) y la luz (`tests/luz.js`).

## Sin comprobar
- La luz en celulares reales: aquí se probó dibujando con el procesador, sin tarjeta gráfica.
- Bluetooth, sonido y traducciones con personas nativas.
