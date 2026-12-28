// Lienzo de pixeles mínimo y codificador PNG, sin dependencias externas.
import { deflateSync } from "node:zlib";

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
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

  /** Pinta los pixeles de una zona que cumplan la condición; sirve para curvas y siluetas. */
  fill(x, y, w, h, inside, color) {
    for (let j = Math.floor(y); j < y + h; j++)
      for (let i = Math.floor(x); i < x + w; i++) if (inside(i, j)) this.set(i, j, typeof color === "function" ? color(i, j) : color);
  }

  ellipse(cx, cy, rx, ry, color) {
    this.fill(cx - rx - 1, cy - ry - 1, rx * 2 + 3, ry * 2 + 3, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, color);
  }

  polygon(points, color) {
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const inside = (px, py) => {
      let hit = false;
      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];
        if (y1 > py !== y2 > py && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) hit = !hit;
      });
      return hit;
    };
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    this.fill(left, top, Math.max(...xs) - left + 1, Math.max(...ys) - top + 1, (x, y) => inside(x + 0.01, y + 0.01), color);
  }

  /** Trazo de grosor variable: une círculos [x, y, radio] por el camino. */
  brush(points, color) {
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0, r0] = points[i];
      const [x1, y1, r1] = points[i + 1];
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const r = r0 + (r1 - r0) * t;
        this.ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, color);
      }
    }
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

  /** PNG con paleta: un byte por pixel, así cada hoja pesa muy poco. */
  toPng(scale = 1) {
    const w = this.width * scale;
    const h = this.height * scale;
    const colors = [null, ...new Set(this.pixels.filter(Boolean))];
    if (colors.length > 256) throw new Error("Demasiados colores para un PNG con paleta");
    const indexOf = new Map(colors.map((color, i) => [color, i]));
    const raw = Buffer.alloc((w + 1) * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        raw[y * (w + 1) + 1 + x] = indexOf.get(this.pixels[Math.floor(y / scale) * this.width + Math.floor(x / scale)]);
    const header = Buffer.alloc(13);
    header.writeUInt32BE(w, 0);
    header.writeUInt32BE(h, 4);
    header.set([8, 3, 0, 0, 0], 8);
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", header),
      chunk("PLTE", Buffer.from(colors.flatMap((color) => hexToRgb(color ?? "#000000")))),
      chunk("tRNS", Buffer.from([0])), // la primera entrada es la transparente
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
