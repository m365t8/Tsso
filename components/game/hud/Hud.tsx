"use client";

import { ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CarFront,
  CircleDollarSign,
  House,
  Navigation,
  Server,
  Settings,
  Shirt,
  X,
} from "lucide-react";
import { JOB_MAP, VEHICLE_MAP } from "@/lib/game/catalog";
import { commands } from "@/lib/game/commands";
import { DAY_MS, EVICT_MS, formatMoney } from "@/lib/game/economy";
import { useIsTouch, useNow } from "@/lib/game/hooks";
import { input } from "@/lib/game/input";
import { handleInteract } from "@/lib/game/interact";
import { runtime } from "@/lib/game/runtime";
import { useGame, useT } from "@/lib/game/store";
import { HomePanel } from "./HomePanel";
import { Joystick } from "./Joystick";
import { JobsPanel } from "./JobsPanel";
import { PlacePanel } from "./PlacePanel";
import { ServerPanel } from "./ServerPanel";
import { SettingsPanel } from "./SettingsPanel";
import { VehiclePanel } from "./VehiclePanel";

function HudBtn({
  icon,
  label,
  onClick,
  small,
  active,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  small?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pointer-events-auto btn-3d flex items-center gap-1.5 rounded-2xl font-extrabold ui-shadow ${
        small ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm"
      } ${active ? "bg-primary text-white" : "bg-card text-foreground"}`}
    >
      <span className={active ? "text-white" : "text-primary"}>{icon}</span>
      {label}
    </button>
  );
}

export function Hud() {
  const t = useT();
  const now = useNow(200);
  const isTouch = useIsTouch();
  const player = useGame((s) => s.player);
  const panel = useGame((s) => s.panel);
  const panelPlace = useGame((s) => s.panelPlace);
  const prompt = useGame((s) => s.prompt);
  const location = useGame((s) => s.location);
  const riding = useGame((s) => s.riding);
  const online = useGame((s) => s.online);
  const serverCode = useGame((s) => s.serverCode);
  const toasts = useGame((s) => s.toasts);
  const work = useGame((s) => s.work);
  const waypoint = useGame((s) => s.waypoint);
  const openPanel = useGame((s) => s.openPanel);
  const closePanel = useGame((s) => s.closePanel);
  const setScreen = useGame((s) => s.setScreen);
  const setWaypoint = useGame((s) => s.setWaypoint);

  const st = player?.state;
  const money = player?.money ?? 0;
  const job = st?.job ? JOB_MAP[st.job] : null;
  const workJob = work.jobId ? JOB_MAP[work.jobId] : null;
  const shiftMs = workJob ? workJob.shiftSeconds * 1000 : 1;
  const progress = work.phase === "station" && workJob ? Math.min(1, (now - work.startedAt) / shiftMs) : 0;
  const readyIn = job ? Math.max(0, (st?.lastTaskAt ?? 0) + job.shiftSeconds * 1000 - now) : 0;
  const flying = riding ? Boolean(VEHICLE_MAP[riding].flying) : false;
  const arrears = st?.arrears ?? 0;
  const home = st?.home ?? null;

  const locationLabel =
    location === "home"
      ? t("hud.inside")
      : location === "island"
        ? t("place.island")
        : t(`place.${location}`);

  function promptLabel() {
    if (!prompt) return "";
    switch (prompt.kind) {
      case "place":
        return t(prompt.key);
      case "lot":
        return `${t("home.lot", { n: (prompt.lot ?? 0) + 1 })} · ${t("home.forSale")}`;
      case "home":
        return t("home.inside");
      case "exit":
        return t("home.leaveInside");
      case "vehicle":
        return `${t("hud.getIn")} · ${t(prompt.key)}`;
      case "ride":
        return t("hud.getOff");
    }
  }

  function holdKey(key: string) {
    return {
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        input.keys.add(key);
      },
      onPointerUp: () => input.keys.delete(key),
      onPointerCancel: () => input.keys.delete(key),
      onPointerLeave: () => input.keys.delete(key),
    };
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none font-sans">
      {/* top-left: where am I + job + alerts */}
      <div className="absolute left-3 top-3 flex max-w-[62%] flex-col items-start gap-1.5">
        <div className="chip bg-white/90 text-foreground ui-shadow">
          <Navigation size={14} className="text-primary" />
          {locationLabel}
        </div>
        {job ? (
          <div className="chip bg-white/80 text-foreground">
            <Briefcase size={13} className="text-accent" />
            {t(`job.${job.id}`)}
          </div>
        ) : null}
        {arrears > 0 ? (
          <div className="chip bg-danger text-white">
            {t("home.overdue")} {formatMoney(arrears)}
          </div>
        ) : null}
        {home?.kind === "apartment" && arrears > 0 && st?.arrearsSince ? (
          <div className="chip bg-danger/90 text-white">
            {t("home.evictIn", { d: Math.max(0, Math.ceil((EVICT_MS - (now - st.arrearsSince)) / DAY_MS)) })}
          </div>
        ) : null}
      </div>

      {/* top-right: server + settings */}
      <div className="absolute right-3 top-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => openPanel("server")}
          className="pointer-events-auto btn-3d flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-xs font-extrabold text-foreground ui-shadow"
        >
          <Server size={14} className="text-primary" />
          <span className="tracking-widest">{serverCode}</span>
          <span className="text-muted">· {online.length + 1}</span>
        </button>
        <button
          type="button"
          aria-label={t("hud.settings")}
          onClick={() => openPanel("settings")}
          className="pointer-events-auto btn-3d grid size-10 place-items-center rounded-full bg-white/90 text-foreground ui-shadow"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* waypoint */}
      {waypoint ? (
        <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2 rounded-full bg-accent px-3.5 py-1.5 text-xs font-extrabold text-white ui-shadow">
          <Navigation size={13} />
          {waypoint.label} · {Math.round(Math.hypot(waypoint.x - runtime.pos.x, waypoint.z - runtime.pos.z))} m
          <button
            type="button"
            aria-label={t("common.close")}
            className="pointer-events-auto grid size-4 place-items-center rounded-full bg-white/25"
            onClick={() => setWaypoint(null)}
          >
            <X size={11} />
          </button>
        </div>
      ) : null}

      {/* toasts */}
      <div className="absolute left-1/2 top-14 z-30 flex w-[min(92vw,380px)] -translate-x-1/2 flex-col items-center gap-1.5">
        {toasts.map((to) => (
          <div
            key={to.id}
            role="status"
            className={`animate-pop max-w-full rounded-2xl px-4 py-2 text-center text-sm font-extrabold ui-shadow ${
              to.tone === "good" ? "bg-primary text-white" : to.tone === "bad" ? "bg-danger text-white" : "bg-foreground/85 text-white"
            }`}
          >
            {to.text}
          </div>
        ))}
      </div>

      {/* interaction prompt */}
      {prompt && !panel && work.phase === "idle" ? (
        <button
          type="button"
          onClick={handleInteract}
          className="pointer-events-auto btn-3d absolute bottom-36 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-foreground/85 px-4 py-2.5 text-sm font-extrabold text-white ui-shadow sm:bottom-28"
        >
          <kbd className="rounded-md bg-white/20 px-1.5 py-0.5 text-[11px] font-black">E</kbd>
          {promptLabel()}
        </button>
      ) : null}

      {/* work overlay */}
      {workJob && work.phase !== "idle" ? (
        <div className="pointer-events-auto absolute bottom-32 left-1/2 w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl bg-card/95 p-3 ui-shadow sm:bottom-24">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-sm font-extrabold text-foreground">{t(`job.${workJob.id}`)}</p>
            <button type="button" onClick={() => commands.cancelWork?.()} className="text-xs font-extrabold text-danger">
              {t("common.cancel")}
            </button>
          </div>
          {work.phase === "station" ? (
            <>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-200"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs font-bold text-muted">
                {t("jobs.working")} {Math.max(0, Math.ceil((shiftMs - (now - work.startedAt)) / 1000))}
                {t("common.sec")}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-xs font-extrabold text-primary-deep">
                {work.phase === "pickup" ? t("jobs.pickUp") : t("jobs.dropOff")}
              </p>
              {!riding ? <p className="mt-1 text-xs font-extrabold text-accent">{t("jobs.inVehicle")}</p> : null}
              {work.target ? (
                <p className="mt-1 text-xs font-bold text-muted">
                  {Math.round(Math.hypot(work.target.x - runtime.pos.x, work.target.z - runtime.pos.z))} m
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      {job && work.phase === "idle" && readyIn > 0 ? (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 rounded-full bg-foreground/70 px-3 py-1 text-xs font-extrabold text-white sm:bottom-20">
          {t("jobs.nextIn", { s: Math.ceil(readyIn / 1000) })}
        </div>
      ) : null}

      {/* bottom-left: money + main buttons */}
      <div className={`absolute left-3 flex flex-col items-start gap-2 ${isTouch ? "bottom-44" : "bottom-3"}`}>
        <div className="flex items-center gap-2 rounded-full bg-card px-4 py-2 ui-shadow">
          <CircleDollarSign size={18} className="text-primary" />
          <span className="font-display text-lg font-extrabold leading-none text-foreground">{formatMoney(money)}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <HudBtn icon={<Shirt size={18} />} label={t("hud.avatar")} onClick={() => setScreen("avatar")} />
          <HudBtn
            icon={<CarFront size={18} />}
            label={t("hud.vehicles")}
            onClick={() => openPanel("vehicles")}
            active={panel === "vehicles"}
          />
          <HudBtn
            icon={<Server size={18} />}
            label={t("hud.server")}
            onClick={() => openPanel("server")}
            active={panel === "server"}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <HudBtn small icon={<House size={15} />} label={t("hud.home")} onClick={() => openPanel("home")} />
          <HudBtn small icon={<Briefcase size={15} />} label={t("hud.jobs")} onClick={() => openPanel("jobs")} />
        </div>
      </div>

      {/* desktop hint */}
      {!isTouch && !prompt && work.phase === "idle" && !panel ? (
        <div className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 rounded-full bg-foreground/55 px-3.5 py-1.5 text-[11px] font-bold text-white lg:block">
          {t("hud.hintPc")}
        </div>
      ) : null}

      {/* touch controls */}
      {isTouch ? <Joystick /> : null}
      {isTouch ? (
        <div className="absolute bottom-6 right-4 flex flex-col items-end gap-3">
          {flying ? (
            <>
              <button
                type="button"
                aria-label={t("hud.jump")}
                {...holdKey(" ")}
                className="pointer-events-auto grid size-14 touch-none place-items-center rounded-full bg-white/90 text-foreground ui-shadow active:bg-primary active:text-white"
              >
                <ArrowUp size={22} />
              </button>
              <button
                type="button"
                aria-label={t("common.close")}
                {...holdKey("shift")}
                className="pointer-events-auto grid size-14 touch-none place-items-center rounded-full bg-white/90 text-foreground ui-shadow active:bg-primary active:text-white"
              >
                <ArrowDown size={22} />
              </button>
            </>
          ) : !riding ? (
            <button
              type="button"
              aria-label={t("hud.jump")}
              onPointerDown={(e) => {
                e.preventDefault();
                input.jumpQueued = true;
              }}
              className="pointer-events-auto grid size-20 touch-none place-items-center rounded-full bg-white/90 text-foreground ui-shadow active:bg-primary active:text-white"
            >
              <span className="flex flex-col items-center gap-0.5">
                <ArrowUp size={24} />
                <span className="text-[11px] font-extrabold">{t("hud.jump")}</span>
              </span>
            </button>
          ) : null}
        </div>
      ) : null}

      {/* panels */}
      {panel === "vehicles" ? <VehiclePanel onClose={closePanel} /> : null}
      {panel === "jobs" ? <JobsPanel onClose={closePanel} /> : null}
      {panel === "home" || panel === "lot" ? <HomePanel onClose={closePanel} /> : null}
      {panel === "place" && panelPlace ? <PlacePanel place={panelPlace} onClose={closePanel} /> : null}
      {panel === "server" ? <ServerPanel onClose={closePanel} /> : null}
      {panel === "settings" ? <SettingsPanel onClose={closePanel} /> : null}
    </div>
  );
}
