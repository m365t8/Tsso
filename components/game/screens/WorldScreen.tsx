"use client";

import { PointerEvent as ReactPointerEvent, useEffect, useRef, WheelEvent as ReactWheelEvent } from "react";
import { Canvas } from "@react-three/fiber";
import { apiFetchHomes, apiLoadState } from "@/lib/game/api";
import { commands } from "@/lib/game/commands";
import { attachKeyboard, input } from "@/lib/game/input";
import { handleInteract } from "@/lib/game/interact";
import { connectRoom, disconnectRoom, updatePresence } from "@/lib/game/net";
import { runtime } from "@/lib/game/runtime";
import { useGame } from "@/lib/game/store";
import { Hud } from "../hud/Hud";
import { Scene } from "../three/Scene";

export default function WorldScreen() {
  const playerId = useGame((s) => s.player?.id);
  const serverCode = useGame((s) => s.serverCode);
  const avatar = useGame((s) => s.player?.avatar);
  const nickname = useGame((s) => s.player?.nickname);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => attachKeyboard(), []);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const w = window as unknown as { __tsso?: Record<string, unknown> };
    w.__tsso = { runtime, input, commands, store: useGame };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (e.key.toLowerCase() === "e") handleInteract();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* realtime room: one Supabase channel per 4-digit server code */
  useEffect(() => {
    if (!playerId) return;
    const p = useGame.getState().player;
    if (!p) return;
    connectRoom(serverCode, { id: p.id, nickname: p.nickname, avatar: p.avatar }, (peers) => {
      useGame.getState().setOnline(peers);
    });
    return () => {
      disconnectRoom();
      useGame.getState().setOnline([]);
    };
  }, [playerId, serverCode]);

  useEffect(() => {
    if (!avatar || !nickname) return;
    updatePresence(avatar, nickname);
  }, [avatar, nickname]);

  /* keep server-side economy fresh (bills, eviction, neighbors) */
  useEffect(() => {
    const stateTimer = setInterval(() => {
      void apiLoadState();
    }, 20000);
    const homesTimer = setInterval(() => {
      void apiFetchHomes();
    }, 15000);
    return () => {
      clearInterval(stateTimer);
      clearInterval(homesTimer);
    };
  }, []);

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    input.lookX += e.clientX - d.x;
    input.lookY += e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null;
  }

  function onWheel(e: ReactWheelEvent<HTMLDivElement>) {
    input.zoom += e.deltaY;
  }

  return (
    <main className="fixed inset-0 overflow-hidden bg-sky">
      <div
        className="game-canvas absolute inset-0 touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          camera={{ fov: 56, near: 0.3, far: 1500, position: [0, 16, 34] }}
        >
          <Scene />
        </Canvas>
      </div>
      <Hud />
    </main>
  );
}
