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
const ytAt = (meta, sec) => { const id = ytId(meta && meta.youtube); return id ? `https://www.youtube.com/watch?v=${id}&t=${Math.floor(sec)}s` : null; };
const premiere = d => new Date(d + 'T19:30:00+05:30');
const topic = e => e.title.replace(/^History of /i, '');
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* source kinds: colour + icon */
const KIND = {
  Government: ['#1f6feb', '🏛'], 'International body': ['#0a7ea4', '🌐'], University: ['#8250df', '🎓'], Research: ['#6639ba', '🔬'],
  Museum: ['#bf3989', '🖼'], Library: ['#9a3b8a', '📚'], Archive: ['#8a5a2b', '🗄'], 'Primary source': ['#a0522d', '📜'],
  Encyclopedia: ['#57606a', '📖'], Dictionary: ['#4d5a66', '🔤'], Book: ['#b35900', '📕'], 'Book excerpt': ['#b35900', '📕'], Journal: ['#7d4e00', '📑'],
  News: ['#cf222e', '📰'], Magazine: ['#d1453b', '🗞'], Article: ['#e16f24', '📄'], Biography: ['#9e6a03', '👤'],
  Industry: ['#2f7d4f', '🏭'], Company: ['#2f7d4f', '🏢'], Summary: ['#6e7781', '📝']
};
const kind = k => KIND[k] || ['#6e7781', '🔗'];

let EPS = [], DATA = {}, META = null, EP = null, idx = 0;
const views = { home: $('#home-view'), ep: $('#ep-view') };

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
  const now = new Date(), t = premiere(e.date);
  if (e.data && e.youtube && t <= now) return ['NOW SHOWING', 'live'];
  if (e.data && t <= now) return ['ARRIVED', 'live'];
  if (e.data) return ['BOARDING', 'board-now'];
  return ['SCHEDULED', 'sched'];
}
const champion = () => [...EPS].reverse().find(e => e.data) || EPS[0];

