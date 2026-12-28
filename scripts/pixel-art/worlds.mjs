// Los mundos del sitio: ciudad, selva, noche de muertos y cosmos. Cada uno son cuatro capas que se repiten a lo ancho.
import { PixelCanvas } from "./canvas.mjs";

export const WORLDS = ["ciudad", "selva", "noche", "cosmos"];

/** Azar con semilla para que el resultado sea idéntico en cada ejecución. */
export const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

/** Lienzo que da la vuelta en horizontal: lo que sale por un lado entra por el otro. */
class Tile extends PixelCanvas {
  set(x, y, color) {
    super.set(((Math.round(x) % this.width) + this.width) % this.width, y, color);
  }
}

/** Colinas: suma de ondas con periodos enteros, para que el mosaico cierre. */
const hills = (c, { base, height, waves, color }) => {
  for (let x = 0; x < c.width; x++) {
    const t = (x / c.width) * Math.PI * 2;
    const y = Math.round(c.height - base - height * waves.reduce((sum, [n, phase, k]) => sum + Math.sin(t * n + phase) * k, 0));
    for (let j = y; j < c.height; j++) c.set(x, j, typeof color === "function" ? color(x, j, j - y) : color);
  }
};

const mirrored = (rows) => rows.map((row) => row + [...row].reverse().join(""));

// ---- Ciudad de México al atardecer ---------------------------------------

function volcanoes() {
  const c = new Tile(480, 92);
  const base = "#a5294a";
  const shade = "#8c1f42";
  const snow = "#f7c9b0";
  // Iztaccíhuatl, la mujer dormida.
  const profile = [[70, 92], [96, 66], [110, 54], [118, 48], [126, 51], [134, 56], [146, 43], [158, 38], [172, 45], [186, 49], [202, 46], [216, 52], [230, 58], [250, 72], [276, 92]];
  for (let i = 0; i < profile.length - 1; i++) {
    const [x0, y0] = profile[i];
    const [x1, y1] = profile[i + 1];
    for (let x = x0; x < x1; x++) {
      const y = Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
      for (let j = y; j < 92; j++) c.set(x, j, (x + j) % 9 < 3 ? shade : base);
      if (y < 56) for (let j = y; j < y + 5 - ((x * 3) % 4); j++) c.set(x, j, snow);
    }
  }
  // Popocatépetl con fumarola.
  for (let y = 28; y < 92; y++) {
    const half = 5 + (y - 28) * 1.1;
    for (let x = Math.floor(366 - half); x <= 366 + half; x++) c.set(x, y, x > 366 + (y - 28) * 0.25 ? shade : base);
    if (y < 46) for (let x = Math.floor(368 - half); x <= 364 + half; x++) if ((x * 7 + y * 3) % 11 < 11 - (y - 28) * 0.55) c.set(x, y, snow);
  }
  for (const [x, y, r] of [[366, 23, 3], [370, 18, 4], [377, 13, 5], [387, 10, 4], [396, 9, 3]]) c.disc(x, y, r, "#e8735c");
  return c;
}

