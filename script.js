const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');

window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 30), { passive: true });
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const dayAfter = new Date(today);
dayAfter.setDate(today.getDate() + 2);
const dateValue = date => date.toISOString().slice(0, 10);
const checkin = document.querySelector('[name="checkin"]');
const checkout = document.querySelector('[name="checkout"]');
checkin.min = dateValue(today);
checkin.value = dateValue(tomorrow);
checkout.min = dateValue(dayAfter);
checkout.value = dateValue(dayAfter);
checkin.addEventListener('change', () => {
  const next = new Date(`${checkin.value}T12:00:00`);
  next.setDate(next.getDate() + 1);
  checkout.min = dateValue(next);
  if (!checkout.value || checkout.value <= checkin.value) checkout.value = dateValue(next);
});

document.querySelector('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    'Hello Hotel Orange Classic!',
    `My name is ${data.get('name')}.`,
    `I would like to check availability from ${data.get('checkin')} to ${data.get('checkout')} for ${data.get('guests')}.`,
    `Room preference: ${data.get('room')}.`,
    'Please share the available options and direct rate. Thank you!'
  ].join('\n');
  window.open(`https://wa.me/918791320001?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

const lightbox = document.querySelector('#lightbox');
const lightboxImage = lightbox.querySelector('img');
document.querySelectorAll('.gallery-item').forEach(item => item.addEventListener('click', () => {
  lightboxImage.src = item.dataset.full;
  lightbox.showModal();
}));
lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
document.querySelector('#year').textContent = new Date().getFullYear();
