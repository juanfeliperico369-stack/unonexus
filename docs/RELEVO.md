# NEXUS CAOS — Informe de relevo (2026-12-29 · 4.0.0)
> **Primero:** `docs/REGLAS-DE-TRABAJO.md` (las reglas del autor, del 20‑dic) y `docs/PLAN-FASES.md` (los estados).
> Para quien continúe el proyecto (persona o IA). Lee esto, luego `docs/BIBLIA.md` (qué es el juego),
> `docs/GUIA.md` (cómo está hecho) y `docs/BITACORA.md` (qué pasó y cuándo). Las IA trabajan en relevo como una
> sola: al terminar, deja tu entrada en la bitácora, actualiza este archivo y tu buzón en `docs/coordinacion/buzon/`.

## Lo último (29‑dic · 4.0.0 «Luz propia»)
- **Pedido del titular (26‑dic):** las técnicas de luz y render sin perder el arte, y las notas de la auditoría. Hecho; la lista, en `docs/versiones/v4.0.0.md` y F6 de `docs/PLAN-FASES.md`.
- **La luz:** `src/luz.js` y `src/luz.glsl.js`. Sin tarjeta gráfica no se enciende. Un equipo que no puede se anota en `nexus.luz.no` y no se le vuelve a pedir en una semana. Para verla en una prueba: `?graficos=altos` y Chromium con `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
- **La interfaz vive en `src/ui/`** (diez archivos que el constructor pega en orden).
- **El estado de todo, en una página:** `docs/ESTADO.md`. Mantenlo al día.
- **Decidido por el titular (29‑dic):** «Dobles» se queda opcional y apagada. No la enciendas por defecto.
- **Falta que el titular aclare** si hubo coautoría (el documento original menciona a otra persona), antes de registrar en la DNDA.
- **Negocio:** manda `docs/NEGOCIO.md`. Google Play primero; las demás tiendas, solo con 1.500 instalaciones en un mes. Lo viejo está en `docs/historia/`.
- **Códigos de Android:** APK directa 21, Google Play 22. La siguiente es la 23.

## Antes (25‑dic · 3.0.0 «El juego completo»)
- Todo lo que pidió el titular el 24 y el 25‑dic está hecho; los estados, en `docs/PLAN-FASES.md` (F4). Notas en `docs/versiones/v3.0.0.md`.
- **Empieza por `docs/GUIA.md` § 0**, que dice qué hace cada archivo.
- **Decisiones de esta versión:**
  - Eclipse es una regla y una tinta. `/eclipse/` sigue publicada, pero ya no se hace su APK.
  - La web abre todo gratis con un botón. No lleva red de anuncios: sale una página de descanso del propio juego.
  - Los nombres de los guardianes no se traducen; en ruso, japonés, chino e hindi se escriben por su sonido.
  - «Caos» se escribe igual en todos los idiomas con alfabeto latino.
- **Sin comprobar:** celulares, Windows y Mac reales, cómo se oye la música y las traducciones con personas nativas.
- **Google Play (25‑dic):** el AAB está hecho en `android/play/` y se arma con `tools/aab.sh`. Todo en `docs/PLAY.md`. Lleva anuncios de prueba hasta que el titular pase sus códigos de AdMob. No se ha abierto en un celular.
- **Ficha de Google Play:** textos en `tienda/textos.js`, imágenes con `node tools/ficha.js` (salen en `dist/tienda/`, con partidas reales).
- **3.0.1:** la mesa y el inicio ya no enciman textos en celulares bajitos, y en tabletas y portátiles la mesa va a dos columnas.
- **3.1.0 «A mano»:** todo el arte se talla como un grabado en linóleo (`Comic.cortes`, `Comic.mano`, `poli` en dos planchas), letras nuevas (`tools/fuentes.py`), la mesa habla en frases, ventana propia en el computador (`escritorio/`) y seis videos (`tools/videos.js`).
  - Los textos nuevos van en mayúscula inicial, sin mayúsculas sostenidas ni datos unidos con «·».
  - Quien ya jugaba en el computador sigue en el navegador, porque allí está su partida.
- **3.2.0 «En la mano»:** las cartas se arrastran, se tiran y se acomodan (`src/ui/09-arrastre.js`). La mesa se repinta por partes (`partesMesa`, `ponerMesa`). El fondo se mueve a mano, unas nueve veces por segundo (`src/escena.js`).
  - **La página nunca se desliza:** solo `#app` lo hace. Para mover la vista usa `$('#app').scrollTop`, no `scrollTo`.
  - **Bordes:** `--st --sr --sb --sl`. En Android los manda `MainActivity.medirBordes` con `NexusBordes(arriba, derecha, abajo, izquierda)`.
  - `node tests/arrastre.js` prueba el arrastre y ocho pantallas. `tests/celular.js` prueba la APK en un Android de verdad (Actions → «Celular Android»).
  - La APK de Amazon sale con `NEXUS_CANAL=pago bash tools/apk.sh`.
