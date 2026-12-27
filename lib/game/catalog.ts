import type { AvatarConfig, JobId, Lang, PlaceId, VehicleId } from "./types";

/* ------------------------------------------------------------------ languages */

export const LANGUAGES: { code: Lang; label: string; native: string; flag: string; rtl?: boolean }[] = [
  { code: "en", label: "English", native: "English", flag: "EN" },
  { code: "ko", label: "Korean", native: "한국어", flag: "KO" },
  { code: "es", label: "Spanish", native: "Español", flag: "ES" },
  { code: "pt", label: "Portuguese", native: "Português", flag: "PT" },
  { code: "ar", label: "Arabic", native: "العربية", flag: "AR", rtl: true },
  { code: "fa", label: "Persian", native: "فارسی", flag: "FA", rtl: true },
  { code: "ru", label: "Russian", native: "Русский", flag: "RU" },
  { code: "zh", label: "Chinese", native: "中文", flag: "ZH" },
];

export const LANG_CODES = LANGUAGES.map((l) => l.code);

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANG_CODES as string[]).includes(v);
}

/* -------------------------------------------------------------------- avatar */

export const SKINS = ["#ffe0c2", "#f6c89f", "#e0a878", "#c08656", "#96603a", "#6b4226"];
export const HAIR_COLORS = ["#2b2118", "#5b3a29", "#8b5e34", "#d9a441", "#e9e4dc", "#c0392b", "#3b6fd4", "#e86fb0"];
export const TOP_COLORS = ["#ff6b6b", "#ff9f43", "#ffd166", "#8bd17c", "#2ec4b6", "#4d96ff", "#9b7bea", "#ff8fb1", "#f4f4f5", "#2f3e4e"];
export const PANTS_COLORS = ["#2f3e4e", "#3c5a7a", "#6c7a89", "#8a5a3c", "#e5e7eb", "#2f3e4e", "#4b5563", "#b91c1c", "#1f9d8f", "#6d28d9"];

export const HAIR_STYLES = [
  "short",
  "bob",
  "long",
  "buzz",
  "spiky",
  "bun",
  "ponytail",
  "pigtails",
  "curly",
  "afro",
  "mohawk",
  "wavy",
];
export const FACE_STYLES = ["neutral", "smile", "grin", "wink", "surprised", "angry", "sad", "sleepy"];
export const HAT_STYLES = ["none", "cap", "beanie", "bucket", "straw", "crown"];
export const ACCESSORY_STYLES = ["none", "glasses", "sunglasses", "mask", "scarf", "earmuffs"];
export const WATCH_STYLES = ["none", "digital", "gold", "sport"];
export const TOP_STYLES = ["tee", "hoodie", "jacket", "sweater"];
export const PANTS_STYLES = ["jeans", "shorts", "cargo"];
export const SHOE_STYLES = ["sneakers", "boots", "sandals"];

export const DEFAULT_AVATAR: AvatarConfig = {
  age: 22,
  height: 165,
  weight: 55,
  face: 1,
  skin: 1,
  hair: 0,
  hairColor: 0,
  top: 0,
  topColor: 4,
  pants: 0,
  pantsColor: 0,
  hat: 0,
  accessory: 0,
  watch: 0,
  shoes: 0,
};

export const AVATAR_LIMITS = {
  age: { min: 8, max: 90 },
  height: { min: 120, max: 205 },
  weight: { min: 28, max: 160 },
};

export function clampAvatar(input: Partial<AvatarConfig> | null | undefined, fallback: AvatarConfig): AvatarConfig {
  const src: AvatarConfig = { ...fallback, ...(input ?? {}) };
  const num = (v: unknown, min: number, max: number, fb: number) => {
    const n = typeof v === "number" && Number.isFinite(v) ? v : fb;
    return Math.max(min, Math.min(max, Math.round(n)));
  };
  const idx = (v: unknown, len: number, fb: number) => {
    const n = typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : fb;
    return Math.max(0, Math.min(len - 1, n));
  };
  return {
    age: num(src.age, AVATAR_LIMITS.age.min, AVATAR_LIMITS.age.max, fallback.age),
    height: num(src.height, AVATAR_LIMITS.height.min, AVATAR_LIMITS.height.max, fallback.height),
    weight: num(src.weight, AVATAR_LIMITS.weight.min, AVATAR_LIMITS.weight.max, fallback.weight),
    face: idx(src.face, FACE_STYLES.length, fallback.face),
    skin: idx(src.skin, SKINS.length, fallback.skin),
    hair: idx(src.hair, HAIR_STYLES.length, fallback.hair),
    hairColor: idx(src.hairColor, HAIR_COLORS.length, fallback.hairColor),
    top: idx(src.top, TOP_STYLES.length, fallback.top),
    topColor: idx(src.topColor, TOP_COLORS.length, fallback.topColor),
    pants: idx(src.pants, PANTS_STYLES.length, fallback.pants),
    pantsColor: idx(src.pantsColor, PANTS_COLORS.length, fallback.pantsColor),
    hat: idx(src.hat, HAT_STYLES.length, fallback.hat),
    accessory: idx(src.accessory, ACCESSORY_STYLES.length, fallback.accessory),
    watch: idx(src.watch, WATCH_STYLES.length, fallback.watch),
    shoes: idx(src.shoes, SHOE_STYLES.length, fallback.shoes),
  };
}

