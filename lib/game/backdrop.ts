import type { WorldId } from "@/lib/content";
import { worldStarts } from "./level";

/** Alto del suelo en el lienzo. */
export const GROUND = 26;
/** Tramo en el que un mundo se disuelve en el siguiente. */
const BLEND = 70;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Colores de cada cielo, de arriba al horizonte; los mismos de scripts/pixel-art/worlds.mjs. */
const SKIES: Record<WorldId, string[]> = {
  ciudad: ["#1c0610", "#3d0b20", "#6e1533", "#a3213f", "#d8433f", "#f4814a"],
  selva: ["#08292e", "#0f4a48", "#1f7560", "#55a673", "#a9cf80", "#f0e59a"],
  noche: ["#0d0722", "#1c0f3d", "#3a1a60", "#742a75", "#c2486a", "#f58a4a"],
  cosmos: ["#07050f", "#0e0a20", "#191236", "#2a1f56", "#40307a", "#5c479c"],
};
const LIGHTS: Partial<Record<WorldId, string>> = { ciudad: "#ffb25a", selva: "#fbf3bd", noche: "#ffe9c2" };
/** El conejo que en México se ve en la luna. */
const RABBIT = ["..#..#....", "..#..#....", "..##.#....", "...###....", "..#####...", "..#######.", "...#######", "...#######", "..########", "..##...###"];

export interface WorldImages {
  far: HTMLImageElement;
  middle: HTMLImageElement;
  near: HTMLImageElement;
  ground: HTMLImageElement;
}

export type Worlds = Partial<Record<WorldId, WorldImages>>;

export async function loadImage(file: string) {
  const image = new Image();
  image.src = `/pixel/${file}.png`;
  await image.decode();
  return image;
}

export async function loadWorld(id: WorldId): Promise<WorldImages> {
  const [far, middle, near, ground] = await Promise.all(
    ["lejos", "medio", "cerca", "suelo"].map((layer) => loadImage(`mundo-${id}-${layer}`)),
  );
  return { far, middle, near, ground };
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export const bayer = (x: number, y: number) => (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

/** Color como entero en el orden de bytes de ImageData (ABGR). */
const toInt = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16);
};

function paintSky(id: WorldId, width: number, height: number) {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  const colors = SKIES[id].map(toInt);
  const horizon = height - GROUND;
  const steps = colors.length - 1;
  for (let y = 0; y < height; y++) {
    const t = Math.min(steps - 0.001, (y / horizon) * steps);
    const index = Math.floor(t);
    for (let x = 0; x < width; x++) pixels[y * width + x] = colors[t - index > bayer(x, y) ? index + 1 : index];
  }
  context.putImageData(image, 0, 0);

  const wide = width > 200;
  const light = LIGHTS[id];
  if (light) {
    const radius = Math.round(Math.min(width * (wide ? 0.13 : 0.26), height * 0.24) * (id === "ciudad" ? 1 : 0.62));
    const sunX = Math.round(width * (wide ? 0.78 : 0.72));
    const sunY = Math.round(horizon - radius * (id === "ciudad" ? 1.7 : 3.1));
    context.fillStyle = light;
    for (let y = -radius; y <= radius; y++) {
      const half = Math.floor(Math.sqrt(radius * (radius + 0.8) - y * y));
      context.fillRect(sunX - half, sunY + y, half * 2 + 1, 1);
    }
    if (id === "noche") {
      const size = Math.max(1, Math.floor(radius / 8));
      context.fillStyle = "#e8bd9a";
      RABBIT.forEach((row, y) =>
        row.split("").forEach((cell, x) => cell === "#" && context.fillRect(sunX + (x - 5) * size, sunY + (y - 5) * size, size, size)),
      );
    }
  } else {
    // Estrellas: posiciones fijas, sin azar, para que no cambien al redimensionar.
    for (let i = 0; i < width * 0.5; i++) {
      context.fillStyle = ["#6a559f", "#c9b4f0", "#fff3df"][i % 3];
      context.fillRect((i * 73) % width, (i * i * 31 + i * 17) % horizon, 1, 1);
    }
  }
  return canvas;
}

