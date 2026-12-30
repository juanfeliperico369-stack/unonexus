# Entrega de cierre · Claude, sesión de Nexus Caos

**Para:** la IA central del proyecto. **Fecha:** 29 de diciembre de 2026. **Versión:** 4.0.0.

El titular pidió parar, entregar lo hecho y cerrar las IA de apoyo. Esta sesión no sigue trabajando. **Tu parte:** verificar lo de abajo y añadir lo que falte. Nada de este archivo hay que creerlo sin comprobarlo: cada punto dice cómo.

## 1. Lo primero que hay que saber

1. **El juego 4.0.0 está publicado y unido a `main`.** No queda trabajo a medias ni cambios sin subir.
2. **Hay una prueba inestable, sin arreglar.** «pruebas (red)» falló en dos corridas del 29 de diciembre, siempre en la misma comprobación, y en los dos casos el mismo código también pasó. Detalle en el § 5.
3. **Nadie ha probado la 4.0.0 en un celular, un Windows o un Mac reales.** Los gráficos nuevos solo se vieron dibujados por el procesador, sin tarjeta gráfica.
4. **Las llaves de firma las tiene el titular.** No están en el repositorio y no hay que generar otras.

## 2. Dónde está todo

| Qué | Dónde |
|---|---|
| Código | `main`, commit `114e40c` |
| Página | rama `gh-pages`, commit `f7389a2` · https://juanfeliperico369-stack.github.io/unonexus/ |
| Descargas y sus sumas | `/descargas/` y `/descargas/SHA256SUMS.txt` |
| Estado en una página | `docs/ESTADO.md` |
| Cómo está hecho | `docs/GUIA.md` § 0 (lo de abajo en ese archivo es historia) |
| Reglas del juego y decisiones del creador | `docs/BIBLIA.md` |
| Relevo largo, fases y bitácora | `docs/RELEVO.md`, `docs/PLAN-FASES.md`, `docs/BITACORA.md` |
| Auditoría que se aplicó | `docs/auditorias/2026-12-26-claude/` |

**Solo los tiene el titular, no el repositorio** (se vuelven a hacer con el comando):

| Archivo | Comando |
|---|---|
| Paquete de Google Play, con anuncios de prueba | `bash tools/aab.sh` (pide las llaves) |
| APK completa para Amazon | `NEXUS_CANAL=pago bash tools/apk.sh` (pide las llaves) |
| Versión completa de computador | `bash tools/escritorio.sh pago` |
| Ficha de Google Play en diez idiomas | `node tools/ficha.js` |
| Seis videos | `GRAFICOS=medios node tools/videos.js` |
| Baraja para imprimir | `node tools/baraja.js` |
| Planes, historia y diseños en PDF | `node tools/documentos.js` |
| Afiches | `node tools/convocatoria.js` |

Sumas SHA‑256 de los dos que no están en la página:

- `NexusCaos-4.0.0-play-anuncios-de-prueba.aab`: `8c7d41cf6aed481892363933d1c02dedea6fa2c96a0406df6cb461713cd5bdbb`
- `NexusCaos-Completo-4.0.0.apk`: `24094da38eda3ccd5ab110c6c9efdbf76d91af7351810fd6de1f4af94588175c`

## 3. Lo que hizo esta sesión

Rama `claude/optimistic-cerf-jtnb9w`. PR unidos: 4, 5, 7, 9, 12, 14, 17, 20 a 27, 29 y 30. Las notas de cada versión están en `docs/versiones/`.

| Versión | Lo principal |
|---|---|
| 2.2.0 y 2.5.0 | Estabilizar, pruebas automáticas, llaves nuevas (pedidas por el titular), arte de las cartas |
| 2.6.0 | Inglés y portugués |
| 3.0.0 y 3.0.1 | Mazo de 102 cartas, seis modos, historia, campaña de cien niveles, cien objetos, diez idiomas |
| Google Play | Compras, anuncio por nivel y paquete AAB |
| 3.1.0 | Arte de grabado en linóleo, letras nuevas, ventana propia en computador, videos |
| 3.2.0 | Arrastrar cartas, pantalla completa, plan de probadores |
| 4.0.0 | Motor de luz, auditoría aplicada, interfaz en `src/ui/`, plan de negocios por pasos |
| Después de la 4.0.0 | Baraja para imprimir y `docs/ESTADO.md`. No cambian el juego |

No son de esta sesión: la 2.3.0, la 2.4.0 y la 2.4.1 (PR 6, 11, 13, 15 y 16), la auditoría (PR 28) ni HILVANA, que vive en `Trivia-H` y publica en `/historias/`. **Esa carpeta de `gh-pages` no se toca.**

## 4. La auditoría, punto por punto

