export type Lang = "en" | "ko" | "es" | "pt" | "ar" | "fa" | "ru" | "zh";

export type AvatarConfig = {
  age: number;
  height: number;
  weight: number;
  face: number;
  skin: number;
  hair: number;
  hairColor: number;
  top: number;
  topColor: number;
  pants: number;
  pantsColor: number;
  hat: number;
  accessory: number;
  watch: number;
  shoes: number;
};

export type JobId =
  | "convenience"
  | "supermarket"
  | "mart"
  | "taxi"
  | "freight"
  | "office"
  | "teacher"
  | "researcher"
  | "professor"
  | "pilot";

export type VehicleId =
  | "kick_scooter"
  | "e_kick_scooter"
  | "bicycle"
  | "e_bike"
  | "motorcycle"
  | "small_car"
  | "small_ev"
  | "mid_car"
  | "mid_ev"
  | "large_car"
  | "large_ev"
  | "sports_car"
  | "helicopter"
  | "private_jet"
  | "tank"
  | "fighter_jet"
  | "work_taxi"
  | "work_freight"
  | "work_airliner";

export type PlaceId =
  | "campfire"
  | "cafe"
  | "supermarket"
  | "convenience"
  | "mart"
  | "airport"
  | "university"
  | "school"
  | "parking"
  | "farm"
  | "factory"
  | "mine"
  | "beach"
  | "military";

export type HomeKind = "apartment" | "detached" | "built";

export type Usage = { water: number; gas: number; power: number };

export type HomeState = {
  kind: HomeKind;
  optionId: string;
  lotId: number;
  sizeSqm: number;
  design: string;
  interior: string;
  deposit: number;
  rent: number;
  maintenance: number;
  value: number;
  movedInAt: number;
  nextDueAt: number;
};

export type LedgerEntry = {
  at: number;
  amount: number;
  code: string;
  detail?: string;
};

export type PlayerState = {
  job: JobId | null;
  vehicles: VehicleId[];
  activeVehicle: VehicleId | null;
  home: HomeState | null;
  usage: Usage;
  arrears: number;
  arrearsSince: number | null;
  loan: {
    balance: number;
    limit: number;
    takenAt: number | null;
    nextInterestAt: number | null;
  };
  lastTaskAt: number;
  lastSeen: number;
  ledger: LedgerEntry[];
  evictedAt: number | null;
  tasks: Record<string, number>;
};

export type PlayerRow = {
  id: string;
  nickname: string;
  language: Lang;
  avatar: AvatarConfig;
  money: number;
  state: PlayerState;
  created_at: string;
  lot_id: number | null;
};

export type PublicPlayer = {
  id: string;
  nickname: string;
  language: Lang;
  avatar: AvatarConfig;
  money: number;
  state: PlayerState;
  createdAt: number;
};

export type HouseListing = {
  lot_id: number;
  owner_id: string;
  nickname: string;
  kind: HomeKind;
  size_sqm: number;
  design: string;
  interior: string;
};

export type ActionResult =
  | { ok: true; player: PublicPlayer; house?: HouseListing | null; message?: string }
  | { ok: false; error: string };
