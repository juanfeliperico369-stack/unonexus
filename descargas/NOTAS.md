# Nexus Caos 2.2.0 · «Relevo firme» (19‑dic‑2026)

Dos ediciones del mismo juego, con otra firma y otro paquete Android, que se pueden instalar juntas:
- **Original** (`com.infinitetree.nexuscaos`): las reglas del creador, tal cual el documento.
- **Eclipse** (`com.infinitetree.nexuscaos.eclipse`): la propuesta en la que la Caos solo remata, con 2 cartas o menos.

## Qué cambió
- **Arreglado:** Escape (en PC) y el botón atrás (en Android) cerraban la ventana de fin de partida o la del
  campeón, y la mesa quedaba trabada sin «Siguiente partida». Ahora esas ventanas son fijas.
- **Arreglado:** al salir de una partida se limpian la cuenta regresiva automática, los globos de los bots y las
  animaciones que quedaban en pantalla.
- **Más robusto:** la carta inicial nunca puede ser una Caos ni dejar el juego en un bucle, aunque el mazo sea raro.
- **Accesibilidad:**
  - se ve el foco al jugar con el teclado;
  - si el sistema pide menos movimiento, se respeta;
  - las ventanas se anuncian como diálogos a los lectores de pantalla.
- **IA difícil:** copia sus simulaciones sin pasar por texto (mismas jugadas, menos memoria).
- **Publicación:**
  - pruebas automáticas en GitHub en cada cambio;
  - las APK se firman en GitHub con secretos, así las llaves no se vuelven a perder;
  - cada versión trae las sumas SHA‑256.
- **HILVANA:** así se llama ahora, de forma provisional, el prototipo de Cartas para Historias. Trae el prompt para
  su propia sesión.

## Firmas (llaves nuevas desde la 2.2.0)
Si tienes instalada una APK anterior, **exporta tus datos** (Ajustes → Exportar), desinstálala una vez, instala la
2.2.0 e importa tus datos.

| Edición | Huella SHA‑256 del certificado |
|---|---|
| Original | `9900c067107a9d592312a534b0bcc14427ef4ff3a9c4bb35adf1204a2c0e3ed8` |
| Eclipse | `127cb57379da5b8e5ddd5e17edda20f452135f6ecf0f4c01ef0ac8edc83fcc5d` |

## Pruebas
Pasaron todas:
- reglas: 38 casos y 400 partidas simuladas;
- seguridad: inyección, archivos maliciosos y CSP;
- interfaz, con la prueba nueva de las ventanas fijas;
- LAN, Bluetooth simulado y extras;
- las dos APK verificadas con apksigner (esquemas v2 y v3).
