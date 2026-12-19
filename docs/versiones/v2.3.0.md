# Nexus Caos 2.3.0 · «Liga» (19‑dic‑2026)

Las mismas dos ediciones del mismo juego: la **Original** (la del creador) y la **Eclipse** (la Caos como remate).

## Qué hay de nuevo
- **Liga de amigos.** Le pones nombre a una temporada y cada juego completo suma a la tabla. Cuenta lo que se
  juegue en el celular, por LAN o Bluetooth, o con las **cartas físicas** anotado en el Anotador.
  - Puntos de liga: campeón 5, 2.º 3, 3.º 2, los demás 1 y el descalificado 0.
  - La tabla se comparte por WhatsApp o se copia.
  - Se puede quitar el último juego si se anotó mal.
  - Al cerrar la temporada, su podio queda en «Temporadas pasadas».
  - El Solitario y el Reto del día no cuentan, porque tienen sus propias marcas.
- **Privacidad:** la política completa está en https://juanfeliperico369-stack.github.io/unonexus/privacidad.html
  y Ajustes la resume. El juego no tiene cuentas, publicidad ni analítica, y no envía nada a ningún servidor.
- **Seguridad:**
  - los datos de la liga se validan al importarlos, como todo lo demás (los nombres se acotan y lo raro se
    descarta);
  - Dependabot mantiene al día las acciones de la CI.
- **La portada** acomoda en una fila Anotador, Liga y Logros, también a 360 px.

## Las APK de esta versión
- **Las oficiales** (`com.infinitetree.nexuscaos` y `.eclipse`) las firma la CI con las llaves del titular. Basta
  con que el titular suba los secretos y cree la etiqueta `v2.3.0` (pasos en `docs/RELEVO.md`). Mientras tanto,
  las oficiales vigentes son las de la **2.2.0**.
- **Las de prueba** (`NexusCaos-prueba-2.3.0.apk` y `NexusCaos-Eclipse-prueba-2.3.0.apk`) están en `/descargas/`.
  - Están firmadas con una llave temporal y usan **otro paquete** (`….prueba`). Se instalan **al lado** de la
    oficial, sin reemplazarla, y se llaman «Nexus Caos (prueba)» y «Caos Eclipse (prueba)».
  - Sirven para probar la Liga ya. Sus datos no pasan solos a la oficial; para eso, usa Exportar e Importar.
