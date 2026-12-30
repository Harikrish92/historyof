/* The hands-on 3D games: Chai, Shampoo, Pyjamas, Candy, Diamonds and Buttons. Each is a short script of steps.
   Every step can be done with the big buttons alone, so the games also work without WebGL,
   from a keyboard, or with a teacher at a projector. Facts come from the episode's own stops. */
const hasGL = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); return true; } catch (e) { return false; } };

const SCRIPTS = {
  async brew(L, s) {
    const f = s.brew;
    L.step(1, 5, 'Pick the leaf', 'Tap the bright new leaves on the bush.');
    const bush = await f.bush(6); await L.taps('Pick a leaf', 6, i => bush.pick(i));
    await L.fact('The Singpho people of Assam were already brewing a drink from this wild bush. In 1823 Maniram Dewan told a Scottish trader about it.');
    L.step(2, 5, 'Run the C T C machine', 'Press the three jobs in the right order. The letters are your clue: C, T, C!');
    const mill = await f.mill(); await L.order(['Crush', 'Tear', 'Curl'], i => mill.run(i + 1));
    await L.fact('In 1931 William McKercher built this machine at Amgoorie estate in Assam. It makes small, strong bits of tea, perfect for boiling with milk.');
    L.step(3, 5, 'Boil it the Indian way', 'What did the tea sellers of the 1930s add? Find all four!');
    const pot = await f.pot(); await L.pick([['Milk', 'milk', 1], ['Sugar', 'sugar', 1], ['Ginger', 'ginger', 1], ['Cardamom', 'cardamom', 1], ['Ketchup', 'ketchup', 0, 'Yuck! No ketchup in chai.'], ['A fish', 'fish', 0, 'Splash! That fish wants to go home.']], (k, ok) => pot.add(k, ok));
    await pot.boil(); await L.fact('The posters showed the British way to make tea. The sellers boiled it with milk, sugar and spices instead. India had just invented chai!');
    L.step(4, 5, 'Pour a glass', 'Hold the button to pour. Let go between the green lines.');
    const glass = await f.glass(); let v = 0, spilt = false;
    await L.hold('Hold to pour', (on, dt) => { const was = v; if (on) { v += dt * .34; spilt = false; } if (on || was !== v) glass.fill(v, on); else glass.fill(v, false); if (v > 1.04) { v = .45; spilt = true; L.say('Oops, it spilled! Take a sip and try again.'); return 'drop'; } if (!on && v >= .7) return true; if (!on && !spilt && v > .05) L.say('A little more…'); });
    await L.fact('Perfect! Most Indians barely drank tea a hundred years ago. Now India drinks most of the tea it grows.');
    L.step(5, 5, 'What does chai mean?', 'One last question.');
    await L.pick([['Chai means tea', 'a', 1], ['Chai means spicy', 'b', 0, 'Not quite. Try again!'], ['Chai means hot milk', 'c', 0, 'Not quite. Try again!']]);
    return { title: 'Your chai is ready!', text: 'Chai just means tea. So "chai tea" means "tea tea"!', stop: 's1935' };
  },
  async foam(L, s) {
    const f = s.foam;
    L.step(1, 3, 'Make foam without a bottle', 'Two of these foam in water. Drop them in and find out!');
    const bowl = await f.bowl(); await L.pick([['Reetha (soapnut)', 'reetha', 1, 'Foam! Reetha is also called soapnut.'], ['Warm oil', 'oil', 0, 'No foam. Save the oil for the head massage!'], ['Shikakai pods', 'shikakai', 1, 'Foam! Shikakai pods work too.'], ['A pebble', 'pebble', 0, 'Plop. No foam from a pebble!']], (k, ok) => bowl.add(k, ok));
    await L.fact('Long before bottles, India washed hair with plants like reetha and shikakai.');
    L.step(2, 3, 'Give a champi!', 'After the wash comes the head massage. Press, press, press!');
    const head = await f.head(); await L.taps('Champo!', 10, () => head.press());
    await L.fact('Champi is a massage with warm oil. The Hindi verb champna means "to press", and champo means "press!"');
    L.step(3, 3, 'Follow the word', 'Tap the words in the order they happened.');
    const w = ['champna: to press', 'champo: press!', 'shampoo: a massage', 'shampoo: a hair wash'], road = await f.road(['', '', '', '']);
    await L.order(w, i => road.go(i, ['champna', 'champo', 'massage', 'hair wash'][i]));
    await L.fact('In 1762 shampoo still meant a massage. By 1860, in Britain, it meant washing your hair. The word stayed and the job changed!');
    return { title: 'Squeaky clean!', text: 'Every bottle of shampoo has a Hindi word on it.', stop: 's1762' };
  },
  async market(L, s) {
    L.step(1, 2, 'You are the cloth inspector', 'London, just after Christmas 1722. The new law bans printed cotton cloth. Raw cotton and wool are fine. Can the shop sell this?');
    const m = await s.market(); await L.next('Start work'); const A = 'Yes, sell it', B = 'No, stop!';
    const kinds = { cotton: ['Raw cotton', 1, 'Raw cotton stayed legal. It fed Britain\'s mills.'], flowers: ['Flower-print calico', 0, 'Printed calico from India was banned, even though people loved it.'], wool: ['Wool cloth', 1, 'Wool was fine. The wool weavers were the ones who wanted the ban!'], dots: ['Dotted calico', 0, 'It is printed, so it is banned.'], leaves: ['Leaf-print calico', 0, 'Pretty, but printed. Banned!'] };
    const ask = async (k, name, yes, why) => { await m.bring(k); const ok = await L.quiz(name, [A, B], yes ? 0 : 1, why); await m.judge(!!yes); await L.next(); return ok; };
    let n = 0; const list = L.shuffle(Object.keys(kinds)); if (kinds[list[0]][1] === 0 && list[0] !== 'flowers') list.reverse();
    for (const k of list) n += await ask(k, ...kinds[k]);
    L.step(2, 2, 'Now it is 1774', 'News from Parliament: the bans are lifted! What about these?'); await L.next('Back to work');
    for (const k of ['flowers', 'dots']) n += await ask(k, kinds[k][0], 1, 'The bans are gone. Printed cotton can be sold again!');
    return { title: `${n} out of 7 right!`, text: 'England loved bright Indian cloth so much that its wool weavers got it banned. Bengal\'s weavers were still weaving when the bans ended.', stop: 's1700' };
  },
  async crystal(L, s) {
    const f = s.crystal;
    L.step(1, 4, 'Squeeze the sugarcane', 'Turn the rollers and fill the pot with sweet juice.');
    const press = await f.press(); await L.taps('Squeeze!', 6, i => press.squeeze(i, 6));
    await L.fact('Around 325 BC, Alexander the Great\'s admiral described a reed that made honey without bees. It was sugarcane!');
    L.step(2, 4, 'Boil it into crystals', 'Tap to feed the fire. Keep the arrow in the green part.');
    const pan = await f.pan(); await L.gauge('Feed the fire', (h, p) => pan.heat(h, p));
    await L.fact('Juice goes sour in days. Crystals keep for months, and they can travel. Indian sugar makers worked this out long ago.');
    L.step(3, 4, 'Break the crystal', 'Tap the big crystal until it breaks.');
    const rock = await f.rock(); await L.taps('Smash!', 5, i => rock.hit(i, 5));
    await L.fact('In Sanskrit, a broken piece is called khanda. Does that sound like a sweet word you know?');
    L.step(4, 4, 'Follow the word', 'The word travelled from India to England. Tap the languages in order.');
    const road = await f.road(['', '', '', '', '']);
    await L.order(['Sanskrit: khanda', 'Persian', 'Arabic', 'French: sucre candi', 'English: candy'], i => road.go(i, ['khanda', 'Persian', 'Arabic', 'candi', 'candy'][i]));
    return { title: 'Sweet work!', text: 'Khanda, a broken piece, became candy. In old Europe it was sold as medicine!', stop: 's350' };
  },
  async cut(L, s) {
    const f = s.cut;
    L.step(1, 4, 'Test the diamond', 'You work in a king\'s treasury in old India. What makes a good diamond? Find all four!');
    const desk = await f.desk(); await L.pick([['It is big', 'big', 1], ['It is heavy', 'heavy', 1], ['It is bright', 'bright', 1], ['It scratches a metal pot', 'scratch', 1, 'Scratch! The pot is not happy.'], ['It smells nice', 'smell', 0, 'Sniff… nothing. Diamonds have no smell!'], ['It bounces', 'bounce', 0, 'Clonk! Please do not bounce the king\'s diamond.']], (k, ok) => desk.test(k, ok));
    await L.fact('This checklist is in the Arthashastra, a very old Indian handbook about running a kingdom.');
    L.step(2, 4, 'Make a secret deal', 'You are a trader near the Golconda mines. No talking! Squeeze hands under the cloth to agree on a price.');
    const deal = await f.deal(); await L.taps('Squeeze!', 5, i => deal.squeeze(i, 5));
    await L.fact('A French visitor called Tavernier saw traders do this. The cloth hid their hands, so nobody else knew the price.');
    L.step(3, 4, 'Polish it in Surat', 'Tap to spin the wheel. Keep the arrow in the green part.');
    const wheel = await f.wheel(); await L.gauge('Spin the wheel', (h, p) => wheel.spin(h, p), ['Just right! It is starting to sparkle.', 'Too fast! Wait a moment.', 'Spin the wheel. Tap, tap, tap!', 'Sparkle']);
    await L.fact('In 1966 India polished about 6 in every 100 of the world\'s diamonds, by weight. By 1978 it was more than half!');
    L.step(4, 4, 'Follow the diamonds', 'Where did the big diamond news come from? Tap the places in order.');
    const road = await f.road(['', '', '', '']);
    await L.order(['Golconda: the famous mines', 'Brazil: diamonds found!', 'South Africa: a lucky pebble', 'Surat: the polishing city'], i => road.go(i, ['Golconda', 'Brazil', 'S. Africa', 'Surat'][i]));
    return { title: 'It sparkles!', text: 'Today about 9 in 10 of the world\'s diamonds are cut and polished in India.', stop: 's1966' };
  },
  async button(L, s) {
    const f = s.button;
    L.step(1, 5, 'Make a shell button', 'Mohenjo-daro, about 4,500 years ago. Drill two holes in the shell!');
    const shell = await f.shell(); await L.taps('Drill!', 6, i => shell.drill(i));
    await L.fact('It is lovely, but it doesn\'t close anything! People wore it as jewellery. Their clothes were wrapped and tied.');
    L.step(2, 5, 'Knot and loop', 'In old China a button got its first job. Put the steps in order.');
    const cord = await f.cord(); await L.order(['Tie a knot', 'Make a loop', 'Push the knot through'], i => cord.go(i));
    await L.fact('Knot, loop, done! You can still see this on a Chinese dress called a qipao.');
    L.step(3, 5, 'Cut a buttonhole', 'Germany, the 1200s. Hold to cut. Let go when the slit is between the green lines.');
    const cloth = await f.cloth(); let v = 0, over = false;
    await L.hold('Hold to cut', (on, dt) => { const was = v; if (on) { v += dt * .34; over = false; } if (on || was !== v) cloth.cut(v); if (v > 1.04) { v = 0; over = true; cloth.cut(0); L.say('Too long! The button would fall out. Here is new cloth.'); return 'drop'; } if (!on && v >= .7) return true; if (!on && !over && v > .05) L.say('A little more…'); });
    await cloth.push(); await L.fact('The buttonhole changed everything. Clothes could fit snugly and open in seconds!');
    L.step(4, 5, 'Words from a ship', 'Portuguese ships left four words in Bengal. Find them all!');
    const dock = await f.dock(); await L.pick([['botam: button', 'botam', 1], ['chabi: key', 'chabi', 1], ['janala: window', 'janala', 1], ['balti: bucket', 'balti', 1], ['khanda: broken piece', 'khanda', 0, 'No, khanda is Sanskrit. It gave us the word candy!'], ['champo: press!', 'champo', 0, 'No, champo is Hindi. It gave us the word shampoo!']], (k, ok) => dock.add(k, ok));
    await L.fact('The Portuguese word for button is botão. In Bengali it became botam.');
    L.step(5, 5, 'Button up the sherwani', 'Tap to add the buttons.');
    const coat = await f.coat(); await L.taps('Add a button', 6, i => coat.add(i));
    return { title: 'All buttoned up!', text: 'Indian tailors mixed the long achkan with a British coat and its buttons. They made the sherwani!', stop: 's1880s' };
  }
};

