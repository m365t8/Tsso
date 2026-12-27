"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { LoaderCircle, Lock, User } from "lucide-react";
import { apiLogin, apiSignup, errorMessage } from "@/lib/game/api";
import { translate } from "@/lib/game/i18n";
import { useGame } from "@/lib/game/store";
import { LanguagePicker } from "../ui/LanguagePicker";

export function AuthScreen() {
  const lang = useGame((s) => s.lang);
  const setLang = useGame((s) => s.setLang);
  const setScreen = useGame((s) => s.setScreen);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    const res = mode === "login" ? await apiLogin(nickname, password) : await apiSignup(nickname, password, lang);
    setLoading(false);
    if (!res.ok) {
      setError(errorMessage(t, res.error));
      return;
    }
    setScreen(mode === "signup" ? "avatar" : "world");
  }

  function switchMode(next: "login" | "signup") {
    setMode(next);
    setError("");
  }

  return (
    <main className="relative flex min-h-dvh flex-col bg-background lg:flex-row">
      <section className="relative h-[38dvh] min-h-56 w-full overflow-hidden lg:h-auto lg:min-h-dvh lg:w-[54%]">
        <Image
          src="/images/hero-island.png"
          alt={t("auth.subtitle")}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 54vw"
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent lg:hidden" />
        <div className="absolute left-5 top-5 hidden items-center gap-2 rounded-full bg-white/85 px-4 py-2 backdrop-blur lg:flex">
          <span className="size-2.5 rounded-full bg-primary" />
          <span className="font-display text-lg font-extrabold tracking-tight text-foreground">Tsso</span>
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center px-5 pb-8 pt-2 lg:px-12 lg:py-10">
        <div className="w-full max-w-sm">
          <div className="mb-6">
            <p className="chip mb-3 w-fit bg-primary/10 text-primary-deep">3D Island Life</p>
            <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight text-foreground">Tsso</h1>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted">{t("auth.subtitle")}</p>
          </div>

          <div className="mb-4 flex rounded-2xl bg-card p-1 ui-shadow">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-extrabold transition ${
                  mode === m ? "bg-primary text-white" : "text-muted hover:text-foreground"
                }`}
              >
                {t(m === "login" ? "auth.login" : "auth.signup")}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3 rounded-3xl border border-line bg-card p-4 ui-shadow">
            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-muted">
                {t("auth.nickname")}
              </span>
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-background px-3">
                <User size={18} className="shrink-0 text-muted" />
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={16}
                  autoComplete="username"
                  placeholder={t("auth.nickname")}
                  className="w-full bg-transparent py-3 text-base font-bold text-foreground outline-none placeholder:font-semibold placeholder:text-muted/70"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-muted">
                {t("auth.password")}
              </span>
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-background px-3">
                <Lock size={18} className="shrink-0 text-muted" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  maxLength={72}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={t("auth.password")}
                  className="w-full bg-transparent py-3 text-base font-bold text-foreground outline-none placeholder:font-semibold placeholder:text-muted/70"
                />
              </div>
            </label>

            {error ? (
              <p role="alert" className="rounded-2xl bg-danger/10 px-3 py-2 text-sm font-bold text-danger">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading || !nickname.trim() || password.length < 6}
              className="btn-3d flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3.5 font-display text-lg font-extrabold text-white disabled:opacity-50"
            >
              {loading ? <LoaderCircle size={18} className="animate-spin" /> : null}
              {t(mode === "login" ? "auth.loginBtn" : "auth.signupBtn")}
            </button>

            <button
              type="button"
              onClick={() => switchMode(mode === "login" ? "signup" : "login")}
              className="block w-full pt-1 text-center text-xs font-extrabold text-primary-deep underline-offset-4 hover:underline"
            >
              {t(mode === "login" ? "auth.switchToSignup" : "auth.switchToLogin")}
            </button>
          </form>

          <p className="mt-4 text-pretty text-center text-xs font-semibold leading-relaxed text-muted">
            {t("auth.hint")}
          </p>

          <div className="mt-6">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">{t("auth.language")}</p>
            <LanguagePicker value={lang} onChange={setLang} label={t("auth.language")} />
          </div>
        </div>
      </section>
    </main>
  );
}
