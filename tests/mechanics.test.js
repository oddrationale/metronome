import { test, expect, vi } from "vite-plus/test";
import { tempo, position, slots } from "../src/scale";
import { Clock, accented, strike } from "../src/clock";

test("the weight covers every integer tempo and each engraved stop", () => {
  for (let bpm = 40; bpm <= 208; bpm++) expect(tempo(position(bpm), false)).toBe(bpm);
  for (const bpm of slots) expect(tempo(position(bpm) + 4, true)).toBe(bpm);
  expect(tempo(-1, true)).toBe(40);
  expect(tempo(600, true)).toBe(208);
});
test("bell pattern repeats independently of the arm direction", () => {
  const hits = (pattern) =>
    Array.from({ length: 12 }, (_, i) => i).filter((i) => accented(pattern, i, [false, true]));
  expect(hits("6/8")).toEqual([0, 3, 6, 9]);
  expect(hits("4/4")).toEqual([0, 4, 8]);
  expect(hits("Custom")).toEqual([1, 3, 5, 7, 9, 11]);
  expect(hits("0")).toEqual([]);
});
test("tempo edits preserve phase and replace queued ticks", () => {
  const settings = { bpm: 120, pattern: "0" };
  const clock = new Clock(settings);
  const start = vi.fn(),
    stop = vi.fn();
  clock.ctx = { currentTime: 0, createBufferSource: () => ({ start, stop, connect() {} }) };
  clock.tick = {};
  try {
    clock.start(0);
    clock.ctx.currentTime = 0.425;
    clock.schedule();
    expect(start).toHaveBeenLastCalledWith(0.525);
    expect(clock.pending.get(0).sources[0].buffer).toBe(clock.tick);
    expect(clock.pending.get(1).sources[0].buffer).toBe(clock.tick);
    settings.bpm = 60;
    clock.update();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(clock.phase(0.425)).toBeCloseTo(0.8);
    clock.ctx.currentTime = 0.55;
    clock.schedule();
    expect(start.mock.lastCall[0]).toBeCloseTo(0.625);
    clock.ctx.currentTime = 10.56;
    clock.schedule();
    expect(start.mock.lastCall[0]).toBeCloseTo(10.625);
  } finally {
    clock.stop();
  }
});
test("tick and optional bell produce finite decaying signals", () => {
  const ctx = {
    sampleRate: 48000,
    createBuffer: (_, n) => {
      const data = new Float32Array(n);
      return { getChannelData: () => data };
    },
  };
  for (const bell of [false, true]) {
    const data = strike(ctx, bell).getChannelData(0);
    expect(data.every(Number.isFinite)).toBe(true);
    expect(data.some((x) => Math.abs(x) > 0.2)).toBe(true);
    expect(data.slice(-100).every((x) => Math.abs(x) < 0.03)).toBe(true);
  }
});
