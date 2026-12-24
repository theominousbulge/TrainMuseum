// Stephenson's Rocket, 0-2-2, as she ran at Rainhill in 1829. Points toward +z, rails at y = RAIL, sizes in metres.
Object.assign(M, { canary: enamel(0xd99a16), chalk: age(std(0xb9b2a2, .7, 0), { amount: .8, rust: .15, tint: 0xa8957a }), oak: age(std(0xffffff, .7, 0, { map: canvasTex(512, 512, woodDraw, [1, 1]) }), { amount: .7, tint: 0x9a8a78 }) });

// A generator, like the Sankey table it runs on: it yields between parts, so that no frame has to wait for the whole engine.
function* buildRocket({ name = 'ROCKET', body = M.canary } = {}) {
  const g = new THREE.Group(), eng = new THREE.Group(), tender = new THREE.Group(); g.add(eng, tender);
  const b = new Builder(), t = new Builder(), BK = M.soot, CU = M.copper, BR = M.brightwork, G = .76, DR = .717, AX = RAIL + DR, FZ = .95, BY = 1.6, BR0 = .5, CR = .215, L = 1.15, CX = .97;
  const rivetGeo = new THREE.SphereGeometry(.013, 6, 4), rivet = (m, x, y, z) => b.add(rivetGeo, m, x, y, z);
  // ---- boiler, lagged and painted yellow ----
  b.cyl(body, BR0, BR0, 1.86, 0, BY, .1, 'z', 56); for (const z of [-.8, -.2, .4, 1.0]) b.cyl(BK, BR0 + .009, BR0 + .009, .05, 0, BY, z, 'z', 56);
  b.lathe(BK, [[BR0 + .03, 0], [BR0 + .03, .03], [BR0 - .03, .05], [.2, .075], [0, .08]], 0, BY, 1.03, PI / 2, 0, 0, 48); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; rivet(BK, Math.cos(a) * .48, BY + Math.sin(a) * .48, 1.075); }
  yield;
  // ---- copper firebox hung on the back, with its water pipes ----
  const fb = new THREE.Shape(); fb.moveTo(-.46, .78); fb.lineTo(.46, .78); fb.lineTo(.46, 1.75); fb.quadraticCurveTo(.46, 2.08, .14, 2.08); fb.lineTo(-.14, 2.08); fb.quadraticCurveTo(-.46, 2.08, -.46, 1.75); fb.closePath();
  b.add(new THREE.ExtrudeGeometry(fb, { depth: .62, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 12 }), CU, 0, 0, -1.48);
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) for (const z of [-1.42, -.92]) rivet(CU, s * .485, .86 + i * .11, z); b.add(tube([[s * .4, .95, -.86], [s * .5, .98, -.7], [s * .46, 1.12, -.55], [s * .36, 1.25, -.5]], .035), CU); b.add(tube([[s * .3, 2.04, -1.0], [s * .34, 2.2, -.9], [s * .3, 2.2, -.66], [s * .26, 2.02, -.6]], .03), CU); }
  b.box(BK, .42, .36, .05, 0, 1.3, -1.53); b.box(BR, .05, .1, .05, .14, 1.32, -1.57); for (const y of [1.18, 1.42]) b.box(M.iron, .5, .04, .03, -.03, y, -1.56);
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(.7, .22), M.fire); fire.position.set(0, .775, -1.18); fire.rotation.x = PI / 2; eng.add(fire);
  yield;
  // ---- the tall white chimney and its crown ----
  b.lathe(BK, [[.26, 0], [.27, .06], [.25, .5], [.18, .66]], 0, 1.08, 1.27, 0, 0, 0, 32);
  b.lathe(M.chalk, [[.2, 0], [.165, .08], [.155, .2], [.155, 2.78], [.18, 2.86], [.235, 2.95], [.245, 3.0], [.2, 3.02], [.13, 3.0]], 0, 1.68, 1.27, 0, 0, 0, 40); for (const y of [.62, 1.4, 2.2]) b.cyl(M.chalk, .163, .163, .045, 0, 1.68 + y, 1.27, 'y', 36);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.add(new THREE.ConeGeometry(.034, .13, 4), M.chalk, Math.cos(a) * .225, 4.72, 1.27 + Math.sin(a) * .225, Math.sin(a) * .25, 0, -Math.cos(a) * .25); }
  for (const s of [-1, 1]) b.rod(M.iron, .016, V3(s * .4, BY + .32, .85), V3(s * .13, 3.4, 1.24)); b.rod(BR, .012, V3(.2, 1.9, 1.16), V3(.2, 3.5, 1.2)); b.rod(BR, .012, V3(.2, 1.9, 1.16), V3(.3, BY + .4, .8)); // the long mercury gauge
  yield;
  // ---- steam dome, safety valves ----
  b.lathe(CU, [[.17, 0], [.15, .04], [.13, .08], [.13, .24], [.1, .32], [.05, .36], [0, .37]], 0, BY + BR0 - .02, .5, 0, 0, 0, 32); b.lathe(BR, [[.07, 0], [.05, .03], [.04, .16], [.06, .18], [.06, .22], [0, .23]], 0, BY + BR0 - .01, -.05, 0, 0, 0, 24); b.box(M.rods, .02, .025, .62, 0, BY + .74, -.3); b.cyl(BK, .06, .06, .12, 0, BY + .66, -.56, 'y', 18); b.lathe(BK, [[.07, 0], [.07, .16], [.05, .2], [0, .21]], 0, BY + BR0 - .01, .16, 0, 0, 0, 20);
  yield;
  // ---- iron frame, axle boxes, springs ----
  for (const s of [-1, 1]) {
    yield; b.box(M.iron, .07, .1, 2.95, s * .57, 1.02, -.12); b.box(M.iron, .05, .06, .9, s * .57, .8, .95); for (const z of [.6, 1.3]) b.box(M.iron, .05, .3, .05, s * .57, .92, z); b.box(M.iron, .1, .26, .2, s * .57, AX, FZ); b.box(M.iron, .1, .5, .16, s * .57, .76, -1.18); b.rod(M.iron, .02, V3(s * .57, 1.05, -.1), V3(s * .44, 1.4, -.1)); b.rod(M.iron, .02, V3(s * .57, 1.05, .6), V3(s * .44, 1.4, .6));
    for (const z of [FZ, -1.18]) for (let i = 0; i < 4; i++) b.box(M.rods, .06, .018, .62 - i * .13, s * .57, 1.1 + i * .02, z);
    // cylinder, steam and exhaust pipes: a line sloping from high at the back to the front axle
    const at = k => [AX + .551 * k, FZ - .834 * k], cyl = (m, r, l, k, x = CX) => { const [y, z] = at(k); b.add(new THREE.CylinderGeometry(r, r, l, 32).rotateX(PI / 2), m, s * x, y, z, .584); };
    cyl(BK, .125, .56, 2.16); cyl(BR, .14, .035, 1.88); cyl(BR, .14, .035, 2.44); cyl(BR, .06, .05, 1.85); for (const k of [2.02, 2.3]) cyl(M.iron, .132, .03, k); { const [y, z] = at(2.16); b.box(BK, .13, .15, .44, s * CX, y + .15, z + .09, .584); b.box(M.iron, .5, .09, .5, s * .72, y - .14, z - .06, .584); b.rod(M.iron, .028, V3(s * .62, 1.04, z), V3(s * .8, y - .14, z - .06)); b.rod(M.iron, .028, V3(s * .62, 1.04, -.4), V3(s * .8, y - .3, z + .2)); }
    for (const d of [-.085, .085]) { const [y, z] = at(1.36); b.box(M.rods, .03, .024, 1.0, s * CX, y + d * .834, z + d * .551, .584); } { const [y, z] = at(.88); b.box(M.iron, .06, .22, .03, s * CX, y, z, .584); }
    b.add(tube([[s * .05, BY + .72, .5], [s * .3, BY + .78, .38], [s * .7, BY + .74, -.1], [s * .9, BY + .72, -.6], [s * CX, 2.2, -.78]], .028, 40), CU); b.add(tube([[s * CX, 2.05, -.6], [s * .8, 2.0, -.3], [s * .62, 1.86, .3], [s * .55, 1.78, .9], [s * .3, 1.72, 1.18], [s * .1, 1.75, 1.25]], .034, 40), CU);
    b.rod(M.iron, .014, V3(s * 1.05, 1.5, -1.62), V3(s * 1.05, 2.05, -1.05)); b.rod(M.iron, .02, V3(s * .57, 1.02, -1.75), V3(s * .57, 1.95, -1.75)); b.cyl(M.oak, .16, .16, .1, s * .5, 1.02, 1.57, 'z', 22); b.cyl(BK, .13, .13, .06, s * .5, 1.02, 1.65, 'z', 22);
    yield; const p = signPanel(.62, .17, '#17130f', [[name, .53, .52, .1]], 700); p.position.set(s * (BR0 + .022), BY + .02, .1); p.rotation.y = s * PI / 2; eng.add(p); b.box(BR, .02, .2, .66, s * (BR0 + .008), BY + .02, .1); yield;
  }
  b.box(M.oak, 1.5, .16, .12, 0, 1.02, 1.42); b.box(M.oak, 1.3, .06, .75, 0, 1.0, -1.78); b.box(M.iron, .06, .05, .6, 0, .92, -2.3); b.rod(M.iron, .015, V3(-.57, 1.95, -1.75), V3(-.57, 1.95, -1.3)); b.rod(M.iron, .015, V3(.57, 1.95, -1.75), V3(.57, 1.95, -1.3));
  b.cyl(M.rods, .045, .045, G * 2, 0, AX, FZ, 'x', 14); b.cyl(M.rods, .04, .04, G * 2, 0, RAIL + .38, -1.18, 'x', 12);
  yield;
  // ---- tender: a cart with a water barrel and a bunker of coke ----
  t.box(M.oak, 1.42, .1, 2.45, 0, 1.0, 0); for (const s of [-1, 1]) { t.box(body, .06, .42, 2.3, s * .69, 1.26, 0); t.box(BK, .07, .05, 2.34, s * .69, 1.49, 0); t.box(M.oak, .1, .16, 2.6, s * .56, .88, 0); for (const z of [-.68, .68]) { t.box(M.iron, .1, .3, .2, s * .6, .7, z); for (let i = 0; i < 3; i++) t.box(M.rods, .06, .018, .6 - i * .14, s * .6, .86 + i * .02, z); } }
  t.box(body, 1.4, .42, .06, 0, 1.26, -1.15); t.box(BK, 1.42, .05, .07, 0, 1.49, -1.15);
  t.lathe(M.oak, [[.4, 0], [.45, .22], [.47, .7], [.45, 1.18], [.4, 1.4]], 0, 1.52, -1.1, PI / 2, 0, 0, 36); for (const [z, r] of [[-1.04, .425], [-.76, .462], [-.04, .462], [.24, .425]]) t.cyl(M.iron, r, r, .045, 0, 1.52, z, 'z', 40); for (const [z, e] of [[-1.09, 1], [.29, 1]]) t.cyl(M.oak, .4, .4, .02, 0, 1.52, z, 'z', 36); t.cyl(BR, .07, .08, .1, 0, 2.01, -.4, 'y', 18); t.add(tube([[0, 1.15, .3], [0, 1.0, .7], [.1, .85, 1.2], [.1, .9, 1.6]], .03), CU);
  yield; for (let i = 0; i < 70; i++) { if (i % 12 === 11) yield; t.add(new THREE.DodecahedronGeometry(.045 + rnd() * .05), M.coal, (rnd() - .5) * 1.2, 1.1 + rnd() * .22, .45 + rnd() * .65, rnd() * 6, rnd() * 6); }
  for (const z of [-.68, .68]) t.cyl(M.rods, .04, .04, G * 2, 0, RAIL + .46, z, 'x', 12);
  const back = [], small = [], big = [], gear = []; yield; yield* wheelsetSlowly(eng, small, -1.18, .38, 10, body, G); for (const z of [-.68, .68]) yield* wheelsetSlowly(tender, back, z, .46, 12, body, G);
  for (const s of [-1, 1]) {
    yield; const phase = s > 0 ? 0 : PI / 2, w = wheel(DR, 12, body, s, CR, .12); w.position.set(s * G, AX, FZ); eng.add(w); big.push({ w, phase }); yield;
    const m = new Builder(); m.box(M.rods, .035, .06, L, 0, 0, L / 2); m.box(M.rods, .06, .13, .17, 0, 0, 0); m.box(BR, .07, .06, .08, 0, 0, 0); m.box(M.rods, .06, .11, .14, 0, 0, L); const main = m.build(); eng.add(main);
    const x = new Builder(); x.box(M.iron, .1, .13, .15, 0, 0, 0); x.cyl(M.rods, .022, .022, .95, 0, 0, -.47, 'z', 12); const cross = x.build(); cross.rotation.x = .584; eng.add(cross); gear.push({ s, phase, main, cross });
  }
  yield; eng.add(yield* b.building()); yield; tender.add(yield* t.building()); yield; tender.position.z = -3.72;
  let angle = .8; const pose = () => {
    for (const d of big) d.w.rotation.x = angle + d.phase; for (const w of small) w.rotation.x = angle * DR / .38; for (const w of back) w.rotation.x = angle * DR / .46;
    for (const q of gear) { const a = angle + q.phase, py = CR * Math.cos(a), pz = CR * Math.sin(a), along = pz * .834 - py * .551, off = pz * .551 + py * .834, k = Math.sqrt(L * L - off * off) - along, y = AX + .551 * k, z = FZ - .834 * k; q.cross.position.set(q.s * CX, y, z); q.main.position.set(q.s * CX, AX + py, FZ + pz); q.main.rotation.x = Math.atan2(-(y - AX - py), z - FZ - pz); }
  }; pose();
  return { g, eng, tender, DR, stackTop: V3(0, 4.78, 1.27), valve: V3(0, BY + .8, -.05), spin(d) { angle += d; pose(); return angle; } };
}
