"use client";

export const input = {
  keys: new Set<string>(),
  joyX: 0,
  joyY: 0,
  run: false,
  jumpQueued: false,
  lookX: 0,
  lookY: 0,
  zoom: 0,
};

export function attachKeyboard() {
  const down = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
      return;
    }
    const k = e.key.toLowerCase();
    input.keys.add(k);
    if (e.code === "Space") {
      input.jumpQueued = true;
      e.preventDefault();
    }
    if (k === "shift") input.run = true;
  };
  const up = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    input.keys.delete(k);
    if (k === "shift") input.run = false;
  };
  const blur = () => {
    input.keys.clear();
    input.run = false;
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
  };
}

export function axisInput() {
  let x = 0;
  let y = 0;
  if (input.keys.has("w") || input.keys.has("arrowup")) y -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) y += 1;
  if (input.keys.has("a") || input.keys.has("arrowleft")) x -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) x += 1;
  const len = Math.hypot(x, y);
  if (len > 1) {
    x /= len;
    y /= len;
  }
  // joystick takes priority when active
  if (Math.hypot(input.joyX, input.joyY) > 0.08) {
    x = input.joyX;
    y = input.joyY;
  }
  return { x, y };
}

export function consumeLook() {
  const dx = input.lookX;
  const dy = input.lookY;
  input.lookX = 0;
  input.lookY = 0;
  return { dx, dy };
}

export function consumeZoom() {
  const z = input.zoom;
  input.zoom = 0;
  return z;
}

export function consumeJump() {
  if (!input.jumpQueued) return false;
  input.jumpQueued = false;
  return true;
}

export function isRunning() {
  return input.run || Math.hypot(input.joyX, input.joyY) > 0.88;
}
