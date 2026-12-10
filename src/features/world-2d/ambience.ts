// A quiet stream, with a low wind bed.
export class Ambience {
  private context: AudioContext;
  private level: GainNode;
  constructor(private enabled: boolean) {
    this.context = new AudioContext();
    const ctx = this.context;
    this.level = ctx.createGain();
    this.level.gain.value = enabled ? 0.14 : 0;
    this.level.connect(ctx.destination);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    for (const frequency of [260, 1650]) {
      const water = ctx.createBufferSource();
      water.buffer = buffer;
      water.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = frequency;
      filter.Q.value = 0.45;
      water.connect(filter).connect(this.level);
      water.start(0, frequency === 260 ? 0 : 1.5);
    }
    document.addEventListener("visibilitychange", this.sync);
    // Restricted browsers can resume Web Audio during a trusted user gesture.
    document.addEventListener("click", this.unlock, true);
    document.addEventListener("keydown", this.unlock, true);
    document.addEventListener("pointerup", this.unlock, true);
    this.sync();
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.level.gain.value = enabled ? 0.14 : 0;
    this.sync();
  }

  private unlock = () => {
    if (this.enabled && !document.hidden && this.context.state !== "running") {
      void this.context.resume().catch(() => {});
    }
  };

  private sync = () => {
    if (this.enabled && !document.hidden) this.unlock();
    else void this.context.suspend().catch(() => {});
  };

  destroy() {
    document.removeEventListener("visibilitychange", this.sync);
    document.removeEventListener("click", this.unlock, true);
    document.removeEventListener("keydown", this.unlock, true);
    document.removeEventListener("pointerup", this.unlock, true);
    void this.context.close();
  }
}