function city() {
  const W = 480;
  const H = 104;
  const c = new Tile(W, H);
  const rnd = seeded(77);
  const wall = "#6b1433";
  const wallLight = "#7d1a3c";
  const lit = "#ffc861";
  const dim = "#a83350";
  const ink = "#4a0c25";

  let x = 0;
  while (x < W) {
    const w = Math.min(W - x, 12 + Math.floor(rnd() * 14));
    const h = 20 + Math.floor(rnd() * 30);
    c.rect(x, H - h, w, h, rnd() > 0.5 ? wall : wallLight);
    if (rnd() > 0.6) c.rect(x + 3, H - h - 3, 4, 3, ink); // tinaco
    for (let wy = H - h + 3; wy < H - 2; wy += 5)
      for (let wx = x + 2; wx < x + w - 2; wx += 4) {
        const r = rnd();
        if (r > 0.45) c.rect(wx, wy, 2, 2, r > 0.8 ? lit : dim);
      }
    x += w;
  }

  // Torre Latinoamericana
  const latino = 92;
  c.rect(latino, H - 60, 26, 60, ink);
  c.rect(latino + 4, H - 76, 18, 16, ink);
  c.rect(latino + 7, H - 84, 12, 8, ink);
  c.rect(latino + 12, H - 101, 2, 17, ink);
  for (let y = H - 82; y < H - 2; y += 4)
    for (let i = 0; i < 22; i += 3) {
      const px = latino + 2 + i;
      if (c.pixels[y * W + px] === ink && rnd() > 0.35) c.rect(px, y, 2, 1, rnd() > 0.6 ? lit : dim);
    }

  // Ángel de la Independencia
  const angel = 226;
  c.rect(angel - 9, H - 10, 20, 10, ink);
  c.rect(angel - 5, H - 16, 12, 6, ink);
  c.rect(angel - 1, H - 58, 4, 44, ink);
  c.rect(angel - 3, H - 60, 8, 2, ink);
  c.grid(["O.....O", "OO.O.OO", ".OOOOO.", "..OOO..", "...O...", "...O..."], { O: lit }, angel - 3, H - 67);

  // Monumento a la Revolución
  const rev = 330;
  c.rect(rev, H - 38, 44, 38, ink);
  c.rect(rev + 12, H - 26, 20, 26, "#c23a4a");
  c.disc(rev + 22, H - 26, 9, "#c23a4a");
  c.rect(rev - 2, H - 40, 48, 3, ink);
  for (let j = 0; j < 14; j++) {
    const half = Math.round(Math.sqrt(1 - (j / 14) ** 2) * 17);
    c.rect(rev + 22 - half, H - 41 - j, half * 2, 1, j % 5 === 4 ? "#c97a3a" : "#8f4a2a");
  }
  c.rect(rev + 20, H - 62, 4, 8, ink);
  return c;
}

const FLAGS = ["#d7266b", "#f4b23c", "#2f9c95", "#fff3df", "#ee7a3e", "#7a4ac0"];

/** Una hoja de papel picado de 13x11: calado al centro y fleco abajo. */
function flag(c, x, y, color, i) {
  c.rect(x, y, 13, 9, color);
  for (let k = 0; k < 13; k += 2) c.rect(x + k, y + 9, 1, 2, color);
  const holes = [["#.#.#", ".#.#.", "#.#.#"], [".#.#.", "#####", ".###."], ["..#..", "#.#.#", "..#.."]][i % 3];
  holes.forEach((row, j) => [...row].forEach((cell, k) => cell === "#" && c.set(x + 4 + k, y + 3 + j, null)));
  c.set(x + 1, y + 2, null);
  c.set(x + 11, y + 2, null);
}

/** Tira de papel picado que cuelga entre dos puntos. */
function bunting(c, x0, x1, y, sag) {
  const count = Math.floor((x1 - x0) / 15);
  const gap = (x1 - x0) / count;
  const rope = (x) => y + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * sag;
  for (let x = x0; x <= x1; x++) c.set(x, rope(x), "#fff3df");
  for (let i = 0; i < count; i++) flag(c, Math.round(x0 + gap * i + (gap - 13) / 2), Math.round(rope(x0 + gap * (i + 0.5))) + 1, FLAGS[i % FLAGS.length], i);
}

