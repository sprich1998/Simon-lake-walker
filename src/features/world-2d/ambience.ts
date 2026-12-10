// A quiet stream, with a low wind bed. Audio exists only after a visitor enables it.
export class Ambience {
  private context: AudioContext;
  private level: GainNode;
  constructor() {
    this.context = new AudioContext();
    const ctx = this.context;
    this.level = ctx.createGain();
    this.level.gain.value = 0.14;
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
    document.addEventListener("visibilitychange", this.visibility);
  }
  start() {
    return this.context.resume();
  }
  private visibility = () => {
    if (document.hidden) void this.context.suspend();
    else void this.context.resume();
  };
  destroy() {
    document.removeEventListener("visibilitychange", this.visibility);
    void this.context.close();
  }
}
