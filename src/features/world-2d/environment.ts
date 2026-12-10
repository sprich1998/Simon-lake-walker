import {
  CanvasSource,
  Container,
  MeshPlane,
  Rectangle,
  Sprite,
  Texture,
} from "pixi.js";
import {
  cascades,
  lights,
  qualitySettings,
  windPatches,
  type Effect,
  type Quality,
} from "./scene";

export class Environment {
  time = 0;
  wind = 0;
  hover = "";
  fire = 0;
  reduced = false;
  quality: Quality = "high";
  enabled = new Set<Effect>([
    "fire",
    "lights",
    "water",
    "wind",
    "fireflies",
    "characters",
  ]);
  advance(delta: number) {
    this.time += delta;
    this.wind =
      Math.sin(this.time * 0.73) * 0.65 + Math.sin(this.time * 1.61) * 0.35;
    const target = Number(this.hover === "adventure" || this.hover === "fire");
    this.fire += (target - this.fire) * (1 - Math.exp(-delta * 4));
  }
}

export type SceneObject = {
  node: Container;
  effect?: Effect;
  update?: (env: Environment, delta: number) => void;
  dispose?: () => void;
};

export function lightTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.15, "rgba(255,255,255,.8)");
  glow.addColorStop(0.46, "rgba(255,255,255,.25)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return new Texture({ source: new CanvasSource({ resource: canvas }) });
}

function glow(texture: Texture, x: number, y: number, color: number) {
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.position.set(x, y);
  sprite.tint = color;
  sprite.blendMode = "add";
  return sprite;
}

function lamp(texture: Texture, x: number, y: number, i: number): SceneObject {
  const node = glow(texture, x, y, 0xffbb65);
  node.setSize(52);
  return {
    node,
    effect: "lights",
    update(env) {
      const near = env.hover === "about" && x < 500;
      node.alpha = 0.22 + 0.07 * Math.sin(env.time * 2 + i) + (near ? 0.24 : 0);
    },
  };
}

function particles(
  texture: Texture,
  kind: "fireflies" | "ember" | "smoke",
): SceneObject {
  const node = new Container();
  const count = kind === "fireflies" ? 68 : kind === "ember" ? 24 : 7;
  const seeds = Array.from({ length: count }, () => {
    const sprite = glow(texture, 0, 0, kind === "smoke" ? 0xbcb1b6 : 0xffce70);
    if (kind === "smoke") sprite.blendMode = "normal";
    node.addChild(sprite);
    return {
      sprite,
      phase: Math.random(),
      speed: 0.65 + Math.random() * 0.7,
      x: Math.random(),
      y: Math.random(),
    };
  });
  let clock = 0;
  return {
    node,
    effect: kind === "fireflies" ? "fireflies" : "fire",
    update(env, dt) {
      clock += dt * (kind === "fireflies" ? 1 : 1 + env.fire * 0.7);
      const budget = qualitySettings[env.quality].count;
      const visible =
        kind === "fireflies"
          ? budget
          : Math.ceil(count * (budget / 68) * (0.58 + env.fire * 0.42));
      for (let i = 0; i < count; i++) {
        const p = seeds[i];
        p.sprite.visible = i < visible;
        if (!p.sprite.visible) continue;
        const progress =
          (clock * p.speed * (kind === "fireflies" ? 0.12 : 0.32) + p.phase) %
          1;
        const fade = Math.sin(Math.PI * progress);
        if (kind === "fireflies") {
          p.sprite.position.set(
            p.x * 1672 +
              15 * Math.sin(clock * p.speed * 0.5 + p.phase * 9) +
              env.wind * 3,
            325 + p.y * 580 + Math.cos(clock * 0.7 + p.x * 20) * 8,
          );
          p.sprite.setSize(3 + p.phase * 4);
          p.sprite.alpha = fade * fade * 0.86;
        } else {
          const smoke = kind === "smoke";
          p.sprite.position.set(
            1233 + (p.x - 0.5) * 22 + progress * (env.wind * 12 + p.y * 15),
            747 - progress * (smoke ? 99 : 52 + env.fire * 29) * p.speed,
          );
          p.sprite.setSize(smoke ? 12 + progress * 27 : 2 + p.x * 3);
          p.sprite.alpha = fade * (smoke ? 0.16 : 0.94);
        }
      }
    },
  };
}

