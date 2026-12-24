// The scenery kit for the miniature tables: noise, trees, rocks, grass, houses and animals. Nothing here is placed or drawn until a table asks for it.
// ---- a little at a time: the tables are built while the visitor walks, so whatever is slow is a generator (function*) that yields between small pieces, and no frame has to wait for it ----
// paint a picture in steps (draw is a generator), then copy the finished sheet into a texture
function* paintSlowly(w, h, draw, repeat, srgb) { const c = document.createElement('canvas'); c.width = w; c.height = h; yield* draw(c.getContext('2d'), w, h); yield; const t = canvasTex(w, h, g => g.drawImage(c, 0, 0), repeat, srgb); c.width = c.height = 1; yield; return t; }
function* speckleSlowly(g, w, h, n, alpha) { for (; n > 0; n -= 1000) { speckle(g, w, h, Math.min(n, 1000), alpha); yield; } }
// the ground as a net of nx by nz squares, lifted to height(x, z). The same net as a PlaneGeometry laid flat
function* landGrid(W, D, nx, nz, height) {
  const n = (nx + 1) * (nz + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = new (n > 65535 ? Uint32Array : Uint16Array)(nx * nz * 6), g = new THREE.BufferGeometry(); let q = 0;
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { pos[k * 3] = i * (W / nx) - W / 2; pos[k * 3 + 2] = j * (D / nz) - D / 2; pos[k * 3 + 1] = height(pos[k * 3], pos[k * 3 + 2]); uv[k * 2] = i / nx; uv[k * 2 + 1] = 1 - j / nz; if (k % 200 === 199) yield; }
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const a = i + (nx + 1) * j, b = a + nx + 1; ix[q++] = a; ix[q++] = b; ix[q++] = a + 1; ix[q++] = b; ix[q++] = b + 1; ix[q++] = a + 1; } if (j % 40 === 39) yield; }
  for (const [k, a, size] of [['position', pos, 3], ['normal', new Float32Array(n * 3), 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, size)); g.setIndex(new THREE.BufferAttribute(ix, 1)); yield; return g;
}
// what computeVertexNormals() does, in steps, for a shape with an index
function* smoothNormals(g) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array; N.fill(0);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, x = P[c] - P[b], y = P[c + 1] - P[b + 1], z = P[c + 2] - P[b + 2], u = P[a] - P[b], v = P[a + 1] - P[b + 1], w = P[a + 2] - P[b + 2], nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u;
    for (const k of [a, b, c]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; } if (i % 24000 === 23997) yield;
  }
  for (let i = 0; i < N.length; i += 3) { const k = 1 / (Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1); N[i] *= k; N[i + 1] *= k; N[i + 2] *= k; if (i % 60000 === 59997) yield; } g.attributes.normal.needsUpdate = true; yield;
}

