# Mapa del trayecto

`components/sections/career-road.tsx` muestra las etapas de `journey` (`lib/content.ts`) como paradas de un mapa. Usa los mismos edificios y el mismo personaje que el minijuego.

## Flujo

1. Cada parada es una pestaña (`role="tab"`) y su panel lleva la carta de lotería, la empresa, el puesto y lo que pasó en esa etapa.
2. `goTo(n)` cambia el panel de inmediato, guarda la distancia y la dirección, y pone al personaje en marcha. La carta nueva se voltea al aparecer. En pantallas chicas también centra la parada en el mapa.
3. El personaje llega con una transición de `translate`: camina si la parada es vecina y corre si está más lejos. Al terminar (`transitionend`) vuelve a quedarse quieto.
4. El botón **Siguiente** avanza una etapa y al final regresa a 2019. Vive fuera de los paneles para no perder el foco.

## Detalles

- Flechas, Inicio y Fin mueven la selección. Los paneles cerrados usan `hidden="until-found"`, así que "Buscar en la página" los abre.
- La barra dorada marca cuánto duró la licenciatura (`SCHOOL_STOPS`).
- Con `prefers-reduced-motion` no hay transición ni caminata: el personaje aparece en la parada.
- Las medidas del personaje y los edificios en `globals.css` son el doble de las de `scripts/pixel-art/`. El fondo (`mapa.png`) cambia de mundo cada dos o tres paradas; el reparto está en `map.mjs`.
