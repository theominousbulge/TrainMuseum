// Parts shared by every engine. Engines point toward +z with rails at y = RAIL.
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
