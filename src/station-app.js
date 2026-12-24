// The show: one engine at a time, in order of date. Loaded last.
// The auction room stands still. Each exhibit hangs on its own pivot at the middle of that room, so turning the pivot sweeps it round the visitors.
// Ropes draw the side curtains back, it leaves through one opening while the next arrives through the other, and the curtains close again.
const stage = new THREE.Group(), STEP = PI * 2 / 3, HIDE = PI * 110 / 180, block = new THREE.Group(); scene.add(stage); // HIDE: seen from the depot, an exhibit past this angle would poke through the wall
// Cloth and posts at the back sink into shadow toward both ends of the opening, wherever the ring has turned to.
const sinking = mat => { const m = mat.clone(); m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vRing;').replace('#include <project_vertex>', '#include <project_vertex>\nvRing = (modelMatrix * vec4(transformed, 1.)).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRing;').replace('#include <opaque_fragment>', `#include <opaque_fragment>\ngl_FragColor.rgb *= 1. - .85 * smoothstep(.6, 1.1, abs(atan(vRing.y, vRing.x - (${ST.CX.toFixed(2)}))));`);
}; m.customProgramCacheKey = () => 'sinking'; return m; };
const CLOTH = sinking(K.velvet), POST = sinking(K.gold), PELMET = sinking(std(0xc9983c, .5, .6, { side: THREE.DoubleSide }));
const ringMove = (() => {
  const b = new Builder(), k = new Builder(), { CX, IN, OUT, OPEN, DAIS } = ST, A = 1.97, FOLD = PI / 15, top = OUT + .5;
  const map = canvasTex(2048, 2048, (g, w) => { const c = w / 2; g.translate(c, c); for (const [r0, r1, n, l] of [[1, .8, 60, 27], [.8, .56, 60, 21], [.56, 0, 30, 28]]) for (let i = 0; i < n; i++) { g.fillStyle = `hsl(${24 + rnd() * 5},${42 + rnd() * 8}%,${l + (i % 2) * 6 + rnd() * 3}%)`; g.beginPath(); g.arc(0, 0, r0 * c, i / n * TAU, (i + 1) / n * TAU + .003); g.arc(0, 0, r1 * c, (i + 1) / n * TAU + .003, i / n * TAU, true); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); speckle(g, w, w, 16000, .08); }, [1, 1]); map.center.set(.5, .5);
  const floor = new THREE.Mesh(new THREE.RingGeometry(IN + .1, OUT, 96, 1, -A, A * 2), std(0xffffff, .4, 0, { map })); floor.rotation.x = -PI / 2; floor.position.set(CX, .02, 0); floor.receiveShadow = true; stage.add(floor);
  for (const r of [IN + .5, OUT * .56, OUT * .8]) { const m = new THREE.Mesh(new THREE.RingGeometry(r - .12, r + .12, 128, 1, -A, A * 2), K.gold); m.rotation.x = -PI / 2; m.position.set(CX, .026, 0); m.receiveShadow = true; stage.add(m); }
  // the back curtain: folds and gold posts repeat every FOLD, so it only ever has to turn that far and start again
  const pos = [], uv = [], idx = [], N = 900, E = A; for (let i = 0; i <= N; i++) { const a = lerp(-E, E, i / N), q = OUT + .16 * Math.sin(a * 60) + .07 * Math.sin(a * 150); pos.push(Math.cos(a) * q, .02, Math.sin(a) * q, Math.cos(a) * q, ST.CEIL, Math.sin(a) * q); uv.push(a * 3, 0, a * 3, 3); if (i) { const j = i * 2; idx.push(j - 2, j, j - 1, j, j + 1, j - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); b.add(g, CLOTH);
  for (let i = -8; i <= 8; i++) { const a = i * FOLD, r = OUT - .35, x = Math.cos(a) * r, z = Math.sin(a) * r; b.cyl(POST, .13, .16, 8.4, x, 4.2, z, 'y', 12); b.sphere(POST, .28, x, 8.6, z); b.cyl(POST, .3, .34, .3, x, .15, z, 'y', 16); } const curtain = b.build(); curtain.position.x = CX; stage.add(curtain);
  { // a scalloped pelmet hides the top of the back curtain
    const v = new Builder(), R = OUT - .75, band = (m, r, y0, y1) => { const p = [], q = [], w = [], n = 480; for (let i = 0; i <= n; i++) { const a = lerp(-A, A, i / n), x = Math.cos(a) * r, z = Math.sin(a) * r, c = Math.abs(Math.cos(a * 15)); p.push(x, y0(c), z, x, y1(c), z); w.push(a * 9, 0, a * 9, .5); if (i) { const j = i * 2; q.push(j - 2, j, j - 1, j, j + 1, j - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(w, 2)); g.setIndex(q); g.computeVertexNormals(); v.add(g, m); };
    const low = c => ST.CEIL - 1.75 + .75 * (1 - Math.sqrt(1 - c * c * .98)); band(CLOTH, R, low, () => ST.CEIL); band(PELMET, R - .02, c => low(c) - .06, c => low(c) + .1); v.add(new THREE.TorusGeometry(R - .1, .13, 8, 160, A * 2), POST, 0, ST.CEIL - .16, 0, PI / 2, 0, -A); const m = v.build(); m.position.x = CX; m.traverse(o => { o.castShadow = false; }); stage.add(m); }
  // the block an engine stands on; every exhibit carries its own copy
  const X = 8; const loose = layTrack(k, X, DAIS); block.add(k.build(), ...loose);
  let total = 0; return d => { total += d; map.rotation = total % TAU; curtain.rotation.y = total % FOLD; };
})();
// The two side curtains. Each hangs from a rail along the edge of the opening and is gathered toward the visitors by a rope at waist height.
const drapes = [-1, 1].map(s => {
  const { CX, IN, OUT, OPEN, CEIL } = ST, R0 = IN + .3, R1 = OUT + .35, N = 248, H = 9, TIE = .27, TOP = CEIL - .3, ca = Math.cos(OPEN), sa = Math.sin(OPEN), pos = new Float32Array((N + 1) * (H + 1) * 3), uv = [], idx = [];
  const at = (r, o, y) => V3(CX + ca * r - sa * o, y, s * (sa * r + ca * o)); // r: along the opening, o: behind it (negative is the visitors' side)
  for (let i = 0; i <= N; i++) for (let j = 0; j <= H; j++) { uv.push(i / N * 17.8, j / H * 3); if (i && j) { const k = i * (H + 1) + j, l = k - H - 1; idx.push(l - 1, k - 1, l, k - 1, k, l); } }
  const g = new THREE.BufferGeometry(), attr = new THREE.BufferAttribute(pos, 3), m = new THREE.Mesh(g, K.velvet); g.setAttribute('position', attr); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); m.receiveShadow = true; m.frustumCulled = false; stage.add(m);
  const fixed = new Builder(), hook = at(IN - .1, -.62, 2.75), wheel = at(IN - .1, -.62, 5.4), end = at(R1, 0, CEIL - .22); fixed.rod(K.gold, .07, at(R0 - .3, 0, CEIL - .22), end, 10); fixed.sphere(K.gold, .16, end.x, end.y, end.z);
  for (const p of [hook, wheel]) { fixed.sphere(M.brass, .11, p.x, p.y, p.z); const q = at(IN + .05, -.3, p.y); fixed.rod(M.brass, .035, p, q, 8); } fixed.rod(K.gold, .022, hook, wheel, 6); stage.add(fixed.build());
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), K.gold), line = cord.clone(), t = new Builder(); t.sphere(K.gold, .09, 0, 0, 0); t.lathe(K.gold, [[.13, -.5], [.1, -.2], [.06, -.08], [.03, 0]], 0, 0, 0, 0, 0, 0, 14); const tassel = t.build(); stage.add(cord, line, tassel);
  const span = (o, a, b, w) => { o.position.copy(a).lerp(b, .5); o.scale.set(w, Math.max(.01, a.distanceTo(b)), w); o.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); }, d = { k: -1, edge: R1, pull(k) {
    if (k === d.k) return; d.k = k; let n = 0; const tie = clamp(k * 1.4, 0, 1);
    for (let i = 0; i <= N; i++) { const u = i / N, f = .13 * Math.sin(u * 196) + .06 * Math.sin(u * 77), f2 = Math.sin(u * 196);
      for (let j = 0; j <= H; j++) { const v = j / H, away = Math.min(1, Math.abs(v - TIE) / .5), q = clamp(k * 1.4 - away * .4, 0, 1), w = .5 + 1.05 * smooth(0, 1, away), r = lerp(lerp(R0, R1, u), R0 + w * u, q), o = lerp(f, f2 * (.16 + .16 * away) - .18 * (1 - away), q); pos[n++] = CX + ca * r - sa * o; pos[n++] = lerp(.03, TOP, v); pos[n++] = s * (sa * r + ca * o); } }
    d.edge = lerp(R1, R0 + 1.55, clamp(k * 1.4 - .4, 0, 1)); attr.needsUpdate = true; g.computeVertexNormals(); span(cord, hook, at(lerp(R1, R0 + .56, tie), lerp(-.24, -.42, tie), 2.75), lerp(.03, .055, tie));
    const drop = at(IN - .1, -.74, lerp(4.9, 1.5, tie)); tassel.position.copy(drop); span(line, at(IN - .1, -.74, 5.4), drop, .022);
  } }; d.pull(0); return d;
});
solids.push({ x0: 5.9, x1: 10.1, z0: -13.4, z1: 13.4, bottom: 0, top: () => 5 }, { x0: -3.65, x1: 3.65, z0: -2.05, z1: 2.05, cx: 0, cz: 0, r: 0, bottom: 0, top: () => 1.03 - DROP });

