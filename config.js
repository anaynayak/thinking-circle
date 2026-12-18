// Meeting settings live in the URL so a link is the whole configuration.
// ?n=Alice&n=Bob&mins=3&q=Main+question&q=What+do+you+appreciate%3F
// New parameters must be optional with defaults, so old links keep working.
export const DEFAULT_MINS = 3;

// What happens once a turn runs over. All gentle: the speaker is never cut off.
export const EFFECTS = {
  colour: { label: 'Timer turns amber' },
  none: { label: 'Nothing, just count up' },
  glow: { label: "Speaker's name glows softly" },
  bubbles: { label: 'Bubbles drift up', emoji: '\u{1FAE7}' },
  petals: { label: 'Petals drift up', emoji: '\u{1F338}' },
  snails: { label: 'Snails drift up', emoji: '\u{1F40C}' },
};
export const DEFAULT_FX = 'colour';

export function parse(search) {
  const p = new URLSearchParams(search);
  const clean = key => p.getAll(key).map(s => s.trim()).filter(Boolean);
  const mins = Number(p.get('mins'));
  const fx = Object.hasOwn(EFFECTS, p.get('fx')) ? p.get('fx') : DEFAULT_FX;
  return { names: clean('n'), mins: mins > 0 ? mins : DEFAULT_MINS, qs: clean('q'), fx };
}

export function toSearch({ names, mins, qs, fx = DEFAULT_FX }) {
  const p = new URLSearchParams();
  names.forEach(n => p.append('n', n));
  p.set('mins', mins);
  qs.forEach(q => p.append('q', q));
  if (fx !== DEFAULT_FX) p.set('fx', fx);
  return '?' + p;
}

// One question per round; the last one repeats once the list runs out.
export const questionFor = (qs, round) => qs[Math.min(round, qs.length) - 1] || '';
