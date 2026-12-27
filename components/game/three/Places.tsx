"use client";

import { ReactNode, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LAND_Y, PLACE_MAP } from "@/lib/game/world";
import type { PlaceId } from "@/lib/game/types";
import { PALETTE } from "./materials";
import { Ball, Box, Cone, Cyl, Flat, ToonMat } from "./parts";

function Wrap({ id, children }: { id: PlaceId | "campfire"; children: ReactNode }) {
  const p = PLACE_MAP[id];
  return (
    <group position={[p.x, LAND_Y, p.z]} rotation={[0, p.rot, 0]}>
      {children}
    </group>
  );
}

function Pad({ w, d, c = "#ece5d5" }: { w: number; d: number; c?: string }) {
  return <Box p={[0, 0.02, 0]} s={[w, 0.06, d]} c={c} />;
}

/* ------------------------------------------------------------------ campfire */

function Flame() {
  const g = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (g.current) {
      g.current.scale.set(1 + Math.sin(t * 9) * 0.08, 1 + Math.sin(t * 12) * 0.16, 1 + Math.cos(t * 10) * 0.08);
      g.current.rotation.y = t * 0.6;
    }
    if (light.current) light.current.intensity = 22 + Math.sin(t * 11) * 5;
  });
  return (
    <group>
      <group ref={g} position={[0, 0.5, 0]}>
        <Cone p={[0, 0.55, 0]} radius={0.95} h={1.7} c="#ff8a3d" emissive="#ff6a1a" ei={1.3} seg={6} />
        <Cone p={[0.35, 0.35, 0.15]} radius={0.6} h={1.2} c="#ffb340" emissive="#ff9a2a" ei={1.2} seg={6} />
        <Cone p={[-0.3, 0.4, -0.2]} radius={0.6} h={1.15} c="#ffb340" emissive="#ff9a2a" ei={1.2} seg={6} />
        <Cone p={[0, 0.35, 0]} radius={0.42} h={1.0} c="#ffe27a" emissive="#ffd24a" ei={1.4} seg={6} />
      </group>
      <pointLight ref={light} position={[0, 2.2, 0]} color="#ffb15c" intensity={22} distance={30} decay={1.6} />
    </group>
  );
}

function Campfire() {
  const stones = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return { x: Math.cos(a) * 2.1, z: Math.sin(a) * 2.1, s: 0.42 + (i % 3) * 0.08, c: i % 2 ? "#9aa1aa" : "#b7bcc4" };
  });
  const benches = [45, 135, 225, 315].map((deg) => (deg * Math.PI) / 180);
  return (
    <Wrap id="campfire">
      {stones.map((s, i) => (
        <Ball key={i} p={[s.x, 0.18, s.z]} radius={s.s} c={s.c} seg={7} />
      ))}
      <Cyl p={[0, 0.3, 0]} rt={0.28} rb={0.3} h={2.2} c={PALETTE.woodDark} r={[0, 0.5, Math.PI / 2]} seg={7} />
      <Cyl p={[0, 0.36, 0]} rt={0.28} rb={0.3} h={2.2} c={PALETTE.wood} r={[0.35, 2.2, Math.PI / 2]} seg={7} />
      <Cyl p={[0, 0.34, 0]} rt={0.26} rb={0.28} h={2.0} c={PALETTE.woodDark} r={[-0.3, 4.0, Math.PI / 2]} seg={7} />
      <Flame />
      {benches.map((a, i) => (
        <group key={i} position={[Math.cos(a) * 6.2, 0, Math.sin(a) * 6.2]} rotation={[0, -a + Math.PI / 2, 0]}>
          <Cyl p={[0, 0.5, 0]} rt={0.45} rb={0.45} h={3.6} c={PALETTE.wood} r={[0, 0, Math.PI / 2]} seg={8} />
          <Box p={[-1.2, 0.22, 0]} s={[0.5, 0.45, 1.0]} c={PALETTE.woodDark} />
          <Box p={[1.2, 0.22, 0]} s={[0.5, 0.45, 1.0]} c={PALETTE.woodDark} />
        </group>
      ))}
      {[30, 150, 270].map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return (
          <group key={i} position={[Math.cos(a) * 18, 0, Math.sin(a) * 18]} rotation={[0, -a, 0]}>
            <Cyl p={[0, 1.7, 0]} rt={0.2} rb={0.26} h={3.4} c="#6b7280" seg={8} />
            <Ball p={[0, 3.7, 0]} radius={0.55} c="#fff3b0" emissive="#ffe066" ei={0.9} seg={10} />
            <Cone p={[0, 4.2, 0]} radius={0.6} h={0.5} c="#4b5563" seg={8} />
          </group>
        );
      })}
    </Wrap>
  );
}

/* ---------------------------------------------------------------------- cafe */

