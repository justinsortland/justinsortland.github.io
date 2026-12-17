// Generates every static block on the campus as plain data. VoxelWorld draws each
// list as one instanced mesh, so detail here costs vertices rather than draw calls.

import { BUILDINGS, type BuildingConfig } from './campus';

type Vec3 = [number, number, number];

export interface Block {
  p: Vec3;
  s: Vec3;
  c: string;
  rotY?: number;
}

/** A soft disc lying flat on the ground: x, z, width, depth */
export interface Decal {
  x: number;
  z: number;
  w: number;
  d: number;
  c: string;
}

export interface CampusBlocks {
  /** Shaded by the scene lights */
  lit: Block[];
  /** Self-illuminated: windows, lamps, signage */
  glow: Block[];
  /** Additive pools of light on the ground */
  light: Decal[];
  /** Soft contact shadows */
  shade: Decal[];
}

const WINDOW_WARM = ['#ffcf87', '#ffc274', '#ffdca6', '#f2b266'];
const GLASS_DARK = '#2c3b57';
const STONE = '#8b93a6';
const STONE_LIGHT = '#a3aabb';
const STONE_DARK = '#6c7488';
const METAL = '#5c6679';

/** Deterministic noise, so the campus looks the same on every visit */
function rand(a: number, b = 0, c = 0): number {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function pick<T>(items: T[], r: number): T {
  return items[Math.min(items.length - 1, Math.floor(r * items.length))];
}

// ─── Buildings ────────────────────────────────────────────────────────────────

interface WindowStyle {
  /** Window width and height */
  size: [number, number];
  /** Distance between window centers */
  pitch: number;
  /** Share of windows that are lit */
  lit: number;
  colors?: string[];
  /** Lowest floor that gets windows on the front, where entrances and signs sit */
  frontFrom: number;
}

const WINDOWS: Record<BuildingConfig['variant'], WindowStyle> = {
  tower: { size: [0.44, 0.6], pitch: 0.8, lit: 0.74, frontFrom: 3 },
  gym: { size: [0.95, 0.42], pitch: 1.2, lit: 0.8, frontFrom: 3 },
  lab: { size: [0.34, 0.42], pitch: 0.72, lit: 0.62, frontFrom: 3 },
  office: { size: [1.3, 0.46], pitch: 1.45, lit: 0.7, frontFrom: 3 },
  library: { size: [0.5, 0.66], pitch: 1.1, lit: 0.82, frontFrom: 4 },
  workshop: { size: [0.7, 0.46], pitch: 1.15, lit: 0.65, frontFrom: 2 },
  portal: { size: [0.62, 0.66], pitch: 0.82, lit: 1, colors: ['#8fe6ee', '#a9edf2', '#7bdbe6'], frontFrom: 4 },
};

function addBuilding(b: BuildingConfig, seed: number, out: CampusBlocks) {
  const [bx, , bz] = b.position;
  const lit = (x: number, y: number, z: number, s: Vec3, c: string) =>
    out.lit.push({ p: [bx + x, y, bz + z], s, c });
  const glow = (x: number, y: number, z: number, s: Vec3, c: string) =>
    out.glow.push({ p: [bx + x, y, bz + z], s, c });

  const { width, depth, floorCount, variant, accentColor } = b;
  const isTower = variant === 'tower';
  const setback = isTower ? Math.floor(floorCount * 0.65) : floorCount;
  const style = WINDOWS[variant];

  // Plinth, then floor slabs separated by thin recessed joints
  lit(0, 0.08, 0, [width + 1, 0.16, depth + 1], STONE);
  for (let i = 0; i < floorCount; i++) {
    const k = i >= setback ? 0.7 : 1;
    const w = width * k;
    const d = depth * k;
    lit(0, i + 0.46, 0, [w, 0.9, d], i % 2 ? b.secondaryColor : b.primaryColor);
    lit(0, i + 0.96, 0, [w - 0.12, 0.1, d - 0.12], '#39455e');

    const [ww, wh] = style.size;
    const faces: [number, boolean][] = [[w, true], [d, false]];
    faces.forEach(([span, alongX], axis) => {
      const count = Math.max(1, Math.floor((span - 0.3) / style.pitch));
      for (const side of [1, -1]) {
        const isFront = alongX && side === 1;
        if (i < (isFront ? style.frontFrom : 1)) continue;
        for (let n = 0; n < count; n++) {
          const u = (n - (count - 1) / 2) * style.pitch;
          const r = rand(seed * 31 + i * 7 + n, axis * 2 + side, i);
          const isLit = r < style.lit;
          const at = (alongX ? d : w) / 2 * side;
          const x = alongX ? u : at;
          const z = alongX ? at : u;
          const size: Vec3 = alongX ? [ww, wh, 0.06] : [0.06, wh, ww];
          if (isLit) glow(x, i + 0.48, z, size, pick(style.colors ?? WINDOW_WARM, r / style.lit));
          else lit(x, i + 0.48, z, size, GLASS_DARK);
        }
      }
    });
  }

  // Roof slab with a thin identity-colored edge
  const rw = width * (isTower ? 0.7 : 1) + 0.4;
  const rd = depth * (isTower ? 0.7 : 1) + 0.4;
  lit(0, floorCount + 0.1, 0, [rw, 0.2, rd], STONE_DARK);

  DETAILS[variant]({ lit, glow, accent: accentColor, width, depth, top: floorCount + 0.2, front: depth / 2 });

  out.shade.push({ x: bx, z: bz, w: width + 4, d: depth + 4, c: '#000000' });
  // The flagship stands in a wider wash of cyan
  if (isTower) out.light.push({ x: bx, z: bz + 1, w: 17, d: 15, c: '#0d4a5e' });
  out.light.push({ x: bx, z: bz + depth / 2 + 1.6, w: width + 3.5, d: 5.5, c: variant === 'portal' ? '#1d6a74' : '#8a5c2a' });
}

interface DetailContext {
  lit: (x: number, y: number, z: number, s: Vec3, c: string) => void;
  glow: (x: number, y: number, z: number, s: Vec3, c: string) => void;
  accent: string;
  width: number;
  depth: number;
  /** Top of the roof slab */
  top: number;
  /** z of the front wall */
  front: number;
}

const DETAILS: Record<BuildingConfig['variant'], (ctx: DetailContext) => void> = {
  // Flagship: stone entrance, review display, cyan crown and spire
  tower({ lit, glow, accent, width, top, front }) {
    const fz = front + 0.08;
    lit(0, 0.1, fz + 0.75, [5, 0.2, 1.1], STONE_LIGHT);
    lit(0, 0.2, fz + 0.3, [4.4, 0.4, 0.5], STONE);
    for (const x of [-1.3, 1.3]) lit(x, 1.45, fz + 0.2, [0.28, 2.5, 0.28], STONE_LIGHT);
    lit(0, 2.78, fz + 0.28, [3.4, 0.18, 0.75], STONE_LIGHT);
    glow(0, 2.66, fz + 0.28, [2.9, 0.04, 0.5], '#ffdca6');
    // Permit review display
    lit(0, 1.5, fz, [1.8, 1.2, 0.08], '#12223a');
    glow(0, 1.5, fz + 0.05, [1.56, 0.96, 0.02], accent);
    for (const [y, w] of [[1.78, 1.1], [1.54, 0.8], [1.3, 1.0]]) lit(-0.7 + w / 2, y, fz + 0.07, [w, 0.09, 0.02], '#0d3a52');
    // Setback terrace and crown
    const s = 5.06;
    lit(0, s, 0, [width + 0.3, 0.14, width + 0.3], STONE_DARK);
    const t = width * 0.7 + 0.46;
    glow(0, top - 0.06, 0, [t, 0.07, t], accent);
    lit(0, top + 0.3, 0, [1.3, 0.6, 1.3], '#6686ab');
    lit(0, top + 1.9, 0, [0.2, 3.2, 0.2], '#8fa6c4');
    glow(0, top + 3.75, 0, [0.22, 0.6, 0.22], accent);
  },

  // Sports hall: stepped vault roof, scoreboard and court
  gym({ lit, glow, accent, width, depth, top, front }) {
    const fz = front + 0.06;
    lit(0, top + 0.2, 0, [width - 0.6, 0.4, depth - 0.5], '#7f6a9c');
    lit(0, top + 0.55, 0, [width - 2, 0.3, depth - 1.6], '#8b76a8');
    glow(0, top - 0.05, front + 0.21, [width + 0.4, 0.07, 0.03], accent);
    lit(0, 2.3, fz + 0.04, [3.2, 1.05, 0.12], '#241a38');
    glow(0, 2.3, fz + 0.11, [2.8, 0.7, 0.02], '#a77be0');
    for (const x of [-0.75, 0.75]) lit(x, 2.3, fz + 0.13, [0.7, 0.4, 0.02], '#3a2560');
    for (const x of [-1.8, -0.6, 0.6, 1.8]) glow(x, 0.85, fz, [1.05, 1.3, 0.06], '#ffd292');
    for (const x of [-3.2, 3.2]) glow(x, 1.9, fz, [0.8, 1.6, 0.06], '#ffc77c');
    lit(0, 1.62, fz + 0.3, [5, 0.12, 0.7], '#584575');
    // Court markings
    for (const z of [1.1, 2.6]) lit(0, 0.07, fz + z, [5.5, 0.03, 0.09], '#b79bd8');
    for (const x of [-2.75, 0, 2.75]) lit(x, 0.07, fz + 1.85, [0.09, 0.03, 1.5], '#b79bd8');
  },

  // Computation center: antenna, beacon, dish and glowing server slits
  lab({ lit, glow, accent, width, top, front }) {
    const fz = front + 0.06;
    lit(-0.7, top + 0.35, -0.6, [1.9, 0.7, 1.7], '#8d7550');
    lit(1.2, top + 1.2, 1.2, [0.12, 2.4, 0.12], METAL);
    glow(1.2, top + 2.5, 1.2, [0.26, 0.26, 0.26], accent);
    lit(-0.7, top + 1.0, -0.6, [0.16, 0.6, 0.16], METAL);
    lit(-0.7, top + 1.35, -0.6, [1, 0.14, 1], '#b9bfcc');
    glow(0, top - 0.05, front + 0.21, [width + 0.4, 0.07, 0.03], accent);
    lit(0, 2.1, fz + 0.04, [2, 1.15, 0.1], '#2a2418');
    glow(0, 2.1, fz + 0.1, [1.7, 0.86, 0.02], '#f5b24a');
    for (const [x, h] of [[-0.55, 0.3], [-0.2, 0.5], [0.15, 0.4], [0.5, 0.62]]) lit(x, 1.78 + h / 2, fz + 0.12, [0.2, h, 0.02], '#5a3b0c');
    lit(0, 0.8, fz, [1.1, 1.35, 0.08], '#4d4129');
    glow(0, 0.78, fz + 0.05, [0.8, 1.15, 0.03], '#ffcf87');
    for (const x of [-1.75, 1.75]) for (let i = 0; i < 4; i++) glow(x, 0.6 + i * 0.55, fz, [0.5, 0.12, 0.05], '#ffc46e');
  },

  // Engineering wing: glass lobby, canopy and flag
  office({ lit, glow, accent, width, top, front }) {
    const fz = front + 0.06;
    for (const x of [-1.95, -0.65, 0.65, 1.95]) glow(x, 1.35, fz, [1.15, 2, 0.06], '#ffd89c');
    lit(0, 2.62, fz + 0.4, [5.6, 0.16, 0.95], '#3f5069');
    glow(0, 2.84, fz + 0.5, [2.4, 0.2, 0.06], '#7db0ff');
    lit(2.9, 2.1, fz + 0.7, [0.08, 4.2, 0.08], METAL);
    lit(2.55, 3.85, fz + 0.7, [0.62, 0.42, 0.05], accent);
    glow(0, top - 0.05, front + 0.21, [width + 0.4, 0.07, 0.03], accent);
    lit(-1.3, top + 0.35, -0.4, [1.8, 0.7, 1.4], '#66758d');
    lit(1.4, top + 0.22, 0.3, [1.1, 0.44, 1.1], '#5c6a81');
  },

  // Academic library: columns, pediment and a stepped gable
  library({ lit, glow, accent, width, depth, top, front }) {
    const fz = front + 0.06;
    for (const x of [-2.4, -0.8, 0.8, 2.4]) glow(x, 1.85, fz, [0.9, 2.5, 0.05], '#ffcf87');
    for (const x of [-3.1, -1.6, 0, 1.6, 3.1]) lit(x, 1.75, fz + 0.45, [0.32, 3, 0.32], '#c3c4d0');
    lit(0, 3.4, fz + 0.3, [6.9, 0.32, 0.8], '#c3c4d0');
    lit(0, 3.7, fz + 0.2, [5, 0.3, 0.6], '#b7b9c8');
    lit(0, 3.98, fz + 0.12, [2.8, 0.28, 0.45], '#adb0c0');
    lit(0, 0.1, fz + 0.95, [7.2, 0.2, 0.7], STONE_LIGHT);
    lit(0, 0.2, fz + 0.5, [6.8, 0.4, 0.6], STONE);
    for (let i = 0; i < 4; i++) lit(0, top + 0.17 + i * 0.34, 0, [width + 0.2 - i * 0.3, 0.34, depth - i * 1.25], i % 2 ? '#625a80' : '#6b638a');
    glow(0, top - 0.05, front + 0.21, [width + 0.4, 0.07, 0.03], accent);
  },

  // Maker space: open garage door, workbench, sawtooth roof
  workshop({ lit, glow, accent, width, depth, top, front }) {
    const fz = front + 0.06;
    glow(-0.5, 1.0, fz, [2.5, 1.6, 0.05], '#ffc06a');
    for (const y of [0.75, 1.3]) lit(-0.5, y, fz + 0.04, [2.5, 0.05, 0.03], '#8a5a30');
    lit(-0.5, 0.56, fz + 0.6, [2.4, 0.1, 0.56], '#8a6a48');
    for (const x of [-1.6, 0.6]) lit(x, 0.28, fz + 0.6, [0.1, 0.56, 0.5], '#6a5038');
    lit(-0.9, 0.76, fz + 0.6, [0.4, 0.3, 0.3], '#c06a40');
    lit(1.7, 0.6, fz + 0.3, [0.6, 1.2, 0.5], '#70563e');
    glow(1.6, 2.1, fz + 0.04, [0.6, 0.6, 0.08], accent);
    lit(1.6, 2.1, fz + 0.1, [0.24, 0.24, 0.04], '#5a2a10');
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.65;
      lit(x - 0.2, top + 0.3, 0, [1.15, 0.6, depth - 0.4], '#7a4a36');
      glow(x + 0.4, top + 0.32, 0, [0.06, 0.36, depth - 0.8], '#ffcf87');
    }
    lit(-width / 2 + 0.6, top + 1.1, -1.1, [0.5, 1.5, 0.5], '#6d6f7c');
  },

  // Contact atrium: luminous archway and mailbox terminal
  portal({ lit, glow, accent, width, top, front }) {
    const fz = front + 0.08;
    for (const x of [-1.45, 1.45]) glow(x, 1.7, fz + 0.4, [0.18, 3.3, 0.18], accent);
    glow(0, 3.4, fz + 0.4, [3.08, 0.18, 0.18], accent);
    for (const x of [-0.62, 0.62]) glow(x, 1.4, fz, [1.1, 2.3, 0.06], '#9fe9f0');
    lit(0, 0.12, fz + 0.6, [3.8, 0.24, 1], STONE_LIGHT);
    lit(0, top + 0.3, 0, [width - 0.8, 0.6, width - 0.8], '#4f929b');
    glow(0, top + 0.85, 0, [0.55, 0.5, 0.55], '#8ff1fa');
    lit(2.3, 0.6, fz + 0.2, [0.4, 1, 0.34], '#386f78');
    glow(2.3, 0.85, fz + 0.39, [0.26, 0.14, 0.03], accent);
  },
};

