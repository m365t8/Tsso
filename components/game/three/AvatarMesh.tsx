"use client";

import { RefObject, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HAIR_COLORS, PANTS_COLORS, SKINS, TOP_COLORS } from "@/lib/game/catalog";
import type { AvatarConfig } from "@/lib/game/types";
import { Ball, Box, Cone, Cyl, ToonMat } from "./parts";

export type AvatarMotion = {
  move: number;
  air: boolean;
  phase: number;
  sit?: boolean;
};

const EYE = "#26323d";

/* ------------------------------------------------------------------- hair */

function HairShell({
  color,
  topCut = 0.44,
  backTo = 0.66,
  open = 0.8,
  bangs = 0.36,
  r = 0.448,
}: {
  color: string;
  topCut?: number;
  backTo?: number;
  open?: number;
  bangs?: number;
  r?: number;
}) {
  return (
    <group>
      <mesh position={[0, 0.008, -0.008]} castShadow>
        <sphereGeometry args={[r, 24, 14, 0, Math.PI * 2, 0, Math.PI * topCut]} />
        <ToonMat c={color} />
      </mesh>
      <mesh castShadow>
        <sphereGeometry
          args={[r, 24, 14, Math.PI / 2 + open, Math.PI * 2 - open * 2, Math.PI * 0.24, Math.PI * (backTo - 0.24)]}
        />
        <ToonMat c={color} />
      </mesh>
      {bangs > 0 ? (
        <mesh castShadow>
          <sphereGeometry args={[r * 1.006, 20, 10, Math.PI / 2 - 0.74, 1.48, 0.02, Math.PI * (bangs - 0.02)]} />
          <ToonMat c={color} />
        </mesh>
      ) : null}
    </group>
  );
}

