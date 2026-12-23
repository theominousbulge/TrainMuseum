// The collection. Every engine points toward +z with rails at y = RAIL.
const RAIL = .14;

function ring(ro, ri, depth, seg = 44) {
  const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, TAU, false);
  const h = new THREE.Path(); h.absarc(0, 0, ri, 0, TAU, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg }); g.translate(0, 0, -depth / 2); g.rotateY(PI / 2); return g;
}
// Part of a ring, opening upward, extruded along x.
function arcRing(ro, ri, depth, a0 = 0, a1 = PI) {
  const s = new THREE.Shape(); s.absarc(0, 0, ro, a0, a1, false); s.absarc(0, 0, ri, a1, a0, true); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -depth / 2); g.rotateY(PI / 2); return g;
}
// A spoked wheel spinning about x. side is -1 or 1 (which rail it sits on).
function wheel(r, spokes, paint, side, crank = 0, w = .13) {
  const b = new Builder();
  b.add(ring(r, r * .9, w), M.steel).add(ring(r * .905, r * .8, w * .8), paint);
  b.add(ring(r + .035, r * .88, .035), M.steel, -side * w * .5);
  b.cyl(paint, r * .2, r * .2, w * 1.25, 0, 0, 0, 'x'); b.cyl(M.steel, r * .09, r * .09, w * 1.6, 0, 0, 0, 'x', 14);
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; b.box(paint, w * .45, r * .72, r * .062, 0, Math.cos(a) * r * .5, Math.sin(a) * r * .5, a); }
  if (crank) {
    const s = new THREE.Shape(); s.absarc(0, 0, r * .82, PI * 1.22, PI * 1.78, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: w * .7, bevelEnabled: false }); g.translate(0, 0, -w * .35); g.rotateY(PI / 2); b.add(g, paint);
    b.box(paint, w, crank + .1, .2, side * .02, crank / 2, 0); b.cyl(M.steel, .055, .055, .34, side * .16, crank, 0, 'x', 14);
  }
  return b.build();
}
function wheelset(parent, list, z, r, spokes, paint, gauge = .8) {
  for (const s of [-1, 1]) { const w = wheel(r, spokes, paint, s); w.position.set(s * gauge, RAIL + r, z); w.userData.r = r; parent.add(w); list.push(w); }
}

