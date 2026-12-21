# Mechanical metronome

## Timing

The audio context is the master clock. Each beat lasts 60 / BPM seconds. The pendulum makes a complete cycle in two beats and crosses the center at each strike. A sideways release sets the initial phase and direction. The display accounts for reported audio output latency.

A 25 ms timer queues strikes up to 140 ms ahead. Tempo changes preserve fractional beat position, cancel future sources, and reschedule against the new period. If a suspended tab misses beats, playback skips them instead of firing a burst. Background playback is browser-dependent.

## Instrument

A static SVG case uses a procedurally generated walnut veneer. Only the arm rotation changes during playback. The weight travels along the arm using a scale interpolated between 39 traditional markings. Screen coordinates are transformed into SVG coordinates for dragging.

Vite embeds a mono WAV in the app bundle. The first playback decodes it once, with a synthesized fallback if decoding fails. Every beat plays the same buffer at its original pitch, independent of swing direction. The optional bell adds longer-lived partials on selected beats. Simple meters accent beat one and 6/8 accents beats one and four.

## Storage and offline use

Local storage retains tempo, snapping, volume, mute, and bell pattern. Playback always starts stopped. The production service worker precaches the app, icons, and manifest under the deployment base path. No external fonts, samples, or application server are required.
