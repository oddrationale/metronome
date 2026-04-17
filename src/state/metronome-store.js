/**
 * Metronome State Store
 * Central state management using EventTarget pattern
 */

import {
  loadBpm,
  loadSettings,
  saveBpm,
  saveSettings,
} from "../utils/storage.js";
import { clampBpm, snapToSlot } from "../utils/physics.js";
import { BEATS_PER_PATTERN, BEAT_PATTERNS } from "../utils/constants.js";

class MetronomeStore extends EventTarget {
  /** @type {boolean} */
  #isPlaying = false;

  /** @type {number} */
  #bpm;

  /** @type {number} */
  #currentBeat = 0;

  /** @type {MetronomeSettings} */
  #settings;

  constructor() {
    super();
    this.#bpm = loadBpm();
    this.#settings = loadSettings();
  }

  // Getters
  get isPlaying() {
    return this.#isPlaying;
  }
  get bpm() {
    return this.#bpm;
  }
  get currentBeat() {
    return this.#currentBeat;
  }
  get settings() {
    return { ...this.#settings };
  }
  get theme() {
    return this.#settings.theme;
  }
  get weightMode() {
    return this.#settings.weightMode;
  }
  get showTempoMarkings() {
    return this.#settings.showTempoMarkings;
  }
  get beatPattern() {
    return this.#settings.beatPattern;
  }
  get visualCue() {
    return this.#settings.visualCue;
  }
  get volume() {
    return this.#settings.volume;
  }

  /**
   * Get total beats in current pattern
   * @returns {number}
   */
  get totalBeats() {
    if (this.#settings.beatPattern === "custom") {
      return this.#settings.customAccents.length;
    }
    return BEATS_PER_PATTERN[this.#settings.beatPattern];
  }

  /**
   * Check if current beat is accented
   * @returns {boolean}
   */
  isCurrentBeatAccented() {
    if (this.#settings.beatPattern === "simple") {
      return false;
    }
    if (this.#settings.beatPattern === "custom") {
      return this.#settings.customAccents[this.#currentBeat] || false;
    }
    const accents = BEAT_PATTERNS[this.#settings.beatPattern];
    return accents.includes(this.#currentBeat + 1); // Accents are 1-indexed
  }

  // Mutations

  /**
   * Set playing state
   * @param {boolean} playing
   */
  setPlaying(playing) {
    if (this.#isPlaying === playing) return;
    this.#isPlaying = playing;
    if (!playing) {
      this.#currentBeat = 0;
    }
    this.#emit("playingChange", { isPlaying: playing });
  }

  /**
   * Toggle playing state
   */
  togglePlaying() {
    this.setPlaying(!this.#isPlaying);
  }

  /**
   * Set BPM value
   * @param {number} bpm
   * @param {boolean} [snap=false] - Whether to snap to discrete slot
   */
  setBpm(bpm, snap = false) {
    let newBpm = clampBpm(bpm);
    if (snap || this.#settings.weightMode === "discrete") {
      newBpm = snapToSlot(newBpm);
    }
    if (this.#bpm === newBpm) return;
    this.#bpm = newBpm;
    saveBpm(newBpm);
    this.#emit("bpmChange", { bpm: newBpm });
  }

  /**
   * Increment BPM by given amount
   * @param {number} [amount=1]
   */
  incrementBpm(amount = 1) {
    this.setBpm(this.#bpm + amount);
  }

  /**
   * Decrement BPM by given amount
   * @param {number} [amount=1]
   */
  decrementBpm(amount = 1) {
    this.setBpm(this.#bpm - amount);
  }

  /**
   * Advance to next beat
   */
  nextBeat() {
    this.#currentBeat = (this.#currentBeat + 1) % this.totalBeats;
    this.#emit("beat", {
      beat: this.#currentBeat,
      isAccent: this.isCurrentBeatAccented(),
    });
  }

  /**
   * Reset beat counter
   */
  resetBeat() {
    this.#currentBeat = 0;
  }

  /**
   * Update settings
   * @param {Partial<MetronomeSettings>} updates
   */
  updateSettings(updates) {
    const oldTheme = this.#settings.theme;
    this.#settings = { ...this.#settings, ...updates };
    saveSettings(this.#settings);

    if (updates.theme && updates.theme !== oldTheme) {
      this.#emit("themeChange", { theme: updates.theme });
    }

    this.#emit("settingsChange", { settings: this.settings });
  }

  /**
   * Set theme
   * @param {Theme} theme
   */
  setTheme(theme) {
    this.updateSettings({ theme });
  }

  /**
   * Set volume
   * @param {number} volume
   */
  setVolume(volume) {
    this.updateSettings({ volume: Math.max(0, Math.min(100, volume)) });
  }

  /**
   * Emit custom event
   * @param {string} eventName
   * @param {object} detail
   */
  #emit(eventName, detail) {
    this.dispatchEvent(new CustomEvent(eventName, { detail }));
    // Also emit a general change event
    this.dispatchEvent(new Event("change"));
  }
}

// Singleton instance
export const metronomeStore = new MetronomeStore();
