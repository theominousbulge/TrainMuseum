// The two giants, built from one pattern: the Berkshire (2-8-4) and Big Boy (4-8-8-4). First rough versions, shown without tenders.
// Points toward +z, rails at y = RAIL, sizes in metres. { lite: true } makes the cheap version for the miniatures.
Object.assign(M, { jet: enamel(0x1b1d21, { clearcoat: .7, clearcoatRoughness: .22 }), graphite: age(std(0x3c4045, .6, .4, { roughnessMap: smudge }), { amount: .8, rust: .25, tint: 0x9a938a, dent: .05 }) });

// A cast driving wheel: a plate with holes instead of spokes.
function discWheel(r, side, crank) {
  const b = new Builder(), w = .13, s = new THREE.Shape(); s.absarc(0, 0, r * .84, 0, TAU, false); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, h = new THREE.Path(); h.absarc(Math.cos(a) * r * .54, Math.sin(a) * r * .54, r * .135, 0, TAU, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: w * .7, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -w * .35); g.rotateY(PI / 2); b.add(g, M.jet); b.add(ring(r, r * .9, w), M.steel).add(ring(r * .905, r * .8, w * .9), M.jet).add(ring(r * .975, r * .93, .012), M.cream, side * w * .5); b.add(ring(r + .035, r * .88, .035), M.steel, -side * w * .5);
  b.cyl(M.jet, r * .22, r * .22, w * 1.3, 0, 0, 0, 'x'); b.box(M.jet, w, crank + .12, .26, side * .02, crank / 2, 0); b.box(M.jet, w * .9, r * .3, r * .95, 0, -r * .6, 0); b.cyl(M.steel, .065, .065, .34, side * .16, crank, 0, 'x', 14); return b.build();
}