function renderBoard() {
  const W = Math.max(...EPS.map(e => topic(e).length));
  $('#dep-rows').innerHTML = EPS.map((e, i) => {
    const [st, cls] = status(e), tag = e.data ? 'a' : 'div';
    return `<${tag} class="dep-row" ${e.data ? `href="#${esc(e.id)}"` : ''} aria-label="${esc(e.title)}, ${esc(fmtDate(e.date))}, ${st.toLowerCase()}"><span class="d" data-t="${esc(fmtShort(e.date))}"></span><span class="t" data-t="${esc(topic(e))}" data-w="${W}"></span><span class="pf"><span class="p" data-t="${String(i + 1).padStart(2, '0')}"></span></span><span class="st ${cls}">${st}</span></${tag}>`;
  }).join('');
  $$('#dep-rows .dep-row').forEach((row, r) => $$('[data-t]', row).forEach(el => flap(el, el.dataset.t, { width: +el.dataset.w || 0, tiles: true, delay: r * 140, stagger: true })));
  const tick = () => { try { $('#clock').textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch (e) {} };
  tick(); setInterval(tick, 1000);
}

function renderHero() {
  const ch = champion(), name = topic(ch);
  $('#champ').textContent = "★ This week's champion: " + name;
  const b = $('#hero-btn'); b.href = '#' + ch.id; b.textContent = 'Board the ' + name + ' line →';
  document.documentElement.style.setProperty('--acc', ch.accent || '#D9822B');
  const words = [name, ...EPS.map(topic).filter(w => w !== name)];
  const slot = $('#slot'); let i = 0;
  flap(slot, words[0], { stagger: true });
  if (RM || words.length < 2) return;
  setInterval(() => { if (document.hidden || views.home.classList.contains('hide')) return; i = (i + 1) % words.length; flap(slot, words[i], { stagger: true }); }, 3200);
}

function renderNav() {
  $('#nav-eps').innerHTML = EPS.filter(e => e.data).map(e => `<a href="#${esc(e.id)}" data-nav="${esc(e.id)}">${esc(topic(e))}</a>`).join('');
}

/* coverflow of episode tickets */
let cfActive = 0;
function renderCoverflow() {
  const tr = $('#cf-track');
  tr.innerHTML = EPS.map((e, i) => {
    const d = DATA[e.id], live = !!d, days = Math.ceil((premiere(e.date) - new Date()) / 864e5);
    const stats = live
      ? `<span><b>${d.stops.length}</b>stops</span><span><b>${Object.keys(d.sources).length}</b>sources</span><span><b>${esc(d.length)}</b>runtime</span>`
      : `<span><b>${esc(fmtShort(e.date))}</b>departs</span><span><b>${days > 0 ? days : '—'}</b>${days === 1 ? 'day to go' : 'days to go'}</span>`;
    return `<a class="ticket" style="--tk:${esc(e.accent || '#D9822B')}" data-i="${i}" ${live ? `href="#${esc(e.id)}"` : 'role="group"'} aria-label="${esc(e.title)}">
      <div class="tk-img">${e.thumb ? `<img src="${esc(e.thumb)}" alt="" loading="lazy" width="640" height="360">` : '<div class="soon">?</div>'}</div>
      <div class="tk-body"><div class="tk-no"><span>Episode ${i + 1}</span><span>${esc(fmtDate(e.date))}</span></div>
      <div class="tk-title">${esc(topic(e))}</div><div class="tk-hook">${esc(e.hook)}</div>
      <div class="tk-stats">${stats}</div><div class="tk-cta">${live ? 'Board this train →' : 'Ticket not issued yet'}</div></div></a>`;
  }).join('');
  $('#cf-dots').innerHTML = EPS.map((e, i) => `<button aria-label="${esc(e.title)}" data-i="${i}"></button>`).join('');
  cfActive = Math.max(0, EPS.indexOf(champion()));
  layoutCf();
  let x0 = null, moved = false;
  tr.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  tr.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
  tr.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) cfGo(cfActive + (dx < 0 ? 1 : -1)); });
  tr.addEventListener('click', e => {
    const t = e.target.closest('.ticket'); if (!t) return;
    const i = +t.dataset.i;
    if (moved || i !== cfActive) { e.preventDefault(); if (!moved) cfGo(i); }
  });
  $('#cf-prev').onclick = () => cfGo(cfActive - 1);
  $('#cf-next').onclick = () => cfGo(cfActive + 1);
  $('#cf-dots').onclick = e => { const b = e.target.closest('button'); if (b) cfGo(+b.dataset.i); };
  $('#cf').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { cfGo(cfActive - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { cfGo(cfActive + 1); e.preventDefault(); } });
}
function cfGo(i) { cfActive = Math.max(0, Math.min(EPS.length - 1, i)); layoutCf(); }
function layoutCf() {
  $$('#cf-track .ticket').forEach((t, i) => {
    const o = i - cfActive, a = Math.abs(o);
    t.style.transform = `translateX(${o * 58}%) translateZ(${-a * 140}px) rotateY(${-Math.sign(o) * Math.min(a, 1) * 32}deg) scale(${1 - Math.min(a, 3) * .05})`;
    t.style.zIndex = 100 - a; t.style.opacity = a > 3 ? 0 : 1 - a * .15; t.style.filter = a ? 'saturate(.55)' : '';
    t.style.pointerEvents = a > 3 ? 'none' : '';
    t.tabIndex = a ? -1 : 0; t.setAttribute('aria-hidden', a ? 'true' : 'false');
  });
  $$('#cf-dots button').forEach((b, i) => b.setAttribute('aria-current', i === cfActive));
  $('#cf-prev').disabled = cfActive === 0; $('#cf-next').disabled = cfActive === EPS.length - 1;
}

