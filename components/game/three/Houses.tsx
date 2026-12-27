"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { APARTMENTS, DESIGN_MAP, LOT_COUNT } from "@/lib/game/catalog";
import { useGame } from "@/lib/game/store";
import type { HouseListing, HomeKind } from "@/lib/game/types";
import { LAND_Y, LOTS } from "@/lib/game/world";
import { PALETTE } from "./materials";
import { Ball, Box, Cone, Cyl, ToonMat } from "./parts";

function gableGeometry(w: number, h: number, d: number) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
  g.rotateX(Math.PI / 2);
  g.rotateZ(Math.PI);
  g.scale(w / 1.732, h / 1.5, d);
  g.translate(0, h / 3, 0);
  return g;
}

function HouseModel({ kind, sizeSqm, design }: { kind: HomeKind; sizeSqm: number; design: string }) {
  const d = DESIGN_MAP[design] ?? DESIGN_MAP.mint;
  const isApartment = kind === "apartment";
  const floors = sizeSqm <= 30 ? 3 : sizeSqm <= 50 ? 4 : 5;
  const w = Math.max(7.5, Math.min(14, Math.sqrt(sizeSqm) * 1.15));
  const depth = Math.max(6.5, Math.min(11, w * 0.8));
  const wallH = 3.3;
  const roofH = 2.1;
  const gable = useMemo(() => gableGeometry(w + 0.7, roofH, depth + 0.8), [w, roofH, depth]);

  if (isApartment) {
    const h = floors * 2.9;
    return (
      <group>
        <Box p={[0, 0.15, 0]} s={[10.6, 0.3, 9.6]} c="#e4e0d6" />
        <Box p={[0, h / 2 + 0.3, 0]} s={[9, h, 8]} c={d.wall} />
        {Array.from({ length: floors }, (_, f) => (
          <group key={f}>
            <Box p={[0, 0.3 + f * 2.9 + 2.75, 0]} s={[9.3, 0.28, 8.3]} c={d.roof} />
            <Box p={[-2.2, 0.3 + f * 2.9 + 1.55, 4.03]} s={[2.4, 1.4, 0.16]} c={PALETTE.glass} />
            <Box p={[2.2, 0.3 + f * 2.9 + 1.55, 4.03]} s={[2.4, 1.4, 0.16]} c={PALETTE.glass} />
            <Box p={[0, 0.3 + f * 2.9 + 0.9, 4.3]} s={[8.6, 0.16, 0.9]} c={d.accent} />
          </group>
        ))}
        <Box p={[0, h + 0.5, 0]} s={[9.8, 0.45, 8.8]} c={d.roof} />
        <Box p={[0, h + 0.95, 0]} s={[5.4, 0.5, 4.6]} c={d.accent} />
        <Cyl p={[3.2, h + 1.4, -2.4]} rt={0.35} rb={0.35} h={1.6} c="#c9d3dc" seg={8} />
        <Box p={[0, 1.55, 4.08]} s={[2.2, 2.6, 0.2]} c={d.roof} />
        <Box p={[0, 2.55, 4.3]} s={[3.4, 0.25, 1.2]} c={d.accent} />
        <Box p={[0, 0.45, 4.9]} s={[3.2, 0.3, 1.0]} c="#e4e0d6" />
        <Box p={[-3.4, 1.1, 4.1]} s={[1.2, 0.3, 0.8]} c="#b98a5a" />
        <Ball p={[-3.4, 1.6, 4.2]} radius={0.5} c={PALETTE.leafDark} seg={8} />
        <Ball p={[3.4, 1.5, 4.3]} radius={0.45} c={PALETTE.leaf} seg={8} />
      </group>
    );
  }

  return (
    <group>
      <Box p={[0, 0.1, 0]} s={[w + 1.4, 0.2, depth + 1.4]} c="#e4e0d6" />
      <Box p={[0, wallH / 2 + 0.2, 0]} s={[w, wallH, depth]} c={d.wall} />
      <Box p={[0, wallH * 0.55 + 0.2, depth / 2 + 0.02]} s={[w * 0.98, 0.22, 0.12]} c={d.accent} />
      {d.roofStyle === "gable" && (
        <mesh geometry={gable} position={[0, wallH + 0.2, 0]} castShadow>
          <ToonMat c={d.roof} />
        </mesh>
      )}
      {d.roofStyle === "hip" && (
        <Cone p={[0, wallH + 0.2 + roofH / 2, 0]} radius={Math.hypot(w, depth) * 0.58} h={roofH + 0.4} c={d.roof} r={[0, Math.PI / 4, 0]} seg={4} />
      )}
      {d.roofStyle === "flat" && (
        <>
          <Box p={[0, wallH + 0.35, 0]} s={[w + 0.5, 0.4, depth + 0.5]} c={d.roof} />
          <Box p={[0, wallH + 0.6, 0]} s={[w * 0.6, 0.2, depth * 0.55]} c={d.accent} />
        </>
      )}
      {d.roofStyle !== "flat" && (
        <Cyl p={[w * 0.28, wallH + roofH * 0.55, -depth * 0.2]} rt={0.32} rb={0.36} h={1.7} c="#c9d3dc" seg={8} />
      )}
      <Box p={[0, 1.35, depth / 2 + 0.06]} s={[1.25, 2.3, 0.18]} c={d.roof} />
      <Ball p={[0.42, 1.25, depth / 2 + 0.16]} radius={0.08} c="#ffd166" seg={6} />
      <Box p={[-w * 0.3, 1.9, depth / 2 + 0.05]} s={[1.5, 1.25, 0.14]} c={PALETTE.glass} />
      <Box p={[w * 0.3, 1.9, depth / 2 + 0.05]} s={[1.5, 1.25, 0.14]} c={PALETTE.glass} />
      <Box p={[w / 2 + 0.05, 1.9, 0]} s={[0.14, 1.25, 1.5]} c={PALETTE.glass} />
      <Box p={[-w / 2 - 0.05, 1.9, 0]} s={[0.14, 1.25, 1.5]} c={PALETTE.glass} />
      <Box p={[0, 0.22, depth / 2 + 1.0]} s={[2.0, 0.16, 1.8]} c="#d9d2c2" />
      <Ball p={[-w * 0.42, 0.75, depth / 2 + 0.9]} radius={0.5} c={PALETTE.leafDark} seg={8} />
      <Ball p={[w * 0.42, 0.65, depth / 2 + 0.9]} radius={0.42} c={PALETTE.leaf} seg={8} />
      <Ball p={[w * 0.42, 0.4, depth / 2 + 1.35]} radius={0.3} c="#ff8fb1" seg={8} />
    </group>
  );
}