const DROP = .38, tableSolid = solids[solids.length - 1]; // DROP: how far the tables are sunk into the floor, to look down on them
// ---------- the exhibits, oldest first ----------
// What stands round an engine is made here; the engine and its table are built later, behind the scenes (backstage.js). o.eng and o.table are only there while o.ready is true.
const EX = [];
// make: how the engine and the table are built. dice: where each starts in the shared random numbers, so they come out the same whenever they are built. voice: the whistle or valve.
const EX_X = 8, regulator = ['closed', 'easy', 'half', 'full steam'];
// Every exhibit is laid out alike, as seen from the control desk: the table a little to the left and turned to face the desk, its sign at its left end, the engine's plaque in the middle.
const SEAT = [1, -5.2, -PI / 2 + .45], onTable = (x, y, z) => { const [tx, tz, r] = SEAT; return V3(tx + Math.cos(r) * x + Math.sin(r) * z, y, tz - Math.sin(r) * x + Math.cos(r) * z); };
const ABOUT = [2.4, 0, -PI / 2], SCENE = (p => [p.x, p.z, SEAT[2]])(onTable(-4.6, 0, 1.1));
Object.assign(tableSolid, { cx: SEAT[0], cz: SEAT[1], r: SEAT[2] }); for (const [x, z] of [ABOUT, SCENE]) solid(x - .3, x + .3, z - .3, z + .3, 1.1);
function exhibit(o) {
  const i = EX.length, at = V3(EX_X, ST.DAIS, o.z), g = new THREE.Group(), s = o.s = { notch: 0, speed: 0, chuff: 0, blow: 0, flip: false }, on = () => turn.i === i && !turn.on && o.ready, voice = V3(...o.voice).add(at);
  const lever = new Builder(), stand = new Builder(), LX = 4.9, LZ = o.leverZ; Object.assign(o, { g, at, i }); const pivot = o.pivot = new THREE.Group(); pivot.position.x = ST.CX; g.position.x = -ST.CX; pivot.add(g); g.add(block.clone()); stage.add(pivot); pivot.updateMatrixWorld(true);
  stand.lathe(M.walnut, [[.2, 0], [.2, .06], [.13, .12], [.11, .8], [.17, .92]], LX, 0, LZ); stand.cyl(M.brightwork, .19, .19, .04, LX, .94, LZ, 'y', 28); lever.rod(M.rods, .018, V3(0, 0, 0), V3(0, .34, 0)); lever.sphere(M.red, .045, 0, .37, 0); o.lever = lever.build(); o.lever.position.set(LX, .95, LZ); g.add(stand.build(), o.lever);
  for (const [spot, text] of [[ABOUT, o.about], [SCENE, o.scene]]) { const p = plaque(...spot, ...text); solids.pop(); g.add(p.g); p.item.when = on; p.g.traverse(m => { if (m.material && m.material.map && m.geometry.type === 'PlaneGeometry') { m.material.color.setScalar(spot === ABOUT ? .4 : .85); m.material.roughness = .95; m.material.metalness = 0; } }); }
  const press = (pos, r, min, label, act) => interact.push({ pos, r, min, label, act, when: on });
  press(V3(LX, 1.2, LZ), 2.7, .84, () => 'Regulator: ' + regulator[s.notch], () => { s.notch = (s.notch + 1) % 4; Snd.clink(s.notch); Snd.hiss({ f: 1800, vol: .12, r: .8 }); if (s.notch === 1) toast(o.running); });
  press(voice, 7.5, .95, () => o.blowLabel, () => { s.blow = 1.6; o.blow(); }); press(onTable(1.5, 1.1 - DROP, 2.1), 2.7, .8, () => o.pressLabel(o.table), () => o.press(o.table));
  EX.push(o);
}
// Put a finished engine and table in their places. They stay hidden until backstage.js has everything on the graphics chip.
function place(o, eng, t) {
  eng.g.visible = t.group.visible = false; eng.g.position.copy(o.at); o.g.add(eng.g); const old = t.group.matrixWorld.clone().invert(); const [tx, tz, tr] = SEAT; t.group.position.set(tx, -DROP, tz); t.group.rotation.y = tr; o.g.add(t.group); const turned = o.pivot.rotation.y; o.pivot.rotation.y = 0; t.group.updateWorldMatrix(true, true); for (const v of t.stacks) v.applyMatrix4(old).applyMatrix4(t.group.matrixWorld); o.pivot.rotation.y = turned;
  t.group.traverse(m => m.layers.set(1)); // too small to matter in the floor reflection
  for (const root of [eng.g, t.group]) root.traverse(m => { if (m.isMesh && !m.isInstancedMesh) m.receiveShadow = true; varnish(m); }); o.wire(t);
}
const varnish = o => { if (LITE && !LITE.coat) for (const m of [o.material].flat()) if (m && m.clearcoat) { m.clearcoat = 0; m.specularIntensity = Math.max(.6, m.specularIntensity); m.roughness *= .8; } }; // no varnish on phones: it doubles the work of every lamp
const chirp = (...f) => f.forEach(q => Snd.tone(q, { type: 'triangle', vol: .06, a: .05, hold: .35, r: .2 })), whistle = f => () => { f.forEach(q => Snd.tone(q, { type: 'triangle', vol: .12, a: .1, hold: 1.3, r: .6, bend: .83 })); Snd.hiss({ f: 1900, q: .8, vol: .08, a: .05, hold: 1.3, r: .4 }); };
const turn = { i: 0, to: 0, dir: 1, t: 0, on: false, SECS: 7.5, n: 0, cue: 0, due: 0 }; // due: the button was pressed before the next engine was ready
exhibit({ name: 'ROCKET', year: '1829–1840', make: [buildRainhillRocket, makeSankey], dice: [1277064211, 709083933], voice: [0, 2.4, -.05], wire: t => { t.onDone = () => Snd.crowd.cheer(); }, z: 5, leverZ: 5.6, key: 480, lamp: 44, running: 'Rocket is running on rollers', blowLabel: 'Lift the safety valve', blow: () => Snd.hiss({ f: 3400, q: .6, vol: .2, a: .04, hold: 1.2, r: .6 }), speeds: [0, 1.2, 2.8, 5.5],
  about: ['Rocket', '0-2-2, in use 1829 to 1840', 'Built by Robert Stephenson and Company, Rocket won the Rainhill Trials of October 1829. Many small tubes through the boiler made steam quickly, exhaust blown up the chimney pulled the fire along with it, and the pistons drove the wheels directly. Most steam engines that followed kept all three ideas. She has no whistle, because engines did not carry them yet.', 'The real Rocket: National Railway Museum, York, England'],
  scene: ['Sankey Viaduct', 'Lancashire, opened 1830', 'Nine sandstone arches carried the Liverpool and Manchester Railway over the Sankey valley. They stand so tall because sailing barges called flats used the canal below, and their masts had to pass underneath. The line opened on 15 September 1830. Press the red button on the table to send the trains across, and again to bring them back.'],
  pressLabel: t => t.moving ? 'The trains are crossing' : t.goal ? 'Bring the trains back' : 'Bring the Sankey Viaduct to life', press(t) { if (t.moving) return; t.start(); Snd.clink(2); Snd.crowd.murmur(); toast(t.goal ? 'Opening day, 1830' : 'And back again'); } });
