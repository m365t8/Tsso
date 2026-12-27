"use client";

import { ComponentType } from "react";
import {
  Briefcase,
  CarTaxiFront,
  FlaskConical,
  GraduationCap,
  Navigation,
  Plane,
  School,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";
import { apiAction } from "@/lib/game/api";
import type { JobDef } from "@/lib/game/catalog";
import { commands } from "@/lib/game/commands";
import { formatMoney } from "@/lib/game/economy";
import { useNow } from "@/lib/game/hooks";
import { runtime } from "@/lib/game/runtime";
import { useGame, useT } from "@/lib/game/store";
import { gt } from "@/lib/game/text";
import { PLACE_MAP } from "@/lib/game/world";
import { Btn, Stars } from "../ui/primitives";

type IconType = ComponentType<{ size?: number | string; className?: string; strokeWidth?: number }>;

const ICONS: Record<JobDef["icon"], IconType> = {
  store: Store,
  cart: ShoppingCart,
  shopping: ShoppingBag,
  taxi: CarTaxiFront,
  truck: Truck,
  briefcase: Briefcase,
  graduation: GraduationCap,
  flask: FlaskConical,
  school: School,
  plane: Plane,
};

export function JobCard({ job, showWork = true }: { job: JobDef; showWork?: boolean }) {
  const t = useT();
  const now = useNow(500);
  const player = useGame((s) => s.player);
  const setWaypoint = useGame((s) => s.setWaypoint);
  const toast = useGame((s) => s.toast);
  const Icon = ICONS[job.icon];
  const selected = player?.state.job === job.id;
  const place = PLACE_MAP[job.place];
  const dist = Math.hypot(runtime.pos.x - place.x, runtime.pos.z - place.z);
  const atPlace = dist < place.r + 5;
  const readyIn = Math.max(0, (player?.state.lastTaskAt ?? 0) + job.shiftSeconds * 1000 - now);
  const home = player?.state.home;
  const blocked = Boolean(home && home.kind !== "apartment" && (player?.state.arrears ?? 0) > 0);

  async function select() {
    const res = await apiAction({ type: "choose_job", job: job.id });
    if (res.ok) toast(gt("toast.hired", { job: gt(`job.${job.id}`) }), "good");
    else toast(t("errors.generic"), "bad");
  }

  return (
    <div className={`rounded-2xl border p-3 ${selected ? "border-primary bg-primary/5" : "border-line bg-card"}`}>
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky text-primary-deep">
          <Icon size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-display text-base font-extrabold text-foreground">{t(`job.${job.id}`)}</p>
            <Stars n={job.difficulty} />
          </div>
          <p className="mt-0.5 text-xs font-bold text-muted">
            {t(`place.${job.place}`)} · {formatMoney(job.pay)} · {job.shiftSeconds}
            {t("common.sec")}
          </p>
          {job.mode === "drive" && <p className="mt-1 text-[11px] font-semibold text-muted">{t("jobs.driveHint")}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {selected ? (
              <span className="chip bg-primary text-white">{t("jobs.selected")}</span>
            ) : (
              <Btn className="px-3 py-1.5 text-xs" onClick={select}>
                {t("jobs.select")}
              </Btn>
            )}
            {selected && showWork && (
              <Btn
                variant="accent"
                className="px-3 py-1.5 text-xs"
                disabled={!atPlace || readyIn > 0 || blocked}
                onClick={() => commands.startWork?.(job.id)}
              >
                {readyIn > 0
                  ? t("jobs.nextIn", { s: Math.ceil(readyIn / 1000) })
                  : atPlace
                    ? t("jobs.workHere")
                    : `${t("jobs.workplace")} · ${Math.round(dist)}m`}
              </Btn>
            )}
            <Btn
              variant="ghost"
              className="px-2.5 py-1.5 text-xs"
              ariaLabel={t("hud.waypoint")}
              onClick={() => {
                setWaypoint({ x: place.x, z: place.z, label: t(`place.${place.id}`) });
                toast(t("hud.waypoint"), "info");
              }}
            >
              <Navigation size={14} />
            </Btn>
          </div>
          {selected && blocked && <p className="mt-1.5 text-xs font-bold text-danger">{t("errors.work_blocked")}</p>}
        </div>
      </div>
    </div>
  );
}
