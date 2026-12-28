import type { Job } from "@/lib/content";
import { loadWorld, type Worlds } from "./backdrop";
import { autopilot, createState, step, type Input, type Mode } from "./engine";
import { checkpoints, coins, worldStarts } from "./level";
import { createStage, loadAssets, render, type Assets, type Stage } from "./renderer";

const STEP = 1 / 60;
const CURTAIN_TIME = 0.7;
/** La demo es fondo: descansa esto entre un cuadro y otro, unos 30 por segundo, y cuesta la mitad. */
const DEMO_REST = 24;
/** Cuánto antes de llegar a un mundo se descarga su arte, en pixeles del nivel. */
const PRELOAD = 520;
const KEYS: Record<string, keyof Input> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
};
const NO_INPUT: Input = { left: false, right: false, jump: false };

export interface Hud {
  coins: number;
  total: number;
  /** Última etapa alcanzada. */
  stop: Job | null;
  finished: boolean;
}

export interface Game {
  /** Reinicia el nivel en el modo indicado. */
  start: (mode: Mode) => void;
  setPaused: (paused: boolean) => void;
  press: (key: keyof Input, active: boolean) => void;
  destroy: () => void;
}

/** Tamaño de cada pixel del arte; baja en pantallas chicas para que la ciudad no invada el texto. */
const pixelScale = (width: number, height: number) => (width < 640 || height < 680 ? 3 : width < 1800 ? 4 : 5);

/** Conecta el motor con un <canvas>. Vive fuera de React y se descarga aparte. Flujo en components/docs/guides/MiniGame.md */
export function startGame(
  canvas: HTMLCanvasElement,
  options: { mode: Mode; paused: boolean; onHud: (hud: Hud) => void; onExit: () => void },
): Game {
  const context = canvas.getContext("2d")!;
  const worlds: Worlds = {};
  const upcoming = worldStarts.slice(1);
  let { mode, paused } = options;
  let state = createState();
  let input = { ...NO_INPUT };
  let assets: Assets | null = null;
  let stage: Stage | null = null;
  let frame = 0;
  let last = 0;
  let rest: ReturnType<typeof setTimeout> | undefined;
  let pending = 0;
  let curtain = 0;
  let shown = "";
  let visible = true;
  let destroyed = false;

  const draw = () => {
    if (!assets || !stage) return;
    const anchor = mode === "play" ? 0.4 : canvas.width > 200 ? 0.62 : 0.5;
    render(context, stage, assets, worlds, state, { anchor, curtain, running: mode === "play" });
  };

  const resize = () => {
    const { width, height, left, top } = canvas.getBoundingClientRect();
    const scale = pixelScale(width, height);
    const nextWidth = Math.max(1, Math.ceil(width / scale));
    const nextHeight = Math.max(1, Math.ceil(height / scale));
    if (stage && canvas.width === nextWidth && canvas.height === nextHeight) return;
    canvas.width = nextWidth;
    canvas.height = nextHeight;
    const text = canvas.parentElement?.querySelector("[data-scene-text]")?.getBoundingClientRect();
    stage = createStage(nextWidth, nextHeight, {
      right: Math.ceil(((text?.right ?? left) - left) / scale),
      bottom: Math.ceil(((text?.bottom ?? top) - top) / scale),
    });
    draw();
  };

  const advance = () => {
    step(state, mode === "play" ? input : autopilot(state), mode, STEP);
    if (mode === "play") return;
    // En demo, el telón baja al terminar, reinicia el nivel y vuelve a subir.
    curtain = Math.max(0, Math.min(1, curtain + (state.finished ? STEP : -STEP) / CURTAIN_TIME));
    if (curtain === 1) state = createState();
  };

  const report = () => {
    const count = state.collected.filter(Boolean).length;
    const key = `${count}/${state.checkpoint}/${state.finished}`;
    if (key === shown) return;
    shown = key;
    options.onHud({ coins: count, total: coins.length, stop: checkpoints[state.checkpoint]?.job ?? null, finished: state.finished });
  };

  /** Cada mundo se pide una vez, al acercarse; si no ha llegado o falla, se queda el paisaje anterior. */
  const preload = () => {
    if (!upcoming.length || upcoming[0].x - state.x > PRELOAD) return;
    const { id } = upcoming.shift()!;
    loadWorld(id).then((images) => (worlds[id] = images), () => {});
  };

  const tick = (now: number) => {
    if (mode === "play") frame = requestAnimationFrame(tick);
    else rest = setTimeout(() => (frame = requestAnimationFrame(tick)), DEMO_REST);
    pending = Math.min(0.1, pending + (now - last) / 1000);
    last = now;
    for (; pending >= STEP; pending -= STEP) advance();
    preload();
    draw();
    if (mode === "play") report();
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    clearTimeout(rest);
  };

  /** Un solo bucle, y solo si la portada se ve. */
  const sync = () => {
    stop();
    if (!assets || !visible || document.hidden || (mode === "demo" && paused)) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  // El teclado solo se captura mientras se juega, para no secuestrar el scroll.
  const onKey = (event: KeyboardEvent) => {
    if (mode !== "play") return;
    if (event.code === "Escape" && event.type === "keydown") return options.onExit();
    const key = KEYS[event.code];
    const onControl = event.target instanceof HTMLElement && event.target.closest("a, button");
    if (!key || event.metaKey || event.ctrlKey || event.altKey || (event.code === "Space" && onControl)) return;
    event.preventDefault();
    input[key] = event.type === "keydown";
  };
  const release = () => {
    input = { ...NO_INPUT };
  };

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });

  const load = async () => {
    const [first] = worldStarts;
    const [loaded, city] = await Promise.all([loadAssets(), loadWorld(first.id)]);
    if (destroyed) return;
    assets = loaded;
    worlds[first.id] = city;
    draw();
    canvas.dataset.ready = "";
    sync();
  };

  resize();
  load().catch(() => {
    // Sin arte queda el cielo del fondo; el contenido de la portada no depende del lienzo.
  });
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  window.addEventListener("blur", release);

  return {
    start(nextMode) {
      mode = nextMode;
      state = createState();
      curtain = 0;
      shown = "";
      release();
      draw();
      sync();
    },
    setPaused(next) {
      paused = next;
      sync();
    },
    press(key, active) {
      input[key] = active;
    },
    destroy() {
      destroyed = true;
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", release);
    },
  };
}
