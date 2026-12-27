"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VEHICLE_MAP } from "@/lib/game/catalog";
import type { VehicleId } from "@/lib/game/types";
import { PALETTE } from "./materials";
import { Ball, Box, Cone, Cyl, ToonMat } from "./parts";

function Wheel({ x, z, r = 0.4, w = 0.28, c = "#2f3640" }: { x: number; z: number; r?: number; w?: number; c?: string }) {
  return (
    <>
      <Cyl p={[x, r, z]} rt={r} rb={r} h={w} c={c} r={[0, 0, Math.PI / 2]} seg={16} />
      <Cyl p={[x + Math.sign(x) * (w / 2 + 0.01), r, z]} rt={r * 0.55} rb={r * 0.55} h={0.05} c="#cbd5e1" r={[0, 0, Math.PI / 2]} seg={12} />
    </>
  );
}

function BikeWheel({ z, r = 0.33 }: { z: number; r?: number }) {
  return (
    <mesh position={[0, r, z]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[r - 0.06, 0.06, 8, 18]} />
      <ToonMat c="#2f3640" />
    </mesh>
  );
}

function Rotor({ y, z = 0, length = 7, speed = 10, color = "#94a3b8" }: { y: number; z?: number; length?: number; speed?: number; color?: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
  });
  return (
    <group ref={ref} position={[0, y, z]}>
      <Box p={[0, 0, 0]} s={[length, 0.07, 0.26]} c={color} />
      <Box p={[0, 0, 0]} s={[0.26, 0.07, length]} c={color} />
      <Cyl p={[0, 0.06, 0]} rt={0.16} rb={0.2} h={0.2} c="#64748b" seg={10} />
    </group>
  );
}

function CarBody({
  color,
  accent,
  len = 3.5,
  wid = 1.7,
  bodyH = 0.72,
  cabLen = 1.9,
  cabZ = -0.25,
  cabH = 0.68,
  wheelR = 0.4,
  ev,
}: {
  color: string;
  accent: string;
  len?: number;
  wid?: number;
  bodyH?: number;
  cabLen?: number;
  cabZ?: number;
  cabH?: number;
  wheelR?: number;
  ev?: boolean;
}) {
  const wheelBase = len * 0.3;
  const bodyY = wheelR + bodyH / 2 + 0.08;
  const cabY = bodyY + bodyH / 2 + cabH / 2 - 0.05;
  return (
    <group>
      <Box p={[0, bodyY, 0]} s={[wid, bodyH, len]} c={color} />
      <Box p={[0, cabY, cabZ]} s={[wid * 0.88, cabH, cabLen]} c={color} />
      <Box p={[0, cabY + 0.02, cabZ + cabLen / 2 + 0.01]} s={[wid * 0.72, cabH * 0.66, 0.06]} c={PALETTE.glass} />
      <Box p={[0, cabY + 0.02, cabZ - cabLen / 2 - 0.01]} s={[wid * 0.72, cabH * 0.66, 0.06]} c={PALETTE.glass} />
      <Box p={[wid * 0.44 + 0.01, cabY + 0.02, cabZ]} s={[0.06, cabH * 0.6, cabLen * 0.78]} c={PALETTE.glass} />
      <Box p={[-wid * 0.44 - 0.01, cabY + 0.02, cabZ]} s={[0.06, cabH * 0.6, cabLen * 0.78]} c={PALETTE.glass} />
      <Box p={[0, bodyY - 0.05, len / 2 + 0.01]} s={[wid * 0.9, 0.2, 0.1]} c={ev ? accent : "#3c4a5a"} />
      <Box p={[0, bodyY + 0.16, len / 2 + 0.02]} s={[wid * 0.5, 0.1, 0.06]} c={accent} />
      {[-wid * 0.32, wid * 0.32].map((x) => (
        <Box key={x} p={[x, bodyY + 0.06, len / 2 + 0.02]} s={[0.3, 0.16, 0.08]} c="#fff3b0" emissive="#ffe066" ei={0.5} />
      ))}
      {[-wid * 0.32, wid * 0.32].map((x) => (
        <Box key={`r${x}`} p={[x, bodyY + 0.1, -len / 2 - 0.02]} s={[0.3, 0.14, 0.07]} c="#e5533d" emissive="#e5533d" ei={0.4} />
      ))}
      {[-wheelBase, wheelBase].map((z) =>
        [-wid / 2, wid / 2].map((x) => <Wheel key={`${x}${z}`} x={x} z={z} r={wheelR} />),
      )}
    </group>
  );
}

