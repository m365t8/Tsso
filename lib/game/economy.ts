import type { HomeState, Usage } from "./types";

/** One in-game day lasts one real minute; a month (30 days) lasts 30 minutes. */
export const DAY_MS = 60_000;
export const MONTH_DAYS = 30;
export const MONTH_MS = DAY_MS * MONTH_DAYS;
/** Apartment tenants are evicted after this many days of unpaid bills. */
export const EVICT_DAYS = 14;
export const EVICT_MS = EVICT_DAYS * DAY_MS;
/** Max offline time that still counts as utility usage. */
export const MAX_USAGE_GAP_MS = 10 * 60_000;

export const START_MONEY = 4200;

export const UTILITY_PRICE: Record<keyof Usage, number> = {
  power: 0.5,
  water: 0.9,
  gas: 1.2,
};

export const LOAN_LIMIT = 30000;
export const LOAN_MONTHLY_INTEREST = 0.02;

export const LAND_PRICE_PER_SQM = 260;
export const BUILD_PRICE_PER_SQM = 820;
export const BUILD_MIN_SQM = 40;
export const BUILD_MAX_SQM = 200;
export const BUILD_STEP_SQM = 10;

/** Usage a home consumes each millisecond it is lived in, proportional to floor area. */
export function usageRatePerDay(sizeSqm: number): Usage {
  return {
    power: 2 + 0.08 * sizeSqm,
    water: 1 + 0.03 * sizeSqm,
    gas: 0.8 + 0.02 * sizeSqm,
  };
}

export function accrueUsage(usage: Usage, sizeSqm: number, elapsedMs: number): Usage {
  const days = Math.min(elapsedMs, MAX_USAGE_GAP_MS) / DAY_MS;
  const rate = usageRatePerDay(sizeSqm);
  return {
    power: usage.power + rate.power * days,
    water: usage.water + rate.water * days,
    gas: usage.gas + rate.gas * days,
  };
}

export function utilityCost(usage: Usage) {
  const power = usage.power * UTILITY_PRICE.power;
  const water = usage.water * UTILITY_PRICE.water;
  const gas = usage.gas * UTILITY_PRICE.gas;
  return { power, water, gas, total: power + water + gas };
}

export type Bill = {
  rent: number;
  maintenance: number;
  power: number;
  water: number;
  gas: number;
  total: number;
};

export function billOf(home: HomeState, usage: Usage): Bill {
  const u = utilityCost(usage);
  const total = home.rent + home.maintenance + u.total;
  return {
    rent: home.rent,
    maintenance: home.maintenance,
    power: u.power,
    water: u.water,
    gas: u.gas,
    total,
  };
}

export function homeValue(sqm: number) {
  return sqm * (LAND_PRICE_PER_SQM + BUILD_PRICE_PER_SQM);
}

export function monthlyEstimate(home: Pick<HomeState, "rent" | "maintenance" | "sizeSqm">) {
  const rate = usageRatePerDay(home.sizeSqm);
  const util = utilityCost({
    power: rate.power * MONTH_DAYS,
    water: rate.water * MONTH_DAYS,
    gas: rate.gas * MONTH_DAYS,
  }).total;
  return { rent: home.rent, maintenance: home.maintenance, utilities: util, total: home.rent + home.maintenance + util };
}

export function formatMoney(n: number) {
  const sign = n < 0 ? "-" : "";
  const v = Math.round(Math.abs(n));
  return `${sign}$${v.toLocaleString("en-US")}`;
}

export function sellPrice(price: number) {
  return Math.round(price * 0.6);
}

export function loanLimitFor(jobMonthly: number, hasHome: boolean) {
  const base = LOAN_LIMIT + Math.max(0, jobMonthly) * 0.5 + (hasHome ? 5000 : 0);
  return Math.round(Math.min(base, 90000));
}
