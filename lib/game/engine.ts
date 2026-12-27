import {
  APARTMENT_MAP,
  DEFAULT_AVATAR,
  DETACHED_MAP,
  DESIGN_MAP,
  INTERIOR_MAP,
  JOB_MAP,
  LOT_COUNT,
  SHOP_VEHICLES,
  VEHICLE_MAP,
  clampAvatar,
  isJobId,
  isLang,
  isVehicleId,
  jobMonthlyEstimate,
} from "./catalog";
import {
  BUILD_MAX_SQM,
  BUILD_MIN_SQM,
  BUILD_PRICE_PER_SQM,
  BUILD_STEP_SQM,
  EVICT_MS,
  LAND_PRICE_PER_SQM,
  LOAN_LIMIT,
  LOAN_MONTHLY_INTEREST,
  MONTH_MS,
  START_MONEY,
  accrueUsage,
  billOf,
  homeValue,
  loanLimitFor,
  sellPrice,
} from "./economy";
import type {
  AvatarConfig,
  HomeKind,
  JobId,
  Lang,
  LedgerEntry,
  PlayerRow,
  PlayerState,
  PublicPlayer,
  VehicleId,
} from "./types";

export type EngineRow = {
  id: string;
  nickname: string;
  language: Lang;
  avatar: AvatarConfig;
  money: number;
  state: PlayerState;
  created_at: string;
  lot_id: number | null;
};

export type GameAction =
  | { type: "set_language"; language: Lang }
  | { type: "set_avatar"; avatar: AvatarConfig }
  | { type: "choose_job"; job: JobId | null }
  | { type: "work_task"; job: JobId }
  | { type: "buy_vehicle"; vehicle: VehicleId }
  | { type: "sell_vehicle"; vehicle: VehicleId }
  | { type: "set_vehicle"; vehicle: VehicleId | null }
  | { type: "buy_home"; kind: "apartment" | "detached"; optionId: string; lot: number; design?: string; interior?: string }
  | { type: "build_home"; lot: number; sizeSqm: number; design: string; interior: string }
  | { type: "leave_home" }
  | { type: "pay_arrears" }
  | { type: "take_loan"; amount: number }
  | { type: "repay_loan"; amount: number }
  | { type: "use_utility"; kind: "shower" | "cook" | "charge" };

const round2 = (n: number) => Math.round(n * 100) / 100;
const emptyUsage = () => ({ water: 0, gas: 0, power: 0 });

export function initialState(now: number): PlayerState {
  return {
    job: null,
    vehicles: [],
    activeVehicle: null,
    home: null,
    usage: emptyUsage(),
    arrears: 0,
    arrearsSince: null,
    loan: { balance: 0, limit: LOAN_LIMIT, takenAt: null, nextInterestAt: null },
    lastTaskAt: 0,
    lastSeen: now,
    ledger: [],
    evictedAt: null,
    tasks: {},
  };
}

export function normalizeState(raw: Partial<PlayerState> | null | undefined, now: number): PlayerState {
  const base = initialState(now);
  const s = raw ?? {};
  return {
    job: isJobId(s.job) ? s.job : null,
    vehicles: Array.isArray(s.vehicles) ? s.vehicles.filter(isVehicleId) : [],
    activeVehicle: isVehicleId(s.activeVehicle) ? s.activeVehicle : null,
    home: s.home && typeof s.home === "object" ? s.home : null,
    usage: { ...emptyUsage(), ...(s.usage ?? {}) },
    arrears: typeof s.arrears === "number" ? s.arrears : 0,
    arrearsSince: typeof s.arrearsSince === "number" ? s.arrearsSince : null,
    loan: { ...base.loan, ...(s.loan ?? {}) },
    lastTaskAt: typeof s.lastTaskAt === "number" ? s.lastTaskAt : 0,
    lastSeen: typeof s.lastSeen === "number" ? s.lastSeen : now,
    ledger: Array.isArray(s.ledger) ? s.ledger : [],
    evictedAt: typeof s.evictedAt === "number" ? s.evictedAt : null,
    tasks: s.tasks && typeof s.tasks === "object" ? s.tasks : {},
  };
}

