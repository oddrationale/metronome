/**
 * Metronome Pendulum Component
 * SVG-based pendulum with animation and interaction
 */

import { metronomeStore } from "../state/metronome-store.js";
import {
  calculateSwingAngle,
  calculateWeightY,
  calculateBpmFromPosition,
  clampBpm,
} from "../utils/physics.js";
import { PENDULUM, MIN_BPM, MAX_BPM } from "../utils/constants.js";

class MetronomePendulum extends HTMLElement {
  /** @type {boolean} */
  #isDraggingPendulum = false;

  /** @type {boolean} */
  #isDraggingWeight = false;

  /** @type {number} */
  #dragStartY = 0;

  /** @type {number} */
  #weightStartY = 0;

  /** @type {() => void} */
  #boundOnBpmChange;

  /** @type {() => void} */
  #boundOnPlayingChange;

  /** @type {(e: PointerEvent) => void} */
  #boundOnPointerMove;

  /** @type {(e: PointerEvent) => void} */
  #boundOnPointerUp;

  constructor() {
    super();
    this.#boundOnBpmChange = this.#onBpmChange.bind(this);
    this.#boundOnPlayingChange = this.#onPlayingChange.bind(this);
    this.#boundOnPointerMove = this.#onPointerMove.bind(this);
    this.#boundOnPointerUp = this.#onPointerUp.bind(this);
  }