- **Auditoría independiente (pedida el 26‑dic):** el prompt está en `docs/PROMPT-AUDITORIA.md` y los resultados van en `docs/auditorias/`. De ahí salen el plan de negocios y la simulación definitivos.
- **Mudanza a un repositorio privado (pedida el 26‑dic):** el plan está en `docs/MUDANZA.md`. Falta que el titular cambie el nombre y la visibilidad.
- **Lo que sigue:** lo del titular en `docs/LANZAMIENTO.md` y la app de iPhone, que necesita una Mac.

## Antes (22‑dic · sesión `claude/optimistic-cerf-jtnb9w`, encargada de Nexus Caos)
- **2.6.0 «Tres idiomas»:**
  - el juego en español, inglés y portugués; se elige en la portada (ES · EN · PT), en Ajustes o con `?lang=`;
  - la capa está en `src/i18n.js`: un diccionario de frases y unos patrones. **Si agregas un texto nuevo en
    español, agrega su fila en `FRASES`** y corre `node tests/idiomas.js`;
  - notas en `docs/versiones/v2.6.0.md`;
  - las APK oficiales 2.6.0 se firmaron con las llaves del titular.

## Antes (21‑dic, noche)
- **2.5.0 «Cartas vivas»** (incluye la 2.4.1 de la otra sesión):
  - el arte más rico: una textura por elemento, el aura y las marcas de a quién vence;
  - la animación nueva de la Caos;
  - notas en `docs/versiones/v2.5.0.md`.
- **APK oficiales 2.6.0** firmadas con las llaves de la 2.2.0, las del titular (huellas en `SECURITY.md`).
  - Se actualizan encima de la 2.2.0.
  - Las de prueba (`.prueba`) ya no hacen falta.
- **Reporte completo del estado, el valor y el lanzamiento (24‑dic): `docs/historia/REPORTE-ESTADO.md`** (simulación: `node tools/simular-lanzamiento.js`).
- **El reparto (titular, 21‑dic):** esta sesión lleva Nexus Caos y la otra sesión, HILVANA (Trivia-H).

## Estado actual (29‑dic‑2026 · 4.0.0)

| Qué | Estado |
|---|---|
| Código en `main` | 4.0.0 |
| Web en línea | 4.0.0: raíz, `/eclipse/`, `/descargas/`, `/privacidad.html` y `/historias/` (de HILVANA, no se toca) |
| Descargas (`/descargas/`) | APK 4.0.0 con la llave Original, Windows, Mac, Linux, la web en .zip y en un archivo, `SHA256SUMS.txt` y `FIRMAS.txt` |
| Release en GitHub | 👤 Las sesiones de IA no pueden crearla (la API responde 403 y el proxy corta las etiquetas) |
| HILVANA | Vive en `Trivia-H` y la lleva la otra sesión (reparto del titular, 21‑dic) |
| Skills | Propias en `.claude/skills/` y `.agents/skills/`; kit para cualquier IA en `docs/SKILLS.md`, `docs/SKILLS-IA.md` y `skills-externas.json` |

**Ediciones** (el mismo código, otra firma y otro paquete):

| Edición | Web | Android | Qué es |
|---|---|---|---|
| **Original** | https://juanfeliperico369-stack.github.io/unonexus/ | `com.infinitetree.nexuscaos` | La del creador |
| **Eclipse** | https://juanfeliperico369-stack.github.io/unonexus/eclipse/ | Sin APK desde la 3.0 | El mismo juego con la regla «Caos como remate» puesta |

**APK de prueba** (`NEXUS_PRUEBA=1` en `tools/apk.sh`): solo para cuando una sesión no tenga las llaves del titular.
Usa otro paquete (`….prueba`), el nombre «(prueba)» y una llave temporal; nunca reemplaza a la oficial. Desde la
2.5.0 no hace falta, porque las oficiales ya salen firmadas.

**GitHub Pages:** los envíos a `gh-pages` desde las sesiones no disparan la construcción. Por eso
`.github/workflows/pages.yml` la pide en cada unión a `main`, y también se puede correr a mano (Actions →
«Reconstruir Pages»). **Después de publicar, comprueba en vivo:**
`curl -s https://juanfeliperico369-stack.github.io/unonexus/sw.js | grep CACHE` debe decir la versión nueva.

**Cómo se publica una versión** (lo que hizo esta sesión, en orden):
1. Sube la versión en `tools/build.js`, `tools/apk.sh` (y su `CODE`) y `package.json`.
2. `node tools/build.js && node tests/simular.js 50 1`.
3. Las APK (oficiales con las llaves del titular; de prueba solo si no están) y `bash tools/paquete.sh`.
4. En `gh-pages`: la raíz y `/eclipse/` desde `dist/pages/`, más los archivos nuevos en `/descargas/`. Las APK
   anteriores se reemplazan por las nuevas, con sus sumas y firmas.
