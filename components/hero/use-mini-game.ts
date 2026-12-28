"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { autopilot, createState, step, type GameState, type Input, type Mode } from "@/lib/game/engine";
import { coins } from "@/lib/game/level";
import { createStage, loadAssets, render, type Assets, type Stage } from "@/lib/game/renderer";

const STEP = 1 / 60;
const CURTAIN_TIME = 0.7;
const KEYS: Record<string, keyof Input> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
};

export interface Hud {
  coins: number;
  checkpoint: number;
  finished: boolean;
}

const INITIAL_HUD: Hud = { coins: 0, checkpoint: -1, finished: false };
const NO_INPUT: Input = { left: false, right: false, jump: false };

/** Tamaño de cada pixel del arte; baja en pantallas chicas para que la ciudad no invada el texto. */
const pixelScale = (width: number, height: number) => (width < 640 || height < 680 ? 3 : width < 1800 ? 4 : 5);

/**
 * Conecta el motor del minijuego con un <canvas>.
 * Flujo completo en components/docs/guides/MiniGame.md
 */
export function useMiniGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createState());
  const inputRef = useRef<Input>({ ...NO_INPUT });
  const [mode, setMode] = useState<Mode>("demo");
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<Hud>(INITIAL_HUD);

  const reset = useCallback((nextMode: Mode) => {
    stateRef.current = createState();
    inputRef.current = { ...NO_INPUT };
    setHud(INITIAL_HUD);
    setMode(nextMode);
  }, []);

  const press = useCallback((key: keyof Input, active: boolean) => {
    inputRef.current[key] = active;
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  // Teclado: solo se captura mientras se juega, para no secuestrar el scroll.
  useEffect(() => {
    if (mode !== "play") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Escape" && event.type === "keydown") return reset("demo");
      const key = KEYS[event.code];
      const onControl = event.target instanceof HTMLElement && event.target.closest("a, button");
      if (!key || event.metaKey || event.ctrlKey || event.altKey || (event.code === "Space" && onControl)) return;
      event.preventDefault();
      press(key, event.type === "keydown");
    };
    const release = () => (inputRef.current = { ...NO_INPUT });
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", release);
    };
  }, [mode, press, reset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let assets: Assets | null = null;
    let stage: Stage | null = null;
    let frame = 0;
    let last = 0;
    let pending = 0;
    let curtain = 0;
    let visible = true;
    let disposed = false;

    const draw = () => {
      if (!assets || !stage) return;
      const wide = canvas.width > 200;
      const anchor = mode === "play" ? 0.4 : wide ? 0.62 : 0.5;
      render(context, stage, assets, stateRef.current, { anchor, curtain, running: mode === "play" });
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

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      pending = Math.min(0.1, pending + (now - last) / 1000);
      last = now;
      while (pending >= STEP) {
        pending -= STEP;
        const state = stateRef.current;
        step(state, mode === "play" ? inputRef.current : autopilot(state), mode, STEP);
        // En demo, el telón baja al terminar, reinicia el nivel y vuelve a subir.
        if (mode === "demo") {
          if (state.finished) curtain = Math.min(1, curtain + STEP / CURTAIN_TIME);
          else curtain = Math.max(0, curtain - STEP / CURTAIN_TIME);
          if (curtain === 1) stateRef.current = createState();
        }
      }
      draw();
      if (mode === "play") {
        const { collected, checkpoint, finished } = stateRef.current;
        const count = collected.filter(Boolean).length;
        setHud((current) =>
          current.coins === count && current.checkpoint === checkpoint && current.finished === finished
            ? current
            : { coins: count, checkpoint, finished },
        );
      }
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      const running = assets && visible && !document.hidden && (mode === "play" || !paused);
      if (!running) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });

    resize();
    loadAssets()
      .then((loaded) => {
        if (disposed) return;
        assets = loaded;
        draw();
        sync();
      })
      .catch(() => {
        // Sin sprites queda el color de fondo; el contenido de la portada no depende del lienzo.
      });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [mode, paused]);

  return { canvasRef, mode, paused, setPaused, hud, totalCoins: coins.length, reset, press };
}
