// Behind the scenes: builds the engines and their tables in small steps. A computer builds all five behind the loading screen and keeps them.
// A phone has room for two: the one on show and the next one along. The rest are taken away and built again when they are wanted,
// but only while the visitor stands still or is waiting for one, because building makes walking jerky.
const backstage = (() => {
  const tiny = new THREE.WebGLRenderTarget(4, 4), eye = new THREE.OrthographicCamera(), rack = new THREE.Scene(), plain = new THREE.MeshBasicMaterial(); eye.layers.enableAll(); rack.matrixWorldAutoUpdate = false;
  // Draw a few things very small and plainly: the only way to hand their shapes to the graphics chip before they are seen.
  const hand = list => { const was = list.map(o => [o, o.frustumCulled]), old = renderer.getRenderTarget(); for (const o of list) o.frustumCulled = false; rack.children = list; rack.overrideMaterial = plain; renderer.setRenderTarget(tiny); renderer.render(rack, eye); renderer.setRenderTarget(old); for (const [o, c] of was) o.frustumCulled = c; };
  // Prepare the real paintwork without drawing it. The lamps must be the ones it will be seen under.
  const prime = o => { const old = renderer.getRenderTarget(); rack.children = [o]; rack.overrideMaterial = null; renderer.setRenderTarget(rtScene); renderer.compile(rack, camera, scene); renderer.setRenderTarget(old); };
  const primed = m => { const p = renderer.properties.get(m).currentProgram; return !p || p.isReady(); };

  // Runs a builder with its own place in the shared random numbers, and notes the pictures it paints.
  function* built(make, seed, pictures) {
    for (const job = make(); ;) {
      const kept = _seed, others = painted; _seed = seed; painted = pictures; let q; try { q = job.next(); } finally { seed = _seed; _seed = kept; painted = others; }
      if (q.done) return q.value; yield;
    }
  }
  function* bring(o) {
    const pictures = o.pictures = [], eng = yield* built(o.make[0], o.dice[0], pictures), table = yield* built(o.make[1], o.dice[1], pictures); place(o, eng, table); o.parts = [eng.g, table.group]; yield;
    const things = [], paints = new Map(), textures = new Set(); for (const root of o.parts) root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine) things.push(m); });
    for (const m of things) { yield* slimShape(m.geometry); for (const p of [m.material].flat()) paints.set(p.uuid + !!m.isInstancedMesh + !!m.instanceColor, [p, m]); }
    for (const [p, m] of paints.values()) { prime(m); for (const k in p) if (p[k] && p[k].isTexture && !p[k].isRenderTargetTexture) textures.add(p[k]); yield; }
    for (const [p] of paints.values()) while (!primed(p)) yield 'wait'; // the graphics driver is still working on it
    for (const t of textures) { renderer.initTexture(t); const c = t.image; if (state.on && c && c.width * c.height > 250000) yield 'wait'; else yield; } // one large picture at a time, or they pile up and hold everything back
    for (const m of things) { hand([m]); yield; }
    slimPictures(o.g, pictures); watchShadows(lamp, table); // learns which things on the table move
    Object.assign(o, { eng, table }); Object.assign(o.s, { notch: 0, speed: 0, blow: 0 }); eng.g.visible = table.group.visible = true; if (state.on) { yield; rehearse([o]); } o.ready = true; if (EX[turn.i].ready) watchShadows(lamp, EX[turn.i].table); if (o.i === turn.i) show(o.i);
  }
  // The first time anything is drawn takes far longer than the second. So draw these engines once where nobody sees it, whichever way the visitor is looking.
  // With `some`, only those things are drawn: a graphics chip that is given everything at once can seem to hang, and is then reset.
  function rehearse(list, some) {
    const was = [], old = renderer.getRenderTarget(); for (const o of list) { was.push([o.g, 'visible', o.g.visible]); o.g.visible = true; } for (const q of [stage, showroom, depot]) { was.push([q, 'visible', q.visible]); q.visible = true; }
    scene.traverse(m => { if (!(m.isMesh || m.isPoints || m.isLine || m.isSprite)) return; if (some && !some.has(m)) { was.push([m.layers, 'mask', m.layers.mask]); m.layers.mask = 0; } else if (m.frustumCulled) { was.push([m, 'frustumCulled', true]); m.frustumCulled = false; } });
    const relight = () => { if (some) scene.traverse(l => { if (l.isLight && l.castShadow) l.shadow.needsUpdate = true; }); }; relight(); key.shadow.needsUpdate = lamp.shadow.needsUpdate = true; if (GFX.reflect && floorMesh) renderMirror(); renderer.setRenderTarget(rtScene); renderer.render(scene, camera); renderer.setRenderTarget(old);
    for (const [q, k, v] of was) q[k] = v; relight(); /* these shadows hold only `some` */ key.shadow.needsUpdate = lamp.shadow.needsUpdate = true;
  }
  // The same a little at a time, letting the graphics chip finish each part before it gets the next.
  function* rehearseSlowly(list, roots) {
    const gl = renderer.getContext(), parts = []; let part = null, size = 0;
    for (const root of roots) root.traverse(m => {
      if (!(m.isMesh || m.isPoints || m.isLine || m.isSprite) || !m.geometry) return; const g = m.geometry, n = (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) * (m.isInstancedMesh ? m.count : 1) / 3;
      if (!part || size + n > 4e5 || part.size >= 150) { parts.push(part = new Set()); size = 0; } part.add(m); size += n;
    });
    for (const p of parts) { rehearse(list, p); gl.finish(); yield; }
  }
  // Runs work in short bursts behind the loading screen, also while the page is in the background. Stops for good if the graphics chip is reset.
  function behind(job, done) {
    if (renderer.getContext().isContextLost()) return; const end = performance.now() + 40; let q; do q = job.next(); while (!q.done && q.value !== 'wait' && performance.now() < end); if (q.done) return done();
    const again = () => behind(job, done); if (q.value === 'wait' && !document.hidden) return setTimeout(again, 4); // leave the processor to the graphics driver
    const post = new MessageChannel(); post.port1.onmessage = () => { post.port1.close(); again(); }; post.port2.postMessage(0); // a message, because browsers slow timers down in the background
  }
  // The rooms. All their paintwork is handed to the driver at once, so that it can work on many pieces side by side, and nothing is drawn until it is done.
  function* rooms(photograph) {
    const old = renderer.getRenderTarget(); renderer.setRenderTarget(rtScene); renderer.compile(scene, camera);
    { // the photograph is taken with the stage lamps out, and that needs paintwork of its own
      const seen = [], was = stage.visible; stage.visible = floorMesh.visible = pMesh.visible = false; scene.traverseVisible(m => seen.push(m)); renderer.compile({ traverse: f => seen.forEach(f), traverseVisible() { } }, camera, scene); stage.visible = was; floorMesh.visible = pMesh.visible = true;
    }
    for (const m of [firstDown, down, up]) { quad.material = m; renderer.compile(quadScene, quadCam); } renderer.setRenderTarget(null); quad.material = finalPass; renderer.compile(quadScene, quadCam); renderer.setRenderTarget(old); yield 'wait';
    const programs = [...renderer.info.programs];
    while (!programs.every(p => p.isReady())) { const o = wanted().find(e => !e.ready); yield o ? step(o, 20) : 'wait'; } // start on the first engine meanwhile; it stays out of sight until it is ready
    yield* rehearseSlowly([], [scene]); photograph(); yield; placeCamera(); renderFrame(); yield; backstage.open(); painted = slimPictures(scene, painted);
  }
  // The engines. While the driver works on the paint of one, the next is being built.
  function* engines() {
    for (;;) { const l = wanted().filter(o => !o.ready); if (!l.length) break; let all = true; for (const o of l) { if (step(o, 40) !== 'wait') all = false; yield; } if (all) yield 'wait'; }
    const l = EX.filter(o => o.ready); yield* rehearseSlowly(l, l.map(o => o.g)); painted = slimPictures(scene, painted);
    // Now the shadows of everything together, with all rooms in place. The sun's are never drawn again, and without the roof it would shine into the auction room.
    show(turn.i); stage.visible = showroom.visible = depot.visible = true; const away = new THREE.PerspectiveCamera(), old = renderer.getRenderTarget(); away.position.y = 900; away.lookAt(0, 2000, 0); // looks at nothing, so only shadows are drawn
    renderer.setRenderTarget(rtScene); renderer.render(scene, away); renderer.setRenderTarget(old); renderer.getContext().finish(); key.shadow.needsUpdate = lamp.shadow.needsUpdate = true;
  }
  // Paint and lacquer are left alone, so that the graphics chip does not have to learn them again.
  function away(o) {
    if (o.table) watchShadows.forget(o.table);
    for (const root of o.parts || []) { root.removeFromParent(); root.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }); }
    for (const t of o.pictures || []) t.dispose(); o.ready = false; o.eng = o.table = o.parts = o.pictures = o.job = null;
  }

  // Which engines to have ready, the most urgent first.
  const wanted = () => {
    const l = [turn.due ? turn.i + turn.due : turn.to, turn.i], on = turn.dir || 1; if (PHONE && (turn.on || turn.due)) return l.map(i => EX[i]);
    l.push(EX[turn.i + on] ? turn.i + on : turn.i - on); if (!PHONE) { l.push(turn.i - on); EX.forEach((_, i) => l.push(i)); } return [...new Set(l)].map(i => EX[i]).filter(Boolean);
  };
  const step = (o, ms) => { if (!o.job) o.job = bring(o); const end = performance.now() + ms; do { const q = o.job.next(); if (q.done) { o.job = null; break; } if (q.value === 'wait') return 'wait'; } while (performance.now() < end); };
  let still = 0, seen = ''; const busy = () => { const now = [P.pos.x, P.pos.z, P.yaw, P.pitch].map(v => v.toFixed(3)).join(); if (now !== seen) { seen = now; still = performance.now(); } return performance.now() - still < 350; }; // is the visitor walking or looking round?
  return {
    // Everything that happens behind the loading screen. `photograph` takes the picture that shiny things reflect; `dressed` runs once the rooms are done, `done` at the end.
    prepare(photograph, dressed, done) { behind(rooms(photograph), () => { dressed(); behind(engines(), done); }); },
    // Everything `hand` needs, prepared while the page is still loading.
    open() { const g = new THREE.BoxGeometry(), a = new THREE.InstancedMesh(g, plain, 1), b = new THREE.InstancedMesh(g, plain, 1); b.setColorAt(0, new THREE.Color()); hand([new THREE.Mesh(g, plain), a, b]); },
    // Called after every picture. Says whether there was anything to do.
    tick() {
      if (turn.due && EX[turn.i + turn.due].ready) { const d = turn.due; turn.due = 0; go(d); if (!turn.on) board(EX[turn.i].year, EX[turn.i].name, turn.i); }
      const moving = busy(), hurry = turn.due || turn.on && !EX[turn.to].ready || !EX[turn.i].ready && state.on; if (state.on && moving && !hurry) return false;
      const list = wanted(), o = list.find(e => !e.ready); if (PHONE) for (const e of EX) if (!list.includes(e) && (e.ready || e.job)) { away(e); return true; }
      if (!o) return false; step(o, hurry ? 20 : 10); return true;
    },
    get left() { return EX.filter(e => !e.ready).length; },
  };
})();