function Hair({ style, color }: { style: number; color: string }) {
  switch (style) {
    case 1: // bob
      return (
        <group>
          <HairShell color={color} backTo={0.7} bangs={0.42} open={0.6} />
          <Ball p={[-0.31, -0.1, 0.06]} radius={0.19} c={color} seg={14} />
          <Ball p={[0.31, -0.1, 0.06]} radius={0.19} c={color} seg={14} />
          <Ball p={[0, -0.14, -0.16]} radius={0.32} scale={[1.12, 0.9, 0.85]} c={color} seg={16} />
        </group>
      );
    case 2: // long
      return (
        <group>
          <HairShell color={color} backTo={0.72} bangs={0.4} open={0.6} />
          <Box p={[0, -0.36, -0.19]} s={[0.74, 0.9, 0.28]} c={color} />
          <Box p={[-0.36, -0.32, 0.04]} s={[0.16, 0.66, 0.26]} c={color} />
          <Box p={[0.36, -0.32, 0.04]} s={[0.16, 0.66, 0.26]} c={color} />
          <Ball p={[0, -0.78, -0.19]} radius={0.36} scale={[1.02, 0.4, 0.4]} c={color} seg={14} />
        </group>
      );
    case 3: // buzz
      return <HairShell color={color} topCut={0.34} backTo={0.46} open={1.02} bangs={0.27} r={0.44} />;
    case 4: // spiky
      return (
        <group>
          <HairShell color={color} topCut={0.42} bangs={0.32} />
          <Cone p={[0, 0.56, 0.02]} radius={0.14} h={0.34} c={color} seg={7} />
          <Cone p={[-0.24, 0.46, 0.1]} radius={0.12} h={0.3} c={color} seg={7} r={[0, 0, 0.5]} />
          <Cone p={[0.24, 0.46, 0.1]} radius={0.12} h={0.3} c={color} seg={7} r={[0, 0, -0.5]} />
          <Cone p={[-0.02, 0.46, -0.26]} radius={0.12} h={0.3} c={color} seg={7} r={[-0.5, 0, 0]} />
          <Cone p={[0.26, 0.34, -0.24]} radius={0.1} h={0.26} c={color} seg={7} r={[-0.4, 0, -0.4]} />
          <Cone p={[-0.26, 0.34, -0.24]} radius={0.1} h={0.26} c={color} seg={7} r={[-0.4, 0, 0.4]} />
        </group>
      );
    case 5: // bun
      return (
        <group>
          <HairShell color={color} topCut={0.42} bangs={0.34} />
          <Ball p={[0, 0.42, -0.16]} radius={0.19} c={color} seg={14} />
        </group>
      );
    case 6: // ponytail
      return (
        <group>
          <HairShell color={color} topCut={0.42} backTo={0.58} bangs={0.34} />
          <Cyl p={[0, 0.18, -0.44]} rt={0.13} rb={0.13} h={0.1} c="#ff8a3d" r={[Math.PI / 2, 0, 0]} seg={12} />
          <Ball p={[0, 0.12, -0.56]} radius={0.15} c={color} seg={14} />
          <Ball p={[0, -0.1, -0.64]} radius={0.16} c={color} seg={14} />
          <Ball p={[0, -0.34, -0.6]} radius={0.12} c={color} seg={14} />
        </group>
      );
    case 7: // pigtails
      return (
        <group>
          <HairShell color={color} topCut={0.42} backTo={0.6} bangs={0.36} open={0.64} />
          <Ball p={[-0.46, 0.0, -0.08]} radius={0.17} c={color} seg={14} />
          <Ball p={[-0.52, -0.24, -0.1]} radius={0.13} c={color} seg={14} />
          <Ball p={[0.46, 0.0, -0.08]} radius={0.17} c={color} seg={14} />
          <Ball p={[0.52, -0.24, -0.1]} radius={0.13} c={color} seg={14} />
          <Cyl p={[-0.4, 0.04, -0.06]} rt={0.07} rb={0.07} h={0.08} c="#ff8a3d" r={[0, 0, Math.PI / 2]} seg={10} />
          <Cyl p={[0.4, 0.04, -0.06]} rt={0.07} rb={0.07} h={0.08} c="#ff8a3d" r={[0, 0, Math.PI / 2]} seg={10} />
        </group>
      );
    case 8: // curly
      return (
        <group>
          <HairShell color={color} topCut={0.42} backTo={0.62} bangs={0.34} open={0.72} />
          {[-1.9, -1.4, -0.95, 0.95, 1.4, 1.9].map((a, i) => (
            <Ball
              key={i}
              p={[Math.cos(a - Math.PI / 2) * 0.4, 0.1 - Math.abs(a) * 0.09, Math.sin(a - Math.PI / 2) * 0.4]}
              radius={0.17}
              c={color}
              seg={12}
            />
          ))}
          <Ball p={[-0.26, 0.34, 0.12]} radius={0.18} c={color} seg={12} />
          <Ball p={[0.26, 0.34, 0.12]} radius={0.18} c={color} seg={12} />
          <Ball p={[0.0, 0.46, -0.06]} radius={0.2} c={color} seg={12} />
          <Ball p={[-0.2, 0.3, -0.28]} radius={0.18} c={color} seg={12} />
          <Ball p={[0.2, 0.3, -0.28]} radius={0.18} c={color} seg={12} />
        </group>
      );
    case 9: // afro
      return (
        <group>
          <HairShell color={color} topCut={0.36} backTo={0.5} bangs={0} open={0.9} />
          <Ball p={[0, 0.18, -0.24]} radius={0.6} scale={[1.06, 1, 0.98]} c={color} seg={20} />
          <Ball p={[-0.42, 0.02, -0.1]} radius={0.3} c={color} seg={14} />
          <Ball p={[0.42, 0.02, -0.1]} radius={0.3} c={color} seg={14} />
        </group>
      );
    case 10: // mohawk
      return (
        <group>
          <HairShell color={color} topCut={0.3} backTo={0.48} open={1.1} bangs={0} r={0.44} />
          {[0.26, 0.12, -0.02, -0.16, -0.3].map((z, i) => (
            <Cone
              key={i}
              p={[0, 0.5 - Math.abs(z) * 0.18, z]}
              radius={0.13}
              h={0.36 - Math.abs(z) * 0.2}
              c={color}
              seg={7}
              r={[-z * 0.7, 0, 0]}
            />
          ))}
        </group>
      );
    case 11: // wavy
      return (
        <group>
          <HairShell color={color} backTo={0.7} bangs={0.42} open={0.62} />
          <Ball p={[-0.35, 0.04, 0.04]} radius={0.2} c={color} seg={14} />
          <Ball p={[0.35, 0.04, 0.04]} radius={0.2} c={color} seg={14} />
          <Ball p={[-0.33, -0.24, 0.0]} radius={0.19} c={color} seg={14} />
          <Ball p={[0.33, -0.24, 0.0]} radius={0.19} c={color} seg={14} />
          <Ball p={[0, -0.34, -0.17]} radius={0.34} scale={[1.08, 0.9, 0.7]} c={color} seg={16} />
          <Ball p={[-0.2, -0.56, -0.14]} radius={0.2} c={color} seg={14} />
          <Ball p={[0.2, -0.56, -0.14]} radius={0.2} c={color} seg={14} />
        </group>
      );
    default: // short
      return <HairShell color={color} topCut={0.44} backTo={0.66} bangs={0.37} />;
  }
}

