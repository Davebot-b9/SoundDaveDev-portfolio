// Escenarios: fondos de las cartas, capas del minijuego y portadas de juegos.
import { PixelCanvas } from "./canvas.mjs";
import { FRAME, animations } from "./runner.mjs";
import { PALETTE, portraits } from "./sprites.mjs";

// Azar con semilla para que el resultado sea idéntico en cada ejecución.
const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

export const CARD_W = 52;
export const CARD_H = 44;

const CARD_SCENES = {
  utel(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#1d1a44", "#3a3570", "#7a5a94"]);
    c.disc(26, 12, 7, "#f6e3b0");
    c.disc(29, 10, 6, "#2b2759");
    for (const [x, y] of [[17, 5], [36, 17], [15, 18], [34, 4]]) c.set(x, y, "#f6e3b0");
    for (const x of [0, 40]) {
      c.rect(x, 0, 12, 37, "#4a2218");
      for (const y of [9, 18, 27, 36]) {
        c.rect(x, y, 12, 1, "#7d3e29");
        for (let i = x + 1; i < x + 11; i += 2) {
          const h = 4 + Math.floor(rnd() * 4);
          c.rect(i, y - h, 2, h, ["#e2364f", "#f4b23c", "#4fb3bf", "#f1e3cf", "#58c08a"][Math.floor(rnd() * 5)]);
        }
      }
    }
    ground(c, "#6b3a4a", "#2f1a30", rnd);
  },
  kataplum(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#2b2a6b", "#8a3f8c", "#f08a6a"]);
    for (let a = 0; a < 360; a += 3) c.set(15 + Math.cos(a / 57.3) * 13, 19 + Math.sin(a / 57.3) * 13, "#ffd98a");
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      for (let r = 0; r < 13; r++) c.set(15 + Math.cos(angle) * r, 19 + Math.sin(angle) * r, "#c56a8c");
      c.rect(14 + Math.cos(angle) * 13, 18 + Math.sin(angle) * 13, 3, 3, ["#e2364f", "#f4b23c", "#4fb3bf", "#58c08a"][i % 4]);
    }
    for (let y = 19; y < 37; y++) for (const side of [-1, 1]) c.set(15 + side * (y - 19) * 0.45, y, "#ffd98a");
    for (let x = 0; x < CARD_W; x++) {
      const y = 3 + Math.round(Math.sin((x / CARD_W) * Math.PI * 2 + 1) * 1.5);
      c.set(x, y, "#3a1f4c");
      if (x % 5 === 0) c.rect(x, y + 1, 2, 2, ["#fff0b8", "#ff8a80", "#8fe0d6"][(x / 5) % 3]);
    }
    ground(c, "#7a3a6a", "#3a1a44", rnd);
  },
  supervecino(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#4a9ac8", "#8fcadb", "#f4dfb8"]);
    for (const [x, y] of [[4, 7], [30, 4]]) {
      c.rect(x, y, 10, 2, "#f4fbf6");
      c.rect(x + 2, y - 1, 5, 1, "#f4fbf6");
    }
    let x = 0;
    for (const color of ["#d8694a", "#e8b04a", "#5a9a8c", "#c4557a", "#5f7fc4"]) {
      const h = 13 + Math.floor(rnd() * 7);
      c.rect(x, 36 - h, 10, h, color);
      c.rect(x, 36 - h, 10, 1, "#f4fbf6");
      c.rect(x + 2, 36 - h + 4, 2, 3, "#2f3a5a");
      c.rect(x + 6, 36 - h + 4, 2, 3, "#2f3a5a");
      c.rect(x + 4, 31, 3, 5, "#4a2a2a");
      x += 11;
    }
    ground(c, "#8a7a80", "#4a4454", rnd);
  },
  afterlife(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#0f2a2c", "#1b4f48", "#3d8a68"]);
    for (let x = 0; x < CARD_W; x += 5) {
      const h = 5 + Math.floor(rnd() * 10);
      for (let j = 0; j < h; j++) c.rect(x + Math.floor(j / 4), j, Math.max(1, 5 - Math.floor(j / 2.5)), 1, "#0b1d21");
    }
    for (const x of [4, 45]) {
      c.rect(x, 24, 2, 9, "#4a2218");
      c.disc(x + 0.5, 21, 2, "#f4b23c");
      c.set(x, 20, "#fff0b8");
    }
    ground(c, "#143b38", "#0b1d21", rnd);
  },
  asofarma(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#1b4a5c", "#2f7f86", "#8cc9b0"]);
    for (const y of [10, 21, 32]) {
      c.rect(0, y, 12, 1, "#12303f");
      c.rect(40, y, 12, 1, "#12303f");
      for (const start of [1, 41])
        for (let i = 0; i < 3; i++) {
          const x = start + i * 4;
          const h = 3 + Math.floor(rnd() * 4);
          c.rect(x, y - h, 2, h, ["#e2364f", "#f4b23c", "#a368c4", "#12303f"][Math.floor(rnd() * 4)]);
          c.set(x, y - h - 1, "#12303f");
        }
    }
    ground(c, "#1f5b68", "#12303f", rnd);
  },
  accesspack(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#d8572f", "#f08a3c", "#f8c25a"]);
    c.disc(38, 12, 7, "#ffe08a");
    for (let x = 0; x < CARD_W; x += 7) {
      const h = 9 + Math.floor(rnd() * 15);
      c.rect(x, 36 - h, 6, h, "#a83a2a");
      for (let y = 36 - h + 2; y < 34; y += 3) if (rnd() > 0.35) c.rect(x + 1 + Math.floor(rnd() * 3), y, 1, 1, "#f8c25a");
    }
    ground(c, "#5e1f22", "#3d1218", rnd);
    for (let x = 2; x < CARD_W; x += 10) c.rect(x, 40, 5, 1, "#f8c25a");
  },
  biomarine(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#3a8fc0", "#235f9c", "#15305f"]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 22; j++) c.rect(6 + i * 13 - Math.floor(j / 3), j, 2, 1, j % 2 ? "#3a8fc0" : "#5fb2d6");
    for (const x of [3, 8, 43, 48]) {
      const h = 14 + Math.floor(rnd() * 10);
      for (let j = 0; j < h; j++) c.rect(x + Math.round(Math.sin(j / 2.4) * 1.2), 38 - j, 2, 1, j % 5 ? "#1c6b62" : "#2f9a7a");
    }
    for (let i = 0; i < 7; i++) c.set(35 + rnd() * 6, 3 + rnd() * 18, "#c8ecf2");
    ground(c, "#c9a46a", "#8a6a44", rnd);
  },
  ferrer(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#2a1548", "#5a2c78", "#b0568c"]);
    c.disc(26, 14, 11, "#d889a4");
    for (const x of [1, 9, 38, 46]) {
      c.rect(x, 9, 5, 28, "#1f0f36");
      c.rect(x - 1, 7, 7, 2, "#1f0f36");
      c.rect(x + 1, 11, 1, 24, "#3d2160");
    }
    c.rect(0, 0, CARD_W, 7, "#1f0f36");
    ground(c, "#2e1650", "#1a0b2e", rnd);
  },
  salinas(c, rnd) {
    c.dither(0, 0, CARD_W, CARD_H, ["#5e102d", "#b3243f", "#ee7a3e"]);
    c.disc(26, 17, 14, "#ffcf6b");
    for (let x = 0; x < CARD_W; x += 6) {
      const h = 7 + Math.floor(rnd() * 13);
      c.rect(x, 36 - h, 5, h, "#420b20");
      for (let y = 36 - h + 2; y < 34; y += 3) if (rnd() > 0.4) c.set(x + 1 + Math.floor(rnd() * 3), y, "#f4b23c");
    }
    ground(c, "#7d163a", "#2a0714", rnd);
  },
};

