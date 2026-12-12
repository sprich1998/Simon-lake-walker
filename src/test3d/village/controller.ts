import * as T from "three";
import {
  bridgeWidth,
  bridgeZ,
  groundHeight,
  inCreek,
  pitch,
  spawn,
} from "./layout";
import { localX, type Footprint } from "./geometry";
import type { makeTraveler } from "@/components/playground/traveler";

export type Controls = {
  free: boolean;
  stickX: number;
  stickY: number;
  lift: number;
  toggle(): void;
  reset(): void;
};
const clamp = T.MathUtils.clamp;
const moveKeys = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowLeft",
  "ArrowDown",
  "ArrowRight",
  "KeyQ",
  "KeyE",
  "ShiftLeft",
  "ShiftRight",
]);

export function controller(
  canvas: HTMLCanvasElement,
  camera: T.PerspectiveCamera,
  rig: ReturnType<typeof makeTraveler>,
  actor: T.Group,
  solids: Footprint[],
  floors: Footprint[],
  onMode: (free: boolean) => void,
) {
  const keys = new Set<string>(),
    pointers = new Map<number, { x: number; y: number }>();
  const startDistance = -spawn.z / Math.cos(pitch);
  const homeOffset = new T.Vector3(
    -spawn.x,
    3 - startDistance * Math.sin(pitch),
    0,
  );
  const target = new T.Vector3(),
    offset = new T.Vector3(),
    desired = new T.Vector3(),
    delta = new T.Vector3(),
    hit = new T.Vector3(),
    dir = new T.Vector3();
  const ray = new T.Ray();
  let yaw = 0,
    angle = pitch,
    radius = startDistance,
    cameraDistance = startDistance;
  let facing = 0,
    cycle = 0,
    energy = 0,
    walked = false,
    lastPinch = 0;
  const control: Controls = {
    free: false,
    stickX: 0,
    stickY: 0,
    lift: 0,
    toggle,
    reset,
  };
  function home() {
    actor.position.copy(spawn);
    actor.rotation.y = -0.17;
    offset.copy(homeOffset);
    offset.x *= Math.min(1, camera.aspect / 1.65);
    target.copy(actor.position).add(offset);
    camera.position.set(target.x, 3, 0);
    camera.rotation.set(-pitch, 0, 0, "YXZ");
  }
  function reset() {
    keys.clear();
    yaw = 0;
    angle = pitch;
    radius = startDistance;
    cameraDistance = radius;
    facing = -0.17;
    walked = false;
    control.free = false;
    control.lift = 0;
    control.stickX = 0;
    control.stickY = 0;
    onMode(false);
    home();
  }
  function toggle() {
    control.free = !control.free;
    keys.clear();
    control.lift = 0;
    if (!control.free) {
      walked = true;
      target.copy(actor.position).add(new T.Vector3(0, 1.24, 0));
      offset.set(0, 1.24, 0);
      cameraDistance = radius;
    }
    onMode(control.free);
  }
  function keyDown(e: KeyboardEvent) {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const tag = (e.target as HTMLElement | undefined)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.code === "KeyC" && !e.repeat) {
      e.preventDefault();
      toggle();
    }
    if (e.code === "KeyR" && !e.repeat) {
      e.preventDefault();
      reset();
    }
    if (moveKeys.has(e.code)) {
      e.preventDefault();
      keys.add(e.code);
    }
  }
  function keyUp(e: KeyboardEvent) {
    keys.delete(e.code);
  }
  function clear() {
    keys.clear();
    pointers.clear();
    lastPinch = 0;
    control.stickX = 0;
    control.stickY = 0;
    control.lift = 0;
  }
  function visibility() {
    if (document.hidden) clear();
  }
  function separation() {
    const [a, b] = pointers.values();
    return b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
  }
  function down(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 2) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lastPinch = separation();
    canvas.style.cursor = "grabbing";
  }
  function move(e: PointerEvent) {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    if (pointers.size === 2) {
      const d = separation();
      if (lastPinch > 0 && !control.free)
        radius = clamp((radius * lastPinch) / Math.max(1, d), 1.45, 8.7);
      lastPinch = d;
      return;
    }
    const speed = 3.45 / Math.max(380, canvas.clientHeight);
    yaw -= dx * speed;
    angle = clamp(
      angle + dy * speed,
      control.free ? -1.47 : -0.36,
      control.free ? 1.47 : 1.15,
    );
    if (Math.abs(dx) + Math.abs(dy) > 0) walked = true;
  }
  function up(e: PointerEvent) {
    pointers.delete(e.pointerId);
    lastPinch = separation();
    if (!pointers.size) canvas.style.cursor = "grab";
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    if (!control.free)
      radius = clamp(
        radius * Math.exp(clamp(e.deltaY, -160, 160) * 0.0015),
        1.45,
        8.7,
      );
  }
  function menu(e: Event) {
    e.preventDefault();
  }
  const abort = new AbortController(),
    opts = { signal: abort.signal };
  window.addEventListener("keydown", keyDown, opts);
  window.addEventListener("keyup", keyUp, opts);
  window.addEventListener("blur", clear, opts);
  document.addEventListener("visibilitychange", visibility, opts);
  canvas.addEventListener("pointerdown", down, opts);
  canvas.addEventListener("pointermove", move, opts);
  canvas.addEventListener("pointerup", up, opts);
  canvas.addEventListener("lostpointercapture", up, opts);
  canvas.addEventListener("pointercancel", up, opts);
  canvas.addEventListener("wheel", wheel, { ...opts, passive: false });
  canvas.addEventListener("contextmenu", menu, opts);
  function footing(x: number, z: number) {
    if (inCreek(x, z) && Math.abs(z - bridgeZ) < bridgeWidth / 2)
      return groundHeight(x, z) + 0.13;
    const floor = floors.find(
      (b) =>
        localX(b, x, z) > b.min.x &&
        localX(b, x, z) < b.max.x &&
        z > b.min.z &&
        z < b.max.z,
    );
    return floor ? floor.max.y : groundHeight(x, z);
  }
  function canWalk(x: number, z: number) {
    if (
      (inCreek(x, z) && Math.abs(z - bridgeZ) >= bridgeWidth / 2) ||
      Math.abs(x) > 17.8 ||
      z > 7.8 ||
      z < -25.5
    )
      return false;
    const foot = footing(x, z);
    for (const box of solids) {
      if (foot > box.max.y + 0.1 || foot + 1.6 < box.min.y) continue;
      const bx = localX(box, x, z);
      if (
        bx > box.min.x - 0.17 &&
        bx < box.max.x + 0.17 &&
        z > box.min.z - 0.17 &&
        z < box.max.z + 0.17
      )
        return false;
    }
    return true;
  }
  function tick(dt: number) {
    let x =
      control.stickX +
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    let f =
      control.stickY +
      Number(keys.has("KeyW") || keys.has("ArrowUp")) -
      Number(keys.has("KeyS") || keys.has("ArrowDown"));
    const len = Math.max(1, Math.hypot(x, f));
    x /= len;
    f /= len;
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw);
    const run = keys.has("ShiftLeft") || keys.has("ShiftRight");
    let distance = 0;
    if (control.free) {
      const speed = dt * (run ? 8 : 3.5);
      const lift =
        control.lift + Number(keys.has("KeyE")) - Number(keys.has("KeyQ"));
      camera.position.x = clamp(
        camera.position.x + (cos * x - sin * f * Math.cos(angle)) * speed,
        -29,
        29,
      );
      camera.position.z = clamp(
        camera.position.z + (-sin * x - cos * f * Math.cos(angle)) * speed,
        -37,
        15,
      );
      camera.position.y = clamp(
        camera.position.y + (lift - f * Math.sin(angle)) * speed,
        groundHeight(camera.position.x, camera.position.z) + 0.24,
        20,
      );
      camera.rotation.set(-angle, yaw, 0, "YXZ");
    } else {
      const speed = (run ? 3.4 : 1.62) * dt,
        dx = (cos * x - sin * f) * speed,
        dz = (-sin * x - cos * f) * speed;
      const oldX = actor.position.x,
        oldZ = actor.position.z;
      if (canWalk(oldX + dx, oldZ)) actor.position.x += dx;
      if (canWalk(actor.position.x, oldZ + dz)) actor.position.z += dz;
      delta.set(actor.position.x - oldX, 0, actor.position.z - oldZ);
      distance = delta.length();
      actor.position.y = footing(actor.position.x, actor.position.z);
      if (distance > 0.00001) {
        walked = true;
        const wanted = Math.atan2(-delta.x, -delta.z);
        facing +=
          Math.atan2(Math.sin(wanted - facing), Math.cos(wanted - facing)) *
          (1 - Math.exp(-dt * 13));
        actor.rotation.y = facing;
      }
      desired.copy(walked ? dir.set(0, 1.32, 0) : homeOffset);
      if (!walked) desired.x *= Math.min(1, camera.aspect / 1.65);
      offset.lerp(desired, 1 - Math.exp(-dt * 2.6));
      desired.copy(actor.position).add(offset);
      target.lerp(desired, 1 - Math.exp(-dt * 12));
      dir.set(sin * Math.cos(angle), Math.sin(angle), cos * Math.cos(angle));

      let available = radius;
      for (const box of solids) {
        ray.origin.copy(target);
        ray.origin.x = localX(box, target.x, target.z);
        ray.direction.copy(dir);
        ray.direction.x += dir.z * (box.drift ?? 0);
        if (box.containsPoint(ray.origin)) continue;
        if (ray.intersectBox(box, hit)) {
          const travel = hit.distanceTo(ray.origin) / ray.direction.length();
          available = Math.min(available, Math.max(0.34, travel - 0.14));
        }
      }
      cameraDistance =
        available < cameraDistance
          ? available
          : T.MathUtils.damp(cameraDistance, available, 8, dt);
      camera.position.copy(target).addScaledVector(dir, cameraDistance);
      camera.position.y = Math.max(
        groundHeight(camera.position.x, camera.position.z) + 0.22,
        camera.position.y,
      );
      camera.lookAt(target);
    }
    // Drive the gait by distance so the planted feet also stop at a wall.
    cycle += distance * (run ? 3.85 : 5.12);
    energy = T.MathUtils.damp(energy, distance > 0.00001 ? 1 : 0, 12, dt);
    const stride = run ? 0.65 : 0.36;
    rig.body.position.y = -energy * (0.017 + 0.02 * Math.cos(cycle * 2));
    rig.upper.rotation.set(
      -(run ? 0.14 : 0.035) * energy,
      0.045 * Math.sin(cycle) * energy,
      0.018 * Math.cos(cycle) * energy,
    );
    for (let i = 0; i < 2; i++) {
      const phase = cycle + i * Math.PI,
        swing = Math.sin(phase) * energy;
      const leg = rig.legs[i];
      leg.hip.rotation.x = stride * swing;
      leg.knee.rotation.x =
        -(run ? 0.88 : 0.54) * Math.max(0, Math.cos(phase)) * energy;
      leg.ankle.rotation.x =
        -leg.knee.rotation.x * 0.55 - stride * swing * 0.65;
      rig.arms[i].shoulder.rotation.x = -stride * swing * 0.84;
      rig.arms[i].elbow.rotation.x = 0.21 + energy * (run ? 0.63 : 0.13);
    }
    for (const fabric of [rig.cloak, rig.lining]) {
      const shape = fabric.morphTargetInfluences!;
      shape[0] = energy * (run ? 0.78 : 0.27);
      shape[1] = energy * 0.22 * Math.sin(cycle);
      shape[2] = energy * 0.16 * Math.cos(cycle);
    }
  }
  reset();
  return { control, tick, dispose: () => abort.abort() };
}
