# Mudanza a un repositorio privado

*26 de diciembre de 2026. Pendiente: va después de la auditoría (decisión del titular) y empieza con el paso 1.*

**La idea:** el repositorio de hoy se vuelve privado con todo adentro (código, planes, historial y PR). Después se crea uno nuevo, público y con el nombre de siempre, solo para la página. Así no se borra ni se reescribe nada, y **la dirección del juego no cambia**: la usan los videos, los afiches, la app y la política de privacidad.

| Privado: `nexus-caos` | Público: `unonexus` |
|---|---|
| Código, pruebas y herramientas | La página del juego y `/eclipse/` |
| Planes, negocio, legal, historia y auditorías | `/descargas/` y `/privacidad.html` |
| Todo el historial, que prueba la autoría | `/historias/` (HILVANA, de la otra sesión) |

## Pasos
1. 👤 En GitHub, `unonexus` → *Settings* → *General*: cambia el nombre a `nexus-caos`.
2. 👤 Ahí mismo, al final: *Change repository visibility* → *Private*. Desde aquí la página queda fuera de línea.
3. 👤 Avísale a la IA. Ella ofrece el repositorio nuevo `unonexus`, y tú lo creas **público**.
4. 🤖 Sube la página tal como está, con un README corto, el aviso legal y nada de código aparte.
5. 👤 En el nuevo: *Settings* → *Pages* → rama `gh-pages`, carpeta `/ (root)`.
6. 🤖 Comprueba en vivo la página, las descargas, la privacidad e HILVANA, y cambia las rutas de publicación en los documentos.

Entre el paso 2 y el 5 la página no abre. Conviene hacerlos seguidos.

## Lo que hay que saber
- **GitHub Pages gratis solo funciona en repositorios públicos.** Por eso la página no puede vivir en el privado.
- **El código del juego web se puede leer siempre,** porque el navegador lo necesita. Lo protegen la licencia y los registros. Se esconden los planes, el código ordenado, las pruebas y el historial.
- **Lo que alguien haya copiado antes** no se puede recoger.
- **Las pruebas automáticas** son gratis sin límite en público; en privado GitHub da una cantidad de minutos al mes. La del celular emulado es la que más gasta: conviene correrla solo a mano.
- **La otra sesión** publica HILVANA en `gh-pages` de `unonexus`: hay que avisarle el día de la mudanza.
