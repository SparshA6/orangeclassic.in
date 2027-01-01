// The orange: eight peel segments that bend open along their length, with skin, pith and leaf painted in code.
import * as THREE from 'three';

export const R = 4.9;
const N = 8, ROWS = 76, COLS = 14, THICK = .24;
const ease = t => t * t * (3 - 2 * t), clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), mix = (a, b, t) => a + (b - a) * t;

// ---- smooth noise that repeats every `per` cells
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
export const noise = (x, y, px, py, s) => { const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi), m = (a, n) => ((a % n) + n) % n, h = (a, b) => hash(m(a, px), m(b, py), s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
export const cloud = (u, v, a, b, s) => noise(u * a, v * b, a, b, s) * .55 + noise(u * a * 2, v * b * 2, a * 2, b * 2, s + 1) * .3 + noise(u * a * 4, v * b * 4, a * 4, b * 4, s + 2) * .15;

// The painted surfaces are saved as pictures in assets/tex, because painting them takes a phone over a second. ?paint in the address paints them again (then save them: see README).
const NAMES = ['pores', 'skin', 'pith', 'leaf', 'wood', 'straw'], again = new URLSearchParams(location.search).has('paint'), saved = {};
if (!again) await Promise.all(NAMES.map(async n => { try { const i = new Image(); i.src = `/assets/tex/${n}.webp`; await i.decode(); saved[n] = i; } catch { /* painted below instead */ } }));
export function paint(w, h, fn, {srgb = true, repeat = true, name = ''} = {}) {
  if (saved[name]) { const t = new THREE.Texture(saved[name]); t.needsUpdate = true; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); if (again && name) (window.__tex ||= {})[name] = c;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = fn(x / w, y / h); d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

// skin: evenly spread oil dimples of different size and depth, over a faint grain
function pores() {
  if (saved.pores) return paint(0, 0, null, {srgb: false, name: 'pores'});
  const S = 1024, G = 34, H = new Float32Array(S * S).fill(1); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) for (let k = 0; k < (rnd() < .35 ? 2 : 1); k++) {
    const cx = (i + .5 + (rnd() - .5) * .95) * S / G, cy = (j + .5 + (rnd() - .5) * .95) * S / G, rx = (k ? 7 : 15) + rnd() * (k ? 6 : 9), ry = rx * (.8 + rnd() * .4), deep = (k ? .12 : .3) + rnd() * .3, m = Math.ceil(Math.max(rx, ry));
    for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const d = (x / rx) ** 2 + (y / ry) ** 2; if (d < 1) { const q = ((Math.round(cy + y) + S) % S) * S + (Math.round(cx + x) + S) % S; H[q] *= 1 - deep * (1 - d) ** 3; } }
  }
  return paint(S, S, (u, v) => { const h = (H[Math.floor(v * S) * S + Math.floor(u * S)] * .86 + noise(u * 60, v * 60, 60, 60, 11) * .1 + noise(u * 240, v * 240, 240, 240, 12) * .04) * 255; return [h, h, h]; }, {srgb: false, name: 'pores'});
}
// colour over the whole fruit: u goes round, v from the bottom (0) to the stem (1)
const skinColour = () => paint(1024, 512, (u, y) => {
  const v = 1 - y, a = cloud(u, v, 4, 3, 3), b = cloud(u, v, 30, 20, 9), fine = noise(u * 260, v * 150, 260, 150, 21), top = clamp((v - .945) / .055) * (.5 + b * .6), low = clamp((.045 - v) / .045);
  const deep = clamp((a - .25) * 1.5), m = (b - .5) * 10 + (fine - .5) * 9; let r = mix(255, 249, deep) + m * .3, g = mix(124, 104, deep) + m, l = mix(6, 1, deep);
  const fleck = clamp((noise(u * 120, v * 80, 120, 80, 40) - .93) * 14) * .3; r = mix(r, 196, fleck); g = mix(g, 118, fleck); l = mix(l, 40, fleck);
  r = mix(r, 160, top * .7); g = mix(g, 142, top * .7); l = mix(l, 24, top * .7); g = mix(g, 84, low * .5);
  return [clamp(r, 0, 255), clamp(g, 0, 255), clamp(l, 0, 255)];
}, {name: 'skin'});
// pith: cream, with fibres that run up from the bottom
const pith = () => paint(512, 512, (u, y) => {
  const v = 1 - y, warp = cloud(u, v, 5, 7, 60) * .3, f = noise((u + warp) * 22, v * 6, 22, 6, 61), sponge = noise(u * 120, v * 150, 120, 150, 62), soft = cloud(u, v, 9, 14, 70), vein = clamp((noise((u + warp * 1.4) * 9, v * 3, 9, 3, 66) - .7) * 3.4), k = 1 - Math.pow(1 - clamp(v * 7), 2) * .2;
  const s = (.93 + f * .022 + (sponge - .5) * .05 + (soft - .5) * .13) * k; return [255 * s, mix(243, 231, vein) * s * (.985 + soft * .02), mix(218, 176, vein) * s * (.95 + soft * .08)];
}, {name: 'pith'});
const leafSkin = () => paint(256, 128, (u, y) => {
  const v = Math.abs(y - .5) * 2, rib = Math.exp(-v * v * 900), side = Math.pow(Math.abs(Math.sin((u * 9 - v * 1.7) * Math.PI)), 26) * clamp(1 - v * .7), n = cloud(u, y, 8, 5, 80), s = .78 + n * .42;
  return [mix(38, 142, rib * .8 + side * .22) * s, mix(92, 172, rib * .7 + side * .24) * s, mix(20, 74, rib * .6 + side * .16) * s];
}, {repeat: false, name: 'leaf'});

