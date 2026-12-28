// Lienzo de pixeles mínimo y codificador PNG, sin dependencias externas.
import { deflateSync } from "node:zlib";

const hexToRgba = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
};

// Matriz de Bayer 4x4: decide qué pixeles cambian de color en un degradado tramado.
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export class PixelCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.pixels = new Array(width * height).fill(null);
  }

  set(x, y, color) {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px < 0 || py < 0 || px >= this.width || py >= this.height) return;
    this.pixels[py * this.width + px] = color;
  }

  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, color);
  }

  disc(cx, cy, r, color) {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, color);
  }

  /** Degradado vertical tramado entre los colores dados, de arriba hacia abajo. */
  dither(x, y, w, h, colors) {
    const steps = colors.length - 1;
    for (let j = 0; j < h; j++) {
      const t = (j / Math.max(1, h - 1)) * steps;
      const index = Math.min(steps - 1, Math.floor(t));
      const fraction = t - index;
      for (let i = 0; i < w; i++) {
        const threshold = (BAYER[j % 4][i % 4] + 0.5) / 16;
        this.set(x + i, y + j, fraction > threshold ? colors[index + 1] : colors[index]);
      }
    }
  }

  /** Dibuja una cuadrícula de texto; "." es transparente. */
  grid(rows, palette, x = 0, y = 0, flip = false) {
    rows.forEach((row, j) => {
      [...row].forEach((char, i) => {
        if (char === "." || char === " ") return;
        const color = palette[char];
        if (!color) throw new Error(`Color sin definir para "${char}"`);
        this.set(x + (flip ? row.length - 1 - i : i), y + j, color);
      });
    });
  }

  draw(other, x = 0, y = 0) {
    for (let j = 0; j < other.height; j++)
      for (let i = 0; i < other.width; i++) {
        const color = other.pixels[j * other.width + i];
        if (color) this.set(x + i, y + j, color);
      }
  }

  /** Compone otra capa con contorno, para que no se funda con lo que tiene detrás. */
  drawOutlined(other, ink, x = 0, y = 0) {
    const filled = (i, j) => i >= 0 && j >= 0 && i < other.width && j < other.height && other.pixels[j * other.width + i];
    for (let j = -1; j <= other.height; j++)
      for (let i = -1; i <= other.width; i++)
        if (!filled(i, j) && (filled(i - 1, j) || filled(i + 1, j) || filled(i, j - 1) || filled(i, j + 1))) this.set(x + i, y + j, ink);
    this.draw(other, x, y);
  }

  toPng(scale = 1) {
    const w = this.width * scale;
    const h = this.height * scale;
    const raw = Buffer.alloc((w * 4 + 1) * h);
    for (let y = 0; y < h; y++) {
      const rowStart = y * (w * 4 + 1);
      for (let x = 0; x < w; x++) {
        const color = this.pixels[Math.floor(y / scale) * this.width + Math.floor(x / scale)];
        if (color) raw.set(hexToRgba(color), rowStart + 1 + x * 4);
      }
    }
    const header = Buffer.alloc(13);
    header.writeUInt32BE(w, 0);
    header.writeUInt32BE(h, 4);
    header.set([8, 6, 0, 0, 0], 8);
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", header),
      chunk("IDAT", deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]);
  }

  /** SVG con los pixeles de cada fila agrupados en rectángulos. */
  toSvg() {
    const rects = [];
    for (let y = 0; y < this.height; y++) {
      let x = 0;
      while (x < this.width) {
        const color = this.pixels[y * this.width + x];
        let run = 1;
        while (x + run < this.width && this.pixels[y * this.width + x + run] === color) run++;
        if (color) rects.push(`<path fill="${color}" d="M${x} ${y}h${run}v1h-${run}z"/>`);
        x += run;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}" shape-rendering="crispEdges">${rects.join("")}</svg>\n`;
  }
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  let crc = 0xffffffff;
  for (const byte of body) crc = CRC_TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  out.set(body, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}
