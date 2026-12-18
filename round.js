// Turn and round logic for a Kline Round. No DOM: app.js renders whatever this state says.
// n = number of participants. Every person is in at most one of spoken / passed.

export function newState() {
  return { current: -1, last: -1, spoken: new Set(), passed: new Set(), round: 1, dir: 1 };
}

export const isComplete = (s, n) => n > 0 && s.spoken.size + s.passed.size >= n;

// Give the floor to i. Never starts a new round: that is the facilitator's call (newRound).
export function give(s, i) {
  s.again = s.spoken.has(i);
  s.passed.delete(i);
  s.spoken.add(i);
  s.current = s.last = i;
}

// Next person round the circle (dir 1 = clockwise, -1 = anticlockwise) who has not had a turn.
// When nobody is left the current turn ends and the round is complete; next() again opens a new round.
export function next(s, n, dir = s.dir) {
  if (!n) return;
  s.dir = dir;
  if (isComplete(s, n)) {
    if (s.current >= 0) { s.current = -1; return; }
    newRound(s);
  }
  let i = s.last < 0 ? (dir > 0 ? -1 : 0) : s.last;
  for (let k = 0; k < n; k++) {
    i = (i + dir + n) % n;
    if (!s.spoken.has(i) && !s.passed.has(i)) return give(s, i);
  }
  s.current = -1;
}

// The current speaker passes; they can be offered the floor again by clicking them.
// Passing on a second turn keeps the first one counted.
export function pass(s, n) {
  if (s.current < 0) return;
  if (!s.again) { s.spoken.delete(s.current); s.passed.add(s.current); }
  next(s, n);
}

export function stop(s) { s.current = -1; }

export function newRound(s) {
  if (!s.spoken.size && !s.passed.size) return; // nothing happened yet: don't skip a round
  s.spoken.clear();
  s.passed.clear();
  s.current = -1;
  s.round++;
}
