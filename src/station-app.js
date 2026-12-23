// The turntable show: one engine at a time, in order of date. Loaded last.
// The stage has a tall curved screen round its back. Half a turn puts the screen between the visitors and the stage,
// the next exhibit is put in place behind it, and the second half of the turn reveals it.
const disc = new THREE.Group(), stage = new THREE.Group(); stage.add(disc); scene.add(stage);
{
  const b = new Builder(), { R, SHELL, OPEN, DAIS } = ST, A = PI - OPEN; // the screen covers -A..A, measured from the back
  const top = new THREE.Mesh(new THREE.CircleGeometry(R, 96), std(0xffffff, .4, 0, { map: canvasTex(2048, 2048, (g, w) => {
    const c = w / 2; g.fillStyle = '#3c2415'; g.fillRect(0, 0, w, w); g.translate(c, c); for (const [r0, r1, n, l] of [[1, .74, 48, 25], [.7, .4, 32, 31], [.36, 0, 16, 24]]) for (let i = 0; i < n; i++) { g.fillStyle = `hsl(${24 + rnd() * 5},${42 + rnd() * 8}%,${l + rnd() * 7}%)`; g.beginPath(); g.arc(0, 0, r0 * c, i / n * TAU, (i + 1) / n * TAU + .004); g.arc(0, 0, r1 * c, (i + 1) / n * TAU + .004, i / n * TAU, true); g.fill(); }
    g.setTransform(1, 0, 0, 1, 0, 0); speckle(g, w, w, 16000, .08); }) })); top.rotation.x = -PI / 2; top.position.y = .02; top.receiveShadow = true; disc.add(top); for (const r of [R * .985, R * .72, R * .38]) { const m = new THREE.Mesh(new THREE.RingGeometry(r - .17, r + .17, 128), K.gold); m.rotation.x = -PI / 2; m.position.y = .026; m.receiveShadow = true; disc.add(m); }
  // the screen: pleated velvet inside, walnut and gold outside
  const skin = (r, y0, y1, mat, wave) => { const N = 420, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const a = lerp(-A, A, i / N), q = r + (wave ? .09 * Math.sin(a * 62) + .04 * Math.sin(a * 23 + 1) : 0); pos.push(Math.cos(a) * q, y0, Math.sin(a) * q, Math.cos(a) * q, y1, Math.sin(a) * q); uv.push(a * 3, 0, a * 3, 3); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k, k + 1, k - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const wood = std(0x5a3420, .45, .05, { side: THREE.DoubleSide }); b.add(skin(SHELL - .2, .03, 7.6, null, true), K.velvet); b.add(skin(SHELL, .02, 7.7), wood);
  for (const [r, y, t, m] of [[SHELL + .04, .16, .14, K.oak], [SHELL + .04, 1.5, .05, K.gold], [SHELL + .04, 6.7, .06, K.gold], [SHELL - .05, 7.7, .2, K.gold]]) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 61 }, (_, i) => { const a = lerp(-A, A, i / 60); return V3(Math.cos(a) * r, y, Math.sin(a) * r); })), 180, t, 8), m);
  for (let i = 0; i <= 14; i++) { const a = lerp(-A, A, i / 14), x = Math.cos(a) * (SHELL + .06), z = Math.sin(a) * (SHELL + .06); b.cyl(K.gold, .11, .13, 7.5, x, 3.8, z, 'y', 12); b.sphere(K.gold, .22, x, 7.95, z); if (i < 14) { const m = a + A / 14, q = SHELL + .05; b.add(new THREE.TorusGeometry(.62, .05, 8, 32), K.gold, Math.cos(m) * q, 4.3, Math.sin(m) * q, 0, PI / 2 - m); b.sphere(K.gold, .2, Math.cos(m) * q, 4.3, Math.sin(m) * q, 1, 1, 1); } }
  { const t = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); wingedWheel(g, w / 2, h / 2, 56); }, [1, 1]), mat = std(0xffd98a, .4, .6, { map: t, transparent: true, alphaTest: .3 }); for (let i = 0; i < 14; i++) { const a = -A + (i + .5) * A / 7, m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), mat); m.position.set(Math.cos(a) * (SHELL + .1), 5.75, Math.sin(a) * (SHELL + .1)); m.rotation.y = PI / 2 - a; disc.add(m); } }
  // the block the engine stands on
  b.box(K.oak, 4.2, DAIS, 26.8, 3, DAIS / 2, 0); b.box(K.gold, 4.3, .06, 26.9, 3, DAIS - .04, 0); b.box(K.gold, 4.3, .05, 26.9, 3, .1, 0); for (let i = 0; i < 13; i++) b.box(K.velvet, .03, DAIS - .3, 1.7, .89, DAIS / 2, -12.6 + i * 2.1); for (let z = -13.1; z < 13.3; z += .62) b.box(M.wood, 2.4, .05, .24, 3, DAIS + .02, z); for (const s of [-1, 1]) b.box(M.steel, .07, .1, 26.7, 3 + s * .76, DAIS + RAIL - .05, 0);
  disc.add(b.build());
}
solids.push({ x0: .9, x1: 5.1, z0: -13.4, z1: 13.4, bottom: 0, top: () => 5 }, { x0: -6.3, x1: -2.1, z0: -6.85, z1: .45, bottom: 0, top: () => 1.05 });

