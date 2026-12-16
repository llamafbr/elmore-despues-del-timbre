# Dirección de voces · DESPUÉS DEL TIMBRE v3.18

## Objetivo de actuación
No buscamos una voz que imite a los actores originales de *El asombroso mundo de Gumball*. Buscamos **interpretaciones originales en español**, con pausas reales, respiraciones ligeras y emociones contenidas. Rosa habla con cercanía y duda; Vidal es preciso pero nervioso; Brown usa voz serena y autoritaria; Nicole es rápida y firme; Darwin tiene miedo pero no es caricaturesco.

La narración del navegador es provisional, **no una voz humana grabada**. Las voces comerciales definitivas requieren artistas de voz o un proveedor con **licencia de explotación comercial válida**. Antes de vender el juego es imprescindible contar además con derechos sobre los personajes y la franquicia.

## Pistas a grabar e integrar
Guardar audios WAV o MP3 profesionales con estos nombres (44100 Hz o 48000 Hz, volumen integrado, sin música):

| Archivo esperado | Personaje | Tratamiento |
|---|---|---|
| rosa-00-bienvenida.mp3 | Rosa | Cercana, confidencial; se interrumpe al mencionar a Julián |
| rosa-01-primera-noche.mp3 | Rosa | Instrucciones claras, intenta parecer tranquila |
| rosa-02-lista.mp3 | Rosa | Conoce la irregularidad, pero no se atreve a decirlo |
| vidal-03-eco.mp3 | Vidal | Choque por el desfase de 0,8 s |
| brown-04-orden.mp3 | Brown | Voz burocrática sin levantarla |
| nicole-05-llamada.mp3 | Nicole | Protección familiar, urgencia |
| rosa-06-verdad.mp3 | Rosa | Reconoce la mentira y la desaparición |
| darwin-07-retorno.mp3 | Darwin | Miedo genuino, quiere recuperar a Gumball |
| vidal-m02.mp3 | Vidal | Registro técnico de cinta |
| anais-darwin-margen.mp3 | Anais / Darwin | Dos actores, conversación breve |

**Derechos:** licencia escrita de las interpretaciones para videojuegos, publicidad y distribución global, territorios y duración. No clonar voces de actores o de particulares sin consentimiento explícito. No sustituir el material aprobado hasta realizar una escucha comparativa.

## Guion de Rosa, inicio de juego
«¿Hola? Ah, sí... ¿tú eres el nuevo vigilante? Soy Rosa, de recepción. Mira, no quiero asustarte: el trabajo es sencillo, de doce a seis. Desde conserjería verás las cámaras del pasillo, el aula, el gimnasio y la escalera. Si algo se acerca, tienes la puerta y la linterna. Si la imagen se corta, reinicia el circuito; no salgas a buscar el fallo. Y, por favor, conserva todo lo que encuentres. El vigilante anterior dejó... [pausa] Perdona, se me va a cortar. Tu primera noche empieza ahora».

## Calidad y puesta en escena
- Sin música integrada en las voces; el juego añade ruido de línea y ambiente, controlables.
- Capturar varias tomas: tensa, neutra y susurrada, evitando gritos exagerados.
- Dejar un margen de silencio limpio al principio y al final; ruidos de cinta en capa independiente.
- Mantener subtítulos sincronizables y opción de desactivar voces.
- Nivelar sonoridad y evitar picos, consonantes tapadas o compresión destructiva.

El código `voz-cinematografica.js` incorpora las pistas solo después de comprobar derechos y habilitarlas con `DDTVoiceStudio.approveLicensedRecording('nombre-del-track')`. Si no hay grabaciones aprobadas, selecciona una voz española del sistema cuando está disponible y mantiene la transcripción accesible. Esto evita errores 404 y que una pista sin autorización se distribuya por accidente. Esto **no equivale a haber grabado doblaje humano**.
