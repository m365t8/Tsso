"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { groundHeight, ROAD_RINGS, ROAD_STRIPS, WATER_Y } from "@/lib/game/world";
import { PALETTE, toonGradient } from "./materials";
import { ToonMat } from "./parts";

const SIZE = 660;
const SEG = 150;

function terrainColor(x: number, z: number, out: THREE.Color) {
  const r = Math.hypot(x, z);
  const n = Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.5 + Math.sin((x + z) * 0.33) * 0.25;
  const grass = new THREE.Color(PALETTE.grass).offsetHSL(n * 0.015, 0, n * 0.035);
  if (r < 253) return out.copy(grass);
  if (r < 257) return out.copy(grass).lerp(new THREE.Color(PALETTE.sand), (r - 253) / 4);
  if (r < 274) return out.copy(new THREE.Color(PALETTE.sand)).lerp(new THREE.Color(PALETTE.sandWet), Math.max(0, (r - 262) / 14));
  if (r < 286) return out.copy(new THREE.Color(PALETTE.sandWet)).lerp(new THREE.Color("#4aa3b8"), (r - 274) / 12);
  return out.copy(new THREE.Color("#1f6f88"));
}

export function Terrain() {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, groundHeight(x, z));
      terrainColor(x, z, tmp);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshToonMaterial vertexColors gradientMap={toonGradient()} />
    </mesh>
  );
}

const waterVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec3 p = position;
    float w = sin(p.x * 0.07 + uTime * 0.9) * 0.16 + cos(p.z * 0.09 - uTime * 1.15) * 0.14;
    p.y += w;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const waterFrag = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    float r = length(vWorld.xz);
    vec3 shallow = vec3(0.42, 0.86, 0.84);
    vec3 mid = vec3(0.18, 0.66, 0.78);
    vec3 deep = vec3(0.06, 0.40, 0.60);
    vec3 col = mix(shallow, mid, smoothstep(272.0, 330.0, r));
    col = mix(col, deep, smoothstep(330.0, 480.0, r));
    float band = sin(r * 0.5 - uTime * 1.5 + sin(vWorld.x * 0.05) * 1.4);
    float foam = smoothstep(0.82, 1.0, band) * smoothstep(275.0, 279.0, r) * (1.0 - smoothstep(296.0, 318.0, r));
    col = mix(col, vec3(1.0), foam * 0.85);
    float shore = 1.0 - smoothstep(274.0, 277.5, r);
    col = mix(col, vec3(0.86, 0.97, 1.0), shore * 0.4);
    gl_FragColor = vec4(col, 0.9);
  }
`;

export function Ocean() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1500, 1500, 70, 70);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);
  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh geometry={geometry} position={[0, WATER_Y, 0]} receiveShadow renderOrder={1}>
      <shaderMaterial
        ref={mat}
        vertexShader={waterVert}
        fragmentShader={waterFrag}
        uniforms={{ uTime: { value: 0 } }}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

const skyVert = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFrag = /* glsl */ `
  varying vec3 vPos;
  void main() {
    float h = normalize(vPos).y;
    vec3 horizon = vec3(0.86, 0.96, 1.0);
    vec3 mid = vec3(0.56, 0.82, 0.99);
    vec3 top = vec3(0.25, 0.60, 0.95);
    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
    col = mix(col, top, smoothstep(0.25, 0.85, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SkyDome() {
  return (
    <mesh scale={[640, 640, 640]} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        vertexShader={skyVert}
        fragmentShader={skyFrag}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}

export function Roads() {
  const strips = useMemo(
    () =>
      ROAD_STRIPS.map((s) => {
        const dx = s.x2 - s.x1;
        const dz = s.z2 - s.z1;
        const len = Math.hypot(dx, dz);
        return {
          mx: (s.x1 + s.x2) / 2,
          mz: (s.z1 + s.z2) / 2,
          len,
          w: s.w,
          rot: Math.atan2(dx, dz),
        };
      }),
    [],
  );

  return (
    <group>
      <mesh position={[0, 3.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[27, 56]} />
        <ToonMat c={PALETTE.plaza} />
      </mesh>
      <mesh position={[0, 3.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[23.5, 25.5, 56]} />
        <ToonMat c="#dccfb0" />
      </mesh>
      {ROAD_RINGS.map((ring) => (
        <mesh key={ring.r} position={[0, 3.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[ring.r - ring.w / 2, ring.r + ring.w / 2, 96]} />
          <ToonMat c={PALETTE.road} />
        </mesh>
      ))}
      {strips.map((s, i) => (
        <mesh key={i} position={[s.mx, 3.0, s.mz]} rotation={[0, s.rot, 0]} receiveShadow>
          <boxGeometry args={[s.w, 0.06, s.len]} />
          <ToonMat c={PALETTE.road} />
        </mesh>
      ))}
    </group>
  );
}