// ---------- the exhibits, oldest first ----------
const EX = [];
const TX = -4.2, TZ = -3.2, EX_X = 3, regulator = ['closed', 'easy', 'half', 'full steam'];
function exhibit(o) {
  const i = EX.length, at = V3(EX_X, ST.DAIS, o.z), g = new THREE.Group(), s = o.s = { notch: 0, speed: 0, chuff: 0, blow: 0, flip: false }, on = () => turn.i === i && !turn.on, eng = o.eng, t = o.table;
  const lever = new Builder(), stand = new Builder(), LX = -.1, LZ = o.leverZ; Object.assign(o, { g, at, i }); disc.add(g);
  eng.g.position.copy(at); g.add(eng.g); const old = t.group.matrixWorld.clone().invert(); t.group.position.set(TX, 0, TZ); t.group.rotation.y = -PI / 2; g.add(t.group); t.group.updateWorldMatrix(true, true); for (const v of t.stacks) v.applyMatrix4(old).applyMatrix4(t.group.matrixWorld); t.group.traverse(m => m.layers.set(1)); // too small to matter in the floor reflection
  stand.lathe(M.walnut, [[.2, 0], [.2, .06], [.13, .12], [.11, .8], [.17, .92]], LX, 0, LZ); stand.cyl(M.brightwork, .19, .19, .04, LX, .94, LZ, 'y', 28); lever.rod(M.rods, .018, V3(0, 0, 0), V3(0, .34, 0)); lever.sphere(M.red, .045, 0, .37, 0); o.lever = lever.build(); o.lever.position.set(LX, .95, LZ); g.add(stand.build(), o.lever);
  for (const [x, z, ...text] of [[-2.6, 3.1, ...o.about], [-7.5, -7.6, ...o.scene]]) { const p = plaque(x, z, -PI / 2, ...text); solids.pop(); g.add(p.g); p.item.when = on; p.g.traverse(m => { if (m.material && m.material.map && m.geometry.type === 'PlaneGeometry') { m.material.color.setScalar(x > -5 ? .3 : .8); m.material.roughness = .95; m.material.metalness = 0; } }); }
  const press = (pos, r, min, label, act) => interact.push({ pos, r, min, label, act, when: on });
  press(V3(LX, 1.2, LZ), 2.7, .84, () => 'Regulator: ' + regulator[s.notch], () => { s.notch = (s.notch + 1) % 4; Snd.clink(s.notch); Snd.hiss({ f: 1800, vol: .12, r: .8 }); if (s.notch === 1) toast(o.running); });
  press(at.clone().add(eng.whistle || eng.valve), 7.5, .95, () => o.blowLabel, () => { s.blow = 1.6; o.blow(); }); press(V3(TX - 2.1, 1.1, TZ + 1.5), 2.7, .8, o.pressLabel, o.press);
  EX.push(o);
}
const chirp = (...f) => f.forEach(q => Snd.tone(q, { type: 'triangle', vol: .06, a: .05, hold: .35, r: .2 })), whistle = f => () => { f.forEach(q => Snd.tone(q, { type: 'triangle', vol: .12, a: .1, hold: 1.3, r: .6, bend: .83 })); Snd.hiss({ f: 1900, q: .8, vol: .08, a: .05, hold: 1.3, r: .4 }); };
const turn = { i: 0, to: 0, dir: 1, t: 0, on: false, swapped: true, SECS: 8.5, n: 0, cue: 0 };
exhibit({ name: 'ROCKET', year: '1829', eng: buildRocket(), table: sankey, z: 5, leverZ: 5.6, key: 480, lamp: 44, running: 'Rocket is running on rollers', blowLabel: 'Lift the safety valve', blow: () => Snd.hiss({ f: 3400, q: .6, vol: .2, a: .04, hold: 1.2, r: .6 }), speeds: [0, 1.2, 2.8, 5.5],
  about: ['Rocket', '0-2-2, built 1829', 'Built by Robert Stephenson and Company, Rocket won the Rainhill Trials of October 1829. Many small tubes through the boiler made steam quickly, exhaust blown up the chimney pulled the fire along with it, and the pistons drove the wheels directly. Most steam engines that followed kept all three ideas. She has no whistle, because engines did not carry them yet.'],
  scene: ['Sankey Viaduct', 'Lancashire, opened 1830', 'Nine sandstone arches carried the Liverpool and Manchester Railway over the Sankey valley. They stand so tall because sailing barges called flats used the canal below, and their masts had to pass underneath. The line opened on 15 September 1830. Press the red button on the table to send the trains across, and again to bring them back.'],
  pressLabel: () => sankey.moving ? 'The trains are crossing' : sankey.goal ? 'Bring the trains back' : 'Bring the Sankey Viaduct to life', press() { if (sankey.moving) return; sankey.start(); Snd.clink(2); Snd.crowd.murmur(); toast(sankey.goal ? 'Opening day, 1830' : 'And back again'); } });