// ---- finer scenery: smooth noise, shapes that carry their own colours, and a few drawn textures ----
const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), w = smooth(0, 1, z - j); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), w); };
const fbm = (x, z) => vnoise(x, z) * .55 + vnoise(x * 2.1 + 7, z * 2.1 + 3) * .3 + vnoise(x * 4.3 + 1, z * 4.3 + 9) * .15;
// fuse([[geometry, paint(c, x, y, z, ny)], ...]) joins shapes into one and colours it point by point
function* fuse(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color(); let done = 0;
  for (const [g0, paint] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { if (++done % 300 === 0) yield; pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); paint(c, p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); col.push(c.r, c.g, c.b); } }
  const out = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) out.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); yield; return out;
}
// a fir in tiers of drooping boughs; snow says how far out along each bough the snow lies (.8 dusted, 1.15 laden, below 0 for none at all)
function* fir(snow, tiers = 5, seg = 14) {
  const parts = [[new THREE.CylinderGeometry(.004, .007, .06, 6).translate(0, .03, 0), c => c.set(0x3a2c22)]], white = new THREE.Color(0xa9b4c4);
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), r = lerp(.052, .016, t), h = lerp(.085, .055, t), y0 = lerp(.028, .14, t), g = new THREE.ConeGeometry(r, h, seg, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z) / r, a = Math.atan2(z, x), j = 1 + .2 * q * Math.sin(a * 4 + k * 2.3); p.setXYZ(i, x * j, p.getY(i) + y0 + h / 2 - q * q * .01 * (1.2 + Math.sin(a * 3 + k)), z * j); }
    g.computeVertexNormals(); parts.push([g, (c, x, y, z, ny) => { ny < -.6 ? c.set(0x13231c) : snow < 0 ? c.set(0x1d3527).lerp(new THREE.Color(0x56784a), smooth(.35, 1, Math.hypot(x, z) / r)) : c.set(0x27463a).lerp(white, 1 - smooth(snow - .4, snow, Math.hypot(x, z) / r)); }]);
  }
  return yield* fuse(parts);
}
// a bare winter tree: a trunk that forks twice
const limb = (a, e, r0, r1) => { const d = e.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l, 5, 1, true).translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); return g.translate(a.x, a.y, a.z); };
function* bareTree() {
  const parts = [], plain = c => c.set(0xffffff), grow = (a, dir, len, r, depth) => { const e = a.clone().addScaledVector(dir, len); parts.push([limb(a, e, r, r * .6), plain]); if (!depth) return; for (let i = 0; i < (depth > 1 ? 3 : 2); i++) grow(a.clone().lerp(e, .45 + rnd() * .55), dir.clone().add(V3(rnd() - .5, rnd() * .5, rnd() - .5).multiplyScalar(1.1)).normalize(), len * (.5 + rnd() * .2), r * .6, depth - 1); };
  grow(V3(), V3(0, 1, 0), .085, .0045, 2); yield; return yield* fuse(parts);
}
// a rough boulder with snow lying on whatever faces up
function* boulder() { const g = new THREE.IcosahedronGeometry(.03, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .75 + .5 * hash2(p.getX(i) * 91 + p.getY(i) * 37, p.getZ(i) * 53); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .7 + .012, p.getZ(i) * k); } g.computeVertexNormals(); return yield* fuse([[g, (c, x, y, z, ny) => c.set(ny > .45 ? 0xa9b4c4 : 0x5f5c5a)]]); }
function* snowGrain(g, w, h) { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = rnd() * w, y = rnd() * h, r = 1 + rnd() * 5, v = rnd() < .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${.05 + rnd() * .1})`; for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill(); } if (i % 60 === 59) yield; } }
const courses = (g, w, h) => { const rows = 8, rh = h / rows, bw = w / 4; g.fillStyle = '#4f4c48'; g.fillRect(0, 0, w, h); for (let j = 0; j < rows; j++) for (let i = -1; i < 4; i++) { const v = 112 + hash2((i + 4) % 4 + .5, j + .5) * 62 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect((i + (j % 2) * .5) * bw + 1.5, j * rh + 1.5, bw - 3, rh - 3); } };
const boards = up => (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { const t = i / 10 * w; g.fillStyle = 'rgba(0,0,0,.3)'; up ? g.fillRect(t, 0, 1.5, h) : g.fillRect(0, t, w, 1.5); g.fillStyle = 'rgba(0,0,0,.07)'; up ? g.fillRect(t + 1.5, 0, 3, h) : g.fillRect(0, t + 1.5, w, 3); } };
function* iceDraw(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, 0); for (const [t, c] of [[0, '#e3ebf0'], [.2, '#a9c3d0'], [.5, '#86a9bd'], [.8, '#a9c3d0'], [1, '#e3ebf0']]) gr.addColorStop(t, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(235,242,246,${.03 + rnd() * .06})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 30, 4 + rnd() * 16, rnd() * 3, 0, TAU); g.fill(); if (i % 100 === 99) yield; } // frost
  for (let i = 0; i < 40; i++) { let x = rnd() * w, y = rnd() * h; g.strokeStyle = `rgba(240,248,252,${.25 + rnd() * .3})`; g.lineWidth = .6 + rnd(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 50; y += (rnd() - .5) * 50; g.lineTo(x, y); } g.stroke(); } yield; // cracks
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(250,253,255,${.3 + rnd() * .3})`; g.lineWidth = .8; g.beginPath(); g.arc(w * (.3 + rnd() * .4), h * (.765 + rnd() * .16), 8 + rnd() * 40, rnd() * TAU, rnd() * TAU); g.stroke(); } // where the skaters have been
}

