"use client";

import { resetRuntime } from "./runtime";
import { useGame } from "./store";
import { hasKey } from "./i18n";
import type { HouseListing, Lang, PublicPlayer } from "./types";

async function post(url: string, body: unknown) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  } catch {
    return { status: 0, data: {} as Record<string, unknown> };
  }
}

export async function apiLogin(nickname: string, password: string) {
  const { status, data } = await post("/api/auth/login", { nickname, password });
  if (status === 200 && data.player) {
    useGame.getState().setPlayer(data.player as PublicPlayer);
    return { ok: true as const };
  }
  return { ok: false as const, error: (data.error as string) || "generic" };
}

export async function apiSignup(nickname: string, password: string, language: Lang) {
  const { status, data } = await post("/api/auth/signup", { nickname, password, language });
  if (status === 200 && data.player) {
    useGame.getState().setPlayer(data.player as PublicPlayer);
    return { ok: true as const };
  }
  return { ok: false as const, error: (data.error as string) || "signup_failed" };
}

export async function apiLogout() {
  await post("/api/auth/logout", {});
  const st = useGame.getState();
  st.setPlayer(null);
  st.setOnline([]);
  st.setHomes([]);
  st.setSpawnedVehicle(null);
  st.setRiding(null);
  st.setInside(false);
  st.setWork({ jobId: null, phase: "idle", target: null, startedAt: 0 });
  st.setWaypoint(null);
  st.closePanel();
  st.setScreen("auth");
  resetRuntime();
}

export async function apiLoadState(): Promise<PublicPlayer | null> {
  try {
    let res = await fetch("/api/game/state", { cache: "no-store" });
    if (res.status === 401) {
      await new Promise((r) => setTimeout(r, 800));
      res = await fetch("/api/game/state", { cache: "no-store" });
    }
    if (!res.ok) return null;
    const data = await res.json();
    if (data.player) {
      useGame.getState().setPlayer(data.player as PublicPlayer);
      useGame.getState().setHomes((data.homes ?? []) as HouseListing[]);
      return data.player as PublicPlayer;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetchHomes() {
  try {
    const res = await fetch("/api/game/homes", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.homes)) useGame.getState().setHomes(data.homes as HouseListing[]);
  } catch {
    // ignore transient network errors
  }
}

export async function apiAction(action: Record<string, unknown>) {
  const store = useGame.getState();
  let { status, data } = await post("/api/game/action", action);
  if (status === 401) {
    // a concurrent session refresh can briefly reject the first request; retry once
    await new Promise((r) => setTimeout(r, 800));
    ({ status, data } = await post("/api/game/action", action));
  }
  if (status === 401) {
    store.setPlayer(null);
    store.setScreen("auth");
    return { ok: false as const, error: "unauthorized" };
  }
  if (data.player) store.setPlayer(data.player as PublicPlayer);
  if (Array.isArray(data.homes)) store.setHomes(data.homes as HouseListing[]);
  if (data.ok) return { ok: true as const };
  return { ok: false as const, error: (data.error as string) || "generic" };
}

export function errorMessage(t: (k: string, v?: Record<string, string | number>) => string, code: string) {
  const key = `errors.${code}`;
  return hasKey(key) ? t(key) : t("errors.generic");
}
