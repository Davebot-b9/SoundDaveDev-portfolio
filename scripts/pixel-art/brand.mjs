// La marca: la cabeza de la sombra es también un control. Un ojo es la cruceta, el otro el botón y el humo, una voluta.
import { readFileSync } from "node:fs";
import { PixelCanvas } from "./canvas.mjs";

const mark = JSON.parse(readFileSync(new URL("../../lib/brand.json", import.meta.url), "utf8"));

const draw = (c, x, y, ink, eyes) => {
  for (const part of ["smoke", "drop", "head"]) c.grid(mark[part], { O: ink }, x, y);
  for (const part of ["cross", "button"]) c.grid(mark[part], { O: eyes }, x, y);
};

/** Icono cuadrado sobre vino; `margin` deja aire alrededor para las pantallas de inicio. */
export function icon({ margin = 1, round = true } = {}) {
  const size = mark.height + margin * 2;
  const c = new PixelCanvas(size, size);
  c.rect(0, 0, size, size, "#7d163a");
  if (round)
    for (const [x, y] of [[0, 0], [1, 0], [0, 1]]) {
      const far = size - 1;
      for (const [px, py] of [[x, y], [far - x, y], [x, far - y], [far - x, far - y]]) c.set(px, py, null);
    }
  draw(c, Math.round((size - mark.width) / 2), margin, "#f6ded7", "#7d163a");
  return c;
}