// plant a small finished model on the land
const plant = (b, height) => (k, x, z, r, dy = 0) => { const m = k.build(); m.position.set(x, height(x, z) + dy, z); m.rotation.y = r; m.updateMatrixWorld(true); m.children.forEach(e => b.addM(e.geometry, e.material, e.matrixWorld)); };
// a house: stone footing, boarded walls, a pitched roof (under snow, if given), a chimney, lit windows with frames and sills, a door with a step
const homeKit = (b, height, { snow, roofing, trim, door, dark }) => (x, z, r, w, d, h, wall, o = {}) => {
  const k = new Builder(), f = .008, rise = w * (o.pitch || .42), a = Math.atan2(rise, w / 2), L = Math.hypot(w / 2, rise) + .014, wy = f * 2 + h * .52, tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise); tri.closePath();
  const plate = (m, wd, ht, px, py, pz, ax, out) => ax ? k.box(m, .004, ht, wd, px + out, py, pz) : k.box(m, wd, ht, .004, px, py, pz + out);
  const win = (px, py, pz, ax, sd, ww = .016, wh = .022, m = M.bulb) => { plate(trim, ww + .007, wh + .007, px, py, pz, ax, sd * .0005); plate(m, ww, wh, px, py, pz, ax, sd * .0012); plate(trim, .0018, wh, px, py, pz, ax, sd * .0018); plate(trim, ww, .0018, px, py, pz, ax, sd * .0018); plate(snow || trim, ww + .01, .003, px, py - wh / 2 - .004, pz, ax, sd * .0025); };
  k.box(M.stone, w + .008, f * 2 + .04, d + .008, 0, f - .02, 0); /* the footing goes well down, for houses on a slope */ k.box(wall, w, h, d, 0, f * 2 + h / 2, 0); k.add(new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), wall, 0, f * 2 + h, -d / 2);
  for (const sd of [-1, 1]) { const top = f * 2 + h + rise, cx = sd * Math.cos(a) * L / 2, cy = top - Math.sin(a) * L / 2, nx = sd * Math.sin(a), ny = Math.cos(a); k.box(roofing, L, .006, d + .024, cx + nx * .003, cy + ny * .003, 0, 0, 0, -sd * a); if (snow) k.box(snow, L * .9, .012, d + .014, cx + nx * .011 - sd * Math.cos(a) * L * .03, cy + ny * .011 + Math.sin(a) * L * .03, 0, 0, 0, -sd * a); }
  k.cyl(snow || roofing, snow ? .008 : .004, snow ? .008 : .004, d + .014, 0, f * 2 + h + rise + .008, 0, 'z', 8);
  if (o.barn) { plate(trim, w * .5, h * .8, 0, f * 2 + h * .4, d / 2, 0, .0005); plate(wall, w * .5 - .01, h * .8 - .01, 0, f * 2 + h * .4, d / 2, 0, .0012); plate(trim, .002, h * .8, 0, f * 2 + h * .4, d / 2, 0, .0018); win(0, f * 2 + h + rise * .4, d / 2, 0, 1, .014, .014, dark); for (const sd of [-1, 1]) for (const t of [-.3, 0, .3]) win(sd * w / 2, wy, t * d, 1, sd, .012, .012, dark); }
  else if (o.church) { for (const sd of [-1, 1]) for (const t of [-.3, -.05, .2]) win(sd * w / 2, wy + .006, t * d, 1, sd, .011, .046); win(0, f * 2 + h + rise * .3, -d / 2, 0, -1, .014, .014); }
  else {
    k.box(M.brick, .018, rise + .04, .018, w * .18, f * 2 + h + rise * .5 + .012, d * .22); k.box(snow || M.stone, .022, .005, .022, w * .18, f * 2 + h + rise + .034, d * .22); k.box(dark, .011, .004, .011, w * .18, f * 2 + h + rise + .037, d * .22);
    for (const sd of [-1, 1]) for (const t of [-.27, .27]) win(sd * w / 2, wy, t * d, 1, sd); win(w * .2, wy, d / 2, 0, 1); win(0, f * 2 + h + rise * .38, d / 2, 0, 1, .012, .014); win(0, wy, -d / 2, 0, -1);
    plate(door, .017, h * .62, -w * .15, f * 2 + h * .31, d / 2, 0, .0012); plate(trim, .022, .003, -w * .15, f * 2 + h * .635, d / 2, 0, .0018); k.box(M.stone, .026, .006, .012, -w * .15, f * 2 - .003, d / 2 + .008);
  }
  plant(b, height)(k, x, z, r, -.006);
};
// a church: tall lit windows, a belfry, a spire with any snow clinging to its foot
const chapel = (b, height, home, { snow, roofing, trim, door, dark }) => (x, z, wall) => {
  const y = height(x, z) - .006, tz = z + .1; home(x, z, 0, .09, .16, .1, wall, { church: true, pitch: .6 });
  b.box(wall, .052, .2, .052, x, y + .1, tz); b.box(trim, .06, .006, .06, x, y + .2, tz); b.box(trim, .058, .004, .058, x, y + .13, tz); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.box(dark, dx ? .003 : .02, .034, dx ? .02 : .003, x + dx * .0262, y + .166, tz + dz * .0262);
  b.add(new THREE.ConeGeometry(.036, .16, 4).rotateY(PI / 4), roofing, x, y + .283, tz); b.add(new THREE.CylinderGeometry(.0258, .0375, .05, 4, 1, true).rotateY(PI / 4), snow || roofing, x, y + .228, tz); b.cyl(M.brass, .0015, .0015, .024, x, y + .372, tz, 'y', 6); b.box(M.brass, .012, .002, .002, x, y + .376, tz);
  b.box(door, .02, .04, .003, x, y + .036, tz + .0265); b.box(M.bulb, .012, .022, .003, x, y + .09, tz + .0265);
};
const railFence = (b, height, snow) => function* (pts) { for (let i = 1; i < pts.length; i++) { yield; const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .035); let prev = null; for (let j = 0; j <= n; j++) { const x = lerp(x0, x1, j / n), z = lerp(z0, z1, j / n), p = V3(x, height(x, z), z); b.box(M.cutwood, .004, .026, .004, x, p.y + .011, z); if (snow) b.box(snow, .006, .003, .006, x, p.y + .0255, z); if (prev) for (const hh of [.01, .019]) b.rod(M.cutwood, .0012, V3(prev.x, prev.y + hh, prev.z), V3(p.x, p.y + hh, p.z), 4); prev = p; if (j % 10 === 9) yield; } } };

