// Campus layout, collision, and building identity. Plain data: no React or three.js.

export interface BuildingConfig {
  id: string;
  /** Destination name shown on the in-scene label */
  label: string;
  /** Short descriptor shown on the label when the character is nearby */
  sublabel: string;
  /** Anchor for page scroll, e.g. "#projects" */
  section: string;
  position: [number, number, number];
  width: number;
  depth: number;
  /** Number of 1-unit-tall block layers */
  floorCount: number;
  /** Building archetype; drives massing, windows and rooftop details */
  variant: 'tower' | 'gym' | 'lab' | 'office' | 'library' | 'workshop' | 'portal';
  /** Wall colors, alternating per floor */
  primaryColor: string;
  secondaryColor: string;
  /** Identity color for trim, signage and the label marker */
  accentColor: string;
  proximityRadius: number;
}

// ─── Campus layout ────────────────────────────────────────────────────────────
//
//   ╔═══════════════════════════════════════╗
//   ║        [ML Lab]                       ║  z=-26
//   ║  [Tower]       [Gym]                  ║  z=-14
//   ║         [QUAD/FOUNTAIN]               ║  z=0
//   ║  [Office]       [Library]             ║  z=8
//   ║  [Workshop]     [Portal]              ║  z=22
//   ╚═══════════════════════════════════════╝

export const BUILDINGS: BuildingConfig[] = [
  {
    id: 'counterparty-tower',
    label: 'Counterparty',
    sublabel: 'Research tower',
    section: '#projects',
    position: [-16, 0, -14],
    width: 3.5, depth: 3.5, floorCount: 9,
    variant: 'tower',
    primaryColor: '#5b7fa8', secondaryColor: '#517399',
    accentColor: '#00d4ff',
    proximityRadius: 7,
  },
  {
    id: 'spactivity-gym',
    label: 'SPACtivity',
    sublabel: 'Applied computing lab',
    section: '#projects',
    position: [16, 0, -14],
    width: 8, depth: 5, floorCount: 3,
    variant: 'gym',
    primaryColor: '#75608f', secondaryColor: '#6a5684',
    accentColor: '#a855f7',
    proximityRadius: 8,
  },
  {
    id: 'ml-lab',
    label: 'ML Lab',
    sublabel: 'Computation center',
    section: '#projects',
    position: [0, 0, -26],
    width: 4.5, depth: 4.5, floorCount: 6,
    variant: 'lab',
    primaryColor: '#a98a5c', secondaryColor: '#9c7e52',
    accentColor: '#f59e0b',
    proximityRadius: 7,
  },
  {
    id: 'experience-office',
    label: 'Experience',
    sublabel: 'Engineering wing',
    section: '#experience',
    position: [-20, 0, 8],
    width: 6, depth: 4.5, floorCount: 5,
    variant: 'office',
    primaryColor: '#5a6c86', secondaryColor: '#50617a',
    accentColor: '#3b82f6',
    proximityRadius: 8,
  },
  {
    id: 'classes-library',
    label: 'Coursework',
    sublabel: 'Academic library',
    section: '#classes',
    position: [20, 0, 8],
    width: 7, depth: 5, floorCount: 4,
    variant: 'library',
    primaryColor: '#857a9c', secondaryColor: '#7a7092',
    accentColor: '#7c3aed',
    proximityRadius: 8,
  },
  {
    id: 'skills-workshop',
    label: 'Skills',
    sublabel: 'Maker space',
    section: '#skills',
    position: [-14, 0, 22],
    width: 5, depth: 4, floorCount: 3,
    variant: 'workshop',
    primaryColor: '#9a5f44', secondaryColor: '#8d553c',
    accentColor: '#ea580c',
    proximityRadius: 7,
  },
  {
    id: 'contact-portal',
    label: 'Contact',
    sublabel: 'Atrium',
    section: '#contact',
    position: [14, 0, 22],
    width: 3.5, depth: 3.5, floorCount: 4,
    variant: 'portal',
    primaryColor: '#3f7f88', secondaryColor: '#38737c',
    accentColor: '#00e5ff',
    proximityRadius: 7,
  },
];

// ─── World bounds & AABB collision ────────────────────────────────────────────