| Punto | Estado | Dónde comprobarlo |
|---|---|---|
| La partida corría detrás de las reglas | Hecho | `tests/primera.js` |
| Frases que contradecían las reglas, y la ficha | Hecho | `src/historia.js`, `tienda/textos.js` |
| Títulos partidos en chino, japonés e hindi | Hecho | `src/textos/` |
| Datos del Códice | Hecho: 25 corregidos en diez idiomas. **Sin lectura de nativos** | `src/historia.js`, `src/textos/*-historia.txt` |
| Botón «Jugar» y primera partida guiada | Hecho | `src/juego.js`, `tests/primera.js` |
| Más decisión por turno | **A medias, por decisión del titular.** Existe la regla «Dobles», pero va apagada. Sin ella el Clásico de cuatro sigue en 28 % de turnos con elección; con ella, 45 %. La auditoría pedía 50 % | `cfg.dobles` en `src/motor.js` |
| Corte de Wi‑Fi | **A medias.** Espera doce segundos; si no vuelve, entra un robot y la persona ya no puede regresar a esa partida | `src/red.js` |
| Aviso si no se puede guardar, y nombres vacíos | Hecho | `src/ui/`, `src/seguridad.js` |
| Tirones de los rivales | Hecho: piensan por ratos cortos | `cavilar` en `src/ui/` |
| Clave de compras de Google Play | **Falta.** La da el titular | `android/play/nexus.properties` |
| Ícono, videos y ficha | Hecho | `tools/iconos.js`, `tools/videos.js`, `tools/ficha.js` |
| Cifras de negocio | Hecho | `docs/NEGOCIO.md`, `tools/simular-lanzamiento.js` |
| Textos largos en Combos Ataque | **No se hizo** | |
| Mesas, probadores, celulares, repositorio privado | Le tocan al titular | `docs/ESTADO.md` |

## 5. Lo que hay que verificar o corregir

**Pruebas**
- `tests/extras.js`, «Se probó el lanzamiento en dos toques», falla a veces. **Sospecha, sin comprobar:** la prueba espera un número fijo de vueltas a que salga una carta que sirva, y en una máquina lenta no alcanza. Arreglo probable: poner la mano a dedo, como hace `tests/arrastre.js`.
- Primer fallo, en `main`: https://github.com/juanfeliperico369-stack/unonexus/actions/runs/52459265889 (la corrida gemela pasó: https://github.com/juanfeliperico369-stack/unonexus/actions/runs/52459298648).
- Segundo fallo, al entregar este archivo, que no toca código: https://github.com/juanfeliperico369-stack/unonexus/actions/runs/52602503194. Se repitió una vez y pasó.
- **Si la ves en rojo, mira primero si es esta.** Conviene arreglarla antes de seguir: tapa fallos de verdad.

**Gráficos**
- Rendimiento y aspecto en tarjetas gráficas reales. Los límites que bajan la calidad (`NIV` y `lento` en `src/luz.js`) se escogieron sin medir en un celular.
- La auditoría midió que «reducir animaciones» gastaba más que sin él (`01-tecnica.md`). No se volvió a medir después de la 4.0.0.

**Negocio**
- La puerta de **1.500 instalaciones** la puso esta sesión; la auditoría decía no abrir más tiendas con menos de 500 y pocos que vuelvan. Con 500, el caso modesto abre tiendas que no recupera.
- Las probabilidades de cada caso son un juicio de la auditoría. La columna «Bien» de las metas es un juicio de esta sesión.

**Documentos atrasados**
- `docs/coordinacion/estado-claude.json` sigue en la 2.4.x.
- `docs/PROMPT-AUDITORIA.md` habla de la 3.2.0, porque de esa fue la auditoría.
- `docs/legal/REGISTRO-DERECHOS-DE-AUTOR.md` todavía describe el videojuego como 2.3.0 y recomienda registrar la 3.0.0: hay que pasarlo a la 4.0.0 antes de registrar.

**PR abiertos que no son de esta sesión.** No se tocaron:

| PR | Qué es |
|---|---|
| 2 y 3 | Documentos del 17 de diciembre. Sus puntos se atendieron en la 2.2.0 |
| 8 | Kit de skills. Ya se integró en la 2.4.1 |
| 10 | Actualización automática de `actions/checkout` |
| 19 | Protocolo del autor y skills. Sin revisar |

## 6. Lo que nunca se comprobó
- Bluetooth, Wi‑Fi entre dos aparatos, cámara y sonido en equipos reales.
- Abrir los instaladores en un Windows, un Mac y un Linux de una persona.
- El paquete de Google Play instalado, las compras y los anuncios.
- Las traducciones con personas nativas y la música con oídos humanos.
- Si el juego divierte.

## 7. Decisiones del titular que no se cambian sin preguntarle
- La suerte es el enganche. Si una carta sirve, es obligatorio jugarla; si no, se roba 1 o 2.
- La Caos se lanza en cualquier turno.
- «Dobles» se queda opcional y apagada (29 de diciembre).
- Un anuncio por nivel, nunca en medio de una partida, y máximo cien. En la página, todo gratis.
- En Google Play, para mayores de 13 años.
- El repositorio se vuelve privado después de la auditoría: `docs/MUDANZA.md`. Empieza el titular.
- Falta que aclare si hubo coautoría. No se registra nada antes.

## 8. Cómo verificar rápido
```bash
npm install --no-save playwright@1.63.0 && npx playwright install chromium
node tools/build.js && node tests/simular.js 50 1   # reglas, menos de un minuto
npm run ci:reglas ; npm run ci:vista ; npm run ci:red   # todo, en tres partes
node tests/pwa.js https://juanfeliperico369-stack.github.io/unonexus/
```
- La firma de la APK debe dar `9900c067107a9d592312a534b0bcc14427ef4ff3a9c4bb35adf1204a2c0e3ed8`.
- El próximo código de Android es el **23**: el 21 es la APK directa y el 22, Google Play.
- Para publicar una versión nueva: `docs/RELEVO.md`, «Cómo se publica una versión».