function Cafe() {
  return (
    <Wrap id="cafe">
      <Flat p={[0, 0.04, 4]} radius={12} c="#f0e3c8" seg={28} />
      <Box p={[0, 2.5, 0]} s={[9, 5, 7]} c="#fff1d6" />
      <Box p={[0, 5.3, 0]} s={[9.8, 0.7, 7.8]} c="#a8623a" />
      <Box p={[0, 5.9, 0]} s={[6.4, 0.5, 5.6]} c="#c97b4a" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} p={[-4 + i * 1.7, 3.6, 4.05]} s={[1.7, 0.3, 1.4]} c={i % 2 ? "#fff8ec" : "#ff8a3d"} r={[0.35, 0, 0]} />
      ))}
      <Box p={[-3.1, 2.3, 3.55]} s={[2.2, 1.9, 0.2]} c={PALETTE.glass} />
      <Box p={[3.1, 2.3, 3.55]} s={[2.2, 1.9, 0.2]} c={PALETTE.glass} />
      <Box p={[0, 1.45, 3.6]} s={[1.5, 2.7, 0.25]} c="#8a5a3c" />
      <Ball p={[0, 1.6, 3.78]} radius={0.08} c="#ffd166" />
      <Cyl p={[0, 6.9, 0]} rt={1.3} rb={1.0} h={1.5} c="#ffffff" seg={14} />
      <Cyl p={[0, 7.7, 0]} rt={1.24} rb={1.24} h={0.2} c="#8a5a3c" seg={14} />
      <Cyl p={[1.35, 6.9, 0]} rt={0.12} rb={0.12} h={0.75} c="#ffffff" r={[Math.PI / 2, 0, 0]} seg={8} />
      {[-4.6, 4.6].map((x) => (
        <group key={x} position={[x, 0, 7.2]}>
          <Cyl p={[0, 0.8, 0]} rt={0.95} rb={0.9} h={0.14} c="#fff8ec" seg={14} />
          <Cyl p={[0, 0.4, 0]} rt={0.12} rb={0.16} h={0.8} c="#8a5a3c" seg={8} />
          <Cyl p={[0, 2.5, 0]} rt={0.06} rb={0.06} h={2.6} c="#c9c2b4" seg={6} />
          <Cone p={[0, 3.7, 0]} radius={1.9} h={1.0} c={x < 0 ? "#ff8a3d" : "#2fb3a2"} seg={10} />
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <Ball key={i} p={[-5.5 + i * 0.9, 0.45, 4.3]} radius={0.32} c={i === 1 ? "#ff6b6b" : PALETTE.leafDark} seg={8} />
      ))}
    </Wrap>
  );
}

/* ---------------------------------------------------------------- supermarket */

function Supermarket() {
  return (
    <Wrap id="supermarket">
      <Pad w={26} d={19} c="#e9e6dc" />
      <Box p={[0, 3.25, -0.5]} s={[16, 6.5, 11]} c="#eafaf5" />
      <Box p={[0, 6.4, -0.5]} s={[16.3, 1.2, 11.3]} c="#2fb3a2" />
      <Box p={[-3.2, 2.6, 5.1]} s={[8.6, 3.2, 0.2]} c={PALETTE.glass} />
      <Box p={[4.4, 1.55, 5.1]} s={[2.4, 3.0, 0.25]} c={PALETTE.glassDark} />
      <Box p={[4.4, 3.15, 5.25]} s={[3.0, 0.3, 1.2]} c="#2fb3a2" />
      <Box p={[-1, 4.9, 5.6]} s={[15, 0.35, 2.2]} c="#2fb3a2" />
      <Box p={[0, 6.3, 5.25]} s={[6.6, 1.5, 0.4]} c="#fff8ec" />
      <Box p={[0, 6.3, 5.5]} s={[1.5, 1.05, 0.2]} c="#ff9f43" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box key={i} p={[-5.6 + i * 2.25, 0.25, 8.4]} s={[1.4, 0.08, 1.5]} c={i % 2 ? "#8fd0ff" : "#ffd166"} />
      ))}
      {[-10.2, 10.2].map((x) => (
        <Cyl key={x} p={[x, 3.25, -0.5]} rt={0.55} rb={0.55} h={6.6} c="#d4efe8" seg={10} />
      ))}
      <Box p={[-4, 7.5, -2]} s={[2.4, 1.2, 2.4]} c="#c6d6dd" />
      <Box p={[4, 7.5, -2]} s={[2.4, 1.2, 2.4]} c="#c6d6dd" />
    </Wrap>
  );
}

/* ----------------------------------------------------------- convenience store */

