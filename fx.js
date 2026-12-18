// Overtime escalation. Intensity k grows linearly with overtime; every +1 doubles how often effects fire,
// so the effects ramp up exponentially. k doubles every quarter of a turn (at least every 5 s).
export const intensity = (overMs, turnMs) => overMs > 0 ? overMs / Math.max(5000, turnMs / 4) : 0;

// ms between effect spawns at intensity k, starting from `base` ms and never faster than `min`.
export const spawnEvery = (k, base, min = 120) => Math.max(min, base / 2 ** k);

// Drifting emoji step through their list as overtime grows: item 1 until k=2, then one more per doubling.
export const stageItem = (items, k) => items[Math.min(items.length - 1, Math.max(0, Math.floor(k) - 1))];

// One jagged crack radiating from (x, y) as an SVG path in a 0-100 viewBox, longer at higher intensity.
// rnd() returns [0, 1).
export function crackPath(k, rnd = Math.random, x = rnd() * 100, y = rnd() * 100) {
  let a = rnd() * 2 * Math.PI;
  let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const steps = 4 + Math.floor(3 * Math.min(k, 6));
  for (let i = 0; i < steps; i++) {
    a += (rnd() - 0.5) * 0.7;
    const len = 2 + rnd() * 5;
    x += Math.cos(a) * len;
    y += Math.sin(a) * len;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
