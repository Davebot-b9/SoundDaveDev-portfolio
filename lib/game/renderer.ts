import { landmarkOrder } from "@/lib/content";
import { Backdrop, GROUND, bayer, createCanvas, loadImage, type Worlds } from "./backdrop";
import type { GameState } from "./engine";
import { checkpoints, coins, enemies, gaps, platforms } from "./level";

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

/** Hoja de cuadros del personaje; se genera en scripts/pixel-art/player.mjs. */
const HERO = { width: 44, height: 46, idle: 0, walk: 4, run: 12, jump: 20 };
/** Columna del cuadro donde está la cadera: el punto que sigue `state.x`. */
const HERO_CENTER = 25;
/** Pixeles que recorre cada cuadro. Coinciden con el paso dibujado, así que los pies no patinan. */
const WALK_STEP = 3;
const RUN_STEP = 5;

const LANDMARK = { width: 64, height: 76 };
/** Cada fila de la hoja es una criatura: dos cuadros al andar y uno aplastada. */
const ENEMY = 26;

const FILES = { hero: "personaje", coin: "moneda", enemies: "criaturas", sign: "letrero", landmarks: "lugares" } as const;

export type Assets = Record<keyof typeof FILES, HTMLImageElement>;

export async function loadAssets(): Promise<Assets> {
  const entries = await Promise.all(Object.entries(FILES).map(async ([key, file]) => [key, await loadImage(file)] as const));
  return Object.fromEntries(entries) as Assets;
}

/** Lienzos que dependen del tamaño de la portada y no cambian entre cuadros. */
export interface Stage {
  backdrop: Backdrop;
  /** Edificios, plataformas, letreros y monedas; se dibujan aparte para poder desvanecerlos. */
  props: HTMLCanvasElement;
  /** Zona del texto: ahí los objetos se desvanecen para no estorbar la lectura. */
  fade: HTMLCanvasElement;
}

/** `text` es la esquina inferior derecha del párrafo, en pixeles del lienzo. */
export function createStage(width: number, height: number, text: { right: number; bottom: number }): Stage {
  return { backdrop: new Backdrop(width, height), props: createCanvas(width, height), fade: paintFade(width, height, text) };
}

function paintFade(width: number, height: number, text: { right: number; bottom: number }) {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d")!;
  const right = Math.min(width, text.right + 24);
  const bottom = Math.min(height, text.bottom + 10);
  for (let y = 0; y < bottom; y++)
    for (let x = 0; x < right; x++) if (Math.min((right - x) / 20, (bottom - y) / 8) > bayer(x, y)) context.fillRect(x, y, 1, 1);
  return canvas;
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
  worlds: Worlds,
  state: GameState,
  view: View,
) {
  const { width, height } = context.canvas;
  const floor = height - GROUND;
  // Ambos se redondean por separado para que el personaje no tiemble un pixel al avanzar.
  const camera = Math.round(state.x) - Math.round(width * view.anchor);
  const screen = (x: number) => Math.round(x) - camera;

  stage.backdrop.draw(context, worlds, state.x, camera);
  for (const gap of gaps) {
    const x = screen(gap.from);
    if (x > width || x + gap.to - gap.from < 0) continue;
    context.fillStyle = "#0a040c";
    context.fillRect(x, floor, gap.to - gap.from, GROUND);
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

  state.enemies.forEach((enemy, i) => {
    const x = screen(enemy.x);
    if (enemy.squashed > 0.6 || x < -ENEMY || x > width + ENEMY) return;
    const frame = enemy.squashed ? 2 : Math.floor(state.time * 6) % 2;
    context.save();
    context.translate(x, floor - ENEMY + 1);
    // Los dibujos miran a la izquierda.
    if (enemy.dir === 1) context.scale(-1, 1);
    context.drawImage(assets.enemies, frame * ENEMY, enemies[i].creature * ENEMY, ENEMY, ENEMY, -ENEMY / 2, 0, ENEMY, ENEMY);
    context.restore();
  });

  if (state.hurt <= 0 || Math.floor(state.time * 14) % 2 === 0) {
    context.save();
    context.translate(screen(state.x), floor - Math.round(state.y) - HERO.height + 1);
    context.scale(state.facing, 1);
    context.drawImage(assets.hero, heroFrame(state, view.running) * HERO.width, 0, HERO.width, HERO.height, -HERO_CENTER, 0, HERO.width, HERO.height);
    context.restore();
  }

  if (view.curtain > 0) {
    context.fillStyle = "#17040c";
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
