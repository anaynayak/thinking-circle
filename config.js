// Meeting settings live in the URL so a link is the whole configuration.
// ?n=Alice&n=Bob&mins=3&q=What+do+we+want+to+think+about
export const DEFAULT_MINS = 3;

export function parse(search) {
  const p = new URLSearchParams(search);
  const names = p.getAll('n').map(s => s.trim()).filter(Boolean);
  const mins = Number(p.get('mins'));
  return { names, mins: mins > 0 ? mins : DEFAULT_MINS, q: p.get('q') || '' };
}

export function toSearch({ names, mins, q }) {
  const p = new URLSearchParams();
  names.forEach(n => p.append('n', n));
  p.set('mins', mins);
  if (q) p.set('q', q);
  return '?' + p;
}
