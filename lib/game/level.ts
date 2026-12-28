import { journey, type WorldId } from "@/lib/content";

/**
 * Nivel del minijuego: un tramo por cada etapa del trayecto, en el orden de `journey`.
 * Unidades: pixeles del lienzo de baja resolución. `y` se mide hacia arriba desde el suelo.
 */
interface Obstacles {
  gaps?: { from: number; to: number }[];
  platforms?: { x: number; y: number; w: number }[];
  coins: { x: number; y: number }[];
  enemies?: { from: number; to: number }[];
}

const FIRST_SIGN = 190;
const STAGE = 370;

/** Criatura que ronda cada mundo; su lugar en la hoja está en scripts/pixel-art/enemies.mjs. */
const CREATURES: Record<WorldId, number> = { ciudad: 1, selva: 0, noche: 2, cosmos: 1 };

const row = (x: number, y: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({ x: x + i * 15, y }));

/** Las `x` cuentan desde el letrero del tramo; los primeros 100 pixeles quedan libres para su edificio. */
const PATTERNS: Obstacles[] = [
  {
    platforms: [{ x: 126, y: 46, w: 48 }],
    enemies: [{ from: 200, to: 270 }],
    gaps: [{ from: 304, to: 330 }],
    coins: [...row(134, 56, 3), { x: 317, y: 58 }],
  },
  {
    gaps: [{ from: 126, to: 152 }],
    platforms: [
      { x: 196, y: 46, w: 42 },
      { x: 252, y: 82, w: 46 },
    ],
    enemies: [{ from: 236, to: 326 }],
    coins: [{ x: 139, y: 58 }, ...row(209, 56, 2), ...row(260, 92, 3)],
  },
  {
    enemies: [{ from: 124, to: 206 }],
    platforms: [{ x: 222, y: 46, w: 56 }],
    gaps: [{ from: 304, to: 331 }],
    coins: [...row(140, 10, 2), ...row(235, 56, 3), { x: 317, y: 58 }],
  },
];

const stages = journey.slice(0, -1).map(({ world }, i) => ({ world, start: FIRST_SIGN + i * STAGE, ...PATTERNS[i % PATTERNS.length] }));

/** Junta un tipo de obstáculo de todos los tramos y lo pasa a coordenadas del nivel. */
const collect = <T, R>(pick: (stage: Obstacles) => T[] | undefined, move: (item: T, start: number) => R) =>
  stages.flatMap((stage) => (pick(stage) ?? []).map((item) => move(item, stage.start)));

const shiftRange = (range: { from: number; to: number }, start: number) => ({ from: range.from + start, to: range.to + start });
const shiftPoint = <T extends { x: number }>(point: T, start: number) => ({ ...point, x: point.x + start });

export const checkpoints = journey.map((job, i) => ({ x: FIRST_SIGN + i * STAGE, job }));
/** Dónde empieza cada mundo: un poco antes de su primer letrero. */
export const worldStarts = checkpoints
  .filter(({ job }, i) => job.world !== checkpoints[i - 1]?.job.world)
  .map(({ x, job }, i) => ({ id: job.world, x: i ? x - 34 : -Infinity }));
export const LEVEL_END = checkpoints[checkpoints.length - 1].x + 30;

export const gaps = collect((stage) => stage.gaps, shiftRange);
export const enemies = stages.flatMap(({ enemies: ranges = [], start, world }) =>
  ranges.map((range) => ({ ...shiftRange(range, start), creature: CREATURES[world] })),
);
export const platforms = collect((stage) => stage.platforms, shiftPoint);
export const coins = [
  ...collect((stage) => stage.coins, shiftPoint),
  ...row(LEVEL_END - 90, 10, 3),
];
