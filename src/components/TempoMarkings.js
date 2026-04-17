/**
 * Tempo Markings Component
 * Shows traditional tempo name based on current BPM
 */

import { metronomeStore } from "../state/metronome-store.js";
import { TEMPO_MARKINGS } from "../utils/constants.js";

class TempoMarkings extends HTMLElement {
  /** @type {() => void} */
  #boundUpdate;

  constructor() {
    super();
    this.#boundUpdate = this.update.bind(this);
  }

  connectedCallback() {
    if (this.querySelector(".tempo-marking")) return;
    this.render();
    metronomeStore.addEventListener("bpmChange", this.#boundUpdate);
    metronomeStore.addEventListener("settingsChange", this.#boundUpdate);
  }

  disconnectedCallback() {
    metronomeStore.removeEventListener("bpmChange", this.#boundUpdate);
    metronomeStore.removeEventListener("settingsChange", this.#boundUpdate);
  }

  render() {
    this.innerHTML = `<div class="tempo-marking">${this.#getTempoName()}</div>`;
    this.update();
  }

  update() {
    const marking = this.querySelector(".tempo-marking");
    if (!marking) return;

    marking.textContent = this.#getTempoName();
    marking.classList.toggle("hidden", !metronomeStore.showTempoMarkings);
  }

  /**
   * Get tempo marking name for current BPM
   * @returns {string}
   */
  #getTempoName() {
    const bpm = metronomeStore.bpm;

    for (const marking of TEMPO_MARKINGS) {
      if (bpm >= marking.minBpm && bpm <= marking.maxBpm) {
        return marking.name;
      }
    }

    // Fallback
    if (bpm < TEMPO_MARKINGS[0].minBpm) {
      return TEMPO_MARKINGS[0].name;
    }
    return TEMPO_MARKINGS[TEMPO_MARKINGS.length - 1].name;
  }
}

export const registerTempoMarkings = () =>
  customElements.define("tempo-markings", TempoMarkings);
