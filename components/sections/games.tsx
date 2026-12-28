import Image from "next/image";
import { RepoLink } from "@/components/ui/repo-link";
import { foxAdventure, otherGames } from "@/lib/content";

export function Games() {
  return (
    <section id="videojuegos" className="space relative overflow-clip pt-60 lg:pt-36">
      <span aria-hidden className="planet planet-jade" />
      <span aria-hidden className="planet planet-chile" />
      <div className="wrap relative">
        <h2 className="title reveal max-w-[8em]">También hago videojuegos</h2>
        <p className="reveal mt-6 max-w-[34rem] text-xl leading-snug">
          Ahí aprendí a cuidar el rendimiento y la respuesta de cada botón. Es justo lo que llevo a una interfaz.
        </p>
      </div>

      <article className="relative mt-20 bg-[#17404a]">
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[2160/790]">
          <Image
            src="/juegos/fox-nivel.jpg"
            alt="El zorro de Fox Adventure salta entre plataformas de pasto frente a una selva"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="wrap grid gap-x-14 gap-y-10 pb-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h3 className="relative -mt-[0.42em] text-[clamp(5rem,12vw,10.5rem)] leading-[0.74] text-white">
              {foxAdventure.title}
            </h3>
            <p className="mt-7 max-w-[34rem] text-xl leading-snug">{foxAdventure.description}</p>
            <ul className="mt-6 space-y-2.5">
              {foxAdventure.systems.map((system) => (
                <li key={system} className="flex gap-4">
                  <span aria-hidden className="mt-2 size-2.5 shrink-0 bg-[#8bd450]" />
                  {system}
                </li>
              ))}
            </ul>
            <RepoLink href={foxAdventure.url} project={foxAdventure.title} className="mt-8 hover:text-oro" />
          </div>
          <div className="grid grid-cols-[1fr_1.28fr] items-start gap-4 lg:mt-12 lg:grid-cols-1">
            <Image
              src="/juegos/fox-mapa.jpg"
              alt="Mapa de selección de nivel con caminos y número de gemas"
              width={930}
              height={790}
              sizes="(min-width: 1024px) 34rem, 44vw"
              className="h-auto w-full"
            />
            <Image
              src="/juegos/fox-jefe.jpg"
              alt="Pelea contra el tanque, jefe final del juego"
              width={1190}
              height={790}
              sizes="(min-width: 1024px) 34rem, 56vw"
              className="h-auto w-full lg:order-first"
            />
          </div>
        </div>
      </article>

      <div className="wrap relative grid gap-x-10 gap-y-14 py-20 md:grid-cols-3">
        {otherGames.map(({ title, engine, description, image, pixelated, url }) => (
          <article key={title} className="reveal flex flex-col">
            <div className="relative aspect-[96/60] overflow-hidden">
              <Image
                src={image}
                alt={pixelated ? "" : `Captura de ${title}`}
                fill
                unoptimized={pixelated}
                sizes="(min-width: 768px) 24rem, 92vw"
                className={pixelated ? "pixelated object-cover" : "object-cover"}
              />
            </div>
            <h3 className="mt-6 text-[2.75rem]">{title}</h3>
            <p className="mt-2 text-rosa-medio">{engine}</p>
            <p className="mb-5 mt-3 leading-snug">{description}</p>
            <RepoLink href={url} project={title} className="mt-auto self-start hover:text-oro" />
          </article>
        ))}
      </div>
    </section>
  );
}
