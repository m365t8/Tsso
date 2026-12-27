"use client";

import { translate } from "./i18n";
import { useGame } from "./store";

/** Translate using the currently active player's language outside React components. */
export function gt(key: string, vars?: Record<string, string | number>) {
  const s = useGame.getState();
  return translate(s.player?.language ?? s.lang, key, vars);
}
