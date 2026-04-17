/**
 * Metronome App Type Definitions
 */

declare global {
  /** Theme options for the metronome */
  type Theme = 'light' | 'dark' | 'classic-wood';

  /** Weight mode for sliding behavior */
  type WeightMode = 'discrete' | 'continuous';

  /** Beat pattern options */
  type BeatPattern = 'simple' | '2/4' | '3/4' | '4/4' | '6/8' | 'custom';

  /** Visual cue options */
  type VisualCue = 'off' | 'flash' | 'pulse';

  /** Metronome settings interface */
  interface MetronomeSettings {
    theme: Theme;
    weightMode: WeightMode;
    showTempoMarkings: boolean;
    beatPattern: BeatPattern;
    visualCue: VisualCue;
    volume: number;
    customAccents: boolean[];
  }

  /** Metronome state interface */
  interface MetronomeState {
    isPlaying: boolean;
    bpm: number;
    currentBeat: number;
    settings: MetronomeSettings;
  }

  /** Tempo marking with name and BPM range */
  interface TempoMarking {
    name: string;
    minBpm: number;
    maxBpm: number;
  }

  /** Audio tick type */
  type TickType = 'normal' | 'accent';

  /** Pendulum swing direction */
  type SwingDirection = 'left' | 'right';

  /** Custom element type mapping for IDE autocomplete */
  interface HTMLElementTagNameMap {
    'metronome-app': HTMLElement;
    'metronome-pendulum': HTMLElement;
    'bpm-display': HTMLElement;
    'metronome-settings': HTMLElement;
    'tempo-markings': HTMLElement;
  }
}

export type {
  Theme,
  WeightMode,
  BeatPattern,
  VisualCue,
  MetronomeSettings,
  MetronomeState,
  TempoMarking,
  TickType,
  SwingDirection
};
