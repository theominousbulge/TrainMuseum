// ===== Promontory Summit, Utah Territory, 10 May 1869 =====
const promontory = (() => {
  const g = new THREE.Group(), b = new Builder(), TY = .95, S = 1 / 31; g.position.set(-7.6, 0, 17); g.rotation.y = PI / 2; // local +x runs to the viewer's right, +z toward the viewer
  solid(-9.6, -5.6, 13.3, 20.7, 1.05);
  for (const s of [-1, 1]) { b.box(M.walnut, 7.3, .3, .1, 0, TY - .05, s * 1.95); b.box(M.walnut, .1, .3, 4, s * 3.6, TY - .05, 0); b.box(M.brightwork, 7.32, .025, .025, 0, TY + .02, s * 2.005); }
  b.box(M.greenDk, 6.6, .75, 3.3, 0, .42, 0); b.box(M.brass, 6.7, .05, 3.4, 0, .06, 0); for (const x of [-2.2, 0, 2.2]) b.box(M.walnut, 1.9, .5, .04, x, .45, 1.66);
  const tz = x => .3 + .1 * Math.sin(x * .8), slope = x => .08 * Math.cos(x * .8);
  const height = (x, z) => {
    const near = smooth(.14, .6, Math.abs(z - tz(x))), rim = smooth(0, .35, 3.55 - Math.abs(x)) * smooth(0, .3, 1.9 - Math.abs(z)), m = smooth(-.55, -1.45, z);
    return TY + .03 + near * rim * (.05 + .035 * Math.sin(x * 2.3 + z * 1.7) + .03 * Math.cos(z * 4 - x) + m * Math.max(0, .24 + .13 * Math.sin(x * 1.5 + .7) + .09 * Math.sin(x * 3.7) + .035 * Math.sin(x * 11 + z * 7) + .03 * Math.cos(x * 17 - z * 9)));
  };
  const tg = new THREE.PlaneGeometry(7.1, 3.8, 200, 90); tg.rotateX(-PI / 2); const p = tg.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = height(x, z), h = y - TY; p.setY(i, y); c.set(0x8d7446).lerp(new THREE.Color(0x6f7a4a), clamp(.4 + .5 * Math.sin(x * 3 + z * 5) * Math.cos(z * 3.3 - x), 0, 1) * .55).lerp(new THREE.Color(0x5e4a44), smooth(.12, .26, h)).lerp(new THREE.Color(0xb4b3ba), smooth(.36, .44, h + .02 * Math.sin(x * 31)));
    if (Math.abs(z - tz(x)) < .13) c.set(0x7d6a50); const v = .86 + rnd() * .22; col.push(c.r * v, c.g * v, c.b * v);
  }
  tg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); tg.computeVertexNormals(); const terrain = new THREE.Mesh(tg, std(0xffffff, .95, 0, { vertexColors: true })); terrain.receiveShadow = terrain.castShadow = true; g.add(terrain);

  // track: hand-laid ties, two rails meeting in the middle
  const RT = TY + .062, gauge = .76 * S, pts = o => Array.from({ length: 41 }, (_, i) => { const x = -3.5 + i * .175; return V3(x - slope(x) * o, RT - .005, tz(x) + o); });
  for (const o of [-gauge, gauge]) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts(o)), 160, .005, 5), M.steel);
  for (let x = -3.5; x < 3.52; x += .036) b.box(M.wood, .016, .012, .082 + rnd() * .012, x, RT - .014, tz(x), 0, -Math.atan(slope(x)) + (rnd() - .5) * .1);
  // telegraph line on the far side
  let prev = null; for (let x = -3.4; x <= 3.45; x += .52) { const z = tz(x) - .3, y = height(x, z); b.cyl(M.bark, .005, .008, .3, x, y + .15, z, 'y', 6); b.box(M.bark, .008, .008, .07, x, y + .27, z); const q = [-.03, .03].map(d => V3(x, y + .28, z + d)); if (prev) q.forEach((v, i) => b.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(prev[i], prev[i].clone().add(v).multiplyScalar(.5).add(V3(0, -.03, 0)), v), 8, .0012, 3), M.iron)); prev = q; }
  // the crowd
  const people = [], coats = [0, 1, 2, 3, 4, 5, 6], person = (x, z, coat, size = 1) => people.push({ x, z, size, coat: coat === M.black ? 0x1a1b1f : undefined });
  for (let i = 0; i < 190; i++) { const side = rnd() < .55 ? -1 : 1, x = (rnd() + rnd() - 1) * 1.05, off = .085 + rnd() * (side > 0 ? .16 : .15); if (side > 0 && Math.abs(x) < .16 && off < .2) continue; person(x, tz(x) + side * off, coats[rnd() * 7 | 0], .92 + rnd() * .16); }
  for (const [x, z] of [[-.05, .1], [.04, .11], [-.03, -.09], [.05, -.1]]) person(x, tz(x) + z * .9, M.black); for (let i = 0; i < 26; i++) { const x = (rnd() - .5) * 5.5; person(x, tz(x) + .45 + rnd() * .8, coats[rnd() * 7 | 0]); }
  // photographer, tents, flag, stores
  { const x = .12, z = tz(.12) + .5, y = height(x, z); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.rod(M.bark, .002, V3(x + Math.cos(a) * .02, y, z + Math.sin(a) * .02), V3(x, y + .045, z), 4); } b.box(M.walnut, .022, .02, .03, x, y + .054, z); b.cyl(M.brass, .006, .006, .012, x, y + .054, z - .02, 'z', 8); person(x + .012, z + .035, M.black); }
  const canvas1 = std(0xd9cfb6, .9, 0), canvasLit = std(0xd9cfb6, .9, 0, { emissive: 0xff9a40, emissiveIntensity: .55 });
  const tent = (x, z, r, lit) => { const y = height(x, z), t = new THREE.CylinderGeometry(.075, .075, .2, 3, 1); t.rotateX(PI / 2); t.rotateZ(PI); b.add(t, lit ? canvasLit : canvas1, x, y + .035, z, 0, r); };
  for (const [x, z, r, l] of [[1.75, 1.05, .3, 1], [2.1, 1.2, .1, 0], [2.45, 1.0, -.2, 1], [2.75, 1.3, .4, 0], [-1.9, 1.15, -.3, 1], [-2.3, 1.0, .2, 0], [-2.65, 1.3, .1, 1], [2.3, -.35, .2, 1], [-2.45, -.4, -.2, 0]]) tent(x, z, r, l);
  for (const [x, z] of [[2.1, .85], [-2.2, .75]]) { const y = height(x, z); for (let i = 0; i < 4; i++) b.cyl(M.bark, .005, .005, .05, x, y + .008, z, 'x', 5); b.add(new THREE.ConeGeometry(.012, .03, 6), M.bulb, x, y + .02, z); }
  for (const [x, z] of [[1.25, .8], [-1.35, .75], [-1.5, .95]]) { const y = height(x, z); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) b.box(M.cutwood, .013, .01, .09, x + (i - 2.5) * .016, y + .006 + r * .011, z); } for (let i = 0; i < 14; i++) { const x = 1.45 + rnd() * .3, z = .68 + rnd() * .2; b.cyl(M.walnut, .011, .011, .028, x, height(x, z) + .014, z, 'y', 9); }
  { const x = .42, z = tz(.42) - .2, y = height(x, z); b.cyl(M.cream, .003, .004, .42, x, y + .21, z, 'y', 6); const f = new THREE.PlaneGeometry(.17, .095, 14, 1), fp = f.attributes.position; for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin((fp.getX(i) + .085) * 48) * .007); f.computeVertexNormals(); b.add(f, std(0xffffff, .8, 0, { side: THREE.DoubleSide, map: canvasTex(384, 208, (k, w, h) => { for (let i = 0; i < 13; i++) { k.fillStyle = i % 2 ? '#efe9dc' : '#a3202a'; k.fillRect(0, i * h / 13, w, h / 13 + 1); } k.fillStyle = '#22315c'; k.fillRect(0, 0, w * .42, h * 7 / 13); k.fillStyle = '#efe9dc'; for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) { k.beginPath(); k.arc(14 + q * 22, 13 + r * 21, 4, 0, TAU); k.fill(); } }) }), x + .088, y + .365, z); }
  const sage = std(0x6f7d5c, .95, 0, { flatShading: true }); for (let i = 0; i < 900; i++) { const x = (rnd() - .5) * 6.9, z = (rnd() - .5) * 3.6, d = Math.abs(z - tz(x)), y = height(x, z); if (d < .2 || (Math.abs(x) < 1.1 && d < .34) || y > TY + .3) continue; const s = .008 + rnd() * .007; for (let k = 0; k < 5; k++) b.add(new THREE.ConeGeometry(s * .8, s * 2.4, 5), sage, x + (rnd() - .5) * s * 2, y + s * .8, z + (rnd() - .5) * s * 2, (rnd() - .5) * 1.3, rnd() * 6, (rnd() - .5) * 1.3); }
  // covered wagons drawn up in the foreground
  for (const [x, z, r] of [[-1.05, 1.0, .5], [-.62, 1.22, .2], [.72, 1.18, -.35], [1.15, 1.42, -.1], [-3.0, .8, 1.2], [3.1, .85, .9]]) {
    const y = height(x, z), k = new Builder(); k.box(M.walnut, .062, .022, .13, 0, .034, 0); k.add(new THREE.CylinderGeometry(.034, .034, .125, 14, 1, false, -PI / 2, PI), rnd() < .5 ? canvas1 : canvasLit, 0, .044, 0, -PI / 2, 0, 0, V3(1, 1, 1.25));
    for (const s of [-1, 1]) for (const [q, w] of [[-.042, .021], [.042, .017]]) { k.add(ring(w, w * .82, .004, 18), M.bark, s * .037, w, q); for (let i = 0; i < 4; i++) k.box(M.bark, .003, w * 1.8, .003, s * .037, w, q, i / 4 * PI); } k.box(M.bark, .005, .005, .1, 0, .024, .11);
    const o = k.build(); o.position.set(x, y, z); o.rotation.y = r; o.updateMatrixWorld(true); o.children.forEach(c => b.addM(c.geometry, c.material, c.matrixWorld)); person(x + .08, z + .03, coats[rnd() * 7 | 0]); person(x - .07, z - .06, coats[rnd() * 7 | 0]);
  }
  // brass caption plate and the starting key
  const cap = signPanel(1.7, .2, '#1b1712', [['PROMONTORY SUMMIT, 10 MAY 1869', .52, .44, .02]], 500); cap.position.set(0, TY - .05, 2.012); g.add(cap);
  b.box(M.walnut, .34, .1, .2, 1.5, TY + .03, 2.08, .35); b.cyl(M.brightwork, .045, .055, .03, 1.5, TY + .095, 2.1, 'y', 20); b.cyl(M.red, .032, .032, .03, 1.5, TY + .115, 2.105, 'y', 20);
  g.add(b.build()); const crowd = buildCrowd(people, g, height, tz);

  // two miniature 4-4-0s built from the same drawings as the big one
  const makeTrain = (opts, coach) => {
    const loco = bake(buildAmerican(Object.assign({ lite: true }, opts)).g); loco.scale.setScalar(S); const cars = [loco];
    for (let i = 0; i < 2; i++) { const k = new Builder(); k.box(M.black, 2.3, .25, 13.4, 0, 1.05, 0); k.box(coach, 2.7, 1.9, 12.2, 0, 2.2, 0); k.box(M.maroon, 2.9, .16, 13.4, 0, 3.26, 0); k.box(coach, 1.6, .35, 12.4, 0, 3.5, 0); k.box(M.maroon, 1.8, .1, 12.8, 0, 3.72, 0); for (const z of [-5, -3.6, -2.2, -.8, .8, 2.2, 3.6, 5]) k.box(M.bulb, 2.74, .75, .62, 0, 2.5, z); for (const z of [-5, -3.6, 3.6, 5]) k.cyl(M.iron, .4, .4, 1.6, 0, .54, z, 'x', 12); const o = k.build(); o.scale.setScalar(S); cars.push(o); }
    cars.forEach(o => g.add(o)); return cars;
  };
  const west = makeTrain({}, M.crimson), east = makeTrain({ stack: 'straight', body: M.maroon, cab: M.maroon, wheels: M.crimson, jacket: M.soot, ground: '#4a1218', cabGround: '#4a1218', road: 'UNION PACIFIC', name: '119', num: '119' }, M.yellow);
  const spike = new THREE.Mesh(new THREE.CylinderGeometry(.004, .002, .03, 8), std(0xffd060, .2, 1, { emissive: 0xffb020, emissiveIntensity: 0 })); spike.position.set(0, RT + .013, tz(0) + .03); g.add(spike);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, map: canvasTex(128, 128, (k, w) => { const q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,225,140,1)'); q.addColorStop(.25, 'rgba(255,190,80,.3)'); q.addColorStop(1, 'rgba(255,170,50,0)'); k.fillStyle = q; k.fillRect(0, 0, w, w); }) })); halo.position.copy(spike.position); halo.scale.setScalar(0); g.add(halo);
  const st = { pos: 0, goal: 0, glow: 0, life: 0, joy: 0, run: 0, clock: 0, group: g, onMeet: null, movers: [...west, ...east, ...crowd.meshes, spike] };
  const NOSE = 7.1 * S, OFF = [0, (9.3 + 7.1) * S, (9.3 + 7.1 + 14.2) * S], far = 1.62, place = (cars, s) => { const x0 = -s * lerp(far, NOSE + .035, smooth(0, 1, st.pos)); cars.forEach((o, i) => { const x = x0 - s * OFF[i]; o.position.set(x, RT - RAIL * S, tz(x)); o.rotation.y = Math.atan2(s, s * slope(x)); }); return x0; };
  const lamps = [west, east].map(() => V3());
  st.stacks = lamps;
  st.update = dt => {
    const was = st.pos; st.pos = clamp(st.pos + Math.sign(st.goal - st.pos) * Math.min(Math.abs(st.goal - st.pos), dt / 7), 0, 1); st.moving = was !== st.pos;
    [west, east].forEach((cars, i) => { const s = i ? -1 : 1, x = place(cars, s) + s * 4.25 * S; lamps[i].set(x, RT + 4.35 * S, tz(x)); g.localToWorld(lamps[i]); });
    if (st.moving && st.pos === 1 && st.onMeet) { st.glow = 1; st.joy = 1.15; st.onMeet(); }
    // the magic: awake while there is something to see, still again once the trains have gone
    const ease = (v, to, r) => v + clamp(to - v, -dt * r, dt * r), wake = st.goal || st.moving ? 1 : 0; st.clock += dt;
    st.life = ease(st.life, wake, 1.1); st.run = ease(st.run, st.goal, .3); st.joy = ease(st.joy, st.goal ? (st.pos === 1 ? .4 : .22) : st.moving ? .3 : 0, st.pos === 1 && st.goal ? .1 : .6);
    st.alive = st.life > 0 || st.run > 0 || st.joy > 0; if (st.alive || st.wasAlive) crowd.pose(st.clock, st.life, st.joy, st.run); st.wasAlive = st.alive; if (st.goal === 0) st.glow = Math.max(0, st.glow - dt);
    spike.material.emissiveIntensity = st.glow * 3; halo.scale.setScalar(st.glow * (.2 + .03 * Math.sin(performance.now() * .004)));
  };
  st.spikeWorld = () => g.localToWorld(spike.position.clone());
  scene.add(g); st.update(0); return st;
})();
