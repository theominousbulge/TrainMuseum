// The Steam Hall at twilight: building, dusk light, dust-sheeted bays and the Promontory Summit miniature.
const HX = 22, HZ = 40, WALL = 9;
const hall = {};
// Five bays. Rocket, the American and the Consolidation are finished; the others wait under dust sheets shaped like the engine beneath.
const TRACKS = [
  { id: 'american', x: -14, z0: 6, z1: 27 }, { id: 'rocket', x: 14, z0: 11, z1: 25 },
  { id: 'berkshire', x: -14, z0: -37, z1: 1 }, { id: 'consol', x: 14, z0: -34, z1: 1 }, { id: 'bigboy', x: 0, z0: -38.5, z1: 5 },
];
const SHEETED = [
  // profile: [z, height, half width], tail to nose
  { x: -14, z: -18, sign: [-10.2, -2, 'Berkshire', '2-8-4, 1925'], prof: [[-14, 3.9, 1.5], [-4.5, 4.0, 1.5], [-3.9, 3.6, 1.4], [-3.4, 4.6, 1.6], [-.8, 4.6, 1.6], [-.2, 4.3, 1.4], [3, 4.6, 1.2], [8, 4.3, 1.2], [11, 4.7, 1.1], [12, 4.1, 1.1], [13.4, 1.6, 1.3]], text: 'The first Berkshire introduced what its builder called Super-Power: a firebox big enough to make steam as fast as the engine could use it, so a freight train could be heavy and quick at once. Her miniature will show the Berkshire hills of Massachusetts.' },
  { x: 0, z: -17, sign: [3.6, 6.5, 'Big Boy', '4-8-8-4, 1941'], prof: [[-20, 4.4, 1.7], [-7.5, 4.5, 1.7], [-6.8, 4.0, 1.5], [-6.3, 5.0, 1.75], [-3.8, 5.0, 1.75], [-3, 4.8, 1.6], [4, 4.9, 1.6], [12, 4.8, 1.6], [16.5, 5.0, 1.4], [18, 4.6, 1.5], [18.8, 3.2, 1.5], [20.2, 1.7, 1.6]], text: 'About 40 metres long with her tender, and hinged beneath so she could follow a curve. Twenty-five were built to lift wartime freight over the mountains of Utah and Wyoming. Her miniature will show Sherman Hill.' },
];

