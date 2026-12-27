"use client";

import { JOBS } from "@/lib/game/catalog";
import { useT } from "@/lib/game/store";
import type { PlaceId } from "@/lib/game/types";
import { JobCard } from "./JobCard";
import { Sheet } from "../ui/primitives";

export function PlacePanel({ place, onClose }: { place: PlaceId; onClose: () => void }) {
  const t = useT();
  const jobs = JOBS.filter((j) => j.place === place);

  return (
    <Sheet title={t(`place.${place}`)} onClose={onClose}>
      {jobs.length ? (
        <div className="space-y-2.5">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-background p-4 text-sm font-bold leading-relaxed text-muted">
          {t("jobs.noneHere")}
        </div>
      )}
    </Sheet>
  );
}
