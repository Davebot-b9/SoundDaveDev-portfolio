import { JobCard } from "@/components/ui/job-card";
import { currentJob, frontendSkills } from "@/lib/content";

export function CurrentRole() {
  return (
    <section id="actual" className="on-paper overflow-x-clip">
      <div aria-hidden className="greca text-vino-600" />
      <div className="wrap grid gap-x-20 gap-y-14 py-20 lg:grid-cols-[minmax(0,23rem)_1fr] lg:items-center lg:py-32">
        <div className="mx-auto w-full max-w-[20rem] [perspective:1200px] lg:max-w-none">
          <JobCard job={currentJob} className="deal" />
        </div>

        <div>
          <h2 className="title reveal text-vino-600">Hoy hago frontend en Grupo Salinas</h2>
          <p className="reveal mt-7 max-w-[38rem] text-xl leading-snug">
            Es mi puesto actual y el octavo nivel de mi carrera. Empecé atendiendo gente y luego pasé por videojuegos,
            farmacéutica, IA e industria, así que entiendo a quien usa la pantalla y lo que hay detrás de ella.
          </p>

          <h3 className="reveal mt-14 text-5xl">Frontend, mi fuerte</h3>
          <dl className="mt-5">
            {frontendSkills.map(({ name, proof }) => (
              <div key={name} className="reveal grid gap-x-8 border-t-2 border-vino-900/20 py-3 sm:grid-cols-[13rem_1fr] sm:items-baseline">
                <dt className="font-pixel text-[2rem] leading-none">{name}</dt>
                <dd className="leading-snug">{proof}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
