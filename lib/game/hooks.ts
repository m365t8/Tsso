"use client";

import { useEffect, useState } from "react";

/** Re-renders a component on a timer so countdowns stay fresh. */
export function useNow(interval = 500) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

function detectTouch() {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const noHover = window.matchMedia("(hover: none)").matches;
  const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const narrow = window.innerWidth <= 820;
  return coarse || noHover || narrow || (hasTouch && window.innerWidth <= 1024);
}

/** True on phones/tablets (and narrow windows), where the joystick replaces WASD. */
export function useIsTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const update = () => setTouch(detectTouch());
    update();
    const pointer = window.matchMedia("(pointer: coarse)");
    const hover = window.matchMedia("(hover: none)");
    pointer.addEventListener("change", update);
    hover.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      pointer.removeEventListener("change", update);
      hover.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return touch;
}