function street() {
  const W = 360;
  const H = 70;
  const c = new Tile(W, H);
  const rnd = seeded(9);
  const ink = "#2f0819";
  const tree = (cx, h, r) => {
    c.rect(cx - 1, H - h, 3, h, ink);
    c.rect(cx - 4, H - h + 6, 3, 2, ink);
    c.rect(cx + 2, H - h + 3, 4, 2, ink);
    const blobs = [[0, 0, r], [-r + 2, 4, r - 3], [r - 1, 3, r - 3], [-3, -5, r - 4], [5, -4, r - 5]];
    for (const [dx, dy, br] of blobs) c.disc(cx + dx, H - h + dy, Math.max(3, br), "#6b2a78");
    for (const [dx, dy, br] of blobs) c.disc(cx + dx - 1, H - h + dy - 2, Math.max(2, br - 3), "#9a48a8");
    for (let i = 0; i < 26; i++) {
      const a = rnd() * 6.28;
      const d = rnd() * r;
      c.rect(cx + Math.cos(a) * d - 1, H - h - 2 + Math.sin(a) * d * 0.7, 2, 1, "#d08ad8");
    }
  };
  // Postes con papel picado entre jacarandas.
  for (const x of [74, 164]) {
    c.rect(x, H - 58, 2, 58, ink);
    c.rect(x - 3, H - 55, 8, 1, ink);
  }
  bunting(c, 76, 164, H - 55, 7);
  for (const x of [262, 338]) {
    c.rect(x, H - 52, 2, 52, ink);
    c.rect(x - 4, H - 52, 10, 1, ink);
    c.rect(x + 4, H - 51, 3, 2, "#ffc861");
  }
  bunting(c, 264, 338, H - 50, 5);
  tree(34, 38, 13);
  tree(214, 42, 15);
  for (let x = 0; x < W; x++) c.rect(x, H - 2 - Math.max(0, Math.round(Math.sin(x / 7) * 1.4)), 1, 6, ink);
  return c;
}

// ---- Selva ----------------------------------------------------------------

function pyramids() {
  const c = new Tile(480, 92);
  const pyramid = (cx, levels, step, wide, tones) => {
    const top = 92 - levels * step;
    for (let i = 0; i < levels; i++) {
      const half = wide + i * Math.round(step * 1.15);
      const y = top + i * step;
      c.rect(cx - half, y, half * 2, step, tones[1]);
      c.rect(cx - half, y, half * 2, 1, tones[0]);
      c.rect(cx + Math.round(half * 0.45), y + 1, Math.round(half * 0.55), step - 1, tones[2]);
    }
    c.rect(cx - 5, top, 10, 92 - top, tones[0]);
    for (let y = top + 2; y < 92; y += 3) c.rect(cx - 5, y, 10, 1, tones[2]);
    // Templo
    c.rect(cx - wide + 2, top - 10, wide * 2 - 4, 10, tones[1]);
    c.rect(cx - wide, top - 13, wide * 2, 3, tones[0]);
    c.rect(cx - 2, top - 8, 4, 8, "#1b4a44");
    for (let k = -wide + 3; k < wide - 2; k += 4) c.rect(cx + k, top - 15, 2, 2, tones[0]);
  };
  hills(c, { base: 22, height: 13, waves: [[2, 0.4, 0.7], [5, 1.2, 0.3]], color: "#7cbf86" });
  pyramid(120, 7, 8, 12, ["#e6e3a4", "#b9c98a", "#8bab76"]);
  pyramid(352, 5, 7, 10, ["#cfdc9c", "#a6bf84", "#7ea574"]);
  hills(c, { base: 9, height: 7, waves: [[3, 2, 0.6], [7, 0.3, 0.4]], color: "#4f9c74" });
  return c;
}

