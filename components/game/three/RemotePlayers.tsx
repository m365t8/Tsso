"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useGame } from "@/lib/game/store";
import { DEFAULT_AVATAR } from "@/lib/game/catalog";
import { getRemote } from "@/lib/game/net";
import type { VehicleId } from "@/lib/game/types";
import { AvatarMesh, type AvatarMotion } from "./AvatarMesh";
import { VehicleModel, vehicleInfo } from "./VehicleModel";

function RemotePeer({ id, nickname }: { id: string; nickname: string }) {
  const group = useRef<THREE.Group>(null);
  const motion = useRef<AvatarMotion>({ move: 0, air: false, phase: 0 });
  const [vehicle, setVehicle] = useState<VehicleId | null>(null);
  const heading = useRef(0);
  const peer = getRemote(id);
  const avatar = peer?.avatar ?? DEFAULT_AVATAR;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = getRemote(id);
    const g = group.current;
    if (!g) return;
    if (!p || p.recvAt === 0) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const k = 1 - Math.exp(-11 * dt);
    g.position.x += (p.target.x - g.position.x) * k;
    g.position.y += (p.target.y - g.position.y) * k;
    g.position.z += (p.target.z - g.position.z) * k;
    let diff = p.target.yaw - heading.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    heading.current += diff * (1 - Math.exp(-12 * dt));
    g.rotation.y = heading.current;
    motion.current.move = Math.min(1, p.target.speed / 4.6);
    motion.current.phase += dt * (4 + p.target.speed * 1.9);
    if (p.target.vehicle !== vehicle) setVehicle(p.target.vehicle);
  });

  const twoWheeler = vehicle ? vehicleInfo(vehicle).twoWheeler : false;
  const showAvatar = !vehicle || twoWheeler;

  return (
    <group ref={group} visible={false}>
      {showAvatar && (
        <group position={vehicle ? [0, 0.13, 0] : [0, 0, 0]}>
          <AvatarMesh avatar={avatar} motionRef={motion} />
        </group>
      )}
      {vehicle && <VehicleModel id={vehicle} />}
      <Html position={[0, 2.35, 0]} center distanceFactor={28} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-full bg-foreground/80 px-2 py-0.5 text-[11px] font-extrabold text-white shadow">
          {nickname}
        </div>
      </Html>
    </group>
  );
}

export function RemotePlayers() {
  const online = useGame((s) => s.online);
  return (
    <group>
      {online.map((p) => (
        <RemotePeer key={p.id} id={p.id} nickname={p.nickname} />
      ))}
    </group>
  );
}
