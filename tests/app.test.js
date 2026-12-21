import { afterEach, beforeEach, vi, test, expect } from "vite-plus/test";
import { openApp } from "./browser";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  window.happyDOM.close();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const advance = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

test("loads saved settings and draws the engraved scale without the angled labels", async () => {
  const { $, bpm, edit } = await openApp('{"bpm":120,"muted":true}');
  expect(bpm()).toBe(120);
  expect($("mute").title).toBe("Unmute");
  expect($("marking").textContent).toBe("Allegro");
  const labels = [...$("instrument").querySelectorAll("text")].map((t) => Number(t.textContent));
  expect(labels).toHaveLength(39);
  expect(labels[0]).toBe(40);
  expect(labels.at(-1)).toBe(208);
  expect(labels.every(Number.isFinite)).toBe(true);
  expect(document.documentElement.dataset.theme).toBe("light");
  edit("theme", "dark");
  expect(document.documentElement.dataset.theme).toBe("dark");
  edit("theme", "light");
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(JSON.parse(localStorage.getItem("metronome-v2")).theme).toBe("light");
});
test("a long press accelerates, stops on release and never double steps on click", async () => {
  const { $, bpm, pointer, win } = await openApp();
  pointer("plus", "down");
  expect(bpm()).toBe(97);
  await advance(349);
  expect(bpm()).toBe(97);
  await advance(1);
  expect(bpm()).toBe(98);
  await advance(1300);
  expect(bpm()).toBeGreaterThan(115);
  pointer("plus", "up");
  const last = bpm();
  $("plus").dispatchEvent(new win.MouseEvent("click", { detail: 1 }));
  await advance(500);
  expect(bpm()).toBe(last);
});
test("one click starts the recorded tick, mute changes gain, and stop cancels playback", async () => {
  const { $, sources, gain, edit, audio } = await openApp();
  $("play").click();
  await advance();
  expect(sources[0].buffer.name).toBe("tick");
  $("mute").click();
  expect(gain.mock.lastCall[0]).toBe(0);
  edit("volume", "70", "input");
  expect(gain.mock.lastCall[0]).toBe(0.5);
  audio.currentTime = 0.18;
  await advance(16);
  expect($("arm").getAttribute("transform")).not.toBe("rotate(0 210 438)");
  $("play").click();
  await advance(300);
  expect(sources[0].stop).toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});
