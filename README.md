# DESPUÉS DEL TIMBRE · Beta 3.14.0 · FINALES 06:00

## Finales cinematográficos originales después de las 06:00

La Beta 3.14.0 incorpora **exactamente el diseño aprobado** del prototipo `Finales_Noche_0600_7_HTML_Concepto`: el reloj analógico y digital cambia de **05:59** a **06:00**, se escuchan **seis campanadas profundas** y se abre una cinta retro de Elmore. Cada noche presenta una combinación propia de escenario, personaje, enemigos, mapa y tres pruebas narrativas. Al recogerlas y alcanzar la salida aparece el recuerdo del Archivo Elmore, con su cita y documento de investigación, y después continúa el desenlace original de la campaña.

Las siete cintas narrativas son **Detrás del horario**, **Asistencia**, **Papel cuadriculado**, **Sellado**, **Páginas arrancadas**, **Hoja suelta** y **Margen interior**. Conservan los gráficos, el pixel art, la animación del reloj, los efectos CRT y la música sintetizada del prototipo adjunto. **Son siete variaciones narrativas del laberinto retro**, no siete mecánicas de minijuego diferentes.

Las cintas pueden saltarse o repetirse sin perder la victoria ni modificar los guardados anteriores. Para probar el prototipo íntegro fuera de la campaña: `finales-0600.html?night=1` (cambiar del 1 al 7). La página alternativa `night-minigames.html` se conserva como contenido experimental, pero **ya no forma parte del final obligatorio de cada noche**.

Los archivos `finales-0600.html` y `night-finale-0600.js` se incluyen en los ZIP offline y web, y la comunicación con la campaña funciona en HTTP/HTTPS y en archivos locales.

## Una campaña que sube de dificultad