const OLMEC = [
  "........mmmmmmmmmmmm", ".....mmmmmmmllllllll", "....mmmlllllssssssss", "...mmllsssssssssssss", "...mllssssssskkkkkkk", "..mmlsssssskksssssss", "..mlssssskkssslllsss", "..mlsssskksslllllsss",
  "..mlssskkssslllllsss", "..llssskssssslllssss", "..llssskssssssssssss", "..lkkkkkkkkkkkkkkkkk", "..lssssssssssssssssk", "..lssdssssssssssssss", ".dlssdsskkkkkkkssssd", ".ddssdskkddddkkkssds",
  ".ddssdssllllllsskdss", ".ddssdslwwwwwwlsskds", ".ddssdsslkkkkllsskss", ".dddsdssslllllssskss", ".dddssdsssssssssskss", "..ddssdssssssssskksl", "..ddssdsssssssskssll", "..ddsssdssssssksslll",
  "..ddsssdssssssksslll", "..dddsssdsssssksssll", "...ddsssdssssskkssss", "...ddssssdsssskkkkks", "...dddsssssssssssskk", "...dddssssssssssssss", "....ddssssskkkkkkkkk", "....dddsskklllllllll",
  "....dddsskllllllllls", ".....dddskkkkkkkkkkk", ".....dddskllllllllll", "......dddskklllllsss", "......ddddsskkkkkkkk", ".......dddddssssssss", "........ddddddssssss",
];

function jungle() {
  const W = 420;
  const H = 96;
  const c = new Tile(W, H);
  const rnd = seeded(41);
  const trunk = "#17544a";
  const leaf = ["#1f6b52", "#2d8560", "#48a06a"];
  hills(c, { base: 12, height: 6, waves: [[3, 1, 0.6], [8, 0, 0.4]], color: "#2a7a5c" });
  const ceiba = (cx, h, r) => {
    for (let j = 0; j < h; j++) c.rect(cx - 2 - (j > h - 8 ? (j - h + 8) / 2 : 0), H - h + j, 5 + (j > h - 8 ? j - h + 8 : 0), 1, trunk);
    for (const [dx, dy, br] of [[0, 0, r], [-r, 5, r - 4], [r, 4, r - 4], [-6, -6, r - 5], [8, -5, r - 6]]) {
      c.disc(cx + dx, H - h + dy, br, leaf[0]);
      c.disc(cx + dx - 1, H - h + dy - 2, br - 3, leaf[1]);
      c.disc(cx + dx - 2, H - h + dy - 4, Math.max(1, br - 7), leaf[2]);
    }
    for (let i = 0; i < 7; i++) {
      const x = cx - r + rnd() * r * 2;
      c.rect(x, H - h + 6, 1, 8 + rnd() * 16, leaf[0]);
    }
  };
  ceiba(40, 62, 17);
  ceiba(176, 50, 14);
  ceiba(356, 66, 18);
  // Cabeza olmeca, tomada por la selva.
  c.grid(mirrored(OLMEC), { m: "#6cc065", l: "#a9cbb0", s: "#7fae9b", d: "#5b8c80", k: "#2f5f5c", w: "#d7e6cf" }, 236, H - 44);
  for (const [x, h] of [[240, 18], [247, 11], [270, 9], [274, 15]]) for (let j = 0; j < h; j++) c.set(x + Math.round(Math.sin(j / 3)), H - 43 + j, j % 4 === 2 ? "#6cc065" : "#3f9a5a");
  for (let x = 228; x < 286; x += 3) c.disc(x, H - 3, 3 + Math.floor(rnd() * 3), leaf[1]);
  return c;
}

function undergrowth() {
  const W = 300;
  const H = 34;
  const c = new Tile(W, H);
  const rnd = seeded(12);
  const dark = "#0f4038";
  const blade = (x, h, lean, color) => {
    for (let j = 0; j < h; j++) {
      const t = j / h;
      const half = Math.sin(t * Math.PI) * 2.6;
      c.rect(x + lean * t * t * h * 0.7 - half, H - 1 - j, half * 2 + 1, 1, color);
    }
  };
  for (let x = 0; x < W; x += 6) blade(x, 7 + rnd() * 12, rnd() - 0.5, dark);
  for (const x of [22, 118, 232]) for (const [h, lean] of [[24, -0.9], [28, -0.35], [30, 0.25], [25, 0.8]]) blade(x, h, lean, "#175648");
  // Heliconias
  for (const x of [70, 176, 270]) {
    c.rect(x, H - 24, 1, 24, dark);
    for (let k = 0; k < 4; k++) {
      c.rect(x + (k % 2 ? 1 : -4), H - 24 + k * 3, 4, 2, "#e2364f");
      c.set(x + (k % 2 ? 5 : -5), H - 25 + k * 3, "#f4b23c");
    }
  }
  return c;
}