function renderStats() {
  const live = EPS.filter(e => DATA[e.id]);
  const stops = live.reduce((a, e) => a + DATA[e.id].stops.length, 0);
  const urls = new Set(), kinds = new Set(), places = new Set();
  live.forEach(e => { const d = DATA[e.id]; Object.values(d.sources).forEach(s => { urls.add(s.url); kinds.add(s.kind); }); d.stops.forEach(s => (s.geo || []).forEach(g => places.add(g.name))); });
  $('#stats').innerHTML = [[EPS.length, 'episodes on the line'], [stops, 'stops explored'], [urls.size, 'sources cited'], [places.size, 'places on the map'], [kinds.size, 'kinds of source']]
    .map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
  $$('#stats b').forEach(counter);
  reveal($$('#stats .stat'));
}

/* ============================================================ MAPS */
let worldP = null;
const world = () => worldP || (worldP = fetch('vendor/countries-110m.json').then(r => r.json()));

function makeMap(box, { places, routes = [], journey = [], onPick }) {
  if (!window.d3 || !window.topojson) { box.innerHTML = '<p style="padding:20px">The map could not load.</p>'; return null; }
  const W = 720, H = 405, d3 = window.d3;
  box.innerHTML = '';
  const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Map of places in the story');
  const g = svg.append('g'), pinsG = svg.append('g');
  const pts = places.map(p => [p.lon, p.lat]);
  const proj = d3.geoNaturalEarth1().fitExtent([[70, 64], [W - 70, H - 40]], { type: 'MultiPoint', coordinates: pts });
  if (proj.scale() > 1100) proj.scale(1100).center(d3.geoCentroid({ type: 'MultiPoint', coordinates: pts })).translate([W / 2, H / 2]);
  const path = d3.geoPath(proj);
  const api = { select() {}, places };
  world().then(topo => {
    const land = window.topojson.feature(topo, topo.objects.countries).features;
    g.insert('path', ':first-child').datum(d3.geoGraticule10()).attr('class', 'grat').attr('d', path);
    g.insert('g', '.routes').selectAll('path').data(land).join('path').attr('class', d => 'country' + (d.id === '356' ? ' home' : '')).attr('d', path).append('title').text(d => d.properties.name);
  });
  const rG = g.append('g').attr('class', 'routes');
  if (journey.length > 1) rG.append('path').attr('class', 'journey').attr('d', d3.line().curve(d3.curveCatmullRom)(journey.map(p => proj(p))));
  const arc = (a, b) => { const [x1, y1] = proj(a), [x2, y2] = proj(b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, k = .22; return `M${x1},${y1} Q${mx - dy * k},${my + dx * k} ${x2},${y2}`; };
  const routeEls = rG.selectAll('.route').data(routes).join('path').attr('class', 'route').attr('d', r => arc(r.from, r.to)).attr('stroke', r => r.color);
  places.forEach(p => { [p.x, p.y] = proj([p.lon, p.lat]); });
  const pin = pinsG.selectAll('.pin').data(places).join('g').attr('class', 'pin').attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', p => p.name).attr('transform', p => `translate(${p.x},${p.y})`);
  pin.append('circle').attr('class', 'ring').attr('r', 9).style('display', 'none');
  pin.append('path').attr('d', 'M0 0V-10').attr('stroke', '#141414').attr('stroke-width', 2.5);
  pin.each(function (p) {
    const s = d3.select(this), w = 12 + p.label.length * 7.4;
    s.append('rect').attr('x', -w / 2).attr('y', -32).attr('width', w).attr('height', 22).attr('rx', 4).attr('fill', p.color).attr('stroke', '#141414').attr('stroke-width', 2.5);
    s.append('text').attr('y', -17).attr('text-anchor', 'middle').attr('fill', p.ink || '#141414').text(p.label);
    s.append('circle').attr('class', 'p').attr('r', 4.5).attr('fill', '#141414');
    s.append('text').attr('class', 'lbl').attr('x', w / 2 + 6).attr('y', -16).text(p.name).style('display', 'none');
    s.append('title').text(p.name);
  });
  pin.on('mouseenter', function () { d3.select(this).raise().select('.lbl').style('display', null); })
     .on('mouseleave', function (e, p) { if (!p.on) d3.select(this).select('.lbl').style('display', 'none'); })
     .on('click', (e, p) => onPick && onPick(p))
     .on('keydown', (e, p) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick && onPick(p); } });
  let T = d3.zoomIdentity, first = true;
  const zoom = d3.zoom().scaleExtent([1, 14]).translateExtent([[-W, -H], [2 * W, 2 * H]]).on('zoom', e => {
    T = e.transform; g.attr('transform', T);
    pin.attr('transform', p => `translate(${T.applyX(p.x)},${T.applyY(p.y)})`);
  });
  svg.call(zoom).on('wheel.zoom', null); // page scroll stays page scroll; use buttons / pinch / dbl-click
  svg.on('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); svg.call(zoom.scaleBy, e.deltaY < 0 ? 1.25 : .8, d3.pointer(e)); } }, { passive: false });
  const tools = document.createElement('div'); tools.className = 'map-tools';
  tools.innerHTML = '<button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Reset map" style="font-size:16px">⟲</button>';
  box.appendChild(tools);
  const [zi, zo, zr] = tools.children;
  const tr = () => svg.transition().duration(RM ? 0 : 450);
  zi.onclick = () => tr().call(zoom.scaleBy, 1.6); zo.onclick = () => tr().call(zoom.scaleBy, .625); zr.onclick = () => tr().call(zoom.transform, d3.zoomIdentity);
  const hint = document.createElement('div'); hint.className = 'map-hint'; hint.textContent = 'Drag to pan · ＋/− or Ctrl+scroll to zoom'; box.appendChild(hint);
  api.select = (key, routeFilter, follow) => {
    places.forEach(p => { p.on = p.key === key; });
    pin.select('.ring').style('display', p => p.on ? null : 'none');
    pin.select('.lbl').style('display', p => p.on ? null : 'none');
    pin.filter(p => p.on).raise();
    routeEls.classed('on', r => routeFilter ? routeFilter(r) : false);
    const p = places.find(q => q.key === key);
    if (!p) return;
    if (first) { first = false; return; }
    const crowded = places.some(q => q !== p && Math.hypot((q.x - p.x) * T.k, (q.y - p.y) * T.k) < 34);
    if (crowded) tr().call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.min(14, Math.max(T.k * 1.8, 4))).translate(-p.x, -p.y));
    else if (follow) { const x = T.applyX(p.x), y = T.applyY(p.y); if (x < 40 || x > W - 40 || y < 40 || y > H - 20) tr().call(zoom.translateTo, p.x, p.y); }
  };
  return api;
}