// a photo studio: soft window high on the left, thin strip on the right, yellow floor that bounces up
function studio(renderer) {
  const s = new THREE.Scene(), add = (g, c, k, p, look) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...p); if (look) m.lookAt(0, 0, 0); s.add(m); };
  const dome = new THREE.SphereGeometry(30, 32, 24), col = [], q = dome.attributes.position, hi = new THREE.Color(0xfff3df).multiplyScalar(.62), mid = new THREE.Color(0xffc862).multiplyScalar(.6), lo = new THREE.Color(0xf0960f).multiplyScalar(.62), c = new THREE.Color();
  for (let i = 0; i < q.count; i++) { const y = q.getY(i) / 30; c.copy(mid).lerp(y > 0 ? hi : lo, Math.pow(Math.abs(y), .7)); col.push(c.r, c.g, c.b); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); s.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  add(new THREE.PlaneGeometry(13, 10), 0xfff4e2, 7.5, [-9, 13, 11], true); add(new THREE.PlaneGeometry(3, 15), 0xffe6c4, 3.2, [17, 5, 3], true); add(new THREE.PlaneGeometry(12, 4), 0xffffff, 2.6, [3, 9, -16], true);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .015).texture; pm.dispose(); return t;
}

// torn edge between two segments: both neighbours use the same line, so the closed fruit has no gaps
const tear = (i, t) => { const k = (i % N + N) % N; return (noise(t * 5, 3, 64, 64, 100 + k) - .5) * .3 + (noise(t * 19, 3, 64, 64, 120 + k) - .5) * .055 + (noise(t * 55, 3, 128, 64, 140 + k) - .5) * .016; };
export const lump = (a, t) => 1 + (noise(a / 6.2832 * 5, t * 4, 5, 64, 200) - .5) * .034 - Math.exp(-(((t - 1) * 26) ** 2)) * .045 - Math.exp(-((t * 30) ** 2)) * .02;

