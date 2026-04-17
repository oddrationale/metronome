/**
 * Audio system for metronome ticks using Web Audio API
 */

/** @type {AudioContext | null} */
let audioContext = null;

/** @type {AudioBuffer | null} */
let tickBuffer = null;

/** @type {AudioBuffer | null} */
let accentBuffer = null;

/** @type {GainNode | null} */
let gainNode = null;

/**
 * Initialize the audio context and load audio files
 * @returns {Promise<void>}
 */
export async function initAudio() {
  if (audioContext) return;

  audioContext = new AudioContext();
  gainNode = audioContext.createGain();
  gainNode.connect(audioContext.destination);

  // Load tick sounds
  try {
    const tickResponse = await fetch("./public/audio/tick.mp3");
    const tickData = await tickResponse.arrayBuffer();
    tickBuffer = await audioContext.decodeAudioData(tickData);

    // Try to load accent sound, fall back to tick if not available
    try {
      const accentResponse = await fetch("./public/audio/accent.mp3");
      const accentData = await accentResponse.arrayBuffer();
      accentBuffer = await audioContext.decodeAudioData(accentData);
    } catch {
      accentBuffer = tickBuffer; // Use same sound for accent
    }
  } catch (e) {
    console.warn("Failed to load audio files, generating synthetic sounds:", e);
    tickBuffer = createSyntheticTick(audioContext, false);
    accentBuffer = createSyntheticTick(audioContext, true);
  }
}

/**
 * Create a synthetic tick sound
 * @param {AudioContext} ctx
 * @param {boolean} isAccent
 * @returns {AudioBuffer}
 */
function createSyntheticTick(ctx, isAccent) {
  const duration = 0.05;
  const sampleRate = ctx.sampleRate;
  const length = duration * sampleRate;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  const frequency = isAccent ? 1200 : 800;

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const envelope = Math.exp(-t * 50);
    data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope;
  }

  return buffer;
}

/**
 * Resume audio context (needed after user gesture)
 * @returns {Promise<void>}
 */
export async function resumeAudio() {
  if (audioContext && audioContext.state === "suspended") {
    await audioContext.resume();
  }
}

/**
 * Set volume level
 * @param {number} volume - Volume level 0-100
 */
export function setVolume(volume) {
  if (gainNode) {
    gainNode.gain.value = volume / 100;
  }
}

/**
 * Play a tick sound
 * @param {TickType} type - 'normal' or 'accent'
 * @param {number} [time] - Optional scheduled time
 */
export function playTick(type = "normal", time) {
  if (!audioContext || !gainNode) return;

  const buffer = type === "accent" ? accentBuffer : tickBuffer;
  if (!buffer) return;

  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(gainNode);

  if (time !== undefined) {
    source.start(time);
  } else {
    source.start();
  }
}

/**
 * Get the current audio context time
 * @returns {number}
 */
export function getCurrentTime() {
  return audioContext ? audioContext.currentTime : 0;
}

/**
 * Schedule a tick at a specific time
 * @param {TickType} type
 * @param {number} time - Scheduled time in audio context time
 */
export function scheduleTick(type, time) {
  playTick(type, time);
}
