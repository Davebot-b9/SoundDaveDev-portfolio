import { HeroStage } from "./hero-stage";

export function Hero() {
  return (
    <HeroStage>
      <h1 className="rise text-[min(20.5vw,7rem)] leading-[0.74] text-rosa sm:text-[clamp(7rem,13.2vw,12rem)] sm:leading-[0.74]">
        Oscar David <br />
        Morelos
      </h1>
      <p
        data-scene-text
        className="outlined rise mt-6 max-w-[34rem] text-lg leading-snug sm:text-xl"
      >
        Desarrollo mundos virtuales y creo experiencias reales. Soy fullstack con el frontend como fuerte, y hoy construyo
        interfaces en Grupo Salinas.
      </p>
      <div className="rise mt-7 flex flex-wrap gap-2 sm:gap-4">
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
