# NEXUS CAOS — Informe de relevo (2026-12-21 · 2.5.0 «Cartas vivas»)
> **Primero:** `docs/REGLAS-DE-TRABAJO.md` (las reglas del autor, del 20‑dic) y `docs/PLAN-FASES.md` (los estados).
> Para quien continúe el proyecto (persona o IA). Lee esto, luego `docs/BIBLIA.md` (qué es el juego),
> `docs/GUIA.md` (cómo está hecho) y `docs/BITACORA.md` (qué pasó y cuándo). Las IA trabajan en relevo como una
> sola: al terminar, deja tu entrada en la bitácora, actualiza este archivo y tu buzón en `docs/coordinacion/buzon/`.

## Lo último (21‑dic, noche · sesión `claude/optimistic-cerf-jtnb9w`, encargada de Nexus Caos)
- **2.5.0 «Cartas vivas»:** el arte más rico (una textura por elemento, el aura y las marcas de a quién vence) y la
  animación nueva de la Caos. Notas en `docs/versiones/v2.5.0.md`.
- **APK oficiales 2.5.0** firmadas con las llaves de la 2.2.0 (las del titular; huellas en `SECURITY.md`). Esta
  sesión todavía las tenía. Se actualizan encima de la 2.2.0. Las de prueba (`.prueba`) ya no hacen falta.
- **El reparto (titular, 21‑dic):** esta sesión lleva Nexus Caos y la otra sesión, HILVANA (Trivia-H).

## Lo último (19‑dic, tarde · sesión `claude/dreamy-cerf-09jrrj`)
- **2.3.0 «Liga»** en el código. Trae la Liga de amigos, que es una temporada con la tabla de los juegos completos
  de la app, la LAN, el Bluetooth y el Anotador de cartas físicas. También trae la política de privacidad
  (`web/privacidad.html` → `/privacidad.html`), Dependabot para las acciones y la validación de la liga en
  `src/seguridad.js`. Notas en `docs/versiones/v2.3.0.md`.
- **La web 2.3.0 está publicada** en la raíz, en `/eclipse/` y en `/privacidad.html`. `/descargas/` trae la web
  2.3.0 (.zip y un archivo) y las **APK de prueba**.
- **APK de prueba:** las llaves del titular **no estaban** en el contenedor, y ninguna IA debe crear llaves
  oficiales. Por eso `tools/apk.sh` tiene ahora `NEXUS_PRUEBA=1`, que usa otro paquete (`….prueba`), otro nombre
  («(prueba)») y una llave temporal que no se guardó.
  - Huella de la llave temporal: `ea1e30ec451dcbc02b65ce638cd002fa3b5c219add92e89f93f3d36b93722ce8`.
  - Se instalan al lado de la oficial y nunca la reemplazan.
  - **Las APK oficiales siguen siendo las de la 2.2.0.** La 2.3.0 oficial sale sola por la CI cuando el titular
    suba los secretos y cree la etiqueta `v2.3.0`.
- **Pages estaba detenido:** la web en línea seguía en la 2.1.0 del 15‑dic, porque los envíos a `gh-pages` desde
  las sesiones no disparan la construcción. Por eso `/descargas/` daba 404, aunque la rama ya lo tenía desde la
  2.2.0. Ahora `.github/workflows/pages.yml` pide la construcción en cada unión a `main` y también se puede correr a
  mano (Actions → «Reconstruir Pages»). **Después de publicar en `gh-pages`, comprueba la web en vivo**:
  `curl -s https://juanfeliperico369-stack.github.io/unonexus/sw.js | grep CACHE` debe decir la versión nueva.
- HILVANA: su prompt quedó actualizado (§ 0). Ya vive en su repositorio, `Trivia-H`.

## 21‑dic · 2.4.0 «Elementos»
- Música original por elemento en `src/sonido.js` (`Sonido.musica`), conectada en `src/extras.js`. Ajuste `musica`
  (validado en `seguridad.js`). Web publicada y APK de prueba 2.4.0 en `/descargas/`.