// Lofted body shells. sections: [z, halfWidth, yBottom, yTop, squareness], z ascending.
function loft(sections, z0, z1, H, seg = 16) {
  const P = [], U = [], I = [], cols = seg + 1;
  for (const side of [-1, 1]) {
    const base = P.length / 3;
    const pt = (s, j) => {
      const t = -PI / 2 + PI * j / seg, c = Math.max(0, Math.cos(t)), k = Math.sin(t), e = 2 / s[4];
      return [side * s[1] * Math.pow(c < 1e-6 ? 0 : c, e), (s[2] + s[3]) / 2 + (s[3] - s[2]) / 2 * Math.sign(k) * Math.pow(Math.abs(k), e), s[0]];
    };
    const push = p => { P.push(...p); U.push((p[2] - z0) / (z1 - z0), clamp(p[1] / H, .004, .996) * .5 + (side > 0 ? .5 : 0)); };
    const tri = (a, b, c) => side > 0 ? I.push(a, b, c) : I.push(a, c, b);
    sections.forEach(s => { for (let j = 0; j < cols; j++) push(pt(s, j)); });
    for (let i = 0; i < sections.length - 1; i++) for (let j = 0; j < seg; j++) {
      const a = base + i * cols + j; tri(a, a + 1, a + cols); tri(a + 1, a + cols + 1, a + cols);
    }
    for (const [s, flip] of [[sections[0], true], [sections[sections.length - 1], false]]) {
      const c = P.length / 3; push([0, (s[2] + s[3]) / 2, s[0]]); for (let j = 0; j < cols; j++) push(pt(s, j));
      for (let j = 0; j < seg; j++) flip ? tri(c, c + 2 + j, c + 1 + j) : tri(c, c + 1 + j, c + 2 + j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal, p = g.attributes.position; // hide the centre seam
  for (let i = 0; i < n.count; i++) if (Math.abs(p.getX(i)) < 1e-5) { const l = Math.hypot(n.getY(i), n.getZ(i)) || 1; n.setXYZ(i, 0, n.getY(i) / l, n.getZ(i) / l); }
  return g;
}
// Paint a livery in metres (z along the train, y up), once per side, with lettering readable on both.
function livery(z0, z1, H, draw, rough = .22, metal = .25) {
  const W = 2048, hh = 512, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = hh * 2; return c; };
  const c1 = mk(), c2 = mk(), g = c1.getContext('2d'), e = c2.getContext('2d');
  e.fillStyle = '#000'; e.fillRect(0, 0, W, hh * 2);
  for (const right of [false, true]) {
    const bottom = right ? hh : hh * 2, X = z => (z - z0) / (z1 - z0) * W, Y = y => bottom - y / H * hh, kx = W / (z1 - z0), ky = hh / H;
    for (const c of [g, e]) { c.save(); c.beginPath(); c.rect(0, bottom - hh, W, hh); c.clip(); }
    const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.closePath(); };
    draw({
      fill: col => { g.fillStyle = col; g.fillRect(0, bottom - hh, W, hh); },
      rect: (z, y, w, h, col) => { g.fillStyle = col; g.fillRect(X(z), Y(y + h), w * kx, h * ky); },
      poly: (pts, col) => { path(g, pts); g.fillStyle = col; g.fill(); },
      win: (z, y, w, h, glow = true) => {
        const r = Math.min(w * kx, h * ky) * .2;
        g.fillStyle = '#0c1318'; g.beginPath(); g.roundRect(X(z), Y(y + h), w * kx, h * ky, r); g.fill();
        g.fillStyle = 'rgba(150,190,210,.22)'; g.beginPath(); g.moveTo(X(z + w * .2), Y(y + h)); g.lineTo(X(z + w * .5), Y(y + h)); g.lineTo(X(z + w * .3), Y(y)); g.lineTo(X(z), Y(y)); g.fill();
        if (glow) { e.fillStyle = '#ffce8a'; e.beginPath(); e.roundRect(X(z), Y(y + h), w * kx, h * ky, r); e.fill(); }
      },
      line: (pts, w, col) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.strokeStyle = col; g.lineWidth = w * ky; g.stroke(); },
      text: (s, z, y, size, col, weight = 'bold') => {
        g.save(); g.translate(X(z), Y(y)); g.scale((right ? -1 : 1) * kx / ky, 1);
        g.font = `${weight} ${size * ky}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
      },
    });
    g.restore(); e.restore();
  }
  const t = c => { const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };
  const m = std(0xffffff, rough, metal, { map: t(c1), emissive: 0xffffff, emissiveMap: t(c2), emissiveIntensity: .05 });
  LIVERIES.push(m); return m;
}
const LIVERIES = [];
const shell = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
function buffers(b, z, w = .85, y = 1.05, dir = 1) {
  for (const s of [-1, 1]) { b.cyl(M.iron, .11, .13, .3, s * w, y, z + dir * .15, 'z', 16); b.cyl(M.steel, .22, .22, .05, s * w, y, z + dir * .34, 'z', 24); }
}

// ===== No. 7 "Clementine": the big engine the game is about =====
function buildClementine() {
  const g = new THREE.Group(), b = new Builder(), wheels = [], drivers = [], sides = [];
  const R = .95, cr = .33, BY = 2.62;
  // boiler, smokebox, firebox
  b.cyl(M.green, .93, 1.02, 6.2, 0, BY, 1.5, 'z', 48);
  b.cyl(M.black, .97, .97, 1.7, 0, BY, 5.35, 'z', 48);
  b.lathe(M.black, [[.86, 0], [.62, .18], [.3, .28], [0, .3]], 0, BY, 6.2, PI / 2);
  b.add(new THREE.TorusGeometry(.86, .045, 10, 48), M.steel, 0, BY, 6.21);
  b.box(M.steel, .09, 1.5, .05, .62, BY, 6.3); b.box(M.steel, .5, .07, .06, .4, BY + .4, 6.36); b.box(M.steel, .5, .07, .06, .4, BY - .4, 6.36);
  for (const z of [-1.4, .1, 1.6, 3.1, 4.48]) b.cyl(M.brass, 1.0 - (z + 1.6) * .0115, 1.012 - (z + 1.6) * .0115, .07, 0, BY, z, 'z', 48);
  b.cyl(M.green, 1.12, 1.12, 2.0, 0, BY, -2.6, 'z', 48); b.box(M.green, 2.24, 1.3, 2.0, 0, 1.95, -2.6);
  // chimney, domes, valves
  b.lathe(M.black, [[.36, 0], [.27, .12], [.24, .5], [.3, .62], [.36, .66], [.36, .74], [.2, .74]], 0, BY + .9, 5.4);
  b.add(new THREE.TorusGeometry(.33, .04, 10, 36), M.copper, 0, BY + 1.62, 5.4, PI / 2);
  b.lathe(M.brass, [[.46, 0], [.36, .08], [.33, .3], [.27, .5], [.12, .62], [0, .65]], 0, BY + .9, 2.6);
  b.lathe(M.green, [[.42, 0], [.32, .08], [.3, .32], [.2, .46], [0, .5]], 0, BY + .92, .4);
  for (const x of [-.14, .14]) b.cyl(M.brass, .06, .08, .34, x, BY + 1.24, -2.1);
  // running boards, handrails, pipes
  for (const s of [-1, 1]) {
    b.box(M.black, .62, .05, 8.4, s * 1.22, 2.02, 1.6); b.box(M.red, .04, .13, 8.4, s * 1.53, 1.97, 1.6);
    b.rod(M.steel, .022, V3(s * 1.02, BY + .5, -1.4), V3(s * .98, BY + .5, 5.9));
    for (let z = -1; z < 6; z += 1.7) b.rod(M.brass, .025, V3(s * .82, BY + .42, z), V3(s * 1.02, BY + .5, z));
    b.rod(M.copper, .04, V3(s * .98, BY - .25, -1.5), V3(s * .98, BY - .25, 3.2));
    // splashers
    for (const z of [-2.45, -.3, 1.85]) { b.add(arcRing(R + .13, R + .08, .36, .5, PI - .5), M.green, s * .92, RAIL + R, z); b.add(arcRing(R + .15, R + .06, .03, .5, PI - .5), M.brass, s * 1.1, RAIL + R, z); }
    // cylinders
    b.cyl(M.green, .4, .4, 1.25, s * 1.28, RAIL + R, 4.3, 'z', 32); for (const z of [3.66, 4.94]) b.cyl(M.steel, .42, .42, .07, s * 1.28, RAIL + R, z, 'z', 32);
    b.cyl(M.black, .2, .2, 1.4, s * 1.25, RAIL + R + .52, 4.3, 'z', 20); b.box(M.iron, .5, .75, 1.1, s * .95, RAIL + R + .2, 4.3);
    b.box(M.steel, .07, .06, 1.35, s * 1.3, RAIL + R + .15, 2.95); b.box(M.steel, .07, .06, 1.35, s * 1.3, RAIL + R - .15, 2.95);
  }
  // frames, front beam
  b.box(M.red, 1.1, .5, 12.9, 0, 1.2, .25); b.box(M.red, 2.6, .42, .16, 0, 1.05, 6.7); b.box(M.black, 2.4, .06, 1.1, 0, 1.75, 6.2, .16); buffers(b, 6.78);
  b.cyl(M.steel, .05, .05, .35, 0, 1.0, 6.9, 'z'); b.add(new THREE.TorusGeometry(.12, .035, 8, 20), M.steel, 0, .92, 7.05, 0, PI / 2);
  // cab
  const F = 1.55;
  b.box(M.wood, 2.8, .08, 3.0, 0, F - .04, -5.1); b.box(M.black, 2.7, .5, 2.9, 0, F - .34, -5.1);
  b.box(M.green, .08, 1.15, 2.8, -1.4, F + .57, -5.0); b.box(M.green, .08, 1.15, 1.0, 1.4, F + .57, -4.1);
  for (const s of [-1, 1]) {
    b.box(M.brass, .11, .05, s < 0 ? 2.8 : 1.0, s * 1.4, F + 1.17, s < 0 ? -5.0 : -4.1);
    for (const z of [-3.66, -6.38]) b.box(M.green, .1, 2.5, .12, s * 1.38, F + 1.25, z);
    b.box(M.green, .5, 2.4, .08, s * 1.16, F + 1.2, -3.62);
  }
  const roof = new THREE.CylinderGeometry(2.4, 2.4, 3.3, 24, 1, false, -.64, 1.28); b.add(roof, M.cabRoof, 0, F + .45, -5.05, PI / 2, PI, 0);
  // backhead and controls
  b.cyl(M.black, 1.05, 1.05, .16, 0, BY + .05, -3.66, 'z', 40); b.box(M.black, 1.9, 1.3, .16, 0, F + .6, -3.66);
  b.add(new THREE.TorusGeometry(.3, .05, 10, 28), M.brass, 0, F + .55, -3.76); b.box(M.iron, .06, .5, .05, .36, F + .55, -3.8);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.28, 28), M.fire); hole.position.set(0, F + .55, -3.765); hole.rotation.y = PI; g.add(hole);
  for (const [x, y, r] of [[-.45, 1.68, .1], [-.68, 1.4, .08], [.62, 1.42, .09]]) { b.cyl(M.brass, r, r, .07, x, F + y, -3.77, 'z', 20); b.cyl(M.cream, r * .8, r * .8, .075, x, F + y, -3.775, 'z', 20); }
  for (const x of [-.8, -.25, .25, .8]) b.rod(M.copper, .022, V3(x, F + .9, -3.78), V3(x * .8, F + 1.9, -3.78));
  for (const [x, y] of [[-.8, .95], [.8, .95], [-.55, .85], [.55, 1.05]]) b.add(new THREE.TorusGeometry(.075, .016, 8, 18), M.red, x, F + y, -3.86);
  b.rod(M.brass, .012, V3(.95, F + 2.35, -3.7), V3(.95, F + 1.75, -4.0)); b.cyl(M.wood, .035, .035, .14, .95, F + 1.7, -4.02);
  // tender
  b.box(M.green, 2.7, 1.75, 5.2, 0, 2.15, -9.6); b.box(M.black, 2.5, .3, 5.2, 0, 1.15, -9.6);
  for (const s of [-1, 1]) { b.box(M.green, .07, .35, 5.2, s * 1.36, 3.15, -9.6, 0, 0, -s * .3); b.box(M.brass, .02, .05, 4.8, s * 1.36, 2.85, -9.6); b.box(M.brass, .02, .05, 4.8, s * 1.36, 1.5, -9.6); }
  for (let i = 0; i < 90; i++) b.add(new THREE.DodecahedronGeometry(.16 + rnd() * .16), M.coal, (rnd() - .5) * 2.1, 3.02 + rnd() * .3 + (1 - Math.abs(i / 45 - 1)) * .3, -7.5 - rnd() * 3.4, rnd() * 6, rnd() * 6);
  buffers(b, -12.2, .85, 1.05, -1);
  g.add(b.build());
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .72), new THREE.MeshStandardMaterial({
      transparent: true, roughness: .3, metalness: .6, map: canvasTex(1024, 205, (c, w, h) => { c.font = `bold 150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#5b1010'; c.strokeText('CLEMENTINE', w / 2, h / 2); c.fillStyle = '#f0c55c'; c.fillText('CLEMENTINE', w / 2, h / 2); })
    })); t.position.set(s * 1.36, 2.2, -9.6); t.rotation.y = s * PI / 2; g.add(t);
  }
  // running gear
  for (const z of [3.55, 5.35]) wheelset(g, wheels, z, .46, 10, M.red);
  wheelset(g, wheels, -4.6, .56, 10, M.red); for (const z of [-7.8, -9, -10.2, -11.4]) wheelset(g, wheels, z, .5, 10, M.red);
  for (const s of [-1, 1]) {
    const phase = s > 0 ? 0 : PI / 2;
    for (const z of [-2.45, -.3, 1.85]) { const w = wheel(R, 16, M.red, s, cr); w.position.set(s * .8, RAIL + R, z); g.add(w); drivers.push({ w, phase }); }
    const cb = new Builder(); cb.box(M.steel, .06, .13, 4.5, 0, 0, 0); for (const z of [-2.15, 0, 2.15]) cb.cyl(M.steel, .12, .12, .08, 0, 0, z, 'x', 18);
    const coupling = cb.build(); g.add(coupling);
    const L = 2.95, mb = new Builder(); mb.box(M.steel, .06, .16, L, 0, 0, L / 2); mb.cyl(M.steel, .14, .14, .09, 0, 0, 0, 'x', 18); mb.cyl(M.steel, .1, .1, .09, 0, 0, L, 'x', 18);
    const main = mb.build(); g.add(main);
    const xb = new Builder(); xb.box(M.iron, .16, .28, .3, 0, 0, 0); xb.cyl(M.steel, .045, .045, 1.4, 0, 0, .75, 'z', 12); const cross = xb.build(); g.add(cross);
    sides.push({ s, phase, coupling, main, cross, L });
  }
  let angle = .6;
  const pose = () => {
    drivers.forEach(d => d.w.rotation.x = angle + d.phase);
    wheels.forEach(w => w.rotation.x = angle * R / w.userData.r);
    for (const q of sides) {
      const a = angle + q.phase, py = cr * Math.cos(a), pz = cr * Math.sin(a), y0 = RAIL + R;
      q.coupling.position.set(q.s * .98, y0 + py, -.3 + pz);
      q.main.position.set(q.s * 1.1, y0 + py, -.3 + pz); q.main.rotation.x = Math.asin(py / q.L);
      q.cross.position.set(q.s * 1.28, y0, -.3 + pz + Math.sqrt(q.L * q.L - py * py));
    }
  };
  pose();
  // where the six missing parts belong
  const slots = { plate: [0, BY - .02, 6.56, 0, 1.1], lamp: [0, BY + 1.0, 6.1, 0, 1.5], bell: [0, BY + .98, 4.2, 0, 1.4], whistle: [.45, BY + 1.02, -3.0, 0, 1.4], gauge: [0, F + 1.42, -3.86, PI, .95], handle: [-.02, F + 1.02, -3.95, 0, 1] };
  return { g, slots, spin(d) { angle += d; pose(); return angle; } };
}