function ground(c, top, body, rnd) {
  c.rect(0, 37, CARD_W, 7, body);
  c.rect(0, 36, CARD_W, 2, top);
  for (let i = 0; i < 16; i++) c.rect(rnd() * CARD_W, 39 + rnd() * 5, 2, 1, top);
}

export function cardBackground(name, seed) {
  const c = new PixelCanvas(CARD_W, CARD_H);
  CARD_SCENES[name](c, seeded(seed));
  return c;
}

/** Cartas en orden de creación: la posición fija la semilla de cada fondo, así que las nuevas van al final. */
export const CARDS = ["salinas", "afterlife", "asofarma", "accesspack", "biomarine", "ferrer", "utel", "kataplum", "supervecino"];

export function cardSprite(name) {
  const c = new PixelCanvas(CARD_W, CARD_H);
  // La carta actual usa al mismo personaje del minijuego.
  if (name === "salinas") {
    c.draw(animations.idle[0], 8, 39 - FRAME.height);
    return c;
  }
  const { grid, prop } = portraits[name];
  const x = 14;
  const y = 39 - grid.length;
  // La sombra queda pegada al suelo, así que se dibuja en el fondo y no aquí.
  c.grid(grid, PALETTE, x, y);
  if (prop) c.grid(prop.grid, PALETTE, x + prop.x, y + prop.y);
  return c;
}

