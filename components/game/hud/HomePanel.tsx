"use client";

import { useState } from "react";
import { Droplets, Flame, House, Zap } from "lucide-react";
import { apiAction } from "@/lib/game/api";
import {
  APARTMENTS,
  DETACHED,
  DESIGNS,
  DESIGN_MAP,
  INTERIORS,
  LOT_COUNT,
} from "@/lib/game/catalog";
import { commands } from "@/lib/game/commands";
import {
  BUILD_MAX_SQM,
  BUILD_MIN_SQM,
  BUILD_PRICE_PER_SQM,
  BUILD_STEP_SQM,
  DAY_MS,
  EVICT_MS,
  LAND_PRICE_PER_SQM,
  billOf,
  formatMoney,
  homeValue,
  monthlyEstimate,
} from "@/lib/game/economy";
import { useNow } from "@/lib/game/hooks";
import { useGame, useT } from "@/lib/game/store";
import { gt } from "@/lib/game/text";
import { LOTS } from "@/lib/game/world";
import { Btn, SegTabs, Sheet, Stat } from "../ui/primitives";

function PickRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded-full border px-3 py-1.5 text-xs font-extrabold transition ${
              value === o.value ? "border-primary bg-primary text-white" : "border-line bg-card text-foreground hover:border-primary/60"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function LotView({ lot, onClose }: { lot: number; onClose: () => void }) {
  const t = useT();
  const player = useGame((s) => s.player);
  const toast = useGame((s) => s.toast);
  const setWaypoint = useGame((s) => s.setWaypoint);
  const [tab, setTab] = useState<"apartment" | "detached" | "build">("apartment");
  const [interior, setInterior] = useState("modern");
  const [design, setDesign] = useState("mint");
  const [size, setSize] = useState(80);
  const [busy, setBusy] = useState(false);
  const money = player?.money ?? 0;

  const interiorOpts = INTERIORS.map((i) => ({ value: i.id, label: t(`home.designLabels.${i.id}`) }));
  const designOpts = DESIGNS.map((d) => ({ value: d.id, label: t(`home.designLabels.${d.id}`) }));
  const landCost = size * LAND_PRICE_PER_SQM;
  const buildCost = size * BUILD_PRICE_PER_SQM;
  const total = homeValue(size);

  async function buy(action: Record<string, unknown>, successKey: string) {
    if (busy) return;
    setBusy(true);
    const res = await apiAction(action);
    setBusy(false);
    if (res.ok) {
      toast(gt(successKey), "good");
      setWaypoint(null);
      onClose();
    } else {
      toast(gt(`errors.${res.error}`), "bad");
    }
  }

  return (
    <Sheet title={t("home.lot", { n: lot + 1 })} onClose={onClose}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <SegTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: "apartment", label: t("home.kindApartment") },
            { value: "detached", label: t("home.kindDetached") },
            { value: "build", label: t("home.buildOwn") },
          ]}
        />
      </div>

      {tab === "apartment" && (
        <div className="space-y-3">
          {APARTMENTS.map((a) => {
            const est = monthlyEstimate({ rent: a.rent, maintenance: a.maintenance, sizeSqm: a.sizeSqm });
            const can = money >= a.deposit;
            return (
              <div key={a.id} className="rounded-2xl border border-line bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-base font-extrabold text-foreground">
                    {t("home.kindApartment")} · {a.sizeSqm}m²
                  </p>
                  <span className="chip bg-sky text-primary-deep">{t("home.rent")}</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Stat label={t("home.deposit")} value={formatMoney(a.deposit)} tone={can ? undefined : "bad"} />
                  <Stat label={t("home.rent")} value={`${formatMoney(a.rent)}${t("common.perMonth")}`} />
                  <Stat label={t("home.maintenance")} value={`${formatMoney(a.maintenance)}${t("common.perMonth")}`} />
                  <Stat label={t("home.monthly")} value={`${formatMoney(est.total)}${t("common.perMonth")}`} />
                </div>
                <Btn
                  className="mt-2 w-full"
                  disabled={!can || busy}
                  onClick={() =>
                    buy(
                      { type: "buy_home", kind: "apartment", optionId: a.id, lot, interior },
                      "toast.movedIn",
                    )
                  }
                >
                  {t("home.rentApartment")} · {formatMoney(a.deposit)}
                </Btn>
              </div>
            );
          })}
          <PickRow label={t("home.interior")} options={interiorOpts} value={interior} onChange={setInterior} />
        </div>
      )}

      {tab === "detached" && (
        <div className="space-y-3">
          {DETACHED.map((d) => {
            const est = monthlyEstimate({ rent: 0, maintenance: 0, sizeSqm: d.sizeSqm });
            const can = money >= d.deposit;
            return (
              <div key={d.id} className="rounded-2xl border border-line bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-base font-extrabold text-foreground">
                    {t("home.kindDetached")} · {d.sizeSqm}m²
                  </p>
                  <span className="chip bg-accent/15 text-accent">{t("home.kindDetached")}</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <Stat label={t("home.deposit")} value={formatMoney(d.deposit)} tone={can ? undefined : "bad"} />
                  <Stat label={t("home.rent")} value="—" />
                  <Stat label={t("home.utilities")} value={`~${formatMoney(est.utilities)}`} />
                </div>
                <Btn
                  className="mt-2 w-full"
                  disabled={!can || busy}
                  onClick={() =>
                    buy(
                      { type: "buy_home", kind: "detached", optionId: d.id, lot, design, interior },
                      "toast.movedIn",
                    )
                  }
                >
                  {t("home.buyHouse")} · {formatMoney(d.deposit)}
                </Btn>
              </div>
            );
          })}
          <PickRow label={t("home.design")} options={designOpts} value={design} onChange={setDesign} />
          <PickRow label={t("home.interior")} options={interiorOpts} value={interior} onChange={setInterior} />
        </div>
      )}

      {tab === "build" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-card p-3">
            <label className="block">
              <span className="mb-1 flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-muted">
                <span>{t("home.sizeSqm")}</span>
                <span className="font-display text-lg text-foreground">{size}m²</span>
              </span>
              <input
                type="range"
                min={BUILD_MIN_SQM}
                max={BUILD_MAX_SQM}
                step={BUILD_STEP_SQM}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Stat label={t("home.land")} value={formatMoney(landCost)} />
              <Stat label={t("home.construction")} value={formatMoney(buildCost)} />
              <Stat label={t("common.total")} value={formatMoney(total)} tone={money >= total ? "good" : "bad"} />
            </div>
            <div className="mt-3 h-24 overflow-hidden rounded-xl border border-line bg-sky/50">
              <BuildPreview design={design} />
            </div>
            <Btn
              className="mt-3 w-full"
              disabled={money < total || busy}
              onClick={() => buy({ type: "build_home", lot, sizeSqm: size, design, interior }, "toast.built")}
            >
              {t("home.buildOwn")} · {formatMoney(total)}
            </Btn>
          </div>
          <PickRow label={t("home.design")} options={designOpts} value={design} onChange={setDesign} />
          <PickRow label={t("home.interior")} options={interiorOpts} value={interior} onChange={setInterior} />
        </div>
      )}
    </Sheet>
  );
}

