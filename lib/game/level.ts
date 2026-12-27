/**
 * Nivel del minijuego. Unidades: pixeles del lienzo de baja resolución.
 * `y` se mide hacia arriba desde el suelo.
 */
export interface Checkpoint {
  x: number;
  label: string;
  company: string;
  role: string;
}

export const LEVEL_END = 2230;

export const gaps = [
  { from: 470, to: 496 },
  { from: 820, to: 847 },
  { from: 1150, to: 1176 },
  { from: 1540, to: 1567 },
  { from: 1890, to: 1916 },
];

export const platforms = [
  { x: 296, y: 28, w: 48 },
  { x: 610, y: 28, w: 40 },
  { x: 668, y: 54, w: 40 },
  { x: 990, y: 28, w: 56 },
  { x: 1236, y: 28, w: 40 },
  { x: 1296, y: 54, w: 48 },
  { x: 1670, y: 28, w: 56 },
  { x: 1980, y: 28, w: 48 },
];

const row = (x: number, y: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({ x: x + i * 15, y }));

export const coins = [
  ...row(250, 8, 2),
  ...row(304, 38, 3),
  { x: 483, y: 42 },
  ...row(616, 38, 2),
  ...row(674, 64, 2),
  { x: 833, y: 42 },
  ...row(996, 38, 3),
  { x: 1163, y: 42 },
  ...row(1302, 64, 3),
  { x: 1553, y: 42 },
  ...row(1676, 38, 3),
  { x: 1903, y: 42 },
  ...row(1986, 38, 3),
  ...row(2130, 8, 4),
];

export const bugs = [
  { from: 370, to: 450 },
  { from: 720, to: 800 },
  { from: 1056, to: 1132 },
  { from: 1420, to: 1520 },
  { from: 1750, to: 1870 },
  { from: 2040, to: 2110 },
];

export const checkpoints: Checkpoint[] = [
  { x: 190, label: "2022", company: "AfterLife Game Studios", role: "Gameplay programmer" },
  { x: 556, label: "2023", company: "Asofarma", role: "Desarrollador Python" },
  { x: 920, label: "2024", company: "AccessPack", role: "Desarrollador de IA" },
  { x: 1380, label: "2024", company: "Biomarine CDMX", role: "Desarrollador Python" },
  { x: 1630, label: "2025", company: "Ferrer y Asociados", role: "Desarrollador fullstack" },
  { x: 2200, label: "HOY", company: "Grupo Salinas", role: "Desarrollador frontend" },
];
