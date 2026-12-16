## Beta 3.22.0 — El rastro de Rosa y nuevas voces\n\nTres audios nuevos de HeyGen (Vidal, Brown, Nicole) se añaden a los tres de Rosa de la Beta 3.20.0. El módulo `rosa-rastreo.js` incorpora siete pistas graduales sobre el paradero de Rosa y cortes de teléfono con interferencia y gritos en las noches 2 y 6. Se conservan las siete noches, guardados, 24 páginas del Anuario y escenas anteriores. Las voces que faltan (Rosa en la 6, Darwin en la 7 y las grabaciones de archivo) se mantienen con respaldo anterior y subtítulos. Las locuciones generadas con una cuenta Free de HeyGen necesitan comprobación de licencia antes de distribución comercial.\n\n## Beta 3.21.0 — El Anuario recupera el instituto

El Anuario de la campaña pasa de seis a **24 páginas** sin sustituir el menú cinematográfico ni los guardados. Incluye plano interactivo de las 15 zonas, las 13 cámaras desbloqueables, fotografías auténticas de los canales, ocho fichas con rutas, señales y defensas de cada animatrónico, herramientas de vigilancia (lámpara, timbre, circuito, barreras, teléfono), la progresión de las siete noches y las siete cintas CRT con su música.

Las anotaciones sobre MARGEN, la hora 15:47, el expediente de Rosa y el destino de Julián se revelan únicamente tras completar los capítulos: **no se anticipa la solución ni el final del juego**. Mantiene los siete objetos de la mesa, los expedientes, las fotografías HD, las voces de Rosa, las campanadas y todas las mecánicas anteriores. El manual consulta el progreso real por ranura, sin modificar claves de guardado.

## Hotfix Beta 3.20.1 — Icono oficial restaurado

- Sustituido el antiguo icono verde por la portada oficial de DESPUÉS DEL TIMBRE en navegador, minijuegos CRT y aplicaciones nativas.
- Imágenes cuadradas de 512 × 512 en WebP y PNG, multi-resolución .ico para Windows y Apple Touch Icon.
- Comprobación estricta del archivo de arte oficial durante la compilación, para que no vuelva a aparecer el icono erróneo.
- Conservados los siete recuerdos, 27 evidencias, guardados y banda sonora existentes.

## Novedades de la Beta 3.20.0 · Archivo restaurado

- Cinco fotografías ficticias mejoradas en resolución y contraste, en historia y Archivo Elmore.
- Documentos inspeccionables directamente durante la narración (zoom, reverso, contraste), sin afectar guardados.
- Tres locuciones en español con HeyGen: bienvenida y dos llamadas iniciales de Rosa. Las demás voces siguen pendientes.
- Siete minijuegos CRT con música original de terror psicológico y campanadas conservadas.
- Edición web y descargas 3.20.0 publicadas: Windows EXE, Linux/Steam Deck AppImage, macOS DMG y los dos ZIP.

# DESPUÉS DEL TIMBRE · Beta 3.20.0 · EL TURNO QUE FALTA

## NUEVO EN 3.20.0 — BANDA SONORA DE LAS SIETE CINTAS

Los siete minijuegos de las 06:00 incorporan **música ambiental original de terror psicológico** con un tema por noche. Son capas originales de zumbidos, notas disonantes, latidos y ruido sintético de cinta, con tensión progresiva al recuperar fragmentos. La música aparece **después** de las seis campanadas originales, se atenúa con la pausa y termina al restaurar la memoria. Durante el juego rítmico de Richard baja para dejar escuchar la secuencia. El botón SONIDO controla música y efectos. Se incluyen en navegador y todos los paquetes, incluso offline, mediante `terror-psicologico-0600.js`.

Consulta `MUSICA_MINIJUEGOS_0600.md` para el diseño de cada noche y las limitaciones de autoplay. La composición utiliza Web Audio y no incluye canciones de terceros.

## Actualización narrativa · El turno que falta

