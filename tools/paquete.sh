#!/usr/bin/env bash
# Arma la entrega de una versión en dist/entrega/ y el sitio de GitHub Pages en dist/pages/.
#   - La APK ya construida por tools/apk.sh (si existe) y su certificado.
#   - Windows, Mac y Linux ya armados por tools/escritorio.sh (si existen).
#   - La web en .zip (se juega abriendo index.html o subiéndola a cualquier hosting) y el juego en un solo archivo.
#   - SHA256SUMS.txt para comprobar que nada se alteró, y la página de descargas.
# La Eclipse vive dentro del juego desde la 3.0 (regla «Caos como remate» y su tinta); su dirección /eclipse/ se conserva.
# /historias/ es de HILVANA (repositorio Trivia-H): aquí no se toca.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"
V=$(node -p "require('./package.json').version")
E=dist/entrega; P=dist/pages
rm -rf "$E" "$P" dist/web dist/web-eclipse; mkdir -p "$E" "$P/eclipse" "$P/descargas"
node tools/build.js --web & node tools/build.js --web --variante=eclipse & node tools/build.js --salida="$E/NexusCaos-$V-un-archivo.html" & node tools/build.js & wait
cp -r dist/web/. "$P/"; cp -r dist/web-eclipse/. "$P/eclipse/"; touch "$P/.nojekyll"
(cd dist/web && zip -qr "$R/$E/NexusCaos-$V-web.zip" .)
for a in dist/NexusCaos-"$V".apk dist/escritorio/NexusCaos-"$V"-*; do if [ -f "$a" ]; then cp "$a" "$E/"; fi; done
if [ -f "$E/NexusCaos-$V.apk" ] && [ -n "${ANDROID_BT:-}" ]; then "$ANDROID_BT/apksigner" verify --print-certs "$E/NexusCaos-$V.apk" | grep -E "SHA-256|DN" > "$E/FIRMAS.txt"; fi
NOTAS=docs/versiones/v$V.md; if [ -f "$NOTAS" ]; then cp "$NOTAS" "$E/NOTAS.md"; fi
(cd "$E" && sha256sum $(ls | grep -v SHA256SUMS) > SHA256SUMS.txt)
cp "$E"/* "$P/descargas/"; node tools/descargas.js "$P/descargas"
ls -la "$E"