exhibit({ name: 'THE AMERICAN', year: '1836–1960', make: [buildJupiter, makePromontory], dice: [1166864182, 1537870161], voice: [0, 4.42, -.06], wire: t => { t.onMeet = () => { Snd.crowd.cheer(); Snd.tone(1318, { vol: .06, r: 1.4 }); toast('The telegraph sends one word to the nation: DONE'); }; }, z: 1.35, leverZ: 7, key: 880, lamp: 40, running: 'Jupiter is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([392, 494, 587]), speeds: [0, 1.8, 4, 7.5],
  about: ['The American', '4-4-0, in use 1836 to 1960', 'Four small wheels to steer, four tall ones to drive, and a frame loose enough to ride rough new track. For half a century this was simply what an American locomotive looked like. This one is modelled on Central Pacific No. 60, Jupiter, which burned wood. Hence the great balloon stack, built to catch sparks. The original was scrapped in the early 1900s, so a working replica stands in for her today.', 'Working replica: Golden Spike National Historical Park, Utah'],
  scene: ['Golden Spike', 'Promontory Summit, 1869', 'On 10 May 1869 the Central Pacific and the Union Pacific met in the Utah desert, joining the first railroad across the American West. Jupiter came from the west and coal-burning No. 119 from the east. Press the red button on the table to bring them together.'],
  pressLabel: t => t.moving ? 'The trains are moving' : t.goal ? 'Wave the trains goodbye' : 'Bring Promontory Summit to life', press(t) { if (t.moving) return; t.goal = t.goal ? 0 : 1; Snd.clink(2); Snd.crowd.murmur(); chirp(880, 1046); toast(t.goal ? 'Did that one just move?' : 'Off they go. Back to being figurines'); } });