test("slide away, secondary pointers and cancellation cannot leave a button repeating", async () => {
  const { $, pointer, bpm } = await openApp();
  pointer("minus", "down", 0, 0, { button: 2 });
  pointer("minus", "down", 0, 0, { isPrimary: false });
  expect(bpm()).toBe(96);
  $("minus").getBoundingClientRect = () => ({ left: 0, top: 0, right: 40, bottom: 40 });
  for (const [x, y] of [
    [-1, 20],
    [41, 20],
    [20, -1],
    [20, 41],
  ]) {
    pointer("minus", "down");
    pointer("minus", "move", 1, 1);
    pointer("minus", "move", x, y, { pointerId: 2 });
    pointer("minus", "up", 0, 0, { pointerId: 2 });
    await advance(350);
    pointer("minus", "move", x, y);
    await advance(500);
  }
  expect(bpm()).toBe(88);
  pointer("minus", "down");
  pointer("minus", "cancel");
  await advance(500);
  expect(bpm()).toBe(87);
});
test("typing, stepping and holding respect both tempo limits", async () => {
  const { $, edit, pointer, key, bpm } = await openApp("broken");
  $("bpm").focus();
  edit("bpm", "207", "input");
  key("bpm", "ArrowDown");
  pointer("plus", "down");
  expect(bpm()).toBe(208);
  await advance(400);
  pointer("plus", "up");
  pointer("plus", "down");
  expect(vi.getTimerCount()).toBe(0);
  $("bpm").focus();
  edit("bpm", "", "input");
  key("bpm", "Enter");
  expect(bpm()).toBe(208);
  $("minus").click();
  expect(bpm()).toBe(207);
  $("bpm").focus();
  edit("bpm", "1", "input");
  key("bpm", "Enter");
  expect(bpm()).toBe(40);
});
test("keyboard shortcuts respect focused controls and an open dialog", async () => {
  const { $, key, bpm, win } = await openApp();
  key("instrument", "ArrowUp");
  expect(bpm()).toBe(97);
  key("instrument", "ArrowDown");
  key("instrument", "ArrowUp", { repeat: true });
  key("plus", "Enter");
  key("plus", " ", { code: "Space" });
  expect(bpm()).toBe(96);
  $("settings").click();
  expect($("panel").open).toBe(true);
  key("instrument", "ArrowUp");
  expect(bpm()).toBe(96);
  $("panel").getBoundingClientRect = () => ({ left: 10, right: 100, top: 10, bottom: 100 });
  for (const [clientX, clientY] of [
    [0, 50],
    [110, 50],
    [50, 0],
    [50, 110],
  ]) {
    $("settings").click();
    $("panel").dispatchEvent(new win.MouseEvent("click", { clientX: 50, clientY: 50 }));
    expect($("panel").open).toBe(true);
    $("panel").dispatchEvent(new win.MouseEvent("click", { clientX, clientY }));
    expect($("panel").open).toBe(false);
  }
  key("instrument", "Enter");
  await advance();
  expect($("play").getAttribute("aria-label")).toBe("Stop");
  key("play", " ", { code: "Space" });
  expect($("play").getAttribute("aria-label")).toBe("Start");
});
test("winding key opens bell settings and custom beats survive resizing", async () => {
  const { $, pointer, edit, sources } = await openApp();
  pointer("winder", "down");
  expect(document.activeElement).toBe($("pattern"));
  edit("pattern", "Custom");
  expect($("custom").hidden).toBe(false);
  edit("count", "15");
  expect($("accents").children.length).toBe(12);
  $("accents").children[1].click();
  edit("count", "2");
  expect($("accents").lastChild.getAttribute("aria-pressed")).toBe("true");
  $("panel").close();
  $("play").click();
  await advance();
  expect(sources).toHaveLength(2);
  expect(sources[0].buffer.name).toBe("tick");
  expect(sources[1].buffer.getChannelData(0).length).toBeGreaterThan(44100);
  $("play").click();
});
test("sliding the weight snaps to the scale unless disabled, and resumes a running clock", async () => {
  const { $, pointer, bpm } = await openApp();
  pointer("weight", "down");
  pointer("instrument", "move", 0, 6);
  pointer("instrument", "move", 0, 7);
  pointer("instrument", "up");
  expect(bpm()).toBe(100);
  expect($("play").getAttribute("aria-label")).toBe("Start");
  $("snap").click();
  $("play").click();
  await advance();
  pointer("weight", "down");
  pointer("instrument", "move", 0, 6);
  pointer("instrument", "up");
  await advance();
  expect(bpm()).toBe(103);
  expect($("play").getAttribute("aria-label")).toBe("Stop");
});
test("the pendulum can be pulled, caught and cancelled without a second pointer interfering", async () => {
  const { $, pointer } = await openApp();
  $("instrument").focus();
  pointer("instrument", "down", 0, 0, { button: 2 });
  pointer("instrument", "down", 0, 0, { isPrimary: false });
  pointer("instrument", "down");
  pointer("instrument", "down", 0, 0, { pointerId: 2 });
  pointer("instrument", "move", 100, 0, { pointerId: 2 });
  pointer("instrument", "up", 0, 0, { pointerId: 2 });
  pointer("instrument", "move", 300, 0);
  expect($("arm").getAttribute("transform")).toBe("rotate(24 210 438)");
  pointer("instrument", "up");
  await advance();
  expect($("play").getAttribute("aria-label")).toBe("Stop");
  pointer("instrument", "down");
  pointer("instrument", "up");
  expect($("play").getAttribute("aria-label")).toBe("Start");
  await advance(300);
  pointer("instrument", "down");
  pointer("instrument", "move", 6, 0);
  pointer("instrument", "up");
  expect($("play").getAttribute("aria-label")).toBe("Start");
  pointer("instrument", "down");
  pointer("instrument", "move", 2, 1);
  pointer("instrument", "up");
  await advance();
  expect($("play").getAttribute("aria-label")).toBe("Stop");
  pointer("instrument", "down");
  pointer("instrument", "cancel");
  await advance(300);
  expect($("arm").getAttribute("transform")).toBe("rotate(0 210 438)");
});
test("installation is offered only when the browser supplies a prompt", async () => {
  const { $, win } = await openApp();
  const event = new win.Event("beforeinstallprompt", { cancelable: true });
  event.prompt = vi.fn();
  expect($("install").hidden).toBe(true);
  win.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect($("install").hidden).toBe(false);
  $("install").click();
  expect(event.prompt).toHaveBeenCalledOnce();
  expect($("install").hidden).toBe(true);
});
test("audio decode failure uses one fallback tick and a delayed resume cannot restart a hidden page", async () => {
  const { $, win, audio, sources } = await openApp();
  audio.decodeAudioData.mockRejectedValueOnce(new Error("unsupported codec"));
  const pending = Promise.withResolvers();
  audio.resume.mockReturnValueOnce(pending.promise);
  $("play").click();
  win.dispatchEvent(new win.Event("pagehide"));
  pending.resolve();
  await advance();
  expect(sources).toHaveLength(0);
  $("play").click();
  await advance();
  audio.currentTime = 0.56;
  await advance(25);
  expect(sources).toHaveLength(2);
  expect(sources[0].buffer.getChannelData(0).length).toBe(5292);
  expect(sources[1].buffer).toBe(sources[0].buffer);
  expect(audio.decodeAudioData).toHaveBeenCalledOnce();
});
test("releasing a drag after playback starts from the keyboard does not duplicate the clock", async () => {
  const { pointer, key, sources, audio } = await openApp();
  pointer("instrument", "down");
  key("instrument", "Enter");
  await advance();
  pointer("instrument", "up");
  await advance();
  expect(audio.resume).toHaveBeenCalledOnce();
  expect(sources).toHaveLength(1);
});
test("the screen lock is reacquired after release and a stale release cannot clear its replacement", async () => {
  const { $, win } = await openApp();
  const first = { release: vi.fn() },
    second = { release: vi.fn() };
  const request = vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(second);
  Object.defineProperty(navigator, "wakeLock", { value: { request } });
  const visibility = () => document.dispatchEvent(new win.Event("visibilitychange"));
  visibility();
  expect(request).not.toHaveBeenCalled();
  $("play").click();
  await advance();
  expect(request).toHaveBeenCalledWith("screen");
  visibility();
  expect(request).toHaveBeenCalledTimes(1);
  first.onrelease();
  visibility();
  await advance();
  first.onrelease();
  $("play").click();
  expect(second.release).toHaveBeenCalledOnce();
});
test("a late screen lock is immediately released if playback stopped", async () => {
  const { $ } = await openApp();
  const pending = Promise.withResolvers();
  Object.defineProperty(navigator, "wakeLock", { value: { request: () => pending.promise } });
  $("play").click();
  await advance();
  $("play").click();
  const release = vi.fn();
  pending.resolve({ release });
  await advance();
  expect(release).toHaveBeenCalledOnce();
});
