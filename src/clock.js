// An impact excites several short-lived wooden modes, followed by the pawl
// landing. Alternate escapement teeth have slightly different resonances.
export function strike(ctx, side) {
  const bell = side === 2;
  const buffer = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * (bell ? 1.3 : 0.12)),
    ctx.sampleRate,
  );
  const data = buffer.getChannelData(0);
  const modes = bell
    ? [
        [1210, 0.35, 0.27],
        [2435, 0.18, 0.18],
        [3280, 0.09, 0.14],
        [4980, 0.04, 0.07],
      ]
    : [
        [535, 0.32, 0.018],
        [873, 0.27, 0.013],
        [1470, 0.33, 0.009],
        [2640, 0.23, 0.006],
        [3850, 0.11, 0.004],
      ];
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate;
    let value = 0;
    for (const [hz, amp, decay] of modes) {
      const w = 2 * Math.PI * hz * (side === 1 ? 1.055 : 1);
      value += amp * Math.sin(w * t) * Math.exp(-t / decay);
      if (!bell && t > 0.009)
        value += 0.28 * amp * Math.sin(w * (t - 0.009) * 1.34) * Math.exp(-(t - 0.009) / decay);
    }
    if (!bell) value += (Math.random() - 0.5) * 1.3 * Math.exp(-t / 0.002);
    data[i] = Math.tanh(value * 1.6);
  }
  return buffer;
}
export function accented(pattern, beat, custom) {
  if (pattern === "Custom") return custom[beat % custom.length];
  if (pattern === "6/8") return beat % 3 === 0;
  return pattern !== "0" && beat % Number(pattern[0]) === 0;
}
export class Clock {
  running = false;
  pending = new Map();
  constructor(settings) {
    this.settings = settings;
  }
  unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.gain = this.ctx.createGain();
      this.gain.connect(this.ctx.destination);
      this.volume();
      this.sounds = [0, 1, 2].map((side) => strike(this.ctx, side));
    }
    return this.ctx.resume();
  }
  volume() {
    if (this.ctx)
      this.gain.gain.setTargetAtTime(
        this.settings.muted ? 0 : this.settings.volume / 140,
        this.ctx.currentTime,
        0.005,
      );
  }
  phase(time) {
    return (time - this.origin) / this.period;
  }
  start(offset) {
    this.stop();
    this.period = 60 / this.settings.bpm;
    this.origin = this.ctx.currentTime + 0.025 + offset * this.period;
    this.next = 0;
    this.running = true;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 25);
  }
  schedule() {
    const now = this.ctx.currentTime;
    for (const [beat, event] of this.pending) if (event.time < now - 1.4) this.pending.delete(beat);
    this.next = Math.max(this.next, Math.ceil(this.phase(now)));
    while (this.next <= this.phase(now + 0.14)) {
      const beat = this.next++;
      const time = this.origin + beat * this.period;
      const ids = [beat % 2];
      if (accented(this.settings.pattern, beat, this.settings.accents)) ids.push(2);
      const sources = ids.map((id) => {
        const source = this.ctx.createBufferSource();
        source.buffer = this.sounds[id];
        source.connect(this.gain);
        source.start(time);
        return source;
      });
      this.pending.set(beat, { time, sources });
    }
  }
  update() {
    if (!this.running) return;
    const now = this.ctx.currentTime;
    const phase = this.phase(now);
    for (const [beat, event] of this.pending)
      if (event.time > now) {
        event.sources.forEach((source) => source.stop());
        this.pending.delete(beat);
      }
    this.period = 60 / this.settings.bpm;
    this.origin = now - phase * this.period;
    this.next = Math.max(0, Math.floor(phase) + 1);
    this.schedule();
  }
  stop() {
    clearInterval(this.timer);
    for (const event of this.pending.values()) event.sources.forEach((source) => source.stop());
    this.pending.clear();
    this.running = false;
  }
}