/* ------------------------------------------------------------------- face */

function EyeOpen({ x, big }: { x: number; big?: boolean }) {
  const r = big ? 0.072 : 0.058;
  return (
    <>
      <Ball p={[x, 0.03, 0.396]} radius={r} scale={[0.86, 1.12, 0.5]} c={EYE} seg={12} />
      <Ball p={[x + (x < 0 ? 0.018 : 0.018), 0.062, 0.42]} radius={0.019} c="#ffffff" seg={8} />
    </>
  );
}

function EyeHappy({ x }: { x: number }) {
  return (
    <mesh position={[x, 0.01, 0.412]}>
      <torusGeometry args={[0.068, 0.018, 6, 14, Math.PI]} />
      <ToonMat c={EYE} />
    </mesh>
  );
}


function Face({ expression, skin, hair }: { expression: number; skin: string; hair: string }) {
  const browColor = hair;
  const smile = (
    <mesh position={[0, -0.09, 0.405]} rotation={[0, 0, Math.PI]}>
      <torusGeometry args={[0.066, 0.015, 6, 14, Math.PI]} />
      <ToonMat c="#a85843" />
    </mesh>
  );
  const flat = <Box p={[0, -0.14, 0.405]} s={[0.14, 0.028, 0.04]} c="#a85843" />;
  const frown = (
    <mesh position={[0, -0.195, 0.405]}>
      <torusGeometry args={[0.07, 0.015, 6, 14, Math.PI]} />
      <ToonMat c="#a85843" />
    </mesh>
  );
  const openSmile = (
    <>
      <Ball p={[0, -0.16, 0.388]} radius={0.092} scale={[1.15, 0.95, 0.36]} c="#5c2b29" seg={14} />
      <Ball p={[0, -0.195, 0.412]} radius={0.052} scale={[1.1, 0.5, 0.35]} c="#ff8fa3" seg={10} />
    </>
  );
  const oMouth = <Ball p={[0, -0.15, 0.395]} radius={0.05} scale={[0.9, 1.1, 0.4]} c="#5c2b29" seg={12} />;

  let eyes: React.ReactNode;
  let brows: React.ReactNode = null;
  let mouth: React.ReactNode = smile;

  switch (expression) {
    case 0: // neutral
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeOpen x={0.15} />
        </>
      );
      mouth = flat;
      break;
    case 1: // smile
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeOpen x={0.15} />
        </>
      );
      mouth = smile;
      break;
    case 2: // big grin
      eyes = (
        <>
          <EyeHappy x={-0.15} />
          <EyeHappy x={0.15} />
        </>
      );
      mouth = openSmile;
      break;
    case 3: // wink
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeHappy x={0.15} />
        </>
      );
      mouth = smile;
      break;
    case 4: // surprised
      eyes = (
        <>
          <EyeOpen x={-0.15} big />
          <EyeOpen x={0.15} big />
        </>
      );
      brows = (
        <>
          <Box p={[-0.15, 0.17, 0.39]} s={[0.13, 0.028, 0.04]} c={browColor} r={[0, 0, 0.22]} />
          <Box p={[0.15, 0.17, 0.39]} s={[0.13, 0.028, 0.04]} c={browColor} r={[0, 0, -0.22]} />
        </>
      );
      mouth = oMouth;
      break;
    case 5: // angry
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeOpen x={0.15} />
        </>
      );
      brows = (
        <>
          <Box p={[-0.15, 0.135, 0.4]} s={[0.16, 0.034, 0.04]} c={browColor} r={[0, 0, -0.42]} />
          <Box p={[0.15, 0.135, 0.4]} s={[0.16, 0.034, 0.04]} c={browColor} r={[0, 0, 0.42]} />
        </>
      );
      mouth = frown;
      break;
    case 6: // sad
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeOpen x={0.15} />
        </>
      );
      brows = (
        <>
          <Box p={[-0.15, 0.14, 0.4]} s={[0.15, 0.032, 0.04]} c={browColor} r={[0, 0, 0.34]} />
          <Box p={[0.15, 0.14, 0.4]} s={[0.15, 0.032, 0.04]} c={browColor} r={[0, 0, -0.34]} />
        </>
      );
      mouth = frown;
      break;
    case 7: // sleepy
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeOpen x={0.15} />
          <Box p={[-0.15, 0.062, 0.415]} s={[0.15, 0.062, 0.03]} c={skin} />
          <Box p={[0.15, 0.062, 0.415]} s={[0.15, 0.062, 0.03]} c={skin} />
          <Box p={[-0.15, 0.03, 0.424]} s={[0.15, 0.022, 0.03]} c={EYE} />
          <Box p={[0.15, 0.03, 0.424]} s={[0.15, 0.022, 0.03]} c={EYE} />
        </>
      );
      brows = (
        <>
          <Box p={[-0.15, 0.15, 0.395]} s={[0.14, 0.028, 0.04]} c={browColor} r={[0, 0, 0.1]} />
          <Box p={[0.15, 0.15, 0.395]} s={[0.14, 0.028, 0.04]} c={browColor} r={[0, 0, -0.1]} />
        </>
      );
      mouth = oMouth;
      break;
    default:
      eyes = (
        <>
          <EyeOpen x={-0.15} />
          <EyeOpen x={0.15} />
        </>
      );
      mouth = smile;
  }

  return (
    <group>
      {eyes}
      {brows}
      {mouth}
      {/* cheeks + nose */}
      <Ball p={[-0.27, -0.06, 0.345]} radius={0.072} scale={[1, 0.62, 0.28]} c="#ff9fb0" opacity={0.85} seg={10} />
      <Ball p={[0.27, -0.06, 0.345]} radius={0.072} scale={[1, 0.62, 0.28]} c="#ff9fb0" opacity={0.85} seg={10} />
      <Ball p={[0, -0.02, 0.42]} radius={0.034} scale={[1, 0.85, 0.6]} c={skin} seg={8} />
    </group>
  );
}

