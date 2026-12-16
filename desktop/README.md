# DESPUÉS DEL TIMBRE — Edición de escritorio 3.19.0

**Novedad 3.19.0:** las siete memorias jugables incorporan música original de terror psicológico con perfiles propios, atenuación en pausas y prioridad de los sonidos de la secuencia rítmica. El motor `terror-psicologico-0600.js` está incluido en la descarga offline que se empaqueta en todos los sistemas.

Esta carpeta contiene el empaquetador Electron de la **Beta 3.19.0 · El turno que falta**. El workflow `.github/workflows/release-story-3-19.yml` audita el código actual, genera un ZIP offline íntegro y lo empaqueta en Windows, Linux/Steam Deck y macOS. Incluye el contrato, la bienvenida de Rosa, las siete deducciones, 27 imágenes y 21 escenas ilustradas y todas las mecánicas de las versiones anteriores.

| Plataforma | Descarga | Inicio |
| --- | --- | --- |
| Windows 64 bits | `.exe` portátil | Doble clic, sin consola |
| Linux 64 bits | `.AppImage` | Marcar como ejecutable y doble clic |
| Steam Deck | `.AppImage` de Linux x86_64 | Añadir como juego externo desde el modo escritorio; usar Steam Input para mapear teclado y ratón |
| macOS Intel y Apple Silicon | `.dmg` universal | Montar, arrastrar aplicación a Aplicaciones y abrir |
| Navegador | `jugar.html` | Se mantiene en GitHub Pages |

La aplicación conserva la interfaz jugable y los efectos del navegador dentro de una ventana nativa, sin tener que abrir terminales. Los **guardados de la edición de escritorio utilizan el almacenamiento propio de la aplicación**, distinto de las partidas del navegador. No hay migración automática entre perfiles ni sincronización en la nube.

**Firma digital:** los ejecutables se publican sin certificado de firma ni notarización de Apple. Windows SmartScreen y macOS Gatekeeper pueden mostrar advertencias de editor desconocido. Para eliminar estas advertencias en futuras versiones harán falta certificados y, en macOS, notarización.

En Steam Deck el AppImage está orientado a SteamOS x86_64; no es una versión nativa de Steam ni se promete compatibilidad automática con mandos. El trackpad, ratón, teclado y Steam Input permiten mapear sus controles. Esta edición ha sido compilada en Linux CI, no probada físicamente en una Steam Deck.

Para reconstruir la edición 3.19.0, utiliza `.github/workflows/release-story-3-19.yml`, que verifica el código fuente antes de compilar las tres plataformas y publicar también los ZIP offline y web. Los scripts de consola internos son solo para la cadena de compilación y **no deben ser ejecutados por los jugadores**.

**Sitio web del juego:** https://llamafbr.github.io/elmore-despues-del-timbre/ .