exhibit({ name: 'CONSOLIDATION', year: '1866–1962', make: [buildAltoona, makeHorseshoe], dice: [1296263096, 1118813182], voice: [0, 4.5105, .22], wire: t => { t.onDone = () => { Snd.crowd.cheer(); toast('Over the mountain, and nobody spilled the coal'); }; }, z: 2.05, leverZ: 7.4, key: 1050, lamp: 42, running: 'No. 1187 is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([294, 370, 440]), speeds: [0, 1.3, 2.8, 5],
  about: ['Consolidation', '2-8-0, in use 1866 to 1962', 'Eight driving wheels to grip the rail and one small axle to steer. The type took its name from the first of its kind, built for a Pennsylvania coal line in 1866, and became the everyday freight engine of North America. This is Pennsylvania Railroad No. 1187, built at Altoona in 1888. The square shoulders at the back of the boiler are a Belpaire firebox, which leaves more room for steam above the fire.', 'The real No. 1187: Railroad Museum of Pennsylvania, Strasburg'],
  scene: ['Horseshoe Curve', 'Near Altoona, opened 1854', 'The Allegheny Mountains were too steep to climb head-on, so the Pennsylvania Railroad bent its line right around the head of a valley to gain height gently. Heavy trains needed extra engines in front and often another pushing behind. A long train can have its two ends passing on opposite sides of the valley. Press the red button on the table to send them round.'],
  pressLabel: t => t.on ? 'The trains are rounding the curve' : 'Bring Horseshoe Curve to life', press(t) { if (t.on) return; t.start(); Snd.clink(2); Snd.crowd.murmur(); chirp(740, 932); toast('Two pulling, one pushing'); } });
