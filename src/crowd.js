// The people of the miniature. Still as figurines until the button is pressed, then very much alive.
// Drawn as six instanced meshes, so a few hundred of them cost next to nothing.
function buildCrowd(people, group, height, trackZ, { stay = false, look = null } = {}) {
  const n = people.length, tinted = rough => std(0xffffff, rough, 0), coat = tinted(.85), mk = (geo, mat, count) => { const m = new THREE.InstancedMesh(geo, mat, count); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m; };
  const body = mk(new THREE.CylinderGeometry(.0062, .0095, .036, 8).translate(0, .018, 0), coat, n), head = mk(new THREE.SphereGeometry(.0064, 9, 7).translate(0, .0415, 0), std(0xc99a78, .8, 0), n);
  const brim = mk(new THREE.CylinderGeometry(.0105, .0105, .0015, 10).translate(0, .001, 0), tinted(.9), n), crown = mk(new THREE.CylinderGeometry(.006, .0066, .009, 8).translate(0, .0055, 0), tinted(.9), n);
  const arm = mk(new THREE.CylinderGeometry(.0017, .0022, .02, 5).translate(0, -.0095, 0), coat, n * 2);
  const coats = [0x1c1d21, 0x34383d, 0x1d3c78, 0x5a1a20, 0x5b4431, 0x33432a, 0xd8cdb2, 0x7a5a34], hats = [0x141416, 0x2a2320, 0x5a4130, 0x8b7a58], col = new THREE.Color();
  people.forEach((p, i) => {
    p.ph = rnd() * TAU; p.pep = .55 + rnd() * .65; p.rate = 5.2 + rnd() * 2.6; p.face = rnd() * TAU; p.hat = rnd() < .85; p.tosses = p.hat && rnd() < .4; p.side = Math.sign(p.z - trackZ(p.x)) || 1; p.off = Math.abs(p.z - trackZ(p.x));
    // where they run to: closer to the spike, but never onto the rails
    const far = clamp((p.off - .3) / .6, 0, 1); p.tx = p.x * lerp(.86, .6, far); p.to = Math.max(.085, p.off * lerp(.82, .5, far)); if (stay) { p.tx = p.x; p.to = p.off; }
    col.set(p.coat === undefined ? coats[rnd() * coats.length | 0] : p.coat); body.setColorAt(i, col); arm.setColorAt(i * 2, col); arm.setColorAt(i * 2 + 1, col); col.set(hats[rnd() * hats.length | 0]); brim.setColorAt(i, col); crown.setColorAt(i, col);
  });
  const base = new THREE.Matrix4(), loc = new THREE.Matrix4(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = V3(), scl = V3();
  // life: 0 figurine, 1 awake. joy: 0 calm, 1 leaping about.
  const pose = (t, life, joy, run) => {
    people.forEach((p, i) => {
      const k = smooth(0, 1, clamp(run * 1.6 - (p.ph / TAU) * .6, 0, 1)), x = lerp(p.x, p.tx, k), z = lerp(p.z, trackZ(x) + p.side * lerp(p.off, p.to, k), k), moving = k > .02 && k < .98 ? 1 : 0;
      const j = joy * p.pep, beat = t * p.rate + p.ph, hop = Math.max(0, Math.sin(beat)) * (.024 * j + .003 * life * moving), squash = 1 - .16 * j * Math.max(0, -Math.sin(beat)), s = p.size;
      const want = look ? Math.atan2(look[0] - x, look[1] - z) : Math.atan2(-x, trackZ(0) - z); let turn = want - p.face; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const yaw = p.face + turn * smooth(0, 1, life) + Math.sin(beat * .5) * .25 * life, lean = Math.sin(beat * .5 + 1) * .09 * life;
      base.compose(pos.set(x, height(x, z) + hop, z), q.setFromEuler(e.set(0, yaw, lean)), scl.set(s * (2 - squash), s * squash, s * (2 - squash)));
      body.setMatrixAt(i, base); head.setMatrixAt(i, base);
      const toss = p.tosses ? Math.pow(Math.max(0, Math.sin(t * 2.1 + p.ph)), 1.5) * j : 0;
      if (p.hat) loc.compose(pos.set(0, .0455 + toss * .06, 0), q.setFromEuler(e.set(toss * 5, 0, toss * 3)), scl.set(1, 1, 1)); else loc.makeScale(0, 0, 0);
      m.multiplyMatrices(base, loc); brim.setMatrixAt(i, m); crown.setMatrixAt(i, m);
      for (const a of [0, 1]) { const w = a ? 1 : -1, up = clamp(j * 1.25 + life * .12, 0, 1); loc.compose(pos.set(w * .0068, .0335, 0), q.setFromEuler(e.set(Math.sin(beat * 1.7 + a * 2) * .35 * life, 0, w * (.22 + up * 2.45 + Math.sin(beat * 2 + a) * .3 * up))), scl.set(1, 1, 1)); m.multiplyMatrices(base, loc); arm.setMatrixAt(i * 2 + a, m); }
    });
    for (const o of [body, head, brim, crown, arm]) o.instanceMatrix.needsUpdate = true;
  };
  pose(0, 0, 0, 0); return { pose, meshes: [body, head, brim, crown, arm] };
}

// Tiny voices: a chatter when they wake, and proper cheering for the golden spike.
Snd.crowd = {
  voice(f, delay, hold, vol, bend) { Snd.tone(f, { type: 'sawtooth', vol, a: .05, hold, r: .16, delay, lp: 1500, bend }); },
  murmur() { for (let i = 0; i < 26; i++) this.voice(420 + Math.random() * 420, Math.random() * 2.4, .03 + Math.random() * .07, .012, .85 + Math.random() * .3); },
  cheer() { for (let i = 0; i < 16; i++) this.voice(440 + Math.random() * 380, Math.random() * .35, .4 + Math.random() * .4, .013, .74); Snd.hiss({ f: 1250, q: .7, vol: .05, a: .2, hold: .5, r: .6 }); for (let i = 0; i < 36; i++) Snd.hiss({ f: 1700 + Math.random() * 1500, q: 1.6, vol: .03, a: .002, r: .035, delay: .3 + Math.random() * 2.2 }); },
  hooray() { // hip, hip, hooray, three times over
    for (let r = 0; r < 3; r++) { const t = r * 1.75; for (let i = 0; i < 9; i++) { const f = 430 + Math.random() * 330, d = Math.random() * .05; this.voice(f, t + d, .05, .014, 1.1); this.voice(f, t + .3 + d, .05, .014, 1.1); this.voice(f * 1.12, t + .62 + d, .5 + Math.random() * .15, .017, .72); } Snd.hiss({ f: 1250, q: .7, vol: .06, a: .16, hold: .4, r: .4, delay: t + .6 }); }
    for (let i = 0; i < 70; i++) Snd.hiss({ f: 1700 + Math.random() * 1500, q: 1.6, vol: .035, a: .002, r: .035, delay: 1 + Math.random() * 5.5 });
    for (let i = 0; i < 5; i++) Snd.tone(1500, { vol: .025, a: .04, hold: .12, r: .2, delay: 2 + i * .9 + Math.random() * .3, bend: .6 }); // whistles
  },
};
