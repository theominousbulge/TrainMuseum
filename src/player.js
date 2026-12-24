// Shared by both pages: walking, looking, pressing E, on-screen notes, steam and lamps. Movement matches the first museum exactly.
const $ = id => document.getElementById(id);
const interact = [], state = { on: false, t0: 0, notch: 0, speed: 0, heat: 0, chuff: 0, whistle: 0, bell: 0 };
const solids = [];
const solid = (x0, x1, z0, z1, top, bottom = 0) => { solids.push({ x0, x1, z0, z1, bottom, top: () => top }); };
const blockers = []; // extra walls that are not boxes: (x, z) => true where nobody can stand

const mkSpot = (x, y, z, tx, ty, tz, k, ang, size) => { const s = new THREE.SpotLight(0xffc98a, k, 26, ang, .7, 1.7); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); s.castShadow = true; s.shadow.mapSize.setScalar(LITE ? LITE.shadow : size); s.shadow.bias = -.0004; s.shadow.normalBias = .025; s.shadow.camera.near = 1; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true; scene.add(s, s.target); return s; };

// Never draw more than 90 pictures a second, whatever the screen can do. Both pages ask this before drawing.
const FRAME = 1000 / (PHONE ? 30 : 90); let frameAt = 0; // a steady 30 on phones
const frameDue = now => { if (now < frameAt - 1.5) return false; frameAt = Math.max(frameAt, now - FRAME) + FRAME; return true; };

// ---------- steam and sparks ----------
const PN = 900, pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 4), pSize = new Float32Array(PN), pool = Array.from({ length: PN }, () => ({ life: 0 })); let pi = 0;
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('col', new THREE.BufferAttribute(pCol, 4)); pGeo.setAttribute('size', new THREE.BufferAttribute(pSize, 1));
const pMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 col; attribute float size; varying vec4 c; uniform float h; void main(){ c=col; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=min(size*h/-m.z,420.); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d)*c.a; if(a<.004) discard; gl_FragColor=vec4(c.rgb,a); }' });
const pMesh = new THREE.Points(pGeo, pMat); pMesh.frustumCulled = false; pMesh.renderOrder = 6; scene.add(pMesh);
function emit(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, grav = 0) { const p = pool[pi = (pi + 1) % PN]; Object.assign(p, { x, y, z, vx, vy, vz, life, max: life, s0, s1, r, g, b, a, grav }); }
function updateParticles(dt) {
  for (let i = 0; i < PN; i++) {
    const p = pool[i]; if (p.life <= 0) { pSize[i] = 0; pCol[i * 4 + 3] = 0; continue; }
    p.life -= dt; const k = 1 - Math.max(0, p.life) / p.max, dr = Math.exp(-dt * .9); p.vy -= p.grav * dt; p.vx *= dr; p.vz *= dr; if (!p.grav) p.vy *= Math.exp(-dt * .4);
    p.x += p.vx * dt; p.y = Math.max(.03, p.y + p.vy * dt); p.z += p.vz * dt; pPos.set([p.x, p.y, p.z], i * 3); pSize[i] = lerp(p.s0, p.s1, Math.sqrt(k)); pCol.set([p.r, p.g, p.b, p.a * Math.min(1, k * 12) * (1 - k)], i * 4);
  }
  pGeo.attributes.position.needsUpdate = pGeo.attributes.col.needsUpdate = pGeo.attributes.size.needsUpdate = true;
}

// ---------- HUD ----------
let toastT; function toast(s) { $('toast').textContent = s; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), 4200); }
// A plaque's text stays up, wherever the visitor walks, until it is closed. Nothing else can be used meanwhile.
let cardOpen = false; function showCard(t, sub, text, extra = '') { $('card').innerHTML = `<h2>${t}</h2><em>${sub}</em><p>${text}</p>${extra && `<p class="home">${extra}</p>`}<p class="close">${PHONE ? 'Tap to close' : 'Press <kbd>E</kbd> to close'}</p>`; $('card').classList.add('show'); cardOpen = true; fitCard(); }
function closeCard() { $('card').classList.remove('show'); cardOpen = false; }
// The lettering is as large as the window allows (style.css), and shrinks only if a long text would not fit.
function fitCard() { const c = $('card'); c.style.fontSize = ''; if (PHONE) return void (c.scrollTop = 0); for (let s = parseFloat(getComputedStyle(c).fontSize); s > 12 && c.offsetHeight > innerHeight - 32; s--) c.style.fontSize = s - 1 + 'px'; }
addEventListener('resize', () => { if (cardOpen) fitCard(); });

