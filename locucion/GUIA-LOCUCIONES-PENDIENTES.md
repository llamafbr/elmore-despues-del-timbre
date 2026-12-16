# DESPUÉS DEL TIMBRE — últimos diálogos pendientes

**Versión de referencia:** Beta 3.22.0.  
**Estado:** guiones preparados; **NO existen aún** las cuatro pistas finales de HeyGen.  
**Hay 6 grabaciones anteriores que no deben eliminarse ni recrearse sin autorización:** Rosa bienvenida, Rosa noches 1 y 2, Vidal noche 3, Brown noche 4 y Nicole noche 5.

## Inventario pendiente

| Pista del motor | Fichero de salida | Voces | Clips individuales |
| --- | --- | --- | ---: |
| `call-6` | `rosa-06-verdad.mp3` | Rosa | 1 |
| `call-7` | `darwin-07-retorno.mp3` | Darwin | 1 |
| `tape` | `vidal-m02.mp3` | Vidal, Rosa y Brown | 4 |
| `margin` | `anais-darwin-margen.mp3` | Anais y Darwin | 3 |

**Total:** 4 audios montados a partir de **9 tomas de voz**. El manifiesto de producción `guiones-pendientes.json` contiene las palabras exactas y las indicaciones emocionales.

## Coherencia narrativa

- **Rosa, noche 6:** empieza intentando mantener el control y termina dudando incluso de su propia existencia. El susto de animatrónico se añade posteriormente mediante la interferencia de `rosa-rastreo.js`; no debe estar horneado en el MP3 de voz.
- **Darwin, noche 7:** vulnerable y esperanzado, sin imitar la voz de la serie.
- **Cinta M-02:** Vidal descubre un desfase temporal, Rosa confirma el fotograma y Brown ordena cortar el canal. El efecto de «eco anticipado» se construye en la mezcla.
- **Interfono MARGEN:** Anais plantea la solución, Darwin rechaza borrar a otra persona y Anais explica cómo recuperar la salida. Tensión progresiva, no gritos continuos.

## Requisitos para integrar

1. Mantener el texto original de `nightScripts` y `dossiers`. Las cifras `0,8` y `0047` pueden normalizarse en el texto para que el TTS las pronuncie correctamente, pero no se deben alterar sus significados.
2. Emplear voces nuevas autorizadas u originales, coherentes con las anteriores, sin clonación de actores ni de terceros.
3. Sintetizar y comprobar las 9 tomas por separado; después unir las 4 tomas de M-02 y las 3 de MARGEN en sus ficheros correspondientes con silencios breves. Mantener los originales y un registro de procedencia.
4. Comprobar muestra, volumen, ausencia de distorsión, subtítulos, pausa y reanudación, relectura desde Archivo Elmore, fallo de red y reproducción sin conexión.
5. Solo habilitar las nuevas pistas en `DDTVoiceStudio` cuando existan archivos reales y se confirme su licencia de uso. No modificar los 6 audios actuales.

## Derechos y condiciones

Según las condiciones publicadas de HeyGen, generar nuevos audios usando varias cuentas gratuitas para ampliar el cupo incumple la restricción de cuentas Free. Los resultados del plan Free solo permiten uso personal, no comercial y evaluación interna. Para distribución o venta del videojuego habría que producir las locuciones con una licencia adecuada, incluso si se parte de bocetos generados con anterioridad en Free. El derecho sobre las voces tampoco resuelve por sí solo los derechos de la franquicia y personajes del juego.
