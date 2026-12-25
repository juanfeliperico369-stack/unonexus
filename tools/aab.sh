#!/usr/bin/env bash
# Paquete para Google Play (AAB) con compras y anuncios. Sale en dist/play/. Pasos y cuentas: docs/PLAY.md
# Variables: ANDROID_HOME (con platforms/android-36 y build-tools/36.0.0), NEXUS_KS y NEXUS_KS_PASS (la llave Original).
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); P=$R/android/play
export NEXUS_VERSION=3.0.1 NEXUS_CODE=16   # cada envío a Play necesita un CODE más alto que el anterior
: "${ANDROID_HOME:?Falta ANDROID_HOME}"; : "${NEXUS_KS:?Falta NEXUS_KS}"; : "${NEXUS_KS_PASS:?Falta NEXUS_KS_PASS}"
B=$R/dist/play; mkdir -p "$B/juego"; export NEXUS_ASSETS=$B/juego
node "$R/tools/build.js" --android --canal=play --salida="$B/juego/index.html"
gradle -p "$P" --no-daemon --console=plain --project-cache-dir "$B/cache" ${GRADLE_EXTRA:-} bundleRelease lintVitalRelease
SUF=""; grep -q '^admob.app=ca-app-pub-3940256099942544' "$P/nexus.properties" && SUF="-anuncios-de-prueba"
cp "$P/build/outputs/bundle/release/"*.aab "$B/NexusCaos-$NEXUS_VERSION-play$SUF.aab"
[ -z "$SUF" ] || echo "OJO: lleva los códigos de anuncios DE PRUEBA de Google. Sirve para la prueba interna, no para publicar."
ls -la "$B"/*.aab