exhibit({ name: 'THE AMERICAN', year: '1868', eng: buildAmerican(), table: promontory, z: 1.35, leverZ: 7, key: 1050, lamp: 40, running: 'Jupiter is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([392, 494, 587]), speeds: [0, 1.8, 4, 7.5],
  about: ['The American', '4-4-0, built from the 1830s', 'Four small wheels to steer, four tall ones to drive, and a frame loose enough to ride rough new track. For half a century this was simply what an American locomotive looked like. This one is modelled on Central Pacific No. 60, Jupiter, which burned wood. Hence the great balloon stack, built to catch sparks.'],
  scene: ['Golden Spike', 'Promontory Summit, 1869', 'On 10 May 1869 the Central Pacific and the Union Pacific met in the Utah desert, joining the first railroad across the American West. Jupiter came from the west and coal-burning No. 119 from the east. Press the red button on the table to bring them together.'],
  pressLabel: () => promontory.moving ? 'The trains are moving' : promontory.goal ? 'Wave the trains goodbye' : 'Bring Promontory Summit to life', press() { if (promontory.moving) return; promontory.goal = promontory.goal ? 0 : 1; Snd.clink(2); Snd.crowd.murmur(); chirp(880, 1046); toast(promontory.goal ? 'Did that one just move?' : 'Off they go. Back to being figurines'); } });
exhibit({ name: 'CONSOLIDATION', year: '1880s', eng: buildConsolidation(), table: horseshoe, z: 2.05, leverZ: 7.4, key: 1050, lamp: 42, running: 'No. 1187 is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([294, 370, 440]), speeds: [0, 1.3, 2.8, 5],
  about: ['Consolidation', '2-8-0, first built 1866', 'Eight driving wheels to grip the rail and one small axle to steer. The type took its name from the first of its kind, built for a Pennsylvania coal line in 1866, and became the everyday freight engine of North America. This one is modelled on the Pennsylvania Railroad coal haulers of the 1880s. The square shoulders at the back of the boiler are a Belpaire firebox, which leaves more room for steam above the fire.'],
  scene: ['Horseshoe Curve', 'Near Altoona, opened 1854', 'The Allegheny Mountains were too steep to climb head-on, so the Pennsylvania Railroad bent its line right around the head of a valley to gain height gently. Heavy trains needed extra engines in front and often another pushing behind. A long train can have its two ends passing on opposite sides of the valley. Press the red button on the table to send them round.'],
  pressLabel: () => horseshoe.on ? 'The trains are rounding the curve' : 'Bring Horseshoe Curve to life', press() { if (horseshoe.on) return; horseshoe.start(); Snd.clink(2); Snd.crowd.murmur(); chirp(740, 932); toast('Two pulling, one pushing'); } });