// ---- Noche de Muertos ------------------------------------------------------

function cemetery() {
  const c = new Tile(480, 92);
  hills(c, { base: 30, height: 15, waves: [[1, 0.6, 0.5], [3, 2.1, 0.4]], color: "#6a2f7c" });
  const wall = "#4a2068";
  const glow = "#ffb84d";
  // Iglesia con dos torres
  const x = 300;
  c.rect(x, 50, 54, 42, wall);
  for (const t of [x - 4, x + 44]) {
    c.rect(t, 26, 14, 66, wall);
    c.disc(t + 6.5, 25, 7, wall);
    c.rect(t + 6, 11, 2, 9, wall);
    c.rect(t + 4, 14, 6, 1, wall);
    c.rect(t + 4, 32, 6, 8, glow);
    c.rect(t + 6, 35, 2, 5, wall);
  }
  c.disc(x + 27, 48, 12, wall);
  c.rect(x + 26, 28, 2, 10, wall);
  c.rect(x + 23, 31, 8, 1, wall);
  c.rect(x + 20, 68, 14, 24, glow);
  c.disc(x + 27, 68, 6, glow);
  c.disc(x + 27, 56, 3, glow);
  hills(c, { base: 13, height: 8, waves: [[2, 3, 0.6], [5, 1, 0.4]], color: "#3f1a5c" });
  const rnd = seeded(5);
  for (let i = 0; i < 70; i++) c.set(rnd() * 480, 74 + rnd() * 16, rnd() > 0.5 ? glow : "#ee7a3e");
  return c;
}

function altars() {
  const W = 400;
  const H = 72;
  const c = new Tile(W, H);
  const stone = "#2c1246";
  const edge = "#5a3080";
  const flower = ["#f08a2c", "#ffb03c", "#d85f1e"];
  const rnd = seeded(23);
  const tomb = (x, w, h) => {
    c.rect(x, H - h, w, h, stone);
    c.disc(x + w / 2 - 0.5, H - h, Math.floor(w / 2), stone);
    c.rect(x + 2, H - h - 1, 1, h, edge);
    c.rect(x + w / 2 - 1, H - h, 2, 9, edge);
    c.rect(x + w / 2 - 4, H - h + 2, 8, 2, edge);
  };
  const cross = (x, h) => {
    c.rect(x, H - h, 4, h, stone);
    c.rect(x - 6, H - h + 7, 16, 4, stone);
    c.rect(x, H - h, 1, h, edge);
  };
  const candle = (x, h) => {
    c.rect(x, H - h, 2, h, "#f3d9c4");
    c.rect(x, H - h - 3, 2, 3, "#ffb03c");
    c.set(x, H - h - 4, "#fff0b8");
  };
  const wreath = (cx, cy, r) => {
    for (let a = 0; a < 6.28; a += 0.32) c.disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.6, flower[Math.floor(rnd() * 3)]);
  };
  tomb(18, 18, 26);
  cross(62, 40);
  wreath(63.5, H - 31, 7);
  tomb(88, 22, 32);
  // Arco de cempasúchil con ofrenda
  for (let a = Math.PI; a < Math.PI * 2; a += 0.05) c.disc(180 + Math.cos(a) * 28, H - 32 + Math.sin(a) * 28, 3, flower[Math.floor(rnd() * 3)]);
  for (const x of [152, 208]) for (let y = H - 32; y < H; y += 2) c.disc(x, y, 3, flower[Math.floor(rnd() * 3)]);
  for (let i = 0; i < 3; i++) {
    c.rect(162 + i * 5, H - 10 - i * 9, 37 - i * 10, 10, ["#d7266b", "#7a4ac0", "#2f9c95"][i]);
    c.rect(162 + i * 5, H - 10 - i * 9, 37 - i * 10, 1, "#fff3df");
  }
  c.grid([".WWWW.", "WWWWWW", "WKWWKW", "WKWWKW", ".WWWW.", ".W.W.W"], { W: "#fff3df", K: stone }, 177, H - 34);
  for (const x of [165, 172, 187, 194]) candle(x, x < 170 || x > 190 ? 16 : 25);
  tomb(244, 20, 24);
  cross(290, 34);
  tomb(316, 24, 36);
  cross(366, 44);
  wreath(367.5, H - 35, 7);
  for (const x of [44, 50, 118, 124, 232, 276, 346, 352, 384]) candle(x, 6 + Math.floor(rnd() * 6));
  c.rect(0, H - 3, W, 3, stone);
  return c;
}

