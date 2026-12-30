/* History Of ___? — static site.  No build step: data lives in data/*.json.
   To add an episode: add a row to data/episodes.json and a data/<id>.json like chai.json. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const fmtDate = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtShort = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
const toSec = t => String(t || '0').split(':').reduce((a, b) => a * 60 + (+b || 0), 0);
const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const ytId = u => (String(u || '').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1];
// premiere time is 19:30 IST unless the episode row sets its own "time" (24-hour IST)
const epTime = e => e.time || '19:30';
const time12 = e => { const [h, m] = epTime(e).split(':'); return (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); };
const premiere = e => new Date(e.date + 'T' + epTime(e) + ':00+05:30');
// a video counts as live only once its premiere time has passed
const isLive = e => !!(e && ytId(e.youtube) && premiere(e) <= new Date());
const ytAt = (meta, sec) => isLive(meta) ? `https://www.youtube.com/watch?v=${ytId(meta.youtube)}&t=${Math.floor(sec)}s` : null;
const topic = e => e.title.replace(/^History of /i, '');
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* source kinds: colour + icon */
const KIND = {
  Government: ['#1f6feb', '🏛'], 'International body': ['#0a7ea4', '🌐'], University: ['#8250df', '🎓'], Research: ['#6639ba', '🔬'],
  Museum: ['#bf3989', '🖼'], Library: ['#9a3b8a', '📚'], Archive: ['#8a5a2b', '🗄'], 'Primary source': ['#a0522d', '📜'],
  Encyclopedia: ['#57606a', '📖'], Dictionary: ['#4d5a66', '🔤'], Reference: ['#4d5a66', '🔖'], Book: ['#b35900', '📕'], 'Book excerpt': ['#b35900', '📕'], Journal: ['#7d4e00', '📑'],
  News: ['#cf222e', '📰'], Magazine: ['#d1453b', '🗞'], Article: ['#e16f24', '📄'], Biography: ['#9e6a03', '👤'],
  Industry: ['#2f7d4f', '🏭'], Company: ['#2f7d4f', '🏢'], Summary: ['#6e7781', '📝']
};
const kind = k => KIND[k] || ['#6e7781', '🔗'];

let EPS = [], DATA = {}, META = null, EP = null, idx = 0;
const views = { home: $('#home-view'), play: $('#play-view'), ep: $('#ep-view') };
let PLAY = null;
const showView = k => Object.entries(views).forEach(([n, v]) => v.classList.toggle('hide', n !== k));

/* ------------------------------------------------------------ split-flap */
const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function flap(el, text, opt = {}) {
  text = String(text).toUpperCase();
  const n = opt.width || text.length; text = text.padEnd(n, ' ').slice(0, n);
  if (el.children.length !== n) el.innerHTML = '<i></i>'.repeat(n);
  el.classList.add('flap'); el.style.setProperty('--n', n);
  el.setAttribute('aria-label', text.trim()); el.setAttribute('role', 'img');
  [...el.children].forEach((c, i) => {
    const t = text[i], blank = t === ' ';
    c.classList.toggle('sp', blank && !opt.tiles);
    if (c._t) clearTimeout(c._t);
    if (RM || blank) { c.textContent = blank ? ' ' : t; return; }
    let k = 2 + (Math.random() * 6 | 0) + (opt.stagger ? i : 0);
    const step = () => {
      if (k-- <= 0) { c.textContent = t; return; }
      c.textContent = CH[Math.random() * CH.length | 0];
      c.classList.remove('f'); void c.offsetWidth; c.classList.add('f');
      c._t = setTimeout(step, 60);
    };
    c._t = setTimeout(step, opt.delay || 0);
  });
}