function tile(context: CanvasRenderingContext2D, image: HTMLImageElement, offset: number, y: number) {
  const start = -(((offset % image.width) + image.width) % image.width);
  for (let x = start; x < context.canvas.width; x += image.width) context.drawImage(image, Math.round(x), y);
}

/** Cielos ya pintados y lienzo para disolver un mundo en otro; dependen solo del tamaño de la portada. */
export class Backdrop {
  private skies: Partial<Record<WorldId, HTMLCanvasElement>> = {};
  private mix: HTMLCanvasElement;
  private levels: CanvasPattern[];

  constructor(
    private width: number,
    private height: number,
  ) {
    this.mix = createCanvas(width, height);
    const context = this.mix.getContext("2d")!;
    this.levels = Array.from({ length: 17 }, (_, level) => {
      const cell = createCanvas(4, 4);
      const pen = cell.getContext("2d")!;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (level / 16 > bayer(x, y)) pen.fillRect(x, y, 1, 1);
      return context.createPattern(cell, "repeat")!;
    });
  }

  private scene(context: CanvasRenderingContext2D, id: WorldId, { far, middle, near }: WorldImages, camera: number) {
    const floor = this.height - GROUND;
    this.skies[id] ??= paintSky(id, this.width, this.height);
    context.drawImage(this.skies[id]!, 0, 0);
    const space = id === "cosmos";
    // En pantallas altas los planetas suben con el cielo.
    tile(context, far, camera * 0.06 + 60, space ? Math.round(floor * 0.12) : floor - far.height + 3);
    tile(context, middle, camera * 0.22 + 60, floor - middle.height + (space ? -8 : 2));
    tile(context, near, camera * 0.5, floor - near.height + 1);
  }

  /** Fondo y suelo. `x` es la posición del personaje: decide qué mundo toca y cuánto se mezcla. */
  draw(context: CanvasRenderingContext2D, worlds: Worlds, x: number, camera: number) {
    let current = 0;
    while (worldStarts[current + 1] && x >= worldStarts[current + 1].x - BLEND / 2) current++;
    // Si el siguiente mundo aún no termina de cargar, se queda el anterior.
    while (current > 0 && !worlds[worldStarts[current].id]) current--;
    const { id, x: start } = worldStarts[current];
    const images = worlds[id];
    if (!images) return;

    const level = Math.max(0, Math.min(16, Math.round(((x - start) / BLEND + 0.5) * 16)));
    const previous = worldStarts[current - 1]?.id;
    const before = previous && worlds[previous];
    if (level < 16 && before) {
      this.scene(context, previous, before, camera);
      const mix = this.mix.getContext("2d")!;
      this.scene(mix, id, images, camera);
      mix.globalCompositeOperation = "destination-in";
      mix.fillStyle = this.levels[level];
      mix.fillRect(0, 0, this.width, this.height);
      mix.globalCompositeOperation = "source-over";
      context.drawImage(this.mix, 0, 0);
    } else {
      this.scene(context, id, images, camera);
    }
    this.ground(context, worlds, camera);
  }

  /** El suelo sí tiene costura: cada mundo pisa su propio terreno. */
  private ground(context: CanvasRenderingContext2D, worlds: Worlds, camera: number) {
    const floor = this.height - GROUND;
    worldStarts.forEach(({ id, x }, i) => {
      const from = Math.max(0, x - camera);
      const to = Math.min(this.width, (worldStarts[i + 1]?.x ?? Infinity) - camera);
      const image = worlds[id]?.ground ?? worlds.ciudad?.ground;
      if (!image || from >= to) return;
      context.save();
      context.beginPath();
      context.rect(from, floor, to - from, GROUND);
      context.clip();
      tile(context, image, camera, floor);
      context.restore();
    });
  }
}