function Convenience() {
  return (
    <Wrap id="convenience">
      <Pad w={17} d={14} c="#e9e6dc" />
      <Box p={[0, 2.3, 0]} s={[9, 4.6, 7]} c="#fdfdfd" />
      <Box p={[0, 4.3, 0]} s={[9.15, 0.65, 7.15]} c="#ff8a3d" />
      <Box p={[0, 3.55, 0]} s={[9.15, 0.5, 7.15]} c="#2fb3a2" />
      <Box p={[0, 5.0, 0]} s={[9.6, 0.45, 7.6]} c="#f4f4f5" />
      <Box p={[0, 5.2, 3.1]} s={[5.6, 1.1, 0.3]} c="#ffcf5c" emissive="#ffb703" ei={0.6} />
      <Box p={[-2.4, 4.9, 0] as [number, number, number]} s={[0.1, 0.1, 0.1]} c="#fff" />
      <Box p={[-2.4, 2.15, 3.55]} s={[4.4, 2.5, 0.2]} c={PALETTE.glass} />
      <Box p={[2.4, 1.65, 3.55]} s={[1.5, 2.6, 0.24]} c={PALETTE.glassDark} />
      <Box p={[5.2, 0.7, 3.4]} s={[1.4, 1.4, 1.0]} c="#e8f4ff" />
      <Box p={[5.2, 1.42, 3.4]} s={[1.5, 0.12, 1.1]} c="#4d96ff" />
      <Box p={[-5.6, 0.6, 3.2]} s={[0.9, 1.2, 0.9]} c="#c9d6ff" />
    </Wrap>
  );
}

/* ---------------------------------------------------------------------- mart */

function Mart() {
  return (
    <Wrap id="mart">
      <Pad w={34} d={26} c="#e4e4de" />
      <Box p={[0, 4, -1]} s={[22, 8, 13]} c="#dfe8f0" />
      <Box p={[0, 7.5, -1]} s={[22.3, 1.7, 13.3]} c="#ff9f43" />
      <Box p={[0, 8.7, -1]} s={[22.8, 0.5, 13.8]} c="#c9d3dc" />
      <Box p={[-2, 2.8, 5.6]} s={[15, 3.6, 0.25]} c={PALETTE.glass} />
      <Box p={[7, 1.9, 5.65]} s={[3.2, 3.6, 0.3]} c={PALETTE.glassDark} />
      <Box p={[6.5, 5.4, 7.2]} s={[8, 0.4, 3.2]} c="#ff9f43" />
      <Box p={[-4, 7.6, 5.8]} s={[8.4, 2.3, 0.4]} c="#ffffff" />
      <Cyl p={[-6.6, 7.6, 6.05]} rt={0.75} rb={0.75} h={0.25} c="#ff9f43" r={[Math.PI / 2, 0, 0]} seg={16} />
      <Box p={[-5.3, 7.6, 6.05]} s={[1.6, 0.3, 0.2]} c="#ff9f43" />
      <Box p={[-12.4, 0.7, 2]} s={[6, 1.4, 5]} c="#c2ccd6" />
      <Box p={[-12.4, 1.6, 4.6]} s={[6, 0.3, 1.2]} c="#9aa7b4" />
      {[0, 1, 2].map((i) => (
        <Box key={i} p={[12.2, 0.6 + i * 0.0, 3.5 - i * 2.3]} s={[1.6, 1.2, 1.6]} c={i === 1 ? "#ffd166" : "#e7c9a4"} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} p={[-7 + i * 3.6, 1.3, 11.2]} s={[1.1, 0.08, 1.7]} c="#8fd0ff" />
      ))}
    </Wrap>
  );
}

/* ------------------------------------------------------------------- airport */

function Airport() {
  return (
    <Wrap id="airport">
      <Pad w={30} d={22} c="#e6e9ee" />
      <Box p={[0, 3, 0]} s={[22, 6, 10]} c="#eef6ff" />
      <Cyl p={[0, 6.1, 0]} rt={5.4} rb={5.4} h={22} c="#7fc8f8" r={[0, 0, Math.PI / 2]} seg={18} />
      <Box p={[0, 3.9, 5.08]} s={[18, 2.2, 0.25]} c={PALETTE.glass} />
      <Box p={[-6.5, 1.5, 5.1]} s={[2.6, 3.0, 0.3]} c={PALETTE.glassDark} />
      <Box p={[6.5, 1.5, 5.1]} s={[2.6, 3.0, 0.3]} c={PALETTE.glassDark} />
      {[-9.4, 9.4].map((x) => (
        <Cyl key={x} p={[x, 3, 0]} rt={0.5} rb={0.5} h={6} c="#d7e9f7" seg={10} />
      ))}
      <group position={[14.5, 0, -2]}>
        <Cyl p={[0, 6, 0]} rt={1.7} rb={2.2} h={12} c="#eef6ff" seg={14} />
        <Cyl p={[0, 13.2, 0]} rt={3.0} rb={2.4} h={2.6} c={PALETTE.glass} seg={14} />
        <Cyl p={[0, 14.7, 0]} rt={0.2} rb={3.4} h={1.0} c="#4d96ff" seg={14} />
        <Cyl p={[0, 17.2, 0]} rt={0.09} rb={0.12} h={4.6} c="#9aa7b4" seg={6} />
        <Ball p={[0, 19.6, 0]} radius={0.35} c="#ff5a5a" emissive="#ff2d2d" ei={1} seg={8} />
      </group>
      <Box p={[0, 0.05, 19]} s={[96, 0.12, 13]} c="#5a6270" />
      {Array.from({ length: 9 }, (_, i) => (
        <Box key={i} p={[-36 + i * 9, 0.13, 19]} s={[4.6, 0.06, 0.6]} c="#f4f4f5" />
      ))}
      <Box p={[0, 0.13, 13.1]} s={[96, 0.06, 0.35]} c="#ffd166" />
      <Box p={[0, 0.13, 24.9]} s={[96, 0.06, 0.35]} c="#ffd166" />
      <group position={[-17, 0, 8]}>
        <Cyl p={[0, 3.2, 0]} rt={0.13} rb={0.16} h={6.4} c="#9aa7b4" seg={6} />
        <Cone p={[1.2, 6.1, 0]} radius={0.6} h={2.4} c="#ff6b35" r={[0, 0, Math.PI / 2]} seg={10} />
      </group>
    </Wrap>
  );
}

