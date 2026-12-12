import * as T from "three";
import {
  atDepth,
  atHeight,
  banner,
  campSign,
  groundHeight,
  houses,
  signBlades,
  telescope,
  tent,
  type House,
  type Pixel,
} from "./layout";
import { Instances, Masonry, printed, repeatUV } from "./geometry";

function lodge(m: Masonry, props: Instances, h: House) {
  const outline = [...h.crown, ...h.sill],
    roomDepth = h.depth + 1.2;
  const front = m.polygon(outline, h.depth, m.art, [h.room]);
  const outer = front.slice(0, outline.length),
    inner = front.slice(outline.length);
  const drift =
    (Math.min(...outer.map((p) => p.x)) + Math.max(...outer.map((p) => p.x))) /
    (2 * h.depth);
  const room = inner.map((p) =>
    p.clone().add(new T.Vector3(drift * 1.2, 0, -1.2)),
  );
  m.face(
    room,
    T.ShapeUtils.triangulateShape(
      h.room.map((p) => new T.Vector2(...p)),
      [],
    ).flat(),
    m.art,
  );
  const back = outer.map(
    (p) => new T.Vector3(p.x + drift * h.length, p.y, p.z - h.length),
  );
  const bounds = new T.Box3().setFromPoints(outer),
    w = bounds.max.x - bounds.min.x,
    height = bounds.max.y - bounds.min.y;
  const tri = T.ShapeUtils.triangulateShape(
    outline.map((p) => new T.Vector2(...p)),
    [],
  ).flat();
  m.face(
    back,
    tri,
    m.wall,
    back.map((p) => [(p.x - bounds.min.x) / 3, (p.y - bounds.min.y) / height]),
  );
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length,
      roof = i < h.crown.length - 1;
    const a = outer[i],
      b = outer[j];
    const sideUV: Pixel[] = roof
      ? [
          [a.x / 2, 0],
          [b.x / 2, 0],
          [b.x / 2, h.length / 2],
          [a.x / 2, h.length / 2],
        ]
      : [
          [0, (a.y - bounds.min.y) / height],
          [0, (b.y - bounds.min.y) / height],
          [h.length / 3, (b.y - bounds.min.y) / height],
          [h.length / 3, (a.y - bounds.min.y) / height],
        ];
    m.quad(a, b, back[j], back[i], roof ? m.slate : m.wall, sideUV);
  }
  for (let i = 0; i < room.length; i++) {
    const j = (i + 1) % room.length;
    m.quad(inner[i], inner[j], room[j], room[i], m.interior, repeatUV());
  }
  // The foundation closes the illustrated sill and makes the porch walkable.
  const foot = Math.min(inner[0].y, inner[inner.length - 1].y);
  m.floors.push(
    Object.assign(
      new T.Box3(
        new T.Vector3(bounds.min.x, foot - 0.13, -h.depth - h.length),
        new T.Vector3(bounds.max.x, foot, -h.depth),
      ),
      { drift, frontZ: -h.depth },
    ),
  );
  const sill = outer.filter((p) => p.y < foot + 0.36);
  const xmin = Math.min(...sill.map((p) => p.x)),
    xmax = Math.max(...sill.map((p) => p.x));
  const corners = [
    [xmin, 0],
    [xmax, 0],
    [xmax + drift * h.length, h.length],
    [xmin + drift * h.length, h.length],
  ].map(([x, d]) => new T.Vector3(x, foot - 0.055, -h.depth - d));
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4],
      c = b.clone(),
      d = a.clone();
    c.y = d.y = foot - 1.6;
    m.quad(a, b, c, d, m.stone, repeatUV(a.distanceTo(b) * 0.67, 1.0));
  }
  // Posts on the actual sill line support the roof overhang.
  for (const x of [xmin + 0.07, xmax - 0.07]) {
    const edgeY = atDepth(
      h.crown[x < xmin + w * 0.5 ? 0 : h.crown.length - 1],
      h.depth,
    ).y;
    const top = Math.max(foot + 1.2, edgeY - 0.14);
    for (const depth of [0.14, h.length * 0.49, h.length - 0.14]) {
      const sideX = x + drift * depth,
        zz = -h.depth - depth;
      props.shape(
        props.box,
        m.wood,
        sideX,
        (top + foot) / 2,
        zz,
        0.12,
        top - foot,
        0.15,
        0xc7a887,
      );
      props.beam(
        new T.Vector3(sideX, top - 0.48, zz),
        new T.Vector3(sideX + drift * 0.44, top, zz - 0.44),
        0.042,
        m.wood,
        0xc9ac8c,
      );
    }
  }
  if (h.sign) m.plaque(h.sign, h.depth - 0.075, 0.105, m.brass);
  // Recessed doorway, side jambs, and solid rear rooms share collision volumes
  // with the walking controller and the third-person camera.
  const door = new T.Box3().setFromPoints(inner);
  const block = (left: number, right: number, near: number, far: number) => {
    m.solids.push(
      Object.assign(
        new T.Box3(
          new T.Vector3(left, bounds.min.y - 0.45, -far),
          new T.Vector3(right, bounds.max.y, -near),
        ),
        { drift, frontZ: -h.depth },
      ),
    );
  };
  block(bounds.min.x + w * 0.035, door.min.x, h.depth, h.depth + h.length);
  block(door.max.x, bounds.max.x - w * 0.035, h.depth, h.depth + h.length);
  block(door.min.x, door.max.x, roomDepth, h.depth + h.length);
}