function ForSaleSign() {
  return (
    <group>
      <Cyl p={[0, 0.05, 0]} rt={0.22} rb={0.26} h={0.1} c="#d9d2c2" seg={10} />
      <Cyl p={[0, 1.0, 0]} rt={0.09} rb={0.11} h={2.0} c={PALETTE.wood} seg={8} />
      <Box p={[0, 2.2, 0]} s={[2.4, 1.4, 0.16]} c="#fff8ec" />
      <Box p={[0, 2.2, 0.1]} s={[1.7, 0.75, 0.05]} c="#2fb3a2" />
      <Box p={[0, 2.2, 0.12]} s={[0.55, 0.55, 0.04]} c="#ffcf5c" r={[0, 0, Math.PI / 4]} />
      {[
        [-6.5, -6],
        [6.5, -6],
        [-6.5, 6],
        [6.5, 6],
      ].map(([x, z], i) => (
        <Cyl key={i} p={[x, 0.35, z]} rt={0.14} rb={0.16} h={0.7} c={PALETTE.wood} seg={6} />
      ))}
      <Box p={[0, 0.04, 0]} s={[13, 0.06, 12]} c="#8fd07a" />
    </group>
  );
}

export function Lots() {
  const homes = useGame((s) => s.homes);
  const byLot = useMemo(() => {
    const map = new Map<number, HouseListing>();
    for (const h of homes) map.set(h.lot_id, h);
    return map;
  }, [homes]);

  return (
    <group>
      {Array.from({ length: LOT_COUNT }, (_, i) => {
        const pose = LOTS[i];
        const listing = byLot.get(i);
        return (
          <group key={i} position={[pose.x, LAND_Y, pose.z]} rotation={[0, pose.rot, 0]}>
            {listing ? (
              <HouseModel kind={listing.kind} sizeSqm={listing.size_sqm} design={listing.design} />
            ) : (
              <ForSaleSign />
            )}
          </group>
        );
      })}
    </group>
  );
}

export function lotColliderRadius(lot: number, homes: HouseListing[]) {
  const listing = homes.find((h) => h.lot_id === lot);
  if (!listing) return 2.4;
  return listing.kind === "apartment" ? 7.4 : 6.6;
}

export { APARTMENTS };