/* ---------------------------------------------------------------- university */

function University() {
  return (
    <Wrap id="university">
      <Pad w={32} d={24} c="#efe9dc" />
      <Box p={[0, 3.5, -1]} s={[18, 7, 11]} c="#f7efe2" />
      <Box p={[0, 7.4, -1]} s={[19, 0.9, 12]} c="#4d96ff" />
      <Ball p={[0, 8.2, -1]} radius={3.6} scale={[1, 0.65, 1]} c="#4d96ff" seg={16} />
      <Cyl p={[0, 8.9, -1]} rt={0.12} rb={0.18} h={1.6} c="#ffcf5c" seg={6} />
      {[-4.2, -1.4, 1.4, 4.2].map((x) => (
        <Cyl key={x} p={[x, 2.6, 5.6]} rt={0.55} rb={0.62} h={5.2} c="#fffaf0" seg={10} />
      ))}
      <Box p={[0, 5.4, 5.4]} s={[12.4, 0.9, 2.0]} c="#efe3cc" />
      <Cone p={[0, 7.1, 5.1]} radius={3.4} h={2.4} c="#f7efe2" r={[0, Math.PI / 4, 0]} seg={4} />
      <Cyl p={[0, 6.9, 6.1]} rt={0.65} rb={0.65} h={0.2} c="#ffffff" r={[Math.PI / 2, 0, 0]} seg={14} />
      {[-6.6, -4.4, 4.4, 6.6].map((x) => (
        <Box key={x} p={[x, 3.8, 4.55]} s={[1.5, 2.4, 0.2]} c={PALETTE.glass} />
      ))}
      <Box p={[0, 1.6, 4.55]} s={[2.2, 3.2, 0.25]} c="#8a5a3c" />
      <Box p={[13.5, 2.6, -3]} s={[8, 5.2, 8]} c="#f2e6d4" />
      <Box p={[13.5, 5.5, -3]} s={[8.8, 0.6, 8.8]} c="#6aa6f8" />
      {[-13, 13].map((x) => (
        <Cone key={x} p={[x, 3.2, 10]} radius={1.5} h={3.4} c={PALETTE.leafDark} seg={8} />
      ))}
    </Wrap>
  );
}

/* -------------------------------------------------------------------- school */

function School() {
  return (
    <Wrap id="school">
      <Pad w={28} d={22} c="#f2ead6" />
      <Box p={[0, 3, 0]} s={[13, 6, 9]} c="#ffe9a8" />
      <Box p={[0, 6.4, 0]} s={[13.8, 0.8, 9.8]} c="#e5533d" />
      <Box p={[-4.2, 8, -0.5]} s={[2.6, 3.6, 2.6]} c="#ffe9a8" />
      <Cone p={[-4.2, 10.8, -0.5]} radius={2.3} h={2.2} c="#e5533d" r={[0, Math.PI / 4, 0]} seg={4} />
      <Box p={[-4.2, 8.2, 0.85]} s={[1.0, 1.2, 0.2]} c="#8a5a3c" />
      <Cyl p={[2.4, 7.2, 0.4]} rt={0.85} rb={0.85} h={0.2} c="#ffffff" r={[Math.PI / 2, 0, 0]} seg={14} />
      {[-4.6, -2.2, 2.2, 4.6].map((x) => (
        <Box key={x} p={[x, 3.6, 4.55]} s={[1.6, 2.1, 0.2]} c={PALETTE.glass} />
      ))}
      <Box p={[0, 1.5, 4.6]} s={[2.4, 3.0, 0.25]} c="#a8623a" />
      <group position={[9, 0, 4]}>
        <Cyl p={[0, 4, 0]} rt={0.12} rb={0.16} h={8} c="#d9dde2" seg={8} />
        <Box p={[0.95, 7.2, 0]} s={[1.8, 1.1, 0.08]} c="#4d96ff" />
      </group>
      <group position={[8, 0, -4]}>
        {[-1.6, 1.6].map((x) => (
          <Cyl key={x} p={[x, 1.6, 0]} rt={0.1} rb={0.12} h={3.2} c="#7f8a94" seg={6} />
        ))}
        <Cyl p={[0, 3.2, 0]} rt={0.12} rb={0.12} h={3.6} c="#7f8a94" r={[0, 0, Math.PI / 2]} seg={6} />
        {[-1.0, 0.9].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Box p={[0, 2.9, 0]} s={[0.1, 0.7, 0.1]} c="#7f8a94" />
            <Box p={[0, 1.75, 0]} s={[0.7, 0.12, 0.4]} c="#ff8a3d" />
          </group>
        ))}
      </group>
    </Wrap>
  );
}

