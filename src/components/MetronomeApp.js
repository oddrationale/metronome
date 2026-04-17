/**
 * Metronome App Component
 * Main orchestrating component that ties everything together
 */

import { metronomeStore } from "../state/metronome-store.js";
import {
  initAudio,
  resumeAudio,
  playTick,
  setVolume,
  getCurrentTime,
  scheduleTick,
} from "../utils/audio.js";

class MetronomeApp extends HTMLElement {
  /** @type {number | null} */
  #timerWorker = null;

  /** @type {number | null} */
  #animationFrame = null;

  /** @type {number} */
  #nextTickTime = 0;

  /** @type {number} */
  #lookAhead = 0.1; // 100ms lookahead

  /** @type {number} */
  #scheduleInterval = 25; // Check every 25ms

  /** @type {number | null} */
  #schedulerInterval = null;

  /** @type {() => void} */
  #boundOnThemeChange;

  /** @type {() => void} */
  #boundOnPlayingChange;

  /** @type {() => void} */
  #boundOnSettingsChange;

  /** @type {() => void} */
  #boundOnBeat;

  constructor() {
    super();
    this.#boundOnThemeChange = this.#onThemeChange.bind(this);
    this.#boundOnPlayingChange = this.#onPlayingChange.bind(this);
    this.#boundOnSettingsChange = this.#onSettingsChange.bind(this);
    this.#boundOnBeat = this.#onBeat.bind(this);
  }

  async connectedCallback() {
    if (this.querySelector(".metronome-container")) return;

    // Initialize audio system
    await initAudio();
    setVolume(metronomeStore.volume);

    this.render();
    this.#bindEvents();
    this.#applyTheme();

    metronomeStore.addEventListener("themeChange", this.#boundOnThemeChange);
    metronomeStore.addEventListener(
      "playingChange",
      this.#boundOnPlayingChange
    );
    metronomeStore.addEventListener(
      "settingsChange",
      this.#boundOnSettingsChange
    );
    metronomeStore.addEventListener("beat", this.#boundOnBeat);
  }

  disconnectedCallback() {
    metronomeStore.removeEventListener("themeChange", this.#boundOnThemeChange);
    metronomeStore.removeEventListener(
      "playingChange",
      this.#boundOnPlayingChange
    );
    metronomeStore.removeEventListener(
      "settingsChange",
      this.#boundOnSettingsChange
    );
    metronomeStore.removeEventListener("beat", this.#boundOnBeat);

    this.#stopScheduler();
  }

  render() {
    this.innerHTML = `
      <button class="settings-button" aria-label="Open settings" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
        </svg>
      </button>
      
      <div class="metronome-container">
        <tempo-markings></tempo-markings>
        <bpm-display></bpm-display>
        <metronome-pendulum></metronome-pendulum>
        <beat-indicator></beat-indicator>
        <p class="tap-instruction">Tap anywhere to start/stop</p>
      </div>
      
      <metronome-settings></metronome-settings>
    `;
  }

  #bindEvents() {
    const settingsBtn = /** @type {HTMLElement | null} */ (
      this.querySelector(".settings-button")
    );
    const settingsPanel =
      /** @type {HTMLElement & { toggle: () => void, close: () => void } | null} */ (
        this.querySelector("metronome-settings")
      );
    const pendulum =
      /** @type {HTMLElement & { flashTick: () => void } | null} */ (
        this.querySelector("metronome-pendulum")
      );
    const container = this.querySelector(".metronome-container");

    // Settings button
    settingsBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      settingsPanel?.toggle();
    });

    // Close settings when done
    settingsPanel?.addEventListener("close", () => {
      settingsBtn?.focus();
    });

    // Pendulum toggle event
    pendulum?.addEventListener("toggle", async () => {
      await resumeAudio();
      metronomeStore.togglePlaying();
    });

    // Pendulum tick event (manual dragging)
    pendulum?.addEventListener("tick", () => {
      this.#playTickSound();
    });

    // Click on container to toggle (but not on interactive elements)
    container?.addEventListener("click", async (e) => {
      const target = /** @type {HTMLElement} */ (e.target);

      // Ignore clicks on buttons and interactive elements
      if (
        target.closest("button") ||
        target.closest("bpm-display") ||
        target.closest("metronome-settings") ||
        target.closest(".pendulum-weight")
      ) {
        return;
      }

      await resumeAudio();
      metronomeStore.togglePlaying();
    });

    // Keyboard shortcut: Space to toggle
    document.addEventListener("keydown", async (e) => {
      const target = /** @type {HTMLElement | null} */ (e.target);
      if (
        e.code === "Space" &&
        target &&
        !target.closest("input, button, [contenteditable]")
      ) {
        e.preventDefault();
        await resumeAudio();
        metronomeStore.togglePlaying();
      }
    });
  }

  #onThemeChange() {
    this.#applyTheme();
  }

