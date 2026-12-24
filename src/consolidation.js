// The Consolidation type, 2-8-0, after the Pennsylvania Railroad's coal haulers of the 1880s.
// Points toward +z, rails at y = RAIL. Engine and tender are separate groups so the miniature can bend round curves.
Object.assign(M, { brunswick: enamel(0x1d4430), tuscan: enamel(0x7c271b) });

// A generator, like the Horseshoe Curve table it runs on: it yields between parts, so that no frame has to wait for the whole engine.
function* buildConsolidation({ lite = false, num = '1187' } = {}) {
  const g = new THREE.Group(), loco = new THREE.Group(), tender = new THREE.Group(); g.add(loco, tender);
  const b = new Builder(), t = new Builder(), BR = M.brightwork, GR = M.brunswick, TU = M.tuscan, seg = lite ? 18 : 48;
  const G = .76, DR = .64, AX = RAIL + DR, CR = .29, BY = 2.36, L = 2.9, DZ = [2.56, 1.14, -.28, -1.7], MAIN = -.28, CX = 1.2, CYL = 4.0;
  const rivetGeo = new THREE.SphereGeometry(.016, 6, 4), rivet = (k, m, x, y, z) => { if (!lite) k.add(rivetGeo, m, x, y, z); };
  const torus = (m, R, r, x, y, z, rx = 0) => b.add(new THREE.TorusGeometry(R, r, lite ? 5 : 10, seg), m, x, y, z, rx);

  // ---- boiler, with the square-shouldered Belpaire firebox behind ----
  const rad = z => lerp(.8, .73, smooth(0, 1.3, z));
  b.lathe(GR, [[.8, -.5], [.8, 0], [rad(.45), .45], [rad(.9), .9], [.73, 1.3], [.73, 3.3]], 0, BY, 0, PI / 2, 0, 0, seg);
  for (const z of [-.3, .5, 1.3, 2.1, 2.9]) b.cyl(BR, rad(z) + .012, rad(z) + .012, .045, 0, BY, z, 'z', seg);
  const bel = new THREE.Shape(); bel.moveTo(-.86, 1.52); bel.lineTo(.86, 1.52); bel.lineTo(.86, BY + .56); bel.quadraticCurveTo(.86, BY + .88, .54, BY + .88); bel.lineTo(-.54, BY + .88); bel.quadraticCurveTo(-.86, BY + .88, -.86, BY + .56); bel.closePath();
  b.add(new THREE.ExtrudeGeometry(bel, { depth: 2.3, bevelEnabled: false, curveSegments: 10 }), GR, 0, 0, -2.75);
  for (const s of [-1, 1]) { for (let i = 0; i < 13; i++) for (let j = 0; j < 5; j++) rivet(b, GR, s * .862, 1.86 + j * .24, -2.6 + i * .165); for (const z of [-2.72, -.48]) b.box(BR, .02, 1.35, .04, s * .862, 2.22, z); }
  for (let i = 0; i < 8; i++) for (const x of [-.4, -.13, .13, .4]) rivet(b, GR, x, BY + .882, -2.5 + i * .25);
  b.box(M.soot, 1.1, 1.0, 2.2, 0, 1.2, -1.62); b.box(M.soot, .95, .1, 1.9, 0, .64, -1.62);
  yield;
  // smokebox, door and the red keystone
  b.cyl(M.soot, .75, .75, 1.6, 0, BY, 4.08, 'z', seg);
  for (const z of [3.34, 4.82]) for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; rivet(b, M.soot, Math.cos(a) * .752, BY + Math.sin(a) * .752, z); }
  b.lathe(M.soot, [[.75, 0], [.74, .03], [.58, .05], [.58, .08], [.46, .12], [.22, .17], [0, .18]], 0, BY, 4.88, PI / 2, 0, 0, seg); torus(M.rods, .66, .014, 0, BY, 4.94);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.box(M.rods, .05, .1, .05, Math.cos(a) * .6, BY + Math.sin(a) * .6, 4.965, 0, 0, a + PI / 2); }
  for (const y of [-.22, .22]) b.box(M.iron, .62, .06, .04, .24, BY + y, 5.0);
  const KEY = [[-.27, .21], [.27, .21], [.225, .07], [.18, .07], [.135, -.24], [-.135, -.24], [-.18, .07], [-.225, .07]], keyShape = k => { const s = new THREE.Shape(); KEY.forEach(([x, y], i) => i ? s.lineTo(x * k, y * k) : s.moveTo(x * k, y * k)); s.closePath(); return s; };
  b.add(new THREE.ExtrudeGeometry(keyShape(1.1), { depth: .05, bevelEnabled: false }), BR, 0, BY, 5.03);
  const kg = new THREE.ShapeGeometry(keyShape(1)), kp = kg.attributes.position; for (let i = 0; i < kp.count; i++) kg.attributes.uv.setXY(i, kp.getX(i) / .56 + .5, kp.getY(i) / .56 + .5);
  yield; const key = new THREE.Mesh(kg, enamel(0xffffff, { clearcoat: .25, clearcoatRoughness: .5, map: canvasTex(256, 256, (c, w) => { c.fillStyle = '#9c1f1c'; c.fillRect(0, 0, w, w); c.fillStyle = '#f0c662'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 82px Georgia, serif'; c.fillText(num, w / 2, 82, 190); c.font = 'bold 40px Georgia, serif'; c.fillText('P R R', w / 2, 160, 110); }) })); key.position.set(0, BY, 5.085); loco.add(key); yield;

  yield;
  // ---- stack, domes, bell, whistle ----
  b.lathe(M.soot, [[.4, 0], [.3, .1], [.25, .2], [.235, .5], [.27, 1.02], [.33, 1.08], [.33, 1.16], [.27, 1.18], [.2, 1.18]], 0, BY + .68, CYL + .1, 0, 0, 0, seg); torus(BR, .335, .018, 0, BY + 1.8, CYL + .1, PI / 2);
  const dome = (z, r, h) => { b.lathe(GR, [[r * 1.35, 0], [r * 1.12, .07], [r, .16], [r, h * .66], [r * .93, h * .82], [r * .7, h * .94], [r * .3, h], [0, h * 1.01]], 0, BY + .67, z, 0, 0, 0, seg); torus(BR, r + .006, .016, 0, BY + .87, z, PI / 2); torus(BR, r + .004, .013, 0, BY + .67 + h * .66, z, PI / 2); };
  yield; dome(.35, .36, .92); dome(2.75, .3, .74);
  for (const s of [-1, 1]) { b.add(tube([[s * .28, BY + 1.0, 2.75], [s * .5, BY + .7, 2.72], [s * .78, BY + .1, 2.62], [s * .8, 1.62, 2.5], [s * .78, 1.3, 2.2]], .022), M.iron); b.add(tube([[s * .24, BY + .66, 1.6], [s * .27, BY + .95, 1.6], [s * .2, BY + 1.1, 1.6]], .024), M.iron); }
  b.lathe(BR, [[.21, 0], [.2, .03], [.14, .13], [.115, .25], [.06, .32], [0, .33]], 0, BY + .8, 1.6, 0, 0, 0, 28); b.lathe(BR, [[0, .28], [.1, .22], [.2, 0]], 0, BY + .8, 1.6, 0, 0, 0, 28); b.rod(M.iron, .022, V3(-.24, BY + 1.12, 1.6), V3(.24, BY + 1.12, 1.6)); b.sphere(M.iron, .035, 0, BY + .8, 1.6);
  for (const x of [-.22, 0, .22]) b.cyl(BR, x ? .035 : .055, x ? .05 : .055, x ? .24 : .3, x, BY + 1.02, -.95, 'y', 14); b.cyl(BR, .02, .02, .14, 0, BY + .9, -.95); b.box(BR, .62, .05, .14, 0, BY + .9, -.95);

  yield;
  // ---- square oil headlamp ----
  const HY = BY + 1.06, HZ1 = 4.78;
  b.box(M.iron, .5, .04, .5, 0, HY - .3, HZ1); for (const s of [-1, 1]) b.box(M.iron, .05, .18, .36, s * .2, HY - .38, HZ1 - .06);
  b.box(M.soot, .52, .54, .46, 0, HY, HZ1); b.box(BR, .56, .03, .5, 0, HY + .275, HZ1); b.lathe(M.soot, [[.17, 0], [.14, .08], [.09, .1], [.09, .17], [.13, .2], [.03, .25], [0, .25]], 0, HY + .28, HZ1, 0, 0, 0, 20);
  torus(BR, .215, .026, 0, HY, HZ1 + .235); b.cyl(M.headlamp, .2, .2, .02, 0, HY, HZ1 + .235, 'z', 32);
  if (!lite) for (const s of [-1, 1]) { yield; const p = signPanel(.4, .24, '#241611', [[num, .52, .56, .02]], 420); p.position.set(s * .262, HY, HZ1); p.rotation.y = s * PI / 2; loco.add(p); }

  yield;
  // ---- running gear that does not move ----
  b.box(M.soot, .95, .85, .95, 0, 1.4, CYL);
  for (const s of [-1, 1]) {
    yield; b.box(M.soot, .1, .2, 8.5, s * .52, .98, 1.5); b.box(M.soot, .08, .08, 5.4, s * .52, .5, .43);
    for (const z of DZ) { b.box(M.iron, .13, .44, .28, s * .54, .8, z); b.rod(M.iron, .018, V3(s * .58, 1.05, z), V3(s * .58, 1.42, z), 6); for (let i = 0; i < 4; i++) b.box(M.rods, .08, .022, .8 - i * .16, s * .58, 1.4 + i * .024, z); }
    for (const z of [1.85, .43, -.99]) b.box(M.iron, .1, .34, .07, s * .76, .8, z + .02, .12); // brake shoes
    b.box(M.soot, .4, .04, 5.5, s * 1.03, 1.78, 2.15); b.box(BR, .02, .06, 5.5, s * 1.24, 1.77, 2.15); for (const z of [-.3, 1.1, 2.4, 3.3]) b.rod(M.iron, .02, V3(s * .6, 1.4, z), V3(s * 1.12, 1.76, z));
    // handrail
    b.rod(BR, .02, V3(s * .84, BY + .4, -.5), V3(s * .84, BY + .4, 4.78), 10); for (const z of [-.3, .7, 1.7, 2.7, 3.7, 4.7]) { b.rod(BR, .016, V3(s * .62, BY + .36, z), V3(s * .84, BY + .4, z)); b.sphere(BR, .032, s * .84, BY + .4, z); }
    // injector and feed pipe
    b.cyl(BR, .05, .05, .3, s * 1.0, 1.62, -1.5, 'z', 12); b.add(tube([[s * 1.0, 1.62, -1.35], [s * .98, 1.66, 0], [s * .95, 1.7, 1.5], [s * .82, 1.95, 2.0], [s * .74, 2.2, 2.0]], .026, 30), M.copper); b.cyl(BR, .06, .06, .1, s * .74, 2.22, 2.0, 'x', 14);
    yield; // cylinders and steam chests
    b.cyl(GR, .29, .29, .92, s * CX, AX, CYL, 'z', seg); for (const z of [-.45, .45]) { b.cyl(M.rods, .315, .315, .06, s * CX, AX, CYL + z, 'z', seg); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rivet(b, M.rods, s * CX + Math.cos(a) * .27, AX + Math.sin(a) * .27, CYL + z + Math.sign(z) * .032); } }
    b.box(GR, .44, .3, .74, s * 1.13, AX + .42, CYL); b.box(M.rods, .48, .035, .78, s * 1.13, AX + .585, CYL); b.box(M.soot, .5, .36, .7, s * .72, AX + .3, CYL);
    b.rod(M.rods, .018, V3(s * 1.13, AX + .4, CYL - .37), V3(s * 1.13, AX + .4, 2.9)); b.rod(M.iron, .022, V3(s * 1.13, AX + .4, 2.9), V3(s * .62, AX + .4, 2.72));
    for (const d of [-.13, .13]) b.box(M.rods, .07, .045, 1.3, s * CX, AX + d, 2.92); b.box(M.soot, .3, .4, .06, s * 1.12, AX, 2.27); b.box(M.soot, .2, .05, .06, s * .9, AX + .3, 2.27);
    b.box(M.iron, .3, .03, .28, s * 1.1, .6, -3.3); b.rod(M.iron, .02, V3(s * 1.05, .6, -3.3), V3(s * 1.05, 1.5, -3.3));
  }
  yield;
  // Westinghouse air pump on the visitor's side, air reservoirs under the running boards
  b.cyl(M.soot, .15, .15, .38, -.98, 2.45, 1.0, 'y', 22); b.cyl(M.iron, .06, .06, .14, -.98, 2.19, 1.0, 'y', 12); b.cyl(M.soot, .17, .17, .32, -.98, 1.97, 1.0, 'y', 22); for (const y of [2.26, 2.64, 1.82, 2.12]) b.cyl(BR, .165, .165, .03, -.98, y, 1.0, 'y', 22); for (let i = 0; i < 5; i++) b.cyl(M.iron, .185, .185, .012, -.98, 1.87 + i * .05, 1.0, 'y', 22);
  b.add(tube([[-.98, 2.66, 1.0], [-.95, 2.85, .9], [-.7, 3.02, .7], [-.3, 3.05, .45]], .02), M.copper); for (const s of [-1, 1]) { b.cyl(M.soot, .15, .15, 1.3, s * 1.24, 1.58, .55, 'z', 22); for (const z of [.1, 1.0]) b.cyl(M.iron, .157, .157, .04, s * 1.24, 1.58, z, 'z', 22); }

  yield;
  // ---- front deck and pilot ----
  b.box(M.soot, 1.9, .05, 1.0, 0, 1.22, 5.35); b.box(TU, 2.5, .28, .2, 0, 1.0, 5.86); b.box(M.rods, 2.52, .03, .22, 0, 1.15, 5.86);
  for (const s of [-1, 1]) { b.rod(M.rods, .026, V3(s * .5, 1.16, 5.8), V3(s * .6, BY - .1, 4.92), 10); b.cyl(BR, .025, .025, .42, s * 1.1, 1.36, 5.86, 'y', 10); b.lathe(TU, [[.07, 0], [.07, .14], [.03, .18], [.03, .22], [0, .23]], s * 1.1, 1.55, 5.86, 0, 0, 0, 14); }
  const foot = x => V3(x, .22, 6.72 - Math.abs(x) * .62); for (let i = -8; i <= 8; i++) { const x = i / 8 * 1.18; b.rod(TU, .028, V3(x * .8, .88, 5.96), foot(x), 7); } for (const s of [-1, 1]) { b.rod(TU, .042, foot(s * 1.2), foot(0), 8); b.rod(M.iron, .03, foot(s * 1.1), V3(s * 1.0, .9, 5.86), 8); }
  b.box(M.iron, .12, .16, .4, 0, .98, 6.12); b.box(M.iron, .2, .24, .12, 0, .98, 6.34);

  yield;
  // ---- cab ----
  const FL = 1.5, CT = 3.4, CZ = -3.68, CL = 1.86, side = new THREE.Shape(); side.moveTo(-CL / 2, FL - .1); side.lineTo(CL / 2, FL - .1); side.lineTo(CL / 2, CT); side.lineTo(-CL / 2, CT); side.closePath();
  const win = (c, w, y0, y1) => { const h = new THREE.Path(); h.moveTo(c - w, y0); h.lineTo(c + w, y0); h.lineTo(c + w, y1); h.quadraticCurveTo(c, y1 + .1, c - w, y1); h.closePath(); return h; };
  for (const c of [-.43, .43]) side.holes.push(win(c, .33, 2.4, 3.04)); const sideG = new THREE.ExtrudeGeometry(side, { depth: .06, bevelEnabled: false, curveSegments: 10 });
  const front = new THREE.Shape(); front.moveTo(-1.3, FL - .1); front.lineTo(1.3, FL - .1); front.lineTo(1.3, CT); front.quadraticCurveTo(0, CT + .5, -1.3, CT); front.closePath(); for (const c of [-1.08, 1.08]) front.holes.push(win(c, .13, 2.4, 3.04));
  b.add(new THREE.ExtrudeGeometry(front, { depth: .06, bevelEnabled: false, curveSegments: 20 }), TU, 0, 0, -2.79);
  for (const s of [-1, 1]) {
    b.add(sideG, TU, s > 0 ? 1.27 : -1.33, 0, CZ, 0, PI / 2);
    for (const c of [-.43, .43]) { b.box(M.walnut, .05, .04, .72, s * 1.33, 2.38, CZ + c); for (const d of [-.32, 0, .32]) b.box(M.walnut, .035, .68, .035, s * 1.3, 2.72, CZ + c + d); b.box(M.walnut, .035, .035, .64, s * 1.3, 2.72, CZ + c); } b.box(M.soot, .1, .06, 1.2, s * 1.36, 2.33, CZ);
    b.rod(BR, .02, V3(s * 1.36, 1.7, CZ - CL / 2), V3(s * 1.36, 2.7, CZ - CL / 2), 10);
    yield; const p = signPanel(1.6, .56, '#5a1a12', [[num, .53, .62, .08]], 300); p.position.set(s * 1.337, 1.9, CZ); p.rotation.y = s * PI / 2; loco.add(p); yield;
  }
  const roof = new THREE.Shape(); roof.moveTo(-1.5, 0); roof.quadraticCurveTo(0, .62, 1.5, 0); roof.lineTo(1.5, .06); roof.quadraticCurveTo(0, .68, -1.5, .06); roof.closePath(); b.add(new THREE.ExtrudeGeometry(roof, { depth: 2.5, bevelEnabled: false, curveSegments: 20 }), M.soot, 0, CT - .04, -5.05); b.box(M.soot, .7, .12, .8, 0, CT + .33, CZ);
  b.box(M.walnut, 2.5, .06, 1.95, 0, FL, CZ); b.box(M.soot, 2.0, .3, 1.8, 0, FL - .22, CZ); b.box(M.soot, 1.7, 1.6, .06, 0, 2.35, -2.84); b.add(new THREE.TorusGeometry(.21, .03, 8, 28), BR, 0, 1.92, -2.9); for (const x of [-.36, 0, .34]) b.cyl(BR, .1, .1, .06, x, 2.9, -2.9, 'z', 18); b.box(BR, .7, .04, .05, .1, 2.6, -2.95, 0, 0, .14);
  const fire = new THREE.Mesh(new THREE.CircleGeometry(.19, 24), M.fire); fire.position.set(0, 1.92, -2.895); fire.rotation.y = PI; loco.add(fire);

  yield;
  // ---- tender (its own origin at the middle) ----
  const TL = 5.1; t.box(TU, 2.2, .2, TL + .3, 0, 1.04, 0); t.box(GR, 2.5, 1.35, TL, 0, 1.83, 0);
  for (const s of [-1, 1]) {
    t.box(GR, .05, .34, TL - .1, s * 1.2, 2.66, 0, 0, 0, s * .12); t.box(BR, .035, .035, TL, s * 1.18, 2.84, 0); for (const y of [1.22, 2.44]) for (let i = 0; i < 42; i++) rivet(t, GR, s * 1.252, y, -TL / 2 + .06 + i * (TL - .12) / 41);
    yield; const p = signPanel(TL - .2, .98, '#1b3b2a', [['PENNSYLVANIA', .52, .5, .06]], 220); p.position.set(s * 1.256, 1.83, 0); p.rotation.y = s * PI / 2; tender.add(p); yield; t.rod(BR, .02, V3(s * 1.3, 1.25, TL / 2 + .06), V3(s * 1.3, 2.4, TL / 2 + .06), 8);
    for (const z of [-1.55, 1.55]) { t.box(M.iron, .09, .14, 1.7, s * 1.02, .7, z); t.box(M.iron, .08, .06, 1.5, s * 1.02, .4, z); for (const d of [-.58, .58]) t.box(M.iron, .12, .22, .22, s * 1.04, .55, z + d); for (const d of [-.12, .12]) t.cyl(M.rods, .06, .06, .24, s * 1.02, .54, z + d, 'y', 10); }
  }
  for (const z of [-TL / 2 - .02]) { t.box(GR, 2.3, .3, .05, 0, 2.64, z); t.box(TU, 2.5, .26, .18, 0, .98, z - .2); t.cyl(M.iron, .08, .08, .36, 0, .95, z - .42, 'z', 12); } t.cyl(GR, .26, .26, .12, 0, 2.55, -2.1, 'y', 24);
  yield; for (let i = 0; i < (lite ? 46 : 190); i++) { if (i % 12 === 11) yield; const z = (rnd() - .5) * 3.7 + .55, x = (rnd() - .5) * 1.95; t.add(new THREE.DodecahedronGeometry(lite ? .22 + rnd() * .1 : .1 + rnd() * .13), M.coal, x, 2.5 + (1 - Math.abs(x)) * .22 + (1 - Math.min(1, Math.abs(z - .55) / 1.9)) * .3 + rnd() * .08, z, rnd() * 6, rnd() * 6); }

  yield;
  // ---- wheels ----
  const drivers = [], small = [], gear = [], back = [], TW = [-2.13, -.97, .97, 2.13], TZ = -7.75;
  if (lite) { // far fewer triangles; nobody can count spokes at 1:40
    const simple = function* (k, r, z) { yield; for (const s of [-1, 1]) { k.add(ring(r, r * .8, .13, 9), M.steel, s * G, RAIL + r, z); for (let i = 0; i < 5; i++) k.box(TU, .06, r * 1.66, r * .13, s * G, RAIL + r, z, i / 5 * PI); } };
    for (const z of DZ) yield* simple(b, DR, z); yield* simple(b, .38, 5.12); for (const z of TW) yield* simple(t, .42, z); yield;
    for (const s of [-1, 1]) { b.box(M.rods, .05, .1, 4.5, s * .92, AX - .29, .43); b.box(M.rods, .05, .11, L, s * 1.04, AX - .15, MAIN + L / 2, -.1); }
  } else {
    yield* wheelsetSlowly(loco, small, 5.12, .38, 10, TU, G); for (const z of TW) yield* wheelsetSlowly(tender, back, z, .42, 10, TU, G);
    for (const z of DZ) b.cyl(M.rods, .07, .07, G * 2, 0, AX, z, 'x', 12); b.cyl(M.rods, .06, .06, G * 2, 0, RAIL + .38, 5.12, 'x', 12); for (const z of TW) t.cyl(M.rods, .06, .06, G * 2, 0, RAIL + .42, z, 'x', 12);
    for (const s of [-1, 1]) {
      const phase = s > 0 ? 0 : PI / 2; for (const z of DZ) { yield; const w = wheel(DR, 13, TU, s, CR, .13); w.position.set(s * G, AX, z); loco.add(w); drivers.push({ w, phase }); }
      const c = new Builder(); c.box(M.rods, .045, .09, 4.3, 0, 0, 0); for (const z of [-2.13, -.71, .71, 2.13]) { c.box(M.rods, .07, .17, .24, 0, 0, z); c.cyl(BR, .032, .032, .09, 0, .11, z, 'y', 12); } const coupling = c.build(); loco.add(coupling);
      const m = new Builder(); m.box(M.rods, .045, .12, L, 0, 0, L / 2); m.box(M.rods, .075, .19, .28, 0, 0, 0); m.box(M.rods, .075, .15, .22, 0, 0, L); m.cyl(BR, .035, .035, .09, 0, .12, 0, 'y', 12); const main = m.build(); loco.add(main);
      const x = new Builder(); x.box(M.iron, .22, .2, .28, 0, 0, 0); x.box(BR, .12, .03, .3, 0, .11, 0); x.cyl(M.rods, .038, .038, 1.0, 0, 0, .5, 'z', 12); const cross = x.build(); loco.add(cross); gear.push({ s, phase, coupling, main, cross });
    }
  }
  yield; loco.add(yield* b.building()); yield; tender.add(yield* t.building()); yield; tender.position.z = TZ;
  let angle = .9; const pose = () => {
    for (const d of drivers) d.w.rotation.x = angle + d.phase; for (const w of small) w.rotation.x = angle * DR / .38; for (const w of back) w.rotation.x = angle * DR / .42;
    for (const q of gear) { const a = angle + q.phase, py = CR * Math.cos(a), pz = CR * Math.sin(a); q.coupling.position.set(q.s * .91, AX + py, .43 + pz); q.main.position.set(q.s * 1.04, AX + py, MAIN + pz); q.main.rotation.x = Math.asin(py / L); q.cross.position.set(q.s * CX, AX, MAIN + pz + Math.sqrt(L * L - py * py)); }
  }; pose();
  return { g, loco, tender, DR, stackTop: V3(0, BY + 1.95, CYL + .1), whistle: V3(0, BY + 1.25, -.95), cocks: V3(1.35, .6, CYL + .4), spin(d) { angle += d; pose(); return angle; } };
}