/* home atlas: every place of every episode */
let atlas = null;
function renderAtlas() {
  const live = EPS.filter(e => DATA[e.id]), P = {};
  live.forEach(e => DATA[e.id].stops.forEach((s, i) => (s.geo || []).forEach(gp => {
    const p = P[gp.name] || (P[gp.name] = { key: gp.name, name: gp.name, lat: gp.lat, lon: gp.lon, items: [] });
    if (!p.items.some(it => it.e === e && it.i === i)) p.items.push({ e, s, i });
  })));
  const places = Object.values(P).map(p => {
    const eps = [...new Set(p.items.map(it => it.e))];
    return Object.assign(p, { label: String(p.items.length), color: eps.length > 1 ? '#F5C518' : eps[0].accent, ink: eps.length > 1 ? '#141414' : '#fff' });
  });
  const routes = [];
  live.forEach(e => DATA[e.id].stops.forEach(s => { if ((s.geo || []).length > 1) routes.push({ from: [s.geo[0].lon, s.geo[0].lat], to: [s.geo[1].lon, s.geo[1].lat], color: e.accent }); }));
  atlas = makeMap($('#atlas-map'), { places, routes, onPick: pickAtlas });
  $('#atlas-legend').innerHTML = live.map(e => `<span><i style="background:${esc(e.accent)}"></i>${esc(e.title)}</span>`).join('') + '<span><i style="background:#F5C518"></i>Shared by several episodes</span>';
  const start = places.find(p => p.name === 'London') || places[0];
  if (start && atlas) pickAtlas(start);
}
function pickAtlas(p) {
  atlas.select(p.key);
  const n = p.items.reduce((a, it) => a + it.s.sources.length, 0);
  $('#atlas-card').innerHTML = `<span class="eyebrow">${p.items.length} stop${p.items.length > 1 ? 's' : ''} · ${n} source mentions</span><h3>${esc(p.name)}</h3>
    <div class="pl-stops">${p.items.map(({ e, s }) => `<a class="pl-stop" href="#${esc(e.id)}/${esc(s.id)}" style="text-decoration:none;border-left:6px solid ${esc(e.accent)}"><span>${esc(topic(e))} · ${esc(s.year)}</span><b>${esc(s.title)}</b><span>${s.sources.length} sources · ${esc(s.t)} in the video →</span></a>`).join('')}</div>`;
}

