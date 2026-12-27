import { PixelIcon } from "./pixel-icon";

/** Enlace a un repositorio; el nombre del proyecto solo se anuncia a lectores de pantalla. */
export function RepoLink({ href, project, className = "" }: { href: string; project: string; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`link ${className}`}>
      <span>
        Ver código<span className="sr-only"> de {project} en GitHub</span>
      </span>
      <PixelIcon name="external" className="size-[0.6em]" />
    </a>
  );
}
