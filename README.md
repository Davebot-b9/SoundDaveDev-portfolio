# Portafolio de Oscar David Morelos

Portafolio personal con estética de videojuego: pixel art propio, cartas coleccionables para cada empleo y una portada que se puede jugar.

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
| Sprites, cartas, icono y escenarios | `scripts/pixel-art/` |
| Nivel del minijuego | `lib/game/level.ts` |

El funcionamiento del minijuego está en [`components/docs/guides/MiniGame.md`](components/docs/guides/MiniGame.md).
