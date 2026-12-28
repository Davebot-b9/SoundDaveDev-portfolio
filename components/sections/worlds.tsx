import { worlds } from "@/lib/content";

/**
 * Recorrido por los mundos: el scroll mueve la cámara y al personaje, sin JavaScript.
 * Donde no hay animación por scroll, o si se pidió menos movimiento, son tres paneles apilados.
 * Detalles en components/docs/guides/Worlds.md
 */
export function Worlds() {
  return (
    <section id="mundos" aria-label="Mundos que desarrollo" className="worlds">
      <div className="worlds-stage">
        <div aria-hidden className="worlds-scene">
          {worlds.map(({ id }) => (
            <div key={id} data-world={id} className="worlds-back">
              <div className="worlds-middle" />
            </div>
          ))}
          <div className="worlds-front">
            {worlds.map(({ id }) => (
              <div key={id} data-world={id} className="worlds-ground" />
            ))}
          </div>
          <div className="player worlds-player">
            <span className="player-sheet" />
          </div>
        </div>

        {worlds.map(({ id, title, text, tools }, i) => {
          const Title = i === 0 ? "h2" : "h3";
          return (
            <article key={id} data-world={id} className="world">
              <div className="wrap w-full">
                <Title className="title max-w-[9em] lg:max-w-none lg:text-[min(8vw,6.75rem)]">{title}</Title>
                <p className="outlined mt-6 max-w-[34rem] text-xl leading-snug">{text}</p>
                <ul aria-label="Tecnologías" className="mt-6 flex max-w-[34rem] flex-wrap gap-2">
                  {tools.map((tool) => (
                    <li key={tool} className="bg-rosa px-2.5 pb-1 pt-0.5 font-pixel text-2xl leading-tight text-vino-950">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
