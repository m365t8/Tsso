"use client";

import { useState } from "react";
import { Radio, Users } from "lucide-react";
import { useGame, useT } from "@/lib/game/store";
import { Btn, Sheet } from "../ui/primitives";

export function ServerPanel({ onClose }: { onClose: () => void }) {
  const t = useT();
  const serverCode = useGame((s) => s.serverCode);
  const setServerCode = useGame((s) => s.setServerCode);
  const online = useGame((s) => s.online);
  const me = useGame((s) => s.player);
  const toast = useGame((s) => s.toast);
  const [value, setValue] = useState(serverCode);
  const valid = /^\d{4}$/.test(value);

  function join() {
    if (!valid) {
      toast(t("server.invalid"), "bad");
      return;
    }
    setServerCode(value);
    toast(t("toast.joinedServer", { n: value }), "good");
    onClose();
  }

  return (
    <Sheet title={t("server.title")} onClose={onClose}>
      <p className="text-sm font-semibold leading-relaxed text-muted">{t("server.desc")}</p>

      <div className="mt-4 rounded-2xl border border-line bg-card p-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{t("server.current")}</p>
        <p className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold tracking-[0.3em] text-primary-deep">
          <Radio size={20} className="text-primary" />
          {serverCode}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 4))}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          aria-label={t("server.title")}
          placeholder="0000"
          className="w-full rounded-2xl border border-line bg-background px-4 py-3 text-center font-display text-2xl font-extrabold tracking-[0.4em] text-foreground outline-none focus:border-primary"
        />
        <Btn variant="accent" className="shrink-0 px-5 py-3" onClick={join} disabled={!valid}>
          {t("server.join")}
        </Btn>
      </div>
      {!valid && value.length > 0 && <p className="mt-2 text-xs font-bold text-danger">{t("server.invalid")}</p>}

      <div className="mt-5">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">{t("server.players")}</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-sm font-extrabold text-primary-deep">
            <Users size={14} />
            {me?.nickname} · {t("hud.you")}
          </div>
          {online.map((p) => (
            <div key={p.id} className="flex items-center gap-2 rounded-xl bg-background px-3 py-2 text-sm font-bold text-foreground">
              <span className="size-2 rounded-full bg-leaf" />
              {p.nickname}
            </div>
          ))}
          {online.length === 0 && (
            <p className="rounded-xl bg-background px-3 py-3 text-sm font-semibold text-muted">{t("server.empty")}</p>
          )}
        </div>
      </div>
    </Sheet>
  );
}