export function buildVillage(m: Masonry, props: Instances) {
  for (const h of houses) lodge(m, props, h);
  m.relief(
    [0, 0, 1155, 387],
    (x, y) => 21.5 + 3.5 * Math.cos((x - 530) / 235) - 0.009 * y,
    printed(m.maps.canopy),
    42,
    18,
  );
  m.relief(
    [1060, 0, 1354, 552],
    (x, y) => 50 + Math.cos(x / 88) * 4 - y * 0.021,
    printed(m.maps.cliff, true),
    24,
    28,
  );
  m.plaque(banner, 20.15, 0.075, m.wood);
  const limbLeft = atDepth([501, 3], 20.3),
    limbRight = atDepth([753, -3], 20.3);
  props.beam(limbLeft, limbRight, 0.115, m.wood, 0xb49870);
  props.beam(limbLeft, new T.Vector3(-2.3, 6.6, -25), 0.27, m.wood, 0xa68e6a);

  // The glazed observatory has a rounded front, a brass-ribbed glass back,
  // and a solid telescope mounted above the roof.
  const glass = new T.MeshStandardMaterial({
    color: 0x636a91,
    metalness: 0.68,
    roughness: 0.22,
    side: T.DoubleSide,
  });
  const domePoint = (lat: number, angle: number) => {
    const xy: Pixel = [
      982 + 99 * Math.cos(lat) * Math.cos(angle),
      164 - 88 * Math.sin(lat),
    ];
    return atDepth(xy, 18.18 - 2.4 * Math.cos(lat) * Math.sin(angle));
  };
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24,
        b = ((i + 1) * Math.PI) / 24,
        lo = (j * Math.PI) / 32,
        hi = ((j + 1) * Math.PI) / 32;
      const p = domePoint(lo, a),
        q = domePoint(hi, a),
        r = domePoint(lo, b);
      m.quad(p, r, domePoint(hi, b), q, i < 24 ? m.art : glass);
      if (i >= 24 && i % 4 === 0)
        props.beam(p, q, 0.023, props.metal, 0xbc9559);
      if (i >= 24 && j % 5 === 0)
        props.beam(p, r, 0.021, props.metal, 0xc29d63);
    }
  const crown = atDepth([982, 75], 18.18);
  props.shape(
    props.pole,
    props.metal,
    crown.x,
    crown.y + 0.1,
    crown.z,
    0.11,
    0.24,
    0.11,
    0xad8753,
  );
  props.shape(
    props.ball,
    props.metal,
    crown.x,
    crown.y + 0.26,
    crown.z,
    0.1,
    0.14,
    0.1,
    0xd8a75c,
  );
  const tubeA = atDepth([999, 145], 16.65),
    tubeB = atDepth([1094, 84], 16.8);
  props.beam(tubeA, tubeB, 0.16, props.metal, 0xd6a258);
  for (const t of [0.04, 0.37, 0.7, 0.96])
    props.beam(
      tubeA.clone().lerp(tubeB, t - 0.025),
      tubeA.clone().lerp(tubeB, t + 0.025),
      0.19,
      props.metal,
      0x64422c,
    );
  m.polygon(telescope, 16.48);

  m.plaque(campSign, 5.62, 0.095);
  for (const x of [923, 1090]) {
    const p = atDepth([x, 487], 5.7),
      foot = new T.Vector3(p.x - 0.08, 0, p.z + 0.11);
    props.beam(foot, p, 0.051);
  }
  // Canvas ridge running toward the back of the camp, with pegged guy lines.
  const tentDepth = 6.0;
  const tentFront = m.polygon(
    tent,
    ([x, y]) => tentDepth + 0.0015 * (x - 1148) - 0.0005 * (y - 428),
  );
  const ridge = atDepth([1150, 425], tentDepth),
    left = atDepth([1048, 629], tentDepth),
    right = atDepth([1346, 613], tentDepth);
  const behind = new T.Vector3(0.47, 0, -2.1),
    rb = ridge.clone().add(behind),
    lb = left.clone().add(behind),
    eb = right.clone().add(behind);
  const fabric = new T.MeshStandardMaterial({
    map: m.maps.canvas,
    bumpMap: m.maps.canvas,
    bumpScale: 0.02,
    roughness: 1,
    side: T.DoubleSide,
  });
  m.quad(left, ridge, rb, lb, fabric, repeatUV());
  m.quad(ridge, right, eb, rb, fabric, repeatUV());
  m.face([lb, rb, eb], [0, 1, 2], fabric, [
    [0, 0],
    [0.5, 1],
    [1, 0],
  ]);
  props.beam(ridge, rb, 0.045);
  props.beam(left, ridge, 0.03);
  props.beam(right, ridge, 0.03);
  for (const corner of [left, right, lb, eb]) {
    const peg = corner
      .clone()
      .add(new T.Vector3(corner.x < ridge.x ? -0.45 : 0.45, 0, 0.15));
    peg.y = groundHeight(peg.x, peg.z);
    props.beam(
      corner.clone().lerp(ridge, 0.29),
      peg,
      0.009,
      props.paint,
      0xbfaa82,
    );
  }
  const tentBox = new T.Box3().setFromPoints([...tentFront, lb, eb]);
  tentBox.min.x += 0.2;
  tentBox.max.x -= 0.2;
  m.solids.push(tentBox);

  const post = atDepth([1294, 521], 7.2);
  props.beam(
    new T.Vector3(post.x, groundHeight(post.x, post.z), post.z),
    atDepth([1294, 246], 7.2),
    0.08,
  );
  for (const blade of signBlades) m.plaque(blade, 7.1, 0.08);

  const mailbox = atHeight([751, 510], 0.32);
  const { x, y, z } = mailbox;
  props.shape(
    props.pole,
    props.paint,
    x,
    y + 0.48,
    z,
    0.203,
    0.96,
    0.203,
    0x943323,
  );
  for (const level of [0.05, 0.12, 0.83, 0.94])
    props.shape(
      props.pole,
      props.metal,
      x,
      y + level,
      z,
      0.218,
      0.04,
      0.218,
      0x4b3024,
    );
  props.shape(
    props.ball,
    props.paint,
    x,
    y + 0.98,
    z,
    0.24,
    0.11,
    0.24,
    0xb6492d,
  );
  props.shape(
    props.box,
    props.paint,
    x,
    y + 0.76,
    z + 0.206,
    0.205,
    0.055,
    0.024,
    0x281d1a,
  );
  props.shape(
    props.box,
    props.metal,
    x,
    y + 0.53,
    z + 0.212,
    0.119,
    0.089,
    0.018,
    0xe3ba71,
  );
  m.solids.push(
    new T.Box3(
      new T.Vector3(x - 0.22, y, z - 0.22),
      new T.Vector3(x + 0.22, y + 1.05, z + 0.22),
    ),
  );
}