(function buildHall() {
  const b = new Builder(), wins = []; for (let z = -36; z <= 36; z += 8) wins.push(z);
  floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2, HZ * 2), floorMaterial(canvasTex(1024, 1024, floorDraw, [HX / 1.5, HZ / 1.5])));
  floorMesh.rotation.x = -PI / 2; floorMesh.receiveShadow = true; scene.add(floorMesh);

  // walls with real openings
  const wall = new THREE.Shape(); const LZ = HZ + .6; wall.moveTo(-LZ, -.3); wall.lineTo(LZ, -.3); wall.lineTo(LZ, WALL + .35); wall.lineTo(-LZ, WALL + .35); // runs past the end walls and up behind the eaves, so corners are sealed
  wall.closePath();
  for (const c of wins) { const h = new THREE.Path(); h.moveTo(c - 2.2, 1.9); h.lineTo(c + 2.2, 1.9); h.lineTo(c + 2.2, 5.2); h.absarc(c, 5.2, 2.2, 0, PI, false); h.lineTo(c - 2.2, 1.9); wall.holes.push(h); }
  const wg = new THREE.ExtrudeGeometry(wall, { depth: .6, bevelEnabled: false, curveSegments: 20 }); b.add(wg, REAL_BRICK, HX, 0, 0, 0, PI / 2); b.add(wg, REAL_BRICK, -HX - .6, 0, 0, 0, PI / 2);
  for (const e of [-1, 1]) { // both ends carry a great fan window
    const s = new THREE.Shape(); s.moveTo(-HX - .3, -.3); s.lineTo(HX + .3, -.3); s.lineTo(HX + .3, WALL); s.absellipse(0, WALL, HX + .3, 7.35, 0, PI, false); s.closePath();
    const f = new THREE.Path(), y = 8; f.moveTo(-6.2, y); f.lineTo(6.2, y); f.absarc(0, y, 6.2, 0, PI, false); s.holes.push(f); const z = e * HZ;
    b.add(new THREE.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false, curveSegments: 40 }), REAL_BRICK, 0, 0, e > 0 ? HZ : -HZ - .6);
    b.add(arcRing(6.55, 6.15, .8), M.stone, 0, y, z, 0, PI / 2); b.box(M.stone, 13.3, .4, .9, 0, y - .2, z);
    for (let i = 1; i < 10; i++) { const a = i / 10 * PI; b.rod(M.iron, .055, V3(0, y, z + e * .2), V3(Math.cos(a) * 6.2, y + Math.sin(a) * 6.2, z + e * .2)); } for (const r of [1.6, 3.4, 5]) b.add(new THREE.TorusGeometry(r, .055, 6, 40, PI), M.iron, 0, y, z + e * .2);
  }
  b.box(M.stone, 7.4, 5.2, .3, 0, 2.6, HZ - .05); for (const x of [-2.4, -.8, .8, 2.4]) { b.box(M.walnut, 1.5, 4.4, .16, x, 2.2, HZ - .2); b.box(M.brass, .05, .7, .1, x + (x === -2.4 || x === .8 ? .55 : -.55), 1.2, HZ - .32); for (const y of [1.3, 3.3]) b.box(M.greenDk, 1.05, 1.5, .06, x, y, HZ - .3); }
  const trim = new THREE.Shape(); trim.absarc(0, 0, 2.55, 0, PI, false); trim.absarc(0, 0, 2.2, PI, 0, true); const tg = new THREE.ExtrudeGeometry(trim, { depth: .12, bevelEnabled: false, curveSegments: 20 });
  for (const s of [-1, 1]) {
    for (const c of wins) {
      const x = s * (HX + .3); for (const dz of [-1.1, 0, 1.1]) b.box(M.iron, .09, dz ? 5.2 : 5.5, .09, x, (dz ? 5.2 : 5.5) / 2 + 1.9, c + dz);
      for (const y of [3, 4.1, 5.2]) b.box(M.iron, .09, .09, 4.4, x, y, c); b.add(new THREE.TorusGeometry(1.15, .05, 6, 24, PI), M.iron, x, 5.2, c, 0, PI / 2);
      b.box(M.stone, .95, .22, 4.9, x - s * .05, 1.8, c); b.add(tg, M.stone, s > 0 ? HX - .06 : -HX - .06, 5.2, c, 0, PI / 2);
    }
    for (let z = -HZ + .3; z < HZ; z += .46) b.box(REAL_BRICK, .16, .15, .225, s * (HX - .07), WALL - .5, z); b.box(REAL_BRICK, .2, .15, HZ * 2, s * (HX - .09), WALL - .36, 0); // corbelled course
    for (let z = -HZ + 1; z < HZ; z += 2) b.box(M.green, .04, .86, 1.62, s * (HX - .1), .72, z); b.box(M.greenDk, .16, .2, HZ * 2, s * (HX - .06), .1, 0);
    b.box(M.greenDk, .1, 1.35, HZ * 2, s * (HX - .04), .68, 0); b.box(M.brass, .14, .06, HZ * 2, s * (HX - .05), 1.38, 0); b.box(M.stone, .5, .4, HZ * 2, s * (HX - .15), WALL - .1, 0);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(HZ * 2, 5.8), M.glass); g.position.set(s * (HX + .32), 4.7, 0); g.rotation.y = PI / 2; scene.add(g);
  }

  // iron and glass roof
  const arc = (a, rx, ry, z = 0) => V3(Math.cos(a) * rx, WALL + Math.sin(a) * ry, z), G0 = PI * .33, G1 = PI * .67;
  const strip = (a0, a1, n) => { const pos = [], idx = [], uv = []; for (let i = 0; i <= n; i++) { const p = arc(lerp(a0, a1, i / n), HX + .1, 7.1); pos.push(p.x, p.y, -HZ - .6, p.x, p.y, HZ + .6); uv.push(0, i, 1, i); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  M.roof.shadowSide = THREE.DoubleSide; b.addM(strip(0, G0, 12), M.roof, new THREE.Matrix4()); b.addM(strip(G1, PI, 12), M.roof, new THREE.Matrix4());
  for (let z = -HZ; z <= HZ; z += 8) {
    for (let i = 0, N = 28; i < N; i++) { const a = i / N * PI, c = (i + 1) / N * PI, o1 = arc(a, 21.8, 6.9, z), o2 = arc(c, 21.8, 6.9, z), i1 = arc(a, 20.6, 5.9, z), i2 = arc(c, 20.6, 5.9, z); b.rod(M.greenDk, .13, o1, o2, 6); b.rod(M.greenDk, .1, i1, i2, 6); b.rod(M.greenDk, .05, i % 2 ? o1 : i1, i % 2 ? i2 : o2, 5); }
    for (const s of [-1, 1]) { b.cyl(M.greenDk, .2, .26, WALL, s * 21.3, WALL / 2, z, 'y', 16); b.cyl(M.greenDk, .38, .42, .5, s * 21.3, .25, z, 'y', 16); b.cyl(M.brass, .24, .24, .1, s * 21.3, .6, z, 'y', 16); b.cyl(M.greenDk, .45, .22, .5, s * 21.3, WALL - .3, z, 'y', 16); solid(s * 21.3 - .3, s * 21.3 + .3, z - .3, z + .3, 9); }
    b.rod(M.iron, .035, V3(-20.6, WALL + .2, z), V3(20.6, WALL + .2, z), 5);
  }
  for (let i = 1; i < 12; i++) { const p = arc(i / 12 * PI, 21.9, 7); b.box(M.greenDk, .12, .12, HZ * 2, p.x, p.y, 0); }
  for (let z = -HZ + 2; z < HZ; z += 2) for (let i = 0; i < 6; i++) b.rod(M.iron, .035, arc(lerp(G0, G1, i / 6), 22, 7.05, z), arc(lerp(G0, G1, (i + 1) / 6), 22, 7.05, z), 4);

  // tracks: rails spaced to suit standard-gauge wheels
  for (const { x, z0, z1 } of TRACKS) {
    const l = z1 - z0, c = (z0 + z1) / 2;
    b.box(M.ballast, 3.1, .03, l, x, .015, c); for (const s of [-1, 1]) { b.box(M.stone, .18, .07, l + .36, x + s * 1.64, .035, c); b.box(M.steel, .07, .09, l, x + s * .76, RAIL - .045, c); b.box(M.iron, .14, .02, l, x + s * .76, .09, c); b.box(M.stone, 3.1, .07, .18, x, .035, s > 0 ? z1 + .09 : z0 - .09); }
    for (let z = z0 + .3; z < z1; z += .62) b.box(M.wood, 2.4, .06, .24, x, .05, z);
  }
  // ropes on the visitor side of each row
  const posts = new Builder(), plain = new Builder();
  const rope = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.3)), at = t => [lerp(x0, x1, t), lerp(z0, z1, t)];
    for (let i = 0; i <= n; i++) { const [x, z] = at(i / n); posts.cyl(M.brass, .03, .03, .95, x, .48, z, 'y', 12); posts.lathe(M.brass, [[.17, 0], [.16, .03], [.05, .07], [.03, .1]], x, 0, z); posts.sphere(M.brass, .055, x, .99, z); plain.cyl(M.brass, .03, .03, .95, x, .48, z, 'y', 5, true); plain.cyl(M.brass, .06, .17, .06, x, .03, z, 'y', 8, true); plain.add(new THREE.OctahedronGeometry(.055, 1), M.brass, x, .99, z); if (i < n) { const [u, v] = at((i + 1) / n), [p, q] = at((i + .5) / n); posts.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(x, .9, z), V3(p, .5, q), V3(u, .9, v)), 10, .025, 6), M.rope); plain.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(x, .9, z), V3(p, .5, q), V3(u, .9, v)), 5, .025, 3), M.rope); } }
    solid(Math.min(x0, x1) - .06, Math.max(x0, x1) + .06, Math.min(z0, z1), Math.max(z0, z1), .95);
  };
  rope(-11.7, 7, -11.7, 27.6); rope(11.6, 11, 11.6, 25); rope(-11.4, -37, -11.4, 1.5); rope(11.4, -34, 11.4, 1.5); rope(-2.7, 6.2, 2.7, 6.2); rope(-2.7, -30, -2.7, 6.2); rope(2.7, -30, 2.7, 6.2);
  { const p = posts.build(), q = plain.build(false, false); p.children.forEach(m => m.layers.set(1)); q.children.forEach(m => m.layers.set(2)); scene.add(p, q); }

  // benches
  for (const [x, z, r] of [[6, 31, -1], [6, 27, -1], [6, 9, -1], [-7.6, -8, 1], [-7.6, -20, 1], [7.6, -8, -1], [7.6, -20, -1]]) {
    for (const d of [-.18, 0, .18]) b.box(M.walnut, .15, .05, 1.9, x + d, .46, z); for (const y of [.68, .86]) b.box(M.walnut, .04, .13, 1.9, x - r * .28, y, z); for (const d of [-.8, .8]) { b.box(M.iron, .5, .45, .07, x, .22, z + d); b.box(M.iron, .05, .55, .07, x - r * .31, .7, z + d); } solid(x - .33, x + .33, z - .95, z + .95, .48);
  }

  // hanging lamps, with extra pools of light over the finished bay
  const lamp = (x, y, z, r = 1) => { b.rod(M.iron, .02, V3(x, 14.5, z), V3(x, y + .4, z), 5); b.lathe(M.greenDk, [[.1 * r, .28 * r], [.52 * r, .02], [.6 * r, 0], [.55 * r, .02], [.12 * r, .3 * r], [.08 * r, .45 * r]], x, y, z); b.sphere(M.bulb, .15 * r, x, y + .02, z); };
  for (const x of [-7, 7]) for (let z = -32; z <= 32; z += 12.8) if (x > 0 || z < 5 || z > 28) lamp(x, 7, z); for (const z of [14.6, 19.4]) lamp(-7.6, 3.7, z, .7); for (const z of [-16.4, -11.6, 15.6, 20.4]) lamp(7.6, 3.7, z, .7);
  for (const [x, z, i] of [[-7, -20, 60], [7, -20, 60], [7, -4, 55], [8, 20, 70], [-3, 31, 50]]) { const p = new THREE.PointLight(0xffb060, i, 30, 1.6); p.position.set(x, 6.4, z); scene.add(p); }
  scene.add(b.build());
  hall.mkSpot = mkSpot;
  hall.key = mkSpot(-6.2, 9.5, 23.5, -14, 1.5, 15.5, 520, .78, 2048); // over the engine
  hall.table = mkSpot(-6.6, 5.6, 17, -7.7, .9, 17, 24, .98, 2048); // over the miniature
  const fill = new THREE.SpotLight(0xffb878, 240, 24, .7, .9, 1.7); fill.position.set(-8, 8.5, 7); fill.target.position.set(-14, 1.8, 13); scene.add(fill, fill.target);

  // sign and working clock on the far wall
  const plane = (w, h, px, py, z, tex) => { const m = new THREE.Mesh(w === h ? new THREE.CircleGeometry(w / 2, 60) : new THREE.PlaneGeometry(w, h), std(0xffffff, .5, 0, { map: tex })); m.position.set(px, py, z); scene.add(m); return m; };
  const SW = 22.4, SH = 1.7; plane(SW, SH, 0, 6.5, -HZ + .13, canvasTex(4096, Math.round(4096 * SH / SW), (c, w, h) => {
    c.fillStyle = '#123c2c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b45a'; c.lineWidth = 9; c.strokeRect(24, 24, w - 48, h - 48); c.lineWidth = 3; c.strokeRect(40, 40, w - 80, h - 80);
    const words = 'FIVE ENGINES THAT CHANGED THE WORLD', size = 190; c.font = `bold ${size}px ${FONT}`; const fit = Math.min(1, (w - 260) / c.measureText(words).width); // whatever font this computer has, the words fit the board
    c.font = `bold ${size * fit}px ${FONT}`; c.fillStyle = '#f3e6c0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(words, w / 2, h / 2 + 10);
  })); { const f = new Builder(); f.box(M.walnut, SW + .24, SH + .24, .1, 0, 6.5, -HZ + .06); for (const s of [-1, 1]) { f.box(M.brass, SW + .24, .05, .16, 0, 6.5 + s * (SH / 2 + .1), -HZ + .08); f.box(M.brass, .05, SH + .24, .16, s * (SW / 2 + .1), 6.5, -HZ + .08); } scene.add(f.build()); }
  const K = [-13.5, 8, -HZ + .12]; plane(2.8, 2.8, ...K, canvasTex(512, 512, (c, w) => { c.fillStyle = '#f7f0dc'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 46px ${FONT}`; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { c.save(); c.rotate(i / 12 * TAU); c.fillText(n, 0, -190); c.restore(); }); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i / 60 * TAU); c.fillRect(-2, -240, i % 5 ? 3 : 7, 16); c.restore(); } }));
  const cb = new Builder(); cb.add(new THREE.TorusGeometry(1.45, .11, 12, 60), M.brass, ...K); scene.add(cb.build());
  const hand = (l, w, dz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, .03).translate(0, l * .42, 0), M.black); m.position.set(K[0], K[1], K[2] + dz); scene.add(m); return m; }, hh = hand(.78, .1, .06), mh = hand(1.15, .07, .08), sh = hand(1.2, .02, .11);
  hall.clock = () => { const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() + m / 60; hh.rotation.z = -h / 12 * TAU; mh.rotation.z = -m / 60 * TAU; sh.rotation.z = -s / 60 * TAU; };

  // ---- dust sheets ----
  const cloth = std(0xa59d8c, .95, 0, { side: THREE.DoubleSide }), sb = new Builder();
  for (const { x, z, prof } of SHEETED) {
    const A = prof[0][0], B = prof[prof.length - 1][0], n = Math.round((B - A) * 9), J = 34, pos = [], uv = [], idx = [];
    const at = (t, k) => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < t) i++; return lerp(prof[i][k], prof[i + 1][k], smooth(prof[i][0], prof[i + 1][0], t)); };
    for (let i = 0; i <= n; i++) {
      const t = lerp(A, B, i / n), end = Math.min(t - A, B - t), e = Math.sqrt(smooth(-.05, .5, end)), top = lerp(.3, at(t, 1), e), hw = at(t, 2) * (.35 + .65 * e) + .1;
      for (let j = 0; j <= J; j++) {
        const a = j / J * PI, c = Math.cos(a), s = Math.sin(a), low = 1 - Math.pow(s, .6), fold = (Math.sin(t * 5.2 + Math.sin(t * 1.7) * 2.2) * .09 + Math.sin(t * 12.3 + Math.sign(c)) * .035) * low;
        pos.push(x + Math.sign(c) * (Math.pow(Math.abs(c), .42) * hw + low * .16 + fold), .16 + (top - .16) * Math.pow(s, .5) - Math.sin(t * 3.1) * .04 * s, z + t); uv.push(i / 9, j / 9);
        if (i && j) { const k = i * (J + 1) + j; idx.push(k - J - 2, k - 1, k - J - 1, k - J - 1, k - 1, k); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); sb.addM(g, cloth, new THREE.Matrix4());
    solid(x - 1.8, x + 1.8, z + A, z + B, 5);
  }
  scene.add(sb.build());

  // ---- dusk: glow on the horizon to the right, first stars overhead ----
  const skyMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, map: canvasTex(2048, 1024, (c, w, h) => {
    const q = c.createLinearGradient(0, 0, 0, h * .5); for (const [p, k] of [[0, '#0b1433'], [.4, '#1b2a5c'], [.64, '#46457f'], [.8, '#93588a'], [.91, '#d9795f'], [1, '#f6a45a']]) q.addColorStop(p, k); c.fillStyle = q; c.fillRect(0, 0, w, h * .5 + 2);
    const s = c.createRadialGradient(w / 2, h * .5, 0, w / 2, h * .5, w * .33); s.addColorStop(0, 'rgba(255,214,130,.95)'); s.addColorStop(.25, 'rgba(255,150,80,.5)'); s.addColorStop(1, 'rgba(255,120,80,0)'); c.save(); c.translate(0, h * .5 * .62); c.scale(1, .38); c.fillStyle = s; c.fillRect(0, 0, w, h * .5 + 200); c.restore();
    for (const x0 of [0, w]) { const d = c.createRadialGradient(x0, h * .5, 0, x0, h * .5, w * .4); d.addColorStop(0, 'rgba(30,38,86,.8)'); d.addColorStop(1, 'rgba(30,38,86,0)'); c.fillStyle = d; c.fillRect(0, 0, w, h * .5); }
    for (let i = 0; i < 46; i++) { const x = rnd() * w, y = h * (.3 + rnd() * .17), L = 80 + rnd() * 260; c.fillStyle = `rgba(${rnd() < .5 ? '255,150,120' : '90,60,110'},${.08 + rnd() * .16})`; const t = 3 + rnd() * 7; for (const o of [-w, 0, w]) { c.beginPath(); c.ellipse(x + o, y, L, t, 0, 0, TAU); c.fill(); } }
    for (let i = 0; i < 420; i++) { const y = Math.pow(rnd(), 1.4) * h * .32; c.fillStyle = `rgba(255,250,235,${(1 - y / (h * .34)) * (.3 + rnd() * .7)})`; const r = rnd() < .08 ? 2 : 1.2; c.fillRect(rnd() * w, y, r, r); }
    c.fillStyle = '#14131f'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, h * .5 - 6 - Math.sin(x * .0123) * 8 - Math.sin(x * .031 + 1) * 5 - Math.abs(Math.sin(x * .19)) * 3); c.lineTo(w, h); c.fill();
  }) }); skyMat.color.setScalar(1.35);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(200, 48, 32), skyMat));
  const sun = new THREE.DirectionalLight(0xff8648, 2.3); sun.position.set(80, 6.4, 22); sun.castShadow = true; const sc = sun.shadow.camera; sc.left = -46; sc.right = 46; sc.top = 20; sc.bottom = -14; sc.near = 20; sc.far = 150; sun.shadow.mapSize.set(4096, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; scene.add(sun);
  scene.add(new THREE.HemisphereLight(0x8e97d2, 0x7a5442, 1.1)); scene.environmentIntensity = .95;

  // rosy shafts through the western windows
  const dir = sun.position.clone().normalize().negate(), pos = [], uv = [], idx = [];
  for (const c of wins) for (let k = 0; k < 5; k++) { const y = 2.3 + k * 1.05, i = pos.length / 3, w = 2 * Math.min(1, Math.sqrt(Math.max(.1, 1 - Math.max(0, (y - 5.2) / 2.2) ** 2))), Ln = Math.min(26, y / -dir.y); for (const v of [V3(HX, y, c - w), V3(HX, y, c + w), V3(HX, y, c - w).addScaledVector(dir, Ln), V3(HX, y, c + w).addScaledVector(dir, Ln)]) pos.push(v.x, v.y, v.z); uv.push(0, 0, 0, 1, 1, 0, 1, 1); idx.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals();
  const beams = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vUv; varying vec3 v,n; void main(){ vUv=uv; vec4 m=modelViewMatrix*vec4(position,1.); v=m.xyz; n=normalMatrix*normal; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 vUv; varying vec3 v,n; void main(){ float a=smoothstep(.02,.3,abs(dot(normalize(n),normalize(v))))*smoothstep(0.,.25,vUv.y)*smoothstep(1.,.75,vUv.y)*pow(clamp(1.-vUv.x,0.,1.),1.4)*smoothstep(.5,5.,length(v)); gl_FragColor=vec4(vec3(1.,.42,.24)*a*.05,1.); }' })); beams.layers.set(1); beams.frustumCulled = false; beams.renderOrder = 5; scene.add(beams);

  const N = 1300, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) dp.set([(rnd() - .5) * 42, rnd() * 10, (rnd() - .5) * 78], i * 3);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  hall.dust = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'uniform float t; varying float a; void main(){ vec3 p=position; p.x+=sin(t*.13+p.z*3.)*.7; p.y=mod(p.y-t*.05+sin(t*.2+p.x)*.2,10.); vec4 m=modelViewMatrix*vec4(p,1.); a=.6+.4*sin(t*.25+position.x*9.); a*=min(1.,18./-m.z); a*=smoothstep(.4,1.6,-m.z); gl_PointSize=clamp(24./-m.z,1.,4.); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.7,.45)*smoothstep(.5,0.,d)*a*.3,1.); }' });
  const dust = new THREE.Points(dg, hall.dust); dust.layers.set(1); dust.frustumCulled = false; scene.add(dust);
  M.bulb.emissiveIntensity = 5.5; M.headlamp.emissiveIntensity = 2.2;
  solid(-HX - 1, -HX + .1, -42, 42, 99); solid(HX - .1, HX + 1, -42, 42, 99); solid(-23, 23, -42, -HZ + .1, 99); solid(-23, 23, HZ - .4, 42, 99);
})();
