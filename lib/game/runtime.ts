import { Vector3 } from "three";
import type { VehicleId } from "./types";

/** Mutable per-frame simulation state shared between the 3D loop and the DOM HUD. */
export const runtime = {
  pos: new Vector3(0, 3, 16),
  yaw: Math.PI,
  vy: 0,
  grounded: true,
  speed: 0,
  riding: null as VehicleId | null,
  inside: false,
  inWater: false,
  vehicle: {
    id: null as VehicleId | null,
    work: false,
    pos: new Vector3(0, 3, 0),
    yaw: 0,
    speed: 0,
    altitude: 0,
    deployed: false,
  },
  camera: { yaw: 0, pitch: 0.42, dist: 13 },
};

export const INTERIOR_ORIGIN = { x: 0, y: 0, z: 2000 };

export function resetRuntime() {
  runtime.pos.set(0, 3, 16);
  runtime.yaw = Math.PI;
  runtime.vy = 0;
  runtime.grounded = true;
  runtime.speed = 0;
  runtime.riding = null;
  runtime.inside = false;
  runtime.inWater = false;
  runtime.vehicle.id = null;
  runtime.vehicle.deployed = false;
  runtime.vehicle.speed = 0;
  runtime.vehicle.altitude = 0;
  runtime.camera.yaw = 0;
  runtime.camera.pitch = 0.42;
  runtime.camera.dist = 13;
}