function Taxi({ color, accent }: { color: string; accent: string }) {
  return (
    <group>
      <CarBody color={color} accent={accent} />
      <Box p={[0, 2.06, -0.2]} s={[0.72, 0.2, 0.34]} c="#fff8ec" emissive="#ffe066" ei={0.4} />
      <Box p={[0, 1.12, 0.2]} s={[1.74, 0.2, 2.2]} c="#1f2937" />
    </group>
  );
}

function Freight({ color, accent }: { color: string; accent: string }) {
  return (
    <group>
      <Box p={[0, 1.85, 2.1]} s={[2.0, 1.9, 1.8]} c={accent} />
      <Box p={[0, 2.15, 3.0]} s={[1.8, 0.8, 0.08]} c={PALETTE.glass} />
      <Box p={[0, 0.95, 2.2]} s={[2.1, 0.5, 2.3]} c="#334155" />
      <Box p={[0, 2.0, -1.0]} s={[2.2, 2.5, 4.8]} c={color} />
      <Box p={[0, 2.0, -1.0]} s={[2.24, 0.4, 4.84]} c={accent} />
      <Box p={[0, 0.75, 0]} s={[2.0, 0.3, 6.0]} c="#334155" />
      {[2.4, -0.2, -2.6].map((z) =>
        [-1.05, 1.05].map((x) => <Wheel key={`${x}${z}`} x={x} z={z} r={0.5} w={0.36} />),
      )}
    </group>
  );
}

function Airliner({ color, accent }: { color: string; accent: string }) {
  return (
    <group>
      <Cyl p={[0, 2.6, 0]} rt={0.95} rb={0.95} h={10} c={color} r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cone p={[0, 2.6, 5.8]} radius={0.95} h={1.8} c={color} r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cone p={[0, 2.9, -5.6]} radius={0.85} h={2.0} c={color} r={[-Math.PI / 2, 0, 0]} seg={18} />
      <Box p={[0, 2.6, 0]} s={[6.2, 0.22, 2.2]} c={PALETTE.metal} />
      <Box p={[0, 2.3, 0]} s={[13, 0.18, 2.6]} c={PALETTE.metal} />
      {[-4.2, 4.2].map((x) => (
        <Cyl key={x} p={[x, 1.75, 0.6]} rt={0.5} rb={0.5} h={2.2} c="#94a3b8" r={[Math.PI / 2, 0, 0]} seg={14} />
      ))}
      <Box p={[0, 4.9, -5.0]} s={[0.22, 2.8, 1.9]} c={accent} />
      <Box p={[0, 3.9, -5.3]} s={[4.4, 0.2, 1.4]} c={PALETTE.metal} />
      <Box p={[0, 2.75, 1.5]} s={[1.92, 0.28, 5.6]} c="#1f2937" />
      <Box p={[0, 1.4, 0.6]} s={[1.0, 0.3, 2.2]} c="#475569" />
    </group>
  );
}

