import { LEVEL_END, bugs, checkpoints, coins, gaps, platforms } from "./level";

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
  bugs: { x: number; dir: 1 | -1; squashed: number }[];
  /** Índice del último letrero alcanzado; -1 antes del primero. */
  checkpoint: number;
  finished: boolean;
}

export const START_X = 120;
const GRAVITY = 520;
const JUMP = 234;
const SPEED: Record<Mode, number> = { demo: 52, play: 92 };
const HALF_BODY = 6;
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
    bugs: bugs.map((bug) => ({ x: bug.to, dir: -1, squashed: 0 })),
    checkpoint: -1,
    finished: false,
  };
}

const gapAt = (x: number) => gaps.find((gap) => x > gap.from && x < gap.to);

/** Piloto automático de la portada: corre a la derecha y salta huecos y bugs. */
export function autopilot(state: GameState): Input {
  const gapAhead = gaps.some((gap) => gap.from - state.x > 0 && gap.from - state.x < 9);
  const bugAhead = state.bugs.some((bug) => !bug.squashed && bug.x - state.x > 0 && bug.x - state.x < 28);
  return { left: false, right: true, jump: state.grounded && (gapAhead || bugAhead) };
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

function updateBugs(state: GameState, dt: number) {
  state.bugs.forEach((bug, i) => {
    if (bug.squashed) {
      bug.squashed += dt;
      return;
    }
    bug.x += bug.dir * 16 * dt;
    if (bug.x <= bugs[i].from) bug.dir = 1;
    if (bug.x >= bugs[i].to) bug.dir = -1;

    if (Math.abs(bug.x - state.x) > 9 || state.y > 9 || state.y < -2) return;
    if (state.vy < 0 && !state.grounded) {
      bug.squashed = dt;
      state.vy = JUMP * 0.62;
    } else if (state.hurt <= 0) {
      state.hurt = 1.2;
      state.knock = bug.x > state.x ? -130 : 130;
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
  updateBugs(state, dt);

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
