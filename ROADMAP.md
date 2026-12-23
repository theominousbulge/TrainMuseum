# The Grand Turntable: roadmap

Updated 22 December 2026. Rough versions of everything planned so far are in. From here it is polish, in whatever order you like. Open `index.html` to play.

## Ground rules

- Controls stay as they are. It is always twilight.
- Opens by double-clicking: plain scripts, no build step, no internet.
- One engine drawn at a time, two only while the ring is moving. Engines are seen strictly in order, and the ends do not join up.
- At most 60 frames a second.
- At most 11 shadow lamps ([12 makes surfaces vanish](roadmap/12-lamps-breaks.jpg)). There are 3 now, however many engines are added.
- `rnd()` is one shared random sequence, so adding or removing a call reshuffles what is built after it.

## Where things are

| File | What it holds |
|---|---|
| `src/station.js` | Depot, passage and showroom. Sizes are in `ST` at the top |
| `src/station-app.js` | Turntable, buttons, lamps, announcements. Each engine is one `exhibit({...})` entry |
| `src/travellers.js` | People, posters, sunbeams and station sounds |
| `src/superpower.js` | Berkshire and Big Boy, built from one pattern |
| `src/hills.js` | The Berkshires and Sherman Hill miniatures, built from one pattern |
| `src/scenery.js` | The shared scenery kit: trees, rocks, grass, houses, animals |
| `src/tunnels.js` | Tunnel hills and stone arches for the miniatures |
| `src/plaque.js`, `src/player.js`, `src/shadows.js` | Plaques; walking and the frame cap; shadows on the miniatures |

## Done, rough

- The auction room stands still while exhibits sweep round it on a make-believe ring, leaving and arriving through side curtains. Big Boy (about 26 m without her tender) fits.
- "Please stand clear" (recorded in `src/voice.js`) when the ring starts, one deep bell when it stops, and one crowd cheer for every miniature.
- Berkshire and Big Boy without tenders, with running gear, lamps, whistles and plaques.
- Both newer miniatures, low at the front, set to the left and turned toward the buttons.
- Tables lowered by 38 cm, and you can hop onto them. Tunnels run into rounded hills.
- Every miniature show lasts 10 seconds or less. Service dates are on the hanging board, the departures board and the plaques.
- One ring beam runs round the auction room on the columns. Ropes draw the side curtains back while the floor turns, so nothing passes through cloth.
- Depot travellers who talk, posters, sunbeams, quiet station sounds.
- A lamp swell at each reveal.
- Picture quality can now climb back up once after dropping.
- Old hall and unused trains removed. They are still in git under the tag `original-hall`.

## Where polish would show most

1. **Berkshire and Big Boy**: rivets, piping, a proper Big Boy front end, more valve gear. The three older engines are far more detailed.
2. **Statues and travellers**: simple shapes, best from a few steps away. Nobody moves yet.
3. **The two newer miniatures**: something special happening mid-run like the golden spike.
4. **Dark engines in a dim room**: Big Boy's front end is lost in shadow.
5. **The ring itself**: gears, steam, warning lamps and a rumble, now that the motion works.
6. **Tenders**: the tails could trail off behind the side curtain.
7. **Check on a laptop.** Everything so far was measured on one fast desktop PC.