exhibit({ name: 'BERKSHIRE', year: '1925', eng: buildBerkshire(), table: berkshires, z: .3, leverZ: 7.8, key: 560, lamp: 13, running: 'No. 765 is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([262, 330, 392, 494]), speeds: [0, 1.6, 3.6, 7],
  about: ['Berkshire', '2-8-4, first built 1925', 'The first Berkshire introduced what its builder, Lima, called Super-Power: a firebox big enough to make steam as fast as the engine could use it, so a freight train could be heavy and quick at once. Four small wheels at the back carry the extra weight. This one is modelled on Nickel Plate Road 765 of 1944, and is shown without her tender.'],
  scene: ['The Berkshires', 'Western Massachusetts, 1925', 'The first engine of the type was tried out on the Boston and Albany Railroad, whose line climbs through the Berkshire hills. She did so well there that the whole type took the name of the hills. Press the red button on the table to send her over the river.'],
  pressLabel: () => berkshires.on ? 'The trains are running' : 'Send the trains through the snow', press() { if (berkshires.on) return; berkshires.start(); Snd.clink(2); Snd.crowd.murmur(); chirp(620, 780); toast('Fresh snow, and a heavy train'); } });
exhibit({ name: 'BIG BOY', year: '1941', eng: buildBigBoy(), table: sherman, z: 0, leverZ: 7.8, key: 600, lamp: 26, running: 'No. 4014 is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([208, 262, 311, 415]), speeds: [0, 1.4, 3.2, 6.5],
  about: ['Big Boy', '4-8-8-4, built 1941 to 1944', 'Two sets of eight driving wheels under one boiler, with the front set hinged so she could follow a curve. Union Pacific had twenty-five of them, built to lift heavy freight over the mountains of Utah and Wyoming. This is No. 4014, which was restored and steamed again in 2019. With her tender she is about 40 metres long, so the tender had to stay outside.'],
  scene: ['Sherman Hill', 'Wyoming, 1940s', 'West of Cheyenne the Union Pacific climbs to its highest point across bare, windy country. The track lies on pink gravel dug from the hill itself, and wooden fences keep the snow from drifting over the rails. Press the red button on the table to send a train of yellow refrigerator cars up the grade.'],
  pressLabel: () => sherman.on ? 'The trains are running' : 'Send the trains over the hill', press() { if (sherman.on) return; sherman.start(); Snd.clink(2); Snd.crowd.murmur(); chirp(620, 780); toast('Twelve cars of fruit, and one very big engine'); } });
berkshires.onDone = sherman.onDone = () => { Snd.crowd.cheer(); toast('Over the top, right on time'); }; sankey.onDone = () => Snd.crowd.cheer(); horseshoe.onDone = () => { Snd.crowd.cheer(); toast('Over the mountain, and nobody spilled the coal'); }; promontory.onMeet = () => { Snd.crowd.hooray(); Snd.tone(1760, { vol: .16, r: 1.4 }); toast('The telegraph sends one word to the nation: DONE'); };

// ---------- lamps on the stage ----------
const key = mkSpot(-5.5, 9.2, 8, EX_X, 2.4, 1, 170, .86, 2048), lamp = mkSpot(TX - 1.3, 5.6, TZ, TX, .9, TZ, 30, .98, 2048), fill = new THREE.SpotLight(0xffb878, 170, 26, .85, .9, 1.7); fill.position.set(-7, 8.6, -9); fill.target.position.set(EX_X, 1.8, -5); scene.add(fill, fill.target);

