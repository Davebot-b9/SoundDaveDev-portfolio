# Recorrido por los mundos

`components/sections/worlds.tsx` cuenta qué desarrolla Oscar mientras el paisaje cambia de selva a noche de muertos y a cosmos. Es un componente de servidor: el movimiento lo hace el navegador con CSS (`globals.css`), sin JavaScript.

## Flujo

1. `.worlds` mide 420 % de la pantalla y `.worlds-stage` se queda fija adentro. La línea de tiempo `--mundos` va de 0 a 100 % mientras está fija.
2. El suelo (`.worlds-front`) mide tres pantallas, una por mundo, y recorre dos. El fondo intermedio avanza menos y el lejano no se mueve.
3. Cada fondo aparece encima del anterior cuando su terreno cruza el centro de la pantalla.
4. Los textos entran y salen fuera de esos cambios, así que nunca hay dos a la vez.
5. El personaje da `--strides` ciclos de paso. Un ciclo son 24 pixeles del arte; si cambias el tamaño (`--z`) o el ancho recorrido, ajusta `--strides` o los pies van a patinar.

## Reglas

- Solo se animan `transform` y `opacity`.
- Las secciones recortan con `overflow-clip`. Con `overflow-hidden` serían un contenedor de scroll y sus animaciones `view()` dejarían de seguir a la página.
- Si el navegador no tiene animación por scroll, o la persona pidió menos movimiento, se ven tres paneles apilados con su paisaje. El contenido es el mismo.
- Los textos y las tecnologías salen de `worlds` en `lib/content.ts`.

## Agregar un mundo

1. Agrega su paisaje a `worlds.mjs` y ejecuta `npm run art`.
2. Agrega sus capas en `globals.css` (`[data-world="…"]`) y su texto en `worlds`.
3. Reparte de nuevo los rangos `contain …%`, el ancho de `.worlds-front` y su recorrido en `pan-front`.
