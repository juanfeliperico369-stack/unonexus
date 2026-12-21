# Nexus Caos 2.4.0 · «Elementos» (21‑dic‑2026)

## Qué hay de nuevo
- **Música original por elemento**, sintetizada en el momento (sin archivos, el HTML sigue en ~410 KB).
  - El tema sigue a la carta de la mesa y cambia al empezar el compás, sin cortes:
    - **Fuego:** pentatónica menor, rápida, con bajo de sierra.
    - **Agua:** dórica, con arpegios y eco.
    - **Tierra:** eólica, grave y lenta.
    - **Aire:** lidia, aguda y ligera.
    - **Caos:** por tonos enteros, lenta y desafinada, con mucho eco.
  - Cuando alguien queda con una carta («¡ÚLTIMA!»), entra la percusión.
  - Suena solo en la mesa y se calla al salir o al cambiar de app.
  - Se apaga en **Ajustes → Música**; el sonido general la apaga también.
- Las APK de prueba 2.4.0 (paquete `.prueba`) están en `/descargas/`. Las oficiales salen por la CI con la etiqueta
  `v2.4.0`, cuando estén los secretos.
# Nexus Caos 2.4.1 · Estable (21‑dic‑2026)
- **Arreglado:** en el Anotador, «Deshacer la última» sobre la partida que cerró el juego ahora también saca ese
  juego de la Liga. Antes, al volver a anotarlo, se contaba dos veces.
- **Skills:** se integró el kit para cualquier IA (`docs/SKILLS-IA.md`, `skills-externas.json`, la skill
  `coordinacion-multi-ia` y los plugins de `.claude/settings.json`).
- **Relevo:** queda un solo estado claro en `docs/RELEVO.md`, con los pasos para publicar una versión.
- El juego es el mismo de la 2.4.0 en todo lo demás.