// ─── Grounds ──────────────────────────────────────────────────────────────────

/** Paths as [minX, maxX, minZ, maxZ]; connects the quad to every building */
const PATHS: [number, number, number, number][] = [
  [-1, 1, -24, -7],
  [-20, 20, -15, -13],
  [-1, 1, 7, 22],
  [-22, 22, 7, 9],
  [-15, 15, 21, 23],
];
const QUAD = 7;

function addPaving(out: CampusBlocks) {
  const shades = ['#69738a', '#717b92', '#646e84', '#778199'];
  for (let x = -22; x <= 22; x++) {
    for (let z = -24; z <= 23; z++) {
      const inQuad = Math.abs(x) <= QUAD && Math.abs(z) <= QUAD;
      const onPath = PATHS.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
      if (!inQuad && !onPath) continue;
      const edge = inQuad && Math.max(Math.abs(x), Math.abs(z)) === QUAD;
      // A ring of lighter stone frames the fountain
      const ring = inQuad && Math.max(Math.abs(x), Math.abs(z)) === 3;
      const c = edge ? '#58627a' : ring ? '#8891a6' : pick(shades, rand(x, z));
      out.lit.push({ p: [x, 0.02, z], s: [0.95, 0.06, 0.95], c });
    }
  }
}

const TREES: [number, number][] = [
  [-8, -8], [8, -8], [-8, 11], [8, 11], [-3.5, -18], [3.5, -18],
  [-3.5, 17], [3.5, 17], [-24, -4], [24, -4], [-22, 20], [20, 20],
];

