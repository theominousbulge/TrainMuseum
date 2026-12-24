// The show around the show, in the auction room and the passage to it: a dome of stars that turns with the floor, a chandelier with a train on it,
// woven carpets, chasing lamps, searchlights, a timeline round the wall, and the instruments on the control desk.
// Uses its own dice instead of rnd(), so nothing built after it is reshuffled. No lamp here casts a shadow, and no real light is added.
const salon = (() => {
  let seed = 4711; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const { CX, IN, OPEN, CEIL, ROOM, X1, SPRING, DOOR } = ST, deg = PI / 180, on = (a, q) => [CX + Math.cos(a) * q, Math.sin(a) * q];
  const all = new THREE.Group(), GOLD = '#d9a94a', air = o => { o.traverse(m => m.layers.set(1)); return o; }; showroom.add(all); // air(): left out of the floor reflection

  // ---------- the dome ----------
  // A painted night sky with railway constellations. It hangs above the cornice and turns, while the gold ribs in front of it stand still.
  const DR = 8.98, DH = 4.4, SR = (DR * DR + DH * DH) / (2 * DH), SY = CEIL + DH - SR, sky = new THREE.Group(); sky.position.set(CX, 0, 0); all.add(sky);
  const FIG = { // name, lines, and rings; drawn upright in a box about 200 wide, y downward
    'THE LOCOMOTIVE': [[[-95, 40], [-95, -45], [-40, -45], [-40, -15], [55, -15], [55, -55], [75, -55], [75, -15], [92, 5], [92, 40], [-95, 40]], [[92, 40], [112, 62]], [[10, -15], [10, -32], [26, -32], [26, -15]]].concat([[-62, 58, 24], [-8, 58, 24], [46, 58, 24], [86, 66, 14]]),
    'THE LANTERN': [[[-40, 70], [40, 70], [40, 52], [-40, 52], [-40, 70]], [[-30, 52], [-40, 10], [-24, -30], [24, -30], [40, 10], [30, 52]], [[-24, -30], [0, -52], [24, -30]], [[-34, -30], [-44, -70], [0, -96], [44, -70], [34, -30]], [0, 14, 15]],
    'THE WHEEL': [[0, 0, 80], [0, 0, 18], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * TAU + .2; return [[Math.cos(a) * 18, Math.sin(a) * 18], [Math.cos(a) * 80, Math.sin(a) * 80]]; })],
    'THE BELL': [[[-62, 52], [-44, 30], [-36, -24], [-18, -52], [18, -52], [36, -24], [44, 30], [62, 52], [-62, 52]], [[-70, -30], [-70, -66], [70, -66], [70, -30]], [0, 66, 12]],
    'THE SIGNAL': [[[0, 92], [0, -92]], [[0, -78], [82, -98], [86, -74], [0, -54], [0, -78]], [[0, -10], [80, -10], [80, 14], [0, 14], [0, -10]], [[-22, 92], [22, 92]], [-16, -62, 11], [-16, 2, 11]],
    'HAMMER AND SPIKE': [[[-70, 78], [48, -58]], [[22, -84], [76, -36], [58, -16], [4, -64], [22, -84]], [[52, 82], [-34, -22]], [[-52, -14], [-22, -38]]],
    'THE WATCH': [[0, 14, 68], [0, 14, 56], [[0, 14], [0, -24]], [[0, 14], [30, 26]], [[-10, -54], [-10, -70], [10, -70], [10, -54]], [0, -84, 14]],
  };
  const bright = []; // the stars that mark the figures, kept for the twinkling ones: x and z on the dome, size
  const mural = canvasTex(2048, 2048, (g, w) => {
    const c = w / 2, q = g.createRadialGradient(c, c, 0, c, c, c); for (const [p, k] of [[0, '#071233'], [.45, '#0d2250'], [.72, '#1d3568'], [.88, '#4d4478'], [.96, '#a85f5c'], [1, '#e09a58']]) q.addColorStop(p, k); g.fillStyle = q; g.fillRect(0, 0, w, w); g.translate(c, c);
    for (let i = 0; i < 900; i++) { const t = (r() - .5) * 2, x = t * c * .95, y = Math.sin(t * 2.4) * c * .28 + (r() + r() + r() - 1.5) * c * .3, s = 20 + r() * 80, f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, `rgba(${150 + r() * 60 | 0},${160 + r() * 40 | 0},225,.045)`); f.addColorStop(1, 'rgba(150,170,230,0)'); g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2); } // the Milky Way
    for (let i = 0; i < 2600; i++) { const a = r() * TAU, d = Math.sqrt(r()) * c * .95, s = .5 + r() * r() * 1.8; g.fillStyle = `rgba(255,${232 + r() * 23 | 0},${205 + r() * 50 | 0},${.25 + r() * .6})`; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(217,169,74,.3)'; g.lineWidth = 2; for (const d of [.34, .9]) { g.beginPath(); g.arc(0, 0, c * d, 0, TAU); g.stroke(); } for (let i = 0; i < 72; i++) { g.save(); g.rotate(i / 72 * TAU); g.fillStyle = 'rgba(217,169,74,.5)'; g.fillRect(c * .9, -1.5, i % 6 ? 12 : 26, 3); g.restore(); }
    Object.entries(FIG).forEach(([name, parts], i, list) => { // each stands with its feet toward the rim, so it is upright when you look out and up
      const a = i / list.length * TAU, R = c * .63, k = 1.55; g.save(); g.rotate(a); g.translate(0, R); g.scale(k, k); g.lineJoin = g.lineCap = 'round';
      const star = (x, y, s) => { const X = x * k, Y = y * k + R; bright.push([(X * Math.cos(a) - Y * Math.sin(a)) / c, (X * Math.sin(a) + Y * Math.cos(a)) / c, s]); };
      for (const [wide, col] of [[7, 'rgba(255,196,96,.13)'], [1.7, '#e8bc62']]) { g.strokeStyle = col; g.lineWidth = wide; for (const p of parts) { g.beginPath(); if (typeof p[0] === 'number') g.arc(p[0], p[1], p[2], 0, TAU); else p.forEach((v, j) => j ? g.lineTo(...v) : g.moveTo(...v)); g.stroke(); } }
      for (const p of parts) if (typeof p[0] === 'number') star(p[0], p[1] - p[2], .8); else for (const v of p) star(v[0], v[1], .75 + r() * .5);
      g.fillStyle = '#e8bc62'; g.textAlign = 'center'; g.font = `italic 15px ${SERIF}`; g.fillText(name.split('').join('\u200a'), 0, 116); g.restore();
    });
  });
  { // the picture is laid on flat from below, so it reads the right way round to someone looking up
    const g = new THREE.SphereGeometry(SR, 72, 20, 0, TAU, 0, Math.asin(DR / SR)), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / DR / 2, .5 + p.getZ(i) / DR / 2);
    mural.wrapS = mural.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: mural, side: THREE.BackSide })); m.material.shadowSide = THREE.DoubleSide; m.position.y = SY; m.castShadow = true; sky.add(m); sky.userData.paint = m.material;
  }
  const points = (n, fill, vert, frag, extra) => {
    const at = new Float32Array(n * 3), k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const v = fill(i); at.set(v.slice(0, 3), i * 3); k.set(v.slice(3), i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 2));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, glow: { value: 1 }, h: pMat.uniforms.h, ...extra }, vertexShader: `attribute vec2 k; uniform float T, glow, h; varying float a; void main(){ vec3 p=position; ${vert} }`, fragmentShader: `varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; ${frag} }` })); m.frustumCulled = false; m.layers.set(1); return m;
  };
  const lift = d => SY + Math.sqrt(SR * SR - d * d) - .05, COUNT = 330 + bright.length;
  const stars = points(COUNT, i => { let x, z, s; if (i < bright.length) [x, z, s] = [bright[i][0] * DR, -bright[i][1] * DR, bright[i][2] * .16]; else { const a = r() * TAU, d = Math.sqrt(r()) * DR * .93; x = Math.cos(a) * d; z = Math.sin(a) * d; s = .05 + r() * r() * .12; } return [x, lift(Math.hypot(x, z)), z, s, r() * TAU]; },
    'vec4 m=modelViewMatrix*vec4(p,1.); a=(.55+.45*sin(T*(.7+fract(k.y*7.)*2.2)+k.y))*glow; gl_PointSize=k.x*h/-m.z; gl_Position=projectionMatrix*m;',
    'float s=exp(-d*d*9.)*2.2+max(0.,1.-abs(gl_PointCoord.x-.5)*26.)*max(0.,1.-d)*.6+max(0.,1.-abs(gl_PointCoord.y-.5)*26.)*max(0.,1.-d)*.6; gl_FragColor=vec4(vec3(1.,.86,.62)*s*a*(1.-smoothstep(.8,1.,d)),1.);'); sky.add(stars);
  const dust = points(170, () => { const a = r() * TAU, d = Math.sqrt(r()) * 9; return [CX + Math.cos(a) * d, r() * 8.5, Math.sin(a) * d, .008 + r() * .014, r() * 50]; },
    'p.y=mod(p.y+T*.035*(1.+fract(k.y)),8.5)+.3; p.x+=sin(T*.13+k.y)*.6; p.z+=cos(T*.11+k.y*1.7)*.6; vec4 m=modelViewMatrix*vec4(p,1.); a=(.4+.6*pow(.5+.5*sin(T*.9+k.y*3.),3.))*glow*smoothstep(.5,1.6,-m.z); gl_PointSize=max(1.5,k.x*h/-m.z); gl_Position=projectionMatrix*m;',
    'gl_FragColor=vec4(vec3(1.,.72,.36)*(1.-smoothstep(.2,1.,d))*a*.5,1.);'); all.add(dust);

  const b = new Builder();
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, pts = []; for (let j = 0; j <= 10; j++) { const d = lerp(DR - .05, .75, j / 10); pts.push([CX + Math.cos(a) * d, SY + Math.sqrt(SR * SR - d * d) - .09, Math.sin(a) * d]); } b.add(tube(pts, .045, 20), K.gold); b.sphere(K.gold, .13, ...pts[0]); }
  b.add(new THREE.TorusGeometry(DR - .02, .11, 8, 120), K.gold, CX, CEIL + .03, 0, PI / 2); { const y = CEIL + DH; b.lathe(K.gold, [[0, -.5], [.12, -.42], [.2, -.3], [.55, -.2], [.8, -.12], [.9, -.02], [.9, .05]], CX, y - .02, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.sphere(K.gold, .16, CX + Math.cos(a) * .72, y - .2, Math.sin(a) * .72, 1.4, .5, 1.4); } }

  // ---------- the chandelier, and the little train that never stops ----------
  const LAMP = std(0xfff0d0, .5, 0, { emissive: 0xffbe6a, emissiveIntensity: 1.6 }), WINDOW = std(0xffe2a0, .5, 0, { emissive: 0xffb050, emissiveIntensity: 2.2 }), CY = 9.7, CR = 2.3, B = POLISH.brass;
  b.cyl(B, .05, .05, CEIL + DH - CY - .3, CX, (CEIL + DH + CY) / 2 - .2, 0, 'y', 12); b.lathe(B, [[0, -.62], [.07, -.55], [.12, -.45], [.08, -.36], [.3, -.2], [.42, 0], [.3, .16], [.12, .3], [.18, .42], [.06, .55]], CX, CY - .1, 0); b.lathe(B, [[.05, -.12], [.34, 0], [.3, .08], [.05, .16]], CX, CY + 2.1, 0);
  for (const q of [CR - .085, CR + .085]) b.add(new THREE.TorusGeometry(q, .018, 6, 96), B, CX, CY, 0, PI / 2); b.add(new THREE.TorusGeometry(CR, .05, 8, 96), B, CX, CY - .1, 0, PI / 2);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, [x, z] = on(a, CR); b.box(K.oak, .3, .022, .06, x, CY - .03, z, 0, -a); }
  const drops = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, C = Math.cos(a), S = Math.sin(a), at = (d, y) => [CX + C * d, y, S * d]; if (i % 2 === 0) { b.add(tube([at(.35, CY - .12), at(.9, CY - .42), at(1.6, CY - .36), at(CR, CY - .12)], .026, 18), B); b.add(tube([at(.3, CY + 2.08), at(.7, CY + 1.5), at(1.5, CY + .7), at(CR, CY + .02)], .012, 14), B); }
    b.add(tube([at(CR, CY - .1), at(CR + .22, CY - .22), at(CR + .38, CY - .1), at(CR + .4, CY + .05)], .02, 10), B); b.lathe(B, [[.02, -.06], [.09, 0], [.1, .04], [.05, .05]], ...at(CR + .4, CY + .06), 0, 0, 0, 14); b.sphere(LAMP, .13, ...at(CR + .4, CY + .22));
    for (let j = 0; j < 9; j++) { const t = (j + .5) / 9, A = a + t * TAU / 12; drops.push([CX + Math.cos(A) * CR, CY - .2 - .22 * Math.sin(t * PI), Math.sin(A) * CR, .04]); } // swags of cut glass
    for (let j = 1; j < 8; j++) { const t = j / 8, d = lerp(.32, CR - .06, t); drops.push([...at(d, lerp(CY + 2.02, CY + .05, t) - Math.sin(t * PI) * .75), .035]); }
  }
  const glass = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshStandardMaterial({ color: 0xfff2dc, roughness: .06, metalness: .25, emissive: 0xffc070, emissiveIntensity: .35, flatShading: true }), drops.length); drops.forEach(([x, y, z, s], i) => glass.setMatrixAt(i, _m.compose(V3(x, y, z), _q.setFromEuler(_e.set(0, i, 0)), V3(s, s * 1.7, s)))); glass.frustumCulled = false; glass.layers.set(1); all.add(glass);
  const express = new THREE.Group(); express.position.set(CX, CY + .02, 0); all.add(express);
  { // five vehicles on the ring, nose first; each is built at the origin facing along -z
    const e = new Builder(), RED = std(0x8e1a1c, .35, .2), INK = std(0x17241f, .35, .3); const car = (n, f) => { const h = new Builder(); f(h); const o = h.build(false), a = n * .235; o.rotation.y = a; o.position.set(Math.cos(a) * CR, 0, -Math.sin(a) * CR); o.updateMatrixWorld(true); o.children.forEach(m => e.addM(m.geometry, m.material, m.matrixWorld)); };
    const wheels = (h, zs, q) => { for (const z of zs) for (const s of [-1, 1]) h.cyl(B, q, q, .02, s * .085, q, z, 'x', 14); };
    car(0, h => { h.cyl(INK, .075, .075, .3, 0, .17, -.05, 'z', 18); h.cyl(B, .078, .078, .02, 0, .17, -.12, 'z', 18); h.cyl(B, .078, .078, .02, 0, .17, .02, 'z', 18); h.box(RED, .19, .19, .13, 0, .18, .15); h.box(INK, .22, .02, .17, 0, .285, .15); h.lathe(B, [[.02, 0], [.022, .08], [.045, .13], [.03, .14]], 0, .235, -.15, 0, 0, 0, 12); h.sphere(B, .035, 0, .25, -.02); h.box(RED, .17, .03, .46, 0, .085, .0); h.sphere(WINDOW, .026, 0, .22, -.215); wheels(h, [-.02, .1], .06); wheels(h, [-.17], .035); });
    car(-1, h => { h.box(INK, .17, .13, .3, 0, .13, 0); h.box(M.coal, .13, .05, .24, 0, .2, 0); wheels(h, [-.1, .1], .035); });
    for (const n of [-2, -3, -4]) car(n, h => { h.box(RED, .19, .18, .42, 0, .16, 0); h.box(WINDOW, .196, .065, .34, 0, .19, 0); for (let i = -2; i <= 2; i++) h.box(RED, .2, .07, .02, 0, .19, i * .085); h.box(INK, .21, .025, .45, 0, .262, 0); h.box(B, .194, .012, .42, 0, .12, 0); wheels(h, [-.14, .14], .035); });
    express.add(e.build(false)); air(express);
  }

  // ---------- carpets ----------
  const WINE = '#5c0f1c', NAVY = '#121f38', CREAM = '#d8c39a', weave = (g, w, h) => { g.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${.05 + r() * .09})`; g.fillRect(0, y, w, 1); } for (let i = 0; i < w * h / 160; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.16)' : 'rgba(255,225,190,.07)'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1); } };
  const petal = (g, x, y, a, l, w, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -w, l, 0); g.quadraticCurveTo(l * .45, w, 0, 0); g.fill(); g.restore(); };
  const flower = (g, x, y, s, n = 8) => { for (let i = 0; i < n; i++) petal(g, x, y, i / n * TAU, s, s * .3, i % 2 ? '#b8862f' : CREAM); g.fillStyle = '#8d1c26'; g.beginPath(); g.arc(x, y, s * .26, 0, TAU); g.fill(); g.strokeStyle = GOLD; g.lineWidth = Math.max(1, s * .07); g.stroke(); };
  const round = canvasTex(2048, 2048, (g, w) => {
    const c = w / 2; g.translate(c, c); const disc = (q, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, c * q, 0, TAU); g.fill(); }, line = (q, t, col = '#b8862f') => { g.strokeStyle = col; g.lineWidth = t; g.beginPath(); g.arc(0, 0, c * q, 0, TAU); g.stroke(); };
    disc(1, NAVY); line(.985, 14); line(.955, 4, CREAM);
    for (let i = 0; i < 40; i++) { g.save(); g.rotate(i / 40 * TAU); if (i % 2) { g.strokeStyle = '#b8862f'; g.lineWidth = 5; g.beginPath(); g.arc(c * .875, 0, 36, 0, TAU); g.stroke(); g.lineWidth = 3; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(c * .875, 0); g.lineTo(c * .875 + Math.cos(a) * 35, Math.sin(a) * 35); g.stroke(); } } else flower(g, c * .875, 0, 48); g.restore(); } // engine wheels and flowers take turns round the border
    disc(.795, WINE); line(.8, 10); line(.782, 3, CREAM);
    for (let q = 0; q < 6; q++) for (let i = 0, n = 26 + q * 7; i < n; i++) { const R = c * (.42 + q * .064), a = (i + (q % 2) / 2) / n * TAU, x = Math.cos(a) * R, y = Math.sin(a) * R; for (let k = 0; k < 4; k++) petal(g, x, y, a + k * PI / 2, 21, 5, k % 2 ? '#8d2530' : '#a6762c'); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; petal(g, Math.cos(a) * c * .775, Math.sin(a) * c * .775, a + PI, 74, 24, NAVY); petal(g, Math.cos(a) * c * .77, Math.sin(a) * c * .77, a + PI, 54, 10, '#b8862f'); }
    disc(.39, NAVY); line(.39, 9); line(.373, 3, CREAM); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; flower(g, Math.cos(a) * c * .335, Math.sin(a) * c * .335, 22, 6); } line(.3, 4);
    for (let i = 0; i < 16; i++) petal(g, 0, 0, i / 16 * TAU, c * (i % 2 ? .2 : .28), i % 2 ? 26 : 34, i % 2 ? '#7d1b26' : '#b8862f'); for (let i = 0; i < 8; i++) petal(g, 0, 0, i / 8 * TAU, c * .27, 9, CREAM);
    disc(.1, WINE); line(.1, 8); line(.03, 10); g.strokeStyle = '#d9a94a'; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * c * .03, Math.sin(a) * c * .03); g.lineTo(Math.cos(a) * c * .1, Math.sin(a) * c * .1); g.stroke(); } weave(g, w, w);
  });
  const long = canvasTex(512, 512, (g, w) => {
    g.fillStyle = NAVY; g.fillRect(0, 0, w, w); g.fillStyle = WINE; g.fillRect(0, 84, w, w - 168); g.fillStyle = '#b8862f'; for (const y of [8, 78, w - 84, w - 14]) g.fillRect(0, y, w, 6); g.fillStyle = CREAM; for (const y of [20, 70, w - 73, w - 23]) g.fillRect(0, y, w, 2);
    for (let i = 0; i < 8; i++) for (const y of [45, w - 45]) flower(g, 32 + i * 64, y, 19, 6); for (const [x, y] of [[0, 256], [512, 256]]) for (let k = 0; k < 4; k++) petal(g, x, y, k * PI / 2, 74, 15, '#a6762c'); flower(g, 256, 256, 62); for (const x of [128, 384]) for (const y of [150, 362]) for (let k = 0; k < 4; k++) petal(g, x, y, k * PI / 2 + .785, 26, 7, '#a6762c'); weave(g, w, w);
  }, [4, 1]);
  const lay = (geo, map, x, y) => { const m = new THREE.Mesh(geo, std(0xffffff, .95, 0, { map, envMapIntensity: .4 })); m.rotation.x = -PI / 2; m.position.set(x, y, 0); m.receiveShadow = true; all.add(m); return m; };
  lay(new THREE.CircleGeometry(5, 96), round, CX, .02).rotation.z = PI / 16; { const x0 = X1 + .15, x1 = -17.9; lay(new THREE.PlaneGeometry(x1 - x0, 2.7), long, (x0 + x1) / 2, .012); }
  b.add(new THREE.TorusGeometry(5, .03, 6, 96), K.gold, CX, .008, 0, PI / 2);

  // ---------- small lamps, all in one draw ----------
  const bulbs = []; const bulb = (kind, x, y, z, size, i, extra = 0) => bulbs.push({ kind, x, y, z, size, i, extra, lit: 0 });
  [-28.6, -26.5, -24.4].forEach((x, k) => { for (let i = 0; i <= 20; i++) { const a = lerp(.06, PI - .06, i / 20); bulb('rib', x, SPRING + Math.sin(a) * (DOOR - .15), Math.cos(a) * (DOOR - .15), .036, k, Math.abs(i - 10)); } });
  { const W = 8.36, H = 1.86, n = 72, len = 2 * (W + H); for (let i = 0; i < n; i++) { let d = i / n * len, z, y; if (d < W) { z = -W / 2 + d; y = H / 2; } else if ((d -= W) < H) { z = W / 2; y = H / 2 - d; } else if ((d -= H) < W) { z = W / 2 - d; y = -H / 2; } else { z = -W / 2; y = -H / 2 + (d - W); } bulb('board', -4.22, 8.4 + y, z, .045, i); } for (const s of [-1, 1]) { b.box(K.gold, .07, .1, W + .1, -4.17, 8.4 + s * H / 2, 0); b.box(K.gold, .07, H + .1, .1, -4.17, 8.4, s * W / 2); } }
  for (let i = 0; i < 61; i++) { const a = lerp(-OPEN + .07, OPEN - .07, i / 60), [x, z] = on(a, IN + .1); bulb('edge', x, .075, z, .03, i); }

  // ---------- the timeline ----------
  // It starts to the right of the stage, runs behind the visitors, skips the door and ends to the left of the stage. One lamp for every year.
  const Y0 = 1829, HALF = 66, A0 = 71, B0 = 199, SPAN = 90, TR = 9.585, angle = y => (y <= Y0 + HALF ? A0 + (y - Y0) / HALF * SPAN : B0 + (y - Y0 - HALF - 1) / HALF * SPAN) * deg;
  const EVENTS = [[1829, 'The Rainhill Trials'], [1840, 'Rocket retires'], [1854, 'Horseshoe Curve opens'], [1863, 'First underground, London'], [1869, 'The Golden Spike'], [1883, 'The Orient Express'], [1893, 'No. 999 claims 112 mph'], [1904, 'New York subway opens'], [1913, 'Grand Central Terminal'], [1925, 'The first Berkshire'], [1934, 'The Zephyr'], [1938, 'Mallard: 126 mph'], [1941, 'Big Boy'], [1949, 'Lima\u2019s last steam engine'], [1959, 'Big Boy retires']];
  { const PIECES = 4, W = 2048, H = 160, PX = W * PIECES / (SPAN * deg), y0 = 1.375, y1 = 1.695;
    for (const from of [A0, B0]) for (let k = 0; k < PIECES; k++) {
      const a0 = (from + k * SPAN / PIECES) * deg, map = canvasTex(W, H, g => {
        const px = a => (a - a0) * PX; g.fillStyle = '#0d261d'; g.fillRect(0, 0, W, H); g.fillStyle = goldFill(g, 0, H); g.fillRect(0, 0, W, 5); g.fillRect(0, H - 6, W, 6); g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let y = Y0; y <= Y0 + HALF * 2 + 1; y++) { const x = px(angle(y)); if (x < -400 || x > W + 400 || Math.abs(angle(y) - a0) > 1.2) continue; g.fillStyle = '#b8862f'; const ten = y % 10 === 0; g.fillRect(x - 1.5, 38, 3, ten ? 26 : 10); if (ten && !EVENTS.some(e => Math.abs(e[0] - y) < 3)) { g.fillStyle = '#a98a4c'; g.font = `36px ${SERIF}`; g.fillText(y, x, 98); } }
        for (const [y, t] of EVENTS) { let x = px(angle(y)); if (Math.abs(angle(y) - a0) > 1.2) continue; const edge = y === Y0 ? 1 : 0; g.textAlign = edge ? 'left' : 'center'; if (edge) x += 14; g.fillStyle = '#f0cf80'; g.font = `bold 44px ${SERIF}`; g.fillText(y, x, 82); g.fillStyle = '#efe4c8'; g.font = `27px ${SERIF}`; g.fillText(t, x, 124); }
      });
      const n = 10, pos = [], nor = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * SPAN / PIECES * deg, [x, z] = on(a, TR); pos.push(x, y0, z, x, y1, z); nor.push(-Math.cos(a), 0, -Math.sin(a), -Math.cos(a), 0, -Math.sin(a)); uv.push(i / n, 0, i / n, 1); if (i) { const j = i * 2; idx.push(j - 2, j, j - 1, j, j + 1, j - 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, std(0xffffff, .5, 0, { map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .3, side: THREE.DoubleSide })); m.layers.set(1); all.add(m);
    }
    for (const from of [A0, B0]) for (let i = 0; i < 24; i++) { const a = (from + (i + .5) * SPAN / 24) * deg, L = SPAN / 24 * deg * TR + .02, [x, z] = on(a, TR + .105); b.box(K.oak, .19, y1 - y0 + .02, L, x, (y0 + y1) / 2, z, 0, -a); for (const y of [y0 - .01, y1 + .01]) b.box(K.gold, .24, .035, L, x - Math.cos(a) * .02, y, z - Math.sin(a) * .02, 0, -a); }
    for (let y = Y0; y <= Y0 + HALF * 2 + 1; y++) { const [x, z] = on(angle(y), TR - .004); bulb('year', x, y1 - .045, z, y % 10 ? .017 : .023, y); }
  }
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), bulbs.length), tint = new THREE.Color(); bulbs.forEach((o, i) => { lamps.setMatrixAt(i, _m.makeScale(o.size, o.size, o.size).setPosition(o.x, o.y, o.z)); lamps.setColorAt(i, tint.setRGB(1, .6, .25)); }); lamps.frustumCulled = false; all.add(lamps);

  // ---------- the control desk ----------
  // Seen by someone facing the stage: gauges and a year counter on a brass stand behind the buttons, and a great lever at the left.
  const DX = -9.6, dials = [], counter = document.createElement('canvas'); counter.width = 384; counter.height = 112; const drum = new THREE.CanvasTexture(counter); drum.colorSpace = THREE.SRGBColorSpace;
  const lever = new THREE.Group(), pilot = std(0x301008, .3, 0, { emissive: 0xff3a10, emissiveIntensity: 0 });
  { const w = POLISH.wood; b.box(K.marble, .74, .1, 1.62, DX, .05, 0); b.box(w, .56, .84, 1.36, DX, .5, 0); b.box(K.gold, .6, .03, 1.4, DX, .115, 0); b.box(K.gold, .6, .03, 1.4, DX, .925, 0);
    for (const z of [-.44, 0, .44]) { b.box(K.gold, .012, .6, .38, DX - .284, .52, z); b.box(w, .012, .56, .34, DX - .288, .52, z); } for (const s of [-1, 1]) for (const q of [-1, 1]) b.lathe(B, [[.05, 0], [.052, .04], [.034, .07], [.03, .4], [.034, .73], [.052, .77], [.05, .8]], DX + q * .27, .12, s * .67, 0, 0, 0, 16);
    b.box(K.marble, .66, .07, 1.5, DX, 1.0, 0, 0, 0, .3); for (const s of [-1, 1]) b.box(B, .68, .03, .025, DX, 1.004, s * .755, 0, 0, .3); b.box(B, .025, .05, 1.52, DX - .318, .905, 0, 0, 0, .3); for (const s of [-1, 1]) b.lathe(B, [[.15, 0], [.155, .025], [.13, .035], [.126, .02]], DX - .05, 1.026, s * .3, 0, 0, .3);
    b.box(w, .1, .44, 1.3, DX + .27, 1.27, 0, 0, 0, -.14); b.box(B, .12, .03, 1.34, DX + .3, 1.495, 0, 0, 0, -.14); const tilt = o => { o.rotation.set(0, -PI / 2, 0); o.rotateX(-.14); return o; }, face = (y, z, d = 0) => { const v = y - 1.27; return V3(DX + .218 + v * .14 - d, y, z); };
    const dial = (z, R, title, lo, hi) => { const p = face(1.29, z, .008), m = tilt(new THREE.Mesh(new THREE.CircleGeometry(R, 40), std(0x8a8172, .5, 0, { map: canvasTex(256, 256, g => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#1d1710'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 20; i++) { g.save(); g.rotate((-135 + i * 13.5) * deg); g.fillStyle = i > 15 ? '#a81c14' : '#1d1710'; g.fillRect(-2, -116, i % 5 ? 3 : 6, i % 5 ? 12 : 22); g.restore(); } g.fillStyle = '#1d1710'; g.font = `bold 25px ${SERIF}`; g.fillText(title, 0, 48); g.font = `19px ${SERIF}`; g.fillText(lo, -58, 88); g.fillText(hi, 58, 88); }) }))); m.position.copy(p); all.add(m);
      const rim = new Builder(); rim.add(new THREE.TorusGeometry(R, .017, 10, 40), B); rim.sphere(B, .018, 0, 0, .012); const g = tilt(rim.build(false)); g.position.copy(p); all.add(g); const n = tilt(new THREE.Mesh(new THREE.BoxGeometry(.008, R * .92, .004).translate(0, R * .3, 0), M.black)); n.position.copy(face(1.29, z, .014)); all.add(n); const rest = n.quaternion.clone(); dials.push({ v: 0, set(v, dt, k = 4) { this.v = lerp(this.v, v, 1 - Math.exp(-dt * k)); n.quaternion.copy(rest).multiply(_q.setFromAxisAngle(V3(0, 0, 1), (135 - 270 * clamp(this.v, 0, 1)) * deg)); } }); };
    dial(-.44, .145, 'STEAM', 'low', 'high'); dial(.44, .145, 'FLOOR', 'still', 'swift');
    const y = tilt(new THREE.Mesh(new THREE.PlaneGeometry(.4, .117), std(0xffffff, .35, 0, { map: drum, emissive: 0xffffff, emissiveMap: drum, emissiveIntensity: .55 }))); y.position.copy(face(1.31, 0, .012)); all.add(y); { const f = new Builder(); for (const s of [-1, 1]) { f.box(B, .45, .025, .03, 0, s * .07, 0); f.box(B, .025, .165, .03, s * .213, 0, 0); } const g = tilt(f.build(false)); g.position.copy(y.position); all.add(g); }
    const plate = (text, z, W = .26) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, .06), std(0xffffff, .45, .1, { map: canvasTex(W * 1000 | 0, 60, (g, w, h) => { g.fillStyle = '#c99c46'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3c10'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#2a1808'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, text, w - 30, 34, 'bold'); g.fillText(text, w / 2, h / 2 + 2); }) })); return m; };
    for (const s of [-1, 1]) { const m = plate(s < 0 ? 'EARLIER' : 'LATER', 0); m.rotation.order = 'YXZ'; m.rotation.set(-PI / 2 + .3, -PI / 2, 0); m.position.set(DX - .245, .967, s * .3); all.add(m); } { const m = tilt(plate('YEAR ON SHOW', 0, .3)); m.position.copy(face(1.17, 0, .012)); all.add(m); }
    { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 20, 14), pilot); m.position.set(DX + .3, 1.54, 0); all.add(m); b.lathe(B, [[.05, 0], [.05, .02], [.036, .03]], DX + .3, 1.51, 0, 0, 0, 0, 18); }
    // the lever, in its own cast floor frame
    const z = -1.0; b.box(M.iron, .62, .07, .3, DX, .035, z); for (const s of [-1, 1]) { const q = new THREE.Shape(); q.absarc(0, 0, .34, PI * .18, PI * .82, false); q.absarc(0, 0, .27, PI * .82, PI * .18, true); b.add(new THREE.ExtrudeGeometry(q, { depth: .02, bevelEnabled: false, curveSegments: 24 }), B, DX, .06, z + s * .075 - .01); } b.cyl(M.iron, .05, .05, .24, DX, .1, z, 'z', 16);
    const l = new Builder(); l.box(M.red, .055, .8, .03, 0, .42, 0); l.cyl(M.rods, .02, .02, .36, 0, .98, 0, 'y', 14); l.sphere(B, .036, 0, 1.17, 0); l.rod(M.rods, .008, V3(-.045, .55, 0), V3(-.045, 1.05, 0)); l.rod(M.rods, .009, V3(-.045, 1.05, 0), V3(-.01, 1.02, 0)); lever.add(l.build()); lever.position.set(DX, .1, z); lever.rotation.z = .3; all.add(lever); solid(DX - .32, DX + .32, z - .17, z + .17, 1.2); }
  let shown = ''; const count = text => { if (text === shown) return; shown = text; const g = counter.getContext('2d'); g.fillStyle = '#0c0a08'; g.fillRect(0, 0, 384, 112); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 84px ${SERIF}`; for (let i = 0; i < 4; i++) { const q = g.createLinearGradient(0, 0, 0, 112); q.addColorStop(0, '#1c1712'); q.addColorStop(.5, '#4a3d2c'); q.addColorStop(1, '#1c1712'); g.fillStyle = q; g.fillRect(i * 96 + 4, 4, 88, 104); g.fillStyle = '#ffe3a4'; g.fillText(text[i], i * 96 + 48, 60); } drum.needsUpdate = true; };

  // ---------- searchlights ----------
  // Pale cones that sweep the stage and settle on the engine as it arrives. They are only a glow in the air; the stage lamps do the real lighting.
  const REACH = 18, cone = new THREE.CylinderGeometry(.16, 1.9, REACH, 40, 1, true).translate(0, -REACH / 2, 0), beams = [[-7.6, -7.4], [-7.6, 7.4], [-4.6, -4.6], [-4.6, 4.6]].map(([x, z], i) => {
    const m = new THREE.Mesh(cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: .3 } }, vertexShader: 'varying float d,f; void main(){ d=-position.y; vec4 p=modelViewMatrix*vec4(position,1.); f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz))); gl_Position=projectionMatrix*p; }', fragmentShader: `uniform float k; varying float d,f; void main(){ gl_FragColor=vec4(vec3(1.,.74,.4)*k*pow(max(f,0.),2.2)*exp(-d*.1)*(1.-smoothstep(9.,${REACH.toFixed(1)},d)),1.); }` }));
    m.position.set(x, 9.0, z); m.frustumCulled = false; m.layers.set(1); m.renderOrder = 5; all.add(m); const h = new Builder(); h.cyl(M.iron, .15, .2, .42, 0, -.1, 0, 'y', 20); h.cyl(B, .215, .215, .04, 0, -.3, 0, 'y', 20); h.cyl(LAMP, .17, .17, .02, 0, -.315, 0, 'y', 20); const can = h.build(false); can.position.copy(m.position); all.add(can); b.rod(M.iron, .025, V3(x, 9.0, z), V3(x, 9.45, z)); return { m, can, i, aim: V3(8, 2, 0) };
  });
  all.add(air(b.build(false)));

  // ---------- running it ----------
  const house = scene.children.filter(o => o.isPointLight && o.position.x === -16).map(l => ({ l, k: l.intensity })), S = { house: 1, stage: 1, hush: 0, met: false, arrive: [], ticks: [], update }, goal = V3(), dir = V3(), DOWN = V3(0, -1, 0);
  let T = 0, play = -1, soft = 1, found = false; const LONG = 5.4; // play: seconds since the visitor first came in; -1 before that
  const chord = () => { [[262, 0], [330, .09], [392, .18], [523, .3], [659, .46]].forEach(([f, d]) => { Snd.tone(f, { type: 'triangle', vol: .07, a: .05, hold: .5, r: 2.4, delay: d }); Snd.tone(f * 2, { vol: .022, a: .02, r: 1.8, delay: d }); }); Snd.hiss({ f: 5200, q: .7, vol: .035, a: .5, r: 1.8 }); };
  const burst = at => { for (let i = 0; i < 46; i++) { const a = r() * TAU; emit(at.x - 2.2 - r() * .8, .4 + r() * .3, at.z + (r() - .5) * 9, -.3 - r() * .5, .3 + r() * .7, Math.sin(a) * .4, 1.8 + r() * 1.4, .4, 2.6, .8, .68, .56, .05); } for (let i = 0; i < 60; i++) emit(at.x - 2.4 - r(), 4.5 + r() * 3.5, at.z + (r() - .5) * 11, (r() - .5) * .5, -.1, (r() - .5) * .5, 2.6 + r() * 1.8, .03, .02, 2.4, 1.6, .6, .9, .35); }; // steam at the wheels, and a little gold dust from above
  function update(dt) {
    T += dt; stars.material.uniforms.T.value = dust.material.uniforms.T.value = T; const e = EX[turn.i], n = EX[turn.to], ease = 1 - Math.exp(-dt * 3), near = P.pos.x > X1;
    if (play < 0 && state.on && P.pos.x > ROOM - 1.6 && e.ready) { play = 0; Snd.hiss({ f: 180, q: .8, vol: .3, a: 1.4, hold: .6, r: 1 }); [131, 196].forEach(f => Snd.tone(f, { type: 'triangle', vol: .07, a: 1.6, hold: .7, r: .9 })); clockwork.kick(1); }
    if (play >= 0 && play < LONG) { play += dt; if (play > 2.7 && !found) { found = S.met = true; chord(); burst(e.at); for (const f of S.arrive) f(e); } }
    const opening = play < 0 ? 0 : smooth(2.5, 3.6, play), warm = play < 0 ? 0 : smooth(3.3, LONG, play), t = turn.t, dark = turn.on ? smooth(0, .12, t) * (1 - .35 * smooth(.9, 1, t)) : 0;
    if (turn.on) S.was = true; else if (S.was) { S.was = false; if (near) { S.met = true; chord(); burst(e.at); for (const f of S.arrive) f(e); } }
    // the room lamps sink, the stage goes nearly dark, and both come back once the engine has been found
    soft = lerp(soft, Math.min(lerp(.3, 1, warm), 1 - .78 * dark, 1 - .75 * S.hush), turn.on || play < LONG ? 1 - Math.exp(-dt * 6) : 1 - Math.exp(-dt * 1.3)); S.house = soft; for (const h of house) h.l.intensity = h.k * soft; LAMP.emissiveIntensity = .35 + 1.25 * soft;
    S.stage = Math.min(lerp(.3, 1, opening), turn.on ? 1 - .72 * smooth(.02, .16, t) * (1 - smooth(.72, .97, t)) : 1 - .55 * S.hush); stars.material.uniforms.glow.value = lerp(1.7, .9, soft); dust.material.uniforms.glow.value = .5 + .5 * soft; sky.userData.paint.color.setScalar(lerp(.95, .62, soft));
    sky.rotation.y += dt * .006 + (turn.on ? ringRate * dt : 0); express.rotation.y += dt * (turn.on ? .85 : .34);
    // searchlights: wander, then close in on whichever engine is arriving
    const lock = turn.on ? smooth(.55, .9, t) : play >= 0 && play < 2.9 ? smooth(1.4, 2.7, play) : 1, power = turn.on ? smooth(.04, .16, t) : play < 0 ? .22 : play < LONG ? 1 - smooth(3.2, LONG, play) : 0;
    { const a = turn.on ? -n.pivot.rotation.y : 0, x = n.at.x - CX, C = Math.cos(a), Q = Math.sin(a); goal.set(CX + x * C - n.at.z * Q, n.at.y + 1.9, x * Q + n.at.z * C); }
    for (const q of beams) {
      const k = q.m.material.uniforms.k; k.value = lerp(k.value, power * .26, ease); q.m.visible = k.value > .004; const w = T * 1.15 + q.i * 1.7; dir.set(7 + 2 * Math.sin(w * .7), 3.2 + 2.2 * Math.sin(w * 1.3), 8.5 * Math.sin(w)); dir.lerp(V3(goal.x, goal.y, goal.z + (q.i - 1.5) * 1.5), lock); q.aim.lerp(dir, 1 - Math.exp(-dt * 5));
      dir.copy(q.aim).sub(q.m.position).normalize(); q.m.quaternion.setFromUnitVectors(DOWN, dir); q.can.quaternion.copy(q.m.quaternion);
    }
    // desk
    const pace = clamp(Math.abs(ringRate) / .55, 0, 1); dials[0].set(turn.on ? .86 + .05 * Math.sin(T * 9) : .58 + e.s.notch * .07 + .012 * Math.sin(T * 2.3), dt, 2); dials[1].set(pace * .92, dt, 5); pilot.emissiveIntensity = turn.on ? 2.5 + 2.5 * Math.sin(T * 9) : .15; lever.rotation.z = lerp(lever.rotation.z, turn.on && t < .93 ? -.36 : .3, 1 - Math.exp(-dt * 7));
    const from = e.from || (e.from = +e.year.slice(0, 4)), to = +e.year.slice(-4), next = +n.year.slice(0, 4), last = +n.year.slice(-4), k = turn.on ? smooth(.15, .85, t) : 0; count(String(Math.round(lerp(from, next, k))));
    // small lamps: they run toward the stage in the passage, round the sign, and along the floor's edge the way it turns
    const lo = lerp(from, next, k), hi = lerp(to, last, k), run = turn.on ? turn.dir : 0, quick = 1 - Math.exp(-dt * 12), far = P.pos.x > ROOM;
    bulbs.forEach((o, i) => {
      let v; if (o.kind === 'rib') { const c = (T * .55 - o.i * .22 - o.extra * .012) % 1; v = .45 + 1.7 * Math.pow(Math.max(0, 1 - Math.abs(((c + 1) % 1) - .5) * 4.5), 1.5); }
      else if (o.kind === 'board') v = run ? ((((o.i - run * T * 14) % 4) + 4) % 4 < 1.4 ? 3.4 : .25) : 1.1 + .7 * Math.sin(T * 1.6 + o.i * TAU / 12);
      else if (o.kind === 'edge') v = run ? .15 + 3.4 * Math.pow(.5 + .5 * Math.sin(o.i * .62 - run * T * 9), 4) : .4 + .15 * Math.sin(T * 1.2 + o.i * .4);
      else v = o.i >= lo - .5 && o.i <= hi + .5 ? 2.5 + (Math.abs(o.i - lo) < 1 || Math.abs(o.i - hi) < 1 ? 1.6 : 0) + .35 * Math.sin(T * 2.4 - o.i * .35) : .07;
      o.lit = lerp(o.lit, v, quick); lamps.instanceColor.setXYZ(i, o.lit, o.lit * .5, o.lit * .15);
    }); lamps.instanceColor.needsUpdate = true; for (const f of S.ticks) f(dt, T);
  }
  return S;
})();
