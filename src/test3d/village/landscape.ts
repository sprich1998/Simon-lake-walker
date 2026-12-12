import * as T from "three";
import {
  atDepth,
  groundHeight,
  groundPoint,
  houses,
  lowerSteps,
  picture,
  projectionGLSL,
  upperSteps,
  type Pixel,
} from "./layout";
import { Instances, Masonry, localX } from "./geometry";

export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function terrainLevel(x: number, z: number) {
  const edge = T.MathUtils.smoothstep(
    Math.max(Math.abs(x) / 18, (-z - 8) / 21, z / 12),
    0.86,
    1.8,
  );
  return (
    groundHeight(x, z) -
    edge *
      (2.1 + 0.78 * Math.sin(x * 0.6 + z * 0.5) + 0.38 * Math.cos(z * 0.76))
  );
}
function terrain(m: Masonry, scene: T.Scene) {
  const cols = 186,
    rows = 172,
    positions: number[] = [],
    indices: number[] = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = -38 + (76 * i) / cols,
        z = -47 + (70 * j) / rows;
      let y = terrainLevel(x, z);
      for (const floor of m.floors) {
        const bx = localX(floor, x, z);
        if (
          bx > floor.min.x - 0.05 &&
          bx < floor.max.x + 0.05 &&
          z > floor.min.z &&
          z < floor.max.z
        )
          y = Math.min(y, floor.min.y - 0.08);
      }
      positions.push(x, y, z);
      if (i && j) {
        const k = positions.length / 3 - 1;
        indices.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ roughness: 0.98 });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      garden: { value: m.maps.garden },
      meadow: { value: m.maps.meadow },
      stone: { value: m.maps.flagstone },
    });
    shader.vertexShader =
      "varying vec3 world;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n world=position;",
      );
    shader.fragmentShader =
      `uniform sampler2D garden,meadow,stone;varying vec3 world;
${projectionGLSL}
` +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
        vec3 uvq=villageProjection(world);float d=uvq.z;vec2 p=uvq.xy/d;
        vec4 painted=texture2D(garden,clamp(p,0.,1.));
        float core=abs(world.x-.53*sin(world.z*.48)+.07*world.z);
        float crosspath=min(abs(world.z+8.6+.13*world.x),abs(world.z+17.3+.18*cos(world.x*.8)));
        float lane=min(core-.94,crosspath-.88);
        vec3 grass=texture2D(meadow,world.xz*.54).rgb;
        vec3 paving=texture2D(stone,world.xz*.67).rgb;
        float light=.76+.15*sin(world.z*.46+world.x*.3)+.09*cos(world.x*.75-world.z*.27);
        vec3 base=mix(paving*vec3(1.14,.98,1.05),grass, smoothstep(-.06,.23,lane+.16*sin(world.x*7.)*.8))*light;
        float visible=step(.01,d)*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.)*(1.-smoothstep(20.,24.,-world.z));
        // Restrict the calibrated colour to viewing angles with useful texel density.
        vec3 original=normalize(vec3(0.,3.,0.)-world),viewRay=normalize(cameraPosition-world);
        visible*=smoothstep(.48,.96,dot(original,viewRay));
        float blend=visible*painted.a;
        diffuseColor.rgb=mix(base,painted.rgb,blend);
      `,
        )
        .replace(
          "#include <opaque_fragment>",
          "outgoingLight=mix(outgoingLight,painted.rgb,.70*blend);\n#include <opaque_fragment>",
        );
  };
  const floor = new T.Mesh(g, mat);
  floor.receiveShadow = true;
  scene.add(floor);
}

function steps(
  m: Masonry,
  near: Pixel,
  far: Pixel,
  range: readonly [number, number],
  count: number,
  wBottom: number,
  wTop: number,
) {
  const start = groundPoint(near),
    end = groundPoint(far);
  const point = (k: number, side: number, level: number) => {
    const t = k / count,
      d = T.MathUtils.lerp(range[0], range[1], t);
    const x =
      T.MathUtils.lerp(start.x, end.x, t) +
      side * T.MathUtils.lerp(wBottom, wTop, t);
    return new T.Vector3(
      x,
      groundHeight(0, -T.MathUtils.lerp(range[0], range[1], level / count)) +
        0.014,
      -d,
    );
  };
  for (let i = 0; i < count; i++) {
    const a = point(i, -1, i + 1),
      b = point(i, 1, i + 1),
      c = point(i + 1, 1, i + 1),
      d = point(i + 1, -1, i + 1);
    // Individual capstones keep their scale and mortar joints from any angle.
    const columns = Math.max(2, Math.round(a.distanceTo(b) / 0.58));
    for (let j = 0; j < columns; j++) {
      const u = j / columns + 0.002,
        v = (j + 1) / columns - 0.002;
      const l = a.clone().lerp(b, u),
        r = a.clone().lerp(b, v),
        bl = d.clone().lerp(c, u),
        br = d.clone().lerp(c, v);
      const tile = ((j * 3 + i * 7) % 11) * 0.19,
        depth = c.distanceTo(b),
        width = r.distanceTo(l);
      m.quad(l, r, br, bl, m.tread, [
        [tile, 0],
        [tile + width * 0.74, 0],
        [tile + width * 0.74, depth * 0.74],
        [tile, depth * 0.74],
      ]);
      const lh = l.clone(),
        rh = r.clone();
      lh.y = rh.y = point(i, -1, i).y;
      m.quad(lh, rh, r, l, m.tread, [
        [tile, 0],
        [tile + width, 0],
        [tile + width, 0.12],
        [tile, 0.12],
      ]);
    }
    for (const side of [-1, 1])
      m.quad(
        point(i, side, i),
        point(i + 1, side, i),
        point(i + 1, side, i + 1),
        point(i, side, i + 1),
        m.paving,
        [
          [0, 0],
          [1, 0],
          [1, 0.3],
          [0, 0.3],
        ],
      );
  }
}

export function landscape(m: Masonry, inst: Instances, scene: T.Scene) {
  terrain(m, scene);
  steps(m, [720, 600], [743, 542], lowerSteps, 5, 0.84, 0.84);
  steps(m, [694, 509], [580, 365], upperSteps, 19, 0.83, 1.27);
  const rand = randomSource(9063);
  const leaves = [m.maps.oak, m.maps.fern, m.maps.flowers, m.maps.wisteria].map(
    (map) =>
      new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.42 }),
  );
  const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  function spray(
    type: number,
    p: T.Vector3,
    width: number,
    height: number,
    yaw: number,
    color: number,
    tilt = 0,
  ) {
    inst.shape(
      inst.leaf,
      leaves[type],
      p.x,
      p.y,
      p.z,
      width,
      height,
      1,
      color,
      tilt,
      yaw,
    );
  }
  const bark = new T.MeshStandardMaterial({
    map: m.maps.bark,
    bumpMap: m.maps.bark,
    bumpScale: 0.047,
    color: 0xbca891,
    roughness: 1,
  });
  function tree(x: number, z: number, h: number, width: number, hero = false) {
    const base = vec(x, terrainLevel(x, z) - 0.22, z),
      crown = base.clone().add(vec(0.06 * h, 0.67 * h, 0.02 * h));
    const trunk = (a: T.Vector3, b: T.Vector3, r: number) => {
      const v = b.clone().sub(a);
      // All limbs of a given taper share one trunk mesh.
      inst.put(
        branch,
        bark,
        a.clone().lerp(b, 0.5),
        vec(r, v.length(), r),
        new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), v.normalize()),
        0xd9c9ac,
      );
    };
    trunk(base, crown, h * 0.088);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.897 + rand() * 0.4;
      const start = base.clone().lerp(crown, 0.37 + rand() * 0.6);
      const joint = start
        .clone()
        .add(
          vec(
            Math.sin(a) * width * 0.27,
            h * (0.16 + 0.13 * rand()),
            Math.cos(a) * width * 0.25,
          ),
        );
      const end = joint
        .clone()
        .add(
          vec(
            Math.sin(a) * width * 0.55,
            h * (0.06 + rand() * 0.17),
            Math.cos(a) * width * 0.57,
          ),
        );
      trunk(start, joint, h * 0.043);
      trunk(joint, end, h * 0.029);
      for (let k = 0; k < (hero ? 12 : 8); k++) {
        const p = end
          .clone()
          .add(
            vec(
              (rand() - 0.5) * width * 0.55,
              rand() * h * 0.15,
              (rand() - 0.5) * width * 0.6,
            ),
          );
        const size = width * (0.34 + 0.34 * rand());
        spray(
          0,
          p,
          size,
          size * 0.84,
          rand() * Math.PI,
          hero ? 0x958d59 : 0x918a6b,
          rand() * 0.45 - 0.24,
        );
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05;
      trunk(
        base.clone().add(vec(0, h * 0.13, 0)),
        base
          .clone()
          .add(vec(Math.cos(a) * h * 0.2, -0.02, Math.sin(a) * h * 0.19)),
        h * 0.033,
      );
    }
  }
  const branch = new T.CylinderGeometry(0.63, 1, 1, 10);
  tree(-2.3, -25, 14, 9.4, true);
  for (let k = 0; k < 45; k++) {
    const a = (k / 45) * Math.PI * 2 + 0.06 * rand(),
      r = 18 + rand() * 8;
    const x = Math.sin(a) * r,
      z = -10 + Math.cos(a) * r;
    if (z < -20 && x > 5) continue;
    tree(x, z, 4.5 + rand() * 4, 2.5 + rand() * 2.1);
  }
  for (const [x, z] of [
    [-12, -19],
    [-9.5, -23],
  ]) {
    tree(x, z, 6 + rand() * 1.8, 3.3 + rand());
  }
  const garden = (p: T.Vector3, size: number, flower: boolean) => {
    const type = flower ? 2 : 1;
    for (let i = 0; i < 3; i++)
      spray(
        type,
        p.clone().add(vec(0, size * 0.45, 0)),
        size * (flower ? 0.8 : 1.4),
        size,
        rand() * 0.6 + (i * Math.PI) / 3,
        flower ? 0xdbbbdb : 0xb7b987,
      );
  };
  function rocky(x: number, z: number, r: number) {
    const y = terrainLevel(x, z);
    inst.shape(
      inst.stone,
      m.stone,
      x,
      y + r * 0.08,
      z,
      r * 1.35,
      r * 0.74,
      r,
      rand() > 0.5 ? 0xbab7ad : 0x9f9e92,
      rand(),
      rand() * 6,
      rand() * 0.3,
    );
  }
  for (let i = 0; i < 1350; i++) {
    const x = (rand() - 0.5) * 39,
      z = 8 - rand() * 38,
      y = terrainLevel(x, z);
    const p = vec(x, y, z),
      photo = picture(p);
    if (
      m.solids.some(
        (box) =>
          localX(box, x, z) > box.min.x - 0.12 &&
          localX(box, x, z) < box.max.x + 0.12 &&
          z > box.min.z - 0.12 &&
          z < box.max.z + 0.12,
      )
    )
      continue;
    if (
      Math.abs(x - 0.53 * Math.sin(z * 0.48) + 0.07 * z) < 1.32 ||
      Math.abs(z + 8.6 + 0.13 * x) < 1.05 ||
      Math.abs(z + 17.3) < 1.08
    )
      continue;
    if (
      photo.depth > 0 &&
      photo.u > 0 &&
      photo.u < 1 &&
      photo.v > 0 &&
      photo.v < 0.62 &&
      z > -19
    )
      continue;
    if (rand() < 0.18) rocky(x, z, 0.12 + rand() * 0.3);
    else garden(p, 0.2 + rand() * 0.47, rand() < 0.24);
  }
  // Clumps along the pictured stream, courtyard and front borders.
  for (const uv of [
    [38, 584],
    [145, 621],
    [296, 660],
    [563, 685],
    [592, 634],
    [608, 593],
    [634, 568],
    [813, 591],
    [842, 545],
    [836, 636],
    [1160, 674],
    [1300, 658],
    [425, 438],
    [548, 445],
    [664, 390],
    [759, 372],
    [353, 539],
  ] as Pixel[]) {
    const base = groundPoint(uv);
    for (let i = 0; i < 7; i++) {
      const x = base.x + (rand() - 0.5) * 0.58,
        z = base.z + (rand() - 0.5) * 0.5;
      if (i % 3 === 0) rocky(x, z, 0.06 + rand() * 0.12);
      else
        garden(
          vec(x, groundHeight(x, z), z),
          0.12 + rand() * 0.24,
          i % 2 === 0,
        );
    }
  }
  for (const h of houses) {
    const p = atDepth(h.crown[h.crown.length - 2], h.depth);
    const xMid = (atDepth(h.crown[0], h.depth).x + p.x) / 2;
    for (let i = 0; i < 9; i++) {
      const size = 0.46 + rand() * 0.62;
      spray(
        3,
        vec(
          p.x - 0.18 + ((xMid / h.depth) * i * h.length) / 10,
          p.y - size * 0.39,
          p.z - (i * h.length) / 10,
        ),
        size * 0.82,
        size,
        1.1 + rand() * 0.9,
        0xc7b0c3,
      );
    }
  }
}
