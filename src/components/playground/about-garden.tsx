import { useFrame } from "@react-three/fiber";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import {
  BoxGeometry, CylinderGeometry, type Group, IcosahedronGeometry, LatheGeometry,
  QuadraticBezierCurve3, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { flutedTrunk, leafCluster } from "./garden-geometry";
import { sceneryInstances, type Point } from "./scenery-instances";

const TAU = Math.PI * 2;
const timber = "#634d41";
const cedar = "#aa815a";
const brass = "#bf985f";
const sage = "#6c8377";
const stone = "#baa99b";
const leaves = ["#476a55", "#67815b", "#859265", "#9aa777"];
const petals = ["#947ea3", "#b39ac0", "#d9b6c9", "#d6c4dd"];

function makeGarden() {
  const { place, beam, finish } = sceneryInstances();
  let seed = 117;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const box = new BoxGeometry();
  const cylinder = new CylinderGeometry(1, 1, 1, 32);
  const taper = new CylinderGeometry(0.5, 1, 1, 8);
  const pot = new CylinderGeometry(1, 0.72, 1, 12);
  const foliage = leafCluster(random, 32);
  const trunk = flutedTrunk();
  const bud = new IcosahedronGeometry(1, 0);
  const lamp = new CylinderGeometry(0.8, 1, 1, 6);
  const hoop = new TorusGeometry(1, 0.018, 6, 72);

  function block(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    place(box, [x, y, z], [w, h, d], color);
  }
  function disc(x: number, y: number, z: number, r: number, h: number, color: string) {
    place(cylinder, [x, y, z], [r, h, r], color);
  }
  function lantern(x: number, y: number, z: number) {
    for (const dy of [-0.21, 0.21]) disc(x, y + dy, z, 0.19, 0.065, brass);
    place(lamp, [x, y, z], [0.14, 0.38, 0.14], "#ffe2b2");
  }

  // Leave a level approach from the lake, with a compass inlaid around the basin.
  block(0, -0.13, 0, 16.6, 0.34, 16.6, "#8e857e");
  const pavers = ["#d4c3af", "#c7b6a8", "#d8c9b6", "#c3b3a7"];
  for (let row = 0; row < 23; row++) {
    const z = (row - 11) * 0.71;
    for (let col = 0; col < 18; col++) {
      const left = Math.max(-8.19, -8.19 + (col - 0.5 * (row % 2)) * 0.965);
      const right = Math.min(8.19, -8.19 + (col + 1 - 0.5 * (row % 2)) * 0.965);
      if (right <= left) continue;
      place(box, [(left + right) / 2, 0.045, z], [right - left - 0.016, 0.03, 0.69],
        pavers[Math.floor(random() * pavers.length)]);
    }
  }
  disc(0, 0.075, 0, 3.37, 0.025, sage);
  disc(0, 0.1, 0, 3.24, 0.025, "#e4cfae");
  disc(0, 0.12, 0, 3.05, 0.02, "#c1ac98");
  for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16;
    place(box, [2.79 * Math.sin(a), 0.14, 2.79 * Math.cos(a)], [0.065, 0.025, i % 2 ? 0.25 : 0.48], brass, a);
  }

  function flowerBed(x: number, z: number, w: number, d: number) {
    block(x, 0.23, z, w, 0.33, d, stone);
    block(x, 0.41, z, w + 0.08, 0.09, d + 0.08, "#d6c4ab");
    block(x, 0.46, z, w - 0.24, 0.055, d - 0.24, "#655c48");
    const count = Math.floor(w * d * 6);
    for (let i = 0; i < count; i++) {
      const px = x + (random() - 0.5) * (w - 0.48), pz = z + (random() - 0.5) * (d - 0.48);
      const r = 0.24 + random() * 0.23, h = 0.18 + random() * 0.25;
      place(foliage, [px, 0.5 + h * 0.3, pz], [r, h, r], leaves[i % 4], i * 2.4);
      if (i % 3) continue;
      beam([px, 0.5, pz], [px + 0.035, 0.62 + h, pz], 0.014, leaves[0]);
      for (let j = 0; j < 3; j++) {
        place(bud, [px + 0.035, 0.61 + h + j * 0.067, pz], [0.088 - j * 0.017, 0.09, 0.076 - j * 0.014], petals[i % 4], i);
      }
    }
  }
  flowerBed(-6.72, -0.8, 1.74, 9.2);
  flowerBed(6.72, -0.6, 1.74, 9.6);
  for (const side of [-1, 1]) flowerBed(5.23 * side, 6.8, 4.65, 1.28);

  function tree(x: number, z: number, height: number, colors: string[], phase: number) {
    place(trunk, [x, 0.42, z], [0.44, height * 0.82, 0.44], "#645246", phase);
    for (let i = 0; i < 13; i++) {
      const a = phase + i * 2.4, t = i / 13;
      const span = (1.13 + Math.sin(t * Math.PI) * 0.85) * (height / 6);
      const start: Point = [x, 0.42 + height * (0.32 + t * 0.43), z];
      const fork: Point = [x + Math.sin(a) * span * 0.58, start[1] + 0.56, z + Math.cos(a) * span * 0.58];
      beam(start, fork, 0.2 - 0.09 * t, "#645246", taper);
      for (const side of [-1, 1]) {
        const tip: Point = [fork[0] + Math.sin(a + side * 0.5) * span * 0.6, fork[1] + 0.68,
          fork[2] + Math.cos(a + side * 0.5) * span * 0.6];
        beam(fork, tip, 0.095, "#786453", taper);
        for (let j = 0; j < 6; j++) {
          const angle = j * 2.4, radius = 0.46 * Math.sqrt(j);
          place(foliage, [tip[0] + radius * Math.cos(angle), tip[1] + 0.22 * (1 - radius), tip[2] + radius * Math.sin(angle)],
            [0.97, 1.18, 0.91], colors[Math.floor(random() * colors.length)], random() * TAU);
        }
      }
    }
  }
  tree(-6.72, -1.4, 6.1, leaves, 2);
  tree(6.72, -2.8, 6.65, ["#808651", "#ae965f", "#c5ab68", "#d9bd7c"], 0.7);
  tree(6.72, 3.05, 4.2, ["#9b828d", "#b899a6", "#cfaeb6", "#e1c5c9"], 1.3);

  function chair(x: number, z: number, yaw: number, width = 0.84) {
    const local = (u: number, y: number, v: number): Point =>
      [x + u * Math.cos(yaw) + v * Math.sin(yaw), y, z - u * Math.sin(yaw) + v * Math.cos(yaw)];
    for (const side of [-1, 1]) {
      const u = side * (width / 2 - 0.09);
      beam(local(u, 0.08, 0.28), local(u, 0.77, 0.22), 0.095, timber, box);
      beam(local(u, 0.08, -0.23), local(u, 1.13, -0.36), 0.095, timber, box);
      place(box, local(u, 0.78, 0), [0.11, 0.085, 0.68], cedar, yaw);
    }
    place(box, local(0, 0.49, 0), [width, 0.115, 0.68], cedar, yaw);
    place(box, local(0, 0.59, 0.02), [width - 0.21, 0.12, 0.57], sage, yaw);
    for (const h of [0.88, 1.08]) place(box, local(0, h, -0.32), [width, 0.14, 0.09], cedar, yaw, -0.12);
  }
  function teaTable(x: number, z: number) {
    disc(x, 0.18, z, 0.32, 0.12, timber);
    disc(x, 0.47, z, 0.1, 0.57, timber);
    disc(x, 0.78, z, 0.59, 0.1, cedar);
    place(pot, [x - 0.14, 0.93, z], [0.12, 0.18, 0.12], sage);
    place(foliage, [x - 0.14, 1.05, z], [0.21, 0.16, 0.21], leaves[1]);
    place(box, [x + 0.21, 0.87, z + 0.06], [0.22, 0.07, 0.31], "#85686a", 0.2);
  }
  for (const side of [-1, 1]) {
    const x = 4.5 * side;
    teaTable(x, 3.5);
    chair(x - 0.91, 3.94, 2.0);
    chair(x + 0.91, 3.38, -1.55);
    chair(x, -0.72, -side * 1.57, 1.95);
  }

  // An open timber pergola shelters the reading nook along the back of the square.
  for (const x of [-4.65, 0, 4.65]) {
    for (const z of [-6.97, -3.93]) {
      block(x, 0.29, z, 0.55, 0.42, 0.55, stone);
      block(x, 1.93, z, 0.24, 3.07, 0.24, timber);
      for (const s of [-1, 1]) {
        if (Math.abs(x + s * 0.64) < 5) beam([x, 2.72, z], [x + s * 0.64, 3.44, z], 0.14, cedar, box);
      }
    }
  }
  for (const z of [-6.97, -3.93]) block(0, 3.48, z, 10.4, 0.25, 0.23, cedar);
  for (let i = 0; i <= 14; i++) {
    const x = (i - 7) * 0.7;
    block(x, 3.67, -5.45, 0.13, 0.2, 4.12, timber);
    for (let j = 0; j < 6; j++) {
      const z = -7.12 + j * 0.63;
      place(foliage, [x, 3.81, z], [0.65, 0.53, 0.72], leaves[(i + j) % 4], random() * TAU);
      if (j > 0 && j < 5 && i % 4 !== 0) continue;
      const length = 3 + Math.floor(random() * 5);
      for (let k = 0; k < length; k++) {
        const r = 0.14 * (1 - k / length) + 0.036;
        place(bud, [x + 0.04 * Math.sin(k), 3.77 - k * 0.10, z], [r, 0.13, r], petals[(i + j + k) % 4], k);
      }
    }
  }
  for (const x of [-2.5, 2.5]) {
    chair(x, -6.22, 0, 2.1);
    teaTable(x, -5.05);
    beam([x, 3.48, -3.93], [x, 3.08, -3.93], 0.025, brass);
    lantern(x, 2.86, -3.93);
  }

  // A low sign beside the open entrance keeps the view to the fountain clear.
  for (const x of [2.96, 5.58]) block(x, 0.95, 5.72, 0.12, 1.78, 0.13, timber);
  block(4.27, 1.52, 5.72, 2.78, 0.68, 0.13, cedar);
  for (const side of [-1, 1]) {
    const x = side * 2.32;
    block(x, 0.37, 7.2, 0.42, 0.61, 0.42, stone);
    disc(x, 0.94, 7.2, 0.09, 0.59, brass);
    lantern(x, 1.46, 7.2);
  }

  // Both basins are open at the top, leaving a visible surface inside the lip.
  const bowl = new LatheGeometry([[0.07, 0], [0.71, 0], [0.94, 0.19], [1, 0.31],
    [1, 0.39], [0.91, 0.39], [0.83, 0.22], [0.07, 0.12]].map(([r, y]) => new Vector2(r, y)), 48);
  place(bowl, [0, 0.15, 0], [2.04, 1.25, 2.04], stone);
  disc(0, 0.48, 0, 1.85, 0.03, "#719c9d");
  disc(0, 0.58, 0, 0.57, 0.18, "#958879");
  place(pot, [0, 1.02, 0], [0.31, 0.8, 0.31], "#c3b099");
  place(bowl, [0, 1.36, 0], [1.11, 0.88, 1.11], stone);
  disc(0, 1.61, 0, 1.02, 0.025, "#91b8b1");
  disc(0, 1.89, 0, 0.17, 0.5, brass);
  for (const radius of [1.9, 1.63]) {
    place(hoop, [0, 0.505, 0], [radius, radius, 0.55], "#a1c1b5", 0, -Math.PI / 2);
  }
  const cascade = new TubeGeometry(new QuadraticBezierCurve3(
    new Vector3(1.02, 1.69, 0), new Vector3(1.42, 1.74, 0), new Vector3(1.54, 0.48, 0)), 12, 0.036, 5, false);
  for (let i = 0; i < 12; i++) place(cascade, [0, 0, 0], [1, 1, 1], "#c3dad3", i * TAU / 12);
  return finish([foliage], [lamp]);
}

