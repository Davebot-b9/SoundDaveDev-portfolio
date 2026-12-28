// El personaje: una sombra con cabeza de humo de copal y sarape. Se dibuja por cuadros con siluetas simples.
import { PixelCanvas } from "./canvas.mjs";

export const FRAME = { width: 44, height: 46 };
/** Columna del cuadro donde está la cadera; `renderer.ts` y `globals.css` usan la misma. */
export const CENTER = 25;

const FLOOR = FRAME.height - 2;
export const SHADOW = "#140a14";
const RIM = "#f6ded7";
const EYE = "#fffaf2";
/** Franjas del sarape, del cuello hacia la orilla. */
const SARAPE = ["#b31b38", "#b31b38", "#b31b38", "#f4b23c", "#7d163a", "#7d163a", "#2f9c95", "#f6ded7", "#d7266b", "#d7266b", "#f4b23c", "#b31b38", "#b31b38", "#7d163a"];

const layer = () => new PixelCanvas(FRAME.width, FRAME.height);

function leg(c, hip, { x, lift, pitch }) {
  const foot = [CENTER + x, FLOOR - 1 - lift];
  c.brush([[hip, FLOOR - 7, 2.2], [(hip + foot[0]) / 2 + 0.6, (FLOOR - 7 + foot[1]) / 2, 2], [foot[0], foot[1], 1.7]], SHADOW);
  // El pie apunta hacia delante; al despegar baja la punta.
  c.ellipse(foot[0] + 1.2, foot[1] + 0.4 + (pitch < 0 ? 0.5 : 0) - (pitch > 0 ? 0.6 : 0), 2.6, 1.5, SHADOW);
}

/** Tela que cuelga del cuello: `drag` va de 0 (quieta) a 1 (al vuelo) y `phase` mueve la onda. */
function sarape(c, neck, { drag, phase, length }) {
  const angle = Math.PI * (0.53 + drag * 0.42);
  for (let u = 0; u <= length; u += 0.4) {
    const t = u / length;
    const wave = Math.sin(t * 4.2 - phase) * t * (0.8 + drag * 2.2);
    const cx = neck[0] + Math.cos(angle) * u - Math.sin(angle) * wave;
    const cy = neck[1] + Math.sin(angle) * u + Math.cos(angle) * wave;
    const half = 4 + t * (4.6 - drag * 1.4);
    for (let v = -half; v <= half; v += 0.4) {
      // La orilla baja en curva, como una tela con peso.
      const sag = (v / half) ** 2 * t * -1.4;
      c.set(cx - Math.sin(angle) * v + Math.cos(angle) * sag, cy + Math.cos(angle) * v + Math.sin(angle) * sag, SARAPE[Math.min(SARAPE.length - 1, Math.floor(u))]);
    }
  }
}

/** Humo de la cabeza: termina en voluta, como la palabra en los códices. */
function smoke(c, [x, y], { drag, phase }) {
  const sway = Math.sin(phase) * (1 - drag * 0.4);
  const lerp = (still, flying) => still + (flying - still) * drag;
  const path = [
    [x + lerp(-1, -3), y - 5, 4.6],
    [x + lerp(-3, -7) + sway * 0.4, y + lerp(-10, -8), 2.7],
    [x + lerp(-3.4, -11) + sway, y + lerp(-14, -11), 2.1],
    [x + lerp(-0.6, -14.4) + sway * 1.5, y + lerp(-18, -14), 2.5],
    [x + lerp(3.4, -13) + sway * 1.8, y + lerp(-17, -17.4), 2.2],
  ];
  c.brush(path, SHADOW);
  // Gota que se desprende del humo.
  c.ellipse(x + lerp(-9, -20) + sway * 1.6, y + lerp(-17, -13) - Math.cos(phase) * 1.4, 1.2, 1.2, SHADOW);
}

const NEAR_EYE = [".OO.", "OOOO", "OOOO", "OOOO", "OOOO", ".OO."];
const FAR_EYE = [".O.", "OOO", "OOO", "OOO", ".O."];

function eyes(c, [x, y], { look = 0, blink = false }) {
  if (blink) {
    c.rect(Math.round(x - 1), Math.round(y + 1), 4, 1, EYE);
    c.rect(Math.round(x + 5), Math.round(y + 1), 3, 1, EYE);
    return;
  }
  c.grid(NEAR_EYE, { O: EYE }, Math.round(x - 1 + look), Math.round(y - 2.6));
  c.grid(FAR_EYE, { O: EYE }, Math.round(x + 5 + look), Math.round(y - 2.2));
}

function pose({ near, far, bob = 0, lean = 0, drag = 0, phase = 0, length = 11, blink = false, look = 0 }) {
  const c = layer();
  const head = [CENTER + 1 + lean, FLOOR - 20 + bob];
  const neck = [CENTER - 0.5 + lean * 0.7, FLOOR - 14.5 + bob];

  leg(c, CENTER + 1.6, far);
  c.brush([[neck[0], neck[1], 3.4], [CENTER, FLOOR - 8, 4.2]], SHADOW);
  leg(c, CENTER - 1.6, near);
  sarape(c, neck, { drag, phase, length });
  c.ellipse(head[0], head[1], 8.6, 7.4, SHADOW);
  smoke(c, head, { drag, phase });
  eyes(c, head, { look, blink });

  const out = layer();
  out.drawOutlined(c, RIM);
  return out;
}

const feet = (rows) => rows.map(([x, lift, pitch]) => ({ x, lift, pitch }));

/** Ciclo de una pierna; la otra lo repite medio ciclo después. */
const cycle = (steps, { bob, ...rest }) =>
  steps.map((near, i) =>
    pose({ near, far: steps[(i + steps.length / 2) % steps.length], bob: bob[i % bob.length], phase: (i / steps.length) * Math.PI * 2, ...rest }),
  );

// Con el pie apoyado, cada cuadro lo mueve justo lo que avanza el cuerpo (ver WALK_STEP y RUN_STEP en renderer.ts).
const WALK = feet([[5, 0, 1], [2, 0, 0], [-1, 0, 0], [-4, 0, -1], [-6, 1.6, -1], [-3, 3, -1], [1, 3, 0], [5, 1.4, 1]]);
const RUN = feet([[5, 0, 0], [0, 0, 0], [-5, 0, -1], [-8, 3, -1], [-6, 5, -1], [0, 5, 0], [6, 3.4, 1], [8, 1.4, 1]]);
const STAND = { near: { x: -2.6, lift: 0, pitch: 0 }, far: { x: 2.4, lift: 0, pitch: 0 } };

export const animations = {
  idle: [0, 1, 2, 3].map((i) => pose({ ...STAND, bob: [0, 0.5, 1, 0.5][i], phase: (i * Math.PI) / 2, blink: i === 3 })),
  walk: cycle(WALK, { bob: [0, 1, 0, -1], lean: 0.6, drag: 0.36, length: 12 }),
  run: cycle(RUN, { bob: [1, 1, 0, -1], lean: 2, drag: 0.86, length: 14 }),
  jump: [
    pose({ near: { x: 4, lift: 5, pitch: 0 }, far: { x: -4, lift: 2.4, pitch: -1 }, bob: -1, lean: 1.4, drag: 0.6, phase: 1, length: 13 }),
    pose({ near: { x: -4, lift: 3, pitch: -1 }, far: { x: 5, lift: 2, pitch: 1 }, bob: -1, lean: 0.8, drag: 1, phase: 3, length: 14 }),
  ],
};
