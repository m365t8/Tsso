"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGame } from "@/lib/game/store";
import { groundHeight } from "@/lib/game/world";

function Beacon({ x, z, color, height = 16 }: { x: number; z: number; color: string; height?: number }) {
  const ring = useRef<THREE.Mesh>(null);
  const pillar = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ring.current) {
      const s = 1 + Math.sin(t * 3) * 0.14;
      ring.current.scale.set(s, s, 1);
      ring.current.rotation.z = t * 0.5;
    }
    if (pillar.current) {
      const mat = pillar.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.18 + Math.sin(t * 2.4) * 0.06;
    }
  });
  const y = Math.max(0.3, groundHeight(x, z));
  return (
    <group position={[x, y, z]}>
      <mesh ref={ring} position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.6, 4.5, 36]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={pillar} position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.4, 1.1, height, 12, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 3, 0]} color={color} intensity={8} distance={18} decay={2} />
    </group>
  );
}

export function Beacons() {
  const work = useGame((s) => s.work);
  const waypoint = useGame((s) => s.waypoint);
  return (
    <group>
      {work.target && (work.phase === "pickup" || work.phase === "dropoff") && (
        <Beacon x={work.target.x} z={work.target.z} color={work.phase === "pickup" ? "#ffcf5c" : "#2ec4b6"} />
      )}
      {waypoint && <Beacon x={waypoint.x} z={waypoint.z} color="#ff8a3d" height={26} />}
    </group>
  );
}
