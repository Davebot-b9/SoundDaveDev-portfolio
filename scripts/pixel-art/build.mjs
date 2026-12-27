// Genera todo el pixel art del sitio: `npm run art`.
import { mkdirSync, writeFileSync } from "node:fs";
import { PixelCanvas } from "./canvas.mjs";
import { PALETTE, bug, coin, mark, portraits, runner } from "./sprites.mjs";
import {
  asteroidsCover, cardBackground, cardSprite, city, groundTile, jacarandas, platformerCover, sign, volcanoes,
} from "./scenes.mjs";

const root = new URL("../../", import.meta.url);
const out = new URL("public/pixel/", root);
mkdirSync(out, { recursive: true });
const save = (name, data) => writeFileSync(new URL(name, out), data);

const strip = ({ width, height, frames }) => {
  const c = new PixelCanvas(width * frames.length, height);
  frames.forEach((grid, i) => c.grid(grid, PALETTE, i * width, 0));
  return c;
};

save("personaje.png", strip(runner).toPng());
save("moneda.png", strip(coin).toPng());
save("bug.png", strip(bug).toPng());
save("letrero.png", sign().toPng());
save("suelo.png", groundTile().toPng());
save("volcanes.png", volcanoes().toPng());
save("ciudad.png", city().toPng());
save("jacarandas.png", jacarandas().toPng());

Object.keys(portraits).forEach((name, i) => {
  save(`carta-${name}-fondo.png`, cardBackground(name, 11 + i * 37).toPng());
  save(`carta-${name}.png`, cardSprite(name).toPng());
});

save("portada-asteroids.png", asteroidsCover().toPng());
save("portada-3d-platformer.png", platformerCover().toPng());

// Icono de marca: favicon vectorial y versión para pantalla de inicio.
const brand = (disc, letter) => {
  const c = new PixelCanvas(16, 16);
  c.grid(mark, { O: disc, M: letter });
  return c;
};
save("marca.svg", brand("#f6ded7", "#7d163a").toSvg());
writeFileSync(new URL("app/icon.svg", root), brand("#a11d44", "#f6ded7").toSvg());
writeFileSync(new URL("app/favicon.ico", root), ico(brand("#a11d44", "#f6ded7").toPng(3), 48));
const apple = new PixelCanvas(20, 20);
apple.rect(0, 0, 20, 20, "#5e102d");
apple.draw(brand("#f6ded7", "#7d163a"), 2, 2);
writeFileSync(new URL("app/apple-icon.png", root), apple.toPng(9));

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