export function start(root, { game, ui, still, teams }) {
  const { esc, sfx } = ui, shuffle = ui.shuffle; let dead = false, S = null, raf = 0, run = 0, off = [];
  root.innerHTML = `<div class="bd lab"><div class="bd-stage" id="lab-stage"></div><div class="bd-side"><div class="lab-top"><span class="tag" id="lab-n"></span><span class="tag team" id="lab-t" hidden></span></div><h2 id="lab-h"></h2><p class="lab-say" id="lab-say" aria-live="polite"></p><div class="lab-ctl" id="lab-ctl"></div></div></div>`;
  const $ = q => root.querySelector(q), ctl = $('#lab-ctl'), focus = () => { const b = ctl.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); };
  /* how many choices are showing, for the layout (older tablets have no :has()) */
  const mo = new MutationObserver(() => { const n = ctl.querySelectorAll('[data-i]').length; [1, 3, 5].forEach(k => ctl.classList.toggle('m' + k, n >= k)); }); mo.observe(ctl, { childList: true });
  const clean = () => { cancelAnimationFrame(raf); off.forEach(f => f()); off = []; if (S) S.onTap(null); };
  const never = new Promise(() => {}), guard = id => p => p.then(v => dead || id !== run ? never : v);
  let turn = -1;
  const team = () => { const t = teams(); $('#lab-t').hidden = !t; if (t) { turn = (turn + 1) % t.length; $('#lab-t').textContent = `${t[turn][0]} team`; $('#lab-t').style.setProperty('--p', t[turn][1]); } }; // class mode: teams take turns

  function engine(id) {
    const live = guard(id), G = {
      shuffle,
      say(t) { if (!dead && id === run && $('#lab-say').textContent !== t) $('#lab-say').textContent = t; },
      step(i, n, title, how) { clean(); ctl.innerHTML = ''; $('#lab-n').textContent = `Step ${i} of ${n}`; $('#lab-h').textContent = title; G.say(how); team(); },
      next: (label = 'Next →') => live(new Promise(res => { clean(); ctl.innerHTML = `<button class="big go">${esc(label)}</button>`; ctl.firstChild.onclick = () => { sfx('step'); ctl.innerHTML = ''; res(); }; focus(); })),
      fact(t) { sfx('yes'); G.say(t); return G.next(); },
      taps: (label, n, act) => live(new Promise(res => {
        let done = 0, busy = false; const left = new Set([...Array(n).keys()]); ctl.innerHTML = `<button class="big go"></button><div class="lab-dots" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`; const b = ctl.firstChild; b.textContent = label;
        const go = async i => { if (busy || !left.size) return; if (!left.has(i)) i = [...left][0]; left.delete(i); busy = true; sfx('step'); ctl.querySelectorAll('i')[done++].className = 'on'; await act(i === undefined ? done - 1 : i); busy = false; if (!left.size && !dead) res(); };
        b.onclick = () => go(-1); if (S) S.onTap(i => go(i)); focus();
      })),
      order: (list, act) => live(new Promise(res => {
        let k = 0, busy = false; const mix = shuffle(list.map((_, i) => i)); if (mix.every((x, i) => x === i)) mix.reverse(); ctl.innerHTML = mix.map(i => `<button class="big" data-i="${i}">${esc(list[i])}</button>`).join('');
        ctl.onclick = async e => { const b = e.target.closest('[data-i]'); if (!b || busy || b.disabled) return; if (+b.dataset.i !== k) { sfx('no'); G.say(k ? `Not yet! What comes after "${list[k - 1]}"?` : 'Not that one first. Try another!'); return; } busy = true; sfx('up'); b.disabled = true; b.classList.add('yes'); G.say(k + 1 < list.length ? 'Yes! What is next?' : 'All in order!'); await act(k++); busy = false; if (k === list.length && !dead) { ctl.onclick = null; res(); } else focus(); }; focus();
      })),
      pick: (items, act) => live(new Promise(res => {
        let need = items.filter(x => x[2]).length, busy = false; const mix = shuffle(items.slice()); ctl.innerHTML = mix.map((x, i) => `<button class="big" data-i="${i}">${esc(x[0])}</button>`).join('');
        ctl.onclick = async e => { const b = e.target.closest('[data-i]'); if (!b || busy || b.disabled) return; const [name, key, ok, line] = mix[b.dataset.i]; busy = true; b.disabled = true; b.classList.add(ok ? 'yes' : 'no'); sfx(ok ? 'yes' : 'no'); G.say(line || (ok ? `${name}. Yes!` : 'Not that one!')); if (act) await act(key, !!ok); busy = false; if (ok && !--need && !dead) { ctl.onclick = null; res(); } else focus(); }; focus();
      })),
      quiz: (name, opts, right, why) => live(new Promise(res => { team(); $('#lab-h').textContent = name; G.say('Can the shop sell it?'); ctl.innerHTML = opts.map((o, i) => `<button class="big ${i ? 'no' : 'yes'}" data-i="${i}">${esc(o)}</button>`).join(''); ctl.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; ctl.onclick = null; ctl.innerHTML = ''; const ok = +b.dataset.i === right; sfx(ok ? 'yes' : 'no'); G.say((ok ? 'Right! ' : 'Not this time. ') + why); res(ok ? 1 : 0); }; focus(); })),
      hold: (label, tick) => live(new Promise(res => {
        let on = false, t0 = 0; ctl.innerHTML = `<button class="big go hold">${esc(label)}</button>`; const b = ctl.firstChild, dn = e => { e.preventDefault(); if (e.repeat) return; on = true; b.classList.add('down'); }, up = () => { on = false; b.classList.remove('down'); };
        b.addEventListener('pointerdown', dn); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') dn(e); }); b.addEventListener('contextmenu', e => e.preventDefault()); ['pointerup', 'pointercancel', 'keyup', 'blur'].forEach(n => { addEventListener(n, up); off.push(() => removeEventListener(n, up)); });
        const loop = now => { if (dead || id !== run) return; const r = tick(on, Math.min(.12, (now - (t0 || now)) / 1000)); t0 = now; if (r === 'drop') up(); if (r === true) { clean(); return res(); } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); focus();
      })),
      gauge: (label, tick, [fine, hot, cold, bar] = ['Just right! Crystals are growing.', 'Too hot! Wait a moment.', 'Feed the fire. Tap, tap, tap!', 'Crystals']) => live(new Promise(res => {
        let h = .1, p = 0, t0 = 0; ctl.innerHTML = `<button class="big go">${esc(label)}</button><div class="heat" aria-hidden="true"><span></span><b></b></div><div class="lab-bar" role="progressbar" aria-label="${bar}"><i></i></div>`; const arrow = ctl.querySelector('.heat b'), fill = ctl.querySelector('.lab-bar i');
        ctl.firstChild.onclick = () => { h = Math.min(.96, h + (h > .7 ? .05 : .16)); sfx('step'); };
        const loop = now => { if (dead || id !== run) return; const dt = Math.min(.12, (now - (t0 || now)) / 1000); t0 = now; h = Math.max(0, h - dt * (h > .85 ? .5 : .17)); const good = h >= .4 && h <= .85; if (good) p += dt / 5; G.say(good ? fine : h > .85 ? hot : cold); arrow.style.left = h * 100 + '%'; fill.style.width = Math.min(1, p) * 100 + '%'; tick(h, Math.min(1, p)); if (p >= 1) { clean(); return res(); } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); focus();
      }))
    };
    return G;
  }
  /* no WebGL: every scene call quietly does nothing and the buttons carry the game */
  const flat = () => new Proxy(function () {}, { get: (_, k) => k === 'then' ? undefined : flat(), apply: () => Promise.resolve(flat()) });
  async function play() {
    const id = ++run; clean(); ctl.innerHTML = ''; let scenes = null;
    if (!S && hasGL()) { try { const m = await import('./labscenes.js'); if (dead) return; S = await m.stage($('#lab-stage'), { still }); S.m = m; } catch (e) { S = null; $('#lab-stage').innerHTML = ''; } if (dead) { if (S) S.destroy(); return; } }
    root.firstChild.classList.toggle('no3d', !S);
    if (!S && !$('.lab-note')) $('.bd-side').insertAdjacentHTML('beforeend', '<p class="lab-note">This device cannot show the 3D picture, but the game still works.</p>');
    if (S) { const wrap = o => new Proxy(o, { get: (t, k) => k === 'road' ? n => S.m.road(S, { foam: 0x5b8c3a, crystal: 0xd9486b, cut: 0x2f6fb3 }[game], n) : t[k] }); scenes = { brew: S.m.brew(S), foam: wrap(S.m.foam(S)), crystal: wrap(S.m.crystal(S)), cut: wrap(S.m.cut(S)), button: S.m.button(S), market: () => S.m.market(S) }; }
    else scenes = flat();
    const end = await SCRIPTS[game](engine(id), scenes); if (dead || id !== run) return;
    ui.finish(game, { ...end, again: play });
  }
  play();
  return { destroy() { dead = true; run++; clean(); mo.disconnect(); if (S) S.destroy(); } };
}
