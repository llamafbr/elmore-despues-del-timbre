# DESPUÉS DEL TIMBRE — Banda sonora original de terror psicológico para las siete cintas CRT

## Objetivo
Que cada minijuego obligatorio de las 06:00 tenga personalidad propia: **tensión sostenida, silencios incómodos, notas que no resuelven y un pulso bajo que se confunde con el zumbido del televisor**. La música se genera con Web Audio a partir de osciladores y ruido de cinta sintetizado localmente. **Es una composición procedimental original**, no una pista licenciada de una película, de FNAF o de la serie de Gumball.

## Dirección por noche

| Noche | Recuerdo | Ambiente sonoro |
|---|---|---|
| 01 | Detrás del horario | Bordón grave, notas separadas por semitonos, latidos lejanos. |
| 02 | Asistencia | Pulsación un poco más rápida, susurro granular de cinta y sensación de pasos que se acercan. |
| 03 | Papel cuadriculado | Intervalos disonantes y notas que parecen reflejarse unos milisegundos tarde. |
| 04 | Sellado | Pulsos industriales y acordes sin resolución al reconstruir el documento. |
| 05 | Páginas arrancadas | Música muy tenue y espaciada, **sin percusión dominante**; se atenúa todavía más durante las secuencias de ritmo para que el jugador escuche los cinco pasos. |
| 06 | Hoja suelta | Zumbido de CCTV, chasquidos tenues y bajo irregular, sin sobresalir sobre las pistas de vídeo. |
| 07 | Margen interior | Drones profundos y motivos más cercanos entre sí, con tensión creciente hasta restaurar el archivo. |

## Integración técnica

- Motor: `terror-psicologico-0600.js`.
- Inicio: exactamente al activarse un minijuego, **después de la secuencia del reloj y las seis campanadas originales**.
- Mezcla: reutiliza `AudioContext` y `audioBus` del CRT. Las señales, efectos y voces mantienen prioridad de volumen.
- Silencio: se detiene al volver al reloj, al menú y al recuperar el recuerdo. Se desvanece al pausar y regresa al reanudar.
- Accesibilidad: respeta el control existente **SONIDO ACTIVADO / DESACTIVADO**; el juego no depende de la música para superar las pruebas.
- Ritmo de Richard: atenúa la banda sonora al memorizar los pasos. Las pistas de audio siguen oyéndose.
- Plataformas: mismo sintetizador en navegador, Windows, macOS y Linux/Steam Deck; no necesita conexión a internet ni descargar audio.
- Compatibilidad: `AudioContext` necesita autorización de reproducción en algunos navegadores, que puede producirse con el primer clic o tecla; si está bloqueado, los minijuegos siguen funcionando.

## Derechos

Las notas, intervalos y texturas de esta banda sonora son composiciones originales del proyecto creadas programáticamente. Esto no resuelve los derechos de los personajes y otros contenidos de la serie; consultar `PLAN-DE-PUBLICACION-COMERCIAL.md`.

## Control de calidad

La auditoría `tests/audit-game.mjs` comprueba siete perfiles distintos, arranque en cada cinta, pausa, reanudación, mute, salida durante las campanadas y presencia del motor en los dos ZIP. Sigue siendo necesario escuchar y evaluar la mezcla en altavoces y auriculares reales para el pulido final.