El primer turno dura dos minutos y medio. Puedes aprender a desviar a Gumball, vigilar a Darwin y esconderte de Brown con tiempo entre avisos. Las noches siguientes incorporan animatrónicos, comprimen las pausas, adelantan las averías y reducen las reservas. [Ver la progresión noche a noche](FICHAS_ANIMATRONICOS.md#progresión-y-guardados).

## Reacciones y rotura de la puerta

Nicole y el payaso pueden romper la puerta. Cada encuentro hace una sola tirada del 30 % si llegan a golpear la hoja cerrada. El motor se rearma a los seis segundos. La luz repele al payaso y también a Nicole cuando ha roto la hoja. Los demás actores tienen respuestas propias al timbre y a la linterna.

## Roturas cinematográficas realistas — Beta 3.14.0

**Corrección de diciembre:** eliminados el zigzag luminoso de la puerta, las marcas verticales sobre el rostro del Payaso y los recuadros decorativos que no encajaban con la perspectiva. Se conservan las texturas fotográficas, las abolladuras, el polvo y los restos metálicos.

La puerta metálica **ya no dibuja tres placas gigantes por encima del monitor**. Ahora las lamas usan la textura fotográfica original, se abollan y se pliegan por gravedad **dentro del marco**. El efecto se compone en la capa real de la puerta, **por detrás del escritorio, los objetos y el CRT**. Nicole deja arañazos en la guía derecha; el Payaso golpea y cede la persiana. Los fragmentos son pequeños, tienen tonos de acero y óxido, y generan polvo localizado, sin partículas blancas flotantes. Se respetan los ajustes de movimiento reducido.

## Nuevas roturas cinematográficas

**Falsa Calma (Payaso).** Si rompe la puerta después de la tirada ya existente del 30 %, golpea, se retira y vuelve para derribarla.

**Doble Pesadilla (Payaso + Nicole).** Si alguno rompe la puerta cuando el otro ya se encuentra próximo al acceso, se evalúa una probabilidad adicional del **8 %**, solo para decidir si aparece la secuencia especial. La tirada original de rotura del 30 % no cambia.

Durante la animación se detienen el reloj, el desgaste de batería y los ataques en curso. Tras la cinemática siguen vigentes el estado de puerta rota, las defensas y el rearme de seis segundos de juego. El módulo está incluido también en los ZIP offline y web.

## Escondite bajo la mesa V4 — Director Brown

Al activar **Esconderse bajo la mesa** durante el encuentro de Brown, aparece una escena cinematográfica real desde debajo del escritorio, con cámara libre y perspectiva a 42 cm del suelo. La conserjería usa los materiales del prototipo aprobado: metal desgastado, patas con tornillos, sombra, ambiente y una versión posterior texturizada del animatrónico.

- Control de la cabeza: ratón, **WASD**, flechas o arrastrar en pantalla táctil.
- Cuatro variantes visuales elegidas por encuentro: **La Inspección (55 %)**, **El Silencio (25 %)**, **No mires abajo (15 %)**, **Algo bajo la mesa (5 %)**.
- Brown mueve de forma independiente piernas, cabeza, hombros, brazos y llaves; gira y camina al retirarse en vez de deslizar una imagen.
- Durante la animación se detienen el reloj de juego, la batería y la IA enemiga. La pausa y el sonido respetan los ajustes; al acabar se llama a la misma retirada y guardado originales.
- Si faltan recursos, se vuelve al escondite funcional anterior sin perder la partida. Se conservan las partidas guardadas de versiones previas.

La escena se carga solo cuando hace falta mediante `underdesk-integration.js`. Los recursos V4 se incluyen en el ZIP offline y en el paquete web de la Beta 3.14.0.

## Ocho encuentros rediseñados

Cada animatrónico tiene una señal sonora compuesta para el juego, una ruta y una defensa propia. Las luces, los objetos de mesa, el teléfono, el monitor y el marco responden a sus acciones. El aviso de vigilancia muestra la pista y el control correspondiente.

[Consultar las ocho fichas de vigilancia](FICHAS_ANIMATRONICOS.md)

## Nuevo en la web: sección interactiva de expedientes

La página oficial incorpora una sección **«Siete objetos. Una historia por reconstruir»** con apertura animada de una carpeta detectivesca, previsualización de las siete fichas de objetos, pistas y conexiones con hilo rojo. Desde el menú principal se puede saltar directamente a la sección y lanzar el juego.

**[Explorar la nueva sección](https://llamafbr.github.io/elmore-despues-del-timbre/?v=beta-3.10.3#expedientes)**

El simulador de la página es una muestra divulgativa. Los guardados y las anotaciones se realizan **dentro del juego**, al inspeccionar los objetos de la mesa.

## Nuevo: expedientes interactivos en la conserjería

Al inspeccionar cualquiera de los siete objetos de la mesa aparece la carpeta detectivesca cinematográfica del prototipo aprobado, con animación de apertura, fotografías, descripciones, pistas, conexiones de hilo rojo y notas personalizadas. Los progresos se conservan por ranura. La partida se pausa mientras consultas un expediente y se reanuda al cerrarlo. Las funciones originales (teléfono, lámpara y reversos) siguen disponibles. Compatible con las descargas web y offline.


Juego gratuito de terror y supervivencia de Rubén’s Team Games.

## Descargar la versión actual

**[Descargas de la Beta 3.14.0 para Windows, Linux y web](https://llamafbr.github.io/elmore-despues-del-timbre/?v=beta-3.14.0#descargas)**

En la página de descargas puedes elegir:

- **ZIP offline · 3.14.0:** incluye el juego completo sin conexión, todos sus gráficos y sonidos, las instrucciones y los lanzadores de Windows y Linux. Extrae el ZIP antes de abrirlo.
- **ZIP web · 3.14.0:** incluye el juego y sus recursos para alojarlo en un servidor web.

Los paquetes se preparan desde la versión publicada. Sus nombres incluyen `Beta-3.14.0`.
Los archivos `.exe` y `.AppImage` conservados en la raíz corresponden a ediciones anteriores.

**[Jugar en el navegador](https://llamafbr.github.io/elmore-despues-del-timbre/jugar.html?v=beta-3.14.0)** · **[Probar la nueva conserjería](https://llamafbr.github.io/elmore-despues-del-timbre/conserjeria.html?v=beta-3.14.0)**

## Novedades de la Beta 3.10.3

- **Expedientes cinematográficos nuevos:** siete objetos del escritorio, carpeta animada, descripciones, pistas, conexiones de hilo rojo y notas de jugador que se guardan por ranura. La partida se pausa mientras consultas la carpeta.
- **La web presenta los expedientes:** nueva sección interactiva y actualización de las novedades y de las tarjetas de descarga; tanto el ZIP offline como el ZIP web incluyen el nuevo sistema.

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
