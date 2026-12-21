import tickUrl from "./tick.wav?inline";

// Vite embeds the short WAV in the precached app bundle.
async function decodeTick(ctx) {
  const response = await fetch(tickUrl);
  return ctx.decodeAudioData(await response.arrayBuffer());
}

// Synthesize the optional bell and a fallback if WAV decoding fails.
export function strike(ctx, bell = false) {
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
      const w = 2 * Math.PI * hz;
      value += amp * Math.sin(w * t) * Math.exp(-t / decay);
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
      this.tickReady = decodeTick(this.ctx)
        .catch(() => strike(this.ctx))
        .then((buffer) => {
          this.tick = buffer;
        });
      this.bell = strike(this.ctx, true);
    }
    return Promise.all([this.ctx.resume(), this.tickReady]);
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
      const buffers = [this.tick];
      if (accented(this.settings.pattern, beat, this.settings.accents)) buffers.push(this.bell);
      const sources = buffers.map((buffer) => {
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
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