// ---------- the board above the stage, and the desk with the two buttons ----------
const board = (() => {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 300; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.5), std(0xffffff, .5, 0, { map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .35 })), b = new Builder(); m.position.set(-4.2, 8.75, 0); m.rotation.y = -PI / 2; scene.add(m); b.box(K.oak, .1, 1.7, 8.2, -4.14, 8.75, 0); for (const s of [-1, 1]) b.rod(M.brass, .03, V3(-4.14, 9.5, s * 3), V3(-4.14, ST.CEIL, s * 3)); stage.add(b.build());
  return (year, name, i) => { const g = c.getContext('2d'); g.fillStyle = '#0f2b21'; g.fillRect(0, 0, 1600, 300); goldBorder(g, 1600, 300, 16); g.textAlign = 'center'; g.textBaseline = 'middle'; const text = i < 0 ? name : `${year}  ·  ${name}`; fitFont(g, text, 1300, 118, 'bold'); g.fillStyle = goldFill(g, 70, 190); g.fillText(text, 800, 128); EX.forEach((_, k) => { g.beginPath(); g.arc(800 + (k - (EX.length - 1) / 2) * 70, 226, 13, 0, TAU); g.lineWidth = 4; g.strokeStyle = '#d9a94a'; g.stroke(); if (k === i) { g.fillStyle = '#ffdf90'; g.fill(); } }); tex.needsUpdate = true; };
})();
const DESK = -16.4, glow = [-1, 1].map(s => {
  const mat = std(0x7a1512, .35, .1, { emissive: 0xff5a20, emissiveIntensity: 0 }), m = new THREE.Mesh(new THREE.CylinderGeometry(.115, .125, .07, 32), mat); m.position.set(DESK - .06, 1.075, s * .3); m.rotation.z = .3; scene.add(m);
  const a = new THREE.Mesh(new THREE.CircleGeometry(.075, 3), std(0xfff0c8, .5, 0, { emissive: 0xffe0a0, emissiveIntensity: .5 })); a.position.set(DESK - .072, 1.114, s * .3); a.quaternion.setFromEuler(new THREE.Euler(0, 0, .3)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, s > 0 ? -PI / 2 : PI / 2))); scene.add(a);
  interact.push({ pos: V3(DESK - .06, 1.1, s * .3), r: 2.3, min: .9, label: () => turn.on ? 'The floor is turning' : !EX[turn.i + s] ? (s < 0 ? 'This is where the story starts' : 'This is where the story ends') : s < 0 ? `Back to ${EX[turn.i - 1].year}` : `On to ${EX[turn.i + 1].year}`, act: () => go(s) }); return { s, mat, m };
});
{ const b = new Builder(); b.box(K.oak, .5, .96, 1.3, DESK, .48, 0); b.box(K.marble, .62, .07, 1.44, DESK, 1.0, 0, 0, 0, .3); b.box(K.gold, .02, .55, .95, DESK - .26, .5, 0); b.box(K.oak, .03, .45, .85, DESK - .265, .5, 0); stage.add(b.build()); solid(DESK - .3, DESK + .3, -.72, .72, 1.2); }