function marigolds() {
  const W = 320;
  const H = 26;
  const c = new Tile(W, H);
  const rnd = seeded(31);
  for (let x = 0; x < W; x += 5) c.disc(x, H - 1, 4 + Math.floor(rnd() * 5), "#1f0d36");
  for (let i = 0; i < 64; i++) {
    const x = rnd() * W;
    const y = H - 3 - rnd() * 11;
    c.disc(x, y, 2, "#c9541e");
    c.rect(x - 1, y - 1, 2, 2, "#ffa23c");
    c.set(x, y - 1, "#ffd27a");
  }
  return c;
}

// ---- Cosmos ----------------------------------------------------------------

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

function noise(seed) {
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const smooth = (x, y) => {
    const [ix, iy] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [x - ix, y - iy].map((t) => t * t * (3 - 2 * t));
    const mix = (a, b, t) => a + (b - a) * t;
    return mix(mix(hash(ix, iy), hash(ix + 1, iy), u), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v);
  };
  return (x, y) => smooth(x, y) * 0.55 + smooth(x * 2.1, y * 2.1) * 0.3 + smooth(x * 4.3, y * 4.3) * 0.15;
}

/** Planeta tramado: `lands` y `seas` van de la sombra a la luz. */
export function planet(c, cx, cy, r, { seed, seas, lands, level = 0.5, stretch = 1, belt }) {
  const relief = noise(seed);
  const rock = seeded(seed * 97 + 5);
  const stones = belt ? Math.round(r * 2.4) : 0;
  const ring = Array.from({ length: stones }, (_, i) => ({ a: (i / stones) * Math.PI * 2 + rock() * 0.1, d: 1.35 + rock() * 0.16, size: 0.8 + rock() * r * 0.055 }));
  const rocks = (front) => {
    for (const { a, d, size } of ring) {
      const [ex, ey] = [Math.cos(a) * r * d, Math.sin(a) * r * d * 0.2];
      if (ey > 0 !== front) continue;
      const [x, y] = [cx + ex * 0.94 + ey * 0.34, cy + ey * 0.94 - ex * 0.34];
      c.ellipse(x, y, size + 0.6, size + 0.4, belt[0]);
      c.ellipse(x + 0.3, y - 0.4, Math.max(0.6, size - 0.4), Math.max(0.5, size - 0.6), belt[1]);
    }
  };
  rocks(false);
  c.fill(cx - r, cy - r, r * 2 + 1, r * 2 + 1, (x, y) => Math.hypot(x - cx, y - cy) <= r + 0.3, (x, y) => {
    const [nx, ny] = [(x - cx) / r, (y - cy) / r];
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const height = relief((nx / (nz + 0.7)) * 2.4 * stretch + 9, (ny / (nz + 0.7)) * 2.4 + 9);
    const ramp = height > level ? lands : seas;
    const light = nx * 0.5 - ny * 0.42 + nz * 0.62 + (height - 0.5) * 0.5;
    const dither = (BAYER[((y % 4) + 4) % 4][((x % 4) + 4) % 4] + 0.5) / 16 - 0.5;
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(light * ramp.length + dither * 0.9)))];
  });
  rocks(true);
}

