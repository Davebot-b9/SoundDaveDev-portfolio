import { HeroStage } from "./hero-stage";

export function Hero() {
  return (
    <HeroStage>
      <h1 className="text-[min(20.5vw,7rem)] leading-[0.74] text-rosa sm:text-[clamp(7rem,13.2vw,12rem)] sm:leading-[0.74]">
        Oscar David <br />
        Morelos
      </h1>
      <p
        data-scene-text
        className="mt-6 max-w-[34rem] text-lg leading-snug [text-shadow:1px_1px_0_#320a1c,-1px_1px_0_#320a1c,1px_-1px_0_#320a1c,-1px_-1px_0_#320a1c,0_2px_0_#320a1c] sm:text-xl"
      >
        Desarrollador fullstack con el frontend como fuerte. Hoy construyo interfaces en Grupo Salinas; mi primer
        código en un estudio movía a los enemigos de un videojuego.
      </p>
      <div className="mt-7 flex flex-wrap gap-2 sm:gap-4">
        <a href="#actual" className="btn btn-solid">
          Ver mi trabajo
        </a>
        <a href="#contacto" className="btn btn-quiet">
          Contáctame
        </a>
      </div>
    </HeroStage>
  );
}
