import Image from "next/image";
import type { Job } from "@/lib/content";

const METER = 6;

/** Carta coleccionable de un empleo. Solo usa <span> para poder vivir dentro de un botón. */
export function JobCard({ job, large = false }: { job: Job; large?: boolean }) {
  const live = job.missions.length === 0;
  const lit = live ? METER : job.missions.length;

  return (
    <span className="job-card">
      <span className="flex items-stretch gap-2.5 p-2">
        <span
          aria-hidden
          className={`grid shrink-0 place-items-center bg-rosa pb-0.5 font-pixel leading-none text-vino-900 ${large ? "w-12 text-5xl" : "w-8 text-3xl"}`}
        >
          {job.level}
        </span>
        <span className={`self-center font-pixel leading-[0.85] ${large ? "text-5xl" : "text-[1.6rem]"}`}>{job.company}</span>
      </span>
      <span className="relative mx-2 block aspect-[52/44] overflow-hidden">
        <Image src={`/pixel/carta-${job.id}-fondo.png`} alt="" fill unoptimized className="pixelated" />
        <Image src={`/pixel/carta-${job.id}.png`} alt="" fill unoptimized className="sprite pixelated" />
      </span>
      <span className={`block px-3 pb-3 pt-2.5 leading-snug ${large ? "text-lg" : "text-[0.9375rem]"}`}>
        <span className="block font-semibold">{job.role}</span>
        <span className="block text-rosa-medio">{job.period}</span>
        <span aria-hidden className="mt-3 flex items-center gap-2.5">
          <span className="font-pixel text-xl leading-none">{live ? "En curso" : `${lit} misiones`}</span>
          <span className={`flex h-3 flex-1 gap-[3px] ${live ? "meter-live" : ""}`}>
            {Array.from({ length: METER }, (_, i) => (
              <span
                key={i}
                style={{ "--i": i } as React.CSSProperties}
                className={`flex-1 ${i < lit ? (live ? "bg-oro" : "bg-carmin-claro") : "bg-vino-700"}`}
              />
            ))}
          </span>
        </span>
      </span>
    </span>
  );
}
