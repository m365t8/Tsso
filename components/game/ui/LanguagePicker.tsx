"use client";

import { LANGUAGES } from "@/lib/game/catalog";
import type { Lang } from "@/lib/game/types";

export function LanguagePicker({
  value,
  onChange,
  label,
}: {
  value: Lang;
  onChange: (l: Lang) => void;
  label?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label ?? "Language"} className="flex flex-wrap gap-2">
      {LANGUAGES.map((l) => {
        const active = value === l.code;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(l.code)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition ${
              active
                ? "border-primary bg-primary text-white"
                : "border-line bg-card text-foreground hover:border-primary/60"
            }`}
          >
            <span className={`text-[10px] font-black tracking-wide ${active ? "text-white/75" : "text-muted"}`}>
              {l.flag}
            </span>
            {l.native}
          </button>
        );
      })}
    </div>
  );
}
