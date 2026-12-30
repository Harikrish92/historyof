/* Play first: the story cube, episode play pages, three quick games built from each episode's
   JSON, stamps, class mode and the in-page video. The big 3D game lives in board.js.
   Nothing here collects data: stamps and settings stay in this browser. */
window.HOPlay = function (H) {
'use strict';
const { $, $$, esc, topic, isLive, toSec, ytId, store, premiere, fmtDate, time12 } = H;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = $('#play-view'), dlg = $('#dlg'), root = document.documentElement;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let meta = null, ep = null, game = null, live = null, keys = null;

/* ---------- games ---------- */
const ART = {
  board: '<path d="M8 86h26V68h24V50h24V32h30v60H8z" fill="#FBF0D3"/><path d="M34 86V68M58 68V50M82 50V32M8 86h104" /><path d="M96 26c-16-8-22 8-34 6S52 44 40 44" fill="none" stroke-width="13"/><path d="M96 26c-16-8-22 8-34 6S52 44 40 44" fill="none" stroke="#3A9D5D" stroke-width="7"/><circle cx="98" cy="25" r="9" fill="#3A9D5D"/><circle cx="100" cy="22" r="2" fill="#1b1b1b" stroke="none"/><rect x="14" y="52" width="20" height="20" rx="4" fill="#fffdf8"/><circle cx="20" cy="58" r="2" fill="#1b1b1b" stroke="none"/><circle cx="28" cy="66" r="2" fill="#1b1b1b" stroke="none"/>',
  brew: '<path d="M34 34h46l-6 54H40z" fill="#fffdf8"/><path d="M37 54h40l-4 34H41z" fill="#c07a3c"/><path d="M46 22c-6-6 6-8 0-15M60 22c-6-6 6-8 0-15M74 22c-6-6 6-8 0-15"/><path d="M92 78c-8-18 6-26 16-26 2 14-4 24-16 26zM92 78l10-16" fill="#8fc75a"/>',
  foam: '<path d="M18 52h84c0 24-16 38-42 38S18 76 18 52z" fill="#c77b4a"/><circle cx="38" cy="44" r="13" fill="#fff"/><circle cx="60" cy="34" r="17" fill="#fff"/><circle cx="83" cy="44" r="13" fill="#fff"/><circle cx="92" cy="20" r="6" fill="#fff"/><circle cx="28" cy="20" r="5" fill="#fff"/>',
  market: '<rect x="14" y="50" width="70" height="30" rx="15" fill="#d9534a"/><circle cx="84" cy="65" r="15" fill="#fbf0d3"/><circle cx="84" cy="65" r="5"/><path d="M30 58v.1M46 70v.1M60 58v.1M30 74v.1M60 74v.1" stroke="#fff" stroke-width="7"/><circle cx="88" cy="28" r="18" fill="#fffdf8"/><path d="M80 20l16 16M96 20L80 36" stroke="#d9364a" stroke-width="6"/>',
  crystal: '<path d="M60 10l26 30-10 48H44L34 40z" fill="#f3a9bd"/><path d="M34 40h52M60 10l-8 30 8 48 8-48z"/><path d="M20 58l12 10-4 20H12L8 68zM100 58l12 10-4 20H92l-4-20z" fill="#f3a9bd"/>',
  cut: '<path d="M34 26h52l20 22-46 46L14 48z" fill="#CFE6F7"/><path d="M14 48h92M34 26l12 22 14 46 14-46 12-22M46 48l14-22 14 22"/><path d="M100 12v16M92 20h16M16 14v12M10 20h12" stroke="#2F6FB3"/>',
  button: '<circle cx="60" cy="52" r="40" fill="#3BA99C"/><circle cx="60" cy="52" r="29" fill="#7fd0c6"/><circle cx="50" cy="43" r="5" fill="#1b1b1b"/><circle cx="70" cy="43" r="5" fill="#1b1b1b"/><circle cx="50" cy="62" r="5" fill="#1b1b1b"/><circle cx="70" cy="62" r="5" fill="#1b1b1b"/><path d="M50 43l20 19M70 43L50 62" stroke="#d9364a" stroke-width="5"/>',
  order: '<path d="M10 84h100"/><rect x="10" y="38" width="28" height="36" rx="4" fill="#F5C518" transform="rotate(-6 24 56)"/><rect x="46" y="28" width="28" height="36" rx="4" fill="#A9D3E8"/><rect x="82" y="38" width="28" height="36" rx="4" fill="#F0A39B" transform="rotate(6 96 56)"/><circle cx="24" cy="84" r="6" fill="#fffdf8"/><circle cx="60" cy="84" r="6" fill="#fffdf8"/><circle cx="96" cy="84" r="6" fill="#fffdf8"/>',
  jigsaw: '<path d="M22 28h30c-6-14 16-14 10 0h30v28c-14-6-14 16 0 10v26H62c6-14-16-14-10 0H22V66c-14 6-14-16 0-10z" fill="#A9D3E8"/><path d="M57 40v36M40 58h36" stroke-dasharray="4 7"/>',
  myth: '<rect x="14" y="26" width="42" height="58" rx="7" fill="#F0A39B" transform="rotate(-7 35 55)"/><rect x="62" y="26" width="42" height="58" rx="7" fill="#9BD0A8" transform="rotate(7 83 55)"/><path d="M27 47l17 17M44 47L27 64M73 57l8 9 15-20" stroke-width="5"/>'
};
const art = k => `<svg viewBox="0 0 120 104" aria-hidden="true" fill="none" stroke="#1b1b1b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${ART[k]}</svg>`;
const GAMES = {
  board: { name: 'Climb the board', line: 'Roll the die on a 3D board. Climb ladders, dodge snakes!', stamp: 'Climber' },
  brew: { name: 'Make the chai', line: 'Pick the leaf, run the machine, boil it and pour. All in 3D!', stamp: 'Chai maker' },
  foam: { name: 'The foam lab', line: 'Make foam from plants, then give a champi head massage!', stamp: 'Champi champ' },
  market: { name: 'Cloth inspector', line: 'London, 1722. Which cloth is against the law? You decide!', stamp: 'Inspector' },
  crystal: { name: 'Crystal kitchen', line: 'Squeeze sugarcane, boil it into crystals, then smash!', stamp: 'Sugar maker' },
  cut: { name: 'Diamond workshop', line: 'Test a diamond, make a secret deal, then polish it till it sparkles!', stamp: 'Diamond cutter' },
  button: { name: 'The button box', line: 'Drill a shell, tie a knot, cut a buttonhole and dress up a coat!', stamp: 'Button maker' },
  order: { name: 'Fix the timeline', line: 'The story is mixed up. Put it back in order.', stamp: 'Time keeper' },
  jigsaw: { name: 'Picture puzzle', line: 'Swap the pieces to find the hidden scene.', stamp: 'Puzzler' },
  myth: { name: 'Myth or history?', line: 'Is it true, or just a tall tale?', stamp: 'Myth buster' }
};
const QUICK = ['order', 'jigsaw', 'myth'], isBig = k => !!k && !QUICK.includes(k);
const gamesOf = d => GAMES[d.game] ? [d.game, ...QUICK] : QUICK; // "game" in the episode's JSON names its big 3D game

/* ---------- stamps (this browser only) ---------- */
const stamps = () => { try { return JSON.parse(store.get('ho-stamps') || '{}') || {}; } catch (e) { return {}; } };
const has = (id, k) => !!(stamps()[id] || {})[k];
const award = (id, k) => { const s = stamps(), fresh = !(s[id] || {})[k]; (s[id] = s[id] || {})[k] = 1; store.set('ho-stamps', JSON.stringify(s)); return fresh; };

/* ---------- sound ---------- */
let ac = null, mute = store.get('ho-mute') === '1';
function tone(f, t, d, type = 'triangle', v = .12, to) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d); }
function sfx(k) {
  if (mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    if (k === 'roll') [0, .16, .31, .45, .57, .7].forEach((t, i) => tone(190 + (i % 3) * 60, t, .06, 'square', .05));
    if (k === 'step') tone(420, 0, .07);
    if (k === 'up') [392, 494, 587, 784].forEach((f, i) => tone(f, i * .16, .2));
    if (k === 'down') tone(620, 0, .9, 'sawtooth', .05, 130);
    if (k === 'yes') [523, 659, 784].forEach((f, i) => tone(f, i * .09, .22));
    if (k === 'no') tone(240, 0, .22, 'triangle', .1, 180);
    if (k === 'win') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .13, .3));
  } catch (e) {}
}

