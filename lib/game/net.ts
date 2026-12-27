"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { AvatarConfig, VehicleId } from "./types";

export type NetState = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  vehicle: VehicleId | null;
  inside: boolean;
};

export type RemotePeer = {
  id: string;
  nickname: string;
  avatar: AvatarConfig;
  target: NetState;
  recvAt: number;
};

const remotes = new Map<string, RemotePeer>();
let channel: RealtimeChannel | null = null;
let myId = "";
let peerListener: ((peers: { id: string; nickname: string }[]) => void) | null = null;
let lastSend = 0;
let lastHello = 0;

export function getRemote(id: string) {
  return remotes.get(id);
}

export function connectRoom(
  code: string,
  me: { id: string; nickname: string; avatar: AvatarConfig },
  onPeers: (peers: { id: string; nickname: string }[]) => void,
) {
  disconnectRoom();
  myId = me.id;
  peerListener = onPeers;

  const supabase = createClient();
  const ch = supabase.channel(`tsso-room-${code}`, {
    config: {
      presence: { key: me.id },
      broadcast: { self: false },
    },
  });

  ch.on("presence", { event: "sync" }, () => {
    const state = ch.presenceState() as Record<string, { nickname?: string; avatar?: AvatarConfig }[]>;
    const seen = new Set<string>();
    const list: { id: string; nickname: string }[] = [];
    for (const key of Object.keys(state)) {
      if (key === myId) continue;
      const meta = state[key]?.[0];
      if (!meta) continue;
      seen.add(key);
      list.push({ id: key, nickname: meta.nickname || "player" });
      const existing = remotes.get(key);
      if (existing) {
        if (meta.avatar) existing.avatar = meta.avatar;
      } else if (meta.avatar) {
        remotes.set(key, {
          id: key,
          nickname: meta.nickname || "player",
          avatar: meta.avatar,
          target: { x: 0, y: -999, z: 0, yaw: 0, speed: 0, vehicle: null, inside: false },
          recvAt: 0,
        });
      }
    }
    for (const key of Array.from(remotes.keys())) {
      if (!seen.has(key)) remotes.delete(key);
    }
    peerListener?.(list);
    const now = Date.now();
    if (now - lastHello > 400) {
      lastHello = now;
      ch.send({ type: "broadcast", event: "hello", payload: { id: myId } });
    }
  });

  ch.on("broadcast", { event: "st" }, ({ payload }: { payload: unknown }) => {
    const p = payload as Partial<NetState> & { id?: string };
    if (!p?.id || p.id === myId) return;
    const peer = remotes.get(p.id);
    if (!peer) return;
    peer.target = {
      x: Number(p.x) || 0,
      y: Number(p.y) || 0,
      z: Number(p.z) || 0,
      yaw: Number(p.yaw) || 0,
      speed: Number(p.speed) || 0,
      vehicle: (p.vehicle as VehicleId | null) ?? null,
      inside: Boolean(p.inside),
    };
    peer.recvAt = Date.now();
  });

  ch.on("broadcast", { event: "hello" }, () => {
    const now = Date.now();
    if (now - lastHello > 300) lastHello = now;
    lastSend = 0;
  });

  ch.subscribe((status: string) => {
    if (status === "SUBSCRIBED") {
      ch.track({ nickname: me.nickname, avatar: me.avatar }).catch(() => {});
    }
  });

  channel = ch;
}

export function disconnectRoom() {
  if (channel) {
    const ch = channel;
    channel = null;
    try {
      ch.untrack();
      ch.unsubscribe();
    } catch {
      // ignore
    }
  }
  remotes.clear();
  peerListener?.([]);
  peerListener = null;
}

export function updatePresence(avatar: AvatarConfig, nickname: string) {
  if (channel) channel.track({ nickname, avatar }).catch(() => {});
}

export function sendState(state: NetState, force = false) {
  if (!channel) return;
  const now = Date.now();
  if (!force && now - lastSend < 95) return;
  lastSend = now;
  channel.send({
    type: "broadcast",
    event: "st",
    payload: { id: myId, ...state },
  });
}

export function isConnected() {
  return Boolean(channel);
}
