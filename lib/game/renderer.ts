import type { GameState } from "./engine";
import { checkpoints, coins, gaps, platforms } from "./level";

const SKY = ["#1c0610", "#320a1c", "#4d0f29", "#6e1533", "#93203f", "#b32d45"];
const SUN = "#d9384f";
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GROUND = 26;

/** Dígitos de 3x5 para los letreros; cada número es una fila de bits. */
const GLYPHS: Record<string, number[]> = {
  "0": [7, 5, 5, 5, 7],
  "2": [7, 1, 7, 4, 7],
  "3": [7, 1, 7, 1, 7],
  "4": [5, 5, 7, 1, 1],
  "5": [7, 4, 7, 1, 7],
  H: [5, 5, 7, 5, 5],
  O: [7, 5, 5, 5, 7],
  Y: [5, 5, 7, 2, 2],
};

const FILES = {
  hero: "personaje",
  coin: "moneda",
  bug: "bug",
  sign: "letrero",
  ground: "suelo",
  volcanoes: "volcanes",
  city: "ciudad",
  trees: "jacarandas",
} as const;

export type Assets = Record<keyof typeof FILES, HTMLImageElement>;

export async function loadAssets(): Promise<Assets> {
  const entries = await Promise.all(
    Object.entries(FILES).map(async ([key, file]) => {
      const image = new Image();
      image.src = `/pixel/${file}.png`;
      await image.decode();
      return [key, image] as const;
    }),
  );
  return Object.fromEntries(entries) as Assets;
}

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Cielo tramado con el sol; no cambia entre cuadros, así que se dibuja una sola vez por tamaño. */
export function paintSky(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  const colors = SKY.map(toRgb);
  const horizon = height - GROUND;
  const steps = colors.length - 1;
  const wide = width > 200;
  const radius = Math.round(Math.min(width * (wide ? 0.15 : 0.3), height * 0.27));
  const sunX = Math.round(width * (wide ? 0.76 : 0.72));
  const sunY = Math.round(horizon - radius * (wide ? 1.55 : 1.25));

  for (let y = 0; y < height; y++) {
    const t = Math.min(steps - 0.001, (y / horizon) * steps);
    const index = Math.floor(t);
    for (let x = 0; x < width; x++) {
      const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      const inSun = (x - sunX) ** 2 + (y - sunY) ** 2 <= radius * (radius + 0.8);
      const [r, g, b] = inSun ? toRgb(SUN) : colors[t - index > threshold ? index + 1 : index];
      image.data.set([r, g, b, 255], (y * width + x) * 4);
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

function tile(context: CanvasRenderingContext2D, image: HTMLImageElement, offset: number, y: number) {
  const start = -(((offset % image.width) + image.width) % image.width);
  for (let x = start; x < context.canvas.width; x += image.width) context.drawImage(image, Math.round(x), y);
}

function drawLabel(context: CanvasRenderingContext2D, label: string, x: number, y: number) {
  const left = x - Math.floor((label.length * 4 - 1) / 2);
  context.fillStyle = "#1c0a14";
  label.split("").forEach((char, i) =>
    GLYPHS[char]?.forEach((bits, row) => {
      for (let column = 0; column < 3; column++)
        if (bits & (4 >> column)) context.fillRect(left + i * 4 + column, y + row, 1, 1);
    }),
  );
}

export interface View {
  /** Posición horizontal del personaje en pantalla, de 0 a 1. */
  anchor: number;
  /** Avance del telón entre vueltas del modo demo, de 0 a 1. */
  curtain: number;
}

export function render(
  context: CanvasRenderingContext2D,
  sky: HTMLCanvasElement,
  assets: Assets,
  state: GameState,
  view: View,
) {
  const { width, height } = context.canvas;
  const floor = height - GROUND;
  const camera = Math.round(state.x - width * view.anchor);
  const screen = (x: number) => Math.round(x) - camera;

  context.drawImage(sky, 0, 0);
  context.drawImage(
    assets.volcanoes,
    Math.round(width - assets.volcanoes.width + 24 - state.x * 0.02),
    floor - assets.volcanoes.height + 4,
  );
  tile(context, assets.city, camera * 0.22 + 60, floor - assets.city.height + 2);
  tile(context, assets.trees, camera * 0.5, floor - assets.trees.height + 1);

  // Suelo: un solo mosaico recortado por los huecos.
  tile(context, assets.ground, camera, floor);
  for (const gap of gaps) {
    context.fillStyle = "#12030a";
    context.fillRect(screen(gap.from), floor, gap.to - gap.from, GROUND);
    context.fillStyle = "#4f1129";
    context.fillRect(screen(gap.from), floor + 3, 1, GROUND);
    context.fillRect(screen(gap.to) - 1, floor + 3, 1, GROUND);
  }

  for (const platform of platforms) {
    const x = screen(platform.x);
    if (x > width || x + platform.w < 0) continue;
    const y = floor - platform.y;
    context.fillStyle = "#1c0610";
    context.fillRect(x, y, platform.w, 8);
    context.fillStyle = "#5e102d";
    context.fillRect(x + 1, y + 3, platform.w - 2, 4);
    context.fillStyle = "#f6ded7";
    context.fillRect(x, y, platform.w, 2);
  }

  for (const checkpoint of checkpoints) {
    const x = screen(checkpoint.x);
    context.drawImage(assets.sign, x - 13, floor - 26);
    drawLabel(context, checkpoint.label, x, floor - 22);
  }

  const spin = [0, 1, 2, 1][Math.floor(state.time * 7) % 4];
  coins.forEach((coin, i) => {
    if (!state.collected[i]) context.drawImage(assets.coin, spin * 11, 0, 11, 11, screen(coin.x) - 5, floor - coin.y - 8, 11, 11);
  });

  for (const bug of state.bugs) {
    if (bug.squashed > 0.6) continue;
    const frame = bug.squashed ? 2 : Math.floor(state.time * 6) % 2;
    drawSprite(context, assets.bug, frame, 13, 9, screen(bug.x), floor, bug.dir === 1);
  }

  if (state.hurt <= 0 || Math.floor(state.time * 14) % 2 === 0) {
    const frame = !state.grounded ? 3 : state.moving ? [1, 2][Math.floor(state.time * 8) % 2] : 0;
    drawSprite(context, assets.hero, frame, 18, 21, screen(state.x), floor - Math.round(state.y), state.facing === -1);
  }

  if (view.curtain > 0) {
    context.fillStyle = SKY[0];
    const columns = Math.ceil(width / 8);
    for (let i = 0; i < columns; i++) {
      const drop = Math.max(0, Math.min(1, view.curtain * 1.6 - (i / columns) * 0.6));
      context.fillRect(i * 8, 0, 8, Math.round(drop * height));
    }
  }
}

function drawSprite(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  frame: number,
  width: number,
  height: number,
  centerX: number,
  bottom: number,
  flip: boolean,
) {
  context.save();
  context.translate(centerX, bottom - height);
  if (flip) context.scale(-1, 1);
  context.drawImage(image, frame * width, 0, width, height, -Math.floor(width / 2), 0, width, height);
  context.restore();
}