// ---- high plains: weathered granite, wind-bent pines, sagebrush and bunch grass ----
const PINK = [0x7e675d, 0xb8a294, 0x6e7058], GREY = [0x5f5b55, 0x99938a, 0x5d673f], TAN = [0x6e5c4c, 0xb09c82, 0x75734f]; // rock: dark, light, lichen
const granite = (r, k, x = 0, y = 0, z = 0, [dk, lt, moss] = PINK, u = 22, t = 14) => { const g = new THREE.SphereGeometry(r, u, t), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r, e = p.getY(i) / r, c = p.getZ(i) / r, q = .7 + .5 * fbm(a * 1.5 + k * 3.7 + e, c * 1.5 + k + e * 1.3) + .16 * (fbm(a * 5 + k, c * 5 + e * 6) - .5); p.setXYZ(i, a * r * q * 1.15, e * r * q * .8, c * r * q); } g.computeVertexNormals(); return [g.rotateY(k * 1.7).translate(x, y, z), (col, X, Y, Z, ny) => { const n = fbm(X * 90 + k, Z * 90 + Y * 70), crack = smooth(.05, 0, Math.abs(fbm(X * 38 + k, Z * 30 + Y * 60) - .5)); col.set(dk).lerp(new THREE.Color(lt), smooth(.25, .75, n)).lerp(new THREE.Color(0x4a3c36), crack * .6).lerp(new THREE.Color(moss), ny > .5 && n > .55 ? .55 : 0).multiplyScalar(ny < -.2 ? .6 : 1); }]; };
function* tor(k, pal = PINK, u = 18, t = 12) { const list = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rnd(), q = .055 + rnd() * .035; list.push(granite(.03 + rnd() * .022, k + i, Math.cos(a) * q, .015, Math.sin(a) * q * .8, pal, u, t)); yield; } for (let i = 0; i < 3; i++) { yield; list.push(granite(.034 + rnd() * .012, k + i + 9, (rnd() - .5) * .07, .05 + i * .012, (rnd() - .5) * .05, pal, u, t)); } yield; list.push(granite(.027, k + 20, .004, .098, 0, pal, u, t)); yield; return list; } // boulders stacked the way the frost left them
function* bentPine(k = 0, y0 = 0) { const wood = c => c.set(0x5a4636), a = V3(0, y0 - .01, 0), m = V3(.012, y0 + .05, .004), e = V3(.034, y0 + .105, 0), parts = [[limb(a, m, .006, .0045), wood], [limb(m, e, .0045, .002), wood]]; for (const [x, y, z, r] of [[.03, .05, .012, .02], [.004, .068, -.012, .017], [.046, .076, -.006, .023], [.024, .09, .01, .02], [.052, .1, .004, .02], [.036, .117, -.002, .016]]) { const g = new THREE.SphereGeometry(r, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = .72 + .6 * hash2(p.getX(i) * 311 + k + p.getY(i) * 97, p.getZ(i) * 173); p.setXYZ(i, p.getX(i) * q * 1.25, p.getY(i) * q * .55, p.getZ(i) * q); } g.computeVertexNormals(); g.translate(x, y0 + y, z); parts.push([limb(m, V3(x, y0 + y, z), .002, .001), wood], [g, (c, X, Y, Z, ny) => c.set(ny > .2 ? 0x4a6140 : 0x26392a)]); } yield; return yield* fuse(parts); }
function* gravel(g, w, h) { g.fillStyle = '#e4e0d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rnd(), k = v < .45 ? 90 : v < .7 ? 150 : 255; g.fillStyle = `rgba(${k},${k * .95 | 0},${k * .86 | 0},${.12 + rnd() * .3})`; const q = .6 + rnd() * rnd() * 3; g.fillRect(rnd() * w, rnd() * h, q, q); if (i % 500 === 499) yield; } }

// ---- shared by every table ----
// sow n copies over the land: pick(x, z) says whether one may stand there, look() gives [scale, squash, colour, tumble]
const sow = (g, W, D, height) => function* (geo, mat, n, pick, look, cast = true) {
  yield; const list = []; for (let i = 0; i < n * 8 && list.length < n; i++) { if (i % 300 === 299) yield; const x = (rnd() - .5) * (W - .12), z = (rnd() - .5) * (D - .12); if (pick(x, z)) list.push([x, z]); }
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), te = new THREE.Euler(), c = new THREE.Color(); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  for (let i = 0; i < list.length; i++) { if (i % 300 === 0) yield; const [x, z] = list[i], [s, k, colour, tumble] = look(); tq.setFromEuler(te.set(tumble * rnd() * 3, rnd() * 6, tumble * rnd() * 3)); m.setMatrixAt(i, tm.compose(V3(x, height(x, z) - .004, z), tq, V3(s, s * k, s))); m.setColorAt(i, c.set(colour).multiplyScalar(.8 + rnd() * .35)); } yield; return m;
};
// a tuft of n flat blades, each seen from both sides and lit from above like the ground: spread is how far they lean out
const tuft = (n, h, r, spread, root, tip) => {
  const pos = [], nor = [], col = [], A = new THREE.Color(root), B = new THREE.Color(tip); for (let i = 0; i < n; i++) {
    const l = h * (.6 + rnd() * .55), a = rnd() * TAU, e = rnd() * spread, q = rnd() * TAU, x = (rnd() - .5) * h * .45, z = (rnd() - .5) * h * .45, u = Math.cos(q) * r, w = Math.sin(q) * r, L = [x - u, 0, z - w], R = [x + u, 0, z + w], T = [x + Math.sin(e) * Math.cos(a) * l, Math.cos(e) * l, z + Math.sin(e) * Math.sin(a) * l];
    pos.push(...L, ...R, ...T, ...R, ...L, ...T); for (let k = 0; k < 6; k++) { nor.push(Math.cos(a) * .3, .95, Math.sin(a) * .3); const c = k % 3 === 2 ? B : A; col.push(c.r, c.g, c.b); }
  }
  const out = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) out.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return out;
};
// Grit and pebbles underfoot. It has its own place in the random numbers, so a table comes out the same whichever is built first.
function* groundTex() { const kept = _seed; _seed = 1003960358; const t = { map: yield* paintSlowly(512, 512, gravel, [9, 5]), bumpMap: yield* paintSlowly(256, 256, snowGrain, [34, 18], false), bumpScale: 1.4 }; _seed = kept; return t; }
// loose stones between and beside the ties. at(s, q, out) gives a point s along the line and q to the side
function* stones(g, at, LEN, n, spread, colours, drop = .0065) { yield; const m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), std(0xffffff, 1, 0, { flatShading: true }), n), tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), te = new THREE.Euler(), c = new THREE.Color(), v = V3(); m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < n; i++) { if (i % 400 === 399) yield; at(rnd() * LEN, (rnd() * 2 - 1) * spread, v); v.y -= drop; const s = .0028 + rnd() * .0026; m.setMatrixAt(i, tm.compose(v, tq.setFromEuler(te.set(rnd() * 6, rnd() * 6, rnd() * 6)), V3(s, s * .8, s * 1.2))); m.setColorAt(i, c.set(colours[rnd() * colours.length | 0]).multiplyScalar(.75 + rnd() * .5)); } g.add(m); yield; return m; }
// a tree in leaf: every crown is a few soft clumps covered in loose sprays of leaves. White, so each tree can be given its own colour
function* leafTree(flakes = 28) {
  const pos = [], nor = [], col = [], hub = V3((rnd() - .5) * .012, .034, (rnd() - .5) * .012), bark = c => c.set(0xffffff), wood = [[limb(V3(0, -.008, 0), hub, .0048, .0032), bark]], put = (p, n, k) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(k, k, k); };
  for (let i = 0; i < 5; i++) {
    yield; const a = i * 1.6 + rnd(), q = i ? .019 + rnd() * .008 : 0, r = i ? .021 + rnd() * .006 : .026, o = V3(Math.cos(a) * q, i ? .048 + rnd() * .034 : .086, Math.sin(a) * q); wood.push([limb(hub, o, .0026, .001), bark]);
    const core = new THREE.IcosahedronGeometry(r * .82, 0), p = core.attributes.position; for (let j = 0; j < p.count; j++) { const n = V3(p.getX(j), p.getY(j), p.getZ(j)); put(n.clone().add(o), n.clone().normalize(), .5 + .25 * n.y / r); }
    for (let j = 0; j < flakes; j++) { const y = 1 - 2 * (j + .5) / flakes, t = j * 2.4 + i, u = V3(Math.cos(t) * Math.sqrt(1 - y * y), y, Math.sin(t) * Math.sqrt(1 - y * y)), m = o.clone().addScaledVector(u, r * (.85 + rnd() * .3)), f = u.clone().add(V3(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.9)).normalize(), e1 = V3(rnd() - .5, rnd() - .5, rnd() - .5).cross(f).normalize(), e2 = e1.clone().cross(f), s = r * (.27 + rnd() * .2), k = lerp(.62, 1.12, (y + 1) / 2) * (.85 + rnd() * .3), n = u.clone().add(V3(0, .5, 0)).normalize(), P = [0, 2.1, 4.2].map(w => m.clone().addScaledVector(e1, Math.cos(w) * s).addScaledVector(e2, Math.sin(w) * s)); for (const w of [0, 2, 1]) put(P[w], n, k); /* facing outward only: the back is never seen */ }
  }
  const crown = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) crown.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return { crown, wood: yield* fuse(wood) };
}
// cattle, antelope and horses, all as simple as the people
const animals = (b, height) => { const put = plant(b, height), white = std(0xe6ddcc, .9, 0); return {
  cow(x, z, r, coat, face, s, graze) { const k = new Builder(), h = .026 * (s < 1 ? 1.25 : 1); k.add(new THREE.CapsuleGeometry(.0105 * s, .03 * s, 3, 8).rotateX(PI / 2), coat, 0, h, 0); k.box(white, .012 * s, .006, .03 * s, 0, h - .008 * s, 0); for (const i of [-1, 1]) { for (const j of [-1, 1]) k.cyl(j > 0 ? face : coat, .0024 * s, .0016 * s, h, i * .006 * s, h / 2, j * .015 * s, 'y', 5); k.rod(s < 1 ? M.jet : white, .0009, V3(i * .003, (graze ? .012 : h + .017), .031 * s), V3(i * .008, (graze ? .015 : h + .026), .031 * s), 4); } const top = V3(0, graze ? .012 : h + .013, .031 * s); k.rod(coat, .0055 * s, V3(0, h + .002, .018 * s), top, 7); k.box(face, .0085 * s, .009 * s, .015 * s, 0, top.y, top.z + .005 * s, graze ? 1 : .25); k.rod(face, .0009, V3(0, h + .006, -.026 * s), V3(0, h - .014, -.029 * s), 4); put(k, x, z, r, .003); },
  horse(x, z, r, coat, mane = M.jet) { const k = new Builder(); k.add(new THREE.CapsuleGeometry(.0095, .027, 3, 9).rotateX(PI / 2), coat, 0, .037, 0); k.rod(coat, .0052, V3(0, .039, .016), V3(0, .056, .027), 7); k.box(coat, .0066, .0078, .019, 0, .057, .034, .55); k.box(mane, .0022, .02, .008, 0, .052, .0185, .55); k.rod(mane, .0019, V3(0, .042, -.022), V3(0, .018, -.028), 5); for (const i of [-1, 1]) { k.add(new THREE.ConeGeometry(.0014, .005, 4), coat, i * .0024, .064, .028); for (const j of [-1, 1]) { k.cyl(coat, .0029, .0018, .03, i * .0056, .017, j * .0165, 'y', 6); k.cyl(mane, .0022, .0026, .004, i * .0056, .002, j * .0165, 'y', 6); } } put(k, x, z, r, .002); },
}; };
// two pale ruts along z = road(x)
function* ruts(b, ribbon, height, road, mat, gap = .016) { for (const q of [-gap, gap]) { yield; b.add(ribbon(240, t => { const x = lerp(3.5, -3.5, t), z = road(x) + q; return [[x, height(x, z - .004) + .0035, z - .004], [x, height(x, z + .004) + .0035, z + .004]]; }), mat); } yield; }
const lettering = (text, ink = '#1c1a18', paper = '#efe6cf') => std(0xffffff, .7, 0, { map: canvasTex(512, 128, (c, w, h) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = 'center'; c.textBaseline = 'middle'; const [a, e] = text.split('|'); c.font = `bold ${e ? 58 : 74}px Georgia, serif`; c.fillText(a, w / 2, e ? 48 : 68, w - 50); if (e) { c.font = '28px Georgia, serif'; c.fillText(e, w / 2, 96, w - 50); } }, [1, 1]) });
