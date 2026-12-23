// Rocket's bay: engine, controls, lights, and what the button on her miniature does.
{
  const AT = V3(14, 0, 19.4), eng = buildRocket(), s = { notch: 0, speed: 0, chuff: 0, valve: 0, flip: false }; eng.g.position.copy(AT); scene.add(eng.g); solid(12.8, 15.2, AT.z - 5.1, AT.z + 1.8, 4.6);
  const key = hall.mkSpot(7.4, 8.2, 24.5, 14, 1.6, 18, 150, .56, 2048), table = hall.mkSpot(5.4, 5.4, 19.2, 7.9, 1.1, 17.9, 30, 1.0, 2048);
  scene.traverse(o => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; });
  plaque(5.2, 23, -PI / 2, 'Rocket', '0-2-2, built 1829', 'Built by Robert Stephenson and Company, Rocket won the Rainhill Trials of October 1829. Many small tubes through the boiler made steam quickly, exhaust blown up the chimney pulled the fire along with it, and the pistons drove the wheels directly. Most steam engines that followed kept all three ideas. She has no whistle, because engines did not carry them yet.');
  plaque(5.2, 13, -PI / 2, 'Sankey Viaduct', 'Lancashire, opened 1830', 'Nine sandstone arches carried the Liverpool and Manchester Railway over the Sankey valley. They stand so tall because sailing barges called flats used the canal below, and their masts had to pass underneath. The line opened on 15 September 1830. Press the red button on the table to send the trains across, and again to bring them back.');
  const b = new Builder(), x = 10.9, z = 22.8; b.cyl(M.walnut, .13, .17, .95, x, .48, z, 'y', 24); b.cyl(M.brightwork, .19, .19, .04, x, .97, z, 'y', 28); b.cyl(M.brightwork, .2, .22, .06, x, .03, z, 'y', 28); scene.add(b.build()); solid(x - .2, x + .2, z - .2, z + .2, 1.1);
  const lv = new Builder(); lv.rod(M.rods, .018, V3(0, 0, 0), V3(0, .34, 0)); lv.sphere(M.red, .045, 0, .37, 0); const lever = lv.build(); lever.position.set(x, .98, z); scene.add(lever);
  interact.push({ pos: V3(x, 1.2, z), r: 2.6, label: () => 'Regulator: ' + ['closed', 'easy', 'half', 'full steam'][s.notch], act() { s.notch = (s.notch + 1) % 4; Snd.clink(s.notch); Snd.hiss({ f: 2200, vol: .1, r: .6 }); if (s.notch === 1) toast('Rocket is running on rollers'); } });
  interact.push({ pos: V3(AT.x - .3, 2.3, AT.z), r: 5, min: .94, label: () => 'Lift the safety valve', act() { s.valve = 1.6; Snd.hiss({ f: 3400, q: .6, vol: .2, a: .04, hold: 1.2, r: .6 }); } });
  interact.push({ pos: V3(5.5, 1.1, 19.5), r: 2.7, min: .8, label: () => sankey.moving ? 'The trains are crossing' : sankey.goal ? 'Bring the trains back' : 'Bring the Sankey Viaduct to life', act() { if (sankey.moving) return; sankey.start(); Snd.clink(2); Snd.crowd.murmur(); toast(sankey.goal ? 'Opening day, 1830' : 'And back again'); setTimeout(() => Snd.crowd.cheer(), 7000); } });
  sankey.onDone = () => { Snd.crowd.cheer(); };
  const puff = (p, vx, vy, vz, a, k, life) => emit(AT.x + p.x, p.y, AT.z + p.z, vx + (Math.random() - .5) * .4, vy + Math.random() * .4, vz + (Math.random() - .5) * .4, life * (.7 + Math.random() * .5), .2 * k, 1.6 * k, .8, .7, .66, a); let small = 0;
  // The table is rich enough to be worth skipping whenever neither it nor its reflection is in view.
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere(V3(7.6, 1.2, 18), 4.4), glint = new THREE.Sphere(V3(7.6, -1.2, 18), 4.4); let age0 = 0;
  bays.push(dt => {
    if ((age0 += dt) > 1) { camera.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const see = fr.intersectsSphere(ball) || fr.intersectsSphere(glint); if (see && !sankey.group.visible) table.shadow.needsUpdate = key.shadow.needsUpdate = true; sankey.group.visible = see; }
    const far = camera.position.distanceTo(sankey.group.position); sankey.grass.visible = far < 15; // single blades cannot be seen from across the hall
    sankey.update(dt); if (sankey.moving || sankey.alive) table.userData.cache.moved = true;
    if (Math.random() < dt * (sankey.moving ? 26 : 4)) { const p = sankey.stacks[Math.random() * 2 | 0]; emit(p.x, p.y, p.z, (Math.random() - .5) * .02, .07 + Math.random() * .05, (Math.random() - .5) * .02, 1.5, .007, .075, .72, .66, .62, .26); }
    if (sankey.moving && state.on && (small -= dt) < 0) { small = .24; if (far < 9) Snd.hiss({ f: 1900, q: .9, vol: .03 * (1 - far / 9), a: .006, r: .06 }); }
    lever.rotation.x = lerp(lever.rotation.x, -.5 + s.notch * .35, Math.min(1, dt * 9)); s.speed = lerp(s.speed, [0, 1.2, 2.8, 5.5][s.notch], Math.min(1, dt * .8)); if (!s.notch && s.speed < .03) s.speed = 0;
    if (s.speed > 0) { const a = eng.spin(s.speed * dt / eng.DR), q = Math.floor(a / (PI / 2)); if (s.flip = !s.flip) key.shadow.needsUpdate = true; if (q !== s.chuff) { s.chuff = q; if (s.notch) { if (state.on) Snd.chuff(clamp(1.1 - P.pos.distanceTo(AT) / 34, .12, 1) * .5); for (let i = 0; i < 4; i++) puff(eng.stackTop, 0, 2.2, -.1, .22, .8, 2); } } }
    if (Math.random() < dt * 3) puff(eng.stackTop, 0, .6, 0, .09, .6, 2.4); if (s.valve > 0) { s.valve -= dt; for (let i = 0; i < 2; i++) puff(eng.valve, 0, 2.6, 0, .28, .4, 1); }
  });
  hall.rocket = { eng, s, key, table };
}