export const WORLD_BOUNDS = { minX: -28, maxX: 28, minZ: -32, maxZ: 28 };
const PLAYER_RADIUS = 0.9;

interface Collider { cx: number; cz: number; hw: number; hd: number }

const BUILDING_COLLIDERS: Collider[] = BUILDINGS.map((b) => ({
  cx: b.position[0],
  cz: b.position[2],
  hw: b.width  / 2 + PLAYER_RADIUS,
  hd: b.depth  / 2 + PLAYER_RADIUS,
}));

const PROP_COLLIDERS: Collider[] = [
  // Fountain (2.2×2.2 basin + player radius)
  { cx:  0,    cz:  0,    hw: 2.0,  hd: 2.0  },
  // Planters at quad corners
  { cx: -5.5,  cz: -5.5,  hw: 1.65, hd: 1.4  },
  { cx:  5.5,  cz: -5.5,  hw: 1.65, hd: 1.4  },
  { cx: -5.5,  cz:  5.5,  hw: 1.65, hd: 1.4  },
  { cx:  5.5,  cz:  5.5,  hw: 1.65, hd: 1.4  },
  // Trees (trunk ~0.15 radius + player radius ≈ 1.05)
  { cx: -8,    cz: -8,    hw: 1.05, hd: 1.05 },
  { cx:  8,    cz: -8,    hw: 1.05, hd: 1.05 },
  { cx: -8,    cz:  11,   hw: 1.05, hd: 1.05 }, // moved off z=8 path
  { cx:  8,    cz:  11,   hw: 1.05, hd: 1.05 }, // moved off z=8 path
  { cx: -3.5,  cz: -18,   hw: 1.05, hd: 1.05 },
  { cx:  3.5,  cz: -18,   hw: 1.05, hd: 1.05 },
  { cx: -3.5,  cz:  17,   hw: 1.05, hd: 1.05 },
  { cx:  3.5,  cz:  17,   hw: 1.05, hd: 1.05 },
  { cx: -24,   cz: -4,    hw: 1.05, hd: 1.05 },
  { cx:  24,   cz: -4,    hw: 1.05, hd: 1.05 },
  { cx: -22,   cz:  20,   hw: 1.05, hd: 1.05 },
  { cx:  20,   cz:  20,   hw: 1.05, hd: 1.05 },
  // Benches (seat 1.6 long × 0.44 deep; rotated benches have long axis along Z)
  { cx: -3.5,  cz:  0,    hw: 1.12, hd: 1.7  }, // bench rotY=PI/2
  { cx:  3.5,  cz:  0,    hw: 1.12, hd: 1.7  }, // bench rotY=-PI/2
  { cx:  0,    cz: -3.5,  hw: 1.7,  hd: 1.12 }, // bench rotY=0
  // Lamp posts (0.12×0.12 pole + player radius)
  { cx: -2.5,  cz: -11,   hw: 0.96, hd: 0.96 },
  { cx:  2.5,  cz: -11,   hw: 0.96, hd: 0.96 },
  { cx: -2.5,  cz: -19,   hw: 0.96, hd: 0.96 },
  { cx:  2.5,  cz: -19,   hw: 0.96, hd: 0.96 },
  { cx: -2.5,  cz:  15,   hw: 0.96, hd: 0.96 },
  { cx:  2.5,  cz:  15,   hw: 0.96, hd: 0.96 },
  { cx: -9,    cz:  10.5, hw: 0.96, hd: 0.96 },
  { cx:  9,    cz:  10.5, hw: 0.96, hd: 0.96 },
  { cx: -16,   cz:  10.5, hw: 0.96, hd: 0.96 },
  { cx:  16,   cz:  10.5, hw: 0.96, hd: 0.96 },
  // Info kiosk pole + screen (0.14×0.14 pole, 0.7 wide screen)
  { cx:  5.5,  cz:  5,    hw: 0.97, hd: 0.97 },
];

const ALL_COLLIDERS: Collider[] = [...BUILDING_COLLIDERS, ...PROP_COLLIDERS];

export function isColliding(px: number, pz: number): boolean {
  for (const c of ALL_COLLIDERS) {
    if (px > c.cx - c.hw && px < c.cx + c.hw &&
        pz > c.cz - c.hd && pz < c.cz + c.hd) return true;
  }
  return false;
}
