import type { CSSProperties } from "react";
import { landmarkOrder, type Job } from "@/lib/content";

/** Carta de lotería de una etapa: número, figura y nombre. */
export function JobCard({ job, className = "" }: { job: Job; className?: string }) {
  return (
    <figure className={`loteria ${className}`}>
      <span className="loteria-number">{job.level}</span>
      <span aria-hidden className="loteria-art" style={{ "--cell": landmarkOrder.indexOf(job.id) } as CSSProperties} />
      <figcaption className="loteria-name">{job.card}</figcaption>
    </figure>
  );
}
