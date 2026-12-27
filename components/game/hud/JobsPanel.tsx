"use client";

import { useState } from "react";
import { JOBS, JOB_MAP } from "@/lib/game/catalog";
import { apiAction } from "@/lib/game/api";
import { useGame, useT } from "@/lib/game/store";
import { gt } from "@/lib/game/text";
import { JobCard } from "./JobCard";
import { Btn, SegTabs, Sheet } from "../ui/primitives";

export function JobsPanel({ onClose }: { onClose: () => void }) {
  const t = useT();
  const player = useGame((s) => s.player);
  const toast = useGame((s) => s.toast);
  const [tab, setTab] = useState<"all" | "job">("all");
  const current = player?.state.job ? JOB_MAP[player.state.job] : null;

  async function quit() {
    const res = await apiAction({ type: "choose_job", job: null });
    if (res.ok) toast(gt("toast.quitJob"), "info");
  }

  return (
    <Sheet title={t("jobs.title")} onClose={onClose}>
      {current ? (
        <div className="mb-4 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{t("jobs.current")}</p>
          <JobCard job={current} />
          <Btn variant="ghost" className="w-full" onClick={quit}>
            {t("jobs.quit")}
          </Btn>
          <SegTabs
            value={tab}
            onChange={setTab}
            options={[
              { value: "all", label: t("jobs.title") },
              { value: "job", label: t("jobs.workHere") },
            ]}
          />
          {tab === "job" && (
            <div className="space-y-2 rounded-2xl bg-background p-3 text-sm font-semibold leading-relaxed text-muted">
              <p>
                {t(`place.${current.place}`)} · {t("jobs.shift")} {current.shiftSeconds}
                {t("common.sec")}
              </p>
              <p>{t("jobs.driveHint")}</p>
              <p>{t("jobs.estimate", { amount: `$${(current.pay * 14).toLocaleString()}` })}</p>
            </div>
          )}
        </div>
      ) : (
        <p className="mb-4 rounded-2xl bg-background p-3 text-sm font-bold text-muted">{t("jobs.none")}</p>
      )}

      {tab === "all" && (
        <div className="space-y-2.5">
          {JOBS.filter((job) => job.id !== current?.id).map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </Sheet>
  );
}
