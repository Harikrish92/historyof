/* 3D renderer for the Snakes & Ladders board (three.js, vendored in js/vendor).
   The board is a staircase: every row is one step higher, because the game's South Indian name,
   Paramapada Sopanam, means "the stairway to the highest place".
   It draws only while something moves, so tablets stay cool.
   Same interface as board2d.js: place, step, glide, roll, active, destroy. */
import * as T from './vendor/three.js';

const N = 6, STEP = .34, INK = 0x1b1b1b;
export const cell = n => { const r = Math.floor((n - 1) / N), c = (n - 1) % N; return { r, c: r % 2 ? N - 1 - c : c }; };
const X = c => c - (N - 1) / 2, Z = r => (N - 1) / 2 - r, Y = r => r * STEP;
const at = (n, lift = 0) => { const { r, c } = cell(n); return new T.Vector3(X(c), Y(r) + lift, Z(r)); };
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export async function create(host, { level, players, still, onDie }) {
  try { await Promise.all([document.fonts.load('700 60px Fredoka'), document.fonts.load('800 30px Nunito')]); } catch (e) {}
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement; canvas.className = 'bd-canvas'; canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);
  const scene = new T.Scene(), world = new T.Group(); scene.add(world);
  const cam = new T.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new T.HemisphereLight(0xffffff, 0xd8c7ab, 1.5));
  const sun = new T.DirectionalLight(0xffffff, 1.45); sun.position.set(-4, 10, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6, near: 1, far: 25 }); scene.add(sun);

  const ramp = new T.DataTexture(new Uint8Array([165, 225, 255]), 3, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  const toon = (color, extra) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
  const inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  // the cartoon ink line: the same shape, slightly bigger, drawn inside out
  const mesh = (geo, mat, parent, ink = 0) => {
    const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m);
    if (ink) { geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new T.Vector3()); const o = new T.Mesh(geo, inkMat); o.scale.set(1 + ink * 2 / s.x, 1 + ink * 2 / s.y, 1 + ink * 2 / s.z); m.add(o); }
    return m;
  };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };

  /* ---- staircase board ---- */
  const up = new Map(level.ladders.map(l => [l[0], l])), down = new Map(level.snakes.map(s => [s[0], s])), story = new Set(level.stories), LAST = N * N;
  const risers = toon(0x9a3b46), base = mesh(new T.BoxGeometry(N + .5, .3, N + .5), toon(0x7d2c37), world, .04); base.position.y = -.42;
  for (let r = 0; r < N; r++) { const h = Y(r) + .28, m = mesh(new T.BoxGeometry(N + .16, h, 1), risers, world); m.position.set(0, Y(r) - .02 - h / 2, Z(r)); }
  for (let n = 1; n <= LAST; n++) {
    const { r, c } = cell(n), word = (up.get(n) || down.get(n) || [])[2];
    const fill = n === LAST ? '#3A9D5D' : up.has(n) ? '#F9D34C' : down.has(n) ? '#F0A39B' : story.has(n) ? '#A9D3E8' : (r + c) % 2 ? '#F6D9BC' : '#FBF0D3';
    const map = tex(256, 256, (g, w) => {
      g.fillStyle = fill; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(27,27,27,.75)'; g.lineWidth = 8; g.strokeRect(0, 0, w, w);
      g.fillStyle = n === LAST ? '#fff' : '#1b1b1b'; g.textBaseline = 'middle';
      g.font = '700 84px Fredoka, sans-serif'; g.textAlign = 'left'; g.fillText(n, 20, 58);
      if (story.has(n)) { g.font = '700 130px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('?', 210, w / 2 + 40); }
      const label = n === LAST ? level.goal : word;
      if (label) { const sn = down.has(n); let s = 54; do g.font = `700 ${s--}px Fredoka, sans-serif`; while (g.measureText(label).width > (sn ? 152 : w - 30)); g.textAlign = sn ? 'left' : 'center'; g.fillText(label, sn ? 16 : w / 2, w - 42); }
    });
    const side = toon(fill), top = toon(0xffffff, { map });
    const m = mesh(new T.BoxGeometry(.97, .1, .97), [side, side, top, side, side, side], world); m.position.set(X(c), Y(r) - .05, Z(r));
  }
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.58; floor.receiveShadow = true; world.add(floor);

  /* ---- ladders ---- */
  const wood = toon(0xc98a45), UP = new T.Vector3(0, 1, 0), paths = new Map();
  const rod = (a, b, rad, mat, parent, ink) => { const d = b.clone().sub(a), m = mesh(new T.CylinderGeometry(rad, rad, d.length(), 8), mat, parent, ink); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
  level.ladders.forEach(([a, b]) => {
    const p = at(a, .2), q = at(b, .2); p.z -= .18; const d = q.clone().sub(p), side = new T.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(.17), g = new T.Group(); world.add(g);
    const p0 = p.clone().addScaledVector(d, .06), q0 = q.clone().addScaledVector(d, -.02);
    [1, -1].forEach(s => rod(p0.clone().addScaledVector(side, s), q0.clone().addScaledVector(side, s), .04, wood, g, .018));
    const k = Math.round(d.length() / .3);
    for (let i = 1; i < k; i++) { const m = p0.clone().lerp(q0, i / k); rod(m.clone().add(side), m.clone().sub(side), .03, wood, g, .015); }
    paths.set(a, new T.LineCurve3(at(a, .25), at(b, .05)));
  });

  /* ---- snakes ---- */
  const SKIN = [0x3a9d5d, 0xd9534a, 0x3f7fbf, 0x8e5bb0, 0xe08a2e];
  level.snakes.forEach(([a, b], k) => {
    const p = at(a, .3), q = at(b, .24); p.x += .26; p.z -= .12; if (cell(a).r - cell(b).r < 2) q.x += .24; const d = q.clone().sub(p), side = new T.Vector3(-d.z, 0, d.x).normalize(), pts = [], M = 28, waves = Math.max(1.5, Math.round(d.length()) * .5 + .5);
    for (let i = 0; i <= M; i++) { const t = i / M; pts.push(p.clone().lerp(q, t).addScaledVector(side, Math.sin(t * Math.PI * 2 * waves / 1.5) * (d.length() < 1.6 ? .07 : .18) * Math.min(1, t * 5, (1 - t) * 5) * (side.x < 0 ? -1 : 1))); }
    const curve = new T.CatmullRomCurve3(pts), S = 90, R = 10;
    const tube = rad => { // taper towards the tail
      const g = new T.TubeGeometry(curve, S, rad, R), pos = g.attributes.position, v = new T.Vector3(), c = new T.Vector3();
      for (let i = 0; i <= S; i++) { curve.getPointAt(i / S, c); const f = i / S < .7 ? 1 : 1 - (i / S - .7) / .3 * .75; for (let j = 0; j <= R; j++) { const o = i * (R + 1) + j; v.fromBufferAttribute(pos, o).sub(c).multiplyScalar(f).add(c); pos.setXYZ(o, v.x, v.y, v.z); } }
      return g;
    };
    const stripes = tex(256, 8, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe9a8'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 5, h); });
    const g = new T.Group(); world.add(g);
    mesh(tube(.1), toon(SKIN[k % SKIN.length], { map: stripes }), g); g.add(new T.Mesh(tube(.125), inkMat));
    const head = mesh(new T.SphereGeometry(.18, 20, 14), toon(SKIN[k % SKIN.length]), g, .025); head.position.copy(p).y += .03;
    head.rotation.y = Math.atan2(d.x, d.z) + Math.PI; head.scale.set(1, .8, 1.25);
    [-1, 1].forEach(s => { const e = mesh(new T.SphereGeometry(.06, 12, 8), toon(0xffffff), head, .012); e.position.set(s * .1, .14, -.02); const i = mesh(new T.SphereGeometry(.03, 8, 6), toon(INK), e); i.position.set(0, .045, .02); });
    rod(new T.Vector3(0, -.02, .17), new T.Vector3(0, -.02, .3), .014, toon(0xd9364a), head);
    paths.set(a, curve);
  });

  /* ---- stick-figure players ---- */
  const inkSolid = toon(INK), white = toon(0xfffdf8);
  const pawns = players.map(p => {
    const g = new T.Group(), col = toon(new T.Color(p.color)), v = (x, y, z = 0) => new T.Vector3(x, y, z);
    const foot = mesh(new T.CylinderGeometry(.17, .19, .07, 20), col, g, .02); foot.position.y = .035;
    rod(v(-.08, .07), v(0, .32), .026, inkSolid, g); rod(v(.08, .07), v(0, .32), .026, inkSolid, g); rod(v(0, .3), v(0, .62), .03, inkSolid, g);
    rod(v(0, .52), v(-.17, .4), .024, inkSolid, g); rod(v(0, .52), v(.17, .62), .024, inkSolid, g);
    const scarf = mesh(new T.TorusGeometry(.075, .04, 8, 16), col, g); scarf.rotation.x = Math.PI / 2; scarf.position.y = .6;
    rod(v(.03, .58, .08), v(.07, .4, .1), .035, col, g);
    const head = mesh(new T.SphereGeometry(.17, 20, 16), white, g, .024); head.position.y = .79;
    [-1, 1].forEach(s => { const e = mesh(new T.SphereGeometry(.022, 8, 6), inkSolid, head); e.position.set(s * .06, .03, .16); });
    const smile = mesh(new T.TorusGeometry(.05, .01, 6, 12, Math.PI), inkSolid, head); smile.rotation.z = Math.PI; smile.position.set(0, -.035, .155);
    g.rotation.x = -.32; world.add(g); return g; // lean back so the whole figure shows from above
  });
  const slot = i => players.length === 1 ? [0, 0] : [[-.22, .16], [.22, .16], [-.22, -.2], [.22, -.2]][i];
  const spot = (i, n) => { const v = at(n), [x, z] = slot(i); v.x += x; v.z += z; return v; };
  const marker = mesh(new T.ConeGeometry(.12, .2, 4), toon(0xf5c518), world, .025); marker.rotation.x = Math.PI;

  /* ---- die ---- */
  const pips = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] };
  const face = n => toon(0xffffff, { map: tex(128, 128, (g, w) => { g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, w); g.fillStyle = n === 1 ? '#d9364a' : '#1b1b1b'; pips[n].forEach(([x, y]) => { g.beginPath(); g.arc(32 + x * 32, 32 + y * 32, n === 1 ? 20 : 13, 0, 7); g.fill(); }); }) });
  const DS = .86, REST = new T.Vector3(1.9, -.58 + DS / 2, N / 2 + .95); // moves beside the board on wide stages
  const die = mesh(new T.BoxGeometry(DS, DS, DS), [2, 5, 1, 6, 3, 4].map(face), world, .03); die.position.copy(REST);
  const norm = { 2: [1, 0, 0], 5: [-1, 0, 0], 1: [0, 1, 0], 6: [0, -1, 0], 3: [0, 0, 1], 4: [0, 0, -1] };
  const showing = n => { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(...norm[n]), UP); return new T.Quaternion().setFromAxisAngle(UP, -.35).multiply(q); };
  die.quaternion.copy(showing(6));

  /* ---- camera: fit the board and the die, whatever the screen shape ---- */
  const fit = []; [-1, 1].forEach(x => { fit.push(new T.Vector3(x * (N / 2 + .3), -.55, N / 2 + .3), new T.Vector3(x * (N / 2 + .3), Y(N - 1) + .85, -N / 2 - .1), new T.Vector3(x * (N / 2 + .3), Y(N - 1), -N / 2 - .1)); });
  const EL = .88; let W = 0, H = 0, yaw = 0, dead = false, dirty = false, rolling = false;
  function frame() {
    const wide = W / H > 1.2; if (wide) REST.set(N / 2 + 1.05, REST.y, N / 2 - .4); else REST.set(1.9, REST.y, N / 2 + .95); if (!rolling) die.position.copy(REST);
    const pts = [...fit, wide ? new T.Vector3(N / 2 + 1.7, -.58, N / 2) : new T.Vector3(1.9, -.58, N / 2 + 1.5)];
    const dir = new T.Vector3(0, Math.sin(EL), Math.cos(EL)), look = new T.Vector3(0, .4, 0); let dist = 14;
    cam.aspect = W / H; cam.updateProjectionMatrix();
    for (let k = 0; k < 14; k++) {
      cam.position.copy(look).addScaledVector(dir, dist); cam.lookAt(look); cam.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; pts.forEach(p => { const v = p.clone().project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
      const half = Math.tan(cam.fov * Math.PI / 360) * dist, upV = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); look.x += (x0 + x1) / 2 * half * cam.aspect;
      look.addScaledVector(upV, (y0 + y1) / 2 * half); dist *= Math.max((x1 - x0) / 2, (y1 - y0) / 2) / .95;
    }
  }
  const draw = () => { dirty = false; if (!dead) renderer.render(scene, cam); };
  const paint = () => { if (!dirty && !dead) { dirty = true; requestAnimationFrame(draw); } };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); frame(); draw(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();

  const tween = (ms, f) => new Promise(done => {
    if (still) ms = 0; const t0 = performance.now();
    const run = now => { if (dead) return; const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1; f(t); renderer.render(scene, cam); t < 1 ? requestAnimationFrame(run) : done(); };
    requestAnimationFrame(run);
  });

  /* ---- drag to look around, tap the die to roll ---- */
  let drag = null; const ray = new T.Raycaster();
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true; if (drag.moved) { yaw = Math.max(-.5, Math.min(.5, drag.yaw + dx * .004)); world.rotation.y = yaw; paint(); } });
  const drop = e => {
    if (!drag) return; const d = drag; drag = null;
    if (d.moved) { const y = yaw; tween(350, t => { if (!drag) world.rotation.y = yaw = y * (1 - ease(t)); }); return; }
    if (e.type !== 'pointerup') return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    if (ray.intersectObject(die, true).length) onDie();
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);

  let now = 0; const mark = () => { marker.position.copy(pawns[now].position); marker.position.y += 1.22; };
  const api = {
    place(i, n) { pawns[i].position.copy(spot(i, n)); mark(); paint(); },
    active(i) { now = i; mark(); paint(); },
    async step(i, from, to) { const a = spot(i, from), b = spot(i, to); await tween(260, t => { pawns[i].position.lerpVectors(a, b, ease(t)); pawns[i].position.y += Math.sin(t * Math.PI) * .38; mark(); }); },
    async glide(i, from, to) {
      const path = paths.get(from), a = pawns[i].position.clone(), b = spot(i, to), isUp = to > from;
      await tween(isUp ? 1300 : 1100, t => { const k = isUp ? t : t * t, v = path.getPointAt(k); if (k < .12) v.lerpVectors(a, v, k / .12); if (k > .88) v.lerp(b, (k - .88) / .12); if (isUp) v.y += Math.abs(Math.sin(t * Math.PI * 6)) * .06; pawns[i].position.copy(v); pawns[i].rotation.y = isUp ? 0 : Math.sin(t * Math.PI) * 5; mark(); });
      pawns[i].rotation.y = 0; pawns[i].position.copy(b); mark(); paint();
    },
    async roll(n) {
      rolling = true;
      const end = showing(n), ax = new T.Vector3(1, .4, .7).normalize(), spin = new T.Quaternion(), from = REST.clone().add(new T.Vector3(-3.6, 0, .1));
      await tween(1050, t => { const e = 1 - Math.pow(1 - t, 2.2); die.position.lerpVectors(from, REST, e); die.position.y = REST.y + Math.abs(Math.cos(t * Math.PI * 2.5)) * 1.7 * Math.pow(1 - t, 1.6); die.quaternion.copy(end).premultiply(spin.setFromAxisAngle(ax, (1 - e) * 13)); });
      rolling = false; die.position.copy(REST); die.quaternion.copy(end); paint();
    },
    destroy() { dead = true; ro.disconnect(); scene.traverse(o => { o.geometry && o.geometry.dispose(); [].concat(o.material || []).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); }); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); }
  };
  return api;
}
