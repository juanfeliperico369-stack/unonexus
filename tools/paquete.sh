#!/usr/bin/env bash
# Arma la entrega de una versión en dist/entrega/ y el sitio completo de GitHub Pages en dist/pages/.
#   - Las APK ya construidas por tools/apk.sh (si existen) y sus certificados.
#   - La web de cada edición en .zip (se juega abriendo index.html o subiéndola a cualquier hosting).
#   - Los HTML de un solo archivo (doble clic, sin internet) de la Original y la Eclipse.
#   - SHA256SUMS.txt para comprobar que nada se alteró.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"
V=$(node -p "require('./package.json').version")
E=dist/entrega; P=dist/pages
rm -rf "$E" "$P"; mkdir -p "$E" "$P"
node tools/build.js --web
node tools/build.js --web --variante=eclipse
node tools/build.js --salida="$E/NexusCaos-$V-un-archivo.html"
node tools/build.js --variante=eclipse --salida="$E/NexusCaos-Eclipse-$V-un-archivo.html"
node tools/build.js   # deja index.html (Original) como estaba
cp -r dist/web/. "$P/"; mkdir -p "$P/eclipse" "$P/historias"; cp -r dist/web-eclipse/. "$P/eclipse/"
cp ideas/cartas-para-historias/index.html ideas/cartas-para-historias/app.js ideas/cartas-para-historias/contenido.js "$P/historias/"
touch "$P/.nojekyll"
(cd dist/web && zip -qr "$R/$E/NexusCaos-$V-web.zip" .)
(cd dist/web-eclipse && zip -qr "$R/$E/NexusCaos-Eclipse-$V-web.zip" .)
for a in dist/NexusCaos-"$V".apk dist/NexusCaos-Eclipse-"$V".apk; do [ -f "$a" ] && cp "$a" "$E/"; done
if ls "$E"/*.apk >/dev/null 2>&1 && [ -n "${ANDROID_BT:-}" ]; then
  for a in "$E"/*.apk; do echo "== $(basename "$a")"; "$ANDROID_BT/apksigner" verify --print-certs "$a" | grep -E "SHA-256|DN"; done > "$E/FIRMAS.txt"
fi
NOTAS=docs/versiones/v$V.md; [ -f "$NOTAS" ] && cp "$NOTAS" "$E/NOTAS.md"
(cd "$E" && sha256sum $(ls | grep -v SHA256SUMS) > SHA256SUMS.txt)
ls -la "$E"