exhibit({ name: 'BERKSHIRE', year: '1925–1958', make: [buildBerkshire, makeBerkshires], dice: [1203392783, 1574274882], voice: [.3, 4.67, -1.3], wire: t => { t.onDone = () => { Snd.crowd.cheer(); toast('Over the top, right on time'); }; }, z: .3, leverZ: 7.8, key: 560, lamp: 13, running: 'No. 1225 is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([262, 330, 392, 494]), speeds: [0, 1.6, 3.6, 7],
  about: ['Berkshire', '2-8-4, in use 1925 to 1958', 'The first Berkshire introduced what its builder, Lima, called Super-Power: a firebox big enough to make steam as fast as the engine could use it, so a freight train could be heavy and quick at once. Four small wheels at the back carry the extra weight. This is Pere Marquette 1225 of 1941, saved and steamed again by students in Michigan. She was the model for the engine in The Polar Express, and is shown without her tender.', 'The real No. 1225: Steam Railroading Institute, Owosso, Michigan'],
  scene: ['The Berkshires', 'Western Massachusetts, 1925', 'The first engine of the type was tried out on the Boston and Albany Railroad, whose line climbs through the Berkshire hills. She did so well there that the whole type took the name of the hills. Press the red button on the table to send her over the river.'],
  pressLabel: t => t.on ? 'The trains are running' : 'Send the trains through the snow', press(t) { if (t.on) return; t.start(); Snd.clink(2); Snd.crowd.murmur(); chirp(620, 780); toast('Fresh snow, and a heavy train'); } });
exhibit({ name: 'BIG BOY', year: '1941–1959', make: [buildBigBoy, makeSherman], dice: [1203392783, 1965580061], voice: [.3, 4.99, -3.15], wire: t => { t.onDone = () => { Snd.crowd.cheer(); toast('Over the top, right on time'); }; }, z: 0, leverZ: 7.8, key: 600, lamp: 26, running: 'No. 4014 is running on rollers', blowLabel: 'Blow the whistle', blow: whistle([208, 262, 311, 415]), speeds: [0, 1.4, 3.2, 6.5],
  about: ['Big Boy', '4-8-8-4, in use 1941 to 1959', 'Two sets of eight driving wheels under one boiler, with the front set hinged so she could follow a curve. Union Pacific had twenty-five of them, built to lift heavy freight over the mountains of Utah and Wyoming. This is No. 4014, which was restored and steamed again in 2019. With her tender she is about 40 metres long, so the tender had to stay outside.', 'The real No. 4014: Union Pacific, Cheyenne, Wyoming'],
  scene: ['Sherman Hill', 'Wyoming, 1940s', 'West of Cheyenne the Union Pacific climbs to its highest point across bare, windy country. The track lies on pink gravel dug from the hill itself, and wooden fences keep the snow from drifting over the rails. Press the red button on the table to send a train of yellow refrigerator cars up the grade.'],
  pressLabel: t => t.on ? 'The trains are running' : 'Send the trains over the hill', press(t) { if (t.on) return; t.start(); Snd.clink(2); Snd.crowd.murmur(); chirp(620, 780); toast('Twelve cars of fruit, and one very big engine'); } });

// ---------- lamps on the stage ----------
const key = mkSpot(-.5, 9.2, 8, EX_X, 2.4, 1, 170, .86, 2048), lamp = mkSpot(SEAT[0] - 1.3, 5.6, SEAT[1], SEAT[0], .9, SEAT[1], 30, .98, 2048), fill = new THREE.SpotLight(0xffb878, 170, 26, .85, .9, 1.7); fill.position.set(-2, 8.6, -9); fill.target.position.set(EX_X, 1.8, -5); scene.add(fill, fill.target);
const nose = new THREE.SpotLight(0xffd9a8, 90, 16, .6, .9, 1.7); nose.position.set(2.2, 6.2, 15.5); nose.target.position.set(EX_X, 2.6, 10.5); scene.add(nose, nose.target); // lights the front of the long engines

