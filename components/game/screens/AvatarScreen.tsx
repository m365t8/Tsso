"use client";

import { useState } from "react";
import { ArrowLeft, Dices, LoaderCircle } from "lucide-react";
import { apiAction } from "@/lib/game/api";
import {
  ACCESSORY_STYLES,
  AVATAR_LIMITS,
  DEFAULT_AVATAR,
  FACE_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  HAT_STYLES,
  PANTS_COLORS,
  PANTS_STYLES,
  SHOE_STYLES,
  SKINS,
  TOP_COLORS,
  TOP_STYLES,
  WATCH_STYLES,
  clampAvatar,
} from "@/lib/game/catalog";
import { translate } from "@/lib/game/i18n";
import { useGame } from "@/lib/game/store";
import type { AvatarConfig } from "@/lib/game/types";
import { AvatarPreview } from "../three/AvatarPreview";
import { Btn } from "../ui/primitives";

function Chips({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <button
            key={o + i}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={value === i}
            className={`rounded-full border px-3 py-1.5 text-xs font-extrabold transition ${
              value === i ? "border-primary bg-primary text-white" : "border-line bg-card text-foreground hover:border-primary/60"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Swatches({
  label,
  colors,
  value,
  onChange,
}: {
  label: string;
  colors: string[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {colors.map((c, i) => (
          <button
            key={c + i}
            type="button"
            onClick={() => onChange(i)}
            aria-label={`${label} ${i + 1}`}
            aria-pressed={value === i}
            style={{ backgroundColor: c }}
            className={`size-8 rounded-full border-2 transition ${
              value === i ? "border-primary ring-2 ring-primary/30" : "border-white shadow-sm"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-muted">
        <span>{label}</span>
        <span className="text-sm text-foreground">
          {value} {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
    </label>
  );
}

export default function AvatarScreen({ firstTime }: { firstTime: boolean }) {
  const player = useGame((s) => s.player);
  const lang = useGame((s) => s.lang);
  const setScreen = useGame((s) => s.setScreen);
  const toast = useGame((s) => s.toast);
  const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v);
  const [avatar, setAvatar] = useState<AvatarConfig>(() => clampAvatar(player?.avatar, DEFAULT_AVATAR));
  const [saving, setSaving] = useState(false);

  const update = (patch: Partial<AvatarConfig>) => setAvatar((a) => ({ ...a, ...patch }));

  const hairOpts = HAIR_STYLES.map((s) => t(`style.hair.${s}`));
  const faceOpts = FACE_STYLES.map((s) => t(`style.face.${s}`));
  const hatOpts = HAT_STYLES.map((s) => t(`style.hat.${s}`));
  const accOpts = ACCESSORY_STYLES.map((s) => t(`style.acc.${s}`));
  const watchOpts = WATCH_STYLES.map((s) => t(`style.watch.${s}`));
  const topOpts = TOP_STYLES.map((s) => t(`style.top.${s}`));
  const pantsOpts = PANTS_STYLES.map((s) => t(`style.pants.${s}`));
  const shoeOpts = SHOE_STYLES.map((s) => t(`style.shoes.${s}`));

  async function save() {
    if (saving) return;
    setSaving(true);
    const res = await apiAction({ type: "set_avatar", avatar });
    setSaving(false);
    if (!res.ok) {
      toast(t("errors.generic"), "bad");
      return;
    }
    toast(t("toast.avatarSaved"), "good");
    setScreen("world");
  }

  function randomize() {
    const pick = (n: number) => Math.floor(Math.random() * n);
    setAvatar({
      age: AVATAR_LIMITS.age.min + Math.floor(Math.random() * 40),
      height: AVATAR_LIMITS.height.min + Math.floor(Math.random() * (AVATAR_LIMITS.height.max - AVATAR_LIMITS.height.min)),
      weight: AVATAR_LIMITS.weight.min + Math.floor(Math.random() * 70),
      face: pick(FACE_STYLES.length),
      skin: pick(SKINS.length),
      hair: pick(HAIR_STYLES.length),
      hairColor: pick(HAIR_COLORS.length),
      top: pick(TOP_STYLES.length),
      topColor: pick(TOP_COLORS.length),
      pants: pick(PANTS_STYLES.length),
      pantsColor: pick(PANTS_COLORS.length),
      hat: pick(HAT_STYLES.length),
      accessory: pick(ACCESSORY_STYLES.length),
      watch: pick(WATCH_STYLES.length),
      shoes: pick(SHOE_STYLES.length),
    });
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background lg:flex-row">
      <section className="relative h-[42dvh] min-h-64 w-full shrink-0 overflow-hidden bg-sky lg:sticky lg:top-0 lg:h-dvh lg:w-[46%]">
        <AvatarPreview avatar={avatar} />
        <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2">
          {!firstTime ? (
            <button
              type="button"
              onClick={() => setScreen("world")}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 text-sm font-extrabold text-foreground shadow"
            >
              <ArrowLeft size={16} />
              {t("hud.menu")}
            </button>
          ) : null}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4">
          <div className="rounded-full bg-white/85 px-4 py-1.5 font-display text-sm font-extrabold text-primary-deep shadow backdrop-blur">
            {player?.nickname}
          </div>
        </div>
      </section>

      <section className="flex-1 px-5 pb-28 pt-5 lg:max-h-dvh lg:overflow-y-auto lg:px-10 lg:pb-10">
        <div className="mx-auto max-w-xl space-y-5">
          <header>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">{t("avatar.title")}</h1>
            <p className="mt-1 text-sm font-semibold text-muted">{t("avatar.subtitle")}</p>
          </header>

          <div className="space-y-4 rounded-3xl border border-line bg-card p-4 ui-shadow">
            <Slider
              label={t("avatar.age")}
              value={avatar.age}
              min={AVATAR_LIMITS.age.min}
              max={AVATAR_LIMITS.age.max}
              unit={t("avatar.years")}
              onChange={(v) => update({ age: v })}
            />
            <Slider
              label={t("avatar.height")}
              value={avatar.height}
              min={AVATAR_LIMITS.height.min}
              max={AVATAR_LIMITS.height.max}
              unit={t("avatar.cm")}
              onChange={(v) => update({ height: v })}
            />
            <Slider
              label={t("avatar.weight")}
              value={avatar.weight}
              min={AVATAR_LIMITS.weight.min}
              max={AVATAR_LIMITS.weight.max}
              unit={t("avatar.kg")}
              onChange={(v) => update({ weight: v })}
            />
          </div>

          <div className="space-y-4 rounded-3xl border border-line bg-card p-4 ui-shadow">
            <Swatches label={t("avatar.skin")} colors={SKINS} value={avatar.skin} onChange={(v) => update({ skin: v })} />
            <Swatches
              label={t("avatar.hairColor")}
              colors={HAIR_COLORS}
              value={avatar.hairColor}
              onChange={(v) => update({ hairColor: v })}
            />
            <Chips label={t("avatar.face")} options={faceOpts} value={avatar.face} onChange={(v) => update({ face: v })} />
            <Chips label={t("avatar.hair")} options={hairOpts} value={avatar.hair} onChange={(v) => update({ hair: v })} />
            <Chips label={t("avatar.hat")} options={hatOpts} value={avatar.hat} onChange={(v) => update({ hat: v })} />
            <Chips
              label={t("avatar.accessory")}
              options={accOpts}
              value={avatar.accessory}
              onChange={(v) => update({ accessory: v })}
            />
            <Chips label={t("avatar.watch")} options={watchOpts} value={avatar.watch} onChange={(v) => update({ watch: v })} />
          </div>

          <div className="space-y-4 rounded-3xl border border-line bg-card p-4 ui-shadow">
            <Chips label={t("avatar.top")} options={topOpts} value={avatar.top} onChange={(v) => update({ top: v })} />
            <Swatches
              label={t("avatar.topColor")}
              colors={TOP_COLORS}
              value={avatar.topColor}
              onChange={(v) => update({ topColor: v })}
            />
            <Chips label={t("avatar.pants")} options={pantsOpts} value={avatar.pants} onChange={(v) => update({ pants: v })} />
            <Swatches
              label={t("avatar.pantsColor")}
              colors={PANTS_COLORS}
              value={avatar.pantsColor}
              onChange={(v) => update({ pantsColor: v })}
            />
            <Chips label={t("avatar.shoes")} options={shoeOpts} value={avatar.shoes} onChange={(v) => update({ shoes: v })} />
          </div>
        </div>
      </section>

      <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card/95 px-5 py-3 backdrop-blur lg:left-[46%]">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <Btn variant="ghost" onClick={randomize} ariaLabel={t("avatar.random")} className="shrink-0 px-3">
            <Dices size={18} />
            <span className="hidden sm:inline">{t("avatar.random")}</span>
          </Btn>
          <Btn variant="primary" onClick={save} disabled={saving} className="flex-1 py-3 font-display text-base">
            {saving ? <LoaderCircle size={18} className="animate-spin" /> : null}
            {t("avatar.enter")}
          </Btn>
        </div>
      </footer>
    </main>
  );
}
