// Category page: mounts the walk-through of the example named in the page (?look=2 for the second one).
const stage = document.querySelector('.walk'), looks = stage.dataset.looks.split(' '), n = Math.min(looks.length, Math.max(1, +new URLSearchParams(location.search).get('look') || 1)) - 1;
stage.querySelectorAll('.looks a').forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
if (n) stage.querySelector('.load img').src = document.querySelectorAll(`.shots img[src*="/rooms/${looks[n]}/"]`)[0].getAttribute('src');
try { const {mount} = await import(`../rooms/${looks[n]}/room.js`); window.__room = await mount(stage); stage.classList.add('ready'); }
catch (e) { console.error(e); stage.classList.add('failed'); }
