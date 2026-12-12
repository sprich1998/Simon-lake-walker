import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial, type Texture,
} from "three";

// Both fabrics are cut as open panels. The longer linen tails frame the legs
// through the front opening, while the mantle falls to an off-center back point.
export function makeTravelCloak(map: Texture, layer: "wool" | "linen", fullLength = false) {
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const shapes: number[][] = [[], [], [], []];
  const columns = 112;
  const rows = 32;
  const linen = layer === "linen";

  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const spread = Math.sin(Math.min(t / 0.22, 1) * Math.PI / 2);
    for (let i = 0; i <= columns; i++) {
      const u = i / columns;
      const a = (u - 0.5) * (linen ? 5.95 - 1.18*t : 5.6 - 0.9*t) + 0.11*t;
      const back = (1 + Math.cos(a)) / 2;
      const fold = 0.022*Math.cos(8*a + 1.2*t) + 0.015*Math.sin(5*a - 1.7*t);
      const point = Math.max(0, 1 - Math.abs(a - 0.64) / 1.65);
      const fringe = 0.017*Math.cos(33*a) + 0.011*Math.sin(75*a);
      const hem = fullLength
        ? .13 + .13*(1-back) + .039*Math.cos(4*a) + fringe*.43
        : linen
        ? 0.52 + 0.095*Math.cos(3*a + 0.6) + 0.06*Math.sin(a) + fringe
        : 0.91 - 0.31*point + 0.045*Math.sin(3*a) + fringe*0.6;
      const rx = 0.135 + 0.123*spread + (linen ? 0.105 : 0.17)*t + fold*t;
      const rz = 0.115 + 0.052*spread + (linen ? 0.055 : 0.095)*t + fold*t;
      const inset = linen ? 0.88 : 1;
      positions.push(
        rx * Math.sin(a) * inset * (fullLength ? .92+.41*t : 1) + (fullLength ? -.11 : .035)*t*t,
        1.5 + (hem - 1.5)*t,
        rz * Math.cos(a) * inset + (fullLength ? .19 : linen ? 0.07 : 0.11)*t*t*back,
      );
      uv.push(u, 1-t);

      // Weights are zero across the shoulder yoke. The trailing edge lifts
      // in the slipstream; two quadrature waves send folds down the fabric.
      const free = Math.max(0, (t - .17) / .83) ** 1.65;
      const trailing = free * (.50 + .50 * back) * (linen ? .82 : 1);
      shapes[0].push(.13 * free * Math.sin(a), .28 * trailing, .53 * trailing);
      const phase = 6.7*t + 2.3*Math.sin(a) + (linen ? .55 : 0);
      for (let wave = 0; wave < 2; wave++) {
        const fold = Math.sin(phase + wave*Math.PI/2) * trailing;
        shapes[wave+1].push(.052*fold, .054*fold, .073*fold);
      }
      shapes[3].push(.22 * free, -.047 * free * Math.sin(a), 0);
      if (i > 0 && j > 0) {
        const p = j*(columns+1) + i;
        indices.push(p-columns-2, p-1, p-columns-1, p-columns-1, p-1, p);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Precompute positions and normals once. The lake pass and the main camera
  // use the same GPU deformation, including the moving highlights on folds.
  const rest = geometry.getAttribute("position");
  const restNormals = geometry.getAttribute("normal");
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = [];
  geometry.morphAttributes.normal = [];
  for (const shape of shapes) {
    const pose = new BufferGeometry();
    const posed = rest.clone();
    for (let i = 0; i < posed.count; i++) {
      posed.setXYZ(i, rest.getX(i)+shape[i*3], rest.getY(i)+shape[i*3+1], rest.getZ(i)+shape[i*3+2]);
    }
    pose.setAttribute("position", posed);
    pose.setIndex(indices);
    pose.computeVertexNormals();
    const normals = pose.getAttribute("normal");
    for (let i = 0; i < normals.count; i++) {
      normals.setXYZ(i, normals.getX(i)-restNormals.getX(i),
        normals.getY(i)-restNormals.getY(i), normals.getZ(i)-restNormals.getZ(i));
    }
    geometry.morphAttributes.position.push(new Float32BufferAttribute(shape, 3));
    geometry.morphAttributes.normal.push(normals);
    pose.dispose();
  }
  return new Mesh(geometry, new MeshStandardMaterial({
    map, color: linen ? "#fff5e5" : "#fff8ec", roughness: 0.96, side: DoubleSide,
  }));
}
