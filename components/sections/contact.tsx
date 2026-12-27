import { person } from "@/lib/content";

const networks = [
  { label: "LinkedIn", href: person.linkedin },
  { label: "GitHub", href: person.github },
  { label: "Instagram", href: person.instagram },
  { label: "YouTube", href: person.youtube },
];

export function Contact() {
  return (
    <footer id="contacto" className="bg-carmin">
      <div className="wrap pb-6 pt-20 lg:pt-28">
        <h2 className="text-[clamp(4.5rem,13vw,12rem)] leading-[0.76]">¿Jugamos el siguiente nivel?</h2>
        <p className="mt-8 max-w-[34rem] text-xl leading-snug">
          Cuéntame qué quieres construir. Respondo por correo o WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href={`mailto:${person.email}`} className="btn btn-ink">
            {person.email}
          </a>
          <a href={person.whatsapp} target="_blank" rel="noreferrer" className="btn btn-line">
            WhatsApp
          </a>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-2">
          {networks.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" className="link min-h-11 hover:text-oro">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="skyline" />
    </footer>
  );
}
