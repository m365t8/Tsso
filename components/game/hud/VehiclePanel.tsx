"use client";

import { useState } from "react";
import { ArrowDownToLine, CircleDollarSign, Gauge } from "lucide-react";
import { apiAction } from "@/lib/game/api";
import { SHOP_VEHICLES, VEHICLE_MAP, VEHICLES } from "@/lib/game/catalog";
import { commands } from "@/lib/game/commands";
import { formatMoney, sellPrice } from "@/lib/game/economy";
import { useGame, useT } from "@/lib/game/store";
import { gt } from "@/lib/game/text";
import type { VehicleId } from "@/lib/game/types";
import { Btn, SegTabs, Sheet } from "../ui/primitives";

const CAT_ORDER = ["scooter", "bike", "moto", "car", "ev", "air", "military"] as const;

function VehicleRow({
  id,
  owned,
  money,
  spawnedId,
  riding,
  onAction,
  confirm,
  setConfirm,
}: {
  id: VehicleId;
  owned: boolean;
  money: number;
  spawnedId: VehicleId | null;
  riding: VehicleId | null;
  onAction: (id: VehicleId, kind: "spawn" | "buy" | "sell") => void;
  confirm: VehicleId | null;
  setConfirm: (v: VehicleId | null) => void;
}) {
  const t = useT();
  const def = VEHICLE_MAP[id];
  const isSpawned = spawnedId === id;
  const isRiding = riding === id;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
      <span className="size-5 shrink-0 rounded-full border border-white shadow-sm" style={{ backgroundColor: def.color }} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-extrabold text-foreground">{t(`veh.v.${id}`)}</p>
        <p className="flex items-center gap-2 text-[11px] font-bold text-muted">
          <Gauge size={12} />
          {t("veh.speed", { n: def.speed * 3 })}
          <span className="text-line">|</span>
          {t(`veh.cat.${def.category}`)}
        </p>
      </div>
      {owned ? (
        <div className="flex shrink-0 items-center gap-1.5">
          {confirm === id ? (
            <Btn variant="danger" className="px-2.5 py-1.5 text-xs" onClick={() => onAction(id, "sell")}>
              {t("veh.sellFor", { amount: formatMoney(sellPrice(def.price)) })}
            </Btn>
          ) : (
            <Btn variant="ghost" className="px-2.5 py-1.5 text-xs" onClick={() => setConfirm(id)}>
              {t("common.sell")}
            </Btn>
          )}
          <Btn
            variant={isSpawned ? "ghost" : "primary"}
            className="px-2.5 py-1.5 text-xs"
            onClick={() => onAction(id, "spawn")}
          >
            {isRiding ? t("veh.riding") : isSpawned ? t("veh.putAway") : t("veh.spawn")}
          </Btn>
        </div>
      ) : (
        <Btn
          variant="accent"
          className="shrink-0 px-2.5 py-1.5 text-xs"
          disabled={money < def.price}
          onClick={() => onAction(id, "buy")}
        >
          <CircleDollarSign size={14} />
          {formatMoney(def.price)}
        </Btn>
      )}
    </div>
  );
}

export function VehiclePanel({ onClose }: { onClose: () => void }) {
  const t = useT();
  const player = useGame((s) => s.player);
  const spawned = useGame((s) => s.spawnedVehicle);
  const riding = useGame((s) => s.riding);
  const toast = useGame((s) => s.toast);
  const [tab, setTab] = useState<"garage" | "shop">("garage");
  const [confirm, setConfirm] = useState<VehicleId | null>(null);
  const money = player?.money ?? 0;
  const owned = player?.state.vehicles ?? [];

  async function onAction(id: VehicleId, kind: "spawn" | "buy" | "sell") {
    const st = useGame.getState();
    if (kind === "buy") {
      const res = await apiAction({ type: "buy_vehicle", vehicle: id });
      if (res.ok) toast(gt("toast.bought"), "good");
      else toast(gt(`errors.${res.error}`), "bad");
      return;
    }
    if (kind === "sell") {
      setConfirm(null);
      if (riding === id) commands.dismount?.();
      if (spawned?.id === id) st.setSpawnedVehicle(null);
      const res = await apiAction({ type: "sell_vehicle", vehicle: id });
      if (res.ok) toast(gt("toast.sold", { amount: formatMoney(sellPrice(VEHICLE_MAP[id].price)) }), "good");
      else toast(gt(`errors.${res.error}`), "bad");
      return;
    }
    // spawn / put away
    if (spawned?.id === id) {
      if (riding) commands.dismount?.();
      st.setSpawnedVehicle(null);
      return;
    }
    if (riding) commands.dismount?.();
    st.setSpawnedVehicle({ id, work: false });
    await apiAction({ type: "set_vehicle", vehicle: id });
    st.closePanel();
  }

  const workVehicles = VEHICLES.filter((v) => v.work);

  return (
    <Sheet title={t("veh.title")} onClose={onClose}>
      <div className="mb-4">
        <SegTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: "garage", label: t("veh.garage") },
            { value: "shop", label: t("veh.shop") },
          ]}
        />
      </div>

      {tab === "garage" ? (
        <div className="space-y-2.5">
          {owned.length === 0 ? (
            <p className="rounded-2xl bg-background p-4 text-sm font-bold text-muted">{t("veh.empty")}</p>
          ) : (
            owned.map((id) => (
              <VehicleRow
                key={id}
                id={id}
                owned
                money={money}
                spawnedId={spawned?.id ?? null}
                riding={riding}
                onAction={onAction}
                confirm={confirm}
                setConfirm={setConfirm}
              />
            ))
          )}
          <div className="mt-4 rounded-2xl border border-dashed border-line p-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{t("veh.workOnly")}</p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">{t("veh.workOnlyDesc")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {workVehicles.map((v) => (
                <span key={v.id} className="chip bg-sky text-primary-deep">
                  {t(`veh.v.${v.id}`)} · {t(`job.${v.job}`)}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="flex items-center gap-2 text-sm font-extrabold text-primary-deep">
            <ArrowDownToLine size={16} />
            {formatMoney(money)}
          </p>
          {CAT_ORDER.map((cat) => {
            const items = SHOP_VEHICLES.filter((v) => v.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat}>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">{t(`veh.cat.${cat}`)}</p>
                <div className="space-y-2">
                  {items.map((v) => (
                    <VehicleRow
                      key={v.id}
                      id={v.id}
                      owned={owned.includes(v.id)}
                      money={money}
                      spawnedId={spawned?.id ?? null}
                      riding={riding}
                      onAction={onAction}
                      confirm={confirm}
                      setConfirm={setConfirm}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}
