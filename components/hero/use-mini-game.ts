"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Input, Mode } from "@/lib/game/engine";
import type { Game, Hud } from "@/lib/game/runtime";

const INITIAL_HUD: Hud = { coins: 0, total: 0, stop: null, finished: false };

/** Estado de la portada en React. El juego se descarga cuando el navegador queda libre, para no retrasar la página. */
export function useMiniGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  /** Lo último que se pidió, por si llega antes que el juego. */
  const wanted = useRef<{ mode: Mode; paused: boolean }>({ mode: "demo", paused: false });
  const [mode, setMode] = useState<Mode>("demo");
  const [paused, setPausedState] = useState(false);
  const [hud, setHud] = useState<Hud>(INITIAL_HUD);

  const start = useCallback((next: Mode) => {
    wanted.current.mode = next;
    setMode(next);
    setHud(INITIAL_HUD);
    game.current?.start(next);
  }, []);

  const setPaused = useCallback((next: boolean) => {
    wanted.current.paused = next;
    setPausedState(next);
    game.current?.setPaused(next);
  }, []);

  const press = useCallback((key: keyof Input, active: boolean) => game.current?.press(key, active), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    let cancelled = false;
    const load = async () => {
      const { startGame } = await import("@/lib/game/runtime");
      if (cancelled || !canvasRef.current) return;
      game.current = startGame(canvasRef.current, { ...wanted.current, onHud: setHud, onExit: () => start("demo") });
    };
    const idle = "requestIdleCallback" in window;
    const handle = idle ? window.requestIdleCallback(load, { timeout: 1200 }) : setTimeout(load, 200);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle as number);
      else clearTimeout(handle);
      game.current?.destroy();
      game.current = null;
    };
  }, [setPaused, start]);

  return { canvasRef, mode, paused, setPaused, hud, start, press };
}