/* -------------------------------------------------------------------- hat */

function Hat({ style, avatar }: { style: number; avatar: AvatarConfig }) {
  if (style === 0) return null;
  const accent = TOP_COLORS[avatar.topColor] ?? "#2ec4b6";
  if (style === 1) {
    return (
      <group>
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.47, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
          <ToonMat c="#ff6b6b" />
        </mesh>
        <Box p={[0, 0.09, 0.46]} s={[0.56, 0.06, 0.4]} c="#ff6b6b" r={[-0.14, 0, 0]} />
        <Ball p={[0, 0.46, 0]} radius={0.055} c="#ffd166" seg={8} />
      </group>
    );
  }
  if (style === 2) {
    return (
      <group>
        <mesh position={[0, 0.07, -0.01]}>
          <sphereGeometry args={[0.47, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <ToonMat c={accent} />
        </mesh>
        <Cyl p={[0, 0.1, 0]} rt={0.465} rb={0.475} h={0.18} c="#1f9d8f" seg={20} />
        <Ball p={[0, 0.52, 0]} radius={0.12} c="#fff8ec" seg={10} />
      </group>
    );
  }
  if (style === 3) {
    return (
      <group>
        <Cyl p={[0, 0.26, 0]} rt={0.37} rb={0.43} h={0.26} c="#8bd17c" seg={20} />
        <Cyl p={[0, 0.13, 0]} rt={0.68} rb={0.68} h={0.05} c="#7bc46d" seg={20} />
        <Cyl p={[0, 0.26, 0]} rt={0.435} rb={0.435} h={0.08} c="#ffd166" seg={20} />
      </group>
    );
  }
  if (style === 4) {
    return (
      <group>
        <Cyl p={[0, 0.24, 0]} rt={0.34} rb={0.39} h={0.32} c="#f2cf6b" seg={18} />
        <Cyl p={[0, 0.08, 0]} rt={0.8} rb={0.82} h={0.05} c="#e9c25a" seg={20} />
        <Cyl p={[0, 0.25, 0]} rt={0.395} rb={0.395} h={0.09} c="#e5533d" seg={18} />
      </group>
    );
  }
  return (
    <group position={[0, 0.24, 0]}>
      <Cyl p={[0, 0.12, 0]} rt={0.35} rb={0.33} h={0.24} c="#ffd166" seg={18} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return <Cone key={i} p={[Math.cos(a) * 0.27, 0.32, Math.sin(a) * 0.27]} radius={0.08} h={0.2} c="#ffd166" seg={6} />;
      })}
      <Ball p={[0, 0.15, 0.33]} radius={0.08} c="#ff6b6b" seg={8} />
    </group>
  );
}