// ---------- player (same feel as the first museum) ----------
const P = { pos: V3(-1.5, 0, 36), vel: V3(), yaw: .38, pitch: .02, ground: true, bob: 0, eye: 1.65, stepAcc: 0, eyeLag: 0, shake: 0 };
const stick = { x: 0, y: 0, run: false }; // the thumb stick on a phone (touch.js)
const keys = {}, RAD = .3; let dragging = false, target = null, underfoot = () => 'stone'; // underfoot: what the visitor is standing on, for the sound of the steps
// Is (x, z) within a solid, widened by p? One with r stands turned by that angle about (cx, cz).
function within(s, x, z, p) { if (s.r !== undefined) { const a = x - s.cx, c = z - s.cz; x = Math.cos(s.r) * a - Math.sin(s.r) * c; z = Math.sin(s.r) * a + Math.cos(s.r) * c; } return x > s.x0 - p && x < s.x1 + p && z > s.z0 - p && z < s.z1 + p; }
function supportAt(x, z, feet) { let h = 0; for (const s of solids) if (within(s, x, z, .1)) { const t = s.top(); if (t <= feet + .5 && t > h) h = t; } return h; }
function blocked(x, z, feet) { for (const f of blockers) if (f(x, z)) return true; for (const s of solids) if (within(s, x, z, RAD) && s.top() > feet + .5 && s.bottom < feet + 1.75) return true; return false; }
function movePlayer(dt) {
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y, r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
  const run = keys.ShiftLeft || keys.ShiftRight || stick.run, sp = run ? 7.4 : 4.1, l = Math.max(1, Math.hypot(f, r)), sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), k = 1 - Math.exp(-dt * (P.ground ? 12 : 3));
  P.vel.x = lerp(P.vel.x, (-sn * f + cs * r) / l * sp, k); P.vel.z = lerp(P.vel.z, (-cs * f - sn * r) / l * sp, k);
  if (P.ground && keys.Space) { P.vel.y = 4.6; P.ground = false; }
  const n = Math.ceil(Math.hypot(P.vel.x, P.vel.z) * dt / .12) || 1;
  for (let i = 0; i < n; i++) {
    const dx = P.vel.x * dt / n, dz = P.vel.z * dt / n;
    if (!blocked(P.pos.x + dx, P.pos.z, P.pos.y)) P.pos.x += dx; else P.vel.x = 0; if (!blocked(P.pos.x, P.pos.z + dz, P.pos.y)) P.pos.z += dz; else P.vel.z = 0;
    if (P.ground) { const h = supportAt(P.pos.x, P.pos.z, P.pos.y); if (h < P.pos.y - .5) P.ground = false; else { P.eyeLag += P.pos.y - h; P.pos.y = h; } }
  }
  if (!P.ground) { P.vel.y -= 12 * dt; P.pos.y += P.vel.y * dt; const h = supportAt(P.pos.x, P.pos.z, P.pos.y); if (P.vel.y <= 0 && P.pos.y <= h) { P.pos.y = h; P.ground = true; P.vel.y = 0; Snd.step(underfoot()); } }
  P.eyeLag *= Math.exp(-dt * 14); const v = Math.hypot(P.vel.x, P.vel.z); if (P.ground && v > .5) { P.bob += v * dt; P.stepAcc += v * dt; if (P.stepAcc > (run ? 2.3 : 1.65)) { P.stepAcc = 0; Snd.step(underfoot()); } }
}
function placeCamera() { camera.position.set(P.pos.x, P.pos.y + P.eye + P.eyeLag + Math.sin(P.bob * 3.8) * .025 + P.shake * Math.sin(performance.now() * .071), P.pos.z); camera.rotation.set(P.pitch, P.yaw, 0); }
function pickTarget() {
  if (cardOpen) { target = null; $('prompt').classList.remove('show'); return; }
  const d = camera.getWorldDirection(V3()), v = V3(); let best = null, bs = 0;
  for (const o of interact) { if (o.when && !o.when()) continue; v.copy(o.pos).sub(camera.position); const l = v.length(); if (l > o.r) continue; const a = v.dot(d) / l; if (a < (o.min || .84)) continue; if (a > bs) { bs = a; best = o; } }
  target = best; $('prompt').classList.toggle('show', !!best); if (best) $('what').textContent = best.label();
}
const canvas = renderer.domElement;
function play() { calmMouse(); $('go').blur(); if (!state.on) { if (state.t0) begin(); else if (!TOUR.gliding) { TOUR.enter(); document.body.classList.add('gliding'); } } Snd.start(); capture(); }
// Browsers refuse to take the mouse back straight after Esc. Until they allow it the view follows the free mouse, and the next key or click tries again.
if (!PHONE) canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (document.pointerLockElement) document.exitPointerLock(); if (state.on) pause(); $('go').onclick = () => location.reload(); $('go').disabled = false; $('go').textContent = 'Start again'; document.querySelector('#title p').textContent = 'The graphics chip was reset, so the museum has to open again.'; }); // the spare copies of shapes and pictures are gone, so it cannot carry on by itself; phones have their own message in touch.js
function capture() { if (PHONE) return; try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* the free mouse still works */ } }
let pausedAt = 0, settle = 0;
// Taking or releasing the mouse can report the cursor's jump as one huge movement. Ignore movement for a moment afterwards, and any single leap.
const calmMouse = () => { settle = performance.now() + 150; }, leap = e => performance.now() < settle || Math.abs(e.movementX) > 300 || Math.abs(e.movementY) > 300;
function begin() { state.on = true; if (!state.t0) state.t0 = performance.now(); document.body.classList.remove('gliding'); document.body.classList.add('playing'); }
function pause() { pausedAt = performance.now(); for (const k in keys) keys[k] = false; document.body.classList.remove('playing', 'gliding'); if (TOUR.gliding) return TOUR.cancel(); state.on = false; $('go').textContent = 'Back to the hall'; }
$('go').addEventListener('click', play);
document.addEventListener('pointerlockchange', () => { calmMouse(); if (!document.pointerLockElement && (state.on || TOUR.gliding)) pause(); });
canvas.addEventListener('mousedown', () => { dragging = true; if (state.on && !document.pointerLockElement) play(); });
addEventListener('mouseup', () => dragging = false);
addEventListener('mousemove', e => { if (!leap(e) && state.on && (document.pointerLockElement || dragging || state.t0)) { P.yaw -= e.movementX * .0022; P.pitch = clamp(P.pitch - e.movementY * .0022, -1.5, 1.5); } });
addEventListener('keydown', e => {
  if (e.code === 'KeyG' && !e.repeat) { GFX.reflect = !GFX.reflect; GFX.bloom = GFX.reflect; GFX.auto = false; const now = 'Fancy graphics ' + (GFX.reflect ? 'on' : 'off'); $('gfx').textContent = now + ' (press to change)'; toast(now); } // works in the menu too
  if (e.code === 'Escape' && !state.on && state.t0 && !e.repeat) { if (performance.now() - pausedAt > 250) play(); return; }
  if (state.on && !document.pointerLockElement && e.code !== 'Escape') capture();
  if (!state.on && !TOUR.gliding) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys[e.code] = true; if (e.code === 'Escape' && !document.pointerLockElement) return e.repeat ? undefined : pause(); if (e.repeat || !state.on) return; if (e.code === 'KeyE') { if (cardOpen) closeCard(); else if (target) target.act(); }
});
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
