# Minijuego de la portada

La portada (`components/hero/hero-stage.tsx`) muestra una escena pixel art que también es un juego: recorre los empleos en orden, de 2022 a hoy.

## Piezas

| Archivo | Responsabilidad |
| --- | --- |
| `lib/game/level.ts` | Datos del nivel: huecos, plataformas, monedas, bugs y letreros |
| `lib/game/engine.ts` | Simulación pura (`step`, `autopilot`), sin DOM ni React |
| `lib/game/renderer.ts` | Dibuja un estado en un canvas de baja resolución |
| `components/hero/use-mini-game.ts` | Bucle, teclado, tamaño, visibilidad y marcador |
| `components/hero/hero-stage.tsx` | Texto, marcador, diálogos y controles táctiles |

## Modos

1. **`demo`** (inicial): `autopilot` corre a la derecha y salta huecos y bugs. Al llegar al final baja un telón, se reinicia el nivel y vuelve a subir.
2. **`play`**: al pulsar **Jugar** se reinicia el nivel, el texto se oculta y el teclado queda capturado. **Esc** o **Salir** regresan a `demo` y el foco vuelve al botón Jugar.

## Reglas del bucle

- La simulación avanza en pasos fijos de 1/60 s, así que se comporta igual en pantallas de 60 y 120 Hz.
- El bucle se detiene si la portada sale de la vista, si la pestaña está oculta o si la demo está en pausa.
- Con `prefers-reduced-motion` la demo inicia en pausa y se dibuja un solo cuadro.
- El marcador de React solo se actualiza cuando cambian las monedas, el letrero o el final.

## Agregar un empleo

1. Suma un elemento a `checkpoints` en `level.ts`, con `x` fuera de los huecos.
2. Si el texto del letrero usa un carácter nuevo, dibújalo en `GLYPHS` (`renderer.ts`).
3. Agrega la carta en `lib/content.ts` y su sprite en `scripts/pixel-art/`, y ejecuta `npm run art`.
