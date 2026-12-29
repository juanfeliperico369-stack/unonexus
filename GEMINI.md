# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · NEXUS CAOS
Lee en este orden:
1. `docs/REGLAS-DE-TRABAJO.md`, las reglas del autor (mandan sobre todo);
2. `docs/RELEVO.md`, el estado, las llaves y los comandos;
3. `docs/PLAN-FASES.md`, qué sigue, con sus estados;
4. `docs/BIBLIA.md`, el juego.

> **Protocolo del autor (vale para toda IA y manda sobre lo viejo): `PROTOCOLO-AUTOR.md`.** Las skills del ecosistema están en `.claude/skills/` y `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS-ECOSISTEMA.md`.

- **Comprobar rápido:** `node tools/build.js && node tests/simular.js 50 1`. Todo `npm test` solo cuando el autor lo pida.
- **Skills:** están en `.claude/skills/` y en `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS.md`.
- **El juego hermano HILVANA** (Cartas para Historias) vive en el repositorio `Trivia-H`.
- **Ramas:** nadie sube directo a `main`. Rama y PR.
- **Al terminar:** marca los estados en el plan, deja una línea en `docs/BITACORA.md` y actualiza `docs/RELEVO.md`.
