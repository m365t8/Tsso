"use client";

import { commands } from "./commands";
import { useGame } from "./store";

/** Runs the context action for whatever the player is standing next to. */
export function handleInteract() {
  const st = useGame.getState();
  if (st.panel || st.busy) return;
  const p = st.prompt;
  if (!p) return;
  switch (p.kind) {
    case "place":
      if (p.placeId) st.openPanel("place", { place: p.placeId });
      break;
    case "lot":
      if (typeof p.lot === "number") st.openPanel("lot", { lot: p.lot });
      break;
    case "home":
      commands.enterHome?.();
      break;
    case "exit":
      commands.exitHome?.();
      break;
    case "vehicle":
      commands.mount?.();
      break;
    case "ride":
      commands.dismount?.();
      break;
  }
}
