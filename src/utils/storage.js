/**
 * Storage utility for persisting metronome state
 */

import { STORAGE_KEYS, DEFAULT_BPM, DEFAULT_SETTINGS } from "./constants.js";

/**
 * Save BPM to localStorage
 * @param {number} bpm
 */
export function saveBpm(bpm) {
  try {
    localStorage.setItem(STORAGE_KEYS.BPM, String(bpm));
  } catch (e) {
    console.warn("Failed to save BPM:", e);
  }
}

/**
 * Load BPM from localStorage
 * @returns {number}
 */
export function loadBpm() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BPM);
    if (stored) {
      const bpm = parseInt(stored, 10);
      if (!isNaN(bpm) && bpm >= 40 && bpm <= 208) {
        return bpm;
      }
    }
  } catch (e) {
    console.warn("Failed to load BPM:", e);
  }
  return DEFAULT_BPM;
}

/**
 * Save settings to localStorage
 * @param {MetronomeSettings} settings
 */
export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn("Failed to save settings:", e);
  }
}

/**
 * Load settings from localStorage
 * @returns {MetronomeSettings}
 */
export function loadSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to handle missing properties
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.warn("Failed to load settings:", e);
  }
  return { ...DEFAULT_SETTINGS };
}