**Edición 3.20.0:** las 18 pistas adicionales se desbloquean de forma progresiva; sus resultados aparecen en el tablero sin revelar noches futuras. El sistema `voz-cinematografica.js` permite sustituir las voces del sistema por grabaciones originales y autorizadas cuando se incorporen. **Todavía no se han grabado ni habilitado esas pistas humanas**, y no se imitan voces oficiales de la serie. Para preparar una edición comercial, consulta `PLAN-DE-PUBLICACION-COMERCIAL.md` y `LORE-CANON-Y-FICCION.md`.

La campaña incorpora un **contrato interactivo** al crear una nueva partida. El vigilante escribe su firma y acepta las condiciones de la sustitución; el documento queda asociado a la ranura de guardado y no se vuelve a exigir en partidas existentes. Después se reproduce la **bienvenida de Rosa** con transcripción íntegra. La narración usa la voz sintetizada del dispositivo si está disponible; si no, se conserva la transcripción sin bloquear la campaña.

La historia explica por qué aceptamos siete guardias, qué ocurrió con **Julián Salcedo**, cuál es la relación del **Proyecto MARGEN con el Vacío** y por qué las figuras del instituto reaccionan a defensas específicas. Se conservan las siete noches, las secuencias de las 06:00, los minijuegos CRT, los seis finales y las cinco ranuras.

El **Expediente Elmore** ahora presenta siete deducciones jugables: se recuperan archivos mediante cámaras, se conectan objetos de la mesa y, con todas las pruebas necesarias, se confirma una hipótesis. Las deducciones se guardan por ranura. Hay **27 ilustraciones originales en `evidencias/`**: nueve iniciales y 18 anexos nuevos sobre Rosa, Larry, Gumball, Darwin, Anais, Nicole, Richard, Julián, la cámara 00 y el Vacío. Además, las siete noches ofrecen 21 escenas documentales ilustradas. Se pueden ampliar desde el tablero, consultar desde el Archivo y exportar las conclusiones y notas a un fichero de texto.

Archivos: `contrato-historia.css` (contrato + llamada), `expediente-investigacion.js` (tablero), `evidencias/*.svg`, `MODO_HISTORIA_CANON.md` (biblia narrativa). `descargas.js` incorpora estos recursos a los ZIP web y offline; el empaquetador de escritorio debe reconstruirse a partir de un ZIP nuevo para incluir la historia actualizada.

**Nota de continuidad:** el Proyecto MARGEN no crea el Vacío y Julián no está confirmado muerto. Las seis campanadas actuales no figuran en la grabación original; las 15:47 marcan el cierre del 16/10/1998. La clave del acta es 161098.


## Finales de noche — TV vintage y siete recuerdos dañados

La Beta 3.15.3 conserva **el reloj cinematográfico 05:59→06:00** y utiliza la grabación original completa de seis campanadas aportada por el usuario. El HUD aprobado contiene la **grabación original completa de seis campanadas** (18,4 segundos). Al sonar, las marcas del reloj se iluminan con su cadencia original de aproximadamente tres segundos. La televisión se enciende al terminar las campanadas. Se conserva un sonido sintetizado de respaldo cuando el navegador no puede reproducir la grabación. Después se enciende una **televisión de madera sobre la mesa de la conserjería apagada**. La escena está construida sobre el fondo original de Elmore y utiliza un CRT curvado con reflejos y botones. La pantalla es real e interactiva: no se trata de una imagen fija.

Cada noche presenta un minijuego **de mecánica diferente**, manteniendo la identidad retro: 1) Detrás del horario, laberinto original con sombras y fotografía; 2) Asistencia, sigilo y búsqueda de nombres con Darwin; 3) Papel cuadriculado, espejos con Anais; 4) Sellado, reconstrucción de documentos; 5) Páginas arrancadas, ritmo y silencios; 6) Hoja suelta, grabaciones de cámaras; 7) Margen interior, habitación de escape y pistas de los seis archivos anteriores.

**Recuperar el recuerdo es obligatorio para desbloquear la noche siguiente.** Tras sobrevivir a las 06:00, la victoria se conserva en la ranura de guardado y se marca la cinta pendiente. Cuando se restauran los tres fragmentos del minijuego y el jugador pulsa «Archivar recuerdo», se registra la recuperación **por ranura** y continúa el final narrativo anterior. Si el usuario cierra el navegador, al reabrir el juego se reanuda la recuperación, sin repetir la noche. Las partidas anteriores no quedan bloqueadas retroactivamente.

