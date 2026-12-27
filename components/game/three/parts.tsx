"use client";

import { toonGradient } from "./materials";

export type Vec3 = [number, number, number];

export function ToonMat({
  c,
  emissive,
  ei,
  opacity,
  side,
}: {
  c: string;
  emissive?: string;
  ei?: number;
  opacity?: number;
  side?: 0 | 1 | 2;
}) {
  return (
    <meshToonMaterial
      color={c}
      gradientMap={toonGradient()}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={ei ?? 0}
      transparent={opacity !== undefined && opacity < 1}
      opacity={opacity ?? 1}
      side={side === 2 ? 2 : side === 1 ? 1 : 0}
    />
  );
}

export function Box({
  p,
  s,
  c,
  r,
  emissive,
  ei,
  opacity,
}: {
  p?: Vec3;
  s: Vec3;
  c: string;
  r?: Vec3;
  emissive?: string;
  ei?: number;
  opacity?: number;
}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <ToonMat c={c} emissive={emissive} ei={ei} opacity={opacity} />
    </mesh>
  );
}

export function Cyl({
  p,
  rt,
  rb,
  h,
  c,
  r,
  seg = 16,
  open = false,
  emissive,
  ei,
  opacity,
}: {
  p?: Vec3;
  rt: number;
  rb: number;
  h: number;
  c: string;
  r?: Vec3;
  seg?: number;
  open?: boolean;
  emissive?: string;
  ei?: number;
  opacity?: number;
}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={[rt, rb, h, seg, 1, open]} />
      <ToonMat c={c} emissive={emissive} ei={ei} opacity={opacity} />
    </mesh>
  );
}

export function Ball({
  p,
  radius,
  scale,
  c,
  seg = 16,
  emissive,
  ei,
  opacity,
}: {
  p?: Vec3;
  radius: number;
  scale?: Vec3;
  c: string;
  seg?: number;
  emissive?: string;
  ei?: number;
  opacity?: number;
}) {
  return (
    <mesh position={p} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[radius, seg, Math.max(8, Math.round(seg * 0.7))]} />
      <ToonMat c={c} emissive={emissive} ei={ei} opacity={opacity} />
    </mesh>
  );
}

export function Cone({
  p,
  radius,
  h,
  c,
  r,
  seg = 12,
  emissive,
  ei,
  opacity,
}: {
  p?: Vec3;
  radius: number;
  h: number;
  c: string;
  r?: Vec3;
  seg?: number;
  emissive?: string;
  ei?: number;
  opacity?: number;
}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <coneGeometry args={[radius, h, seg]} />
      <ToonMat c={c} emissive={emissive} ei={ei} opacity={opacity} />
    </mesh>
  );
}

export function Flat({
  p,
  radius,
  c,
  r,
  seg = 40,
}: {
  p?: Vec3;
  radius: number;
  c: string;
  r?: Vec3;
  seg?: number;
}) {
  return (
    <mesh position={p} rotation={r ?? [-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, seg]} />
      <ToonMat c={c} />
    </mesh>
  );
}
