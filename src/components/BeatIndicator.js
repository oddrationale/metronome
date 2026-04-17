/**
 * Beat Indicator Component
 * Shows current beat position for time signatures
 */

import { metronomeStore } from "../state/metronome-store.js";
import { BEATS_PER_PATTERN, BEAT_PATTERNS } from "../utils/constants.js";

class BeatIndicator extends HTMLElement {
  /** @type {() => void} */
  #boundOnBeat;

  /** @type {() => void} */
  #boundOnSettingsChange;

  /** @type {() => void} */
  #boundOnPlayingChange;

  constructor() {
    super();
    this.#boundOnBeat = this.#onBeat.bind(this);
    this.#boundOnSettingsChange = this.#onSettingsChange.bind(this);
    this.#boundOnPlayingChange = this.#onPlayingChange.bind(this);
  }

  connectedCallback() {
    if (this.querySelector(".beat-indicator")) return;
    this.render();
    metronomeStore.addEventListener("beat", this.#boundOnBeat);
    metronomeStore.addEventListener(
      "settingsChange",
      this.#boundOnSettingsChange
    );
    metronomeStore.addEventListener(
      "playingChange",
      this.#boundOnPlayingChange
    );
  }

  disconnectedCallback() {
    metronomeStore.removeEventListener("beat", this.#boundOnBeat);
    metronomeStore.removeEventListener(
      "settingsChange",
      this.#boundOnSettingsChange
    );
    metronomeStore.removeEventListener(
      "playingChange",
      this.#boundOnPlayingChange
    );
  }

  render() {
    const pattern = metronomeStore.beatPattern;
    const numBeats = BEATS_PER_PATTERN[pattern];
    const accents = pattern === "simple" ? [] : BEAT_PATTERNS[pattern];

    if (pattern === "simple") {
      this.innerHTML = '<div class="beat-indicator"></div>';
      return;
    }

    const dots = Array.from({ length: numBeats }, (_, i) => {
      const isAccent = accents.includes(i + 1);
      return `<div class="beat-dot ${
        isAccent ? "accent" : ""
      }" data-beat="${i}"></div>`;
    }).join("");

    this.innerHTML = `<div class="beat-indicator">${dots}</div>`;
  }

  #onBeat() {
    const currentBeat = metronomeStore.currentBeat;

    this.querySelectorAll(".beat-dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === currentBeat);
    });
  }

  #onSettingsChange() {
    // Re-render if beat pattern changed
    this.render();
  }

  #onPlayingChange() {
    if (!metronomeStore.isPlaying) {
      // Reset all dots when stopped
      this.querySelectorAll(".beat-dot").forEach((dot) => {
        dot.classList.remove("active");
      });
    }
  }
}

export const registerBeatIndicator = () =>
  customElements.define("beat-indicator", BeatIndicator);