// ---------- turning ----------
// Only ever one step: there is no way to name an engine further along, and the ends do not join up.
const onDisc = () => Math.hypot(P.pos.x, P.pos.z) < ST.R + .35;
function go(d) {
  if (turn.on) return; if (!EX[turn.i + d]) { Snd.clink(0); toast(d < 0 ? 'Rocket is the first. There is nothing before her' : 'Big Boy is the last. After her came the diesels'); return; }
  if (onDisc()) { toast('Please step off the turntable first'); return; }
  Object.assign(turn, { to: turn.i + d, dir: d, t: 0, on: true, swapped: false }); for (const e of EX) e.s.notch = 0; Snd.clink(2); Snd.bell(); Snd.hiss({ f: 130, q: .8, vol: .5, a: 1.2, hold: turn.SECS - 3, r: 1.6 }); Snd.hiss({ f: 420, q: 3, vol: .06, a: 1, hold: turn.SECS - 3, r: 1.4 }); board('', 'PLEASE STAND CLEAR', -1);
}
function show(i) { turn.i = i; for (const e of EX) e.g.visible = e.i === i; watchShadows(lamp, EX[i].table); lamp.userData.cache.group = EX[i].table.group; key.shadow.needsUpdate = lamp.shadow.needsUpdate = true; }
// The auctioneer uses a voice already on the computer, never one fetched from the internet. Silent if there is none.
const AUCTIONEER = true;
function announce(x) {
  for (const d of [.1, .36]) { Snd.tone(210, { type: 'triangle', vol: .3, r: .1, delay: d }); Snd.hiss({ f: 900, vol: .3, r: .05, delay: d }); }
  const S = window.speechSynthesis; if (!AUCTIONEER || !S) return; const v = S.getVoices().filter(q => q.localService && /^en/i.test(q.lang)); if (!v.length) return;
  const u = new SpeechSynthesisUtterance(`Lot ${x.i + 1}. ${x.year}. ${x.name.toLowerCase()}.`); u.voice = v.find(q => /en-GB/i.test(q.lang)) || v[0]; u.rate = .92; u.pitch = .85; u.volume = .7; S.cancel(); setTimeout(() => S.speak(u), 700);
}
function updateTurn(dt) {
  turn.cue = Math.max(0, turn.cue - dt / 3);
  if (!turn.on) return; turn.t = Math.min(1, turn.t + dt / turn.SECS); const t = turn.t, e = t * t * t * (t * (t * 6 - 15) + 10); disc.rotation.y = -turn.dir * TAU * e;
  if (!turn.swapped && e >= .5) { turn.swapped = true; show(turn.to); }
  if (turn.n++ % 2 === 0) key.shadow.needsUpdate = lamp.shadow.needsUpdate = true;
  if (t === 1) { turn.on = false; disc.rotation.y = 0; key.shadow.needsUpdate = lamp.shadow.needsUpdate = true; const x = EX[turn.i]; board(x.year, x.name, turn.i); Snd.clink(1); Snd.hiss({ f: 1500, vol: .12, r: .9 }); turn.cue = 1; announce(x); }
}
blockers.push((x, z) => { const r = Math.hypot(x, z); if (turn.on) return r < ST.R + .25; if (r < ST.SHELL - .6 || r > ST.R + .3) return false; return Math.abs(Math.atan2(z, -x)) > ST.OPEN - .04; });

