// Tunnels for the miniatures: a rounded hill at each end of the table, a cutting that leads into it, and a stone arch set in the slope.
// ax: distance from the middle of the table, dz: distance in front of the track, PX: where the tunnel mouth is
const tunnelHill = (ax, dz, peak) => { const a = (3.6 - ax) / 1.7, b = dz / (dz > 0 ? 1 : 1.25), q = 1 - a * a - b * b; return q > 0 ? peak * q * q * (1 + .1 * Math.sin(ax * 8 + dz * 6) + .06 * Math.sin(dz * 15 - ax * 5)) : 0; };
const withTunnel = (h, ax, dz, d, PX, peak) => h + tunnelHill(ax, dz, peak) * lerp(smooth(.13, .32, d), 1, smooth(PX, PX + .03, ax));
// w: half the width of the opening, y: height where the arch starts, t: thickness of the stone
function* tunnelMouth(g, b, stone, s, PX, ty, z, w, y, t, loose = 16) {
  yield; const hole = (p, k) => { p.moveTo(-k, -.02); p.lineTo(k, -.02); p.lineTo(k, y); p.absarc(0, y, k, 0, PI, false); p.closePath(); return p; }, o = w + t, m = new THREE.Shape(); m.moveTo(-o, -.05); m.lineTo(o, -.05); m.lineTo(o, y); m.absarc(0, y, o, 0, PI, false); m.closePath(); m.holes.push(hole(new THREE.Path(), w));
  b.add(new THREE.ExtrudeGeometry(m, { depth: .05, bevelEnabled: false, curveSegments: 20 }), stone, s > 0 ? PX - .04 : -PX - .01, ty, z, 0, PI / 2); b.box(stone, .062, t + .025, .045, s * (PX - .016), ty + y + w + t / 2, z);
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(hole(new THREE.Shape(), w + .012), 20), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.DoubleSide })); dark.position.set(s * (PX - .012), ty, z); dark.rotation.y = PI / 2; g.add(dark);
  yield; for (let i = 0; i < loose; i++) { const q = i % 2 ? 1 : -1, r = .018 + rnd() * .035; b.add(new THREE.DodecahedronGeometry(r, 0), stone, s * (PX - .02 - rnd() * .3), ty + r * .3 + rnd() * .03, z + q * (o + .01 + rnd() * .1), rnd() * 6, rnd() * 6); } yield; // loose rock beside the cutting
}
