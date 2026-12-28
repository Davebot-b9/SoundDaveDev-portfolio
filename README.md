# Portafolio de Oscar David Morelos

Portafolio personal con estética de videojuego mexicano: pixel art propio, una carta de lotería por empleo, mundos que cambian con el scroll y una portada que se puede jugar.

Hecho con Next.js 14, React 18, TypeScript y Tailwind CSS.

## Uso

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de producción, con lint y tipos
npm run art     # regenera el pixel art después de editar scripts/pixel-art
```

## Dónde se cambia cada cosa

| Quiero cambiar… | Archivo |
| --- | --- |
| Textos, empleos, proyectos y enlaces | `lib/content.ts` |
| Colores y tipografía | `tailwind.config.ts` y `app/globals.css` |
| Logo e icono | `scripts/pixel-art/brand.mjs` (genera `lib/brand.json` y los iconos) |
| Personaje y criaturas | `scripts/pixel-art/player.mjs` y `enemies.mjs` |
| Cartas de lotería | `scripts/pixel-art/loteria.mjs` |
| Mundos, planetas y adornos | `scripts/pixel-art/worlds.mjs` |
| Edificios y mapa del trayecto | `scripts/pixel-art/landmarks.mjs` y `map.mjs` |
| Obstáculos y mundos del minijuego | `lib/game/level.ts` |

Cómo funcionan por dentro: [el minijuego](components/docs/guides/MiniGame.md), [el recorrido por los mundos](components/docs/guides/Worlds.md) y [el mapa del trayecto](components/docs/guides/CareerRoad.md).