/* ---------- dialogs ---------- */
let onShut = null;
function openDlg(html, cls = '') { if (dlg.hasAttribute('open')) shut(); dlg.className = 'play dlg ' + cls + (dlg.showModal ? '' : ' old'); dlg.innerHTML = `<div class="dlg-in">${html}</div>`; dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); dlg.scrollTop = 0; const f = $('.go,[data-v],button', dlg); if (f) f.focus({ preventScroll: true }); }
function shut() { const f = onShut; onShut = null; if (dlg.hasAttribute('open')) dlg.close ? dlg.close() : dlg.removeAttribute('open'); dlg.innerHTML = ''; if (f) f(); }
dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); });
document.addEventListener('keydown', e => { // A/B/C or 1/2/3 answer from a keyboard or a presenter's remote
  if (!dlg.hasAttribute('open') || !/^[1-3a-c]$/i.test(e.key)) return; const o = $$('.opts [data-v] kbd', dlg); const i = '123'.includes(e.key) ? +e.key - 1 : 'abc'.indexOf(e.key.toLowerCase()); if (o[i]) o[i].parentNode.click();
});
const ask = html => new Promise(res => { let done = false; const end = v => { if (done) return; done = true; onShut = null; shut(); res(v); }; openDlg(html); onShut = () => { if (!done) { done = true; res(null); } }; $$('[data-v]', dlg).forEach(b => { b.onclick = () => end(b.dataset.v); }); });