// ---------- opening view, and the loop ----------
Object.assign(P.pos, { x: ST.XC, y: 0, z: 25.6 }); P.yaw = 0; P.pitch = .07;
const TOUR = { gliding: false, enter() { this.gliding = true; }, cancel() { this.gliding = false; }, update() { P.yaw = 0; placeCamera(); return this.gliding && !(this.gliding = false); } };
let last = performance.now(), T = 0, mood = 0, slow = 0, frames = 0, acc = 0, calm = 0, retry = true; GFX.auto = true; GFX.mirrorDiv = 4;
function puff(e, p, vy, a, k, life) { emit(e.at.x + p.x, e.at.y + p.y, e.at.z + p.z, (Math.random() - .5) * .5, vy + Math.random() * .4, (Math.random() - .5) * .5, life * (.7 + Math.random() * .5), .24 * k, 1.9 * k, .74, .64, .6, a); }
function updateExhibit(dt) {
  const e = EX[turn.i], s = e.s, t = e.table, still = !turn.on; t.update(dt); if (t.moving || t.alive) { if (still) lamp.userData.cache.moved = true; if (still && t.stacks.length && Math.random() < dt * (t.moving ? 28 : 4)) { const p = t.stacks[Math.random() * t.stacks.length | 0]; emit(p.x, p.y, p.z, (Math.random() - .5) * .03, .09 + Math.random() * .05, (Math.random() - .5) * .03, 1.5, .009, .08, .66, .58, .55, .28); } }
  e.lever.rotation.z = lerp(e.lever.rotation.z, .5 - s.notch * .35, Math.min(1, dt * 9)); s.speed = lerp(s.speed, e.speeds[s.notch], Math.min(1, dt * .7)); if (!s.notch && s.speed < .03) s.speed = 0;
  if (s.speed > 0) { const a = e.eng.spin(s.speed * dt / e.eng.DR), q = Math.floor(a / (PI / 2)); if (s.flip = !s.flip) key.shadow.needsUpdate = true; if (q !== s.chuff) { s.chuff = q; if (s.notch && still) { if (state.on) Snd.chuff(clamp(1.2 - P.pos.distanceTo(e.at) / 34, .1, 1) * .7); for (let i = 0; i < 5; i++) puff(e, e.eng.stackTop, 2.6, .24, 1, 2.4); } } }
  if (still) { if (Math.random() < dt * 3.5) puff(e, e.eng.stackTop, .7, .1, .7, 2.6); if (s.blow > 0) { s.blow -= dt; for (let i = 0; i < 2; i++) puff(e, e.eng.whistle || e.eng.valve, 2.8, .28, .4, 1.1); } }
  M.fire.emissiveIntensity = (s.notch ? 4 : 1.6) * (1 + Math.sin(T * 17) * .12 + Math.sin(T * 29) * .1);
}
function update(dt) {
  T += dt; if (state.on) { movePlayer(dt); placeCamera(); pickTarget(); if (cardPos && cardPos.distanceTo(P.pos) > 2.2) { $('card').classList.remove('show'); cardPos = null; } } else if (!state.t0 && TOUR.update()) begin();
  tickClocks(); if (state.on) ambience(dt); updateTurn(dt); updateExhibit(dt); updateParticles(dt); for (const g of glow) g.mat.emissiveIntensity = lerp(g.mat.emissiveIntensity, !turn.on && EX[turn.i + g.s] ? 1.6 + .5 * Math.sin(T * 3) : 0, Math.min(1, dt * 6));
  // warm and bright in the depot, hushed in the showroom; the stage lamps sink while the floor turns
  mood = lerp(mood, smooth(-28, -22, P.pos.x), 1 - Math.exp(-dt * 4)); scene.environmentIntensity = lerp(.6, .5, mood); hemi.intensity = lerp(.65, .5, mood); const dim = turn.on ? 1 - .6 * Math.sin(PI * turn.t) : 1 + .45 * Math.sin(PI * turn.cue), x = EX[turn.i]; key.intensity = x.key * dim; lamp.intensity = x.lamp * dim; fill.intensity = x.key * (x.i > 2 ? .8 : .33) * dim;
  const look = -Math.sin(P.yaw) * Math.cos(P.pitch); depot.visible = !(P.pos.x > -21.5 && look > .85); stage.visible = P.pos.x > ST.X1 || P.pos.z < 15; // draw only the rooms that can be seen
}
function loop(now) {
  requestAnimationFrame(loop); if (!frameDue(now)) return; const real = (now - last) / 1000; last = now; update(clamp(real, 0, .05)); pMat.uniforms.h.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360)); renderFrame();
  if (GFX.auto && state.on && real < .25 && document.hasFocus()) { acc += real; if (++frames === 90) { const ms = acc / 90 * 1000; frames = acc = 0; calm = ms < 18 ? calm + 1 : 0; if (calm > 20 && retry && (GFX.scale < 1 || !GFX.reflect)) { calm = 0; retry = false; if (!GFX.reflect) GFX.reflect = true; else { GFX.scale = Math.min(1, GFX.scale + .17); resize(); } } if (ms > 24 && ++slow > 1) { slow = 0; if (GFX.scale > .65) { GFX.scale -= .17; resize(); } else GFX.reflect = false; } } }
}
{ // photograph the depot for reflections, then draw everything once so that nothing stutters later
  resize(); renderer.shadowMap.autoUpdate = true; const pm = new THREE.PMREMGenerator(renderer); floorMesh.visible = pMesh.visible = stage.visible = false; scene.environment = pm.fromScene(scene, 0, .1, 300, { position: V3(ST.XC, 3, 10) }).texture; floorMesh.visible = pMesh.visible = stage.visible = true;
  for (const e of EX) watchShadows(lamp, e.table); scene.traverse(o => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; }); const culled = []; scene.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints)) { culled.push(o); o.frustumCulled = false; } }); placeCamera(); renderFrame(); for (const o of culled) o.frustumCulled = true;
  show(0); board(EX[0].year, EX[0].name, 0); $('go').disabled = false; $('go').textContent = 'Enter the depot'; last = performance.now(); requestAnimationFrame(loop);
}
