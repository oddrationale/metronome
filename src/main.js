import { instrument } from "./instrument";
import { Clock } from "./clock";
import { position, tempo, clamp, marking } from "./scale";

const $ = (id) => document.getElementById(id);
const state = {
  bpm: 96,
  theme: "system",
  volume: 80,
  pattern: "0",
  accents: [true, false, false, false],
  snap: true,
  muted: false,
};
const key = "metronome-v2";
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)));
} catch {}
const darkMode = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const dark = state.theme === "system" ? darkMode.matches : state.theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(
    document.documentElement,
  )
    .getPropertyValue("--ground")
    .trim();
}
darkMode.addEventListener("change", applyTheme);
applyTheme();
$("theme").value = state.theme;
$("theme").onchange = (event) => {
  state.theme = event.target.value;
  applyTheme();
  render();
};
const clock = new Clock(state);
const svg = $("instrument");
svg.innerHTML = instrument();
function render() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {}
  $("weight").setAttribute("transform", `translate(210 ${position(state.bpm)})`);
  $("bpm").value = state.bpm;
  $("bpm").style.width = String(state.bpm).length + "ch";
  $("marking").textContent = marking(state.bpm);
  $("pattern").value = state.pattern;

  $("custom").hidden = state.pattern !== "Custom";
  $("volume").value = state.volume;
  $("mute").classList.toggle("quiet", state.muted);
  $("mute").title = state.muted ? "Unmute" : "Mute";
  $("mute").setAttribute("aria-label", $("mute").title);
  $("snap").checked = state.snap;
  $("count").value = state.accents.length;
  clock.volume();
}
function custom() {
  $("accents").replaceChildren(
    ...state.accents.map((active, i) => {
      const b = document.createElement("button");
      b.textContent = i + 1;
      b.setAttribute("aria-pressed", active);
      b.onclick = () => {
        state.accents[i] = !state.accents[i];
        b.setAttribute("aria-pressed", state.accents[i]);
        clock.update();
        render();
      };
      return b;
    }),
  );
}
custom();
render();
function change(n) {
  state.bpm = clamp(Math.round(n), 40, 208);
  clock.update();
  render();
}
function bindTempoButton(button, step) {
  let timer;
  let pointer;
  function adjust() {
    const next = clamp(state.bpm + step, 40, 208);
    if (next === state.bpm) return false;
    change(next);
    return true;
  }
  function cancel() {
    clearTimeout(timer);
    pointer = undefined;
  }
  button.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    // Commit a typed tempo before the first step changes the display.
    $("bpm").blur();
    cancel();
    pointer = event.pointerId;
    button.setPointerCapture(pointer);
    const start = performance.now();
    function repeat() {
      if (adjust()) timer = setTimeout(repeat, performance.now() - start < 1200 ? 85 : 40);
    }
    if (adjust()) timer = setTimeout(repeat, 350);
  };
  button.onpointermove = (event) => {
    if (event.pointerId !== pointer) return;
    // Touch capture keeps delivering events even after a finger slides away.
    const { left, right, top, bottom } = button.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    )
      cancel();
  };
  button.onpointerup =
    button.onpointercancel =
    button.onlostpointercapture =
      (event) => {
        if (event.pointerId === pointer) cancel();
      };
  window.addEventListener("blur", cancel);
  document.addEventListener("visibilitychange", cancel);
  // Pointer presses already stepped on contact. Keep native keyboard and assistive clicks.
  button.onclick = (event) => {
    if (event.detail === 0) adjust();
  };
}
bindTempoButton($("minus"), -1);
bindTempoButton($("plus"), 1);
$("bpm").oninput = (e) => {
  e.target.style.width = Math.max(2, e.target.value.length) + "ch";
};
$("bpm").onfocus = (e) => e.target.select();
$("bpm").onblur = (e) => change(Number(e.target.value) || state.bpm);
$("bpm").onkeydown = (e) => {
  if (e.key === "Enter") e.target.blur();
};
$("mute").onclick = () => {
  state.muted = !state.muted;
  render();
};
$("volume").oninput = (e) => {
  state.volume = Number(e.target.value);
  state.muted = false;
  render();
};
$("snap").onchange = (e) => {
  state.snap = e.target.checked;
  render();
};
$("pattern").onchange = (e) => {
  state.pattern = e.target.value;
  clock.update();
  render();
};
$("count").onchange = (e) => {
  const length = clamp(Math.round(Number(e.target.value)), 1, 12);
  state.accents = Array.from({ length }, (_, i) => state.accents[i] ?? false);
  custom();
  clock.update();
  render();
};
$("settings").onclick = () => $("panel").showModal();

