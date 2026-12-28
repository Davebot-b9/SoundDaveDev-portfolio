import type { GameState } from "./engine";
import { landmarkOrder } from "@/lib/content";
import { checkpoints, coins, gaps, platforms } from "./level";

const SKY = ["#1c0610", "#320a1c", "#4d0f29", "#6e1533", "#93203f", "#b32d45"];
const SUN = "#d9384f";
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GROUND = 26;

/** Dígitos de 3x5 para los letreros; cada número es una fila de bits. */
const GLYPHS: Record<string, number[]> = {
  "0": [7, 5, 5, 5, 7],
  "1": [2, 6, 2, 2, 7],
  "2": [7, 1, 7, 4, 7],
  "3": [7, 1, 7, 1, 7],
  "4": [5, 5, 7, 1, 1],
  "5": [7, 4, 7, 1, 7],
  "9": [7, 5, 7, 1, 7],
  E: [7, 4, 6, 4, 7],
  H: [5, 5, 7, 5, 5],
  L: [4, 4, 4, 4, 7],
  O: [7, 5, 5, 5, 7],
  T: [7, 2, 2, 2, 2],
  Y: [5, 5, 7, 2, 2],
};

/** Hoja de cuadros del personaje; se genera en scripts/pixel-art/runner.mjs. */
const HERO = { width: 42, height: 40, idle: 0, walk: 4, run: 12, jump: 20 };
/** Columna del cuadro donde está la cadera: el punto que sigue `state.x`. */
const HERO_CENTER = 16;
/** Pixeles que recorre cada cuadro. Coinciden con el paso dibujado, así que los pies no patinan. */
const WALK_STEP = 3;
const RUN_STEP = 5;

const LANDMARK = { width: 64, height: 76 };

const FILES = {
  hero: "personaje",
  coin: "moneda",
  bug: "bug",
  sign: "letrero",
  landmarks: "lugares",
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

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Lienzos que dependen del tamaño de la portada y no cambian entre cuadros. */
export interface Stage {
  sky: HTMLCanvasElement;
  /** Edificios, plataformas, letreros y monedas; se dibujan aparte para poder desvanecerlos. */
  props: HTMLCanvasElement;
  /** Zona del texto: ahí los objetos se desvanecen para no estorbar la lectura. */
  fade: HTMLCanvasElement;
}

/** `text` es la esquina inferior derecha del párrafo, en pixeles del lienzo. */
export function createStage(width: number, height: number, text: { right: number; bottom: number }): Stage {
  return { sky: paintSky(width, height), props: createCanvas(width, height), fade: paintFade(width, height, text) };
}

function paintFade(width: number, height: number, text: { right: number; bottom: number }) {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d")!;
  const right = Math.min(width, text.right + 24);
  const bottom = Math.min(height, text.bottom + 10);
  for (let y = 0; y < bottom; y++)
    for (let x = 0; x < right; x++) {
      const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      if (Math.min((right - x) / 20, (bottom - y) / 8) > threshold) context.fillRect(x, y, 1, 1);
    }
  return canvas;
}

/** Cielo tramado con el sol. */
function paintSky(width: number, height: number) {
  const canvas = createCanvas(width, height);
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
  /** En la demo camina; al jugar corre. */
  running: boolean;
}

export function render(
  context: CanvasRenderingContext2D,
  stage: Stage,
  assets: Assets,
  state: GameState,
  view: View,
) {
  const { width, height } = context.canvas;
  const floor = height - GROUND;
  // Ambos se redondean por separado para que el personaje no tiemble un pixel al avanzar.
  const camera = Math.round(state.x) - Math.round(width * view.anchor);
  const screen = (x: number) => Math.round(x) - camera;

  context.drawImage(stage.sky, 0, 0);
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

  const props = stage.props.getContext("2d")!;
  props.clearRect(0, 0, width, height);
  drawProps(props, assets, state, screen, floor);
  if (!view.running) {
    props.globalCompositeOperation = "destination-out";
    props.drawImage(stage.fade, 0, 0);
    props.globalCompositeOperation = "source-over";
  }
  context.drawImage(stage.props, 0, 0);

  for (const bug of state.bugs) {
    if (bug.squashed > 0.6) continue;
    const frame = bug.squashed ? 2 : Math.floor(state.time * 6) % 2;
    drawSprite(context, assets.bug, frame, 13, 9, screen(bug.x), floor, bug.dir === 1);
  }

  if (state.hurt <= 0 || Math.floor(state.time * 14) % 2 === 0) {
    context.save();
    context.translate(screen(state.x), floor - Math.round(state.y) - HERO.height);
    context.scale(state.facing, 1);
    context.drawImage(assets.hero, heroFrame(state, view.running) * HERO.width, 0, HERO.width, HERO.height, -HERO_CENTER, 0, HERO.width, HERO.height);
    context.restore();
    if (state.grounded && (!state.moving || !view.running)) drawNotes(context, state, screen(state.x), floor - Math.round(state.y));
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

function drawProps(
  context: CanvasRenderingContext2D,
  assets: Assets,
  state: GameState,
  screen: (x: number) => number,
  floor: number,
) {
  for (const platform of platforms) {
    const x = screen(platform.x);
    if (x > context.canvas.width || x + platform.w < 0) continue;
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
    if (x < -LANDMARK.width * 2 || x > context.canvas.width + 20) continue;
    const { width: w, height: h } = LANDMARK;
    context.drawImage(assets.landmarks, landmarkOrder.indexOf(checkpoint.job.id) * w, 0, w, h, x + 18, floor - h, w, h);
    context.drawImage(assets.sign, x - 13, floor - 26);
    drawLabel(context, checkpoint.job.sign, x, floor - 22);
  }

  const spin = [0, 1, 2, 1][Math.floor(state.time * 7) % 4];
  coins.forEach((coin, i) => {
    if (!state.collected[i]) context.drawImage(assets.coin, spin * 11, 0, 11, 11, screen(coin.x) - 5, floor - coin.y - 8, 11, 11);
  });
}

/** El cuadro depende de la distancia recorrida, no del reloj: así cada pisada queda fija en el suelo. */
function heroFrame(state: GameState, running: boolean) {
  if (!state.grounded) return HERO.jump + (state.vy > 0 ? 0 : 1);
  if (!state.moving) return HERO.idle + (Math.floor(state.time * 5) % 4);
  const cycle = Math.floor((state.x * state.facing) / (running ? RUN_STEP : WALK_STEP));
  return (running ? HERO.run : HERO.walk) + (((cycle % 8) + 8) % 8);
}

/** Notas que salen de la guitarra y se quedan atrás. */
function drawNotes(context: CanvasRenderingContext2D, state: GameState, x: number, bottom: number) {
  const LIFE = 1.8;
  for (let i = 0; i < 2; i++) {
    const age = (state.time + (i * LIFE) / 2) % LIFE;
    // Parpadean antes de desaparecer.
    if (age > 1.3 && Math.floor(age * 16) % 2) continue;
    const left = Math.round(x - state.facing * (8 + age * 9) + Math.sin(age * 5 + i * 2) * 2);
    const top = Math.round(bottom - 30 - age * 13);
    context.fillStyle = "#1c0a14";
    context.fillRect(left - 1, top - 1, 7, 8);
    context.fillStyle = i ? "#ffd27a" : "#f6ded7";
    context.fillRect(left + 2, top, 1, 5);
    context.fillRect(left + 3, top, 2, 2);
    context.fillRect(left, top + 4, 3, 2);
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

