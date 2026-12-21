export const slots = [
  40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 63, 66, 69, 72, 76, 80, 84, 88, 92, 96, 100, 104, 108,
  112, 116, 120, 126, 132, 138, 144, 152, 160, 168, 176, 184, 192, 200, 208,
];
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export function position(bpm) {
  const i = slots.findIndex((n) => n >= bpm);
  return 70 + 8.5 * (i === 0 ? 0 : i - (slots[i] - bpm) / (slots[i] - slots[i - 1]));
}
export function tempo(y, snap) {
  const index = clamp((y - 70) / 8.5, 0, slots.length - 1);
  const i = Math.floor(index);
  return snap
    ? slots[Math.round(index)]
    : Math.round(slots[i] + (index - i) * ((slots[i + 1] ?? slots[i]) - slots[i]));
}
export function marking(bpm) {
  return [
    [46, "Grave"],
    [60, "Largo"],
    [66, "Larghetto"],
    [76, "Adagio"],
    [108, "Andante"],
    [120, "Moderato"],
    [156, "Allegro"],
    [176, "Vivace"],
    [200, "Presto"],
    [209, "Prestissimo"],
  ].find(([limit]) => bpm < limit)[1];
}
