# Cartas para Historias — documento de diseño (idea original de OneZero)
> **Se movió a https://github.com/juanfeliperico369-stack/Trivia-H (20‑dic‑2026).** Esta carpeta queda como origen.
*Nombre provisional: **HILVANA** (de «hilvanar» una historia; 19‑dic‑2026). Otras propuestas: "Hilo", "Cuentacartas", "Relato Rápido", "Nexo de Historias". Prompt para su sesión: [`PROMPT-SESION-HILVANA.md`](PROMPT-SESION-HILVANA.md).*

## 1. Concepto
Un juego de cartas para contar historias rápidas y **verosímiles**. Cada jugador recibe cartas de **personajes,
objetos y lugares** y, con un **propósito** sacado al azar (un papelito con un nicho o tipo de historia), debe
improvisar una historia con lógica en un tiempo limitado. No vale contar cualquier cosa: el grupo juzga si la
historia tiene sentido y si usó las cartas.

**Pilares**: pensar rápido · lógica sobre azar · reír en grupo · presión del reloj.

## 2. Componentes
- **50 cartas**: 17 personajes, 17 objetos y 16 lugares (ver `contenido.js`; ejemplos: Perro bailarín,
  Llave oxidada, Casa en la montaña).
- **100 papelitos de propósito**: "Un misterio: alguien perdió algo muy importante", "Un comercial de televisión",
  "Una leyenda de tu pueblo"…
- **Reloj**: el celular (la app) o un reloj de arena (versión física de 60 s y de 10 s).

## 3. Modos
| Modo | Cómo se juega | Tiempo | Puntos |
|---|---|---|---|
| **Clásico** | Recibes 1 personaje + 1 objeto + 1 lugar y cuentas una historia completa con el propósito. | 60 s (20–90) | Sí +2 · A medias +1 · No −1 |
| **En orden** | Como el clásico, pero debes usar las cartas en el orden en que salieron (más difícil). | 75 s | Sí +3 · A medias +1 · No −1 |
| **Cadena** | Una sola historia entre todos: cada turno sacas una carta y continúas lo que se viene contando. | 20 s | Sí +1 · No −1 |
| **Rápido** | Cadena a toda velocidad: si no alcanzas a decir algo, pierdes. | 10 o 5 s | Sí +1 · No −1 |
| **Clasificatoria** | Cadena con 3 vidas; si fallas pierdes una; con 0 quedas descalificado. La historia sigue hasta que solo queda uno: el más pro. | 20 s | Vidas |

**Fin del juego**: gana quien llegue primero a la meta (5, 10 o 15 puntos); en Clasificatoria, el último en pie.

## 4. Cómo se juzga (sin árbitro)
Al terminar el turno, el grupo responde en el celular: **"¿La historia fue verosímil y usó sus cartas?"**
(Sí / A medias / No). Gana la mayoría; en empate decide quien sigue en el turno. Regla de oro: *si no tiene lógica
con el propósito o con lo que ya se contó, no vale.*

## 5. Prototipo (`index.html`)
Pasar el celular entre jugadores: configuración (modo, tiempo, meta, jugadores), propósito visible, cartas,
cuenta regresiva con sonido y vibración, voto del grupo, marcador, vidas, "la historia va así" (hilo de la
cadena) y pantalla final con la historia completa. Sin internet y sin datos personales.

## 6. Ideas para versiones futuras
- **Cartas especiales**: "Giro inesperado" (el siguiente debe cambiar el rumbo), "Flashback", "Narrador mentiroso".
- **Mazos temáticos**: terror, ciencia ficción, Colombia, escuela, familia.
- **Modo en línea o LAN** (reutilizando el motor de red de Nexus Caos).
- **Juez asistido** (opcional, con IA) que propone si la historia usó las cartas; el grupo siempre decide.
- **Grabar el hilo** como texto para compartir: "la historia más loca de la noche".
- **Versión física**: 50 cartas + 100 papelitos + 2 relojes de arena (10 s y 60 s) en una caja del tamaño de la de Nexus Caos.
