import * as THREE from "three";

let gradient: THREE.DataTexture | null = null;

/** Three-step toon ramp shared by every cel-shaded material. */
export function toonGradient() {
  if (!gradient) {
    const tex = new THREE.DataTexture(new Uint8Array([110, 178, 255]), 3, 1, THREE.RedFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    gradient = tex;
  }
  return gradient;
}

export const PALETTE = {
  grass: "#7fd15a",
  grassDark: "#63bf4e",
  sand: "#f5e4a8",
  sandWet: "#d9c58a",
  road: "#cfc9ba",
  roadEdge: "#b8b1a0",
  plaza: "#eadfc6",
  stone: "#b8b3a8",
  wood: "#a9744a",
  woodDark: "#7c5334",
  cream: "#fff6e6",
  white: "#ffffff",
  ink: "#22333f",
  glass: "#bfe6ff",
  glassDark: "#7fc3e8",
  leaf: "#5fbf4a",
  leafDark: "#3f9f3e",
  leafLight: "#8fd96a",
  rock: "#a7adb5",
  rockDark: "#7a828c",
  metal: "#cdd6de",
  brick: "#e08a6b",
  roofRed: "#e5533d",
  roofBlue: "#4d96ff",
  roofYellow: "#ffcf5c",
  roofTeal: "#2fb3a2",
  roofOrange: "#ff9f43",
  trunk: "#9b6b43",
};

export function varyColor(hex: string, amount: number) {
  const c = new THREE.Color(hex);
  const h = { h: 0, s: 0, l: 0 };
  c.getHSL(h);
  c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + amount)));
  return c;
}
