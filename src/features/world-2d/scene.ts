export const art = {
  width: 1672,
  height: 941,
  background: "/world-2d/village.webp",
  actors: {
    riverbank: { url: "/world-2d/riverbank.webp", x: 340, y: 480 },
    traveler: { url: "/world-2d/traveler.webp", x: 406, y: 516 },
    cat: { url: "/world-2d/cat.webp", x: 605, y: 665 },
    glove: { url: "/world-2d/petting.webp", x: 585, y: 642, frames: 9 },
  },
};

export const chapters = {
  about: "About me",
  career: "Career",
  creation: "Creation",
  postOffice: "Post Office",
} as const;
export type Chapter = keyof typeof chapters;
export type Action = Chapter | "blog" | "play" | "pet" | "cat" | "guide";
export type WorldEvent =
  | { type: "chapter"; chapter: Chapter }
  | { type: "blog" | "play" | "guide" | "pet" | "cat" };
export type Quality = "low" | "medium" | "high";
export const effects = [
  "fire",
  "lights",
  "water",
  "wind",
  "fireflies",
  "characters",
] as const;
export type Effect = (typeof effects)[number];
export type HitArea =
  | { type: "polygon"; points: number[] }
  | { type: "circle"; x: number; y: number; radius: number }
  | { type: "rect"; x: number; y: number; width: number; height: number };
export type Landmark = {
  id: string;
  label: string;
  action: Action;
  area: HitArea;
  anchor: [number, number];
};
function polygon(
  id: string,
  label: string,
  action: Action,
  points: number[],
  anchor: [number, number],
): Landmark {
  return { id, label, action, area: { type: "polygon", points }, anchor };
}

// Painted coordinates, back to front. Later overlapping regions take precedence.
export const landmarks: Landmark[] = [
  polygon(
    "castle",
    "Enter the 3D playground",
    "play",
    [
      1350, 185, 1406, 134, 1454, 117, 1492, 72, 1537, 24, 1560, 12, 1584, 64,
      1613, 89, 1618, 152, 1567, 182, 1434, 204,
    ],
    [1532, 134],
  ),
  polygon(
    "about",
    "About me",
    "about",
    [
      0, 225, 86, 152, 87, 115, 112, 113, 128, 146, 290, 71, 325, 33, 359, 110,
      420, 185, 490, 231, 466, 275, 450, 397, 323, 387, 139, 414, 0, 365,
    ],
    [306, 198],
  ),
  polygon(
    "observatory",
    "Open the field guide",
    "guide",
    [439, 321, 658, 207, 725, 184, 835, 258, 959, 317, 928, 431, 471, 447],
    [716, 370],
  ),
  polygon(
    "career",
    "Career",
    "career",
    [
      963, 276, 1004, 232, 1012, 195, 1102, 174, 1130, 125, 1187, 95, 1239, 98,
      1278, 120, 1347, 92, 1358, 116, 1312, 151, 1339, 200, 1381, 220, 1410,
      268, 1390, 405, 1276, 411, 1101, 374, 977, 412,
    ],
    [1210, 231],
  ),
  polygon(
    "creation",
    "Creation",
    "creation",
    [0, 465, 121, 439, 302, 399, 493, 466, 474, 669, 201, 695, 0, 663],
    [301, 474],
  ),
  polygon(
    "postOffice",
    "Post Office",
    "postOffice",
    [
      856, 465, 961, 428, 1093, 374, 1191, 412, 1305, 453, 1280, 575, 1150, 580,
      1105, 619, 892, 628, 892, 526, 874, 517,
    ],
    [1092, 454],
  ),
  polygon(
    "blog",
    "Blog",
    "blog",
    [
      1083, 675, 1132, 582, 1317, 576, 1417, 510, 1650, 695, 1644, 786, 1373,
      813, 1101, 785,
    ],
    [1241, 632],
  ),
  polygon(
    "traveler",
    "Pet the cat",
    "pet",
    [
      412, 792, 464, 715, 512, 625, 543, 586, 550, 550, 568, 521, 603, 534, 608,
      579, 625, 613, 636, 684, 612, 748, 556, 861, 429, 848,
    ],
    [565, 588],
  ),
  polygon(
    "cat",
    "Greet the cat",
    "cat",
    [
      609, 779, 610, 752, 621, 743, 623, 716, 641, 689, 642, 672, 674, 672, 677,
      703, 667, 727, 672, 760, 644, 764, 633, 782,
    ],
    [651, 705],
  ),
  {
    id: "fire",
    label: "Read the blog",
    action: "blog",
    area: { type: "circle", x: 1234, y: 748, radius: 49 },
    anchor: [1234, 746],
  },
  ...(
    ["Code", "AI", "Startup", "Game", "Music", "Sports", "Travel"] as const
  ).map((label, i): Landmark => ({
    id: label.toLowerCase(),
    label,
    action: (
      ["career", "about", "career", "play", "creation", "blog", "blog"] as const
    )[i],
    area: { type: "rect", x: 1500, y: 311 + i * 39.8, width: 153, height: 37 },
    anchor: [1577, 332 + i * 39.8],
  })),
];

function framePosition(chapter: Chapter) {
  const landmark = landmarks.find((item) => item.id === chapter);
  if (!landmark) throw new Error(`Missing landmark for ${chapter}`);
  const x = Math.round((landmark.anchor[0] / art.width) * 100);
  const y = Math.round((landmark.anchor[1] / art.height) * 100);
  return `${x}% ${y}%`;
}

export const frames: Record<Chapter, string> = {
  about: framePosition("about"),
  career: framePosition("career"),
  creation: framePosition("creation"),
  postOffice: framePosition("postOffice"),
};

export const lights = [
  [102, 417],
  [292, 264],
  [463, 282],
  [688, 510],
  [781, 580],
  [1014, 507],
  [1399, 376],
  [1423, 481],
  [1341, 553],
  [1092, 714],
  [181, 647],
  [974, 93],
  [483, 112],
];
export const windPatches = [
  { x: 384, y: 85, width: 75, height: 147 },
  { x: 554, y: 72, width: 70, height: 166 },
  { x: 932, y: 65, width: 80, height: 174 },
  { x: 111, y: 0, width: 223, height: 80 },
];
export const cascades = [
  { x: 1422, y: 251, width: 47, height: 99 },
  { x: 1395, y: 445, width: 46, height: 84 },
  { x: 617, y: 606, width: 63, height: 48 },
];
export const qualitySettings = {
  low: { dpr: 1, count: 16, fps: 30 },
  medium: { dpr: 1.5, count: 37, fps: 45 },
  high: { dpr: 2, count: 68, fps: 60 },
};
