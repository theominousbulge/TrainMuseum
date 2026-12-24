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
  function rehearse(list) {
    const was = [], old = renderer.getRenderTarget(); for (const o of list) { was.push([o.g, 'visible', o.g.visible]); o.g.visible = true; } for (const q of [stage, showroom, depot]) { was.push([q, 'visible', q.visible]); q.visible = true; }
    scene.traverse(m => { if (m.frustumCulled && (m.isMesh || m.isPoints)) { was.push([m, 'frustumCulled', true]); m.frustumCulled = false; } });
    key.shadow.needsUpdate = lamp.shadow.needsUpdate = true; if (GFX.reflect && floorMesh) renderMirror(); renderer.setRenderTarget(rtScene); renderer.render(scene, camera); renderer.setRenderTarget(old);
    for (const [q, k, v] of was) q[k] = v; key.shadow.needsUpdate = lamp.shadow.needsUpdate = true;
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
  const step = (o, ms) => { if (!o.job) o.job = bring(o); const end = performance.now() + ms; do { const q = o.job.next(); if (q.done) { o.job = null; break; } if (q.value === 'wait') break; } while (performance.now() < end); };
  let still = 0, seen = ''; const busy = () => { const now = [P.pos.x, P.pos.z, P.yaw, P.pitch].map(v => v.toFixed(3)).join(); if (now !== seen) { seen = now; still = performance.now(); } return performance.now() - still < 350; }; // is the visitor walking or looking round?
  return {
    // Behind the loading screen. Goes on in short bursts, also while the page is in the background, and calls `done` at the end.
    prepare(done) { const o = wanted().find(e => !e.ready); if (o) step(o, 40); else { rehearse(EX.filter(e => e.ready)); renderer.getContext().finish(); return done(); } const post = new MessageChannel(); post.port1.onmessage = () => { post.port1.close(); this.prepare(done); }; post.port2.postMessage(0); }, // a message, because browsers slow timers down in the background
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
