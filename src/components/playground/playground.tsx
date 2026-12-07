"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { type Group, MathUtils, TextureLoader } from "three";
import { DuskSky } from "./dusk-sky";
import { Lake } from "./lake";
import { createRunAnimation, type Footfall, RUN_SPEED } from "./run-animation";
import { makeTraveler } from "./traveler";

const WALK_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);

function isEditing(target: EventTarget | null) {
  return target instanceof HTMLElement && (
    target.isContentEditable || !!target.closest("input, textarea, select")
  );
}

const TARGET_HEIGHT = 0.8;
const ORBIT_RADIUS = Math.hypot(5.8, 2.1 - TARGET_HEIGHT);

function usePlaygroundControls() {
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useRef({
    across: 0, ahead: 0, yaw: 0, pitch: Math.atan2(2.1 - TARGET_HEIGHT, 5.8),
  });

  useEffect(() => {
    const input = controls.current;
    const held = new Set<string>();
    let pointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    function endDrag() {
      if (pointerId !== null && canvas.hasPointerCapture(pointerId)) {
        canvas.releasePointerCapture(pointerId);
      }
      pointerId = null;
    }

    function clear() {
      held.clear();
      input.across = input.ahead = 0;
      endDrag();
    }

    function onKey(event: KeyboardEvent) {
      if (isEditing(event.target) || isEditing(document.activeElement)) {
        clear();
        return;
      }
      if (!WALK_KEYS.has(event.code) && event.code !== "Space") return;
      event.preventDefault();
      if (event.code === "Space") return;
      if (event.type === "keydown") held.add(event.code);
      else held.delete(event.code);
      const across = Number(held.has("KeyD")) - Number(held.has("KeyA"));
      const ahead = Number(held.has("KeyW")) - Number(held.has("KeyS"));
      const length = Math.hypot(across, ahead) || 1;
      input.across = across / length;
      input.ahead = ahead / length;
    }

    function onPress(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || pointerId !== null) return;
      pointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(pointerId);
    }

    function onDrag(event: PointerEvent) {
      if (event.pointerId !== pointerId) return;
      const sensitivity = Math.PI / Math.max(1, canvas.clientHeight);
      input.yaw -= (event.clientX - lastX) * sensitivity;
      // Keep the eye above the lake and away from the overhead singularity.
      input.pitch = MathUtils.clamp(input.pitch + (event.clientY - lastY) * sensitivity, -.075, 1.2);
      lastX = event.clientX;
      lastY = event.clientY;
    }

    function onRelease(event: PointerEvent) {
      if (event.pointerId === pointerId) endDrag();
    }
    function onFocus(event: FocusEvent) {
      if (isEditing(event.target)) clear();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", clear);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("visibilitychange", clear);
    canvas.addEventListener("pointerdown", onPress);
    canvas.addEventListener("pointermove", onDrag);
    canvas.addEventListener("pointerup", onRelease);
    canvas.addEventListener("pointercancel", onRelease);
    canvas.addEventListener("lostpointercapture", onRelease);
    return () => {
      clear();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", clear);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("visibilitychange", clear);
      canvas.removeEventListener("pointerdown", onPress);
      canvas.removeEventListener("pointermove", onDrag);
      canvas.removeEventListener("pointerup", onRelease);
      canvas.removeEventListener("pointercancel", onRelease);
      canvas.removeEventListener("lostpointercapture", onRelease);
    };
  }, [canvas]);

  return controls;
}

function Walker({ footfall }: { footfall: RefObject<Footfall> }) {
  const root = useRef<Group>(null);
  const textures = useLoader(TextureLoader, [
    "/traveler/hooded-face.webp",
    "/traveler/mantle.webp",
    "/traveler/woven-linen.webp",
    "/traveler/tunic.webp",
    "/traveler/shoulder-steel.webp",
    "/traveler/hood.webp",
  ]);
  const traveler = useMemo(() => makeTraveler(textures), [textures]);
  const animate = useMemo(() => createRunAnimation(traveler), [traveler]);
  useEffect(() => () => traveler.dispose(), [traveler]);
  const controls = usePlaygroundControls();

  useFrame(({ camera }, delta) => {
    if (!root.current) return;
    const walker = root.current;
    const { ahead, across, yaw, pitch } = controls.current;
    const sinYaw = Math.sin(yaw);
    const cosYaw = Math.cos(yaw);
    const dt = Math.min(delta, 0.08);
    const distance = (ahead !== 0 || across !== 0) ? RUN_SPEED * dt : 0;
    if (distance > 0) {
      const dx = across * cosYaw - ahead * sinYaw;
      const dz = -across * sinYaw - ahead * cosYaw;
      walker.position.x += dx * distance;
      walker.position.z += dz * distance;
      walker.rotation.set(0, Math.atan2(-dx, -dz), 0);
    }
    animate(distance, walker.rotation.y, dt, footfall.current);

    const { x, z } = walker.position;
    const horizontalRadius = ORBIT_RADIUS * Math.cos(pitch);
    camera.position.set(
      x + horizontalRadius * sinYaw,
      TARGET_HEIGHT + ORBIT_RADIUS * Math.sin(pitch),
      z + horizontalRadius * cosYaw,
    );
    camera.lookAt(x, TARGET_HEIGHT, z);
  }, -1);

  return (
    <group ref={root} name="Walker">
      <primitive object={traveler.body} />
    </group>
  );
}

export default function Playground() {
  const footfall = useRef<Footfall>({ count: 0, x: 0, z: 0 });
  return (
    <>
      <Canvas
        className="touch-none cursor-grab active:cursor-grabbing"
        camera={{ position: [0, 2.1, 5.8], fov: 46, far: 180 }}
        dpr={[1, 2]}
        onCreated={({ camera }) => camera.lookAt(0, 0.8, 0)}
        aria-label="A black-caped walker on a mirror lake"
      >
        <DuskSky />
        <fog attach="fog" args={["#8890a2", 9, 74]} />
        <hemisphereLight args={["#d6dff4", "#9a96a3", 1.35]} />
        <directionalLight position={[-5, 8, 3]} color="#ffdec8" intensity={1.8} />
        <Walker footfall={footfall} />
        <Lake footfall={footfall} />
      </Canvas>
      <p className="pointer-events-none absolute right-5 bottom-5 rounded-full bg-white/65 px-4 py-2 sm:right-8 sm:bottom-8 text-sm text-[#38413f]">
        Run with <span className="font-mono tracking-widest">W A S D</span> · Drag to look
      </p>
    </>
  );
}