function BuildPreview({ design }: { design: string }) {
  const d = DESIGN_MAP[design] ?? DESIGN_MAP.mint;
  return (
    <svg viewBox="0 0 200 96" className="h-full w-full" role="img" aria-label="house preview">
      <rect width="200" height="96" fill="#bfe7ff" />
      <rect y="72" width="200" height="24" fill="#8fd96a" />
      <rect x="62" y="44" width="76" height="30" fill={d.wall} />
      {d.roofStyle === "hip" ? (
        <polygon points="100,12 148,46 52,46" fill={d.roof} />
      ) : d.roofStyle === "flat" ? (
        <rect x="56" y="38" width="88" height="8" fill={d.roof} />
      ) : (
        <polygon points="100,14 150,46 50,46" fill={d.roof} />
      )}
      <rect x="92" y="54" width="16" height="20" fill={d.roof} />
      <rect x="70" y="52" width="14" height="12" fill="#bfe6ff" />
      <rect x="116" y="52" width="14" height="12" fill="#bfe6ff" />
      <rect x="62" y="62" width="76" height="3" fill={d.accent} />
    </svg>
  );
}

function daysLeft(ms: number) {
  return Math.max(0, ms);
}

function HomeOverview({ onClose }: { onClose: () => void }) {
  const t = useT();
  const player = useGame((s) => s.player);
  const homes = useGame((s) => s.homes);
  const toast = useGame((s) => s.toast);
  const setWaypoint = useGame((s) => s.setWaypoint);
  const openPanel = useGame((s) => s.openPanel);
  const now = useNow(1000);
  const [confirmOut, setConfirmOut] = useState(false);
  const [loanAmount, setLoanAmount] = useState(5000);
  const [busy, setBusy] = useState(false);

  const home = player?.state.home ?? null;
  const money = player?.money ?? 0;
  const st = player?.state;

  const taken = new Set(homes.map((h) => h.lot_id));
  const free = Array.from({ length: LOT_COUNT }, (_, i) => i).filter((i) => !taken.has(i));

  async function act(action: Record<string, unknown>, okKey?: string) {
    if (busy) return;
    setBusy(true);
    const res = await apiAction(action);
    setBusy(false);
    if (res.ok) {
      if (okKey) toast(gt(okKey), "good");
      return true;
    }
    toast(gt(`errors.${res.error}`), "bad");
    return false;
  }

  async function moveOut() {
    const ok = await act({ type: "leave_home" }, "toast.movedOut");
    if (ok) {
      setConfirmOut(false);
      if (commands.exitHome && useGame.getState().inside) commands.exitHome();
      onClose();
    }
  }

  return (
    <Sheet title={t("home.title")} onClose={onClose}>
      {home && st ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 font-display text-lg font-extrabold text-foreground">
                <House size={18} className="text-primary" />
                {t(`home.kind${home.kind === "apartment" ? "Apartment" : home.kind === "detached" ? "Detached" : "Built"}`)} ·{" "}
                {home.sizeSqm}m²
              </p>
              <span className="chip bg-sky text-primary-deep">{t("home.lot", { n: home.lotId + 1 })}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label={t("home.design")} value={t(`home.designLabels.${home.design}`)} />
              <Stat label={t("home.interior")} value={t(`home.designLabels.${home.interior}`)} />
              <Stat label={t("home.deposit")} value={formatMoney(home.deposit)} />
              <Stat label={t("home.rent")} value={home.rent > 0 ? `${formatMoney(home.rent)}${t("common.perMonth")}` : "—"} />
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-card p-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{t("home.utilities")}</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Stat
                label={t("home.water")}
                value={
                  <span className="flex items-center gap-1">
                    <Droplets size={14} className="text-[#3aa6e0]" />
                    {formatMoney(st.usage.water * 0.9)}
                  </span>
                }
              />
              <Stat
                label={t("home.gas")}
                value={
                  <span className="flex items-center gap-1">
                    <Flame size={14} className="text-accent" />
                    {formatMoney(st.usage.gas * 1.2)}
                  </span>
                }
              />
              <Stat
                label={t("home.power")}
                value={
                  <span className="flex items-center gap-1">
                    <Zap size={14} className="text-[#e9b949]" />
                    {formatMoney(st.usage.power * 0.5)}
                  </span>
                }
              />
            </div>
            <p className="mt-2 text-[11px] font-semibold leading-relaxed text-muted">{t("home.usageHint")}</p>
          </div>

          <div className="rounded-2xl border border-line bg-card p-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat
                label={t("home.nextBill")}
                value={t("home.dueIn", {
                  t: `${(daysLeft(home.nextDueAt - now) / DAY_MS).toFixed(1)} ${t("common.days")}`,
                })}
              />
              <Stat
                label={t("home.monthly")}
                value={formatMoney(billOf(home, st.usage).total)}
              />
            </div>
            <Btn
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => act({ type: "use_utility", kind: "shower" })}
            >
              {t("home.shower")}
            </Btn>
            <Btn
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => act({ type: "use_utility", kind: "cook" })}
            >
              {t("home.cook")}
            </Btn>
          </div>

          {st.arrears > 0 && (
            <div className="rounded-2xl border border-danger/40 bg-danger/10 p-3">
              <p className="text-sm font-extrabold text-danger">
                {t("home.overdue")}: {formatMoney(st.arrears)}
              </p>
              {home.kind === "apartment" && st.arrearsSince && (
                <p className="mt-1 text-xs font-bold text-danger">
                  {t("home.evictIn", { d: Math.max(0, Math.ceil((EVICT_MS - (now - st.arrearsSince)) / DAY_MS)) })}
                </p>
              )}
              <Btn variant="danger" className="mt-2 w-full" onClick={() => act({ type: "pay_arrears" }, "toast.billsPaid")}>
                {t("home.payOverdue")}
              </Btn>
            </div>
          )}

          <div className="flex gap-2">
            <Btn
              className="flex-1"
              onClick={() => {
                onClose();
                commands.enterHome?.();
              }}
            >
              {t("home.inside")}
            </Btn>
            <Btn
              variant={confirmOut ? "danger" : "ghost"}
              className="flex-1"
              onClick={() => (confirmOut ? moveOut() : setConfirmOut(true))}
            >
              {confirmOut ? t("common.confirm") : t("home.moveOut")}
            </Btn>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="rounded-2xl bg-background p-4 text-sm font-bold leading-relaxed text-muted">{t("home.none")}</p>
          <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{t("home.freeLots")}</p>
          <div className="grid grid-cols-4 gap-2">
            {free.map((lot) => (
              <button
                key={lot}
                type="button"
                onClick={() => {
                  const pose = LOTS[lot];
                  setWaypoint({ x: pose.x, z: pose.z, label: t("home.lot", { n: lot + 1 }) });
                  openPanel("lot", { lot });
                }}
                className="btn-3d rounded-xl border border-line bg-card px-2 py-2 text-xs font-extrabold text-foreground hover:border-primary/60"
              >
                #{lot + 1}
              </button>
            ))}
          </div>
          {free.length === 0 && <p className="text-sm font-bold text-muted">{t("errors.lot_taken")}</p>}
        </div>
      )}

      {/* loan section */}
      <div className="mt-4 rounded-2xl border border-line bg-card p-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{t("home.loan")}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Stat label={t("home.creditLimit")} value={formatMoney(st?.loan.limit ?? 0)} />
          <Stat label={t("home.loanBalance")} value={formatMoney(st?.loan.balance ?? 0)} tone={(st?.loan.balance ?? 0) > 0 ? "bad" : "good"} />
        </div>
        <p className="mt-1.5 text-[11px] font-semibold text-muted">{t("home.interest")}</p>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            min={100}
            step={100}
            value={loanAmount}
            onChange={(e) => setLoanAmount(Number(e.target.value))}
            aria-label={t("home.borrowAmount")}
            className="w-28 rounded-xl border border-line bg-background px-3 py-2 text-sm font-extrabold text-foreground outline-none"
          />
          <Btn
            className="flex-1"
            disabled={busy || !st || loanAmount <= 0 || loanAmount > Math.max(0, st.loan.limit - st.loan.balance)}
            onClick={async () => {
              const ok = await act({ type: "take_loan", amount: loanAmount });
              if (ok) toast(gt("toast.loanTaken", { amount: formatMoney(loanAmount) }), "good");
            }}
          >
            {t("home.borrow")}
          </Btn>
          <Btn
            variant="ghost"
            className="flex-1"
            disabled={busy || !st || st.loan.balance <= 0 || money <= 0}
            onClick={async () => {
              const ok = await act({ type: "repay_loan", amount: Math.min(money, st?.loan.balance ?? 0) });
              if (ok) toast(gt("toast.loanRepaid"), "good");
            }}
          >
            {t("home.repay")}
          </Btn>
        </div>
      </div>
    </Sheet>
  );
}

export function HomePanel({ onClose }: { onClose: () => void }) {
  const panelLot = useGame((s) => s.panelLot);
  const home = useGame((s) => s.player?.state.home);
  if (typeof panelLot === "number" && (!home || home.lotId !== panelLot)) {
    return <LotView lot={panelLot} onClose={onClose} />;
  }
  return <HomeOverview onClose={onClose} />;
}