export function startingRow(id: string, nickname: string, language: Lang, now: number): EngineRow {
  return {
    id,
    nickname,
    language,
    avatar: { ...DEFAULT_AVATAR },
    money: START_MONEY,
    state: initialState(now),
    created_at: new Date(now).toISOString(),
    lot_id: null,
  };
}

function pushLedger(st: PlayerState, entry: LedgerEntry) {
  st.ledger = [...st.ledger, entry].slice(-40);
}

/** Advance the simulation to `now`: utilities accrue, loans collect interest, monthly bills and evictions apply. */
export function settle(row: EngineRow, now: number): EngineRow {
  const st = normalizeState(row.state, now);
  let money = round2(Number(row.money) || 0);
  let lotId = row.lot_id ?? null;

  if (st.home) {
    const elapsed = now - (st.lastSeen || now);
    if (elapsed > 0) st.usage = accrueUsage(st.usage, st.home.sizeSqm, elapsed);
  } else {
    st.usage = emptyUsage();
    st.arrears = 0;
    st.arrearsSince = null;
  }
  st.lastSeen = now;

  if (st.loan.balance > 0) {
    if (!st.loan.nextInterestAt) st.loan.nextInterestAt = now + MONTH_MS;
    let guard = 0;
    while (now >= st.loan.nextInterestAt && guard < 24) {
      guard++;
      const interest = round2(st.loan.balance * LOAN_MONTHLY_INTEREST);
      st.loan.balance = round2(st.loan.balance + interest);
      st.loan.nextInterestAt += MONTH_MS;
      pushLedger(st, { at: st.loan.nextInterestAt, amount: -interest, code: "loan_interest" });
    }
  } else {
    st.loan.nextInterestAt = null;
  }

  if (st.home) {
    if (!st.home.nextDueAt || st.home.nextDueAt < st.home.movedInAt) st.home.nextDueAt = now + MONTH_MS;
    let guard = 0;
    while (now >= st.home.nextDueAt && guard < 24) {
      guard++;
      const bill = billOf(st.home, st.usage);
      st.usage = emptyUsage();
      if (money >= bill.total) {
        money = round2(money - bill.total);
        pushLedger(st, { at: st.home.nextDueAt, amount: -bill.total, code: "bill_paid" });
      } else {
        const shortfall = round2(bill.total - money);
        money = 0;
        st.arrears = round2(st.arrears + shortfall);
        if (!st.arrearsSince) st.arrearsSince = now;
        pushLedger(st, { at: st.home.nextDueAt, amount: -shortfall, code: "bill_unpaid" });
      }
      st.home.nextDueAt += MONTH_MS;
    }

    // a full payment clears overdue balances automatically once the player can afford it
    if (st.arrears > 0 && money >= st.arrears) {
      pushLedger(st, { at: now, amount: -st.arrears, code: "arrears_paid" });
      money = round2(money - st.arrears);
      st.arrears = 0;
      st.arrearsSince = null;
    }

    if (st.arrears > 0 && st.home && st.home.kind !== "apartment" && !st.arrearsSince) st.arrearsSince = now;

    if (
      st.home &&
      st.home.kind === "apartment" &&
      st.arrears > 0 &&
      st.arrearsSince &&
      now - st.arrearsSince >= EVICT_MS
    ) {
      pushLedger(st, { at: now, amount: 0, code: "evicted", detail: st.home.optionId });
      st.home = null;
      st.arrears = 0;
      st.arrearsSince = null;
      st.evictedAt = now;
      st.usage = emptyUsage();
      lotId = null;
    }
  } else {
    st.arrears = 0;
    st.arrearsSince = null;
  }

  const jobMonthly = st.job ? jobMonthlyEstimate(JOB_MAP[st.job]) : 0;
  st.loan.limit = loanLimitFor(jobMonthly, !!st.home);

  return { ...row, money: Math.max(0, money), state: st, lot_id: lotId };
}

export function toPublic(row: EngineRow): PublicPlayer {
  return {
    id: row.id,
    nickname: row.nickname,
    language: row.language,
    avatar: row.avatar,
    money: round2(Number(row.money) || 0),
    state: row.state,
    createdAt: new Date(row.created_at).getTime(),
  };
}

