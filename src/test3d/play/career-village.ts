import {
  BoxGeometry, CylinderGeometry,
  IcosahedronGeometry,
  Shape, ShapeGeometry,
} from "three";

import { flutedTrunk, leafCluster, surface } from "./garden-geometry";
import { sceneryInstances, type Point } from "./scenery-instances";
const TAU = 2 * Math.PI;
const SIDES = 8;
const timber = "#513b32";
const brass = "#af8751";

// The low points in each scallop and the raised tips share the same roof profile.
const roofProfile = [[1.5, 0], [1.19, 0.12], [0.86, 0.38], [0.46, 0.91], [0.12, 1.62], [0.04, 1.83]];
function roofPoint(radius: number, height: number, angle: number): Point {
  const tip = Math.pow((1 + Math.cos(angle * SIDES)) / 2, 4) * (radius / 1.5) ** 4;
  return [Math.sin(angle) * (radius + 0.14 * tip), height + 0.23 * tip, Math.cos(angle) * (radius + 0.14 * tip)];
}

function sweptRoof() {
  const vertices: number[] = [];
  const indices: number[] = [];
  const count = SIDES * 6;
  roofProfile.forEach(([r, y], row) => {
    for (let i = 0; i < count; i++) {
      vertices.push(...roofPoint(r, y, i * TAU / count));
      if (!row) continue;
      const a = (row - 1) * count + i;
      const b = (row - 1) * count + (i + 1) % count;
      indices.push(a, b, a + count, b, b + count, a + count);
    }
  });
  return surface(vertices, indices);
}

