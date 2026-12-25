# Licencias de terceros

NEXUS CAOS no usa librerías externas. Solo incluye estas fuentes tipográficas (embebidas en base64 en `src/fuentes.css`):

| Nombre en el juego | Fuente original | Autor | Licencia |
|---|---|---|---|
| Titulos | TeX Gyre Heros Condensed | B. Jackowski y J. M. Nowacki (GUST e-foundry) | GUST Font License (libre, permite redistribución) |
| Cuerpo | Inter | The Inter Project Authors (rsms/inter) | SIL Open Font License 1.1 |
| Maquina | Courier Prime | The Courier Prime Project Authors | SIL Open Font License 1.1 |
| Revista | Playfair Display | The Playfair Display Project Authors | SIL Open Font License 1.1 |

Las licencias OFL y GUST permiten incluir las fuentes en software (incluso comercial) siempre que no se vendan
las fuentes por sí solas y se conserven sus avisos de copyright. Textos completos:
- OFL 1.1: https://openfontlicense.org
- GUST Font License: https://www.gust.org.pl/projects/e-foundry/licenses

Herramientas usadas solo para construir (no se distribuyen): Node.js, Playwright/Chromium (pruebas),
Android build-tools y plataforma 35 (Google), OpenJDK, `rsrc` (ícono de Windows, licencia MIT).

**Solo en la versión de Google Play** van tres librerías de Google, con sus propios términos: Play Billing 9.2.1,
Google Mobile Ads 25.6.0 y User Messaging Platform 4.0.0. La web, la APK directa y los programas de computador no las llevan.

Los programas de Windows, Mac y Linux se compilan con Go y solo usan su librería estándar (licencia BSD de 3 cláusulas,
© The Go Authors: https://go.dev/LICENSE). No traen navegador: usan el que tenga el equipo.
