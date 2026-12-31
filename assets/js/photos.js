// Photos: swipe through them where they are, tap one to see it full screen. Back, Escape and the cross close it.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const go = (strip, i, how) => strip.scrollTo({left: i * strip.clientWidth, behavior: how || (calm ? 'instant' : 'smooth')});
const at = strip => Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
// calls fn with the photo in view, once per change
const follow = (strip, fn) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) fn([...strip.children].indexOf(e.target)); }), {root: strip, threshold: .6}); for (const c of strip.children) o.observe(c); return o; };

document.querySelectorAll('.tile').forEach(t => {
  const strip = t.querySelector('.big.strip'), small = [...t.querySelectorAll('.thumbs button')]; if (!strip) return;
  small.forEach((b, i) => b.addEventListener('click', () => go(strip, i)));
  follow(strip, i => small.forEach((b, k) => b.setAttribute('aria-pressed', k === i)));
});

const box = document.querySelector('.viewer');
if (box?.showModal) {
  const strip = box.querySelector('.strip'), words = box.querySelector('p'), prev = box.querySelector('.prev'), next = box.querySelector('.next-pic'); let seen = null, from = null;
  const shut = () => { if (box.open) history.back(); };
  document.querySelectorAll('[data-photos]').forEach(set => {
    const all = [...set.querySelectorAll('button')];
    all.forEach((b, i) => b.addEventListener('click', () => {
      from = {set, i, b};
      strip.replaceChildren(...all.map(o => { const p = o.querySelector('img'), d = document.createElement('div'), img = new Image(); img.loading = 'lazy'; img.alt = p.alt; img.sizes = '100vw'; img.srcset = p.srcset; img.src = p.src; d.append(img); return d; }));
      history.pushState({photo: 1}, ''); box.showModal(); go(strip, i, 'instant');
      seen?.disconnect(); seen = follow(strip, k => { words.textContent = all[k].querySelector('img').dataset.words; prev.disabled = !k; next.disabled = k === all.length - 1; from.i = k; });
    }));
  });
  addEventListener('popstate', () => { if (!box.open) return; box.close(); seen?.disconnect(); if (from.set.matches('.strip')) go(from.set, from.i, 'instant'); from.b.focus({preventScroll: true}); });
  box.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  box.querySelector('.x').addEventListener('click', shut);
  prev.addEventListener('click', () => go(strip, at(strip) - 1)); next.addEventListener('click', () => go(strip, at(strip) + 1));
  box.addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) { e.preventDefault(); go(strip, at(strip) + d); } });
  addEventListener('resize', () => { if (box.open) go(strip, from.i, 'instant'); });
}
