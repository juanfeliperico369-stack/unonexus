# Licencias de terceros

NEXUS CAOS no usa librerías externas. Solo incluye estas fuentes tipográficas (embebidas en base64 en `src/fuentes.css`):

| Nombre en el juego | Fuente original | Autor | Licencia |
|---|---|---|---|
| Titulos | Piedra | Ángel Koziupa y Alejandro Paul (Sudtipos) | SIL Open Font License 1.1 |
| Voz | Macondo | John Vargas Beltrán | SIL Open Font License 1.1 |
| Voz (ruso) | Underdog | Sergey Steblina y Jovanny Lemonad | SIL Open Font License 1.1 |
| Cuerpo | Alegreya Sans | The Alegreya Sans Project Authors (Huerta Tipográfica) | SIL Open Font License 1.1 |

La OFL permite incluir las fuentes en software, incluso comercial, siempre que no se vendan por sí solas y se conserven
sus avisos de copyright. `tools/fuentes.py` las recorta a las letras que usa el juego y les cambia el nombre interno a
«Nexus …», como pide la licencia cuando el nombre original está reservado. Texto completo: https://openfontlicense.org

Herramientas usadas solo para construir (no se distribuyen): Node.js, Playwright/Chromium (pruebas),
Android build-tools y plataforma 35 (Google), OpenJDK, `rsrc` (ícono de Windows, licencia MIT).

**Solo en la versión de Google Play** van tres librerías de Google, con sus propios términos: Play Billing 9.2.1,
Google Mobile Ads 25.6.0 y User Messaging Platform 4.0.0. La web, la APK directa y los programas de computador no las llevan.

Los programas de Windows, Mac y Linux se compilan con Go (BSD de 3 cláusulas, © The Go Authors: https://go.dev/LICENSE) y
llevan dos librerías para abrir la ventana: `go-webview2` y `go-winloader` en Windows (licencias MIT e ISC, © John Chadwick)
y `purego` en Mac y Linux (Apache 2.0, © The Ebitengine Authors). No traen navegador: usan el motor web del sistema.
