// ===== Horseshoe Curve, near Altoona, Pennsylvania, on an autumn evening in the 1890s. Scale 1:32. =====
// A generator: the loader builds the table a small step at a time while the visitor walks, so it yields between pieces to keep every frame short.
function* makeHorseshoe() {
  const g = new THREE.Group(), b = new Builder(), TY = .95, S = 1 / 32, W = 7.1, D = 3.8, PX = 2.97, PZ = .95;
  g.position.set(7.6, 0, -14); g.rotation.y = -PI / 2; // local +z faces the aisle, local +x runs toward the entrance
  for (const s of [-1, 1]) { b.box(M.walnut, 7.3, .3, .1, 0, TY - .05, s * 1.95); b.box(M.walnut, .1, .3, 4, s * 3.6, TY - .05, 0); b.box(M.brightwork, 7.32, .025, .025, 0, TY + .02, s * 2.005); }
  b.box(M.greenDk, 6.6, .75, 3.3, 0, .42, 0); b.box(M.brass, 6.7, .05, 3.4, 0, .06, 0); for (const x of [-2.2, 0, 2.2]) b.box(M.walnut, 1.9, .5, .04, x, .45, 1.66);

  // ---- the line: in from the right, round the head of the valley, out to the left, climbing all the way ----
  const half = [[3.6, .95], [3.0, .95], [2.5, .92], [2.05, .66], [1.86, .2], [1.78, -.28], [1.45, -.74], [.8, -.99]], plan = [...half, [0, -1.06], ...half.map(([x, z]) => [-x, z]).reverse()];
  const N = 480, line = new THREE.CatmullRomCurve3(plan.map(([x, z]) => V3(x, 0, z)), false, 'centripetal').getSpacedPoints(N); line.forEach((p, i) => p.y = TY + .11 + .16 * i / N);
  const LEN = line.reduce((s, p, i) => i ? s + p.distanceTo(line[i - 1]) : 0, 0), OFF = .059;
  const side = line.map((p, i) => { const a = line[Math.max(0, i - 1)], c = line[Math.min(N, i + 1)], d = Math.hypot(c.x - a.x, c.z - a.z); return [-(c.z - a.z) / d, (c.x - a.x) / d]; });
  const at = (s, o, out) => { const f = clamp(s / LEN * N, 0, N - .001), i = Math.floor(f), t = f - i; return out.set(lerp(line[i].x + side[i][0] * o, line[i + 1].x + side[i + 1][0] * o, t), lerp(line[i].y, line[i + 1].y, t), lerp(line[i].z + side[i][1] * o, line[i + 1].z + side[i + 1][1] * o, t)); };

  // ---- land ----
  const near = (x, z) => { let m = 1e9, k = 0; for (let i = 0; i <= N; i += 3) { const d = (line[i].x - x) ** 2 + (line[i].z - z) ** 2; if (d < m) { m = d; k = i; } } return [Math.sqrt(m), line[k].y]; };
  const poly = line.filter((_, i) => i % 6 === 0).map(p => [p.x, p.z]).concat([[-3.7, 3], [3.7, 3]]), inValley = (x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, e] = poly[i], [p, q] = poly[j]; if ((e > z) !== (q > z) && x < (p - a) * (z - e) / (q - e) + a) c = !c; } return c; };
  const LAKE = TY + .055, lake = (x, z) => Math.hypot(x / (.9 + .07 * Math.sin(z * 7)), (z - .02) / (.44 + .05 * Math.sin(x * 5))), lane = x => 1.8 + .03 * Math.sin(x * 1.6 + .4);
  const height = (x, z) => {
    const [d, ty] = near(x, z), bumps = .016 * Math.sin(x * 5.3 + z * 3.1) + .012 * Math.cos(z * 8.7 - x * 4.1), ax = Math.abs(x), n = fbm(x * 2.6, z * 2.6) - .5; let h;
    if (inValley(x, z)) { h = lerp(ty - .012, TY + .075 + bumps + n * .03, smooth(.145, .5, d)); const e = lake(x, z); if (e < 1.8) h = lerp(LAKE - .05, lerp(Math.max(h, LAKE + .016), h, smooth(1.35, 1.8, e)), smooth(.85, 1.25, e)); } // the shore always rises above the water
    else h = ty - .012 + smooth(.145, .32, d) * .07 + smooth(.22, 1.0, d) * (.36 + .1 * Math.sin(x * 1.9 + 1) + .07 * Math.sin(x * 4.3 - z * 3)) + smooth(.15, .5, d) * bumps * 1.8 + smooth(.2, .6, d) * (n * .13 + (fbm(x * 8, z * 8) - .5) * .035);
    return withTunnel(h, ax, z - PZ, d, PX, .5); // a hill over each tunnel mouth
  };
  yield; const tg = yield* landGrid(W, D, 250, 134, height), p = tg.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), K = c.clone(), C = h => new THREE.Color(h), meadow = C(0x6f7c3e), gold = C(0xa08c4c), litter = C(0x6d4c30), rust = C(0x8a5430), rock = C(0x6f675e), mud = C(0x5a4c38), dirt = C(0x8d7252);
  const inside = (x, z) => inValley(x, z) && tunnelHill(Math.abs(x), z - PZ, .5) < .04; yield* smoothNormals(tg);
  for (let i = 0; i < p.count; i++) {
    if (i % 200 === 199) yield;
    const x = p.getX(i), z = p.getZ(i), [d] = near(x, z), n = fbm(x * 3.2, z * 3.2), m = fbm(x * 11 + 4, z * 11), steep = 1 - tg.attributes.normal.getY(i);
    if (inside(x, z)) c.copy(meadow).lerp(gold, smooth(.42, .72, n)).lerp(litter, smooth(.6, .85, m) * .5).lerp(mud, 1 - smooth(1.0, 1.22, lake(x, z) + (m - .5) * .12)).lerp(dirt, .85 * (1 - smooth(.035, .065, Math.abs(z - lane(x)) + (m - .5) * .025))); else c.copy(litter).lerp(rust, smooth(.4, .7, n)).lerp(gold, smooth(.5, .8, m) * .5).lerp(rock, Math.max(1 - smooth(.18, .32, d + (m - .5) * .08), smooth(.12, .4, steep + (m - .5) * .15)));
    if (d < .17) c.lerp(K.set(0x5d5650), 1 - smooth(.13, .17, d)); const v = .94 + rnd() * .12; col[i * 3] = c.r * v; col[i * 3 + 1] = c.g * v; col[i * 3 + 2] = c.b * v;
  }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); const terrain = new THREE.Mesh(tg, std(0xffffff, .95, 0, { vertexColors: true, ...yield* groundTex() })); terrain.castShadow = terrain.receiveShadow = true; g.add(terrain);
  const ribbon = (n, f) => { const pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const [a, e] = f(i / n); pos.push(...a, ...e); uv.push(i / 4, 0, i / 4, 1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  // cut-away earth round the edge, like a slice of the hills
  const earth = std(0x4d3625, .95, 0, { side: THREE.DoubleSide }), hx = W / 2, hz = D / 2; for (const [x0, z0, x1, z1] of [[-hx, hz, hx, hz], [hx, hz, hx, -hz], [hx, -hz, -hx, -hz], [-hx, -hz, -hx, hz]]) { yield; b.add(ribbon(x0 === x1 ? 134 : 250, t => { const x = lerp(x0, x1, t), z = lerp(z0, z1, t); return [[x, TY - .06, z], [x, height(x, z), z]]; }), earth); } yield;
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.2, 60).rotateX(-PI / 2), std(0x1d3a4a, .07, .35)); water.scale.z = .56; water.position.set(0, LAKE, .02); water.receiveShadow = true; g.add(water);

  // ---- two tracks ----
  b.add(ribbon(300, t => { const s = t * LEN, a = at(s, -.135, V3()), e = at(s, .135, V3()); return [[a.x, a.y - .006, a.z], [e.x, e.y - .006, e.z]]; }), std(0x6a625a, 1, 0, { side: THREE.DoubleSide }));
  let done = 0; const v = V3(), v2 = V3(); for (const o of [-OFF, OFF]) {
    for (const r of [-.0237, .0237]) { yield; b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 121 }, (_, i) => { const q = at(i / 120 * LEN, o + r, V3()); q.y += .003; return q; })), 300, .0032, 4), M.steel); }
    for (let s = .3; s < LEN - .3; s += .024) { if (done++ % 50 === 0) yield; at(s, o, v); at(s + .01, o, v2); b.box(M.wood, .078, .006, .012, v.x, v.y - .004, v.z, 0, Math.atan2(v2.x - v.x, v2.z - v.z)); }
  }
  // tunnel mouths
  for (const s of [-1, 1]) yield* tunnelMouth(g, b, M.stone, s, PX, near(s * PX, PZ)[1], PZ, .135, .09, .05, 0);

  // ---- village, station, telegraph ----
  const board = (hex, up) => std(hex, .85, 0, { map: canvasTex(128, 128, boards(up), [1, 1]) }), wall = board(0xe0d5b8, false); yield; const butter = board(0xc9a868, false); yield; const sageGreen = board(0x8d9a7c, false); yield; const barnRed = board(0x7f2a1e, true); yield; const stationRed = board(0x8a3a28, true); yield; const slate = std(0x4b494f, .8, .1, { map: canvasTex(128, 128, boards(true), [1, 1]) }), trim = std(0xe9e4d6, .7, 0), door = std(0x3f2a22, .7, 0), dark = std(0x1a1c20, .6, 0); yield;
  const home = homeKit(b, height, { roofing: slate, trim, door, dark }), put = plant(b, height), homes = [[-1.35, 1.3, .3, .11, .15, .08, wall], [-1.75, 1.5, -.2, .1, .14, .075, sageGreen], [-1.05, 1.6, 1.3, .1, .13, .075, butter], [1.5, 1.42, -.4, .11, .15, .08, wall], [1.84, 1.6, .5, .1, .13, .075, butter], [2.25, 1.6, 1.2, .1, .15, .075, sageGreen], [-2.4, 1.55, .9, .13, .18, .1, barnRed]]; for (const [x, z, r, w, d, h, m] of homes) { home(x, z, r, w, d, h, m, { barn: m === barnRed }); yield; }
  chapel(b, height, home, { roofing: slate, trim, door, dark })(-1.95, 1.24, wall); yield;
  home(0, -.8, PI / 2, .075, .22, .06, stationRed); yield; { const y = near(0, -.9)[1] - .004; b.box(M.wood, .5, .012, .05, 0, y - .004, -.9); for (let x = -.24; x <= .25; x += .08) b.box(M.bark, .005, .05, .005, x, y - .03, -.88); yield; const s = new THREE.Mesh(new THREE.PlaneGeometry(.2, .05), lettering('KITTANNING POINT', '#e9dfc4', '#2b1a14')), Y = height(0, -.7); s.position.set(0, Y + .05, -.697); g.add(s); yield; b.box(trim, .206, .056, .004, 0, Y + .05, -.7); for (const e of [-.085, .085]) b.box(M.bark, .005, .08, .005, e, Y + .03, -.703); } // Kittanning Point station, its platform and its board
  { let last = null; for (let s = .75; s < LEN - .7; s += .34) { yield; at(s, .19, v); const y = height(v.x, v.z), e = V3(v.x, y + .186, v.z), t = at(s + .02, .19, v2).sub(v), r = Math.atan2(t.x, t.z), cx = Math.cos(r), sz = -Math.sin(r); b.cyl(M.bark, .003, .005, .2, v.x, y + .1, v.z, 'y', 6); for (const h of [.18, .164]) b.box(M.bark, .05, .004, .005, v.x, y + h, v.z, 0, r); for (const k of [-.021, -.009, .009, .021]) { b.cyl(M.water, .0015, .002, .005, e.x + cx * k, e.y - .002, e.z + sz * k, 'y', 6); if (last) { const f = last, q = w => V3(lerp(f.x + f.cx * k, e.x + cx * k, w), lerp(f.y, e.y, w) - .05 * w * (1 - w), lerp(f.z + f.sz * k, e.z + sz * k, w)); for (let j = 0; j < 5; j++) b.rod(M.iron, .0005, q(j / 5), q((j + 1) / 5), 3); } } last = Object.assign(e, { cx, sz }); } }
  for (const x of [-.75, -.25, .25, .75]) { const z = .98, y = height(x, z); b.lathe(M.iron, [[.006, 0], [.006, .004], [.0032, .009], [.0022, .02], [.0018, .066], [.004, .07], [.004, .072]], x, y, z, 0, 0, 0, 10); b.box(M.iron, .018, .0012, .0012, x, y + .062, z); b.cyl(M.bulb, .0062, .004, .012, x, y + .078, z, 'y', 6); b.add(new THREE.ConeGeometry(.0085, .006, 6), M.iron, x, y + .087, z); }

  // ---- the valley: a lane with a buggy, fences, cows, corn shocks, pumpkins, a landing for the boat ----
  yield; yield* ruts(b, ribbon, height, lane, std(0x6d553c, 1, 0, { side: THREE.DoubleSide }), .014); const fences = [[[-.98, 1.0], [-1.28, 1.1], [-1.62, 1.13]], [[1.05, .98], [1.5, 1.14], [2.0, 1.2], [2.3, 1.12]], [[-.9, 1.74], [-.3, 1.735], [.4, 1.74], [1.2, 1.73]]]; for (const f of fences) yield* railFence(b, height)(f);
  const fenced = (x, z) => fences.some(f => f.some(([a, e], i) => { if (!i) return false; const [p, q] = f[i - 1], u = a - p, w = e - q, t = clamp(((x - p) * u + (z - q) * w) / (u * u + w * w), 0, 1); return Math.hypot(x - p - u * t, z - q - w * t) < .06; }));
  const zoo = animals(b, height), brown = std(0x6b3f26, .9, 0), cream = std(0xd8c9ac, .9, 0), black = std(0x2a2624, .9, 0); for (const [x, z, r, e, m] of [[-1.35, .3, .6, 1, 0], [-1.2, .62, 2.4, 1, 1], [-1.42, .55, -1.2, 0, 2], [1.28, .5, 1.9, 1, 1], [1.42, .22, -.5, 1, 0], [1.12, .72, 3, 0, 2], [1.35, .8, -1.8, 1, 0]]) { yield; zoo.cow(x, z, r, [brown, cream, black][m], cream, 1, e); } yield;
  { const X = .45, k = new Builder(); zoo.horse(X + .085, lane(X), PI / 2, brown); k.box(M.jet, .028, .012, .036, 0, .026, 0); k.box(M.maroon, .026, .005, .014, 0, .034, -.006); k.add(new THREE.CylinderGeometry(.019, .019, .03, 14, 1, true, PI * .9, PI * 1.05).rotateZ(PI / 2), std(0x1b1a1c, .7, 0, { side: THREE.DoubleSide }), 0, .046, -.004); for (const s of [-1, 1]) { for (const [q, w] of [[-.018, .016], [.024, .013]]) { k.add(ring(w, w * .88, .0024, 24), M.jet, s * .019, w, q); for (let i = 0; i < 5; i++) k.box(M.maroon, .0012, w * 1.85, .0012, s * .019, w, q, i / 5 * PI); } k.rod(M.bark, .001, V3(s * .011, .024, .018), V3(s * .011, .034, .092), 4); } put(k, X, lane(X), PI / 2, .003); }
  { const x = -.86, z = .1, y = LAKE + .012; b.box(M.wood, .16, .004, .034, x, y, z); for (const i of [-.07, 0, .07]) for (const j of [-.016, .016]) b.cyl(M.bark, .0022, .0022, .05, x + i, y - .01, z + j, 'y', 6); }
  const tinted = std(0xffffff, .92, 0, { vertexColors: true }), blades = std(0xffffff, .95, 0, { vertexColors: true }), scatter = sow(g, W, D, height), clear = (x, z) => !fenced(x, z) && homes.every(h => Math.hypot(x - h[0], z - h[1]) > .13) && Math.hypot(x + 1.95, z - 1.28) > .16 && !(Math.abs(x) < .28 && z > -.94 && z < -.66) && Math.abs(z - lane(x)) > .045 && !(Math.abs(x) > PX - .3 && Math.abs(x) < PX + .1 && Math.abs(z - PZ) < .24);
  const field = (x, z) => inside(x, z) && near(x, z)[0] > .165 && lake(x, z) > 1.1 && clear(x, z), wood = (x, z) => !inside(x, z) && (near(x, z)[0] > .225 || Math.abs(x) > PX + .12) && clear(x, z);
  for (let k = 0; k < 2; k++) yield* scatter(tuft(10, .02, .0015, .6, 0x59652f, k ? 0xb8a559 : 0x8c9a4a), blades, 2200, field, () => [.5 + rnd() * .75, 1, 0xffffff, 0], false);
  yield* scatter(tuft(12, .05, .0014, .28, 0x5f6236, 0xb79f62), blades, 420, (x, z) => { const e = lake(x, z); return e > .99 && e < 1.1 && inside(x, z) && fbm(x * 5, z * 5) > .45; }, () => [.6 + rnd() * .7, 1, 0xffffff, 0]); // reeds
  for (const f of [0xc08a2c, 0x9a4420, 0xb8692a]) yield* scatter(tuft(9, .013, .0042, 1.5, f, f), blades, 800, (x, z) => wood(x, z) || rnd() < .06 && field(x, z), () => [.7 + rnd() * .8, .8, 0xffffff, 0], false); // fallen leaves
  yield* scatter(tuft(12, .03, .002, .8, 0x4a4a2c, 0x8a8440), blades, 700, wood, () => [.6 + rnd() * .7, 1, 0xffffff, 0], false);
  for (let k = 0; k < 3; k++) yield* scatter(yield* fuse([granite(.045, k * 5 + 3, 0, 0, 0, GREY, 14, 9)]), tinted, 70, (x, z) => { const d = near(x, z)[0]; return wood(x, z) && (d < .36 || rnd() < .25) || field(x, z) && rnd() < .012; }, () => [.25 + rnd() * rnd() * 1.3, .9, 0xffffff, .12]);
  for (let k = 0; k < 2; k++) yield* scatter(yield* fuse([granite(.03, k * 7 + 5, 0, 0, 0, GREY, 12, 8)]), tinted, 45, (x, z) => { const e = lake(x, z); return e > 1.0 && e < 1.13 && Math.hypot(x + .9, z - .1) > .12 && inside(x, z); }, () => [.2 + rnd() * rnd() * .6, .8, 0xffffff, .1]); // stones along the water's edge
  yield* scatter(tuft(46, .062, .0019, .3, 0x9a8048, 0xd6bd7c), blades, 14, (x, z) => x > 2.02 && x < 2.42 && z > 1.2 && z < 1.38, () => [.8 + rnd() * .2, 1, 0xffffff, 0]);
  { const rib = new THREE.SphereGeometry(.009, 14, 8), q = rib.attributes.position; for (let i = 0; i < q.count; i++) { const f = 1 + .09 * Math.cos(Math.atan2(q.getZ(i), q.getX(i)) * 7); q.setXYZ(i, q.getX(i) * f, q.getY(i) * .78 + .008, q.getZ(i) * f); } rib.computeVertexNormals(); yield* scatter(yield* fuse([[rib, c => c.set(0xd0701e)], [new THREE.CylinderGeometry(.0008, .0014, .005, 5).translate(0, .0165, 0), c => c.set(0x55602c)]]), tinted, 44, (x, z) => x > 1.02 && x < 1.36 && z > 1.42 && z < 1.68, () => [.6 + rnd() * .7, .9 + rnd() * .2, 0xffffff, 0]); }
  yield* stones(g, at, LEN, 5500, .145, [0x6a625a, 0x857c72, 0x544e48, 0x776a5c]);

  // ---- autumn woods ----
  const spots = [[], []]; for (let i = 0; i < 5000 && spots[0].length < 820; i++) {
    if (i % 150 === 149) yield; const x = (rnd() - .5) * (W - .12), z = (rnd() - .5) * (D - .12), [d] = near(x, z), inn = inside(x, z); if (Math.abs(x) < PX + .12 && d < (inn ? .3 : .275) || lake(x, z) < 1.25 && inn || Math.abs(x) > PX - .06 && Math.abs(x) < PX + .1 && Math.abs(z - PZ) < .3 || !clear(x, z) || x > 1 && x < 2.45 && z > 1.18 && z < 1.7) continue;
    if (inn && (rnd() > .14 || z > 1.1 && Math.abs(x) < 2.6 && rnd() > .25 || z > .8 && Math.abs(x) < .95)) continue; const pine = rnd() < .2; spots[+pine].push([x, height(x, z), z, (inn ? .75 : .9) + rnd() * .5]);
  }
  const inst = (geo, mat, n, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; }, tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), te = new THREE.Euler(), fall = [0xb8451f, 0xd07a28, 0xd2a236, 0x94361f, 0x8c8a40, 0x5f6e35, 0xc4631f];
  for (let k = 0; k < 4; k++) { yield; const mine = spots[0].filter((_, i) => i % 4 === k), { crown, wood } = yield* leafTree(), leaves = inst(crown, tinted, mine.length), trunks = inst(wood, M.bark, mine.length); yield; mine.forEach(([x, y, z, s], i) => { tm.compose(V3(x, y, z), tq.setFromEuler(te.set(0, rnd() * 6, 0)), V3(s * (.9 + rnd() * .25), s * (.9 + rnd() * .3), s)); leaves.setMatrixAt(i, tm); trunks.setMatrixAt(i, tm); leaves.setColorAt(i, c.set(fall[rnd() * fall.length | 0]).multiplyScalar(.9 + rnd() * .35)); }); }
  yield; { const pines = inst(yield* fir(-1, 5, 11), tinted, spots[1].length); spots[1].forEach(([x, y, z, s], i) => { pines.setMatrixAt(i, tm.compose(V3(x, y - .006, z), tq.setFromEuler(te.set(0, rnd() * 6, 0)), V3(s * .8, s * (.75 + rnd() * .3), s * .8))); pines.setColorAt(i, c.set(0xffffff).multiplyScalar(.8 + rnd() * .5)); }); }

  // ---- sightseers on the green, a track gang, and somebody fishing ----
  const people = []; const stand = (x, z, coat) => people.push({ x, z, size: .8, coat });
  for (let i = 0; i < 46; i++) stand((rnd() - .5) * 1.7, 1.02 + rnd() * .5); for (let i = 0; i < 9; i++) { at(LEN * .5 + (i - 4) * .07, -.19 - rnd() * .03, v); stand(v.x, v.z); } for (let i = 0; i < 7; i++) { at(1.95 + i * .05, -.18, v); stand(v.x, v.z, 0x3d4f6b); }
  const crowd = yield* buildCrowd(people, g, height, () => 0, { stay: true, look: [0, -1.2] });
  const bb = new Builder(); bb.add(new THREE.SphereGeometry(.05, 14, 6, 0, TAU, PI / 2, PI / 2), M.walnut, 0, .014, 0, 0, 0, 0, V3(.45, .5, 1)); bb.cyl(M.maroon, .006, .009, .03, 0, .014, -.012, 'y', 8); bb.sphere(M.cream, .0055, 0, .034, -.012); bb.cyl(M.bark, .01, .01, .0015, 0, .039, -.012, 'y', 10); bb.rod(M.bark, .0009, V3(.003, .02, -.008), V3(.03, .055, .07), 4); const boat = bb.build(); boat.position.set(.38, LAKE, .02); boat.rotation.y = .7; g.add(boat);

  // ---- trains. Every kind of vehicle is drawn as one batch, however many there are. ----
  yield; const model = yield* buildConsolidation({ lite: true }); model.tender.position.set(0, 0, 0); yield;
  const truck = (k, z) => { for (const d of [-.8, .8]) k.cyl(M.iron, .4, .4, 1.6, 0, .54, z + d, 'x', 10); k.box(M.iron, 2.0, .2, 2.0, 0, .75, z); };
  const hopper = new Builder(); { const s = new THREE.Shape(); s.moveTo(-3.9, 2.9); s.lineTo(3.9, 2.9); s.lineTo(3.9, 2.3); s.lineTo(1.5, .9); s.lineTo(-1.5, .9); s.lineTo(-3.9, 2.3); s.closePath(); hopper.add(new THREE.ExtrudeGeometry(s, { depth: 2.7, bevelEnabled: false }).translate(0, 0, -1.35), M.tuscan, 0, 0, 0, 0, PI / 2); hopper.box(M.iron, 2.4, .22, 8.0, 0, 1.05, 0); for (const z of [-3.2, -1.9, -.6, .6, 1.9, 3.2]) hopper.box(M.maroon, 2.82, 1.3, .12, 0, 2.3, z); hopper.add(new THREE.IcosahedronGeometry(1, 2), M.coal, 0, 2.75, 0, 0, 0, 0, V3(1.25, .75, 3.7)); for (const z of [-2.9, 2.9]) truck(hopper, z); }
  yield; const box = new Builder(); box.box(M.tuscan, 2.75, 2.5, 9.6, 0, 2.35, 0); box.box(M.soot, 2.95, .12, 9.9, 0, 3.66, 0); box.box(M.walnut, .5, .08, 9.8, 0, 3.78, 0); box.box(M.maroon, 2.85, 2.2, 1.9, 0, 2.3, 0); box.box(M.iron, 2.2, .22, 9.6, 0, 1.0, 0); for (const z of [-3.4, 3.4]) truck(box, z);
  yield; const van = new Builder(); van.box(M.red, 2.7, 1.9, 6.0, 0, 2.05, 0); van.box(M.soot, 2.95, .12, 7.8, 0, 3.06, 0); van.box(M.red, 2.2, .8, 1.9, 0, 3.5, .4); van.box(M.soot, 2.5, .1, 2.2, 0, 3.94, .4); van.box(M.iron, 2.5, .22, 7.6, 0, 1.0, 0); for (const z of [-1.8, 1.8]) van.box(M.bulb, 2.74, .5, .6, 0, 2.3, z); van.box(M.bulb, 2.24, .35, 1.0, 0, 3.55, .4); for (const z of [-2.3, 2.3]) truck(van, z);
  yield; const kinds = { // length over couplers, offset of the middle, half the distance between trucks
    loco: { o: yield* bake(model.loco), len: 11.7, mid: 1.05, a: 2.2 }, tender: { o: yield* bake(model.tender), len: 5.9, mid: 0, a: 1.5 }, hopper: { o: hopper.build(), len: 8.7, mid: 0, a: 2.9 }, box: { o: box.build(), len: 10.4, mid: 0, a: 3.4 }, van: { o: van.build(), len: 8.4, mid: 0, a: 2.3 },
  };
  const R = (n, k) => Array(n).fill(k), consist = [
    { dir: 1, o: OFF, head: LEN * .66, cars: ['loco', 'tender', 'loco', 'tender', ...R(8, 'box'), 'van', 'loco', 'tender'] }, // westbound, uphill: two engines in front and one pushing
    { dir: -1, o: -OFF, head: LEN * .62, cars: ['loco', 'tender', ...R(11, 'hopper'), 'van'] },                                // eastbound, loaded with coal
  ], cars = [], stacks = [];
  for (const T of consist) { let d = 0; for (const k of T.cars) { const K = kinds[k], n = K.count = (K.count || 0) + 1; cars.push({ T, K, i: n - 1, off: (d + K.len / 2) * S, loco: k === 'loco' }); d += K.len; } }
  for (const K of Object.values(kinds)) K.meshes = K.o.children.map(m => inst(m.geometry, m.material, K.count));
  const LAP = LEN + .9, A = V3(), B = V3(), scl = V3(), st = { t: 0, on: false, life: 0, joy: 0, clock: 0, moving: false, alive: false, group: g, stacks, onDone: null, TIME: 10, movers: [...Object.values(kinds).flatMap(K => K.meshes), ...crowd.meshes, boat] };
  const place = d => {
    stacks.length = 0;
    for (const q of cars) {
      const s0 = q.T.head - q.off + d, along = ((s0 % LAP) + LAP) % LAP, s = q.T.dir > 0 ? along : LEN - along, a = q.K.a * S, dir = q.T.dir, seen = along > .32 && along < LEN - .32; // swapped out of sight inside the hills
      at(s + a * dir, q.T.o, A); at(s - a * dir, q.T.o, B); const dx = A.x - B.x, dy = A.y - B.y, dz = A.z - B.z, l = Math.hypot(dx, dz) || 1, k = q.K.mid * S;
      tq.setFromEuler(te.set(-Math.atan2(dy, l), Math.atan2(dx, dz), 0, 'YXZ')); tm.compose(v.set((A.x + B.x) / 2 - dx / l * k, (A.y + B.y) / 2 + .005 - RAIL * S, (A.z + B.z) / 2 - dz / l * k), tq, scl.setScalar(seen ? S : 0)); for (const m of q.K.meshes) m.setMatrixAt(q.i, tm);
      if (q.loco && seen) stacks.push(g.localToWorld(V3(v.x + dx / l * 4.1 * S, v.y + 4.35 * S, v.z + dz / l * 4.1 * S)));
    }
    for (const K of Object.values(kinds)) for (const m of K.meshes) m.instanceMatrix.needsUpdate = true;
  };
  yield; te.order = 'YXZ'; g.updateMatrixWorld(true); place(0);
  yield; const cap = signPanel(1.7, .2, '#1b1712', [['HORSESHOE CURVE, PENNSYLVANIA', .52, .44, .02]], 500); cap.position.set(0, TY - .05, 2.012); g.add(cap); yield;
  b.box(M.walnut, .34, .1, .2, 1.5, TY + .03, 2.08, .35); b.cyl(M.brightwork, .045, .055, .03, 1.5, TY + .095, 2.1, 'y', 20); b.cyl(M.red, .032, .032, .03, 1.5, TY + .115, 2.105, 'y', 20);
  yield; g.add(yield* b.building()); yield;
  st.start = () => { if (!st.on) { st.on = true; st.t = 0; } };
  st.update = dt => {
    st.clock += dt; st.moving = st.on;
    if (st.on) { st.t = Math.min(1, st.t + dt / st.TIME); const r = .16, x = st.t, e = x < r ? x * x / (2 * r) : x > 1 - r ? 1 - r - (1 - x) * (1 - x) / (2 * r) : x - r / 2; place(LAP * e / (1 - r)); if (st.t === 1) { st.on = false; st.joy = 1.1; if (st.onDone) st.onDone(); } }
    const ease = (v, to, k) => v + clamp(to - v, -dt * k, dt * k); st.joy = ease(st.joy, st.on ? .4 : 0, st.on ? .5 : .2); st.life = ease(st.life, st.on || st.joy > .05 ? 1 : 0, 1);
    const was = st.alive; st.alive = st.life > 0 || st.joy > 0; if (st.alive || was) { crowd.pose(st.clock, st.life, st.joy, 0); boat.position.y = LAKE + .003 * Math.sin(st.clock * 2.2) * st.life; boat.rotation.z = .1 * Math.sin(st.clock * 1.7) * st.life; }
  };
  return st;
}
_seed = 1574274882; // the dice stand here when this file is done, so that the scripts that follow keep their layout