  #applyTheme() {
    document.documentElement.dataset.theme = metronomeStore.theme;
  }

  #onPlayingChange() {
    if (metronomeStore.isPlaying) {
      this.#startScheduler();
    } else {
      this.#stopScheduler();
    }

    // Update instruction text
    const instruction = this.querySelector(".tap-instruction");
    if (instruction) {
      instruction.textContent = metronomeStore.isPlaying
        ? "Tap anywhere to stop"
        : "Tap anywhere to start/stop";
    }
  }

  #onSettingsChange() {
    setVolume(metronomeStore.volume);
  }

  #onBeat() {
    this.#triggerVisualCue();

    // Flash pendulum weight
    const pendulum =
      /** @type {HTMLElement & { flashTick: () => void } | null} */ (
        this.querySelector("metronome-pendulum")
      );
    pendulum?.flashTick();
  }

  #startScheduler() {
    if (this.#schedulerInterval) return;

    this.#nextTickTime = getCurrentTime();
    metronomeStore.resetBeat();

    // Play first beat immediately
    this.#playTickSound();
    metronomeStore.nextBeat();

    // Calculate next tick time
    this.#nextTickTime = getCurrentTime() + this.#getSecondsPerBeat();

    // Start scheduler loop
    this.#schedulerInterval = window.setInterval(() => {
      this.#scheduler();
    }, this.#scheduleInterval);
  }

  #stopScheduler() {
    if (this.#schedulerInterval) {
      clearInterval(this.#schedulerInterval);
      this.#schedulerInterval = null;
    }
  }

  #scheduler() {
    const currentTime = getCurrentTime();

    // Schedule ticks that fall within the lookahead window
    while (this.#nextTickTime < currentTime + this.#lookAhead) {
      const isAccent = metronomeStore.isCurrentBeatAccented();
      scheduleTick(isAccent ? "accent" : "normal", this.#nextTickTime);

      // Schedule visual update
      const delay = (this.#nextTickTime - currentTime) * 1000;
      setTimeout(() => {
        if (metronomeStore.isPlaying) {
          metronomeStore.nextBeat();
        }
      }, Math.max(0, delay));

      this.#nextTickTime += this.#getSecondsPerBeat();
    }
  }

  #getSecondsPerBeat() {
    return 60 / metronomeStore.bpm;
  }

  #playTickSound() {
    const isAccent = metronomeStore.isCurrentBeatAccented();
    playTick(isAccent ? "accent" : "normal");
    this.#triggerVisualCue();
  }

  #triggerVisualCue() {
    const visualCue = metronomeStore.visualCue;
    if (visualCue === "off") return;

    document.body.classList.remove("flash", "pulse");

    // Trigger reflow
    void document.body.offsetWidth;

    document.body.classList.add(visualCue);
  }
}

export const registerMetronomeApp = () =>
  customElements.define("metronome-app", MetronomeApp);
