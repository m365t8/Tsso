import { LOT_COUNT } from "./catalog";
import type { PlaceId } from "./types";

export const LAND_Y = 3;
export const FLAT_R = 252;
export const SAND_END_R = 274;
export const DEEP_R = 292;
export const PLAY_RADIUS = 286;
export const WATER_Y = 0;
export const LOT_R = 82;

/** Analytic terrain height: flat town plateau, gentle sand slope, then drop into the sea. */
export function groundHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r <= FLAT_R) return LAND_Y;
  if (r <= SAND_END_R) return LAND_Y - ((r - FLAT_R) / (SAND_END_R - FLAT_R)) * 2.4;
  if (r <= DEEP_R) return 0.6 - ((r - SAND_END_R) / (DEEP_R - SAND_END_R)) * 8.6;
  return -8;
}

export function isWater(x: number, z: number) {
  return groundHeight(x, z) < 0.12;
}

export type PlaceDef = {
  id: PlaceId | "campfire";
  x: number;
  z: number;
  rot: number;
  r: number;
  cr: number;
};

const rawPlaces: { id: PlaceId | "campfire"; x: number; z: number; r: number; cr: number }[] = [
  { id: "campfire", x: 0, z: 0, r: 0, cr: 2.6 },
  { id: "airport", x: 0, z: -232, r: 34, cr: 15 },
  { id: "military", x: 160, z: -180, r: 30, cr: 12 },
  { id: "university", x: -135, z: -195, r: 28, cr: 12 },
  { id: "mine", x: -238, z: -55, r: 26, cr: 12 },
  { id: "school", x: -215, z: 95, r: 26, cr: 11 },
  { id: "factory", x: -150, z: 175, r: 30, cr: 13 },
  { id: "farm", x: -55, z: 215, r: 30, cr: 12 },
  { id: "beach", x: 0, z: 236, r: 26, cr: 8 },
  { id: "parking", x: 85, z: 205, r: 26, cr: 9 },
  { id: "mart", x: 185, z: 140, r: 26, cr: 13 },
  { id: "convenience", x: 218, z: 65, r: 20, cr: 9 },
  { id: "supermarket", x: 232, z: -15, r: 22, cr: 11 },
  { id: "cafe", x: 205, z: -100, r: 20, cr: 9 },
];

export const PLACES: PlaceDef[] = rawPlaces.map((p) => ({
  ...p,
  rot: p.id === "campfire" ? 0 : Math.atan2(-p.x, -p.z),
}));

export const PLACE_MAP = Object.fromEntries(PLACES.map((p) => [p.id, p])) as Record<PlaceId | "campfire", PlaceDef>;

export function nearestPlace(x: number, z: number) {
  let best: { id: PlaceId | "campfire"; d: number } = { id: "campfire", d: Infinity };
  for (const p of PLACES) {
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < best.d) best = { id: p.id, d };
  }
  return best;
}

/* ----------------------------------------------------------------------- lots */

export type LotPose = { index: number; x: number; z: number; rot: number };

export function lotPose(index: number): LotPose {
  const a = (index / LOT_COUNT) * Math.PI * 2 - Math.PI / 2;
  const x = Math.cos(a) * LOT_R;
  const z = Math.sin(a) * LOT_R;
  return { index, x, z, rot: Math.atan2(-x, -z) };
}

export const LOTS: LotPose[] = Array.from({ length: LOT_COUNT }, (_, i) => lotPose(i));

/* ---------------------------------------------------------------------- roads */

export type RoadRing = { r: number; w: number };
export type RoadStrip = { x1: number; z1: number; x2: number; z2: number; w: number };

export const ROAD_RINGS: RoadRing[] = [
  { r: 100, w: 8 },
  { r: 168, w: 6 },
];

const spokes = Array.from({ length: 8 }, (_, k) => ((k * Math.PI) / 4) + Math.PI / 8); // between residential lots

export const ROAD_STRIPS: RoadStrip[] = (() => {
  const out: RoadStrip[] = [];
  for (const a of spokes) {
    out.push({ x1: Math.cos(a) * 27, z1: Math.sin(a) * 27, x2: Math.cos(a) * 96, z2: Math.sin(a) * 96, w: 6.5 });
    out.push({ x1: Math.cos(a) * 104, z1: Math.sin(a) * 104, x2: Math.cos(a) * 165, z2: Math.sin(a) * 165, w: 5.5 });
  }
  for (const p of PLACES) {
    if (p.id === "campfire") continue;
    const dist = Math.hypot(p.x, p.z);
    const ang = Math.atan2(p.z, p.x);
    const start = 171;
    const end = Math.max(start + 4, dist - p.cr - 3);
    out.push({ x1: Math.cos(ang) * start, z1: Math.sin(ang) * start, x2: Math.cos(ang) * end, z2: Math.sin(ang) * end, w: 5.5 });
  }
  return out;
})();

