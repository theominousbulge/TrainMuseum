# The Grand Turntable: roadmap

Updated 22 December 2026. The semicircle hall is replaced by a new plan: a 1920s depot leading to a revolving stage that shows one engine at a time, in date order. A first rough version is playable at `station.html`. The original hall is still at `index.html`.

## Ground rules

- Controls stay as they are. It is always twilight.
- Both pages open by double-clicking: plain scripts, no build step, no internet.
- One engine drawn at a time. Engines are seen strictly in order, and the ends do not join up.
- At most 60 frames a second.
- At most 11 shadow lamps on a page ([12 makes surfaces vanish](roadmap/12-lamps-breaks.jpg)). The station uses 3 however many engines are added.
- `rnd()` is one shared random sequence, so adding or removing a call in shared files reshuffles what is built after it.

## Where things are

| File | What it holds |
|---|---|
| `src/station.js` | The depot, passage and showroom. Sizes are in `ST` at the top |
| `src/station-app.js` | The turntable, buttons, exhibits and lamps. Each engine is one `exhibit({...})` entry |
| `src/plaque.js` | Decorative plaques, used by both pages |
| `src/player.js` | Walking, prompts, steam and the frame cap, used by both pages |
| `src/shadows.js`, `src/promontory.js` | Split out of the old hall so both pages can use them |

## Next steps

1. **Your feedback on the rough version**: size, mood, turning speed, plaque style.
2. **Room for the giants.** The turntable is 24 m across. Berkshire (about 27 m) and Big Boy (about 40 m) do not fit with their tenders. Decide first, because it sets the size of the room.
3. **Depot polish**: better statues, people or voices, luggage, posters, station sounds, light shafts.
4. **Showroom polish**: more detail on the revolving screen, an auctioneer's voice, a short lamp cue when each engine is revealed.
5. **Berkshire**, with its Berkshire hills miniature.
6. **Big Boy**, with its Sherman Hill miniature.
7. **Retire the old hall**, then remove its files and the unused first-museum trains in `trains.js` (from `livery` onward).

## Still open from the first review

- Automatic quality only goes down, never back up.
- Not yet tested on a laptop.
- The project is not in git.
