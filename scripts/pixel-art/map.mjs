// Fondo del mapa del trayecto: los cuatro mundos en una sola imagen, con uniones tramadas.
import { PixelCanvas } from "./canvas.mjs";
import { SKIES, WORLDS, worldLayers } from "./worlds.mjs";

const WIDTH = 1280;
/** Altura del suelo en la imagen; en `globals.css` es la mitad de `--ground`. */
const FLOOR = 100;
const HEIGHT = 148;
/** Medio ancho de una parada (8.2rem al doble de tamaño). */
const STOP = 65.6;
const BACK = "#2a0714";
const BASE = "#17040c";
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

/** `stages[i]` es cuántas paradas ocupa el mundo i. */
export function map(stages) {
  const total = stages.reduce((a, b) => a + b, 0);
  const start = WIDTH / 2 - (total * STOP) / 2;
  const out = new PixelCanvas(WIDTH, HEIGHT);
  let stop = 0;
  const seams = stages.map((count) => start + (stop += count) * STOP);

  const scenes = WORLDS.map((id, i) => {
    const c = new PixelCanvas(WIDTH, HEIGHT);
    c.dither(0, 0, WIDTH, FLOOR, [BACK, ...SKIES[id].slice(2)]);
    const { lejos, medio, suelo } = worldLayers(id);
    const from = i ? seams[i - 1] : 0;
    const tile = (layer, offset, y) => {
      for (let x = Math.round(from - offset) - layer.width * 2; x < WIDTH; x += layer.width) c.draw(layer, x, y);
    };
    if (id === "cosmos") {
      tile(lejos, 40, 4);
      tile(medio, 200, -6);
    } else {
      tile(lejos, 90, FLOOR - lejos.height + 2);
      tile(medio, 30, FLOOR - medio.height + 2);
    }
    tile(suelo, 0, FLOOR);
    return c;
  });

  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const threshold = (BAYER[y % 4][x % 4] + 0.5) / 16;
      let world = 0;
      seams.slice(0, -1).forEach((seam, i) => {
        if ((x - seam) / 28 + 0.5 > threshold) world = i + 1;
      });
      // El subsuelo se funde con un color común, donde van los nombres.
      const buried = (y - FLOOR - 14) / 28 > threshold;
      out.set(x, y, buried ? BASE : scenes[world].pixels[y * WIDTH + x]);
    }
  return out;
}