// ===== The Kettle: an early engine =====
function buildKettle() {
  const g = new THREE.Group(), b = new Builder(), w = [];
  b.cyl(M.yellow, .62, .62, 2.7, 0, 1.75, 0, 'z', 40);
  for (const z of [-1.2, -.4, .4, 1.2]) b.cyl(M.brass, .635, .635, .06, 0, 1.75, z, 'z', 40);
  b.box(M.copper, 1.15, 1.3, .8, 0, 1.5, -1.72); b.box(M.black, 1.0, 1.0, .35, 0, 1.55, 1.5);
  b.cyl(M.white, .2, .24, 3.0, 0, 3.1, 1.55, 'y', 28);
  b.lathe(M.white, [[.2, 0], [.2, .1], [.34, .3], [.3, .32]], 0, 4.55, 1.55);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(new THREE.ConeGeometry(.05, .2, 6), M.white, Math.cos(a) * .31, 4.95, 1.55 + Math.sin(a) * .31); }
  for (const s of [-1, 1]) {
    b.box(M.yellow, .12, .16, 3.9, s * .55, 1.05, -.1); b.cyl(M.black, .16, .16, .8, s * .82, 2.0, -1.3, 'z', 20);
    b.rod(M.steel, .035, V3(s * .98, 1.9, -.9), V3(s * .98, RAIL + .95, .95));
    b.rod(M.white, .03, V3(s * .3, 2.3, 1.4), V3(s * .12, 3.6, 1.5));
  }
  b.box(M.wood, 1.5, .1, 1.0, 0, 1.0, -2.4); b.cyl(M.brass, .09, .12, .3, 0, 2.5, -.4); b.sphere(M.brass, .14, 0, 2.68, -.4);
  // barrel tender
  b.box(M.yellow, 1.5, .14, 2.4, 0, 1.0, -4.4); b.cyl(M.wood, .6, .6, 1.5, 0, 1.75, -4.7, 'z', 28); for (const z of [-5.3, -4.7, -4.1]) b.cyl(M.iron, .615, .615, .06, 0, 1.75, z, 'z', 28);
  for (let i = 0; i < 24; i++) b.add(new THREE.DodecahedronGeometry(.13), M.coal, (rnd() - .5) * 1.1, 1.15 + rnd() * .2, -3.5 - rnd() * .3, rnd() * 6, rnd());
  buffers(b, 1.9, .5, 1.05); g.add(b.build());
  wheelset(g, w, .95, .95, 12, M.yellow, .82); wheelset(g, w, -1.6, .5, 10, M.yellow, .82); for (const z of [-3.7, -5.1]) wheelset(g, w, z, .5, 10, M.yellow, .82);
  return g;
}

