#!/usr/bin/env bash
# Construye la APK de NEXUS CAOS sin Gradle: aapt2 + javac + d8 + zipalign + apksigner.
# Variables: ANDROID_BT (carpeta de build-tools), ANDROID_JAR (android.jar de la plataforma 35),
#            NEXUS_KS (keystore .jks, NO va en el repo) y NEXUS_KS_PASS (su contraseña).
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd)
BT=${ANDROID_BT:?Falta ANDROID_BT}; JAR=${ANDROID_JAR:?Falta ANDROID_JAR}; KS=${NEXUS_KS:?Falta NEXUS_KS}
VERSION=3.2.0; CODE=19
# Variante: original (com.infinitetree.nexuscaos) o eclipse (com.infinitetree.nexuscaos.eclipse): mismo juego, otra firma
VARIANTE=${NEXUS_VARIANTE:-original}
PKG=com.infinitetree.nexuscaos; ETIQUETA="Nexus Caos"; SUF=""
if [ "$VARIANTE" = eclipse ]; then PKG=com.infinitetree.nexuscaos.eclipse; ETIQUETA="Caos Eclipse"; SUF="-Eclipse"; fi
# NEXUS_CANAL: web (descarga directa, por defecto) · pago (Amazon: todo abierto, sin anuncios ni compras; otro paquete) · play (Google Play: tools/aab.sh)
if [ "${NEXUS_CANAL:-web}" = pago ]; then PKG=$PKG.completo; SUF="$SUF-Completo"; fi
# NEXUS_PRUEBA=1: APK de prueba firmada con una llave temporal (cuando las llaves del titular no están a mano).
# Otro paquete (.prueba) y otro nombre: se instala al lado de la oficial y nunca la reemplaza ni choca con su firma.
if [ "${NEXUS_PRUEBA:-0}" = 1 ]; then PKG=$PKG.prueba; ETIQUETA="$ETIQUETA (prueba)"; SUF="$SUF-prueba"; fi
ALIAS=${NEXUS_KS_ALIAS:-nexuscaos}
B=$R/dist/apk-build; rm -rf "$B"; mkdir -p "$B/gen/com/infinitetree/nexuscaos" "$B/classes" "$B/dex" "$B/assets"
node "$R/tools/build.js" --android --canal="${NEXUS_CANAL:-web}" --edicion=$([ "${NEXUS_CANAL:-web}" = pago ] && echo pago || echo normal) --variante="$VARIANTE" --salida="$B/assets/index.html"
sed "s/android:label=\"Nexus Caos\"/android:label=\"$ETIQUETA\"/" "$R/android/AndroidManifest.xml" > "$B/AndroidManifest.xml"
"$BT/aapt2" compile --dir "$R/android/res" -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" --manifest "$B/AndroidManifest.xml" --rename-manifest-package "$PKG" --java "$B/gen" \
  --min-sdk-version 24 --target-sdk-version 35 --version-code $CODE --version-name $VERSION \
  -A "$B/assets" "$B/res.zip" --auto-add-overlay $([ "${NEXUS_PRUEBA:-0}" = 1 ] && echo --debug-mode)
echo "package com.infinitetree.nexuscaos; final class BuildConfigNexus { static final String VERSION = \"$VERSION\"; }" > "$B/gen/com/infinitetree/nexuscaos/BuildConfigNexus.java"
javac --release 11 -encoding UTF-8 -nowarn -cp "$JAR" -d "$B/classes" $(find "$R/android/java" "$B/gen" -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$B/dex" $(find "$B/classes" -name '*.class')
cp "$B/base.apk" "$B/sin-alinear.apk"
(cd "$B/dex" && zip -q -j "$B/sin-alinear.apk" classes.dex)
"$BT/zipalign" -f 4 "$B/sin-alinear.apk" "$B/alineada.apk"
"$BT/apksigner" sign --ks "$KS" --ks-pass env:NEXUS_KS_PASS --ks-key-alias "$ALIAS" --out "$R/dist/NexusCaos$SUF-$VERSION.apk" "$B/alineada.apk"
"$BT/apksigner" verify --verbose "$R/dist/NexusCaos$SUF-$VERSION.apk" | head -4
ls -la "$R/dist/NexusCaos$SUF-$VERSION.apk"
