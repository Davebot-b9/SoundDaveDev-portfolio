"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { PixelIcon } from "@/components/ui/pixel-icon";
import type { Input } from "@/lib/game/engine";
import { checkpoints } from "@/lib/game/level";
import { useMiniGame } from "./use-mini-game";

/** Portada: escena en modo demo detrás del texto y, al pulsar Jugar, minijuego de la trayectoria. */
export function HeroStage({ children }: { children: ReactNode }) {
  const { canvasRef, mode, paused, setPaused, hud, totalCoins, reset, press } = useMiniGame();
  const playing = mode === "play";
  const checkpoint = checkpoints[hud.checkpoint];
  const playButton = useRef<HTMLButtonElement>(null);
  const wasPlaying = useRef(false);

  // Al salir del juego el foco vuelve al botón que lo abrió.
  useEffect(() => {
    if (wasPlaying.current && !playing) playButton.current?.focus({ preventScroll: true });
    wasPlaying.current = playing;
  }, [playing]);

  const hold = (key: keyof Input) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      press(key, true);
    },
    onPointerUp: () => press(key, false),
    onPointerCancel: () => press(key, false),
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  });

  const start = () => {
    reset("play");
    canvasRef.current?.focus({ preventScroll: true });
    canvasRef.current?.scrollIntoView({ block: "end", behavior: "instant" });
  };

  return (
    <section
      aria-label="Presentación"
      className="relative isolate flex min-h-[max(38rem,calc(100svh-4rem))] flex-col overflow-hidden bg-vino-800"
    >
      <canvas
        ref={canvasRef}
        tabIndex={playing ? 0 : -1}
        role="img"
        aria-label="Escena pixel art: Oscar corre con su guitarra por la Ciudad de México al atardecer, con los volcanes al fondo."
        className="pixelated absolute inset-0 -z-10 h-full w-full focus-visible:outline-none"
      />

      <div className={playing ? "invisible" : "wrap w-full pt-[clamp(2rem,7svh,5rem)]"}>
        {children}
      </div>

      {playing ? (
        <>
          <div className="wrap absolute inset-x-0 top-0 flex items-center justify-between gap-4 pt-5">
            <p className="flex items-center gap-2 font-pixel text-3xl leading-none text-rosa">
              <span className="sr-only">Monedas: </span>
              <span aria-hidden className="coin" />
              {hud.coins} de {totalCoins}
            </p>
            <button type="button" className="btn btn-quiet" onClick={() => reset("demo")}>
              Salir
            </button>
          </div>

          <div aria-live="polite" className="wrap pointer-events-none absolute inset-x-0 top-24 flex justify-center">
            <div className="dialog pointer-events-auto max-w-md text-center" key={`${hud.checkpoint}-${hud.finished}`}>
              {hud.finished ? (
                <>
                  <p className="font-pixel text-4xl leading-none">Llegaste a Grupo Salinas</p>
                  <p className="mt-2">
                    Juntaste {hud.coins} de {totalCoins} monedas. El siguiente nivel lo podemos hacer juntos.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-4">
                    <a className="btn btn-solid" href="#contacto" onClick={() => reset("demo")}>
                      Contáctame
                    </a>
                    <button type="button" className="btn btn-line" onClick={start}>
                      Jugar otra vez
                    </button>
                  </div>
                </>
              ) : checkpoint ? (
                <>
                  <p className="font-pixel text-3xl leading-none">{checkpoint.company}</p>
                  <p className="mt-1">
                    {checkpoint.role}, {checkpoint.label === "HOY" ? "hoy" : checkpoint.label}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-pixel text-3xl leading-none">Recorre mi trayectoria</p>
                  <p className="mt-1 hidden pointer-fine:block">Flechas para moverte, espacio para saltar y Esc para salir.</p>
                  <p className="mt-1 pointer-fine:hidden">Usa los botones para moverte y saltar.</p>
                </>
              )}
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-5 flex touch-none select-none justify-between px-5 pointer-fine:hidden">
            <div className="flex gap-5">
              <button type="button" className="pad" aria-label="Izquierda" {...hold("left")}>
                <PixelIcon name="left" />
              </button>
              <button type="button" className="pad" aria-label="Derecha" {...hold("right")}>
                <PixelIcon name="right" />
              </button>
            </div>
            <button type="button" className="pad" aria-label="Saltar" {...hold("jump")}>
              <PixelIcon name="up" />
            </button>
          </div>
        </>
      ) : (
        <div className="wrap absolute inset-x-0 bottom-5 flex justify-end gap-4">
          <button type="button" className="btn btn-quiet" onClick={() => setPaused((value) => !value)}>
            <PixelIcon name={paused ? "right" : "pause"} />
            {paused ? "Reanudar" : "Pausar"}
          </button>
          <button ref={playButton} type="button" className="btn btn-gold" onClick={start}>
            <PixelIcon name="pad" />
            Jugar
          </button>
        </div>
      )}
    </section>
  );
}
