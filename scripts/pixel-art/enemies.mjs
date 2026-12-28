// Criaturas del minijuego: un venado, un zanate y un diablito. Dos cuadros al andar y uno aplastado.
import { PixelCanvas } from "./canvas.mjs";

export const ENEMY = { width: 24, height: 24 };

const COLORS = {
  K: "#140a14", // sombra
  R: "#e2364f",
  r: "#8f1733",
  W: "#fffaf2",
  Y: "#f4b23c",
  O: "#ff8a5c", // orilla: separa a la criatura del fondo
};

const VENADO = [
  "..R....R........R....R..",
  "...K.R.K........K.R.K...",
  "R..KK.K..........K.KK..R",
  ".KKKKK............KKKKK.",
  "....KKK..KKKKKK..KKK....",
  "......KKKKKKKKKKKK......",
  "......KKKKKKKKKKKK......",
  ".....KKWWWKKKKWWWKK.....",
  ".....KWKKKWKKWKKKWK.....",
  ".....KWKYKWKKWKYKWK.....",
  ".....KWKKKWKKWKKKWK.....",
  ".....KKWWWKKKKWWWKK.....",
  "......KKKKKRRKKKKK......",
  "......RKKKKKKKKKKR......",
  ".....RRRRKKKKKKRRRR.....",
  "....RRRRRRRRRRRRRRRR....",
  "....RRRRWWWWWWWWRRRR....",
  "...RRRRRRWWWWWWRRRRRR...",
  "...rRRRRRRWWWWRRRRRRr...",
  "...r.RrRRRRWWRRRRrR.r...",
];
const VENADO_LEGS = [
  ["......KK......KK........", "......WW......KK........", "......KK......WW........", ".....KKK.....KKK........"],
  [".......KK....KK.........", ".......KK....WW.........", ".......WW....KK.........", "......KKK...KKK........."],
];

const ZANATE = [
  "...........K............",
  "..........KK...K........",
  "..........KKK.KK.K......",
  ".........KKKKKKKKK......",
  ".......KKKRRRRKKKKK.....",
  "......KKKKKKKRRKKKKK....",
  ".KK...KKWWWWKKKKKKKK....",
  "KKKKKKKWWKKWWKKKKKKK....",
  ".WKWKKKWKYYKWKKKKKKK....",
  "...W.WKWKYYKWKKKKKKK....",
  "......KWWKKWWKKKKKKK....",
  "...W.WKKWWWWKKKKKKK.....",
  ".WKWKKKKKKKKKKKKKKK...K.",
  "KKKKKKKRKKKKKKKKRRR..KK.",
  ".KK...RRRRRRRRRRRRRRKKK.",
  ".....RRWRRWRRWRRWRRRKK..",
  ".....RRRRRRRRRRRRRRRK...",
  "......RrRRrRRrRRrRRK....",
  "......r.Rr.Rr.Rr.R......",
  "........KKKKKKKK........",
];
const ZANATE_LEGS = [
  [".........K....K.........", ".........W....K.........", ".........K....W.........", ".......KKK..KKK........."],
  ["..........K..K..........", "..........K..W..........", "..........W..K..........", "........KKKKKK.........."],
];

const DIABLITO = [
  "..R..................R..",
  "..RK................KR..",
  "...KK..............KK...",
  "...KKK....KKKK....KKK...",
  "....KKKKKKKKKKKKKKKK....",
  ".....KKKKRKKKKRKKKK.....",
  ".....KKKKKRKKRKKKKK.....",
  "....KKYYYYKKKKYYYYKK....",
  "....KKYKKYKKKKYKKYKK....",
  "....KKYYYYKKKKYYYYKK....",
  "....KKKKKKKRRKKKKKKK....",
  "....KRRRRRRRRRRRRRRK....",
  "....KRWKWKWKKWKWKWRK....",
  "....KRKWKWKWWKWKWKRK....",
  ".....KRRRRRRRRRRRRK.....",
  ".R....KKKKKKKKKKKK......",
  "RRR...rKKRRRRRRKKr......",
  ".KK..KKKKKRRRRKKKKK.....",
  "..KKKKKWKKKRRKKKWKK.....",
  "...KKKWWKKKKKKKKWWK.....",
];
const DIABLITO_LEGS = [
  ["......KKK....KKK........", "......KK......KK........", "......KK......KK........", ".....KKK.....KKK........"],
  [".......KKK..KKK.........", ".......KK....KK.........", ".......KK....KK.........", "......KKK...KKK........."],
];

const frame = (rows, dy = 0) => {
  const c = new PixelCanvas(ENEMY.width, ENEMY.height);
  c.grid(rows, COLORS, 0, dy);
  return c;
};

/** Aplastado: la misma criatura comprimida contra el suelo. */
const squash = (source) => {
  const c = new PixelCanvas(ENEMY.width, ENEMY.height);
  const height = 7;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < ENEMY.width; x++) {
      const color = source.pixels[Math.floor((y / height) * ENEMY.height) * ENEMY.width + x];
      if (color) c.set(x, ENEMY.height - height + y, color);
    }
  return c;
};

const creature = (body, legs) => {
  const walk = legs.map((rows, i) => {
    const c = frame(body, 0);
    c.grid(rows, COLORS, 0, body.length);
    return { c, i };
  });
  return [...walk.map(({ c }) => c), squash(walk[0].c)];
};

/** Orden de las criaturas en la hoja: una fila por cada una. */
export const ENEMIES = ["venado", "zanate", "diablito"];
const sprites = { venado: creature(VENADO, VENADO_LEGS), zanate: creature(ZANATE, ZANATE_LEGS), diablito: creature(DIABLITO, DIABLITO_LEGS) };

export function enemies() {
  const w = ENEMY.width + 2;
  const h = ENEMY.height + 2;
  const sheet = new PixelCanvas(w * 3, h * ENEMIES.length);
  ENEMIES.forEach((name, row) =>
    sprites[name].forEach((sprite, i) => {
      const cell = new PixelCanvas(w, h);
      cell.drawOutlined(sprite, COLORS.O, 1, 1);
      sheet.draw(cell, i * w, row * h);
    }),
  );
  return sheet;
}
