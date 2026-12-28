import { JobCard } from "@/components/ui/job-card";
import { backendSkills, currentJob, frontendSkills, type Skill } from "@/lib/content";

function SkillList({ skills, compact = false }: { skills: Skill[]; compact?: boolean }) {
  return (
    <dl className="mt-5">
      {skills.map(({ name, proof }) => (
        <div key={name} className="grid gap-x-8 border-t-2 border-vino-900/20 py-3 sm:grid-cols-[13rem_1fr] sm:items-baseline">
          <dt className={`font-pixel leading-none ${compact ? "text-2xl" : "text-[2rem]"}`}>{name}</dt>
          <dd className="leading-snug">{proof}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CurrentRole() {
  return (
    <section id="actual" className="on-paper overflow-x-clip">
      <div className="wrap grid gap-x-16 gap-y-12 py-20 lg:grid-cols-[minmax(0,24rem)_1fr] lg:py-28">
        <div className="mx-auto w-full max-w-[24rem] lg:sticky lg:top-24 lg:self-start">
          <div className="relative -rotate-2">
            <span aria-hidden className="absolute inset-0 rotate-6 border-4 border-vino-900 bg-carmin" />
            <span aria-hidden className="absolute inset-0 rotate-3 border-4 border-vino-900 bg-oro" />
            <JobCard job={currentJob} large />
          </div>
        </div>

        <div>
          <h2 className="title text-vino-600">Hoy hago frontend en Grupo Salinas</h2>
          <p className="mt-7 max-w-[38rem] text-xl leading-snug">
            Es mi puesto actual y el octavo nivel de mi carrera. Empecé atendiendo gente y luego pasé por videojuegos,
            farmacéutica, IA e industria, así que entiendo a quien usa la pantalla y lo que hay detrás de ella.
          </p>

          <h3 className="mt-14 text-5xl">Frontend, mi fuerte</h3>
          <SkillList skills={frontendSkills} />

          <h3 className="mt-12 text-4xl">Backend e IA, para cerrar el círculo</h3>
          <SkillList skills={backendSkills} compact />
        </div>
      </div>
    </section>
  );
}
