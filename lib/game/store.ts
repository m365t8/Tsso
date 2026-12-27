"use client";

import { create } from "zustand";
import { translate } from "./i18n";
import type { HouseListing, JobId, Lang, PlaceId, PublicPlayer, VehicleId } from "./types";

export type Screen = "auth" | "avatar" | "world";
export type PanelId = "vehicles" | "jobs" | "home" | "lot" | "place" | "server" | "settings" | null;

export type Prompt = {
  kind: "place" | "lot" | "home" | "vehicle" | "exit" | "ride";
  key: string;
  placeId?: PlaceId;
  lot?: number;
};

export type WorkState = {
  jobId: JobId | null;
  phase: "idle" | "station" | "pickup" | "dropoff";
  target: { x: number; z: number } | null;
  startedAt: number;
};

export type ToastItem = { id: number; text: string; tone: "good" | "bad" | "info" };

type GameStore = {
  hydrated: boolean;
  screen: Screen;
  player: PublicPlayer | null;
  homes: HouseListing[];
  lang: Lang;
  panel: PanelId;
  panelLot: number | null;
  panelPlace: PlaceId | null;
  serverCode: string;
  online: { id: string; nickname: string }[];
  toasts: ToastItem[];
  prompt: Prompt | null;
  location: string;
  riding: VehicleId | null;
  inside: boolean;
  spawnedVehicle: { id: VehicleId; work: boolean } | null;
  work: WorkState;
  busy: boolean;
  waypoint: { x: number; z: number; label: string } | null;

  setWaypoint: (w: { x: number; z: number; label: string } | null) => void;
  setHydrated: (v: boolean) => void;
  setScreen: (s: Screen) => void;
  setPlayer: (p: PublicPlayer | null) => void;
  setHomes: (h: HouseListing[]) => void;
  setLang: (l: Lang) => void;
  openPanel: (p: PanelId, opts?: { lot?: number | null; place?: PlaceId | null }) => void;
  closePanel: () => void;
  setServerCode: (c: string) => void;
  setOnline: (o: { id: string; nickname: string }[]) => void;
  toast: (text: string, tone?: ToastItem["tone"]) => void;
  dropToast: (id: number) => void;
  setPrompt: (p: Prompt | null) => void;
  setLocation: (l: string) => void;
  setRiding: (v: VehicleId | null) => void;
  setInside: (v: boolean) => void;
  setSpawnedVehicle: (v: { id: VehicleId; work: boolean } | null) => void;
  setWork: (w: Partial<WorkState>) => void;
  setBusy: (v: boolean) => void;
};

let toastSeq = 0;

export const useGame = create<GameStore>((set) => ({
  hydrated: false,
  screen: "auth",
  player: null,
  homes: [],
  lang: "en",
  panel: null,
  panelLot: null,
  panelPlace: null,
  serverCode: "0001",
  online: [],
  toasts: [],
  prompt: null,
  location: "campfire",
  riding: null,
  inside: false,
  spawnedVehicle: null,
  work: { jobId: null, phase: "idle", target: null, startedAt: 0 },
  busy: false,
  waypoint: null,

  setWaypoint: (w) => set({ waypoint: w }),
  setHydrated: (v) => set({ hydrated: v }),
  setScreen: (s) => set({ screen: s }),
  setPlayer: (p) =>
    set((st) => ({
      player: p,
      lang: p?.language ?? st.lang,
    })),
  setHomes: (h) => set({ homes: h }),
  setLang: (l) => set({ lang: l }),
  openPanel: (p, opts) =>
    set({
      panel: p,
      panelLot: opts?.lot ?? null,
      panelPlace: opts?.place ?? null,
    }),
  closePanel: () => set({ panel: null }),
  setServerCode: (c) => set({ serverCode: c }),
  setOnline: (o) => set({ online: o }),
  toast: (text, tone = "info") => {
    const id = ++toastSeq;
    set((st) => ({ toasts: [...st.toasts.slice(-3), { id, text, tone }] }));
    setTimeout(() => {
      set((st) => ({ toasts: st.toasts.filter((t) => t.id !== id) }));
    }, 3600);
  },
  dropToast: (id) => set((st) => ({ toasts: st.toasts.filter((t) => t.id !== id) })),
  setPrompt: (p) => set({ prompt: p }),
  setLocation: (l) => set({ location: l }),
  setRiding: (v) => set({ riding: v }),
  setInside: (v) => set({ inside: v }),
  setSpawnedVehicle: (v) => set({ spawnedVehicle: v }),
  setWork: (w) => set((st) => ({ work: { ...st.work, ...w } })),
  setBusy: (v) => set({ busy: v }),
}));

export function useT() {
  const lang = useGame((s) => s.lang);
  return (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars);
}
