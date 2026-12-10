import { Circle, Container, Graphics, Polygon, Rectangle, Text } from "pixi.js";
import type { HitArea, Landmark } from "./scene";

function geometry(area: HitArea) {
  if (area.type === "polygon") return new Polygon(area.points);
  if (area.type === "circle") return new Circle(area.x, area.y, area.radius);
  return new Rectangle(area.x, area.y, area.width, area.height);
}

export class Interaction {
  readonly node = new Container();
  private outline = new Graphics();
  private active = false;

  constructor(
    readonly config: Landmark,
    hover: (id: string) => void,
    activate: (item: Landmark) => void,
    debug: boolean,
  ) {
    const { area, anchor, id } = config;
    this.node.hitArea = geometry(area);
    this.node.eventMode = "static";
    this.node.cursor = "pointer";
    this.node.addChild(this.outline);
    this.node.on("pointerover", () => {
      this.active = true;
      hover(id);
      this.paint(debug);
    });
    this.node.on("pointerout", () => {
      this.active = false;
      hover("");
      this.paint(debug);
    });
    this.node.on("pointertap", () => activate(config));
    this.paint(debug);
    if (debug) {
      const label = new Text({
        text: id,
        style: {
          fontSize: 16,
          fill: 0xffffff,
          stroke: { color: 0x121209, width: 3 },
        },
      });
      label.position.set(...anchor);
      this.node.addChild(label);
    }
  }

  private paint(debug: boolean) {
    const g = this.outline.clear(),
      area = this.config.area;
    if (!this.active && !debug) return;
    if (area.type === "rect")
      g.roundRect(area.x, area.y, area.width, area.height, 8);
    else if (area.type === "circle") g.circle(area.x, area.y, area.radius);
    else g.poly(area.points);
    g.fill({ color: 0xffdc92, alpha: this.active ? 0.065 : 0.02 });
    if (debug) g.stroke({ width: 2, color: 0x87ffcc, alpha: 0.8 });
    else {
      const [x, y] = this.config.anchor;
      g.moveTo(x - 19, y + 17)
        .lineTo(x + 19, y + 17)
        .stroke({ width: 1.6, color: 0xffe4a1, alpha: 0.9 });
    }
  }
}
