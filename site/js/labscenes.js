/* What stands on the table in each hands-on game. Rules and words are in lab.js. */
import { T, v3, ease, stage } from './stage3d.js';
export { stage };
const col = (m, a, b, t) => m.color.set(a).lerp(new T.Color(b), t);
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r, i));
const rnd = (a, b) => a + Math.random() * (b - a);

/* a word travels: a figure hops along stones, a sign goes up at each one */
export const road = (S, color, names) => S.show(g => {
  const n = names.length, x = i => -2 + 4 * i / Math.max(1, n - 1), z = i => i % 2 ? -.35 : .55;
  names.forEach((_, i) => S.cyl(.42, .46, .14, 0xe9e2d2, g, { at: [x(i), .07, z(i)] }));
  const p = S.person(color, g, { at: [-1.15, 0, 1.6], s: 1.15 });
  return { async go(i, word) { await S.fly(p, [x(i), .14, z(i)], 620, .7); const s = S.sign(word, g, { w: .98, at: [x(i), i % 2 ? 1.75 : 1.5, z(i) - .1] }); await S.tween(300, t => s.scale.setScalar(Math.max(.01, ease(t)))); } };
}, 1);

export const brew = S => ({
  bush: n => S.show(g => {
    S.cyl(.14, .2, .5, 0x8a5a2b, g, { at: [0, .25, 0] });
    [[0, 1.05, 0, .82], [-.75, .85, .1, .6], [.75, .85, .1, .6], [-.35, 1.55, 0, .55], [.4, 1.5, 0, .55], [0, .8, .55, .6]].forEach(([x, y, z, r]) => S.ball(r, 0x2f7d4f, g, { at: [x, y, z] }));
    const spots = [[-.95, 1.15, .62], [-.35, 1.0, 1.12], [.3, 1.35, .82], [.95, 1.1, .62], [-.35, 1.9, .5], [.45, 1.88, .5]];
    const leaves = spots.slice(0, n).map((p, i) => { const l = new T.Group(); l.position.set(...p); l.userData.tap = i; g.add(l); [-1, 0, 1].forEach(k => { const m = S.ball(.13, 0xb7dc5a, l, { at: [k * .13, k ? .05 : .16, 0], rot: [0, 0, -k * .7] }); m.scale.set(.6, 1.45, .35); }); return l; });
    S.cyl(.5, .38, .42, 0xd9a85c, g, { at: [1.5, .21, .85] });
    return { async pick(i) { await S.fly(leaves[i], [1.5 + rnd(-.2, .2), .45, .85 + rnd(-.15, .15)], 600, .9); } };
  }),
  mill: () => S.show(g => {
    S.box(2.9, .3, 1.3, 0x5b6b78, g, { at: [0, .15, 0] }); S.box(.2, 1.7, 1.2, 0x7b8b98, g, { at: [-1.35, 1.05, 0] }); S.box(.2, 1.7, 1.2, 0x7b8b98, g, { at: [1.35, 1.05, 0] });
    const stripes = () => S.tex(128, 32, c => { c.fillStyle = '#d5dbe0'; c.fillRect(0, 0, 128, 32); c.fillStyle = '#8b99a5'; for (let i = 0; i < 8; i++) c.fillRect(i * 16, 0, 6, 32); });
    const rolls = [1.6, .98].map(y => { const m = S.mesh(new T.CylinderGeometry(.29, .29, 2.5, 28), S.toon(0xffffff, { map: stripes() }), g, { at: [0, y, -.1], rot: [0, 0, Math.PI / 2] }); return m; });
    S.sign('C T C', g, { w: 1.1, at: [0, 2.2, 0] });
    let pile = []; const heap = k => {
      pile.forEach(m => g.remove(m)); pile = Array.from({ length: [12, 12, 26, 34][k] }, () => {
        const at = [rnd(-1, 1), .36, rnd(.2, .6)], m = k === 3 ? S.ball(.075, 0x4a2a18, g, { at, ink: .012 }) : S.ball(.14, [0x9ccc4f, 0x7fa53c, 0x6b6a2c][k], g, { at, rot: [0, rnd(0, 3), 0], ink: .012 });
        if (k < 3) m.scale.set([1.5, 1.6, .5][k], [.5, .16, .22][k], [.8, .9, .45][k]); return m;
      });
    }; heap(0);
    return { async run(k) { await S.tween(500, t => { rolls[0].rotation.x = t * 4; rolls[1].rotation.x = -t * 4; g.position.x = Math.sin(t * 40) * .02; }); heap(k); await S.tween(600, t => { rolls[0].rotation.x = 4 + t * 5; rolls[1].rotation.x = -4 - t * 5; g.position.x = Math.sin(t * 40) * .02 * (1 - t); pile.forEach(m => { m.position.y = .36 + Math.sin(Math.min(1, t * 1.2) * Math.PI) * .25; }); }); g.position.x = 0; S.paint(); } };
  }),
  pot: () => S.show(g => {
    S.cyl(.95, 1.05, .22, 0x3a3a3a, g, { at: [0, .11, 0] }); ring(9, .75, (x, z) => { const f = S.mesh(new T.ConeGeometry(.12, .34, 8), 0xf08a24, g, { at: [x, .38, z], ink: .012 }); return f; });
    const pot = new T.Group(); pot.position.y = .5; g.add(pot);
    S.mesh(new T.CylinderGeometry(1.1, .92, .95, 36, 1, true), S.toon(0xb9c2ca, { side: T.DoubleSide }), pot, { at: [0, .48, 0], ink: 0 }); S.mesh(new T.TorusGeometry(1.1, .05, 8, 40), 0x8996a1, pot, { at: [0, .95, 0], rot: [Math.PI / 2, 0, 0] }); S.rod([1.08, .75, 0], [2.0, .95, .2], .08, 0x4a3222, pot);
    const liq = S.cyl(1.0, 1.0, .06, 0xa9784a, pot, { at: [0, .72, 0], ink: 0 }); let c = 0;
    const thing = k => { const o = new T.Group(); o.position.set(-2.1, 1.1, 1.3); g.add(o);
      if (k === 'milk') { S.cyl(.22, .26, .55, 0xffffff, o); S.cyl(.14, .14, .16, 0x3f7fbf, o, { at: [0, .34, 0] }); } else if (k === 'sugar') [[0, 0], [.24, .05], [.1, .25]].forEach(([x, y]) => S.box(.2, .2, .2, 0xffffff, o, { at: [x, y, 0] }));
      else if (k === 'ginger') [[0, 0, .2], [.22, .08, .15], [-.18, .1, .13]].forEach(([x, y, r]) => S.ball(r, 0xd8b06a, o, { at: [x, y, 0] })); else if (k === 'cardamom') [-1, 0, 1].forEach(i => { const m = S.ball(.12, 0x8fb35a, o, { at: [i * .2, 0, 0] }); m.scale.set(.7, 1.4, .7); });
      else if (k === 'ketchup') { S.cyl(.17, .2, .5, 0xd9364a, o); S.cyl(.05, .1, .2, 0xffffff, o, { at: [0, .34, 0] }); } else { const s = S.ball(.24, 0x3f7fbf, o); s.scale.set(1, .5, .4); S.mesh(new T.ConeGeometry(.16, .24, 4), 0x3f7fbf, o, { at: [-.36, 0, 0], rot: [0, 0, -Math.PI / 2] }); } return o; };
    return { async add(k, ok) { const o = thing(k); await S.fly(o, [0, 1.95, 0], 560, .7); if (!ok) { await S.fly(o, [2.3, .3, 1.6], 520, .8); await S.tween(200, t => o.scale.setScalar(Math.max(.01, 1 - t))); g.remove(o); S.paint(); return; } await S.tween(260, t => { o.position.y = 1.95 - t * .9; o.scale.setScalar(Math.max(.01, 1 - t * t)); }); g.remove(o); const a = c; c += 1; await S.tween(350, t => { col(liq.material, 0x8a4f26, 0xc9854a, (a + t) / 4); liq.scale.setScalar(1 + Math.sin(t * Math.PI) * -.05); }); },
      boil: () => { const b = ring(14, .5, (x, z, i) => S.ball(rnd(.07, .14), 0xe3b483, pot, { at: [x * rnd(.4, 1.6), .74, z * rnd(.4, 1.6)], ink: .01 })); return S.tween(1500, t => b.forEach((m, i) => { m.position.y = .74 + Math.abs(Math.sin(t * 9 + i)) * .18; })); } };
  }),
  glass: () => S.show(g => {
    const R = y => .5 + y * .13, H = 1.6; S.cyl(.62, .62, .06, 0xfffdf8, g, { at: [0, .03, 0] });
    const gm = S.mesh(new T.CylinderGeometry(R(H) + .05, R(0) + .05, H, 32, 1, true), new T.MeshBasicMaterial({ color: 0xbfe0ea, transparent: true, opacity: .38, side: T.DoubleSide, depthWrite: false }), g, { at: [0, .06 + H / 2, 0], ink: 0 }); gm.castShadow = false;
    [.06, H + .06].forEach(y => S.mesh(new T.TorusGeometry(R(y ? y - .06 : 0) + .05, .025, 8, 40), 0x1b1b1b, g, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], ink: 0 }));
    [.72, .92].forEach(k => S.mesh(new T.TorusGeometry(R(H * k) + .07, .028, 8, 40), 0x2e8b57, g, { at: [0, .06 + H * k, 0], rot: [Math.PI / 2, 0, 0], ink: 0 }));
    const tea = S.cyl(1, .8, 1, 0xc07a3c, g, { ink: 0 }), foam = S.cyl(1, 1, .07, 0xe9c296, g, { ink: 0 });
    const k = new T.Group(); k.position.set(1.25, 2.1, 0); g.add(k); S.ball(.42, 0xaab4bd, k).scale.set(1, .85, 1); S.cyl(.2, .24, .1, 0x8996a1, k, { at: [0, .36, 0] }); S.rod([-.3, 0, 0], [-.78, .28, 0], .07, 0xaab4bd, k); S.mesh(new T.TorusGeometry(.3, .05, 8, 20, Math.PI), 0x4a3222, k, { at: [.34, .05, 0], rot: [0, 0, -Math.PI / 2] });
    const jet = S.cyl(.05, .05, 1, 0xc07a3c, g, { ink: 0 }), spill = S.cyl(1.2, 1.2, .02, 0xc07a3c, g, { at: [0, .02, 0], ink: 0 }); spill.visible = false;
    const fill = (f, on) => { const h = Math.max(.01, Math.min(1, f) * H); tea.scale.set(R(h) * .98, h, R(h) * .98); tea.position.y = .06 + h / 2; foam.scale.set(R(h), 1, R(h)); foam.position.y = .08 + h; foam.visible = f > .03; jet.visible = on; const top = 2.16, bot = .06 + h; jet.scale.y = top - bot; jet.position.set(-.08, (top + bot) / 2, 0); k.rotation.z = on ? .55 : 0; k.position.x = on ? .72 : 1.25; k.position.y = on ? 2.35 : 2.1; spill.visible = f > 1; S.paint(); };
    fill(0, false); return { fill };
  }, 1.05)
});

