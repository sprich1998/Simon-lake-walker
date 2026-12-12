import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, IcosahedronGeometry, Shape, ShapeGeometry, Sprite,
} from "three";
import { sceneryInstances, type Point } from "./scenery-instances";

const wood = "#624536";
const oak = "#927050";
const iron = "#42464a";
const brass = "#b68c52";
const plaster = "#d3b990";
const masonry = ["#8a8177", "#a69b89", "#8e8881", "#978d80", "#a09585"];
const slates = ["#475565", "#536274", "#506070", "#566574", "#404f60", "#596675"];
const TAU = Math.PI * 2;

function makeProjectsYard() {
  const { place, beam, finish } = sceneryInstances();
  const box = new BoxGeometry();
  const round = new CylinderGeometry(1, 1, 1, 12);
  const rock = new IcosahedronGeometry(1, 0);
  const glow = new BoxGeometry();
  const windowPane = new ShapeGeometry(new Shape().moveTo(-0.5, 0).lineTo(0.5, 0)
    .lineTo(0.5, 0.68).quadraticCurveTo(0.48, 0.84, 0, 1)
    .quadraticCurveTo(-0.48, 0.84, -0.5, 0.68).closePath());
  const pennant = new ShapeGeometry(new Shape().moveTo(-0.5, 0).lineTo(0.5, 0)
    .lineTo(0.46, -0.77).lineTo(0, -1).lineTo(-0.46, -0.77).closePath());
  const gableShape = new Shape().moveTo(-1, 0);
  for (let i = -8; i <= 8; i++) {
    gableShape.lineTo(i / 8, (1 - Math.abs(i / 8)) ** 1.45);
  }
  const gable = new ShapeGeometry(gableShape.closePath());
  let seed = 34;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function block(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    place(box, [x, y, z], [w, h, d], color);
  }
  function lantern(x: number, y: number, z: number) {
    place(glow, [x, y, z], [0.19, 0.29, 0.19], "#ffe1a0");
    for (const dy of [-0.17, 0.17]) block(x, y + dy, z, 0.28, 0.07, 0.28, iron);
  }
  function banner(x: number, y: number, z: number, size: number) {
    place(pennant, [x, y, z], [size, size * 1.64, 1], "#344f60");
    block(x, y + 0.025, z, size + 0.16, 0.065, 0.1, brass);
    // The workshop's brass lozenge is inlaid in the blue guild cloth.
    const corners: Point[] = [[x, y - size * 0.28, z + 0.015], [x + size * 0.26, y - size * 0.7, z + 0.015],
      [x, y - size * 1.12, z + 0.015], [x - size * 0.26, y - size * 0.7, z + 0.015]];
    corners.forEach((p, i) => beam(p, corners[(i + 1) % 4], 0.024, brass));
  }
  function window(x: number, bottom: number, z: number, w: number, h: number) {
    place(windowPane, [x, bottom, z], [w, h, 1], "#ffd392");
    block(x, bottom + h * 0.47, z + 0.025, 0.045, h * 0.94, 0.05, wood);
    block(x, bottom + h * 0.57, z + 0.025, w, 0.045, 0.05, wood);
    block(x, bottom, z, w + 0.12, 0.09, 0.16, oak);
  }

  function workshop(x: number, z: number, width: number, depth: number, height: number, rise: number) {
    const front = z + depth / 2, back = z - depth / 2;
    const half = width / 2, eave = half + 0.47;
    const ridge = height + rise;
    block(x, 0.12, z, width + 0.36, 0.22, depth + 0.36, masonry[0]);
    // Leave an open working bay in front, with a solid rear and plaster side walls.
    block(x, height / 2, back, width, height, 0.18, plaster);
    for (const side of [-1, 1]) {
      const wallX = x + side * half;
      block(wallX, height / 2, z, 0.16, height, depth, plaster);
      block(x + side * half * 0.78, height / 2, front, half * 0.45, height, 0.16, plaster);
      for (const postZ of [front, z, back]) block(wallX, height / 2, postZ, 0.21, height, 0.23, wood);
      block(wallX, height * 0.37, z, 0.23, 0.17, depth, wood);
      beam([wallX, 0.38, z], [wallX, height - 0.12, front], 0.16, wood, box);
      const jamb = x + side * half * 0.55;
      block(jamb, height / 2, front + 0.06, 0.23, height, 0.28, wood);
      beam([jamb, height * 0.68, front + 0.06], [jamb - side * 0.65, height, front + 0.06], 0.16, oak, box);
      lantern(jamb, height * 0.66, front + 0.24);
      window(x + side * half * 0.78, height * 0.31, front + 0.09, width * 0.102, height * 0.51);
    }
    block(x, height, front + 0.05, width + 0.08, 0.27, 0.29, wood);
    for (const end of [front, back]) {
      place(gable, [x, height, end], [eave, rise, 1], plaster);
      for (const offset of [-0.48, -0.24, 0, 0.24, 0.48]) {
        const post = rise * (1 - Math.abs(offset)) ** 1.45;
        block(x + offset * eave, height + post / 2, end, 0.16, post, 0.25, wood);
      }
    }
    const rows = Math.ceil(eave / 0.48), tileWidth = 0.56;
    const roofFront = front + 0.62, roofBack = back - 0.42;
    const yAt = (t: number) => height + rise * (1 - t) ** 1.45;
    for (const side of [-1, 1]) {
      for (let row = 0; row < rows; row++) {
        const a = row / rows, b = (row + 1) / rows;
        const dx = (b - a) * eave, dy = yAt(b) - yAt(a);
        const px = x + side * eave * (a + b) / 2, py = (yAt(a) + yAt(b)) / 2;
        const roll = side * Math.atan2(dy, dx);
        // Stagger courses and clip the end slates to the bargeboards.
        for (let edge = roofBack - (row % 2) * tileWidth / 2; edge < roofFront; edge += tileWidth) {
          const left = Math.max(edge, roofBack), right = Math.min(edge + tileWidth, roofFront);
          if (right - left < 0.02) continue;
          place(box, [px, py, (left + right) / 2], [Math.hypot(dx, dy) + 0.05, 0.115, right - left - 0.009],
            slates[Math.floor(random() * slates.length)], 0, 0, roll);
        }
        for (const end of [roofFront, roofBack]) {
          beam([x + side * a * eave, yAt(a), end], [x + side * b * eave, yAt(b), end], 0.19, oak, box);
        }
      }
      const tip = x + side * eave;
      beam([tip, height, roofFront], [tip + side * 0.22, height + 0.22, roofFront + 0.1], 0.11, brass);
    }
    beam([x, ridge + 0.08, roofBack], [x, ridge + 0.08, roofFront], 0.12, oak);
    beam([x, ridge + 0.07, roofFront], [x, ridge + 0.38, roofFront + 0.32], 0.1, brass);
    banner(x, height + rise * 0.72, front + 0.15, width * 0.12);
  }

  function table(x: number, z: number, width: number, height = 0.91, depth = 0.85) {
    block(x, height, z, width, 0.15, depth, oak);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) block(x + side * (width / 2 - 0.15), height / 2, z + end * depth * 0.32,
        0.14, height, 0.14, wood);
    }
  }
  function hammer(x: number, y: number, z: number) {
    beam([x, y, z], [x + 0.42, y, z - 0.21], 0.042, oak);
    place(box, [x + 0.42, y + 0.03, z - 0.21], [0.16, 0.15, 0.34], iron, 0.45);
  }
  function barrel(x: number, z: number) {
    place(round, [x, 0.54, z], [0.37, 0.95, 0.37], "#886345");
    for (const y of [0.21, 0.83]) place(round, [x, y, z], [0.39, 0.08, 0.39], iron);
  }

  // An offset bond and a few patches of exposed earth break up the yard paving.
  block(0, -0.14, 0, 22, 0.38, 15.2, "#776a5b");
  for (let row = 0; row < 36; row++) {
    for (let n = 0; n < 29; n++) {
      const x = (n - 14 + (row % 2) / 2) * 0.75;
      if (Math.abs(x) > 10.62 || random() < 0.095) continue;
      place(box, [x, 0.05, (row - 17.5) * 0.416], [0.69 + random() * 0.045, 0.032, 0.38],
        masonry[Math.floor(random() * masonry.length)], (random() - 0.5) * 0.035);
    }
  }
  workshop(0, -4.05, 8.4, 5.3, 3.68, 3.45);
  block(0, 3.42, -1.2, 2.5, 0.62, 0.16, wood);
  workshop(-7.45, -1.5, 4.15, 3.6, 2.42, 1.92);
  workshop(7.55, -1.95, 4.05, 3.55, 2.5, 2.05);
  table(0, -3.05, 3.25);
  // A drafting bench and tool wall give the large open bay a purpose on approach.
  block(0.25, 1.0, -3.05, 1.23, 0.025, 0.62, "#d9bd86");
  hammer(-1.38, 1.05, -2.94);
  const planZ = -6.54;
  block(0.36, 2.06, planZ, 2.4, 1.54, 0.1, wood);
  block(0.36, 2.06, planZ + 0.065, 2.24, 1.38, 0.03, "#dabe88");
  const drawing: Point[] = [[-0.38, 1.86, -6.44], [-0.38, 2.19, -6.44], [0.3, 2.56, -6.44],
    [0.98, 2.19, -6.44], [0.98, 1.86, -6.44], [-0.38, 1.86, -6.44]];
  for (let i = 1; i < drawing.length; i++) beam(drawing[i - 1], drawing[i], 0.022, iron);
  block(0.3, 2.16, -6.44, 0.04, 0.57, 0.035, iron);
  block(-2.28, 1.42, -6.52, 1.75, 0.12, 0.22, wood);
  for (let i = 0; i < 4; i++) {
    const x = -2.85 + i * 0.36;
    block(x, 1.55, -6.34, 0.065, 0.58, 0.075, oak);
    block(x, 1.82, -6.34, 0.27, 0.13, 0.13, iron);
  }
  lantern(1.95, 2.19, -6.28);
  table(7.4, 0.85, 2.9);
  hammer(7.15, 1.06, 1.03);
  for (let i = 0; i < 3; i++) {
    block(6.4 + i * 0.16, 1.025, 0.85, 0.085, 0.055, 0.48, iron);
    block(6.4 + i * 0.16, 1.025, 1.12, 0.1, 0.08, 0.19, oak);
  }
  for (const [x, z] of [[-9.8, 1.0], [-9.2, 1.65], [9.4, 1.2], [6.4, -1.6], [2.9, -2.1]]) barrel(x, z);

  // The forge opening is a true recess beneath a stone arch, backed by hot coals.
  const fx = -7.5, fz = 0.95;
  block(fx, 0.4, fz, 2.05, 0.74, 1.65, masonry[0]);
  block(fx, 1.52, fz - 0.64, 1.94, 2.04, 0.35, "#514e4a");
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) block(fx + side * 0.84, 0.89 + row * 0.26, fz, 0.37, 0.25, 1.45, masonry[row]);
  }
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI / 8;
    place(box, [fx + Math.cos(a) * 0.84, 1.46 + Math.sin(a) * 0.84, fz], [0.36, 0.39, 1.48],
      masonry[i % masonry.length], 0, 0, a);
  }
  for (let i = 0; i < 10; i++) {
    for (const offset of [-0.28, 0.28]) block(fx + offset, 2.55 + i * 0.3, fz - 0.38,
      0.55, 0.29, 0.84, masonry[(i + (offset > 0 ? 2 : 0)) % masonry.length]);
  }
  block(fx, 5.51, fz - 0.38, 1.42, 0.22, 1.13, "#726f69");
  block(fx, 5.63, fz - 0.38, 0.81, 0.04, 0.65, "#353439");
  // A horned anvil, hammer and tongs sit at arm's reach of the hearth.
  place(round, [-5.94, 0.37, 2.22], [0.44, 0.65, 0.45], wood);
  block(-5.94, 0.74, 2.22, 0.76, 0.13, 0.39, iron);
  block(-5.94, 0.89, 2.22, 0.4, 0.27, 0.3, iron);
  block(-5.94, 1.05, 2.22, 0.95, 0.18, 0.4, "#626b71");
  const horn = new CylinderGeometry(0.015, 0.18, 1, 10);
  place(horn, [-5.28, 1.04, 2.22], [1, 0.43, 1], "#626b71", 0, 0, -Math.PI / 2);
  hammer(-6.08, 1.19, 2.3);
  for (const side of [-1, 1]) beam([fx + side * 0.1, 0.83, 2.18], [fx - side * 0.08, 0.83, 1.64], 0.023, iron);

  const cx = -1.9, cz = 2.35;
  for (let i = 0; i < 13; i++) {
    const a = i * TAU / 13;
    place(rock, [cx + 0.89 * Math.cos(a), 0.22, cz + 0.89 * Math.sin(a)], [0.27, 0.22, 0.25],
      masonry[i % masonry.length], a);
  }
  for (const a of [0, 1.1, 2.2]) beam([cx - Math.cos(a) * 0.67, 0.24, cz - Math.sin(a) * 0.67],
    [cx + Math.cos(a) * 0.67, 0.27, cz + Math.sin(a) * 0.67], 0.13, "#44362c");
  table(cx, cz - 1.46, 2, 0.43, 0.42);
  table(cx, cz + 1.69, 2.15, 0.43, 0.42);

  // A braced lifting frame suspends a dressed stone over the assembly bed.
  const hx = 5, hz = 4.25;
  for (const z of [hz - 0.64, hz + 0.64]) {
    beam([hx + 0.34, 0.11, z], [hx, 2.97, hz], 0.22, oak, box);
  }
  block(hx - 0.85, 3.02, hz, 2.47, 0.25, 0.27, wood);
  beam([hx, 1.68, hz], [hx - 1.09, 2.91, hz], 0.17, oak, box);
  const hookX = hx - 1.74;
  beam([hookX, 2.98, hz], [hookX, 1.48, hz], 0.031, iron);
  for (const side of [-1, 1]) beam([hookX, 1.48, hz], [hookX + side * 0.48, 1.02, hz], 0.028, iron);
  block(hookX, 0.87, hz, 1.04, 0.36, 0.62, masonry[1]);
  for (let i = 0; i < 6; i++) {
    const y = i < 4 ? 0.27 : 0.55;
    const z = i < 4 ? 4.2 + i * 0.34 : 4.55 + (i - 4) * 0.36;
    beam([-8.9, y, z], [-6.2, y, z], 0.17, i % 2 ? oak : wood);
  }

  function fence(a: Point, b: Point, bays: number) {
    for (let i = 0; i <= bays; i++) {
      const x = a[0] + (b[0] - a[0]) * i / bays, z = a[2] + (b[2] - a[2]) * i / bays;
      block(x, 0.48, z, 0.18, 0.92, 0.18, wood);
    }
    for (const h of [0.35, 0.7]) beam([a[0], h, a[2]], [b[0], h, b[2]], 0.11, oak, box);
  }
  for (const side of [-1, 1]) {
    fence([side * 10.7, 0, -7.32], [side * 10.7, 0, 7.32], 7);
    fence([side * 10.7, 0, 7.32], [side * 2.1, 0, 7.32], 4);
    block(side * 2.1, 0.84, 7.32, 0.23, 1.58, 0.23, wood);
    lantern(side * 2.1, 1.78, 7.32);
  }
  fence([-10.7, 0, -7.32], [10.7, 0, -7.32], 10);
  return finish([gable, pennant], [glow, windowPane]);
}

