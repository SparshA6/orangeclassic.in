// The opening: a basket of oranges on a table, the evening view from the terrace behind it. Scrolling rolls one orange across the table, nothing more.
import * as THREE from 'three';
import {makeOrange, makeShadow, lump} from './orange.js';
import {beadsOn} from './dew.js';
import {makeMarket} from './market.js';

const story = document.querySelector('.story'), stage = story.querySelector('.stage'), canvas = stage.querySelector('canvas'), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, few = innerWidth < 800;
const clamp = t => Math.min(1, Math.max(0, t));

let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'}); }
catch { root.classList.add('no3d'); }
if (renderer) start();

function start() {
  if (calm) root.classList.add('still');
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .5, 420), C = new THREE.Vector3(1.55, 1.1, -2.3);
  const orange = makeOrange(renderer), R = orange.R; orange.top.children.forEach((m, i) => m.visible = i === 2); orange.rotation.order = 'ZYX';   // it rolls, so only the little star is left of its stalk
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const wet = Array.from({length: few ? 70 : 110}, () => { const a = rnd() * 2 * Math.PI, t = Math.acos(1 - 2 * (.05 + rnd() * .9)) / Math.PI, n = new THREE.Vector3(Math.sin(t * Math.PI) * Math.cos(a), -Math.cos(t * Math.PI), Math.sin(t * Math.PI) * Math.sin(a)); return {n, p: n.clone().multiplyScalar(R * lump(a, t)), r: .05 + rnd() ** 3 * .26, seed: rnd()}; });
  const shade = makeShadow(); orange.add(beadsOn(wet, few)); scene.add(orange, shade);
  const market = makeMarket(orange, C, few, () => dirty = true), T = market.floor, B = market.basket, LANE = B.z + 20; scene.add(market.group);   // LANE: how far in front of the basket it rolls
  const title = stage.querySelector('.title'), hello = stage.querySelector('.hello');
  let W = 1, H = 1, q = 1, slow = 0, gap = [0, 1], x0 = 0, x1 = 1, shown = 0, dirty = true, seen = true, last = 0, tick = 0, mx = 0, my = 0, lx = 0, ly = 0;

  // the picture: basket beside the words on a wide screen, under them on a tall one
  function aim(px, py) {
    const tall = W < H, free = Math.max(120, gap[1] - gap[0]), share = W > 600 ? .5 : .57, D = tall ? Math.max(31 / (.728 * W / H), 30 * H / (.728 * share * free)) : Math.max(100, 104 / (.728 * W / H)), unit = .728 * D / H, a = 1.42 + px * .16, e = .1 + py * .06;
    const look = new THREE.Vector3(B.x + (tall ? .07 : -.09) * W * unit, T + (tall ? 10.2 + (gap[1] - share * free / 2 - H * .54) * unit : 9 + .205 * H * unit), B.z);
    cam.position.set(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)).multiplyScalar(D).add(look); cam.lookAt(look); cam.updateMatrixWorld();
  }
  const v = new THREE.Vector3(), at = screen => { let a = -90, b = 90; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; v.set(m, T + R, LANE).project(cam); if (v.x < screen) a = m; else b = m; } return a; };   // the spot on its lane that is seen at this place across the screen
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; gap = [title.offsetTop + title.offsetHeight, hello.offsetTop];
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.75) * q); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    aim(0, 0); market.view.level(cam.position.y - (W < H ? -12 : 27 + 34 * Math.max(0, W / H - 1.62)), W / H); market.reach(W < H);   // the horizon stands near eye level, a little lower so the name has only sky and hills behind it
    [x0, x1] = W < H ? [at(-.62), at(.62)] : [at(-.14), at(.78)]; dirty = true;
  }
  queueMicrotask(() => { size(); new ResizeObserver(size).observe(stage); document.fonts?.ready.then(size); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = true; }).observe(stage);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, {passive: true});

  function draw(now) {
    const x = x0 + (x1 - x0) * shown;
    orange.position.set(x, T + R * .985, LANE); orange.rotation.set(.25, .5, (x0 - x) / R);   // it turns exactly as far as it travels
    shade.position.set(x + 1.1, T + .04, LANE - .4); shade.scale.set(R * 3.7, R * 3.1, 1);
    market.view.clock.value = now / 1000 % 3600; aim(lx, ly); renderer.render(scene, cam);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!seen || document.hidden) { last = now; return; }
    const raw = now - last, dt = Math.min(.05, raw / 1000 || .016); last = now;
    const r = story.getBoundingClientRect(), goal = calm ? 0 : clamp(-r.top / Math.max(1, r.height - stage.clientHeight)), d = goal - shown, k = 1 - Math.exp(-dt * 9), moving = Math.abs(d) > 2e-4;
    if (moving) { shown += d * k; dirty = true; }
    if (!calm && Math.abs(mx - lx) + Math.abs(my - ly) > 1e-3) { lx += (mx - lx) * k * .5; ly += (my - ly) * k * .5; dirty = true; }
    if (moving) { slow = slow * .9 + Math.min(100, raw) * .1; if (slow > 27 && q > .55) { q *= .8; slow = 16; size(); } }   // slow phone: draw fewer pixels
    if (!dirty && (calm || (tick = !tick))) return;   // at rest the river needs only every second frame
    dirty = false; draw(now);
  }
  requestAnimationFrame(frame);
  window.__home = {at: p => { shown = p; draw(0); }, x: () => [x0, x1], quality: () => q};
}