function Armillary() {
  const sphere = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (sphere.current) sphere.current.rotation.y = clock.elapsedTime * 0.14;
  });
  return (
    <group ref={sphere} position={[0, 3.12, 0]}>
      {[[0.2, 0, 0.3], [1.12, 0.16, -0.48], [-0.7, 0.46, 0.86]].map(([x, y, z], i) => (
        <mesh key={i} rotation={[x, y, z]}>
          <torusGeometry args={[1.15 - i * 0.065, 0.04, 8, 72]} />
          <meshStandardMaterial color="#d9ae64" roughness={0.36} metalness={0.32} emissive="#87612f" emissiveIntensity={0.24} />
        </mesh>
      ))}
      <mesh scale={[0.4, 0.84, 0.4]}>
        <octahedronGeometry />
        <meshStandardMaterial color="#c3b2e3" emissive="#b396d5" emissiveIntensity={0.54} flatShading />
      </mesh>
    </group>
  );
}

export function AboutGarden({ children }: { children: ReactNode }) {
  const garden = useMemo(() => makeGarden(), []);
  useEffect(() => () => garden.dispose(), [garden]);
  return (
    <group name="About Me garden square" position={[-23, 0, 26]} rotation-y={2.42}>
      <primitive object={garden.model} />
      <Armillary />
      <group position={[4.27, 0, 0]}>{children}</group>
    </group>
  );
}
