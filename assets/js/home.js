// Home page: the orange peels open, room 101 is inside, the camera flies through it.
import * as THREE from 'three';
import {makeOrange, makeShadow, makeSpray} from './orange.js';
import {makeDew} from './dew.js';
import {makeMarket} from './market.js';

const story = document.querySelector('.story'), stage = story.querySelector('.stage'), canvas = stage.querySelector('canvas'), pill = stage.querySelector('.pill');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, thrifty = navigator.connection?.saveData;
const clamp = t => Math.min(1, Math.max(0, t)), part = (p, a, b) => clamp((p - a) / (b - a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'}); }
catch { document.documentElement.classList.add('no3d'); }
if (renderer) start();

function start() {
  renderer.setClearColor(0, 0); renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .05, 420);
  const orange = makeOrange(renderer), C = new THREE.Vector3(1.55, 1.1, -2.3);
  orange.position.copy(C); scene.add(orange);
  const dew = makeDew(orange, innerWidth < 800); orange.add(dew); scene.add(dew.air);
  const spray = makeSpray(orange.skin.envMap, innerWidth < 800), shade = makeShadow(); spray.position.copy(C); scene.add(spray, shade);
  const market = makeMarket(orange, C, innerWidth < 800, () => dirty = true), T = market.floor, seat = market.seat, INTRO = .17; scene.add(market.group);   // INTRO: the scroll before 0, where the orange leaves the basket
  const flash = stage.querySelector('.flash'), END = .84, R2 = orange.R * 1.0;   // up to END: peel, flight, balcony. After it: back out, and the peel closes.

  // the orange as a toy: it drops in, wobbles, and can be spun and squeezed
  let born = 0, landed = calm, sq = 0, sv = 0, spin = 0, sp = 0, grab = null;
  stage.addEventListener('pointerdown', e => { if (shown > .06 || e.target.closest('a')) return; grab = [e.clientX, e.clientX]; if (!calm) { sv -= 1.3; dew.kick(.6); } });
  addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab[0]; grab[0] = e.clientX; spin += d * .009; sp = d * .009 * 60; dirty = true; });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => grab = null);
  function toy(now, dt) {
    born ||= now; const t = (now - born) / 1000, hop = (a, d, h) => t > a && t < a + d ? h * 4 * ((t - a) / d) * (1 - (t - a) / d) : 0;
    let y = 0;   // falls, lands with its weight, two short hops
    if (t < 1.3 && !calm) { if (t < .6) y = 19 * (1 - (t / .6) ** 2); else { if (!landed) { landed = true; sv = -1.5; sp += 1.1; dew.kick(1); stage.classList.add('hit'); } y = hop(.6, .34, .85) + hop(.94, .17, .2); } }
    for (let i = 0; i < 3; i++) { const h = dt / 3; sv += (-520 * sq - 17 * sv) * h; sq += sv * h; }
    sq = Math.max(-.07, Math.min(.05, sq)); if (!grab) { spin += sp * dt; sp *= Math.exp(-dt * 1.6); }
    return y;
  }
  if (calm || thrifty) document.documentElement.classList.add('still');

  const title = stage.querySelector('.title'), hello = stage.querySelector('.hello'); let room4 = [0, 1];   // the gap between the name and the text
  let warm = [], q = 1, slow = 0, W = 1, H = 1, room = null, cuts = [], shown = -INTRO, dirty = true, seen = true;
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight; room4 = [title.offsetTop + title.offsetHeight, hello.offsetTop];
    if (room) room.size();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.75) * q); renderer.setSize(W, H, false); cam.aspect = W / H; placeView(); dirty = true;
  };
  queueMicrotask(() => { size(); new ResizeObserver(size).observe(stage); document.fonts?.ready.then(size); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = true; }).observe(stage);

  // pointer: the orange leans towards it
  let mx = 0, my = 0, lx = 0, ly = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, {passive: true});

  // ---- the way through the room: time, position, look-at (room coordinates in metres)
  const V = (x, y, z) => new THREE.Vector3(x, z, -y);
  const way = [
    [.42, [.80, .42, 1.48], [1.75, 3.4, 1.0]], [.52, [.66, 1.35, 1.46], [2.7, 2.5, .72]], [.61, [.62, 2.75, 1.45], [2.75, 1.75, .62]],
    [.70, [.62, 2.2, 1.48], [.2, -.2, 1.25]], [.77, [.5, 2.0, 1.5], [-3, 1.9, 1.35]], [.86, [-.40, 2.02, 1.52], [-4, 2.3, 1.35]], [.94, [-.42, 3.0, 1.52], [-1.5, .4, .95]], [1, [-.42, 3.3, 1.55], [-1.2, .3, .9]]
  ].map(([t, p, q]) => { const d = V(...q).sub(V(...p)); return [t, ...V(...p).toArray(), Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; });
  for (let i = 1; i < way.length; i++) while (Math.abs(way[i][4] - way[i - 1][4]) > Math.PI) way[i][4] += way[i][4] < way[i - 1][4] ? 2 * Math.PI : -2 * Math.PI;
  const slope = way.map((k, i) => k.map((v, j) => { const a = way[i - 1], b = way[i + 1]; return a && b ? (b[j] - a[j]) / (b[0] - a[0]) : 0; }));
  const along = p => {
    let i = 0; while (i < way.length - 2 && p > way[i + 1][0]) i++;
    const a = way[i], b = way[i + 1], h = b[0] - a[0], t = clamp((p - a[0]) / h), t2 = t * t, t3 = t2 * t;
    return a.map((v, j) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * slope[i][j] + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * h * slope[i + 1][j]);
  };
  const dir = (yaw, pitch) => new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

  // out of the basket: up in an arc, a bounce on the table, then it rolls to its place. i: 0 in the basket, 1 in place.
  function hop(i) {
    const u = Math.min(1, i / .5), v = clamp((i - .5) / .5), z1 = C.z - 13, out = 1 - (1 - v) ** 2, rest = T + orange.R;
    return {x: mix(seat.x, C.x, ease(clamp(i * 1.2))), y: mix(seat.y, rest, u) + 34 * u * (1 - u) + Math.abs(Math.sin(v * Math.PI * 1.6)) * 2.6 * (1 - v) ** 2, z: v ? mix(z1, C.z, out) : mix(seat.z, z1, u), roll: v ? -(1 - out) * 13 / orange.R : -13 / orange.R - (1 - u) * (2 * Math.PI - 13 / orange.R)};
  }
  // the opening picture: basket beside the words on a wide screen, under them on a tall one, the view from the terrace behind it
  function hero(px, py) {
    const tall = W < H, gap = Math.max(120, room4[1] - room4[0]), share = W > 600 ? .5 : .57, D3 = tall ? Math.max(31 / (.728 * W / H), 25.5 * H / (.728 * share * gap)) : Math.max(80, 90 / (.728 * W / H)), unit = .728 * D3 / H, a3 = 1.42 + px * .16, e3 = .1 + py * .06;
    const L = new THREE.Vector3(market.basket.x + (tall ? .07 * W * unit : -.09 * W * unit), T + (tall ? 10.2 + (room4[1] - share * gap / 2 - H / 2) * unit : 9 + .29 * H * unit), market.basket.z);
    return [new THREE.Vector3(Math.cos(e3) * Math.cos(a3), Math.sin(e3), Math.cos(e3) * Math.sin(a3)).multiplyScalar(D3).add(L), L];
  }
  const placeView = () => { market.view.level(hero(0, 0)[0].y - (W < H ? -12 : 27 + 34 * Math.max(0, W / H - 1.62)), W / H); market.reach(W < H); };   // the horizon stands near eye level, a little lower so the name has only sky and hills behind it
  const free = {ov: true, p: new THREE.Vector3(), t: new THREE.Vector3()};
  function shoot(P, now, fall = 0, dt = 0) {
    const p = Math.min(1, P / END), r = clamp((P - END) / (1 - END)), back = ease(part(r, 0, .48)), shut = part(r, .34, .72), gone = part(r, .74, 1), i = r ? 1 - gone : part(P, -INTRO, 0), away = ease(clamp(1 - i * 1.15));
    const tall = W < H, far = Math.max(21.5, (tall ? 12.6 : 11.8) / (.728 * W / H)), near = Math.max(tall ? 12.5 : 13.5, 7.6 / (.728 * W / H));
    const o = ease(part(p, .05, .33)), dive = ease(part(p, .33, .42)), out = part(p, .3, .4);
    const a = 1.35 + o * 1.1 + lx * .5 * (1 - dive), e = mix(.16, .92, o) + ly * .25 * (1 - dive), D = mix(far, near, o);
    const widen = (pos, look) => { if (away) { const [p3, l3] = hero(lx, ly); look.lerp(l3, away); pos.lerp(p3, away); } };
    const orbit = new THREE.Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)).multiplyScalar(D).add(C);
    const bend = r ? 1 - shut : part(p, .05, .29); orange.visible = market.group.visible = r ? back > .3 : p < .41; dew.air.visible = orange.visible && !r;
    spray.fly(r ? 0 : part(p, .05, .33)); spray.rotation.y = orange.rotation.y;
    orange.rotation.y = (calm ? .4 : now * .00016) + Math.max(0, p) * 4 + spin + shut * 3;
    const lift = r ? shut : 1 - o, size = mix(.86, 1, r ? shut : 1 - o); const at = hop(i); orange.position.set(at.x, i < 1 ? at.y + fall : T + orange.R * size * (1 + sq), at.z); orange.rotation.x = at.roll; orange.scale.set(size * (1 - sq * .5), size * (1 + sq), size * (1 - sq * .5));
    if (orange.visible || !dt) { const moved = orange.open(bend, dt, r > 0); if (dt) dew.step(dt, T + .06, moved); else dew.follow(); }
    const high = Math.max(0, orange.position.y - T - orange.R * size), near2 = 1 / (1 + high * .35), spread = orange.scale.x * R2 * mix(1.45, 4.2, o); shade.visible = orange.visible; shade.position.set(orange.position.x + .9 + high * .2, T + .04, orange.position.z - .3); shade.scale.set(spread * (1 + high * .06), spread * (1 + high * .06), 1); shade.material.opacity = near2 * near2 * (1 - o * .55) * part(i, .3, .5);
    market.view.clock.value = now / 1000 % 3600;
    if (room) room.root.visible = r ? shut < .42 : p > .055;
    if (p < .42 || !room) {
      const k = along(.42), inP = new THREE.Vector3(k[1], k[2], k[3]), inT = inP.clone().addScaledVector(dir(k[4], k[5]), 3);
      free.p.lerpVectors(orbit, inP, dive); free.t.lerpVectors(C, inT, dive); free.t.y -= (1 - dive) * mix(tall ? 1.5 : 1.1, .6, o);
      cam.fov = mix(40, tall ? 78 : 64, dive); widen(free.p, free.t);
    } else { const k = along(p); free.p.set(k[1], k[2], k[3]); free.t.copy(free.p).add(dir(k[4] - lx * .22, k[5] - ly * .12)); cam.fov = tall ? 78 : 64; }
    if (r && room) {   // out over the railing, up, and look back
      const e2 = mix(.92, .2, ease(shut)), D2 = mix(near, far, ease(shut)), a2 = 2.45 - shut * 1.1, home = new THREE.Vector3(Math.cos(e2) * Math.cos(a2), Math.sin(e2), Math.cos(e2) * Math.sin(a2)).multiplyScalar(D2).add(C);
      free.t.sub(free.p).multiplyScalar(3).add(free.p).lerp(C, ease(part(r, 0, .3))); free.p.lerp(home, back); cam.fov = mix(cam.fov, 40, back); widen(free.p, free.t);
    }
    free.ov = free.p.y > 2.3; flash.style.opacity = r ? Math.max(0, 1 - Math.abs(free.p.y - 2.3) / 1.1) : 0; free.lite = free.ov || q < 1; if (room) room.CUT.forEach((c, i) => c.constant = free.ov ? cuts[i] : 1e3); cam.aspect = W / H; cam.updateProjectionMatrix();
    if (room) room.draw(); else { cam.position.copy(free.p); cam.lookAt(free.t); renderer.render(scene, cam); }
  }

  const words = [...stage.querySelectorAll('[data-at]')].map(el => [el, ...el.dataset.at.split(' ').map(Number)]);
  function say(p) {
    const t = part(shown, -INTRO * .92, -INTRO * .4);
    title.style.transform = `translate3d(0,${-t * 30}vh,0) scale(${1 + t * .25})`; title.style.opacity = 1 - t; stage.style.setProperty('--veil', 1 - t);
    hello.style.opacity = 1 - t * 1.6; hello.style.transform = `translate3d(0,${t * 60}px,0)`; hello.inert = t > .5;
    for (const [el, a, b] of words) el.classList.toggle('on', p >= a && p < b);
  }

  let last = 0, play = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!seen || document.hidden) { last = now; return; }
    const before = last, dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let moving = false;
    const r = story.getBoundingClientRect(), still = document.documentElement.classList.contains('still');
    let goal = still ? -INTRO : -INTRO + (1 + INTRO) * clamp(-r.top / Math.max(1, r.height - stage.clientHeight));
    if (!room && !still) { pill.classList.toggle('on', goal > -.02); goal = Math.min(goal, .035); } else pill.classList.remove('on');
    const k = 1 - Math.exp(-dt * 7), d = goal - shown; if (Math.abs(d) > 1e-5) { shown += d * k; dirty = moving = true; }
    const px = calm ? 0 : mx, py = calm ? 0 : my; if (Math.abs(px - lx) + Math.abs(py - ly) > 1e-3) { lx += (px - lx) * k * .6; ly += (py - ly) * k * .6; dirty = true; }
    if (shown < .41 && !calm) dirty = true;
    // slow phone: draw fewer pixels and skip the floor reflection
    if (room && moving) { slow = slow * .9 + Math.min(100, now - before) * .1; if (slow > 27 && q > .55) { q = q > .9 ? .8 : q * .8; slow = 16; size(); } }
    const fall = toy(now, dt); if (shown < .41 || orange.busy) dirty = dirty || !calm; if (Math.abs(sq) + Math.abs(sv) > .002 || fall) dirty = true;
    // draw the coming scenes once, unseen, while the orange waits: the first real look at them is then smooth
    if (warm.length && landed && !moving) { const all = warm.length > 7 ? [] : null; if (all) room.root.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; all.push(o); } }); shoot(warm.shift(), now); all?.forEach(o => o.frustumCulled = true); orange.open(0); dew.follow(); dirty = true; }
    if (!dirty) return; dirty = false; shoot(shown, now, fall, calm || still ? 0 : dt); say(shown / END);
  }
  requestAnimationFrame(frame);
  window.__home = {spot: () => { const a = orange.position.clone().project(cam), k = renderer.domElement, r = orange.scale.x * orange.R * .955 / (cam.position.distanceTo(orange.position) * Math.tan(cam.fov * Math.PI / 360)) * k.height / 2; return [(a.x + 1) / 2 * k.width, (1 - a.y) / 2 * k.height, r]; }, at: p => { shown = p; landed = true; shoot(p, 0); say(p / END); }, play: (p, sec) => { const a = shown, n = Math.round(sec * 60); landed = true; for (let i = 1; i <= n; i++) { shown = a + (p - a) * i / n; shoot(shown, (play += 1 / 60) * 1000, 0, 1 / 60); } say(shown / END); return dew.stats(); }, kick: h => dew.kick(h), ready: () => !!room, quality: () => q};

  if (calm || thrifty) return;
  const load = async () => {
    try {
      const {mount} = await import('../rooms/101/room.js');
      const m = await mount(story, {renderer, scene, camera: cam, free}); m.root.visible = false; cuts = m.CUT.map(c => c.constant); m.root.traverse(o => { if (o.isMesh) o.material.clippingPlanes = m.CUT; }); room = m; warm = [.13, .5, -.08, .12, .3, .4, .5, .56, .74, .9];
    } catch (e) { console.error(e); document.documentElement.classList.add('still'); }
  };
  if (document.readyState === 'complete') load(); else addEventListener('load', load, {once: true});
}