/* ---------- video, inside the page ---------- */
function watch(m, d, stopId) {
  const s = d.stops.find(x => x.id === stopId), t = s ? toSec(s.t) : 0;
  if (!isLive(m)) return;
  const src = at => `https://www.youtube-nocookie.com/embed/${ytId(m.youtube)}?start=${at}&autoplay=1&rel=0&playsinline=1`;
  openDlg(`<div class="vhead"><h2>${s ? esc(s.title) : esc(m.title)}</h2><button class="x" id="v-x" aria-label="Close the video">✕</button></div>
    <div class="vbox"><iframe title="${esc(m.title)}" src="${esc(src(t))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
    <div class="opts row">${t ? '<button class="big" id="v-0">Watch from the start</button>' : ''}<a class="big" href="#${esc(m.id)}/${esc(s ? s.id : 'story')}" id="v-s">Read the story</a></div>
    <p class="fine">Video not showing? Some schools block YouTube. You can still read the story, or <a href="https://www.youtube.com/watch?v=${esc(ytId(m.youtube))}&t=${t}s" target="_blank" rel="noopener">open it on YouTube</a>.</p>`, 'wide');
  $('#v-x').onclick = shut; $('#v-s').onclick = () => { onShut = null; shut(); };
  if (t) $('#v-0').onclick = () => { $('iframe', dlg).src = src(0); };
}
const soon = m => premiere(m) > new Date() ? `The video premieres on ${fmtDate(m.date)}, ${time12(m)} IST.` : 'The video link is coming soon.';

/* ---------- the end of every game: stamp, then the video ---------- */
function finish(k, o) {
  const m = meta, d = ep, fresh = award(m.id, k), list = gamesOf(d), left = list.filter(x => !has(m.id, x)), s = d.stops.find(x => x.id === o.stop), nx = left[0] || list[(list.indexOf(k) + 1) % list.length];
  sfx('win');
  openDlg(`${RM ? '' : `<div class="conf" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i * 83) % 700}ms;--c:${['#F5C518', '#D9534A', '#3A9D5D', '#2F6FB5'][i % 4]}"></i>`).join('')}</div>`}
    <div class="inkstamp${fresh ? ' new' : ''}"><small>HISTORY OF</small><b>${esc(GAMES[k].stamp)}</b><small>${esc(topic(m).toUpperCase())}</small></div>
    <h2>${esc(o.title)}</h2><p>${esc(o.text)}</p>${o.extra || ''}
    ${left.length ? '' : `<p class="all">You have every ${esc(topic(m))} stamp. You're a history explorer!</p>`}
    ${isLive(m) ? `<button class="big go" id="f-w">▶ See what really happened</button>` : `<p class="fine">${esc(soon(m))}</p>`}
    <div class="opts row">${o.more ? `<button class="big" id="f-m">${esc(o.more.label)}</button>` : ''}<button class="big" id="f-a">Play again</button><button class="big" id="f-n">${esc(GAMES[nx].name)} →</button></div>
    <button class="lnk" id="f-b">All ${esc(topic(m))} games</button>`, 'win');
  const go = f => () => { onShut = null; shut(); f(); };
  if (isLive(m)) $('#f-w').onclick = () => { onShut = null; watch(m, d, s && s.id); onShut = () => { if (meta === m && game === k) finishAgain(k, o); }; };
  if (o.more) $('#f-m').onclick = go(o.more.go);
  $('#f-a').onclick = go(o.again); $('#f-n').onclick = go(() => { location.hash = `#${m.id}/${nx}`; }); $('#f-b').onclick = go(() => { location.hash = '#' + m.id; });
  onShut = () => { location.hash = '#' + m.id; };
}
function finishAgain(k, o) { const was = mute; mute = true; finish(k, o); mute = was; }

