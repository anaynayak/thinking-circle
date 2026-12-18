// Meeting settings live in the URL so a link is the whole configuration.
// ?n=Alice&n=Bob&mins=3&q=Main+question&q=What+do+you+appreciate%3F
// New parameters must be optional with defaults, so old links keep working.
export const DEFAULT_MINS = 3;

export function parse(search) {
  const p = new URLSearchParams(search);
  const clean = key => p.getAll(key).map(s => s.trim()).filter(Boolean);
  const mins = Number(p.get('mins'));
  return { names: clean('n'), mins: mins > 0 ? mins : DEFAULT_MINS, qs: clean('q') };
}

export function toSearch({ names, mins, qs }) {
  const p = new URLSearchParams();
  names.forEach(n => p.append('n', n));
  p.set('mins', mins);
  qs.forEach(q => p.append('q', q));
  return '?' + p;
}

// One question per round; the last one repeats once the list runs out.
export const questionFor = (qs, round) => qs[Math.min(round, qs.length) - 1] || '';
