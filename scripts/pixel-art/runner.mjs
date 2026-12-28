// Oscar en movimiento: esqueleto simple con la guitarra al frente, dibujado cuadro por cuadro.
// Mira a la derecha. Las piernas se resuelven con cinemática inversa para que los pies no patinen.
import { PixelCanvas } from "./canvas.mjs";

export const FRAME = { width: 42, height: 40 };

const INK = "#1c0a14";
const HIP_X = 15;
const HIP_Y = 26;
const FLOOR = FRAME.height - 1;

const COLORS = {
  skin: "#eab083",
  skinShade: "#c07c55",
  jacket: "#5f7fc4",
  jacketLight: "#93b0e6",
  jacketShade: "#41599a",
  cuff: "#c3d3f2",
  tattoo: "#2f6f63",
  pants: "#5b5284",
  pantsLight: "#766ca3",
  pantsFar: "#3b3460",
  boot: "#b0603a",
  bootFar: "#74402a",
  wood: "#ee9440",
  woodLight: "#ffbe6e",
  binding: "#ffe6bd",
  hole: "#3a1412",
  neck: "#4a211b",
  fret: "#f1e3cf",
  headstock: "#c9602f",
};

const HEAD = [
  "....KKKKKKK....",
  "..KKHHHhhhHKK..",
  ".KHHHhhhhHHHHK.",
  "KHHHHhHHHHHHHHK",
  "KHHHHHHHHHHHHK.",
  "KHHHHSSSSSSSSK.",
  "KHHSHSSSSSSSSSK",
  "KHsSGGGGSGGGGSK",
  ".KSSGgGGGGgGGSK",
  ".KsSGGGGSGGGGSK",
  "..KsSGGSSSGGSK.",
  "...KsSSSSsSSSK.",
  "...KKsSSSrrSK..",
  ".....KKsSSKK...",
];
const HEAD_PALETTE = { K: INK, H: "#2b1a24", h: "#6b4a5c", S: COLORS.skin, s: COLORS.skinShade, G: "#120810", g: "#8fe0d6", r: "#a8503f" };

const layer = () => new PixelCanvas(FRAME.width, FRAME.height);

/** Pinta los pixeles cuyo centro cae a menos de `radius` del segmento a-b. */
function limb(canvas, a, b, radius, color, light) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length2 = dx * dx + dy * dy || 1;
  for (let y = 0; y < FRAME.height; y++)
    for (let x = 0; x < FRAME.width; x++) {
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / length2));
      const ox = x - (a[0] + dx * t);
      const oy = y - (a[1] + dy * t);
      if (ox * ox + oy * oy > radius * radius) continue;
      canvas.set(x, y, light && ox > radius * 0.35 ? light : color);
    }
}

/** Articulación intermedia de dos segmentos iguales; `bend` decide hacia qué lado dobla. */
function joint(from, to, length, bend) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.min(Math.hypot(dx, dy), length * 2 - 0.01);
  const height = Math.sqrt(length * length - (distance / 2) ** 2);
  const angle = Math.atan2(dy, dx);
  return [
    from[0] + (Math.cos(angle) * distance) / 2 + Math.sin(angle) * height * bend,
    from[1] + (Math.sin(angle) * distance) / 2 - Math.cos(angle) * height * bend,
  ];
}

/** `foot`: x respecto a la cadera, altura sobre el suelo e inclinación (1 punta arriba, -1 talón arriba). */
function leg(target, hip, foot, far) {
  const c = layer();
  const x = HIP_X + foot.x;
  const base = FLOOR - 1 - foot.lift;
  const heel = [x - 1.6, base - (foot.pitch < 0 ? 2.4 : 0)];
  const toe = [x + 2.4, base - (foot.pitch > 0 ? 1.8 : 0)];
  const ankle = [heel[0] + 0.4, heel[1] - 1.8];
  const knee = joint(hip, ankle, 5.5, 1);
  const cloth = far ? COLORS.pantsFar : COLORS.pants;
  limb(c, hip, knee, 1.9, cloth, far ? undefined : COLORS.pantsLight);
  limb(c, knee, ankle, 1.6, cloth, far ? undefined : COLORS.pantsLight);
  limb(c, ankle, heel, 1.4, far ? COLORS.bootFar : COLORS.boot);
  limb(c, heel, toe, 1.1, far ? COLORS.bootFar : COLORS.boot);
  target.drawOutlined(c, INK);
}

