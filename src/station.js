// The station, first rough version: a small beaux-arts depot of the 1920s, a passage, and the turntable showroom.
// Visitors look along +x. The round auction room stands still, centred on (CX, 0, 0) with radius IN; the ring of exhibits sweeps round it, out to OUT.
const ST = { X0: -48, X1: -30, Z0: -4, Z1: 28, XC: -39, H: 8, RISE: 4.6, DOOR: 2.2, SPRING: 3.6, ROOM: -23, HALF: 16.2, CEIL: 10.5, CX: -13.2, IN: 9.8, OUT: 28.3, OPEN: PI * 66 / 180, DAIS: .72 }; // OUT: wide enough for the flat gear frame (clockwork.js) to hang clear of the curved curtain, but inside the outer walls at 28.7
const depot = new THREE.Group(), showroom = new THREE.Group(); scene.add(depot, showroom); const clocks = [];

// ---------- materials ----------
const ashlar = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#a99c84'; g.fillRect(0, 0, w, h); const R = 8, C = 4; for (let r = 0; r < R; r++) for (let c = -1; c < C; c++) { g.fillStyle = `hsl(${38 + rnd() * 5},${24 + rnd() * 8}%,${70 + rnd() * 7}%)`; g.fillRect((c + (r % 2) / 2) * w / C + 2, r * h / R + 2, w / C - 4, h / R - 4); } speckle(g, w, h, 14000, .07);
}, [1, 1]);
const veined = (base, vein) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.strokeStyle = vein; g.globalAlpha = .05 + rnd() * .25; g.lineWidth = .6 + rnd() * 2.6; let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - .4) * 90; y += (rnd() - .4) * 90; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; speckle(g, w, h, 5000, .06); }, [1, 1]);
const damask = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#12332a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(190,170,100,.17)'; for (const [x, y] of [[64, 64], [192, 192]]) for (let i = 0; i < 6; i++) { g.save(); g.translate(x, y); g.rotate(i / 6 * TAU); g.beginPath(); g.ellipse(0, -30, 9, 24, 0, 0, TAU); g.fill(); g.restore(); } }, [1, 1]);
const K = {
  lime: std(0xffffff, .82, 0, { map: ashlar }), trim: std(0xd9ccb0, .7, 0), marble: std(0xffffff, .22, 0, { map: veined('#4d2a24', '#d9b9a0') }), statue: std(0xe6dfd0, .5, 0), gold: std(0xc9983c, .34, .9),
  damask: std(0xffffff, .85, 0, { map: damask }), velvet: std(0x741220, .92, 0, { side: THREE.DoubleSide }), carpet: std(0x681422, .95, 0), dark: std(0x17130f, .85, 0), oak: M.walnut, frost: std(0xfff0d0, .5, 0, { emissive: 0xffbe6a, emissiveIntensity: 1.5 }), palm: std(0x2c5a30, .8, 0, { side: THREE.DoubleSide }),
};
// Lay a pattern at true scale on walls of any shape: texture position comes from where the surface is, not how it was cut.
function trueScale(group, sizes) { for (const m of group.children) { const s = sizes.get(m.material); if (!s) continue; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, u = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); if (b > a && b > c) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); else u.setXY(i, (a > c ? p.getZ(i) : p.getX(i)) / s, p.getY(i) / s); } } return group; }
const SCALE = new Map([[K.lime, 4.8], [K.marble, 2.4], [K.damask, 1.5]]);

