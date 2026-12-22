# Nexus Caos 2.6.0 · «Tres idiomas» (22‑dic‑2026)

## Qué cambió
- **El juego en inglés y portugués,** además del español, que sigue siendo el original.
  - **Cómo se elige:** en la portada (ES · EN · PT) o en Ajustes → Idioma. Se guarda en el dispositivo.
  - **Por enlace:** `?lang=en` o `?lang=pt`, por ejemplo https://juanfeliperico369-stack.github.io/unonexus/?lang=en
  - **Qué se traduce:** todo lo que se ve:
    - el menú, las reglas, los modos, los logros, el Reto del día, el Anotador y la Liga;
    - la LAN y el Bluetooth, los avisos y las preguntas;
    - las frases de los bots;
    - el texto que se comparte;
    - los nombres de los elementos en las cartas (FIRE/WATER/EARTH/AIR · FOGO/ÁGUA/TERRA/AR).
  - **Lo que queda igual:** la Caos, los nombres de los bots y la marca Nexus Caos.
  - **Palabras del juego:**

    | Español | Inglés | Portugués |
    |---|---|---|
    | Partida | Round | Rodada |
    | Mazo | Deck | Monte |
    | Cerrado | Blocked | Travado |
    | Robar | Draw | Comprar |

- **Cómo funciona por dentro:** `src/i18n.js` traduce lo que se ve, texto por texto:
  - usa un diccionario de frases, unos patrones para los textos con números y nombres, y la regla de partir por « · »;
  - el motor y las reglas no cambian, y lo que no está en el diccionario se queda en español, sin romper nada;
  - para añadir un idioma: una columna más en `FRASES` y `PATRONES`.
- **La fuente de los títulos** (TeX Gyre Heros Cn, licencia GUST) ahora trae las letras del portugués:
  Ç, Ã, Õ, Ê, Ô, Â, À y Ü.
- **Prueba nueva:** `tests/idiomas.js`, que también corre en `npm test`. Recorre en inglés y en portugués todas las
  vistas y una partida, y comprueba:
  - que no queden restos en español;
  - que al volver al español aparezca el texto original;
  - que no haya errores.
- APK oficiales 2.6.0, firmadas con las mismas llaves (se instalan encima).

## Comprobado
- La construcción, 50 juegos simulados y las pruebas de seguridad, interfaz, extras, LAN, Bluetooth e idiomas:
  todas OK.
- La portada y la mesa en portugués, revisadas en una captura.

## Pendiente
- La página de privacidad sigue solo en español; la traducción del juego lo avisa.
- La ficha de Google Play en inglés y en portugués va con el AAB (F3).
