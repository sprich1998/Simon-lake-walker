import { MathUtils, type Group } from "three";

const LAUNCH_HEIGHT = 4 * 1.94; // Four times the traveler's standing hood height.
const LAUNCH_SECONDS = 0.95;
export const LANDING_SECONDS = 0.36;
const GLIDE_SPEED = 4.2;

export function createFlight() {
  return {
    phase: "ground" as "ground" | "launch" | "glide" | "landing",
    elapsed: 0, launchProgress: 0, speed: 0, pitch: 0, bank: 0, flare: 0,
  };
}

export type Flight = ReturnType<typeof createFlight>;

export function advanceFlight(
  flight: Flight, walker: Group, dt: number,
  input: { jump: boolean; ahead: number; across: number; climb: number },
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
  }

  flight.elapsed += dt;
  if (flight.phase === "landing") {
    if (flight.elapsed >= LANDING_SECONDS) flight.phase = "ground";
    return;
  }

  const launching = flight.phase === "launch";
  const targetSpeed = input.ahead > 0 ? 8 : input.ahead < 0 ? -4.5 : GLIDE_SPEED;
  flight.speed = MathUtils.damp(flight.speed, targetSpeed, 2.7, dt);
  flight.bank = MathUtils.damp(flight.bank, -input.across * 0.49, 5, dt);
  walker.rotation.y += flight.bank * 2.7 * dt;

  if (launching) {
    const t = Math.min(1, flight.elapsed / LAUNCH_SECONDS);
    flight.launchProgress = t;
    // A ballistic arc loses its upward velocity just as the glide takes over.
    walker.position.y = LAUNCH_HEIGHT * t * (2 - t);
    if (t === 1) flight.phase = "glide";
  } else {
    const targetPitch = input.climb > 0 ? 0.65 : input.climb < 0 ? -0.73 : input.ahead ? 0 : -0.07;
    flight.pitch = MathUtils.damp(flight.pitch, targetPitch, 3.1, dt);
    walker.position.y += Math.abs(flight.speed) * Math.sin(flight.pitch) * dt;
    flight.flare = flight.pitch < 0 ? 1 - MathUtils.smoothstep(walker.position.y, 0, 1.6) : 0;
    if (walker.position.y <= 0) {
      walker.position.y = 0;
      flight.phase = "landing";
      flight.elapsed = 0;
    }
  }

  const distance = flight.speed * Math.cos(flight.pitch) * dt;
  walker.position.x -= Math.sin(walker.rotation.y) * distance;
  walker.position.z -= Math.cos(walker.rotation.y) * distance;
}
