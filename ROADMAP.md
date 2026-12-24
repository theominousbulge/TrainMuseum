# The Grand Turntable: roadmap

Updated 24 December 2026. The engines and miniatures are finished. What is left is the museum around them, listed under [Museum improvements](#museum-improvements). Open `index.html` to play.

## Ground rules

- Controls stay as they are. It is always twilight.
- Opens by double-clicking: plain scripts, no build step, no internet.
- One engine drawn at a time, two only while the ring is moving. Engines are seen strictly in order, and the ends do not join up.
- At most 90 frames a second (`FRAME` in `src/player.js`). A screen that refreshes more slowly sets its own limit.
- At most 11 shadow lamps ([12 makes surfaces vanish](roadmap/12-lamps-breaks.jpg)). There are 3 now, however many engines are added.
- **Before putting an update online, raise the number in every `?v=6` in `index.html`.** Browsers keep files for ten minutes, and a mix of old and new files breaks the engines.
- `rnd()` is one shared random sequence, so adding or removing a call reshuffles what is built after it.
- Engines and tables are built in small steps, so that the loading dots keep moving and phones can build the next one between turns, so their builders are generators (`function*`) with a `yield` between small pieces of work. Call one with `yield*`. Forgetting that gives a broken model, not an error. Each has a fixed starting point in the random numbers (`dice` in its `exhibit` entry).
- `o.eng` and `o.table` of an exhibit exist only while `o.ready` is true.

## Where things are

| File | What it holds |
|---|---|
| `src/station.js` | Depot, passage and showroom. Sizes are in `ST` at the top |
| `src/station-app.js` | Turntable, buttons, lamps, announcements. Each engine is one `exhibit({...})` entry |
| `src/backstage.js` | Builds the engines and tables behind the loading screen, then draws everything once so nothing stutters later. A computer keeps all five; a phone keeps the one on show and the next, and builds only while the visitor stands still or waits |
| `src/travellers.js` | People, posters, sunbeams and station sounds |
| `src/depot.js` | Everything that furnishes the depot: benches, desk, booths, stalls, map wall, posters, banners, luggage, carts, the cat, and the town outside the windows |
| `src/jupiter.js` | The full-size Jupiter, modelled from photographs of the working replica. `src/american.js` still makes the tabletop ones |
| `src/workshop.js` | Tools shared by the full-size engines: paint, metal, bevelled parts, cast wheels, painted lettering |
| `src/rainhill.js`, `src/altoona.js` | The full-size Rocket and Pennsylvania 1187. `src/rocket.js` and `src/consolidation.js` still make the tabletop ones |
| `src/superpower.js`, `src/giants.js` | Berkshire (Pere Marquette 1225) and Big Boy (Union Pacific 4014), built from one pattern. `giants.js` holds what only the full-size ones have |
| `src/track.js` | The track under the engines: rail, sleepers, spikes and loose stone |
| `src/hills.js` | The Berkshires and Sherman Hill miniatures, built from one pattern |
| `src/scenery.js` | The shared scenery kit: trees, rocks, grass, houses, animals |
| `src/tunnels.js` | Tunnel hills and stone arches for the miniatures |
| `src/clockwork.js` | The gears, warning lamps and steam cylinders on the rear wall |
| `src/gallery.js` | Paintings, mirrors, panelling and clock in the auction room |
| `src/salon.js` | The auction room show: star dome, chandelier train, carpets, small lamps, searchlights, timeline, control desk |
| `src/spectacle.js` | Weather for each engine, mirror ball, northern lights, shooting stars, fireworks. One line per engine in `AIR` |
| `src/pianola.js` | The self-playing piano. The tune is written out as note names at the top |
| `src/settings.js` | Loaded first. Spots phones and holds their Low, Medium and High picture settings (`PICTURES`). `LITE` is null on a computer |
| `src/touch.js` | Phones only: thumb stick, looking, tapping, the button, the menu settings and the speed counter |
| `src/plaque.js`, `src/player.js`, `src/shadows.js` | Plaques; walking and the frame cap; shadows on the miniatures |

## Done

- Larger engine plaques with a gold line saying where the real engine (or, for Jupiter, the working replica) is kept.
- The curved back curtain moved out 0.8 m (`ST.OUT` in `src/station.js`), so the flat gear frame hangs clear of it.
- Every full-size engine modelled on a famous one from photographs: Stephenson's Rocket, Jupiter, Pennsylvania 1187, Pere Marquette 1225 and Union Pacific 4014.
- Real track under them: flat-bottomed rail with joints, tie plates and spikes, weathered sleepers, and about ten thousand loose stones.
- Jupiter rebuilt from photographs of the working replica: cab over the rear drivers, painted and gilded panels, polished brass, working rods and pumps.
- The auction room stands still while exhibits sweep round it on a make-believe ring, leaving and arriving through side curtains. Big Boy (about 26 m without her tender) fits.
- "Please stand clear" (recorded in `src/voice.js`) when the ring starts, one deep bell when it stops, and one crowd cheer for every miniature.
- Berkshire and Big Boy without tenders, rivetted, piped and with working valve gear.
- Both newer miniatures, low at the front, set to the left and turned toward the buttons.
- Tables lowered by 38 cm, and you can hop onto them. Tunnels run into rounded hills.
- Every miniature show lasts 10 seconds or less. Service dates are on the hanging board, the departures board and the plaques.
- One ring beam runs round the auction room on the columns. Ropes draw the side curtains back while the floor turns, so nothing passes through cloth.
- Depot travellers who talk, posters, sunbeams, quiet station sounds.
- A lamp swell at each reveal.
- Picture quality can now climb back up once after dropping.
- Working gears above the engines on the rear wall. They turn hard with the floor and gently while a miniature runs, with warning lamps, puffing cylinders, mist along the floor's edge and a slight tremor.
- The auction room walls: eight oil paintings and six portraits, all painted by the code, with mirrors, panelling, picture lamps and a ticking clock over the door.
- Footsteps that suit stone, carpet and boards. The depot echoes, the auction room is hushed, and station sounds reach it muffled.
- Old hall and unused trains removed. They are still in git under the tag `original-hall`.

## Museum improvements

Everything here is about the building, the people and the visit. The engines and miniatures are finished and stay as they are. Sizes: **S** is a quick job, **M** a proper session, **L** more than one. Items marked ★ would change the most for the effort.

**Order of work** (agreed 24 December 2026): the auction room and turntable moment in one chat and the depot in another, at the same time; then comfort and sound; then things to do; the people last, if at all.

**Working side by side:** the auction room chat puts new things in `src/salon.js` and the depot chat in `src/depot.js`. Neither edits the other's part of `src/station.js`.

**Speed check: passed (24 December 2026).** Measured live on the desktop PC (Radeon RX 9070 XT) at 2560 x 1440 with everything on. All rooms, all four turns, the miniatures and the Big Boy finale hold 90 fps. A typical frame needs 3 to 6 ms of processor time and 3 to 8 ms of graphics time; the limit is 11.1 ms. In the scenes measured, up to a third of frames arrive one screen refresh late, but an empty room does the same, so that is browser timing and not the scene. If the museum ever does need to be lighter, start with the floor reflection (about 1.5 ms of processor time).

### 1. The auction room

- [x] **A ceiling worth looking up at (S).** A real dome with twinkling railway constellations that turns with the floor, and a brass chandelier with a small train running round it.
- [x] **Richer carpet (S).** A woven round carpet with a medallion, and a matching runner through the passage.
- [x] **A timeline round the wall (M).** A band at waist height with one lamp for each year. The years of the engine on show light up.

### 2. The turntable moment

- [x] **Lights with intent (S).** The room dims, four searchlights find the arriving engine, then it warms again. The same happens once when a visitor first walks in. Chasing lamps in the passage, round the sign and along the floor.
- [x] **A better control desk (S).** Two gauges, a year counter that rolls between engines, a big lever that throws itself, and labelled buttons.
- [x] **A welcome for each engine (added 24 December).** Streamers for Rocket, sparks for Jupiter, autumn leaves for No. 1187, snow and northern lights for the Berkshire, gold leaf and fireworks for Big Boy. Each blows her own whistle on arrival. A mirror ball lights the room while the floor turns.
- [x] **One layout for all five displays (added 24 December).** The miniature stands a little to the left and faces the control desk, with its sign at its left end. The engine's plaque is in the middle. Set once, by `SEAT`, `ABOUT` and `SCENE` in `src/station-app.js`.

### 3. The people (fine for now)

- [ ] ★ **Finish the figures (M).** They have no faces and there are gaps at the shoulders. Keep them simple and charming: eyes, a moustache here and there, joined arms, varied coats and hats.
- [ ] ★ **Let them move (M).** Turning heads, shifting weight, checking a watch, a few strolling between the stalls. Nobody moves today.
- [ ] **Staff (M).** A ticket clerk, a newspaper seller, a porter with a trolley. The stalls are unattended.
- [ ] **More to say (S).** Several lines each, and different ones once you have seen an engine.

### 4. The depot

- [x] **Benches, desk and booths (M).** Curved slatted benches on iron legs, a round information desk with brass trim, lamps, papers and bells, and a panelled row of booths with a telephone in each.
- [x] **The wall by the street doors (S).** A painted map of the American railways with moving lights, a gilded sunrise above it, etched glass in the doors, and banners along the hall.
- [x] **Lived-in clutter (S).** Suitcases, trunks, mail sacks, a porter's trolley, umbrellas, a shoe-shine stand, a steaming coffee cart, notices, a weighing machine and a sleeping cat. (There were pigeons too; removed on request.)
- [x] **A view outside (M).** A town at dusk with rooftops, a water tower and a lit elevated train that passes, seen through new iron window frames.
- [x] **More posters (S).** Six more period designs, in gilt frames with small lamps.
- [x] **Extras.** Rebuilt ticket office and newsstand, leafy palms, brass rails in the floor leading to the engines, and a departures board that follows the engine on show. Pictures: `roadmap/depot-before-after/index.html`.

### 5. Things to do

- [ ] **A ticket that matters (M).** Buy it at the window and have it punched at each engine.
- [ ] **A newspaper to read (S).** A front page for each engine's year.
- [ ] **Telephones with callers (S).** A different short voice or message on each line.
- [ ] **Photo mode (S).** Hide the pointer and prompts, and save a picture.

### 6. Sound

- [x] **Music (S).** A pianola in the auction room plays The Entertainer (Joplin, 1902) with moving keys and a paper roll. Louder as you approach, quieter while the floor turns.
- [ ] **More announcements (M).** Named trains, and one about yours.

### 7. Comfort and running well

- [x] **Phones and tablets.** Landscape, with a stick for the left thumb, looking with the right and a button in the middle. Picture Low, Medium or High, look speed and a speed counter. Locked at 30 fps. Add `?phone=1` to the address to see it on a computer. Works well on a Pixel 9 Pro. Phones that cannot turn the page (iPhones, browsers inside chat apps) get the picture drawn on its side after a tap (`turned`, in `src/core.js` and `src/touch.js`).
- [x] **iPhones: working on an iPhone 15 Pro Max (24 December).** The first version crashed one with "A problem repeatedly occurred", which means too much memory. iPhones start on Low, and a phone that dies while loading goes to Low by itself.
- [x] **Less memory, faster opening (added 24 December).** On phones and computers, triangles share corners and the spare copies of shapes and pictures are thrown away (`slimShape` and `slimPictures` in `src/core.js`). Shapes: ordinary memory 404 MB to 24, graphics chip 404 MB to 183 on a computer and about 80 to 110 on a phone. Opening on the desktop PC: 8.3 seconds to about 6. (Building while visitors walked opened in 3.1, but made walking jerky: freezes of up to 82 thousandths of a second. Now the worst is 17.) If the graphics chip resets, the page has to be opened again.
- [x] **A quicker first visit (added 24 December).** The first time a browser opens the museum it has to build about 100 small graphics programs. They are now built side by side and nothing is drawn until they are ready, and the big drawing before the doors open is split into small parts (`rooms`, `engines` and `rehearseSlowly` in `src/backstage.js`). Made after a visitor's graphics chip (RTX 3070) was reset while loading; the cause of that reset is not proven.
- [ ] **Fewer draw commands (M, optional).** Measured on the desktop PC: 200 to 1,000 for each picture, taking 3.5 to 6 of the 11 thousandths of a second available. Each costs about 3.5 millionths, so halving them saves at most a quarter of that time, not half. Best place to start: the shadows of the stage (388 commands), which could be merged because shadows have no colours.
- [ ] **A settings menu for computers (M).** Volume, mouse speed, picture quality, and a frame limit of 60, 90 or none.
- [x] **Bigger plaque text that stays (added 24 December).** It stays up wherever the visitor walks until E is pressed again (a tap on phones), says so at the bottom, and nothing else can be used meanwhile. `showCard` in `src/player.js`.
- [ ] **Easier to read and use (M).** Captions for announcements, less camera sway, a controller.
- [ ] **Remember the visit (S).** Settings and engines already seen survive closing the page.

### Decided against

- A staged auction with an auctioneer and bidders.
- The late train as an ending.
- Tuning for the laptop. The desktop PC is the benchmark.