/* ------------------------------------------------------------------- parking */

function MiniCar({ x, z, c, flipped }: { x: number; z: number; c: string; flipped?: boolean }) {
  return (
    <group position={[x, 0, z]} rotation={[0, flipped ? Math.PI : 0, 0]}>
      <Box p={[0, 0.85, 0]} s={[3.4, 0.8, 1.7]} c={c} />
      <Box p={[-0.15, 1.45, 0]} s={[1.9, 0.7, 1.55]} c={c} />
      <Box p={[-0.15, 1.45, 0.79]} s={[1.6, 0.5, 0.08]} c={PALETTE.glass} />
      <Box p={[-0.15, 1.45, -0.79]} s={[1.6, 0.5, 0.08]} c={PALETTE.glass} />
      <Box p={[1.72, 0.75, 0.55]} s={[0.12, 0.28, 0.34]} c="#fff3b0" />
      <Box p={[1.72, 0.75, -0.55]} s={[0.12, 0.28, 0.34]} c="#fff3b0" />
      {[-1.1, 1.1].map((wx) =>
        [-0.78, 0.78].map((wz) => (
          <Cyl key={`${wx}${wz}`} p={[wx, 0.44, wz]} rt={0.42} rb={0.42} h={0.3} c="#2f3640" r={[Math.PI / 2, 0, 0]} seg={12} />
        )),
      )}
    </group>
  );
}

function Parking() {
  return (
    <Wrap id="parking">
      <Pad w={28} d={20} c="#6b7280" />
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} p={[-11.7 + i * 2.6, 0.07, 3.2]} s={[0.22, 0.05, 5]} c="#f4f4f5" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={`b${i}`} p={[-11.7 + i * 2.6, 0.07, -4.6]} s={[0.22, 0.05, 5]} c="#f4f4f5" />
      ))}
      <MiniCar x={-6.5} z={3.2} c="#ff6b6b" />
      <MiniCar x={1} z={3.2} c="#4d96ff" />
      <MiniCar x={6.2} z={-4.6} c="#8bd17c" flipped />
      <group position={[-11.6, 0, -5]}>
        <Box p={[0, 1.3, 0]} s={[2.4, 2.6, 2.4]} c="#ffe9a8" />
        <Cone p={[0, 3.3, 0]} radius={2.2} h={1.5} c="#ff8a3d" r={[0, Math.PI / 4, 0]} seg={4} />
        <Box p={[1.22, 1.5, 0]} s={[0.08, 1.1, 1.5]} c={PALETTE.glass} />
      </group>
      {[-9.5, 9.5].map((x) => (
        <group key={x} position={[x, 0, -5.5]}>
          <Box p={[0, 1.15, 0]} s={[1.1, 2.3, 0.7]} c="#f4f4f5" />
          <Box p={[0, 2.35, 0]} s={[1.3, 0.35, 0.9]} c="#2ec4b6" />
          <Box p={[0, 1.5, 0.38]} s={[0.5, 0.6, 0.06]} c="#2ec4b6" />
        </group>
      ))}
      <group position={[4, 0, -9.2]}>
        <Cyl p={[0, 1.2, 0]} rt={0.1} rb={0.12} h={2.4} c="#9aa7b4" seg={6} />
        <Box p={[0, 2.75, 0]} s={[2.4, 0.9, 0.2]} c="#ffc531" />
      </group>
    </Wrap>
  );
}

/* ---------------------------------------------------------------------- farm */

function Windmill() {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 0.9;
  });
  return (
    <group position={[-10, 0, -4]}>
      <Cyl p={[0, 4.2, 0]} rt={0.7} rb={1.7} h={8.4} c="#e8dcc4" seg={10} />
      <Cone p={[0, 9.0, 0]} radius={1.3} h={1.6} c="#e5533d" seg={10} />
      <group ref={blades} position={[0, 8.3, 0.9]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
            <Box p={[0, 2.2, 0]} s={[0.35, 3.6, 0.1]} c="#fff8ec" />
            <Box p={[0, 2.2, 0.01]} s={[0.5, 3.2, 0.06]} c="#f2e3c6" />
          </group>
        ))}
        <Cyl p={[0, 0, 0]} rt={0.35} rb={0.35} h={0.5} c="#8a5a3c" r={[Math.PI / 2, 0, 0]} seg={10} />
      </group>
    </group>
  );
}

