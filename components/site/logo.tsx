import brand from "@/lib/brand.json";

/** Une los pixeles seguidos de cada fila en un solo trazo. */
const toPath = (rows: string[]) =>
  rows
    .flatMap((row, y) => Array.from(row.matchAll(/O+/g), ({ 0: run, index = 0 }) => `M${index} ${y}h${run.length}v1h-${run.length}z`))
    .join("");

const paths = {
  smoke: toPath(brand.smoke),
  drop: toPath(brand.drop),
  head: toPath(brand.head),
  cross: toPath(brand.cross),
  button: toPath(brand.button),
};

/**
 * La marca: una cabeza de humo que también es un control de juego.
 * Hereda el color del texto; los ojos usan `--logo-eyes`. La animación está en globals.css.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${brand.width} ${brand.height}`} shapeRendering="crispEdges" fill="currentColor" className={`logo ${className}`}>
      <path className="logo-smoke" d={paths.smoke} />
      <path className="logo-drop" d={paths.drop} />
      <path className="logo-head" d={paths.head} />
      <g className="logo-eyes">
        <path className="logo-cross" d={paths.cross} />
        <path className="logo-button" d={paths.button} />
      </g>
    </svg>
  );
}