/* ============================================================ EPISODE */
const TRAIN = `<svg viewBox="0 0 96 58" width="96" height="58" aria-hidden="true"><g stroke="#141414" stroke-width="3" stroke-linejoin="round"><rect x="8" y="18" width="52" height="26" rx="4" fill="var(--acc)"/><rect x="56" y="6" width="28" height="38" rx="3" fill="var(--acc)"/><rect x="62" y="12" width="16" height="12" rx="2" fill="#F5C518"/><rect x="18" y="4" width="12" height="16" fill="#141414"/><path d="M8 44 L0 54 H16 Z" fill="#F5C518"/><rect x="52" y="2" width="36" height="6" rx="2" fill="#141414"/></g><g fill="#fff" stroke="#141414" stroke-width="3"><circle cx="24" cy="48" r="8"/><circle cx="46" cy="48" r="8"/><circle cx="72" cy="48" r="8"/></g><path d="M24 48h48" stroke="#141414" stroke-width="3"/></svg>`;
let rideT = null, map = null, player = null, ytPoll = null, curGeo = null, mythSeen = new Set();

async function loadEp(id) {
  if (DATA[id]) return DATA[id];
  const m = EPS.find(e => e.id === id); const r = await fetch(m.data); return (DATA[id] = await r.json());
}

function buildEpisode(meta) {
  META = meta; EP = DATA[meta.id];
  stopRide(); destroyPlayer();
  document.documentElement.style.setProperty('--acc', meta.accent || '#D9822B');
  $('#ep-title').textContent = EP.title;
  $('#ep-board').innerHTML = `${esc(topic(meta).toUpperCase())}<small>PLATFORM ${EPS.indexOf(meta) + 1} · ${esc(EP.stops[0].year)} → ${esc(EP.stops[EP.stops.length - 1].year)}</small>`;
  $('#ep-intro').textContent = EP.intro; $('#ep-turn').textContent = EP.turn;
  $('#ep-thumb').src = meta.thumb || ''; $('#ep-thumb').alt = 'Thumbnail for ' + EP.title;
  tilt($('#ep-shot'), 10);
  const w = $('#ep-watch');
  if (meta.youtube) { w.href = meta.youtube; w.textContent = '▶ Watch on YouTube'; w.target = '_blank'; w.rel = 'noopener'; }
  else { w.removeAttribute('href'); w.textContent = (premiere(meta.date) > new Date() ? 'Premieres ' : 'Video link coming · ') + fmtDate(meta.date); }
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

  buildWatch(); buildMap();
}

