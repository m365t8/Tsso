"use client";

import { PointerEvent as ReactPointerEvent, useRef } from "react";
import { input } from "@/lib/game/input";
import { useT } from "@/lib/game/store";

export function Joystick() {
  const t = useT();
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);

  function update(e: ReactPointerEvent<HTMLDivElement>) {
    const el = base.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2);
    let dy = (e.clientY - cy) / (r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    input.joyX = dx;
    input.joyY = dy;
    if (knob.current) knob.current.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`;
  }

  function end(e: ReactPointerEvent<HTMLDivElement>) {
    if (active.current !== e.pointerId) return;
    active.current = null;
    input.joyX = 0;
    input.joyY = 0;
    if (knob.current) knob.current.style.transform = "translate(0px, 0px)";
  }

  return (
    <div
      ref={base}
      role="application"
      aria-label={t("hud.hintTouch")}
      className="pointer-events-auto absolute bottom-5 left-4 size-32 touch-none rounded-full border border-white/70 bg-white/25 backdrop-blur-sm"
      onPointerDown={(e) => {
        e.stopPropagation();
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => {
        if (active.current === e.pointerId) update(e);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2">
        <div ref={knob} className="size-16 rounded-full bg-white/85 shadow-md" style={{ willChange: "transform" }} />
      </div>
    </div>
  );
}