function bogie(b, wheels, g, z, r = .46) {
  for (const dz of [-1, 1]) wheelset(g, wheels, z + dz, r, 0, M.iron);
  for (const s of [-1, 1]) { b.box(M.iron, .14, .3, 3.0, s * 1.02, .72, z); for (const dz of [-1, 1]) b.box(M.steel, .16, .24, .28, s * 1.06, .6, z + dz); for (const dz of [-.3, 0, .3]) b.cyl(M.black, .07, .07, .34, s * 1.08, .82, z + dz, 'y', 12); }
}

// ===== The Silver Heron: streamlined express steam =====
function buildHeron() {
  const g = new THREE.Group(), b = new Builder(), w = [], z0 = -5.4, z1 = 9, H = 4.3;
  const sec = [];
  for (const z of [-5.4, -3.2]) sec.push([z, 1.45, 1.55, 4.15, 4]);
  sec.push([-2.8, 1.4, 1.5, 3.95, 3.4]);
  for (let i = 0; i <= 6; i++) sec.push([lerp(-2.2, 4.8, i / 6), 1.36, 1.35, 3.85, 3]);
  for (let i = 1; i <= 14; i++) { const t = Math.sin(i / 14 * PI / 2), k = Math.sqrt(1 - t * t * .985); sec.push([4.8 + 4.2 * t, 1.36 * (.18 + .82 * k), lerp(1.35, .62, smooth(0, .8, t)), lerp(.9, 3.85, Math.pow(k, .85)), 3 - .7 * t]); }
  const paint = livery(z0, z1, H, p => {
    p.fill('#1c4f8f'); p.rect(-5.4, 3.75, 14.4, .6, '#15386a');
    p.poly([[-5.4, 1.2], [-5.4, 2.0], [4.5, 2.0], [7.2, 1.7], [9, 1.3], [9, .4], [-5.4, .4]], '#14284a');
    for (const [y, t] of [[2.08, .09], [2.28, .045], [2.42, .025]]) p.line([[-5.4, y], [4.5, y], [6.6, y * .93], [9, y * .74]], t, '#dfe5ea');
    p.win(-4.9, 2.75, .75, .75); p.win(-3.95, 2.75, .65, .75); p.text('SILVER HERON', 1.2, 3.05, .42, '#eef2f4'); p.text('4 4 0 8', -4.2, 2.52, .2, '#eef2f4');
  }, .16, .45);
  g.add(shell(loft(sec, z0, z1, H), paint));
  const tp = livery(-11.2, -5.7, H, p => { p.fill('#1c4f8f'); p.rect(-11.2, .4, 5.5, 1.6, '#14284a'); for (const [y, t] of [[2.08, .09], [2.28, .045], [2.42, .025]]) p.line([[-11.2, y], [-5.7, y]], t, '#dfe5ea'); p.text('N I G H T   E X P R E S S', -8.45, 2.95, .36, '#eef2f4'); }, .16, .45);
  g.add(shell(loft([[-11.2, 1.4, 1.2, 3.8, 4], [-5.7, 1.4, 1.2, 3.8, 4]], -11.2, -5.7, H), tp));
  b.box(M.black, 1.2, .5, 11, 0, 1.15, .6); b.box(M.black, 2.3, 2.3, .4, 0, 2.5, -5.55);
  b.box(M.steel, 1.0, .09, 1.7, 0, 3.86, 5.1); b.lathe(M.black, [[.3, 0], [.26, .16], [.3, .24], [.16, .24]], 0, 3.82, 4.9);
  b.cyl(M.steel, .24, .3, .16, 0, 2.62, 8.32, 'z', 28); b.cyl(M.headlamp, .19, .19, .05, 0, 2.62, 8.41, 'z', 28);
  for (const s of [-1, 1]) { b.cyl(M.steel, .3, .3, 1.0, s * 1.1, 1.0, 4.4, 'z', 28); b.box(M.steel, .05, .13, 4.4, s * .96, .92, -.1); b.box(M.steel, .05, .14, 2.6, s * 1.05, .98, 2.6, .04); }
  g.add(b.build());
  for (const z of [-2.3, -.1, 2.1]) wheelset(g, w, z, .94, 14, M.red); for (const z of [5.2, 6.6]) wheelset(g, w, z, .42, 10, M.red); wheelset(g, w, -4.5, .5, 10, M.red);
  for (const z of [-7, -8.4, -9.8]) wheelset(g, w, z, .5, 10, M.red);
  return g;
}

