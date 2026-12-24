// Tools for the full-size engines: gloss paint, polished metal, bevelled parts, cast wheels and the sign painter.
// Scrollwork and lettering are painted in two layers, colour and metal, so the gold leaf catches the light like metal and the paint round it does not.

// A box with softened edges, so that every edge catches a line of light.
const rboxG = (w, h, d, r = .012) => { r = Math.min(r, w * .3, h * .3, d * .3); const x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape(); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2 }).translate(0, 0, r - d / 2); };
// A builder whose plain boxes and drums get those edges by themselves.
class Fine extends Builder {
  box(mat, w, h, d, x, y, z, rx, ry, rz) { return this.add(Math.min(w, h, d) < .012 ? new THREE.BoxGeometry(w, h, d) : rboxG(w, h, d, Math.min(w, h, d) > .2 ? .02 : .01), mat, x, y, z, rx, ry, rz); }
  cyl(mat, r1, r2, len, x, y, z, axis = 'y', seg = 28, open = false) {
    const c = Math.min(.014, r1 * .2, r2 * .2, len * .25), h = len / 2; if (open || seg < 14 || c < .002) return super.cyl(mat, r1, r2, len, x, y, z, axis, seg, open);
    const p = [[0, -h], [r2 - c, -h], [r2 - c, -h], [r2, c - h], [r2, c - h], [r1, h - c], [r1, h - c], [r1 - c, h], [r1 - c, h], [0, h]]; return this.lathe(mat, p, x, y, z, ...(axis === 'z' ? [PI / 2, 0, 0] : axis === 'x' ? [0, 0, -PI / 2] : [0, 0, 0]), seg);
  }
}
// Runs f without disturbing the shared random numbers, then draws as many as the older model did, so that nothing built afterwards changes.
const undisturbed = (n, f) => { const kept = _seed, r = f(); _seed = kept; for (let i = 0; i < n; i++) rnd(); return r; };

