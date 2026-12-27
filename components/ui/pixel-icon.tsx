const ICONS = {
  left: ["....##", "..####", "######", "######", "..####", "....##"],
  right: ["##....", "####..", "######", "######", "####..", "##...."],
  up: ["..##..", "..##..", ".####.", ".####.", "######", "######"],
  pause: ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##"],
  menu: ["######", "......", "######", "......", "######", "......"],
  pad: ["..........", ".########.", "##########", "##.####.##", "#...##.#.#", "##.####.##", "##########", "###....###", "##......##"],
  external: [".#####", "....##", "...#.#", "..#..#", ".#...#", "#....."],
} as const;

export type PixelIconName = keyof typeof ICONS;

/** Icono decorativo dibujado en una cuadrícula; hereda el color del texto. */
export function PixelIcon({ name, className = "size-[0.7em]" }: { name: PixelIconName; className?: string }) {
  const rows = ICONS[name];
  const path = rows
    .flatMap((row, y) => row.split("").map((cell, x) => (cell === "#" ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return (
    <svg aria-hidden viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" className={`shrink-0 ${className}`}>
      <path d={path} fill="currentColor" />
    </svg>
  );
}
