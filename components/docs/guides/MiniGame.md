# Minijuego de la portada

La portada (`components/hero/hero-stage.tsx`) muestra una escena pixel art que también es un juego: recorre el trayecto completo, de la escuela en 2019 al empleo de hoy, y cambia de mundo por el camino (ciudad, selva, noche de muertos y cosmos).

## Piezas

| Archivo | Responsabilidad |
| --- | --- |
| `lib/content.ts` | `journey`: las etapas, en orden. Cada una es un tramo del nivel |
| `lib/game/level.ts` | Arma el nivel: un letrero por etapa y tres patrones de obstáculos que se alternan |
| `lib/game/engine.ts` | Simulación pura (`step`, `autopilot`), sin DOM ni React |
| `lib/game/backdrop.ts` | Cielo, capas y suelo de cada mundo, y el cambio entre uno y otro |
| `lib/game/renderer.ts` | Dibuja un estado en un canvas de baja resolución |
| `lib/game/runtime.ts` | Bucle, teclado, tamaño y visibilidad. No depende de React y se descarga aparte |
| `scripts/pixel-art/player.mjs` | Cuadros del personaje: quieto, caminar, correr y salto |
| `scripts/pixel-art/enemies.mjs` | Las criaturas: venado, zanate y diablito |
| `scripts/pixel-art/landmarks.mjs` | El edificio de cada etapa |
| `components/hero/use-mini-game.ts` | Descarga el juego cuando el navegador queda libre y guarda el marcador |
| `components/hero/hero-stage.tsx` | Texto, marcador, diálogos y controles táctiles |

## Modos

1. **`demo`** (inicial): `autopilot` camina a la derecha y salta huecos y criaturas. Al llegar al final baja un telón, se reinicia el nivel y vuelve a subir.
2. **`play`**: al pulsar **Jugar** se reinicia el nivel, el texto se oculta y el teclado queda capturado. **Esc** o **Salir** regresan a `demo` y el foco vuelve al botón Jugar.

## Reglas del bucle

- La simulación avanza en pasos fijos de 1/60 s, así que se comporta igual en pantallas de 60 y 120 Hz.
- La demo se dibuja a 30 cuadros por segundo y el juego a los de la pantalla.
- Primero se descarga la ciudad; cada mundo siguiente se pide cuando el personaje se acerca (`PRELOAD`). Si uno no ha llegado, se queda el anterior.
- El bucle se detiene si la portada sale de la vista, si la pestaña está oculta o si la demo está en pausa.
- Con `prefers-reduced-motion` la demo inicia en pausa y se dibuja un solo cuadro.
- El marcador de React solo se actualiza cuando cambian las monedas, el letrero o el final.

## Personaje

- El cuadro de caminar o correr depende de la distancia recorrida, no del reloj. `WALK_STEP` y `RUN_STEP` (`renderer.ts`) son los pixeles que avanza cada cuadro y coinciden con las tablas `WALK` y `RUN` (`player.mjs`); si cambias unas, cambia las otras o los pies van a patinar.
- La cámara y el punto de anclaje se redondean por separado para que el personaje no tiemble un pixel.
- En la demo, edificios, plataformas y monedas se desvanecen detrás del párrafo marcado con `data-scene-text`.

## Agregar un empleo

1. Agrega la etapa a `pastJobs` en `lib/content.ts` y su `id` a `landmarkOrder`. El nivel crece solo.
2. Si el texto del letrero usa un carácter nuevo, dibújalo en `GLYPHS` (`renderer.ts`).
3. Dibuja en `scripts/pixel-art/` su edificio (`landmarks.mjs`, en el mismo orden que `landmarkOrder`) y su carta (`loteria.mjs`), revisa el reparto de mundos en `map.mjs` y ejecuta `npm run art`.
