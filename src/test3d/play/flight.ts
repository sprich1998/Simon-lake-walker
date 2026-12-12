import { MathUtils, type Group } from "three";

export const METERS_PER_FOOT = 0.3048;
const MAX_HEIGHT = 30 * METERS_PER_FOOT;
const LAUNCH_SECONDS = 0.95;
export const LANDING_SECONDS = 0.36;
const GLIDE_SPEED = 4.2;
const DIVE_PITCH = -0.73;
// S stays in the brake pose, but sinks as fast as holding C in a glide.
const BRAKE_SINK_SPEED = GLIDE_SPEED * Math.sin(-DIVE_PITCH);
const FORWARD_DESCENT_SCALE = 0.5;

export function createFlight() {
  return {
    phase: "ground" as "ground" | "launch" | "glide" | "landing",
    elapsed: 0, launchProgress: 0, speed: 0, pitch: 0, bank: 0, flare: 0, legTuck: 0, legExtension: 0,
  };
}

export type Flight = ReturnType<typeof createFlight>;

export function cameraHeading(yaw: number, orbitPitch: number) {
  return Math.cos(orbitPitch) < 0 ? yaw + Math.PI : yaw;
}

export function easeHeading(current: number, target: number, rate: number, dt: number) {
  const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + difference * -Math.expm1(-rate * dt);
}

export function advanceFlight(
  flight: Flight, walker: Group, dt: number,
  input: { jump: boolean; brake: boolean; ahead: number; across: number; climb: number; yaw: number; pitch: number },
) {
  if (flight.phase === "ground") {
    if (!input.jump) return;
    flight.phase = "launch";
    flight.elapsed = 0;
    flight.launchProgress = 0;
    flight.speed = 0;
    flight.pitch = 0;
    flight.bank = 0;
    flight.flare = 0;
    flight.legTuck = 0;
    flight.legExtension = 0;
  }

  flight.elapsed += dt;
  if (flight.phase === "landing") {
    if (flight.elapsed >= LANDING_SECONDS) flight.phase = "ground";
    return;
  }

  const launching = flight.phase === "launch";
  const forward = input.ahead > 0 && !input.brake;
  flight.speed = input.brake ? 0 : MathUtils.damp(flight.speed, forward ? 8 : GLIDE_SPEED, 2.7, dt);
  flight.bank = MathUtils.damp(flight.bank, -input.across * 0.49, 5, dt);
  const climb = input.brake ? 1 : input.climb;
  const tuck = climb === 0 ? 0.85 : Math.max(0, climb);
  flight.legTuck = MathUtils.damp(flight.legTuck, tuck, 6, dt);
  flight.legExtension = MathUtils.damp(flight.legExtension, Math.max(0, -climb), 6, dt);
  walker.rotation.y += flight.bank * 2.7 * dt;
  const travelYaw = forward ? cameraHeading(input.yaw, input.pitch) : walker.rotation.y;
  if (forward && !input.across) {
    walker.rotation.y = easeHeading(walker.rotation.y, travelYaw, 10, dt);
  }

  if (launching) {
    const t = Math.min(1, flight.elapsed / LAUNCH_SECONDS);
    flight.launchProgress = t;
    // A ballistic arc loses its upward velocity just as the glide takes over.
    walker.position.y = MAX_HEIGHT * t * (2 - t);
    if (t === 1) flight.phase = "glide";
  } else {
    const viewRise = -Math.sin(input.pitch);
    const descentScale = viewRise < 0 ? FORWARD_DESCENT_SCALE : 1;
    let targetPitch = forward ? Math.asin(viewRise * descentScale) : -0.07;
    if (climb) targetPitch = climb > 0 ? 0.65 : DIVE_PITCH;
    const headroom = MAX_HEIGHT - walker.position.y;
    if (targetPitch > 0) targetPitch *= MathUtils.clamp(headroom / 0.9, 0, 1);
    flight.pitch = MathUtils.damp(flight.pitch, targetPitch, 3.1, dt);
    const verticalSpeed = input.brake ? -BRAKE_SINK_SPEED : flight.speed * Math.sin(flight.pitch);
    walker.position.y = Math.min(MAX_HEIGHT, walker.position.y + verticalSpeed * dt);
    flight.flare = verticalSpeed < 0 ? 1 - MathUtils.smoothstep(walker.position.y, 0, 1.6) : 0;
    if (walker.position.y <= 0) {
      walker.position.y = 0;
      flight.phase = "landing";
      flight.elapsed = 0;
    }
  }

  const distance = flight.speed * Math.cos(flight.pitch) * dt;
  walker.position.x -= Math.sin(travelYaw) * distance;
  walker.position.z -= Math.cos(travelYaw) * distance;
}
