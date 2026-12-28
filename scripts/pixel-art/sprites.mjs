import { PixelCanvas } from "./canvas.mjs";

// Sprites chicos y paleta. Dibujados a mano: cada letra es un pixel y "." es transparente.

export const PALETTE = {
  K: "#1c0a14", // contorno
  H: "#2b1a24", // cabello
  h: "#553746",
  S: "#e0a277", // piel
  s: "#b9744f",
  G: "#120810", // lentes
  g: "#8fd6cf",
  D: "#4a62a0", // mezclilla
  d: "#31437a",
  l: "#7f98cf",
  P: "#352d4a", // pantalón
  p: "#4c4168",
  B: "#7d3e29", // botas
  b: "#54281a",
  W: "#c9632f", // guitarra
  w: "#8f3f1e",
  y: "#ee9a52",
  N: "#5a2a1a",
  T: "#2f6f63", // tatuaje
  C: "#f1e3cf", // hueso / tela clara
  c: "#c9b49c",
  Y: "#f4b23c", // oro
  o: "#fff0b8",
  O: "#c57f1f",
  r: "#e2364f", // rojo
  R: "#8f1733",
  E: "#58c08a", // verde
  e: "#2c7f62",
  A: "#4fb3bf", // agua / vidrio
  a: "#2b7488",
  M: "#8d8fa6", // metal
  m: "#5d5f78",
  V: "#6b3a8c", // morado
  v: "#452260",
  U: "#a368c4",
};

/** Moneda con una voluta, el signo de la palabra en los códices. */
export const coin = {
  width: 11,
  height: 11,
  frames: [
    ["...OOOOO...", ".OOYYYYYOO.", ".OYYYYYYYO.", "OoYKKKKKYYO", "OoYKYYYKYYO", "OYYKYKYKYYO", "OYYKYKKKYYO", "OYYKYYYYYYO", ".OYKKKKKYO.", ".OOYYYYYOO.", "...OOOOO..."],
    ["....OOO....", "...OoYYO...", "..OoYYYYO..", "..OoKKKYO..", "..OYKYKYO..", "..OYKYKYO..", "..OYKYKYO..", "..OYKYYYO..", "..OYKKKYO..", "...OYYYO...", "....OOO...."],
    [".....O.....", "....OoO....", "....OoO....", "....OYO....", "....OYO....", "....OYO....", "....OYO....", "....OYO....", "....OYO....", "....OYO....", ".....O....."],
  ],
};

/** Letrero de cada etapa del juego. */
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
