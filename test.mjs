// Run: node test.mjs
import assert from 'node:assert/strict';
import { parse, toSearch, DEFAULT_MINS } from './config.js';

const cfg = { names: ['Ana', 'Bo, Jr.', 'Chée & Co'], mins: 2.5, q: 'What matters most?' };
assert.deepEqual(parse(toSearch(cfg)), cfg, 'round-trips commas, unicode, &');
assert.deepEqual(parse(''), { names: [], mins: DEFAULT_MINS, q: '' }, 'empty URL gets defaults');
assert.equal(parse('?mins=-1').mins, DEFAULT_MINS, 'rejects bad minutes');
assert.equal(parse('?mins=abc').mins, DEFAULT_MINS, 'rejects non-numeric minutes');
assert.deepEqual(parse('?n=%20&n=Ana').names, ['Ana'], 'drops blank names');
console.log('ok');
