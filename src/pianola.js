// A self-playing piano against the wall of the auction room, to the right of the stage. The keys really follow the tune, and the paper roll is cut from it.
// First strain: Scott Joplin, The Entertainer (1902, long out of copyright). The second strain is new, written to sit beside it.
const pianola = (() => {
  // ---------- the tune ----------
  // Time is counted in sixteenth notes, eight to a bar. Notes are written name and octave, then a colon and their length.
  const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, note = s => { const m = /^([a-g])(#|b)?(\d)$/.exec(s); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0); };
  const line = s => { let t = 0; const out = []; for (const w of s.trim().split(/[\s|]+/)) { const [n, l = '1'] = w.split(':'); if (n !== '-') out.push([t, note(n), +l]); t += +l; } return { out, t }; };
  const CH = { C: ['c3', 'g2', 'e4 g4 c5'], C7: ['bb2', 'g2', 'e4 g4 bb4'], F: ['a2', 'f2', 'f4 a4 c5'], Fm: ['ab2', 'f2', 'f4 ab4 c5'], CG: ['g2', 'g2', 'e4 g4 c5'], G7: ['g2', 'd3', 'f4 g4 b4'], G: ['g2', 'd3', 'd4 g4 b4'], D7: ['d3', 'a2', 'f#4 a4 c5'], A7: ['a2', 'e3', 'g4 a4 c#5'], Dm: ['d3', 'a2', 'f4 a4 d5'], E7: ['e3', 'b2', 'e4 g#4 d5'], Am: ['a2', 'e3', 'e4 a4 c5'] };
  const left = s => { const out = []; s.trim().split(/[\s|]+/).forEach((n, i) => { const [a, , c] = CH[n], t = i * 4; out.push([t, note(a), 2], [t, note(a) - 12, 2]); for (const q of c.split(' ')) out.push([t + 2, note(q), 1.4]); }); return out; };
  const HOOK = 'e5 c6:2 e5 c6:2 e5 c6:5', A = `${HOOK} - c6 d6 d#6 | e6 c6 d6 e6:2 b5 d6:2 | c6:4 -:2 d5 d#5 | ${HOOK} -:2 a5 g5 | f#5 a5 c6 e6:2 d6 c6 a5 | d6:4 -:2 d5 d#5 | ${HOOK} - c6 d6 d#6 | e6 c6 d6 e6:2 b5 d6:2 | c6:4 -:2 c6 d6 | e6 c6 d6 e6:2 c6 d6 c6 | e6 c6 d6 e6:2 c6 d6 c6 | e6 c6 d6 e6:2 b5 d6:2 | c6:6 -:2`;
  const AL = 'C C7 | F CG | CG G7 | C C | C C7 | F C | D7 D7 | G G7 | C C7 | F CG | CG G7 | C C | C C7 | F Fm | CG G7 | C C';
  const B = 'g5 e5 g5 a5:2 g5 e5:2 | c6 g5 e5 g5:3 -:2 | a5 f5 a5 c6:2 a5 f5:2 | g5 e5 c5 e5:3 -:2 | a5 c#6 e6 a5:2 c#6 e6:2 | d6 a5 f5 a5:3 -:2 | f#5 a5 d6 c6:2 a5 f#5:2 | g5 b5 d6 g6:3 -:2 | g5 e5 g5 a5:2 g5 e5:2 | c6 g5 e5 g5:3 -:2 | e6 d6 b5 g#5:2 b5 d6:2 | c6 a5 e5 a5:3 -:2 | a5 c6 f6 e6:2 c6 a5:2 | g5 c6 e6 d6:2 c6 a5:2 | g5 b5 d6 f6:2 d6 b5:2 | c6:4 -:2 d5 d#5';
  const BL = 'C C | C C | F F | C C | A7 A7 | Dm Dm | D7 D7 | G G7 | C C | C C | E7 E7 | Am Am | F Fm | CG A7 | G7 G7 | C C';
  const notes = []; let span = 2; for (const [t, n] of [[0, 'd5'], [1, 'd#5']]) notes.push([t, note(n), 1, .8]);
  for (const [tune, bass, up] of [[A, AL, 0], [A, AL, 1], [B, BL, 0], [A, AL, 1]]) { const { out, t } = line(tune); for (const [s, n, l] of out) { notes.push([span + s, n, l, 1]); if (up) notes.push([span + s, n - 12, l, .55]); } for (const [s, n, l] of left(bass)) notes.push([span + s, n, l, n < 55 ? .6 : .32]); span += t; if (tune === A && bass === AL && up === 0) notes.push([span - 2, 74, 1, .8], [span - 1, 75, 1, .8]); }
  span += 14; notes.sort((a, b) => a[0] - b[0]); // a short rest before the roll rewinds

  // ---------- the instrument ----------
  const W = 1.56, H = 1.3, g = new THREE.Group(), b = new Builder(), wood = POLISH.wood, brass = POLISH.brass, a = 90 * PI / 180, R = 9.13; g.position.set(ST.CX + Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); showroom.add(g);
  b.box(wood, W, H, .34, 0, H / 2, -.13); b.box(wood, W + .08, .05, .44, 0, H + .02, -.11); b.box(wood, W + .04, .09, .44, 0, .045, -.09); b.box(wood, W, .1, .3, 0, .64, .17); for (const s of [-1, 1]) { b.box(wood, .07, .26, .34, s * (W / 2 - .035), .72, .17); b.lathe(wood, [[.05, 0], [.055, .05], [.03, .1], [.045, .28], [.03, .46], [.05, .54], [.05, .6]], s * (W / 2 - .06), 0, .27, 0, 0, 0, 20); b.sphere(wood, .055, s * (W / 2 - .035), .84, .3); }
  b.box(M.red, W - .16, .012, .02, 0, .704, .055); b.box(wood, W - .14, .03, .05, 0, .7, .325); for (const s of [-1, 1]) { b.box(K.gold, .012, .36, .012, s * .74, 1.07, .045); b.box(K.gold, .3, .012, .012, s * .55, 1.25, .045); b.box(K.gold, .3, .012, .012, s * .55, .89, .045); b.box(K.gold, .012, .36, .012, s * .4, 1.07, .045); for (let i = 0; i < 8; i++) b.sphere(K.gold, .022, s * .57 + Math.cos(i / 8 * TAU) * .05, 1.07 + Math.sin(i / 8 * TAU) * .05, .045, 1, 1, .4); b.sphere(K.gold, .024, s * .57, 1.07, .05, 1, 1, .5); }
  for (const s of [-1, 1]) { b.lathe(brass, [[.05, 0], [.055, .012], [.014, .03], [.012, .15], [.04, .17], [.034, .19]], s * .73, H + .045, -.08, 0, 0, 0, 18); b.sphere(K.frost, .048, s * .73, H + .28, -.08, 1, 1.25, 1); } for (const x of [-.06, .06]) b.box(brass, .05, .02, .12, x, .1, .16); // lamps, and the two pedals
  b.box(M.black, .5, .37, .01, 0, 1.07, .042); for (const s of [-1, 1]) { b.box(brass, .025, .42, .03, s * .262, 1.07, .055); b.box(brass, .55, .025, .03, 0, 1.07 + s * .2, .055); } for (const y of [.93, 1.21]) { b.cyl(brass, .026, .026, .46, 0, y, .075, 'x', 16); for (const s of [-1, 1]) b.cyl(brass, .04, .04, .012, s * .225, y, .075, 'x', 18); }
  g.add(b.build()); solid(ST.CX - .82, ST.CX + .82, 8.72, 9.7, 1.3);
  // the paper roll: one slot for every note, on one long picture that slides past
  const RW = 256, RH = 4096, per = RH / span, paper = canvasTex(RW, RH, c => { c.fillStyle = '#e4d3a8'; c.fillRect(0, 0, RW, RH); c.fillStyle = 'rgba(120,80,30,.25)'; c.fillRect(0, 0, 5, RH); c.fillRect(RW - 5, 0, 5, RH); c.fillStyle = '#2a1a0c'; for (const [t, n, l] of notes) c.fillRect(12 + (n - 30) / 62 * 232, RH - (t + l * .85) * per, 3, Math.max(3, l * .85 * per)); }, [1, 48 / span]);
  const roll = new THREE.Mesh(new THREE.PlaneGeometry(.42, .27), std(0xffffff, .8, 0, { map: paper, emissive: 0xffd9a0, emissiveMap: paper, emissiveIntensity: .3 })); roll.position.set(0, 1.07, .06); g.add(roll);
  // keys: 52 white and 36 black, from A0; each remembers how far down it is
  const keysAt = [], white = [], black = []; { let x = 0; const kw = (W - .17) / 52; for (let n = 21; n <= 108; n++) { const dark = [1, 3, 6, 8, 10].includes(n % 12), k = { n, x: -(W - .17) / 2 + (dark ? x * kw : (x + .5) * kw), dark, down: 0, until: -1, was: 1 }; if (!dark) x++; k.i = (dark ? black : white).push(k) - 1; keysAt[n] = k; } }
  const kw = (W - .17) / 52, sets = [[white, new THREE.BoxGeometry(kw * .92, .022, .16).translate(0, 0, .08), std(0xf4ead2, .3, 0)], [black, new THREE.BoxGeometry(kw * .55, .026, .1).translate(0, .012, .05), std(0x0d0c0c, .25, .1)]].map(([list, geo, mat]) => { const m = new THREE.InstancedMesh(geo, mat, list.length); m.frustumCulled = false; g.add(m); return m; });
  const place = k => { if (Math.abs(k.down - k.was) < .001) return; k.was = k.down; const m = sets[k.dark ? 1 : 0]; m.setMatrixAt(k.i, _m.compose(V3(k.x, .724, .14), _q.setFromEuler(_e.set(k.down * .085, 0, 0)), ONE)); m.instanceMatrix.needsUpdate = true; }; for (const k of keysAt) if (k) place(k);
  { const s = signPanel(.62, .1, '#1c120a', [['THE PIANOLA', .6, .5, .03]], 700); s.position.set(0, .8, .052); s.scale.setScalar(.9); g.add(s); }

  // ---------- playing ----------
  const STEP16 = .162; let on = false, started = false, at = 0, next = 0, gain = null, wait = 5, level = 0; // at: where the roll is, in sixteenths
  const strike = ([, n, l, v], delay) => { const f = 440 * Math.pow(2, (n - 69) / 12), ring = Math.min(1.5, .3 + 90 / f + l * STEP16 * .6); Snd.bus = gain; for (const q of [.9982, 1.0018]) Snd.tone(f * q, { type: 'triangle', vol: .1 * v, a: .003, r: ring, delay }); Snd.tone(f * 2, { vol: .045 * v, a: .002, r: ring * .5, delay }); Snd.tone(f * 3.01, { vol: .02 * v, a: .001, r: ring * .25, delay }); Snd.bus = null; }; // two strings a hair apart, as in any piano that lives in a public room
  function toggle() { on = !on; started = true; Snd.clink(on ? 3 : 0); if (on) { at = 0; next = 0; toast('The Entertainer, by Scott Joplin, 1902'); } }
  interact.push({ pos: V3(ST.CX, 1.05, 8.9), r: 2.6, min: .82, label: () => on ? 'Stop the pianola' : 'Start the pianola', act: toggle });
  salon.ticks.push(dt => {
    if (!started && salon.met && !turn.on && (wait -= dt) < 0) { started = on = true; }
    const c = Snd.ctx, d = Math.hypot(P.pos.x - ST.CX, P.pos.z - 9), want = state.on ? (turn.on ? .22 : 1 - .75 * salon.hush) * clamp(1.15 - d / 21, .02, 1) * (P.pos.x < ST.ROOM ? .5 : 1) : 0; if (c && !gain) { gain = c.createGain(); gain.gain.value = 0; gain.connect(Snd.out); } if (gain && Math.abs(want - level) > .01) { level = want; gain.gain.setTargetAtTime(want * .85, c.currentTime, .25); }
    if (on && state.on) {
      at += dt / STEP16; const ahead = at + .09 / STEP16; while (next < notes.length && notes[next][0] < ahead) { const n = notes[next++], late = (n[0] - at) * STEP16; if (gain && late > -.1) strike(n, Math.max(0, late)); const k = keysAt[n[1]]; if (k) { k.from = n[0]; k.until = n[0] + Math.max(.8, n[2] * .8); } }
      if (at > span) { at = 0; next = 0; for (const k of keysAt) if (k) k.until = -1; } paper.offset.y = (at - 24) / span;
    }
    for (const k of keysAt) if (k) { k.down = lerp(k.down, on && at >= (k.from || 0) && at < k.until ? 1 : 0, 1 - Math.exp(-dt * 38)); place(k); }
  });
  return { notes, span, get at() { return at; }, get on() { return on; }, toggle };
})();