// ---- Capas del minijuego -------------------------------------------------

export function volcanoes() {
  const c = new PixelCanvas(420, 84);
  const base = "#7a1b3c";
  const shade = "#641332";
  const snow = "#f0c3b4";
  const cone = (cx, top, spread, snowLine) => {
    for (let y = top; y < 84; y++) {
      const half = 5 + (y - top) * spread;
      for (let x = Math.floor(cx - half); x <= cx + half; x++) c.set(x, y, x > cx + (y - top) * 0.25 ? shade : base);
      if (y - top < snowLine) {
        const edge = half - 1 - ((y - top) % 4 > 1 ? 2 : 0);
        for (let x = Math.floor(cx - edge); x <= cx + edge; x++) if ((x * 7 + y * 3) % 11 < 11 - (y - top) * 0.55) c.set(x, y, snow);
      }
    }
  };
  // Iztaccíhuatl: el perfil de la mujer dormida.
  const profile = [
    [120, 84], [140, 60], [152, 48], [160, 42], [168, 45], [176, 50], [188, 38], [200, 33], [214, 40],
    [228, 44], [244, 41], [258, 47], [272, 52], [290, 66], [312, 84],
  ];
  for (let i = 0; i < profile.length - 1; i++) {
    const [x0, y0] = profile[i];
    const [x1, y1] = profile[i + 1];
    for (let x = x0; x < x1; x++) {
      const y = Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
      for (let j = y; j < 84; j++) c.set(x, j, (x + j) % 9 < 3 ? shade : base);
      // Nieve apagada: queda detrás del texto de la portada.
      if (y < 50) for (let j = y; j < y + 5 - ((x * 3) % 4); j++) c.set(x, j, "#a5465a");
    }
  }
  // Popocatépetl con fumarola.
  cone(350, 22, 1.05, 17);
  const smoke = [[350, 17, 3], [354, 12, 4], [361, 8, 5], [370, 6, 4], [378, 5, 3]];
  for (const [x, y, r] of smoke) c.disc(x, y, r, "#c25a5e");
  return c;
}

