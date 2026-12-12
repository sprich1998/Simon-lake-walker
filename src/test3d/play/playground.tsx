"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { type Group, MathUtils, TextureLoader } from "three";
import { DistantShores } from "./distant-shores";
import { DuskSky } from "./dusk-sky";
import { advanceFlight, cameraHeading, createFlight, easeHeading, type Flight, METERS_PER_FOOT } from "./flight";
import { poseFlight } from "./flight-animation";
import { Lake } from "./lake";
import { PortfolioBuildings } from "./portfolio-buildings";
import { createRunAnimation, type Footfall, recordFootfall, RUN_SPEED } from "./run-animation";
import { makeTraveler } from "../traveler/traveler";

const MOVEMENT_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "Space", "KeyC"]);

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
const HELD_TURN_SPEED = MathUtils.degToRad(55);
const GROUND_FOLLOW_DELAY = 0.5;
const FLIGHT_FOLLOW_DELAY = 0;
const FLIGHT_CAMERA_DISTANCE = 1.6;
const TURN_EASE_IN = 0.35;
const LOOK_RELEASE_DELAY = 0.45;

function usePlaygroundControls(root: RefObject<Group | null>, flight: RefObject<Flight>) {
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useRef({
    across: 0, ahead: 0, yaw: 0, pitch: Math.atan2(INITIAL_CAMERA[1] - TARGET_HEIGHT, INITIAL_CAMERA[2]),
    jump: false, brake: false, climb: 0, movementBasis: 0, dragging: false, followTime: 0, distance: 1,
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
      input.across = input.ahead = input.climb = 0;
      input.jump = false;
      input.brake = false;
      endDrag();
      input.followTime = 0;
    }

    function onKey(event: KeyboardEvent) {
      if (isEditing(event.target) || isEditing(document.activeElement)) {
        clear();
        return;
      }
      if (!MOVEMENT_KEYS.has(event.code)) return;
      event.preventDefault();
      if (event.code === "Space" && event.type === "keydown" && !event.repeat && flight.current.phase === "ground") {
        input.jump = true;
      }
      if (event.type === "keydown") held.add(event.code);
      else held.delete(event.code);
      input.brake = held.has("KeyS");
      input.climb = Number(held.has("Space")) - Number(held.has("KeyC"));
      const across = Number(held.has("KeyD")) - Number(held.has("KeyA"));
      const ahead = Number(held.has("KeyW")) - Number(held.has("KeyS"));
      if (input.across === across && input.ahead === ahead) return;
      input.movementBasis = input.yaw;
      if (across !== 0 && across !== input.across) {
        input.followTime = flight.current.phase === "ground" ? -GROUND_FOLLOW_DELAY : -FLIGHT_FOLLOW_DELAY;
      }
      input.across = across;
      input.ahead = ahead;
    }

    function onPress(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || pointerId !== null) return;
      pointerId = event.pointerId;
      input.dragging = true;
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
      input.pitch += (event.clientY - lastY) * sensitivity;
      if (flight.current.phase === "ground") input.pitch = MathUtils.clamp(input.pitch, -.075, 1.2);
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
  }, [canvas, flight]);

  useFrame(({ camera }, delta) => {
    const walker = root.current;
    if (!walker) return;
    const input = controls.current;
    if (input.jump && input.across) input.followTime = Math.max(input.followTime, -FLIGHT_FOLLOW_DELAY);
    input.jump = false; // The movement frame has consumed this press.
    const airborne = flight.current.phase === "launch" || flight.current.phase === "glide";
    if (!airborne) {
      // Return an inverted orbit to the ground range on touchdown.
      const wrapped = Math.atan2(Math.sin(input.pitch), Math.cos(input.pitch));
      input.pitch = MathUtils.damp(wrapped, MathUtils.clamp(wrapped, -.075, 1.2), 9, delta);
    }
    const { pitch } = input;
    if (input.across !== 0) {
      // Negative time is the pause. Only ease through the part of a frame after it.
      input.followTime += delta;
      const dt = Math.min(delta, input.followTime, 0.08);
      if (!input.dragging && dt > 0) {
        const ramp = airborne ? 1 : MathUtils.smoothstep(input.followTime - dt / 2, 0, TURN_EASE_IN);
        // Keep steering the traveler while the camera eases behind the moving heading.
        if (!airborne) input.movementBasis -= input.across * HELD_TURN_SPEED * ramp * dt;
        const followYaw = airborne ? cameraHeading(walker.rotation.y, pitch) : walker.rotation.y;
        input.yaw = easeHeading(input.yaw, followYaw, CAMERA_TURN_RATE * ramp, dt);
      }
    }
    const { x, y, z } = walker.position;
    const targetY = y + TARGET_HEIGHT;
    const sinPitch = Math.sin(pitch);
    input.distance = MathUtils.damp(input.distance, airborne ? FLIGHT_CAMERA_DISTANCE : 1, 8, delta);
    const orbit = ORBIT_RADIUS * input.distance;
    // Pull the eye closer near the water while preserving the full orbit angle.
    const radius = sinPitch < 0 ? Math.min(orbit, (targetY - .08) / -sinPitch) : orbit;
    const horizontalRadius = radius * Math.cos(pitch);
    camera.position.set(
      x + horizontalRadius * Math.sin(input.yaw),
      targetY + radius * sinPitch,
      z + horizontalRadius * Math.cos(input.yaw),
    );
    // Explicit orientation stays continuous through both vertical poles.
    camera.rotation.set(-pitch, input.yaw, 0, "YXZ");
  }, -0.5);

  return controls;
}

