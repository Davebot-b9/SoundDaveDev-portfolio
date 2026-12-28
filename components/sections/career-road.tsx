"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { JobCard } from "@/components/ui/job-card";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { journey, landmarkOrder, school } from "@/lib/content";

/** La licenciatura terminó en 2023, ya entrada la etapa de Asofarma: su barra cubre hasta ahí. */
const SCHOOL_STOPS = journey.findIndex((job) => job.id === "asofarma") + 0.5;

/** A una parada vecina llega caminando; más lejos corre, y ningún viaje pasa de 2.6 segundos. */
const tripTime = (distance: number) => (distance > 1 ? Math.min(distance * 590, 2600) : distance * 1200);

/** Mapa del trayecto: cada parada es una pestaña, el personaje camina hasta ella y el panel cuenta qué pasó ahí. */
export function CareerRoad() {
  const [{ stop, distance, facing }, setPosition] = useState({ stop: 0, distance: 0, facing: 1 });
  const [moving, setMoving] = useState(false);
  const road = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  const goTo = (next: number) => {
    if (next === stop) return;
    setPosition({ stop: next, distance: Math.abs(next - stop), facing: next > stop ? 1 : -1 });
    setMoving(true);
    // Solo se desplaza el mapa; la página se queda donde está.
    const tab = tabs.current[next];
    const map = road.current;
    if (tab && map) map.scrollTo({ left: tab.offsetLeft + tab.offsetWidth / 2 - map.clientWidth / 2, behavior: "smooth" });
  };

  // `until-found` permite que "Buscar en la página" encuentre y abra los paneles ocultos.
  useEffect(() => {
    const cleanups = panels.current.map((panel, index) => {
      if (!panel) return;
      if (index !== stop) panel.setAttribute("hidden", "until-found");
      const reveal = () => setPosition({ stop: index, distance: 0, facing: 1 });
      panel.addEventListener("beforematch", reveal);
      return () => panel.removeEventListener("beforematch", reveal);
    });
    return () => cleanups.forEach((cleanup) => cleanup?.());
  }, [stop]);

  const last = journey.length - 1;
  const following = stop === last ? 0 : stop + 1;

  const onKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowRight: following,
      ArrowLeft: stop === 0 ? last : stop - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <section id="trayectoria" className="overflow-clip bg-vino-900 pt-20 lg:pt-28">
      <div className="wrap">
        <h2 className="title reveal lg:text-[min(7.4vw,6.75rem)]">
          De un parque de diversiones <br className="max-lg:hidden" />a Grupo Salinas
        </h2>
        <p className="reveal mt-6 max-w-[38rem] text-xl leading-snug">
          En 2019 empecé la carrera y también mi primer trabajo formal. Elige una parada para ver qué hice en cada etapa.
        </p>
      </div>

      <div ref={road} className="road-window mt-10">
        <div className="road" style={{ "--stops": journey.length } as CSSProperties}>
          <div role="tablist" aria-label="Etapas de mi trayecto" onKeyDown={onKeyDown} className="road-stops">
            {journey.map((job, index) => (
              <button
                key={job.id}
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`parada-${job.id}`}
                aria-controls={`etapa-${job.id}`}
                aria-selected={index === stop}
                tabIndex={index === stop ? 0 : -1}
                onClick={() => goTo(index)}
                className="road-stop"
              >
                <span aria-hidden className="landmark" style={{ "--cell": landmarkOrder.indexOf(job.id) } as CSSProperties} />
                <span className="road-name">{job.company}</span>
                <span className="block leading-tight text-rosa-medio">{job.when}</span>
              </button>
            ))}
          </div>
          <span
            aria-hidden
            className="player walker"
            data-gait={moving ? (distance > 1 ? "run" : "walk") : "idle"}
            onTransitionEnd={() => setMoving(false)}
            style={{ "--stop": stop, "--facing": facing, "--trip": `${tripTime(distance)}ms` } as CSSProperties}
          >
            <span className="player-sheet" />
          </span>
          <p className="school-bar" style={{ "--span": SCHOOL_STOPS } as CSSProperties}>
            <span className="sticky left-5">
              {school.role}, {school.period}
            </span>
          </p>
        </div>
      </div>

      <div className="bg-vino-950 pb-20 pt-8 lg:pb-28">
        <div className="wrap">
          {journey.map((job, index) => (
            <div
              key={job.id}
              ref={(node) => {
                panels.current[index] = node;
              }}
              role="tabpanel"
              id={`etapa-${job.id}`}
              aria-labelledby={`parada-${job.id}`}
              hidden={index !== stop}
              tabIndex={index === stop ? 0 : undefined}
            >
              <div className="grid gap-x-16 gap-y-9 md:grid-cols-[17rem_1fr] lg:min-h-[27rem] lg:grid-cols-[20rem_1fr]">
                <div className="mx-auto w-full max-w-[17rem] [perspective:1000px] md:max-w-none">
                  <JobCard job={job} className={index === stop ? "flip" : ""} />
                </div>
                <div>
                  <h3 className="text-5xl sm:text-6xl">{job.headline}</h3>
                  <p className="mt-4 text-xl leading-snug">
                    <span className="font-semibold">{job.company}</span>, {job.role.charAt(0).toLowerCase() + job.role.slice(1)}
                    <span className="block text-rosa-medio">
                      {job.period}
                      {job.duration && ` (${job.duration})`}
                    </span>
                  </p>
                  {job.missions.length > 0 ? (
                    <ul className="mt-7 max-w-[44rem] space-y-3.5 leading-snug">
                      {job.missions.map((mission) => (
                        <li key={mission} className="flex gap-4">
                          <span aria-hidden className="mt-1.5 size-2.5 shrink-0 bg-oro" />
                          {mission}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-7 max-w-[36rem] text-xl leading-snug">
                      Trabajo como desarrollador frontend. Es el nivel que estoy jugando ahora.
                    </p>
                  )}
                  <ul aria-label="Lo que puse en práctica" className="mt-8 flex flex-wrap gap-2">
                    {job.stack.map((skill) => (
                      <li key={skill} className="bg-vino-700 px-2.5 pb-1 pt-0.5 font-pixel text-xl leading-tight">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
          <div className="mt-6 flex justify-end">
            <button type="button" className="btn btn-gold" onClick={() => goTo(following)}>
              {stop === last ? "Volver a 2019" : `Siguiente: ${journey[following].company}`}
              <PixelIcon name={stop === last ? "left" : "right"} />
            </button>
          </div>
          <p aria-live="polite" className="sr-only">
            {journey[stop].company}: {journey[stop].headline}
          </p>
        </div>
      </div>
    </section>
  );
}
