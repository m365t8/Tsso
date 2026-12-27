"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PALMS, ROCKS, TREES } from "@/lib/game/world";
import { ToonMat } from "./parts";

function useInstances(
  count: number,
  fill: (dummy: THREE.Object3D, color: THREE.Color, i: number) => void,
  deps: unknown[] = [],
) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      fill(dummy, color, i);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

export function Forest() {
  const trunkRef = useInstances(TREES.length, (d, c, i) => {
    const t = TREES[i];
    d.position.set(t.x, t.y + 0.9 * t.scale, t.z);
    d.rotation.set(0, t.hue * 6.28, 0);
    d.scale.setScalar(t.scale);
    c.set("#9b6b43");
  });
  const crownRef = useInstances(TREES.length, (d, c, i) => {
    const t = TREES[i];
    d.position.set(t.x, t.y + 2.15 * t.scale, t.z);
    d.rotation.set(0, t.hue * 6.28, 0);
    const s = t.scale * (0.95 + t.hue * 0.25);
    d.scale.set(s, s * (0.95 + (1 - t.hue) * 0.25), s);
    c.set(t.hue > 0.6 ? "#5fbf4a" : t.hue > 0.3 ? "#6cc94f" : "#49ab45");
  });
  const topRef = useInstances(TREES.length, (d, c, i) => {
    const t = TREES[i];
    d.position.set(t.x + 0.25 * t.scale, t.y + 3.05 * t.scale, t.z - 0.15 * t.scale);
    d.rotation.set(0.4, t.hue * 6.28, 0.2);
    const s = t.scale * 0.55;
    d.scale.setScalar(s);
    c.set(t.hue > 0.5 ? "#7fd15a" : "#57b84a");
  });

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, TREES.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.3, 1.8, 6]} />
        <ToonMat c="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, TREES.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.35, 0]} />
        <ToonMat c="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={topRef} args={[undefined, undefined, TREES.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.1, 0]} />
        <ToonMat c="#ffffff" />
      </instancedMesh>
    </group>
  );
}

export function Palms() {
  const trunkRef = useInstances(PALMS.length, (d, c, i) => {
    const t = PALMS[i];
    d.position.set(t.x, t.y + 1.9, t.z);
    d.rotation.set(0.08 * Math.sin(t.hue * 6), t.hue * 6.28, 0.1 * Math.cos(t.hue * 6));
    d.scale.set(1, 1, 1);
    c.set("#b78a5c");
  });
  const crownRef = useInstances(PALMS.length, (d, c, i) => {
    const t = PALMS[i];
    d.position.set(t.x, t.y + 3.9, t.z);
    d.rotation.set(0, t.hue * 6.28, 0.12 * Math.sin(t.hue * 9));
    const s = t.scale;
    d.scale.set(1.7 * s, 0.5 * s, 1.7 * s);
    c.set(t.hue > 0.5 ? "#4cb24a" : "#63c552");
  });
  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, PALMS.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.26, 3.9, 6]} />
        <ToonMat c="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, PALMS.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 0]} />
        <ToonMat c="#ffffff" />
      </instancedMesh>
    </group>
  );
}

export function Rocks() {
  const ref = useInstances(ROCKS.length, (d, c, i) => {
    const r = ROCKS[i];
    d.position.set(r.x, r.y + r.scale * 0.35, r.z);
    d.rotation.set(r.x * 0.3, r.z * 0.4, r.x * 0.2);
    d.scale.set(r.scale, r.scale * 0.75, r.scale);
    c.set(i % 3 === 0 ? "#b7bcc4" : i % 3 === 1 ? "#9aa1aa" : "#c2c7cd");
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, ROCKS.length]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <ToonMat c="#ffffff" />
    </instancedMesh>
  );
}

const CLOUD_COUNT = 46;

export function Clouds() {
  const group = useRef<THREE.Group>(null);
  const cloudData = useMemo(() => {
    const arr: { a: number; r: number; y: number; s: number; stretch: number }[] = [];
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < CLOUD_COUNT; i++) {
      const cluster = Math.floor(i / 4);
      const baseA = cluster * 1.37;
      arr.push({
        a: baseA + (rand() - 0.5) * 0.16,
        r: 190 + rand() * 330,
        y: 88 + rand() * 46,
        s: 12 + rand() * 12,
        stretch: 0.55 + rand() * 0.4,
      });
    }
    return arr;
  }, []);
  const ref = useInstances(
    CLOUD_COUNT,
    (d, c, i) => {
      const cl = cloudData[i];
      d.position.set(Math.cos(cl.a) * cl.r, cl.y, Math.sin(cl.a) * cl.r);
      d.rotation.set(0, -cl.a, 0);
      d.scale.set(cl.s * cl.stretch, cl.s * 0.42, cl.s);
      c.set("#ffffff");
    },
    [cloudData],
  );
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.004;
  });
  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[undefined, undefined, CLOUD_COUNT]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshToonMaterial color="#ffffff" emissive="#eaf6ff" emissiveIntensity={0.35} transparent opacity={0.95} fog={false} />
      </instancedMesh>
    </group>
  );
}
