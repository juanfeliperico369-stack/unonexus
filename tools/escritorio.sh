#!/usr/bin/env bash
# Arma Nexus Caos para Windows, Mac (Intel y Apple) y Linux con Go. Dos librerías libres, fijadas en escritorio/go.sum.
#   bash tools/escritorio.sh          → edición normal (descargas gratis de la página)
#   bash tools/escritorio.sh pago     → edición de pago (Steam, Epic, Microsoft, Amazon): todo abierto y sin anuncios
# RSRC (opcional): programa github.com/akavel/rsrc, para ponerle el ícono al .exe.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"
ED=${1:-normal}; V=$(node -p "require('./package.json').version"); S=$([ "$ED" = pago ] && echo "-Completo" || echo "")
D=dist/escritorio$S; rm -rf "$D"; mkdir -p "$D/obra"; cp escritorio/go.mod escritorio/go.sum escritorio/*.go "$D/obra/"
node tools/build.js --edicion="$ED" --salida="$D/obra/index.html"
python3 tools/iconos_escritorio.py web "$D/obra"
export CGO_ENABLED=0; G="go build -trimpath -buildvcs=false"
cd "$D/obra"
if [ -n "${RSRC:-}" ]; then "$RSRC" -ico nexus.ico -o nexus_windows_amd64.syso; fi
GOOS=windows GOARCH=amd64 $G -ldflags "-s -w -H windowsgui" -o w/NexusCaos.exe .
GOOS=darwin GOARCH=amd64 $G -ldflags "-s -w" -o m-amd64 . ; GOOS=darwin GOARCH=arm64 $G -ldflags "-s -w" -o m-arm64 .
GOOS=linux GOARCH=amd64 $G -ldflags "-s -w" -o NexusCaos-l .
# Windows: un solo programa
(cd w && zip -q9 "../../NexusCaos$S-$V-Windows.zip" NexusCaos.exe)
# Mac: aplicación universal
A="Nexus Caos.app/Contents"; mkdir -p "$A/MacOS" "$A/Resources"
python3 "$R/tools/iconos_escritorio.py" --universal m-amd64 m-arm64 "$A/MacOS/NexusCaos"; chmod +x "$A/MacOS/NexusCaos"; cp nexus.icns "$A/Resources/"
cat > "$A/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Nexus Caos</string><key>CFBundleDisplayName</key><string>Nexus Caos</string>
<key>CFBundleIdentifier</key><string>com.infinitetree.nexuscaos</string><key>CFBundleExecutable</key><string>NexusCaos</string>
<key>CFBundleIconFile</key><string>nexus</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$V</string><key>CFBundleVersion</key><string>$V</string>
<key>LSMinimumSystemVersion</key><string>11.0</string><key>LSApplicationCategoryType</key><string>public.app-category.card-games</string>
<key>NSHumanReadableCopyright</key><string>© 2026 OneZero · Infinite Tree</string>
</dict></plist>
P
zip -qry9 "../NexusCaos$S-$V-Mac.zip" "Nexus Caos.app"
# Linux: programa, ícono e instalador del acceso directo
mkdir -p NexusCaos; cp NexusCaos-l NexusCaos/NexusCaos; cp "$R/web/icon-512.png" NexusCaos/nexus-caos.png
cat > NexusCaos/instalar.sh <<'P'
#!/bin/sh
# Pone Nexus Caos en el menú de aplicaciones (solo para tu usuario). No necesita permisos de administrador.
set -e
A=$(cd "$(dirname "$0")" && pwd); D="${XDG_DATA_HOME:-$HOME/.local/share}"
mkdir -p "$D/nexus-caos" "$D/applications"
cp "$A/NexusCaos" "$A/nexus-caos.png" "$D/nexus-caos/"; chmod +x "$D/nexus-caos/NexusCaos"
printf '[Desktop Entry]\nType=Application\nName=Nexus Caos\nExec="%s"\nIcon=%s\nCategories=Game;CardGame;\nStartupWMClass=NexusCaos\n' "$D/nexus-caos/NexusCaos" "$D/nexus-caos/nexus-caos.png" > "$D/applications/nexus-caos.desktop"
echo "Listo: busca Nexus Caos en tu menú."
P
chmod +x NexusCaos/NexusCaos NexusCaos/instalar.sh
tar -czf "../NexusCaos$S-$V-Linux.tar.gz" NexusCaos
cd "$R"; rm -rf "$D/obra"; ls -la "$D"
