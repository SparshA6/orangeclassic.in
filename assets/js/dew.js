// Water on the peel. Every bead is a small lens (dark towards the light, glowing on the far side) that sticks, grows, runs, joins others, leaves a wet trail and drips.
import * as THREE from 'three';

const pane = `
const vec3 W=vec3(-9.,13.,11.);   // the window, where the studio light stands
float pane(vec3 r, vec3 c, vec2 s, float soft){ vec3 n=normalize(c); float d=dot(r,n); if(d<=.01) return 0.; vec3 h=r*(length(c)/d)-c, x=normalize(cross(vec3(0.,1.,0.),n)), y=cross(n,x); vec2 p=abs(vec2(dot(h,x),dot(h,y)))-s; return (1.-smoothstep(-soft,soft,p.x))*(1.-smoothstep(-soft,soft,p.y)); }`;
const vert = `
attribute float seed; attribute float flow; varying vec3 vN, vC, vP; varying float vS;
void main(){
  float a=atan(position.z,position.x), h=seed*6.2832, wob=1.+(1.-flow)*(.10*sin(2.*a+h*3.)+.07*sin(3.*a+h*7.)+.03*sin(5.*a+h*11.));
  float tail=mix(1.,.34+.66*smoothstep(-1.05,.35,position.z),flow);      // a running drop is fat in front and thin behind
  vec3 q=vec3(position.x*wob*tail,position.y*mix(1.,tail,.8),position.z*wob);
  mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(q,1.); vP=w.xyz; vS=seed;
  mat3 r=mat3(normalize(m[0].xyz),normalize(m[1].xyz),normalize(m[2].xyz)); vC=r[1];
  vN=normalize(r*normalize(vec3(position.x,position.y*1.15+.02,position.z)));
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const frag = `
varying vec3 vN, vC, vP; varying float vS;${pane}
void main(){
  vec3 N=normalize(vN), C=normalize(vC), E=normalize(cameraPosition-vP), L=normalize(W);
  float up=max(dot(N,C),0.), nv=max(dot(N,E),0.), lit=max(dot(C,L),0.);
  vec3 side=N-C*dot(N,C), Lt=L-C*dot(L,C); float t=dot(side,normalize(Lt+1e-4));
  vec3 skin=mix(vec3(.98,.21,.004),vec3(1.,.29,.008),vS)*(.74+.44*lit);
  vec3 c=skin*mix(1.6,mix(.95,.5,min(1.,lit*2.)),smoothstep(-.75,.8,t));             // light gathers on the far side
  c+=vec3(1.,.40,.03)*pow(max(-t,0.),2.4)*(.3+lit)*.9;       // bright caustic
  c*=mix(mix(.85,.6,min(1.,lit*2.)),1.,smoothstep(.03,.42,up));                      // thin dark outline
  vec3 r=reflect(-E,N); float f=.03+.97*pow(1.-nv,5.);
  c=mix(c,mix(vec3(.95,.36,.03),vec3(1.,.90,.74),smoothstep(-.2,.9,r.y)),f*.42);
  c+=vec3(1.,.98,.94)*(pane(r,W,vec2(4.4,3.5),.4)*1.25+pane(r,vec3(17.,5.,3.),vec2(.9,6.),.3)*.5);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
const wetVert = `
attribute float life; varying vec2 vU; varying float vL; varying vec3 vN, vP;
void main(){ mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(position,1.); vU=position.xz; vL=life; vP=w.xyz; vN=normalize(m[1].xyz); gl_Position=projectionMatrix*viewMatrix*w; }`;
const wetFrag = `
varying vec2 vU; varying float vL; varying vec3 vN, vP;${pane}
void main(){
  float x=abs(vU.x), edge=1.-smoothstep(.45,.95,x/max(vL*1.1,.05)), cap=1.-smoothstep(.6,1.,abs(vU.y)), a=edge*cap*smoothstep(0.,.35,vL);
  vec3 N=normalize(vN+vec3(vU.x*.25,0.,0.)), r=reflect(-normalize(cameraPosition-vP),N); float g=pane(r,W,vec2(4.4,3.5),1.6);
  gl_FragColor=vec4(mix(vec3(.50,.07,0.),vec3(1.,.72,.45),g*.7),a*(.36+g*.4));
  #include <colorspace_fragment>
}`;

// a falling drop has the bright yellow room behind it instead of the skin
const airFrag = `
varying vec3 vN, vC, vP; varying float vS;${pane}
void main(){
  vec3 N=normalize(vN), E=normalize(cameraPosition-vP), r=reflect(-E,N); float nv=max(dot(N,E),0.), f=.03+.97*pow(1.-nv,5.);
  vec3 c=mix(vec3(.30,.27,.22),vec3(.80,.74,.62),smoothstep(.12,.75,nv)); c=mix(c,vec3(.98,.96,.90),smoothstep(.1,-.8,N.y)*.6); c=mix(c,vec3(1.,.93,.75),f*.7);
  c+=vec3(1.,.98,.94)*pane(r,W,vec2(5.,4.),.5)*1.3; gl_FragColor=vec4(c,clamp(.16+f*.9+pow(1.-nv,2.)*.45+pane(r,W,vec2(5.,4.),.5),0.,.95));
  #include <colorspace_fragment>
}`;

// still water for the other oranges
export function beadsOn(spots, few) {
  const g = new THREE.SphereGeometry(1, few ? 10 : 14, few ? 5 : 7, 0, Math.PI * 2, 0, Math.PI / 2); g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(spots.map(s => s.seed)), 1)); g.setAttribute('flow', new THREE.InstancedBufferAttribute(new Float32Array(spots.length), 1));
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({vertexShader: vert, fragmentShader: frag, toneMapped: false}), spots.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3();
  spots.forEach((b, i) => { M.compose(b.p, q.setFromUnitVectors(up, b.n), s.set(b.r, b.r * .5, b.r)); m.setMatrixAt(i, M); }); m.frustumCulled = false; return m;
}