// ---------- the board above the stage, and the desk with the two buttons ----------
const board = (() => {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 300; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.5), std(0xffffff, .5, 0, { map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .35 })), b = new Builder(); m.position.set(-4.2, 8.4, 0); m.rotation.y = -PI / 2; scene.add(m); b.box(K.oak, .1, 1.7, 8.2, -4.14, 8.4, 0); for (const s of [-1, 1]) b.rod(M.brass, .03, V3(-4.14, 9.2, s * 3), V3(-4.14, 9.42, s * 3)); stage.add(b.build());
  return (year, name, i) => { const g = c.getContext('2d'); g.fillStyle = '#0f2b21'; g.fillRect(0, 0, 1600, 300); goldBorder(g, 1600, 300, 16); g.textAlign = 'center'; g.textBaseline = 'middle'; const text = i < 0 ? name : `${year}  ·  ${name}`; fitFont(g, text, 1300, 118, 'bold'); g.fillStyle = goldFill(g, 70, 190); g.fillText(text, 800, 128); EX.forEach((_, k) => { g.beginPath(); g.arc(800 + (k - (EX.length - 1) / 2) * 70, 226, 13, 0, TAU); g.lineWidth = 4; g.strokeStyle = '#d9a94a'; g.stroke(); if (k === i) { g.fillStyle = '#ffdf90'; g.fill(); } }); tex.needsUpdate = true; };
})();
const DESK = -9.6, glow = [-1, 1].map(s => {
  const mat = std(0x7a1512, .35, .1, { emissive: 0xff5a20, emissiveIntensity: 0 }), m = new THREE.Mesh(new THREE.CylinderGeometry(.115, .125, .07, 32), mat); m.position.set(DESK - .06, 1.075, s * .3); m.rotation.z = .3; scene.add(m);
  const a = new THREE.Mesh(new THREE.CircleGeometry(.075, 3), std(0xfff0c8, .5, 0, { emissive: 0xffe0a0, emissiveIntensity: .5 })); a.position.set(DESK - .072, 1.114, s * .3); a.quaternion.setFromEuler(new THREE.Euler(0, 0, .3)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, s > 0 ? -PI / 2 : PI / 2))); scene.add(a);
  interact.push({ pos: V3(DESK - .06, 1.1, s * .3), r: 2.3, min: .9, label: () => turn.on ? 'The floor is turning' : turn.due ? 'Please stand clear' : !EX[turn.i + s] ? (s < 0 ? 'This is where the story starts' : 'This is where the story ends') : s < 0 ? `Back to ${EX[turn.i - 1].year}` : `On to ${EX[turn.i + 1].year}`, act: () => go(s) }); return { s, mat, m };
});
solid(DESK - .34, DESK + .36, -.78, .78, 1.2); // the desk itself, with its gauges and lever, is built in salon.js

// ---------- turning ----------
// Only ever one step: there is no way to name an engine further along, and the ends do not join up.
const onDisc = () => Math.hypot(P.pos.x - ST.CX, P.pos.z) > ST.IN - .35 && P.pos.x > ST.CX;
function go(d) {
  if (turn.on || turn.due) return; if (!EX[turn.i + d]) { Snd.clink(0); clockwork.kick(d); toast(d < 0 ? 'Rocket is the first. There is nothing before her' : 'Big Boy is the last. After her came the diesels'); if (d > 0) spectacle.finale(); return; }
  if (onDisc()) { toast('Please step back into the auction room first'); return; }
  if (!EX[turn.i + d].ready) { turn.due = d; standClear(d); board('', 'PLEASE STAND CLEAR', -1); return; } // the next engine is still being made ready: the floor starts as soon as it is
  Object.assign(turn, { to: turn.i + d, dir: d, t: 0, on: true, was: 0 }); for (const e of EX) e.s.notch = 0; Snd.clink(2); standClear(d); Snd.hiss({ f: 130, q: .8, vol: .5, a: 1.2, hold: turn.SECS - 3, r: 1.6 }); Snd.hiss({ f: 420, q: 3, vol: .06, a: 1, hold: turn.SECS - 3, r: 1.4 }); board('', 'PLEASE STAND CLEAR', -1);
}
function show(i) { turn.i = turn.to = i; for (const e of EX) { e.g.visible = e.i === i; e.pivot.rotation.y = 0; } if (EX[i].ready) watchShadows(lamp, EX[i].table); key.shadow.needsUpdate = lamp.shadow.needsUpdate = true; }
// One deep bell when the floor stops.
const dong = () => { for (const [k, v, r] of [[1, .3, 3.2], [2.01, .13, 2.2], [2.4, .09, 1.6], [3.02, .05, 1.1], [4.2, .03, .6]]) Snd.tone(174 * k, { vol: v, a: .004, r }); Snd.hiss({ f: 260, vol: .12, r: .12 }); };
// The station announcer: a two-note chime, then the recorded voice through an old loudspeaker.
let voiceBuf = null;
const spoken = {}; // she speaks once for each button; after that only the chime plays
function standClear(d) {
  const c = Snd.ctx; if (!c) return; Snd.tone(659, { vol: .1, r: .7 }); Snd.tone(523, { vol: .1, r: .9, delay: .35 }); if (spoken[d]) return; spoken[d] = true; if (!voiceBuf) { const raw = atob(STAND_CLEAR), n = raw.length >> 1; voiceBuf = c.createBuffer(1, n, 16000); const d = voiceBuf.getChannelData(0); for (let i = 0; i < n; i++) { const v = raw.charCodeAt(i * 2) | raw.charCodeAt(i * 2 + 1) << 8; d[i] = (v > 32767 ? v - 65536 : v) / 32768; } }
  const src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain(); src.buffer = voiceBuf; hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 3600; g.gain.value = 1.1; src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(Snd.out); src.start(c.currentTime + .85);
}
const drape = s => { const k = smooth(.05, 1.75, s); for (const d of drapes) d.pull(k); }; // s: seconds since the floor started, or until it stops
function updateTurn(dt) {
  turn.cue = Math.max(0, turn.cue - dt / 3);
  if (!turn.on) return; turn.t = Math.min(1, turn.t + dt / turn.SECS); const t = turn.t, e = t * t * t * (t * (t * 6 - 15) + 10), a = EX[turn.i], n = EX[turn.to];
  a.pivot.rotation.y = turn.dir * STEP * e; n.pivot.rotation.y = -turn.dir * STEP * (1 - e); for (const q of [a, n]) q.g.visible = P.pos.x > ST.ROOM || Math.abs(q.pivot.rotation.y) < HIDE; drape(Math.min(t, 1 - t) * turn.SECS); ringMove(turn.dir * STEP * (e - turn.was)); turn.was = e;
  if (turn.n++ % 2 === 0) key.shadow.needsUpdate = lamp.shadow.needsUpdate = true;
  if (t === 1) { turn.on = false; show(turn.to); const x = EX[turn.i]; board(x.year, x.name, turn.i); dong(); turn.cue = 1; }
}
blockers.push((x, z) => { const dx = x - ST.CX, r = Math.hypot(dx, z); if (x < ST.ROOM + .6 || dx < 0 && Math.abs(z) < ST.DOOR || r < ST.IN - .45) return false; return turn.on || Math.abs(Math.atan2(z, dx)) > ST.OPEN - .4 / r || r > ST.OUT - .9; });