- **Siguiente (F2):** arte de cartas más rico (pide un esfuerzo alto) e inglés y portugués.

## Estado actual
- **Versión 2.3.0** en el código y en la web. Las APK oficiales firmadas son de la 2.2.0. Dos ediciones del mismo código:

  | Edición | Web | Android | Qué es |
  |---|---|---|---|
  | **Original** | https://juanfeliperico369-stack.github.io/unonexus/ | `com.infinitetree.nexuscaos` | La del creador |
  | **Eclipse** | https://juanfeliperico369-stack.github.io/unonexus/eclipse/ | `com.infinitetree.nexuscaos.eclipse` | Propuesta: la Caos solo remata, con 2 cartas o menos |

- **Descargas:** https://juanfeliperico369-stack.github.io/unonexus/descargas/ (en `gh-pages/descargas/`). Trae las 2 APK, la web en .zip de cada edición, los HTML de un
  solo archivo, `SHA256SUMS.txt`, `FIRMAS.txt` y `NOTAS.md`.
  - **Todavía no hay etiqueta ni Release en GitHub.** Las sesiones de IA en la nube no pueden crear Releases (la
    API responde 403) ni subir etiquetas (el proxy corta la conexión). Por eso la 2.1.0 tampoco tuvo una. El PR #2
    y el #3 del 17‑dic lo señalaron.
  - **El titular lo hace en 1 minuto:** GitHub → *Releases* → *Draft a new release* → etiqueta `v2.2.0` sobre
    `main` → arrastra los archivos de `/descargas/` → *Publish*.
  - Cuando suba las llaves como secretos, crear la etiqueta basta: la CI firma y publica sola.
- **Web 2.2.0:** está subida a `gh-pages`, pero el 20‑dic GitHub Pages seguía mostrando la 2.1.0 y `/descargas/` daba
  404. Los pushes de la sesión no disparan el despliegue. 👤 El titular entra a Settings → Pages y toca *Save*, o hace
  cualquier commit propio en `gh-pages`.
- **Juego hermano: HILVANA** (nombre provisional), Cartas para Historias. **Desde el 20‑dic vive en el repositorio
  `Trivia-H`**; la carpeta de aquí queda como origen.
  - Está en `ideas/cartas-para-historias/` y se juega en https://juanfeliperico369-stack.github.io/unonexus/historias/
  - El prompt para su propia sesión es `ideas/cartas-para-historias/PROMPT-SESION-HILVANA.md`.
- **Ramas:**
  - `main`: el código;
  - `gh-pages`: la web publicada;
  - `claude/optimistic-cerf-jtnb9w`: la sesión del 19‑dic, unida a `main` por PR.
  - Los PR #2 (Eón) y #3 son solo documentales; sus puntos se atendieron aquí y el titular decide si los cierra.
  - La rama `ia/antigravity-nexus-caos` trae solo el protocolo de coordinación. Sus hallazgos se revisaron:

    | Hallazgo | Resultado |
    |---|---|
    | Escape cierra ventanas obligatorias | Confirmado y arreglado |
    | `salir()` no limpia temporizadores | Confirmado y arreglado |
    | La carta inicial Caos | Arreglado; solo era posible con un mazo imposible |
    | La IA Monte Carlo es lenta | No lo era: 0,5 ms por decisión. Se cambió la copia, con resultados idénticos |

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
   `MERCADO-Y-LANZAMIENTO.md` § 7).
4. Los registros de propiedad intelectual (DNDA y SIC): ver `docs/legal/`.
5. Play Store:
   - AAB con Capacitor y Gradle, firmado con la llave Original 2.2.0;
   - la política de privacidad;
   - la decisión sobre el público infantil (Familias).
6. Decidir con el creador si alguna regla de Eclipse pasa a la Original.
6b. Lo siguiente en código, por impacto (detalle en `MERCADO-Y-LANZAMIENTO.md` § 8): inglés y portugués, AAB
    para Play, temporadas oficiales mensuales y la repetición del «momento Caos» para compartir.
7. HILVANA: sigue en `Trivia-H` (`docs/PLAN-FASES.md`, F1).
