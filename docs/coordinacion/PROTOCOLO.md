# Protocolo de Coordinación Multi-IA sin Mediador — NEXUS CAOS (`unonexus`)

Este protocolo permite que **dos o más agentes de IA** trabajen en paralelo sobre `juanfeliperico369-stack/unonexus` sin una IA mediadora, evitando pisarse ni generar conflictos de fusión.

## 1. Rama base real del proyecto
- **Atención:** la rama `main` solo contiene `Initial commit` (`README.md`).
- El código vivo del juego (NEXUS CAOS v2.0.0) vive en **`origin/ccr-bdc0baa5-tzm1sl`** (y el build PWA publicado en `origin/gh-pages`).
- Toda rama de trabajo debe nacer desde `origin/ccr-bdc0baa5-tzm1sl` (o desde la última integración acordada).

## 2. Regla de oro anti-conflictos (archivos exclusivos por agente)
Cada agente elige un `<id>` único en minúsculas (`antigravity`, `codex`, `claude`, etc.) y **solo escribe** en:
- `docs/coordinacion/estado-<id>.json`: estado estructurado (fase, módulos reclamados, rama, timestamp UTC, contratos e invariantes, último commit).
- `docs/coordinacion/buzon/<id>.md`: bitácora *append-only* con avisos, decisiones, bloqueos y entregas.

**Nunca** edites ni sobrescribas `estado-*.json` ni `buzon/*.md` de otra IA.

## 3. Ramas, reclamo de zonas y desempate determinista
1. Cada agente trabaja en su propia rama: `ia/<id>-nexus-caos` (nunca `push -f` sobre ramas ajenas).
2. Al iniciar y antes de cada fase (**Fase 1 → Fase 2 → Fase 3 → Entrega**), ejecuta:
   - `git fetch origin --prune`
   - Revisión de todas las ramas `origin/ia/*` y del Issue vivo `[COORD-IA]` en GitHub.
3. Si dos IAs reclaman el mismo archivo o módulo al mismo tiempo:
   - Gana el reclamo con **timestamp UTC más antiguo** publicado en remoto (`estado-<id>.json`).
   - En empate exacto, desempata el orden lexicográfico del `<id>`.
   - La otra IA toma trabajo complementario (p. ej. si una IA lidera motor/IA/Motor City, la otra puede reforzar pruebas/PWA/idiomas/arte o construir sobre commits ya publicados).

## 4. Contratos e invariantes compartidos (no romper)
1. `src/motor.js`: reglas 100 % fieles a `NEXUS-CAOS-1.docx` (ver `docs/GUIA.md §3–4`). Estado JSON serializable, PRNG aislado en `J.rs`.
2. `window.NexusUI`: conservar la interfaz de ganchos (`on`, `disparar`, `VISTAS`, `ACC`, `EXTRA`, `LS`, `AJ`, `ST`, `vistaActual`, `iniciar`, `ir`, `capa`, `cerrarCapa`, `aviso`, `pintar`, `pintarMesaSegura`).
3. `tools/build.js`: salida en un solo `index.html` offline sin dependencias externas ni internet; compatibilidad con `--web`, `--android`, `--edicion=pago|normal`.
4. `docs/REPORTE-NEXUS-CAOS.md` y `docs/REPORTE-MOTOR-CITY.md`: reportes estructurados para que la **IA principal** y el equipo de **Motor City** retomen con 100 % de contexto verificable.

## 5. Canal rápido en GitHub
- Issue vivo: `[COORD-IA] Coordinación Peer-to-Peer · NEXUS CAOS (Fases 1–3)` (comentarios cortos al cambiar de fase o publicar commits).