function Farm() {
  const plants = Array.from({ length: 20 }, (_, i) => ({
    x: -6 + (i % 5) * 1.7,
    z: 9 + Math.floor(i / 5) * 2.2,
    c: i % 3 === 0 ? "#6cc94f" : i % 3 === 1 ? "#8fd96a" : "#ffb703",
  }));
  return (
    <Wrap id="farm">
      <Pad w={34} d={26} c="#e8dcc0" />
      <Box p={[-3, 3, -2]} s={[12, 6, 8]} c="#e5533d" />
      <Cone p={[-3, 7.6, -2]} radius={8.2} h={3.6} c="#8a3a2b" r={[0, Math.PI / 4, 0]} seg={4} />
      <Box p={[-3, 2.1, 2.05]} s={[3.6, 4.2, 0.22]} c="#fff8ec" />
      <Box p={[-3, 2.1, 2.1]} s={[0.3, 4.2, 0.25]} c="#e5533d" />
      <Box p={[-3, 3.2, 2.1]} s={[3.6, 0.3, 0.25]} c="#e5533d" />
      <Cyl p={[8.5, 4.5, -4]} rt={2.3} rb={2.5} h={9} c="#dfe8f0" seg={14} />
      <Ball p={[8.5, 9, -4]} radius={2.3} scale={[1, 0.6, 1]} c="#ffcf5c" seg={14} />
      <Box p={[-3, 7.0, -2]} s={[1.6, 1.6, 1.6]} c="#fff8ec" />
      <Windmill />
      {plants.map((pl, i) => (
        <Box key={i} p={[pl.x, 0.5, pl.z]} s={[0.42, 0.9, 0.42]} c={pl.c} />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <Box key={`soil${i}`} p={[0.4, 0.08, 9 + i * 2.2]} s={[10, 0.12, 1.2]} c="#b98a5a" />
      ))}
      {[0, 1, 2].map((i) => (
        <Cyl key={i} p={[12, 0.65 + (i === 2 ? 0.65 : 0), 3 + i * 0.2 + i]} rt={0.85} rb={0.85} h={1.3} c="#f2cf6b" r={[0, 0, Math.PI / 2]} seg={12} />
      ))}
    </Wrap>
  );
}

/* ------------------------------------------------------------------- factory */

function Smoke({ x, z }: { x: number; z: number }) {
  const g = useRef<THREE.Group>(null);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const phase = ((t * 0.35 + i / 4) % 1 + 1) % 1;
      m.position.y = 17 + phase * 9;
      m.position.x = x + Math.sin(t + i) * 0.8 + phase * 2;
      const s = 0.8 + phase * 2.2;
      m.scale.setScalar(s);
      const mat = m.material as THREE.MeshToonMaterial;
      mat.opacity = 0.75 * (1 - phase);
    });
  });
  return (
    <group ref={g}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffs.current[i] = el;
          }}
          position={[x, 17, z]}
        >
          <sphereGeometry args={[1, 9, 7]} />
          <meshToonMaterial color="#f1f5f9" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Factory() {
  return (
    <Wrap id="factory">
      <Pad w={34} d={26} c="#dcdcd6" />
      <Box p={[0, 4, -1]} s={[20, 8, 12]} c="#c9d3dc" />
      <Box p={[0, 8.3, -1]} s={[20.6, 0.7, 12.6]} c="#8d99a6" />
      {[-7, -2.6, 1.8, 6.2].map((x, i) => (
        <Box key={i} p={[x, 9.2, -1]} s={[4.2, 1.2, 12]} c="#aeb9c4" r={[0, 0, 0.3]} />
      ))}
      {[-4.6, 4.6].map((x) => (
        <group key={x}>
          <Cyl p={[x, 10, -4]} rt={1.05} rb={1.35} h={14} c="#b0bac4" seg={14} />
          <Cyl p={[x, 16.6, -4]} rt={1.1} rb={1.1} h={1.4} c="#e5533d" seg={14} />
          <Smoke x={x} z={-4} />
        </group>
      ))}
      {[-6.5, -3.9, 3.9, 6.5].map((x) => (
        <Box key={x} p={[x, 5, 5.08]} s={[2.0, 1.7, 0.2]} c={PALETTE.glass} />
      ))}
      <Box p={[0, 2.2, 5.1]} s={[4, 4.4, 0.3]} c="#4b5563" />
      <Box p={[0, 4.5, 5.25]} s={[4.8, 0.4, 0.9]} c="#ff9f43" />
      <Box p={[11.4, 1.4, 4]} s={[2.6, 2.8, 6]} c="#e2e8ee" r={[0, 0, 0.2]} />
      {[0, 1, 2].map((i) => (
        <Box key={i} p={[-11, 0.6, 4 + (i % 2) * 2]} s={[1.8, 1.2, 1.8]} c={i === 1 ? "#ffd166" : "#d7c3a3"} />
      ))}
    </Wrap>
  );
}

/* ---------------------------------------------------------------------- mine */