/* ---------------------------------------------------------------------- jobs */

export type JobDef = {
  id: JobId;
  difficulty: 1 | 2 | 3 | 4 | 5;
  pay: number;
  shiftSeconds: number;
  place: PlaceId;
  mode: "station" | "drive";
  vehicle?: VehicleId;
  icon: "store" | "cart" | "shopping" | "taxi" | "truck" | "briefcase" | "graduation" | "flask" | "school" | "plane";
};

export const JOBS: JobDef[] = [
  { id: "convenience", difficulty: 1, pay: 90, shiftSeconds: 45, place: "convenience", mode: "station", icon: "store" },
  { id: "supermarket", difficulty: 1, pay: 110, shiftSeconds: 50, place: "supermarket", mode: "station", icon: "cart" },
  { id: "mart", difficulty: 2, pay: 185, shiftSeconds: 60, place: "mart", mode: "station", icon: "shopping" },
  { id: "taxi", difficulty: 2, pay: 190, shiftSeconds: 60, place: "parking", mode: "drive", vehicle: "work_taxi", icon: "taxi" },
  { id: "office", difficulty: 2, pay: 225, shiftSeconds: 70, place: "factory", mode: "station", icon: "briefcase" },
  { id: "freight", difficulty: 3, pay: 330, shiftSeconds: 75, place: "factory", mode: "drive", vehicle: "work_freight", icon: "truck" },
  { id: "teacher", difficulty: 3, pay: 370, shiftSeconds: 80, place: "school", mode: "station", icon: "school" },
  { id: "researcher", difficulty: 4, pay: 540, shiftSeconds: 90, place: "university", mode: "station", icon: "flask" },
  { id: "professor", difficulty: 5, pay: 720, shiftSeconds: 100, place: "university", mode: "station", icon: "graduation" },
  { id: "pilot", difficulty: 5, pay: 760, shiftSeconds: 90, place: "airport", mode: "drive", vehicle: "work_airliner", icon: "plane" },
];

export const JOB_MAP = Object.fromEntries(JOBS.map((j) => [j.id, j])) as Record<JobId, JobDef>;

export function isJobId(v: unknown): v is JobId {
  return typeof v === "string" && v in JOB_MAP;
}

/** Rough monthly income if you work 10 shifts. */
export function jobMonthlyEstimate(job: JobDef) {
  return job.pay * 10 + Math.round(job.pay * 4);
}

/* ------------------------------------------------------------------ vehicles */

export type VehicleDef = {
  id: VehicleId;
  price: number;
  speed: number;
  category: "scooter" | "bike" | "moto" | "car" | "ev" | "air" | "military" | "work";
  color: string;
  accent: string;
  flying?: boolean;
  work?: boolean;
  job?: JobId;
};

export const VEHICLES: VehicleDef[] = [
  { id: "kick_scooter", price: 600, speed: 7, category: "scooter", color: "#ff8a3d", accent: "#2f3e4e" },
  { id: "e_kick_scooter", price: 1200, speed: 11, category: "scooter", color: "#1f9d8f", accent: "#f4f4f5" },
  { id: "bicycle", price: 450, speed: 8, category: "bike", color: "#ffd166", accent: "#2f3e4e" },
  { id: "e_bike", price: 1800, speed: 13, category: "bike", color: "#4d96ff", accent: "#f4f4f5" },
  { id: "motorcycle", price: 9000, speed: 20, category: "moto", color: "#e5533d", accent: "#2f3e4e" },
  { id: "small_car", price: 16000, speed: 17, category: "car", color: "#ff6b6b", accent: "#ffffff" },
  { id: "small_ev", price: 21000, speed: 19, category: "ev", color: "#2ec4b6", accent: "#ffffff" },
  { id: "mid_car", price: 30000, speed: 21, category: "car", color: "#4d96ff", accent: "#ffffff" },
  { id: "mid_ev", price: 38000, speed: 23, category: "ev", color: "#8bd17c", accent: "#ffffff" },
  { id: "large_car", price: 58000, speed: 24, category: "car", color: "#3c4a5a", accent: "#f4f4f5" },
  { id: "large_ev", price: 70000, speed: 26, category: "ev", color: "#9b7bea", accent: "#ffffff" },
  { id: "sports_car", price: 160000, speed: 34, category: "car", color: "#ff3d5a", accent: "#1d2430" },
  { id: "helicopter", price: 240000, speed: 28, category: "air", color: "#ffd166", accent: "#2f3e4e", flying: true },
  { id: "private_jet", price: 900000, speed: 42, category: "air", color: "#f4f4f5", accent: "#1f9d8f", flying: true },
  { id: "tank", price: 1500000, speed: 9, category: "military", color: "#6b7f4a", accent: "#3c4a2a" },
  { id: "fighter_jet", price: 2400000, speed: 60, category: "air", color: "#7a8a99", accent: "#e5533d", flying: true },
  { id: "work_taxi", price: 0, speed: 18, category: "work", color: "#ffc531", accent: "#1d2430", work: true, job: "taxi" },
  { id: "work_freight", price: 0, speed: 15, category: "work", color: "#f4f4f5", accent: "#1f9d8f", work: true, job: "freight" },
  { id: "work_airliner", price: 0, speed: 40, category: "work", color: "#ffffff", accent: "#1f9d8f", work: true, job: "pilot", flying: true },
];

