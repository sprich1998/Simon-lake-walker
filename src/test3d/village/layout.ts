// Camera calibration for the 1354 × 762 working copy of the reference.
// Depth is measured north from the opening camera, in world-space metres.
import { MathUtils, Vector3 } from "three";

export type Pixel = [number, number];
export const frame = { width: 1354, height: 762, focal: 640, eye: 3 };
export const pitch = Math.atan(76 / frame.focal);
const c = Math.cos(pitch);
const s = Math.sin(pitch);
export const fieldOfView = MathUtils.radToDeg(
  2 * Math.atan(frame.height / (2 * frame.focal)),
);

export function atDepth([u, v]: Pixel, d: number) {
  const b = (v - frame.height / 2) / frame.focal;
  const k = d / (c - b * s);
  return new Vector3(
    ((u - frame.width / 2) * k) / frame.focal,
    frame.eye - (b * c + s) * k,
    -d,
  );
}

export function atHeight([u, v]: Pixel, y: number) {
  const b = (v - frame.height / 2) / frame.focal;
  return atDepth([u, v], ((frame.eye - y) * (c - b * s)) / (b * c + s));
}

export function picture(p: Vector3) {
  const depth = -p.z * c - (p.y - frame.eye) * s;
  return {
    u: 0.5 + (p.x * frame.focal) / (frame.width * depth),
    v:
      0.5 +
      (((p.y - frame.eye) * c - p.z * s) * frame.focal) /
        (frame.height * depth),
    depth,
  };
}

// Share the calibrated lens with surfaces that blend the reference lighting
// into their local materials. Return homogeneous UVs and the lens depth.
export const projectionGLSL = `
  vec3 villageProjection(vec3 p) {
    float y=p.y-${frame.eye.toFixed(1)};
    float d=-p.z*${c}-y*${s};
    return vec3(.5*d+p.x*${frame.focal / frame.width},
      .5*d+(y*${c}-p.z*${s})*${frame.focal / frame.height}, d);
  }`;

export const spawn = atHeight([469, 692], 0);
export const lowerSteps = [
  -atHeight([0, 600], 0).z,
  -atHeight([0, 542], 0.32).z,
] as const;
export const upperSteps = [
  -atHeight([0, 509], 0.32).z,
  -atHeight([0, 365], 1.45).z,
] as const;
export function rise(depth: number, range: readonly [number, number]) {
  return MathUtils.clamp((depth - range[0]) / (range[1] - range[0]), 0, 1);
}

// Continuous footing underneath the individual stone treads. Side terraces
// rise toward the two upper lodges and join the landing behind the library.
export function groundHeight(x: number, z: number) {
  const depth = -z;
  const hill = 0.32 * rise(depth, lowerSteps) + 1.13 * rise(depth, upperSteps);
  const wings =
    MathUtils.smoothstep(Math.abs(x), 2.2, 6.2) *
    MathUtils.smoothstep(depth, 9, 15);
  return hill + wings * 1.18;
}

export function groundPoint(pixel: Pixel) {
  let near = 1,
    far = 40;
  for (let i = 0; i < 23; i++) {
    const d = (near + far) / 2,
      p = atDepth(pixel, d);
    if (p.y > groundHeight(p.x, p.z)) near = d;
    else far = d;
  }
  const p = atDepth(pixel, (near + far) / 2);
  p.y = groundHeight(p.x, p.z);
  return p;
}

