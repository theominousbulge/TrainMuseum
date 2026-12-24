// Phones and tablets: a walking stick for the left thumb, looking with the right, a button in the middle for whatever is in reach, and the settings in the menu.
if (PHONE) (() => {
  const el = (id, parent = document.body, tag = 'div') => { const e = document.createElement(tag); e.id = id; parent.append(e); return e; };
  const pad = el('touch'), ring = el('stick', pad), knob = el('knob', ring), menu = el('menu', document.body, 'button'), meter = el('meter'), sideways = el('sideways');
  menu.textContent = 'Menu'; sideways.innerHTML = '<p>Turn your phone sideways, or tap here</p>'; $('stage').after(pad);

  // ---------- thumbs ----------
  const REACH = 52, walk = { id: null, x: 0, y: 0 }, look = { id: null, x: 0, y: 0, far: 0, t: 0 };
  const standStill = () => { walk.id = null; stick.x = stick.y = 0; stick.run = false; ring.className = ''; ring.style.left = ring.style.top = knob.style.transform = ''; }, letGo = () => { standStill(); look.id = null; };
  const spot = e => turned ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY }; // where a finger is on the picture
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); if (!state.on) return; try { pad.setPointerCapture(e.pointerId); } catch (x) { /* the finger has already left */ } const { x, y } = spot(e);
    if (walk.id === null && x < viewW() / 3 && y > viewH() / 2) { Object.assign(walk, { id: e.pointerId, x, y }); ring.className = 'held'; ring.style.left = x + 'px'; ring.style.top = y + 'px'; }
    else if (look.id === null) Object.assign(look, { id: e.pointerId, x, y, far: 0, t: performance.now() });
  });
  pad.addEventListener('pointermove', e => {
    if (!state.on) return; const { x, y } = spot(e);
    if (e.pointerId === walk.id) {
      const dx = x - walk.x, dy = y - walk.y, d = Math.hypot(dx, dy), k = d < 7 ? 0 : Math.min(1, d / REACH) / d; stick.x = dx * k; stick.y = -dy * k; stick.run = d > REACH * 1.35; ring.classList.toggle('run', stick.run);
      const m = Math.min(1, REACH / (d || 1)); knob.style.transform = `translate(${dx * m}px, ${dy * m}px)`;
    } else if (e.pointerId === look.id) {
      const dx = x - look.x, dy = y - look.y; look.x = x; look.y = y; look.far += Math.hypot(dx, dy);
      P.yaw -= dx * .0048 * SET.look; P.pitch = clamp(P.pitch - dy * .0042 * SET.look, -1.5, 1.5);
    }
  });
  const up = e => {
    if (e.pointerId === walk.id) standStill();
    else if (e.pointerId === look.id) { look.id = null; if (e.type === 'pointerup' && state.on && look.far < 12 && performance.now() - look.t < 350) { const { x, y } = spot(e); tap(x, y); } }
  };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  const closeCard = () => { $('card').classList.remove('show'); cardPos = null; };
  // A quick tap closes the open sign, or uses the thing under the finger if it is within reach.
  function tap(x, y) {
    if (cardPos) return closeCard(); const v = V3(); let best = null, near = 64;
    for (const o of interact) { if (o.when && !o.when() || camera.position.distanceTo(o.pos) > o.r) continue; v.copy(o.pos).project(camera); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * viewW() - x, (1 - v.y) / 2 * viewH() - y); if (d < near) { near = d; best = o; } }
    if (best) best.act();
  }
  $('prompt').addEventListener('pointerdown', e => { e.preventDefault(); if (state.on && target) target.act(); });
  $('card').addEventListener('click', closeCard);

  // ---------- menu, full screen, and leaving the page ----------
  const stop = () => { letGo(); if (state.on) pause(); };
  menu.addEventListener('click', stop);
  const landscape = () => { const d = document.documentElement, turnIt = () => screen.orientation.lock('landscape'), no = () => { /* iPhones allow neither; turning the phone still works */ }; try { if (document.fullscreenElement) turnIt().catch(no); else d.requestFullscreen({ navigationUI: 'hide' }).then(turnIt).catch(no); } catch (e) { no(); } };
  $('go').addEventListener('click', landscape);
  // iPhones, and browsers inside other apps, cannot turn the page. If it is still upright a moment after the tap, turn the picture ourselves.
  let asked = false; const lay = () => { const side = asked && innerHeight > innerWidth, d = document.body.style; if (side !== turned) letGo(); turned = side; document.documentElement.classList.toggle('turned', side); d.width = side ? innerHeight + 'px' : ''; d.height = side ? innerWidth + 'px' : ''; resize(); };
  addEventListener('resize', lay); sideways.addEventListener('click', () => { landscape(); setTimeout(() => { asked = true; lay(); }, document.documentElement.requestFullscreen ? 700 : 0); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); if (Snd.ctx) Snd.ctx.suspend(); } });
  document.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault(); stop(); const low = SET.picture === 'low'; SET.picture = 'low'; saveSettings(); $('go').onclick = () => location.reload(); $('go').disabled = false; $('go').textContent = 'Start again';
    document.querySelector('#title p').textContent = 'The phone ran out of graphics memory. ' + (low ? 'Closing other apps may help.' : 'The picture is now set to Low.');
  });

  // ---------- settings ----------
  const box = el('settings', $('title')), row = (name, key, choices, change) => {
    const r = document.createElement('div'), all = choices.map(([label, value]) => { const b = document.createElement('button'); b.textContent = label; b.addEventListener('click', () => { if (SET[key] === value) return; SET[key] = value; saveSettings(); mark(); if (change) change(value); }); r.append(b); return [b, value]; });
    const mark = () => { for (const [b, v] of all) b.setAttribute('aria-pressed', SET[key] === v); }; mark(); r.setAttribute('role', 'group'); r.setAttribute('aria-label', name); const t = document.createElement('span'); t.textContent = name; box.append(t, r);
  };
  row('Picture', 'picture', [['Low', 'low'], ['Medium', 'medium'], ['High', 'high']], () => { $('go').disabled = true; $('go').innerHTML = 'Loading<span class="dots"><i>.</i><i>.</i><i>.</i></span>'; setTimeout(() => location.reload(), 60); });
  row('Look speed', 'look', [['Slow', .65], ['Normal', 1], ['Fast', 1.5]]);
  row('Speed counter', 'meter', [['Off', false], ['On', true]]);
  { const n = document.createElement('small'); n.textContent = 'Changing the picture loads the museum again.'; box.append(n); }

  // The counter: pictures a second, the longest wait in the last second, and how much of the chosen sharpness is left after any automatic lowering.
  let n = 0, since = 0, before = 0, worst = 0; const draw = renderFrame;
  renderFrame = () => { draw(); const now = performance.now(); if (before) worst = Math.max(worst, now - before); before = now; n++; if (now - since > 1000) { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); meter.style.display = SET.meter && state.on ? 'block' : 'none'; meter.textContent = `${Math.round(n * 1000 / (now - since))} fps · slowest ${Math.round(worst)} ms · ${SET.picture} ${s.x}×${s.y}`; n = worst = 0; since = now; } };
})();