// ===== The Sunliner: bulldog-nose diesel =====
function buildSunliner() {
  const g = new THREE.Group(), b = new Builder(), w = [], z0 = -8.4, z1 = 8.4, H = 4.4, sec = [];
  for (const z of [-8.4, -8.2]) sec.push([z, z < -8.3 ? 1.38 : 1.48, .95, z < -8.3 ? 4.15 : 4.25, 5]);
  sec.push([-2, 1.5, .95, 4.25, 5], [4.4, 1.5, .95, 4.25, 5], [5.1, 1.5, .93, 4.2, 4.6], [5.35, 1.49, .92, 4.05, 4.2], [6.1, 1.46, .9, 3.22, 3.6], [6.35, 1.44, .88, 3.08, 3.3]);
  for (let i = 1; i <= 9; i++) { const t = Math.sin(i / 9 * PI / 2), k = Math.sqrt(1 - t * t * .93); sec.push([6.35 + 2.05 * t, 1.44 * (.12 + .88 * k), lerp(.88, .8, t), lerp(1.5, 3.08, k), 3.3 - t]); }
  const paint = livery(z0, z1, H, p => {
    p.fill('#c8371f'); p.rect(-8.4, 3.85, 13.8, .6, '#7f2015');
    p.poly([[-8.4, 1.7], [-8.4, 2.75], [4.6, 2.75], [6.6, 2.35], [8.4, 1.95], [8.4, 1.45], [6, 1.45], [4.2, 1.7]], '#f2c14a');
    p.line([[-8.4, 2.82], [4.6, 2.82], [6.6, 2.42], [8.4, 2.02]], .06, '#fff3d6'); p.line([[-8.4, 1.63], [4.2, 1.63], [6, 1.38], [8.4, 1.38]], .06, '#fff3d6');
    p.rect(-8.4, .8, 16.8, .32, '#3b3f42');
    for (const z of [-6.6, -3.2, .2]) { p.win(z, 3.05, .62, .62, false); }
    for (const z of [-5.6, -2.2, 1.2]) for (let i = 0; i < 7; i++) p.rect(z + i * .24, 3.05, .13, .62, '#5b1a12');
    p.win(4.05, 2.95, .8, .75); p.poly([[5.42, 3.92], [5.98, 3.3], [6.05, 3.2], [5.42, 3.2]], '#0c1318'); p.poly([[5.4, 3.95], [6.08, 3.24], [6.08, 3.35], [5.4, 4.1]], '#0c1318');
    p.rect(3.0, 1.2, .03, 2.5, '#6b1c12'); p.rect(3.75, 1.2, .03, 2.5, '#6b1c12');
    p.text('S U N L I N E R', -3, 2.22, .5, '#7f2015'); p.text('512', 5.2, 2.2, .34, '#7f2015');
  }, .2, .2);
  g.add(shell(loft(sec, z0, z1, H), paint));
  b.box(M.black, 2.2, .5, 15, 0, .95, -.4); b.box(M.iron, 2.3, .5, 3.6, 0, .6, -.4);
  b.cyl(M.steel, .26, .3, .3, 0, 2.62, 7.95, 'z', 28); b.cyl(M.headlamp, .2, .2, .05, 0, 2.62, 8.12, 'z', 28);
  for (const s of [-1, 1]) { b.cyl(M.steel, .11, .13, .15, s * .75, 2.2, 7.95, 'z', 20); for (const [dx, l] of [[.35, .6], [.55, .45]]) b.cyl(M.brass, .09, .04, l, s * dx * .6, 4.35, 4.3 + l / 2, 'z', 14); }
  for (const z of [-6, -3.4, -.8]) { b.cyl(M.iron, .5, .55, .18, 0, 4.3, z, 'y', 28); b.cyl(M.black, .4, .4, .2, 0, 4.31, z, 'y', 20); }
  bogie(b, w, g, 5.2); bogie(b, w, g, -5.8); g.add(b.build()); return g;
}

