// Builds index.html, one page per room category, and the sitemap from categories.json. Run: npm run build
import fs from 'node:fs';
import path from 'node:path';
const root = path.join(import.meta.dirname, '..'), rooms = JSON.parse(fs.readFileSync(path.join(root, 'categories.json'), 'utf8'));
const SITE = 'https://orangeclassic.in', PHONE = '+91 76765 10000', TEL = '+917676510000', WA = 'https://wa.me/917676510000', MAP = 'https://maps.google.com/?cid=5789455863353831127';
const icon = n => fs.readFileSync(path.join(root, 'node_modules/@phosphor-icons/core/assets/bold', n + '-bold.svg'), 'utf8').replace('<svg ', '<svg class="i" aria-hidden="true" ');
const pic = (look, n, small) => `/assets/rooms/${look.room}/pics/${n || look.cover}${small ? '-s' : ''}.webp`, first = rooms[0].looks[0], dorm = rooms.find(r => r.id === 'dorm').looks[0];
const waLink = t => `${WA}?text=${encodeURIComponent(t)}`;

const head = ({title, desc, url, image, extra = '', early = ''}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${url}">
<meta name="theme-color" content="#ffb920">
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon-192.png"><link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
${early}<script type="importmap">{"imports":{"three":"/assets/vendor/three.module.min.js","three/addons/":"/assets/vendor/addons/"}}</script>
${extra}</head>`;

// what the opening needs, asked for at once instead of one after another
const EARLY = `<link rel="preload" href="/assets/view.webp" as="image" type="image/webp" crossorigin fetchpriority="high">\n<link rel="preconnect" href="https://hotel-fund-manager.onrender.com" crossorigin>\n`;
const PRE = ['vendor/three.module.min.js', 'js/home.js', 'js/orange.js', 'js/dew.js', 'js/market.js', 'js/prices.js'].map(f => `<link rel="modulepreload" href="/assets/${f}">`).join('') + '\n';
const HI = waLink('Hello Hotel Orange Classic! I have a question about a room.');
const nav = `<a class="skip" href="#main">Skip to content</a>
<header class="nav"><a class="logo" href="/"><img src="/assets/logo.webp" width="42" height="42" alt=""><span>Orange Classic</span></a>
<div class="quick"><a class="call" href="tel:${TEL}" aria-label="Call us on ${PHONE}">${icon('phone')}<span>${PHONE}</span></a><a href="${HI}" target="_blank" rel="noopener" aria-label="Message us on WhatsApp">${icon('whatsapp-logo')}<span>WhatsApp</span></a></div>
<button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu">${icon('list')}</button>
<nav id="menu" aria-label="Main"><a href="/#stay">Stay</a><a href="/#experience">Experience</a><a href="/#location">Location</a><a class="btn dark" href="/#booking">Check dates</a></nav></header>`;

const footer = `<footer><div class="foot"><p>Hotel Orange Classic<br>Across the Laxman Jhula bridge, 13-storey temple side, near the taxi stand, Rishikesh, Uttarakhand 249302</p>
<p><a href="tel:${TEL}">${PHONE}</a><br><a href="${HI}">WhatsApp</a><br><a href="${MAP}">Google Maps</a></p>
<p class="small">Room pictures come from 3D models of our real rooms. Rooms in one category differ in layout and colours, and sizes are approximate.</p></div>
<div class="wordmark" aria-hidden="true">Orange Classic</div></footer>
<dialog class="viewer" aria-label="Photos"><div class="strip"></div><p></p><button type="button" class="x" aria-label="Close">${icon('x')}</button><button type="button" class="prev" aria-label="Previous photo">${icon('caret-left')}</button><button type="button" class="next-pic" aria-label="Next photo">${icon('caret-right')}</button></dialog>
<script type="module" src="/assets/js/photos.js"></script>`;

const FAQ = [
  ['When can I check in and out?', 'Check-in is from 12 noon and check-out is by 10 am. Reception is open all night. Early check-in and late check-out depend on availability and cost 10% of one night’s rate per hour, unless booked in advance.'],
  ['Which ID do I need?', 'Every adult needs a valid photo ID: Aadhaar, driving licence or voter ID. A PAN card is not accepted. Guests from abroad need their passport and visa. Guests under 18 must stay with an adult family member or guardian.'],
  ['Is there parking?', 'There is paid parking nearby, about ₹200 to ₹300 for 12 hours. The lanes around Laxman Jhula are for walking, so call us when you are close and we will guide you.'],
  ['What about smoking, alcohol and pets?', 'No smoking in the rooms, and no alcohol or drugs in the hotel. Pets can’t stay. Please keep the noise low after 10 pm.'],
  ['Do the rooms have AC?', 'Most rooms do. It does not run during a power cut. The dorm has no AC. Ask us about your dates if it matters to you.'],
  ['Do you serve food?', 'Yes, room service with vegetarian food.']
];

// what lies in the pit: text, size, colour. No text is a plain orange.
const PIT = [['Rafting', 135, 'ink'], ['', 74], ['Boating', 108, 'white'], ['', 52], ['Safari', 100, 'pith'], ['Rooftop', 112, 'leaf'], ['', 90], ['Reception 24 hours', 118, 'white'], ['', 44], ['Veg room service', 106, 'ink'], ['Free Wi-Fi', 92, 'pith'], ['', 60], ['', 48]];

// Beds seen from above, for categories without a 3D room yet
const plan = beds => { let x = 26; const g = beds.map(b => { const w = b === 'double' ? 150 : 84, r = `<g transform="translate(${x} 30)"><rect width="${w}" height="196" rx="12" fill="#5a2a14"/><rect x="5" y="14" width="${w - 10}" height="178" rx="9" fill="#fffdf9"/>${(w > 100 ? [14, 79] : [16]).map(px => `<rect x="${px}" y="24" width="${w > 100 ? 57 : 52}" height="34" rx="10" fill="#efe3cd"/>`).join('')}<path d="M5 82h${w - 10}v101a9 9 0 0 1-9 9H14a9 9 0 0 1-9-9z" fill="#ff6a00"/><path d="M5 82h${w - 10}v18H5z" fill="#ffb920"/></g>`; x += w + 24; return r; }).join(''); return `<svg data-w="${x}" viewBox="0 0 ${x + 2} 256" aria-hidden="true"><rect x="3" y="3" width="${x - 4}" height="250" rx="16" fill="#ffe7bd" stroke="#2b1307" stroke-width="6"/>${g}</svg>`; };
const bedsText = beds => ['double', 'single'].map(t => [beds.filter(b => b === t).length, t]).filter(([n]) => n).map(([n, t]) => `${n} ${t} bed${n > 1 ? 's' : ''}`).join(' and ');
// Things the desk books for guests: [name, icon, line, colour, words for the WhatsApp message]
const EXTRAS = [['Rafting', 'waves', 'Down the Ganga with a local crew.', 'or', 'river rafting'], ['Scooty', 'moped', 'Rent one and ride where you like.', 'white', 'a scooty on rent'], ['Bungee', 'parachute', 'Pick a day. We book the jump.', 'cream', 'a bungee jump'], ['Taxi', 'taxi', 'Station, airport or a day out.', 'ink', 'a taxi']];
const ask = w => `https://wa.me/${WA.match(/\d{12}/)[0]}?text=${encodeURIComponent(`Hello Hotel Orange Classic! I would like to book ${w}.\nDate: \nPeople: \nWhat is the price?`)}`;
// Google shows the walk itself, so no distance is claimed here
const walk = to => `https://www.google.com/maps/dir/?api=1&amp;origin=Hotel+Orange+Classic+Rishikesh&amp;destination=${encodeURIComponent(to)}&amp;travelmode=walking`;
const tile = r => {
  const at = ([room, n], small) => `/assets/rooms/${room}/pics/${n}${small ? '-s' : ''}.webp`;
  return `<article class="tile rise" id="stay-${r.id}">${r.shots ? `<div class="big strip" data-photos="${r.name}">${r.shots.map(s => `<button type="button" aria-label="Open this photo full screen: ${s[2]}"><img src="${at(s, true)}" srcset="${at(s, true)} 800w, ${at(s)} 1600w" sizes="(max-width:860px) 92vw, 55vw" width="800" height="500" loading="lazy" alt="${r.name}: ${s[2]}" data-words="${s[2]}"></button>`).join('')}</div>
<div class="thumbs" role="group" aria-label="Pictures of the ${r.name}">${r.shots.map((s, i) => `<button type="button" aria-pressed="${!i}" aria-label="${s[2]}"><img src="${at(s, true)}" width="160" height="100" loading="lazy" alt=""></button>`).join('')}</div>`
    : `<div class="big plans">${r.plan.map(p => `<figure style="flex:${plan(p).match(/data-w="(\d+)/)[1]} 1 0">${plan(p)}<figcaption>${bedsText(p)}</figcaption></figure>`).join('')}</div><p class="soonpic">No pictures here yet. Ask us on WhatsApp and we will send photos.</p>`}
<div class="what"><h3>${r.name}</h3><p class="kind">${r.kind}</p><p>${r.line}</p><p class="now" data-types="${r.sell.map(s => s[0]).join(' ')}" hidden></p><div class="go"><a class="btn dark" href="/rooms/${r.id}/">${r.looks.length ? 'Walk in' : 'See details'} ${icon('arrow-right')}</a><a class="btn line" href="/?room=${r.id}#booking">Check dates</a></div></div></article>`;
};

const jsonld = {
  '@context': 'https://schema.org', '@type': 'Hotel', name: 'Hotel Orange Classic', url: SITE + '/', telephone: TEL, image: SITE + pic(first), hasMap: MAP, checkinTime: '12:00', checkoutTime: '10:00', petsAllowed: false,
  address: {'@type': 'PostalAddress', streetAddress: 'Across the Laxman Jhula bridge, 13-storey temple side, near taxi stand, Laxman Jhula', addressLocality: 'Rishikesh', addressRegion: 'Uttarakhand', postalCode: '249302', addressCountry: 'IN'},
  amenityFeature: ['Free Wi-Fi', 'Room service', '24-hour reception', 'Rooftop'].map(name => ({'@type': 'LocationFeatureSpecification', name, value: true}))
};

const home = `${head({title: 'Hotel Orange Classic | Stay near Laxman Jhula, Rishikesh', desc: 'Peel open our rooms in 3D before you book. A friendly, budget hotel near Laxman Jhula in Rishikesh with private rooms, balconies and an 8-bed dorm.', url: '/', image: pic(first), early: EARLY, extra: `${PRE}<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n`})}
<body class="home">
${nav}
<main id="main">
<section class="story" id="gallery" aria-label="A Deluxe Double in 3D"><div class="stage" data-r="stage">
  <h1 class="title"><span>Orange</span> <span>Classic</span></h1>
  <canvas data-r="c" aria-hidden="true"></canvas>
  <img class="poster" src="${pic(first)}" alt="A Deluxe Double room" loading="lazy">
  <div class="flash"></div>
  <div class="hello"><p>Private rooms and dorm beds by Laxman Jhula, Rishikesh. See your room in 3D, then book direct.</p><a class="btn dark" href="#booking">Check dates</a><a class="btn line" href="#stay">See the rooms</a></div>
  <p class="say" data-at=".25 .37"><b>A Deluxe Double.</b> One of our real rooms, rebuilt in 3D.</p>
  <p class="say" data-at=".43 .53"><b>Come in.</b> Shoes off, bag down.</p>
  <p class="say" data-at=".56 .68"><b>Double bed,</b> fresh sheets, a very warm blanket.</p>
  <p class="say" data-at=".73 .83"><b>Now the good part.</b></p>
  <p class="say" data-at=".88 1.03"><b>Your own balcony.</b> This one has two. The street outside is simplified.</p>
  <div class="pill" role="status"><span data-r="msg">Loading the room</span></div>
  <div hidden><div data-r="load"></div><div data-r="bar"><i></i></div><div data-r="views"></div></div>
</div></section>

<section class="stay" id="stay"><h2>Pick your room</h2>
<div class="tiles">${rooms.map(tile).join('\n')}</div></section>

<section class="exp" id="experience"><h2 class="rise">Sleep here.<br>Get soaked out there.</h2>
<p class="lead rise">Tell us what you want to do and we book it. Boating and safaris too. Reception is up 24 hours.</p>
<div class="extras rise">${EXTRAS.map(([n, i, l, c, w]) => `<a class="extra ${c}" href="${ask(w)}" target="_blank" rel="noopener">${icon(i)}<strong>${n}</strong><span>${l}</span><b>Ask on WhatsApp ${icon('arrow-right')}</b></a>`).join('')}</div>
<div class="pit" role="img" aria-label="Oranges you can throw: rafting, boating, safari, rooftop, 24-hour reception, veg room service, free Wi-Fi">${PIT.map(([t, r, c]) => t ? `<div class="ball ${c}" data-r="${r}"><span>${t}</span></div>` : `<div class="ball fruit" data-r="${r}" data-roll="1"></div>`).join('')}</div>
<a class="solo rise" href="/rooms/dorm/"><img src="${pic(dorm, 'berth')}" alt="A lower bunk in the dorm with its own light, socket and curtain" loading="lazy" width="1600" height="1000"><span><strong>Travelling alone?</strong>Take one bunk. It has a curtain, a light and a socket of its own. ${icon('arrow-right')}</span></a></section>

<section class="where" id="location"><img class="roller" src="/assets/orange.webp" alt="" width="320" height="320"><div class="map rise"><iframe title="Map: the walk from Hotel Orange Classic to Bajrang Setu" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?saddr=Hotel+Orange+Classic+Rishikesh&amp;daddr=Bajrang+Setu+Rishikesh&amp;dirflg=w&amp;output=embed"></iframe></div>
<div class="rise"><h2>Right by the bridge</h2><p>We are in the main market at Laxman Jhula, on the 13-storey temple side, near the taxi stand. Rishikesh, Uttarakhand 249302.</p>
<ul class="near"><li>${icon('bridge')}<span><strong>Bajrang Setu and Laxman Jhula</strong>The bridges are very close by. <a href="${walk('Bajrang Setu, Rishikesh')}" target="_blank" rel="noopener">See the walk</a></span></li><li>${icon('waves')}<span><strong>The Ganga</strong>The river is just as close.</span></li><li>${icon('storefront')}<span><strong>Main market</strong>Shops and food are right outside.</span></li></ul>
<ul class="dist"><li><b>15 km</b> by car from Yog Nagari Rishikesh station</li><li><b>29 km</b> by car from Dehradun airport</li></ul>
<a class="btn dark" href="${MAP}" target="_blank" rel="noopener">${icon('map-pin')} Open in Maps</a></div></section>

<section class="book" id="booking"><div class="juice" aria-hidden="true"><svg viewBox="0 0 2400 80" preserveAspectRatio="none"><path d="M0 40Q150 0 300 40T600 40T900 40T1200 40T1500 40T1800 40T2100 40T2400 40V80H0Z"/></svg></div><div class="rise"><h2>Check your dates</h2><p>See which rooms are free and the price for booking direct. Then send it to us on WhatsApp and we confirm. You pay nothing on this website.</p><p class="reach"><a class="btn dark" href="tel:${TEL}">${icon('phone')} Call ${PHONE}</a><a class="btn line" href="${HI}" target="_blank" rel="noopener">${icon('whatsapp-logo')} WhatsApp</a></p></div>
<form id="booking-form" class="rise">
  <label>Check-in<input type="date" name="checkin" required></label><label>Check-out<input type="date" name="checkout" required></label>
  <label>Adults<select name="guests" required>${Array.from({length: 12}, (_, i) => `<option${i === 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}<option value="13">More than 12</option></select></label>
  <label>Children 6 to 11<select name="kids">${[0, 1, 2, 3, 4].map(n => `<option>${n}</option>`).join('')}</select></label>
  <p class="full tip">Guests aged 12 and over count as adults. Tell us about children under 6 in your message.</p>
  <fieldset class="full picks"><legend>Room</legend><p class="state" role="status" data-r="state">Send your dates and we reply with the price.</p>
  <label class="any"><input type="radio" name="room" value="Any free room" checked><span><b>Any free room</b></span></label>${rooms.flatMap(r => r.sell.map(([keys, n]) => `<label><input type="radio" name="room" value="${n}" data-id="${r.id}" data-type="${keys}"><span><b>${n}</b><i></i></span></label>`)).join('')}</fieldset>
  <fieldset class="full adds"><legend>Add to your stay</legend>${EXTRAS.map(([n]) => `<label><input type="checkbox" name="add" value="${n}"><span>${n}</span></label>`).join('')}</fieldset>
  <label class="full">Your name<input type="text" name="name" autocomplete="name" required maxlength="80"></label>
  <button class="btn dark full" type="submit">${icon('whatsapp-logo')} Ask on WhatsApp</button>
  <p class="sent full" role="status" hidden>WhatsApp should be open now. If not, <a href="${WA}" target="_blank" rel="noopener">open the message here</a>. Your room is booked only once we confirm it.</p>
</form></section>

<section class="faq"><h2 class="rise">Before you come</h2><div class="rise">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
</main>
${footer}
<script type="module" src="/assets/js/site.js"></script><script type="module" src="/assets/js/fun.js"></script><script type="module" src="/assets/js/home.js"></script>
</body></html>
`;

const picsOf = l => fs.readdirSync(path.join(root, 'assets/rooms', l.room, 'pics')).filter(f => !f.endsWith('-s.webp')).map(f => f.slice(0, -5)).sort((a, b) => a === l.cover ? -1 : b === l.cover ? 1 : a.localeCompare(b, 'en', {numeric: true}));
const words = s => { const t = s.replace(/^\d+-/, '').replace(/-/g, ' ').replace(/^tvwall$/, 'TV wall').replace(/\btv\b/g, 'TV').replace(/\bac\b/g, 'AC').replace(/\bwc\b/g, 'WC').replace(/(\w)(\d)$/, '$1 $2'); return t[0].toUpperCase() + t.slice(1); };
const page = (r, i) => {
  const next = rooms[(i + 1) % rooms.length], nl = next.looks[0], [l] = r.looks, many = r.looks.length > 1;
  return `${head({title: `${r.name}${r.soon ? '' : ' room'}${l ? ' in 3D' : ''} | Hotel Orange Classic, Rishikesh`, desc: `${r.name} at Hotel Orange Classic near Laxman Jhula, Rishikesh. ${r.line}`, url: `/rooms/${r.id}/`, image: pic(l || first)})}
<body class="room">
${nav}
<main id="main">
${l ? `<section class="walk" data-looks="${r.looks.map(x => x.room).join(' ')}" aria-label="3D walk-through"><div class="view" data-r="stage"><canvas data-r="c" tabindex="0" aria-label="3D room. Drag to look around. Arrow keys or W A S D to walk. Tap the floor to move there."></canvas>
<div class="load" data-r="load"><img src="${pic(l, '', true)}" alt=""><div><span data-r="msg" role="status">Loading the room</span><div class="bar" data-r="bar"><i></i></div></div></div>
${many ? `<div class="looks" role="group" aria-label="Rooms of this category">${r.looks.map((x, k) => `<a href="?look=${k + 1}"${k ? '' : ' aria-current="true"'}>Example ${k + 1}</a>`).join('')}</div>` : ''}<p class="hint">Drag to look. Tap the floor to walk.</p><div class="views" data-r="views" role="group" aria-label="Viewpoints"></div></div></section>` : ''}
<section class="about${l ? '' : ' first'}"><div><h1>${r.name}</h1><p class="lead">${r.line}</p>${r.soon ? '<p class="soon">This room can’t be booked yet.</p>' : `<a class="btn dark" href="/?room=${r.id}#booking">Check dates</a>`}</div>
<div><ul class="facts"><li><b>${r.kind}</b></li>${l ? `<li><b>${many ? 'From about' : 'About'} ${l.size}</b></li>` : ''}${r.has.map(h => `<li>${h}</li>`).join('')}</ul><p class="note">${l ? r.soon ? '' : r.id === 'dorm' ? 'We have two of these dorm rooms.' : `The 3D ${many ? 'rooms are examples' : 'room is an example'}. Others in this category differ in layout and colours.` : 'We are still making the 3D model of this category. Ask us on WhatsApp for photos.'}</p></div></section>
${l ? `<section class="shots" data-photos="${r.name}">${r.looks.flatMap((x, k) => picsOf(x).slice(0, many ? 6 : 12).map(n => [x, n, (many ? `Example ${k + 1}: ` : '') + (many ? words(n).toLowerCase().replace(/\b(ac|wc|tv)\b/g, m => m.toUpperCase()) : words(n))])).map(([x, n, t]) => `<figure><button type="button" aria-label="Open this photo full screen: ${t}"><img src="${pic(x, n, true)}" srcset="${pic(x, n, true)} 800w, ${pic(x, n)} 1600w" sizes="(max-width:800px) 88vw, 46vw" width="800" height="500" loading="lazy" alt="${t}" data-words="${t}"></button><figcaption>${t}</figcaption></figure>`).join('')}</section>` : ''}
<a class="next${nl ? '' : ' plain'}" href="/rooms/${next.id}/">${nl ? `<img src="${pic(nl)}" alt="" loading="lazy">` : ''}<span>Next: ${next.name} ${icon('arrow-right')}</span></a>
</main>
${footer}
<script type="module" src="/assets/js/site.js"></script>${l ? '<script type="module" src="/assets/js/walk.js"></script>' : ''}
</body></html>
`;
};
fs.writeFileSync(path.join(root, 'index.html'), home);
rooms.forEach((r, i) => { const d = path.join(root, 'rooms', r.id); fs.mkdirSync(d, {recursive: true}); fs.writeFileSync(path.join(d, 'index.html'), page(r, i)); });
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...rooms.map(r => `/rooms/${r.id}/`)].map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('built', rooms.length + 1, 'pages');
