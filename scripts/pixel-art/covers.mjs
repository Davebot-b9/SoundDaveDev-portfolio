// Portadas de los juegos que no tienen captura.
import { PixelCanvas } from "./canvas.mjs";
import { PALETTE } from "./sprites.mjs";
import { seeded } from "./worlds.mjs";

export function asteroidsCover() {
  const c = new PixelCanvas(96, 60);
  const rnd = seeded(31);
  c.rect(0, 0, 96, 60, "#120a24");
  for (let i = 0; i < 70; i++) c.set(rnd() * 96, rnd() * 60, ["#5a4b8c", "#8fd6cf", "#f1e3cf"][Math.floor(rnd() * 3)]);
  const rock = (cx, cy, r, seed) => {
    const wobble = seeded(seed);
    const radii = Array.from({ length: 10 }, () => r * (0.78 + wobble() * 0.34));
    for (let y = -r - 3; y <= r + 3; y++)
      for (let x = -r - 3; x <= r + 3; x++) {
        const a = ((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * 10;
        const i = Math.floor(a) % 10;
        const limit = radii[i] + (radii[(i + 1) % 10] - radii[i]) * (a - Math.floor(a));
        const d = Math.hypot(x, y);
        if (d > limit) continue;
        const light = -x - y;
        c.set(cx + x, cy + y, d > limit - 1.2 ? "#2a1a2e" : light > r * 0.5 ? "#b99a8a" : light < -r * 0.6 ? "#5a4048" : "#8a6a66");
      }
    c.disc(cx + Math.round(r / 3), cy, Math.max(1, Math.round(r / 5)), "#5a4048");
    c.disc(cx - Math.round(r / 3), cy + Math.round(r / 3), Math.max(1, Math.round(r / 6)), "#5a4048");
  };
  rock(74, 17, 13, 5);
  rock(18, 12, 7, 8);
  rock(86, 48, 6, 3);
  rock(14, 46, 5, 12);
  c.grid(
    [
      ".....KK.....", "....KCCK....", "....KCCK....", "...KCAACK...", "...KCAACK...", "..KCCCCCCK..",
      ".KCCrCCrCCK.", "KCCrrCCrrCCK", "KCKKKCCKKKCK", "KK..KyyK..KK", ".....YY.....", ".....rr.....",
    ],
    PALETTE, 40, 38,
  );
  for (const [x, y] of [[45, 30], [48, 22], [51, 14]]) c.rect(x, y, 2, 4, "#f4b23c");
  return c;
}

export function platformerCover() {
  const c = new PixelCanvas(96, 60);
  c.dither(0, 0, 96, 60, ["#3f8fd0", "#7cc4e8", "#d8f0e4"]);
  for (const [x, y] of [[12, 10], [66, 7]]) {
    c.rect(x, y, 14, 3, "#f4fbf6");
    c.rect(x + 3, y - 2, 7, 2, "#f4fbf6");
  }
  // Cubos isométricos: tapa de pasto, cara iluminada y cara en sombra.
  const cube = (cx, top, size, depth) => {
    for (let i = 0; i < size; i++) {
      c.rect(cx - 2 * i - 2, top + i, 4 * i + 4, 1, "#6cc065");
      c.rect(cx - 2 * (size - 1 - i) - 2, top + size + i, 4 * (size - 1 - i) + 4, 1, "#6cc065");
    }
    for (let x = 0; x < size * 2; x++) {
      const y = top + size + Math.floor(x / 2);
      c.rect(cx - size * 2 + x, y, 1, depth, "#c5793f");
      c.rect(cx + size * 2 - 1 - x, y, 1, depth, "#86482c");
      c.rect(cx - size * 2 + x, y, 1, 2, "#4a9a50");
      c.rect(cx + size * 2 - 1 - x, y, 1, 2, "#357a42");
    }
  };
  cube(78, 14, 7, 9);
  cube(54, 25, 7, 11);
  cube(24, 32, 10, 22);
  c.grid(
    [
      "..KKKK..", ".KrrrrK.", "KrrrrrrK", "KKSSSSKK", ".KSKSKK.", ".KSSSSK.", "KKDDDDKK", "KSDDDDSK", ".KDDDDK.", ".KPKKPK.", ".KBKKBK.",
    ],
    PALETTE, 20, 29,
  );
  c.grid([".OOO.", "OoYYO", "OoYYO", "OYYYO", ".OOO."], PALETTE, 52, 18);
  c.grid([".OOO.", "OoYYO", "OoYYO", "OYYYO", ".OOO."], PALETTE, 76, 7);
  return c;
}
