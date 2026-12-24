// ---------- 1. Moving shadows over the miniatures ----------
// While a table is awake its lamp needs a fresh shadow picture every frame, but only the trains and people have moved.
// So the shadows of everything standing still are drawn once and kept. Each frame starts from a copy of that picture
// and adds the moving things on top.
const watchShadows = (() => {
  const smap = renderer.shadowMap, draw = smap.render, clear = renderer.clear, SM = GFX.shadowCache = { on: true, full: 0, partial: 0 }, tiny = new Set(); // tiny: every train and person on any table
  const watch = (light, table) => {
    const movers = []; for (const root of table.movers) root.traverse(o => { if (o.isMesh && o.castShadow) { movers.push(o); tiny.add(o); } });
    const stage = new THREE.Object3D(); stage.children = movers; // a list for the shadow pass to walk; the meshes keep their real parents
    const old = light.userData.cache; if (old && old.still) old.still.stale = true; light.userData.cache = { movers, stage, group: table.group, still: old ? old.still : null, moved: false }; // one lamp can be handed from table to table
  };

  watch.forget = table => { for (const root of table.movers) root.traverse(o => tiny.delete(o)); }; // the table is being taken away

  smap.render = function (lights, root, cam) {
    if (!smap.enabled || !smap.autoUpdate && !smap.needsUpdate) return; // the floor reflection reuses the shadows of the main view
    const rest = [];
    for (const l of lights) {
      const c = l.userData.cache, sh = l.shadow; if (!c) { rest.push(l); continue; }
      const moved = c.moved; c.moved = false;
      if (!SM.on || !c.group.visible) { if (moved && c.group.visible) sh.needsUpdate = true; if (sh.needsUpdate) c.still = c.still && (c.still.stale = true, c.still); rest.push(l); continue; }
      if (!moved) { if (sh.needsUpdate && c.still) c.still.stale = true; rest.push(l); continue; }
      if (!c.still || c.still.stale || sh.needsUpdate) { // something other than the trains and people changed, or this is the first time
        for (const m of c.movers) m.castShadow = false;
        sh.needsUpdate = true; draw.call(smap, [l], root, cam); for (const m of c.movers) m.castShadow = true;
        if (!c.still) { const { width: w, height: h } = sh.map, rt = c.still = new THREE.WebGLRenderTarget(w, h); rt.depthTexture = new THREE.DepthTexture(w, h, sh.map.depthTexture.type); rt.depthTexture.format = sh.map.depthTexture.format; renderer.initRenderTarget(rt); }
        renderer.copyTextureToTexture(sh.map.depthTexture, c.still.depthTexture); c.still.stale = false; SM.full++;
      } else renderer.copyTextureToTexture(c.still.depthTexture, sh.map.depthTexture);
      renderer.clear = () => { }; // keep the copied picture instead of wiping it
      try { sh.needsUpdate = true; draw.call(smap, [l], c.stage, cam); } finally { renderer.clear = clear; } SM.partial++;
    }
    // only a table's own lamp shows the shadows of its trains and people; the big lamps are redrawn too rarely and would leave them behind
    const own = rest.filter(l => l.userData.cache), big = rest.filter(l => !l.userData.cache);
    if (own.length) draw.call(smap, own, root, cam); if (big.length) { for (const m of tiny) m.castShadow = false; draw.call(smap, big, root, cam); for (const m of tiny) m.castShadow = true; }
  };
  return watch;
})();
