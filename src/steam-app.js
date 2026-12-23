// Walking around the Steam Hall and working the exhibits. Movement matches the first museum exactly.
const BAY = V3(-14, 0, 17); // origin of the American on her track
const jupiter = buildAmerican(); jupiter.g.position.copy(BAY); scene.add(jupiter.g); solid(-15.4, -12.6, 7.4, 24.2, 4.2);

const bays = []; // later bays add their own per-frame work here
plaque(-5.2, 22, PI / 2, 'The American', '4-4-0, built from the 1830s', 'Four small wheels to steer, four tall ones to drive, and a frame loose enough to ride rough new track. For half a century this was simply what an American locomotive looked like. This one is modelled on Central Pacific No. 60, Jupiter, which burned wood. Hence the great balloon stack, built to catch sparks.');
plaque(-5.2, 12, PI / 2, 'Golden Spike', 'Promontory Summit, 1869', 'On 10 May 1869 the Central Pacific and the Union Pacific met in the Utah desert, joining the first railroad across the American West. Jupiter came from the west and coal-burning No. 119 from the east. Press the red button on the table to bring them together.');
for (const s of SHEETED) { const [x, z, t, sub] = s.sign; plaque(x, z, x < 0 ? PI / 2 : x < 5 ? 0 : -PI / 2, t, sub, s.text, 'Being prepared for display'); }

// Brass control stand at the rope beside the engine
{
  const b = new Builder(), x = -11.1, z = 24.6; b.cyl(M.walnut, .13, .17, .95, x, .48, z, 'y', 24); b.cyl(M.brightwork, .19, .19, .04, x, .97, z, 'y', 28); b.cyl(M.brightwork, .2, .22, .06, x, .03, z, 'y', 28); scene.add(b.build()); solid(x - .2, x + .2, z - .2, z + .2, 1.1);
  const lv = new Builder(); lv.rod(M.rods, .018, V3(0, 0, 0), V3(0, .34, 0)); lv.sphere(M.red, .045, 0, .37, 0); state.lever = lv.build(); state.lever.position.set(x, .98, z); scene.add(state.lever);
  interact.push({ pos: V3(x, 1.2, z), r: 2.6, label: () => 'Regulator: ' + ['closed', 'easy', 'half', 'full steam'][state.notch], act() { state.notch = (state.notch + 1) % 4; Snd.clink(state.notch); Snd.hiss({ f: 1800, vol: .12, r: .8 }); if (state.notch === 1) toast('Jupiter is running on rollers'); } });
}
interact.push({ pos: V3(-12.8, 3.4, 14), r: 5.2, min: .93, label: () => 'Blow the whistle', act() { state.whistle = 1.5; [392, 494, 587].forEach(f => Snd.tone(f, { type: 'triangle', vol: .12, a: .1, hold: 1.2, r: .6, bend: .84 })); Snd.hiss({ f: 2100, q: .8, vol: .08, a: .05, hold: 1.2, r: .4 }); } });
interact.push({ pos: V3(-13.8, 2.95, 18.3), r: 5, min: .955, label: () => 'Ring the bell', act() { for (let i = 0; i < 4; i++) setTimeout(() => Snd.bell(), i * 620); } });
const button = V3(-5.5, 1.1, 15.5);
interact.push({ pos: button, r: 2.7, min: .8, label: () => promontory.moving ? 'The trains are moving' : promontory.goal ? 'Wave the trains goodbye' : 'Bring Promontory Summit to life', act() { if (promontory.moving) return; promontory.goal = promontory.goal ? 0 : 1; Snd.clink(2); Snd.crowd.murmur(); toast(promontory.goal ? 'Did that one just move?' : 'Off they go. Back to being figurines'); [880, 1046].forEach(f => Snd.tone(f, { type: 'triangle', vol: .06, a: .05, hold: .35, r: .2 })); } });
promontory.onMeet = () => { Snd.crowd.hooray(); const p = promontory.spikeWorld(); for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, s = .1 + Math.random() * .35; emit(p.x, p.y, p.z, Math.cos(a) * s, .3 + Math.random() * .5, Math.sin(a) * s, .5 + Math.random() * .6, .014, .003, 4, 2.4, .8, 1, 1.1); } Snd.tone(1760, { vol: .16, r: 1.4 }); Snd.tone(2637, { vol: .08, r: 1.1, delay: .05 }); [0, .16, .3, .62, .74].forEach(d => Snd.tone(1100, { vol: .05, hold: .05, r: .03, delay: 1.2 + d })); toast('The telegraph sends one word to the nation: DONE'); };