stage.add(clockwork.group);
stage.traverse(m => { if (m.isMesh && !m.isInstancedMesh) m.receiveShadow = true; }); // signs, plaques and ropes too, or the sun would reach them through the roof

// ---------- the machinery behind it all ----------
// The great wheel on the rear wall keeps pace with the floor. While the floor turns, steam leaks from the gap round its edge and the ground trembles a little.
let ringRate = 0, ringSeen = 0;
function runMachinery(dt) {
  const at = turn.on ? turn.dir * turn.was : 0; ringRate = turn.on && dt ? STEP * (at - ringSeen) / dt : 0; ringSeen = at;
  const pace = Math.min(1, Math.abs(ringRate) / .45); clockwork.update(dt, turn.on ? ringRate * 3 : EX[turn.i].ready && EX[turn.i].table.moving ? .5 : 0, turn.on);
  P.shake = state.on ? .0045 * pace * smooth(ST.X1, ST.ROOM + 2, P.pos.x) : 0;
  for (let i = Math.floor(dt * 80 * pace + Math.random()); i > 0; i--) { const a = (Math.random() - .5) * 2.1, r = ST.IN + .12; emit(ST.CX + Math.cos(a) * r, .1, Math.sin(a) * r, (Math.random() - .5) * .3, .2 + Math.random() * .35, (Math.random() - .5) * .3 + turn.dir * .3, 1.8 + Math.random() * 1.2, .45, 2.4, .74, .64, .58, .045); }
}

// ---------- how the rooms sound ----------
// Stone floors ring and echo in the depot; the auction room is hushed, with carpet in the middle and hollow boards on the turning floor.
underfoot = () => { const { x, y, z } = P.pos, dx = x - ST.CX, r = Math.hypot(dx, z); return y > .3 || dx > 0 && r > ST.IN ? 'wood' : r < 5 || x > ST.X1 + .15 && x < -17.4 && Math.abs(z) < 1.4 ? 'carpet' : 'stone'; };
const roomSound = () => Snd.room(smooth(ST.X1 + 1.5, ST.ROOM + 1.5, P.pos.x), state.on);