// ===== The Arrow: first-generation high-speed train =====
function buildArrow() {
  const g = new THREE.Group(), b = new Builder(), w = [], z0 = -8.6, z1 = 9.4, H = 4.3, sec = [];
  sec.push([-8.6, 1.6, .7, 4.0, 4.5], [0, 1.62, .7, 4.0, 4.5], [4.4, 1.62, .7, 4.0, 4.4]);
  for (let i = 1; i <= 16; i++) { const t = Math.sin(i / 16 * PI / 2), k = Math.sqrt(1 - t * t * .97); sec.push([4.4 + 5 * t, 1.62 * (.1 + .9 * Math.pow(k, .8)), lerp(.7, 1.2, Math.pow(t, 8)), lerp(1.75, 4.0, Math.pow(k, 1.15)), 4.4 - 2.2 * t]); }
  const paint = livery(z0, z1, H, p => {
    p.fill('#eef0ec'); p.rect(-8.6, 2.35, 13.1, 1.0, '#1f4f9e'); p.poly([[4.5, 3.35], [6.6, 3.1], [9.4, 2.0], [9.4, 1.65], [7, 2.1], [4.5, 2.35]], '#1f4f9e');
    p.rect(-8.6, .6, 18, .42, '#1f4f9e'); p.rect(-8.6, 3.98, 14, .4, '#c9ccc8');
    for (let z = -7.6; z < 3.6; z += 1.12) p.win(z, 2.5, .72, .68);
    p.poly([[6.35, 3.95], [7.2, 3.95], [7.9, 2.95], [6.95, 3.05]], '#0c1318');
    p.rect(4.15, 1.05, .03, 2.4, '#8d9491'); p.rect(4.95, 1.05, .03, 2.4, '#8d9491'); p.text('A R R O W', -1.5, 1.8, .42, '#1f4f9e'); p.text('0-1', 6, 1.6, .3, '#1f4f9e');
  }, .2, .1);
  g.add(shell(loft(sec, z0, z1, H, 20), paint));
  b.box(M.iron, 2.6, .45, 13, 0, .72, -1.4);
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(.17, 20, 14), M.headlamp, s * .78, 2.18, 8.55, 0, 0, 0, V3(1, .8, 1));
  b.rod(M.steel, .03, V3(0, 4.0, -4), V3(0, 4.55, -4.6)); b.rod(M.steel, .03, V3(0, 4.55, -4.6), V3(0, 5.0, -4)); b.box(M.steel, 1.5, .04, .1, 0, 5.02, -4); b.box(M.iron, 1.2, .12, 1.2, 0, 4.05, -4.1);
  bogie(b, w, g, 4.6); bogie(b, w, g, -6); g.add(b.build()); return g;
}

