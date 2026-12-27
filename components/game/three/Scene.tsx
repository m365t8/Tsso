"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { runtime } from "@/lib/game/runtime";
import { useGame } from "@/lib/game/store";
import { Beacons } from "./Beacons";
import { Interior } from "./Interior";
import { Lots } from "./Houses";
import { Places } from "./Places";
import { PlayerRig } from "./PlayerRig";
import { Clouds, Forest, Palms, Rocks } from "./Props";
import { RemotePlayers } from "./RemotePlayers";
import { Ocean, Roads, SkyDome, Terrain } from "./Terrain";

function SunLight() {
  const light = useRef<THREE.DirectionalLight>(null);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    l.position.set(runtime.pos.x + 70, 110, runtime.pos.z + 45);
    l.target.position.set(runtime.pos.x, 0, runtime.pos.z);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={light}
      intensity={2.2}
      color="#fff5e0"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-65}
      shadow-camera-right={65}
      shadow-camera-top={65}
      shadow-camera-bottom={-65}
      shadow-camera-near={20}
      shadow-camera-far={280}
      shadow-bias={-0.0006}
      shadow-normalBias={0.04}
    />
  );
}

export function Scene() {
  const home = useGame((s) => s.player?.state.home);
  return (
    <>
      <color attach="background" args={["#c4e9ff"]} />
      <fog attach="fog" args={["#d3f0ff", 240, 620]} />
      <hemisphereLight args={["#e6f6ff", "#8fce7e", 1.05]} />
      <ambientLight intensity={0.35} color="#ffffff" />
      <SunLight />
      <SkyDome />
      <Clouds />
      <Terrain />
      <Ocean />
      <Roads />
      <Forest />
      <Palms />
      <Rocks />
      <Places />
      <Lots />
      {home && <Interior sizeSqm={home.sizeSqm} theme={home.interior} />}
      <PlayerRig />
      <RemotePlayers />
      <Beacons />
    </>
  );
}
