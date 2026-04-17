/**
 * Constants for the Metronome App
 */

/** @type {number} */
export const MIN_BPM = 40;

/** @type {number} */
export const MAX_BPM = 208;

/** @type {number} */
export const DEFAULT_BPM = 120;

/** @type {number} */
export const DEFAULT_VOLUME = 80;

/**
 * Discrete BPM slots for realistic mode
 * Common metronome markings from 40 to 208
 * @type {number[]}
 */
export const BPM_SLOTS = [
  40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 63, 66, 69, 72, 76, 80, 84, 88,
  92, 96, 100, 104, 108, 112, 116, 120, 126, 132, 138, 144, 152, 160, 168, 176,
  184, 192, 200, 208,
];

/**
 * Tempo markings with their BPM ranges
 * @type {TempoMarking[]}
 */
export const TEMPO_MARKINGS = [
  { name: "Grave", minBpm: 40, maxBpm: 45 },
  { name: "Largo", minBpm: 45, maxBpm: 60 },
  { name: "Larghetto", minBpm: 60, maxBpm: 66 },
  { name: "Adagio", minBpm: 66, maxBpm: 76 },
  { name: "Andante", minBpm: 76, maxBpm: 108 },
  { name: "Moderato", minBpm: 108, maxBpm: 120 },
  { name: "Allegro", minBpm: 120, maxBpm: 156 },
  { name: "Vivace", minBpm: 156, maxBpm: 168 },
  { name: "Presto", minBpm: 168, maxBpm: 200 },
  { name: "Prestissimo", minBpm: 200, maxBpm: 208 },
];

/**
 * Beat patterns with accent positions (1-indexed beat numbers that are accented)
 * @type {Record<BeatPattern, number[]>}
 */
export const BEAT_PATTERNS = {
  simple: [],
  "2/4": [1],
  "3/4": [1],
  "4/4": [1],
  "6/8": [1, 4],
  custom: [],
};

/**
 * Number of beats per pattern
 * @type {Record<BeatPattern, number>}
 */
export const BEATS_PER_PATTERN = {
  simple: 1,
  "2/4": 2,
  "3/4": 3,
  "4/4": 4,
  "6/8": 6,
  custom: 4,
};

/** @type {MetronomeSettings} */
export const DEFAULT_SETTINGS = {
  theme: "light",
  weightMode: "discrete",
  showTempoMarkings: true,
  beatPattern: "simple",
  visualCue: "off",
  volume: DEFAULT_VOLUME,
  customAccents: [true, false, false, false],
};

/** Storage keys */
export const STORAGE_KEYS = {
  BPM: "metronome_bpm",
  SETTINGS: "metronome_settings",
};

/**
 * Pendulum physics constants
 */
export const PENDULUM = {
  /** Maximum swing angle in degrees at slowest tempo */
  MAX_ANGLE: 35,
  /** Minimum swing angle in degrees at fastest tempo */
  MIN_ANGLE: 15,
  /** Pendulum rod length in SVG units */
  ROD_LENGTH: 200,
  /** Weight size */
  WEIGHT_RADIUS: 12,
  /** Pivot point Y position */
  PIVOT_Y: 50,
  /** Pivot point X position */
  PIVOT_X: 100,
};
