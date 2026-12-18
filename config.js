// Meeting settings live in the URL so a link is the whole configuration.
// ?n=Alice&n=Bob&mins=3&q=Main+question&q=What+do+you+appreciate%3F
// New parameters must be optional with defaults, so old links keep working.
export const DEFAULT_MINS = 3;

// Curated work-safe "time's up" GIFs, hot-linked from Giphy (no API key needed).
const GIFS = [
  'gLjD6hjRaLcFslzpvR', '4EIZ5XY6XmuQM', 'XfnkZESrLoTTczhX2Z', 'bUzK24qyJ6VzeJGcsV', 'JzOyy8vKMCwvK',
  '2aI0NbmSnKo9R4NgFE', '1RGMupUKxvwTphyRUT', 'ZCgbFvjn3AG5gKeDGH',
].map(id => `https://media.giphy.com/media/${id}/giphy.gif`);

// What happens once a turn runs over. Nothing cuts the speaker off; most effects escalate (see fx.js).
// every = ms between spawns at the start of overtime. items = default contents, editable in Settings (fxi).
export const EFFECTS = {
  colour: { label: 'Timer turns amber' },
  none: { label: 'Nothing, just count up' },
  glow: { label: "Speaker's name glows, faster over time" },
  bubbles: { label: 'Bubbles drift up', kind: 'drift', every: 1500, items: ['\u{1FAE7}', '⏳', '⏰'] },
  petals: { label: 'Petals drift up', kind: 'drift', every: 1500, items: ['\u{1F338}', '⏳', '⏰'] },
  snails: { label: 'Snails drift up', kind: 'drift', every: 1500, items: ['\u{1F40C}', '⏳', '⏰'] },
  cracks: { label: 'Screen cracks, getting worse', kind: 'cracks', every: 3000 },
  giphy: { label: "\"Time's up\" GIFs pile up", kind: 'gif', every: 8000, items: GIFS },
};
export const DEFAULT_FX = 'colour';

export function parse(search) {
  const p = new URLSearchParams(search);
  const clean = key => p.getAll(key).map(s => s.trim()).filter(Boolean);
  const mins = Number(p.get('mins'));
  const fx = Object.hasOwn(EFFECTS, p.get('fx')) ? p.get('fx') : DEFAULT_FX;
  return { names: clean('n'), mins: mins > 0 ? mins : DEFAULT_MINS, qs: clean('q'), fx, fxi: clean('fxi') };
}

export function toSearch({ names, mins, qs, fx = DEFAULT_FX, fxi = [] }) {
  const p = new URLSearchParams();
  names.forEach(n => p.append('n', n));
  p.set('mins', mins);
  qs.forEach(q => p.append('q', q));
  if (fx !== DEFAULT_FX) p.set('fx', fx);
  if (fxi.join('\n') !== (EFFECTS[fx].items || []).join('\n')) fxi.forEach(i => p.append('fxi', i));
  return '?' + p;
}

// The effect's contents: the link's own list, else the defaults. GIFs from a link must be https URLs.
export function fxItems({ fx, fxi }) {
  const defaults = EFFECTS[fx].items || [];
  const items = EFFECTS[fx].kind === 'gif' ? fxi.filter(u => /^https:\/\//i.test(u)) : fxi;
  return items.length ? items : defaults;
}

// One question per round; the last one repeats once the list runs out.
export const questionFor = (qs, round) => qs[Math.min(round, qs.length) - 1] || '';