function Walker({ footfall, onFlying, onHeight }: {
  footfall: RefObject<Footfall>;
  onFlying: (flying: boolean) => void;
  onHeight: (feet: number) => void;
}) {
  const root = useRef<Group>(null);
  const lastHeight = useRef(0);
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
  const flight = useRef(createFlight());
  const controls = usePlaygroundControls(root, flight);

  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const walker = root.current;
    const input = controls.current;
    const { ahead, across } = input;
    const dt = Math.min(delta, 0.08);
    const motion = flight.current;
    const previousPhase = motion.phase;
    advanceFlight(motion, walker, dt, input);
    const feet = Math.round(walker.position.y / METERS_PER_FOOT);
    if (feet !== lastHeight.current) {
      lastHeight.current = feet;
      onHeight(feet);
    }
    if (previousPhase === "ground" && motion.phase === "launch") {
      onFlying(true);
    }
    if (motion.phase === "landing" && previousPhase !== "landing") {
      recordFootfall(footfall.current, walker.position);
    }
    if (previousPhase === "landing" && motion.phase === "ground") {
      onFlying(false);
    }

    const distance = motion.phase === "ground" && (ahead || across) ? RUN_SPEED * dt : 0;
    if (distance > 0) {
      const basis = across ? input.movementBasis : input.yaw;
      const heading = basis + Math.atan2(-across, ahead);
      walker.rotation.y = easeHeading(walker.rotation.y, heading, TRAVELER_TURN_RATE, dt);
      // Curve into lateral turns. Forward and backward follow the live view.
      const travelYaw = across ? walker.rotation.y : heading;
      walker.position.x -= Math.sin(travelYaw) * distance;
      walker.position.z -= Math.cos(travelYaw) * distance;
    }
    animate(distance, walker.rotation.y, dt, footfall.current, motion.phase !== "ground" || previousPhase === "landing");
    if (motion.phase !== "ground") poseFlight(traveler, motion, clock.elapsedTime);
  }, -1);

  return (
    <group ref={root} name="Walker">
      <primitive object={traveler.body} />
    </group>
  );
}

export default function Playground() {
  const [flying, setFlying] = useState(false);
  const [height, setHeight] = useState(0);
  const footfall = useRef<Footfall>({ count: 0, x: 0, z: 0 });
  return (
    <>
      <Canvas
        className="touch-none cursor-grab active:cursor-grabbing"
        camera={{ position: INITIAL_CAMERA, fov: 46, far: 180 }}
        dpr={[1, 2]}
        onCreated={({ camera }) => camera.lookAt(0, 0.8, 0)}
        aria-label="A black-caped walker on a mirror lake with the Career treehouse village to the northwest, the Projects forge and workshops to the east, and the About Me garden square to the southwest"
      >
        <DuskSky />
        <DistantShores />
        <fog attach="fog" args={["#8890a2", 9, 74]} />
        <hemisphereLight args={["#d6dff4", "#9a96a3", 1.35]} />
        <directionalLight position={[-5, 8, 3]} color="#ffdec8" intensity={1.8} />
        <PortfolioBuildings />
        <Walker footfall={footfall} onFlying={setFlying} onHeight={setHeight} />
        <Lake footfall={footfall} />
      </Canvas>
      <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 rounded-xl bg-white/75 px-3 py-2 text-right text-[#38413f] sm:right-8">
        <div className="text-xs">Height</div>
        <div className="font-mono text-base tabular-nums">{height} ft</div>
      </div>
      <p className="pointer-events-none absolute right-5 bottom-5 rounded-full bg-white/65 px-4 py-2 sm:right-8 sm:bottom-8 text-sm text-[#38413f]">
        {flying
          ? "W forward · S brake · A/D turn · Space climb · C descend"
          : "WASD run · Space take off"} · Drag to look
      </p>
    </>
  );
}
