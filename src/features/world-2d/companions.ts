import {
  AnimatedSprite,
  Container,
  MeshPlane,
  Rectangle,
  Sprite,
  Texture,
} from "pixi.js";
import { art } from "./scene";
import type { Environment, SceneObject } from "./environment";

type Pose = "idle" | "reaching" | "petting" | "returning";

const durations = {
  idle: Infinity,
  reaching: 0.55,
  petting: 1.15,
  returning: 0.55,
};

export class Companions implements SceneObject {
  readonly node = new Container();
  readonly effect = "characters";
  state: Pose = "idle";
  private elapsed = 0;
  private catResponse = 0;
  private cloak: MeshPlane;
  private cat: Sprite;
  private glove: AnimatedSprite;
  readonly dispose: () => void;
  private rest: Float32Array;

  constructor(textures: Record<keyof typeof art.actors, Texture>) {
    const { riverbank, traveler, cat, glove } = art.actors;
    const bank = new Sprite(textures.riverbank);
    bank.position.set(riverbank.x, riverbank.y);
    this.cloak = new MeshPlane({
      texture: textures.traveler,
      verticesX: 10,
      verticesY: 14,
    });
    this.cloak.position.set(traveler.x, traveler.y);
    this.rest = new Float32Array(
      this.cloak.geometry.getAttribute("aPosition").buffer.data,
    );
    this.cat = new Sprite(textures.cat);
    this.cat.pivot.set(39, 89);
    this.cat.position.set(cat.x + 39, cat.y + 89);
    const frameWidth = textures.glove.width / glove.frames;
    const frames = Array.from(
      { length: glove.frames },
      (_, i) =>
        new Texture({
          source: textures.glove.source,
          frame: new Rectangle(
            i * frameWidth,
            0,
            frameWidth,
            textures.glove.height,
          ),
        }),
    );
    this.glove = new AnimatedSprite({ textures: frames, autoUpdate: false });
    const geometry = this.cloak.geometry;
    this.dispose = () => {
      geometry.destroy(true);
      for (const frame of frames) frame.destroy(false);
    };
    this.glove.pivot.set(12, 17);
    this.glove.position.set(glove.x + 12, glove.y + 17);
    this.glove.visible = false;
    this.node.addChild(bank, this.cloak, this.cat, this.glove);
  }

  interact(action: "pet" | "cat") {
    if (action === "cat") {
      this.catResponse = 0.85;
      return;
    }
    if (this.state === "idle") {
      this.state = "reaching";
      this.elapsed = 0;
    }
  }

  update(env: Environment, dt: number) {
    this.elapsed += dt;
    this.catResponse = Math.max(0, this.catResponse - dt);
    const t = Math.min(this.elapsed / durations[this.state], 1);
    const smooth = t * t * (3 - 2 * t);
    const reach =
      this.state === "idle"
        ? 0
        : this.state === "petting"
          ? 1
          : this.state === "reaching"
            ? smooth
            : 1 - smooth;
    const stroke = this.state === "petting" ? Math.sin(t * Math.PI * 4) : 0;
    const buffer = this.cloak.geometry.getAttribute("aPosition").buffer;
    for (let i = 0; i < this.rest.length; i += 2) {
      const x = this.rest[i],
        y = this.rest[i + 1];
      const hem = Math.max(0, (y - 92) / 258);
      buffer.data[i] =
        x +
        hem *
          hem *
          (env.wind * 4 + Math.sin(env.time * 1.4 + x * 0.015) * 1.3) +
        reach * (1 - y / 350) * 3;
      buffer.data[i + 1] = y + (1 - y / 350) * Math.sin(env.time * 1.55) * 0.8;
    }
    buffer.update();
    this.glove.visible = reach > 0.01;
    if (this.glove.visible) {
      const progress =
        this.state === "petting" ? (1 - Math.cos(t * Math.PI * 4)) / 2 : 0;
      this.glove.gotoAndStop(
        Math.round(progress * (this.glove.totalFrames - 1)),
      );
    }
    this.glove.rotation = (1 - reach) * 0.83 + stroke * 0.047;
    this.glove.scale.set(0.65 + reach * 0.35, 1);
    this.glove.alpha = Math.min(1, reach * 4);
    const reaction = Math.sin((this.catResponse / 0.85) * Math.PI);
    this.cat.rotation = reach * -0.035 + stroke * 0.012 + reaction * 0.08;
    this.cat.scale.y =
      1 + Math.sin(env.time * 2.4) * 0.006 - reach * 0.023 + reaction * 0.04;
    if (t === 1) {
      this.state =
        this.state === "reaching"
          ? "petting"
          : this.state === "petting"
            ? "returning"
            : "idle";
      this.elapsed = 0;
    }
  }
}