// ===== Small brass parts =====
function buildPart(id) {
  const b = new Builder(), g = new THREE.Group();
  if (id === 'whistle') { b.cyl(M.brass, .05, .05, .08, 0, .04, 0); b.cyl(M.brass, .02, .02, .1, 0, .1, 0); b.lathe(M.brass, [[.02, .14], [.07, .16], [.07, .19], [.06, .2]], 0, 0, 0); b.cyl(M.brass, .06, .06, .2, 0, .32, 0, 'y', 24); b.sphere(M.brass, .06, 0, .42, 0); b.rod(M.steel, .01, V3(0, .1, 0), V3(.16, .13, 0)); }
  if (id === 'bell') { b.lathe(M.brass, [[.17, .06], [.14, .1], [.1, .2], [.08, .28], [0, .32]], 0, 0, 0); b.lathe(M.brass, [[0, .3], [.07, .27], [.13, .1], [.17, .06]], 0, 0, 0); b.sphere(M.iron, .035, 0, .07, 0); for (const s of [-1, 1]) b.box(M.iron, .03, .34, .05, s * .2, .17, 0); b.rod(M.iron, .015, V3(-.2, .33, 0), V3(.2, .33, 0)); }
  if (id === 'lamp') { b.box(M.black, .26, .3, .22, 0, .17, 0); b.cyl(M.brass, .13, .13, .08, 0, .17, .14, 'z', 28); b.cyl(M.headlamp, .11, .11, .085, 0, .17, .145, 'z', 28); b.lathe(M.black, [[.1, 0], [.07, .08], [.09, .1], [0, .13]], 0, .32, 0); }
  if (id === 'handle') { b.cyl(M.brass, .06, .06, .08, 0, .16, 0, 'z', 20); b.box(M.steel, .5, .045, .03, .16, .16, 0, 0, 0, .12); b.cyl(M.red, .035, .035, .16, .42, .19, 0, 'x', 16); }
  const face = (r, draw, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36), std(0xffffff, .35, .1, { map: canvasTex(256, 256, draw) })); m.position.set(0, .18, z); g.add(m); };
  if (id === 'gauge') {
    b.cyl(M.brass, .17, .17, .07, 0, .18, 0, 'z', 36); b.cyl(M.brass, .03, .03, .08, 0, 0, 0);
    face(.145, (c, w) => {
      c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = '#222'; c.fillStyle = '#222'; c.font = `bold 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i <= 10; i++) { const a = PI * .75 + i / 10 * PI * 1.5; c.lineWidth = 5; c.strokeStyle = i > 7 ? '#b01818' : '#222'; c.beginPath(); c.moveTo(Math.cos(a) * 96, Math.sin(a) * 96); c.lineTo(Math.cos(a) * 116, Math.sin(a) * 116); c.stroke(); if (i % 2 === 0) c.fillText(i * 25, Math.cos(a) * 74, Math.sin(a) * 74); }
    }, .037);
    const n = new THREE.Mesh(new THREE.BoxGeometry(.012, .13, .006), M.red); n.geometry.translate(0, .045, 0); n.position.set(0, .18, .043); n.rotation.z = 2.35; g.add(n); g.userData.needle = n;
  }
  if (id === 'plate') { b.cyl(M.brass, .21, .21, .03, 0, .18, 0, 'z', 40); face(.185, (c, w) => { c.fillStyle = '#8f1418'; c.fillRect(0, 0, w, w); c.fillStyle = '#f3cd6a'; c.font = `bold 190px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', w / 2, w / 2 + 8); }, .017); }
  g.add(b.build()); return g;
}