function Mine() {
  const crystals = [
    [-5.5, 1.1, 5.2, "#7fe0ff"],
    [5.6, 1.0, 5.4, "#ffd166"],
    [-8.6, 0.8, 2.2, "#c4b5fd"],
    [8.4, 0.9, 1.4, "#7fe0ff"],
    [-3.2, 0.7, 7.4, "#ffd166"],
    [3.4, 0.6, 7.6, "#c4b5fd"],
  ] as const;
  return (
    <Wrap id="mine">
      <Cone p={[0, 5.5, -3]} radius={14} h={12} c="#8d8a83" seg={7} />
      <Cone p={[-8, 3.6, -1]} radius={9} h={8} c="#9a968d" seg={7} />
      <Cone p={[8.5, 4, -4]} radius={10} h={9} c="#7f7c76" seg={7} />
      <Box p={[0, 2.2, 5.4]} s={[4.6, 4.4, 4]} c="#2b2f36" />
      <Box p={[-2.6, 2.3, 7.2]} s={[0.55, 4.6, 0.55]} c={PALETTE.woodDark} />
      <Box p={[2.6, 2.3, 7.2]} s={[0.55, 4.6, 0.55]} c={PALETTE.woodDark} />
      <Box p={[0, 4.8, 7.2]} s={[6.0, 0.6, 0.6]} c={PALETTE.wood} />
      <Box p={[-0.75, 0.1, 11]} s={[0.18, 0.14, 12]} c="#6b6f76" />
      <Box p={[0.75, 0.1, 11]} s={[0.18, 0.14, 12]} c="#6b6f76" />
      {[6, 8.5, 11, 13.5, 16].map((z) => (
        <Box key={z} p={[0, 0.07, z]} s={[2.2, 0.12, 0.3]} c={PALETTE.woodDark} />
      ))}
      <Box p={[0, 1.15, 12.4]} s={[2.2, 1.2, 2.8]} c="#6b6f76" />
      <Box p={[0, 1.1, 12.4]} s={[1.9, 0.9, 2.5]} c="#8b6a4a" />
      {crystals.map((c, i) => (
        <mesh key={i} position={[c[0], c[1], c[2]]} rotation={[0.4, i, 0.3]} castShadow>
          <octahedronGeometry args={[0.55 + (i % 2) * 0.2, 0]} />
          <ToonMat c={c[3]} emissive={c[3]} ei={0.65} />
        </mesh>
      ))}
      {[-4.5, 4.5].map((x) => (
        <group key={x} position={[x, 0, 9.6]}>
          <Cyl p={[0, 0.9, 0]} rt={0.12} rb={0.16} h={1.8} c="#6b5a48" seg={6} />
          <Ball p={[0, 2.0, 0]} radius={0.36} c="#fff3b0" emissive="#ffe066" ei={1.1} seg={8} />
        </group>
      ))}
    </Wrap>
  );
}

/* --------------------------------------------------------------------- beach */

function Beach() {
  const umbrellas = [
    { x: -8, z: 2, c: "#ff6b6b" },
    { x: -11, z: -3, c: "#4d96ff" },
    { x: 7.5, z: 3, c: "#ffcf5c" },
  ];
  return (
    <Wrap id="beach">
      <Flat p={[0, 0.05, 2]} radius={16} c="#f3e0a2" seg={30} />
      <Box p={[0, 1.7, -5]} s={[6.5, 3.4, 5]} c="#fff1d6" />
      <Cone p={[0, 4.6, -5]} radius={5.4} h={2.6} c="#d9b06a" seg={10} />
      <Box p={[0, 1.3, -2.45]} s={[1.6, 2.6, 0.2]} c="#a8623a" />
      <Box p={[-2.1, 2.1, -2.45]} s={[1.6, 1.1, 0.2]} c={PALETTE.glass} />
      {umbrellas.map((u, i) => (
        <group key={i} position={[u.x, 0, u.z]}>
          <Cyl p={[0, 1.5, 0]} rt={0.07} rb={0.09} h={3} c="#fff8ec" seg={6} />
          <Cone p={[0, 3.15, 0]} radius={2.3} h={1.1} c={u.c} seg={10} />
          <Box p={[1.1, 0.12, 0.8]} s={[1.1, 0.12, 2.0]} c="#fff8ec" r={[0, 0.5, 0]} />
          <Box p={[-0.9, 0.12, 1.0]} s={[1.1, 0.12, 2.0]} c="#8fd0ff" r={[0, -0.3, 0]} />
        </group>
      ))}
      {[-4.5, -3.5, 4.2].map((x, i) => (
        <Box key={i} p={[x, 1.05, 4.5 + i * 0.5]} s={[0.75, 2.2, 0.16]} c={["#ff8a3d", "#2ec4b6", "#ff6b6b"][i]} r={[0.18, 0, 0.1 * (i - 1)]} />
      ))}
      {[0, 1, 2].map((i) => (
        <Ball key={i} p={[-1.5 + i * 2.2, 0.4, 6.6]} radius={0.42} c={["#ff6b6b", "#ffcf5c", "#4d96ff"][i]} seg={10} />
      ))}
      <group position={[11, 0, -6]}>
        <Box p={[0, 1.2, 0]} s={[2.2, 0.25, 2.2]} c="#fff8ec" />
        <Box p={[-0.9, 2.2, 0]} s={[0.2, 2.4, 2.2]} c="#ff8a3d" r={[0, 0, 0.35]} />
        <Box p={[0.9, 2.2, 0]} s={[0.2, 2.4, 2.2]} c="#ff8a3d" r={[0, 0, -0.35]} />
        {[-0.9, 0.9].map((x) =>
          [-0.9, 0.9].map((z) => <Cyl key={`${x}${z}`} p={[x, 1.15, z]} rt={0.1} rb={0.12} h={2.3} c={PALETTE.wood} seg={6} />),
        )}
      </group>
    </Wrap>
  );
}

