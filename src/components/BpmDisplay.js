/**
 * BPM Display Component
 * Shows current BPM with increment/decrement buttons and direct input
 */

import { metronomeStore } from "../state/metronome-store.js";
import { MIN_BPM, MAX_BPM } from "../utils/constants.js";

class BpmDisplay extends HTMLElement {
  /** @type {boolean} */
  #isEditing = false;

  /** @type {number | null} */
  #holdInterval = null;

  /** @type {number | null} */
  #holdTimeout = null;

  /** @type {() => void} */
  #boundOnBpmChange;

  constructor() {
    super();
    this.#boundOnBpmChange = this.#onBpmChange.bind(this);
  }

  connectedCallback() {
    if (this.querySelector(".bpm-container")) return;
    this.render();
    this.#bindEvents();
    metronomeStore.addEventListener("bpmChange", this.#boundOnBpmChange);
  }

  disconnectedCallback() {
    metronomeStore.removeEventListener("bpmChange", this.#boundOnBpmChange);
    this.#clearHold();
  }

  render() {
    this.innerHTML = `
      <div class="bpm-container">
        <button class="bpm-button decrement" aria-label="Decrease tempo" type="button">−</button>
        <span class="bpm-value" tabindex="0" role="button" aria-label="Current tempo, click to edit">${metronomeStore.bpm}</span>
        <span class="bpm-label">BPM</span>
        <button class="bpm-button increment" aria-label="Increase tempo" type="button">+</button>
      </div>
    `;
  }

  #bindEvents() {
    const decrementBtn = /** @type {HTMLElement | null} */ (
      this.querySelector(".decrement")
    );
    const incrementBtn = /** @type {HTMLElement | null} */ (
      this.querySelector(".increment")
    );
    const bpmValue = /** @type {HTMLElement | null} */ (
      this.querySelector(".bpm-value")
    );

    // Decrement button
    decrementBtn?.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.#startHold(() => metronomeStore.decrementBpm());
    });
    decrementBtn?.addEventListener("pointerup", () => this.#clearHold());
    decrementBtn?.addEventListener("pointerleave", () => this.#clearHold());
    decrementBtn?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        metronomeStore.decrementBpm();
      }
    });

    // Increment button
    incrementBtn?.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.#startHold(() => metronomeStore.incrementBpm());
    });
    incrementBtn?.addEventListener("pointerup", () => this.#clearHold());
    incrementBtn?.addEventListener("pointerleave", () => this.#clearHold());
    incrementBtn?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        metronomeStore.incrementBpm();
      }
    });

    // BPM value - click to edit
    bpmValue?.addEventListener("click", () => this.#startEditing());
    bpmValue?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.#startEditing();
      }
    });
  }

  /**
   * Start hold-to-repeat functionality
   * @param {() => void} action
   */
  #startHold(action) {
    action(); // Immediate first action

    // Start repeating after delay
    this.#holdTimeout = window.setTimeout(() => {
      this.#holdInterval = window.setInterval(action, 80);
    }, 400);
  }

  #clearHold() {
    if (this.#holdTimeout) {
      clearTimeout(this.#holdTimeout);
      this.#holdTimeout = null;
    }
    if (this.#holdInterval) {
      clearInterval(this.#holdInterval);
      this.#holdInterval = null;
    }
  }

  #startEditing() {
    if (this.#isEditing) return;
    this.#isEditing = true;

    const bpmValue = this.querySelector(".bpm-value");
    if (!bpmValue) return;

    const currentBpm = metronomeStore.bpm;
    const input = document.createElement("input");
    input.type = "number";
    input.className = "bpm-input";
    input.value = String(currentBpm);
    input.min = String(MIN_BPM);
    input.max = String(MAX_BPM);
    input.inputMode = "numeric";
    input.pattern = "[0-9]*";
    input.setAttribute("aria-label", "Enter tempo");

    bpmValue.replaceWith(input);
    input.focus();
    input.select();

    const finishEditing = () => {
      if (!this.#isEditing) return;
      this.#isEditing = false;

      const value = parseInt(input.value, 10);
      if (!isNaN(value)) {
        metronomeStore.setBpm(value);
      }

      const newSpan = document.createElement("span");
      newSpan.className = "bpm-value";
      newSpan.tabIndex = 0;
      newSpan.setAttribute("role", "button");
      newSpan.setAttribute("aria-label", "Current tempo, click to edit");
      newSpan.textContent = String(metronomeStore.bpm);

      input.replaceWith(newSpan);

      // Rebind click event
      newSpan.addEventListener("click", () => this.#startEditing());
      newSpan.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.#startEditing();
        }
      });
    };

    input.addEventListener("blur", finishEditing);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        finishEditing();
      } else if (e.key === "Escape") {
        e.preventDefault();
        input.value = String(currentBpm);
        finishEditing();
      }
    });
  }

  #onBpmChange() {
    if (this.#isEditing) return;
    const bpmValue = this.querySelector(".bpm-value");
    if (bpmValue) {
      bpmValue.textContent = String(metronomeStore.bpm);
    }
  }
}

export const registerBpmDisplay = () =>
  customElements.define("bpm-display", BpmDisplay);
