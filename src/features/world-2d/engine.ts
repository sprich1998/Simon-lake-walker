import {
  Application,
  Container,
  Point,
  Sprite,
  type FederatedPointerEvent,
  type Texture,
  type Ticker,
} from "pixi.js";
import { WorldAssets } from "./assets";
import { Camera } from "./camera";
import { Companions } from "./companions";
import {
  Environment,
  environmentObjects,
  lightTexture,
  type SceneObject,
} from "./environment";
import { Interaction } from "./interaction";
import {
  art,
  landmarks,
  qualitySettings,
  type Action,
  type Effect,
  type Quality,
  type WorldEvent,
} from "./scene";

type Callbacks = {
  event: (event: WorldEvent) => void;
  hover: (label: string) => void;
  debug: (text: string) => void;
};
export class WorldEngine {
  private app = new Application();
  private assets = new WorldAssets();
  private root = new Container();
  private env = new Environment();
  private camera = new Camera(this.root);
  private objects: SceneObject[] = [];
  private companions?: Companions;
  private glow?: Texture;
  private observer?: ResizeObserver;
  private motion = matchMedia("(prefers-reduced-motion: reduce)");
  private disposed = false;
  private initialized = false;
  private paused = false;
  private entering = false;
  private pointer = new Point();
  private debugElapsed = 0;
  private portalLight?: Sprite;

  constructor(
    private host: HTMLElement,
    private callbacks: Callbacks,
    private debug: boolean,
  ) {}

  async start(quality: Quality) {
    this.env.quality = quality;
    await this.app.init({
      preference: "webgl",
      backgroundAlpha: 0,
      antialias: false,
      autoStart: false,
      resolution: Math.min(devicePixelRatio, qualitySettings[quality].dpr),
      autoDensity: true,
      powerPreference: "low-power",
    });
    this.initialized = true;
    if (this.disposed) {
      this.app.destroy(true, { children: true });
      return;
    }
    const texture = await this.assets.load(art.background);
    if (this.disposed) return;
    this.root.addChild(new Sprite(texture));
    this.glow = lightTexture();
    for (const object of environmentObjects(texture, this.glow))
      this.register(object);
    const actors = new Container();
    this.root.addChild(actors);
    void this.loadCompanions(actors);
    this.portalLight = new Sprite(this.glow);
    this.portalLight.anchor.set(0.5);
    this.portalLight.position.set(1539, 108);
    this.portalLight.tint = 0xffe4ad;
    this.portalLight.blendMode = "add";
    this.portalLight.alpha = 0;
    this.root.addChild(this.portalLight);
    for (const item of landmarks) {
      const interaction = new Interaction(
        item,
        (id) => {
          this.env.hover = id;
          this.callbacks.hover(id ? item.label : "");
        },
        (target) => this.activate(target.action),
        this.debug,
      );
      this.root.addChild(interaction.node);
    }
    this.app.stage.addChild(this.root);
    this.app.stage.eventMode = "static";
    this.app.stage.hitArea = this.app.screen;
    this.app.stage.on("pointermove", this.onMove);
    this.host.append(this.app.canvas);
    this.resize();
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(this.host);
    this.app.ticker.add(this.tick);
    this.motion.addEventListener("change", this.onMotion);
    document.addEventListener("visibilitychange", this.syncPlayback);
    this.app.canvas.addEventListener("webglcontextlost", this.lost);
    this.onMotion();
    this.syncPlayback();
  }

  private register(object: SceneObject, parent = this.root) {
    parent.addChild(object.node);
    this.objects.push(object);
    object.update?.(this.env, 0);
  }

  private async loadCompanions(parent: Container) {
    const keys = Object.keys(art.actors) as (keyof typeof art.actors)[];
    try {
      const entries = await Promise.all(
        keys.map(
          async (key) =>
            [key, await this.assets.load(art.actors[key].url)] as const,
        ),
      );
      if (this.disposed) return;
      this.companions = new Companions(
        Object.fromEntries(entries) as Record<(typeof keys)[number], Texture>,
      );
      this.register(this.companions, parent);
    } catch {
      /* The original painting already contains both figures. */
    }
  }

