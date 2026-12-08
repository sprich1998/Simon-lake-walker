import { MathUtils } from "three";
import { LANDING_SECONDS, type Flight } from "./flight";
import type { makeTraveler } from "./traveler";

export function poseFlight(rig: ReturnType<typeof makeTraveler>, flight: Flight, time: number) {
  const { launchProgress, bank, flare } = flight;
  const landing = flight.phase === "landing" ? Math.min(1, flight.elapsed / LANDING_SECONDS) : 0;
  const weight = MathUtils.smoothstep(launchProgress, 0, .2) * (1 - MathUtils.smoothstep(landing, .3, 1));
  const glide = MathUtils.smoothstep(launchProgress, .32, .98) * (1 - flare);
  const impact = Math.sin(Math.PI * landing);
  const breathe = Math.sin(time * 2.8) * glide;
  // Gliding and climbing both carry the boots high. Diving extends the knees.
  const raised = glide * flight.legTuck;
  const dive = glide * flight.legExtension;
  const blend = (rest: number, pose: number) => MathUtils.lerp(rest, pose, weight);

  rig.body.position.y = blend(rig.body.position.y, -.12 * impact);
  rig.upper.rotation.x = blend(rig.upper.rotation.x,
    -.16 - .48 * glide + MathUtils.clamp(flight.speed, -1, 1) * flight.pitch * glide - .22 * impact);
  rig.upper.rotation.y *= 1 - weight;
  rig.upper.rotation.z = blend(rig.upper.rotation.z, bank * glide);

  for (const [i, leg] of rig.legs.entries()) {
    const side = i === 0 ? -1 : 1;
    const tuck = (1 - glide) * (1 - flare);
    leg.hip.rotation.x = blend(leg.hip.rotation.x,
      (.59 + side * .22) * tuck - .32 * glide + .025 * side * breathe + .55 * impact
      - .52 * raised - 1.03 * dive);
    leg.hip.rotation.z = side * weight * (.24 * raised + .37 * dive);
    leg.knee.rotation.x = blend(leg.knee.rotation.x,
      -(.99 + side * .30) * tuck - (.48 + side * .16) * glide - 1.14 * impact
      - .65 * raised + .29 * dive);
    leg.ankle.rotation.x = blend(leg.ankle.rotation.x, -.22 * (1 - flare) + .59 * impact - .2 * dive);
    const { shoulder, elbow } = rig.arms[i];
    shoulder.rotation.z = blend(side * .13, side * (.48 + .65 * glide + .035 * breathe));
    shoulder.rotation.x = blend(shoulder.rotation.x, .42 * tuck - .33 * glide);
    elbow.rotation.x = blend(elbow.rotation.x, .28 + .50 * tuck + .18 * impact);
  }

  for (const cloth of [rig.cloak, rig.lining]) {
    const folds = cloth.morphTargetInfluences!;
    const wind = (1.02 + .40 * glide) * (1 - .7 * flare);
    folds[0] = blend(folds[0], wind);
    folds[1] = blend(folds[1], wind * Math.cos(time * 9));
    folds[2] = blend(folds[2], -wind * Math.sin(time * 9));
    folds[3] = blend(folds[3], bank + .1 * breathe);
  }
}