function Fire({ position, size }: { position: Point; size: number }) {
  const flames = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!flames.current) return;
    const t = clock.elapsedTime * 8 + position[0];
    flames.current.scale.y = 0.94 + 0.09 * Math.sin(t) + 0.035 * Math.sin(2.3 * t);
    flames.current.rotation.z = 0.045 * Math.sin(t * 0.7);
  });
  return (
    <group position={position} scale={size}>
      <group ref={flames}>
        {[0, 1, 2, 3, 4].map(i => {
          const a = i * 2.4, r = i ? 0.26 : 0;
          return (
            <mesh key={i} position={[Math.sin(a) * r, i ? 0.36 : 0.56, Math.cos(a) * r]} rotation-z={Math.sin(a) * 0.23}>
              <coneGeometry args={[i ? 0.22 : 0.32, i ? 0.73 : 1.18, 7]} />
              <meshBasicMaterial color={i % 2 ? "#fff19c" : "#ff9b36"} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      <pointLight position-y={0.65} color="#ffad58" intensity={8} distance={4.8} decay={2} />
    </group>
  );
}

function ChimneySmoke() {
  const puffs = useRef<(Sprite | null)[]>([]);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const haze = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    haze.addColorStop(0, "white");
    haze.addColorStop(1, "transparent");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, 64, 64);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(({ clock }) => {
    puffs.current.forEach((puff, i) => {
      if (!puff) return;
      const t = (clock.elapsedTime * 0.23 + i / puffs.current.length) % 1;
      puff.position.set(t * (0.85 + 0.23 * Math.sin(t * 8 + i)), t * 2.9, -0.32 * t);
      puff.scale.setScalar(0.53 + 1.18 * t);
      puff.material.opacity = 0.28 * Math.sin(Math.PI * t);
    });
  });
  return (
    <group position={[-7.5, 5.64, 0.57]}>
      {Array.from({ length: 8 }, (_, i) => (
        <sprite key={i} ref={sprite => { puffs.current[i] = sprite; }}>
          <spriteMaterial map={texture} color="#d1c0b1" transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export function ProjectsYard({ children }: { children: React.ReactNode }) {
  const yard = useMemo(() => makeProjectsYard(), []);
  useEffect(() => () => yard.dispose(), [yard]);
  return (
    <group name="Projects workshop yard" position={[28, 0, 0]} rotation-y={-Math.PI / 2}>
      <primitive object={yard.model} />
      <Fire position={[-1.9, 0.29, 2.35]} size={1.05} />
      <Fire position={[-7.5, 0.78, 1.03]} size={0.94} />
      <ChimneySmoke />
      {children}
    </group>
  );
}
