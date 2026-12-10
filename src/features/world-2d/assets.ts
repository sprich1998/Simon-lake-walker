import { ImageSource, Texture } from "pixi.js";

// Per-world ownership avoids unloading a texture in use by a newly mounted route.
export class WorldAssets {
  private cache = new Map<string, Promise<Texture>>();
  private textures: Texture[] = [];
  private disposed = false;
  loaded = 0;
  get total() {
    return this.cache.size;
  }

  load(url: string) {
    let task = this.cache.get(url);
    if (!task) {
      task = this.decode(url);
      this.cache.set(url, task);
    }
    return task;
  }

  private async decode(url: string) {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (this.disposed) throw new Error("World closed");
    const texture = new Texture({
      source: new ImageSource({ resource: image }),
    });
    this.textures.push(texture);
    this.loaded++;
    return texture;
  }

  destroy() {
    this.disposed = true;
    for (const texture of this.textures) texture.destroy(true);
    this.cache.clear();
    this.textures.length = 0;
  }
}
