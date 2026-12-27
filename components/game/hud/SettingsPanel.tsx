"use client";

import { Globe, LogOut, RotateCcw } from "lucide-react";
import { apiAction, apiLogout } from "@/lib/game/api";
import { commands } from "@/lib/game/commands";
import { useIsTouch } from "@/lib/game/hooks";
import { useGame, useT } from "@/lib/game/store";
import type { Lang } from "@/lib/game/types";
import { LanguagePicker } from "../ui/LanguagePicker";
import { Btn, Sheet, Stat } from "../ui/primitives";

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const t = useT();
  const player = useGame((s) => s.player);
  const lang = useGame((s) => s.lang);
  const isTouch = useIsTouch();

  async function changeLanguage(next: Lang) {
    useGame.getState().setLang(next);
    await apiAction({ type: "set_language", language: next });
  }

  return (
    <Sheet title={t("hud.settings")} onClose={onClose}>
      <p className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-muted">
        <Globe size={14} />
        {t("settings.language")}
      </p>
      <LanguagePicker value={lang} onChange={changeLanguage} label={t("settings.language")} />

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Stat label={t("settings.nickname")} value={player?.nickname ?? "—"} />
        <Stat
          label={t("settings.joined")}
          value={player ? new Date(player.createdAt).toLocaleDateString() : "—"}
        />
      </div>

      <div className="mt-5 rounded-2xl bg-background p-3 text-xs font-semibold leading-relaxed text-muted">
        {isTouch ? t("hud.hintTouch") : t("hud.hintPc")}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <Btn
          variant="ghost"
          onClick={() => {
            onClose();
            commands.recover?.();
          }}
        >
          <RotateCcw size={16} />
          {t("hud.unstuck")}
        </Btn>
        <Btn variant="danger" onClick={() => void apiLogout()}>
          <LogOut size={16} />
          {t("hud.logout")}
        </Btn>
      </div>
    </Sheet>
  );
}
