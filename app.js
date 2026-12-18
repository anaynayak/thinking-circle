import { parse, toSearch, questionFor, fxItems, EFFECTS } from './config.js';
import * as R from './round.js';
import { intensity, spawnEvery, stageItem, crackPath } from './fx.js';

let cfg = parse(location.search);
let s = R.newState();
let endAt = 0;
const $ = id => document.getElementById(id);
const n = () => cfg.names.length;
// Whole seconds, so a mins value like 1.6667 (from 100 s in Settings) times exactly 100 s.
const turnMs = () => Math.round(cfg.mins * 60) * 1000;

function fmt(ms) {
  // Show 0:01 -> 0:00 -> +0:01, never skipping 0:00.
  const secs = ms >= 0 ? Math.ceil(ms / 1000) : Math.floor(-ms / 1000);
  return `${ms < 0 && secs ? '+' : ''}${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}

function tick() {
  const t = $('timer');
  const left = s.current < 0 ? turnMs() : endAt - Date.now();
  t.textContent = fmt(left);
  const over = s.current >= 0 && left < 0;
  document.body.classList.toggle('over', over);
  if (!over) { if ($('fx-layer').childElementCount > 1 || $('cracks').childElementCount) clearFx(); return; }
  const k = intensity(-left, turnMs());
  // Whole steps only: changing the duration mid-animation jumps its phase, so per-tick updates stutter.
  document.body.style.setProperty('--glow-speed', Math.max(0.4, 3 / 2 ** Math.floor(k)) + 's');
  const e = EFFECTS[cfg.fx];
  if (!e.every || Date.now() - lastSpawn < spawnEvery(k, e.every)) return;
  lastSpawn = Date.now();
  const items = fxItems(cfg);
  if (e.kind === 'cracks') crack(k);
  else if (!items.length) return;
  else if (e.kind === 'drift') drift(stageItem(items, k), k);
  else if (e.kind === 'gif') gif(k, items);
}

let lastSpawn = 0;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function clearFx() {
  $('cracks').replaceChildren();
  $('fx-layer').querySelectorAll('.gif').forEach(g => g.remove());
}

// Cracks radiate from a few impact points, so the screen looks shattered rather than scribbled on.
let impacts = [];
function crack(k) {
  const svg = $('cracks');
  if (!svg.childElementCount) impacts = [];
  if (!impacts.length || Math.random() < 0.2) impacts.push([10 + Math.random() * 80, 10 + Math.random() * 80]);
  const d = crackPath(k, Math.random, ...impacts[Math.floor(Math.random() * impacts.length)]);
  for (const cls of ['crack-hi', 'crack']) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', cls);
    svg.append(p);
  }
  while (svg.childElementCount > 200) svg.firstChild.remove();
}

function gif(k, urls) {
  if (reducedMotion()) return;
  const layer = $('fx-layer');
  const img = new Image();
  img.className = 'gif';
  img.alt = '';
  img.src = urls[Math.floor(Math.random() * urls.length)];
  img.style.width = 160 + 40 * Math.min(k, 5) + 'px';
  img.style.left = Math.random() * 80 + 'vw';
  img.style.top = Math.random() * 75 + 'vh';
  img.style.rotate = Math.round(Math.random() * 20 - 10) + 'deg';
  img.onerror = () => img.remove();
  layer.append(img);
  const gifs = layer.querySelectorAll('.gif');
  if (gifs.length > 12) gifs[0].remove();
}

// An emoji floats up from the speaker's name, bigger as overtime grows.
function drift(emoji, k) {
  if (reducedMotion()) return;
  const from = $('circle').children[s.current];
  const f = document.createElement('span');
  f.className = 'drift';
  f.textContent = emoji;
  f.setAttribute('aria-hidden', 'true');
  f.style.left = from.style.left;
  f.style.top = from.style.top;
  f.style.setProperty('--dx', Math.round(Math.random() * 80 - 40) + 'px');
  f.style.scale = 1 + 0.3 * Math.min(k, 4);
  f.onanimationend = () => f.remove();
  $('circle-wrap').append(f);
}

function status() {
  if (s.current >= 0) return cfg.names[s.current];
  if (!n()) return 'Add participants in Settings';
  if (R.isComplete(s, n())) return s.passed.size ? 'Offer the floor again to those who passed' : 'Round complete';
  return s.spoken.size || s.passed.size ? 'Paused' : 'Click a name or press Next to begin';
}

function render() {
  $('circle').replaceChildren(...cfg.names.map((name, i) => {
    const b = document.createElement('button');
    b.className = 'name' + (i === s.current ? ' speaking' : s.passed.has(i) ? ' passed' : s.spoken.has(i) ? ' done' : '');
    b.textContent = name;
    b.title = 'Give the floor to ' + name;
    const a = 2 * Math.PI * i / n() - Math.PI / 2;
    b.style.left = 50 + 42 * Math.cos(a) + '%';
    b.style.top = 50 + 42 * Math.sin(a) + '%';
    b.onclick = () => act(() => R.give(s, i));
    return b;
  }));
  $('circle').style.setProperty('--n', n());
  $('question').textContent = questionFor(cfg.qs, s.round);
  $('who').textContent = status();
  $('round').textContent = `Round ${s.round}`;
  document.body.dataset.fx = cfg.fx;
  $('pass').disabled = s.current < 0;
  tick();
}

// Run a state change; restart the timer if the floor moved to someone.
function act(fn) {
  const before = s.current;
  fn();
  if (s.current >= 0 && s.current !== before) endAt = Date.now() + turnMs();
  render();
}

$('next').onclick = () => act(() => R.next(s, n()));
$('pass').onclick = () => act(() => R.pass(s, n()));
$('stop').onclick = () => act(() => R.stop(s));
$('new-round').onclick = () => act(() => R.newRound(s));
// Mouse clicks must not leave focus on a button, or Space would press it again instead of advancing.
document.addEventListener('mousedown', e => { if (e.target.closest('button, summary')) e.preventDefault(); });

document.addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, textarea')) return;
  // A keyboard-focused button or summary keeps its native Space behaviour.
  if (e.key === ' ' && e.target.closest('button, summary')) return;
  const keys = {
    ' ': () => R.next(s, n()),
    ArrowRight: () => R.next(s, n(), 1),
    ArrowLeft: () => R.next(s, n(), -1),
    p: () => R.pass(s, n()),
    Escape: () => R.stop(s),
  };
  const fn = keys[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (fn) { e.preventDefault(); act(fn); }
});

// Settings
const lines = id => $(id).value.split('\n').map(l => l.trim()).filter(Boolean);
function fillSettings() {
  $('s-names').value = cfg.names.join('\n');
  $('s-secs').value = Math.round(cfg.mins * 60);
  $('s-qs').value = cfg.qs.join('\n');
  $('s-fx').value = cfg.fx;
  showFxItems(fxItems(cfg));
}
// The contents box follows the chosen effect, prefilled with its defaults.
function showFxItems(items) {
  const has = !!EFFECTS[$('s-fx').value].items;
  $('s-fxi-label').hidden = !has;
  $('s-fxi-label').firstChild.textContent = EFFECTS[$('s-fx').value].kind === 'gif' ? 'GIF URLs, one per line' : 'Emoji, one per line (each later one appears as overtime grows)';
  $('s-fxi').value = has ? items.join('\n') : '';
}
$('s-fx').append(...Object.entries(EFFECTS).map(([k, e]) => new Option(e.label + (e.emoji ? ' ' + e.emoji : ''), k)));
$('s-fx').onchange = () => showFxItems(EFFECTS[$('s-fx').value].items || []);
fillSettings();
if (!n()) $('settings').open = true;

$('save').onclick = async () => {
  const search = toSearch({ names: lines('s-names'), mins: +(Number($('s-secs').value) / 60).toFixed(4) || cfg.mins, qs: lines('s-qs'), fx: $('s-fx').value, fxi: lines('s-fxi') });
  const old = cfg;
  cfg = parse(search);
  history.replaceState(null, '', search);
  // Keep the round going unless the circle itself changed.
  if (cfg.names.join('\n') !== old.names.join('\n')) s = R.newState();
  clearFx();
  fillSettings();
  render();
  try {
    await navigator.clipboard.writeText(location.href);
    $('saved').textContent = 'Link copied.';
  } catch {
    $('saved').textContent = 'Saved. Copy the link from the address bar.';
  }
};
$('shuffle').onclick = () => {
  const l = lines('s-names');
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  $('s-names').value = l.join('\n');
};

setInterval(tick, 100);
render();