// ---------- ornament ----------
const fluted = (() => { const g = new THREE.CylinderGeometry(.88, 1, 1, 80, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .07 * Math.pow(Math.abs(Math.sin(a * 10)), .6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
function column(b, x, z, h, r = .42, shaft = K.lime, y = 0, ry = 0) { // ry turns the square base and cap
  b.box(K.trim, r * 2.9, .28, r * 2.9, x, y + .14, z, 0, ry); b.lathe(K.trim, [[r * 1.4, .28], [r * 1.42, .36], [r * 1.15, .42], [r * 1.12, .46], [r * 1.25, .52], [r * 1.05, .6]], x, y, z);
  b.add(fluted, shaft, x, y + (h - .5) / 2 + .1, z, 0, 0, 0, V3(r, h - 1.6, r)); const c = y + h - .92;
  b.lathe(K.gold, [[r * .92, 0], [r * 1.0, .04], [r * .9, .08], [r * .92, .35], [r * 1.25, .62], [r * 1.3, .68]], x, c, z, 0, 0, 0, 24);
  for (let i = 0; i < 8; i++) for (const [t, q] of [[0, .22], [.5, .42]]) { const a = (i + t) / 8 * TAU; b.sphere(K.gold, .1, x + Math.cos(a) * r * 1.06, c + q, z + Math.sin(a) * r * 1.06, .8, 1.5, .8); }
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(new THREE.TorusGeometry(.1, .045, 8, 16), K.gold, x + r * 1.12 * (s * Math.cos(ry) + q * Math.sin(ry)), c + .6, z + r * 1.12 * (q * Math.cos(ry) - s * Math.sin(ry)), 0, s * q * PI / 4 + ry); b.box(K.trim, r * 3, .2, r * 3, x, y + h - .12, z, 0, ry);
}
// A robed figure holding a lamp. Folds are pressed into a turned shape.
function statue(b, x, z, ry, y = 0, s = 1) {
  const f = new Builder(), prof = [[.42, 0], [.4, .1], [.34, .5], [.29, 1.0], [.25, 1.25], [.2, 1.42], [.25, 1.62], [.27, 1.78], [.2, 1.93], [.085, 2.0], [.075, 2.1], [0, 2.12]], g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + (.1 * Math.sin(a * 13 + h * 1.5) + .05 * Math.sin(a * 7 - h * 3)) * smooth(1.9, .2, h); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .8); } g.computeVertexNormals();
  f.add(g, K.statue); f.sphere(K.statue, .135, 0, 2.23, .01, .86, 1.12, 1); f.sphere(K.statue, .12, 0, 2.3, -.05, 1.1, .95, 1.05); f.sphere(K.statue, .06, 0, 2.3, -.18);
  const arm = pts => { f.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V3(...q))), 14, .055, 8), K.statue); f.sphere(K.statue, .06, ...pts[pts.length - 1]); }; arm([[.22, 1.78, 0], [.42, 1.95, .06], [.44, 2.3, .1], [.42, 2.6, .12]]); arm([[-.22, 1.78, 0], [-.36, 1.5, .05], [-.26, 1.25, .22], [-.1, 1.3, .3]]);
  f.add(new THREE.TorusGeometry(.26, .05, 8, 40, 4), K.statue, 0, 1.45, 0, 1.9, .5); f.cyl(K.gold, .09, .03, .14, .42, 2.7, .12); f.sphere(K.frost, .15, .42, 2.9, .12);
  const o = f.build(); o.position.set(x, y + 1.2 * s, z); o.rotation.y = ry; o.scale.setScalar(s); o.updateMatrixWorld(true); o.children.forEach(m => b.addM(m.geometry, m.material, m.matrixWorld));
  b.box(K.trim, 1.25 * s, .2 * s, 1.25 * s, x, y + .1 * s, z); b.box(K.marble, 1.0 * s, .9 * s, 1.0 * s, x, y + .62 * s, z); b.box(K.trim, 1.2 * s, .14 * s, 1.2 * s, x, y + 1.13 * s, z); if (!y) solid(x - .62 * s, x + .62 * s, z - .62 * s, z + .62 * s, 4);
}
const sign = (group, w, h, text, x, y, z, ry, px = 160, ground = '#123c2c') => { const m = signPanel(w, h, ground, [[text, .53, .5, .03]], px); m.position.set(x, y, z); m.rotation.y = ry; group.add(m); return m; };
function clockFace(group, r, x, y, z, ry) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; group.add(g);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 48), std(0xffffff, .5, 0, { emissive: 0xffd9a0, emissiveIntensity: .35, map: canvasTex(512, 512, (c, w) => { c.fillStyle = '#f7f0dc'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 50px ${SERIF}`; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { c.save(); c.rotate(i / 12 * TAU); c.fillText(n, 0, -182); c.restore(); }); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i / 60 * TAU); c.fillRect(-2, -240, i % 5 ? 3 : 7, 16); c.restore(); } }) })));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * .08, 10, 48), K.gold)); const hand = (l, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * r, l * r, .01).translate(0, l * r * .42, 0), M.black); m.position.z = d; g.add(m); return m; }; clocks.push([hand(.56, .08, .02), hand(.82, .05, .035)]);
}
const tickClocks = () => { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, h = d.getHours() + m / 60; for (const [a, b] of clocks) { a.rotation.z = -h / 12 * TAU; b.rotation.z = -m / 60 * TAU; } };
const archHole = (path, c, w, y0, y1) => { path.moveTo(c - w, y0); path.lineTo(c + w, y0); path.lineTo(c + w, y1); path.absarc(c, y1, w, 0, PI, false); path.lineTo(c - w, y0); return path; };
// flat arch moulding, w wide inside, standing on y
const moulding = (b, w, y, t, d, x, z, ry) => { const s = new THREE.Shape(); s.absarc(0, 0, w + t, 0, PI, false); s.absarc(0, 0, w, PI, 0, true); b.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 28 }), K.trim, x, y, z, 0, ry); };

// the upright sides of an arch, from y0 up to where the arch springs, with a cap; dir: which way the wall faces along x
const jambs = (b, w, y0, y1, t, d, x, z, dir) => { for (const s of [-1, 1]) { b.box(K.trim, d, y1 - y0, t + .02, x + dir * d / 2, (y0 + y1) / 2, z + s * (w + t / 2 - .01)); b.box(K.trim, d + .06, .16, t + .1, x + dir * (d + .06) / 2, y1 - .04, z + s * (w + t / 2 + .01)); } };

// ---------- one shining floor for the whole building ----------
floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(70, 48), floorMaterial(canvasTex(1024, 1024, (g, w, h) => { const s = w / 2; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = '#c9b797'; g.fillRect(x * s, y * s, s, s); g.strokeStyle = '#6d5236'; g.lineWidth = 16; g.strokeRect(x * s, y * s, s, s); g.save(); g.translate((x + .5) * s, (y + .5) * s); g.rotate(PI / 4); g.fillStyle = '#5b231d'; g.fillRect(-90, -90, 180, 180); g.fillStyle = '#c9983c'; g.fillRect(-26, -26, 52, 52); g.restore(); } speckle(g, w, h, 16000, .13); }, [70 / 4, 12])));
floorMesh.rotation.x = -PI / 2; floorMesh.position.set(-16.5, 0, 6); floorMesh.receiveShadow = true; scene.add(floorMesh);

// ---------- the depot ----------
(() => {
  const b = new Builder(), { X0, X1, Z0, Z1, XC, H, RISE } = ST, bays = [0, 8, 16, 24], half = (X1 - X0) / 2, L = Z1 - Z0, ZC = (Z0 + Z1) / 2, D = .7;
  const wall = holes => { const s = new THREE.Shape(); s.moveTo(-Z1 - D, 0); s.lineTo(-Z0 + D, 0); s.lineTo(-Z0 + D, H + .2); s.lineTo(-Z1 - D, H + .2); s.closePath(); holes(s); return new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 24 }); }; // drawn along -z
  b.add(wall(s => bays.forEach(c => s.holes.push(archHole(new THREE.Path(), -c, 2, 2.3, 4.7)))), K.lime, X0 - D, 0, 0, 0, PI / 2); b.add(wall(s => s.holes.push(archHole(new THREE.Path(), 0, ST.DOOR, .001, ST.SPRING))), K.lime, X1, 0, 0, 0, PI / 2);
  for (const c of bays) { // windows on the west, blind arches on the east
    { // iron window: a frame against the stone, upright bars to the spring of the arch, and a fan above them
      const x = X0 - .35, y0 = 2.3, y1 = 4.7, arc = (r, t) => b.add(new THREE.TorusGeometry(r, t, 6, 28, PI), M.iron, x, y1, c, 0, PI / 2), at = (r, q) => V3(x, y1 + Math.sin(q) * r, c + Math.cos(q) * r);
      for (const d of [-1.95, 1.95]) b.box(M.iron, .12, y1 - y0, .1, x, (y0 + y1) / 2, c + d); for (const d of [-1.3, -.65, 0, .65, 1.3]) b.box(M.iron, .07, y1 - y0, .055, x, (y0 + y1) / 2, c + d);
      b.box(M.iron, .12, .1, 4, x, y0 + .05, c); b.box(M.iron, .13, .11, 4, x, y1, c); for (const y of [3.1, 3.9]) b.box(M.iron, .06, .045, 3.9, x, y, c);
      arc(1.95, .055); arc(1.3, .03); arc(.65, .03); for (let k = 1; k < 6; k++) b.rod(M.iron, .028, at(k % 2 ? .65 : 0, k * PI / 6), at(1.95, k * PI / 6), 6);
    }
    b.box(K.trim, .5, .2, 4.7, X0 + .05, 2.2, c); moulding(b, 2, 4.7, .3, .14, X0, c, PI / 2); moulding(b, c ? 2.4 : ST.DOOR, c ? 4.5 : ST.SPRING, .32, .14, X1 - .14, c, PI / 2); jambs(b, 2, 2.3, 4.7, .3, .14, X0, c, 1); jambs(b, c ? 2.4 : ST.DOOR, c ? 1.1 : 0, c ? 4.5 : ST.SPRING, .32, .14, X1, c, -1); b.box(K.gold, .3, .6, .36, X0 + .12, 7.0, c); b.box(K.gold, .3, .6, .36, X1 - .12, c ? 7.15 : 6.05, c);
  }
  for (const s of [-1, 1]) { // columns, entablature with little blocks beneath the cornice
    const wx = s < 0 ? X0 : X1, cx = wx - s * .75; for (const z of [Z0 + .75, 4, 12, 20, Z1 - .75]) { column(b, cx, z, 6.9); solid(cx - .5, cx + .5, z - .5, z + .5, 9); }
    b.box(K.trim, 1.35, .45, L, wx - s * .68, 7.1, ZC); b.box(K.lime, 1.15, .4, L, wx - s * .58, 7.5, ZC); b.box(K.gold, 1.4, .06, L, wx - s * .7, 7.35, ZC); b.box(K.trim, 1.6, .2, L, wx - s * .8, 7.9, ZC); for (let z = Z0 + .3; z < Z1; z += .5) b.box(K.trim, .16, .16, .24, wx - s * 1.38, 7.74, z);
    if (s < 0) b.box(K.marble, .1, 1.1, L, wx + .05, .55, ZC); else for (const [p, q] of [[Z0, -ST.DOOR - .3], [ST.DOOR + .3, Z1]]) b.box(K.marble, .1, 1.1, q - p, wx - .05, .55, (p + q) / 2); // stops at the doorway solid(s < 0 ? X0 - 1 : X1, s < 0 ? X0 + .1 : X1 + D, s < 0 ? Z0 : ST.DOOR, Z1, 99); if (s > 0) solid(X1, X1 + D, Z0, -ST.DOOR, 99);
  }
  // painted night sky on the vault, with gold ribs
  const vault = (r, y) => { const pos = [], uv = [], idx = [], N = 40; for (let i = 0; i <= N; i++) { const a = i / N * PI, x = XC + Math.cos(a) * half, h = H + Math.sin(a) * r + y; pos.push(x, h, Z0 - D, x, h, Z1 + D); uv.push(i / N, 0, i / N, 1); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k, k + 1, k - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const heaven = new THREE.Mesh(vault(RISE, 0), std(0xffffff, .85, 0, { side: THREE.DoubleSide, map: canvasTex(1024, 1800, (g, w, h) => { g.fillStyle = '#15506e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(240,205,120,${.2 + rnd() * .6})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, .6 + rnd() * 1.8, 0, TAU); g.fill(); } for (let k = 0; k < 15; k++) { let x = 160 + rnd() * (w - 320), y = 80 + rnd() * (h - 160); g.strokeStyle = 'rgba(232,189,90,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); const pts = [[x, y]]; for (let i = 0; i < 6; i++) { x += (rnd() - .5) * 170; y += (rnd() - .5) * 150; g.lineTo(x, y); pts.push([x, y]); } g.stroke(); g.fillStyle = '#ffe09a'; for (const [a, c] of pts) { g.beginPath(); g.arc(a, c, 4 + rnd() * 3, 0, TAU); g.fill(); } } }) })); heaven.castShadow = heaven.receiveShadow = true; heaven.material.shadowSide = THREE.DoubleSide; depot.add(heaven);
  for (const z of [Z0 + .3, 4, 12, 20, Z1 - .3]) for (let i = 0; i < 26; i++) { const p = a => V3(XC + Math.cos(a) * (half - .12), H + Math.sin(a) * (RISE - .1), z); const q = i / 26 * PI, r = (i + 1) / 26 * PI; b.rod(K.trim, .2, p(q), p(r), 6); for (const d of [-.24, .24]) b.rod(K.gold, .05, p(q).add(V3(0, -.08, d)), p(r).add(V3(0, -.08, d)), 5); }
  for (const e of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(-half - D, 0); s.lineTo(half + D, 0); s.lineTo(half + D, H); s.lineTo(half, H); s.absellipse(0, H, half, RISE, 0, PI, false); s.lineTo(-half - D, H); s.closePath(); b.add(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 40 }), K.lime, XC, 0, e > 0 ? Z1 : Z0 - D); b.box(K.trim, half * 2, .3, .5, XC, 7.9, e > 0 ? Z1 - .25 : Z0 + .25); b.box(K.marble, half * 2, 1.1, .1, XC, .55, e > 0 ? Z1 - .05 : Z0 + .05); solid(X0 - 1, X1 + 1, e > 0 ? Z1 - .1 : Z0 - 1, e > 0 ? Z1 + 1 : Z0 + .1, 99); }
  // end wall: great clock between two lamp bearers, departures below
  clockFace(depot, 1.25, XC, 9.6, Z0 + .16, 0); for (const s of [-1, 1]) { statue(b, XC + s * 5.6, Z0 + 1.15, -s * .25); for (let i = 0; i < 5; i++) b.sphere(K.gold, .26 - i * .035, XC + s * (1.6 + i * .42), 9.2 - i * .17, Z0 + .2, 1.5, .8, .5); }
  const rows = [['1829–1840', 'ROCKET'], ['1836–1960', 'THE AMERICAN'], ['1866–1962', 'CONSOLIDATION'], ['1925–1958', 'BERKSHIRE'], ['1941–1959', 'BIG BOY']], bd = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.3), std(0xffffff, .6, 0, { map: canvasTex(1400, 825, (c, w, h) => { c.fillStyle = '#14120f'; c.fillRect(0, 0, w, h); goldBorder(c, w, h, 24); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = goldFill(c, 80, 150); c.font = `bold 78px ${SERIF}`; c.fillText('DEPARTURES', w / 2, 118); c.font = `46px ${SERIF}`; rows.forEach(([y, n], i) => { const t = 235 + i * 100; c.fillStyle = '#f3e6c0'; c.textAlign = 'left'; c.fillText(y, 130, t); c.fillText(n, 440, t); c.textAlign = 'right'; c.fillStyle = '#8fd08a'; c.fillText('ON VIEW', w - 130, t); c.fillStyle = 'rgba(232,189,90,.3)'; c.fillRect(120, t + 48, w - 240, 2); }); }) })); bd.position.set(XC, 3.9, Z0 + .14); depot.add(bd); b.box(K.oak, 5.9, 3.6, .1, XC, 3.9, Z0 + .07);
  // street doors behind the visitor
  for (const x of [-2.7, -.9, .9, 2.7]) { b.box(K.oak, 1.7, 3.3, .14, XC + x, 1.65, Z1 - .08); b.box(K.frost, 1.1, 1.7, .04, XC + x, 2.05, Z1 - .17); b.box(M.brass, .06, .7, .08, XC + x + .68, 1.2, Z1 - .2); } b.box(K.trim, 7.8, .4, .4, XC, 3.5, Z1 - .15);

  // the telephone booths under this sign are in depot.js
  const matt = m => Object.assign(m.material, { clearcoat: 0, roughness: .8, roughnessMap: null, specularIntensity: .3 }); // unvarnished, so that the lamps do not wash out the lettering
  matt(sign(depot, 4.2, .5, 'TELEPHONES', X1 - 1.56, 3.0, 23.7, -PI / 2));

  // tickets and newspapers: the two stalls themselves are in depot.js
  const stall = z => { const x = X1 - 1.0; solid(x - .6, X1, z - 2.4, z + 2.4, 3); return x; };
  { const z = 16, x = stall(z) - .32; matt(sign(depot, 4, .5, 'TICKETS', X1 - 1.57, 3.5, z, -PI / 2));
    interact.push({ pos: V3(x, 1.6, z), r: 3.2, min: .86, label: () => 'Buy a ticket', act() { Snd.ding(); Snd.clink(3); toast('One, please, to 1829. Mind the turntable'); } }); }
  { const z = 8, x = stall(z), paper = std(0xffffff, .9, 0, { map: canvasTex(384, 512, (c, w, h) => { c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.font = `bold 34px ${SERIF}`; c.fillText('The Depot Gazette', w / 2, 46); c.fillRect(20, 60, w - 40, 3); c.font = `bold 50px ${SERIF}`; c.fillText('STEAM!', w / 2, 116); c.fillStyle = '#6b6252'; c.fillRect(110, 140, 164, 120); c.fillStyle = 'rgba(30,26,20,.6)'; for (let k = 0; k < 3; k++) for (let i = 0; i < 30; i++) if (k !== 1 || i > 16) c.fillRect(22 + k * 118, 142 + i * 11.5, 80 + rnd() * 22, 4); }) }); const sheet = (px, py, pz, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, .56), paper); m.position.set(px, py, pz); m.rotation.set(rx, ry, 0, 'YXZ'); depot.add(m); };
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) sheet(X1 - .26, 1.7 + r * .7, z - 1.8 + i * .6, 0, -PI / 2); for (let i = 0; i < 5; i++) { b.box(K.trim, .44, .1 + i % 3 * .05, .58, x - .1, 1.17 + i % 3 * .025, z - 1.7 + i * .85); sheet(x - .1, 1.225 + i % 3 * .05, z - 1.7 + i * .85, -PI / 2, -PI / 2); }
    for (let i = 0; i < 12; i++) b.box(i % 2 ? K.statue : K.velvet, 1.15, .03, .4, x - .95, 3.12, z - 2.2 + i * .4, 0, 0, .38); matt(sign(depot, 4, .5, 'NEWSPAPERS', X1 - 1.57, 3.5, z, -PI / 2, 160, '#5a0f18'));
    interact.push({ pos: V3(x - .3, 1.4, z), r: 3.2, min: .86, label: () => 'Read the front page', act() { Snd.hiss({ f: 3000, vol: .08, r: .2 }); showCard('Steam!', 'The Depot Gazette, evening edition', 'Crowds are gathering at the depot tonight to see the most important steam engines in history, shown one at a time on a revolving floor. They are presented strictly in order. Follow the hall to its end, then turn right.'); } }); }

  // the four-faced clock (its desk, the benches, palms and luggage are in depot.js)
  { const z = 13, XC = ST.XC - 3.4; b.lathe(M.brass, [[.3, 1.12], [.12, 1.25], [.08, 1.5], [.08, 2.3], [.2, 2.42], [.12, 2.5]], XC, 0, z); b.box(M.brass, .72, .72, .72, XC, 2.86, z); b.lathe(M.brass, [[.42, 0], [.3, .12], [.1, .2], [.06, .3], [0, .34]], XC, 3.22, z); [[0, .37, 0], [.37, 0, PI / 2], [0, -.37, PI], [-.37, 0, -PI / 2]].forEach(([dx, dz, r]) => clockFace(depot, .31, XC + dx, 2.86, z + dz, r)); }
  for (const [x, z] of [[X0 + 1.4, 26], [X0 + 1.4, 9], [X1 - 1.4, 12.9], [X1 - 1.75, 19.9]]) { solid(x - .3, x + .3, z - .3, z + .3, 1.5); }

  // globes on brass rings
  for (const z of [2, 13, 24]) { b.rod(M.brass, .025, V3(XC, H + RISE - .1, z), V3(XC, 6.4, z), 6); b.add(new THREE.TorusGeometry(.95, .05, 8, 40), M.brass, XC, 6.4, z, PI / 2); b.sphere(M.brass, .16, XC, 6.4, z); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = XC + Math.cos(a) * .95, q = z + Math.sin(a) * .95; b.rod(M.brass, .018, V3(XC, 6.9, z), V3(x, 6.4, q), 5); b.sphere(K.frost, .16, x, 6.58, q); } }

  // the passage to the turntable
  const R1 = ST.ROOM + .4, px = (X1 + R1) / 2, pl = R1 - X1; /* lines the thickness of both walls too */ for (const s of [-1, 1]) { b.box(K.lime, pl, ST.SPRING, .04, px, ST.SPRING / 2, s * ST.DOOR); b.box(K.marble, pl, 1.1, .06, px, .55, s * (ST.DOOR - .02)); b.box(K.trim, pl, .16, .2, px, ST.SPRING, s * (ST.DOOR - .06)); solid(X1, ST.ROOM + .4, s > 0 ? ST.DOOR : -ST.DOOR - 1, s > 0 ? ST.DOOR + 1 : -ST.DOOR, 99); for (const x of [-28, -25]) { b.lathe(M.brass, [[.03, 0], [.1, .1], [.03, .2]], x, 2.1, s * (ST.DOOR - .15)); b.sphere(K.frost, .12, x, 2.42, s * (ST.DOOR - .15)); } }
  { const g = new THREE.CylinderGeometry(ST.DOOR - .02, ST.DOOR - .02, pl, 32, 1, true, 0, PI); g.rotateZ(PI / 2); const m = new THREE.Mesh(g, std(0x1d5b5c, .85, 0, { side: THREE.DoubleSide })); m.position.set(px, ST.SPRING, 0); if (new THREE.Box3().setFromObject(m).max.y < ST.SPRING + 1) m.rotation.x = PI; m.castShadow = true; m.material.shadowSide = THREE.DoubleSide; depot.add(m); for (const x of [-28.6, -26.5, -24.4]) b.add(new THREE.TorusGeometry(ST.DOOR - .04, .09, 8, 32, PI), K.gold, x, ST.SPRING, 0, 0, PI / 2); }
  matt(sign(depot, 4.6, .52, 'TO THE TURNTABLE', X1 - .2, 6.62, 0, -PI / 2));
  depot.add(trueScale(b.build(), SCALE));
})();

// ---------- the showroom ----------
// A still, round auction room. The front is open between -OPEN and OPEN; the rest is solid wall, and the ring is only make-believe behind it.
(() => {
  const BEAM = 9.38, b = new Builder(), { ROOM, HALF, CEIL, DOOR, SPRING, CX, IN, OUT, OPEN } = ST, D = .4, on = (a, r) => [CX + Math.cos(a) * r, Math.sin(a) * r];
  const w = new THREE.Shape(); w.moveTo(-HALF, 0); w.lineTo(HALF, 0); w.lineTo(HALF, CEIL); w.lineTo(-HALF, CEIL); w.closePath(); w.holes.push(archHole(new THREE.Path(), 0, DOOR, .001, SPRING)); b.add(new THREE.ExtrudeGeometry(w, { depth: D, bevelEnabled: false, curveSegments: 24 }), K.damask, ROOM, 0, 0, 0, PI / 2); moulding(b, DOOR, SPRING, .32, .24, ROOM + D, 0, PI / 2); jambs(b, DOOR, 0, SPRING, .32, .24, ROOM + D, 0, 1); for (const s of [-1, 1]) solid(ROOM, ROOM + D, s > 0 ? DOOR : -HALF, s > 0 ? HALF : -DOOR, 99);
  for (const s of [-1, 1]) {
    const A0 = OPEN, A1 = PI - .235, n = 16, da = (A1 - A0) / n, arc = (m, h, t, y, r) => { for (let i = 0; i < n; i++) { const a = s * (A0 + (i + .5) * da), [x, z] = on(a, r); b.box(m, t, h, r * da + .04, x, y, z, 0, -a); } };
    arc(K.damask, CEIL, .2, CEIL / 2, IN + .1); arc(K.oak, 1.3, .1, .65, IN - .03); arc(K.gold, .07, .16, 1.33, IN - .05);
    for (const i of [3, 7, 11]) { const a = s * (A0 + i * da), [x, z] = on(a, IN - .12), [lx, lz] = on(a, IN - .3); b.box(K.oak, .14, CEIL - 1.9, .5, x, CEIL / 2 + .4, z, 0, -a); b.lathe(M.brass, [[.04, 0], [.12, .12], [.04, .24]], lx, 2.9, lz); b.sphere(K.frost, .13, lx, 3.27, lz); }
    for (const a of [OPEN, PI * 45 / 180]) { const [x, z] = on(s * a, IN + .05); column(b, x, z, BEAM + .02, .42, K.marble, 0, -s * a); solid(x - .7, x + .7, z - .7, z + .7, 99); }
  }
  for (const s of [-1, 1]) { b.box(K.dark, .3, CEIL, 13.2, ROOM + .15, CEIL / 2, s * (HALF + 6.4)); b.box(K.dark, 42, CEIL, .3, -2.4, CEIL / 2, s * 28.85); } // outer walls, out of sight: they keep the evening sun off the ring
  { const s = new THREE.Shape(), h = new THREE.Path(); s.moveTo(-25.4, -29); s.lineTo(18.6, -29); s.lineTo(18.6, 29); s.lineTo(-25.4, 29); s.closePath(); h.absarc(CX, 0, 9.2, 0, TAU, true); s.holes.push(h); b.add(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 64 }), K.dark, 0, CEIL + .3, 0, PI / 2); } // the roof, open in the middle for the dome (salon.js)
  // one unbroken beam round the whole room, carried by the columns: gold bead, plain band, little blocks, cornice
  const ring = (m, pts) => b.lathe(m, pts.flatMap((p, i) => i && i < pts.length - 1 ? [p, p] : [p]), CX, 0, 0, 0, 0, 0, 144), Y = BEAM, F = IN - .45, O = IN + .6;
  ring(K.gold, [[F - .07, Y + .1], [F - .07, Y], [O, Y]]); ring(K.trim, [[O, Y], [O, CEIL], [F, CEIL], [F, Y + .1], [F - .07, Y + .1]]); ring(K.gold, [[F, Y + .5], [F - .06, Y + .5], [F - .06, Y + .44], [F, Y + .44]]);
  ring(K.trim, [[F - .22, CEIL - .14], [F - .22, CEIL - .3], [F, CEIL - .3]]); ring(K.gold, [[F - .42, CEIL], [F - .42, CEIL - .05], [F - .34, CEIL - .1], [F - .22, CEIL - .14]]);
  for (let i = 0; i < 132; i++) { const a = i / 132 * TAU, [x, z] = on(a, F - .07); b.box(K.trim, .16, .17, .22, x, CEIL - .39, z, 0, -a); }

  b.add(new THREE.TorusGeometry(IN + .1, .08, 8, 140), M.brass, CX, 0, 0, PI / 2);
  // gilt chairs for the bidders, and the auctioneer's desk
  for (const s of [-1, 1]) for (const x of [-20, -18.4]) for (let i = 0; i < 5; i++) { const z = s * (2.6 + i * 1.1); if (Math.hypot(x - CX, z) > IN - .9) continue; b.box(K.velvet, .46, .08, .46, x, .48, z); for (const q of [-.2, .2]) { for (const p of [-.2, .2]) b.cyl(K.gold, .018, .014, .45, x + q, .22, z + p, 'y', 6); b.cyl(K.gold, .016, .018, .55, x - .21, .76, z + q, 'y', 6); } b.add(new THREE.TorusGeometry(.17, .022, 6, 20), K.gold, x - .21, .86, z, 0, PI / 2); b.sphere(K.velvet, .15, x - .21, .86, z, .25, 1, 1); solid(x - .26, x + .26, z - .28, z + .28, .5); }
  { const x = -14, z = -7.6; b.box(K.oak, .7, 1.1, .9, x, .55, z); b.box(K.oak, .75, .06, 1.0, x - .02, 1.15, z, 0, 0, .18); b.box(K.gold, .02, .6, .6, x - .36, .58, z); b.cyl(K.oak, .05, .05, .13, x, 1.26, z, 'x', 14); b.rod(K.oak, .014, V3(x, 1.25, z), V3(x, 1.22, z + .28)); solid(x - .4, x + .4, z - .5, z + .5, 1.2); interact.push({ pos: V3(x, 1.2, z), r: 2.6, label: () => 'Bang the gavel', act() { for (const d of [0, .28, .7]) { Snd.tone(210, { type: 'triangle', vol: .3, r: .1, delay: d }); Snd.hiss({ f: 900, vol: .3, r: .05, delay: d }); } toast('Going once, going twice... not for sale'); } }); }
  showroom.add(trueScale(b.build(), SCALE));
})();

// ---------- sky and light ----------
{ const m = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, map: canvasTex(64, 1024, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * .5); for (const [p, k] of [[0, '#0b1433'], [.4, '#1b2a5c'], [.64, '#46457f'], [.8, '#93588a'], [.91, '#d9795f'], [1, '#f6a45a']]) q.addColorStop(p, k); c.fillStyle = q; c.fillRect(0, 0, w, h * .5 + 2); c.fillStyle = '#14131f'; c.fillRect(0, h * .505, w, h); }) })); m.material.color.setScalar(1.35); scene.add(m); }
const sun = new THREE.DirectionalLight(0xff9a58, 3.2); sun.position.set(-99, 24, 24); sun.target.position.set(-33, 0, 10); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -36, right: 30, top: 36, bottom: -14, near: 20, far: 150 }); sun.shadow.mapSize.setScalar(LITE ? LITE.shadow : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xaab0dc, 0x8a6248, 1.1); scene.add(hemi);
for (const [x, y, z, k, d] of [[ST.XC, 6.2, 2, 46, 22], [ST.XC, 6.2, 13, 46, 22], [ST.XC, 6.2, 24, 46, 22], [-26.5, 2.9, 0, 9, 9], [-16, 5, -6, 42, 18], [-16, 5, 6, 42, 18], [5, 6, 0, 60, 22]]) { const p = new THREE.PointLight(0xffb766, k, d, 1.6); p.position.set(x, y, z); scene.add(p); }
M.bulb.emissiveIntensity = 5.5; M.headlamp.emissiveIntensity = 2.2;
