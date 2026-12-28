// Lugares del trayecto: se ven detrás de cada letrero del minijuego y en la sección de trayectoria.
import { PixelCanvas } from "./canvas.mjs";
import { PALETTE } from "./sprites.mjs";

export const LANDMARK = { width: 64, height: 76 };

const INK = "#1c0a14";
const { width: W, height: H } = LANDMARK;
const LIT = "#ffd27a";
const BOOK = ["#e2364f", "#f4b23c", "#4fb3bf", "#58c08a"];

const drawings = {
  // Escuela con frontón, reloj y bandera.
  utel(c) {
    const wall = "#e0a08a";
    c.rect(4, 44, 56, 32, wall);
    c.rect(4, 44, 56, 3, "#f6c9b0");
    c.rect(20, 34, 24, 42, "#f0b89c");
    for (let i = 0; i < 12; i++) c.rect(32 - 2 - i * 1.25, 23 + i, 4 + i * 2.5, 1, "#a13a4e");
    c.disc(32, 40, 4, "#fff1d2");
    c.rect(32, 37, 1, 4, INK);
    c.rect(32, 40, 3, 1, INK);
    c.rect(32, 6, 1, 17, "#c9b49c");
    c.rect(33, 6, 11, 7, "#e2364f");
    c.rect(33, 8, 11, 2, "#ff8a80");
    c.rect(27, 58, 10, 18, "#6b2f2a");
    c.rect(28, 59, 4, 17, "#8a4436");
    c.rect(35, 67, 1, 2, "#f4b23c");
    c.rect(24, 74, 16, 2, "#c07c6a");
    for (const x of [8, 47]) for (const y of [50, 62]) {
      c.rect(x, y, 9, 8, "#7a3444");
      c.rect(x + 1, y + 1, 3, 6, LIT);
      c.rect(x + 5, y + 1, 3, 6, LIT);
    }
  },

  // Rueda de la fortuna.
  kataplum(c) {
    const cx = 32;
    const cy = 33;
    for (let y = cy; y < H; y++) for (const side of [-1, 1]) c.rect(cx - 1 + side * (y - cy) * 0.42, y, 3, 1, "#e3b8b0");
    c.rect(12, 73, 40, 3, "#a13a4e");
    for (let a = 0; a < 720; a++) {
      const angle = (a * Math.PI) / 360;
      c.set(cx + Math.cos(angle) * 26, cy + Math.sin(angle) * 26, "#fff1d2");
      c.set(cx + Math.cos(angle) * 23, cy + Math.sin(angle) * 23, "#ff9a7a");
    }
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5;
      for (let r = 3; r < 26; r += 0.5) c.set(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, "#ffb48a");
    }
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5;
      const x = Math.round(cx + Math.cos(angle) * 26);
      const y = Math.round(cy + Math.sin(angle) * 26);
      const cabin = new PixelCanvas(7, 7);
      cabin.rect(1, 1, 5, 5, BOOK[i % 4]);
      cabin.rect(2, 2, 3, 2, "#fff1d2");
      c.drawOutlined(cabin, INK, x - 3, y - 2);
    }
    c.disc(cx, cy, 3, "#f4b23c");
  },

  // Cabina telefónica con una llamada en curso.
  supervecino(c) {
    c.rect(19, 30, 26, 46, "#2b7488");
    c.rect(17, 26, 30, 6, "#4fb3bf");
    c.rect(17, 73, 30, 3, "#1f5564");
    c.grid(["YYY.YYY.Y..", ".Y..Y...Y..", ".Y..YY..Y..", ".Y..Y...Y..", ".Y..YYY.YYY"].map((r) => r.replace(/Y/g, "C")), PALETTE, 27, 26);
    c.rect(22, 34, 20, 37, "#bfe6e6");
    for (const x of [28, 35]) c.rect(x, 34, 1, 37, "#2b7488");
    for (const y of [46, 58]) c.rect(22, y, 20, 1, "#2b7488");
    c.rect(29, 42, 7, 10, "#1c0a14");
    c.rect(30, 43, 5, 3, "#4fb3bf");
    c.rect(27, 41, 2, 9, "#e2364f");
    const bubble = new PixelCanvas(22, 15);
    bubble.rect(1, 0, 20, 11, "#fff1d2");
    bubble.rect(0, 1, 22, 9, "#fff1d2");
    bubble.rect(5, 11, 4, 2, "#fff1d2");
    bubble.rect(5, 13, 2, 2, "#fff1d2");
    for (const x of [4, 10, 16]) bubble.rect(x, 4, 3, 3, "#a13a4e");
    c.drawOutlined(bubble, INK, 37, 6);
  },

  // Máquina de arcade.
  afterlife(c) {
    c.rect(18, 24, 30, 52, "#6b3a8c");
    c.rect(18, 24, 4, 52, "#8a52b0");
    c.rect(16, 20, 34, 10, "#a368c4");
    c.rect(18, 22, 30, 6, "#ffd27a");
    c.grid(["r.r.rr.r.r", "rrr.rr.rrr", "r.r.rr.r.r"], PALETTE, 28, 23);
    c.rect(22, 33, 22, 18, "#120810");
    c.rect(24, 35, 18, 14, "#12343c");
    c.grid(["..EEE..", ".EEEEE.", "EKEEEKE", "EEEEEEE", ".E.E.E."], PALETTE, 30, 36);
    c.grid([".C.", "CCC"], PALETTE, 32, 46);
    c.rect(15, 53, 36, 7, "#452260");
    c.rect(15, 53, 36, 2, "#a368c4");
    c.rect(22, 50, 1, 4, "#c9b49c");
    c.disc(22, 49, 1, "#e2364f");
    for (const [x, color] of [[32, "#f4b23c"], [37, "#58c08a"], [42, "#4fb3bf"]]) c.rect(x, 55, 3, 2, color);
    c.rect(28, 64, 10, 7, "#452260");
    c.rect(30, 66, 2, 3, "#f4b23c");
    c.rect(34, 66, 2, 3, "#f4b23c");
  },

  // Farmacia con su cruz encendida.
  asofarma(c) {
    c.rect(4, 38, 56, 38, "#d8e6d6");
    c.rect(4, 38, 56, 4, "#f1fbef");
    for (let i = 0; i < 7; i++) c.rect(2 + i * 8.6, 44, 9, 8, i % 2 ? "#f1fbef" : "#2c7f62");
    c.rect(2, 52, 60, 1, "#1d5a48");
    c.rect(9, 56, 22, 14, "#12303f");
    for (let i = 0; i < 4; i++) {
      c.rect(11 + i * 5, 61, 3, 8, BOOK[i]);
      c.rect(12 + i * 5, 59, 1, 2, "#f1e3cf");
    }
    c.rect(38, 56, 14, 20, "#2c7f62");
    c.rect(40, 58, 10, 10, "#bfe6e6");
    c.rect(24, 21, 16, 16, "#f1fbef");
    c.rect(29, 23, 6, 12, "#58c08a");
    c.rect(26, 26, 12, 6, "#58c08a");
    c.rect(31, 37, 2, 2, "#8d8fa6");
  },

  // Camión de reparto.
  accesspack(c) {
    c.rect(2, 38, 38, 30, "#f4b23c");
    c.rect(2, 38, 38, 3, "#ffd98a");
    c.rect(2, 64, 38, 4, "#c57f1f");
    c.rect(41, 46, 19, 22, "#e2364f");
    c.rect(41, 46, 19, 2, "#ff8a80");
    c.rect(48, 50, 10, 9, "#bfe6e6");
    c.rect(58, 62, 3, 3, "#fff0b8");
    const box = new PixelCanvas(14, 13);
    box.rect(0, 0, 14, 13, "#b0703a");
    box.rect(0, 0, 14, 3, "#d8965a");
    box.rect(6, 0, 2, 7, "#f1e3cf");
    c.drawOutlined(box, "#8a5a1c", 14, 46);
    for (const x of [12, 48]) {
      c.disc(x, 69, 6, INK);
      c.disc(x, 69, 3, "#8d8fa6");
      c.disc(x, 69, 1, INK);
    }
  },

  // Faro.
  biomarine(c) {
    for (let y = 30; y < 72; y++) {
      const half = 7 + Math.floor((y - 30) / 9);
      const stripe = Math.floor((y - 30) / 8) % 2;
      c.rect(32 - half, y, half * 2, 1, stripe ? "#e2364f" : "#fff1d2");
      c.rect(32 + half - 3, y, 3, 1, stripe ? "#a8203c" : "#e0c6ae");
    }
    c.rect(22, 27, 20, 3, "#5d5f78");
    c.rect(26, 17, 12, 10, "#ffd27a");
    c.rect(31, 17, 2, 10, "#fff8dc");
    c.rect(24, 14, 16, 3, "#a8203c");
    c.rect(27, 11, 10, 3, "#e2364f");
    c.rect(31, 7, 2, 4, "#8d8fa6");
    c.rect(29, 62, 6, 10, "#5a2a1a");
    for (let i = 0; i < 6; i++) {
      c.rect(6 + i * 9, 71 - (i % 2), 9, 5, "#2b7488");
      c.rect(7 + i * 9, 70 - (i % 2), 5, 1, "#bfe6e6");
    }
  },

  // Despacho con columnas.
  ferrer(c) {
    const stone = "#d9c2dc";
    for (let i = 0; i < 14; i++) c.rect(32 - 3 - i * 2, 24 + i, 6 + i * 4, 1, stone);
    c.disc(32, 33, 3, "#6b3a8c");
    c.rect(2, 38, 60, 5, "#f0def0");
    c.rect(6, 43, 52, 26, "#452260");
    for (const x of [7, 19, 39, 51]) {
      c.rect(x, 43, 7, 26, stone);
      c.rect(x + 1, 43, 2, 26, "#f7ecf7");
      c.rect(x + 5, 43, 2, 26, "#a98cb4");
    }
    c.rect(28, 50, 9, 19, "#f4b23c");
    c.rect(32, 50, 1, 19, "#c57f1f");
    c.rect(4, 69, 56, 3, "#f0def0");
    c.rect(1, 72, 62, 4, stone);
  },

  // Torre de oficinas: la meta de hoy.
  salinas(c) {
    c.rect(14, 18, 36, 58, "#7d163a");
    c.rect(14, 18, 8, 58, "#a3264e");
    c.rect(18, 13, 28, 5, "#a3264e");
    c.rect(6, 48, 52, 28, "#5e102d");
    c.rect(6, 48, 52, 2, "#a3264e");
    for (let y = 21; y < 62; y += 5)
      for (let x = 17; x < 48; x += 5) c.rect(x, y, 3, 3, (x * 3 + y * 7) % 11 < 8 ? LIT : "#4a0f2a");
    for (let y = 53; y < 66; y += 5) for (const x of [9, 53]) c.rect(x, y, 3, 3, LIT);
    c.rect(24, 64, 16, 12, "#fff1d2");
    c.rect(26, 66, 5, 10, "#4fb3bf");
    c.rect(33, 66, 5, 10, "#4fb3bf");
    c.rect(31, 1, 2, 12, "#f1e3cf");
    c.rect(33, 1, 13, 8, "#f4b23c");
    c.rect(33, 1, 13, 2, "#fff0b8");
  },
};

/** Todos los lugares en fila, en el orden en que los recorre la trayectoria. */
export const LANDMARK_ORDER = Object.keys(drawings);

export function landmarks() {
  const sheet = new PixelCanvas(W * LANDMARK_ORDER.length, H);
  LANDMARK_ORDER.forEach((name, i) => {
    const c = new PixelCanvas(W, H);
    drawings[name](c);
    sheet.drawOutlined(c, INK, i * W, 0);
  });
  return sheet;
}