function segment(index, outer, inner) {
  const per = (ROWS + 1) * (COLS + 1), pos = new Float32Array(per * 6), uv = new Float32Array(per * 4), a = [], b = [], id = (r, c, s) => s * per + r * (COLS + 1) + c, f = new Float32Array(per), bulge = new Float32Array(per);
  for (let r = 0; r <= ROWS; r++) { const t = r / ROWS; for (let c = 0; c <= COLS; c++) {
    const w = c / COLS, i = id(r, c, 0), L = -.5 + tear(index, t), Rr = .5 + tear(index + 1, t); f[i] = mix(L, Rr, w) * 2 * Math.PI / N;
    const round = index * 2 * Math.PI / N + f[i]; bulge[i] = lump(((round % 6.2832) + 6.2832) % 6.2832, t); uv.set([round / 6.2832, t], i * 2); uv.set([w, t], id(r, c, 1) * 2);
  } }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) { a.push(id(r, c, 0), id(r + 1, c, 0), id(r, c + 1, 0), id(r + 1, c, 0), id(r + 1, c + 1, 0), id(r, c + 1, 0)); b.push(id(r, c, 1), id(r, c + 1, 1), id(r + 1, c, 1), id(r + 1, c, 1), id(r, c + 1, 1), id(r + 1, c + 1, 1)); }
  }
  // the cut edge has its own points, so it stays sharp and pith-coloured
  const rim = [], rp = new Float32Array((ROWS + 1) * 4 * 3), ruv = new Float32Array((ROWS + 1) * 4 * 2);
  for (let e = 0; e < 2; e++) for (let r = 0; r <= ROWS; r++) { const k = (e * (ROWS + 1) + r) * 2; ruv.set([.1, r / ROWS, .9, r / ROWS], k * 2); if (r < ROWS) e ? rim.push(k, k + 2, k + 1, k + 2, k + 3, k + 1) : rim.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
  const g = new THREE.BufferGeometry(), nor = new Float32Array(per * 6), dyn = (x, n) => new THREE.BufferAttribute(x, n).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', dyn(pos, 3)); g.setAttribute('normal', dyn(nor, 3)); const tint = new Float32Array(per * 6).fill(1); g.setAttribute('color', dyn(tint, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex([...a, ...b]); g.addGroup(0, a.length, 0); g.addGroup(a.length, b.length, 1);
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', dyn(rp, 3)); eg.setAttribute('uv', new THREE.BufferAttribute(ruv, 2)); eg.setIndex(rim);
  const m = new THREE.Mesh(g, [outer, inner]), edge = new THREE.Mesh(eg, inner); m.add(edge); m.frustumCulled = edge.frustumCulled = false;
  // ---- the strip as a bending beam with weight. Below the tear it sits on the ball; above it each joint has stiffness, inertia and damping, gravity pulls, the floor and the ball hold it up.
  const own = noise(index * 3.7, 1.5, 64, 64, 300), own2 = noise(index * 5.3, 4.5, 64, 64, 301), LEN = Math.PI * R, ds = LEN / ROWS, K = 1 / R, J = ROWS + 1, FLOOR = -R + .02;
  const X = new Float64Array(J), Y = new Float64Array(J), TH = new Float64Array(J), kap = new Float64Array(J).fill(K), vel = new Float64Array(J), rest = new Float64Array(J), wide = Float64Array.from({length: J}, (_, r) => R * Math.sin(r / ROWS * Math.PI)); let front = LEN, sway = 0, swayV = 0, twist = 0;
  const lay = () => {
    let th = 0, x = 0, y = -R; X[0] = 0; Y[0] = -R; TH[0] = 0;
    for (let i = 1; i < J; i++) { th += kap[i] * ds; TH[i] = th; }
    const f = Math.min(J - 1, Math.floor(front / ds) + 1);
    for (let i = 1; i < J; i++) {
      const loose = i > f; let h = (TH[i - 1] + TH[i]) / 2, nx = x + Math.cos(h) * ds, ny = y + Math.sin(h) * ds; rest[i] *= .8;
      if (loose) {
        const D = Math.hypot(nx, ny), off = i * ds - front; if (D < R + .16 * Math.min(1, off) && ny < Y[f] + .3) { const k = (R + .16 * Math.min(1, off)) / (D || 1); nx *= k; ny *= k; }
        if (ny < FLOOR) { ny = FLOOR; rest[i] += .2; }
        const l = Math.hypot(nx - x, ny - y) || 1; nx = x + (nx - x) / l * ds; ny = y + (ny - y) / l * ds;
      }
      x = nx; y = ny; X[i] = x; Y[i] = y;
    }
    for (let k = 0; k < 2; k++) for (let i = f + 1; i < J - 1; i++) { X[i] = (X[i - 1] + 2 * X[i] + X[i + 1]) / 4; Y[i] = (Y[i - 1] + 2 * Y[i] + Y[i + 1]) / 4; }
    for (let i = f; i < J; i++) { const a = Math.max(0, i - 1), b = Math.min(J - 1, i + 1); let t = Math.atan2(Y[b] - Y[a], X[b] - X[a]); while (t - TH[i - 1] > Math.PI) t -= 2 * Math.PI; while (t - TH[i - 1] < -Math.PI) t += 2 * Math.PI; TH[i] = i === f ? (TH[i] + t) / 2 : t; }
  };
  m.reset = () => { front = LEN; kap.fill(K); vel.fill(0); rest.fill(0); sway = swayV = twist = 0; lay(); };
  // open: how far the tear should be (0 to 1); spin: how fast the fruit's turning changes. Returns true while anything still moves.
  m.step = (open, h, spin = 0, shut = false) => {
    const goal = LEN * (1 - open * .985), gap = goal - front, jerk = shut ? 1 : .22 + 1.7 * noise(front * 1.7, 2.5, 64, 64, 310 + index) ** 1.5;   // tears in jerks: holds, then gives
    front += Math.sign(gap) * Math.min(Math.abs(gap), (Math.abs(gap) * (shut ? 13 : 8) * jerk + .15) * h);
    const f = Math.floor(front / ds) + 1; let mass = 0, mx = 0, busy = Math.abs(gap) > .01;
    for (let i = J - 1; i > 0; i--) {
      if (i <= f) { kap[i] = K; vel[i] = 0; continue; }
      const w = (wide[i] + .12) * (1 - Math.min(.94, rest[i])); mass += w; mx += w * X[i];
      const off = i * ds - front, out = LEN - i * ds, moment = Math.max(-2, (mx - X[i - 1] * mass) * ds), stiff = wide[i] + .55, sag = shut ? 0 : 1.15 * Math.tanh(.034 * moment / stiff / 1.15);
      const pull = off < 1.5 ? (1 - Math.cos(off / 1.5 * 2 * Math.PI)) / 1.5 * (.95 + own * .4) * (front / R) * clamp((LEN - front) / 1.4) : 0;   // the hand that peels bends it back right at the tear
      const goalK = shut ? K * (1 - .74 * open * clamp(off / 3)) : mix(K, K * (.18 + own2 * .42), clamp(off / 3)) - sag - pull, om = shut ? 9 : 30 / (1 + .42 * out), z = shut ? .9 : .3;
      vel[i] = (vel[i] + h * om * om * (goalK - kap[i])) / (1 + 2 * z * om * h); kap[i] += vel[i] * h; if (Math.abs(vel[i]) > .004) busy = true;
    }
    swayV += (-30 * sway - 2.6 * swayV - spin * .5) * h; sway += swayV * h; sway = Math.max(-1.2, Math.min(1.2, sway)); twist = sway * .5 + (own2 - .5) * 1.1 * (shut ? open : 1); if (Math.abs(swayV) > .004) busy = true;
    lay(); return busy;
  };
  m.front = () => front / LEN;
  m.shape = () => {
    const any = front < LEN - .001;
    for (let r = 0; r <= ROWS; r++) {
      const s = r * ds, off = s - front, free = clamp(off / 1.4), th = TH[r], w = wide[r], st = Math.sin(th), ct = Math.cos(th), thick = THICK * (.35 + .65 * Math.min(1, w / R * 2.4)), dx = mix(1, st, free), dy = mix(0, -ct, free), dry = 1 + free * (.55 - own * .75);
      const lean = off > 0 ? twist * clamp(off / 7) ** 1.5 : 0, cl = Math.cos(lean), sl = Math.sin(lean), aside = off > 0 ? sway * off * off * .018 : 0, bent = off > 0 ? clamp((K - (r ? (TH[r] - TH[r - 1]) / ds : K) - .25) * .9) : 0;
      for (let c = 0; c <= COLS; c++) {
        const o = r * (COLS + 1) + c, q = f[o], cf = Math.cos(q), sf = Math.sin(q); let nx = st * cf, ny = -ct, nz = mix(Math.abs(st), dry, free) * sf; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        const up = (bulge[o] - 1) * R, bow = w * (cf - 1) * dry, i = o * 3, j = (per + o) * 3; let ox = bow * dx + nx * up, oy = bow * dy + ny * up, oz = w * sf + nz * up;
        if (lean) { let a = ox * st - oy * ct, b = ox * ct + oy * st, k = a * cl + oz * sl; oz = oz * cl - a * sl; ox = k * st + b * ct; oy = b * st - k * ct; a = nx * st - ny * ct; b = nx * ct + ny * st; k = a * cl + nz * sl; nz = nz * cl - a * sl; nx = k * st + b * ct; ny = b * st - k * ct; }
        pos[i] = X[r] + ox; pos[i + 1] = Math.max(Y[r] + oy, off > 0 ? -R - .05 : -99); pos[i + 2] = oz + aside; nor[i] = nx; nor[i + 1] = ny; nor[i + 2] = nz; nor[j] = -nx; nor[j + 1] = -ny; nor[j + 2] = -nz;
        pos[j] = pos[i] - nx * thick; pos[j + 1] = pos[i + 1] - ny * thick; pos[j + 2] = pos[i + 2] - nz * thick; tint[i] = 1 + bent * .05; tint[i + 1] = 1 + bent * .5; tint[i + 2] = 1 + bent * 5;   // skin pales where it is bent hard
      }
      for (let e = 0; e < 2; e++) { const o = r * (COLS + 1) + (e ? COLS : 0), z = (e * (ROWS + 1) + r) * 6; for (let d = 0; d < 3; d++) { rp[z + d] = pos[o * 3 + d]; rp[z + 3 + d] = pos[(per + o) * 3 + d]; } }
    }
    for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true; eg.attributes.position.needsUpdate = true; edge.visible = any; if (any) eg.computeVertexNormals();
    return [X[ROWS], Y[ROWS], TH[ROWS]];
  };
  // where a point (t from base to stem, w across) of this strip is now
  m.sample = (t, w, P, n, d) => {
    const fr = t * ROWS, r0 = Math.min(ROWS - 1, Math.floor(fr)), a = fr - r0, fc = w * COLS, c0 = Math.min(COLS - 1, Math.floor(fc)), b = fc - c0, q = (r, c) => (r * (COLS + 1) + c) * 3, i = q(r0, c0), j = q(r0 + 1, c0), k = q(r0, c0 + 1), l = q(r0 + 1, c0 + 1);
    const at = (A, z) => (A[i + z] * (1 - b) + A[k + z] * b) * (1 - a) + (A[j + z] * (1 - b) + A[l + z] * b) * a; P.set(at(pos, 0), at(pos, 1), at(pos, 2)); n.set(at(nor, 0), at(nor, 1), at(nor, 2)).normalize(); d.set(pos[i] - pos[j], pos[i + 1] - pos[j + 1], pos[i + 2] - pos[j + 2]);
  };
  return m;
}