  private onMove = (e: FederatedPointerEvent) => {
    this.root.toLocal(e.global, undefined, this.pointer);
    const mouse = e.pointerType === "mouse" && !this.env.reduced;
    this.camera.move(
      (e.global.x / this.app.screen.width) * 2 - 1,
      (e.global.y / this.app.screen.height) * 2 - 1,
      mouse,
    );
  };

  activate(action: Action) {
    if (this.entering) return;
    if (action === "play") {
      this.entering = true;
      if (this.env.reduced || this.paused)
        this.callbacks.event({ type: "play" });
      else
        this.camera.travel(() => {
          if (!this.disposed) this.callbacks.event({ type: "play" });
        });
    } else if (action === "cat" || action === "pet") {
      if (!this.env.reduced) this.companions?.interact(action);
      this.callbacks.event({ type: action });
    } else if (action === "guide") this.callbacks.event({ type: "guide" });
    else this.callbacks.event({ type: "chapter", chapter: action });
  }

  setQuality(quality: Quality) {
    this.env.quality = quality;
    if (!this.initialized || this.disposed) return;
    this.app.renderer.resolution = Math.min(
      devicePixelRatio,
      qualitySettings[quality].dpr,
    );
    this.resize();
    this.syncPlayback();
  }
  toggle(effect: Effect, on: boolean) {
    if (on) this.env.enabled.add(effect);
    else this.env.enabled.delete(effect);
  }
  setPaused(on: boolean) {
    this.paused = on;
    this.syncPlayback();
  }
  private onMotion = () => {
    this.env.reduced = this.motion.matches;
    this.syncPlayback();
  };
  private syncPlayback = () => {
    if (!this.initialized || this.disposed) return;
    this.app.ticker.maxFPS =
      this.paused || this.env.reduced
        ? 12
        : qualitySettings[this.env.quality].fps;
    if (document.hidden) this.app.stop();
    else this.app.start();
  };
  private resize = () => {
    const { clientWidth: w, clientHeight: h } = this.host;
    this.app.renderer.resize(Math.max(1, w), Math.max(1, h));
    this.camera.resize(w, h);
    this.app.render();
  };
  private tick = (ticker: Ticker) => {
    const dt = Math.min(ticker.deltaMS * 0.001, 0.08);
    const step = this.env.reduced || this.paused ? 0 : dt;
    this.env.advance(step);
    this.camera.update(step);
    for (const obj of this.objects) {
      obj.node.visible = !obj.effect || this.env.enabled.has(obj.effect);
      if (obj.node.visible && step > 0) obj.update?.(this.env, step);
    }
    if (this.entering && this.portalLight) {
      this.portalLight.alpha = Math.min(
        0.95,
        this.portalLight.alpha + dt * 0.83,
      );
      this.portalLight.setSize(170 + this.portalLight.alpha * 830);
    }
    if (this.debug && (this.debugElapsed += dt) > 0.2) {
      this.debugElapsed = 0;
      const { x, y, zoom } = this.camera.info;
      this.callbacks.debug(
        `Scene ${art.width} × ${art.height} · Pointer ${Math.round(this.pointer.x)}, ${Math.round(this.pointer.y)} · Camera ${x.toFixed(0)}, ${y.toFixed(0)} ×${zoom.toFixed(2)} · ${ticker.FPS.toFixed(0)} FPS · ${this.env.hover || "terrain"} · ${this.companions?.state || "loading"} · ${this.assets.loaded}/${this.assets.total} textures`,
      );
    }
  };
  private lost = () => {
    this.host.dispatchEvent(new Event("worldlost"));
  };

  destroy() {
    if (this.disposed) return;
    this.disposed = true;
    this.observer?.disconnect();
    document.removeEventListener("visibilitychange", this.syncPlayback);
    this.motion.removeEventListener("change", this.onMotion);
    this.camera.destroy();
    if (this.initialized) {
      this.app.canvas.removeEventListener("webglcontextlost", this.lost);
      this.app.ticker.remove(this.tick);
      this.app.destroy(true, { children: true });
    }
    for (const obj of this.objects) obj.dispose?.();
    this.assets.destroy();
    this.glow?.destroy(true);
  }
}