export const PLANETS = {
  jade: { seed: 4, seas: ["#0d2440", "#15407a", "#2274b8", "#4fb4dc"], lands: ["#123a30", "#1f6b45", "#58a04a", "#b4cc6a"], level: 0.5 },
  chile: { seed: 11, seas: ["#3a0b18", "#8f1733", "#d8433f", "#f4814a"], lands: ["#5a1020", "#b32d2d", "#f08a3c", "#ffd27a"], level: 0.52, belt: ["#5a3a4a", "#d9b9a0"] },
  bugambilia: { seed: 19, seas: ["#24103f", "#5a2380", "#a33aa0", "#e86ab0"], lands: ["#1c2350", "#3a4a9c", "#7a7ae0", "#c7b8ff"], level: 0.55, stretch: 0.35 },
};

function planets() {
  const c = new Tile(480, 120);
  planet(c, 96, 58, 38, PLANETS.jade);
  planet(c, 262, 34, 15, PLANETS.bugambilia);
  planet(c, 382, 66, 25, PLANETS.chile);
  return c;
}

function floating() {
  const W = 420;
  const H = 100;
  const c = new Tile(W, H);
  const rnd = seeded(8);
  // Pirámides que flotan sobre su propio pedazo de tierra.
  const island = (cx, top, levels) => {
    const tones = ["#c9b4f0", "#8f72cc", "#5e469c"];
    for (let i = 0; i < levels; i++) {
      const half = 6 + i * 6;
      c.rect(cx - half, top + i * 5, half * 2, 5, tones[1]);
      c.rect(cx - half, top + i * 5, half * 2, 1, tones[0]);
      c.rect(cx + Math.round(half * 0.4), top + i * 5 + 1, Math.round(half * 0.6), 4, tones[2]);
    }
    c.rect(cx - 2, top + 1, 4, levels * 5 - 1, "#4fd0c4");
    c.rect(cx - 4, top - 5, 8, 5, tones[1]);
    c.rect(cx - 1, top - 4, 2, 4, "#4fd0c4");
    const base = 6 + levels * 6;
    for (let j = 0; j < 14; j++) {
      const half = Math.round((base * (14 - j)) / 14 - rnd() * 3);
      if (half > 0) c.rect(cx - half, top + levels * 5 + j, half * 2, 1, j < 2 ? "#4a3a86" : "#33265f");
    }
  };
  island(78, 34, 5);
  island(232, 14, 3);
  island(338, 46, 4);
  for (let i = 0; i < 26; i++) {
    const [x, y, r] = [rnd() * W, 10 + rnd() * 80, 1 + rnd() * 2];
    c.ellipse(x, y, r + 0.8, r + 0.5, "#33265f");
    c.ellipse(x, y - 0.5, r, r * 0.7, "#6a559f");
  }
  return c;
}

function crystals() {
  const W = 300;
  const H = 30;
  const c = new Tile(W, H);
  const rnd = seeded(17);
  for (let x = 6; x < W; x += 16 + Math.floor(rnd() * 22)) {
    for (let k = 0; k < 3; k++) {
      const [cx, h, w] = [x + k * 5 - 5, 7 + rnd() * 17, 2 + rnd() * 1.6];
      c.polygon([[cx - w, H], [cx - w, H - h + 4], [cx, H - h], [cx + w + 1, H - h + 4], [cx + w + 1, H]], "#2f9c95");
      c.polygon([[cx - w, H], [cx - w, H - h + 4], [cx, H - h], [cx, H]], "#6fe0d0");
    }
  }
  return c;
}

// ---- Suelos y cielos --------------------------------------------------------

