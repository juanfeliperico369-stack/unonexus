# 06 · Proyecto

## Documentos · 5/10
[C] Unas 33.000 palabras de documentos. Contradicciones y textos viejos:

| Dónde | Dice | Realidad |
|---|---|---|
| `docs/GUIA.md:64,95` | mazo de 50, no se rebaraja | 102 cartas; la §17 dice otra cosa |
| `docs/legal/REGISTRO-DERECHOS-DE-AUTOR.md:14` | descripción con 50 cartas (versión 2.3.0) | 102 cartas, 3.2.0 |
| `docs/legal/REGISTRO-DERECHOS-DE-AUTOR.md:7` | menciona coautoría | el juego solo acredita a OneZero: **aclararlo antes de registrar** |
| `SECURITY.md:6` | soporte 2.2.x | 3.2.0 |
| `web/privacidad.html:17` | versión 3.0 | 3.2.0 |
| `docs/NEGOCIO.md:7` | «no pierde plata aunque le vaya mal» | su propia tabla da −170 USD (línea 41) |
| `tienda/textos.js` | aire «aviva»; combos de rayo y hielo | ver errores 2 y 3 |

Sobran: `MERCADO-Y-LANZAMIENTO.md`, `REPORTE-ESTADO.md` y `SUGERENCIAS.md` se pisan con NEGOCIO, LANZAMIENTO y PLAN-FASES. [O] Dejar uno por tema.

## Orden, licencias y legal · 6/10
- [C] Hay licencia propia y lista de terceros. No revisé cada licencia contra su fuente. No soy abogado.
- [O] **Dependencia:** una sola persona, que no programa, y el trabajo lo hacen IAs. Si faltan, el código es difícil de retomar. Las pruebas ayudan.
- [O] La coautoría sin resolver es el riesgo legal más concreto.

## Qué no debería verse en público
[C] Hoy se ven: código con comentarios, pruebas, plan de negocio y cifras, textos legales (coautoría y plantillas de reclamo), historial con un correo personal. `docs/MUDANZA.md` ya planea volverlo privado; hazlo. Ojo: lo ya copiado no se recoge, y el código del juego web siempre se puede leer.
