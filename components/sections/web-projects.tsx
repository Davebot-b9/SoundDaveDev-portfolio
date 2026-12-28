import Image from "next/image";
import { RepoLink } from "@/components/ui/repo-link";
import { neoWorkflows, otherProjects } from "@/lib/content";

export function WebProjects() {
  const [front, ...back] = neoWorkflows.services;

  return (
    <section id="proyectos" className="on-tile">
      <div aria-hidden className="talavera" />
      <div className="wrap py-20 lg:py-28">
        <h2 className="title reveal text-cobalto">Proyectos propios</h2>

        <article className="reveal mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h3 className="text-6xl sm:text-7xl">{neoWorkflows.title}</h3>
            <p className="mt-5 text-xl leading-snug">{neoWorkflows.description}</p>
            <p className="mt-4">{neoWorkflows.detail}</p>
            <RepoLink href={neoWorkflows.url} project={neoWorkflows.title} className="mt-7 hover:text-cobalto" />
          </div>

          <figure className="font-pixel">
            <div className="bg-cobalto px-6 pb-6 pt-5 text-rosa">
              <p className="text-5xl leading-none">{front.name}</p>
              <p className="mt-2 text-2xl leading-none">{front.tech}</p>
            </div>
            <div aria-hidden className="mx-auto h-9 w-1 bg-cobalto" />
            <ul className="grid gap-4 sm:grid-cols-3">
              {back.map(({ name, tech }) => (
                <li key={name} className="bg-oro px-4 pb-4 pt-3 text-vino-950">
                  <p className="text-[1.75rem] leading-[0.9]">{name}</p>
                  <p className="mt-2 text-xl leading-none">{tech}</p>
                </li>
              ))}
            </ul>
            <figcaption className="mt-5 font-sans text-base">Cuatro servicios en cuatro lenguajes, conectados por gRPC y HTTP.</figcaption>
          </figure>
        </article>

        <div className="mt-20 space-y-12">
          {otherProjects.map(({ title, kind, description, url, image }) => (
            <article key={title} className="reveal grid gap-x-16 gap-y-5 border-t-4 border-cobalto pt-6 lg:grid-cols-2">
              <div>
                <h3 className="text-5xl">{title}</h3>
                <p className="mt-2 text-cobalto">{kind}</p>
              </div>
              <div>
                <p className="max-w-[34rem] text-xl leading-snug">{description}</p>
                <RepoLink href={url} project={title} className="mt-5 hover:text-cobalto" />
                {image && (
                  <Image
                    src={image}
                    alt={`Pantalla de bienvenida de ${title}`}
                    width={2160}
                    height={780}
                    sizes="(min-width: 1024px) 36rem, 92vw"
                    className="mt-7 h-auto w-full"
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
