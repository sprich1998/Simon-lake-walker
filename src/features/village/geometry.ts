import * as T from "three";
import { atDepth, picture, projectionGLSL, type Pixel } from "./layout";

export type Maps = Record<
  | "village"
  | "garden"
  | "canopy"
  | "cliff"
  | "slate"
  | "flagstone"
  | "woodwork"
  | "meadow"
  | "valley"
  | "oak"
  | "fern"
  | "flowers"
  | "wisteria"
  | "granite"
  | "bark"
  | "canvas"
  | "timber",
  T.Texture
>;

export function printed(map: T.Texture, feather = false) {
  return new T.ShaderMaterial({
    uniforms: { atlas: { value: map } },
    side: T.DoubleSide,
    transparent: feather,
    vertexShader: `attribute float referenceDepth;
      varying vec3 imagePosition;
      void main() {
        imagePosition = vec3(uv * referenceDepth, referenceDepth);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `uniform sampler2D atlas;
      varying vec3 imagePosition;
      void main() {
        vec4 texel = texture2D(atlas, imagePosition.xy / imagePosition.z);
        if(texel.a < .12) discard;
        gl_FragColor = vec4(texel.rgb,texel.a);
        #include <colorspace_fragment>
      }`,
  });
}

function calibratedMaterial(base: T.MeshStandardMaterial, map: T.Texture) {
  const material = base.clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.reference = { value: map };
    shader.vertexShader =
      "varying vec3 surfacePoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n surfacePoint=position;",
      );
    shader.fragmentShader =
      `varying vec3 surfacePoint;uniform sampler2D reference;
${projectionGLSL}
` +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec3 uvq=villageProjection(surfacePoint);
      vec3 illumination=texture2D(reference,uvq.xy/uvq.z).rgb;
      vec3 fromOpening=normalize(vec3(0.,3.,0.)-surfacePoint);
      float alignment=dot(fromOpening,normalize(cameraPosition-surfacePoint));
      outgoingLight=mix(outgoingLight,illumination,.92*smoothstep(.89,.998,alignment));
      #include <opaque_fragment>
    `,
      );
  };
  return material;
}

export type Footprint = T.Box3 & { drift?: number; frontZ?: number };
export function localX(box: Footprint, x: number, z: number) {
  return x - (box.drift ?? 0) * ((box.frontZ ?? z) - z);
}

type Batch = {
  pos: number[];
  uv: number[];
  depth: number[];
  indices: number[];
};
export class Masonry {
  private batches = new Map<T.Material, Batch>();
  readonly solids: Footprint[] = [];
  readonly floors: Footprint[] = [];
  readonly art: T.ShaderMaterial;
  readonly wall: T.MeshStandardMaterial;
  readonly interior: T.MeshStandardMaterial;
  readonly tread: T.MeshStandardMaterial;
  readonly slate: T.MeshStandardMaterial;
  readonly paving: T.MeshStandardMaterial;
  readonly wood: T.MeshStandardMaterial;
  readonly stone: T.MeshStandardMaterial;
  readonly brass = new T.MeshStandardMaterial({
    color: 0xc49249,
    metalness: 0.48,
    roughness: 0.42,
    side: T.DoubleSide,
  });
  constructor(readonly maps: Maps) {
    this.art = printed(maps.village);
    this.wood = new T.MeshStandardMaterial({
      map: maps.timber,
      roughness: 0.87,
      side: T.DoubleSide,
    });
    this.stone = new T.MeshStandardMaterial({
      map: maps.granite,
      bumpMap: maps.granite,
      bumpScale: 0.07,
      roughness: 0.97,
      side: T.DoubleSide,
    });
    const surface = (map: T.Texture) =>
      new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.93 });
    this.wall = surface(maps.woodwork);
    this.slate = surface(maps.slate);
    this.paving = surface(maps.flagstone);
    this.interior = calibratedMaterial(this.wood, maps.village);
    this.tread = calibratedMaterial(this.paving, maps.village);
  }
  face(
    points: T.Vector3[],
    indices: number[],
    material: T.Material,
    uvs?: Pixel[],
  ) {
    let buf = this.batches.get(material);
    if (!buf) {
      buf = { pos: [], uv: [], depth: [], indices: [] };
      this.batches.set(material, buf);
    }
    const offset = buf.depth.length;
    points.forEach((p, i) => {
      const coord = picture(p);
      buf.pos.push(p.x, p.y, p.z);
      buf.depth.push(coord.depth);
      buf.uv.push(...(uvs?.[i] ?? [coord.u, coord.v]));
    });
    buf.indices.push(...indices.map((i) => i + offset));
  }
  quad(
    a: T.Vector3,
    b: T.Vector3,
    c: T.Vector3,
    d: T.Vector3,
    mat: T.Material,
    uvs?: Pixel[],
  ) {
    this.face([a, b, c, d], [0, 1, 2, 0, 2, 3], mat, uvs);
  }
  polygon(
    outline: Pixel[],
    depth: number | ((p: Pixel) => number),
    mat: T.Material = this.art,
    holes: Pixel[][] = [],
  ) {
    const coords = [...outline, ...holes.flat()];
    const points = coords.map((p) =>
      atDepth(p, typeof depth === "number" ? depth : depth(p)),
    );
    const loop = (arr: Pixel[]) => arr.map(([x, y]) => new T.Vector2(x, y));
    this.face(
      points,
      T.ShapeUtils.triangulateShape(loop(outline), holes.map(loop)).flat(),
      mat,
    );
    return points;
  }
  // Image-space outlines give the front its baked detail. Every edge has
  // thickness, a material and a back face when seen from a different angle.
  plaque(outline: Pixel[], depth: number, thickness: number, edge = this.wood) {
    const front = this.polygon(outline, depth);
    const back = front.map((p) =>
      p.clone().add(new T.Vector3(0, 0, -thickness)),
    );
    const tri = T.ShapeUtils.triangulateShape(
      outline.map((p) => new T.Vector2(...p)),
      [],
    ).flat();
    this.face(back, tri, edge);
    for (let i = 0; i < front.length; i++) {
      const j = (i + 1) % front.length;
      this.quad(front[i], front[j], back[j], back[i], edge, repeatUV());
    }
  }
  // A subdivided curved surface for distant cliffs, branches and glass.
  relief(
    bounds: [number, number, number, number],
    depth: (x: number, y: number) => number,
    mat: T.Material,
    nx: number,
    ny: number,
  ) {
    const [l, t, r, b] = bounds,
      pts: T.Vector3[] = [],
      idx: number[] = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const x = T.MathUtils.lerp(l, r, i / nx),
          y = T.MathUtils.lerp(t, b, j / ny);
        pts.push(atDepth([x, y], depth(x, y)));
        if (i && j) {
          const k = pts.length - 1;
          idx.push(k - nx - 2, k - 1, k, k - nx - 2, k, k - nx - 1);
        }
      }
    this.face(pts, idx, mat);
  }
  build(scene: T.Scene) {
    for (const [material, b] of this.batches) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(b.pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(b.uv, 2));
      g.setAttribute(
        "referenceDepth",
        new T.Float32BufferAttribute(b.depth, 1),
      );
      g.setIndex(b.indices);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, material);
      mesh.castShadow =
        !(material instanceof T.ShaderMaterial) || material === this.art;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
    this.batches.clear();
  }
}

