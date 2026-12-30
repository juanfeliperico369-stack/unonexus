# Nexus Caos en Google Play · Paso a paso

*29 de diciembre de 2026. 👤 = tú · 🤖 = la IA. El archivo que se sube es el `.aab` de `dist/play/`.*

## Lo que ya está hecho
- La app de Play es el mismo juego, con las compras de Google y un anuncio al subir de nivel.
- Apunta a Android 16 (API 36), que Google exige desde el 31 de agosto de 2026, y funciona desde Android 7.
- Va firmada con tu llave Original.
- **Los anuncios son de prueba.** Muestran avisos falsos y no pagan. Se cambian en el paso 4.
- **Las compras no aparecen con precio** hasta crear los productos en el paso 3.

## 1 · La cuenta 👤
1. Entra a [Play Console](https://play.google.com/console) y crea la cuenta (25 USD, una vez). La verificación de identidad puede tardar unos días.
2. Crea la app: nombre «Nexus Caos», idioma español (Latinoamérica), **juego**, **gratis**.
3. **La firma, con cuidado.** En *Firma de apps de Play* elige **usar una llave existente desde un almacén de Java**. La consola te da un programa (`pepk.jar`) y una clave de cifrado para exportar la Original (`nexus-caos-original.p12`, alias `nexuscaos`). Si se te enreda, pídele el comando a la IA; la contraseña la escribes tú.
   - Si dejas que Google cree otra, la app de Play y la APK de la página quedan con firmas distintas y ninguna se instala encima de la otra.
   - Esta decisión casi no tiene vuelta atrás.

## 2 · La prueba interna 👤
1. *Pruebas → Prueba interna → Crear versión*, y sube el `.aab`.
2. Agrega tu correo y el de quien te ayude. Llega un enlace para instalar.
3. En *Configuración → Pruebas de licencia* agrega esos correos: así las compras de prueba no cobran.

## 3 · Los productos 👤
*Monetizar → Productos únicos*. El código se escribe **exactamente** así y no se puede cambiar después.

| Código | Nombre | Precio |
|---|---|---|
| `completo` | Todo abierto | 3 USD |
| `donar_1` | Donación pequeña | 1 USD |
| `donar_3` | Donación | 3 USD |
| `donar_5` | Donación grande | 5 USD |
| `donar_10` | Donación enorme | 10 USD |

**Empieza con estos cinco.** Los objetos sueltos van de `item_1` a `item_100` (el número es el nivel en que se ganan). El botón de comprar sale solo para los que existan, así que puedes agregarlos después, de a pocos.

## 4 · Los anuncios 👤 y 🤖
1. 👤 Crea la cuenta de [AdMob](https://admob.google.com), agrega la app y un bloque **intersticial**.
2. 👤 Pásale a la IA los dos códigos que empiezan por `ca-app-pub-…` y la clave pública de licencias de Play. No son secretos.
3. 🤖 Los pone en `android/play/nexus.properties` y arma el paquete definitivo.
4. 👤 En AdMob → *Privacidad y mensajes*, publica el mensaje para Europa y el de los estados de EE. UU. El juego ya lo muestra cuando toca.
5. 👤 Nunca toques tus propios anuncios reales: Google cierra cuentas por eso.

## 5 · Los formularios 👤
Copia estas respuestas. Corresponden a lo que hace la app hoy.

| Pregunta | Respuesta |
|---|---|
| Política de privacidad | `https://juanfeliperico369-stack.github.io/unonexus/privacidad.html` |
| ¿Tiene anuncios? | Sí |
| ¿Pide cuenta o acceso especial? | No, todo se puede abrir sin cuenta |
| Edad del público | 13 a 15, 16 a 17 y 18 o más |
| ¿Atrae a niños sin querer? | No |
| ID de publicidad | Sí, para publicidad (lo usa AdMob) |
| Categoría | Juegos → Cartas |

**Clasificación por edad:** sin violencia, sin sexo, sin drogas, sin apuestas y sin chat. Sí hay compras. Las donaciones y los objetos no dan ventajas ni salen al azar.

**Seguridad de los datos:** el juego no recoge nada, pero hay que declarar lo que recoge AdMob:

| Dato | ¿Se recoge? | ¿Se comparte? | Para qué |
|---|---|---|---|
| Ubicación aproximada (por la IP) | Sí | Sí | Publicidad, análisis y prevención de fraude |
| Interacciones con la app | Sí | Sí | Lo mismo |
| Diagnóstico | Sí | Sí | Lo mismo |
| Identificadores del dispositivo | Sí | Sí | Lo mismo |

Todo viaja cifrado. Compara esta tabla con la [guía de AdMob](https://developers.google.com/admob/android/privacy/play-data-disclosure) el día que llenes el formulario, porque Google la actualiza.

**Menores en Europa:** en varios países, quien tiene menos de 16 no puede autorizar solo los anuncios personalizados. Mientras no lo revise un abogado, lo más prudente es apagar los anuncios personalizados en AdMob o no publicar allá todavía.

## La ficha de la tienda 👤
La carpeta `Nexus-Caos-ficha-Google-Play.zip` trae una subcarpeta por idioma. En Play Console: *Presencia en la tienda → Ficha principal*, y luego *Administrar traducciones*.

| Archivo | Dónde va |
|---|---|
| `title.txt` | Nombre de la app |
| `short_description.txt` | Descripción breve |
| `full_description.txt` | Descripción completa |
| `images/icon.png` | Ícono |
| `images/featureGraphic.png` | Gráfico de funciones |
| `images/phoneScreenshots/` | Capturas de teléfono, en orden |
| `images/tenInchScreenshots/` | Capturas de tablet de 7 y de 10 pulgadas |

Los textos viven en `tienda/textos.js` y todo se vuelve a sacar con `node tools/ficha.js`.

## 6 · La prueba cerrada 👤
Las cuentas personales nuevas necesitan [12 personas inscritas durante 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465) antes de poder publicar.
- El plan completo para encontrarlas, con mensajes y qué proponer cada día, está en `docs/COMUNIDAD.md`.
- Junta 25 para quedarte con 12, por si alguien se sale.
- Pídeles que jueguen varias veces, no solo que la instalen.
- Anota lo que digan: al pedir la publicación, Google pregunta qué aprendiste.

## 7 · Qué revisar en un celular real
Nada de esto se puede comprobar sin un teléfono y la prueba interna.
- [ ] El juego abre, suena, y el botón Atrás funciona.
- [ ] Bluetooth, Wi‑Fi y código QR.
- [ ] En la Tienda salen los precios en pesos.
- [ ] Comprar «Todo abierto» lo abre todo y quita los anuncios.
- [ ] Desinstalar, instalar y tocar «Restaurar compras» lo devuelve.
- [ ] Al subir de nivel sale un anuncio de prueba, y al cerrarlo el juego sigue.
- [ ] Sin internet, al subir de nivel sale la página de descanso.

## Cómo se construye 🤖
```bash
ANDROID_HOME=… NEXUS_KS=…/nexus-caos-original.p12 NEXUS_KS_PASS=… bash tools/aab.sh
node tests/play.js     # la tienda y los anuncios, simulados
```
- `ANDROID_HOME` necesita `platforms/android-36` y `build-tools/36.0.0`, de dl.google.com.
- **Cada envío a Play lleva un `NEXUS_CODE` más alto** (`tools/aab.sh`). La APK directa 4.0.0 va en el 21 y Play en el 22: la siguiente, sea cual sea, es la 23. La de Amazon es otro paquete (`….completo`) y usa el número de la directa.
- El código está en `android/play/`: `Tienda.java` (compras), `Anuncios.java` (permiso y anuncio) y `PuentePlay.java` (lo que el juego puede pedir). La APK directa no lleva nada de esto.
