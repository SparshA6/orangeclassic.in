// Below the opening: the rooms, the pit of oranges, the juice in the booking section.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), ease = t => t * t * (3 - 2 * t);
const loops = new Map();
const watch = new IntersectionObserver(es => es.forEach(e => loops.get(e.target).on = e.isIntersecting), {rootMargin: '10%'});
const whileSeen = (el, fn) => { const s = {on: false}; loops.set(el, s); watch.observe(el); let last = 0; const f = t => { requestAnimationFrame(f); if (s.on && !document.hidden) fn(Math.min(.033, (t - last) / 1000 || .016)); last = t; }; requestAnimationFrame(f); };

// "Check dates" on a room: fill that room in and go to the form, without loading the page again
document.querySelectorAll('.tile a[href*="?room="]').forEach(a => a.addEventListener('click', e => {
  const o = [...document.querySelectorAll('#booking-form [name=room]')].filter(o => o.dataset.id === a.closest('.tile').id.slice(5)).sort((x, y) => x.disabled - y.disabled)[0]; if (!o) return;
  e.preventDefault(); if (!o.disabled) { o.checked = true; o.dispatchEvent(new Event('input', {bubbles: true})); o.dispatchEvent(new Event('change', {bubbles: true})); } document.querySelector('#booking').scrollIntoView({behavior: 'instant'});
}));

// ---- pit: round things that fall, roll and can be thrown
const pit = document.querySelector('.pit');
if (pit && !calm) {
  pit.classList.add('live');
  const els = [...pit.querySelectorAll('.ball')]; let W = 0, H = 0, balls = [], held = null, awake = 0, started = false;
  const lay = () => {
    const w = pit.clientWidth, h = pit.clientHeight; if (w === W && h === H) return; W = w; H = h; const u = Math.sqrt(W * H) / 1000;
    balls = els.map((el, i) => { const r = Math.max(24, +el.dataset.r * clamp(u, .46, 1.05)), old = balls[i]; el.style.width = el.style.height = r * 2 + 'px'; el.style.fontSize = r * .3 + 'px'; return {el, r, x: old ? clamp(old.x, r, W - r) : r + (W - 2 * r) * ((i * .618) % 1), y: old ? Math.min(old.y, H - r) : -r - i * 90, vx: ((i * 37) % 9 - 4) * 40, vy: 0, a: (i * 50) % 60 - 30}; }); awake = 4;
  };
  new ResizeObserver(lay).observe(pit); lay();
  const move = dt => {
    const h = dt / 4;
    for (let s = 0; s < 4; s++) {
      for (const b of balls) {
        if (b !== held?.b) { b.vy += 2300 * h; b.x += b.vx * h; b.y += b.vy * h; }
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .55; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .55; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = Math.abs(b.vy) < 60 ? 0 : -Math.abs(b.vy) * .5; b.vx *= 1 - 1.1 * h; }
      }
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = a.r + b.r - d; if (o <= 0) continue;
        const nx = dx / d, ny = dy / d, ma = a === held?.b ? 0 : 1 / (a.r * a.r), mb = b === held?.b ? 0 : 1 / (b.r * b.r), k = o / (ma + mb);
        a.x -= nx * k * ma; a.y -= ny * k * ma; b.x += nx * k * mb; b.y += ny * k * mb;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const q = -(1 + (v < -80 ? .45 : 0)) * v / (ma + mb); a.vx -= q * nx * ma; a.vy -= q * ny * ma; b.vx += q * nx * mb; b.vy += q * ny * mb; }
      }
    }
    let fast = 0; for (const b of balls) { b.a += b.vx / b.r * dt * 57.3 * (b.el.dataset.roll ? 1 : .12); if (!b.el.dataset.roll) b.a *= 1 - dt * 2.5; fast = Math.max(fast, Math.hypot(b.vx, b.vy)); b.el.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}deg)`; }
    awake = held || fast > 45 ? 1.2 : awake - dt;
  };
  whileSeen(pit, dt => { const top = pit.getBoundingClientRect().top; if (!started && top < innerHeight * .75) started = true; if (started && awake > 0) move(dt); });
  pit.addEventListener('pointerdown', e => { const b = balls.find(b => b.el === e.target.closest('.ball')); if (!b) return; held = {b, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0}; b.vx = b.vy = 0; awake = 2; });
  addEventListener('pointermove', e => { if (!held) return; const dx = e.clientX - held.x, dy = e.clientY - held.y, dt = Math.max(8, e.timeStamp - held.t) / 1000; Object.assign(held, {x: e.clientX, y: e.clientY, t: e.timeStamp, moved: held.moved + Math.abs(dx) + Math.abs(dy)}); held.b.x += dx; held.b.y += dy; held.b.vx = clamp(dx / dt, -1900, 1900); held.b.vy = clamp(dy / dt, -1900, 1900); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (held && held.moved < 6 && t === 'pointerup') { held.b.vy = -1100; held.b.vx = (held.b.x < W / 2 ? 1 : -1) * 260; } if (held && t === 'pointercancel') held.b.vx = held.b.vy = 0; held = null; awake = 2; });
  window.__pit = () => { started = true; for (let i = 0; i < 400; i++) move(.016); return balls.map(b => [Math.round(b.x), Math.round(b.y), Math.round(b.r)]); };
}

// ---- juice: rises with every answer
const form = document.querySelector('#booking-form'), book = document.querySelector('.book');
if (form) {
  const done = new Set(), level = () => { let v = .16; if (done.has('checkin') || done.has('checkout')) v += .22; if (done.has('guests') || done.has('room')) v += .18; if (form.elements.name.value.trim()) v += .26; book.style.setProperty('--juice', v); };
  form.addEventListener('input', e => { done.add(e.target.name); level(); }); form.addEventListener('submit', () => book.style.setProperty('--juice', 1.12)); level();
}