El **HUD CRT definitivo** incluye el botón de ampliar en el mando físico derecho de la televisión, controles legibles en el cristal y el icono oficial en la pestaña del navegador. La campaña bloquea el selector de cintas de la demo para impedir saltarse noches.\n\nEl HTML completo se encuentra en `recuerdos-7.html?night=1` (cambiar el número de la noche del 1 al 7). El archivo anterior `finales-0600.html` se conserva como referencia histórica, y `night-minigames.html` continúa disponible como prototipo experimental. La campaña utiliza `recuerdos-7.html`, conectado mediante `night-finale-0600.js`.

El paquete offline y la versión web incluyen los tres HTML, el puente de progresión, la grabación de campanas incrustada en el HTML y su recurso de compatibilidad `campanada-original.js` y los recursos de conserjería. Se mantiene la compatibilidad con teclado, ratón, táctil y juego sin internet.

## Una campaña que sube de dificultad

El primer turno dura dos minutos y medio. Puedes aprender a desviar a Gumball, vigilar a Darwin y esconderte de Brown con tiempo entre avisos. Las noches siguientes incorporan animatrónicos, comprimen las pausas, adelantan las averías y reducen las reservas. [Ver la progresión noche a noche](FICHAS_ANIMATRONICOS.md#progresión-y-guardados).

## Reacciones y rotura de la puerta

Nicole y el payaso pueden romper la puerta. Cada encuentro hace una sola tirada del 30 % si llegan a golpear la hoja cerrada. El motor se rearma a los seis segundos. La luz repele al payaso y también a Nicole cuando ha roto la hoja. Los demás actores tienen respuestas propias al timbre y a la linterna.

## Roturas cinematográficas realistas — Beta 3.15.3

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

La escena se carga solo cuando hace falta mediante `underdesk-integration.js`. Los recursos V4 se incluyen en el ZIP offline y en el paquete web de la Beta 3.15.3.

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

## Descargas nativas — Edición de escritorio 3.16.0

**Juega directamente, sin CMD ni terminales.** Los ejecutables incluyen el contenido completo del juego offline de la Beta 3.15.3 y conservan la televisión CRT, las campanadas y los siete recuerdos.

- **[Windows 64 bits — EXE portátil](https://github.com/llamafbr/elmore-despues-del-timbre/releases/download/v3.16.0/Despues-del-Timbre-3.16.0-Windows-x64.exe):** doble clic, sin instalación ni scripts.
- **[Linux y Steam Deck — AppImage x86_64](https://github.com/llamafbr/elmore-despues-del-timbre/releases/download/v3.16.0/Despues-del-Timbre-3.16.0-Linux-x86_64.AppImage):** marca el archivo como ejecutable desde Propiedades y ábrelo desde el escritorio. Para Steam Deck, puedes añadirlo a Steam y configurar Steam Input. No se ha probado físicamente en Steam Deck.
- **[macOS Intel y Apple Silicon — DMG universal](https://github.com/llamafbr/elmore-despues-del-timbre/releases/download/v3.16.0/Despues-del-Timbre-3.16.0-macOS-universal.dmg):** monta el .dmg y arrastra la aplicación a Aplicaciones. La edición aún no está firmada ni notarizada, por lo que macOS puede avisar.
- **[Jugar directamente en el navegador (Beta 3.15.3)](https://llamafbr.github.io/elmore-despues-del-timbre/jugar.html?v=beta-3.15.3):** se mantiene sin instalar nada.

La aplicación nativa guarda las partidas en su propio perfil local; los guardados del navegador no se transfieren automáticamente. Los formatos se generan con GitHub Actions y Electron; su configuración está en `desktop/`.

El **[ZIP clásico offline](https://github.com/llamafbr/elmore-despues-del-timbre/releases/download/v3.15.3/Elmore-Beta-3.15.3-Juego-offline.zip)** y el **[ZIP web para alojamiento](https://github.com/llamafbr/elmore-despues-del-timbre/releases/download/v3.15.3/Elmore-Beta-3.15.3-Web.zip)** se conservan como alternativas de compatibilidad. Ya no necesitas los lanzadores de línea de comandos para jugar en escritorio.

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