export function rowFromRecord(rec: Partial<PlayerRow>): EngineRow {
  const now = Date.now();
  return {
    id: String(rec.id),
    nickname: rec.nickname ?? "player",
    language: isLang(rec.language) ? rec.language : "en",
    avatar: clampAvatar(rec.avatar, DEFAULT_AVATAR),
    money: Number(rec.money) || 0,
    state: normalizeState(rec.state, now),
    created_at: rec.created_at ?? new Date(now).toISOString(),
    lot_id: typeof rec.lot_id === "number" ? rec.lot_id : null,
  };
}

export type ActionContext = {
  now: number;
  /** lot ids currently claimed by OTHER players */
  takenLots: Set<number>;
};

export type ActionOutcome = {
  row: EngineRow;
  error?: string;
  houseChanged?: boolean;
};

export function applyAction(rowInput: EngineRow, rawAction: unknown, ctx: ActionContext): ActionOutcome {
  const action = rawAction as GameAction;
  const row = settle(rowInput, ctx.now);
  const st = row.state;
  let money = row.money;
  let lotId = row.lot_id;
  let houseChanged = false;

  if (!action || typeof action !== "object" || typeof action.type !== "string") {
    return { row, error: "invalid" };
  }

  const spend = (amount: number) => {
    money = round2(money - amount);
  };

  switch (action.type) {
    case "set_language": {
      if (!isLang(action.language)) return { row, error: "invalid" };
      row.language = action.language;
      break;
    }
    case "set_avatar": {
      row.avatar = clampAvatar(action.avatar, row.avatar);
      break;
    }
    case "choose_job": {
      if (action.job === null) {
        st.job = null;
        break;
      }
      if (!isJobId(action.job)) return { row, error: "invalid" };
      st.job = action.job;
      st.lastTaskAt = Math.min(st.lastTaskAt, ctx.now - JOB_MAP[action.job].shiftSeconds * 1000);
      break;
    }
    case "work_task": {
      if (!isJobId(action.job) || st.job !== action.job) return { row, error: "no_job" };
      const job = JOB_MAP[action.job];
      if (st.home && st.home.kind !== "apartment" && st.arrears > 0) return { row, error: "work_blocked" };
      const readyAt = st.lastTaskAt + job.shiftSeconds * 1000;
      if (ctx.now < readyAt) return { row, error: "cooldown" };
      st.lastTaskAt = ctx.now;
      money = round2(money + job.pay);
      st.tasks[job.id] = (st.tasks[job.id] ?? 0) + 1;
      pushLedger(st, { at: ctx.now, amount: job.pay, code: "wage", detail: job.id });
      break;
    }
    case "buy_vehicle": {
      if (!isVehicleId(action.vehicle)) return { row, error: "invalid" };
      const def = VEHICLE_MAP[action.vehicle];
      if (!def || def.work || def.price <= 0) return { row, error: "invalid" };
      if (st.vehicles.includes(def.id)) return { row, error: "already_owned" };
      if (money < def.price) return { row, error: "not_enough_money" };
      spend(def.price);
      st.vehicles = [...st.vehicles, def.id];
      st.activeVehicle = def.id;
      pushLedger(st, { at: ctx.now, amount: -def.price, code: "vehicle", detail: def.id });
      break;
    }
    case "sell_vehicle": {
      if (!isVehicleId(action.vehicle) || !st.vehicles.includes(action.vehicle)) return { row, error: "not_owned" };
      const def = VEHICLE_MAP[action.vehicle];
      const refund = sellPrice(def.price);
      st.vehicles = st.vehicles.filter((v) => v !== action.vehicle);
      if (st.activeVehicle === action.vehicle) st.activeVehicle = st.vehicles[0] ?? null;
      money = round2(money + refund);
      pushLedger(st, { at: ctx.now, amount: refund, code: "sold", detail: def.id });
      break;
    }
    case "set_vehicle": {
      if (action.vehicle === null) {
        st.activeVehicle = null;
        break;
      }
      if (!isVehicleId(action.vehicle) || !st.vehicles.includes(action.vehicle)) return { row, error: "not_owned" };
      st.activeVehicle = action.vehicle;
      break;
    }
    case "buy_home": {
      if (st.home) return { row, error: "already_home" };
      const lot = action.lot;
      if (!Number.isInteger(lot) || lot < 0 || lot >= LOT_COUNT) return { row, error: "invalid" };
      if (ctx.takenLots.has(lot)) return { row, error: "lot_taken" };
      const design = action.design && DESIGN_MAP[action.design] ? action.design : "mint";
      const interior = action.interior && INTERIOR_MAP[action.interior] ? action.interior : "modern";
      if (action.kind === "apartment") {
        const def = APARTMENT_MAP[action.optionId];
        if (!def) return { row, error: "invalid" };
        if (money < def.deposit) return { row, error: "not_enough_money" };
        spend(def.deposit);
        st.home = {
          kind: "apartment",
          optionId: def.id,
          lotId: lot,
          sizeSqm: def.sizeSqm,
          design: def.design,
          interior,
          deposit: def.deposit,
          rent: def.rent,
          maintenance: def.maintenance,
          value: def.deposit,
          movedInAt: ctx.now,
          nextDueAt: ctx.now + MONTH_MS,
        };
        pushLedger(st, { at: ctx.now, amount: -def.deposit, code: "deposit", detail: def.id });
      } else if (action.kind === "detached") {
        const def = DETACHED_MAP[action.optionId];
        if (!def) return { row, error: "invalid" };
        if (money < def.deposit) return { row, error: "not_enough_money" };
        spend(def.deposit);
        st.home = {
          kind: "detached",
          optionId: def.id,
          lotId: lot,
          sizeSqm: def.sizeSqm,
          design,
          interior,
          deposit: def.deposit,
          rent: 0,
          maintenance: 0,
          value: def.deposit,
          movedInAt: ctx.now,
          nextDueAt: ctx.now + MONTH_MS,
        };
        pushLedger(st, { at: ctx.now, amount: -def.deposit, code: "deposit", detail: def.id });
      } else {
        return { row, error: "invalid" };
      }
      st.usage = emptyUsage();
      st.arrears = 0;
      st.arrearsSince = null;
      st.evictedAt = null;
      lotId = lot;
      houseChanged = true;
      break;
    }
    case "build_home": {
      if (st.home) return { row, error: "already_home" };
      const lot = action.lot;
      if (!Number.isInteger(lot) || lot < 0 || lot >= LOT_COUNT) return { row, error: "invalid" };
      if (ctx.takenLots.has(lot)) return { row, error: "lot_taken" };
      const size = action.sizeSqm;
      if (
        !Number.isFinite(size) ||
        size < BUILD_MIN_SQM ||
        size > BUILD_MAX_SQM ||
        size % BUILD_STEP_SQM !== 0
      ) {
        return { row, error: "invalid" };
      }
      const design = DESIGN_MAP[action.design] ? action.design : "mint";
      const interior = INTERIOR_MAP[action.interior] ? action.interior : "modern";
      const cost = homeValue(size);
      if (money < cost) return { row, error: "not_enough_money" };
      spend(cost);
      st.home = {
        kind: "built",
        optionId: "custom",
        lotId: lot,
        sizeSqm: size,
        design,
        interior,
        deposit: 0,
        rent: 0,
        maintenance: 0,
        value: cost,
        movedInAt: ctx.now,
        nextDueAt: ctx.now + MONTH_MS,
      };
      pushLedger(st, { at: ctx.now, amount: -cost, code: "build", detail: `${size}m2` });
      st.usage = emptyUsage();
      st.arrears = 0;
      st.arrearsSince = null;
      st.evictedAt = null;
      lotId = lot;
      houseChanged = true;
      break;
    }
    case "leave_home": {
      if (!st.home) return { row, error: "no_home" };
      const gross = st.home.kind === "built" ? Math.round(st.home.value * 0.5) : st.home.deposit;
      const refund = Math.max(0, round2(gross - st.arrears));
      money = round2(money + refund);
      pushLedger(st, { at: ctx.now, amount: refund, code: "refund", detail: st.home.optionId });
      st.home = null;
      st.usage = emptyUsage();
      st.arrears = 0;
      st.arrearsSince = null;
      lotId = null;
      houseChanged = true;
      break;
    }
    case "pay_arrears": {
      if (st.arrears <= 0) return { row, error: "invalid" };
      const pay = Math.min(money, st.arrears);
      if (pay <= 0) return { row, error: "not_enough_money" };
      spend(pay);
      st.arrears = round2(st.arrears - pay);
      if (st.arrears <= 0.5) {
        st.arrears = 0;
        st.arrearsSince = null;
      }
      pushLedger(st, { at: ctx.now, amount: -pay, code: "arrears_paid" });
      break;
    }
    case "take_loan": {
      const amount = Math.round(action.amount);
      if (!Number.isFinite(amount) || amount < 100 || amount > 50000) return { row, error: "invalid" };
      if (st.loan.balance + amount > st.loan.limit) return { row, error: "loan_limit" };
      st.loan.balance = round2(st.loan.balance + amount);
      if (!st.loan.takenAt) st.loan.takenAt = ctx.now;
      if (!st.loan.nextInterestAt) st.loan.nextInterestAt = ctx.now + MONTH_MS;
      money = round2(money + amount);
      pushLedger(st, { at: ctx.now, amount, code: "loan" });
      break;
    }
    case "repay_loan": {
      const amount = Math.round(action.amount);
      if (!Number.isFinite(amount) || amount <= 0) return { row, error: "invalid" };
      if (st.loan.balance <= 0) return { row, error: "invalid" };
      const pay = Math.min(amount, money, st.loan.balance);
      if (pay <= 0) return { row, error: "not_enough_money" };
      spend(pay);
      st.loan.balance = round2(st.loan.balance - pay);
      if (st.loan.balance <= 0.5) {
        st.loan.balance = 0;
        st.loan.takenAt = null;
        st.loan.nextInterestAt = null;
      }
      pushLedger(st, { at: ctx.now, amount: -pay, code: "repay" });
      break;
    }
    case "use_utility": {
      if (!st.home) return { row, error: "no_home" };
      if (action.kind === "shower") st.usage = { ...st.usage, water: st.usage.water + 2 };
      else if (action.kind === "cook") st.usage = { ...st.usage, gas: st.usage.gas + 1.5 };
      else if (action.kind === "charge") {
        if (st.vehicles.length === 0) return { row, error: "not_owned" };
        st.usage = { ...st.usage, power: st.usage.power + 25 };
      } else return { row, error: "invalid" };
      break;
    }
    default:
      return { row, error: "invalid" };
  }

  const review = settle({ ...row, money, lot_id: lotId }, ctx.now);
  return { row: review, houseChanged };
}