function model(id: VehicleId) {
  const def = VEHICLE_MAP[id];
  const c = def.color;
  const a = def.accent;
  switch (id) {
    case "kick_scooter":
    case "e_kick_scooter":
      return (
        <group scale={1.3}>
          <Box p={[0, 0.17, 0]} s={[0.22, 0.07, 0.95]} c={a} />
          <Cyl p={[0, 0.66, 0.4]} rt={0.035} rb={0.04} h={1.0} c={c} r={[0.16, 0, 0]} seg={8} />
          <Box p={[0, 1.14, 0.32]} s={[0.5, 0.05, 0.07]} c={a} />
          <Cyl p={[0, 0.15, 0.43]} rt={0.15} rb={0.15} h={0.1} c="#2f3640" r={[0, 0, Math.PI / 2]} seg={14} />
          <Cyl p={[0, 0.15, -0.43]} rt={0.15} rb={0.15} h={0.1} c="#2f3640" r={[0, 0, Math.PI / 2]} seg={14} />
          {id === "e_kick_scooter" && (
            <>
              <Box p={[0, 0.24, -0.05]} s={[0.2, 0.09, 0.55]} c={c} />
              <Ball p={[0, 1.05, 0.4]} radius={0.08} c="#fff3b0" emissive="#ffe066" ei={0.9} seg={8} />
            </>
          )}
        </group>
      );
    case "bicycle":
    case "e_bike":
      return (
        <group>
          <BikeWheel z={0.5} />
          <BikeWheel z={-0.5} />
          <Box p={[0, 0.62, 0.08]} s={[0.06, 0.08, 0.78]} c={c} r={[0.22, 0, 0]} />
          <Box p={[0, 0.58, -0.28]} s={[0.06, 0.5, 0.08]} c={c} r={[-0.25, 0, 0]} />
          <Box p={[0, 0.85, 0.44]} s={[0.06, 0.45, 0.08]} c={c} />
          <Box p={[0, 1.08, 0.42]} s={[0.52, 0.05, 0.06]} c={a} />
          <Box p={[0, 0.98, -0.36]} s={[0.24, 0.08, 0.34]} c="#2f3640" />
          {id === "e_bike" && (
            <>
              <Box p={[0, 0.66, -0.12]} s={[0.16, 0.2, 0.4]} c={a} />
              <Ball p={[0, 0.9, 0.52]} radius={0.07} c="#fff3b0" emissive="#ffe066" ei={0.8} seg={8} />
            </>
          )}
        </group>
      );
    case "motorcycle":
      return (
        <group>
          <Cyl p={[0, 0.34, 0.74]} rt={0.34} rb={0.34} h={0.2} c="#2f3640" r={[0, 0, Math.PI / 2]} seg={16} />
          <Cyl p={[0, 0.34, -0.72]} rt={0.34} rb={0.34} h={0.24} c="#2f3640" r={[0, 0, Math.PI / 2]} seg={16} />
          <Box p={[0, 0.74, 0]} s={[0.42, 0.5, 1.5]} c={c} />
          <Ball p={[0, 1.02, 0.3]} radius={0.32} scale={[0.7, 0.75, 1.35]} c={c} seg={14} />
          <Box p={[0, 1.0, -0.4]} s={[0.38, 0.16, 0.8]} c="#1f2937" />
          <Box p={[0, 1.05, 0.78]} s={[0.62, 0.06, 0.07]} c={a} />
          <Ball p={[0, 0.95, 0.86]} radius={0.11} c="#fff3b0" emissive="#ffe066" ei={0.8} seg={10} />
          <Cyl p={[0.26, 0.5, -0.7]} rt={0.09} rb={0.11} h={1.2} c="#94a3b8" r={[Math.PI / 2 - 0.1, 0, 0]} seg={10} />
        </group>
      );
    case "small_car":
      return <CarBody color={c} accent={a} len={3.4} wid={1.65} />;
    case "small_ev":
      return <CarBody color={c} accent={a} len={3.4} wid={1.65} cabH={0.78} ev />;
    case "mid_car":
      return <CarBody color={c} accent={a} len={4.2} wid={1.8} cabLen={2.2} />;
    case "mid_ev":
      return <CarBody color={c} accent={a} len={4.2} wid={1.8} cabLen={2.3} cabH={0.76} ev />;
    case "large_car":
      return <CarBody color={c} accent={a} len={4.9} wid={1.95} bodyH={0.95} cabLen={3.0} cabH={0.95} cabZ={-0.35} wheelR={0.46} />;
    case "large_ev":
      return <CarBody color={c} accent={a} len={4.9} wid={1.95} bodyH={0.95} cabLen={3.0} cabH={0.95} cabZ={-0.35} wheelR={0.46} ev />;
    case "sports_car":
      return (
        <group>
          <CarBody color={c} accent={a} len={4.3} wid={1.9} bodyH={0.52} cabLen={1.5} cabH={0.44} cabZ={-0.3} wheelR={0.37} />
          <Box p={[0, 1.26, -2.02]} s={[1.8, 0.08, 0.42]} c={a} />
          <Box p={[-0.7, 1.08, -2.0]} s={[0.08, 0.34, 0.3]} c={a} />
          <Box p={[0.7, 1.08, -2.0]} s={[0.08, 0.34, 0.3]} c={a} />
          <Box p={[0, 0.58, 0.4]} s={[1.92, 0.08, 2.6]} c={a} />
        </group>
      );
    case "helicopter":
      return (
        <group>
          <Ball p={[0, 1.75, 0.1]} radius={1.0} scale={[0.95, 0.95, 1.5]} c={c} seg={18} />
          <Ball p={[0, 1.8, 1.2]} radius={0.72} scale={[0.95, 0.9, 0.95]} c={PALETTE.glass} seg={14} />
          <Cyl p={[0, 1.9, -2.9]} rt={0.24} rb={0.42} h={3.6} c={c} r={[Math.PI / 2, 0, 0]} seg={12} />
          <Box p={[0, 2.35, -4.6]} s={[0.14, 0.95, 0.9]} c={a} />
          <Rotor y={2.85} z={0.05} length={8} speed={14} />
          <Cyl p={[0, 2.5, 0]} rt={0.1} rb={0.14} h={0.6} c="#64748b" seg={8} />
          <group position={[0.2, 2.3, -4.6]}>
            <Box p={[0, 0, 0]} s={[0.06, 0.9, 0.18]} c="#94a3b8" />
            <Box p={[0, 0, 0]} s={[0.06, 0.18, 0.9]} c="#94a3b8" />
          </group>
          <Box p={[0, 0.76, 0]} s={[1.7, 0.08, 2.6]} c={c} />
          {[-0.85, 0.85].map((x) => (
            <group key={x}>
              <Cyl p={[x, 0.28, 0.1]} rt={0.09} rb={0.09} h={3.0} c="#475569" r={[Math.PI / 2, 0, 0]} seg={8} />
              <Cyl p={[x, 0.55, 0.8]} rt={0.06} rb={0.06} h={0.6} c="#475569" seg={6} />
              <Cyl p={[x, 0.55, -0.6]} rt={0.06} rb={0.06} h={0.6} c="#475569" seg={6} />
            </group>
          ))}
          <Ball p={[0, 1.3, 1.8]} radius={0.14} c="#fff3b0" emissive="#ffe066" ei={1} seg={8} />
        </group>
      );
    case "private_jet":
      return (
        <group>
          <Cyl p={[0, 1.7, 0]} rt={0.72} rb={0.72} h={6.4} c={c} r={[Math.PI / 2, 0, 0]} seg={18} />
          <Cone p={[0, 1.7, 3.8]} radius={0.72} h={1.6} c={c} r={[Math.PI / 2, 0, 0]} seg={18} />
          <Cone p={[0, 2.0, -3.6]} radius={0.62} h={1.4} c={c} r={[-Math.PI / 2, 0, 0]} seg={18} />
          <Box p={[0, 1.7, 0.1]} s={[8.4, 0.16, 1.5]} c={PALETTE.metal} />
          {[-2.3, 2.3].map((x) => (
            <Cyl key={x} p={[x, 1.35, 0.5]} rt={0.36} rb={0.36} h={1.5} c="#94a3b8" r={[Math.PI / 2, 0, 0]} seg={14} />
          ))}
          <Box p={[0, 3.3, -3.0]} s={[0.18, 1.9, 1.3]} c={a} />
          <Box p={[0, 2.7, -3.2]} s={[2.8, 0.16, 0.9]} c={PALETTE.metal} />
          <Box p={[0, 1.8, 0.6]} s={[1.46, 0.22, 3.4]} c="#1f2937" />
        </group>
      );
    case "fighter_jet":
      return (
        <group>
          <Cyl p={[0, 1.5, 0]} rt={0.55} rb={0.62} h={5.2} c={c} r={[Math.PI / 2, 0, 0]} seg={16} />
          <Cone p={[0, 1.5, 3.4]} radius={0.55} h={1.8} c={c} r={[Math.PI / 2, 0, 0]} seg={16} />
          <Box p={[0, 1.5, -0.4]} s={[5.6, 0.14, 2.6]} c={c} />
          <Box p={[1.8, 1.5, -1.5]} s={[2.6, 0.14, 1.9]} c={c} r={[0, -0.5, 0]} />
          <Box p={[-1.8, 1.5, -1.5]} s={[2.6, 0.14, 1.9]} c={c} r={[0, 0.5, 0]} />
          <Ball p={[0, 2.0, 1.0]} radius={0.42} scale={[0.85, 0.85, 1.9]} c={PALETTE.glassDark} seg={14} />
          {[-0.7, 0.7].map((x) => (
            <Box key={x} p={[x, 2.2, -2.4]} s={[0.12, 1.3, 1.0]} c={a} r={[0, 0, x > 0 ? -0.2 : 0.2]} />
          ))}
          <Cyl p={[0, 1.5, -2.8]} rt={0.5} rb={0.42} h={0.8} c="#475569" r={[Math.PI / 2, 0, 0]} seg={14} />
          <Cyl p={[0, 1.5, -2.8]} rt={0.32} rb={0.32} h={0.1} c="#ff8a3d" emissive="#ff6a1a" ei={0.9} r={[Math.PI / 2, 0, 0]} seg={14} />
        </group>
      );
    case "tank":
      return (
        <group>
          <Box p={[0, 1.0, 0]} s={[2.5, 1.0, 4.4]} c={c} />
          <Box p={[-1.45, 0.6, 0]} s={[0.85, 1.15, 4.9]} c={a} />
          <Box p={[1.45, 0.6, 0]} s={[0.85, 1.15, 4.9]} c={a} />
          {[-1.6, 0, 1.6].map((z) => (
            <group key={z}>
              <Cyl p={[-1.88, 0.6, z]} rt={0.5} rb={0.5} h={0.12} c="#5c6b3e" r={[0, 0, Math.PI / 2]} seg={12} />
              <Cyl p={[1.88, 0.6, z]} rt={0.5} rb={0.5} h={0.12} c="#5c6b3e" r={[0, 0, Math.PI / 2]} seg={12} />
            </group>
          ))}
          <Cyl p={[0, 1.85, -0.2]} rt={1.0} rb={1.1} h={0.85} c={c} seg={16} />
          <Cyl p={[0, 2.32, -0.2]} rt={0.44} rb={0.44} h={0.16} c={a} seg={12} />
          <Cyl p={[0, 1.95, 2.2]} rt={0.2} rb={0.24} h={4.0} c="#5d7647" r={[Math.PI / 2, 0, 0]} seg={12} />
          <Box p={[0.5, 1.95, 1.4]} s={[0.3, 0.3, 0.6]} c={a} />
        </group>
      );
    case "work_taxi":
      return <Taxi color={c} accent={a} />;
    case "work_freight":
      return <Freight color={c} accent={a} />;
    case "work_airliner":
      return <Airliner color={c} accent={a} />;
    default:
      return <CarBody color={c} accent={a} />;
  }
}