/* ------------------------------------------------------------ small helpers */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800); }
function countUp(el, to) {
  const n = +to; if (RM || !isFinite(n)) { el.textContent = to; return; }
  const t0 = performance.now(), d = 900;
  const f = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); else el.textContent = to; };
  requestAnimationFrame(f);
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  if (e.target.dataset.count) countUp(e.target, e.target.dataset.count);
  io.unobserve(e.target);
}), { threshold: .15 }) : null;
function reveal(els) { els.forEach(el => { if (io && !RM) { el.classList.add('rv'); io.observe(el); } else if (el.dataset.count) el.textContent = el.dataset.count; }); }
function counter(el) { el.dataset.count = el.textContent; if (io && !RM) { el.textContent = '0'; io.observe(el); } }
function tilt(el, amt = 8) {
  if (!FINE || RM) return;
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * amt}deg) rotateX(${-y * amt}deg)`; });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}
function sourceCard(r, i = 0) {
  const [c, ic] = kind(r.kind);
  let host = ''; try { host = new URL(r.url).hostname.replace(/^www\./, ''); } catch (e) {}
  return `<a class="src" style="--k:${c};--i:${i}" href="${esc(r.url)}" target="_blank" rel="noopener"><span class="ic" aria-hidden="true">${ic}</span><span class="k">${esc(r.kind)}</span><b>${esc(r.name)}: ${esc(r.title)}</b><span class="note">${esc(r.note)}</span><span class="ext">${esc(host)} ↗</span></a>`;
}

/* ------------------------------------------------------------ theme + progress */
$('#theme').addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; store.set('ho-theme', nx);
});
addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; $('#progress').style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }, { passive: true });

/* ============================================================ HOME */
function status(e) {
  const past = premiere(e) <= new Date();
  if (e.data && isLive(e)) return ['NOW SHOWING', 'live'];
  if (e.data && !past) return ['BOARDING', 'board-now'];
  if (e.data) return ['ARRIVED', 'live'];
  return ['SCHEDULED', 'sched'];
}
// the latest episode that has premiered; falls back to the first with a page
const champion = () => [...EPS].reverse().find(e => e.data && premiere(e) <= new Date()) || EPS.find(e => e.data) || EPS[0];
const upcoming = () => EPS.find(e => premiere(e) > new Date());

function countdown(to) {
  let s = Math.max(0, (to - new Date()) / 1000) | 0;
  const d = s / 86400 | 0; s %= 86400; const h = s / 3600 | 0; s %= 3600; const m = s / 60 | 0;
  return d ? `${d}d ${h}h ${m}m` : `${h}h ${m}m ${s % 60}s`;
}
function tickCountdowns() { $$('[data-to]').forEach(el => { const t = new Date(+el.dataset.to); el.textContent = t > new Date() ? (el.dataset.pre || '') + countdown(t) : 'Premiered'; }); }

function renderBoard() {
  const W = Math.max(...EPS.map(e => topic(e).length));
  $('#dep-rows').innerHTML = EPS.map((e, i) => {
    const [st, cls] = status(e);
    return `<button class="dep-row" data-i="${i}" aria-pressed="false" aria-label="${esc(e.title)}, ${esc(fmtDate(e.date))}, ${st.toLowerCase()}"><span class="d" data-t="${esc(fmtShort(e.date))}"></span><span class="t" data-t="${esc(topic(e))}" data-w="${W}"></span><span class="pf"><span class="p" data-t="${String(i + 1).padStart(2, '0')}"></span></span><span class="st ${cls}">${st}</span></button>`;
  }).join('');
  $$('#dep-rows .dep-row').forEach((row, r) => $$('[data-t]', row).forEach(el => flap(el, el.dataset.t, { width: +el.dataset.w || 0, tiles: true, delay: r * 140, stagger: true })));
  $('#dep-rows').addEventListener('click', e => { const b = e.target.closest('.dep-row'); if (b) pickTicket(+b.dataset.i, true); });
  const tick = () => { try { $('#clock').textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch (e) {} tickCountdowns(); };
  tick(); setInterval(tick, 1000);
  pickTicket(Math.max(0, EPS.indexOf(champion())));
}

function pickTicket(i, user) {
  const e = EPS[i], d = DATA[e.id], live = isLive(e), future = premiere(e) > new Date();
  $$('#dep-rows .dep-row').forEach((r, j) => { r.classList.toggle('sel', j === i); r.setAttribute('aria-pressed', j === i); });
  const t = $('#ticket'); t.style.setProperty('--tk', e.accent || '#D9822B');
  const line = d ? `<div class="tk-line" aria-label="${d.stops.length} stops">${d.stops.map(s => `<i title="${esc(s.year)}: ${esc(s.title)}"></i>`).join('')}</div><div class="tk-ends"><span>${esc(d.stops[0].year)}</span><span>${esc(d.stops[d.stops.length - 1].year)}</span></div>` : '';
  const stats = d
    ? `<span><b>${d.stops.length}</b>stops</span><span><b>${Object.keys(d.sources).length}</b>sources</span><span><b>${esc(d.length)}</b>runtime</span>`
    : `<span><b>${esc(fmtShort(e.date))}</b>departs</span><span><b>${esc(epTime(e))}</b>IST</span>`;
  t.innerHTML = `<div class="tk-img">${e.thumb ? `<img src="${esc(e.thumb)}" alt="Thumbnail for ${esc(e.title)}" width="640" height="360">` : '<div class="soon">?</div>'}${live ? '<span class="tk-badge">▶ Now showing</span>' : future && d ? '<span class="tk-badge up">Boarding</span>' : ''}</div>
    <div class="tk-body"><div class="tk-no"><span>Platform ${i + 1} · Episode ${i + 1}</span><span>${esc(fmtDate(e.date))}</span></div>
    <div class="tk-title">${esc(topic(e))}</div><div class="tk-hook">${esc(e.hook)}</div>${line}
    <div class="tk-stats">${stats}</div>
    ${future ? `<div class="tk-count"><span>Premieres in</span> <b data-to="${premiere(e).getTime()}"></b></div>` : ''}
    <div class="cta">${d ? `<a class="btn main" href="#${esc(e.id)}">Play this story →</a>` : ''}${live ? `<a class="btn" href="${esc(e.youtube)}" target="_blank" rel="noopener">▶ YouTube</a>` : ''}</div>
    ${d ? '' : '<span class="tk-stamp">Ticket not issued yet</span>'}</div>`;
  tickCountdowns();
  t.classList.remove('swap'); void t.offsetWidth; t.classList.add('swap');
  if (user && innerWidth < 900) t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
}

function renderHero() {
  const words = EPS.map(topic), slot = $('#slot'); let i = Math.max(0, EPS.indexOf(champion()));
  flap(slot, words[i], { stagger: true });
  if (RM || words.length < 2) return;
  setInterval(() => { if (document.hidden || views.home.classList.contains('hide')) return; i = (i + 1) % words.length; flap(slot, words[i], { stagger: true }); }, 3200);
}

/* ---- episodes menu: grows with the line (search + groups + scroll) ---- */
function renderNav() {
  const now = new Date();
  const row = e => {
    const i = EPS.indexOf(e), d = DATA[e.id], [st, cls] = status(e);
    // search text includes stop years and places so "1983" or "Assam" finds the episode
    const extra = d ? d.stops.map(s => s.year + ' ' + s.place + ' ' + s.title).join(' ') : '';
    const body = `<span class="em-pf" style="--tk:${esc(e.accent || '#D9822B')}">${String(i + 1).padStart(2, '0')}</span>
      <span class="em-t"><b>${esc(topic(e))}</b><small>${esc(e.hook)}</small></span>
      <span class="em-m"><span class="st ${cls}">${st}</span><small>${esc(fmtDate(e.date))}</small></span>`;
    return d ? `<a class="em-row" href="#${esc(e.id)}" data-id="${esc(e.id)}" data-s="${esc((e.title + ' ' + e.hook + ' ' + extra).toLowerCase())}">${body}</a>`
             : `<div class="em-row soon" data-s="${esc((e.title + ' ' + e.hook).toLowerCase())}" aria-disabled="true">${body}</div>`;
  };
  const on = EPS.filter(e => e.data && premiere(e) <= now).reverse(), up = EPS.filter(e => !(e.data && premiere(e) <= now));
  $('#em-list').innerHTML = (on.length ? `<div class="em-g"><h4>On the line <span>${on.length}</span></h4>${on.map(row).join('')}</div>` : '') +
    (up.length ? `<div class="em-g"><h4>Coming up <span>${up.length}</span></h4>${up.map(row).join('')}</div>` : '') +
    '<p class="em-none" hidden>No episode matches that. Try another word.</p>';
  $('#em-count').textContent = `${EPS.length} episodes · ${EPS.filter(e => e.data).length} with pages`;
}
const emBtn = $('#ep-btn'), em = $('#epmenu');
function emOpen(open) {
  if (open === undefined) open = em.hidden;
  em.hidden = !open; $('#em-scrim').hidden = !open; emBtn.setAttribute('aria-expanded', open);
  document.body.classList.toggle('em-lock', open && innerWidth < 600);
  if (open) { $('#em-q').value = ''; emFilter(); setTimeout(() => (innerWidth >= 600 ? $('#em-q') : $('#em-x')).focus(), 30); const c = $('.em-row.cur', em); if (c) c.scrollIntoView({ block: 'nearest' }); }
}
function emFilter() {
  const q = $('#em-q').value.trim().toLowerCase(); let n = 0;
  $$('.em-row', em).forEach(r => { const hit = !q || q.split(/\s+/).every(w => r.dataset.s.includes(w)); r.hidden = !hit; n += hit; });
  $$('.em-g', em).forEach(g => { g.hidden = !$$('.em-row', g).some(r => !r.hidden); });
  $('.em-none', em).hidden = n > 0;
}
emBtn.addEventListener('click', () => emOpen());
$('#em-x').addEventListener('click', () => { emOpen(false); emBtn.focus(); });
$('#em-scrim').addEventListener('click', () => emOpen(false));
$('#em-q').addEventListener('input', emFilter);
em.addEventListener('click', e => { if (e.target.closest('a')) emOpen(false); });
document.addEventListener('click', e => { if (!em.hidden && !em.contains(e.target) && !emBtn.contains(e.target)) emOpen(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !em.hidden) { emOpen(false); emBtn.focus(); } });
em.addEventListener('keydown', e => {
  const rows = $$('a.em-row', em).filter(r => !r.hidden), i = rows.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); const r = rows[i + 1] || rows[0]; if (r) r.focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) $('#em-q').focus(); else rows[i - 1].focus(); }
  else if (e.key === 'Enter' && document.activeElement.id === 'em-q' && rows[0]) { location.hash = rows[0].getAttribute('href'); emOpen(false); }
});

function renderStats() {
  const live = EPS.filter(e => DATA[e.id]);
  const stops = live.reduce((a, e) => a + DATA[e.id].stops.length, 0);
  const urls = new Set(), kinds = new Set(), places = new Set(), ctys = new Set();
  live.forEach(e => { const d = DATA[e.id]; Object.values(d.sources).forEach(s => { urls.add(s.url); kinds.add(s.kind); }); d.stops.forEach(s => (s.geo || []).forEach(g => { places.add(g.name); ctys.add(g.country); })); });
  $('#stats').innerHTML = [[EPS.length, 'episodes on the line'], [stops, 'stops explored'], [urls.size, 'sources cited'], [places.size, 'places stamped'], [ctys.size, 'countries visited'], [kinds.size, 'kinds of source']]
    .map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
  $$('#stats b').forEach(counter);
  reveal($$('#stats .stat'));
}

/* ============================================================ EPISODE */
const TRAIN = `<svg viewBox="0 0 96 58" width="96" height="58" aria-hidden="true"><g stroke="#141414" stroke-width="3" stroke-linejoin="round"><rect x="8" y="18" width="52" height="26" rx="4" fill="var(--acc)"/><rect x="56" y="6" width="28" height="38" rx="3" fill="var(--acc)"/><rect x="62" y="12" width="16" height="12" rx="2" fill="#F5C518"/><rect x="18" y="4" width="12" height="16" fill="#141414"/><path d="M8 44 L0 54 H16 Z" fill="#F5C518"/><rect x="52" y="2" width="36" height="6" rx="2" fill="#141414"/></g><g fill="#fff" stroke="#141414" stroke-width="3"><circle cx="24" cy="48" r="8"/><circle cx="46" cy="48" r="8"/><circle cx="72" cy="48" r="8"/></g><path d="M24 48h48" stroke="#141414" stroke-width="3"/></svg>`;
let rideT = null, player = null, ytPoll = null, curGeo = null, places = [], mythSeen = new Set();

async function loadEp(id) {
  if (DATA[id]) return DATA[id];
  const m = EPS.find(e => e.id === id); const r = await fetch(m.data, { cache: 'no-cache' }); return (DATA[id] = await r.json());
}

function buildEpisode(meta) {
  META = meta; EP = DATA[meta.id];
  stopRide(); destroyPlayer();
  document.documentElement.style.setProperty('--acc', meta.accent || '#D9822B');
  $('#ep-title').textContent = EP.title; $('#ep-play').href = '#' + meta.id;
  $('#ep-board').innerHTML = `${esc(topic(meta).toUpperCase())}<small>PLATFORM ${EPS.indexOf(meta) + 1} · ${esc(EP.stops[0].year)} → ${esc(EP.stops[EP.stops.length - 1].year)}</small>`;
  $('#ep-intro').textContent = EP.intro; $('#ep-turn').textContent = EP.turn;
  $('#ep-thumb').src = meta.thumb || ''; $('#ep-thumb').alt = 'Thumbnail for ' + EP.title;
  tilt($('#ep-shot'), 10);
  const w = $('#ep-watch');
  w.removeAttribute('target');
  if (isLive(meta)) { w.href = meta.youtube; w.textContent = '▶ Watch on YouTube'; w.target = '_blank'; w.rel = 'noopener'; }
  else { w.removeAttribute('href'); w.textContent = (premiere(meta) > new Date() ? 'Premieres ' + fmtDate(meta.date) + ', ' + time12(meta) + ' IST' : 'Video link coming soon'); }
  $('#ep-facts').innerHTML = [[EP.stops.length, 'stops'], [Object.keys(EP.sources).length, 'sources'], [EP.length, 'minutes']].map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  $$('#ep-facts b').slice(0, 2).forEach(counter);

  // journey track
  $('#track').innerHTML = `<div class="done" id="done"></div><div class="train" id="train"><span class="puff"></span><span class="puff"></span><span class="puff"></span>${TRAIN}</div>` +
    EP.stops.map((s, i) => `<button class="stop" role="tab" data-i="${i}" aria-label="Stop ${i + 1}: ${esc(s.year)}, ${esc(s.title)}"><span class="board">${esc(s.board || s.title)}</span><span class="dot"></span><span class="yr">${esc(s.year)}</span></button>`).join('');

  // sources table controls
  $('#fstop').innerHTML = '<option value="">All stops</option>' + EP.stops.map((s, i) => `<option value="${i}">${esc(s.year)} · ${esc(s.title)}</option>`).join('');
  $('#q').value = ''; kindFilter = '';
  renderKinds();

  // myths
  mythSeen = new Set();
  $('#myths').innerHTML = EP.myths.map((m, i) => `<button class="myth" data-i="${i}" aria-label="Myth: ${esc(m.q)}. Tap to reveal."><div class="in"><div class="f"><span class="stampm">MYTH?</span><b>${esc(m.q)}</b><small>Tap to check ↻</small></div><div class="b"><span class="stampm">HISTORY SAYS</span><span>${esc(m.a)}</span><small>Tap to flip back</small></div></div></button>`).join('');
  updateMeter();

  // next band
  const i = EPS.indexOf(meta), nx = EPS[i + 1];
  $('#nx-title').textContent = nx ? 'Next: ' + topic(nx) : 'More stops coming';
  $('#nx-hook').textContent = nx ? nx.hook + ' · ' + fmtDate(nx.date) : 'New episodes every Sunday at 7:30 PM IST.';
  const nb = $('#nx-btn');
  if (nx && nx.data) { nb.href = '#' + nx.id; nb.textContent = 'Ride to ' + topic(nx) + ' →'; } else { nb.href = '#home'; nb.textContent = 'All episodes'; }

  buildWatch(); buildPassport();
}

/* ---- the one shared "current stop" ---- */
function setStop(i, opt = {}) {
  i = Math.max(0, Math.min(EP.stops.length - 1, i));
  const dir = i < idx ? -1 : 1, changed = i !== idx; idx = i;
  renderStop(changed ? dir : 0);
  if (opt.from !== 'video') syncWatch(); else renderNow();
  syncPassport(opt.from === 'map');
  store.set('ho-stop-' + EP.id, idx);
  history.replaceState(null, '', '#' + EP.id + '/' + EP.stops[idx].id);
  if (opt.scroll) $('#sec-journey').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
}

function renderStop(dir) {
  const s = EP.stops[idx];
  $$('.stop').forEach((b, i) => { b.classList.toggle('on', i === idx); b.classList.toggle('past', i < idx); b.setAttribute('aria-selected', i === idx); });
  moveTrain(dir);
  const sc = $('#scene');
  const art = s.photo ? `<img src="${esc(s.photo.src)}" alt="${esc(s.photo.alt || s.title)}">`
    : `<svg viewBox="0 0 320 224" role="img" aria-label="${esc(s.title)} illustration" style="color:var(--ink)">${(window.SCENES[s.icon] || window.SCENES.glasses)()}</svg>`;
  sc.innerHTML = `<div class="layer" style="--dir:${dir * 40}px">${art}</div><span class="board scene-yr">${esc(s.year)}</span><span class="swipe">← swipe →</span>`;
  $('#scene-cap').textContent = s.photo ? (s.photo.credit || '') : "Illustration in the episode's stick-figure style.";
  const yt = ytAt(META, toSec(s.t));
  $('#st-meta').innerHTML = `<span>Stop ${idx + 1} of ${EP.stops.length}</span><span>📍 ${esc(s.place)}</span>` +
    (yt ? `<a href="${esc(yt)}" target="_blank" rel="noopener">▶ ${esc(s.t)} in the video</a>` : `<span>⏱ ${esc(s.t)} in the video</span>`) +
    `<a href="#" id="copy">🔗 Copy link</a>`;
  const st = $('#story'); st.style.animation = 'none'; void st.offsetWidth; st.style.animation = '';
  $('#st-title').textContent = s.title;
  $('#st-story').textContent = s.story;
  const srcs = s.sources.map(k => EP.sources[k]).filter(Boolean);
  $('#st-cnt').textContent = srcs.length;
  $('#st-srcs').innerHTML = srcs.map(sourceCard).join('');
  $('#prev').disabled = idx === 0; $('#next').disabled = idx === EP.stops.length - 1;
}

function moveTrain(dir) {
  const on = $$('.stop')[idx], tr = $('#train'), rail = $('#rail'); if (!on || !tr) return;
  const x = on.offsetLeft + on.offsetWidth / 2;
  tr.style.transform = `translateX(${x - 48}px)`;
  if (dir) tr.classList.toggle('flip', dir < 0);
  $('#done').style.width = x + 'px';
  if (dir && !RM) { tr.classList.add('moving'); clearTimeout(tr._m); tr._m = setTimeout(() => tr.classList.remove('moving'), 900); }
  rail.scrollTo({ left: x - rail.clientWidth / 2, behavior: RM ? 'auto' : 'smooth' });
}

function stopRide() { clearInterval(rideT); rideT = null; const b = $('#ride'); b.textContent = '▶ Ride the line'; b.setAttribute('aria-pressed', 'false'); }
$('#ride').addEventListener('click', () => {
  if (rideT) return stopRide();
  if (idx >= EP.stops.length - 1) setStop(0);
  const b = $('#ride'); b.textContent = '❚❚ Pause the ride'; b.setAttribute('aria-pressed', 'true');
  rideT = setInterval(() => { if (idx >= EP.stops.length - 1) return stopRide(); setStop(idx + 1); }, 5000);
});
$('#track').addEventListener('click', e => { const b = e.target.closest('.stop'); if (b) { stopRide(); setStop(+b.dataset.i); } });
$('#prev').addEventListener('click', () => { stopRide(); setStop(idx - 1); });
$('#next').addEventListener('click', () => { stopRide(); setStop(idx + 1); });
$('#st-meta').addEventListener('click', e => {
  if (e.target.id !== 'copy') return; e.preventDefault();
  const url = location.href; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link to this stop copied'), () => toast(url));
});
(() => { // swipe the scene
  let x0 = null; const sc = $('#scene');
  sc.addEventListener('pointerdown', e => { x0 = e.clientX; });
  sc.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { stopRide(); setStop(idx + (dx < 0 ? 1 : -1)); } });
})();
document.addEventListener('keydown', e => {
  if (views.ep.classList.contains('hide') || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || e.target.closest('.mapbox')) return;
  if (e.key === 'ArrowRight') { stopRide(); setStop(idx + 1); }
  if (e.key === 'ArrowLeft') { stopRide(); setStop(idx - 1); }
});
addEventListener('resize', () => { if (EP && !views.ep.classList.contains('hide')) moveTrain(0); });

/* ---- watch with sources ---- */
let segs = [], vidSeg = -1, wasPaused = false; // vidSeg: the chapter the video itself is in, which can differ from the stop being read
function buildWatch() {
  const total = toSec(EP.length) || 1;
  const starts = EP.stops.map(s => toSec(s.t));
  segs = EP.stops.map((s, i) => ({ i, a: starts[i], b: i < starts.length - 1 ? starts[i + 1] : total }));
  const pct = v => (v / total * 100).toFixed(3) + '%';
  $('#vt-bar').innerHTML = (starts[0] > 0 ? `<div class="vt-seg" style="left:0;width:${pct(starts[0])}" data-intro="1" title="Intro">▶</div>` : '') +
    segs.map(g => { const s = EP.stops[g.i]; return `<button class="vt-seg" data-i="${g.i}" style="left:${pct(g.a)};width:${pct(g.b - g.a)}" aria-label="${esc(s.t)}: ${esc(s.title)}, ${s.sources.length} sources"><span class="nm">${esc(s.board || s.year)}</span><span class="no">${g.i + 1}</span><span class="dots">${s.sources.map(() => '<i></i>').join('')}</span></button>`; }).join('') +
    '<div class="vt-head" id="vt-head"></div>';
  $('#vt-ticks').innerHTML = [0, .25, .5, .75, 1].map(f => `<span>${fmtT(total * f)}</span>`).join('');
  fitLabels();
  const id = isLive(META) && ytId(META.youtube);
  const future = premiere(META) > new Date();
  $('#player').innerHTML = `<div class="poster"><img src="${esc(META.thumb || '')}" alt=""><div class="msg">${id
    ? `<button class="playbig" id="play" aria-label="Play the episode here">▶</button><b>Play here and follow the sources</b><span>Sources update as the video plays</span>`
    : `<b>${future ? 'Premieres ' + esc(fmtDate(META.date)) + ', ' + time12(META) + ' IST' : 'Video link coming soon'}</b>${future ? `<span class="tk-count" style="justify-content:center"><span>in</span> <b data-to="${premiere(META).getTime()}"></b></span>` : ''}<span>Until then, tap the chapters below to explore each stop's sources.</span>`}</div></div>`;
  if (id) $('#play').onclick = () => startPlayer(id, segs[idx] ? segs[idx].a : 0);
  syncWatch();
}
// chapter names: full size, then small, then just the stop number
function fitLabels() {
  $$('#vt-bar .vt-seg[data-i]').forEach(b => {
    const nm = $('.nm', b), fits = () => nm.offsetWidth <= b.clientWidth - 4;
    b.classList.remove('sm', 'num');
    if (!fits()) { b.classList.add('sm'); if (!fits()) b.classList.add('num'); }
  });
}
if ('ResizeObserver' in window) new ResizeObserver(fitLabels).observe($('#vt-bar')); else addEventListener('resize', fitLabels);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLabels);
$('#vt-bar').addEventListener('click', e => {
  const b = e.target.closest('.vt-seg'); if (!b) return;
  const i = b.dataset.intro ? 0 : +b.dataset.i, t = b.dataset.intro ? 0 : segs[i].a;
  if (player && player.seekTo) { player.seekTo(t, true); player.playVideo && player.playVideo(); }
  setStop(i);
});
$('#vt-bar').addEventListener('pointermove', e => {
  const b = e.target.closest('.vt-seg[data-i]'), tip = $('#vt-tip');
  if (!b) return tip.classList.remove('show');
  const s = EP.stops[+b.dataset.i], r = $('#vt').getBoundingClientRect();
  tip.textContent = `${s.t} · ${s.year} · ${s.title} · ${s.sources.length} sources`;
  tip.style.left = Math.max(80, Math.min(r.width - 80, e.clientX - r.left)) + 'px'; tip.classList.add('show');
});
$('#vt-bar').addEventListener('pointerleave', () => $('#vt-tip').classList.remove('show'));
function syncWatch(t) {
  if (!segs.length) return;
  const total = toSec(EP.length) || 1;
  if (t === undefined) t = segs[idx].a;
  $('#vt-head').style.left = `calc(${(t / total * 100).toFixed(3)}% - 2px)`;
  $$('#vt-bar .vt-seg[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === idx));
  renderNow();
}
function renderNow() {
  const s = EP.stops[idx], g = segs[idx], srcs = s.sources.map(k => EP.sources[k]).filter(Boolean);
  const playing = player && player.getPlayerState && player.getPlayerState() === 1 && vidSeg === idx;
  const yt = ytAt(META, g.a);
  const now = $('#now');
  // the player calls this twice a second: rebuild the card only when its content changes, or it flickers and loses its scroll
  const html = `<span class="live-dot"></span><h3>${esc(s.title)}</h3>
    <div class="when">${esc(s.year)} · ${fmtT(g.a)}–${fmtT(g.b)}${yt ? ` · <a href="${esc(yt)}" target="_blank" rel="noopener">open on YouTube ↗</a>` : ''}</div>
    <div class="srcs">${srcs.map(sourceCard).join('')}</div>`;
  if (now._html !== html) { now._html = html; now.innerHTML = html; }
  now.classList.toggle('playing', !!playing);
  const label = playing ? 'On screen now' : 'Chapter ' + (idx + 1) + ' of ' + EP.stops.length, dot = $('.live-dot', now);
  if (dot.textContent !== label) dot.textContent = label;
}
function loadYT() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  return new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = rej; document.head.appendChild(s);
  });
}
function startPlayer(id, start) {
  $('#player').innerHTML = '<div id="yt"></div>';
  loadYT().then(() => {
    player = new YT.Player('yt', {
      videoId: id, host: 'https://www.youtube-nocookie.com',
      playerVars: { start: Math.floor(start), autoplay: 1, rel: 0, playsinline: 1 },
      events: { onStateChange: onPlayerState }
    });
    vidSeg = idx; wasPaused = false;
    clearInterval(ytPoll);
    ytPoll = setInterval(() => {
      if (!player || !player.getCurrentTime || views.ep.classList.contains('hide')) return;
      if (![1, 2].includes(player.getPlayerState())) return; // still loading: no real time yet
      const t = player.getCurrentTime() || 0;
      let i = segs.findIndex(g => t >= g.a && t < g.b); if (i < 0) i = t < segs[0].a ? 0 : segs.length - 1;
      // follow the video only when it reaches another chapter, so a stamp or stop picked by hand stays picked
      if (i !== vidSeg) { vidSeg = i; if (i !== idx) setStop(i, { from: 'video' }); }
      syncWatch(t);
    }, 500);
  }).catch(() => { $('#player').innerHTML = `<div class="poster"><div class="msg"><b>The player could not load.</b><a class="btn main" href="${esc(META.youtube)}" target="_blank" rel="noopener">Watch on YouTube</a></div></div>`; });
}
function onPlayerState(e) {
  if (e.data === 2) wasPaused = true;
  if (e.data === 1 && wasPaused) { wasPaused = false; vidSeg = -1; } // pressing play again brings the page back to the video
  renderNow();
}
function destroyPlayer() { clearInterval(ytPoll); ytPoll = null; try { player && player.destroy && player.destroy(); } catch (e) {} player = null; }

/* ---- passport: each place is a stamp ---- */
const CTY = { India: '#D9822B', 'United Kingdom': '#2D5DA8', China: '#C0392B', Ireland: '#2E8B57', Germany: '#7A4FA8', 'United States': '#1F7A8C',
  France: '#3F51B5', Italy: '#2F7D4F', Greece: '#2B7BB9', Caribbean: '#B5472F', Haiti: '#8E3B63', Mauritius: '#0F8A7E', Fiji: '#2A8FA8', 'South Africa': '#6B7F1E', Brazil: '#1E8449', Portugal: '#A23B2A', Pakistan: '#2F6B4F', Bangladesh: '#0F7A5A' };
const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function buildPassport() {
  const P = {};
  EP.stops.forEach((s, i) => (s.geo || []).forEach(g => { const p = P[g.name] || (P[g.name] = { key: g.name, name: g.name, country: g.country || '', stops: [] }); if (!p.stops.includes(i)) p.stops.push(i); }));
  places = Object.values(P);
  const ct = {}; places.forEach(p => { ct[p.country] = (ct[p.country] || 0) + 1; });
  $('#pp-title').textContent = 'Passport · ' + topic(META);
  $('#pp-count').textContent = `${places.length} stamps · ${Object.keys(ct).length} countries`;
  $('#ctys').innerHTML = Object.entries(ct).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<span class="cty" style="--c:${CTY[c] || '#6e7781'}">${esc(c)} <b>${n}</b></span>`).join('');
  $('#stamps').innerHTML = places.map((p, k) => {
    const h = hash(p.name), shape = ['round', 'rect', 'oval'][h % 3], rot = (h % 11) - 5;
    const yrs = [...new Set(p.stops.map(i => EP.stops[i].year))];
    return `<button class="stamp s-${shape}" data-key="${esc(p.key)}" style="--c:${CTY[p.country] || '#6e7781'};--r:${rot}deg;--d:${k * 90}ms" aria-label="${esc(p.name)}, ${esc(p.country)}: stop ${p.stops.map(i => i + 1).join(', ')}">
      <span class="st-c">${esc(p.country)}</span><b>${esc(p.name)}</b><span class="st-y">${esc(yrs.length > 2 ? yrs[0] + ' +' + (yrs.length - 1) : yrs.join(' · '))}</span><span class="st-n">Stop ${p.stops.map(i => i + 1).join(' · ')}</span></button>`;
  }).join('');
  const st = $('#stamps'); st.classList.add('wait'); st.classList.remove('inked');
  const ink = () => { st.classList.remove('wait'); st.classList.add('inked'); };
  if (RM || !('IntersectionObserver' in window)) ink();
  else { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { ink(); o.disconnect(); } }, { threshold: .2 }); o.observe(st); }
  curGeo = null;
}
$('#stamps').addEventListener('click', e => {
  const b = e.target.closest('.stamp'); if (!b) return;
  const p = places.find(q => q.key === b.dataset.key); curGeo = p.key;
  stopRide(); setStop(p.stops.includes(idx) ? idx : p.stops[0], { from: 'map' });
  const low = $('#ep-place').getBoundingClientRect().top - (innerHeight - 260); // the card sits under the stamps: bring its start into view
  if (low > 0) scrollBy({ top: low, behavior: RM ? 'auto' : 'smooth' });
});
function syncPassport(fromStamp) {
  const s = EP.stops[idx];
  const keys = places.filter(p => p.stops.includes(idx)).map(p => p.key);
  if (!fromStamp || !keys.includes(curGeo)) curGeo = (s.geo && s.geo[0] && s.geo[0].name) || keys[0];
  $$('#stamps .stamp').forEach(b => { b.classList.toggle('on', b.dataset.key === curGeo); b.classList.toggle('here', keys.includes(b.dataset.key)); });
  const p = places.find(q => q.key === curGeo); if (!p) return;
  const srcs = s.sources.map(k => EP.sources[k]).filter(Boolean);
  const other = keys.filter(k => k !== curGeo);
  $('#ep-place').style.setProperty('--c', CTY[p.country] || 'var(--acc)');
  $('#ep-place').innerHTML = `<span class="eyebrow">${esc(p.country)} · ${p.stops.length} stop${p.stops.length > 1 ? 's' : ''} here</span><h3>${esc(p.name)}</h3>
    ${other.length ? `<p class="lede" style="margin:0 0 6px">This stop also travels to ${other.map(esc).join(', ')}.</p>` : ''}
    <div class="pl-stops">${p.stops.map(i => { const t = EP.stops[i]; return `<button class="pl-stop${i === idx ? ' on' : ''}" data-i="${i}"><span>Stop ${i + 1} · ${esc(t.year)} · ${esc(t.place)}</span><b>${esc(t.title)}</b><span>${t.sources.length} sources</span></button>`; }).join('')}</div>
    <p class="kicker" style="margin-top:18px">Sources for ${esc(s.year)} <span class="cnt">${srcs.length}</span></p><div class="srcs">${srcs.map(sourceCard).join('')}</div>`;
}
$('#ep-place').addEventListener('click', e => { const b = e.target.closest('.pl-stop'); if (b) setStop(+b.dataset.i, { from: 'map' }); });