/* -------------------------------------------------------------- accessory */

function Accessory({ style }: { style: number }) {
  if (style === 0) return null;
  if (style === 1) {
    return (
      <group position={[0, 0.035, 0.4]}>
        {[-0.15, 0.15].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <torusGeometry args={[0.1, 0.022, 8, 16]} />
            <ToonMat c="#2f3e4e" />
          </mesh>
        ))}
        <Box p={[0, 0, 0]} s={[0.1, 0.025, 0.025]} c="#2f3e4e" />
      </group>
    );
  }
  if (style === 2) {
    return (
      <group position={[0, 0.04, 0.4]}>
        <Box p={[-0.15, 0, 0]} s={[0.25, 0.15, 0.06]} c="#1f2937" emissive="#334155" ei={0.4} />
        <Box p={[0.15, 0, 0]} s={[0.25, 0.15, 0.06]} c="#1f2937" emissive="#334155" ei={0.4} />
        <Box p={[0, 0.03, 0]} s={[0.1, 0.04, 0.04]} c="#1f2937" />
      </group>
    );
  }
  if (style === 3) {
    return <Ball p={[0, -0.19, 0.33]} radius={0.22} scale={[1.1, 0.62, 0.55]} c="#e8f4ff" seg={14} />;
  }
  if (style === 4) {
    return (
      <group position={[0, -0.46, 0.02]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.09, 8, 16]} />
          <ToonMat c="#ff8a3d" />
        </mesh>
        <Box p={[0.17, -0.25, 0.17]} s={[0.15, 0.46, 0.1]} c="#ff8a3d" r={[0.1, 0, 0.1]} />
      </group>
    );
  }
  return (
    <group>
      <Ball p={[-0.43, 0.02, 0]} radius={0.15} c="#ff8fb1" seg={10} />
      <Ball p={[0.43, 0.02, 0]} radius={0.15} c="#ff8fb1" seg={10} />
      <mesh position={[0, 0.24, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.44, 0.035, 6, 16, Math.PI]} />
        <ToonMat c="#2f3e4e" />
      </mesh>
    </group>
  );
}

