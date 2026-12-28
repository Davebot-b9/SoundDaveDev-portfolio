// Genera todo el pixel art del sitio: `npm run art`.
import { mkdirSync, writeFileSync } from "node:fs";
import { icon } from "./brand.mjs";
import { PixelCanvas } from "./canvas.mjs";
import { asteroidsCover, platformerCover } from "./covers.mjs";
import { enemies } from "./enemies.mjs";
import { LANDMARK_ORDER, landmarks } from "./landmarks.mjs";
import { cards } from "./loteria.mjs";
import { map } from "./map.mjs";
import { FRAME, animations } from "./player.mjs";
import { PALETTE, coin, sign } from "./sprites.mjs";
import { PLANETS, WORLDS, greca, papelPicado, planet, talavera, worldLayers } from "./worlds.mjs";

const root = new URL("../../", import.meta.url);
const out = new URL("public/pixel/", root);
mkdirSync(out, { recursive: true });
const save = (name, canvas) => writeFileSync(new URL(name, out), canvas.toPng());

// Personaje. Orden de los cuadros: quieto (4), caminar (8), correr (8) y salto (2).
const poses = Object.values(animations).flat();
const player = new PixelCanvas(FRAME.width * poses.length, FRAME.height);
poses.forEach((pose, i) => player.draw(pose, i * FRAME.width, 0));
save("personaje.png", player);

const coins = new PixelCanvas(coin.width * coin.frames.length, coin.height);
coin.frames.forEach((grid, i) => coins.grid(grid, PALETTE, i * coin.width, 0));
save("moneda.png", coins);

save("criaturas.png", enemies());
save("letrero.png", sign());
save("lugares.png", landmarks());
save("cartas.png", cards(LANDMARK_ORDER));

for (const id of WORLDS) for (const [layer, canvas] of Object.entries(worldLayers(id))) save(`mundo-${id}-${layer}.png`, canvas);
save("mapa.png", map([3, 2, 2, 2]));

const globe = new PixelCanvas(168, 168);
planet(globe, 84, 84, 80, { ...PLANETS.jade, seed: 4 });
save("planeta-jade.png", globe);
const ringed = new PixelCanvas(120, 84);
planet(ringed, 60, 42, 32, PLANETS.chile);
save("planeta-chile.png", ringed);

save("papel-picado.png", papelPicado());
save("greca.png", greca());
save("talavera.png", talavera());
save("portada-asteroids.png", asteroidsCover());
save("portada-3d-platformer.png", platformerCover());

// Iconos del sitio.
writeFileSync(new URL("app/icon.svg", root), icon().toSvg());
writeFileSync(new URL("app/favicon.ico", root), ico(icon({ margin: 0 }).toPng(2), 48));
writeFileSync(new URL("app/apple-icon.png", root), icon({ margin: 3, round: false }).toPng(6));

/** Un .ico es un encabezado de 22 bytes seguido del PNG. */
function ico(png, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.set([size, size], 6);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
}

console.log("Pixel art generado en public/pixel");