/* ---- sources table ---- */
let kindFilter = '';
function renderKinds() {
  const c = {}; Object.values(EP.sources).forEach(r => { c[r.kind] = (c[r.kind] || 0) + 1; });
  const ks = Object.entries(c).sort((a, b) => b[1] - a[1]);
  $('#kinds').innerHTML = `<button class="chip${kindFilter ? '' : ' on'}" data-k="">All <span class="n">${Object.keys(EP.sources).length}</span></button>` +
    ks.map(([k, n]) => `<button class="chip${kindFilter === k ? ' on' : ''}" data-k="${esc(k)}" style="--k:${kind(k)[0]}">${kind(k)[1]} ${esc(k)} <span class="n">${n}</span></button>`).join('');
  renderSources();
}
$('#kinds').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { kindFilter = kindFilter === b.dataset.k ? '' : b.dataset.k; renderKinds(); } });
function renderSources() {
  const q = $('#q').value.trim().toLowerCase(), f = $('#fstop').value;
  const used = {}; EP.stops.forEach((s, i) => s.sources.forEach(k => (used[k] = used[k] || []).push(i)));
  const hl = t => { const e = esc(t); if (!q) return e; const qe = esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return e.replace(new RegExp(qe, 'gi'), m => `<mark>${m}</mark>`); };
  const rows = Object.entries(EP.sources).filter(([k, r]) => {
    const st = used[k] || [];
    if (f !== '' && !st.includes(+f)) return false;
    if (kindFilter && r.kind !== kindFilter) return false;
    return !q || [r.name, r.title, r.note, r.kind, ...st.map(i => EP.stops[i].year + ' ' + EP.stops[i].title)].join(' ').toLowerCase().includes(q);
  });
  $('#src-body').innerHTML = rows.map(([k, r]) => `<tr><td data-l="Source"><a class="sname" href="${esc(r.url)}" target="_blank" rel="noopener">${hl(r.name)} ↗</a><br><span class="sub">${hl(r.title)}</span></td><td data-l="Supports">${hl(r.note)}</td>
    <td data-l="Used at">${(used[k] || []).map(i => { const s = EP.stops[i], yt = ytAt(META, toSec(s.t)); return `<span style="white-space:nowrap"><button class="chip" data-stop="${i}" title="${esc(s.title)}">🚉 ${esc(s.year)}</button>${yt ? `<a class="chip ts" href="${esc(yt)}" target="_blank" rel="noopener" title="Open the video here">▶ ${esc(s.t)}</a>` : `<span class="chip ts" style="cursor:default">⏱ ${esc(s.t)}</span>`}</span>`; }).join(' ')}</td>
    <td data-l="Type"><span class="kindtag" style="--k:${kind(r.kind)[0]}"><i></i>${esc(r.kind)}</span></td></tr>`).join('') || '<tr><td colspan="4">No sources match that search.</td></tr>';
  $('#src-count').textContent = `${Object.keys(EP.sources).length} sources behind ${EP.stops.length} stops. Showing ${rows.length}. Tap a 🚉 station to jump to that stop, or ▶ to open the video at that moment.`;
}
$('#q').addEventListener('input', renderSources); $('#fstop').addEventListener('change', renderSources);
$('#src-body').addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b) { stopRide(); setStop(+b.dataset.stop, { scroll: true }); } });

