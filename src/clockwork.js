// The machinery that turns the floor: a train of meshing gears hung high on the rear wall, above the engines, with warning lamps and two small steam cylinders.
// It runs whenever a button is pressed: hard while the floor turns, gently while a miniature is running.
// Drawn flat on, in its own coordinates: u runs to the visitors' right, y is height, d is how far a part stands out from the wall toward them.
// Uses no rnd(), so nothing built after it is reshuffled.
const clockwork = (() => {
  const X = 11.9, MOD = .12, all = new THREE.Group(), face = new THREE.Group(); face.position.x = X; face.rotation.y = -PI / 2; all.add(face);
  const C = { brass: std(0xb8832f, .46, .75), bronze: std(0x84502c, .5, .72), steel: std(0x7f868b, .46, .72), iron: std(0x24282b, .6, .45), red: std(0x5e0f12, .5, .1) };

  // ---------- one gear ----------
  // Every gear shares the same tooth size, so any two whose rims touch really do mesh.
  const outline = T => { const s = new THREE.Shape(), r = T * MOD / 2, p = TAU / T, lo = r - MOD * 1.2, hi = r + MOD; for (let i = 0; i < T; i++) for (const [f, q] of [[-.33, lo], [-.14, hi], [.14, hi], [.33, lo]]) { const a = (i + f) * p; if (i || f > -.3) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; };
  const hole = (r, x = 0, y = 0) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); return h; };
  const slab = (b, m, s, t, d) => b.add(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: .012, bevelThickness: .018, bevelSegments: 1, curveSegments: 20 }), m, 0, 0, d);
  const ringOf = (b, m, r, w, d) => b.add(new THREE.TorusGeometry(r, w, 8, 56), m, 0, 0, d);
  const gears = [];
  function gear(T, { from, at, dir = 0, d = 0, rim = C.brass, spokes = 0, arm = C.red, on = null, crank = 0 }) {
    const r = T * MOD / 2, b = new Builder(), s = outline(T), th = .2, o = { T, r, from, on, dir: dir * PI / 180 }, reach = from && (from.r + r); [o.u, o.y] = at || (on ? [on.u, on.y] : [from.u + Math.cos(o.dir) * reach, from.y + Math.sin(o.dir) * reach]);
    if (spokes) { // an open wheel: toothed rim, tapering arms, turned hub
      const ri = r - .34; s.holes.push(hole(ri)); slab(b, rim, s, th, 0); ringOf(b, C.brass, ri + .03, .035, th + .02);
      for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU, w = new THREE.Shape(), h = r * .055 + .035; w.moveTo(.12, -h * 1.5); w.lineTo(ri + .05, -h * .8); w.lineTo(ri + .05, h * .8); w.lineTo(.12, h * 1.5); w.closePath(); b.add(new THREE.ExtrudeGeometry(w, { depth: .1, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 1 }), arm, 0, 0, .05, 0, 0, a); b.sphere(C.brass, .035, Math.cos(a) * (ri - .1), Math.sin(a) * (ri - .1), .17); }
    } else { // a solid wheel, drilled to save weight
      const n = Math.max(4, Math.round(T / 3)); for (let i = 0; i < n; i++) s.holes.push(hole(r * .14, Math.cos(i / n * TAU) * r * .56, Math.sin(i / n * TAU) * r * .56)); slab(b, rim, s, th, 0); ringOf(b, C.brass, r * .79, .022, th + .02);
    }
    const k = Math.min(.3, r * .32); b.lathe(C.steel, [[k * 1.25, 0], [k * 1.25, .2], [k, .27], [k, .33], [k * .55, .36], [k * .5, .42], [0, .43]], 0, 0, 0, PI / 2); for (let i = 0; i < 6; i++) b.cyl(C.brass, .022, .022, .05, Math.cos(i / 6 * TAU) * k * 1.12, Math.sin(i / 6 * TAU) * k * 1.12, .24, 'z', 6);
    if (crank) { b.cyl(C.steel, .3, .3, .06, 0, 0, .44, 'z', 28); b.box(C.steel, crank + .1, .2, .07, crank / 2, 0, .45); b.cyl(C.brass, .07, .07, .24, crank, 0, .56, 'z', 16); }
    o.g = b.build(false); o.g.position.set(o.u, o.y, d); face.add(o.g); gears.push(o); return o;
  }
  // the great wheel in the middle, then the same train to either side, zigzagging out to the cylinders
  const great = gear(32, { at: [0, 8.32], spokes: 8 }), ends = [], THROW = .44;
  for (const s of [-1, 1]) {
    const way = a => s > 0 ? a : 180 - a, b = gear(12, { from: great, dir: way(23), rim: C.bronze }), c = gear(24, { from: b, dir: way(-36), rim: C.steel, spokes: 6, arm: C.iron }), d = gear(14, { from: c, dir: way(29), rim: C.bronze });
    ends.push({ s, w: gear(20, { from: d, dir: way(-46), spokes: 5, crank: THROW }) });
    const f = gear(10, { on: c, d: .34, rim: C.brass }); gear(16, { from: f, dir: way(-150), d: .34, rim: C.bronze, spokes: 4, arm: C.brass });
  }

  // ---------- the iron frame, and the cylinders the outer wheels drive ----------
  const b = new Builder(), W = 9.05, LO = 6.36, HI = 10.26, rivets = (u0, u1, y, d) => { for (let u = u0; u <= u1; u += .36) b.sphere(C.iron, .032, u, y, d, 1, 1, .6); };
  for (const y of [LO, HI]) { b.box(C.iron, W * 2, .24, .06, 0, y, -.3); for (const e of [-.12, .12]) b.box(C.iron, W * 2, .04, .2, 0, y + e, -.26); b.box(C.brass, W * 2, .025, .02, 0, y + .145, -.15); rivets(-W + .2, W - .2, y, -.26); }
  for (const u of [-W, -5.1, -2.4, 2.4, 5.1, W]) b.box(C.iron, .2, HI - LO, .1, u, (LO + HI) / 2, -.34);
  for (const [p, q] of [[-W, -5.1], [-5.1, -2.4], [2.4, 5.1], [5.1, W]]) for (const f of [0, 1]) b.rod(C.iron, .035, V3(p, f ? LO : HI, -.4), V3(q, f ? HI : LO, -.4), 6);
  for (const g of gears) { b.cyl(C.steel, .075, .075, .75, g.u, g.y, -.02, 'z', 14); if (!g.on) { b.cyl(C.iron, .24, .28, .14, g.u, g.y, -.24, 'z', 20); b.box(C.iron, .2, g.y - LO, .08, g.u, (g.y + LO) / 2, -.34); } }
  const D = .56, rodL = 1.02;
  for (const e of ends) { const { u, y } = e.w, top = HI + .06; b.cyl(C.brass, .24, .24, .62, u, top - .34, D, 'y', 28); for (const q of [-.66, -.02]) b.cyl(C.iron, .29, .29, .07, u, top + q, D, 'y', 28); for (const q of [-.5, -.2]) b.add(new THREE.TorusGeometry(.245, .016, 6, 28), C.steel, u, top + q, D, PI / 2); b.box(C.iron, .16, .3, .8, u, top - .3, D - .5); for (const q of [-.17, .17]) b.rod(C.steel, .02, V3(u + q, top - .66, D), V3(u + q, y + .75, D), 8); e.top = top; }
  all.add(face); const frame = b.build(false); face.add(frame);
  for (const e of ends) { const r = new Builder(), h = new Builder(); r.box(C.steel, .07, rodL, .05, 0, rodL / 2, 0); r.cyl(C.brass, .1, .1, .08, 0, 0, 0, 'z', 18); r.cyl(C.brass, .075, .075, .08, 0, rodL, 0, 'z', 16); h.box(C.steel, .44, .1, .1, 0, 0, 0); h.cyl(C.steel, .035, .035, .8, 0, .4, 0, 'y', 12); e.rod = r.build(false); e.head = h.build(false); face.add(e.rod, e.head); }

  // ---------- warning lamps: a pair on the frame, a pair where the visitors stand ----------
  const lit = [-1, 1].map(() => std(0x8a3a08, .3, 0, { emissive: 0xff6a10, emissiveIntensity: .1 })), lamps = new Builder();
  const beacon = (m, x, y, z, k) => { lamps.cyl(C.iron, .13 * k, .16 * k, .08 * k, x, y, z, 'y', 20); lamps.lathe(m, [[.11 * k, .04 * k], [.115 * k, .16 * k], [.08 * k, .25 * k], [0, .28 * k]], x, y, z, 0, 0, 0, 20); for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU; lamps.rod(C.brass, .009 * k, V3(x + Math.cos(a) * .135 * k, y, z + Math.sin(a) * .135 * k), V3(x, y + .32 * k, z), 5); } };
  [-1, 1].forEach((s, i) => { beacon(lit[i], X - .1, HI - .72, s * W, 1.7); const a = PI / 4, r = ST.IN - .62, x = ST.CX + Math.cos(a) * r, z = s * Math.sin(a) * r, q = ST.IN - .3; beacon(lit[i], x, 3.3, z, 1); lamps.rod(C.brass, .025, V3(x, 3.27, z), V3(ST.CX + Math.cos(a) * q, 3.27, s * Math.sin(a) * q), 8); });
  all.add(lamps.build(false));
  const light = new THREE.SpotLight(0xffc88a, 0, 24, 1.05, .8, 1.3); light.position.set(3.0, 10.9, 0); /* above the ceiling, which therefore stays dark */ light.target.position.set(X, 8.1, 0); all.add(light, light.target);
  all.traverse(o => o.layers.set(1)); light.layers.enable(0); // left out of the floor reflection

  // ---------- running ----------
  let turned = 0, speed = 0, jolt = 0, clack = 0, T = 0, alarm = 0;
  const settle = () => { // each gear follows from the one that drives it: opposite way round, teeth into gaps
    for (const g of gears) { g.a = g.on ? g.on.a : g.from ? g.dir + PI - PI / g.T + g.from.T / g.T * (g.dir - g.from.a) : turned; g.g.rotation.z = g.a % TAU; }
    for (const e of ends) { const { u, y, a } = e.w, px = Math.cos(a) * THROW, py = Math.sin(a) * THROW, h = py + Math.sqrt(rodL * rodL - px * px); e.rod.position.set(u + px, y + py, D); e.rod.rotation.z = Math.asin(px / rodL); e.head.position.set(u, y + h, D); e.up = py > 0; }
  };
  settle();
  return {
    group: all, gears, get speed() { return speed; }, get alarm() { return alarm; },
    kick(d) { jolt = d * .9; }, // a button that leads nowhere only makes the wheels start and fall back
    update(dt, want, turning) {
      T += dt; jolt *= Math.exp(-dt * 7); speed = lerp(speed, want, 1 - Math.exp(-dt * (turning ? 9 : 2.2))); if (!want && Math.abs(speed) < .004) speed = 0; const w = speed + jolt * Math.cos(T * 9), pace = Math.min(1, Math.abs(w) / 1.4);
      alarm = lerp(alarm, turning ? 1 : 0, 1 - Math.exp(-dt * 5)); lit.forEach((m, i) => { m.emissiveIntensity = .1 + 11 * alarm * Math.pow(Math.max(0, Math.sin(T * 5.2 + i * PI)), 2); }); light.intensity = 34 + 46 * pace;
      if (Math.abs(w) < .002) return; const was = ends.map(e => e.up); turned += w * dt; settle();
      ends.forEach((e, i) => { if (e.up === was[i]) return; if (Math.abs(w) > .1) { for (let k = 0; k < 6; k++) emit(X - D, e.top + (e.up ? -.02 : -.7), e.w.u, -.9 - Math.random() * .8, .1 + Math.random() * .5, e.s * (.2 + Math.random() * .7), 1.1 + Math.random() * .6, .1, .9, .74, .66, .6, .22); Snd.hiss({ f: 2600, q: .7, vol: .02 + .04 * pace, a: .01, r: .22 }); } });
      clack += Math.abs(w) * dt; if (clack > .3) { clack = 0; Snd.hiss({ f: 1500 + Math.random() * 500, q: 4, vol: .03 + .09 * pace, r: .05 }); Snd.tone(84 + Math.random() * 14, { type: 'triangle', vol: .03 + .12 * pace, r: .12 }); }
    },
  };
})();