export function makeDew(orange, few) {
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, list = [], N = orange.segs.length, R = orange.R, LEN = Math.PI * R, GAP = R * 2 * Math.PI / N;
  const put = (s, t, w, r, o = {}) => { if (t > .03 && t < .955 && w > .03 && w < .97) list.push({s, t, w, r, r0: r, h: .5 + rnd() * .16, long: 1, seed: rnd(), v: 0, side: 0, flow: 0, path: 0, next: .4, wait: 0, ...o}); };
  const big = few ? 66 : 92, mid = few ? 330 : 500, fine = few ? 950 : 1800;
  const spot = () => [Math.floor(rnd() * N), Math.acos(1 - 2 * rnd()) / Math.PI, rnd()];
  const apart = (b, s, t, w) => { const y = Math.sin(t * Math.PI), ds = ((b.s + b.w - s - w + N * 1.5) % N - N / 2) * GAP * y, dt = (b.t - t) * LEN; return ds * ds + dt * dt; };
  const clear = (s, t, w, r) => list.every(b => apart(b, s, t, w) > (b.r * b.long + r) ** 2 * 1.15);
  const sow = (n, a, b, o) => { for (let i = 0, k = 0; i < n && k < n * 6; k++) { const [s, t, w] = spot(), r = a + (b - a) * rnd() * rnd(); if (r > .05 && !clear(s, t, w, r)) continue; put(s, t, w, r, o && o(r)); i++; } };
  sow(big, .13, .27, () => ({long: 1 + rnd() * .3, h: .42 + rnd() * .12})); sow(mid, .05, .13); sow(fine, .014, .05, () => ({h: .6}));

  const M = new THREE.Matrix4(), P = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), x = new THREE.Vector3(), z = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Vector3(), F = new THREE.Vector3(), G = new THREE.Vector3(), I = new THREE.Quaternion();
  const attr = (g, name, a) => { const b = new THREE.InstancedBufferAttribute(a, 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, b); return b; };
  const water = new THREE.ShaderMaterial({vertexShader: vert, fragmentShader: frag, toneMapped: false});
  const geo = new THREE.SphereGeometry(1, few ? 12 : 16, few ? 6 : 8, 0, Math.PI * 2, 0, Math.PI / 2); attr(geo, 'seed', new Float32Array(list.map(b => b.seed))); const flow = attr(geo, 'flow', new Float32Array(list.length));
  const beads = new THREE.InstancedMesh(geo, water, list.length);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 8, 32, 32, 32); q.addColorStop(0, 'rgba(96,22,0,.6)'); q.addColorStop(.55, 'rgba(100,26,0,.32)'); q.addColorStop(1, 'rgba(90,24,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const cast = list.map((b, i) => i).filter(i => list[i].r > .05), flat = new THREE.PlaneGeometry(2.9, 2.9); flat.rotateX(-Math.PI / 2);
  const shade = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({map: tex, opacity: .55, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), cast.length), at = new Map(cast.map((i, k) => [i, k]));
  // wet film behind running drops: short strips that dry from the edges in
  const wetN = few ? 260 : 420, wetGeo = new THREE.PlaneGeometry(2, 2, 1, 1); wetGeo.rotateX(-Math.PI / 2); const life = attr(wetGeo, 'life', new Float32Array(wetN));
  const wet = new THREE.InstancedMesh(wetGeo, new THREE.ShaderMaterial({vertexShader: wetVert, fragmentShader: wetFrag, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1}), wetN), trail = Array.from({length: wetN}, () => ({life: 0})); let wi = 0;
  // drops that have let go
  const airN = 56, airGeo = new THREE.SphereGeometry(1, 10, 8); attr(airGeo, 'seed', new Float32Array(airN).fill(.5)); attr(airGeo, 'flow', new Float32Array(airN));
  const air = new THREE.InstancedMesh(airGeo, new THREE.ShaderMaterial({vertexShader: vert, fragmentShader: airFrag, transparent: true, depthWrite: false, toneMapped: false}), airN), flying = Array.from({length: airN}, () => ({r: 0})); let ai = 0;
  M.makeScale(0, 0, 0); for (let i = 0; i < wetN; i++) wet.setMatrixAt(i, M); for (let i = 0; i < airN; i++) air.setMatrixAt(i, M);
  beads.frustumCulled = shade.frustumCulled = wet.frustumCulled = air.frustumCulled = false; wet.renderOrder = 1; shade.renderOrder = 2; beads.renderOrder = air.renderOrder = 3;

  // P = place, n = outward, d = down the peel, x = across, all in the orange's own space
  const find = (s, t, w) => { orange.segs[s].sample(t, w, P, n, d); const a = -s * 2 * Math.PI / N, cx = Math.cos(a), sx = Math.sin(a); for (const v of [P, n, d]) { const vx = v.x * cx + v.z * sx; v.z = -v.x * sx + v.z * cx; v.x = vx; } d.addScaledVector(n, -d.dot(n)).normalize(); x.crossVectors(n, d).normalize(); };
  let clock = 0, wobble = 0, shake = 0, was = null, omega = 0, turn = 0;
  const show = (i, found) => {
    const b = list[i]; if (!found) find(b.s, b.t, b.w);
    z.copy(d); if (b.flow > .02) { z.multiplyScalar(Math.max(.05, b.v)).addScaledVector(x, b.side).normalize(); x.crossVectors(n, z).normalize(); }
    const j = b.r > .08 ? wobble * Math.sin(clock * 34 + b.seed * 40) : 0, l = b.long * (1 + b.flow * .75) * (1 + j), k = 1 / Math.sqrt(1 + b.flow * .4);
    M.makeBasis(x, n, z); M.scale(S.set(b.r * k * (1 - j), b.r * b.h, b.r * l)); M.setPosition(P.x, P.y, P.z); beads.setMatrixAt(i, M); flow.array[i] = b.flow;
    const c = at.get(i); if (c !== undefined) { P.addScaledVector(n, .012); P.x += .22 * b.r; P.y -= .3 * b.r; M.setPosition(P.x, P.y, P.z); shade.setMatrixAt(c, M); }
  };
  const streak = i => { const o = trail[i]; if (o.life > 0) { find(o.s, o.t, o.w); z.copy(d).multiplyScalar(o.dv).addScaledVector(x, o.dx).normalize(); x.crossVectors(n, z).normalize(); M.makeBasis(x, n, z); M.scale(S.set(o.r, 1, o.l)); P.addScaledVector(n, .006); M.setPosition(P); } else M.makeScale(0, 0, 0); wet.setMatrixAt(i, M); life.array[i] = Math.max(0, o.life); };
  const gone = (b, wait = .5 + rnd() * 3) => { b.r = 0; b.v = b.side = b.flow = 0; b.wait = wait; };
  const fly = (b, r, vx, vy, vz) => { orange.updateMatrixWorld(); const f = flying[ai++ % airN]; f.r = r * .85; f.p = P.clone().applyMatrix4(orange.matrixWorld); f.v = new THREE.Vector3(vx, vy, vz).applyQuaternion(orange.quaternion); f.age = 0; };

  const group = new THREE.Group(); group.add(wet, shade, beads); group.air = air;
  const send = () => { for (const m of [beads, shade, wet]) m.instanceMatrix.needsUpdate = true; flow.needsUpdate = life.needsUpdate = true; };
  group.follow = () => { for (let i = 0; i < list.length; i++) show(i); for (let i = 0; i < wetN; i++) streak(i); send(); };
  // a knock: drops tremble, some let go, others start to run
  group.kick = (hard = 1) => { wobble = Math.min(.24, wobble + .2 * hard); shake = Math.min(1, shake + .8 * hard); for (let k = 0; k < 34 * hard; k++) { const b = list[Math.floor(rnd() * (big + mid * .5))]; if (!b || b.r < .06) continue; find(b.s, b.t, b.w); if (n.y > .75) continue; const f = 2 + rnd() * 4; fly(b, b.r * (.4 + rnd() * .3), n.x * f, n.y * f + 1 + rnd() * 3, n.z * f); b.r *= .75; } };

  group.step = (dt, floor, moving) => {
    clock += dt; turn++; if (was === null) was = orange.rotation.y; const w1 = Math.max(-9, Math.min(9, (orange.rotation.y - was) / dt)); was = orange.rotation.y; omega += (w1 - omega) * Math.min(1, dt * 10); wobble *= Math.exp(-dt * 3.5); shake *= Math.exp(-dt * 1.1);
    const cent = Math.min(.5, omega * omega * .0045), down = G.set(0, -1, 0).applyQuaternion(I.copy(orange.quaternion).invert()), jig = wobble > .012;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.r <= 0) {   // condenses again somewhere else
        b.wait -= dt; if (b.wait > 0) { if (b.wait > -dt && !b.hidden) { b.hidden = true; show(i); } continue; }
        b.hidden = false; [b.s, b.t, b.w] = spot(); b.t = Math.max(.12, Math.min(.93, b.t)); b.w = .06 + b.w * .88; b.r = .012; b.long = 1 + rnd() * .3;
      }
      const small = b.r < .085; b.r += dt * (b.r < b.r0 * .92 ? b.r0 * .3 : b.r0 > .11 ? .0065 : 0);
      if (small && b.v < .01) { if (moving || (i + turn) % 6 === 0) show(i); continue; }
      if (b.v < .01 && !moving && !jig && (i + turn) % 4) continue;
      find(b.s, b.t, b.w); F.set(P.x * cent + down.x, down.y, P.z * cent + down.z);
      const fd = F.dot(d), fx = F.dot(x), pull = Math.hypot(fd, fx), off = F.dot(n), mass = b.r * b.r, hold = .036 * (.72 + b.seed * .56) * (1 - shake * .55) * (b.v > .01 ? .5 : 1);
      if (off > .62 && b.r > .15 + b.seed * .05 || off > .3 && cent > .25 && b.r > .12) { fly(b, b.r, n.x * cent * 9 - n.z * omega * 1.2, -.2, n.z * cent * 9 + n.x * omega * 1.2); if (rnd() < .5) { b.r *= .5; b.v = 0; show(i); } else { gone(b); show(i, true); } continue; }
      const want = Math.max(0, mass * pull - hold) * 78 * (.35 + 1.1 * Math.abs(Math.sin(b.path * 2.3 + b.seed * 30) * Math.sin(b.path * .9 + b.seed * 9)) + .15), sp = Math.min(3.4, want), k = Math.min(1, dt * (sp > Math.hypot(b.v, b.side) ? 4 : 9)), wander = Math.sin(b.path * 3.1 + b.seed * 50) * .22 * sp;
      b.v += ((pull ? fd / pull * sp : 0) - b.v) * k; b.side += ((pull ? fx / pull * sp : 0) + wander - b.side) * k;
      const go = Math.hypot(b.v, b.side); b.flow += (Math.min(1, go * 1.1) - b.flow) * Math.min(1, dt * 6);
      if (go > .012) {
        const step = go * dt, y = Math.max(.12, Math.sin(b.t * Math.PI)); b.path += step; b.next -= step; b.t -= b.v * dt / LEN; b.w += b.side * dt / (GAP * y) * across(b.s);
        if (b.t < .035 || b.t > .97) { gone(b); show(i, true); continue; }
        if (b.w < 0 || b.w > 1) {   // over the edge: onto the next strip while the peel is closed there, else off it
          const s = (b.s + (b.w > 1 ? 1 : N - 1)) % N, w = b.w > 1 ? b.w - 1 : b.w + 1; Q.copy(P); find(s, b.t, w);
          if (Q.distanceTo(P) < .45) { b.s = s; b.w = w; } else { P.copy(Q); fly(b, b.r, n.x * .4, -.2, n.z * .4); gone(b); show(i, true); continue; }
        }
        if ((b.wetAt = (b.wetAt || 0) - step) <= 0) { b.wetAt = .13; const o = trail[wi++ % wetN]; Object.assign(o, {life: 1, s: b.s, t: b.t + b.v / go * b.r / LEN * .7, w: b.w, r: b.r * .8, l: .17, dv: b.v, dx: b.side}); b.r = Math.max(.07, b.r - .0011); }
        if (b.next <= 0) { b.next = .3 + rnd() * .7; const f = big + mid + Math.floor(rnd() * (list.length - big - mid)), a = list[f]; if (a) { a.s = b.s; a.w = Math.max(.01, Math.min(.99, b.w + (rnd() - .5) * .02)); a.t = Math.min(.97, b.t + b.r * 1.9 / LEN); a.r = a.r0 = .018 + rnd() * b.r * .2; a.v = a.side = a.flow = 0; show(f); } }
        for (let j = 0; j < list.length; j++) { const a = list[j]; if (j === i || a.r <= 0 || a.s !== b.s || Math.abs(a.t - b.t) * LEN > .7 || a.t > b.t + b.r * .4 / LEN && a.r < .05) continue; if (apart(a, b.s, b.t, b.w) < (b.r * .92 + a.r * .7) ** 2 && a.r <= b.r) { b.r = Math.min(.3, Math.cbrt(b.r ** 3 + a.r ** 3)); if (a.r > .06) wobble = Math.max(wobble, .03); gone(a); show(j); } }
      }
      show(i);
    }
    for (let i = 0; i < wetN; i++) if (trail[i].life > 0) { trail[i].life -= dt / 4.5; if (moving || trail[i].life <= 0 || trail[i].life > .9) streak(i); else life.array[i] = trail[i].life; }
    for (let i = 0; i < airN; i++) { const f = flying[i]; if (!f.r) continue; f.age += dt; f.v.y -= 22 * dt; f.p.addScaledVector(f.v, dt); if (f.p.y < floor) { f.p.y = floor; f.v.set(0, 0, 0); f.flat = (f.flat || 0) + dt; if (f.flat > .5) { f.r = 0; f.flat = 0; } } const s = f.r * (f.flat ? 1 - f.flat * 2 : 1), l = 1 + Math.min(.6, f.v.length() * .05); M.makeScale(f.flat ? s * 1.9 : s / Math.sqrt(l), f.flat ? s * .3 : s * l, f.flat ? s * 1.9 : s / Math.sqrt(l)); M.setPosition(f.p); air.setMatrixAt(i, M); }
    air.instanceMatrix.needsUpdate = true; send();
  };
  // which way the strip's own coordinate runs compared with x (n x d)
  let sign = 0; const across = s => { if (!sign) { find(s, .5, .45); Q.copy(P); const X = x.clone(); find(s, .5, .55); sign = Math.sign(P.sub(Q).dot(X)) || 1; } return sign; }; across(0);
  group.stats = () => ({running: list.filter(b => b.v > .05).length, flying: flying.filter(f => f.r).length, wet: trail.filter(o => o.life > 0).length});
  group.follow(); return group;
}
