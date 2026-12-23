// The Consolidation's bay: engine, controls, lights, and what the button on her miniature does.
{
  const AT = V3(14, 0, -13), eng = buildConsolidation(), s = { notch: 0, speed: 0, chuff: 0, whistle: 0, flip: false }; eng.g.position.copy(AT); scene.add(eng.g); solid(12.4, 15.6, AT.z - 10.7, AT.z + 6.9, 4.4);
  const key = hall.mkSpot(6.4, 9.5, -5.5, 14, 1.6, -14, 470, .8, 2048), table = hall.mkSpot(6.6, 5.6, -14, 7.7, .9, -14, 26, .98, 2048);
  scene.traverse(o => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; });

  plaque(5.2, -19, -PI / 2, 'Consolidation', '2-8-0, first built 1866', 'Eight driving wheels to grip the rail and one small axle to steer. The type took its name from the first of its kind, built for a Pennsylvania coal line in 1866, and became the everyday freight engine of North America. This one is modelled on the Pennsylvania Railroad coal haulers of the 1880s. The square shoulders at the back of the boiler are a Belpaire firebox, which leaves more room for steam above the fire.');
  plaque(5.2, -9, -PI / 2, 'Horseshoe Curve', 'Near Altoona, opened 1854', 'The Allegheny Mountains were too steep to climb head-on, so the Pennsylvania Railroad bent its line right around the head of a valley to gain height gently. Heavy trains needed extra engines in front and often another pushing behind. A long train can have its two ends passing on opposite sides of the valley. Press the red button on the table to send them round.');

  // regulator stand at the rope
  const b = new Builder(), x = 10.9, z = -6.2; b.cyl(M.walnut, .13, .17, .95, x, .48, z, 'y', 24); b.cyl(M.brightwork, .19, .19, .04, x, .97, z, 'y', 28); b.cyl(M.brightwork, .2, .22, .06, x, .03, z, 'y', 28); scene.add(b.build()); solid(x - .2, x + .2, z - .2, z + .2, 1.1);
  const lv = new Builder(); lv.rod(M.rods, .018, V3(0, 0, 0), V3(0, .34, 0)); lv.sphere(M.red, .045, 0, .37, 0); const lever = lv.build(); lever.position.set(x, .98, z); scene.add(lever);
  interact.push({ pos: V3(x, 1.2, z), r: 2.6, label: () => 'Regulator: ' + ['closed', 'easy', 'half', 'full steam'][s.notch], act() { s.notch = (s.notch + 1) % 4; Snd.clink(s.notch); Snd.hiss({ f: 1500, vol: .13, r: .9 }); if (s.notch === 1) toast('No. 1187 is running on rollers'); } });
  interact.push({ pos: V3(AT.x - .9, 3.5, AT.z - 1), r: 5.2, min: .93, label: () => 'Blow the whistle', act() { s.whistle = 1.7; [294, 370, 440].forEach(f => Snd.tone(f, { type: 'triangle', vol: .13, a: .12, hold: 1.4, r: .6, bend: .82 })); Snd.hiss({ f: 1700, q: .8, vol: .09, a: .05, hold: 1.4, r: .4 }); } });
  interact.push({ pos: V3(AT.x - .3, 3.35, AT.z + 1.6), r: 5, min: .955, label: () => 'Ring the bell', act() { for (let i = 0; i < 4; i++) setTimeout(() => Snd.bell(), i * 700); } });
  interact.push({ pos: V3(5.5, 1.1, -12.5), r: 2.7, min: .8, label: () => horseshoe.on ? 'The trains are rounding the curve' : 'Bring Horseshoe Curve to life', act() { if (horseshoe.on) return; horseshoe.start(); Snd.clink(2); Snd.crowd.murmur(); toast('Two pulling, one pushing'); [0, .45, .9].forEach((d, i) => [740, 932].forEach(f => Snd.tone(f, { type: 'triangle', vol: .05, a: .04, hold: i < 2 ? .22 : .55, r: .15, delay: d }))); } });
  horseshoe.onDone = () => { Snd.crowd.cheer(); toast('Over the mountain, and nobody spilled the coal'); };

  const puff = (p, vx, vy, vz, a, k, life) => emit(AT.x + p.x, p.y, AT.z + p.z, vx + (Math.random() - .5) * .5, vy + Math.random() * .5, vz + (Math.random() - .5) * .5, life * (.7 + Math.random() * .5), .28 * k, 2.2 * k, .62, .52, .5, a); let small = 0;
  bays.push(dt => {
    horseshoe.update(dt); if (horseshoe.moving || horseshoe.alive) table.userData.cache.moved = true;
    if (horseshoe.stacks.length && Math.random() < dt * (horseshoe.moving ? 34 : 5)) { const p = horseshoe.stacks[Math.random() * horseshoe.stacks.length | 0]; emit(p.x, p.y, p.z, (Math.random() - .5) * .03, .1 + Math.random() * .06, (Math.random() - .5) * .03, 1.5, .01, .085, .55, .47, .45, .32); }
    if (horseshoe.moving && state.on && (small -= dt) < 0) { small = .2; const l = P.pos.distanceTo(horseshoe.group.position); if (l < 9) Snd.hiss({ f: 1500, q: .9, vol: .035 * (1 - l / 9), a: .006, r: .07 }); }
    lever.rotation.x = lerp(lever.rotation.x, -.5 + s.notch * .35, Math.min(1, dt * 9)); s.speed = lerp(s.speed, [0, 1.3, 2.8, 5][s.notch], Math.min(1, dt * .6)); if (!s.notch && s.speed < .03) s.speed = 0;
    if (s.speed > 0) {
      const a = eng.spin(s.speed * dt / eng.DR), q = Math.floor(a / (PI / 2)); if (s.flip = !s.flip) key.shadow.needsUpdate = true;
      if (q !== s.chuff) { s.chuff = q; if (s.notch) { if (state.on) Snd.chuff(clamp(1.2 - P.pos.distanceTo(AT) / 40, .15, 1) * .85); for (let i = 0; i < 6; i++) puff(eng.stackTop, 0, 3 + s.speed * .16, -.2, .28, 1, 2.6); } }
    }
    if (Math.random() < dt * 4) puff(eng.stackTop, 0, .7, 0, .11, .7, 2.6); if (Math.random() < dt * (s.notch ? 5 : 1)) { const c = eng.cocks; puff(V3((Math.random() < .5 ? -1 : 1) * c.x, c.y, c.z), 0, .15, .3, .12, .5, 1.6); }
    if (s.whistle > 0) { s.whistle -= dt; for (let i = 0; i < 2; i++) puff(eng.whistle, -.2, 3, 0, .3, .4, 1.1); }
  });
  hall.consol = { eng, s, key, table };
}
// The floor only ever reflects the sides of the tables, so leave the landscapes on top out of that picture.
for (const T of [promontory, horseshoe]) T.group.traverse(o => { if (o.isMesh && (T.movers.some(m => { let p = o; while (p && p !== m) p = p.parent; return p; }) || ![M.greenDk, M.walnut, M.brass, M.brightwork].includes(o.material))) o.layers.set(1); });