/* ---------- class mode ---------- */
const classOn = () => root.dataset.class === 'on';
const TEAMS = [['Red', '#D9534A'], ['Blue', '#2F6FB5'], ['Green', '#2E8B57'], ['Purple', '#7A4FA8']];
let score; try { score = JSON.parse(sessionStorage.getItem('ho-score')); } catch (e) {} if (!Array.isArray(score) || score.length < 2) score = [0, 0];
function teamBar() {
  const bar = $('#teams'); bar.hidden = !(classOn() && game && !isBig(game) && !view.classList.contains('hide')); if (bar.hidden) return;
  bar.innerHTML = `<span class="tl">Tap a team to give a point</span>${score.map((n, i) => `<button data-t="${i}" style="--p:${TEAMS[i][1]}" aria-label="${TEAMS[i][0]} team, ${n} points. Add one.">${TEAMS[i][0]} <b>${n}</b></button>`).join('')}<span class="tc">${score.length < 4 ? '<button data-a="add">+ team</button>' : ''}${score.length > 2 ? '<button data-a="del">− team</button>' : ''}<button data-a="zero">Reset</button></span>`;
}
$('#teams').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { score[b.dataset.t]++; sfx('yes'); } if (b.dataset.a === 'add') score.push(0); if (b.dataset.a === 'del') score.pop(); if (b.dataset.a === 'zero') score = score.map(() => 0); try { sessionStorage.setItem('ho-score', JSON.stringify(score)); } catch (x) {} teamBar(); });
function setClass(on) { if (on) root.dataset.class = 'on'; else delete root.dataset.class; store.set('ho-class', on ? '1' : '0'); $$('[data-classbtn]').forEach(b => { b.setAttribute('aria-pressed', on); }); teamBar(); dispatchEvent(new Event('resize')); }
document.addEventListener('click', e => { if (e.target.closest('[data-classbtn]')) { setClass(!classOn()); H.toast(classOn() ? 'Class mode on: big text and teams' : 'Class mode off'); if (game && !isBig(game)) show(meta, game); } });

