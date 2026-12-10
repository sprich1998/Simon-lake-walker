import { Container } from "pixi.js";
import { gsap } from "gsap";
import { art } from "./scene";

export class Camera {
  private width = 1;
  private height = 1;
  private view = { x: art.width / 2, y: art.height / 2, zoom: 1 };
  private panX = 0;
  private panY = 0;
  private portal?: gsap.core.Tween;
  constructor(private root: Container) {}

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.apply();
  }

  move(x: number, y: number, motion: boolean) {
    if (this.portal) return;
    this.panX = motion ? x * 3 : 0;
    this.panY = motion ? y * 2 : 0;
  }

  update(delta: number) {
    if (this.portal) return;
    const ease = 1 - Math.exp(-5 * delta);
    this.view.x += (art.width / 2 + this.panX - this.view.x) * ease;
    this.view.y += (art.height / 2 + this.panY - this.view.y) * ease;
    this.apply();
  }

  travel(done: () => void) {
    if (this.portal) return;
    this.portal = gsap.to(this.view, {
      x: 1455,
      y: 194,
      zoom: 3.9,
      duration: 1.3,
      ease: "power2.inOut",
      onUpdate: () => this.apply(),
      onComplete: done,
    });
  }

  private apply() {
    const scale =
      Math.max(this.width / art.width, this.height / art.height) *
      this.view.zoom *
      1.009;
    this.root.scale.set(scale);
    this.root.pivot.set(this.view.x, this.view.y);
    this.root.position.set(this.width / 2, this.height / 2);
  }

  get info() {
    return { ...this.view };
  }
  destroy() {
    this.portal?.kill();
  }
}
