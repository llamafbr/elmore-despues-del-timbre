# DESPUÉS DEL TIMBRE · Beta 3.10.3

## Nuevo: expedientes interactivos en la conserjería

Al inspeccionar cualquiera de los siete objetos de la mesa aparece la carpeta detectivesca cinematográfica del prototipo aprobado, con animación de apertura, fotografías, descripciones, pistas, conexiones de hilo rojo y notas personalizadas. Los progresos se conservan por ranura. La partida se pausa mientras consultas un expediente y se reanuda al cerrarlo. Las funciones originales (teléfono, lámpara y reversos) siguen disponibles. Compatible con las descargas web y offline.


Juego gratuito de terror y supervivencia de Rubén’s Team Games.

## Descargar la versión actual

**[Descargas de la Beta 3.10.3 para Windows, Linux y web](https://llamafbr.github.io/elmore-despues-del-timbre/?v=beta-3.10.3#descargas)**

En la página de descargas puedes elegir:

- **ZIP offline · 3.10.3:** incluye el juego completo sin conexión, todos sus gráficos y sonidos, las instrucciones y los lanzadores de Windows y Linux. Extrae el ZIP antes de abrirlo.
- **ZIP web · 3.10.3:** incluye el juego y sus recursos para alojarlo en un servidor web.

Los paquetes se preparan desde la versión publicada. Sus nombres incluyen `Beta-3.10.3`.
Los archivos `.exe` y `.AppImage` conservados en la raíz corresponden a ediciones anteriores.

**[Jugar en el navegador](https://llamafbr.github.io/elmore-despues-del-timbre/jugar.html?v=beta-3.10.3)** · **[Probar la nueva conserjería](https://llamafbr.github.io/elmore-despues-del-timbre/conserjeria.html?v=beta-3.10.3)**

## Novedades de la Beta 3.10.3

- Los trece fondos de las cámaras se han restaurado en alta resolución (aproximadamente 1600 × 1000), conservando las salas y el encuadre.
- Iluminación parcial: luminarias apagadas, luces débiles y sombras locales para un instituto más inquietante.
- Se mantienen el filtro de vigilancia, las líneas de barrido y las interferencias del juego.
- Las articulaciones de los ocho animatrónicos mantienen el cuerpo unido durante los pasos, giros y asomos.
- Las entradas, las retiradas y las paradas se interpolan de forma continua sin modificar su duración ni las decisiones de la IA.
- El modo de ahorro conserva una cadencia regular y se reutiliza el coloreado de los personajes para reducir trabajo por fotograma.
- Se conservan la mesa compacta, la puerta de acero y los estados de iluminación de la conserjería renovada.
- **Beta 3.10.3:** el monitor CRT de la conserjería muestra la señal de CAM 01, con brillo y barrido suave. El ZIP offline incluye la textura del monitor sin depender de internet.

La actualización conserva el menú cinematográfico, los controles y el formato de las partidas guardadas. Para recuperar una partida local, utiliza el mismo navegador, perfil y ubicación del juego que antes; el archivo `LEEME.txt` del ZIP explica cómo abrirlo.

## Auditoría de estabilidad · Beta 3.10.3

- Se rechazan guardados con datos de movimientos o IA corruptos, manteniendo el formato de los guardados válidos.
- Estadísticas incompletas o corruptas ya no bloquean el arranque de la partida.
- El sonido se activa sin esperar a la decodificación de efectos opcionales; las pulsaciones rápidas respetan la última elección.
- Se ha eliminado código gráfico obsoleto del monitor CRT y de los controles.
- **19 grupos de pruebas automáticas aprobados en Chromium**: noches, finales, modos, guardados, audio, móvil y ZIPs.
- Informe: [AUDITORIA_BETA_3_10_2.md](AUDITORIA_BETA_3_10_2.md).