const GUITAR_ANGLE = -0.42;

/** Punto de la guitarra: `u` corre del cuerpo hacia el clavijero y `v` cruza las cuerdas. */
const onGuitar = (origin, u, v) => [
  origin[0] + Math.cos(GUITAR_ANGLE) * u - Math.sin(GUITAR_ANGLE) * v,
  origin[1] + Math.sin(GUITAR_ANGLE) * u + Math.cos(GUITAR_ANGLE) * v,
];

function guitar(target, origin) {
  const c = layer();
  for (let y = 0; y < FRAME.height; y++)
    for (let x = 0; x < FRAME.width; x++) {
      const dx = x - origin[0];
      const dy = y - origin[1];
      const u = dx * Math.cos(GUITAR_ANGLE) + dy * Math.sin(GUITAR_ANGLE);
      const v = -dx * Math.sin(GUITAR_ANGLE) + dy * Math.cos(GUITAR_ANGLE);
      const body = Math.min(Math.hypot(u, v) - 5.7, Math.hypot(u - 7.4, v) - 4.3);
      if (u > 20.5 && u < 25 && Math.abs(v) < 1.9) c.set(x, y, COLORS.headstock);
      else if (u > 6.5 && u <= 20.5 && Math.abs(v) < 1.05) c.set(x, y, Math.round(u) % 3 === 0 ? COLORS.fret : COLORS.neck);
      else if (body <= 0) {
        const hole = Math.hypot(u - 5.4, v);
        c.set(x, y, hole < 1.8 ? COLORS.hole : hole < 2.7 || body > -0.8 ? COLORS.binding : v < -1.4 ? COLORS.woodLight : COLORS.wood);
      }
    }
  target.drawOutlined(c, INK);
}

/**
 * Un cuadro completo. `bob` baja el cuerpo, `lean` lo inclina al frente
 * y `strum` mueve la mano derecha a través de las cuerdas (-1 a 1).
 */
function pose({ near, far, bob = 0, headBob = bob, lean = 0, strum = 0 }) {
  const c = layer();
  const hip = [HIP_X, HIP_Y + bob];
  const chest = [HIP_X + lean, HIP_Y - 9 + bob];
  const body = [HIP_X + 0.5 + lean * 0.6, HIP_Y - 2.4 + bob];

  leg(c, [hip[0] + 0.8, hip[1]], far, true);

  // Brazo izquierdo: sostiene el mástil.
  const fretHand = onGuitar(body, 15.5, 1);
  const farArm = layer();
  const farShoulder = [chest[0] + 3.5, chest[1] + 1];
  const farElbow = joint(farShoulder, fretHand, 5.6, -1);
  limb(farArm, farShoulder, farElbow, 1.6, COLORS.jacketShade);
  limb(farArm, farElbow, fretHand, 1.3, COLORS.skinShade);
  c.drawOutlined(farArm, INK);

  leg(c, [hip[0] - 0.8, hip[1]], near, false);

  const torso = layer();
  limb(torso, [chest[0] - 0.5, chest[1] + 1], [hip[0], hip[1] - 1], 3.7, COLORS.jacket);
  limb(torso, [chest[0] - 3, chest[1] + 1], [hip[0] - 3, hip[1] - 1], 1.2, COLORS.jacketShade);
  limb(torso, [chest[0] + 1, chest[1] - 1], [chest[0] + 3, chest[1] + 2], 0.8, COLORS.jacketLight);
  c.drawOutlined(torso, INK);

  guitar(c, body);

  // Dedos de la mano izquierda, por delante del mástil.
  limb(c, onGuitar(body, 14.6, -0.6), onGuitar(body, 16.4, -0.6), 0.8, COLORS.skin);

  // Brazo derecho: rasguea sobre la boca de la guitarra.
  const hand = onGuitar(body, 1.6, strum * 1.8 - 0.6);
  const arm = layer();
  const shoulder = [chest[0] - 3, chest[1] + 1.4];
  const elbow = joint(shoulder, hand, 4.8, -1);
  const cuff = [elbow[0] + (hand[0] - elbow[0]) * 0.2, elbow[1] + (hand[1] - elbow[1]) * 0.2];
  limb(arm, elbow, hand, 1.3, COLORS.skin);
  const wrist = [elbow[0] + (hand[0] - elbow[0]) * 0.55, elbow[1] + (hand[1] - elbow[1]) * 0.55];
  limb(arm, wrist, wrist, 1.2, COLORS.tattoo);
  limb(arm, shoulder, elbow, 1.6, COLORS.jacket);
  limb(arm, cuff, cuff, 1.2, COLORS.cuff);
  c.drawOutlined(arm, INK);

  c.grid(HEAD, HEAD_PALETTE, Math.round(chest[0] - 6.5 + lean * 0.6), Math.round(HIP_Y - 9 + headBob - 12.4));
  return c;
}