export function leaf(env) {
  const L = 3.1, g = new THREE.PlaneGeometry(1, 1, 36, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, w = .72 * Math.pow(Math.sin(Math.PI * Math.pow(u, .82)), .85) * (1 + .02 * Math.sin(u * 60)); p.setXYZ(i, u * L, .34 * Math.sin(u * 2.5) - .5 * u * u + Math.abs(v) * w * .34 + .05 * Math.sin(u * 15) * v, v * w); }
  g.computeVertexNormals(); const map = leafSkin(), grp = new THREE.Group(), mat = o => new THREE.MeshPhysicalMaterial({envMap: env, side: THREE.DoubleSide, toneMapped: false, ...o});
  const l = new THREE.Mesh(g, mat({map, bumpMap: map, bumpScale: 1.5, roughness: .5, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .8})); l.position.set(.04, .2, 0); l.rotation.set(-.25, .35, .3);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, .42, 10), mat({color: 0x5d6a2c, roughness: .85, envMapIntensity: .7})); stem.position.y = .1; stem.rotation.z = -.2;
  const star = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const r = i % 2 ? .2 : .5, a = i * Math.PI / 5; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const cap = new THREE.Mesh(new THREE.ExtrudeGeometry(star, {depth: .05, bevelSize: .05, bevelThickness: .05, bevelSegments: 2}), mat({color: 0x5b7030, roughness: .8, envMapIntensity: .7})); cap.rotation.x = -Math.PI / 2; cap.position.y = -.17; grp.add(stem, l, cap); return grp;
}

