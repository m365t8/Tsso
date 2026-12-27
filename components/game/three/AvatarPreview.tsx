"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { AvatarConfig } from "@/lib/game/types";
import { AvatarMesh } from "./AvatarMesh";

function Spinner({ avatar }: { avatar: AvatarConfig }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.45;
  });
  return (
    <group ref={g}>
      <AvatarMesh avatar={avatar} />
    </group>
  );
}

export function AvatarPreview({ avatar }: { avatar: AvatarConfig }) {
  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }} camera={{ position: [0, 0.12, 5.6], fov: 30 }} className="game-canvas">
      <color attach="background" args={["#d9f1ff"]} />
      <hemisphereLight args={["#ffffff", "#9bd48b", 1.4]} />
      <directionalLight position={[3, 6, 4]} intensity={2.1} castShadow />
      <group position={[0, -0.82, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[1.45, 40]} />
          <meshToonMaterial color="#8fd96a" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[1.25, 1.45, 40]} />
          <meshToonMaterial color="#6cc94f" />
        </mesh>
        <Spinner avatar={avatar} />
      </group>
    </Canvas>
  );
}