function pointToSegment(px: number, pz: number, x1: number, z1: number, x2: number, z2: number) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / len2));
  return Math.hypot(px - (x1 + dx * t), pz - (z1 + dz * t));
}

export function roadDistance(x: number, z: number) {
  const r = Math.hypot(x, z);
  let d = Infinity;
  for (const ring of ROAD_RINGS) d = Math.min(d, Math.abs(r - ring.r) - ring.w / 2);
  for (const s of ROAD_STRIPS) d = Math.min(d, pointToSegment(x, z, s.x1, s.z1, s.x2, s.z2) - s.w / 2);
  return d;
}

/* ---------------------------------------------------------------------- trees */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type TreePose = { x: number; z: number; y: number; scale: number; hue: number; palm?: boolean };

export const TREES: TreePose[] = (() => {
  const rand = mulberry32(20260427);
  const out: TreePose[] = [];
  let guard = 0;
  while (out.length < 300 && guard < 6000) {
    guard++;
    const r = 24 + rand() * 226;
    const a = rand() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (r > 249) continue;
    if (nearestPlace(x, z).d < 0) continue;
    let blocked = false;
    for (const p of PLACES) {
      if (Math.hypot(p.x - x, p.z - z) < p.cr + 9) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    if (Math.abs(r - LOT_R) < 15) continue;
    if (roadDistance(x, z) < 2.5) continue;
    if (Math.hypot(x, z) < 30) continue;
    // keep the airport runway strip clear
    if (Math.abs(z + 214) < 14 && Math.abs(x) < 46) continue;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 6)) continue;
    out.push({ x, z, y: groundHeight(x, z), scale: 0.85 + rand() * 0.7, hue: rand() });
  }
  return out;
})();

export const PALMS: TreePose[] = (() => {
  const rand = mulberry32(77123);
  const out: TreePose[] = [];
  let guard = 0;
  while (out.length < 34 && guard < 2000) {
    guard++;
    const a = rand() * Math.PI * 2;
    const r = 262 + rand() * 6;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (z > 200 && Math.abs(x) < 30) continue; // keep the main beach open
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 12)) continue;
    out.push({ x, z, y: groundHeight(x, z), scale: 0.9 + rand() * 0.5, hue: rand(), palm: true });
  }
  return out;
})();

export type RockPose = { x: number; z: number; y: number; scale: number };

export const ROCKS: RockPose[] = (() => {
  const rand = mulberry32(9911);
  const out: RockPose[] = [];
  let guard = 0;
  while (out.length < 70 && guard < 3000) {
    guard++;
    const a = rand() * Math.PI * 2;
    const r = 60 + rand() * 200;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.abs(r - LOT_R) < 13) continue;
    if (roadDistance(x, z) < 3) continue;
    if (PLACES.some((p) => Math.hypot(p.x - x, p.z - z) < p.cr + 8)) continue;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 14)) continue;
    const nearMine = Math.hypot(x - PLACE_MAP.mine.x, z - PLACE_MAP.mine.z) < 40;
    out.push({ x, z, y: groundHeight(x, z), scale: (nearMine ? 1.6 : 0.9) + rand() * 1.1 });
  }
  return out;
})();

/* ----------------------------------------------------------------- colliders */

export type Collider = { x: number; z: number; r: number };

export function placeColliders(): Collider[] {
  return PLACES.map((p) => ({ x: p.x, z: p.z, r: p.cr }));
}

export function resolveCollisions(x: number, z: number, radius: number, colliders: Collider[]) {
  let nx = x;
  let nz = z;
  for (const c of colliders) {
    const dx = nx - c.x;
    const dz = nz - c.z;
    const d = Math.hypot(dx, dz);
    const min = c.r + radius;
    if (d < min && d > 0.0001) {
      const push = (min - d) / d;
      nx += dx * push;
      nz += dz * push;
    }
  }
  return { x: nx, z: nz };
}