const feet = (rows) => rows.map(([x, lift, pitch]) => ({ x, lift, pitch }));

/** Ciclo de una pierna; la otra lo repite medio ciclo después. */
function cycle(steps, { bob, lean, strums }) {
  return steps.map((near, i) => {
    const half = steps.length / 2;
    return pose({
      near,
      far: steps[(i + half) % steps.length],
      bob: bob[i % half],
      // La cabeza sigue al cuerpo un cuadro después: le da peso.
      headBob: bob[(i + half - 1) % half],
      lean,
      strum: strums[i],
    });
  });
}

// Con el pie apoyado, cada cuadro lo mueve justo lo que avanza el cuerpo (ver WALK_STEP y RUN_STEP).
const WALK = feet([
  [6, 0, 1], [3, 0, 0], [0, 0, 0], [-3, 0, 0], [-6, 0, -1], [-5, 3, -1], [0, 3, 0], [5, 1.4, 1],
]);
const RUN = feet([
  [5, 0, 0], [0, 0, 0], [-5, 0, -1], [-8, 3.4, -1], [-6, 6, -1], [0, 5.4, 0], [6, 4, 1], [8, 1.6, 1],
]);
const STAND = { near: { x: -2.4, lift: 0, pitch: 0 }, far: { x: 3, lift: 0, pitch: 0 } };

export const animations = {
  // Quieto, toca la guitarra y lleva el ritmo con el pie.
  idle: [
    pose({ ...STAND, strum: -1 }),
    pose({ ...STAND, strum: 0.4, headBob: 0.6, far: { ...STAND.far, pitch: 1 } }),
    pose({ ...STAND, strum: 1, bob: 0.6, headBob: 1 }),
    pose({ ...STAND, strum: 0, headBob: 0.6 }),
  ],
  walk: cycle(WALK, { bob: [0, 1, 0, -1], lean: 0, strums: [-1, -0.4, 0.4, 1, 1, 0.4, -0.4, -1] }),
  run: cycle(RUN, { bob: [1, 1, 0, -1], lean: 1.6, strums: [-1, 0, 1, 0, -1, 0, 1, 0] }),
  jump: [
    pose({ near: { x: 5, lift: 5.5, pitch: 0 }, far: { x: -5, lift: 2.5, pitch: -1 }, bob: -1, lean: 1, strum: -1 }),
    pose({ near: { x: -4, lift: 3.4, pitch: -1 }, far: { x: 5, lift: 2, pitch: 1 }, bob: -1, headBob: -2, lean: 0.6, strum: 1 }),
  ],
};