5. Un PR a `main`; con la CI en verde, se une. Eso reconstruye Pages.

**Ramas y PR abiertos:**
- `main` es el código y `gh-pages` la web. Las sesiones trabajan en `claude/…` y se unen por PR.
- 👤 El **#10** (Dependabot, `actions/checkout` 7.0.1) tiene las pruebas en verde; únelo.
- El **#8** («Kit de skills») ya está integrado en `main` desde la 2.4.1: ciérralo.
- Los **#2** y **#3** son solo documentales; sus puntos se atendieron.
- Los hallazgos de Antigravity (`ia/antigravity-nexus-caos`) se revisaron y se arreglaron en la 2.2.0. El detalle
  está en la bitácora.

## Llaves de firma (CRÍTICO)
- **Desde la 2.2.0 hay llaves nuevas**, porque el titular lo eligió el 19‑dic. Las de la 2.1.0 no estaban en el
  contenedor.
  - No están en el repositorio. El titular recibió en privado `nexus-caos-original.p12` + `clave-original.txt` y
    `nexus-caos-eclipse.p12` + `clave-eclipse.txt`.
  - Son PKCS12, alias `nexuscaos`, RSA 4096, válidas por 30 años.
- **Huellas SHA‑256 de los certificados vigentes:**
  - Original: `9900c067107a9d592312a534b0bcc14427ef4ff3a9c4bb35adf1204a2c0e3ed8`
  - Eclipse: `127cb57379da5b8e5ddd5e17edda20f452135f6ecf0f4c01ef0ac8edc83fcc5d`
- **Huellas anteriores** (2.1.0, ya no se usan): Original `7cd5b89a…7572fc5` · Eclipse `b394377b…2183d3d3`.
  - Quien tenga una APK anterior: exporta tus datos, desinstala una vez, instala la 2.2.0 e importa.
- **Para que no se pierdan otra vez:** el titular sube las llaves como secretos del repositorio (los nombres están en
  `.github/workflows/publicar-apk.yml`). Desde entonces, la siguiente versión se publica sola al crear la etiqueta
  `vX.Y.Z`. **Ninguna IA debe generar llaves nuevas** sin que el titular lo pida.

## Cómo construir y publicar
```bash
npm test                                        # reglas, seguridad, interfaz, LAN, Bluetooth simulado y extras
node tools/build.js                             # index.html (archivo único, Original)
node tools/build.js --web [--variante=eclipse]  # dist/web · dist/web-eclipse
ANDROID_BT=… ANDROID_JAR=… NEXUS_KS=llave.p12 NEXUS_KS_PASS=… NEXUS_VARIANTE=original|eclipse bash tools/apk.sh
bash tools/paquete.sh                           # dist/entrega (todo para Releases) y dist/pages (el sitio de gh-pages)
node tests/pwa.js <url>                         # verificación de la web publicada
```
- **Herramientas de Android:** `build-tools_r35.0.1_linux.zip` y `platform-35_r02.zip` desde dl.google.com, sin Gradle.
  - `ANDROID_BT=<carpeta>/android-15`
  - `ANDROID_JAR=<carpeta>/android-35/android.jar`
- **CI:**
  - `.github/workflows/pruebas.yml` corre en cada push y PR;
  - `publicar-apk.yml` corre con cada etiqueta (necesita los secretos).
  - Al 19‑dic no se pudo comprobar una ejecución desde la sesión, porque la API de Actions no es accesible desde aquí.
    El titular la ve en la pestaña *Actions*.

## Decisiones del creador que no se deben cambiar sin preguntarle
- La suerte es el enganche; se siguen las reglas del documento.
- **Robo y turno:**
  - robar 1 o 2 aunque tengas 3;
  - jugar es obligatorio si una carta sirve;
  - carta nueva si todos pasan;
  - se rebaraja la mesa cuando se acaba el mazo.
- La Caos se lanza en cualquier turno (en la Original).
- Los créditos dicen «Un juego de OneZero por Infinite Tree».
- Sin contenido de «revista»: solo sus estilos y colores.
- Los datos personales del documento nunca van al repositorio.

## Pendiente (prioridad)
1. **Titular:** subir las llaves como secretos y activar los ajustes de seguridad de GitHub (lista en `SECURITY.md`).
2. Probar en celulares reales: APK, Bluetooth, cámara y QR, y LAN en distintas redes. Anota el dispositivo, la
   versión, los pasos y el resultado.
3. La prueba en mesa: 5 grupos con las cartas impresas en casa, sin explicación del creador (ver
   `docs/NEGOCIO.md`, el plan con fechas).
4. Los registros de propiedad intelectual (DNDA y SIC): ver `docs/legal/`.
5. Las tiendas, en orden: `docs/LANZAMIENTO.md`.
6. HILVANA sigue en `Trivia-H` y la lleva otra sesión.
