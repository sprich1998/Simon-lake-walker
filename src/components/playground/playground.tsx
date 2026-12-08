"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { type Group, MathUtils, TextureLoader } from "three";
import { DistantShores } from "./distant-shores";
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
const INITIAL_CAMERA: [number, number, number] = [0, 1, 5.8];
const ORBIT_RADIUS = Math.hypot(INITIAL_CAMERA[2], INITIAL_CAMERA[1] - TARGET_HEIGHT);
const TRAVELER_TURN_RATE = 10;
const CAMERA_TURN_RATE = 1.5;
const TURN_FOLLOW_DELAY = 0.5;
const TURN_EASE_IN = 0.35;
const LOOK_RELEASE_DELAY = 0.45;

function easeHeading(current: number, target: number, rate: number, dt: number) {
  const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + difference * -Math.expm1(-rate * dt);
}

function usePlaygroundControls(root: RefObject<Group | null>) {
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useRef({
    across: 0, ahead: 0, yaw: 0, pitch: Math.atan2(INITIAL_CAMERA[1] - TARGET_HEIGHT, INITIAL_CAMERA[2]),
    movementBasis: 0, followTurn: false, dragging: false, followTime: 0,
  });

  useEffect(() => {
    const input = controls.current;
    const held = new Set<string>();
    let pointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    function endDrag() {
      if (input.dragging) input.followTime = Math.min(input.followTime, -LOOK_RELEASE_DELAY);
      input.dragging = false;
      if (pointerId !== null && canvas.hasPointerCapture(pointerId)) {
        canvas.releasePointerCapture(pointerId);
      }
      pointerId = null;
    }

    function clear() {
      held.clear();
      input.across = input.ahead = 0;
      endDrag();
      input.followTurn = false;
      input.followTime = 0;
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
      if (input.across === across && input.ahead === ahead) return;
      // Capture the camera's bearing once per chord so automatic follow cannot
      // keep steering a held A or D into a circle.
      input.movementBasis = input.yaw;
      if (across !== 0 && across !== input.across) input.followTime = -TURN_FOLLOW_DELAY;
      input.across = across;
      input.ahead = ahead;
      if (across || ahead) input.followTurn = across !== 0;
      else if (input.dragging || input.followTime <= 0) input.followTurn = false;
    }

    function onPress(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || pointerId !== null) return;
      pointerId = event.pointerId;
      input.dragging = true;
      if (!input.across) input.followTurn = false;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(pointerId);
    }

    function onDrag(event: PointerEvent) {
      if (event.pointerId !== pointerId) return;
      const sensitivity = Math.PI / Math.max(1, canvas.clientHeight);
      const turn = (lastX - event.clientX) * sensitivity;
      input.yaw += turn;
      input.movementBasis += turn;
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

  useFrame(({ camera }, delta) => {
    const walker = root.current;
    if (!walker) return;
    const input = controls.current;
    const { pitch } = input;
    if (input.followTurn) {
      // Negative time is the pause. Only ease through the part of a frame after it.
      input.followTime += delta;
      const dt = Math.min(delta, input.followTime, 0.08);
      if (!input.dragging && dt > 0) {
        const ramp = MathUtils.smoothstep(input.followTime - dt / 2, 0, TURN_EASE_IN);
        input.yaw = easeHeading(input.yaw, walker.rotation.y, CAMERA_TURN_RATE * ramp, dt);
      }
    }
    const { x, z } = walker.position;
    const horizontalRadius = ORBIT_RADIUS * Math.cos(pitch);
    camera.position.set(
      x + horizontalRadius * Math.sin(input.yaw),
      TARGET_HEIGHT + ORBIT_RADIUS * Math.sin(pitch),
      z + horizontalRadius * Math.cos(input.yaw),
    );
    camera.lookAt(x, TARGET_HEIGHT, z);
  }, -0.5);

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
  const controls = usePlaygroundControls(root);

  useFrame((_, delta) => {
    if (!root.current) return;
    const walker = root.current;
    const input = controls.current;
    const { ahead, across } = input;
    const dt = Math.min(delta, 0.08);
    const distance = (ahead !== 0 || across !== 0) ? RUN_SPEED * dt : 0;
    if (distance > 0) {
      const basis = across ? input.movementBasis : input.yaw;
      const heading = basis + Math.atan2(-across, ahead);
      walker.rotation.y = easeHeading(walker.rotation.y, heading, TRAVELER_TURN_RATE, dt);
      // Curve into lateral turns. Forward and backward follow the live view.
      const travelYaw = across ? walker.rotation.y : heading;
      walker.position.x -= Math.sin(travelYaw) * distance;
      walker.position.z -= Math.cos(travelYaw) * distance;
    }
    animate(distance, walker.rotation.y, dt, footfall.current);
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
        camera={{ position: INITIAL_CAMERA, fov: 46, far: 180 }}
        dpr={[1, 2]}
        onCreated={({ camera }) => camera.lookAt(0, 0.8, 0)}
        aria-label="A black-caped walker on a mirror lake, with forest to the north, a lantern-lit city to the east, and mountains to the south and west"
      >
        <DuskSky />
        <DistantShores />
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