export const foam = S => ({
  bowl: () => S.show(g => {
    S.mesh(new T.CylinderGeometry(1.35, .75, .85, 40, 1, true), S.toon(0xc77b4a, { side: T.DoubleSide }), g, { at: [0, .45, 0], ink: 0 }); S.cyl(.76, .72, .08, 0xa9613a, g, { at: [0, .05, 0] }); S.mesh(new T.TorusGeometry(1.35, .07, 10, 44), 0xe08f5a, g, { at: [0, .88, 0], rot: [Math.PI / 2, 0, 0] });
    S.cyl(1.22, 1.22, .05, 0x8fc7e0, g, { at: [0, .68, 0], ink: 0 }); const spoon = new T.Group(); spoon.position.y = .8; g.add(spoon); S.rod([.35, 0, 0], [.95, 1.5, .1], .06, 0x8a5a2b, spoon); let bubbles = [];
    const thing = k => { const o = new T.Group(); o.position.set(-2, .6, 1.4); g.add(o);
      if (k === 'reetha') [[0, 0], [.3, .02], [.14, .24]].forEach(([x, y]) => S.ball(.18, 0x9a5b2c, o, { at: [x, y, 0] })); else if (k === 'shikakai') [-1, 0, 1].forEach(i => { const m = S.mesh(new T.CapsuleGeometry(.09, .55, 6, 12), 0x6e3b1f, o, { at: [i * .2, 0, 0], rot: [0, 0, .2 * i] }); return m; });
      else if (k === 'oil') { S.cyl(.18, .22, .42, 0xf0c94a, o); S.cyl(.08, .08, .14, 0x8a5a2b, o, { at: [0, .28, 0] }); } else { const m = S.ball(.27, 0x9a9a94, o); m.scale.y = .7; } return o; };
    return { async add(k, ok) { const o = thing(k); await S.fly(o, [0, 1.6, 0], 560, .6); await S.tween(260, t => { o.position.y = 1.6 - t; o.scale.setScalar(Math.max(.01, 1 - t * .8)); }); o.visible = false;
      if (ok) for (let i = 0; i < 26; i++) { const a = rnd(0, 6.3), r = Math.sqrt(Math.random()) * 1.05, m = S.ball(rnd(.14, .28), 0xffffff, g, { at: [Math.cos(a) * r, .7, Math.sin(a) * r], ink: .014 }); m.userData.y = rnd(.05, .35) + (1.1 - r) * .55 + bubbles.length * .006; bubbles.push(m); }
      const fresh = ok ? bubbles.slice(-26) : []; await S.tween(1300, t => { spoon.rotation.y = t * 11; fresh.forEach((m, i) => { const e = ease(Math.max(0, Math.min(1, t * 1.4 - i / 65))); m.scale.setScalar(Math.max(.01, e)); m.position.y = .7 + m.userData.y * e; }); }); if (!ok) { o.visible = true; o.position.y = .8; await S.fly(o, [2.2, .3, 1.4], 560, .9); o.scale.setScalar(1); await S.tween(200, t => o.scale.setScalar(Math.max(.01, 1 - t))); } g.remove(o); S.paint(); } };
  }),
  head: () => S.show(g => {
    const h = new T.Group(); h.position.y = 1.25; h.userData.tap = 0; g.add(h); S.cyl(.28, .34, .6, 0xe0a878, h, { at: [0, -.95, 0] }); const top = S.cyl(.6, .95, .4, 0x5b8c3a, h, { at: [0, -1.12, 0] }); top.scale.z = .7;
    const head = S.ball(.8, 0xe8b88a, h); S.face(head, .8); S.mesh(new T.SphereGeometry(.86, 26, 14, 0, Math.PI * 2, 0, Math.PI * .42), 0x2a1a12, h, { at: [0, .06, -.08], rot: [-.25, 0, 0], ink: .02 });
    const hands = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .85, .95, .1); h.add(a); S.ball(.2, 0xc98a5e, a); [-1, 0, 1].forEach(k => S.rod([0, 0, k * .1], [-s * .3, -.14, k * .16], .06, 0xc98a5e, a)); S.rod([0, .05, 0], [s * .5, .3, -.1], .1, 0xc98a5e, a); return a; });
    return { press: () => S.tween(260, t => { const k = Math.sin(t * Math.PI); hands.forEach((a, i) => { a.position.x = (i ? 1 : -1) * (.85 - k * .28); a.position.y = .95 - k * .2; }); h.scale.set(1 + k * .05, 1 - k * .07, 1 + k * .05); }) };
  }, 1.05)
});

