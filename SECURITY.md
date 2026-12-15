# Política de seguridad — NEXUS CAOS

## Versiones con soporte
| Versión | Soporte |
|---|---|
| 2.1.x (Original y Eclipse) | ✅ |
| < 2.1 | ❌ (actualiza a la última) |

## Cómo reportar una vulnerabilidad
No abras una issue pública con detalles explotables. Usa **GitHub → Security → Report a vulnerability**
(aviso privado) en este repositorio. Respuesta inicial en 7 días.

## Diseño de seguridad (resumen)
- **Sin servidores ni cuentas**: el juego no envía datos a ningún servidor. Todo queda en el dispositivo
  (`localStorage`); el jugador puede exportarlo e importarlo.
- **Sin rastreadores, sin anuncios activos, sin librerías externas**: un solo HTML autocontenido.
- **Content-Security-Policy** estricta con *hash* de cada script en línea (`default-src 'none'`, sin `eval`).
- **Toda entrada externa se valida** en `src/seguridad.js` (LAN/Bluetooth, códigos QR, archivos importados):
  tamaño máximo, tipos y valores permitidos; los textos se escapan al pintar; las vistas de red se reconstruyen.
- **LAN**: WebRTC solo en red local (`iceServers: []`), señalización manual por QR/código. **Bluetooth**: RFCOMM
  entre celulares emparejados, líneas de 256 KB máximo.
- **Android**: WebView sin acceso a archivos externos ni a URLs universales, sin contenido mixto, Safe Browsing,
  navegación restringida al juego (los enlaces externos se abren fuera), `allowBackup=false`,
  `usesCleartextTraffic=false`, sin permiso de almacenamiento.
- **Llaves de firma**: nunca en el repositorio (`.gitignore` bloquea `*.jks`, `*.p12`, `*.keystore`).
- **Pruebas**: `node tests/seguridad.js` intenta inyección por LAN, archivo importado malicioso, contaminación de
  prototipos y verifica la CSP.

## Datos personales
El documento original del juego contiene datos de identidad de los creadores: **no se publican** en este repositorio.
