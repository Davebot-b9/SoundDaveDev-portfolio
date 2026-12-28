import { LEVEL_END, checkpoints, coins, enemies, gaps, platforms } from "./level";

export interface Input {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export type Mode = "demo" | "play";

export interface GameState {
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  moving: boolean;
  facing: 1 | -1;
  time: number;
  /** Segundos restantes de parpadeo tras un golpe o una caída. */
  hurt: number;
  /** Velocidad horizontal impuesta por un golpe. */
  knock: number;
  jumpHeld: boolean;
  collected: boolean[];
  enemies: { x: number; dir: 1 | -1; squashed: number }[];
  /** Índice del último letrero alcanzado; -1 antes del primero. */
  checkpoint: number;
  finished: boolean;
}

export const START_X = 120;
const GRAVITY = 520;
const JUMP = 234;
const SPEED: Record<Mode, number> = { demo: 52, play: 92 };
const HALF_BODY = 6;
/** Alcance de una criatura: a los lados y hacia arriba. */
const ENEMY_REACH = { x: 11, y: 17 };
const FALL_LIMIT = -70;

export function createState(): GameState {
  return {
    x: START_X,
    y: 0,
    vy: 0,
    grounded: true,
    moving: false,
    facing: 1,
    time: 0,
    hurt: 0,
    knock: 0,
    jumpHeld: false,
    collected: coins.map(() => false),
    enemies: enemies.map((enemy) => ({ x: enemy.to, dir: -1, squashed: 0 })),
    checkpoint: -1,
    finished: false,
  };
}

const gapAt = (x: number) => gaps.find((gap) => x > gap.from && x < gap.to);

/** Piloto automático de la portada: corre a la derecha y salta huecos y criaturas. */
export function autopilot(state: GameState): Input {
  const gapAhead = gaps.some((gap) => gap.from - state.x > 0 && gap.from - state.x < 9);
  const enemyAhead = state.enemies.some((enemy) => !enemy.squashed && enemy.x - state.x > 0 && enemy.x - state.x < 20);
  return { left: false, right: true, jump: state.grounded && (gapAhead || enemyAhead) };
}

function respawn(state: GameState) {
  state.x = state.checkpoint >= 0 ? checkpoints[state.checkpoint].x : START_X;
  state.y = 0;
  state.vy = 0;
  state.knock = 0;
  state.grounded = true;
  state.hurt = 1.2;
}

function movePlayer(state: GameState, input: Input, mode: Mode, dt: number) {
  const direction = Number(input.right) - Number(input.left);
  state.moving = direction !== 0;
  if (direction !== 0) state.facing = direction > 0 ? 1 : -1;

  const previousX = state.x;
  const previousY = state.y;
  state.x += (state.knock || direction * SPEED[mode]) * dt;
  state.knock = Math.abs(state.knock) < 8 ? 0 : state.knock * Math.exp(-6 * dt);
  state.x = Math.max(12, Math.min(LEVEL_END + 40, state.x));

  // Dentro de un hueco, las paredes impiden atravesar el suelo.
  if (previousY < 0) {
    const gap = gapAt(previousX);
    if (gap) state.x = Math.max(gap.from + 1, Math.min(gap.to - 1, state.x));
  }

  if (input.jump && !state.jumpHeld && state.grounded) {
    state.vy = JUMP;
    state.grounded = false;
  }
  state.jumpHeld = input.jump;

  state.vy -= GRAVITY * dt;
  state.y += state.vy * dt;
  state.grounded = false;
  if (state.vy > 0) return;

  const platform = platforms.find(
    (p) => previousY >= p.y && state.y <= p.y && state.x + HALF_BODY > p.x && state.x - HALF_BODY < p.x + p.w,
  );
  const floor = platform?.y ?? (previousY >= 0 && state.y <= 0 && !gapAt(state.x) ? 0 : null);
  if (floor !== null) {
    state.y = floor;
    state.vy = 0;
    state.grounded = true;
  } else if (state.y < FALL_LIMIT) {
    respawn(state);
  }
}

function updateEnemies(state: GameState, dt: number) {
  state.enemies.forEach((enemy, i) => {
    if (enemy.squashed) {
      enemy.squashed += dt;
      return;
    }
    enemy.x += enemy.dir * 16 * dt;
    if (enemy.x <= enemies[i].from) enemy.dir = 1;
    if (enemy.x >= enemies[i].to) enemy.dir = -1;

    if (Math.abs(enemy.x - state.x) > ENEMY_REACH.x || state.y > ENEMY_REACH.y || state.y < -2) return;
    if (state.vy < 0 && !state.grounded) {
      enemy.squashed = dt;
      state.vy = JUMP * 0.62;
    } else if (state.hurt <= 0 && state.grounded) {
      state.hurt = 1.2;
      state.knock = enemy.x > state.x ? -130 : 130;
    }
  });
}

/** Avanza la simulación un paso; modifica `state` en su lugar. */
export function step(state: GameState, input: Input, mode: Mode, dt: number) {
  state.time += dt;
  state.hurt = Math.max(0, state.hurt - dt);
  if (state.finished) {
    state.moving = false;
    return;
  }

  movePlayer(state, input, mode, dt);
  updateEnemies(state, dt);

  coins.forEach((coin, i) => {
    if (!state.collected[i] && Math.abs(coin.x - state.x) < 10 && Math.abs(coin.y - (state.y + 16)) < 22) {
      state.collected[i] = true;
    }
  });

  checkpoints.forEach((checkpoint, i) => {
    if (i > state.checkpoint && state.x >= checkpoint.x) state.checkpoint = i;
  });

  if (state.x >= LEVEL_END && state.grounded) state.finished = true;
}
