# orangeclassic.in

Static site on GitHub Pages (branch `main`, domain from `CNAME`). No server needed.

- See it locally: `npm install`, `npm run serve`, open http://localhost:4173
- Texts and rooms: `categories.json` (room categories and which 3D rooms show them) and `tools/build.mjs` (everything else), then `npm run build`. `index.html` and `rooms/*/index.html` are made by the build, do not edit them.

## Add a new 3D room

1. `node tools/add-room.mjs "C:/HOC/3D Models/HOC_x_Room_yyy.zip" yyy` (add the folder name inside "Project files" if the zip holds several). It needs the `web` folder and the `Pictures` folder in the zip.
2. Add it to the right category in `categories.json`, under `looks` (`room` is the name you gave it in step 1; several rooms in one category become Example 1, 2, ...). `cover` is a picture name in `assets/rooms/yyy/pics` without `.webp`. `"soon": true` marks a category that can't be booked yet.
3. `npm run build`, look at it, commit and push.

The flight on the home page (`assets/js/home.js`, list `way`) is made for room 101.
Three.js (MIT), Figtree (OFL), Phosphor icons (MIT). Pictures and models: the hotel's own.

## The opening scene
- `assets/js/market.js`: basket, oranges and table, built in code, in front of the terrace view.
- `assets/js/orange.js`: the orange that rolls. It can still peel (`open`), which the page no longer uses: the owner wanted only the roll (1 Jan 2027).
- `assets/js/dew.js`: the water. The page uses still drops (`beadsOn`); `makeDew` has running ones, for a close-up.
- `assets/js/home.js`: the camera and the roll. `LANE` is how far in front of the basket the orange rolls; `at(-.62)` to `at(.62)` are its first and last place across the screen.
- To look at a moment without scrolling, in the browser console: `__home.at(0)` is the start, `1` the end.
- `assets/view.webp`: the evening view from the terrace, from the owner's picture (`C:\HOC\3D Models\Golden Sunset Over Riverside Hill Town.png`, improved with AI from their film); `tools/view.py` adds the sky above it. `RIVER` in `market.js` says where the water glitters.
- `assets/tex/`: the painted skin and wood, saved so that phones need not paint them. After changing one in the code, open the page with `?paint`, and save the canvases in `window.__tex` to that folder as webp.

## Room tiles, extras and map (home page)
- `categories.json`: `shots` = the pictures on a category's tile, `[room, picture, words]`, first one is the big one. A category without pictures has `plan` (its beds) and gets a drawing; when its 3D room or photos arrive, add `shots` and `looks` and remove `plan`.
- `EXTRAS` in `tools/build.mjs`: rafting, scooty, bungee, taxi. Each opens WhatsApp with a message; the same names are choices in the booking form.
- The map is Google's walking route from the hotel to Bajrang Setu.

## Live prices and free rooms

`assets/js/prices.js` asks the hotel server (`GET /public/stay`, code in the app's repository: `backend/website_rates.js`) for the dates in the booking form.
The server gives the same direct price as the app's Find rooms and the WhatsApp assistant (Rates tab, extra person, direct discount) and only says free, last ones or full.
`sell` in `categories.json` links a category to the app's room types. Without the server the form still works: guests send their dates and staff reply.
On this PC the page asks a local test server on port 38938 instead (`tools/localbe.sh` in the app's repository).
