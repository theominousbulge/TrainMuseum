// Life in the depot: wax-figure travellers, travel posters, shafts of evening sun, and the sounds of a station.
(() => {
  const b = new Builder(), { X0, X1, Z1, XC, ROOM, DOOR } = ST, cloth = c => std(c, .9, 0), skin = std(0xd3a583, .7, 0), C = { grey: cloth(0x4a4e55), navy: cloth(0x1f2c4a), camel: cloth(0x9a7448), plum: cloth(0x5a2038), green: cloth(0x2f4636), black: cloth(0x1d1c1f), cream: cloth(0xd9cba8) };
  // one figure about 1.75 m tall: turned coat, bent-tube arms, hat. Faces +z before turning.
  const figure = (x, z, ry, { coat, hat = C.black, sit = false, lady = false, bag = null, say }) => {
    const f = new Builder(), y = sit ? -.42 : 0, limb = (r, m, ...p) => { f.add(tube(p, r, 14), m); f.sphere(skin, r * .95, ...p[p.length - 1]); };
    if (sit) { for (const s of [-1, 1]) { f.add(tube([[s * .1, .55, 0], [s * .1, .57, .3], [s * .1, .5, .44], [s * .1, .08, .46]], .075, 14), coat); f.box(C.black, .09, .08, .24, s * .1, .04, .52); } f.lathe(coat, [[.2, .95], [.2, 1.2], [.15, 1.32]].map(([r, h]) => [r, h + y]), 0, 0, 0); }
    else { const w = lady ? .27 : .23; f.lathe(coat, [[w, lady ? .3 : .55], [w - .01, .7], [.17, 1.02], [.21, 1.3]], 0, 0, 0, 0, 0, 0, 28); for (const s of [-1, 1]) { f.cyl(lady ? skin : C.black, .06, .05, .55, s * .09, .3, 0, 'y', 12); f.box(C.black, .09, .07, .24, s * .09, .035, .05); } }
    f.lathe(coat, [[.18, .98], [.215, 1.28], [.2, 1.42], [.08, 1.5], [0, 1.5]].map(([r, h]) => [r, h + y]), 0, 0, 0, 0, 0, 0, 28); f.cyl(C.cream, .07, .075, .06, 0, 1.51 + y, 0, 'y', 16); f.cyl(skin, .05, .055, .1, 0, 1.55 + y, 0, 'y', 14); f.sphere(skin, .115, 0, 1.68 + y, .005, .88, 1.12, .96); f.sphere(skin, .02, 0, 1.67 + y, .115);
    for (const s of [-1, 1]) limb(.052, coat, [s * .2, 1.39 + y, 0], [s * .27, 1.15 + y, .02], ...(sit ? [[s * .2, 1.02 + y, .2], [s * .06, 1.0 + y, .3]] : bag && s > 0 ? [[s * .29, .95, .02], [s * .29, .8, .03]] : [[s * .24, 1.08, .18], [s * .08, 1.12, .25]]));
    if (lady) { f.sphere(hat, .13, 0, 1.73 + y, -.01, .98, .85, 1); f.cyl(hat, .15, .16, .02, 0, 1.69 + y, .02, 'y', 20); } else { f.cyl(hat, .19, .19, .016, 0, 1.755 + y, 0, 'y', 24); f.lathe(hat, [[.118, 0], [.115, .1], [.08, .13], [0, .115]], 0, 1.76 + y, 0); f.cyl(C.cream, .12, .12, .02, 0, 1.775 + y, 0, 'y', 20); }
    if (bag) { f.box(bag, .16, .36, .5, .3, .52, .03); f.box(M.brass, .165, .03, .1, .3, .66, .03); }
    const g = f.build(); g.position.set(x, 0, z); g.rotation.y = ry; g.updateMatrixWorld(true); g.children.forEach(m => b.addM(m.geometry, m.material, m.matrixWorld)); if (!sit) solid(x - .28, x + .28, z - .28, z + .28, 1.8); if (say) interact.push({ pos: V3(x, 1.5 + y, z), r: 2.4, min: .9, label: () => 'Say good evening', act() { Snd.crowd.voice(360 + Math.random() * 120, 0, .2, .03, .9); toast(say); } });
  };
  figure(X1 - 2.35, 16.1, PI / 2, { coat: C.camel, bag: M.walnut, say: '"One ticket to 1941, he says. I only wanted Altoona."' });
  figure(XC + 1.6, 9.4, PI * .75, { coat: C.navy, say: '"They only ever show one at a time. Keeps you guessing."' }); figure(XC + 2.5, 8.5, -PI * .25, { coat: C.plum, hat: C.plum, lady: true, say: '"I have come to see the big one. Everybody has."' });
  figure(X1 - 2.6, 7.2, PI / 2, { coat: C.grey, say: '"Steam! Says so right there on the front page."' }); figure(X1 - 1.1, 3.3, -PI / 2 - .3, { coat: C.black, hat: C.navy, say: '"This way to the turntable, please. Mind the step."' });
  figure(XC - 5.02, 21, -PI / 2, { coat: C.green, sit: true }); figure(XC - 5.02, 5.9, -PI / 2, { coat: C.cream, hat: C.plum, lady: true, sit: true, say: '"My train left in 1925. I do hope it comes back."' }); figure(XC - 4.18, 4.2, PI / 2, { coat: C.grey, sit: true });
  for (const [x, z, o] of [[-20, 3.7, { coat: C.black }], [-18.4, -4.8, { coat: C.plum, hat: C.plum, lady: true }], [-20, -4.8, { coat: C.camel }], [-18.4, 5.9, { coat: C.navy }]]) figure(x, z, PI / 2, { ...o, sit: true });
  scene.add(b.build());

  // posters
  const poster = (x, y, z, ry, title, sub, sky, land, draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.6), std(0xffffff, .7, 0, { map: canvasTex(550, 800, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, 520); sky.forEach((c, i) => q.addColorStop(i / (sky.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(400, 190, 58, 0, TAU); g.fill(); draw(g, w); g.fillStyle = land; g.fillRect(0, 560, w, 240); g.fillStyle = '#f6e6bd'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, title, 450, 84, 'bold'); g.fillText(title, w / 2, 655); fitFont(g, sub, 430, 34); g.fillText(sub, w / 2, 735); g.strokeStyle = '#f6e6bd'; g.lineWidth = 8; g.strokeRect(18, 18, w - 36, h - 36);
  }) })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); const f = new Builder(); f.box(M.walnut, 1.24, 1.74, .05, 0, 0, -.035); const o = f.build(); m.add(o); };
  const hillsOf = (...rows) => g => rows.forEach(([c, y, a, k]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 800); for (let x = 0; x <= 550; x += 10) g.lineTo(x, y + Math.sin(x * k + y) * a + Math.sin(x * k * 2.7) * a * .4); g.lineTo(550, 800); g.fill(); });
  const engine = g => { g.fillStyle = '#15161c'; g.fillRect(120, 440, 300, 74); g.fillRect(90, 400, 90, 130); g.fillRect(350, 385, 34, 60); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(130 + i * 58, 535, 27, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,240,215,.75)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(362 - i * 40, 350 - i * 16, 22 + i * 6, 0, TAU); g.fill(); } };
  for (const s of [-1, 1]) poster(-26.5, 2.25, s * (DOOR - .07), s > 0 ? PI : 0, ...(s > 0 ? ['WYOMING', 'Over Sherman Hill', ['#27466b', '#d98a5a', '#f5cf8e'], '#5b2c22', g => { hillsOf(['#a8583f', 400, 40, .014], ['#7a3b2d', 480, 22, .02])(g); engine(g); }] : ['BERKSHIRES', 'By rail, in the snow', ['#31507a', '#a9c3d6', '#eef3f5'], '#1f3d3a', hillsOf(['#8fa9bd', 330, 50, .012], ['#dfe9ef', 430, 34, .017], ['#2d5249', 520, 16, .05])]));
  for (const s of [-1, 1]) poster(XC + s * 6.2, 2.5, Z1 - .08, PI, ...(s > 0 ? ['STEAM', 'Five engines. One floor.', ['#5a1a20', '#c8553a', '#f3b765'], '#2a1218', engine] : ['LANCASHIRE', 'Nine arches of stone', ['#3a5c6e', '#9fc0b4', '#f0dfae'], '#2f4a34', g => { hillsOf(['#6d9271', 420, 26, .015])(g); g.fillStyle = '#b98c5c'; g.fillRect(0, 400, 550, 34); for (let i = 0; i < 6; i++) g.fillRect(20 + i * 100, 430, 22, 150); }]));

  // slanting sun through the west windows: thin sheets of light, brightest at the glass
  const pos = [], col = [], D = [13.2, -4.8, -2.8]; for (const c of [0, 8, 16, 24]) for (const d of [-1.5, -.9, -.3, .3, .9, 1.5]) { const x = X0 + .1, z = c + d, y0 = 2.5, y1 = 6.4 - d * d * .5, q = [[x, y0, z, 1], [x, y1, z, 1], [x + D[0], y1 + D[1], z + D[2], 0], [x + D[0], y0 + D[1], z + D[2], 0]]; for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...q[i].slice(0, 3)); col.push(1 * q[i][3], .55 * q[i][3], .28 * q[i][3]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); depot.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .03, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
})();
let ambientIn = 3; // seconds to the next small sound
function ambience(dt) {
  if ((ambientIn -= dt) > 0) return; ambientIn = 5 + Math.random() * 8; const near = P.pos.x < ST.X1 ? 1 : .35, k = Math.random(); Snd.distant(() => {
  if (k < .5) for (let i = 0; i < 9; i++) Snd.crowd.voice(150 + Math.random() * 170, Math.random() * 2, .05 + Math.random() * .1, .012 * near, .9 + Math.random() * .2);
  else if (k < .7) for (let i = 0; i < 6; i++) Snd.hiss({ f: 420, q: 1.4, vol: .035 * near, r: .06, delay: i * .52 });
  else if (k < .86) [311, 370, 466].forEach(f => Snd.tone(f, { type: 'triangle', vol: .012 * near, a: .15, hold: 1.4, r: .9, bend: .9, lp: 900 }));
  else [784, 659, 523].forEach((f, i) => Snd.tone(f, { vol: .03 * near, r: 1.1, delay: i * .45 }));
  });
}
