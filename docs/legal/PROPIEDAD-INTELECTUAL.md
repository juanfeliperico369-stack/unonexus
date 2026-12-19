# NEXUS CAOS — Propiedad intelectual: qué se puede proteger y cómo
*Documento informativo preparado con base en la normativa colombiana y andina vigente a 2026. No reemplaza la
asesoría de un abogado en propiedad intelectual; verifica requisitos y tarifas oficiales antes de radicar.*

## 1. Resumen
| Qué | Figura | Dónde (Colombia) | ¿Recomendado? |
|---|---|---|---|
| Reglamento y textos del juego | Derecho de autor (obra literaria) | DNDA | ✅ Sí, gratis y ya |
| Arte: cartas, símbolos, logo, reversos, caja | Derecho de autor (obra artística) | DNDA | ✅ Sí |
| Videojuego (código, interfaz, arte digital) | Derecho de autor (soporte lógico) | DNDA | ✅ Sí |
| Nombre "Nexus Caos" y logo | Marca | SIC | ✅ Sí, antes de lanzar en tiendas |
| Diseño de las cartas y de la caja | Diseño industrial | SIC | ⚠️ Opcional; exige novedad |
| Reglas o mecánica del juego | Patente | SIC | ❌ No es patentable |
| Software "como tal" | Patente | SIC | ❌ No es patentable |

## 2. Patentes: lo que dice la norma
La **Decisión 486 de 2000 de la Comunidad Andina** (régimen común de propiedad industrial, aplicable en Colombia)
establece en su **artículo 15** que no se consideran invenciones, entre otros:
- *"los planes, reglas y métodos para el ejercicio de actividades intelectuales, juegos o actividades
  económico-comerciales"*;
- *"los programas de ordenadores o el soporte lógico, como tales"*.

**Conclusión**: las reglas de Nexus Caos (quién vence a quién, puntaje, modos, la Caos) y el software como tal
**no se pueden patentar** en Colombia ni en la CAN. Esto no los deja sin protección: el texto del reglamento, el
arte y el código están protegidos por **derecho de autor** desde su creación, y el nombre por **marca**.

**Patentes posibles (análisis honesto)**:
1. *Modelo de utilidad o patente de invención*: solo para una solución técnica nueva y con aplicación industrial;
   por ejemplo, un mecanismo físico novedoso de la caja o del mazo. La caja de dos tapas a presión descrita en el
   documento probablemente **no** es nueva; no se recomienda invertir aquí sin un estudio de novedad.
2. *Diseño industrial*: protege la **apariencia** de un producto (por ejemplo, el diseño del frente "universal",
   los reversos baja/media/alta o la caja). Exige **novedad**: mostrar el diseño en público puede afectar la
   posibilidad de registrarlo; consulta cuanto antes si te interesa.

## 3. Derecho de autor (lo más importante y gratuito)
- **Norma**: Ley 23 de 1982 y Decisión Andina 351 de 1993. La protección nace con la **creación**; el registro
  ante la **Dirección Nacional de Derecho de Autor (DNDA)** es **declarativo**: da fecha cierta, publicidad y es
  una prueba sólida en un conflicto.
- **Registro en línea y gratuito** en la DNDA. Recomendado registrar tres obras:
  1. *Obra literaria*: "NEXUS CAOS — Reglamento del juego de cartas" (texto del documento original + Biblia).
  2. *Obra artística*: "NEXUS CAOS — Diseño de cartas, símbolos, logotipo, reversos y caja".
  3. *Soporte lógico*: "NEXUS CAOS — Videojuego (web y Android)".
- **Duración**: toda la vida del autor y 80 años después de su muerte (personas naturales).
- **Derechos morales** (no se venden ni caducan): paternidad, integridad, ineditud, modificación y retracto.
  **Derechos patrimoniales** (se pueden ceder o licenciar): reproducción, distribución, comunicación pública y
  transformación.
- **Coautoría**: el documento original registra dos creadores. Definan por escrito el porcentaje de titularidad y
  quién administra los derechos (sugerido: un acuerdo de cotitularidad, o una cesión a una persona jurídica,
  por ejemplo "Infinite Tree" si se constituye).

Guía paso a paso y textos listos: `REGISTRO-DERECHOS-DE-AUTOR.md`.

## 4. Marca "Nexus Caos"
- **Entidad**: Superintendencia de Industria y Comercio (SIC). Vigencia de 10 años renovables.
- **Clases de Niza sugeridas**: **9** (software y videojuegos descargables), **28** (juegos, naipes y cartas de
  juego) y **41** (servicios de entretenimiento y juegos en línea).
- **Antes de radicar**: busca antecedentes en el sistema de la SIC (nombre y logo).
- **Tipo**: *mixta* (nombre + logo) o *nominativa* (solo el nombre). La nominativa protege el nombre en cualquier forma.
- **Fuera de Colombia**: con el **Protocolo de Madrid** se puede extender a otros países desde la SIC.

## 5. Protección práctica que ya existe
- **Historial de Git y GitHub** con fecha de cada cambio (desde noviembre de 2026) y despliegues de GitHub Pages:
  prueba de autoría y de fecha.
- **Documento original** fechado del 20 al 23 de agosto de 2025.
- **Aviso de copyright** y licencia de "todos los derechos reservados" en el repositorio (`LICENSE`).
- **APK firmadas** con llaves privadas en poder del titular. Desde la 2.2.0 cada versión publicada en GitHub
  Releases trae `SHA256SUMS.txt` y `FIRMAS.txt`: la huella del certificado prueba qué APK son auténticas.
- **Etiquetas de Git** (`v2.2.0`…): fijan la fecha y el contenido exacto de cada versión.
- **APK de prueba** (desde la 2.3.0): si una sesión no tiene las llaves del titular, firma con una llave temporal
  y otro paquete (`….prueba`). Así ninguna APK que no sea del titular puede hacerse pasar por la oficial ni
  reemplazarla.

## 6. Lista de acción
1. [ ] Acuerdo escrito entre coautores (titularidad y administración).
2. [ ] Registrar las 3 obras en la DNDA (gratis).
3. [ ] Buscar antecedentes y radicar la marca en la SIC (clases 9, 28 y 41).
4. [ ] Decidir si vale la pena el diseño industrial de los reversos y la caja (antes de imprimir y mostrar masivamente).
5. [ ] Guardar en lugar seguro: el documento original, los certificados, las llaves de firma y una copia del repositorio.
6. [ ] Subir las llaves de firma como secretos del repositorio (ver `.github/workflows/publicar-apk.yml`): así no se
   pierden con un contenedor y cada versión se firma igual.
7. [ ] HILVANA (Cartas para Historias): cuando tenga nombre final, registrar en la DNDA el reglamento y el texto de
   las 50 cartas y los 100 propósitos (obra literaria) y buscar antecedentes de la marca.