/* ---- the one shared "current stop" ---- */
function setStop(i, opt = {}) {
  i = Math.max(0, Math.min(EP.stops.length - 1, i));
  const dir = i < idx ? -1 : 1, changed = i !== idx; idx = i;
  renderStop(changed ? dir : 0);
  if (opt.from !== 'video') syncWatch(); else renderNow();
  syncMap(opt.from === 'map');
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
  sc.innerHTML = `<div class="layer" style="--dir:${dir * 40}px">${art}</div><span class="board stamp">${esc(s.year)}</span><span class="swipe">← swipe →</span>`;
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
let segs = [];
function buildWatch() {
  const total = toSec(EP.length) || 1;
  const starts = EP.stops.map(s => toSec(s.t));
  segs = EP.stops.map((s, i) => ({ i, a: starts[i], b: i < starts.length - 1 ? starts[i + 1] : total }));
  const pct = v => (v / total * 100).toFixed(3) + '%';
  $('#vt-bar').innerHTML = (starts[0] > 0 ? `<div class="vt-seg" style="left:0;width:${pct(starts[0])}" data-intro="1" title="Intro">▶</div>` : '') +
    segs.map(g => { const s = EP.stops[g.i]; return `<button class="vt-seg" data-i="${g.i}" style="left:${pct(g.a)};width:${pct(g.b - g.a)}" aria-label="${esc(s.t)}: ${esc(s.title)}, ${s.sources.length} sources">${esc(s.board || s.year)}<span class="dots">${s.sources.map(() => '<i></i>').join('')}</span></button>`; }).join('') +
    '<div class="vt-head" id="vt-head"></div>';
  $('#vt-ticks').innerHTML = [0, .25, .5, .75, 1].map(f => `<span>${fmtT(total * f)}</span>`).join('');
  const id = ytId(META.youtube);
  const future = premiere(META.date) > new Date();
  $('#player').innerHTML = `<div class="poster"><img src="${esc(META.thumb || '')}" alt=""><div class="msg">${id
    ? `<button class="playbig" id="play" aria-label="Play the episode here">▶</button><b>Play here and follow the sources</b><span>Sources update as the video plays</span>`
    : `<b>${future ? 'Premieres ' + esc(fmtDate(META.date)) + ', 7:30 PM IST' : 'Video link coming soon'}</b><span>Until then, tap the chapters below to explore each stop's sources.</span>`}</div></div>`;
  if (id) $('#play').onclick = () => startPlayer(id, segs[idx] ? segs[idx].a : 0);
  syncWatch();
}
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
  const playing = player && player.getPlayerState && player.getPlayerState() === 1;
  const yt = ytAt(META, g.a);
  $('#now').className = 'now' + (playing ? ' playing' : '');
  $('#now').innerHTML = `<span class="live-dot">${playing ? 'On screen now' : 'Chapter ' + (idx + 1) + ' of ' + EP.stops.length}</span><h3>${esc(s.title)}</h3>
    <div class="when">${esc(s.year)} · ${fmtT(g.a)}–${fmtT(g.b)}${yt ? ` · <a href="${esc(yt)}" target="_blank" rel="noopener">open on YouTube ↗</a>` : ''}</div>
    <div class="srcs">${srcs.map(sourceCard).join('')}</div>`;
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
      events: { onStateChange: renderNow }
    });
    clearInterval(ytPoll);
    ytPoll = setInterval(() => {
      if (!player || !player.getCurrentTime || views.ep.classList.contains('hide')) return;
      const t = player.getCurrentTime() || 0;
      let i = segs.findIndex(g => t >= g.a && t < g.b); if (i < 0) i = t < segs[0].a ? 0 : segs.length - 1;
      if (i !== idx) setStop(i, { from: 'video' });
      syncWatch(t);
    }, 500);
  }).catch(() => { $('#player').innerHTML = `<div class="poster"><div class="msg"><b>The player could not load.</b><a class="btn main" href="${esc(META.youtube)}" target="_blank" rel="noopener">Watch on YouTube</a></div></div>`; });
}
function destroyPlayer() { clearInterval(ytPoll); ytPoll = null; try { player && player.destroy && player.destroy(); } catch (e) {} player = null; }

