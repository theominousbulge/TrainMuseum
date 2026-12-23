// Less work per frame, and no surprises later. Used by the Steam Hall only, and loaded last, once everything is built.

watchShadows(hall.table, promontory); watchShadows(hall.consol.table, horseshoe); watchShadows(hall.rocket.table, sankey); // see shadows.js

// ---------- 2. A cheaper floor reflection ----------
// The floor blurs what it reflects, so the reflection is drawn at a quarter of the screen's width and height,
// and leaves out anything too small or too far away to survive the blur.
{
  GFX.mirrorDiv = 4; resize();
  const FINE = new Set([M.brightwork, M.rods, M.coal, M.rope, M.cutwood, M.bark]), items = [], c = V3();
  scene.updateMatrixWorld(true); scene.traverse(o => {
    if (!o.isMesh || o === floorMesh || !(o.layers.mask & 1) || o.material.side === THREE.BackSide) return;
    o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere, r = s.radius * o.matrixWorld.getMaxScaleOnAxis(); if (r > 15) return; // the building itself always shows
    items.push({ o, r, at: c.copy(s.center).applyMatrix4(o.matrixWorld).clone(), mask: o.layers.mask, fine: FINE.has(o.material), out: false });
  });
  GFX.beforeMirror = () => { for (const i of items) { const d = Math.max(.1, i.at.distanceTo(camera.position) - i.r), k = i.out ? .9 : 1; i.out = i.r / d < .03 / k || i.fine && d > 13 * k; if (i.out) i.o.layers.mask = 0; } }; // k: a little slack, so nothing flips back and forth at the limit
  GFX.afterMirror = () => { for (const i of items) if (i.out) i.o.layers.mask = i.mask; };
}

// ---------- 3. Get everything ready before the curtain goes up ----------
// The graphics chip prepares each thing the first time it is drawn, and opening the sound system takes a moment.
// Doing both now adds a little to the loading time, and saves a freeze in the middle of the opening shot.
{
  const culled = []; scene.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints)) { culled.push(o); o.frustumCulled = false; } });
  sankey.group.visible = sankey.grass.visible = true; renderFrame(); for (const o of culled) o.frustumCulled = true;
  try { Snd.start(); } catch (e) { /* it will be tried again on Enter */ }
  $('go').disabled = false; $('go').textContent = 'Enter the hall';
}