export function VehicleModel({ id }: { id: VehicleId }) {
  return <group>{model(id)}</group>;
}

export function vehicleInfo(id: VehicleId) {
  const def = VEHICLE_MAP[id];
  const flying = Boolean(def.flying);
  let camDist = 12;
  if (def.category === "scooter" || def.category === "bike") camDist = 8;
  else if (def.category === "moto") camDist = 10;
  else if (def.category === "car" || def.category === "ev") camDist = id === "large_car" || id === "large_ev" ? 14 : 12;
  else if (def.category === "military") camDist = 15;
  else if (id === "helicopter") camDist = 15;
  else if (id === "private_jet" || id === "fighter_jet") camDist = 20;
  else if (id === "work_airliner") camDist = 24;
  else if (id === "work_freight") camDist = 15;
  const twoWheeler = def.category === "scooter" || def.category === "bike" || def.category === "moto";
  const hover = flying ? 0.55 : 0;
  return { camDist, twoWheeler, flying, hover, def };
}

export function vehicleLength(id: VehicleId) {
  if (id === "work_airliner") return 12;
  if (id === "work_freight") return 7;
  if (id === "tank") return 5;
  if (id === "large_car" || id === "large_ev") return 5;
  if (id === "mid_car" || id === "mid_ev" || id === "sports_car") return 4.4;
  if (id.length > 4 && (id === "helicopter" || id === "private_jet" || id === "fighter_jet")) return 6;
  return 3.6;
}