/* ------------------------------------------------------------------ accounts */

export function normalizeNickname(raw: unknown): string {
  return String(raw ?? "").trim().replace(/\s+/g, " ");
}

export function nicknameKey(nick: string): string {
  return nick.trim().toLowerCase();
}

export function validateNickname(nick: string): string | null {
  const chars = Array.from(nick);
  if (chars.length < 2 || chars.length > 16) return "nickname_length";
  if (!/^[\p{L}\p{N}_ ]+$/u.test(nick)) return "nickname_chars";
  return null;
}

export function validatePassword(pw: string): string | null {
  if (typeof pw !== "string" || pw.length < 6) return "password_short";
  if (pw.length > 72) return "password_long";
  return null;
}

/** Supabase Auth needs an email; nicknames map to a deterministic internal address. */
export function nicknameToEmail(nick: string): string {
  const key = nicknameKey(nick);
  const slug = Array.from(key)
    .map((ch) => (/[a-z0-9]/.test(ch) ? ch : `u${ch.codePointAt(0)!.toString(16)}`))
    .join("");
  return `${slug}@players.tsso.app`;
}

export function sanitizeHouseKind(kind: unknown): HomeKind {
  return kind === "apartment" || kind === "built" ? kind : "detached";
}

export { SHOP_VEHICLES, LAND_PRICE_PER_SQM, BUILD_PRICE_PER_SQM };