  connectedCallback() {
    if (this.querySelector(".pendulum-svg")) return;
    this.render();
    this.#bindEvents();
    this.#updateAnimation();
    metronomeStore.addEventListener("bpmChange", this.#boundOnBpmChange);
    metronomeStore.addEventListener(
      "playingChange",
      this.#boundOnPlayingChange
    );
  }

  disconnectedCallback() {
    metronomeStore.removeEventListener("bpmChange", this.#boundOnBpmChange);
    metronomeStore.removeEventListener(
      "playingChange",
      this.#boundOnPlayingChange
    );
    document.removeEventListener("pointermove", this.#boundOnPointerMove);
    document.removeEventListener("pointerup", this.#boundOnPointerUp);
  }

  render() {
    const weightY = calculateWeightY(metronomeStore.bpm);

    this.innerHTML = `
      <svg class="pendulum-svg interactive" viewBox="0 0 200 350" aria-label="Metronome pendulum">
        <!-- Metronome Body -->
        <defs>
          <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:var(--metronome-body)" />
            <stop offset="50%" style="stop-color:var(--metronome-body-light)" />
            <stop offset="100%" style="stop-color:var(--metronome-body)" />
          </linearGradient>
        </defs>
        
        <!-- Main pyramidal body -->
        <path class="metronome-body-main" 
              d="M 100 50 L 45 340 L 155 340 Z" 
              fill="url(#bodyGradient)" />
        
        <!-- Face plate -->
        <path class="metronome-body-face" 
              d="M 100 70 L 60 320 L 140 320 Z" 
              fill="var(--metronome-body-light)" 
              opacity="0.3" />
        
        <!-- Scale markings area -->
        <g class="tempo-scale" transform="translate(100, 80)">
          ${this.#renderScaleMarkings()}
        </g>
        
        <!-- Pendulum assembly -->
        <g class="pendulum-group resting" transform-origin="${
          PENDULUM.PIVOT_X
        } ${PENDULUM.PIVOT_Y}">
          <!-- Rod -->
          <line class="pendulum-rod" 
                x1="${PENDULUM.PIVOT_X}" 
                y1="${PENDULUM.PIVOT_Y}" 
                x2="${PENDULUM.PIVOT_X}" 
                y2="${PENDULUM.PIVOT_Y + PENDULUM.ROD_LENGTH}" />
          
          <!-- Weight -->
          <ellipse class="pendulum-weight" 
                   cx="${PENDULUM.PIVOT_X}" 
                   cy="${PENDULUM.PIVOT_Y + weightY}" 
                   rx="${PENDULUM.WEIGHT_RADIUS}" 
                   ry="${PENDULUM.WEIGHT_RADIUS * 0.7}" />
          
          <!-- Top weight marker (above pivot) -->
          <circle class="pendulum-top-weight"
                  cx="${PENDULUM.PIVOT_X}"
                  cy="${PENDULUM.PIVOT_Y - 25}"
                  r="8"
                  fill="var(--pendulum-weight)" />
        </g>
        
        <!-- Pivot point (rendered on top) -->
        <circle class="pendulum-pivot" 
                cx="${PENDULUM.PIVOT_X}" 
                cy="${PENDULUM.PIVOT_Y}" 
                r="8" />
      </svg>
    `;
  }

  #renderScaleMarkings() {
    const markings = [
      { bpm: 40, label: "40" },
      { bpm: 60, label: "60" },
      { bpm: 80, label: "80" },
      { bpm: 100, label: "100" },
      { bpm: 120, label: "120" },
      { bpm: 152, label: "152" },
      { bpm: 184, label: "184" },
      { bpm: 208, label: "208" },
    ];

    return markings
      .map(({ bpm, label }) => {
        const y = this.#bpmToScaleY(bpm);
        return `
        <line class="tempo-mark-line" x1="-20" y1="${y}" x2="-12" y2="${y}" />
        <text class="tempo-mark" x="-25" y="${
          y + 3
        }" text-anchor="end">${label}</text>
        <line class="tempo-mark-line" x1="12" y1="${y}" x2="20" y2="${y}" />
      `;
      })
      .join("");
  }

  /**
   * Convert BPM to Y position on scale
   * @param {number} bpm
   * @returns {number}
   */
  #bpmToScaleY(bpm) {
    const ratio = (bpm - MIN_BPM) / (MAX_BPM - MIN_BPM);
    // Scale goes from y=180 (slow/bottom) to y=0 (fast/top)
    return 180 - ratio * 180;
  }

  #bindEvents() {
    const svg = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-svg")
    );
    const pendulumGroup = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-group")
    );
    const weight = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-weight")
    );

    // Weight dragging (only when stopped)
    weight?.addEventListener("pointerdown", (e) => {
      if (metronomeStore.isPlaying && !this.#isDraggingPendulum) return;
      e.stopPropagation();
      e.preventDefault();
      this.#startWeightDrag(e);
    });

    // Pendulum dragging
    pendulumGroup?.addEventListener("pointerdown", (e) => {
      if (e.target === weight) return; // Let weight handler take over
      e.preventDefault();
      this.#startPendulumDrag(e);
    });

    // Click on SVG to toggle play
    svg?.addEventListener("click", (e) => {
      if (this.#isDraggingPendulum || this.#isDraggingWeight) return;
      if (e.target === weight) return;
      this.dispatchEvent(new CustomEvent("toggle", { bubbles: true }));
    });
  }

  /**
   * @param {PointerEvent} e
   */
  #startWeightDrag(e) {
    this.#isDraggingWeight = true;
    this.#dragStartY = e.clientY;

    const weight = this.querySelector(".pendulum-weight");
    const currentCy = parseFloat(weight?.getAttribute("cy") || "0");
    this.#weightStartY = currentCy;

    weight?.classList.add("dragging");

    document.addEventListener("pointermove", this.#boundOnPointerMove);
    document.addEventListener("pointerup", this.#boundOnPointerUp);
  }

  /**
   * @param {PointerEvent} e
   */
  #startPendulumDrag(e) {
    this.#isDraggingPendulum = true;
    this.#dragStartY = e.clientY;

    const pendulumGroup = this.querySelector(".pendulum-group");
    pendulumGroup?.classList.remove("swinging", "resting");
    pendulumGroup?.classList.add("dragging");

    document.addEventListener("pointermove", this.#boundOnPointerMove);
    document.addEventListener("pointerup", this.#boundOnPointerUp);
  }

  /**
   * @param {PointerEvent} e
   */
  #onPointerMove(e) {
    if (this.#isDraggingWeight) {
      this.#handleWeightDrag(e);
    } else if (this.#isDraggingPendulum) {
      this.#handlePendulumDrag(e);
    }
  }

  /**
   * @param {PointerEvent} e
   */
  #handleWeightDrag(e) {
    const deltaY = e.clientY - this.#dragStartY;
    const svg = this.querySelector(".pendulum-svg");
    if (!svg) return;

    // Convert screen pixels to SVG units
    const rect = svg.getBoundingClientRect();
    const scale = 350 / rect.height;
    const svgDeltaY = deltaY * scale;

    // Calculate new weight position
    let newY = this.#weightStartY + svgDeltaY;

    // Clamp to valid range
    const minY = PENDULUM.PIVOT_Y + PENDULUM.ROD_LENGTH * 0.4;
    const maxY = PENDULUM.PIVOT_Y + PENDULUM.ROD_LENGTH * 0.85;
    newY = Math.max(minY, Math.min(maxY, newY));

    // Update weight position
    const weight = this.querySelector(".pendulum-weight");
    weight?.setAttribute("cy", String(newY));

    // Calculate and preview BPM
    const position = (newY - minY) / (maxY - minY);
    const bpm = calculateBpmFromPosition(position);

    // Emit preview event for BPM display
    this.dispatchEvent(
      new CustomEvent("bpmPreview", {
        detail: { bpm: clampBpm(bpm) },
        bubbles: true,
      })
    );
  }

  /**
   * @param {PointerEvent} e
   */
  #handlePendulumDrag(e) {
    const svg = this.querySelector(".pendulum-svg");
    const pendulumGroup = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-group")
    );
    if (!svg || !pendulumGroup) return;

    const rect = svg.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;

    // Calculate angle based on horizontal position from center
    const deltaX = e.clientX - centerX;
    const maxAngle = calculateSwingAngle(metronomeStore.bpm);
    let angle = (deltaX / (rect.width / 2)) * maxAngle;
    angle = Math.max(-maxAngle, Math.min(maxAngle, angle));

    pendulumGroup.style.transform = `rotate(${angle}deg)`;

    // Check if crossing center - play tick
    const wasLeft = this.#lastDragAngle < 0;
    const wasRight = this.#lastDragAngle > 0;
    const isLeft = angle < 0;
    const isRight = angle > 0;

    if ((wasLeft && isRight) || (wasRight && isLeft)) {
      this.dispatchEvent(new CustomEvent("tick", { bubbles: true }));
    }

    this.#lastDragAngle = angle;
  }

  /** @type {number} */
  #lastDragAngle = 0;

  /**
   * @param {PointerEvent} e
   */
  #onPointerUp(e) {
    document.removeEventListener("pointermove", this.#boundOnPointerMove);
    document.removeEventListener("pointerup", this.#boundOnPointerUp);

    if (this.#isDraggingWeight) {
      this.#finishWeightDrag();
    } else if (this.#isDraggingPendulum) {
      this.#finishPendulumDrag();
    }
  }

  #finishWeightDrag() {
    this.#isDraggingWeight = false;

    const weight = this.querySelector(".pendulum-weight");
    weight?.classList.remove("dragging");

    // Get final position and update BPM
    const cy = parseFloat(weight?.getAttribute("cy") || "0");
    const minY = PENDULUM.PIVOT_Y + PENDULUM.ROD_LENGTH * 0.4;
    const maxY = PENDULUM.PIVOT_Y + PENDULUM.ROD_LENGTH * 0.85;
    const position = (cy - minY) / (maxY - minY);

    const bpm = calculateBpmFromPosition(position);
    metronomeStore.setBpm(bpm, true); // Snap if in discrete mode
  }

  #finishPendulumDrag() {
    this.#isDraggingPendulum = false;

    const pendulumGroup = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-group")
    );
    pendulumGroup?.classList.remove("dragging");
    pendulumGroup?.style.removeProperty("transform");

    // If was playing, resume animation; otherwise return to rest
    if (metronomeStore.isPlaying) {
      this.#updateAnimation();
    } else {
      pendulumGroup?.classList.add("resting");
    }

    this.#lastDragAngle = 0;
  }

  #onBpmChange() {
    this.#updateWeightPosition();
    this.#updateAnimation();
  }

  #onPlayingChange() {
    this.#updateAnimation();
  }

  #updateWeightPosition() {
    const weight = this.querySelector(".pendulum-weight");
    if (!weight || this.#isDraggingWeight) return;

    const weightY = calculateWeightY(metronomeStore.bpm);
    weight.setAttribute("cy", String(PENDULUM.PIVOT_Y + weightY));
  }

  #updateAnimation() {
    const pendulumGroup = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-group")
    );
    if (!pendulumGroup || this.#isDraggingPendulum) return;

    const bpm = metronomeStore.bpm;
    const angle = calculateSwingAngle(bpm);
    const duration = 60 / bpm; // One beat = one swing

    // Set CSS custom properties for animation
    pendulumGroup.style.setProperty("--swing-angle", `${angle}deg`);
    pendulumGroup.style.setProperty("--swing-duration", `${duration}s`);

    pendulumGroup.classList.remove("swinging", "resting", "stopping");

    if (metronomeStore.isPlaying) {
      pendulumGroup.classList.add("swinging");
    } else {
      pendulumGroup.classList.add("resting");
    }
  }

  /**
   * Flash the weight on tick
   */
  flashTick() {
    const weight = /** @type {HTMLElement | null} */ (
      this.querySelector(".pendulum-weight")
    );
    if (!weight) return;

    weight.classList.remove("tick");
    // Trigger reflow
    void weight.offsetWidth;
    weight.classList.add("tick");
  }
}

export const registerMetronomePendulum = () =>
  customElements.define("metronome-pendulum", MetronomePendulum);
