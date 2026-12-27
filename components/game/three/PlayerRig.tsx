"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { JOB_MAP, LOT_COUNT, VEHICLE_MAP } from "@/lib/game/catalog";
import { apiAction } from "@/lib/game/api";
import { commands } from "@/lib/game/commands";
import { axisInput, consumeJump, consumeLook, consumeZoom, input, isRunning } from "@/lib/game/input";
import { sendState } from "@/lib/game/net";
import { INTERIOR_ORIGIN, runtime } from "@/lib/game/runtime";
import { useGame, type Prompt } from "@/lib/game/store";
import { gt } from "@/lib/game/text";
import type { JobId, VehicleId } from "@/lib/game/types";
import {
  LAND_Y,
  LOTS,
  PLACES,
  PLACE_MAP,
  PLAY_RADIUS,
  groundHeight,
  nearestPlace,
  placeColliders,
  resolveCollisions,
} from "@/lib/game/world";
import { AvatarMesh, type AvatarMotion } from "./AvatarMesh";
import { interiorBounds } from "./Interior";
import { VehicleModel, vehicleInfo, vehicleLength } from "./VehicleModel";

const WALK = 4.6;
const RUN = 8.8;
const GRAVITY = 26;
const JUMP_V = 8.6;

function pickTarget(px: number, pz: number) {
  const candidates: { x: number; z: number }[] = [];
  for (const ring of [100, 168]) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + ring * 0.013;
      const x = Math.cos(a) * ring;
      const z = Math.sin(a) * ring;
      const d = Math.hypot(x - px, z - pz);
      if (d > 45 && d < 200) candidates.push({ x, z });
    }
  }
  if (!candidates.length) return { x: px + 35, z: pz };
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function angleLerp(current: number, target: number, t: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export function PlayerRig() {
  const { camera } = useThree();
  const avatarGroup = useRef<THREE.Group>(null);
  const vehicleGroup = useRef<THREE.Group>(null);
  const motion = useRef<AvatarMotion>({ move: 0, air: false, phase: 0, sit: false });

  const homes = useGame((s) => s.homes);
  const spawned = useGame((s) => s.spawnedVehicle);
  const riding = useGame((s) => s.riding);
  const inside = useGame((s) => s.inside);
  const player = useGame((s) => s.player);
  const avatar = player?.avatar;

  const colliders = useMemo(() => {
    const list = placeColliders();
    for (let i = 0; i < LOT_COUNT; i++) {
      const pose = LOTS[i];
      const listing = homes.find((h) => h.lot_id === i);
      list.push({ x: pose.x, z: pose.z, r: listing ? (listing.kind === "apartment" ? 6.8 : 6.2) : 0.9 });
    }
    return list;
  }, [homes]);

  const colliderRef = useRef(colliders);
  colliderRef.current = colliders;

  const lastPrompt = useRef("");
  const promptTimer = useRef(0);
  const locTimer = useRef(0);
  const completing = useRef(false);
  const lastEvicted = useRef<number | null>(null);
  const lastTaskRef = useRef(0);
  lastTaskRef.current = player?.state.lastTaskAt ?? 0;

  /* ----------------------------------------------------------- vehicle spawn */
  function deployVehicle(target: { id: VehicleId; work: boolean } | null) {
    const v = runtime.vehicle;
    if (!target) {
      if (runtime.riding) finishDismount();
      v.id = null;
      v.deployed = false;
      v.speed = 0;
      return;
    }
    if (v.id === target.id && v.deployed) {
      if (v.work !== target.work) v.work = target.work;
      return;
    }
    if (runtime.riding) finishDismount();
    const info = vehicleInfo(target.id);
    v.id = target.id;
    v.work = target.work;
    v.deployed = true;
    v.speed = 0;
    v.altitude = 0;
    const fx = Math.sin(runtime.yaw);
    const fz = Math.cos(runtime.yaw);
    let sx = runtime.pos.x + fx * 4.2;
    let sz = runtime.pos.z + fz * 4.2;
    if (Math.hypot(sx, sz) > PLAY_RADIUS - 14 || groundHeight(sx, sz) < 0.4) {
      sx = runtime.pos.x - fx * 4.2;
      sz = runtime.pos.z - fz * 4.2;
    }
    const gy = Math.max(0.6, groundHeight(sx, sz));
    v.pos.set(sx, info.flying ? gy + 6 : gy, sz);
    v.yaw = runtime.yaw;
  }

  useEffect(() => {
    deployVehicle(spawned);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spawned]);

  /* -------------------------------------------------------------- home enter */
  function enterHome() {
    const st = useGame.getState();
    const home = st.player?.state.home;
    if (!home) return;
    if (runtime.riding) finishDismount();
    const { d } = interiorBounds(home.sizeSqm);
    runtime.inside = true;
    runtime.pos.set(INTERIOR_ORIGIN.x, 0, INTERIOR_ORIGIN.z + d / 2 - 1.7);
    runtime.yaw = Math.PI;
    runtime.vy = 0;
    runtime.grounded = true;
    runtime.speed = 0;
    runtime.camera.yaw = 0;
    runtime.camera.pitch = 0.62;
    runtime.camera.dist = 9.5;
    st.setInside(true);
    st.closePanel();
    st.toast(gt("hud.inside"), "info");
  }

  function exitHome() {
    const st = useGame.getState();
    const home = st.player?.state.home;
    runtime.inside = false;
    if (home) {
      const pose = LOTS[home.lotId];
      const px = pose.x + Math.sin(pose.rot) * 11.5;
      const pz = pose.z + Math.cos(pose.rot) * 11.5;
      runtime.pos.set(px, groundHeight(px, pz), pz);
      runtime.yaw = pose.rot;
      runtime.camera.yaw = pose.rot + Math.PI;
    } else {
      runtime.pos.set(0, LAND_Y, 20);
      runtime.camera.yaw = 0;
    }
    runtime.camera.pitch = 0.42;
    runtime.camera.dist = 13;
    st.setInside(false);
    st.setPrompt(null);
  }

  function finishDismount() {
    const v = runtime.vehicle;
    if (!runtime.riding) return;
    const rx = Math.cos(v.yaw);
    const rz = -Math.sin(v.yaw);
    let px = v.pos.x + rx * 2.7;
    let pz = v.pos.z + rz * 2.7;
    if (Math.hypot(px, pz) > PLAY_RADIUS - 6 || groundHeight(px, pz) < 0.2) {
      px = v.pos.x - rx * 2.7;
      pz = v.pos.z - rz * 2.7;
    }
    runtime.pos.set(px, Math.max(0.3, groundHeight(px, pz)), pz);
    runtime.yaw = v.yaw;
    runtime.vy = 0;
    runtime.grounded = true;
    runtime.speed = 0;
    runtime.riding = null;
    v.speed = 0;
    const st = useGame.getState();
    st.setRiding(null);
    if (v.work) {
      runtime.vehicle.deployed = false;
      runtime.vehicle.id = null;
      st.setSpawnedVehicle(null);
    }
  }

  function mountVehicle() {
    const v = runtime.vehicle;
    const st = useGame.getState();
    if (!v.id || !v.deployed || runtime.riding) return;
    if (v.pos.distanceTo(runtime.pos) > 6.5) {
      st.toast(gt("errors.invalid"), "bad");
      return;
    }
    runtime.riding = v.id;
    runtime.speed = 0;
    v.speed = 0;
    runtime.camera.dist = vehicleInfo(v.id).camDist;
    st.setRiding(v.id);
    st.closePanel();
  }

  function startWork(jobId: JobId) {
    const st = useGame.getState();
    const job = JOB_MAP[jobId];
    if (!st.player || st.player.state.job !== jobId) return;
    const now = Date.now();
    const readyAt = lastTaskRef.current + job.shiftSeconds * 1000;
    if (now < readyAt) {
      st.toast(gt("jobs.nextIn", { s: Math.ceil((readyAt - now) / 1000) }), "bad");
      return;
    }
    st.closePanel();
    if (job.mode === "drive") {
      const target = pickTarget(runtime.pos.x, runtime.pos.z);
      st.setWork({ jobId, phase: "pickup", target, startedAt: now });
      st.setSpawnedVehicle({ id: job.vehicle!, work: true });
      st.toast(gt("jobs.driveHint"), "info");
    } else {
      st.setWork({ jobId, phase: "station", target: null, startedAt: now });
    }
  }

  function cancelWork() {
    const st = useGame.getState();
    if (st.work.phase === "idle") return;
    st.setWork({ phase: "idle", target: null, startedAt: 0 });
    if (runtime.riding && runtime.vehicle.work) finishDismount();
    else if (st.spawnedVehicle?.work) st.setSpawnedVehicle(null);
  }

  async function completeWork() {
    if (completing.current) return;
    const st = useGame.getState();
    const jobId = st.work.jobId;
    if (!jobId) return;
    completing.current = true;
    const job = JOB_MAP[jobId];
    st.setWork({ phase: "idle", target: null, startedAt: 0 });
    if (runtime.riding && runtime.vehicle.work) finishDismount();
    else if (st.spawnedVehicle?.work) st.setSpawnedVehicle(null);
    const res = await apiAction({ type: "work_task", job: jobId });
    if (res.ok) st.toast(gt("jobs.complete", { amount: `$${job.pay.toLocaleString()}` }), "good");
    else st.toast(gt(`errors.${res.error}`), "bad");
    completing.current = false;
  }

  /* ------------------------------------------------------------- commands */
  useEffect(() => {
    commands.enterHome = enterHome;
    commands.exitHome = exitHome;
    commands.mount = mountVehicle;
    commands.dismount = finishDismount;
    commands.startWork = startWork;
    commands.cancelWork = cancelWork;
    commands.recover = () => {
      const st = useGame.getState();
      if (runtime.riding) finishDismount();
      if (runtime.inside) exitHome();
      runtime.pos.set(0, LAND_Y, 16);
      runtime.vy = 0;
      runtime.grounded = true;
      runtime.camera.yaw = 0;
      runtime.yaw = Math.PI;
      st.toast(gt("hud.unstuck"), "info");
    };
    return () => {
      commands.enterHome = null;
      commands.exitHome = null;
      commands.mount = null;
      commands.dismount = null;
      commands.startWork = null;
      commands.cancelWork = null;
      commands.recover = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------------------------------------- eviction */
  useEffect(() => {
    const ev = player?.state.evictedAt ?? null;
    if (ev && ev !== lastEvicted.current) {
      lastEvicted.current = ev;
      useGame.getState().toast(gt("toast.evicted"), "bad");
    }
  }, [player?.state.evictedAt]);

  useEffect(() => {
    if (inside && !player?.state.home) {
      runtime.inside = false;
      runtime.pos.set(0, LAND_Y, 20);
      useGame.getState().setInside(false);
    }
  }, [inside, player?.state.home]);

  /* ------------------------------------------------------------- main loop */
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const now = Date.now();
    const st = useGame.getState();
    const { x: inX, y: inY } = axisInput();

    // keep the spawned vehicle in sync with the store (also recovers after hot reloads)
    if (st.spawnedVehicle) {
      if (!runtime.vehicle.deployed || runtime.vehicle.id !== st.spawnedVehicle.id) deployVehicle(st.spawnedVehicle);
    } else if (runtime.vehicle.deployed) {
      deployVehicle(null);
    }

    // camera look + zoom
    const look = consumeLook();
    runtime.camera.yaw -= look.dx * 0.0065;
    runtime.camera.pitch = THREE.MathUtils.clamp(runtime.camera.pitch + look.dy * 0.005, -0.12, 1.05);
    const zoom = consumeZoom();
    if (zoom) runtime.camera.dist = THREE.MathUtils.clamp(runtime.camera.dist + zoom * 0.01, 6, 28);

    let targetDist = runtime.inside ? 9.5 : 13;
    let eye = 1.55;

    if (runtime.riding) {
      const v = runtime.vehicle;
      const def = VEHICLE_MAP[v.id!];
      const info = vehicleInfo(v.id!);
      const throttle = -inY;
      const steer = inX;
      const length = vehicleLength(v.id!);

      if (info.flying) {
        const ascend = input.keys.has(" ") ? 1 : 0;
        const descend = input.keys.has("shift") || input.keys.has("control") || input.keys.has("c") ? 1 : 0;
        v.speed += throttle * (def.speed * 1.1) * dt;
        v.speed *= Math.exp(-(Math.abs(throttle) > 0.05 ? 0.5 : 1.6) * dt);
        v.speed = THREE.MathUtils.clamp(v.speed, -def.speed * 0.3, def.speed);
        v.yaw -= steer * 1.35 * dt * (0.5 + 0.5 * Math.min(1, Math.abs(v.speed) / 10));
        v.altitude = THREE.MathUtils.clamp(v.altitude + (ascend - descend) * 10 * dt, 0, 55);
        const fx = Math.sin(v.yaw);
        const fz = Math.cos(v.yaw);
        v.pos.x += fx * v.speed * dt;
        v.pos.z += fz * v.speed * dt;
        const r = Math.hypot(v.pos.x, v.pos.z);
        if (r > PLAY_RADIUS + 30) {
          const k = (PLAY_RADIUS + 30) / r;
          v.pos.x *= k;
          v.pos.z *= k;
        }
        const groundY = Math.max(groundHeight(v.pos.x, v.pos.z), 0.3);
        v.pos.y = groundY + 2.6 + v.altitude;
      } else {
        const accel = def.speed * 1.15;
        v.speed += throttle * accel * dt;
        v.speed *= Math.exp(-(Math.abs(throttle) > 0.05 ? 0.7 : 2.6) * dt);
        v.speed = THREE.MathUtils.clamp(v.speed, -def.speed * 0.35, def.speed);
        const steerStrength = v.id === "tank" ? 0.8 : 1.5;
        if (Math.abs(v.speed) > 0.4) {
          v.yaw -= steer * steerStrength * dt * Math.min(1, Math.abs(v.speed) / 7) * Math.sign(v.speed);
        }
        const fx = Math.sin(v.yaw);
        const fz = Math.cos(v.yaw);
        const nx = v.pos.x + fx * v.speed * dt;
        const nz = v.pos.z + fz * v.speed * dt;
        const gh = groundHeight(nx, nz);
        const blockedWater = gh < 0.1 && Math.hypot(nx, nz) > 268;
        const blockedRadius = Math.hypot(nx, nz) > PLAY_RADIUS - 4;
        if (blockedWater || blockedRadius) {
          v.speed = -v.speed * 0.15;
        } else {
          const fixed = resolveCollisions(nx, nz, Math.min(2.2, length * 0.36), colliderRef.current);
          if (Math.hypot(fixed.x - nx, fixed.z - nz) > 0.05) v.speed *= 0.6;
          v.pos.x = fixed.x;
          v.pos.z = fixed.z;
        }
        v.pos.y = Math.max(groundHeight(v.pos.x, v.pos.z), 0.12);
      }

      // camera sits behind the vehicle
      const camTarget = v.yaw + Math.PI;
      if (Math.abs(steer) > 0.05 || Math.abs(v.speed) > 1) {
        runtime.camera.yaw = angleLerp(runtime.camera.yaw, camTarget, 1 - Math.exp(-1.8 * dt));
      }
      runtime.pos.copy(v.pos);
      runtime.yaw = v.yaw;
      runtime.speed = Math.abs(v.speed);
      targetDist = info.camDist;
      eye = info.flying ? 2.4 : length * 0.32 + 1.4;

      if (vehicleGroup.current) {
        vehicleGroup.current.position.copy(v.pos);
        vehicleGroup.current.rotation.set(0, v.yaw, THREE.MathUtils.clamp(-steer * 0.08 * Math.min(1, Math.abs(v.speed) / 12), -0.12, 0.12));
      }

      // work delivery checkpoints
      if (st.work.phase === "pickup" || st.work.phase === "dropoff") {
        const target = st.work.target;
        if (target && Math.hypot(v.pos.x - target.x, v.pos.z - target.z) < 11) {
          if (st.work.phase === "pickup") {
            st.setWork({ phase: "dropoff", target: pickTarget(v.pos.x, v.pos.z) });
            st.toast(gt("jobs.dropOff"), "info");
          } else {
            void completeWork();
          }
        }
      }
    } else {
      // on foot
      const fx = -Math.sin(runtime.camera.yaw);
      const fz = -Math.cos(runtime.camera.yaw);
      const rx = Math.cos(runtime.camera.yaw);
      const rz = -Math.sin(runtime.camera.yaw);
      let dx = fx * -inY + rx * inX;
      let dz = fz * -inY + rz * inX;
      const mag = Math.hypot(dx, dz);
      if (mag > 1) {
        dx /= mag;
        dz /= mag;
      }
      const moving = mag > 0.05;
      let speed = moving ? (isRunning() ? RUN : WALK) * Math.min(1, mag) : 0;

      if (runtime.inside) {
        const home = st.player?.state.home;
        const { w, d } = interiorBounds(home?.sizeSqm ?? 50);
        let nx = runtime.pos.x + dx * speed * dt;
        let nz = runtime.pos.z + dz * speed * dt;
        nx = THREE.MathUtils.clamp(nx, INTERIOR_ORIGIN.x - w / 2 + 0.6, INTERIOR_ORIGIN.x + w / 2 - 0.6);
        nz = THREE.MathUtils.clamp(nz, INTERIOR_ORIGIN.z - d / 2 + 0.6, INTERIOR_ORIGIN.z + d / 2 - 0.5);
        runtime.pos.x = nx;
        runtime.pos.z = nz;
        runtime.pos.y = 0;
        runtime.grounded = true;
        if (consumeJump()) {
          // no jumping indoors; ignore
        }
      } else {
        const gh = groundHeight(runtime.pos.x, runtime.pos.z);
        const swimming = gh < 0.15;
        if (swimming) speed *= 0.55;
        let nx = runtime.pos.x + dx * speed * dt;
        let nz = runtime.pos.z + dz * speed * dt;
        const nr = Math.hypot(nx, nz);
        if (nr > PLAY_RADIUS) {
          nx = (nx / nr) * PLAY_RADIUS;
          nz = (nz / nr) * PLAY_RADIUS;
        }
        const fixed = resolveCollisions(nx, nz, 0.55, colliderRef.current);
        runtime.pos.x = fixed.x;
        runtime.pos.z = fixed.z;
        const groundY = Math.max(groundHeight(runtime.pos.x, runtime.pos.z), swimming ? -0.42 : -10);
        if (swimming) {
          runtime.pos.y = THREE.MathUtils.lerp(runtime.pos.y, -0.42, 1 - Math.exp(-6 * dt));
          runtime.vy = 0;
          runtime.grounded = true;
        } else {
          if (consumeJump() && runtime.grounded) {
            runtime.vy = JUMP_V;
            runtime.grounded = false;
          } else {
            consumeJump();
          }
          runtime.vy -= GRAVITY * dt;
          runtime.pos.y += runtime.vy * dt;
          if (runtime.pos.y <= groundY) {
            runtime.pos.y = groundY;
            runtime.vy = 0;
            runtime.grounded = true;
          }
        }
      }

      runtime.inWater = !runtime.inside && groundHeight(runtime.pos.x, runtime.pos.z) < 0.12;
      runtime.speed = speed;
      if (moving) {
        runtime.yaw = angleLerp(runtime.yaw, Math.atan2(dx, dz), 1 - Math.exp(-14 * dt));
      }

      if (vehicleGroup.current && runtime.vehicle.deployed) {
        vehicleGroup.current.position.copy(runtime.vehicle.pos);
        vehicleGroup.current.rotation.set(0, runtime.vehicle.yaw, 0);
      }
    }

    /* avatar transform + animation */
    if (avatarGroup.current) {
      const twoWheeler = runtime.riding ? vehicleInfo(runtime.riding).twoWheeler : false;
      if (runtime.riding && twoWheeler) {
        avatarGroup.current.position.set(runtime.pos.x, runtime.pos.y + 0.13, runtime.pos.z);
        avatarGroup.current.rotation.set(0, runtime.yaw + Math.sin(state.clock.elapsedTime * 1.2) * 0.02, 0);
        motion.current.move = 0;
        motion.current.air = false;
        motion.current.sit = true;
      } else {
        avatarGroup.current.position.copy(runtime.pos);
        avatarGroup.current.rotation.set(0, runtime.yaw, 0);
        const moveFactor = Math.min(1, runtime.speed / WALK);
        motion.current.move = runtime.riding ? 0.25 : moveFactor;
        motion.current.air = !runtime.grounded && !runtime.inside;
        motion.current.sit = false;
        motion.current.phase += dt * (4 + runtime.speed * 1.9);
      }
    }

    /* camera */
    const desiredDist = targetDist;
    runtime.camera.dist = THREE.MathUtils.lerp(runtime.camera.dist, desiredDist, 1 - Math.exp(-3.2 * dt));
    const cp = runtime.camera.pitch;
    const cy = runtime.camera.yaw;
    const tx = runtime.pos.x;
    const ty = runtime.pos.y + eye;
    const tz = runtime.pos.z;
    const cd = runtime.camera.dist;
    const camX = tx + Math.sin(cy) * Math.cos(cp) * cd;
    let camY = ty + Math.sin(cp) * cd;
    const camZ = tz + Math.cos(cy) * Math.cos(cp) * cd;
    if (!runtime.inside) {
      const minY = Math.max(groundHeight(camX, camZ), 0) + 1.1;
      if (camY < minY) camY = minY;
    } else {
      camY = Math.max(camY, INTERIOR_ORIGIN.y + 1.2);
    }
    const k = 1 - Math.exp(-14 * dt);
    camera.position.x += (camX - camera.position.x) * k;
    camera.position.y += (camY - camera.position.y) * k;
    camera.position.z += (camZ - camera.position.z) * k;
    camera.lookAt(tx, ty + 0.15, tz);

    /* multiplayer broadcast */
    sendState({
      x: runtime.pos.x,
      y: runtime.pos.y,
      z: runtime.pos.z,
      yaw: runtime.yaw,
      speed: runtime.speed,
      vehicle: runtime.riding,
      inside: runtime.inside,
    });

    /* work: station shift timer */
    if (st.work.phase === "station" && st.work.jobId) {
      const job = JOB_MAP[st.work.jobId];
      const place = PLACE_MAP[job.place];
      const away = Math.hypot(runtime.pos.x - place.x, runtime.pos.z - place.z);
      if (away > place.r + 12) {
        st.setWork({ phase: "idle", target: null });
      } else if (now - st.work.startedAt >= job.shiftSeconds * 1000) {
        void completeWork();
      }
    }

    /* interaction prompt (throttled) */
    promptTimer.current += dt;
    if (promptTimer.current > 0.12) {
      promptTimer.current = 0;
      let prompt: Prompt | null = null;
      if (runtime.inside) {
        prompt = { kind: "exit", key: "home.leaveInside" };
      } else if (runtime.riding) {
        prompt = { kind: "ride", key: "hud.getOff" };
      } else if (runtime.vehicle.deployed && runtime.vehicle.id) {
        const d = Math.hypot(runtime.vehicle.pos.x - runtime.pos.x, runtime.vehicle.pos.z - runtime.pos.z);
        if (d < 4.6) prompt = { kind: "vehicle", key: `veh.v.${runtime.vehicle.id}` };
      }
      if (!prompt) {
        let best: { dist: number; def: (typeof PLACES)[number] } | null = null;
        for (const p of PLACES) {
          if (p.r <= 0) continue;
          const d = Math.hypot(p.x - runtime.pos.x, p.z - runtime.pos.z);
          if (d < p.r && (!best || d < best.dist)) best = { dist: d, def: p };
        }
        if (best) {
          prompt = { kind: "place", key: `place.${best.def.id}`, placeId: best.def.id as Prompt["placeId"] };
        }
      }
      if (!prompt) {
        let bestLot: { lot: number; dist: number } | null = null;
        for (let i = 0; i < LOT_COUNT; i++) {
          const pose = LOTS[i];
          const d = Math.hypot(pose.x - runtime.pos.x, pose.z - runtime.pos.z);
          if (d < 10 && (!bestLot || d < bestLot.dist)) bestLot = { lot: i, dist: d };
        }
        if (bestLot) {
          const mine = st.player?.state.home?.lotId === bestLot.lot;
          prompt = mine
            ? { kind: "home", key: "home.inside", lot: bestLot.lot }
            : { kind: "lot", key: `home.lot`, lot: bestLot.lot };
        }
      }
      const key = prompt ? `${prompt.kind}:${prompt.key}:${prompt.lot ?? ""}:${prompt.placeId ?? ""}` : "";
      if (key !== lastPrompt.current) {
        lastPrompt.current = key;
        st.setPrompt(prompt);
      }
    }

    /* location chip */
    locTimer.current += dt;
    if (locTimer.current > 0.5) {
      locTimer.current = 0;
      const near = nearestPlace(runtime.pos.x, runtime.pos.z);
      const loc = runtime.inside ? "home" : near.d < 34 ? near.id : "island";
      if (loc !== st.location) st.setLocation(loc);
    }
  });

  const showAvatar = !riding || vehicleInfo(riding).twoWheeler;

  return (
    <group>
      {avatar && showAvatar && (
        <group ref={avatarGroup}>
          <AvatarMesh avatar={avatar} motionRef={motion} />
        </group>
      )}
      {spawned && (
        <group ref={vehicleGroup}>
          <VehicleModel id={spawned.id} />
        </group>
      )}
    </group>
  );
}


