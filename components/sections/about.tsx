import Image from "next/image";
import { person } from "@/lib/content";

export function About() {
  return (
    <section id="sobre-mi" className="on-gold">
      <div aria-hidden className="greca text-vino-700" />
      <div className="wrap grid gap-x-16 gap-y-10 py-20 md:grid-cols-[minmax(0,26rem)_1fr] md:items-center lg:py-28">
        <Image
          src="/profile1.jpg"
          alt="Oscar sentado con su guitarra, con lentes oscuros redondos y camisa de mezclilla"
          width={1066}
          height={1066}
          sizes="(min-width: 768px) 26rem, 92vw"
          className="reveal h-auto w-full border-8 border-vino-950"
        />
        <div>
          <h2 className="title reveal text-vino-700">El jugador</h2>
          <p className="mt-6 max-w-[36rem] text-xl leading-snug">
            Soy {person.fullName}, de la Ciudad de México. Programo desde la interfaz hasta la base de datos y me siento en casa
            en equipos donde se mezclan perfiles distintos.
          </p>
          <p className="mt-4 max-w-[36rem]">
            Estudié la licenciatura en Sistemas Computacionales en UTEL de 2019 a 2023, mientras trabajaba. Diseño en Figma, pruebo en Postman, trabajo con Claude y
            versiono todo en Git. Fuera del código, toco la guitarra.
          </p>
        </div>
      </div>
    </section>
  );
}
