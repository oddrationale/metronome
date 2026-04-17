/**
 * Physics utilities for pendulum motion
 */

import { MIN_BPM, MAX_BPM, PENDULUM, BPM_SLOTS } from "./constants.js";

/**
 * Calculate swing period in seconds from BPM
 * @param {number} bpm
 * @returns {number} Period in seconds (time for one full swing left-to-right-to-left)
 */
export function calculatePeriod(bpm) {
  // One beat = pendulum crosses center once
  // Full period = two beats (there and back)
  return 60 / bpm;
}

/**
 * Calculate swing angle based on BPM
 * Higher BPM = smaller angle for realistic feel
 * @param {number} bpm
 * @returns {number} Angle in degrees
 */
export function calculateSwingAngle(bpm) {
  const ratio = (bpm - MIN_BPM) / (MAX_BPM - MIN_BPM);
  return PENDULUM.MAX_ANGLE - ratio * (PENDULUM.MAX_ANGLE - PENDULUM.MIN_ANGLE);
}

/**
 * Calculate weight position on the pendulum (0-1, where 0 is bottom, 1 is top)
 * Higher position = slower tempo
 * @param {number} bpm
 * @returns {number} Position ratio (0-1)
 */
export function calculateWeightPosition(bpm) {
  // Inverse relationship: low BPM = high position
  return 1 - (bpm - MIN_BPM) / (MAX_BPM - MIN_BPM);
}

/**
 * Calculate BPM from weight position
 * @param {number} position - Position ratio (0-1, where 0 is bottom, 1 is top)
 * @returns {number} BPM value
 */
export function calculateBpmFromPosition(position) {
  const clampedPosition = Math.max(0, Math.min(1, position));
  return Math.round(MAX_BPM - clampedPosition * (MAX_BPM - MIN_BPM));
}

/**
 * Snap BPM to nearest discrete slot
 * @param {number} bpm
 * @returns {number} Nearest slot BPM
 */
export function snapToSlot(bpm) {
  let nearest = BPM_SLOTS[0];
  let minDiff = Math.abs(bpm - nearest);

  for (const slot of BPM_SLOTS) {
    const diff = Math.abs(bpm - slot);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = slot;
    }
  }

  return nearest;
}

/**
 * Clamp BPM to valid range
 * @param {number} bpm
 * @returns {number}
 */
export function clampBpm(bpm) {
  return Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm)));
}

/**
 * Calculate Y position of weight on pendulum
 * @param {number} bpm
 * @returns {number} Y offset from pivot
 */
export function calculateWeightY(bpm) {
  const position = calculateWeightPosition(bpm);
  // Weight moves between 40% and 85% of rod length
  const minOffset = PENDULUM.ROD_LENGTH * 0.4;
  const maxOffset = PENDULUM.ROD_LENGTH * 0.85;
  return minOffset + position * (maxOffset - minOffset);
}

/**
 * Sinusoidal easing for natural pendulum motion
 * @param {number} t - Time ratio (0-1)
 * @returns {number} Eased value (-1 to 1)
 */
export function pendulumEasing(t) {
  return Math.sin(t * Math.PI * 2 - Math.PI / 2);
}