export function repeatUV(x = 1, y = 1): Pixel[] {
  return [
    [0, 0],
    [x, 0],
    [x, y],
    [0, y],
  ];
}
// Batch repeated posts, rocks, branches and plants into one draw per material.
export class Instances {
  private batches = new Map<
    T.BufferGeometry,
    Map<T.Material, { matrix: T.Matrix4; color: T.Color }[]>
  >();
  private unit = new T.Object3D();
  readonly box = new T.BoxGeometry();
  readonly ball = new T.SphereGeometry(1, 14, 10);
  readonly stone = new T.IcosahedronGeometry(1, 1);
  readonly pole = new T.CylinderGeometry(1, 1, 1, 12);
  readonly cone = new T.ConeGeometry(1, 1, 12);
  readonly leaf = new T.PlaneGeometry(1, 1);
  readonly paint = new T.MeshStandardMaterial({ roughness: 0.82 });
  readonly metal = new T.MeshStandardMaterial({
    roughness: 0.38,
    metalness: 0.38,
  });
  readonly light = new T.MeshBasicMaterial({ color: 0xffdd92 });
  put(
    g: T.BufferGeometry,
    material: T.Material,
    pos: T.Vector3,
    scale: T.Vector3,
    rotation: T.Quaternion,
    color: T.ColorRepresentation = 0xffffff,
  ) {
    let mats = this.batches.get(g);
    if (!mats) {
      mats = new Map();
      this.batches.set(g, mats);
    }
    let group = mats.get(material);
    if (!group) {
      group = [];
      mats.set(material, group);
    }
    this.unit.position.copy(pos);
    this.unit.scale.copy(scale);
    this.unit.quaternion.copy(rotation);
    this.unit.updateMatrix();
    group.push({ matrix: this.unit.matrix.clone(), color: new T.Color(color) });
  }
  shape(
    g: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    color: T.ColorRepresentation,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.put(
      g,
      mat,
      new T.Vector3(x, y, z),
      new T.Vector3(sx, sy, sz),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      color,
    );
  }
  beam(
    a: T.Vector3,
    b: T.Vector3,
    r: number,
    mat: T.Material = this.paint,
    color: T.ColorRepresentation = 0x58412e,
  ) {
    const dir = b.clone().sub(a);
    this.put(
      this.pole,
      mat,
      a.clone().lerp(b, 0.5),
      new T.Vector3(r, dir.length(), r),
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.normalize(),
      ),
      color,
    );
  }
  build(scene: T.Scene) {
    for (const [geo, mats] of this.batches)
      for (const [mat, items] of mats) {
        const mesh = new T.InstancedMesh(geo, mat, items.length);
        items.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, color);
        });
        mesh.computeBoundingSphere();
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
      }
    this.batches.clear();
  }
}
