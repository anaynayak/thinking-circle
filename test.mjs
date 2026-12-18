// Run: node test.mjs
import assert from 'node:assert/strict';
import { parse, toSearch, questionFor, fxItems, EFFECTS, DEFAULT_MINS, DEFAULT_FX } from './config.js';
import { newState, give, next, pass, stop, newRound, isComplete } from './round.js';
import { intensity, spawnEvery, stageItem, crackPath } from './fx.js';

// fx
assert.equal(intensity(-1000, 180000), 0, 'no intensity before overtime');
assert.equal(intensity(45000, 180000), 1, '3-minute turn: doubles every 45 s');
assert.equal(intensity(5000, 10000), 1, 'short turns still wait at least 5 s per doubling');
assert.equal(spawnEvery(0, 1500), 1500);
assert.equal(spawnEvery(2, 1500), 375, 'two doublings = 4x as often');
assert.equal(spawnEvery(20, 1500), 120, 'capped');
assert.deepEqual([0, 1.9, 2.5, 9].map(k => stageItem(['a', 'b', 'c'], k)), ['a', 'a', 'b', 'c']);
assert.equal(stageItem(['a'], 9), 'a', 'single item stays put');
const segs = k => crackPath(k, () => 0.5).split(' L').length;
assert.ok(segs(4) > segs(0), 'cracks get longer with intensity');
assert.ok(EFFECTS.giphy.items.every(u => u.startsWith('https://media.giphy.com/media/')));
assert.deepEqual(fxItems(parse('?fx=giphy')), EFFECTS.giphy.items, 'defaults when the link has none');
assert.deepEqual(fxItems(parse('?fx=giphy&fxi=javascript:alert(1)&fxi=https://x.test/a.gif')), ['https://x.test/a.gif'], 'only https GIFs');
assert.deepEqual(fxItems(parse('?fx=giphy&fxi=http://x.test/a.gif')), EFFECTS.giphy.items, 'no valid GIFs: defaults');
assert.ok(!toSearch({ names: [], mins: 3, qs: [], fx: 'giphy', fxi: EFFECTS.giphy.items }).includes('fxi'), 'default items stay out of the link');
assert.deepEqual(parse(toSearch({ names: [], mins: 3, qs: [], fx: 'snails', fxi: ['🐢'] })).fxi, ['🐢'], 'custom items round-trip');

// config
const cfg = { names: ['Ana', 'Bo, Jr.', 'Chée & Co'], mins: 2.5, qs: ['What matters most?', 'What do you appreciate?'], fx: 'petals', fxi: ['🍂', '⏰'] };
assert.deepEqual(parse(toSearch(cfg)), cfg, 'round-trips commas, unicode, &');
assert.deepEqual(parse(''), { names: [], mins: DEFAULT_MINS, qs: [], fx: DEFAULT_FX, fxi: [] }, 'empty URL gets defaults');
assert.equal(parse('?fx=toString').fx, DEFAULT_FX, 'unknown effect falls back to default');
assert.ok(!toSearch({ names: [], mins: 3, qs: [], fx: DEFAULT_FX }).includes('fx'), 'default effect stays out of the link');
assert.equal(parse('?mins=-1').mins, DEFAULT_MINS, 'rejects bad minutes');
assert.equal(parse('?mins=abc').mins, DEFAULT_MINS, 'rejects non-numeric minutes');
assert.deepEqual(parse('?n=%20&n=Ana').names, ['Ana'], 'drops blank names');
assert.deepEqual(parse('?q=Old+single').qs, ['Old single'], 'old single-question links still work');
assert.equal(questionFor(['a', 'b'], 1), 'a');
assert.equal(questionFor(['a', 'b'], 5), 'b', 'last question repeats');
assert.equal(questionFor([], 1), '', 'no question');

// round: A B C D
const ids = s => [s.current, [...s.spoken].sort(), [...s.passed].sort(), s.round];
let s = newState();
next(s, 4);
assert.equal(s.current, 0, 'Next with nobody started begins at the first name');

s = newState(); give(s, 1); stop(s); next(s, 4);
assert.equal(s.current, 2, 'stop keeps your place in the circle');

s = newState(); give(s, 1); next(s, 4, -1); next(s, 4);
assert.equal(s.current, 3, 'anticlockwise, and the direction sticks');

s = newState(); give(s, 0); pass(s, 4);
assert.deepEqual(ids(s), [1, [1], [0], 1], 'pass moves on and marks the passer');

next(s, 4); next(s, 4);
assert.ok(isComplete(s, 4));
give(s, 0);
assert.deepEqual(ids(s), [0, [0, 1, 2, 3], [], 1], 're-offering a passer stays in the same round');

next(s, 4);
assert.deepEqual(ids(s), [-1, [0, 1, 2, 3], [], 1], 'Next after the last turn ends it; the round counter waits');
next(s, 4);
assert.equal(s.round, 2, 'Next on a complete round opens the next one');
assert.equal(s.current, 1, 'and continues from the last speaker');

s = newState(); give(s, 2); newRound(s);
assert.deepEqual(ids(s), [-1, [], [], 2], 'new round clears marks');

s = newState(); next(s, 0);
assert.equal(s.current, -1, 'no participants: nothing happens');
s = newState(); next(s, 2); next(s, 2); next(s, 2); give(s, 0); pass(s, 2);
assert.deepEqual(ids(s), [-1, [0, 1], [], 1], 'passing on a second turn keeps the first one');

s = newState(); give(s, 0); next(s, 2); pass(s, 2);
assert.deepEqual(ids(s), [-1, [0], [1], 1], 'last person passing completes the round');

s = newState(); newRound(s); newRound(s);
assert.equal(s.round, 1, 'New round on an untouched round does not skip ahead');

s = newState(); next(s, 4, -1);
assert.equal(s.current, 3, 'anticlockwise from a fresh start begins at the last name');
console.log('ok');
