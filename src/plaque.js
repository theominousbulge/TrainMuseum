// The information plaques: green enamel and gold in a brass-edged frame, on a turned stand.
// They are kept polished: their brass and mahogany are their own, without the wear the engines have.
// Every line is measured before it is painted, so nothing can reach the border.
const SERIF = 'Georgia, "Times New Roman", serif';
function fitFont(c, text, room, size, style = '') { c.font = `${style} ${size}px ${SERIF}`; const w = c.measureText(text).width; if (w > room) { size *= room / w; c.font = `${style} ${size}px ${SERIF}`; } return size; }
function wrapText(c, text, room) { const lines = []; let line = ''; for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (line && c.measureText(t).width > room) { lines.push(line); line = word; } else line = t; } if (line) lines.push(line); return lines; }
function goldFill(c, y0, y1) { const g = c.createLinearGradient(0, y0, 0, y1); for (const [p, k] of [[0, '#fff0b8'], [.45, '#e6b450'], [.55, '#b9822a'], [1, '#f2cf7a']]) g.addColorStop(p, k); return g; }

// Notched double border with scrolled corners. Also used for the signs in the station.
function goldBorder(c, w, h, m = 26) {
  const path = (i, r) => { c.beginPath(); c.moveTo(i + r, i); c.lineTo(w - i - r, i); c.arc(w - i, i, r, PI, PI / 2, true); c.lineTo(w - i, h - i - r); c.arc(w - i, h - i, r, -PI / 2, PI, true); c.lineTo(i + r, h - i); c.arc(i, h - i, r, 0, -PI / 2, true); c.lineTo(i, i + r); c.arc(i, i, r, PI / 2, 0, true); c.closePath(); };
  c.strokeStyle = goldFill(c, 0, h); c.lineWidth = m * .32; path(m, m * 1.5); c.stroke(); c.lineWidth = m * .1; path(m * 1.6, m * 1.5); c.stroke();
  c.fillStyle = c.strokeStyle; c.lineCap = 'round';
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    c.save(); c.translate(sx > 0 ? 0 : w, sy > 0 ? 0 : h); c.scale(sx, sy); c.beginPath(); c.arc(m * 1.15, m * 1.15, m * .34, 0, TAU); c.fill(); c.lineWidth = m * .13;
    for (const flip of [0, 1]) { c.save(); if (flip) c.transform(0, 1, 1, 0, 0, 0); c.beginPath(); c.moveTo(m * 2.5, m * 2.5); c.bezierCurveTo(m * 3.6, m * 2.1, m * 5.2, m * 2.2, m * 5.6, m * 2.9); c.arc(m * 5.15, m * 2.95, m * .45, 0, PI * 1.5); c.stroke(); c.beginPath(); c.ellipse(m * 3.9, m * 2.75, m * .55, m * .17, .35, 0, TAU); c.fill(); c.restore(); }
    c.restore();
  }
}
// The winged wheel, the old railway emblem.
function wingedWheel(c, x, y, r) {
  c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = goldFill(c, -r, r); c.lineWidth = r * .15; c.beginPath(); c.arc(0, 0, r * .85, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, r * .2, 0, TAU); c.fill(); c.lineWidth = r * .08; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * .85, Math.sin(a) * r * .85); c.stroke(); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.save(); c.scale(s, 1); c.beginPath(); const L = r * (4.3 - i * .62), t = r * (-.72 + i * .36); c.moveTo(r * 1.08, t + r * .1); c.quadraticCurveTo(r * 2.2, t - r * .42, L, t - r * .3); c.quadraticCurveTo(r * 2.4, t + r * .18, r * 1.08, t + r * .3); c.fill(); c.restore(); }
  c.restore();
}
function drawPlaque(c, w, h, title, sub, text, extra) {
  const g = c.createRadialGradient(w / 2, h * .4, 40, w / 2, h * .5, w * .62); g.addColorStop(0, '#1f6048'); g.addColorStop(1, '#0a251b'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(232,189,90,.06)'; for (let y = 0; y < h; y += 44) for (let x = (y / 44 % 2) * 22; x < w; x += 44) { c.beginPath(); c.moveTo(x, y - 11); c.quadraticCurveTo(x + 3, y - 3, x + 11, y); c.quadraticCurveTo(x + 3, y + 3, x, y + 11); c.quadraticCurveTo(x - 3, y + 3, x - 11, y); c.quadraticCurveTo(x - 3, y - 3, x, y - 11); c.fill(); }
  goldBorder(c, w, h); wingedWheel(c, w / 2, 98, 32); const room = w - 230; c.textAlign = 'center'; c.textBaseline = 'middle';
  fitFont(c, title, room, 84, 'bold'); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(title, w / 2 + 3, 193); c.fillStyle = goldFill(c, 155, 225); c.fillText(title, w / 2, 189);
  c.strokeStyle = c.fillStyle = '#d9a94a'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 26, 251); c.lineTo(w / 2 + s * 270, 251); c.stroke(); c.beginPath(); c.arc(w / 2 + s * 276, 251, 5, 0, TAU); c.fill(); } c.save(); c.translate(w / 2, 251); c.rotate(PI / 4); c.fillRect(-8, -8, 16, 16); c.restore();
  fitFont(c, sub, room, 42, 'italic'); c.fillStyle = '#f3e6c0'; c.fillText(sub, w / 2, 300);
  const top = 342, bottom = h - (extra ? 164 : 76); let size = 34, lines; do { c.font = `${size}px ${SERIF}`; lines = wrapText(c, text, room + 40); } while (lines.length * size * 1.3 > bottom - top && --size > 14);
  lines.forEach((l, i) => c.fillText(l, w / 2, (top + bottom) / 2 + (i - (lines.length - 1) / 2) * size * 1.3)); if (extra) { c.fillStyle = '#d9a94a'; for (const s of [-1, 1]) c.fillRect(w / 2 + (s < 0 ? -230 : 20), h - 146, 210, 2.5); c.beginPath(); c.arc(w / 2, h - 145, 5, 0, TAU); c.fill(); fitFont(c, extra, w - 290, 34, 'italic bold'); c.fillStyle = '#f0c969'; c.fillText(extra, w / 2, h - 102); }
}
const POLISH = { brass: std(0xe3b055, .24, 1), wood: new THREE.MeshPhysicalMaterial({ color: 0x8a4a2c, roughness: .42, clearcoat: 1, clearcoatRoughness: .08, map: M.walnut.map }) };
const roundRect = (S, w, h, r) => { S.moveTo(-w + r, -h); S.lineTo(w - r, -h); S.quadraticCurveTo(w, -h, w, -h + r); S.lineTo(w, h - r); S.quadraticCurveTo(w, h, w - r, h); S.lineTo(-w + r, h); S.quadraticCurveTo(-w, h, -w, h - r); S.lineTo(-w, -h + r); S.quadraticCurveTo(-w, -h, -w + r, -h); return S; };
function plaque(x, z, ry, title, sub, text, extra = '') {
  const W = 1.3, H = .98, b = new Builder(), t = new Builder(), g = new THREE.Group(), BR = POLISH.brass, WD = POLISH.wood;
  b.lathe(WD, [[.27, 0], [.27, .035], [.262, .045], [.25, .05], [.235, .07], [.19, .085], [.13, .1], [.12, .13], [0, .14]], 0, 0, 0, 0, 0, 0, 64);
  b.lathe(BR, [[.12, .11], [.12, .135], [.075, .16], [.05, .21], [.036, .28], [.032, .5], [.045, .53], [.058, .55], [.058, .57], [.045, .59], [.032, .62], [.032, .88], [.05, .92], [.07, .95], [.07, .98], [0, 1.0]], 0, 0, 0, 0, 0, 0, 48); b.add(new THREE.TorusGeometry(.243, .009, 12, 64), BR, 0, .062, 0, PI / 2);
  // mahogany back, a bevelled brass frame, a fine inner bead and a low arched crest
  const cut = (w, h, r, hole, depth, bevel) => { const S = roundRect(new THREE.Shape(), w, h, r); if (hole) S.holes.push(roundRect(new THREE.Path(), hole[0], hole[1], hole[2])); return new THREE.ExtrudeGeometry(S, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 }); };
  t.add(cut(W / 2 + .055, H / 2 + .055, .05, null, .03, .012), WD, 0, 0, -.06); t.add(cut(W / 2 + .03, H / 2 + .03, .03, [W / 2 + .006, H / 2 + .006, .012], .016, .009), BR, 0, 0, -.012);
  const crest = new THREE.Shape(); crest.moveTo(-.25, 0); crest.quadraticCurveTo(-.13, .012, -.1, .055); crest.absarc(0, .055, .1, PI, 0, true); crest.quadraticCurveTo(.13, .012, .25, 0); crest.closePath(); t.add(new THREE.ExtrudeGeometry(crest, { depth: .018, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 3, curveSegments: 20 }), BR, 0, H / 2 + .055, -.045);
  t.add(new THREE.TorusGeometry(.07, .007, 10, 40), BR, 0, H / 2 + .11, -.018); t.lathe(BR, [[.03, 0], [.026, .01], [.014, .016], [0, .018]], 0, H / 2 + .11, -.022, PI / 2, 0, 0, 28);
  for (const s of [-1, 1]) for (const q of [-1, 1]) t.lathe(BR, [[.014, 0], [.013, .004], [.007, .008], [0, .009]], s * (W / 2 + .018), q * (H / 2 + .018), .012, PI / 2, 0, 0, 20);
  t.box(BR, .16, .22, .03, 0, -.13, -.085); const board = t.build(), face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), std(0xffffff, .38, .1, { map: canvasTex(1783, Math.round(1783 * H / W), (c, w, h) => { c.scale(1.5, 1.5); drawPlaque(c, w / 1.5, h / 1.5, title, sub, text, extra); }) })); face.position.z = .001; board.add(face);
  board.position.set(0, 1.17, 0); board.rotation.x = -.62; g.add(b.build(), board); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); solid(x - .3, x + .3, z - .3, z + .3, 1.1);
  const item = { pos: V3(x, 1.15, z), r: 2.7, label: () => 'Read about ' + title, act: () => showCard(title, sub, text, extra) }; interact.push(item); return { g, item };
}