export function makeOrange(renderer) {
  const env = studio(renderer), bump = pores(); bump.repeat.set(5, 2.5);
  const outer = new THREE.MeshPhysicalMaterial({vertexColors: true, map: skinColour(), roughness: .4, bumpMap: bump, bumpScale: 3.1, specularIntensity: .85, clearcoat: .12, clearcoatRoughness: .5, envMap: env, envMapIntensity: 1.12, emissive: 0x501000, emissiveIntensity: .55, toneMapped: false});
  const white = pith(), inner = new THREE.MeshStandardMaterial({map: white, bumpMap: white, bumpScale: 1.3, roughness: .95, envMap: env, envMapIntensity: 1.12, side: THREE.DoubleSide, toneMapped: false});
  const group = new THREE.Group(), segs = [];
  for (let i = 0; i < N; i++) { const s = segment(i, outer, inner); s.rotation.y = -i * 2 * Math.PI / N; segs.push(s); group.add(s); }
  const top = leaf(env); group.add(top);
  // white threads that stretch across a fresh tear and snap
  const PER = 54, threads = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5, 1), new THREE.MeshStandardMaterial({color: 0xfff0cc, roughness: .9, envMap: env, envMapIntensity: 1.1, toneMapped: false}), PER * N), torn = new Uint8Array(PER * N);
  threads.frustumCulled = false; group.add(threads);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), no = new THREE.Vector3(), sk = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Object3D();
  const turned = (v, i) => { const a = -i * 2 * Math.PI / N, c = Math.cos(a), d = Math.sin(a), x = v.x * c + v.z * d; v.z = -v.x * d + v.z * c; v.x = x; };
  const knit = () => {
    for (let i = 0; i < N; i++) for (let k = 0; k < PER; k++) {
      const id = i * PER + k, t = .06 + .9 * (k + hash(k, i, 5)) / PER, j = (i + 1) % N; one.scale.setScalar(0); one.position.set(0, 0, 0);
      if (t > Math.min(segs[i].front(), segs[j].front()) - .01) {
        segs[i].sample(t, .995, A, no, sk); A.addScaledVector(no, -.12 - hash(k, i, 7) * .08); turned(A, i); segs[j].sample(Math.min(.97, t + (hash(k, i, 6) - .5) * .03), .005, B, no, sk); B.addScaledVector(no, -.12 - hash(k, i, 8) * .08); turned(B, j);
        const g = A.distanceTo(B), reach = .5 + hash(k, i, 9) ** 2 * 2; if (g > reach) torn[id] = 1; else if (g < .06) torn[id] = 0;
        if (!torn[id] && g > .05) { one.position.addVectors(A, B).multiplyScalar(.5); one.quaternion.setFromUnitVectors(up, sk.subVectors(B, A).normalize()); const r = (.018 + hash(k, i, 10) * .034) * (1 - g / reach * .65); one.scale.set(r, g, r); }
      } else torn[id] = 0;
      one.updateMatrix(); threads.setMatrixAt(id, one.matrix);
    }
    threads.instanceMatrix.needsUpdate = true;
  };
  const late = [.1, .55, .28, .88, .42, .95, 0, .68]; let spun = null, om = 0;
  const paintAll = () => { segs.forEach((s, i) => { const [x, y, e] = s.shape(); if (!i) { top.position.set(x, y - .16, 0); top.rotation.z = e - Math.PI; } }); knit(); };
  // p: how far peeled. dt: seconds since the last call, or nothing to let it come to rest at once.
  group.open = (p, dt, shut = false) => {
    const aim = i => ease(clamp(p * 1.95 - late[i] * .95)), w = spun === null || !dt ? 0 : Math.max(-9, Math.min(9, (group.rotation.y - spun) / dt)), jolt = dt ? Math.max(-40, Math.min(40, (w - om) / dt)) : 0; spun = group.rotation.y; om = w; let busy = false;
    if (!dt) { if (!p) segs.forEach(s => s.reset()); else for (let k = 0; k < 200; k++) segs.forEach((s, i) => s.step(aim(i), .02, 0, shut)); busy = true; }
    else for (let k = 0, n = Math.ceil(dt / .012); k < n; k++) segs.forEach((s, i) => { if (s.step(aim(i), dt / n, p || s.front() < .999 ? jolt : 0, shut)) busy = true; });
    group.gap = 1 - Math.min(...segs.map(s => s.front())); if (busy) paintAll(); return group.busy = busy;
  };
  segs.forEach(s => s.reset()); paintAll(); group.gap = 0; group.top = top; group.R = R; group.skin = outer; group.segs = segs; return group;
}

