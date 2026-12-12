import { MathUtils, Vector3 } from "three";
import type { makeTraveler } from "../traveler/traveler";

export type Footfall = { count: number; x: number; z: number };
export function recordFootfall(footfall: Footfall, position: Vector3) {
  footfall.x = position.x;
  footfall.z = position.z;
  footfall.count++;
}

export const RUN_SPEED = 3.65;
const CYCLE_LENGTH = 2.16;
const STANCE = .32;
const THIGH = .41;
const SHIN = .34;

// A full cycle runs from one left heel strike to the next. The stance foot
// travels backward in model space at ground speed, planting it on the lake.
export function createRunAnimation(rig: ReturnType<typeof makeTraveler>) {
  let cycle = 0;
  let movingLastFrame = false;
  let effort = 0;
  let wind = 0;
  let gustTime = 0;
  let sideDrag = 0;
  let lastYaw = 0;
  const contact = new Vector3();

  return (distance: number, yaw: number, dt: number, footfall: Footfall, resetPose = false) => {
    const moving = distance > 0;
    if (!resetPose && !moving && !movingLastFrame && effort === 0 && wind === 0) return;
    const previousStep = Math.floor(cycle * 2);
    if (moving && !movingLastFrame) cycle = 0;
    cycle += distance / CYCLE_LENGTH;
    effort = MathUtils.damp(effort, moving ? 1 : 0, moving ? 18 : 14, dt);
    wind = MathUtils.damp(wind, moving ? 1 : 0, moving ? 5 : 4, dt);
    if (!moving && effort < .001) effort = 0;
    if (!moving && wind < .001) wind = 0;

    const angle = cycle * Math.PI * 2;
    // Compress as the stance leg takes weight; rise again through toe-off.
    const pelvisDrop = effort * (.075 + .035 * Math.cos(2*angle - 1.6));
    rig.body.position.y = -pelvisDrop;
    rig.upper.rotation.set(-.17*effort, .115*Math.cos(angle)*effort, .039*Math.sin(angle)*effort);

    for (let i = 0; i < 2; i++) {
      const p = (cycle + i*.5) % 1;
      const swing = Math.max(0, (p-STANCE)/(1-STANCE));
      const arc = Math.sin(Math.PI*swing);
      const reach = CYCLE_LENGTH*STANCE/2;
      let z = -reach + CYCLE_LENGTH*p;
      if (p > STANCE) {
        // Match the ground velocity at release and touchdown.
        z = reach*(1-2*MathUtils.smoothstep(swing,0,1))
          + CYCLE_LENGTH*(1-STANCE)*swing*(1-swing)*(1-2*swing);
      }
      const footPitch = -.60*arc*(1-swing) + .12*arc*swing;
      const height = arc*arc*(.26 + .17*(1-swing));
      const down = THIGH + SHIN - pelvisDrop - height*effort;
      const targetZ = z*effort;
      // Solve the hip and knee together so bending the knee doesn't move a
      // planted sole. Counter-rotate the ankle to follow the foot pitch.
      const d2 = down*down + targetZ*targetZ;
      const bend = Math.acos(MathUtils.clamp((d2-THIGH*THIGH-SHIN*SHIN)/(2*THIGH*SHIN),-1,1));
      const hip = Math.atan2(-targetZ,down)
        + Math.atan2(SHIN*Math.sin(bend), THIGH+SHIN*Math.cos(bend));
      const leg = rig.legs[i];
      leg.hip.rotation.x = hip;
      leg.hip.rotation.z = 0;
      leg.knee.rotation.x = -bend;
      leg.ankle.rotation.x = footPitch*effort - hip + bend;

      const pump = Math.cos(p*Math.PI*2 - .23);
      rig.arms[i].shoulder.rotation.z = (i === 0 ? -1 : 1) * .13;
      rig.arms[i].shoulder.rotation.x = (-.20 - .73*pump)*effort;
      rig.arms[i].elbow.rotation.x = .21 + (.98 - .23*pump)*effort;
    }

    const step = Math.floor(cycle*2);
    if (moving && (!movingLastFrame || step !== previousStep)) {
      const boot = rig.legs[step % 2].ankle;
      boot.localToWorld(contact.set(0, -.888, -.025));
      recordFootfall(footfall, contact);
    }

    const turn = Math.atan2(Math.sin(yaw-lastYaw), Math.cos(yaw-lastYaw));
    sideDrag = MathUtils.clamp(sideDrag * Math.exp(-5 * dt) - (movingLastFrame ? turn : 0), -1, 1);
    gustTime += dt;
    const gust = 8*gustTime + .45*Math.sin(2.6*gustTime);
    for (const cloth of [rig.cloak, rig.lining]) {
      const influences = cloth.morphTargetInfluences!;
      influences[0] = wind;
      influences[1] = wind*Math.cos(gust);
      influences[2] = -wind*Math.sin(gust);
      influences[3] = wind*(sideDrag + .12*Math.sin(4.1*gustTime));
    }
    lastYaw = yaw;
    movingLastFrame = moving;
  };
}