// g: the group painted panels hang on. b: the builder that parts go into unless told otherwise.
function workshop(g, b) {
  const coat = (color, amount = .3, extra) => age(new THREE.MeshPhysicalMaterial({ color, roughness: .42, metalness: 0, specularIntensity: .22, clearcoat: .8, clearcoatRoughness: .07, roughnessMap: smudge, ...extra }), { amount, rust: .05, tint: 0xa89c8c, dent: .012 });
  const metal = (color, rough, m, amount = .35, extra) => age(std(color, rough, m, { roughnessMap: smudge, ...extra }), { amount, rust: .06, tint: 0x8a7458, dent: .014 });

  // ---------- shapes ----------
  const rbox = (m, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, r, to = b) => to.add(rboxG(w, h, d, r), m, x, y, z, rx, ry, rz);
  const torus = (m, R, r, x, y, z, rx = 0, ry = 0, arc = TAU, rz = 0, to = b) => to.add(new THREE.TorusGeometry(R, r, 10, 64, arc), m, x, y, z, rx, ry, rz);
  const pipe = (m, r, pts, n = 40, to = b) => to.add(tube(pts, r, n), m);
  const nutG = new THREE.CylinderGeometry(.017, .017, .02, 6), rivG = new THREE.SphereGeometry(.0125, 7, 4);
  const nut = (m, x, y, z, axis = 'x', k = 1) => b.add(nutG, m, x, y, z, axis === 'z' ? PI / 2 : 0, 0, axis === 'x' ? PI / 2 : 0, V3(k, k, k)), rivet = (m, x, y, z, k = 1) => b.add(rivG, m, x, y, z, 0, 0, 0, V3(k, k, k));
  // a flat plate drawn looking at the engine's side: shape coordinates are (z, y)
  const plate = (m, s, t, x, to = b) => to.add(new THREE.ExtrudeGeometry(s, { depth: t - .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1, curveSegments: 20 }).translate(0, 0, -t / 2 + .004).rotateY(-PI / 2), m, x, 0, 0);
  const poly = (...p) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const ticket = (w, h, r, P = THREE.Shape) => { const s = new P(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x, -y, r, PI, PI / 2, true); s.lineTo(x, y - r); s.absarc(x, y, r, -PI / 2, -PI, true); s.lineTo(-x + r, y); s.absarc(-x, y, r, 0, -PI / 2, true); s.lineTo(-x, -y + r); s.absarc(-x, -y, r, PI / 2, 0, true); return s; };
  const stadium = (w, h, P = THREE.Shape) => { const s = new P(), r = h / 2, x = w / 2 - r; s.moveTo(-x, -r); s.lineTo(x, -r); s.absarc(x, 0, r, -PI / 2, PI / 2, false); s.lineTo(-x, r); s.absarc(-x, 0, r, PI / 2, PI * 1.5, false); return s; };
  const oval = (w, h, P = THREE.Shape) => { const s = new P(); s.absellipse(0, 0, w / 2, h / 2, 0, TAU, false); return s; };
  // a half-round moulding bent along the edge of a shape
  const mould = (s, r, n = 160) => { const p = s.getSpacedPoints(n).map(q => V3(q.x, q.y, 0)); if (p[0].distanceTo(p[p.length - 1]) < 1e-4) p.pop(); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true, 'catmullrom', .3), n * 2, r, 8, true); };
  const star = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i / 10 * TAU, q = i % 2 ? r * .42 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelSize: .003, bevelThickness: .004, bevelSegments: 1 }); };
  // wheels are turned on a lathe lying across the engine; s is the side the outer face looks to
  const turned = (to, m, pts, s, x = 0, seg = 72) => to.lathe(m, pts, x, 0, 0, 0, 0, -s * PI / 2, seg);

  // ---------- the sign painter ----------
  // draw(c, p) works in centimetres from the top left. It runs twice: once with colours, once with p holding "is this metal" values.
  const INK = { white: '#e9e4d2', silver: '#b9bdbd', cream: '#cdb98a', gold: '#d89a34', hi: '#ffe39a', lo: '#7c3c0a', ink: '#1c0b05', blue: '#03205e', deep: '#021440', red: '#7c080d', dark: '#560609', black: '#0c0c10' }, METAL = Object.fromEntries(Object.keys(INK).map(k => [k, ['gold', 'hi', 'lo'].includes(k) ? 'rgb(0,84,205)' : 'rgb(0,96,0)']));
  function* art(w, h, px, draw, extra) { const mk = p => canvasTex(Math.round(w * px), Math.round(h * px), c => { c.scale(px / 100, px / 100); draw(c, p, w * 100, h * 100); }, null, p === INK); yield; const mask = mk(METAL); yield; const ink = mk(INK); yield; return age(new THREE.MeshPhysicalMaterial({ map: ink, metalnessMap: mask, roughnessMap: mask, roughness: 1, metalness: 1, specularIntensity: .22, clearcoat: .7, clearcoatRoughness: .07, ...extra }), { amount: .12, rust: .02, tint: 0xa89c8c, dent: .012 }); }
  const leaf = (c, x, y, l, a, w, e, f = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f); l += e * 1.2; w += e; c.beginPath(); c.moveTo(-e, -e * .5); c.bezierCurveTo(l * .15, -w * 1.1, l * .55, -w * 1.25, l * .72, -w * .55); c.quadraticCurveTo(l * .95, -w * .5, l, w * .55); c.quadraticCurveTo(l * .82, w * .05, l * .66, w * .12); c.quadraticCurveTo(l * .62, w * .62, l * .7, w * .95); c.quadraticCurveTo(l * .45, w * .75, l * .4, w * .3); c.quadraticCurveTo(l * .2, w * .75, -e, e * .5); c.fill(); c.restore(); };
  const frond = (c, x, y, r, a, dir, turns, w, e, n) => { // a scroll of tapering stem, curling in on itself, with n leaves along the outside
    for (let i = 0; i <= 110; i++) { const k = i / 110, q = a + dir * turns * TAU * k, R = r * Math.pow(1 - k * .9, .9); c.beginPath(); c.arc(x + Math.cos(q) * R, y + Math.sin(q) * R, Math.max(.05, w * (1 - k * .62) * Math.min(1, .35 + k * 5) + e), 0, TAU); c.fill(); }
    const q = a + dir * turns * TAU, R = r * .11; c.beginPath(); c.arc(x + Math.cos(q) * R, y + Math.sin(q) * R, Math.max(.05, w * .95 + e), 0, TAU); c.fill();
    for (let i = 0; i < n; i++) { const k = .02 + i / n * .5 / turns, q = a + dir * turns * TAU * k, R = r * Math.pow(1 - k * .9, .9); leaf(c, x + Math.cos(q) * R, y + Math.sin(q) * R, r * (.92 - i * .09), q + dir * .75, r * .27, e, dir); } };
  // the same ornament four times over: a dark edge, brown leaf, gold leaf, then a highlight
  const gild = (c, p, draw) => { for (const [k, dx, dy, grow] of [['ink', .3, .35, .5], ['lo', .14, .18, .16], ['gold', -.04, -.05, -.12], ['hi', -.2, -.26, -.62]]) { c.save(); c.translate(dx, dy); c.fillStyle = p[k]; draw(grow); c.restore(); } };
  const scrolls = (c, p, x, y, k, fx, fy) => { c.save(); c.translate(x, y); c.scale(k * fx, k * fy); gild(c, p, e => { frond(c, 12, 10, 8.5, PI * 1.15, -1, 1.35, 1.5, e, 4); frond(c, 28, 8, 6, PI, 1, 1.3, 1.15, e, 4); frond(c, 9, 27, 7, -PI * .45, 1, 1.4, 1.3, e, 4); frond(c, 21, 24, 4.6, PI * 1.1, 1, 1.3, .95, e, 3); frond(c, 11, 40, 4.8, -PI * .6, -1, 1.25, 1, e, 4); leaf(c, 33, 5, 9, -.15, 2.6, e); leaf(c, 6, 41, 10, 1.75, 2.6, e); leaf(c, 16, 33, 8, .7, 2.2, e); for (const [a, b, q] of [[18, 17, .9], [4, 18, .8], [21, 4, .8], [15, 45, .7], [36, 11, .65]]) { c.beginPath(); c.arc(a, b, Math.max(.05, q + e), 0, TAU); c.fill(); } }); c.restore(); };
  const letters = (c, p, t, x, y, size, gap = 0, edge = 1) => { c.font = `bold ${size}px Rockwell, Clarendon, Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if ('letterSpacing' in c) c.letterSpacing = gap + 'px'; c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = p.ink; c.lineWidth = size * .09 * edge; c.fillText(t, x + size * .045, y + size * .05); c.strokeText(t, x + size * .02, y + size * .02); c.fillStyle = p.gold; c.fillText(t, x, y); if ('letterSpacing' in c) c.letterSpacing = '0px'; };
  const line = (c, col, w, path) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); path(); c.stroke(); };
  const nook = (c, x, y, w, h, r) => { c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w, y, r, PI, PI / 2, true); c.lineTo(x + w, y + h - r); c.arc(x + w, y + h, r, -PI / 2, PI, true); c.lineTo(x + r, y + h); c.arc(x, y + h, r, 0, -PI / 2, true); c.lineTo(x, y + r); c.arc(x, y, r, PI / 2, 0, true); c.closePath(); };
  const hang = (mat, w, h, x, y, z, ry, rx = 0, geo) => { const m = new THREE.Mesh(geo || new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = true; g.add(m); return m; };
  const flat = (s, w, h, cx = 0, cy = 0) => { const q = new THREE.ShapeGeometry(s, 32), u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) - cx) / w + .5, (p.getY(i) - cy) / h + .5); return q; };

  // ---------- wheels ----------
  // A tyre with its flange, and a cast wheel: n tapering spokes, a balance weight, a crank and painted lines. s is the side the outer face looks to.
  const tire = (to, m, r, w, s) => turned(to, m, [[r * .92, -w / 2], [r + .03, -w / 2], [r + .034, -w / 2 + .012], [r + .028, -w / 2 + .03], [r + .004, -w / 2 + .042], [r, w / 2 - .01], [r - .01, w / 2], [r * .95, w / 2 + .001], [r * .94, w / 2 - .02]], s);
  const cast = (s, { r, n, paint, tyre, steel, trim, crank = 0, weight = 0, hub = .15, fat = 1, x = .76, pin = .4 }) => {
    const w = new Builder(), at = (R, d, t = .0032) => trim && w.add(new THREE.TorusGeometry(R, t, 5, 72), trim, s * d, 0, 0, 0, PI / 2); tire(w, tyre, r, .14, s);
    turned(w, paint, [[r * .81, -.05], [r * .81, .035], [r * .825, .052], [r * .9, .056], [r * .945, .064], [r * .958, .066], [r * .962, .04], [r * .93, -.06], [r * .81, -.05]], s); turned(w, paint, [[hub, -.07], [hub, .06], [hub * .9, .085], [hub * .76, .09], [hub * .6, .09], [hub * .54, .1], [0, .1]], s); at(r * .87, .0555); at(hub * .82, .0885);
    const arm = new THREE.LatheGeometry([[.05, hub * .7], [.037, hub * 1.3], [.029, r * .45], [.027, r * .62], [.034, r * .74], [.056, r * .83]].map(([a, c]) => new THREE.Vector2(a * fat, c)), 12).scale(.95, 1, 1.12); for (let i = 0; i < n; i++) w.add(arm, paint, 0, 0, 0, (i + .5) / n * TAU);
    if (weight) { const k = new THREE.Shape(); k.absarc(0, 0, r * .83, -PI / 2 - weight, -PI / 2 + weight, false); k.closePath(); w.add(new THREE.ExtrudeGeometry(k, { depth: .08, bevelEnabled: true, bevelSize: .01, bevelThickness: .012, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -.03).rotateY(s * PI / 2), paint); }
    if (crank) { w.add(rboxG(.1, crank, .19, .02), paint, s * .02, crank / 2, 0); w.cyl(paint, .1, .1, .1, s * .04, crank, 0, 'x', 32); w.cyl(steel, .05, .05, pin, s * (pin / 2 - .02), crank, 0, 'x', 28); }
    const m = w.build(); m.position.x = s * x; m.userData.r = r; return m; };
  return { coat, metal, rboxG, rbox, torus, pipe, nut, rivet, plate, poly, ticket, stadium, oval, mould, star, turned, art, scrolls, letters, line, nook, hang, flat, tire, cast };
}