// soft shadow on the ground under the fruit
export function makeShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 4, 128, 128, 128); q.addColorStop(0, 'rgba(34,14,4,.95)'); q.addColorStop(.3, 'rgba(38,17,6,.7)'); q.addColorStop(.65, 'rgba(48,24,10,.22)'); q.addColorStop(1, 'rgba(48,24,10,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false})); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; return m;
}

// What a real peel throws off: a fine mist of oil and juice where the skin tears, and crumbs of pith. t (0 to 1) follows the peel, so scrolling back pulls it in again.
export function makeSpray(env, few) {
  const g = new THREE.Group(), n = few ? 260 : 520, m = few ? 26 : 50, o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mist = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({color: 0xffc46a, roughness: .12, envMap: env, envMapIntensity: 1.3, transparent: true, opacity: .8, toneMapped: false}), n);
  const crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({color: 0xffe2b0, roughness: .95, envMap: env, toneMapped: false}), m);
  const make = (k, fine) => Array.from({length: k}, () => { const born = rnd() * .72, seg = Math.floor(rnd() * N) * 2 * Math.PI / N + (rnd() - .5) * .12 + .39, down = born / .72, th = Math.PI * (1 - down * .85) * (.94 + rnd() * .06), r = R * Math.sin(th), a = seg, k2 = fine ? 1.5 + rnd() * rnd() * 9 : .5 + rnd() * 2.5; return {born, live: fine ? .1 + rnd() * .13 : .3, x: Math.cos(a) * r, z: Math.sin(a) * r, y: -R * Math.cos(th), vx: Math.cos(a + (rnd() - .5)) * k2, vz: Math.sin(a + (rnd() - .5)) * k2, vy: fine ? rnd() * 7 : rnd() * 2, r: fine ? .012 + rnd() * rnd() * .04 : .03 + rnd() * .07, spin: rnd() * 6}; });
  const M = make(n, true), C = make(m, false); mist.frustumCulled = crumbs.frustumCulled = false; g.add(mist, crumbs);
  g.fly = t => {
    g.visible = t > 0 && t < 1; if (!g.visible) return;
    for (const [mesh, L, fine] of [[mist, M, true], [crumbs, C, false]]) {
      L.forEach((b, i) => {
        const a = (t - b.born) / b.live; if (a <= 0 || a >= 1) { o.scale.setScalar(0); o.position.set(0, 0, 0); } else {
          const s = fine ? (1 - Math.exp(-a * 2.6)) / 2.6 : a, fall = fine ? 2.2 : 13; o.position.set(b.x + b.vx * s, b.y + b.vy * s - fall * a * a, b.z + b.vz * s);
          const z = b.r * Math.min(1, a * 12) * (fine ? 1 - a : 1); if (fine) { v.set(b.vx * (1 - a), b.vy * (1 - a) - fall * 2 * a, b.vz * (1 - a)).normalize(); o.quaternion.setFromUnitVectors(up, v); o.scale.set(z, z * 2.4, z); } else { o.rotation.set(b.spin + a * 9, b.spin, a * 6); o.scale.set(z, z * .6, z * 1.2); }
        }
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  g.visible = false; return g;
}