/* ---- myths ---- */
$('#myths').addEventListener('click', e => { const m = e.target.closest('.myth'); if (!m) return; m.classList.toggle('flip'); mythSeen.add(m.dataset.i); updateMeter(); });
function updateMeter() { const n = EP ? EP.myths.length : 0; $('#m-txt').textContent = `${mythSeen.size} of ${n} checked`; $('#m-bar').style.width = (n ? mythSeen.size / n * 100 : 0) + '%'; if (n && mythSeen.size === n) toast('All myths checked. Nice work, historian!'); }
const mcStep = d => { const r = $('#myths'); r.scrollBy({ left: d * r.clientWidth * .8, behavior: RM ? 'auto' : 'smooth' }); };
$('#mc-prev').onclick = () => mcStep(-1); $('#mc-next').onclick = () => mcStep(1);

/* ---- section sub-nav ---- */
$$('[data-go]').forEach(b => b.addEventListener('click', () => $('#sec-' + b.dataset.go).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' })));
if ('IntersectionObserver' in window) {
  const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#subnav button').forEach(b => b.classList.toggle('on', 'sec-' + b.dataset.go === e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  ['journey', 'watch', 'map', 'sources', 'myths'].forEach(k => so.observe($('#sec-' + k)));
}

/* ============================================================ ROUTER */
let lastView = null;
async function route() {
  if (!PLAY) return; // still booting; boot calls route itself
  const [h, sub] = (decodeURIComponent(location.hash.slice(1)) || 'home').split('/');
  const meta = EPS.find(e => e.id === h && e.data);
  $$('.top nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (meta ? meta.id : h)));
  emBtn.toggleAttribute('aria-current', !!meta); $('#ep-cur').textContent = meta ? topic(meta) : '';
  $$('.em-row', em).forEach(r => r.classList.toggle('cur', !!meta && r.dataset.id === meta.id));
  if (meta && PLAY.isPlay(DATA[meta.id], sub)) { // #chai and #chai/myth: the play pages
    stopRide(); if (player && player.pauseVideo) player.pauseVideo();
    showView('play'); PLAY.show(meta, sub); lastView = 'play'; return;
  }
  PLAY.leave();
  if (meta) { // #chai/story and #chai/s1848: the full story with its sources
    showView('ep');
    document.title = meta.title + ' · History Of ___?';
    try { await loadEp(meta.id); } catch (e) { $('#ep-intro').textContent = 'This episode page could not load its data.'; return; }
    const fresh = !EP || META !== meta;
    if (fresh) buildEpisode(meta);
    let i = EP.stops.findIndex(s => s.id === sub);
    if (i < 0) i = fresh ? Math.min(+store.get('ho-stop-' + EP.id) || 0, EP.stops.length - 1) : idx;
    idx = i; setStop(i);
    if (lastView !== meta.id) scrollTo({ top: sub !== 'story' ? $('#sec-journey').offsetTop - 120 : 0, behavior: 'auto' });
    lastView = meta.id;
  } else {
    stopRide(); if (player && player.pauseVideo) player.pauseVideo();
    showView('home'); PLAY.home();
    document.title = 'History Of ___?';
    const ch = champion(); document.documentElement.style.setProperty('--acc', (ch && ch.accent) || '#D9822B');
    const target = { departures: '#departures-sec', about: '#about-sec', teachers: '#teachers-sec' }[h];
    if (target) requestAnimationFrame(() => $(target).scrollIntoView({ behavior: lastView === 'home' && !RM ? 'smooth' : 'auto' }));
    else if (lastView !== 'home') scrollTo(0, 0);
    lastView = 'home';
  }
}
addEventListener('hashchange', route);

/* ============================================================ BOOT */
fetch('data/episodes.json', { cache: 'no-cache' }).then(r => r.json()).then(async list => {
  EPS = list;
  await Promise.all(EPS.filter(e => e.data).map(e => loadEp(e.id).catch(() => { e.data = null; })));
  PLAY = window.HOPlay({ $, $$, esc, topic, isLive, toSec, ytId, store, premiere, fmtDate, time12, toast, DATA, eps: () => EPS });
  renderNav(); renderHero(); renderBoard(); renderStats();
  reveal($$('#home-view h2, .ep-head, #ep-view h2'));
  route();
}).catch(e => { console.error(e); $('#dep-rows').textContent = 'Episodes could not load.'; });
})();