// Subregions share the original GPU texture. Fixed borders keep warped water and fabric joined to the painting.
function surface(
  base: Texture,
  rect: { x: number; y: number; width: number; height: number },
  mode: "water" | "wind" | "fire",
): SceneObject {
  const texture = new Texture({
    source: base.source,
    frame: new Rectangle(rect.x, rect.y, rect.width, rect.height),
  });
  const node = new MeshPlane({ texture, verticesX: 7, verticesY: 10 });
  node.position.set(rect.x, rect.y);
  const geometry = node.geometry;
  const buffer = geometry.getAttribute("aPosition").buffer;
  const original = new Float32Array(buffer.data);
  const weights = Array.from({ length: 70 }, (_, i) => {
    const col = i % 7,
      row = Math.floor(i / 7);
    return col === 0 || col === 6 || row === 0 || row === 9
      ? 0
      : Math.sin((Math.PI * col) / 6) * Math.sin((Math.PI * row) / 9);
  });
  return {
    node,
    effect: mode,
    dispose: () => {
      geometry.destroy(true);
      texture.destroy(false);
    },
    update(env) {
      for (let i = 0; i < 70; i++) {
        const x = original[i * 2],
          y = original[i * 2 + 1],
          weight = weights[i];
        if (mode === "water")
          buffer.data[i * 2 + 1] =
            y + weight * 3.8 * Math.sin(y * 0.19 - env.time * 6);
        else if (mode === "wind")
          buffer.data[i * 2] = x + weight * (y / rect.height) * env.wind * 4;
        else {
          buffer.data[i * 2] =
            x +
            weight * (env.wind * 2 + Math.sin(y * 0.15 + env.time * 8) * 1.7);
          buffer.data[i * 2 + 1] =
            y -
            weight *
              (2.5 + env.fire * 5) *
              (1 + Math.sin(env.time * (7 + env.fire * 4) + x * 0.14));
        }
      }
      buffer.update();
    },
  };
}

export function environmentObjects(
  base: Texture,
  texture: Texture,
): SceneObject[] {
  const firelight = glow(texture, 1234, 749, 0xff8526);
  const orb = glow(texture, 1150, 351, 0xffc675);
  const star = glow(texture, 1210, 182, 0xffdb9e);
  const mailLamp = glow(texture, 1177, 505, 0xffd26e);
  const music = glow(texture, 257, 583, 0xffc471);
  return [
    ...windPatches.map((rect) => surface(base, rect, "wind")),
    ...cascades.map((rect) => surface(base, rect, "water")),
    surface(base, { x: 1199, y: 697, width: 72, height: 72 }, "fire"),
    ...lights.map(([x, y], i) => lamp(texture, x, y, i)),
    {
      node: firelight,
      effect: "fire",
      update(e) {
        firelight.setSize(86 + e.fire * 32, 67 + e.fire * 22);
        firelight.alpha = 0.23 + 0.06 * Math.sin(e.time * 8) + e.fire * 0.19;
      },
    },
    {
      node: orb,
      effect: "lights",
      update(e) {
        orb.setSize(104 + 6 * Math.sin(e.time * 1.7));
        orb.alpha = e.hover === "career" ? 0.36 : 0.14;
      },
    },
    {
      node: star,
      effect: "lights",
      update(e, dt) {
        star.rotation += dt * (e.hover === "career" ? 2.6 : 0.75);
        star.setSize(49, 6);
        star.y = 182 + Math.sin(e.time) * 2;
        star.alpha = 0.76;
      },
    },
    {
      node: mailLamp,
      effect: "lights",
      update(e) {
        mailLamp.setSize(66);
        mailLamp.alpha =
          (e.hover === "postOffice" ? 0.42 : 0.12) +
          0.05 * Math.sin(e.time * 2);
      },
    },
    {
      node: music,
      effect: "lights",
      update(e) {
        music.setSize(58);
        music.alpha =
          e.hover === "creativity" ? 0.24 + 0.11 * Math.sin(e.time * 4) : 0;
      },
    },
    particles(texture, "fireflies"),
    particles(texture, "ember"),
    particles(texture, "smoke"),
  ];
}
