/* Flat renderer for the same game: used when a device has no WebGL, or when "Flat board" is chosen. */
const N = 6, NS = 'http://www.w3.org/2000/svg';
const cell = n => { const r = Math.floor((n - 1) / N), c = (n - 1) % N; return { r, c: r % 2 ? N - 1 - c : c }; };
const at = n => { const { r, c } = cell(n); return [c * 100 + 50, (N - 1 - r) * 100 + 50]; };
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export async function create(host, { level, players, still, onDie }) {
  const up = new Map(level.ladders.map(l => [l[0], l])), down = new Map(level.snakes.map(s => [s[0], s])), story = new Set(level.stories), LAST = N * N;
  let s = '';
  for (let n = 1; n <= LAST; n++) {
    const [x, y] = at(n), { r, c } = cell(n), w = n === LAST ? level.goal : (up.get(n) || down.get(n) || [])[2];
    const fill = n === LAST ? '#3A9D5D' : up.has(n) ? '#F9D34C' : down.has(n) ? '#F0A39B' : story.has(n) ? '#A9D3E8' : (r + c) % 2 ? '#F6D9BC' : '#FBF0D3', ink = n === LAST ? '#fff' : '#1b1b1b';
    s += `<rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="${fill}" stroke="#1b1b1b" stroke-width="2"/><text x="${x - 42}" y="${y - 20}" font-size="28" fill="${ink}">${n}</text>` +
      (story.has(n) ? `<text x="${x + 33}" y="${y + 40}" font-size="46" text-anchor="middle" fill="${ink}">?</text>` : '') + (w ? (down.has(n) ? `<text x="${x - 45}" y="${y + 42}" font-size="17" fill="${ink}">${w}</text>` : `<text x="${x}" y="${y + 42}" font-size="${Math.min(19, 140 / w.length)}" text-anchor="middle" fill="${ink}">${w}</text>`) : '');
  }
  level.ladders.forEach(([a, b]) => {
    let [x, y] = at(a); y -= 22; const [u, v] = at(b), L = Math.hypot(u - x, v - y), ax = (v - y) / L * 15, ay = -(u - x) / L * 15, k = Math.round(L / 28); let d = `M${x + ax} ${y + ay}L${u + ax} ${v + ay}M${x - ax} ${y - ay}L${u - ax} ${v - ay}`;
    for (let i = 1; i < k; i++) { const mx = x + (u - x) * i / k, my = y + (v - y) * i / k; d += `M${mx + ax} ${my + ay}L${mx - ax} ${my - ay}`; }
    s += `<path d="${d}" stroke="#1b1b1b" stroke-width="9" stroke-linecap="round"/><path d="${d}" stroke="#c98a45" stroke-width="5" stroke-linecap="round"/>`;
  });
  const SKIN = ['#3a9d5d', '#d9534a', '#3f7fbf', '#8e5bb0', '#e08a2e'];
  level.snakes.forEach(([a, b], k) => {
    let [x, y] = at(a); x += 27; y -= 14; let [u, v] = at(b); if (cell(a).r - cell(b).r < 2) u += 26; const nx = (v - y) * .14, ny = -(u - x) * .14, m = [(x + u) / 2, (y + v) / 2], d = `M${x} ${y}Q${(x + m[0]) / 2 + nx} ${(y + m[1]) / 2 + ny} ${m[0]} ${m[1]}T${u} ${v}`;
    s += `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#1b1b1b" stroke-width="20"/><path d="${d}" stroke="${SKIN[k % 5]}" stroke-width="14"/><path d="${d}" stroke="#ffe9a8" stroke-width="3" stroke-dasharray="7 12"/></g><circle cx="${x}" cy="${y}" r="16" fill="${SKIN[k % 5]}" stroke="#1b1b1b" stroke-width="3"/><circle cx="${x - 6}" cy="${y - 4}" r="4" fill="#fff"/><circle cx="${x + 6}" cy="${y - 4}" r="4" fill="#fff"/>`;
  });
  const wrap = document.createElement('div'); wrap.className = 'bd-flat';
  wrap.innerHTML = `<svg viewBox="-12 -12 624 624" aria-hidden="true" font-family="Fredoka,sans-serif" font-weight="700"><rect x="-10" y="-10" width="620" height="620" rx="8" fill="#9a3b46" stroke="#1b1b1b" stroke-width="3"/>${s}</svg><button class="bd-die2" aria-label="Roll the die">6</button>`;
  host.append(wrap); wrap.querySelector('button').onclick = onDie;
  const svg = wrap.querySelector('svg'), die = wrap.querySelector('button');
  const pawns = players.map(p => { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<circle r="21" fill="none" stroke="#F5C518" stroke-width="6" class="ring"/><g stroke="#1b1b1b" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 -2V12M0 12L-9 24M0 12L9 24M0 3L-11 10M0 3L11 -2"/><circle cy="-14" r="12" fill="#fffdf8" stroke-width="4"/><path d="M-6 1H8" stroke="${p.color}" stroke-width="8"/></g>`; svg.append(g); return g; });
  let dead = false;
  const off = i => players.length === 1 ? [0, 0] : [[-22, 14], [22, 14], [-22, -10], [22, -10]][i];
  const put = (i, x, y) => pawns[i].setAttribute('transform', `translate(${x + off(i)[0]} ${y + off(i)[1]})`);
  const tween = (ms, f) => new Promise(done => { if (still) ms = 0; const t0 = performance.now(); const run = now => { if (dead) return; const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1; f(t); t < 1 ? requestAnimationFrame(run) : done(); }; requestAnimationFrame(run); });
  const go = (i, from, to, ms, hop) => { const a = at(from), b = at(to); return tween(ms, t => { const k = ease(t); put(i, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(t * Math.PI) * hop); }); };
  return {
    place(i, n) { put(i, ...at(n)); },
    active(i) { pawns.forEach((p, k) => p.querySelector('.ring').setAttribute('opacity', k === i ? 1 : 0)); },
    step: (i, a, b) => go(i, a, b, 240, 22), glide: (i, a, b) => go(i, a, b, 1000, 0),
    async roll(n) { let last = 0; await tween(800, t => { if (t - last > .09) { last = t; die.textContent = 1 + Math.floor(Math.random() * 6); } }); die.textContent = n; },
    destroy() { dead = true; wrap.remove(); }
  };
}