/* ---- episode map ---- */
function buildMap() {
  const P = {}, routes = [], journey = [];
  EP.stops.forEach((s, i) => {
    (s.geo || []).forEach(gp => { const p = P[gp.name] || (P[gp.name] = { key: gp.name, name: gp.name, lat: gp.lat, lon: gp.lon, stops: [] }); if (!p.stops.includes(i)) p.stops.push(i); });
    if ((s.geo || []).length > 1) routes.push({ from: [s.geo[0].lon, s.geo[0].lat], to: [s.geo[1].lon, s.geo[1].lat], color: META.accent, i });
    if (s.geo && s.geo[0]) journey.push([s.geo[s.geo.length - 1].lon, s.geo[s.geo.length - 1].lat]);
  });
  const places = Object.values(P).map(p => Object.assign(p, { label: p.stops.map(i => i + 1).join('·'), color: '#F5C518' }));
  map = makeMap($('#ep-map'), { places, routes, journey, onPick: p => { curGeo = p.key; setStop(p.stops.includes(idx) ? idx : p.stops[0], { from: 'map' }); } });
  curGeo = null;
}
function syncMap(fromMap) {
  if (!map) return;
  const s = EP.stops[idx];
  const keys = map.places.filter(p => p.stops.includes(idx)).map(p => p.key);
  if (!fromMap || !keys.includes(curGeo)) curGeo = (s.geo && s.geo[0] && s.geo[0].name) || keys[0];
  map.select(curGeo, r => r.i === idx, !fromMap);
  const p = map.places.find(q => q.key === curGeo); if (!p) return;
  const srcs = s.sources.map(k => EP.sources[k]).filter(Boolean);
  $('#ep-place').innerHTML = `<span class="eyebrow">📍 ${p.stops.length} stop${p.stops.length > 1 ? 's' : ''} here</span><h3>${esc(p.name)}</h3>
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
  const [h, sub] = (decodeURIComponent(location.hash.slice(1)) || 'home').split('/');
  const meta = EPS.find(e => e.id === h && e.data);
  $$('.top nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (meta ? meta.id : h)));
  if (meta) {
    views.home.classList.add('hide'); views.ep.classList.remove('hide');
    document.title = meta.title + ' · History Of ___?';
    try { await loadEp(meta.id); } catch (e) { $('#ep-intro').textContent = 'This episode page could not load its data.'; return; }
    const fresh = !EP || META !== meta;
    if (fresh) buildEpisode(meta);
    let i = EP.stops.findIndex(s => s.id === sub);
    if (i < 0) i = fresh ? Math.min(+store.get('ho-stop-' + EP.id) || 0, EP.stops.length - 1) : idx;
    idx = i; setStop(i);
    if (lastView !== meta.id) scrollTo({ top: sub ? $('#sec-journey').offsetTop - 120 : 0, behavior: 'auto' });
    lastView = meta.id;
  } else {
    stopRide(); if (player && player.pauseVideo) player.pauseVideo();
    views.ep.classList.add('hide'); views.home.classList.remove('hide');
    document.title = 'History Of ___?';
    const ch = champion(); document.documentElement.style.setProperty('--acc', (ch && ch.accent) || '#D9822B');
    const target = { atlas: '#atlas-sec', about: '#about-sec' }[h];
    if (target) requestAnimationFrame(() => $(target).scrollIntoView({ behavior: lastView === 'home' && !RM ? 'smooth' : 'auto' }));
    else if (lastView !== 'home') scrollTo(0, 0);
    lastView = 'home';
  }
}
addEventListener('hashchange', route);

/* ============================================================ BOOT */
fetch('data/episodes.json').then(r => r.json()).then(async list => {
  EPS = list;
  await Promise.all(EPS.filter(e => e.data).map(e => loadEp(e.id).catch(() => { e.data = null; })));
  renderNav(); renderHero(); renderBoard(); renderCoverflow(); renderStats(); renderAtlas();
  reveal($$('#home-view h2, .ep-head, #ep-view h2'));
  route();
}).catch(() => { $('#dep-rows').textContent = 'Episodes could not load.'; });
})();
