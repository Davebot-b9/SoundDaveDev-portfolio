"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { JobCard } from "@/components/ui/job-card";
import { pastJobs } from "@/lib/content";

const TILTS = ["-1.6deg", "1.2deg", "-0.8deg", "1.7deg", "-1.3deg"];

/** Mazo de empleos anteriores: cada carta es una pestaña y su panel lista lo que hice ahí. */
export function CareerDeck() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  // `until-found` permite que "Buscar en la página" encuentre y abra los paneles ocultos.
  useEffect(() => {
    const cleanups = panels.current.map((panel, index) => {
      if (!panel) return;
      if (index !== selected) panel.setAttribute("hidden", "until-found");
      const reveal = () => setSelected(index);
      panel.addEventListener("beforematch", reveal);
      return () => panel.removeEventListener("beforematch", reveal);
    });
    return () => cleanups.forEach((cleanup) => cleanup?.());
  }, [selected]);

  const select = (index: number) => {
    setSelected(index);
    tabs.current[index]?.focus({ preventScroll: true });
    tabs.current[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = pastJobs.length - 1;
    const next = {
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  };

  return (
    <section id="trayectoria" className="overflow-hidden bg-vino-800 py-20 lg:py-28">
      <div className="wrap">
        <h2 className="title">Los niveles anteriores</h2>
        <p className="mt-6 max-w-[36rem] text-xl leading-snug">
          Cinco empleos desde 2022. Elige una carta para ver qué hice en cada uno.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Empleos anteriores"
        onKeyDown={onKeyDown}
        className="wrap mt-6 flex snap-x scroll-px-5 gap-6 overflow-x-auto pb-12 pt-10 [scrollbar-width:none]"
      >
        {pastJobs.map((job, index) => (
          <button
            key={job.id}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`carta-${job.id}`}
            aria-selected={index === selected}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => select(index)}
            className="deck-tab"
            style={{ "--tilt": TILTS[index] } as CSSProperties}
          >
            <JobCard job={job} />
          </button>
        ))}
      </div>

      <div className="wrap">
        {pastJobs.map((job, index) => (
          <div
            key={job.id}
            ref={(node) => {
              panels.current[index] = node;
            }}
            role="tabpanel"
            aria-labelledby={`carta-${job.id}`}
            hidden={index !== selected}
            tabIndex={index === selected ? 0 : undefined}
          >
            <div className="grid gap-x-14 gap-y-7 bg-vino-900 p-6 sm:p-10 lg:min-h-[23rem] lg:grid-cols-[19rem_1fr]">
              <div>
                <h3 className="text-5xl sm:text-6xl">{job.company}</h3>
                <p className="mt-4 font-semibold">{job.role}</p>
                <p className="text-rosa-medio">
                  {job.period}
                  {job.duration && ` (${job.duration})`}
                </p>
                <ul aria-label="Tecnologías" className="mt-5 flex flex-wrap gap-2">
                  {job.stack.map((tech) => (
                    <li key={tech} className="bg-vino-700 px-2.5 pb-1 pt-0.5 font-pixel text-xl leading-tight">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
              <ul className="space-y-3.5 leading-snug">
                {job.missions.map((mission) => (
                  <li key={mission} className="flex gap-4">
                    <span aria-hidden className="mt-1.5 size-2.5 shrink-0 bg-oro" />
                    {mission}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
