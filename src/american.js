// The American type, 4-4-0, of the late 1860s. Points toward +z, rails at y = RAIL, sizes in metres.
// The two engines on the Promontory table are made here, at 1:31 with { lite: true }.
// buildAmerican() and bake() are generators, like the tables: they yield between parts, so that no frame has to wait for a whole engine.

// Smudges and wiped oil: varies how shiny a surface is, so big plain shapes stop looking like plastic.
const smudge = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 12 + rnd() * 60, v = rnd() < .5 ? 90 : 255, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.22)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '60,60,60' : '255,255,255'},.10)`; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 90, 1); }
}, [1, 1], false);
const enamel = (color, extra) => age(new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: .5, metalness: 0, clearcoat: .9, clearcoatRoughness: .14, roughnessMap: smudge }, extra)), { amount: .75, rust: .12, tint: 0xa89c8c });
Object.assign(M, {
  russia: age(std(0x73889c, .42, .92, { roughnessMap: smudge }), { amount: .9, rust: .3, tint: 0x857c74, dent: .07 }),
  soot: age(std(0x1d1e20, .62, .45, { roughnessMap: smudge }), { amount: .9, rust: .6, tint: 0xb0a498, dent: .07 }),
  brightwork: age(std(0xe2ad45, .3, 1, { roughnessMap: smudge }), { amount: 1, tint: 0x7a5c3a }),
  rods: age(std(0xcfd5d9, .4, 1, { roughnessMap: smudge }), { amount: .9, rust: .3, tint: 0x8a7f74, dent: .03 }),
  royal: enamel(0x123a78), crimson: enamel(0x8a0f1c), maroon: enamel(0x4a1218), olive: enamel(0x2a3a22),
  walnut: enamel(0xb9764a, { map: canvasTex(512, 512, woodDraw, [1, 1]) }),
  bark: std(0x5a4130, .95, 0), cutwood: std(0xc79a62, .85, 0),
});

const GOLD = '#e8bd5a';
// Hand-painted panel: double gold lining, curled corners, shaded lettering.
function signPanel(w, h, ground, lines, px = 220) {
  const m = enamel(0xffffff, { map: canvasTex(Math.round(w * px), Math.round(h * px), (c, W, H) => {
    c.fillStyle = ground; c.fillRect(0, 0, W, H);
    const e = H * .07, r = H * .16;
    const frame = (i, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(i + r, i); c.lineTo(W - i - r, i); c.quadraticCurveTo(W - i - r, i + r, W - i, i + r); c.lineTo(W - i, H - i - r); c.quadraticCurveTo(W - i - r, H - i - r, W - i - r, H - i); c.lineTo(i + r, H - i); c.quadraticCurveTo(i + r, H - i - r, i, H - i - r); c.lineTo(i, i + r); c.quadraticCurveTo(i + r, i + r, i + r, i); c.closePath(); c.stroke(); };
    frame(e, H * .028, GOLD); frame(e * 1.75, H * .01, '#c8323a');
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.save(); c.translate(sx > 0 ? 0 : W, sy > 0 ? 0 : H); c.scale(sx, sy); c.strokeStyle = GOLD; c.lineWidth = H * .014; for (const [x, y, q] of [[.42, .27, .06], [.27, .42, .06], [.36, .36, .035]]) { c.beginPath(); c.arc(x * H, y * H, q * H, .4, 5.2); c.stroke(); } c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let [t, y, s, sp] of lines) {
      c.font = `bold ${s * H}px Georgia, "Times New Roman", serif`; if ('letterSpacing' in c) c.letterSpacing = `${(sp || 0) * H}px`;
      const room = W - H * 1.12, wide = c.measureText(t).width; if (wide > room) { s *= room / wide; c.font = `bold ${s * H}px Georgia, "Times New Roman", serif`; if ('letterSpacing' in c) c.letterSpacing = `${(sp || 0) * H * room / wide}px`; }
      c.fillStyle = '#7d1219'; c.fillText(t, W / 2 + H * .018, y * H + H * .02); const gr = c.createLinearGradient(0, (y - s / 2) * H, 0, (y + s / 2) * H); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(.55, '#dda63c'); gr.addColorStop(1, '#a8701c'); c.fillStyle = gr; c.fillText(t, W / 2, y * H);
    }
  }) });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
const tube = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), n, r, 8);

// wheelset() from trains.js with a rest between the two wheels
function* wheelsetSlowly(parent, list, z, r, spokes, paint, gauge) { for (const s of [-1, 1]) { const w = wheel(r, spokes, paint, s); w.position.set(s * gauge, RAIL + r, z); w.userData.r = r; parent.add(w); list.push(w); yield; } }

// Flatten a finished model into one mesh per material (used for the miniatures).
function* bake(group) {
  const b = new Builder(), all = []; let n = 0; group.updateMatrixWorld(true); group.traverse(o => { if (o.isMesh) all.push(o); }); yield;
  for (const o of all) { b.addM(o.geometry, o.material, o.matrixWorld); if ((n += o.geometry.attributes.position.count) > 9000) { n = 0; yield; } }
  yield; const m = yield* b.building(); yield; return m;
}

function* buildAmerican(opt = {}) {
  const o = Object.assign({ body: M.royal, cab: M.crimson, wheels: M.crimson, jacket: M.russia, ground: '#123a78', cabGround: '#7d0f1a', stack: 'balloon', road: 'CENTRAL PACIFIC', name: 'JUPITER', num: '60', lite: false }, opt);
  const g = new THREE.Group(), b = new Builder(), BR = M.brightwork, G = .76, DR = .78, AX = RAIL + DR, BY = 2.1, CR = .3, L = 2.1, seg = o.lite ? 20 : 48;
  const rivetGeo = new THREE.SphereGeometry(.016, 6, 4), rivet = (m, x, y, z) => { if (!o.lite) b.add(rivetGeo, m, x, y, z); };
  const torus = (m, R, r, x, y, z, rx = 0, ry = 0) => b.add(new THREE.TorusGeometry(R, r, o.lite ? 6 : 10, seg), m, x, y, z, rx, ry);

  // ---- boiler: wagon-top jacket with brass bands ----
  b.lathe(o.jacket, [[.8, -2.1], [.8, -.55], [.8, -.5], [.64, .4], [.62, .45], [.62, 3.6]], 0, BY, 0, PI / 2, 0, 0, seg);
  for (const z of [-2.0, -1.3, -.55]) b.cyl(BR, .812, .812, .05, 0, BY, z, 'z', seg);
  for (const z of [.47, 1.25, 2.03, 2.81, 3.57]) b.cyl(BR, .632, .632, .05, 0, BY, z, 'z', seg);
  b.cyl(M.soot, .645, .645, 1.3, 0, BY, 4.24, 'z', seg);
  for (const z of [3.66, 4.82]) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; rivet(M.soot, Math.cos(a) * .647, BY + Math.sin(a) * .647, z); }
  yield;
  // smokebox front, door and number plate
  b.lathe(M.soot, [[.645, 0], [.64, .03], [.5, .045], [.5, .07], [.42, .1], [.2, .15], [0, .155]], 0, BY, 4.88, PI / 2, 0, 0, seg);
  torus(BR, .6, .018, 0, BY, 4.915); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(M.rods, .05, .09, .05, Math.cos(a) * .52, BY + Math.sin(a) * .52, 4.95, 0, 0, a + PI / 2); }
  b.cyl(BR, .2, .21, .04, 0, BY, 5.04, 'z', seg);
  yield; const num = new THREE.Mesh(new THREE.CircleGeometry(.175, 36), enamel(0xffffff, { map: canvasTex(256, 256, (c, w) => { c.fillStyle = o.cabGround; c.fillRect(0, 0, w, w); c.strokeStyle = GOLD; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, w / 2, 110, 0, TAU); c.stroke(); c.fillStyle = GOLD; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${o.num.length > 2 ? 105 : 140}px Georgia, serif`; c.fillText(o.num, w / 2, w / 2 + 6); }) })); num.position.set(0, BY, 5.063); g.add(num);
  yield;
  // firebox, saddle, frames
  b.box(M.soot, 1.05, 1.15, 1.6, 0, 1.32, -1.3); b.box(M.soot, .9, .62, .95, 0, 1.3, 4.25); b.box(M.soot, 1.0, .12, 1.4, 0, .68, -1.3);
  for (const s of [-1, 1]) {
    b.box(o.wheels, .1, .13, 9.6, s * .5, 1.0, .9); b.box(M.soot, .09, .1, 4.3, s * .5, .58, -.1); b.box(M.soot, .1, .4, .1, s * .5, .78, 2.05); b.box(M.soot, .1, .4, .1, s * .5, .78, -2.2);
    for (const z of [-1.3, 1.1]) { b.box(M.iron, .13, .5, .3, s * .52, .84, z); for (let i = 0; i < 4; i++) b.box(M.rods, .09, .024, .95 - i * .19, s * .56, 1.27 + i * .028, z); }
  }

  yield;
  // ---- stack ----
  const SZ = 4.25, SY = BY + .58;
  if (o.stack === 'balloon') {
    b.lathe(M.soot, [[.37, 0], [.27, .1], [.2, .2], [.2, .46], [.29, .7], [.46, .97], [.63, 1.2], [.65, 1.27], [.61, 1.34], [.5, 1.6], [.49, 1.68], [.4, 1.7], [0, 1.66]], 0, SY, SZ, 0, 0, 0, seg);
    torus(BR, .655, .022, 0, SY + 1.27, SZ, PI / 2); torus(BR, .495, .018, 0, SY + 1.66, SZ, PI / 2); torus(BR, .21, .022, 0, SY + .33, SZ, PI / 2);
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; rivet(M.soot, Math.cos(a) * .47, SY + .97, SZ + Math.sin(a) * .47); }
  } else {
    b.lathe(M.soot, [[.36, 0], [.26, .1], [.21, .2], [.21, 1.25], [.3, 1.36], [.32, 1.48], [.3, 1.55], [.2, 1.55]], 0, SY, SZ, 0, 0, 0, seg); torus(BR, .32, .022, 0, SY + 1.47, SZ, PI / 2);
  }

  yield;
  // ---- domes, bell, whistle ----
  const dome = (z, y, r, h, col) => {
    b.lathe(BR, [[r * 1.18, 0], [r * 1.16, .05], [r * .86, .12], [r * .82, .15]], 0, y, z, 0, 0, 0, seg);
    b.lathe(col, [[r * .8, .12], [r * .78, h * .62]], 0, y, z, 0, 0, 0, seg);
    b.lathe(BR, [[r * .8, h * .6], [r * 1.02, h * .66], [r * 1.02, h * .71], [r * .86, h * .74], [r * .74, h * .86], [r * .4, h * .97], [0, h]], 0, y, z, 0, 0, 0, seg);
    torus(BR, r * .8, .014, 0, y + h * .36, z, PI / 2);
  };
  dome(2.42, BY + .56, .29, .84, o.body); dome(-.95, BY + .73, .36, 1.0, BR);
  b.lathe(BR, [[.03, 0], [.03, .1], [.07, .12], [.07, .14], [.055, .15], [.055, .34], [.02, .38], [0, .39]], 0, BY + 1.7, -.95, 0, 0, 0, 20);
  for (const s of [-1, 1]) b.cyl(BR, .035, .045, .22, s * .13, BY + 1.72, -.95, 'y', 12);
  for (const s of [-1, 1]) b.add(tube([[s * .25, BY + .55, 1.3], [s * .27, BY + .85, 1.3], [s * .2, BY + 1.02, 1.3]], .025), BR);
  b.lathe(BR, [[.2, 0], [.19, .03], [.13, .12], [.11, .24], [.06, .31], [0, .32]], 0, BY + .72, 1.3, 0, 0, 0, 28); b.lathe(BR, [[0, .28], [.1, .22], [.19, 0]], 0, BY + .72, 1.3, 0, 0, 0, 28);
  b.rod(M.iron, .022, V3(-.24, BY + 1.04, 1.3), V3(.24, BY + 1.04, 1.3)); b.sphere(BR, .045, 0, BY + 1.11, 1.3); b.sphere(M.iron, .035, 0, BY + .71, 1.3);

  yield;
  // ---- headlamp: a painted wooden box with a big oil reflector ----
  const HY = 3.27, HZ0 = 5.02;
  for (const s of [-1, 1]) b.add(tube([[s * .2, BY + .6, 4.75], [s * .3, BY + .72, 4.95], [s * .2, BY + .84, 5.15]], .025), BR);
  b.box(BR, .66, .03, .62, 0, HY - .31, HZ0); b.box(o.cab, .56, .56, .5, 0, HY, HZ0); b.box(BR, .62, .035, .56, 0, HY + .29, HZ0);
  b.lathe(o.cab, [[.2, 0], [.17, .09], [.12, .1], [.12, .17], [.16, .19], [.05, .25], [0, .26]], 0, HY + .3, HZ0, 0, 0, 0, 24);
  torus(BR, .22, .028, 0, HY, HZ0 + .255); b.cyl(M.headlamp, .2, .2, .02, 0, HY, HZ0 + .255, 'z', 32); b.cyl(BR, .035, .03, .07, 0, HY - .06, HZ0 + .28, 'z', 12);
  if (!o.lite) for (const s of [-1, 1]) {
    yield; const art = new THREE.Mesh(new THREE.PlaneGeometry(.4, .44), enamel(0xffffff, { map: canvasTex(256, 280, (c, w, h) => { c.fillStyle = o.cabGround; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.ellipse(w / 2, h / 2, 100, 112, 0, 0, TAU); c.clip(); const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#6f9fc4'); q.addColorStop(.55, '#f3d9a2'); q.addColorStop(.56, '#5e7a48'); q.addColorStop(1, '#30482c'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#66708c'; c.beginPath(); c.moveTo(10, 160); c.lineTo(80, 78); c.lineTo(118, 130); c.lineTo(170, 62); c.lineTo(250, 160); c.fill(); c.fillStyle = '#f6f4ee'; c.beginPath(); c.moveTo(150, 90); c.lineTo(170, 62); c.lineTo(192, 88); c.fill(); c.restore(); c.strokeStyle = GOLD; c.lineWidth = 9; c.beginPath(); c.ellipse(w / 2, h / 2, 100, 112, 0, 0, TAU); c.stroke(); }) }));
    art.position.set(s * .283, HY, HZ0); art.rotation.y = s * PI / 2; g.add(art);
  }

  yield;
  // ---- running boards, handrails, pipes ----
  for (const s of [-1, 1]) {
    yield; b.box(M.walnut, .34, .04, 5.7, s * .92, 1.8, .85); b.box(BR, .025, .07, 5.7, s * 1.095, 1.79, .85);
    for (const z of [-.1, 2.2, 3.4]) b.rod(M.iron, .02, V3(s * .55, 1.3, z), V3(s * 1.0, 1.77, z));
    b.rod(BR, .02, V3(s * .82, BY + .5, -2.0), V3(s * .82, BY + .5, -.4), 10); b.rod(BR, .02, V3(s * .82, BY + .5, -.4), V3(s * .68, BY + .36, .5), 10); b.rod(BR, .02, V3(s * .68, BY + .36, .5), V3(s * .68, BY + .36, 4.8), 10);
    for (const z of [.6, 1.65, 2.75, 3.8, 4.75]) { b.rod(BR, .017, V3(s * .5, BY + .34, z), V3(s * .68, BY + .36, z)); b.sphere(BR, .034, s * .68, BY + .36, z); }
    b.add(tube([[s * .62, 2.05, 3.05], [s * .74, 2.0, 3.05], [s * .78, 1.88, 3.0], [s * .78, 1.35, 2.85], [s * .8, 1.1, 2.6], [s * .82, .98, 2.4]], .032, 40), M.copper); b.cyl(BR, .06, .06, .1, s * .66, 2.05, 3.05, 'x', 16);
    b.add(tube([[s * .72, 1.5, -2.2], [s * .82, 1.62, -1.5], [s * .84, 1.62, .5], [s * .74, 1.62, 2.2], [s * .66, 1.75, 2.7]], .024, 40), M.copper);
    b.cyl(BR, .075, .075, .42, s * .82, 1.0, 2.35, 'z', 16); b.lathe(BR, [[.05, 0], [.075, .04], [.075, .16], [.03, .24], [0, .25]], s * .82, 1.05, 2.35, 0, 0, 0, 16);
    yield; // cylinders and valve chests
    b.cyl(o.body, .27, .27, .86, s * 1.02, AX, 4.3, 'z', seg); for (const z of [3.86, 4.74]) { b.cyl(BR, .285, .285, .06, s * 1.02, AX, z, 'z', seg); } for (const z of [4.1, 4.5]) b.cyl(BR, .275, .275, .025, s * 1.02, AX, z, 'z', seg);
    b.lathe(BR, [[.27, 0], [.2, .03], [.08, .05], [0, .055]], s * 1.02, AX, 4.77, PI / 2, 0, 0, seg);
    b.box(o.body, .36, .28, .66, s * .95, AX + .38, 4.3); b.box(BR, .4, .035, .7, s * .95, AX + .535, 4.3); b.lathe(BR, [[.05, 0], [.06, .05], [.02, .1], [0, .11]], s * .95, AX + .55, 4.3, 0, 0, 0, 16); b.box(M.soot, .3, .3, .6, s * .7, AX + .15, 4.3);
    b.rod(M.rods, .018, V3(s * .95, AX + .38, 3.95), V3(s * .95, AX + .38, 2.95));
    for (const d of [-.12, .12]) b.box(M.rods, .06, .045, 1.1, s * 1.02, AX + d, 3.28); b.box(M.soot, .3, .34, .06, s * .9, AX, 2.72);
    b.box(M.iron, .3, .03, .28, s * 1.0, .62, -2.7); b.rod(M.iron, .02, V3(s * .95, .62, -2.7), V3(s * .95, 1.4, -2.7));
  }

  yield;
  // ---- front deck and pilot ----
  b.box(M.walnut, 1.75, .05, .86, 0, 1.19, 5.3); b.box(o.wheels, 2.3, .28, .2, 0, 1.0, 5.75); b.box(BR, 2.32, .03, .22, 0, 1.15, 5.75);
  for (const s of [-1, 1]) { b.rod(M.rods, .028, V3(s * .42, 1.15, 5.7), V3(s * .5, BY - .1, 4.92), 10); b.cyl(BR, .03, .03, .5, s * 1.0, 1.4, 5.75, 'y', 10); b.sphere(BR, .05, s * 1.0, 1.68, 5.75); }
  const pilot = x => V3(x, .2, 7.05 - Math.abs(x) * .98);
  for (let i = -9; i <= 9; i++) { const x = i / 9 * 1.12; b.rod(o.wheels, .028, V3(x * .62, .9, 5.92 + (1 - Math.abs(i) / 9) * .12), pilot(x), 7); }
  for (const s of [-1, 1]) { b.rod(o.wheels, .045, pilot(s * 1.14), pilot(0), 8); b.rod(o.wheels, .035, V3(s * .72, .92, 5.9), V3(0, .92, 6.05), 8); b.rod(M.iron, .03, pilot(s * 1.1), V3(s * .95, .9, 5.75), 8); }
  b.box(M.iron, .09, .09, .95, 0, .8, 6.35, -.12); b.cyl(M.iron, .05, .05, .2, 0, .82, 6.82);

  yield;
  // ---- cab: varnished timber with arched windows ----
  const FL = 1.42, CT = 3.32, CZ = -3.05, CL = 1.86;
  const arched = (path, c, w, y0, y1) => { path.moveTo(c - w, y0); path.lineTo(c + w, y0); path.lineTo(c + w, y1); path.absarc(c, y1, w, 0, PI, false); path.lineTo(c - w, y0); return path; };
  const side = new THREE.Shape(); side.moveTo(-CL / 2, FL); side.lineTo(CL / 2, FL); side.lineTo(CL / 2, CT); side.lineTo(-CL / 2, CT); side.closePath(); for (const c of [-.43, .43]) side.holes.push(arched(new THREE.Path(), c, .31, 2.28, 2.78));
  const sideG = new THREE.ExtrudeGeometry(side, { depth: .06, bevelEnabled: false, curveSegments: 16 });
  const front = new THREE.Shape(); front.moveTo(-1.2, FL); front.lineTo(1.2, FL); front.lineTo(1.2, CT); front.quadraticCurveTo(0, CT + .55, -1.2, CT); front.closePath(); { const h = new THREE.Path(); h.absarc(0, BY, .8, 0, TAU, true); front.holes.push(h); for (const c of [-.98, .98]) front.holes.push(arched(new THREE.Path(), c, .13, 2.28, 2.86)); }
  yield; b.add(new THREE.ExtrudeGeometry(front, { depth: .06, bevelEnabled: false, curveSegments: 24 }), M.walnut, 0, 0, -2.16);
  for (const s of [-1, 1]) {
    b.add(sideG, M.walnut, s > 0 ? 1.17 : -1.23, 0, CZ, 0, PI / 2);
    for (const c of [-.43, .43]) { b.add(arcRing(.335, .3, .02), BR, s * 1.235, 2.78, CZ + c); for (const d of [-.318, .318]) b.box(BR, .02, .5, .035, s * 1.235, 2.53, CZ + c + d); b.box(BR, .05, .035, .7, s * 1.24, 2.27, CZ + c); b.box(M.walnut, .03, .8, .03, s * 1.2, 2.68, CZ + c); b.box(M.walnut, .03, .03, .62, s * 1.2, 2.66, CZ + c); }
    b.box(BR, .03, .04, CL, s * 1.235, FL + .02, CZ); b.box(BR, .03, .04, CL, s * 1.235, CT - .04, CZ);
    b.rod(BR, .02, V3(s * 1.28, 1.6, CZ - CL / 2), V3(s * 1.28, 2.6, CZ - CL / 2), 10);
    yield; const p = signPanel(1.62, .5, o.cabGround, [[o.name, .52, .5, .05]], 300); p.position.set(s * 1.238, 1.86, CZ); p.rotation.y = s * PI / 2; g.add(p); yield;
  }
  const roof = new THREE.Shape(); roof.moveTo(-1.42, 0); roof.quadraticCurveTo(0, .68, 1.42, 0); roof.lineTo(1.42, .06); roof.quadraticCurveTo(0, .74, -1.42, .06); roof.closePath();
  b.add(new THREE.ExtrudeGeometry(roof, { depth: 2.4, bevelEnabled: false, curveSegments: 24 }), o.cab, 0, CT - .04, -4.3);
  for (const s of [-1, 1]) b.box(BR, .03, .05, 2.42, s * 1.42, CT - .01, -3.1);
  b.box(M.walnut, 2.36, .06, 1.95, 0, FL, CZ); b.box(M.soot, 1.9, .3, 1.8, 0, FL - .2, CZ);
  yield;
  // backhead glimpsed through the windows
  b.cyl(M.soot, .78, .78, .08, 0, BY, -2.2, 'z', seg); torus(BR, .2, .03, 0, 1.78, -2.26); b.box(BR, .6, .04, .05, .12, 2.42, -2.3, 0, 0, .15); for (const x of [-.32, .3]) b.cyl(BR, .1, .1, .06, x, 2.62, -2.27, 'z', 18);
  const fire = new THREE.Mesh(new THREE.CircleGeometry(.18, 24), M.fire); fire.position.set(0, 1.78, -2.255); fire.rotation.y = PI; g.add(fire);
  for (const s of [-1, 1]) b.box(M.walnut, .42, .5, .5, s * .92, FL + .28, -3.4);

  yield;
  // ---- tender ----
  const TZ = -6.85, TL = 4.5;
  b.box(o.wheels, 2.1, .2, TL + .3, 0, 1.02, TZ); b.box(o.body, 2.3, 1.12, TL, 0, 1.7, TZ);
  for (const s of [-1, 1]) {
    b.box(o.body, .05, .26, TL + .1, s * 1.2, 2.36, TZ, 0, 0, -s * .42); b.box(BR, .035, .035, TL + .16, s * 1.255, 2.48, TZ);
    for (const y of [1.17, 2.24]) for (let i = 0; i < 38; i++) rivet(o.body, s * 1.153, y, TZ - TL / 2 + .06 + i * (TL - .12) / 37);
    yield; const p = signPanel(TL - .16, .96, o.ground, [[o.road, .5, .36, .035]], 230); p.position.set(s * 1.156, 1.7, TZ); p.rotation.y = s * PI / 2; g.add(p); yield;
    b.rod(BR, .02, V3(s * 1.2, 1.2, TZ + TL / 2 + .06), V3(s * 1.2, 2.3, TZ + TL / 2 + .06), 8);
    for (const tz of [-5.75, -7.95]) { b.box(M.iron, .09, .13, 1.5, s * 1.0, .66, tz); for (const d of [-.5, .5]) b.box(BR, .1, .17, .2, s * 1.03, .52, tz + d); for (let i = 0; i < 4; i++) b.box(M.rods, .08, .022, .7 - i * .14, s * 1.01, .76 + i * .026, tz); }
  }
  b.box(o.body, 2.3, .26, .05, 0, 2.36, TZ - TL / 2 - .03, .42); b.box(BR, 2.44, .035, .035, 0, 2.48, TZ - TL / 2 - .08);
  yield; const nn = signPanel(1.7, .8, o.ground, [['No. ' + o.num, .5, .5, .02]], 260); nn.position.set(0, 1.7, TZ - TL / 2 - .006); nn.rotation.y = PI; g.add(nn); yield;
  b.box(o.wheels, 2.3, .26, .18, 0, .98, TZ - TL / 2 - .22); b.cyl(M.iron, .07, .07, .4, 0, .95, TZ - TL / 2 - .45, 'z', 12);
  if (o.stack === 'balloon') { // cordwood
    const rows = o.lite ? 3 : 5, n = o.lite ? 12 : 21;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      if (i % 6 === 0) yield;
      const q = 3.7 / n, R = q * (.44 + rnd() * .08), z = TZ + .3 - 1.85 + (i + .5 + (r % 2) * .5) * q, y = 2.3 + r * (o.lite ? .24 : .155), tilt = (rnd() - .5) * .05, len = 1.75 + rnd() * .15;
      b.add(new THREE.CylinderGeometry(R, R * 1.06, len, 9, 1, true), M.bark, 0, y, z, 0, tilt, PI / 2); b.add(new THREE.CylinderGeometry(R * .97, R * 1.03, len - .012, 9), M.cutwood, 0, y, z, 0, tilt, PI / 2);
    }
  } else for (let i = 0; i < (o.lite ? 40 : 110); i++) { if (i % 12 === 0) yield; b.add(new THREE.DodecahedronGeometry(.13 + rnd() * .12), M.coal, (rnd() - .5) * 1.8, 2.3 + rnd() * .35, TZ + .3 + (rnd() - .5) * 3.6, rnd() * 6, rnd() * 6); }
  yield; g.add(yield* b.building()); yield;

  yield;
  // ---- wheels and rods ----
  const small = [], drivers = [], gear = [];
  for (const z of [3.4, 5.2]) yield* wheelsetSlowly(g, small, z, .37, 10, o.wheels, G);
  for (const z of [-5.25, -6.25, -7.45, -8.45]) yield* wheelsetSlowly(g, small, z, .39, 10, o.wheels, G);
  const ab = new Builder(); for (const [z, r] of [[-1.3, DR], [1.1, DR], [3.4, .37], [5.2, .37], [-5.25, .39], [-6.25, .39], [-7.45, .39], [-8.45, .39]]) ab.cyl(M.rods, .06, .06, G * 2, 0, RAIL + r, z, 'x', 12); g.add(ab.build());
  for (const s of [-1, 1]) {
    const phase = s > 0 ? 0 : PI / 2;
    for (const z of [-1.3, 1.1]) { const w = wheel(DR, 14, o.wheels, s, CR, .12); w.position.set(s * G, AX, z); g.add(w); drivers.push({ w, phase }); yield; }
    const c = new Builder(); c.box(M.rods, .045, .085, 2.4, 0, 0, 0); for (const z of [-1.2, 1.2]) { c.box(M.rods, .065, .15, .22, 0, 0, z); c.cyl(BR, .035, .035, .09, 0, .1, z, 'y', 12); } const coupling = c.build(); g.add(coupling);
    yield; const m = new Builder(); m.box(M.rods, .045, .11, L, 0, 0, L / 2); m.box(M.rods, .07, .17, .26, 0, 0, 0); m.box(M.rods, .07, .14, .2, 0, 0, L); m.cyl(BR, .035, .035, .09, 0, .11, 0, 'y', 12); const main = m.build(); g.add(main);
    const x = new Builder(); x.box(M.iron, .14, .19, .26, 0, 0, 0); x.box(BR, .1, .03, .28, 0, .1, 0); x.cyl(M.rods, .035, .035, 1.0, 0, 0, .5, 'z', 12); const cross = x.build(); g.add(cross);
    gear.push({ s, phase, coupling, main, cross });
  }
  let angle = .7;
  const pose = () => {
    for (const d of drivers) d.w.rotation.x = angle + d.phase;
    for (const w of small) w.rotation.x = angle * DR / w.userData.r;
    for (const q of gear) { const a = angle + q.phase, py = CR * Math.cos(a), pz = CR * Math.sin(a); q.coupling.position.set(q.s * .9, AX + py, -.1 + pz); q.main.position.set(q.s * .98, AX + py, 1.1 + pz); q.main.rotation.x = Math.asin(py / L); q.cross.position.set(q.s * 1.02, AX, 1.1 + pz + Math.sqrt(L * L - py * py)); }
  };
  pose();
  return { g, DR, stackTop: V3(0, SY + 1.7, SZ), whistle: V3(0, BY + 2.05, -.95), cocks: V3(1.15, .75, 4.8), spin(d) { angle += d; pose(); return angle; } };
}