export function makeCareerVillage() {
  let seed = 4897;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const box = new BoxGeometry();
  const rock = new IcosahedronGeometry(1, 0);
  const wood = new CylinderGeometry(0.78, 1, 1, 9);
  const rootTip = new CylinderGeometry(0.09, 1, 1, 7);
  const trunk = flutedTrunk();
  const floor = new CylinderGeometry(1, 1, 1, SIDES);
  const roof = sweptRoof();
  const lanternGlass = new IcosahedronGeometry(1);
  const leaves = leafCluster(random, 38);
  const herbs = leafCluster(random, 8);
  const arch = new ShapeGeometry(new Shape().moveTo(-0.32, 0).lineTo(0.32, 0)
    .lineTo(0.32, 0.65).quadraticCurveTo(0.32, 0.95, 0, 1.13)
    .quadraticCurveTo(-0.32, 0.95, -0.32, 0.65).closePath());
  const stone = "#78776a";
  const { place, beam, finish } = sceneryInstances();

  function lantern([x, y, z]: Point) {
    place(lanternGlass, [x, y, z], [0.13, 0.2, 0.13], "#ffdd94");
    for (const offset of [-0.17, 0.17]) place(floor, [x, y + offset, z], [0.13, 0.055, 0.13], brass);
  }

  function tree(x: number, z: number, h: number, foliage: string[]) {
    const girth = h / 10;
    const spine = (t: number): Point => [x + 0.43 * Math.sin(t * 5) * girth, h * t, z - t * 0.6 * girth];
    const bark = "#58473a";
    place(trunk, [x, 0, z], [girth, h, girth], bark);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      const at = (r: number, y: number): Point => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
      beam(at(0.35, 1.35), at(1.35, 0.24), 0.42, bark, wood);
      beam(at(1.35, 0.24), at(2.25, 0.01), 0.31, bark, rootTip);
    }
    for (let i = 0; i < 15; i++) {
      let a = i * 2.4 + random() * 0.32;
      // Leave the lake-facing side open around the decks and pitched roofs.
      if (Math.sin(a) > 0.25 && i < 12) a = -a;
      const t = 0.42 + i * 0.036;
      const span = (1.1 + Math.sin((i + 1) * Math.PI / 17) * 2.1) * h / 12;
      const [sx, sy, sz] = spine(t);
      const fork: Point = [sx + Math.cos(a) * span * 0.56, sy + 0.78, sz + Math.sin(a) * span * 0.56];
      beam([sx, sy, sz], fork, 0.38 - i * 0.014, bark, wood);
      for (const side of [-1, 1]) {
        const tip: Point = [fork[0] + Math.cos(a + side * 0.5) * span * 0.66,
          fork[1] + 1.25 + random() * 0.65, fork[2] + Math.sin(a + side * 0.5) * span * 0.66];
        beam(fork, tip, 0.15, bark, wood);
        for (let j = 0; j < 7; j++) {
          const phase = j * 2.4;
          const radius = Math.sqrt(j / 7) * 1.4;
          place(leaves, [tip[0] + Math.cos(phase) * radius, tip[1] + (1 - radius) * 0.45,
            tip[2] + Math.sin(phase) * radius], [1.18, 1.25, 1.04], foliage[Math.floor(random() * foliage.length)], random() * TAU);
        }
      }
    }
  }

  const deckRadius = 1.8;
  function house([x, y, z]: Point, roofColor: string, scale: number, bridgeDirections: number[] = []) {
    const local = (dx: number, dy: number, dz: number): Point => [x + dx * scale, y + dy * scale, z + dz * scale];
    const ring = (r: number, h: number, a: number) => local(r * Math.sin(a), h, r * Math.cos(a));
    const slab = (r: number, h: number, thickness: number, color: string) =>
      place(floor, local(0, h, 0), [r * scale, thickness * scale, r * scale], color);
    slab(deckRadius, -0.1, 0.2, "#795b47");
    slab(deckRadius * 0.98, -0.22, 0.06, brass);
    slab(1.03, 0.76, 1.52, "#684b39");
    place(roof, local(0, 1.51, 0), [scale, scale, scale], roofColor);
    place(rock, local(0, 3.42, 0), [0.09 * scale, 0.23 * scale, 0.09 * scale], brass);
    for (let i = 0; i < SIDES; i++) {
      const a = i * TAU / SIDES;
      const face = a + Math.PI / SIDES;
      place(arch, ring(0.963, 0.17, face), [scale, scale, scale], "#ffd690", face);
      const bay = (u: number, h: number) => local(0.975 * Math.sin(face) + u * Math.cos(face), h,
        0.975 * Math.cos(face) - u * Math.sin(face));
      if (i === 0) {
        place(box, bay(0, 0.47), [0.52 * scale, 0.92 * scale, 0.06 * scale], timber, face);
        place(rock, bay(0.16, 0.49), [0.05 * scale, 0.05 * scale, 0.05 * scale], brass);
      } else {
        beam(bay(0, 0.17), bay(0, 1.26), 0.022 * scale);
      }
      beam(bay(-0.31, 0.78), bay(0.31, 0.78), 0.025 * scale);
      for (const side of [-1, 1]) beam(bay(side * 0.27, 0.78), bay(0, 1.04), 0.018 * scale);
      beam(ring(1.04, 0, a), ring(1.04, 1.55, a), 0.058 * scale);
      // A copper seam follows the sweep of each roof hip.
      const seam = roofProfile.map(([r, h]) => {
        const [dx, dy, dz] = roofPoint(r, h, a);
        return local(dx, 1.53 + dy, dz);
      });
      for (let k = 1; k < seam.length; k++) beam(seam[k - 1], seam[k], 0.022 * scale, brass);
      if (y < 2) continue;
      beam(ring(0.88, -0.84, a), ring(1.63, -0.15, a), 0.09 * scale);
      beam(ring(deckRadius, 0, a), ring(deckRadius, 0.62, a), 0.042 * scale);
      if (bridgeDirections.some(dir => Math.cos(dir - face) > 0.84)) continue;
      for (const height of [0.26, 0.59]) {
        beam(ring(deckRadius, height, a), ring(deckRadius, height, a + TAU / SIDES), 0.035 * scale);
      }
    }
  }

  function bridge(start: Point, end: Point) {
    const dx = end[0] - start[0], dz = end[2] - start[2];
    const length = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const point = (t: number, side = 0, lift = 0): Point => [
      start[0] + dx * t + side * dz / length,
      start[1] + (end[1] - start[1]) * t - 0.39 * Math.sin(t * Math.PI) + lift,
      start[2] + dz * t - side * dx / length,
    ];
    const boards = Math.ceil(length / 0.24);
    for (let i = 0; i < boards; i++) {
      place(box, point((i + 0.5) / boards), [1.02, 0.11, length / boards * 0.97], i % 3 ? "#916d4c" : "#73543e", yaw);
    }
    const bays = Math.ceil(length / 0.9);
    for (const side of [-0.48, 0.48]) {
      for (let i = 0; i <= bays; i++) {
        const t = i / bays;
        beam(point(t, side), point(t, side, 0.76), 0.033);
        if (i === 0 || i === bays) lantern(point(t, side, 0.96));
        if (i === bays) break;
        for (const lift of [-0.09, 0.37, 0.73]) beam(point(t, side, lift), point((i + 1) / bays, side, lift), 0.027, brass);
      }
    }
  }

  // Offset each home onto a bough so the trunk and windows both read from the lake.
  const moss = ["#48513a", "#626e46", "#84915b", "#a4a36a"];
  const blossom = ["#7a7478", "#b995aa", "#caa9b9", "#e1c4ca"];
  tree(-7.6, -2, 8.7, blossom);
  tree(-0.6, -4.1, 12.6, moss);
  tree(7.4, -2.6, 7.8, ["#596448", "#83915b", "#969252", "#b5a46c"]);
  const homes: Point[] = [[-7.3, 4.8, -0.65], [-0.4, 7.7, -2.3], [7, 8.6, -1.05]];
  homes.forEach((home, i) => {
    const [x, y, z] = home;
    for (const side of [-1, 1]) {
      beam([x, y - 2, z - 1.7], [x + side * 0.91, y - 0.14, z + 0.4], 0.33, "#58473a", wood);
    }
    const neighbors = homes.filter((_, j) => Math.abs(i - j) === 1);
    house(home, ["#4c6666", "#425866", "#666052"][i], 1,
      neighbors.map(p => Math.atan2(p[0] - home[0], p[2] - home[2])));
  });
  for (let i = 1; i < homes.length; i++) {
    const a = homes[i - 1], b = homes[i];
    const angle = Math.atan2(b[0] - a[0], b[2] - a[2]);
    const x = Math.sin(angle) * (deckRadius - 0.18), z = Math.cos(angle) * (deckRadius - 0.18);
    bridge([a[0] + x, a[1], a[2] + z], [b[0] - x, b[1], b[2] - z]);
  }
  house([-4.4, 0.25, 2.7], "#53675e", 1.14);
  house([4.1, 0.22, 2.2], "#795b58", 0.82);
  for (const x of [-1.38, 1.38]) {
    beam([x, 0, 4.95], [x, 2.98, 4.95], 0.09);
    beam([x, 2.37, 4.95], [x * 0.65, 2.89, 4.95], 0.055);
  }
  beam([-1.56, 2.89, 4.95], [1.56, 2.89, 4.95], 0.09);
  place(box, [0, 2.54, 4.95], [2.45, 0.56, 0.12], timber);

  // A low mossy bank meets the walkable lake surface at the entry path.
  const bank = new CylinderGeometry(1, 0.93, 1, 27);
  place(bank, [0, -0.12, -0.7], [10.8, 0.34, 6.6], "#646e50");
  for (let i = 0; i < 96; i++) {
    const a = i * TAU / 96;
    const r = 0.96 + 0.035 * random();
    const s = 0.25 + random() * 0.65;
    place(rock, [10.8 * r * Math.cos(a), -0.07, 6.6 * r * Math.sin(a) - 0.7], [s, s * 0.49, s * 0.8], stone, a);
  }
  for (let i = 0; i < 520; i++) {
    const a = random() * TAU, r = Math.sqrt(random());
    const x = 10.3 * r * Math.cos(a), z = 5.9 * r * Math.sin(a) - 0.7;
    if (Math.abs(x) < 1.05 && z > 1) continue;
    const size = 0.08 + 0.15 * random();
    place(herbs, [x, 0.13, z], [size, 0.27, size], moss[i % moss.length], a);
    if (i % 4 === 0) place(rock, [x, 0.28, z], [0.085, 0.076, 0.082], blossom[i % 3 + 1]);
  }
  for (let i = 0; i < 9; i++) {
    place(rock, [Math.sin(i * 0.6) * 0.24, 0.065, 5.95 - i * 0.55], [0.67, 0.085, 0.39], "#a3957d", i);
  }
  for (const x of [-1.02, 1.02]) {
    beam([x, 0.05, 5.63], [x, 0.65, 5.63], 0.055);
    lantern([x, 0.84, 5.63]);
  }

  return finish([leaves, herbs, roof], [arch, lanternGlass]);
}