/* ----------------------------------------------------------------- avatar */

export function AvatarMesh({
  avatar,
  motionRef,
  idle = true,
}: {
  avatar: AvatarConfig;
  motionRef?: RefObject<AvatarMotion>;
  idle?: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);

  const skin = SKINS[avatar.skin] ?? SKINS[0];
  const hairColor = HAIR_COLORS[avatar.hairColor] ?? HAIR_COLORS[0];
  const topColor = TOP_COLORS[avatar.topColor] ?? TOP_COLORS[0];
  const pantsColor = PANTS_COLORS[avatar.pantsColor] ?? PANTS_COLORS[0];
  const shoeColor = ["#f4f4f5", "#7c5334", "#ffcf5c"][avatar.shoes] ?? "#f4f4f5";
  const watchColor = [null, "#2f3e4e", "#ffd166", "#ff6b6b"][avatar.watch];
  const face = avatar.face ?? 1;

  const heightScale = 0.82 + ((avatar.height - 120) / 85) * 0.3;
  const ageScale = avatar.age < 13 ? 0.8 : avatar.age < 18 ? 0.92 : avatar.age > 70 ? 0.97 : 1;
  const girth = 0.84 + ((avatar.weight - 28) / 132) * 0.48;
  const overall = heightScale * ageScale * 0.78;
  const legR_ = 0.112 * (0.9 + (girth - 0.84) * 0.5);
  const armX = 0.285 * girth + 0.055;
  const headX = 1 + (girth - 0.84) * 0.16;
  const headZ = 1 + (girth - 0.84) * 0.12;

  const sleeveLong = avatar.top !== 0;
  const shorts = avatar.pants === 1;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const m = motionRef?.current;
    const moving = m ? Math.min(1, m.move) : 0;
    const phase = m?.phase ?? 0;
    const swing = Math.sin(phase) * 0.8 * moving;
    const air = m?.air ?? false;
    const sit = m?.sit ?? false;
    if (legL.current) legL.current.rotation.x = air ? -0.5 : sit ? -1.35 : swing;
    if (legR.current) legR.current.rotation.x = air ? -0.5 : sit ? -1.35 : -swing;
    if (armL.current) {
      armL.current.rotation.x = air ? -1.9 : sit ? -0.9 : -swing * 0.75;
      armL.current.rotation.z = air ? 0.35 : 0.1;
    }
    if (armR.current) {
      armR.current.rotation.x = air ? -1.9 : sit ? -0.9 : swing * 0.75;
      armR.current.rotation.z = air ? -0.35 : -0.1;
    }
    if (root.current) {
      const bob = idle ? Math.abs(Math.sin(t * 2.3)) * 0.035 * (1 - moving) : 0;
      root.current.position.y = bob;
    }
  });

  return (
    <group ref={root} scale={overall}>
      {/* legs */}
      <group ref={legL} position={[-0.135, 0.68, 0]}>
        <Cyl p={[0, -0.1, 0]} rt={legR_ * 1.08} rb={legR_ * 0.95} h={0.24} c={pantsColor} seg={10} />
        <Cyl p={[0, -0.32, 0]} rt={legR_ * 0.92} rb={legR_ * 0.8} h={0.22} c={shorts ? skin : pantsColor} seg={10} />
        {avatar.pants === 2 ? <Box p={[-legR_ * 0.8, -0.14, 0]} s={[0.08, 0.16, 0.16]} c={pantsColor} /> : null}
        <Box p={[0, -0.5, 0.05]} s={[0.23, 0.14, 0.36]} c={shoeColor} />
        <Box p={[0, -0.555, 0.05]} s={[0.25, 0.05, 0.38]} c="#cbd5e1" />
      </group>
      <group ref={legR} position={[0.135, 0.68, 0]}>
        <Cyl p={[0, -0.1, 0]} rt={legR_ * 1.08} rb={legR_ * 0.95} h={0.24} c={pantsColor} seg={10} />
        <Cyl p={[0, -0.32, 0]} rt={legR_ * 0.92} rb={legR_ * 0.8} h={0.22} c={shorts ? skin : pantsColor} seg={10} />
        {avatar.pants === 2 ? <Box p={[legR_ * 0.8, -0.14, 0]} s={[0.08, 0.16, 0.16]} c={pantsColor} /> : null}
        <Box p={[0, -0.5, 0.05]} s={[0.23, 0.14, 0.36]} c={shoeColor} />
        <Box p={[0, -0.555, 0.05]} s={[0.25, 0.05, 0.38]} c="#cbd5e1" />
      </group>

      {/* torso */}
      <mesh position={[0, 0.95, 0]} scale={[girth, 1, girth * 0.8]} castShadow>
        <capsuleGeometry args={[0.285, 0.34, 6, 14]} />
        <ToonMat c={topColor} />
      </mesh>
      {avatar.top === 1 ? (
        <>
          <Ball p={[0, 1.29, -0.21]} radius={0.22} scale={[1.25, 0.8, 0.8]} c={topColor} seg={12} />
          <Box p={[0, 0.83, 0.228 * girth]} s={[0.34, 0.16, 0.06]} c="#000000" opacity={0.25} />
        </>
      ) : null}
      {avatar.top === 2 ? (
        <>
          <Box p={[0, 0.95, 0.235 * girth]} s={[0.055, 0.6, 0.05]} c="#f4f4f5" />
          <Box p={[0, 1.3, 0]} s={[0.62, 0.12, 0.48]} c="#ffffff" opacity={0.9} />
        </>
      ) : null}
      {avatar.top === 3 ? (
        <>
          <Box p={[0, 1.08, 0.232 * girth]} s={[0.64 * girth, 0.07, 0.06]} c="#ffffff" opacity={0.7} />
          <Box p={[0, 1.24, 0.222 * girth]} s={[0.64 * girth, 0.07, 0.06]} c="#ffffff" opacity={0.7} />
        </>
      ) : null}

      {/* arms */}
      <group ref={armL} position={[-armX, 1.17, 0]}>
        <Ball p={[0.025, 0.02, 0]} radius={0.108} c={topColor} seg={12} />
        <Cyl p={[0, -0.1, 0]} rt={0.098} rb={0.108} h={sleeveLong ? 0.32 : 0.2} c={topColor} seg={10} />
        <Cyl p={[0, -0.34, 0]} rt={0.08} rb={0.086} h={0.26} c={skin} seg={10} />
        <Ball p={[0, -0.49, 0]} radius={0.1} c={skin} seg={10} />
        {watchColor ? <Cyl p={[0, -0.41, 0]} rt={0.105} rb={0.105} h={0.07} c={watchColor} seg={12} /> : null}
      </group>
      <group ref={armR} position={[armX, 1.17, 0]}>
        <Ball p={[-0.025, 0.02, 0]} radius={0.108} c={topColor} seg={12} />
        <Cyl p={[0, -0.1, 0]} rt={0.098} rb={0.108} h={sleeveLong ? 0.32 : 0.2} c={topColor} seg={10} />
        <Cyl p={[0, -0.34, 0]} rt={0.08} rb={0.086} h={0.26} c={skin} seg={10} />
        <Ball p={[0, -0.49, 0]} radius={0.1} c={skin} seg={10} />
      </group>

      {/* head, face, hair and accessories scale together with body shape */}
      <group position={[0, 1.78, 0]} scale={[headX, 1, headZ]}>
        <mesh scale={[1, 0.96, 1]} castShadow>
          <sphereGeometry args={[0.425, 26, 20]} />
          <ToonMat c={skin} />
        </mesh>
        <Face expression={face} skin={skin} hair={hairColor} />
        <Hair style={avatar.hair} color={hairColor} />
        <Hat style={avatar.hat} avatar={avatar} />
        <Accessory style={avatar.accessory} />
      </group>
    </group>
  );
}