function steam(p, vx, vy, vz, a = .3, s = 1, life = 2.2) { emit(BAY.x + p.x, p.y, BAY.z + p.z, vx + (Math.random() - .5) * .5, vy + Math.random() * .5, vz + (Math.random() - .5) * .5, life * (.7 + Math.random() * .5), .26 * s, 2.1 * s, .8, .66, .62, a); }

// ---------- loop ----------
TOUR.update(0); let last = performance.now(), T = 0, slow = 0, frames = 0, acc = 0; GFX.auto = true;
function update(dt, real = dt) {
  T += dt;
  if (state.on) { movePlayer(dt); placeCamera(); pickTarget(); if (cardPos && cardPos.distanceTo(P.pos) > 2.2) { $('card').classList.remove('show'); cardPos = null; } }
  else if (!state.t0 && TOUR.update(Math.min(real, .2))) begin(); // by the real clock, so a slow computer gets fewer frames and not slow motion
  hall.clock(); hall.dust.uniforms.t.value = T; promontory.update(dt); if (promontory.moving || promontory.alive) hall.table.userData.cache.moved = true;
  if (Math.random() < dt * (promontory.moving ? 22 : 5)) { const p = promontory.stacks[Math.random() * 2 | 0]; emit(p.x, p.y, p.z, (Math.random() - .5) * .03, .1 + Math.random() * .06, (Math.random() - .5) * .03, 1.4, .012, .09, .7, .6, .56, .3); }
  // Jupiter
  state.heat = lerp(state.heat, state.notch ? 1 : .35, Math.min(1, dt)); M.fire.emissiveIntensity = state.heat * 4 * (1 + Math.sin(T * 17) * .12 + Math.sin(T * 29) * .1);
  state.lever.rotation.x = lerp(state.lever.rotation.x, -.5 + state.notch * .35, Math.min(1, dt * 9)); state.speed = lerp(state.speed, [0, 1.8, 4, 7.5][state.notch], Math.min(1, dt * .7)); if (!state.notch && state.speed < .03) state.speed = 0;
  if (state.speed > 0) {
    const a = jupiter.spin(state.speed * dt / jupiter.DR), q = Math.floor(a / (PI / 2)); if (state.flip = !state.flip) hall.key.shadow.needsUpdate = true;
    if (q !== state.chuff) { state.chuff = q; if (state.on && state.notch) Snd.chuff(clamp(1.2 - P.pos.distanceTo(BAY) / 40, .15, 1) * .75); if (state.notch) for (let i = 0; i < 6; i++) steam(jupiter.stackTop, 0, 2.8 + state.speed * .16, -.2, .26, 1, 2.6); }
  }
  if (Math.random() < dt * 4) steam(jupiter.stackTop, 0, .7, 0, .1, .7, 2.6); if (Math.random() < dt * (state.notch ? 5 : 1)) { const c = jupiter.cocks; steam(V3((Math.random() < .5 ? -1 : 1) * c.x, c.y, c.z), 0, .15, .3, .12, .5, 1.6); }
  if (state.whistle > 0) { state.whistle -= dt; for (let i = 0; i < 2; i++) steam(jupiter.whistle, .2, 3, 0, .3, .4, 1.1); }
  for (const f of bays) f(dt); updateParticles(dt);
}
function loop(now) {
  requestAnimationFrame(loop); if (!frameDue(now)) return; const real = (now - last) / 1000; last = now; update(clamp(real, 0, .05), real);
  pMat.uniforms.h.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360)); renderFrame();
  if (GFX.auto && state.on && real < .25 && document.hasFocus()) { acc += real; if (++frames === 90) { const ms = acc / 90 * 1000; frames = acc = 0; if (ms > 24 && ++slow > 1) { slow = 0; if (GFX.scale > .65) { GFX.scale -= .17; resize(); } else GFX.reflect = false; } } }
}
resize(); renderer.shadowMap.autoUpdate = true;
{ // photograph the hall from beside the engine, so her paint and brass reflect dusk windows and lamplight
  const pm = new THREE.PMREMGenerator(renderer), hide = [floorMesh, jupiter.g, promontory.group, pMesh]; hide.forEach(o => o.visible = false);
  scene.environment = pm.fromScene(scene, 0, .1, 300, { position: V3(-9, 2.6, 18) }).texture; hide.forEach(o => o.visible = true);
  scene.traverse(o => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; });
}
requestAnimationFrame(loop);