export function city() {
  const W = 480;
  const H = 104;
  const c = new PixelCanvas(W, H);
  const rnd = seeded(77);
  const wall = "#3d0a20";
  const wallLight = "#4d0f29";
  const lit = "#f4b23c";
  const dim = "#8a2443";

  let x = 0;
  while (x < W) {
    const w = Math.min(W - x, 12 + Math.floor(rnd() * 14));
    const h = 20 + Math.floor(rnd() * 30);
    c.rect(x, H - h, w, h, rnd() > 0.5 ? wall : wallLight);
    if (rnd() > 0.6) c.rect(x + 3, H - h - 3, 4, 3, wall); // tinaco
    for (let wy = H - h + 3; wy < H - 2; wy += 5)
      for (let wx = x + 2; wx < x + w - 2; wx += 4) {
        const r = rnd();
        if (r > 0.45) c.rect(wx, wy, 2, 2, r > 0.86 ? lit : dim);
      }
    x += w;
  }

  // Torre Latinoamericana
  const latino = 92;
  c.rect(latino, H - 60, 26, 60, wall);
  c.rect(latino + 4, H - 76, 18, 16, wall);
  c.rect(latino + 7, H - 84, 12, 8, wall);
  c.rect(latino + 12, H - 101, 2, 17, wall);
  for (let y = H - 82; y < H - 2; y += 4)
    for (let i = 0; i < 22; i += 3) {
      const px = latino + 2 + i;
      if (c.pixels[y * W + px] === wall && rnd() > 0.35) c.rect(px, y, 2, 1, rnd() > 0.7 ? lit : dim);
    }

  // Ángel de la Independencia
  const angel = 226;
  c.rect(angel - 9, H - 10, 20, 10, wall);
  c.rect(angel - 5, H - 16, 12, 6, wall);
  c.rect(angel - 1, H - 58, 4, 44, wall);
  c.rect(angel - 3, H - 60, 8, 2, wall);
  c.grid(["O.....O", "OO.O.OO", ".OOOOO.", "..OOO..", "...O...", "...O..."], { O: "#f4b23c" }, angel - 3, H - 67);

  // Monumento a la Revolución
  const rev = 330;
  c.rect(rev, H - 38, 44, 38, wall);
  c.rect(rev + 12, H - 26, 20, 26, "#93203f");
  c.disc(rev + 22, H - 26, 9, "#93203f");
  c.rect(rev - 2, H - 40, 48, 3, wall);
  for (let j = 0; j < 14; j++) {
    const half = Math.round(Math.sqrt(1 - (j / 14) ** 2) * 17);
    c.rect(rev + 22 - half, H - 41 - j, half * 2, 1, j % 5 === 4 ? dim : wall);
  }
  c.rect(rev + 20, H - 62, 4, 8, wall);
  return c;
}

export function jacarandas() {
  const W = 360;
  const H = 62;
  const c = new PixelCanvas(W, H);
  const rnd = seeded(9);
  const tree = (cx, h, r) => {
    c.rect(cx - 1, H - h, 3, h, "#22050f");
    c.rect(cx - 4, H - h + 6, 3, 2, "#22050f");
    c.rect(cx + 2, H - h + 3, 4, 2, "#22050f");
    const blobs = [[0, 0, r], [-r + 2, 4, r - 3], [r - 1, 3, r - 3], [-3, -5, r - 4], [5, -4, r - 5]];
    for (const [dx, dy, br] of blobs) c.disc(cx + dx, H - h + dy, Math.max(3, br), "#6d1f4a");
    for (const [dx, dy, br] of blobs) c.disc(cx + dx - 1, H - h + dy - 2, Math.max(2, br - 3), "#98325f");
    for (let i = 0; i < 26; i++) {
      const a = rnd() * 6.28;
      const d = rnd() * r;
      c.rect(cx + Math.cos(a) * d - 1, H - h - 2 + Math.sin(a) * d * 0.7, 2, 1, "#d06a8c");
    }
  };
  tree(34, 36, 13);
  tree(128, 28, 10);
  tree(212, 41, 15);
  tree(302, 31, 11);
  for (let x = 0; x < W; x++) {
    const h = 3 + Math.round(Math.sin(x / 7) * 1.4 + Math.sin(x / 2.9));
    c.rect(x, H - h, 1, h, "#22050f");
  }
  return c;
}

export function groundTile() {
  const c = new PixelCanvas(32, 48);
  c.rect(0, 0, 32, 48, "#22050f");
  c.rect(0, 0, 32, 3, "#d9384f");
  c.rect(0, 0, 32, 1, "#f77d72");
  for (let x = 0; x < 32; x += 4) c.rect(x, 3, 2, 1 + ((x * 5) % 3), "#d9384f");
  for (let y = 9; y < 48; y += 8)
    for (let x = (y % 16) - 8; x < 32; x += 16) {
      c.rect(x + 1, y, 14, 6, "#360a1c");
      c.rect(x + 1, y, 14, 1, "#4f1129");
    }
  return c;
}

export function sign() {
  const c = new PixelCanvas(27, 26);
  c.rect(12, 12, 3, 14, "#54281a");
  c.rect(12, 12, 1, 14, "#7d3e29");
  c.rect(1, 0, 25, 13, "#1c0a14");
  c.rect(0, 1, 27, 11, "#1c0a14");
  c.rect(1, 1, 25, 11, "#c9632f");
  c.rect(1, 1, 25, 1, "#ee9a52");
  c.rect(1, 11, 25, 1, "#8f3f1e");
  return c;
}

// ---- Portadas de juegos sin captura --------------------------------------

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