/* ---------- shared page bits ---------- */
// stillsShowYear: the episode's stills have the date printed on them, so crop it out of the timeline game
const pic = s => `<span class="pic${ep.stillsShowYear ? ' crop' : ''}">${s.photo ? `<img src="${esc(s.photo.src)}" alt="" draggable="false">` : `<svg viewBox="0 0 320 224" aria-hidden="true">${(window.SCENES[s.icon] || window.SCENES.glasses)()}</svg>`}</span>`;
const bar = k => `<div class="gbar"><a class="back" href="#${esc(meta.id)}">← ${esc(topic(meta))}</a><h1 tabindex="-1">${esc(GAMES[k].name)}</h1><button class="snd" id="snd" aria-pressed="${!mute}">${mute ? 'Sound off' : 'Sound on'}</button></div>`;
view.addEventListener('click', e => { const b = e.target.closest('#snd'); if (b) { mute = !mute; store.set('ho-mute', mute ? '1' : '0'); b.textContent = mute ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', !mute); sfx('step'); } });

/* ---------- episode play page ---------- */
function hub() {
  const m = meta, d = ep, list = gamesOf(d), n = list.filter(k => has(m.id, k)).length;
  view.innerHTML = `<div class="pwrap hub">
    <header class="hubhead"><div><span class="tag">${esc(d.stops[0].year)} → ${esc(d.stops[d.stops.length - 1].year)}</span><h1 tabindex="-1">${esc(m.title)}</h1><p class="lead">${esc(m.hook)}</p>
      <div class="opts row">${isLive(m) ? '<button class="big" id="h-w">▶ Watch the story</button>' : `<p class="fine">${esc(soon(m))}</p>`}</div></div>
      <img class="hubimg" src="${esc(m.thumb)}" alt="" width="1280" height="720"></header>
    <h2>Pick a game</h2>
    <div class="toys">${list.map(k => `<a class="toy g-${k}${isBig(k) ? ' g-big' : ''}" href="#${esc(m.id)}/${k}">${art(k)}<span><b>${esc(GAMES[k].name)}</b><small>${esc(GAMES[k].line)}</small></span>${has(m.id, k) ? '<em class="got">Stamped</em>' : ''}</a>`).join('')}</div>
    <section class="card9"><h2>My stamps <small>${n} of ${list.length}</small></h2><div class="stamprow">${list.map(k => has(m.id, k) ? `<div class="inkstamp"><small>HISTORY OF</small><b>${esc(GAMES[k].stamp)}</b><small>${esc(topic(m).toUpperCase())}</small></div>` : `<div class="inkstamp empty"><b>${esc(GAMES[k].stamp)}</b></div>`).join('')}</div>${n ? '<button class="lnk" id="h-clr">Clear my stamps on this device</button>' : ''}</section>
    <section class="deeper"><div><h2>Explore deeper</h2><p>For teachers and older students: the full story, stop by stop, with ${Object.keys(d.sources).length} sources and the second each one appears in the video.</p></div><a class="big" href="#${esc(m.id)}/story">Open the full story →</a></section></div>`;
  if (isLive(m)) $('#h-w').onclick = () => watch(m, d);
  if (n) $('#h-clr').onclick = async () => { if (await ask('<h2>Clear all stamps on this device?</h2><p>Good for handing the tablet to the next student.</p><div class="opts row"><button class="big" data-v="0">Keep them</button><button class="big" data-v="1">Clear stamps</button></div>') === '1') { store.set('ho-stamps', '{}'); hub(); home(); } };
}

/* ---------- quick game 1: order ---------- */
function order() {
  const pickN = 5, idxs = shuffle(ep.stops.map((_, i) => i)).slice(0, pickN).sort((a, b) => a - b), right = idxs.map(i => ep.stops[i]);
  const tray = shuffle(right.slice()); if (tray.every((s, i) => s === right[i])) tray.reverse();
  const slots = Array(right.length).fill(null), fixed = slots.map(() => false); let tries = 0;
  view.innerHTML = `<div class="pwrap gpage">${bar('order')}<p class="how" id="o-how" aria-live="polite">Tap the pictures from oldest to newest.</p>
    <div class="slots" id="slots"></div><div class="tray" id="tray"></div>
    <div class="opts row"><button class="big go" id="o-chk" disabled>${classOn() ? 'Reveal the answer' : 'Check my order'}</button><button class="big" id="o-hint">Give me a hint</button></div></div>`;
  const how = t => { $('#o-how').textContent = t; };
  const draw = () => {
    $('#slots').innerHTML = slots.map((s, i) => `<button class="slot${s ? ' full' : ''}${fixed[i] ? ' ok' : ''}" data-i="${i}" ${!s || fixed[i] ? 'disabled' : ''} aria-label="Place ${i + 1}${s ? ': ' + esc(s.clue || s.title) + (fixed[i] ? ', correct, ' + esc(s.year) : '. Tap to take back') : ', empty'}">${s ? pic(s) : '<span class="pic"></span>'}<span class="when9">${fixed[i] ? esc(s.year) : i === 0 ? 'Oldest' : i === slots.length - 1 ? 'Newest' : i + 1}</span></button>`).join('');
    $('#tray').innerHTML = tray.filter(s => !slots.includes(s)).map(s => `<button class="tcard" data-id="${esc(s.id)}">${pic(s)}<b>${esc(s.clue || s.title)}</b>${s.clue ? '' : `<small>${esc(s.place)}</small>`}</button>`).join('');
    $('#o-chk').disabled = slots.includes(null); $('#o-hint').disabled = !slots.includes(null);
  };
  $('#tray').onclick = e => { const b = e.target.closest('.tcard'); if (!b) return; const i = slots.indexOf(null); slots[i] = right.find(s => s.id === b.dataset.id); sfx('step'); draw(); const f = $('.tcard') || $('#o-chk'); f.focus({ preventScroll: true }); };
  $('#slots').onclick = e => { const b = e.target.closest('.slot'); if (b) { slots[b.dataset.i] = null; sfx('step'); draw(); } };
  $('#o-hint').onclick = () => { const i = fixed.indexOf(false); const at = slots.indexOf(right[i]); if (at >= 0) slots[at] = null; slots[i] = right[i]; fixed[i] = true; sfx('up'); draw(); how(`${right[i].year}: that one goes here.`); if (fixed.every(Boolean)) end(); };
  const end = () => setTimeout(() => { if (game !== 'order') return; const s = right[Math.floor(Math.random() * right.length)]; finish('order', { title: 'Timeline fixed!', text: `${s.year}: ${s.kid || s.title + '.'}`, stop: s.id, again: order }); }, classOn() ? 5000 : 1800);
  $('#o-chk').onclick = () => {
    tries++; const cls = classOn(); let n = 0;
    slots.forEach((s, i) => { if (s === right[i]) { fixed[i] = true; n++; } });
    if (n === right.length) { draw(); how('Perfect! Look at the years.'); sfx('yes'); $('#o-chk').disabled = true; return end(); }
    if (cls) { right.forEach((s, i) => { slots[i] = s; fixed[i] = true; }); draw(); how(`You had ${n} of ${right.length} in the right place. Here is the real order.`); sfx('up'); $('#o-chk').disabled = true; return end(); }
    slots.forEach((s, i) => { if (!fixed[i]) slots[i] = null; }); sfx('no'); draw(); how(n ? `${n} in the right place! Try the others again.` : tries > 1 ? 'Not yet. Try a hint!' : 'Not yet. Look for clues in the pictures.');
  };
  draw();
}

/* ---------- quick game 2: jigsaw ---------- */
let lastPic = -1;
function jigsaw(cols = +store.get('ho-jig') || 3) {
  if (cols !== 4) cols = 3; const rows = cols === 4 ? 3 : 2, n = cols * rows, shots = ep.stops.filter(s => s.photo);
  let s = null; if (shots.length) { let i; do i = Math.floor(Math.random() * shots.length); while (shots.length > 1 && i === lastPic); lastPic = i; s = shots[i]; }
  const src = s ? s.photo.src : meta.thumb, tiles = [...Array(n).keys()]; do shuffle(tiles); while (tiles.some((t, i) => t === i));
  let sel = -1, moves = 0, over = false;
  view.innerHTML = `<div class="pwrap gpage">${bar('jigsaw')}<p class="how" id="j-how" aria-live="polite">Tap two pieces to swap them, or drag one onto another.</p>
    <div class="jig" id="jig" style="--c:${cols};--r:${rows};--img:url('${esc(new URL(src, document.baseURI).href)}')"></div>
    <div class="opts row"><button class="big" data-j="3" aria-pressed="${cols === 3}">6 pieces</button><button class="big" data-j="4" aria-pressed="${cols === 4}">12 pieces</button></div></div>`;
  const box = $('#jig');
  box.innerHTML = tiles.map((_, i) => `<button class="pc" data-i="${i}"></button>`).join('');
  const pcs = $$('.pc', box);
  const draw = () => pcs.forEach((p, i) => { const t = tiles[i], ok = t === i; p.style.backgroundPosition = `${(t % cols) / (cols - 1) * 100}% ${Math.floor(t / cols) / (rows - 1) * 100}%`; p.classList.toggle('ok', ok); p.classList.toggle('sel', sel === i); p.setAttribute('aria-label', `Place ${i + 1}: ${ok ? 'correct piece' : 'piece ' + (t + 1)}`); p.setAttribute('aria-disabled', ok); });
  const swap = (a, b) => { if (a === b || a < 0 || tiles[a] === a || tiles[b] === b) return; [tiles[a], tiles[b]] = [tiles[b], tiles[a]]; moves++; sel = -1; const good = tiles[a] === a || tiles[b] === b; sfx(good ? 'yes' : 'step'); draw(); if (tiles.every((t, i) => t === i)) done(); };
  const done = () => { over = true; box.classList.add('solved'); $('#j-how').textContent = s ? s.photo.alt + '.' : 'You found it!'; setTimeout(() => { if (game === 'jigsaw' && box.isConnected) finish('jigsaw', { title: `Solved in ${moves} swaps!`, text: s ? `${s.year}: ${s.kid || s.title + '.'}` : meta.hook + '.', stop: s && s.id, again: () => jigsaw(cols) }); }, 1900); };
  const tap = i => { if (over || tiles[i] === i) return; if (sel < 0) { sel = i; sfx('step'); draw(); } else if (sel === i) { sel = -1; draw(); } else swap(sel, i); };
  let d = null;
  box.addEventListener('pointerdown', e => { const p = e.target.closest('.pc'); if (!p || over || p.classList.contains('ok')) return; d = { i: +p.dataset.i, x: e.clientX, y: e.clientY, p, mv: false }; });
  const move = e => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (Math.hypot(x, y) > 8) d.mv = true; if (d.mv) { d.p.classList.add('drag'); d.p.style.transform = `translate(${x}px,${y}px) scale(1.04)`; } };
  let skip = false;
  const up = e => { if (!d) return; const q = d; d = null; q.p.classList.remove('drag'); q.p.style.transform = ''; if (!q.mv) return; skip = true; setTimeout(() => { skip = false; }, 0); if (e.type === 'pointercancel') return; const t = document.elementFromPoint(e.clientX, e.clientY), o = t && t.closest('.pc'); if (o) swap(q.i, +o.dataset.i); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  if (live) live.destroy(); live = { destroy() { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); } };
  box.addEventListener('click', e => { const p = e.target.closest('.pc'); if (p && !skip) tap(+p.dataset.i); });
  $$('[data-j]', view).forEach(b => { b.onclick = () => { store.set('ho-jig', b.dataset.j); jigsaw(+b.dataset.j); }; });
  draw();
}

/* ---------- quick game 3: myth or history ---------- */
function myth() {
  const T = shuffle((ep.truths || []).map(q => ({ ...q, yes: true }))).slice(0, 3), M = shuffle(ep.myths.map(q => ({ ...q, yes: false }))).slice(0, 3), qs = shuffle([...T, ...M]);
  let i = 0, good = 0; const cls = classOn();
  view.innerHTML = `<div class="pwrap gpage">${bar('myth')}<div class="dots" id="m-dots" role="img"></div><div class="fcard" id="flip"></div><div class="opts row" id="m-btn"></div></div>`;
  const marks = [];
  const draw = () => {
    const q = qs[i]; $('#m-dots').innerHTML = qs.map((_, k) => `<i class="${k === i ? 'on' : marks[k] || ''}"></i>`).join(''); $('#m-dots').setAttribute('aria-label', `Question ${i + 1} of ${qs.length}`);
    $('#flip').innerHTML = `<div class="fin"><div class="fr"><span class="tag">Someone says…</span><p>${esc(q.q)}</p></div><div class="bk" aria-hidden="true"></div></div>`;
    $('#m-btn').innerHTML = cls ? '<button class="big go" data-m="show">Reveal the answer</button>' : '<button class="big no" data-m="0">Myth!</button><button class="big yes" data-m="1">History!</button>';
    if (i) $('#m-btn button').focus({ preventScroll: true });
  };
  const answer = v => {
    const q = qs[i], ok = cls || (v === '1') === q.yes; if (!cls) { marks[i] = ok ? 'ok' : 'bad'; good += ok; } else marks[i] = 'ok'; sfx(cls ? 'up' : ok ? 'yes' : 'no');
    const bk = $('#flip .bk'); bk.className = 'bk ' + (q.yes ? 'is-true' : 'is-myth'); bk.removeAttribute('aria-hidden'); $('#flip .fr').setAttribute('aria-hidden', 'true');
    bk.setAttribute('role', 'status'); bk.innerHTML = `<span class="verdict">${q.yes ? 'HISTORY' : 'MYTH'}</span>${cls ? '' : `<small>${ok ? 'You got it!' : 'Tricky one!'}</small>`}<p class="claim">“${esc(q.q)}”</p><p>${esc(q.a)}</p>`; $('#flip').classList.add('over');
    $('#m-btn').innerHTML = `${isLive(meta) ? '<button class="big" data-m="clip">▶ See it in the video</button>' : ''}<button class="big go" data-m="next">${i < qs.length - 1 ? 'Next one →' : 'Get my stamp'}</button>`; $('#m-btn .go').focus({ preventScroll: true });
  };
  $('#m-btn').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const v = b.dataset.m;
    if (v === 'clip') return watch(meta, ep, qs[i].stop);
    if (v === 'next') { $('#flip').classList.remove('over'); if (++i < qs.length) return draw(); i--; return finish('myth', { title: cls ? 'Myths busted!' : `${good} out of ${qs.length}!`, text: 'Real historians always check. Every answer here comes from a source.', stop: qs[i].stop, again: myth }); }
    answer(v);
  };
  keys = e => { const b = { m: '0', h: '1', ArrowRight: 'next' }[e.key]; const t = b && $(`#m-btn [data-m="${b}"]`); if (t) t.click(); };
  draw();
}
document.addEventListener('keydown', e => { if (keys && !dlg.hasAttribute('open')) keys(e); });

/* ---------- router hooks ---------- */
function leave() { if (live) live.destroy(); live = null; keys = null; game = null; if (dlg.hasAttribute('open')) { onShut = null; shut(); } document.body.classList.remove('in-board', 'in-game'); teamBar(); }
function show(m, sub) {
  leave(); meta = m; ep = H.DATA[m.id]; game = gamesOf(ep).includes(sub) ? sub : null;
  root.style.setProperty('--acc', m.accent || '#D9822B');
  document.title = (game ? GAMES[game].name + ' · ' : '') + m.title + ' · History Of ___?';
  document.body.classList.toggle('in-game', !!game);
  if (isBig(game)) {
    document.body.classList.add('in-board'); view.innerHTML = bar(game) + '<div id="bd-root"></div>'; const want = m, g = game;
    import(new URL(g === 'board' ? 'js/board.js' : 'js/lab.js', document.baseURI).href).then(b => { if (game === g && meta === want) live = b.start($('#bd-root'), { ep, game: g, still: RM, level: 0, teams: () => classOn() && TEAMS.slice(0, score.length), ui: { esc, sfx, ask, store, shuffle, finish, classOn } }); })
      .catch(() => { $('#bd-root').innerHTML = '<p class="how">The game could not load. Check the connection and try again.</p>'; });
  } else if (game) ({ order, jigsaw, myth })[game](); else hub();
  teamBar(); scrollTo(0, 0); const h = $('h1', view); if (h) h.focus({ preventScroll: true });
}
const isPlay = (d, sub) => !sub || sub in GAMES;

/* ---------- home: the story cube and the shelf ---------- */
let faces = [], rot = [0, 0];
function home() {
  const E = H.eps(), ready = E.filter(e => e.data);
  faces = ready.slice(-6);
  const order = ['front', 'right', 'back', 'left', 'top', 'bottom'];
  $('#cube').innerHTML = order.map((f, i) => `<span class="cf c-${f}">${faces[i] ? `<img src="${esc(faces[i].thumb)}" alt="">` : '<b>?</b>'}</span>`).join('');
  $('#shelf').innerHTML = ready.slice().reverse().map(e => { const l = gamesOf(H.DATA[e.id]), n = l.filter(k => has(e.id, k)).length; return `<a class="box${GAMES[H.DATA[e.id].game] ? ' star' : ''}" href="#${esc(e.id)}" style="--a:${esc(e.accent)}"><img src="${esc(e.thumb)}" alt="" width="640" height="360" loading="lazy"><span class="bx"><b>${esc(topic(e))}</b><small>${esc(e.hook)}</small><span class="pips" role="img" aria-label="${n} of ${l.length} stamps">${l.map(k => `<i class="${has(e.id, k) ? 'on' : ''}"></i>`).join('')}</span></span></a>`; }).join('') +
    E.filter(e => !e.data).map(e => `<div class="box soon" style="--a:${esc(e.accent)}"><span class="q" aria-hidden="true">?</span><span class="bx"><b>${esc(topic(e))}</b><small>Opens ${esc(fmtDate(e.date))}</small></span></div>`).join('');
}
const ANG = [[0, 0], [0, -90], [0, -180], [0, 90], [-90, 0], [90, 0]];
let last = -1;
function rollCube() {
  if ($('#cube').classList.contains('spin')) return; let k; do k = Math.floor(Math.random() * faces.length); while (faces.length > 1 && k === last); last = k; sfx('roll');
  const snap = (cur, a) => { const t = cur + 720; return t + ((a - t) % 360 + 360) % 360; };
  rot = [snap(rot[0], ANG[k][0]), snap(rot[1], ANG[k][1])];
  const c = $('#cube'), e = faces[k]; c.classList.add('spin'); c.style.transform = `rotateX(-14deg) rotateY(-22deg) rotateX(${rot[0]}deg) rotateY(${rot[1]}deg)`; $('#cube-out').innerHTML = '<span class="wt">Rolling…</span>';
  setTimeout(() => { c.classList.remove('spin'); sfx('yes'); $('#cube-out').innerHTML = `<b>${esc(topic(e))}!</b><a class="big go" href="#${esc(e.id)}">Play this story →</a>`; }, RM ? 0 : 1500);
}
$('#cube-btn').onclick = rollCube; $('#cube-roll').onclick = rollCube;

if (store.get('ho-class') === '1') setClass(true); else setClass(false);
const top = $('.top'); new ResizeObserver(() => root.style.setProperty('--top', top.offsetHeight + 'px')).observe(top);
return { show, leave, home, isPlay };
};