const PAT = {
  flowers: g => { g.fillStyle = '#d9534a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + (y % 2 ? 48 : 16), Y = y * 64 + 32; g.fillStyle = '#fff3d6'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(X + Math.cos(k * 1.257) * 12, Y + Math.sin(k * 1.257) * 12, 8, 0, 7); g.fill(); } g.fillStyle = '#f5c518'; g.beginPath(); g.arc(X, Y, 7, 0, 7); g.fill(); } },
  dots: g => { g.fillStyle = '#2f6fb5'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; for (let i = 0; i < 64; i++) { g.beginPath(); g.arc(i % 8 * 32 + (i >> 3 & 1 ? 24 : 8), (i >> 3) * 32 + 16, 7, 0, 7); g.fill(); } },
  leaves: g => { g.fillStyle = '#fbf0d3'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2e8b57'; for (let i = 0; i < 25; i++) { g.save(); g.translate(i % 5 * 52 + 24, (i / 5 | 0) * 52 + 24); g.rotate(i); g.beginPath(); g.ellipse(0, 0, 18, 8, 0, 0, 7); g.fill(); g.restore(); } },
  wool: g => { g.fillStyle = '#8b8f94'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#777b80'; g.lineWidth = 4; for (let i = -256; i < 256; i += 14) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); } }
};
export const market = S => S.show(g => {
  S.box(3.6, .5, 1.5, 0x9a3b46, g, { at: [0, .25, .3] }); S.person(0x3f51b5, g, { at: [0, .1, -.95], s: 1.75 }); S.cyl(.34, .34, .06, 0x141414, g, { at: [0, 1.82, -.95] }); S.cyl(.22, .24, .34, 0x141414, g, { at: [0, 2.0, -.95] });
  let it = null;
  return {
    async bring(k) { if (it) g.remove(it); it = new T.Group(); it.position.set(-3.6, .5, .4); g.add(it);
      if (k === 'cotton') { S.box(1.1, .5, .8, 0xb98a55, it, { at: [0, .25, 0] }); ring(7, .3, (x, z) => S.ball(.24, 0xffffff, it, { at: [x * 1.2, .6, z] })); S.ball(.3, 0xffffff, it, { at: [0, .78, 0] }); }
      else { const map = S.tex(256, 256, PAT[k]), m = S.toon(0xffffff, { map }), roll = S.mesh(new T.CylinderGeometry(.28, .28, 1.3, 26), [m, S.toon(0xf4ead2), S.toon(0xf4ead2)], it, { at: [0, .3, -.1], rot: [0, 0, Math.PI / 2] }); S.mesh(new T.BoxGeometry(1.24, .03, .75), m, it, { at: [0, .03, .32] }); S.box(1.24, .42, .03, m, it, { at: [0, -.2, .7] }); }
      await S.tween(560, t => { it.position.x = -3.6 * (1 - ease(t)); it.position.y = .5 + Math.abs(Math.sin(t * 9)) * .06 * (1 - t); }); },
    async judge(ok) { const c = ok ? 0x2e8b57 : 0xd9364a, s = new T.Group(); g.add(s); S.cyl(.36, .36, .12, c, s); S.cyl(.08, .12, .5, 0x8a5a2b, s, { at: [0, .3, 0] }); await S.tween(380, t => { s.position.set(.1, 3 - 1.75 * ease(t), .5); }); await S.tween(260, t => { s.position.y = 1.25 + t * 1.8; }); g.remove(s); const x = ok ? 3.6 : -3.6, o = it; await S.tween(560, t => { o.position.x = x * ease(t); }); o.visible = false; S.paint(); }
  };
}, 1);

export const crystal = S => ({
  press: () => S.show(g => {
    S.box(2.4, .3, 1.2, 0x8a5a2b, g, { at: [0, .15, -.2] }); [-1, 1].forEach(s => S.box(.2, 1.7, .9, 0xa06a35, g, { at: [s * 1.1, 1, -.2] })); const rolls = [1.55, .95].map(y => { const m = S.cyl(.28, .28, 2, 0xc98a45, g, { at: [0, y, -.2], rot: [0, 0, Math.PI / 2] }); S.box(.1, .1, 1.95, 0x8a5a2b, m, { at: [.27, 0, 0], rot: [Math.PI / 2, 0, 0], ink: 0 }); return m; });
    const cane = new T.Group(); cane.position.set(0, 1.25, -.4); g.add(cane); [-.6, -.2, .2, .6].forEach(x => { S.rod([x, 0, -1.6], [x, 0, .1], .09, 0x9bbf4a, cane); [-1.3, -.8, -.3].forEach(z => S.mesh(new T.TorusGeometry(.095, .02, 6, 14), 0x6d8c2c, cane, { at: [x, 0, z], ink: 0 })); });
    S.mesh(new T.CylinderGeometry(.5, .42, .5, 32, 1, true), S.toon(0xc77b4a, { side: T.DoubleSide }), g, { at: [0, .25, 1], ink: 0 }); S.mesh(new T.TorusGeometry(.5, .045, 8, 32), 0xe08f5a, g, { at: [0, .5, 1], rot: [Math.PI / 2, 0, 0] }); const j = S.cyl(.42, .42, .04, 0xe3d24a, g, { at: [0, .05, 1], ink: 0 });
    return { squeeze: (i, n) => { const a = i / n; return S.tween(420, t => { rolls[0].rotation.x = (i + t) * 2; rolls[1].rotation.x = -(i + t) * 2; cane.position.z = -.4 + (a + t / n) * .5; j.position.y = .05 + (a + t / n) * .4; }); } };
  }),
  pan: () => S.show(g => {
    ring(10, .8, (x, z, i) => S.rod([x, .1, z], [x * .2, .2, z * .2], .09, 0x7a4a22, g)); const fl = ring(8, .6, (x, z) => S.mesh(new T.ConeGeometry(.16, .5, 8), 0xf08a24, g, { at: [x, .45, z], ink: .012 }));
    S.mesh(new T.CylinderGeometry(1.45, .95, .55, 40, 1, true), S.toon(0x4b4f55, { side: T.DoubleSide }), g, { at: [0, .98, 0], ink: 0 }); S.cyl(.96, .92, .06, 0x3a3d42, g, { at: [0, .72, 0] }); S.mesh(new T.TorusGeometry(1.45, .06, 10, 44), 0x3a3d42, g, { at: [0, 1.26, 0], rot: [Math.PI / 2, 0, 0] });
    const j = S.cyl(1.3, 1.3, .05, 0xd9cf6a, g, { at: [0, 1.12, 0], ink: 0 }), cr = Array.from({ length: 24 }, () => { const a = rnd(0, 6.3), r = Math.sqrt(Math.random()) * 1.1, m = S.mesh(new T.OctahedronGeometry(rnd(.12, .24)), 0xfff6dc, g, { at: [Math.cos(a) * r, 1.18, Math.sin(a) * r], rot: [rnd(0, 1), rnd(0, 3), 0], ink: .014 }); m.scale.setScalar(.001); return m; }); let k = 0;
    return { heat(h, p) { k += .16; fl.forEach((f, i) => { f.scale.setScalar(.35 + h * 1.1 + Math.sin(k * 3 + i) * .06); }); j.material.color.set(0xd9cf6a).lerp(new T.Color(0xe08a2e), p); cr.forEach((m, i) => m.scale.setScalar(Math.max(.001, Math.min(1, p * 2.2 - i / 20)))); S.paint(); } };
  }),
  rock: () => S.show(g => {
    const mat = () => S.toon(0xf3a9bd), big = new T.Group(); big.userData.tap = 0; g.add(big); S.mesh(new T.OctahedronGeometry(1.05), mat(), big, { at: [0, 1.05, 0], ink: .035 }).scale.y = 1.15; S.mesh(new T.OctahedronGeometry(.55), mat(), big, { at: [-.95, .5, .25], ink: .03 }); S.mesh(new T.OctahedronGeometry(.6), mat(), big, { at: [.9, .52, .2], ink: .03 });
    const ham = new T.Group(); ham.position.set(1.0, 2.2, .6); g.add(ham); S.rod([0, 0, 0], [.6, -.32, .2], .06, 0x8a5a2b, ham); S.box(.4, .34, .34, 0x8996a1, ham, { rot: [0, 0, -.5] });
    return { async hit(i, n) { await S.tween(200, t => { ham.position.set(1 - t * .35, 2.2 - t * .3, .6); ham.rotation.z = t * .5; }); if (i < n - 1) { await S.tween(260, t => { ham.position.set(.65 + t * .35, 1.9 + t * .3, .6); ham.rotation.z = .5 - t * .5; big.position.x = Math.sin(t * 30) * .06 * (1 - t); }); return; }
      big.visible = false; ham.visible = false; const bits = Array.from({ length: 18 }, (_, k) => { const m = S.mesh(new T.OctahedronGeometry(rnd(.16, .32)), mat(), g, { at: [0, 1, 0], ink: .018 }); const a = k / 18 * 6.3, r = rnd(.7, 1.9); m.userData.to = [Math.cos(a) * r, .16, Math.sin(a) * r]; return m; }); await S.tween(800, t => bits.forEach((m, k) => { const [x, y, z] = m.userData.to; m.position.set(x * t, 1 + (y - 1) * t + Math.sin(t * Math.PI) * .9, z * t); m.rotation.set(t * 4 + k, t * 3, 0); })); } };
  })
});

/* a brilliant-cut diamond: flat crown and pointed base, with painted facets */
const GEM = (g, w, h) => { const n = 16; for (let i = 0; i < n; i++) { g.fillStyle = ['#ffffff', '#a9d0ee', '#dff0fb', '#7fb4de'][i % 4]; g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo((i + 1) * w / n, 0); g.lineTo((i + (i % 2 ? 0 : 1)) * w / n, h); g.lineTo(i * w / n, h); g.fill(); } };
const brilliant = (S, p, r, o = {}) => {
  const g = new T.Group(); if (o.at) g.position.set(...o.at); p.add(g); const m = () => S.toon(0xffffff, { map: S.tex(256, 64, GEM) }), top = S.toon(0xeaf6fd);
  S.mesh(new T.CylinderGeometry(r * .6, r, r * .36, 8), [m(), top, top], g, { at: [0, r * .18, 0], ink: .02 }); S.mesh(new T.ConeGeometry(r, r * .95, 8), [m(), top], g, { at: [0, -r * .475, 0], rot: [Math.PI, 0, 0], ink: .02 }); return g;
};
export const cut = S => ({
  desk: () => S.show(g => {
    S.box(3.4, .4, 1.6, 0x8a5a2b, g, { at: [0, .2, 0] }); S.person(0x2f6fb3, g, { at: [0, .1, -1.15], s: 1.7 });
    const pot = S.ball(.42, 0xd9a441, g, { at: [1.2, .78, .1] }); S.mesh(new T.TorusGeometry(.26, .06, 8, 28), 0xb9842c, g, { at: [1.2, 1.17, .1], rot: [Math.PI / 2, 0, 0] });
    S.cyl(.4, .46, .1, 0xc0392b, g, { at: [-.2, .45, .3] }); const d = new T.Group(); d.position.set(-.2, .92, .3); g.add(d); S.mesh(new T.OctahedronGeometry(.4), 0xbfe0f5, d, { ink: .03 });
    let n = 0; const home = [-.2, .92, .3], tick = () => { const x = -1.42 + n++ * .27; S.ball(.1, 0x2e8b57, g, { at: [x, .5, .62] }); };
    return { async test(k, ok) {
      if (k === 'big') await S.tween(700, t => d.scale.setScalar(1 + Math.sin(t * Math.PI) * .7));
      else if (k === 'heavy') { await S.tween(300, t => { d.position.y = .92 + t * .9; }); await S.tween(180, t => { d.position.y = 1.82 - t * .9; }); await S.tween(260, t => { g.position.y = Math.sin(t * 20) * .04 * (1 - t); }); }
      else if (k === 'bright') { const rays = ring(8, .75, (x, y) => S.rod([x * .75 - .2, .92 + y * .75, .3], [x * 1.15 - .2, .92 + y * 1.15, .3], .035, 0xf5c518, g)); await S.tween(900, t => { d.rotation.y = t * 6.28; rays.forEach(r => r.scale.setScalar(Math.max(.01, Math.sin(t * Math.PI)))); }); rays.forEach(r => g.remove(r)); }
      else if (k === 'scratch') { await S.fly(d, [.95, .95, .62], 420, .5); await S.tween(600, t => { d.position.x = .95 + Math.sin(t * 25) * .16; pot.rotation.z = Math.sin(t * 30) * .06; }); S.rod([1.0, .72, .54], [1.4, .9, .5], .02, 0x5b3a10, g, { ink: 0 }); await S.fly(d, home, 420, .5); }
      else if (k === 'bounce') { await S.tween(260, t => { d.position.y = .92 + t * .7; }); await S.tween(200, t => { d.position.y = 1.62 - t * .7; }); await S.tween(350, t => { d.rotation.z = Math.sin(t * 16) * .5 * (1 - t); }); }
      else await S.tween(700, t => { d.position.y = .92 + Math.sin(t * Math.PI) * .75; d.rotation.z = Math.sin(t * 12) * .15; });
      d.position.set(...home); d.rotation.set(0, 0, 0); if (ok) tick(); S.paint(); } };
  }),
  deal: () => S.show(g => {
    const a = S.person(0x2f6fb3, g, { at: [-1.25, 0, 0], s: 2 }), b = S.person(0xd9822b, g, { at: [1.25, 0, 0], s: 2 }); a.rotation.y = .5; b.rotation.y = -.5; [-1, 1].forEach(s => { S.rod([s * 1.2, 1.12, .05], [s * .3, .92, .45], .055, 0x1b1b1b, g, { ink: 0 }); S.mesh(new T.SphereGeometry(.4, 24, 12, 0, Math.PI * 2, 0, Math.PI * .42), s < 0 ? 0xf5c518 : 0xc0392b, g, { at: [s * 1.25, 1.72, 0] }); });
    const cloth = new T.Group(); cloth.position.set(0, 1, .45); g.add(cloth); S.mesh(new T.CylinderGeometry(.5, .66, .62, 30, 1, true), S.toon(0xd9364a, { side: T.DoubleSide }), cloth, { at: [0, -.22, 0], ink: 0 }); S.mesh(new T.SphereGeometry(.5, 26, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xd9364a, cloth, { at: [0, .08, 0], ink: .02 }).scale.y = .45; S.mesh(new T.TorusGeometry(.66, .03, 8, 36), 0xf5c518, cloth, { at: [0, -.52, 0], rot: [Math.PI / 2, 0, 0] });
    S.cyl(.42, .48, .12, 0x8a5a2b, g, { at: [-.75, .06, 1.35] }); const d = new T.Group(); d.position.set(-.75, .42, 1.35); g.add(d); S.mesh(new T.OctahedronGeometry(.28), 0xbfe0f5, d, { ink: .025 });
    return { async squeeze(i, n) { await S.tween(420, t => { const k = Math.sin(t * Math.PI); cloth.scale.set(1 + k * .14, 1 - k * .14, 1 + k * .14); cloth.rotation.z = Math.sin(t * 18) * .07 * (1 - t); a.position.y = b.position.y = k * .06; }); const c = S.cyl(.2, .2, .07, 0xf5c518, g, { at: [.75, 1, 1.35] }); await S.tween(240, t => { c.position.y = 1.2 - (1.16 - i * .08) * t; }); if (i === n - 1) await S.fly(d, [.05, .3, 1.6], 520, .6); } };
  }),
  wheel: () => S.show(g => {
    S.box(3, .3, 1.7, 0x8a5a2b, g, { at: [0, .15, 0] }); S.cyl(.12, .12, .4, 0x5b6b78, g, { at: [0, .45, .1] }); const w = S.mesh(new T.CylinderGeometry(1, 1, .12, 40), [S.toon(0x8996a1), S.toon(0xffffff, { map: S.tex(256, 256, c => { c.fillStyle = '#c3cbd2'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#9aa6b0'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(i / 6 * Math.PI) * 128, 128 + Math.sin(i / 6 * Math.PI) * 128); c.stroke(); } }) }), S.toon(0x8996a1)], g, { at: [0, .7, .1] });
    S.person(0xd9822b, g, { at: [-1.15, .1, -.9], s: 1.7 }); S.rod([1.3, .3, -.2], [1.3, 1.95, -.2], .07, 0x5b6b78, g); S.rod([1.3, 1.95, -.2], [.45, 1.75, .1], .07, 0x5b6b78, g); S.rod([.45, 1.75, .1], [.45, 1.5, .1], .09, 0x3a3a3a, g);
    const rough = S.mesh(new T.OctahedronGeometry(.42), 0x9fb6c6, g, { at: [.45, 1.2, .1], ink: .025 }), fine = brilliant(S, g, .5, { at: [.45, 1.22, .1] }), rays = ring(10, 1, (x, y) => S.rod([.45 + x * .68, 1.22 + y * .68, .15], [.45 + x * .95, 1.22 + y * .95, .15], .03, 0xf5c518, g)); rays.forEach(r => { r.visible = false; }); fine.scale.setScalar(.001); let k = 0;
    return { spin(h, p) { k += h * .35; w.rotation.y = k; const q = ease(Math.min(1, p)); rough.scale.setScalar(Math.max(.001, 1 - q)); fine.scale.setScalar(Math.max(.001, q)); fine.rotation.y = rough.rotation.y = k * .3; rays.forEach((r, i) => { r.visible = p > .35 + i * .06; }); S.paint(); } };
  })
});

export const button = S => ({
  shell: () => S.show(g => {
    S.box(2.9, .35, 1.7, 0xb5764a, g, { at: [0, .17, 0] }); const sh = new T.Group(); sh.position.set(0, .62, .15); g.add(sh);
    S.cyl(.95, .8, .26, 0xf4ead8, sh); [.72, .5].forEach(r => S.mesh(new T.TorusGeometry(r, .03, 8, 40), 0x3ba99c, sh, { at: [0, .14, 0], rot: [Math.PI / 2, 0, 0], ink: 0 })); const X = [-.24, .24], holes = X.map(x => { const m = S.cyl(.11, .11, .02, 0x1b1b1b, sh, { at: [x, .15, 0], ink: 0 }); m.scale.set(.01, 1, .01); return m; });
    const dr = new T.Group(); dr.position.set(-.24, 2, .15); g.add(dr); S.rod([0, -.55, 0], [0, .5, 0], .05, 0x8a5a2b, dr); S.mesh(new T.ConeGeometry(.08, .22, 10), 0x5b6b78, dr, { at: [0, -.62, 0], rot: [Math.PI, 0, 0] }); S.rod([-.45, .3, 0], [.45, .3, 0], .05, 0xc98a45, dr);
    return { async drill(i) { const k = i / 3 | 0, y = 1.52; if (i === 3) await S.fly(dr, [X[1], 2, .15], 320, .1); await S.tween(140, t => { dr.position.y = 2 - (2 - y) * t; }); await S.tween(420, t => { dr.rotation.y = t * 16; const s = (i % 3 + t) / 3; holes[k].scale.set(s, 1, s); }); await S.tween(140, t => { dr.position.y = y + (2 - y) * t; }); if (i === 5) { dr.visible = false; await S.tween(700, t => { sh.position.y = .62 + ease(t) * .95; sh.rotation.x = ease(t) * 1.15; }); } } };
  }),
  cord: () => S.show(g => {
    [-1, 1].forEach(s => S.box(1.35, .16, 1.7, 0x3ba99c, g, { at: [s * .95, .3, 0] })); S.box(3.4, .22, 2, 0x8a5a2b, g, { at: [0, .11, 0] }); const c = 0xc0392b, L9 = new T.Group(), R9 = new T.Group(); g.add(L9, R9); L9.position.set(-.35, .5, 0); R9.position.set(.35, .5, 0);
    S.rod([-.95, 0, 0], [0, 0, 0], .08, c, L9); S.rod([0, 0, 0], [.95, 0, 0], .08, c, R9); const knot = new T.Group(); L9.add(knot); S.ball(.24, c, knot); [0, 1, 2].forEach(i => S.mesh(new T.TorusGeometry(.22, .055, 8, 24), 0xe2604f, knot, { rot: [i * 1.05, i * .8, 0] })); const loop = S.mesh(new T.TorusGeometry(.3, .075, 10, 30), c, R9, { at: [-.28, 0, 0], rot: [Math.PI / 2, 0, 0] }); knot.scale.setScalar(.001); loop.scale.setScalar(.001); L9.position.x = -.75; R9.position.x = .75;
    const pop = o => S.tween(480, t => o.scale.setScalar(Math.max(.001, ease(t) * (1 + Math.sin(t * Math.PI) * .25))));
    return { async go(i) { if (i < 2) return pop(i ? loop : knot); await S.tween(520, t => { L9.position.y = .5 + Math.sin(t * Math.PI) * .5; L9.position.x = -.75 + ease(t) * .95; R9.position.x = .75 - ease(t) * .27; }); await S.tween(300, t => { knot.scale.setScalar(1 + Math.sin(t * Math.PI) * .3); }); } };
  }),
  cloth: () => S.show(g => {
    S.box(3.3, .2, 2.1, 0x8a5a2b, g, { at: [0, .1, 0] }); S.box(2.9, .1, 1.8, 0x3ba99c, g, { at: [0, .26, 0] }); const x0 = -1.05, len = 1.55, slit = S.box(1, .02, .12, 0x1b1b1b, g, { at: [0, .32, .1], ink: 0 });
    [.72, .98].forEach(k => S.box(.05, .03, .8, 0xc6f03c, g, { at: [x0 + len * k, .33, .1], ink: .008 })); const sc = new T.Group(); g.add(sc); [-1, 1].forEach(s => { S.rod([0, 0, 0], [.6, 0, s * .12], .035, 0x8996a1, sc); S.mesh(new T.TorusGeometry(.15, .045, 8, 20), 0xd9364a, sc, { at: [.74, 0, s * .17], rot: [Math.PI / 2, 0, 0] }); });
    const b = new T.Group(); b.position.set(1.15, .42, -.62); g.add(b); S.cyl(.42, .42, .12, 0xf5c518, b); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => S.cyl(.055, .055, .02, 0x1b1b1b, b, { at: [x * .12, .07, z * .12], ink: 0 })); let now = 0;
    const cut = v => { now = v; const l = Math.max(.001, Math.min(1.05, v) * len); slit.scale.x = l; slit.position.x = x0 + l / 2; sc.position.set(x0 + l, .42, .1); S.paint(); }; cut(0);
    return { cut, async push() { sc.visible = false; const l = now * len, n = 9; for (let i = 0; i < n; i++) [-1, 1].forEach(s => S.box(.05, .03, .16, 0xffffff, g, { at: [x0 + l * (i + .5) / n, .33, .1 + s * .15], ink: 0 })); S.paint(); await S.fly(b, [x0 + l / 2, .75, .1], 480, .6); await S.tween(220, t => { b.rotation.x = t * 1.35; b.position.y = .75 - t * .25; }); await S.tween(260, t => { b.rotation.x = 1.35 * (1 - t); b.position.y = .5 - t * .1; }); } };
  }),
  dock: () => S.show(g => {
    S.box(3.3, .08, 1.0, 0x5fa9d0, g, { at: [0, .04, -.95] }); S.box(3.3, .26, 1.45, 0xd9b77a, g, { at: [0, .13, .45] }); const sh = new T.Group(); sh.position.set(-.2, .3, -.95); g.add(sh); S.box(1.7, .34, .6, 0x8a5a2b, sh); S.box(.4, .3, .6, 0x8a5a2b, sh, { at: [-.75, .3, 0] }); S.rod([0, .1, 0], [0, 1.9, 0], .05, 0x5b3a1a, sh); S.box(1.05, .85, .05, 0xfffdf8, sh, { at: [0, 1.25, .08] }); S.box(.12, .55, .06, 0xd9364a, sh, { at: [0, 1.25, .1], ink: 0 }); S.box(.5, .12, .06, 0xd9364a, sh, { at: [0, 1.3, .1], ink: 0 });
    S.person(0x3ba99c, g, { at: [1.38, .26, -.05], s: 1.3 }); const at = [[-1.0, .5, .1], [.2, .5, .1], [-.62, .5, .85], [.6, .5, .85]]; let n = 0;
    return { async add(k, ok) { const s = S.sign(k, g, { w: 1.12, at: [-.2, 1.3, -.7] }); if (ok) { await S.fly(s, at[n++], 620, .7); return; } await S.tween(420, t => { s.rotation.z = Math.sin(t * 16) * .2; }); await S.fly(s, [2.3, .1, -.9], 480, .6); g.remove(s); S.paint(); } };
  }),
  coat: () => S.show(g => {
    S.cyl(.5, .6, .1, 0x8a5a2b, g, { at: [0, .05, 0] }); S.cyl(.06, .06, .5, 0x8a5a2b, g, { at: [0, .3, 0] }); const c = new T.Group(); c.position.y = .35; g.add(c);
    const body = S.mesh(new T.CylinderGeometry(.5, .8, 1.75, 32), 0x3ba99c, c, { at: [0, .9, 0] }); body.scale.z = .7; const sh = S.ball(.52, 0x3ba99c, c, { at: [0, 1.76, 0] }); sh.scale.set(1.12, .42, .72); S.cyl(.2, .24, .22, 0x2b877c, c, { at: [0, 2.02, 0] }); [-1, 1].forEach(s => { S.rod([s * .5, 1.7, 0], [s * .92, .8, .1], .15, 0x3ba99c, c, { ink: .02 }); S.cyl(.17, .17, .1, 0xf5c518, c, { at: [s * .92, .78, .1], rot: [0, 0, s * .43] }); });
    const z = y => (.8 - (y - .025) / 1.75 * .3) * .7; S.rod([0, .1, z(.1)], [0, 1.72, z(1.72)], .014, 0x1b5a52, c, { ink: 0 });
    return { async add(i) { const y = 1.62 - i * .24, b = S.cyl(.085, .085, .06, 0xf5c518, c, { at: [0, y, 2], rot: [Math.PI / 2 - .12, 0, 0] }); await S.tween(320, t => { b.position.z = 2 + (z(y) + .03 - 2) * ease(t); }); if (i === 5) await S.tween(900, t => { c.rotation.y = Math.sin(t * Math.PI * 2) * .5; c.position.y = .35 + Math.abs(Math.sin(t * Math.PI * 2)) * .12; }); } };
  }, 1.1)
});
