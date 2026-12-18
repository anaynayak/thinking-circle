import { parse, toSearch } from './config.js';

const cfg = parse(location.search);
const $ = id => document.getElementById(id);
let current = -1;          // index of speaker, -1 = nobody
let spoken = new Set();    // who has had a turn this round
let round = 1;
let endAt = 0;

function fmt(ms) {
  const s = Math.ceil(Math.abs(ms) / 1000);
  return `${ms < 0 ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function tick() {
  const t = $('timer');
  if (current < 0) { t.textContent = fmt(cfg.mins * 60000); t.classList.remove('over'); return; }
  const left = endAt - Date.now();
  t.textContent = fmt(left);
  t.classList.toggle('over', left < 0);
}

function render() {
  const n = cfg.names.length;
  $('circle').replaceChildren(...cfg.names.map((name, i) => {
    const b = document.createElement('button');
    b.className = 'name' + (i === current ? ' speaking' : spoken.has(i) ? ' done' : '');
    b.textContent = name;
    b.title = 'Give the floor to ' + name;
    const a = 2 * Math.PI * i / n - Math.PI / 2;
    b.style.left = 50 + 42 * Math.cos(a) + '%';
    b.style.top = 50 + 42 * Math.sin(a) + '%';
    b.onclick = () => start(i);
    return b;
  }));
  $('question').textContent = cfg.q;
  $('who').textContent = current < 0 ? (n ? 'Click a name to begin' : 'Add participants in Settings') : cfg.names[current];
  $('round').textContent = `Round ${round}`;
  tick();
}

function start(i) {
  if (spoken.size === cfg.names.length) { spoken.clear(); round++; }
  current = i;
  spoken.add(i);
  endAt = Date.now() + cfg.mins * 60000;
  render();
}

function next() {
  const n = cfg.names.length;
  if (!n) return;
  if (spoken.size === n) { stop(); return; }
  let i = current;
  do i = (i + 1) % n; while (spoken.has(i));
  start(i);
}

function stop() {
  current = -1;
  if (spoken.size === cfg.names.length) { spoken.clear(); round++; }
  render();
}

$('next').onclick = next;
$('stop').onclick = stop;
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); }
  if (e.key === 'Escape') stop();
});

// Settings
$('s-names').value = cfg.names.join('\n');
$('s-mins').value = cfg.mins;
$('s-q').value = cfg.q;
if (!cfg.names.length) $('settings').open = true;
$('save').onclick = async () => {
  const search = toSearch({
    names: $('s-names').value.split('\n').map(s => s.trim()).filter(Boolean),
    mins: Number($('s-mins').value) || cfg.mins,
    q: $('s-q').value.trim(),
  });
  const url = location.origin + location.pathname + search;
  try { await navigator.clipboard.writeText(url); } catch { /* clipboard blocked: URL bar still has it */ }
  location.search = search;
};
$('shuffle').onclick = () => {
  const lines = $('s-names').value.split('\n').filter(s => s.trim());
  for (let i = lines.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lines[i], lines[j]] = [lines[j], lines[i]];
  }
  $('s-names').value = lines.join('\n');
};

setInterval(tick, 250);
render();