export type House = {
  name: string;
  depth: number;
  length: number;
  // Front eave from left to right, then the sill from right to left.
  crown: Pixel[];
  sill: Pixel[];
  room: Pixel[];
  sign?: Pixel[];
};
export const houses: House[] = [
  {
    name: "Creation",
    depth: 6.71,
    length: 3.6,
    crown: [
      [-22, 394],
      [13, 378],
      [83, 364],
      [174, 343],
      [246, 329],
      [258, 318],
      [267, 336],
      [309, 351],
      [351, 373],
      [380, 381],
      [396, 372],
      [392, 395],
    ],
    sill: [
      [378, 402],
      [378, 531],
      [351, 542],
      [98, 556],
      [-22, 550],
    ],
    room: [
      [59, 531],
      [59, 432],
      [74, 415],
      [114, 403],
      [316, 404],
      [341, 418],
      [351, 437],
      [351, 531],
    ],
    sign: [
      [179, 368],
      [196, 355],
      [261, 347],
      [298, 361],
      [314, 383],
      [307, 405],
      [185, 405],
      [174, 390],
    ],
  },
  {
    name: "Post Office",
    depth: 8.06,
    length: 3.15,
    crown: [
      [699, 379],
      [732, 371],
      [772, 350],
      [844, 324],
      [881, 313],
      [891, 300],
      [901, 316],
      [946, 336],
      [991, 352],
      [1031, 356],
      [1053, 367],
      [1069, 381],
    ],
    sill: [
      [1037, 399],
      [1032, 490],
      [991, 498],
      [721, 510],
      [720, 403],
      [704, 404],
    ],
    room: [
      [845, 497],
      [845, 427],
      [848, 411],
      [863, 399],
      [882, 393],
      [905, 393],
      [931, 401],
      [944, 417],
      [946, 492],
    ],
    sign: [
      [829, 357],
      [852, 344],
      [896, 345],
      [931, 347],
      [952, 365],
      [943, 385],
      [838, 387],
    ],
  },
  {
    name: "Library",
    depth: 16.52,
    length: 5,
    crown: [
      [366, 246],
      [395, 238],
      [436, 225],
      [478, 210],
      [522, 188],
      [554, 169],
      [580, 151],
      [590, 146],
      [600, 162],
      [634, 185],
      [687, 210],
      [730, 234],
      [767, 246],
      [781, 242],
      [773, 260],
    ],
    sill: [
      [754, 271],
      [751, 352],
      [710, 363],
      [517, 367],
      [401, 360],
      [396, 262],
      [375, 265],
    ],
    room: [
      [507, 357],
      [507, 284],
      [516, 266],
      [537, 254],
      [565, 247],
      [580, 244],
      [606, 249],
      [629, 258],
      [644, 273],
      [652, 289],
      [652, 358],
    ],
  },
  {
    name: "About Me",
    depth: 15.68,
    length: 4.1,
    crown: [
      [-32, 176],
      [23, 158],
      [59, 129],
      [96, 107],
      [124, 94],
      [192, 76],
      [236, 58],
      [252, 46],
      [262, 26],
      [272, 49],
      [269, 66],
      [288, 92],
      [303, 119],
      [332, 156],
      [363, 181],
      [387, 192],
      [380, 207],
    ],
    sill: [
      [353, 216],
      [354, 315],
      [326, 324],
      [101, 323],
      [-32, 326],
    ],
    room: [
      [114, 307],
      [114, 225],
      [130, 202],
      [156, 184],
      [185, 177],
      [277, 178],
      [308, 192],
      [331, 211],
      [342, 232],
      [342, 309],
    ],
    sign: [
      [178, 146],
      [193, 134],
      [255, 138],
      [292, 149],
      [306, 164],
      [299, 185],
      [186, 172],
    ],
  },
  {
    name: "Career",
    depth: 15.28,
    length: 4.7,
    crown: [
      [783, 221],
      [807, 206],
      [838, 192],
      [881, 177],
      [930, 163],
      [969, 151],
      [981, 142],
      [1006, 152],
      [1045, 164],
      [1098, 184],
      [1135, 202],
      [1146, 219],
    ],
    sill: [
      [1128, 232],
      [1129, 314],
      [1096, 331],
      [947, 330],
      [800, 320],
      [800, 238],
      [788, 238],
    ],
    room: [
      [911, 308],
      [911, 246],
      [921, 227],
      [941, 212],
      [970, 205],
      [998, 205],
      [1024, 216],
      [1044, 234],
      [1051, 249],
      [1050, 313],
    ],
    sign: [
      [928, 173],
      [942, 159],
      [1012, 162],
      [1041, 182],
      [1035, 204],
      [935, 205],
      [921, 188],
    ],
  },
];
export const tent: Pixel[] = [
  [1055, 526],
  [1092, 489],
  [1139, 429],
  [1146, 416],
  [1155, 427],
  [1162, 430],
  [1191, 458],
  [1223, 478],
  [1287, 533],
  [1342, 560],
  [1357, 553],
  [1348, 610],
  [1311, 631],
  [1212, 648],
  [1043, 632],
];
export const signBlades: Pixel[][] = Array.from({ length: 7 }, (_, i) => {
  const y = 253 + i * 32;
  return [
    [1221, y + 18],
    [1237, y + 3],
    [1336, y - 2],
    [1344, y + 1],
    [1341, y + 12],
    [1345, y + 17],
    [1336, y + 26],
    [1237, y + 31],
  ] as Pixel[];
});
export const campSign: Pixel[] = [
  [903, 487],
  [928, 478],
  [992, 467],
  [1019, 463],
  [1058, 473],
  [1099, 478],
  [1101, 492],
  [1084, 496],
  [1078, 524],
  [939, 529],
  [936, 502],
  [910, 501],
];
export const banner: Pixel[] = [
  [536, -8],
  [727, -8],
  [723, 132],
  [728, 151],
  [704, 155],
  [689, 169],
  [664, 162],
  [644, 157],
  [638, 165],
  [627, 155],
  [601, 157],
  [580, 169],
  [563, 160],
  [534, 154],
];
export const telescope: Pixel[] = [
  [995, 147],
  [1010, 128],
  [1032, 113],
  [1068, 88],
  [1088, 74],
  [1095, 76],
  [1102, 90],
  [1098, 99],
  [1086, 101],
  [1052, 127],
  [1026, 145],
  [1013, 154],
];

export const creekBanks: Pixel[][] = [
  [
    [429, 393],
    [451, 393],
  ],
  [
    [437, 421],
    [455, 420],
  ],
  [
    [451, 445],
    [490, 445],
  ],
  [
    [491, 467],
    [524, 468],
  ],
  [
    [487, 493],
    [535, 491],
  ],
  [
    [436, 512],
    [549, 513],
  ],
  [
    [410, 536],
    [512, 537],
  ],
  [
    [366, 555],
    [488, 553],
  ],
  [
    [302, 580],
    [409, 583],
  ],
];
export const creekEdges = creekBanks.map((pair) =>
  pair.map((p) => groundPoint(p)),
);
export const bridgeZ = (creekEdges[7][0].z + creekEdges[7][1].z) / 2;
export const bridgeWidth = 0.54;
export function inCreek(x: number, z: number) {
  for (let i = 1; i < creekEdges.length; i++) {
    const [a, b] = creekEdges[i - 1],
      [c, d] = creekEdges[i];
    if (z < a.z || z > c.z) continue;
    const t = (z - a.z) / (c.z - a.z);
    return x > MathUtils.lerp(a.x, c.x, t) && x < MathUtils.lerp(b.x, d.x, t);
  }
  return false;
}
