import { Window } from "happy-dom";
import { vi } from "vite-plus/test";
import html from "../index.html?raw";

// Each test gets a fresh document, event listeners and storage.
export async function openApp(saved) {
  const win = new Window({
    url: "https://example.org/metronome/",
    settings: {
      disableJavaScriptEvaluation: true,
      disableCSSFileLoading: true,
      disableJavaScriptFileLoading: true,
    },
  });
  for (const name of ["window", "document", "navigator", "localStorage"])
    vi.stubGlobal(name, win[name]);
  vi.stubGlobal("getComputedStyle", win.getComputedStyle.bind(win));
  const media = win.matchMedia("(prefers-color-scheme: dark)");
  vi.stubGlobal("matchMedia", () => media);
  document.write(html);
  if (saved) localStorage.setItem("metronome-v2", saved);
  vi.resetModules();
  const $ = (id) => document.getElementById(id);
  win.Element.prototype.setPointerCapture = () => {};
  $("instrument").getScreenCTM = () => ({ inverse: () => new win.DOMMatrix() });
  vi.stubGlobal("DOMPoint", win.DOMPoint);
  vi.stubGlobal("requestAnimationFrame", (callback) =>
    setTimeout(() => callback(performance.now()), 16),
  );
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  const gain = vi.fn();
  const sources = [];
  const audio = {
    sampleRate: 44100,
    currentTime: 0,
    resume: vi.fn(),
    decodeAudioData: vi.fn().mockResolvedValue({ name: "tick" }),
    createGain: () => ({ connect() {}, gain: { setTargetAtTime: gain } }),
    createBuffer: (_, size) => {
      const data = new Float32Array(size);
      return { getChannelData: () => data };
    },
    createBufferSource: () => {
      const source = { connect() {}, start: vi.fn(), stop: vi.fn() };
      sources.push(source);
      return source;
    },
  };
  vi.stubGlobal(
    "AudioContext",
    class {
      constructor() {
        return audio;
      }
    },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ arrayBuffer: async () => new ArrayBuffer(0) }),
  );
  await import("../src/main");
  function pointer(id, type, x = 0, y = 0, options = {}) {
    $(id).dispatchEvent(
      new win.PointerEvent("pointer" + type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 1,
        clientX: x,
        clientY: y,
        ...options,
      }),
    );
  }
  function key(id, key, options = {}) {
    $(id).dispatchEvent(new win.KeyboardEvent("keydown", { bubbles: true, key, ...options }));
  }
  function edit(id, value, type = "change") {
    $(id).value = value;
    $(id).dispatchEvent(new win.Event(type));
  }
  return { $, win, audio, gain, sources, pointer, key, edit, bpm: () => Number($("bpm").value) };
}
