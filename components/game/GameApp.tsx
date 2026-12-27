"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { apiLoadState } from "@/lib/game/api";
import { isRtl } from "@/lib/game/i18n";
import { useGame } from "@/lib/game/store";
import { AuthScreen } from "./screens/AuthScreen";
import AvatarScreen from "./screens/AvatarScreen";

const WorldScreen = dynamic(() => import("./screens/WorldScreen"), {
  ssr: false,
  loading: () => <BootScreen />,
});

function BootScreen() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-floaty font-display text-5xl font-extrabold tracking-tight text-primary">Tsso</div>
        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-line">
          <div className="animate-shimmer h-full w-full bg-primary/50" />
        </div>
      </div>
    </main>
  );
}

export function GameApp() {
  const screen = useGame((s) => s.screen);
  const lang = useGame((s) => s.lang);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let alive = true;
    void apiLoadState().then((player) => {
      if (!alive) return;
      if (player) useGame.getState().setScreen("world");
      setBooting(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
  }, [lang]);

  if (booting) return <BootScreen />;
  if (screen === "auth") return <AuthScreen />;
  if (screen === "avatar") return <AvatarScreen firstTime={false} />;
  return <WorldScreen />;
}
