# Auditoría técnica — DESPUÉS DEL TIMBRE, Beta 3.10.2

Fecha: 15 de diciembre de 2026.

## Alcance
Motor de juego, interfaz, cámara CCTV y monitor CRT, barreras, IA, progreso, audio, intro, menú, siete noches, cuatro modos adicionales, adaptación móvil y paquetes offline/web.

## Hallazgos corregidos
1. **Guardados dañados:** se aceptaban velocidades o animaciones imposibles y podían causar movimientos erráticos. Se comprueban origen, destino, tiempos, velocidades y estado de los personajes; los guardados sanos mantienen el formato vigente.
2. **Estadísticas corruptas:** campos JSON como `runs:null`, `losses` mal formado o valores imposibles podían romper el arranque. Se validan y normalizan.
3. **Audio lento/inconsistente:** la activación esperaba a decodificar efectos MP3 opcionales y podía solaparse con nuevas pulsaciones. Ahora se activa el audio principal después de iniciar el contexto y la última pulsación prevalece.
4. **Código muerto:** eliminado trazado anterior del CRT y de controles, que ya no usaba el renderizado actual.

## Pruebas de regresión (Chromium, 19 grupos)
Sintaxis JS, rutas de recursos y IDs; portada, intro, menú, ajustes y créditos; vista previa con tres iluminaciones y puerta; activación del audio; partida y cámara; barreras y consumo; checkpoint y recuperación; guardados/animaciones/estadísticas corruptos; simulación de derrota en las siete noches; simulación de victoria en las siete noches y opciones de final 6/7; pausa/reanudación; estrés de 13 cámaras; cuatro modos extra incluida siguiente ronda infinita; ZIP offline íntegro, extraído y ejecutado desde `file://`; ZIP web y sus recursos; modo móvil emulado a 390 px.

**Última ejecución de auditoría previa a publicar:** 19/19 grupos aprobados y 0 errores JavaScript de página en Chromium.

## Límites
Las simulaciones aceleradas no sustituyen partidas completas jugadas de forma humana ni prueban el equilibrio de dificultad. No se han probado aquí Firefox, Safari, todos los dispositivos, todas las configuraciones de audio ni cada posible interacción de cada final. Tampoco se garantiza ausencia total de bugs. Esta batería queda en el repositorio para detectar regresiones en próximas versiones.
