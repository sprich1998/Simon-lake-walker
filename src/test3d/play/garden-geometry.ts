import { BufferGeometry, Float32BufferAttribute } from "three";

const TAU = 2 * Math.PI;

export function surface(vertices: number[], indices: number[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function leafCluster(random: () => number, count: number) {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = random() * TAU;
    const r = Math.sqrt(random());
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    const y = 0.45 * (1 - r * r) + (random() - 0.5) * 0.45;
    const span = 0.18 + random() * 0.18;
    const dx = Math.sin(a + i) * span, dz = Math.cos(a + i) * span;
    const base = vertices.length / 3;
    vertices.push(x - dx, y + 0.06, z - dz, x + dz * 0.46, y, z - dx * 0.46,
      x, y + 0.08, z, x + dx, y - 0.06, z + dz, x - dz * 0.46, y, z + dx * 0.46);
    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2,
      base + 3, base + 4, base + 2, base + 4, base, base + 2);
  }
  return surface(vertices, indices);
}

export function flutedTrunk() {
  const vertices: number[] = [], indices: number[] = [];
  const sides = 36, rings = 16;
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    const r = 0.08 + 0.95 * (1 - t) ** 0.7 + 0.55 * Math.exp(-15 * t);
    for (let i = 0; i < sides; i++) {
      const a = i * TAU / sides;
      const radius = r * (1 + 0.14 * Math.cos(8 * a + 3 * t) + 0.07 * Math.sin(5 * a - 8 * t));
      vertices.push(0.43 * Math.sin(t * 5) + Math.sin(a) * radius, t, Math.cos(a) * radius - t * 0.6);
      if (!j) continue;
      const p = (j - 1) * sides + i, q = (j - 1) * sides + (i + 1) % sides;
      indices.push(p, q, p + sides, q, q + sides, p + sides);
    }
  }
  return surface(vertices, indices);
}