const GROUNDS = {
  ciudad: { edge: ["#ff9a7a", "#d9384f"], body: "#22050f", brick: "#360a1c", light: "#4f1129" },
  selva: { edge: ["#c5e07a", "#58a84e"], body: "#0b2622", brick: "#123a33", light: "#1f5548" },
  noche: { edge: ["#ffc861", "#ee7a2c"], body: "#140826", brick: "#22103c", light: "#381d5c" },
  cosmos: { edge: ["#e4d8ff", "#9a84d8"], body: "#0e0a20", brick: "#1b1438", light: "#30255c" },
};

/** Suelo de bloques; cada tercer bloque lleva una greca escalonada. */
function ground({ edge, body, brick, light }) {
  const c = new Tile(48, 48);
  c.rect(0, 0, 48, 48, body);
  c.rect(0, 0, 48, 3, edge[1]);
  c.rect(0, 0, 48, 1, edge[0]);
  for (let x = 0; x < 48; x += 4) c.rect(x, 3, 2, 1 + ((x * 5) % 3), edge[1]);
  for (let y = 9, row = 0; y < 48; y += 9, row++)
    for (let i = 0; i < 3; i++) {
      const x = i * 16 + (row % 2) * 8;
      c.rect(x + 1, y, 14, 7, brick);
      c.rect(x + 1, y, 14, 1, light);
      if ((i + row) % 3 === 0) c.grid(["OOOOO.", "O...O.", "O.OOO.", "O....."], { O: light }, x + 5, y + 2);
    }
  return c;
}

/** Colores de cada cielo, de arriba al horizonte. `lib/game/backdrop.ts` tiene los mismos. */
export const SKIES = {
  ciudad: ["#1c0610", "#3d0b20", "#6e1533", "#a3213f", "#d8433f", "#f4814a"],
  selva: ["#08292e", "#0f4a48", "#1f7560", "#55a673", "#a9cf80", "#f0e59a"],
  noche: ["#0d0722", "#1c0f3d", "#3a1a60", "#742a75", "#c2486a", "#f58a4a"],
  cosmos: ["#07050f", "#0e0a20", "#191236", "#2a1f56", "#40307a", "#5c479c"],
};

const LAYERS = {
  ciudad: [volcanoes, city, street],
  selva: [pyramids, jungle, undergrowth],
  noche: [cemetery, altars, marigolds],
  cosmos: [planets, floating, crystals],
};

export const worldLayers = (id) => {
  const [far, middle, near] = LAYERS[id];
  return { lejos: far(), medio: middle(), cerca: near(), suelo: ground(GROUNDS[id]) };
};

// ---- Adornos ----------------------------------------------------------------

/** Papel picado para el borde superior de una sección. */
export function papelPicado() {
  const c = new Tile(180, 24);
  bunting(c, 0, 90, 1, 6);
  bunting(c, 90, 180, 1, 6);
  return c;
}

/** Greca escalonada; se usa como máscara, así que el color lo pone el CSS. */
export function greca() {
  const c = new PixelCanvas(16, 8);
  c.grid(["OOOOOOOOOOOOOOOO", "O..............O", "O..OOOOOOOO....O", "O..O......O..OOO", "O..O..OO..O..O..", "O..O.....OO..O..", "O..OOOOOOO...O..", "O............O.."], { O: "#ffffff" });
  return c;
}

/** Azulejo de talavera: un cuarto espejado en los dos ejes. */
export function talavera() {
  const quarter = ["BBBBBBBBBBBB", "BWWWWWWWWWWB", "BWBBWWWWWWBB", "BWBYBWWWWBLL", "BWWBBBWWBLLB", "BWWWBLBWBLBW", "BWWWWBLBBBWW", "BWWWWWBBLBYY", "BWWWBBBLLBYY", "BWWBLLBBBYOO", "BWBLLBWYYOBB", "BBBLBWWYYOBW"];
  const colors = { B: "#1f3f8f", W: "#fbf1e2", L: "#6f9be0", Y: "#f4b23c", O: "#d8572f" };
  const c = new PixelCanvas(24, 24);
  const full = mirrored(quarter);
  c.grid([...full, ...[...full].reverse()], colors);
  return c;
}
