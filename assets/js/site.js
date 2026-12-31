// Menu, reveal on scroll, booking form. Works without the 3D part.
import {picked} from './prices.js';
const $ = s => document.querySelector(s), PHONE = '917676510000';
const nav = $('.nav'), burger = $('.burger');
burger?.addEventListener('click', () => { const on = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', on); });
nav?.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
// a tap outside the open menu, or Escape, closes it
const shut = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); };
addEventListener('pointerdown', e => { if (nav?.classList.contains('open') && !e.target.closest('.nav')) shut(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) { shut(); burger.focus(); } });
// a link to a far part of the page goes there at once: a smooth ride would run through the whole opening
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="#"]'), url = a && new URL(a.href), to = url && url.pathname === location.pathname && !url.search && url.hash.length > 1 && document.querySelector(url.hash); if (!to) return;
  e.preventDefault(); const far = Math.abs(to.getBoundingClientRect().top) > innerHeight * 2.5; to.scrollIntoView({behavior: far ? 'instant' : 'auto'}); history.replaceState(null, '', url.hash);
});
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .15});
document.querySelectorAll('.rise').forEach(e => io.observe(e));

const form = $('#booking-form');
if (form) {
  const day = (d, n = 0) => { const x = new Date(d); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const {checkin, checkout, name, guests, kids} = form.elements, nice = s => new Date(s + 'T12:00').toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'});
  const adds = () => [...form.querySelectorAll('[name=add]:checked')].map(o => o.value);
  checkin.min = day(Date.now()); checkin.value = day(Date.now(), 1); checkout.min = checkout.value = day(Date.now(), 2);
  checkin.addEventListener('change', () => { if (!checkin.value) return; const n = day(checkin.value + 'T12:00', 1); checkout.min = n; if (!checkout.value || checkout.value < n) checkout.value = n; });
  const want = new URLSearchParams(location.search).get('room'); if (want) { const o = [...form.querySelectorAll('[name=room]')].find(o => o.dataset.id === want); if (o) o.checked = true; }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = ['Hello Hotel Orange Classic!', `My name is ${name.value.trim()}.`, `Check-in: ${nice(checkin.value)}`, `Check-out: ${nice(checkout.value)}`, `Adults: ${guests.value > 12 ? 'more than 12' : guests.value}`, ...(+kids.value ? [`Children 6 to 11: ${kids.value}`] : []), `Room: ${form.querySelector('[name=room]:checked').value}`, ...(picked.text ? [picked.text] : []), ...(adds().length ? [`Also: ${adds().join(', ')}`] : []), picked.text ? (adds().length ? 'Please confirm the room and tell me the price of the rest.' : 'Please confirm the room.') : adds().length ? 'Is it available, and what are the direct prices?' : 'Is it available, and what is the direct price?'].join('\n');
    const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`; form.querySelector('.sent a').href = url; form.querySelector('.sent').hidden = false; window.open(url, '_blank', 'noopener');
  });
}