function superpower({ lite = false, BY, R0, R1, smoke, fire, sets, pilot, trail, cab, stacks, domes, num, road }) {
  const g = new THREE.Group(), loco = new THREE.Group(), b = new Builder(), BK = M.jet, seg = lite ? 14 : 48, G = .76, DR = .87, AX = RAIL + DR, CR = .38, L = 3.6, CX = 1.2, PR = .46, TR = .54, RB = 2.25; g.add(loco);
  const rad = z => lerp(R1, R0, smooth(fire[1], smoke[0], z)), front = smoke[1], rear = cab[0], len = front - rear;
  // boiler, firebox and smokebox
  b.lathe(BK, [[R1, 0], [rad(lerp(fire[1], smoke[0], .33)), (smoke[0] - fire[1]) * .33], [rad(lerp(fire[1], smoke[0], .66)), (smoke[0] - fire[1]) * .66], [R0, smoke[0] - fire[1]]], 0, BY, fire[1], PI / 2, 0, 0, seg); b.cyl(M.graphite, R0 + .02, R0 + .02, front - smoke[0], 0, BY, (front + smoke[0]) / 2, 'z', seg);
  for (let z = fire[1]; z < smoke[0] + .1; z += 1.15) b.cyl(M.iron, rad(z) + .014, rad(z) + .014, .06, 0, BY, z, 'z', seg);
  const box = new THREE.Shape(); box.moveTo(-1.3, 1.95); box.lineTo(1.3, 1.95); box.lineTo(R1 + .02, BY); box.absarc(0, BY, R1 + .02, 0, PI, false); box.closePath(); b.add(new THREE.ExtrudeGeometry(box, { depth: fire[1] - fire[0], bevelEnabled: false, curveSegments: lite ? 8 : 24 }), BK, 0, 0, fire[0]);
  b.box(M.soot, 1.0, .75, len - 1.6, 0, 1.45, (front + rear) / 2); b.box(M.soot, 1.9, .5, trail[0] - trail[trail.length - 1] + 1.2, 0, 1.75, (trail[0] + trail[trail.length - 1]) / 2);
  // smokebox door, headlight and number
  b.lathe(M.graphite, [[R0 + .02, 0], [R0, .05], [R0 * .74, .08], [R0 * .73, .13], [R0 * .5, .22], [R0 * .2, .28], [0, .29]], 0, BY, front, PI / 2, 0, 0, seg); b.cyl(BK, .23, .2, .42, 0, BY + .1, front + .42, 'z', 24); if (!lite) b.add(new THREE.TorusGeometry(.225, .025, 8, 32), M.brightwork, 0, BY + .1, front + .63); const lens = new THREE.Mesh(new THREE.CircleGeometry(.2, 28), M.headlamp); lens.position.set(0, BY + .1, front + .635); loco.add(lens);
  // stacks, domes, bell, whistle
  for (const z of stacks) b.lathe(BK, [[.44, 0], [.36, .12], [.34, .42], [.4, .46], [.4, .5], [.3, .5], [.28, 0]], 0, BY + R0 - .06, z, 0, 0, 0, lite ? 12 : 32);
  for (const [z, r, h, l] of domes) { b.add(new THREE.SphereGeometry(1, lite ? 10 : 28, lite ? 6 : 14, 0, TAU, 0, PI / 2), BK, 0, BY + rad(z) - .1, z, 0, 0, 0, V3(r, h + .1, l)); if (!lite) b.cyl(M.iron, .16, .16, .05, 0, BY + rad(z) + h, z, 'y', 20); }
  b.box(BK, 2.7, .6, .7, 0, 1.55, sets[0].cyl); // cylinder saddle
  // running boards with a white edge, handrails, reservoirs, pipes
  for (const s of [-1, 1]) {
    b.box(BK, .52, .05, front - cab[1] - .3, s * 1.31, RB, (front + cab[1]) / 2 - .15); b.box(M.cream, .025, .08, front - cab[1] - .3, s * 1.575, RB, (front + cab[1]) / 2 - .15); if (lite) continue;
    const hy = .62, hx = z => Math.sqrt(rad(z) ** 2 - hy * hy) + .09; b.rod(M.rods, .022, V3(s * hx(cab[1]), BY + hy, cab[1]), V3(s * hx(front), BY + hy, front - .1), 8); for (let z = cab[1] + .6; z < front; z += 1.5) b.rod(M.rods, .018, V3(s * (hx(z) - .12), BY + hy - .02, z), V3(s * hx(z), BY + hy, z), 6);
    for (const [z, r] of domes) for (const d of [-.3, .3]) b.add(tube([.15, .45, .8, 1.15, 1.45].map(a => [s * Math.sin(a) * (rad(z) + .035), BY + Math.cos(a) * (rad(z) + .035), z + d + (a - .15) * d]).concat([[s * 1.12, RB + .02, z + d * 2.6]]), .022), M.iron);
    for (const q of sets) { const mid = (q.z[0] + q.z[3]) / 2; b.cyl(M.soot, .19, .19, 1.9, s * 1.33, RB - .24, mid - .7, 'z', 22); b.add(tube([[s * .5, BY - .7, q.cyl - .1], [s * 1.05, BY - .75, q.cyl], [s * 1.28, 2.0, q.cyl], [s * 1.25, 1.5, q.cyl]], .13), BK); }
    b.cyl(M.soot, .2, .2, .5, s * 1.34, RB + .3, smoke[0] - .6, 'y', 22); b.cyl(M.iron, .22, .22, .06, s * 1.34, RB + .58, smoke[0] - .6, 'y', 22); b.sphere(M.bulb, .07, s * .75, BY + R0 * .85, front + .06);
    b.box(M.iron, .32, .04, .3, s * 1.3, .55, rear + .4); b.box(M.iron, .32, .04, .3, s * 1.3, .95, rear + .4); for (const d of [-.16, .16]) b.rod(M.iron, .02, V3(s * 1.44, .55, rear + .4 + d), V3(s * 1.44, 2.0, rear + .4 + d));
  }
  if (!lite) { b.lathe(M.brightwork, [[.19, 0], [.17, .04], [.12, .16], [.07, .25], [0, .27]], 0, BY + rad(stacks[0] - 1.6) + .12, stacks[0] - 1.6, 0, 0, 0, 24); for (const s of [-1, 1]) b.box(BK, .05, .42, .07, s * .23, BY + rad(stacks[0] - 1.6) + .16, stacks[0] - 1.6); }
  const wz = domes[domes.length - 1][0] - .95; b.cyl(M.brightwork, .06, .06, .3, .3, BY + R1 + .2, wz, 'y', 14);
  // front deck and pilot
  b.box(BK, 2.7, .12, .95, 0, 1.45, front + .4); b.box(BK, 2.9, .4, .22, 0, 1.15, front + .85); for (let i = 0; i < (lite ? 7 : 21); i++) { const x = (i / (lite ? 6 : 20) * 2 - 1) * 1.3; b.rod(BK, .032, V3(x, 1.0, front + .92), V3(x * .92, .24, front + 1.6 - Math.abs(x) * .42), 6); } for (const s of [-1, 1]) b.rod(BK, .05, V3(s * 1.22, .24, front + 1.05), V3(0, .24, front + 1.62), 8);
  b.box(M.iron, .22, .26, .4, 0, 1.0, front + 1.12); if (!lite) for (const s of [-1, 1]) { b.rod(M.rods, .024, V3(s * 1.25, 1.35, front + .9), V3(s * 1.25, 2.05, front + .9)); b.rod(M.rods, .024, V3(s * 1.25, 2.05, front + .9), V3(s * .8, 2.3, front + .1)); b.cyl(BK, .3, .3, .62, s * .62, 1.86, front + .42, 'y', 24); b.cyl(M.iron, .315, .315, .05, s * .62, 2.0, front + .42, 'y', 24); }
  // cab
  const FL = 1.9, CT = 3.95, cz = (cab[0] + cab[1]) / 2, cl = cab[1] - cab[0], side = new THREE.Shape(); side.moveTo(-cl / 2, FL); side.lineTo(cl / 2, FL); side.lineTo(cl / 2, CT); side.lineTo(-cl / 2, CT); side.closePath(); for (const c of [-.46, .46]) { const h = new THREE.Path(); h.moveTo(c - .38, 2.98); h.lineTo(c + .38, 2.98); h.lineTo(c + .38, 3.68); h.lineTo(c - .38, 3.68); h.closePath(); side.holes.push(h); }
  const sg = new THREE.ExtrudeGeometry(side, { depth: .06, bevelEnabled: false }); for (const s of [-1, 1]) { b.add(sg, BK, s > 0 ? 1.5 : -1.56, 0, cz, 0, PI / 2); for (const c of [-.46, .46]) for (const d of [-.37, 0, .37]) b.box(M.maroon, .05, .7, .04, s * 1.53, 3.33, cz + c + d); b.box(M.cream, .02, .03, cl - .1, s * 1.565, 2.02, cz); if (!lite) { const p = signPanel(cl - .3, .62, '#17181b', [[num, .54, .74, .06]], 300); p.position.set(s * 1.567, 2.52, cz); p.rotation.y = s * PI / 2; loco.add(p); } }
  const roof = new THREE.Shape(); roof.moveTo(-1.68, CT); roof.quadraticCurveTo(0, CT + 1.25, 1.68, CT); roof.lineTo(1.5, CT); roof.quadraticCurveTo(0, CT + 1.1, -1.5, CT); roof.closePath(); b.add(new THREE.ExtrudeGeometry(roof, { depth: cl + .5, bevelEnabled: false, curveSegments: 20 }), BK, 0, 0, cab[0] - .35);
  const wall = new THREE.Shape(); wall.moveTo(-1.5, FL); wall.lineTo(1.5, FL); wall.lineTo(1.5, CT); wall.quadraticCurveTo(0, CT + 1.1, -1.5, CT); wall.closePath(); b.add(new THREE.ExtrudeGeometry(wall, { depth: .06, bevelEnabled: false, curveSegments: 16 }), BK, 0, 0, cab[1] - .06); b.box(M.walnut, 3.0, .08, cl, 0, FL + .04, cz); b.box(M.soot, 2.0, 1.7, .2, 0, 2.9, cab[1] - .2);
  if (!lite) { for (const [x, y] of [[-.5, 3.4], [0, 3.55], [.5, 3.4], [-.25, 3.1], [.25, 3.1]]) { b.cyl(M.brightwork, .12, .12, .06, x, y, cab[1] - .33, 'z', 20); b.cyl(M.cream, .1, .1, .065, x, y, cab[1] - .335, 'z', 20); } for (const s of [-1, 1]) { b.box(M.maroon, .5, .1, .5, s * 1.1, 2.55, cz - .3); b.box(M.maroon, .5, .6, .08, s * 1.1, 2.88, cz - .56); } const f = new THREE.Mesh(new THREE.CircleGeometry(.24, 24), M.fire); f.position.set(0, 2.45, cab[1] - .31); f.rotation.y = PI; loco.add(f); }

  // wheels and rods
  const drivers = [], small = [], gear = [], idle = [...pilot.map(z => [z, PR]), ...trail.map(z => [z, TR])];
  if (lite) {
    const plain = (z, r) => { for (const s of [-1, 1]) { b.add(ring(r, r * .8, .13, 9), M.steel, s * G, RAIL + r, z); b.cyl(BK, r * .8, r * .8, .06, s * G, RAIL + r, z, 'x', 10); } }; for (const [z, r] of idle) plain(z, r); for (const q of sets) { for (const z of q.z) plain(z, DR); for (const s of [-1, 1]) { b.cyl(BK, .42, .42, 1.0, s * CX, AX + .1, q.cyl, 'z', 10); b.box(M.rods, .06, .13, 5.6, s * .95, AX - .3, (q.z[0] + q.z[3]) / 2); b.box(M.rods, .06, .13, L, s * 1.08, AX - .15, q.main + L / 2); } }
  } else {
    for (const [z, r] of idle) { wheelset(loco, small, z, r, 10, BK, G); b.cyl(M.rods, .07, .07, G * 2, 0, RAIL + r, z, 'x', 12); for (const s of [-1, 1]) b.box(M.soot, .12, .26, .34, s * 1.0, RAIL + r, z); } for (const s of [-1, 1]) if (trail.length > 1) b.box(M.soot, .1, .22, trail[0] - trail[trail.length - 1] + .8, s * 1.0, RAIL + TR + .22, (trail[0] + trail[trail.length - 1]) / 2);
    for (const q of sets) for (const s of [-1, 1]) {
      const phase = q.phase + (s > 0 ? 0 : PI / 2), C = q.cyl, mid = (q.z[0] + q.z[3]) / 2; for (const z of q.z) { const w = discWheel(DR, s, CR); w.position.set(s * G, AX, z); loco.add(w); drivers.push({ w, phase }); b.cyl(M.rods, .08, .08, G * 2, 0, AX, z, 'x', 12); }
      b.cyl(BK, .39, .39, 1.0, s * CX, AX + .02, C, 'z', 32); for (const d of [-.5, .5]) b.cyl(M.iron, .42, .42, .07, s * CX, AX + .02, C + d, 'z', 32); b.cyl(M.rods, .3, .3, .05, s * CX, AX + .02, C + .55, 'z', 28); b.cyl(BK, .23, .23, 1.15, s * 1.22, AX + .58, C, 'z', 26); b.cyl(M.rods, .16, .16, .04, s * 1.22, AX + .58, C + .59, 'z', 20);
      for (const d of [-.16, .16]) b.box(M.rods, .09, .05, 1.35, s * CX, AX + d, q.main + L + .02); b.box(M.soot, .3, .8, .08, s * 1.15, AX + .22, q.main + 2.6); b.box(M.iron, .1, .55, .16, s * 1.34, AX + .35, q.main + 2.45); b.rod(M.rods, .026, V3(s * 1.34, AX + .5, q.main + 2.45), V3(s * 1.24, AX + .58, C - .6), 8);
      const c = new Builder(); c.box(M.rods, .055, .12, 5.6, 0, 0, 0); for (const z of q.z) { c.box(M.rods, .08, .24, .3, 0, 0, z - mid); c.cyl(M.brightwork, .035, .035, .06, 0, .15, z - mid, 'y', 12); } const coupling = c.build(); loco.add(coupling);
      const m = new Builder(); m.box(M.rods, .06, .15, L, 0, 0, L / 2); m.box(M.rods, .09, .27, .34, 0, 0, 0); m.box(M.rods, .09, .19, .26, 0, 0, L); const main = m.build(); loco.add(main); const x = new Builder(); x.box(M.iron, .24, .26, .34, 0, 0, 0); x.box(M.brightwork, .13, .03, .36, 0, .14, 0); x.cyl(M.rods, .045, .045, 1.35, 0, 0, .7, 'z', 12); const cross = x.build(); loco.add(cross);
      const e = new Builder(); e.box(M.rods, .035, .06, 1, 0, 0, .5); const ecc = e.build(); loco.add(ecc); gear.push({ s, phase, coupling, main, cross, ecc, mid, at: q.main });
    }
  }
  loco.add(b.build());
  let angle = .9; const pose = () => {
    for (const d of drivers) d.w.rotation.x = angle + d.phase; for (const w of small) w.rotation.x = angle * DR / w.userData.r;
    for (const q of gear) { const a = angle + q.phase, py = CR * Math.cos(a), pz = CR * Math.sin(a), ey = .17 * Math.cos(a + 1.6), ez = .17 * Math.sin(a + 1.6), fy = .08, fz = 2.45 + .12 * Math.sin(a + 1.6), dy = fy - ey, dz = fz - ez; q.coupling.position.set(q.s * .93, AX + py, q.mid + pz); q.main.position.set(q.s * 1.06, AX + py, q.at + pz); q.main.rotation.x = Math.asin(py / L); q.cross.position.set(q.s * CX, AX, q.at + pz + Math.sqrt(L * L - py * py)); q.ecc.position.set(q.s * 1.34, AX + ey, q.at + ez); q.ecc.rotation.x = -Math.atan2(dy, dz); q.ecc.scale.z = Math.hypot(dy, dz); }
  }; pose();
  return { g, loco, DR, stackTop: V3(0, BY + R0 + .5, stacks[0]), whistle: V3(.3, BY + R1 + .35, wz), spin(d) { angle += d; pose(); return angle; } };
}
const buildBerkshire = (o = {}) => superpower({ BY: 3.08, R0: 1.12, R1: 1.24, smoke: [3.9, 6.5], fire: [-6.6, -3.2], sets: [{ z: [2.78, .93, -.93, -2.78], main: -.93, cyl: 4.6, phase: 0 }], pilot: [5.75], trail: [-5.1, -6.95], cab: [-8.6, -6.6], stacks: [5.3], domes: [[2.6, .5, .34, .85], [-.6, .46, .36, .55]], num: '765', ...o });
const buildBigBoy = (o = {}) => superpower({ BY: 3.28, R0: 1.28, R1: 1.36, smoke: [6.3, 11.2], fire: [-10.9, -5.2], sets: [{ z: [6.7, 4.85, 3, 1.15], main: 3, cyl: 8.5, phase: 0 }, { z: [-2.4, -4.25, -6.1, -7.95], main: -6.1, cyl: -.6, phase: .8 }], pilot: [11, 9.4], trail: [-9.65, -11.2], cab: [-12.9, -10.9], stacks: [9.1, 8.3], domes: [[5, .56, .26, 1.0], [1.6, .5, .28, .6], [-2.2, .56, .26, 1.0]], num: '4014', ...o });
// Small tenders for the miniatures, centred on their own middle.
const liteTender = (len, axles) => { const b = new Builder(); b.box(M.jet, 3.0, 2.5, len, 0, 2.5, 0); b.box(M.jet, 2.6, .3, len, 0, 1.1, 0); b.box(M.coal, 2.4, .5, len * .55, 0, 3.85, len * .18); b.box(M.cream, 3.02, .06, len, 0, 1.4, 0); for (const z of axles) b.cyl(M.iron, .5, .5, 1.65, 0, .64, z, 'x', 10); return b.build(); /* its meshes must be direct children, or the miniature trains leave it out */ };