// ---------- opening view, and the loop ----------
Object.assign(P.pos, { x: ST.XC, y: 0, z: 25.6 }); P.yaw = 0; P.pitch = .07;
const TOUR = { gliding: false, enter() { this.gliding = true; }, cancel() { this.gliding = false; }, update() { P.yaw = 0; placeCamera(); return this.gliding && !(this.gliding = false); } };
let last = performance.now(), T = 0, mood = 0, slow = 0, frames = 0, acc = 0, calm = 0, retry = true; GFX.auto = true; GFX.mirrorDiv = 4;
function puff(e, p, vy, a, k, life) { emit(e.at.x + p.x, e.at.y + p.y, e.at.z + p.z, (Math.random() - .5) * .5, vy + Math.random() * .4, (Math.random() - .5) * .5, life * (.7 + Math.random() * .5), .24 * k, 1.9 * k, .74, .64, .6, a); }
function updateExhibit(dt) {
  const e = EX[turn.i], s = e.s, t = e.table, still = !turn.on; if (!e.ready) return; t.update(dt); if (t.moving || t.alive) { if (still) lamp.userData.cache.moved = true; if (still && t.stacks.length && Math.random() < dt * (t.moving ? 28 : 4)) { const p = t.stacks[Math.random() * t.stacks.length | 0]; emit(p.x, p.y, p.z, (Math.random() - .5) * .03, .09 + Math.random() * .05, (Math.random() - .5) * .03, 1.5, .009, .08, .66, .58, .55, .28); } }
  e.lever.rotation.z = lerp(e.lever.rotation.z, .5 - s.notch * .35, Math.min(1, dt * 9)); s.speed = lerp(s.speed, e.speeds[s.notch], Math.min(1, dt * .7)); if (!s.notch && s.speed < .03) s.speed = 0;
  if (s.speed > 0) { const a = e.eng.spin(s.speed * dt / e.eng.DR), q = Math.floor(a / (PI / 2)); if (s.flip = !s.flip) key.shadow.needsUpdate = true; if (q !== s.chuff) { s.chuff = q; if (s.notch && still) { if (state.on) Snd.chuff(clamp(1.2 - P.pos.distanceTo(e.at) / 34, .1, 1) * .7); for (let i = 0; i < 5; i++) puff(e, e.eng.stackTop, 2.6, .24, 1, 2.4); } } }
  if (still) { if (Math.random() < dt * 3.5) puff(e, e.eng.stackTop, .7, .1, .7, 2.6); if (s.blow > 0) { s.blow -= dt; for (let i = Math.floor(dt * 120 + Math.random()); i > 0; i--) puff(e, e.eng.whistle || e.eng.valve, 2.8, .28, .4, 1.1); } }
  M.fire.emissiveIntensity = (s.notch ? 4 : 1.6) * (1 + Math.sin(T * 17) * .12 + Math.sin(T * 29) * .1);
}
function update(dt) {
  T += dt; if (state.on) { movePlayer(dt); placeCamera(); pickTarget(); if (cardPos && cardPos.distanceTo(P.pos) > 2.2) { $('card').classList.remove('show'); cardPos = null; } } else if (!state.t0 && TOUR.update()) begin();
  tickClocks(); if (state.on) { ambience(dt); gallery.tick(); } roomSound(); updateTurn(dt); runMachinery(dt); salon.update(dt); updateExhibit(dt); updateParticles(dt); for (const g of glow) g.mat.emissiveIntensity = lerp(g.mat.emissiveIntensity, !turn.on && EX[turn.i + g.s] ? 1.6 + .5 * Math.sin(T * 3) : 0, Math.min(1, dt * 6));
  // warm and bright in the depot, hushed in the showroom; the stage lamps sink while the floor turns
  mood = lerp(mood, smooth(-28, -22, P.pos.x), 1 - Math.exp(-dt * 4)); scene.environmentIntensity = lerp(.6, .2 + .3 * salon.house, mood); hemi.intensity = lerp(.65, .14 + .36 * salon.house, mood); const e2 = turn.on ? smooth(.3, .7, turn.t) : 0, nx = EX[turn.to], dim = salon.stage * (turn.on ? 1 : 1 + .45 * Math.sin(PI * turn.cue)), x = EX[turn.i]; const f = q => q.key * (q.i > 2 ? .8 : .33); key.intensity = lerp(x.key, nx.key, e2) * dim; lamp.intensity = lerp(x.lamp, nx.lamp, e2) * dim; fill.intensity = lerp(f(x), f(nx), e2) * dim;
  const look = -Math.sin(P.yaw) * Math.cos(P.pitch); depot.visible = !(P.pos.x > -21.5 && look > .85); const seen = P.pos.x > ST.X1 || P.pos.z < 15; // draw only the rooms that can be seen
  if (seen && !stage.visible) key.shadow.needsUpdate = lamp.shadow.needsUpdate = true; // shadows drawn while the room was hidden are empty
  stage.visible = showroom.visible = seen;
}
function loop(now) {
  requestAnimationFrame(loop); if (!frameDue(now)) return; const real = (now - last) / 1000; last = now; update(clamp(real, 0, .05)); pMat.uniforms.h.value = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360)); renderFrame(); const busy = backstage.tick();
  if (busy) frames = acc = 0; else if (GFX.auto && state.on && real < .25 && document.hasFocus()) { acc += real; if (++frames === 90) { const ms = acc / 90 * 1000; frames = acc = 0; calm = ms < (LITE ? FRAME * 1.08 : 18) ? calm + 1 : 0; if (calm > 20 && retry && (GFX.scale < 1 || !GFX.reflect && !LITE)) { calm = 0; retry = false; if (!GFX.reflect && !LITE) GFX.reflect = true; else { GFX.scale = Math.min(1, GFX.scale + .17); resize(); } } if (ms > (LITE ? FRAME * 1.35 : 24) && ++slow > 1) { slow = 0; if (GFX.scale > .65) { GFX.scale -= .17; resize(); } else GFX.reflect = false; } } }
}
{ // photograph the depot for reflections, then draw everything once so that nothing stutters later
  scene.traverse(varnish); slimShapes(scene);
  resize(); renderer.shadowMap.autoUpdate = true; const pm = new THREE.PMREMGenerator(renderer); floorMesh.visible = pMesh.visible = stage.visible = false; scene.environment = pm.fromScene(scene, 0, .1, 300, { position: V3(ST.XC, 3, 10) }).texture; floorMesh.visible = pMesh.visible = stage.visible = true;
  scene.traverse(o => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; }); const culled = []; scene.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints)) { culled.push(o); o.frustumCulled = false; } }); placeCamera(); renderFrame(); backstage.open(); for (const o of culled) o.frustumCulled = true;
  painted = slimPictures(scene, painted); show(0); board(EX[0].year, EX[0].name, 0);
  backstage.prepare(() => { if (PHONE) loadingMark(false); show(0); $('go').disabled = false; $('go').textContent = 'Enter the depot'; last = performance.now(); requestAnimationFrame(loop); });
}
