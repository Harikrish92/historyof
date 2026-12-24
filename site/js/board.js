/* Snakes & Ladders: rules and turns. Drawing is done by board3d.js, or board2d.js without WebGL. */
const wait = ms => new Promise(r => setTimeout(r, ms));
const hasGL = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); return true; } catch (e) { return false; } };
export const PLAYERS = [{ name: 'Red', color: '#D9534A' }, { name: 'Blue', color: '#2F6FB5' }, { name: 'Green', color: '#2E8B57' }, { name: 'Purple', color: '#7A4FA8' }];

export function start(root, { ep, ui, still, level: first }) {
  const GL = hasGL();
  const { esc, sfx, ask, store, shuffle } = ui, B = ep.board, LAST = 36;
  let L = B.levels[first] || B.levels[0], R = null, dead = false, run = 0, busy = false, st = null, bag = [], flat = store.get('ho-flat') === '1' || !GL;
  root.innerHTML = `<div class="bd">
    <div class="bd-stage" id="bd-stage"></div>
    <div class="bd-side">
      <div class="bd-tabs" role="group" aria-label="Choose a board">${B.levels.map((l, i) => `<button data-l="${i}" aria-pressed="false">${esc(l.short)}</button>`).join('')}</div>
      <div class="bd-who" id="bd-who"></div>
      <p class="bd-msg" id="bd-msg" aria-live="polite"></p>
      <button class="big go" id="bd-roll">Roll</button>
      <div class="bd-foot"><button class="lnk" id="bd-new">New game</button><button class="lnk" id="bd-flat"></button></div>
    </div></div>`;
  const $ = s => root.querySelector(s), msg = t => { $('#bd-msg').textContent = t; }, rollBtn = $('#bd-roll');
  const alive = id => !dead && id === run;
  const cur = () => st.players[st.turn];

  function who() {
    $('#bd-who').innerHTML = st ? st.players.map((p, i) => `<span class="pl${i === st.turn ? ' on' : ''}" style="--p:${p.color}"><i></i><b>${esc(p.name)}</b><em>${p.pos}</em></span>`).join('') : '';
    root.querySelectorAll('.bd-tabs button').forEach((b, i) => b.setAttribute('aria-pressed', B.levels[i] === L));
    $('#bd-flat').textContent = flat ? '3D board' : 'Flat board'; $('#bd-flat').hidden = !GL;
  }
  async function build(players) {
    if (R) R.destroy(); R = null;
    const id = run, stage = $('#bd-stage'); stage.innerHTML = '';
    const load = async f => (await import(f ? './board2d.js' : './board3d.js')).create(stage, { level: L, players, still, onDie: () => turn() });
    let made; try { made = await load(flat); } catch (e) { flat = true; stage.innerHTML = ''; made = await load(true); }
    if (!alive(id)) { made.destroy(); return false; }
    R = made; players.forEach((p, i) => R.place(i, p.pos)); R.active(st.turn); return true;
  }

  async function setup() {
    const id = ++run; busy = true; rollBtn.disabled = true;
    st = { turn: 0, players: PLAYERS.slice(0, 2).map(p => ({ ...p, pos: 1, rolls: 0, slides: 0, climbs: 0 })) };
    who(); msg(''); await build(st.players); if (!alive(id)) return;
    const cls = ui.classOn();
    const n = await ask(`<span class="tag">${esc(L.when)}</span><h2>${esc(L.name)}</h2><p>${esc(L.intro)}</p>
      <p class="q">${cls ? 'How many teams?' : 'Who is playing?'}</p>
      <div class="opts row">${cls ? '' : '<button class="big" data-v="1">Me vs Chalky</button>'}${[2, 3, 4].map(k => `<button class="big" data-v="${k}">${k} ${cls ? 'teams' : 'players'}</button>`).join('')}</div>
      <p class="fine">${esc(B.note)}</p>`);
    if (!alive(id)) return;
    const k = +n || (cls ? 2 : 1);
    const list = k === 1 ? [{ ...PLAYERS[0], name: 'You' }, { name: 'Chalky', color: '#5b544a', bot: true }] : PLAYERS.slice(0, k).map(p => ({ ...p, name: cls ? p.name + ' team' : p.name }));
    st = { turn: 0, players: list.map(p => ({ ...p, pos: 1, rolls: 0, slides: 0, climbs: 0 })) };
    if (!await build(st.players)) return;
    next(0);
  }
  function next(i) {
    st.turn = i; R.active(i); who(); const p = cur(), id = run;
    if (p.bot) { rollBtn.disabled = true; msg('Chalky is rolling…'); busy = false; setTimeout(() => { if (alive(id)) turn(true); }, still ? 200 : 700); }
    else { busy = false; rollBtn.disabled = false; msg(p.name === 'You' ? 'Your turn! Roll the die.' : `${p.name}, it's your turn!`); }
  }
  async function quiz() {
    if (!bag.length) bag = shuffle(B.quiz.slice());
    const q = bag.pop(), stop = ep.stops.find(s => s.id === q.stop), opts = shuffle(q.options.map((t, i) => ({ t, ok: i === 0 }))), cls = ui.classOn();
    const id = run;
    const pick = await ask(`<span class="tag">Story square</span><h2>${esc(q.q)}</h2><div class="opts">${opts.map((o, i) => cls ? `<div class="big flat"><kbd>${'ABC'[i]}</kbd>${esc(o.t)}</div>` : `<button class="big" data-v="${i}"><kbd>${'ABC'[i]}</kbd>${esc(o.t)}</button>`).join('')}</div>${cls ? '<button class="big go" data-v="show">Reveal the answer</button>' : ''}`);
    if (!alive(id)) return false;
    let ok = !cls && pick !== null && opts[+pick] && opts[+pick].ok; const right = opts.find(o => o.ok).t;
    if (!cls) sfx(ok ? 'yes' : 'no');
    const v = await ask(`<span class="tag ${cls || ok ? 'ok' : ''}">${cls ? 'The answer' : ok ? 'Yes! Roll again' : 'Good try'}</span><h2>${esc(right)}</h2>
      <div class="fact">${stop.photo ? `<img src="${esc(stop.photo.src)}" alt="${esc(stop.photo.alt)}">` : ''}<p><b>${esc(stop.year)}.</b> ${esc(stop.kid || stop.title)}</p></div>
      <div class="opts row">${cls ? '<button class="big go" data-v="1">They got it! Roll again</button><button class="big" data-v="0">Not this time</button>' : '<button class="big go" data-v="go">Keep playing</button>'}</div>`);
    if (cls) { ok = v === '1'; if (ok) sfx('yes'); }
    return ok;
  }
  async function turn(fromBot) {
    if (busy || dead || !R || (cur().bot && !fromBot)) return;
    busy = true; rollBtn.disabled = true; const id = run, p = cur(), i = st.turn;
    const n = 1 + Math.floor(Math.random() * 6); p.rolls++; sfx('roll');
    await R.roll(n); if (!alive(id)) return;
    msg(`${p.name} rolled ${n}.`);
    for (let k = 0; k < n && p.pos < LAST; k++) { await R.step(i, p.pos, p.pos + 1); if (!alive(id)) return; p.pos++; sfx('step'); who(); }
    const up = L.ladders.find(l => l[0] === p.pos), snake = L.snakes.find(s => s[0] === p.pos), asleep = snake && p.slides >= B.maxSlides, down = asleep ? null : snake, hit = up || down;
    if (asleep) { msg(`Shh! The snake is asleep. ${p.name} ${p.name === 'You' ? 'tiptoe' : 'tiptoes'} past.`); sfx('yes'); await wait(1200); if (!alive(id)) return; } // nobody slides more than maxSlides times in a game
    if (hit) {
      const w = (hit[2] || '').toLowerCase();
      msg(up ? (w ? `${p.name} showed ${w}. Up the ladder!` : `Up the ladder, ${p.name}!`) : (w ? `Oh no, ${w}! ${p.name} ${p.name === 'You' ? 'slide' : 'slides'} down.` : `Whoops! ${p.name} ${p.name === 'You' ? 'slide' : 'slides'} down. No lesson here, just bad luck.`));
      up ? p.climbs++ : p.slides++; sfx(up ? 'up' : 'down');
      await R.glide(i, hit[0], hit[1]); if (!alive(id)) return; p.pos = hit[1]; who(); await wait(still ? 700 : 500); if (!alive(id)) return;
    }
    if (p.pos >= LAST) return win(p);
    if (L.stories.includes(p.pos) && !p.bot) { const again = await quiz(); if (!alive(id)) return; if (again) return next(i); }
    next((i + 1) % st.players.length);
  }
  function win(p) {
    const mine = !p.bot, k = B.levels.indexOf(L), other = B.levels[1 - k], all = st.players.reduce((a, q) => ({ rolls: a.rolls + q.rolls, slides: a.slides + q.slides, climbs: a.climbs + q.climbs }), { rolls: 0, slides: 0, climbs: 0 });
    const log = JSON.parse(store.get('ho-boards') || '{}'); log[L.id] = { ...all }; store.set('ho-boards', JSON.stringify(log));
    const row = l => log[l.id] ? `<tr><th>${esc(l.short)}</th><td>${l.snakes.length}</td><td>${l.ladders.length}</td><td>${log[l.id].slides}</td></tr>` : '';
    const table = B.levels.every(l => log[l.id]) ? `<table class="cmp"><thead><tr><th>Your last games</th><td>Snakes</td><td>Ladders</td><td>Slides</td></tr></thead><tbody>${B.levels.map(row).join('')}</tbody></table>` : '';
    msg(`${p.name} ${p.name === 'You' ? 'win' : 'wins'}!`); who();
    ui.finish('board', {
      title: mine ? (p.name === 'You' ? 'You reached the top!' : `${p.name} reached the top!`) : 'Chalky got there first!',
      text: L.words ? `The old game was a lesson: good deeds take you up. Real boards often had more snakes than ladders, so it was much harder! ${all.slides} ${all.slides === 1 ? 'slide' : 'slides'} and ${all.climbs} ${all.climbs === 1 ? 'climb' : 'climbs'} this game.` : 'Same game, new idea. Without the good and bad deeds, it is a race and nothing else.',
      extra: table, stop: L.stop, again: () => setup(), more: { label: `Play the ${other.short}`, go: () => { L = other; setup(); } }
    });
  }
  rollBtn.onclick = () => turn();
  $('#bd-new').onclick = () => setup();
  $('#bd-flat').onclick = async () => { if (busy || cur().bot) return; flat = !flat; store.set('ho-flat', flat ? '1' : '0'); busy = true; rollBtn.disabled = true; if (await build(st.players)) next(st.turn); };
  root.querySelector('.bd-tabs').onclick = e => { const b = e.target.closest('button'); if (b) { L = B.levels[+b.dataset.l]; setup(); } };
  const key = e => { if ((e.key === ' ' || e.key === 'Enter') && !document.querySelector('dialog[open]') && !e.target.closest('button,a,input')) { e.preventDefault(); turn(); } };
  document.addEventListener('keydown', key);
  setup();
  return { destroy() { dead = true; run++; document.removeEventListener('keydown', key); if (R) R.destroy(); } };
}
