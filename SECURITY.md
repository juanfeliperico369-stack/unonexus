# Política de seguridad — NEXUS CAOS

## Versiones con soporte
| Versión | Soporte |
|---|---|
| 2.2.x (Original y Eclipse) | ✅ |
| < 2.2 | ❌ (actualiza a la última) |

## Cómo reportar una vulnerabilidad
No abras una issue pública con detalles explotables. Usa **GitHub → Security → Report a vulnerability**
(aviso privado) en este repositorio. Respuesta inicial en 7 días.

## Diseño de seguridad (resumen)
- **Sin servidores ni cuentas**: el juego no envía datos a ningún servidor. Todo queda en el dispositivo
  (`localStorage`); el jugador puede exportarlo e importarlo.
- **Sin rastreadores, sin anuncios activos, sin librerías externas**: un solo HTML autocontenido. La excepción es la app de Google Play (`android/play/`), que suma las compras y los anuncios de Google; la APK directa no los lleva.
- **Content-Security-Policy** estricta con *hash* de cada script en línea (`default-src 'none'`, sin `eval`).
- **Toda entrada externa se valida** en `src/seguridad.js` (LAN/Bluetooth, códigos QR, archivos importados):
  tamaño máximo, tipos y valores permitidos; los textos se escapan al pintar; las vistas de red se reconstruyen.
- **LAN**: WebRTC solo en red local (`iceServers: []`), señalización manual por QR/código. **Bluetooth**: RFCOMM
  entre celulares emparejados, líneas de 256 KB máximo.
- **Android**: WebView sin acceso a archivos externos ni a URLs universales, sin contenido mixto, Safe Browsing,
  navegación restringida al juego (los enlaces externos se abren fuera), `allowBackup=false`,
  `usesCleartextTraffic=false`, sin permiso de almacenamiento.
- **Llaves de firma**: nunca en el repositorio (`.gitignore` bloquea `*.jks`, `*.p12`, `*.keystore`). Desde la 2.2.0
  la firma se hace en GitHub Actions con secretos (`.github/workflows/publicar-apk.yml`), en un entorno
  `publicacion` que el titular puede proteger con aprobación manual. La llave se borra del ejecutor al terminar.
- **Autenticidad**: cada versión (en `/descargas/` de la web y en *Releases*) trae `SHA256SUMS.txt` y `FIRMAS.txt`. Una APK auténtica tiene estas huellas:
  - Original: `9900c067107a9d592312a534b0bcc14427ef4ff3a9c4bb35adf1204a2c0e3ed8`
  - Eclipse: `127cb57379da5b8e5ddd5e17edda20f452135f6ecf0f4c01ef0ac8edc83fcc5d`
  - **APK de prueba** (desde la 2.3.0, `NEXUS_PRUEBA=1`): llave temporal, paquete `….prueba` y nombre «(prueba)».
    Huella (la misma desde la 2.3.0): `ea1e30ec451dcbc02b65ce638cd002fa3b5c219add92e89f93f3d36b93722ce8`. **No es oficial**: no
    puede reemplazar a la oficial y no se debe publicar en tiendas.
- **Privacidad**: el juego no recoge datos (política en `/privacidad.html`); la liga, el anotador y todo lo demás
  se guardan solo en el dispositivo y se validan al importarlos.
- **CI**: Dependabot (`.github/dependabot.yml`) propone al día las acciones; acciones fijadas por SHA, permisos mínimos (`contents: read` salvo al publicar), sin credenciales
  persistentes en el checkout.
- **Pruebas**: `node tests/seguridad.js` intenta inyección por LAN, archivo importado malicioso, contaminación de
  prototipos y verifica la CSP.

## Datos personales
El documento original del juego contiene datos de identidad de los creadores: **no se publican** en este repositorio.

## Ajustes de GitHub que debe activar el titular (no se pueden hacer desde el código)
1. Settings → Code security: **Secret scanning** y **Push protection** activados; **Dependabot alerts** activado.
2. Settings → Branches: regla para `main` que exija PR y la prueba «Pruebas» en verde; sin *force push*.
3. Settings → Environments → `publicacion`: *Required reviewers* = el titular (nadie publica sin su aprobación).
4. Settings → Secrets → Actions: los 4 secretos de firma (ver el encabezado de `publicar-apk.yml`).
5. Settings → Security → **Private vulnerability reporting** activado.