$("panel").onclick = (e) => {
  const { left, right, top, bottom } = $("panel").getBoundingClientRect();
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom)
    $("panel").close();
};
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  $("install").hidden = false;
  $("install").onclick = () => {
    e.prompt();
    $("install").hidden = true;
  };
});

let angle = 0,
  frame,
  direction = 1,
  drag,
  request = 0,
  releaseTime;
function rotate(a) {
  angle = a;
  $("arm").setAttribute("transform", `rotate(${a} 210 438)`);
}
function animate() {
  const t = clock.ctx.currentTime - (clock.ctx.outputLatency || 0);
  if (t >= releaseTime) rotate(direction * 24 * Math.sin(Math.PI * clock.phase(t)));
  frame = requestAnimationFrame(animate);
}
function transport(active) {
  $("play").setAttribute("aria-label", active ? "Stop" : "Start");
  $("symbol").setAttribute("d", active ? "M5 5H19V19H5Z" : "M6 4v16l14-8Z");
}
let wake;
async function keepAwake() {
  if (!navigator.wakeLock || !clock.running || document.hidden || wake) return;
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (!clock.running || wake) {
      await lock.release();
      return;
    }
    wake = lock;
    lock.onrelease = () => {
      if (wake === lock) wake = null;
    };
  } catch {
    /* Power saving mode may block screen locks. */
  }
}
document.addEventListener("visibilitychange", keepAwake);
function settle() {
  const initial = angle;
  const begin = performance.now();
  function move(now) {
    const t = clamp((now - begin) / 260, 0, 1);
    rotate(initial * (1 - t) ** 2 * Math.cos(t * 4));
    if (t < 1) frame = requestAnimationFrame(move);
  }
  frame = requestAnimationFrame(move);
}
function stop() {
  wake?.release();
  wake = null;
  request++;
  clock.stop();
  cancelAnimationFrame(frame);
  if (drag || !angle) rotate(0);
  else settle();
  transport(false);
}
async function start(from = 0) {
  if (clock.running) return;
  const id = ++request;
  await clock.unlock();
  if (id !== request) return;
  cancelAnimationFrame(frame);
  rotate(from);
  direction = from > 0 ? -1 : 1;
  clock.start(Math.asin(Math.abs(from) / 24) / Math.PI);
  keepAwake();
  releaseTime = clock.ctx.currentTime + 0.025;
  transport(true);
  animate();
}
function toggle() {
  if (clock.running) stop();
  else start();
}
$("play").onclick = toggle;
document.addEventListener("keydown", (e) => {
  if ($("panel").open || e.target.matches("input,select") || e.repeat) return;
  if (e.target.matches("button") && e.key === "Enter") return;
  if (e.code === "Space" && e.target.matches("button") && e.target !== $("play")) return;
  if (e.code === "Space" || e.key === "Enter") {
    e.preventDefault();
    toggle();
  }
  if (e.key === "ArrowUp" || e.key === "ArrowDown")
    change(state.bpm + (e.key === "ArrowUp" ? 1 : -1));
});
function point(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
svg.onpointerdown = (e) => {
  if (drag || e.button !== 0 || !e.isPrimary) return;
  if (document.activeElement === svg) svg.blur();
  if (e.target.closest("#winder")) {
    $("panel").showModal();
    $("pattern").focus();
    return;
  }
  cancelAnimationFrame(frame);
  const p = point(e);
  drag = {
    id: e.pointerId,
    p,
    angle,
    weight: !!e.target.closest("#weight"),
    y: position(state.bpm),
    playing: clock.running,
  };
  svg.setPointerCapture(e.pointerId);
  if (clock.running) {
    stop();
    rotate(drag.angle);
  } else request++;
};
svg.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  const p = point(e);
  const dx = p.x - drag.p.x,
    dy = p.y - drag.p.y;
  if (!drag.mode) {
    if (Math.hypot(dx, dy) < 5) return;
    drag.mode = drag.weight && Math.abs(dy) > Math.abs(dx) ? "slide" : "swing";
  }
  if (drag.mode === "slide") {
    const bpm = tempo(
      drag.y + dy * Math.cos((angle * Math.PI) / 180) - dx * Math.sin((angle * Math.PI) / 180),
      state.snap,
    );
    if (bpm !== state.bpm) change(bpm);
  } else
    rotate(
      clamp(drag.angle + (Math.atan2(dx, Math.max(80, 438 - drag.p.y)) * 180) / Math.PI, -24, 24),
    );
};
svg.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return;
  const { mode, playing } = drag;
  drag = null;
  if (mode === "swing" ? Math.abs(angle) > 3 : mode === "slide" ? playing : !playing) start(angle);
  else stop();
};
svg.onpointercancel = () => {
  drag = null;
  stop();
};
window.addEventListener("pagehide", stop);
