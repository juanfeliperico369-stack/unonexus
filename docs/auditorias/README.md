# Auditorías de Nexus Caos

Cada auditoría vive en su carpeta: `AAAA-MM-DD-<quién>/`. Empieza siempre por su `RESUMEN.md`.

- **Cómo pedir una:** copia `docs/PROMPT-AUDITORIA.md` en la otra IA.
- **Qué se hace con ella:** los hallazgos comprobados pasan a `docs/PLAN-FASES.md` con su estado. `supuestos.json` alimenta la simulación definitiva (`tools/simular-lanzamiento.js`) y `docs/NEGOCIO.md`.
- **No se editan:** una auditoría es la foto de un día. Las respuestas van en un archivo `RESPUESTA.md` al lado.

| Fecha | Quién | Versión | Estado |
|---|---|---|---|
| Pendiente | Otra IA | 3.2.0 | 👤 Pasarle el prompt |
