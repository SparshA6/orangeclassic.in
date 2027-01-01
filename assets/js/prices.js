// Live prices and free rooms for the booking form and the room tiles, from the hotel's own server (GET /public/stay).
// The form works without it: then the guest just sends the dates.
const HOST = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:38938' : 'https://hotel-fund-manager.onrender.com';
const form = document.querySelector('#booking-form');
export const rupees = n => '₹' + n.toLocaleString('en-IN');
export const picked = {};   // what the chosen room costs, for the WhatsApp message

if (form) {
  const {checkin, checkout, guests, kids} = form.elements, state = form.querySelector('[data-r=state]'), box = form.querySelector('.picks');
  const radios = [...form.querySelectorAll('[data-type]')], tiles = [...document.querySelectorAll('.now')], kept = new Map();
  const short = s => new Date(s + 'T12:00').toLocaleDateString('en-IN', {day: 'numeric', month: 'short'});
  let turn = 0, wait = 0, answer = null;
  // a room type can be sold as two (Deluxe Family with other beds): the first one with a price counts
  const of = keys => { const l = keys.split(',').map(k => answer?.types[k]).filter(Boolean); return l.find(t => t.total) || l[0]; };
  const nights = n => `${n} night${n > 1 ? 's' : ''}`;
  const many = (r, t) => t.count < 2 ? '' : r.value === 'Dorm bed' ? `${t.count} beds, ` : `${t.count} rooms, `;

  const choose = () => {
    const r = radios.find(r => r.checked), t = r && of(r.dataset.type);
    picked.text = t?.total ? `Price on your website: ${many(r, t)}${rupees(t.total)} for ${nights(answer.nights)}, GST included` : '';
  };
  const show = () => {
    for (const r of radios) {
      const t = answer && of(r.dataset.type), i = r.parentElement.querySelector('i');
      i.textContent = !t ? '' : t.total ? `${many(r, t)}${rupees(t.total)}${t.status === 'last' ? ', last ones' : ''}` : t.status === 'full' ? 'Full' : 'Ask us';
      r.disabled = t?.status === 'full'; r.parentElement.classList.toggle('full-up', r.disabled);
      if (r.disabled && r.checked) form.querySelector('.any input').checked = true;
    }
    for (const p of tiles) {
      const all = answer ? p.dataset.types.split(' ').map(of).filter(Boolean) : [], priced = all.filter(t => t.total).sort((a, b) => a.total - b.total)[0];
      p.hidden = !all.length || !(priced || all.every(t => t.status === 'full'));
      if (!p.hidden) p.textContent = priced ? `${priced.count > 1 ? `${priced.count} ${p.dataset.types.startsWith('dorm') ? 'beds' : 'rooms'}, ` : ''}${rupees(priced.total)} for ${nights(answer.nights)} from ${short(answer.in)}, GST included` : `Full on ${short(answer.in)}`;
    }
    choose();
  };
  const say = (t, busy) => { state.textContent = t; box.classList.toggle('busy', !!busy); };

  async function load() {
    const my = ++turn; if (!checkin.value || !checkout.value || checkout.value <= checkin.value) return;
    const q = new URLSearchParams({in: checkin.value, out: checkout.value, adults: guests.value, kids: kids.value}).toString();
    say('Checking free rooms', true);
    try {
      let a = kept.get(q);
      if (!a || Date.now() - a.at > 60000) {
        const r = await fetch(`${HOST}/public/stay?${q}`, {signal: AbortSignal.timeout?.(15000)}); a = {...await r.json(), at: Date.now()};
        if (!r.ok && a.error !== 'staff') throw Error(a.error); kept.set(q, a);
      }
      if (my !== turn) return;
      answer = a.types ? a : null; show();
      if (!answer) return say('For a stay this long, this far ahead or a group this big, send us the details and we work out a price.');
      const left = Object.values(a.types).some(t => t.total), who = +guests.value + +kids.value;
      say(left ? `${short(a.in)} to ${short(a.out)}, ${nights(a.nights)}, ${who} guest${who > 1 ? 's' : ''}. Prices for the whole stay when you book direct, GST included.` : Object.values(a.types).some(t => t.status === 'ask') ? `Prices from ${short(a.in)} to ${short(a.out)} are not set yet. Send us your dates and we reply with the price.` : `Nothing is free online from ${short(a.in)} to ${short(a.out)}. Message us, we may still find you a room.`);
    } catch {
      if (my !== turn) return;
      answer = null; show(); say('Prices are not loading right now. Send your dates and we reply with the price.');
    }
  }
  form.addEventListener('change', e => { if (e.target.name === 'room') return choose(); if (['checkin', 'checkout', 'guests', 'kids'].includes(e.target.name)) { picked.text = ''; turn++; clearTimeout(wait); wait = setTimeout(load, 250); } });
  // the first look waits until the guest is near the rooms or the form, so the opening has the connection to itself
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); load(); } }, {rootMargin: '900px'});
  for (const el of document.querySelectorAll('#stay,#booking')) near.observe(el);
}
