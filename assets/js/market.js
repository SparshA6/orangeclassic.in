// The opening scene: a woven basket heaped with oranges on a wooden table, the evening view from the hotel's terrace behind it. The view is the owner's picture of it (assets/view.webp, made by tools/view.py); the rest is built in code.
import * as THREE from 'three';
import {noise, cloud, paint, lump, leaf, R} from './orange.js';
import {beadsOn} from './dew.js';

const clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;

// ---- the view: part of a ring around the scene, mirrored beyond its ends where nobody looks. The Ganga glitters where RIVER says.
const FAR = 190, SHAPE = .7926, HORIZON = .631;
const RIVER = [[470, 520], [600, 505], [740, 492], [840, 487], [850, 492], [760, 502], [670, 520], [655, 536], [700, 556], [800, 572], [980, 582], [1130, 578], [1270, 562], [1255, 590], [1190, 660], [1150, 695], [1080, 705], [1040, 735], [990, 735], [940, 670], [890, 690], [780, 685], [730, 690], [725, 625], [660, 590], [560, 572], [490, 565]].map(([x, y]) => [x / 1800, (y + 413) / 1427]);   // measured on the picture at 1800 wide
function terrace(done) {
  const ARC = 2.1, tall = ARC * FAR * SHAPE, c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.filter = 'blur(3px)'; g.fillStyle = '#fff'; g.beginPath(); RIVER.forEach(([x, y]) => g.lineTo(x * 512, y * 512)); g.fill();
  const wet = new THREE.CanvasTexture(c); wet.wrapS = THREE.MirroredRepeatWrapping; const geo = new THREE.CylinderGeometry(FAR, FAR, tall, 96, 1, true), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + (3.29 - uv.getX(i) * TAU) / ARC);
  const clock = {value: 0}, mat = new THREE.MeshBasicMaterial({side: THREE.BackSide, depthTest: false, depthWrite: false, toneMapped: false}); mat.onBeforeCompile = sh => {
    sh.uniforms.wet = {value: wet}; sh.uniforms.clock = clock; sh.fragmentShader = 'uniform sampler2D wet; uniform float clock;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      float w = texture2D(wet, vMapUv).r, deep = clamp((.4 - vMapUv.y) * 7.6, .15, 1.); vec2 q = vMapUv * vec2(1., 1.6);
      float a = sin(q.y * 1100. / (1. + deep * 2.) + sin(q.x * 140. + clock * .7) * 2.4 + sin(q.x * 47. - clock * .4) * 3. - clock * 1.5), b = sin(q.x * 620. / (1. + deep) + sin(q.y * 260. + clock * .5) * 2.5 + clock * 1.1);
      vec4 t = texture2D(map, vMapUv + w * deep * vec2(a * .0011, b * .0012)); float spark = pow(max(0., a * b), 5.) * w;
      t.rgb += spark * vec3(1., .72, .42) * smoothstep(.45, .85, t.r) * .3; diffuseColor *= t;`);
  };
  const m = new THREE.Mesh(geo, mat); m.renderOrder = -5; m.visible = false; m.clock = clock; let wide = 1;
  const fit = () => { if (mat.map) { mat.map.repeat.x = 1 / wide; mat.map.offset.x = .5 - .5 / wide; } };
  // y: height of the horizon; aspect: a wider screen gets a wider picture, so its mirrored ends stay out of sight
  m.level = (y, aspect) => { wide = clamp(1.3 * aspect, 1.35, 2.9) / ARC; m.scale.y = wide; m.position.y = y + tall * wide * (HORIZON - .5); fit(); };
  new THREE.TextureLoader().load('/assets/view.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.anisotropy = 4; mat.map = t; fit(); mat.needsUpdate = true; m.visible = true; done?.(); });
  return m;
}

// ---- old planks, oiled
const planks = () => paint(768, 768, (u, v) => {
  const n = 4, k = Math.floor(u * n), x = u * n - k, own = noise(k + .5, 3.5, n, 64, 600), warp = noise(u * 9, v * 3, 9, 3, 610) * .09 + noise(u * 24, v * 7, 24, 7, 611) * .02;
  const grain = noise((u + warp) * 70, v * 3, 70, 3, 620 + k), fine = noise((u + warp * .5) * 260, v * 12, 260, 12, 630), knot = clamp(1 - Math.hypot((x - .3 - own * .4) * 5, ((v + own) % 1 - .5) * 13)) ** .7, ring = knot ? .5 + .5 * Math.sin(knot * 34) : 0;
  const edge = Math.min(x, 1 - x), gap = clamp(edge / .012), worn = clamp(edge / .05), s = (.66 + own * .24 + (grain - .5) * .34 + (fine - .5) * .13 - knot * (.18 + ring * .14)) * mix(.16, 1, gap) * mix(.86, 1, worn);
  return [clamp(214 * s, 0, 255), clamp(149 * s * (.97 + own * .06), 0, 255), clamp(94 * s, 0, 255)];
}, {name: 'wood'});
const blot = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, `rgba(34,14,4,${a})`); q.addColorStop(b, `rgba(38,17,6,${a * .72})`); q.addColorStop(1, 'rgba(48,24,10,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---- tubes along a closed curve, all in one geometry, with a colour per point
function weaver() {
  const pos = [], nor = [], col = [], uv = [], idx = [];
  return {
    tube(at, along, round, rx, ry, tone, closed = true) {   // at(t) -> [point, side, up]
      const base = pos.length / 3; for (let i = 0; i <= along; i++) { const [p, a, b, shade] = at(i / along), c = tone(i / along); for (let j = 0; j <= round; j++) { const q = j / round * TAU, x = Math.cos(q), y = Math.sin(q), n = [0, 1, 2].map(k => a[k] * x / rx + b[k] * y / ry), l = Math.hypot(...n); pos.push(...[0, 1, 2].map(k => p[k] + a[k] * x * rx + b[k] * y * ry)); nor.push(...n.map(k => k / l)); const s = shade * (.78 + .22 * x); col.push(c[0] * s, c[1] * s * s ** .15, c[2] * s * s ** .3); uv.push(i / along * 40, j / round); } }
      for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) { const a = base + i * (round + 1) + j, b = a + round + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    },
    done() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(idx); return g; }
  };
}
const H = 9, wall = y => 10.4 + 2.9 * clamp(y / H, 0, 1.1) ** .8;
function basket(env, few) {
  const w = weaver(), S = 40, straw = k => t => { const n = .82 + .36 * noise(t * 34, k, 34, 64, 700 + k); return [1.08 * n, .69 * n, .33 * n]; }, up = [0, 1, 0], rows = 12;
  for (let r = 0; r < rows; r++) { const y = .55 + r * (H - .9) / (rows - 1); w.tube(t => { const a = t * TAU, q = Math.cos(a * S / 2 + r * Math.PI), rad = wall(y) + q * .34, c = Math.cos(a), s = Math.sin(a); return [[c * rad, y + Math.sin(a * 3 + r) * .05, s * rad], [c, 0, s], up, .42 + .58 * clamp(q * .75 + .55)]; }, S * (few ? 4 : 6), 6, .2, .43, straw(r)); }
  for (let k = 0; k < S; k++) { const a = (k + .0) / S * TAU, c = Math.cos(a), s = Math.sin(a); w.tube(t => { const y = t * H, rad = wall(y); return [[c * rad, y, s * rad], [c, 0, s], [-s, 0, c], .8]; }, 6, 6, .24, .3, straw(20 + k)); }
  const rope = (y, thick, twist, n) => { for (let k = 0; k < 3; k++) w.tube(t => { const a = t * TAU, q = a * twist + k * TAU / 3, rad = wall(y) + Math.cos(q) * thick, c = Math.cos(a), s = Math.sin(a); return [[c * rad, y + Math.sin(q) * thick, s * rad], [c, 0, s], up, .62 + .38 * clamp(.5 + Math.cos(q) * .4 + Math.sin(q) * .4)]; }, n, 7, thick * .92, thick * .92, straw(70 + k)); };
  rope(H + .1, .52, 24, few ? 240 : 360); rope(.35, .4, 26, few ? 200 : 300);
  const lines = paint(128, 64, (u, v) => { const n = (.5 + .38 * noise(u * 4, v * 18, 4, 18, 740) + .12 * noise(u * 9, v * 32, 9, 32, 741)) * 255; return [n, n, n]; }, {name: 'straw'});
  const g = new THREE.Group(); g.add(new THREE.Mesh(w.done(), new THREE.MeshPhysicalMaterial({vertexColors: true, map: lines, bumpMap: lines, bumpScale: .9, roughness: .95, envMap: env, envMapIntensity: .95, specularIntensity: .3, toneMapped: false})));
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(wall(H) - .42, wall(0) - .42, H, 48, 1, true), new THREE.MeshBasicMaterial({color: 0x1d0d04, side: THREE.DoubleSide, toneMapped: false})); inner.position.y = H / 2; g.add(inner); return g;
}

export function makeMarket(orange, C, few, done) {
  const env = orange.skin.envMap, T = C.y - 5.3, B = new THREE.Vector3(C.x - 1.5, T, C.z - 31), group = new THREE.Group();
  let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // drop the oranges in and let them settle; the last one is the one that will jump
  const balls = [], add = (x, z, y, low) => balls.push({x, z, y, low, r: 4.3 + rnd() * .55});
  add(0, 0, 4, 4.4); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; add(Math.cos(a) * 8, Math.sin(a) * 8, 7, 6.3); } for (const [x, z] of [[-5.4, -4.4], [5.2, -4.8], [-6.6, 3.4]]) add(x, z, 18, 6);
  const hero = {x: 1.4, z: 2.8, y: 30, low: 6, r: R, hero: true}; balls.push(hero);
  for (let k = 0; k < 1100; k++) {
    for (const b of balls) b.y -= .11;
    for (let q = 0; q < 3; q++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || .01, o = (a.r + b.r) * .985 - d; if (o > 0) { const m = o / d / 2; a.x -= dx * m; a.y -= dy * m; a.z -= dz * m; b.x += dx * m; b.y += dy * m; b.z += dz * m; } }
      for (const b of balls) { b.y = Math.max(b.y, b.low); const rho = Math.hypot(b.x, b.z) || .01, lim = b.y < H + 1 ? wall(b.y) - .5 - b.r : wall(H) + .6 - b.r + clamp((b.y - H) / 6) * -1.5; if (rho > lim) { b.x *= lim / rho; b.z *= lim / rho; } if (b.hero) { b.x = 1.4 + (b.x - 1.4) * .5; b.z = 2.8 + (b.z - 2.8) * .5; } }
    }
  }
  balls.pop(); const seat = new THREE.Vector3(B.x + hero.x, T + hero.y, B.z + hero.z);
  for (const [x, z, r] of [[-17.5, -9, 4.6], [19, 1.5, 4.45], [23.5, 9.8, 4.75]]) balls.push({x, z, y: r * .985, r, loose: true});

  // one mesh for all of them, darkened where they crowd each other
  const U = few ? 36 : 52, V = few ? 26 : 36, pos = [], nor = [], col = [], uv = [], idx = [], wet = [], q = new THREE.Quaternion(), e = new THREE.Euler(), n = new THREE.Vector3(), p = new THREE.Vector3();
  balls.forEach((b, i) => {
    e.set((rnd() - .5) * 2.4, rnd() * TAU, (rnd() - .5) * 2.4); q.setFromEuler(e); b.q = q.clone(); const base = pos.length / 3, hue = .93 + rnd() * .1, hue2 = .88 + rnd() * .2;
    for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) {
      const a = u / U * TAU, t = v / V, th = t * Math.PI, s = b.r * lump(a % TAU, t); n.set(Math.sin(th) * Math.cos(a), -Math.cos(th), Math.sin(th) * Math.sin(a)).applyQuaternion(q); p.copy(n).multiplyScalar(s); p.x += b.x; p.y += b.y; p.z += b.z;
      let dark = 0; for (const o of balls) { if (o === b) continue; const dx = o.x - p.x, dy = o.y - p.y, dz = o.z - p.z, d = Math.hypot(dx, dy, dz); if (d > 14) continue; dark += Math.max(0, (n.x * dx + n.y * dy + n.z * dz) / d + .12) * Math.min(1, (o.r / d) ** 2); }
      let ao = Math.max(.07, 1 - dark * .92); if (!b.loose) ao *= mix(.12, 1, clamp((p.y - H + 5.5) / 6)) * mix(.7, 1, clamp(n.y + .8)); else ao *= mix(.22, 1, clamp(n.y * .8 + .85));
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(ao ** .85 * hue, ao ** 1.25 * hue2, ao ** 1.5); uv.push(u / U + i * .37, t);
      if (ao > .62 && n.y > -.1 && t > .06 && t < .94 && rnd() < (few ? .1 : .08)) wet.push({p: p.clone(), n: n.clone(), r: .05 + rnd() ** 3 * .26, seed: rnd()});
    }
    for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const a = base + v * (U + 1) + u, c = a + U + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); }
  });
  const g = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); g.setIndex(idx);
  const skin = orange.skin.clone(); skin.emissiveIntensity = .18; skin.clearcoat = 0; skin.specularIntensity = .5; skin.roughness = .46; skin.bumpScale = 2.2; const heap = new THREE.Group(); heap.add(new THREE.Mesh(g, skin), basket(env, few), beadsOn(wet, few));
  const ranked = balls.filter(b => !b.loose).sort((a, b) => b.y - a.y); for (const b of [ranked[0], ranked[2], ranked[4], ranked[5], balls[balls.length - 1]]) { n.set(0, 1, 0).applyQuaternion(b.q); if (n.y < .25) continue; const l = leaf(env); l.position.set(b.x, b.y, b.z).addScaledVector(n, b.r * .97); l.quaternion.copy(b.q); heap.add(l); }
  heap.position.copy(B); group.add(heap);

  const wood = planks(); wood.repeat.set(6.4, 4); const table = new THREE.Mesh(new THREE.PlaneGeometry(340, 226), new THREE.MeshStandardMaterial({map: wood, bumpMap: wood, bumpScale: 2, roughness: .6, envMap: env, envMapIntensity: .8, toneMapped: false})); table.rotation.x = -Math.PI / 2; table.position.set(C.x, T, C.z + 19);
  const back = new THREE.Mesh(new THREE.BoxGeometry(340, 3, .5), new THREE.MeshBasicMaterial({color: 0x4a2a14, toneMapped: false})); back.position.set(C.x, T - 1.51, C.z - 93.8); group.add(table, back);
  const dim = (tex, x, z, w, d, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, toneMapped: false})); m.rotation.x = -Math.PI / 2; m.position.set(x, T + y, z); m.renderOrder = -3; group.add(m); };
  dim(blot(.95, .62), B.x + 2.6, B.z - 1, 42, 37, .02); const spot = blot(.92, .3); for (const b of balls) if (b.loose) dim(spot, B.x + b.x + 1.1, B.z + b.z - .4, b.r * 3.7, b.r * 3.1, .03);
  const view = terrace(done); view.position.x = C.x; view.position.z = C.z; group.add(view);
  const reach = tall => { table.position.z = C.z + (tall ? 19 : 41); back.position.z = C.z - (tall ? 93.8 : 71.8); };   // how far back the table goes
  return {group, reach, view, heap, seat, floor: T, basket: B};
}
