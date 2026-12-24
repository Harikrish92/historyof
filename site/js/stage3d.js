/* A small cartoon 3D stage shared by the hands-on games: toon colours, ink outlines, a camera that
   fits any screen shape, drag to look around, tap on things. Draws only while something moves. */
import * as T from './vendor/three.js';
export { T };
const INK = 0x1b1b1b, UP = new T.Vector3(0, 1, 0);
export const v3 = (x, y, z = 0) => new T.Vector3(x, y, z);
export const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export async function stage(host, { still }) {
  try { await document.fonts.load('700 60px Fredoka'); } catch (e) {}
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement; canvas.className = 'bd-canvas'; canvas.setAttribute('aria-hidden', 'true'); host.append(canvas);
  const scene = new T.Scene(), world = new T.Group(), cam = new T.PerspectiveCamera(30, 1, .1, 100); scene.add(world);
  scene.add(new T.HemisphereLight(0xffffff, 0xd8c7ab, 1.5));
  const sun = new T.DirectionalLight(0xffffff, 1.45); sun.position.set(-4, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 25 }); scene.add(sun);
  const ramp = new T.DataTexture(new Uint8Array([165, 225, 255]), 3, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  const toon = (color, extra) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...extra }), inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  const mesh = (geo, color, parent, { at, ink = .022, rot, tap, ...mat } = {}) => {
    const m = new T.Mesh(geo, color.isMaterial || Array.isArray(color) ? color : toon(color, mat)); m.castShadow = m.receiveShadow = true;
    if (at) m.position.set(...at); if (rot) m.rotation.set(...rot); if (tap !== undefined) m.userData.tap = tap; parent.add(m);
    if (ink) { geo.computeBoundingBox(); const s = geo.boundingBox.getSize(v3(0, 0)), k = n => 1 + ink * 2 / Math.max(n, .05), o = new T.Mesh(geo, inkMat); o.scale.set(k(s.x), k(s.y), k(s.z)); m.add(o); }
    return m;
  };
  const ball = (r, c, p, o) => mesh(new T.SphereGeometry(r, 22, 16), c, p, o), box = (x, y, z, c, p, o) => mesh(new T.BoxGeometry(x, y, z), c, p, o), cyl = (a, b, h, c, p, o) => mesh(new T.CylinderGeometry(a, b, h, 28), c, p, o);
  const rod = (a, b, r, c, p, o = {}) => { a = v3(...a); b = v3(...b); const d = b.clone().sub(a), m = mesh(new T.CylinderGeometry(r, r, d.length(), 10), c, p, { ink: .015, ...o }); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const sign = (text, p, o = {}) => { const map = tex(512, 160, (g, w, h) => { g.fillStyle = '#F5C518'; g.fillRect(0, 0, w, h); g.fillStyle = '#141414'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 100; do g.font = `700 ${s--}px Fredoka, sans-serif`; while (g.measureText(text).width > w - 36); g.fillText(text, w / 2, h / 2 + 6); }), side = toon(0xF5C518); return mesh(new T.BoxGeometry(o.w || 1.3, (o.w || 1.3) * .32, .08), [side, side, side, side, toon(0xffffff, { map }), side], p, o); };
  const person = (color, p, o = {}) => {
    const g = new T.Group(), dark = { ink: 0 }; p.add(g); if (o.at) g.position.set(...o.at); g.scale.setScalar(o.s || 1);
    rod([-.09, 0, 0], [0, .3, 0], .028, INK, g, dark); rod([.09, 0, 0], [0, .3, 0], .028, INK, g, dark); rod([0, .28, 0], [0, .64, 0], .032, INK, g, dark); rod([0, .54, 0], [-.18, .4, 0], .026, INK, g, dark); rod([0, .54, 0], [.18, .64, 0], .026, INK, g, dark);
    mesh(new T.TorusGeometry(.08, .042, 8, 16), color, g, { at: [0, .62, 0], rot: [Math.PI / 2, 0, 0] }); const head = ball(.18, 0xfffdf8, g, { at: [0, .82, 0] }); face(head, .18); return g;
  };
  const face = (head, r) => { [-1, 1].forEach(s => ball(r * .13, INK, head, { ink: 0, at: [s * r * .36, r * .15, r * .92] })); mesh(new T.TorusGeometry(r * .3, r * .06, 6, 14, Math.PI), INK, head, { ink: 0, at: [0, -r * .2, r * .93], rot: [0, 0, Math.PI] }); };
  const table = mesh(new T.CylinderGeometry(2.5, 2.5, .3, 48), 0xc98a45, world, { at: [0, -.15, 0], ink: .035 }); cyl(2.28, 2.28, .02, 0xdba262, table, { ink: 0, at: [0, .15, 0] });
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.32; floor.receiveShadow = true; world.add(floor);

  const pts = []; for (let a = 0; a < 12; a++) pts.push(v3(Math.cos(a / 6 * Math.PI) * 2.58, -.3, Math.sin(a / 6 * Math.PI) * 2.58)); [-1, 1].forEach(x => pts.push(v3(x * 1.7, 3.05, .1)));
  let W = 0, H = 0, yaw = 0, dead = false, dirty = false, tap = null, drag = null;
  const draw = () => { dirty = false; if (!dead) renderer.render(scene, cam); }, paint = () => { if (!dirty && !dead) { dirty = true; requestAnimationFrame(draw); } };
  const frame = () => {
    const dir = v3(0, Math.sin(.5), Math.cos(.5)), look = v3(0, .8); let dist = 12; cam.aspect = W / H; cam.updateProjectionMatrix();
    for (let k = 0; k < 14; k++) { cam.position.copy(look).addScaledVector(dir, dist); cam.lookAt(look); cam.updateMatrixWorld(); let x1 = 0, y0 = 9, y1 = -9; pts.forEach(p => { const v = p.clone().project(cam); x1 = Math.max(x1, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }); look.addScaledVector(v3(0, 1).applyQuaternion(cam.quaternion), (y0 + y1) / 2 * Math.tan(cam.fov * Math.PI / 360) * dist); dist *= Math.max(x1, (y1 - y0) / 2) / .95; }
  };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); frame(); draw(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const tween = (ms, f) => new Promise(done => { if (still) ms = 0; const t0 = performance.now(), run = now => { if (dead) return; const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1; f(t); renderer.render(scene, cam); t < 1 ? requestAnimationFrame(run) : done(); }; requestAnimationFrame(run); });
  const ray = new T.Raycaster();
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw, mv: false }; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 8) drag.mv = true; if (drag.mv) { world.rotation.y = yaw = Math.max(-.7, Math.min(.7, drag.yaw + d * .005)); paint(); } });
  const drop = e => {
    if (!drag) return; const d = drag; drag = null; if (d.mv) { const y = yaw; tween(350, t => { if (!drag) world.rotation.y = yaw = y * (1 - ease(t)); }); return; } if (e.type !== 'pointerup' || !tap) return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    for (const h of ray.intersectObjects(world.children, true)) { let o = h.object; while (o && o.userData.tap === undefined) o = o.parent; if (o) return tap(o.userData.tap); }
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  const free = o => o.traverse(x => { x.geometry && x.geometry.dispose(); [].concat(x.material || []).forEach(m => { if (m !== inkMat) { m.map && m.map.dispose(); m.dispose(); } }); });
  let set = null;
  return {
    world, toon, mesh, ball, box, cyl, rod, tex, sign, person, face, tween, paint,
    onTap(f) { tap = f; },
    /* swap what stands on the table: the old set shrinks away, the new one pops up */
    async show(build, big = 1.2) { const old = set, g = set = new T.Group(); world.add(g); const api = build(g); g.position.z = big > 1 ? .4 : .15; g.scale.setScalar(.001); if (old) { await tween(220, t => old.scale.setScalar(Math.max(.001, 1 - t))); world.remove(old); free(old); } await tween(420, t => g.scale.setScalar(big * Math.max(.001, t < .7 ? t / .7 * 1.08 : 1.08 - (t - .7) / .3 * .08))); g.scale.setScalar(big); paint(); return api; },
    fly: (o, to, ms = 520, hop = .8) => { const a = o.position.clone(), b = v3(...to); return tween(ms, t => { o.position.lerpVectors(a, b, ease(t)); o.position.y += Math.sin(t * Math.PI) * hop; }); },
    destroy() { dead = true; ro.disconnect(); free(scene); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); }
  };
}