const LAMPS: [number, number][] = [
  [-2.5, -11], [2.5, -11], [-2.5, -19], [2.5, -19], [-2.5, 15],
  [2.5, 15], [-9, 10.5], [9, 10.5], [-16, 10.5], [16, 10.5],
];

const ROCKS: [number, number, number, number][] = [
  [-11, -11, 0.4, 1.2], [12, -10, 1.1, 0.9], [-19, 18, 0.7, 1], [19, 18, 2.1, 1.1],
];

function addGrounds(out: CampusBlocks) {
  const lit = (p: Vec3, s: Vec3, c: string, rotY?: number) => out.lit.push({ p, s, c, rotY });
  const glow = (p: Vec3, s: Vec3, c: string) => out.glow.push({ p, s, c });

  addPaving(out);

  // Fountain
  lit([0, 0.16, 0], [2.4, 0.32, 2.4], STONE_LIGHT);
  glow([0, 0.34, 0], [1.9, 0.04, 1.9], '#4fb3c9');
  lit([0, 0.5, 0], [0.7, 0.36, 0.7], STONE_LIGHT);
  lit([0, 0.8, 0], [0.16, 0.5, 0.16], STONE);
  glow([0, 1.08, 0], [0.3, 0.1, 0.3], '#a5ecf5');
  out.light.push({ x: 0, z: 0, w: 6.5, d: 6.5, c: '#164a58' });

  TREES.forEach(([x, z], i) => {
    const k = 0.92 + rand(i, 3) * 0.22;
    const greens = [['#42604f', '#4d6e58', '#5a7d62'], ['#3b5a52', '#46685b', '#527766']][i % 2];
    lit([x, 0.6, z], [0.34, 1.2, 0.34], '#6b5647');
    lit([x, 1.95 * k, z], [1.8, 1.25, 1.8], greens[0]);
    lit([x + 0.1, 2.95 * k, z - 0.05], [1.3, 0.95, 1.3], greens[1]);
    lit([x, 3.7 * k, z + 0.05], [0.75, 0.7, 0.75], greens[2]);
    lit([x + 0.85, 1.9, z + 0.4], [0.5, 0.6, 0.7], greens[1]);
    out.shade.push({ x, z, w: 4, d: 4, c: '#000000' });
  });

  LAMPS.forEach(([x, z]) => {
    lit([x, 0.12, z], [0.36, 0.24, 0.36], METAL);
    lit([x, 1.9, z], [0.12, 3.6, 0.12], METAL);
    glow([x, 3.85, z], [0.34, 0.42, 0.34], '#ffd795');
    lit([x, 4.12, z], [0.5, 0.12, 0.5], '#4b5468');
    out.light.push({ x, z, w: 7.5, d: 7.5, c: '#86592a' });
  });

  // Planters with small flowers
  for (const x of [-5.5, 5.5]) {
    for (const z of [-5.5, 5.5]) {
      lit([x, 0.28, z], [1.5, 0.56, 1], STONE);
      lit([x, 0.63, z], [1.3, 0.2, 0.82], '#4d6e58');
      for (let i = 0; i < 4; i++) {
        lit([x - 0.45 + i * 0.3, 0.8, z + (rand(x, z, i) - 0.5) * 0.5], [0.14, 0.18, 0.14], pick(['#d8a2b4', '#e6c48c', '#a9b7e8'], rand(i, x, z)));
      }
      out.shade.push({ x, z, w: 2.8, d: 2.3, c: '#000000' });
    }
  }

  // Benches facing the fountain
  const bench = (x: number, z: number, rotY: number) => {
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    const part = (lx: number, y: number, lz: number, size: Vec3, color: string) =>
      lit([x + lx * c + lz * s, y, z - lx * s + lz * c], size, color, rotY);
    part(0, 0.42, 0, [1.6, 0.08, 0.44], '#92765a');
    part(0, 0.76, -0.17, [1.6, 0.44, 0.07], '#876c52');
    part(-0.6, 0.2, 0, [0.08, 0.42, 0.38], METAL);
    part(0.6, 0.2, 0, [0.08, 0.42, 0.38], METAL);
    out.shade.push({ x, z, w: 2.4, d: 2.4, c: '#000000' });
  };
  bench(-3.5, 0, Math.PI / 2);
  bench(3.5, 0, -Math.PI / 2);
  bench(0, -3.5, 0);

  // Info kiosk near the starting point
  lit([5.5, 0.7, 5], [0.14, 1.4, 0.14], METAL);
  lit([5.5, 1.55, 5.1], [0.76, 0.56, 0.08], '#1d2c47');
  glow([5.5, 1.55, 5.15], [0.62, 0.42, 0.02], '#3fc4e0');

  ROCKS.forEach(([x, z, rotY, k]) => lit([x, 0.15, z], [0.7 * k, 0.42 * k, 0.55 * k], '#7b8396', rotY));

  // Scattered grass tufts give the lawn scale
  for (let i = 0; i < 170; i++) {
    const x = (rand(i, 1) - 0.5) * 58;
    const z = (rand(i, 2) - 0.5) * 60 - 2;
    const nearPath =
      (Math.abs(x) < QUAD + 1 && Math.abs(z) < QUAD + 1) ||
      PATHS.some(([x0, x1, z0, z1]) => x > x0 - 1 && x < x1 + 1 && z > z0 - 1 && z < z1 + 1) ||
      BUILDINGS.some((b) => Math.abs(x - b.position[0]) < b.width / 2 + 1.5 && Math.abs(z - b.position[2]) < b.depth / 2 + 3.5);
    if (nearPath) continue;
    const h = 0.1 + rand(i, 4) * 0.16;
    const c = pick(['#5f7d69', '#587562', '#698872'], rand(i, 5));
    lit([x, h * 0.75, z], [0.09, h * 1.5, 0.09], c, rand(i, 6));
    lit([x + 0.14, h * 0.5, z + 0.06], [0.09, h, 0.09], c, rand(i, 7));
  }

  // Perimeter hedge, with a darker tree line behind it for depth
  const hedge = '#36514a';
  lit([0, 1, -35], [68, 2, 2.4], hedge);
  lit([0, 1, 31], [68, 2, 2.4], hedge);
  lit([-31, 1, -2], [2.4, 2, 70], hedge);
  lit([31, 1, -2], [2.4, 2, 70], hedge);
  for (let i = 0; i < 46; i++) {
    const h = 3 + rand(i, 8) * 5;
    lit([-67 + i * 3, h / 2, -42 - rand(i, 9) * 8], [3.2, h, 3], pick(['#2c4350', '#283d4c', '#304955'], rand(i, 10)));
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const h = 3 + rand(i, side, 11) * 4;
      lit([side * (38 + rand(i, side, 12) * 8), h / 2, -38 + i * 3.4], [3, h, 3.4], pick(['#2c4350', '#283d4c', '#304955'], rand(i, side, 13)));
    }
  }
}

export function buildCampus(): CampusBlocks {
  const out: CampusBlocks = { lit: [], glow: [], light: [], shade: [] };
  addGrounds(out);
  BUILDINGS.forEach((b, i) => addBuilding(b, i + 1, out));
  return out;
}