/* ------------------------------------------------------------------ military */

function Radar() {
  const dish = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (dish.current) dish.current.rotation.y += dt * 0.8;
  });
  return (
    <group position={[-6, 0, -6]}>
      <Cyl p={[0, 2, 0]} rt={0.35} rb={0.6} h={4} c="#5d7647" seg={10} />
      <group ref={dish} position={[0, 4.6, 0]}>
        <Ball p={[0, 0, 0.5]} radius={1.8} scale={[1, 1, 0.45]} c="#dfe8ee" seg={14} />
        <Cyl p={[0, 0, 1.4]} rt={0.08} rb={0.08} h={1.6} c="#9aa7b4" r={[Math.PI / 2, 0, 0]} seg={6} />
      </group>
    </group>
  );
}

function TankProp() {
  return (
    <group position={[8, 0, 6]} rotation={[0, -0.5, 0]}>
      <Box p={[0, 0.85, 0]} s={[4.2, 1.3, 2.6]} c="#6b7f4a" />
      <Box p={[0, 0.4, 1.35]} s={[4.6, 0.7, 0.5]} c="#3c4a2a" />
      <Box p={[0, 0.4, -1.35]} s={[4.6, 0.7, 0.5]} c="#3c4a2a" />
      <Cyl p={[-0.2, 1.85, 0]} rt={1.0} rb={1.1} h={0.9} c="#7d9358" seg={14} />
      <Cyl p={[1.9, 1.95, 0]} rt={0.24} rb={0.26} h={3.4} c="#5d7647" r={[0, 0, Math.PI / 2]} seg={10} />
      <Cyl p={[-0.6, 2.42, 0]} rt={0.42} rb={0.42} h={0.2} c="#3c4a2a" seg={10} />
    </group>
  );
}

function Military() {
  return (
    <Wrap id="military">
      <Pad w={34} d={26} c="#d6d6cc" />
      <Box p={[0, 2.5, -2]} s={[15, 5, 10]} c="#6f8a54" />
      <Cyl p={[0, 5, -2]} rt={5.2} rb={5.2} h={15} c="#5d7647" r={[0, 0, Math.PI / 2]} seg={18} />
      <Box p={[0, 1.9, 3.1]} s={[5, 3.8, 0.3]} c="#3c4a2a" />
      <Box p={[0, 4.2, 3.25]} s={[6, 0.5, 0.7]} c="#ffcf5c" />
      {[-5.5, 5.5].map((x) => (
        <Box key={x} p={[x, 3.6, 3.05]} s={[1.8, 1.1, 0.2]} c={PALETTE.glassDark} />
      ))}
      <group position={[9, 0, -7]}>
        {[
          [-1.3, -1.3],
          [1.3, -1.3],
          [-1.3, 1.3],
          [1.3, 1.3],
        ].map(([x, z], i) => (
          <Box key={i} p={[x, 3, z]} s={[0.35, 6, 0.35]} c="#5d7647" />
        ))}
        <Box p={[0, 4.4, 0]} s={[3.6, 0.3, 3.6]} c="#5d7647" />
        <Box p={[0, 6.4, 0]} s={[3.4, 2.6, 3.4]} c="#7d9a5e" />
        <Box p={[0, 6.6, 1.75]} s={[2.6, 1.0, 0.15]} c={PALETTE.glassDark} />
        <Cone p={[0, 8.6, 0]} radius={2.8} h={1.8} c="#5d7647" r={[0, Math.PI / 4, 0]} seg={4} />
        <Ball p={[0, 5.1, 0]} radius={0.42} c="#fff3b0" emissive="#ffe066" ei={1.1} seg={8} />
      </group>
      <Radar />
      <TankProp />
      {[0, 1, 2, 3, 4].map((i) => (
        <Ball key={i} p={[-6 + i * 1.5, 0.4, 8]} radius={0.55} scale={[1, 0.7, 0.8]} c="#c8b48a" seg={8} />
      ))}
      {[0, 1, 2].map((i) => (
        <Box key={`crate${i}`} p={[-11.5 + i * 0.2, 0.6 + i * 1.15, 4]} s={[1.9, 1.1, 1.9]} c={i % 2 ? "#8a9a6a" : "#a8b58a"} />
      ))}
    </Wrap>
  );
}

export function Places() {
  return (
    <group>
      <Campfire />
      <Cafe />
      <Supermarket />
      <Convenience />
      <Mart />
      <Airport />
      <University />
      <School />
      <Parking />
      <Farm />
      <Factory />
      <Mine />
      <Beach />
      <Military />
    </group>
  );
}
