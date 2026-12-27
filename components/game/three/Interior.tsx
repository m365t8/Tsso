"use client";

import { INTERIOR_MAP } from "@/lib/game/catalog";
import { INTERIOR_ORIGIN } from "@/lib/game/runtime";
import { PALETTE } from "./materials";
import { Ball, Box, Cyl } from "./parts";

export function interiorBounds(sizeSqm: number) {
  const w = Math.max(7.5, Math.min(13, 7 + sizeSqm / 20));
  const d = Math.max(6.5, Math.min(10.5, 6 + sizeSqm / 26));
  return { w, d };
}

export function Interior({ sizeSqm, theme, onExitMarker = true }: { sizeSqm: number; theme: string; onExitMarker?: boolean }) {
  const t = INTERIOR_MAP[theme] ?? INTERIOR_MAP.modern;
  const { w, d } = interiorBounds(sizeSqm);
  const h = 3.1;
  const cx = INTERIOR_ORIGIN.x;
  const cz = INTERIOR_ORIGIN.z;

  return (
    <group position={[cx, 0, cz]}>
      {/* floor + rug */}
      <Box p={[0, -0.06, 0]} s={[w, 0.12, d]} c={t.floor} />
      <Box p={[0.6, 0.02, 0.4]} s={[w * 0.42, 0.04, d * 0.36]} c={t.accent} />
      {/* walls: back, left, right, low front */}
      <Box p={[0, h / 2, -d / 2]} s={[w, h, 0.2]} c={t.wall} />
      <Box p={[-w / 2, h / 2, 0]} s={[0.2, h, d]} c={t.wall} />
      <Box p={[w / 2, h / 2, 0]} s={[0.2, h, d]} c={t.wall} />
      <Box p={[0, 0.35, d / 2]} s={[w, 0.7, 0.2]} c={t.wall} />
      {/* trim */}
      <Box p={[0, h - 0.12, -d / 2 + 0.14]} s={[w, 0.24, 0.08]} c={t.accent} />
      <Box p={[-w / 2 + 0.14, h - 0.12, 0]} s={[0.08, 0.24, d]} c={t.accent} />
      <Box p={[w / 2 - 0.14, h - 0.12, 0]} s={[0.08, 0.24, d]} c={t.accent} />
      {/* window on the back wall */}
      <Box p={[-w * 0.18, 1.85, -d / 2 + 0.13]} s={[w * 0.34, 1.35, 0.1]} c={PALETTE.glass} emissive="#bfe6ff" ei={0.35} />
      <Box p={[-w * 0.18, 1.85, -d / 2 + 0.16]} s={[0.1, 1.35, 0.06]} c="#ffffff" />
      <Box p={[-w * 0.18, 2.55, -d / 2 + 0.16]} s={[w * 0.36, 0.1, 0.06]} c="#ffffff" />
      <Box p={[-w * 0.18, 1.15, -d / 2 + 0.16]} s={[w * 0.36, 0.1, 0.06]} c="#ffffff" />
      {/* door (exit) at the front */}
      <Box p={[0, 1.3, d / 2 - 0.12]} s={[1.7, 2.4, 0.12]} c={t.accent} />
      <Ball p={[0.6, 1.25, d / 2 - 0.2]} radius={0.09} c="#ffd166" seg={8} />
      {onExitMarker && <Box p={[0, 0.03, d / 2 - 1.0]} s={[2.2, 0.05, 1.4]} c={t.accent} opacity={0.6} />}

      {/* bed in the back-left corner */}
      <group position={[-w / 2 + 1.75, 0, -d / 2 + 1.75]}>
        <Box p={[0, 0.32, 0]} s={[2.5, 0.5, 2.4]} c={t.furniture} />
        <Box p={[0, 0.62, 0.35]} s={[2.3, 0.2, 1.7]} c="#ffffff" />
        <Box p={[0, 0.66, -0.75]} s={[1.9, 0.26, 0.7]} c={t.accent} />
        <Box p={[0, 0.95, -1.2]} s={[2.6, 1.1, 0.16]} c={t.furniture} />
      </group>

      {/* sofa + tv */}
      <group position={[w / 2 - 2.1, 0, -d / 2 + 2.2]}>
        <Box p={[0, 0.42, 0]} s={[2.6, 0.6, 1.1]} c={t.accent} />
        <Box p={[0, 0.95, -0.45]} s={[2.6, 0.9, 0.3]} c={t.accent} />
        <Box p={[-1.25, 0.7, 0]} s={[0.25, 0.55, 1.1]} c={t.accent} />
        <Box p={[1.25, 0.7, 0]} s={[0.25, 0.55, 1.1]} c={t.accent} />
      </group>
      <group position={[w / 2 - 1.9, 0, -d / 2 + 0.9]}>
        <Box p={[0, 0.45, 0]} s={[2.2, 0.5, 0.7]} c={t.furniture} />
        <Box p={[0, 1.45, 0.05]} s={[2.4, 1.35, 0.12]} c="#1f2937" />
        <Box p={[0, 1.45, 0.13]} s={[2.1, 1.1, 0.04]} c="#7dd3fc" emissive="#38bdf8" ei={0.45} />
      </group>

      {/* kitchen counter + fridge along the right wall */}
      <group position={[w / 2 - 0.85, 0, 1.3]}>
        <Box p={[0, 0.45, 0]} s={[1.4, 0.9, Math.min(3.4, d * 0.42)]} c={t.furniture} />
        <Box p={[0, 0.93, 0]} s={[1.55, 0.1, Math.min(3.5, d * 0.44)]} c="#f1f5f9" />
        <Box p={[-0.15, 0.99, -0.7]} s={[0.7, 0.06, 0.8]} c="#cbd5e1" />
        <Cyl p={[0.15, 1.25, 0.25]} rt={0.12} rb={0.14} h={0.5} c="#94a3b8" seg={10} />
      </group>
      <group position={[w / 2 - 0.95, 0, -d / 2 + 4.4 + 1.0]}>
        <Box p={[0, 0.95, 0]} s={[1.5, 1.9, 0.9]} c="#eef2f6" />
        <Box p={[-0.77, 1.35, 0]} s={[0.06, 0.9, 0.06]} c="#94a3b8" />
      </group>

      {/* shelf on the left wall */}
      <group position={[-w / 2 + 0.6, 0, 0.9]}>
        <Box p={[0, 1.1, 0]} s={[0.8, 0.14, Math.min(3.0, d * 0.38)]} c={t.furniture} />
        <Box p={[0, 1.75, 0]} s={[0.8, 0.14, Math.min(3.0, d * 0.38)]} c={t.furniture} />
        {[-0.9, -0.3, 0.3, 0.9].map((z, i) => (
          <Box key={i} p={[0, 1.35, z * 0.8]} s={[0.5, 0.55, 0.22]} c={["#ff8a3d", "#2ec4b6", "#ffd166", "#ff6b6b"][i]} />
        ))}
      </group>

      {/* dining table + chairs in the middle-right */}
      {d > 7.4 && (
        <group position={[1.2, 0, d / 2 - 2.2]}>
          <Box p={[0, 0.78, 0]} s={[2.2, 0.14, 1.3]} c={t.furniture} />
          {[
            [-0.9, -0.5],
            [0.9, -0.5],
            [-0.9, 0.5],
            [0.9, 0.5],
          ].map(([x, z], i) => (
            <Cyl key={i} p={[x, 0.39, z]} rt={0.09} rb={0.09} h={0.78} c={t.furniture} seg={8} />
          ))}
          <Box p={[0, 0.42, 0.95]} s={[0.7, 0.1, 0.7]} c={t.accent} />
          <Box p={[0, 0.85, 1.25]} s={[0.7, 0.8, 0.1]} c={t.accent} />
        </group>
      )}

      {/* plant + floor lamp */}
      <group position={[w / 2 - 0.9, 0, d / 2 - 1.1]}>
        <Cyl p={[0, 0.3, 0]} rt={0.32} rb={0.26} h={0.6} c="#d9a066" seg={10} />
        <Ball p={[0, 0.95, 0]} radius={0.5} c={PALETTE.leafDark} seg={10} />
        <Ball p={[0.3, 1.3, 0.1]} radius={0.34} c={PALETTE.leaf} seg={10} />
        <Ball p={[-0.28, 1.15, -0.15]} radius={0.3} c={PALETTE.leafLight} seg={10} />
      </group>
      <group position={[-w / 2 + 0.8, 0, d / 2 - 1.2]}>
        <Cyl p={[0, 0.02, 0]} rt={0.32} rb={0.36} h={0.06} c={t.furniture} seg={12} />
        <Cyl p={[0, 0.85, 0]} rt={0.05} rb={0.05} h={1.7} c={t.furniture} seg={8} />
        <Cyl p={[0, 1.85, 0]} rt={0.4} rb={0.55} h={0.6} c="#fff3b0" emissive="#ffe066" ei={0.6} seg={12} />
        <pointLight position={[0, 2.1, 0]} color="#ffe6a3" intensity={9} distance={12} decay={1.8} />
      </group>
    </group>
  );
}
