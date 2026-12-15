# NEXUS CAOS — Informe de relevo (2026-12-15)
> Para quien continúe el proyecto (persona o IA). Lee esto, luego `docs/BIBLIA.md` (qué es el juego),
> `docs/GUIA.md` (cómo está hecho) y `docs/BITACORA.md` (qué pasó y cuándo).

## Estado actual
- **Versión 2.1.0** en dos ediciones del mismo código:
  - **Original** (la del creador): https://juanfeliperico369-stack.github.io/unonexus/ · Android `com.infinitetree.nexuscaos`.
  - **Eclipse** (propuesta: la Caos solo como remate, con 2 cartas o menos): https://juanfeliperico369-stack.github.io/unonexus/eclipse/ · Android `com.infinitetree.nexuscaos.eclipse`.
- **Prototipo de nuevo juego** "Cartas para Historias": `ideas/cartas-para-historias/` · https://juanfeliperico369-stack.github.io/unonexus/historias/
- Repositorio público `juanfeliperico369-stack/unonexus`: `main` (código), `gh-pages` (web publicada), etiquetas
  `v2.0.0` y `v2.1.0` y versiones (*releases*) con las APK.

## Llaves de firma (CRÍTICO)
- No están en el repositorio. El titular tiene: `nexus-caos-original.p12` + `clave-original.txt` y
  `nexus-caos-eclipse.p12` + `clave-eclipse.txt` (alias `nexuscaos`, PKCS12, RSA 4096, 30 años).
- Huellas SHA-256 de los certificados (para verificar APK auténticas):
  - Original: `7cd5b89aae4c39909a0001943d3cffd0249afbf6db75aec3cd1c8293a7572fc5`
  - Eclipse: `b394377b35847b1c87b28bc0e47bace8962c00e0ae23d6b43d25fd69102183d3`
- La llave anterior (v1.2–v2.0, `nexus-caos.jks`) se perdió con un contenedor; desde la 2.0.0 reconstruida y la 2.1.0
  se usa la llave Original nueva. Quien tenga instalada una APK con la llave vieja debe desinstalarla una vez.

## Cómo construir y publicar
```bash
node tools/build.js                            # index.html (archivo único)
node tools/build.js --web                      # dist/web (Original)  → raíz de gh-pages
node tools/build.js --web --variante=eclipse   # dist/web-eclipse     → gh-pages/eclipse/
ANDROID_BT=… ANDROID_JAR=… NEXUS_KS=llave.p12 NEXUS_KS_PASS=… NEXUS_VARIANTE=original|eclipse bash tools/apk.sh
npm test                                       # reglas, seguridad, interfaz, LAN, Bluetooth simulado y extras
node tests/pwa.js <url>                        # verificación de la web publicada
```
Herramientas de Android: `build-tools_r35.0.1_linux.zip` y `platform-35_r02.zip` desde dl.google.com (sin Gradle).

## Decisiones del creador que no se deben cambiar sin preguntarle
La suerte es el enganche; reglas del documento; robar 1 o 2 aunque tengas 3; jugar es obligatorio si una carta sirve;
carta nueva si todos pasan; rebarajar la mesa cuando se acaba el mazo; la Caos se lanza en cualquier turno (en
Original); créditos "Un juego de OneZero por Infinite Tree"; sin contenido de "revista" (solo sus estilos y colores);
datos personales del documento nunca en el repositorio.

## Pendiente (prioridad)
1. Probar en celulares reales: APK, Bluetooth, cámara/QR, LAN en distintas redes.
2. Registros de propiedad intelectual (DNDA y SIC): ver `docs/legal/`.
3. Play Store: AAB con Capacitor y Gradle, política de privacidad y decisión sobre el público infantil (Familias).
4. Decidir con el creador si alguna regla de Eclipse pasa a la Original.
5. Cartas para Historias: elegir nombre, probar con grupos y decidir si se vuelve un proyecto propio (repositorio aparte).