export const VEHICLE_MAP = Object.fromEntries(VEHICLES.map((v) => [v.id, v])) as Record<VehicleId, VehicleDef>;
export const SHOP_VEHICLES = VEHICLES.filter((v) => !v.work);

export function isVehicleId(v: unknown): v is VehicleId {
  return typeof v === "string" && v in VEHICLE_MAP;
}

/* --------------------------------------------------------------------- homes */

export type HomeDesign = {
  id: string;
  wall: string;
  roof: string;
  trim: string;
  accent: string;
  roofStyle: "gable" | "hip" | "flat";
};

export const DESIGNS: HomeDesign[] = [
  { id: "mint", wall: "#f4fff8", roof: "#2fb3a2", trim: "#ffffff", accent: "#ffcf5c", roofStyle: "gable" },
  { id: "coral", wall: "#fff1ea", roof: "#ff7a59", trim: "#ffffff", accent: "#2ec4b6", roofStyle: "gable" },
  { id: "sky", wall: "#f0f9ff", roof: "#3f8ee0", trim: "#ffffff", accent: "#ffd166", roofStyle: "hip" },
  { id: "butter", wall: "#fff7d6", roof: "#f2a63b", trim: "#fffaf0", accent: "#5ac18e", roofStyle: "gable" },
  { id: "lavender", wall: "#f6f0ff", roof: "#8b6fe8", trim: "#ffffff", accent: "#ffb703", roofStyle: "hip" },
  { id: "brick", wall: "#eecdb6", roof: "#9c4a35", trim: "#fff3e6", accent: "#2f9e8f", roofStyle: "gable" },
  { id: "timber", wall: "#f7ecd9", roof: "#6b4a35", trim: "#fffaf0", accent: "#3fae6a", roofStyle: "gable" },
  { id: "slate", wall: "#e8eef2", roof: "#45596b", trim: "#ffffff", accent: "#ff8a3d", roofStyle: "flat" },
];

export const DESIGN_MAP = Object.fromEntries(DESIGNS.map((d) => [d.id, d])) as Record<string, HomeDesign>;

export type InteriorTheme = {
  id: string;
  floor: string;
  wall: string;
  accent: string;
  furniture: string;
};

export const INTERIORS: InteriorTheme[] = [
  { id: "modern", floor: "#dfe6ea", wall: "#ffffff", accent: "#1f9d8f", furniture: "#3c4a5a" },
  { id: "cozy", floor: "#c99a6b", wall: "#fff0dc", accent: "#b5651d", furniture: "#8a5a3c" },
  { id: "minimal", floor: "#f2f2ec", wall: "#fbfbf8", accent: "#4b5563", furniture: "#e5e7eb" },
  { id: "pastel", floor: "#ffe3ef", wall: "#fff5fb", accent: "#ff9ec4", furniture: "#c4b5fd" },
];

export const INTERIOR_MAP = Object.fromEntries(INTERIORS.map((i) => [i.id, i])) as Record<string, InteriorTheme>;

export type ApartmentDef = {
  id: string;
  sizeSqm: number;
  deposit: number;
  rent: number;
  maintenance: number;
  floors: number;
  design: string;
};

export const APARTMENTS: ApartmentDef[] = [
  { id: "apt_studio", sizeSqm: 26, deposit: 4000, rent: 900, maintenance: 150, floors: 3, design: "sky" },
  { id: "apt_two", sizeSqm: 46, deposit: 8000, rent: 1600, maintenance: 240, floors: 4, design: "coral" },
  { id: "apt_three", sizeSqm: 72, deposit: 14000, rent: 2400, maintenance: 360, floors: 5, design: "lavender" },
];

export const APARTMENT_MAP = Object.fromEntries(APARTMENTS.map((a) => [a.id, a])) as Record<string, ApartmentDef>;

export type DetachedDef = {
  id: string;
  sizeSqm: number;
  deposit: number;
};

export const DETACHED: DetachedDef[] = [
  { id: "det_small", sizeSqm: 58, deposit: 42000 },
  { id: "det_medium", sizeSqm: 88, deposit: 78000 },
  { id: "det_large", sizeSqm: 126, deposit: 128000 },
];

export const DETACHED_MAP = Object.fromEntries(DETACHED.map((d) => [d.id, d])) as Record<string, DetachedDef>;

export const LOT_COUNT = 24;
