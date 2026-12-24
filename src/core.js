// Shared helpers: geometry batching, canvas textures, materials, renderer + post effects, audio.
const PI = Math.PI, TAU = PI * 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let _seed = 7;
const rnd = () => { _seed = (_seed * 16807) % 2147483647; return _seed / 2147483647; };
const FONT = '"Gill Sans MT","Gill Sans","Trebuchet MS",sans-serif';

// ---------- textures ----------
// Phones have far less picture memory: paint at full size as always, then keep a smaller copy. Nothing under 512 across is touched.
let painted = []; // pictures whose full-size copy in ordinary memory can go once the graphics chip has them. While an engine is being built, backstage.js swaps in that engine's own list
function shrunk(c) {
  const big = Math.max(c.width, c.height), k = Math.max(LITE.tex, 512 / big); if (k >= 1) return c;
  const s = document.createElement('canvas'), g = s.getContext('2d'); s.width = Math.max(1, Math.round(c.width * k)); s.height = Math.max(1, Math.round(c.height * k)); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, s.width, s.height); c.width = c.height = 1; return s;
}
function canvasTex(w, h, draw, repeat, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(LITE ? shrunk(c) : c); painted.push(t);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = LITE ? LITE.sharp : 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function speckle(g, w, h, n, alpha) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${alpha * rnd()})` : `rgba(255,255,255,${alpha * rnd()})`;
    const s = 1 + rnd() * 2.5; g.fillRect(rnd() * w, rnd() * h, s, s);
  }
}
function brickDraw(g, w, h) {
  g.fillStyle = '#8d7a6b'; g.fillRect(0, 0, w, h);
  const rows = 16, cols = 6, bh = h / rows, bw = w / cols;
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const l = 33 + (((r * 7 + ((c + cols) % cols) * 13) % 11) / 11) * 12;
    g.fillStyle = `hsl(${12 + (r * 5 + ((c + cols) % cols) * 3) % 8},38%,${l}%)`;
    g.fillRect(c * bw + (r % 2 ? bw / 2 : 0) + 2, r * bh + 2, bw - 4, bh - 4);
  }
  speckle(g, w, h, 9000, .13);
}
function floorDraw(g, w, h) {
  const s = w / 2;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    g.fillStyle = (x + y) % 2 ? '#3c4442' : '#b9ae98';
    g.fillRect(x * s, y * s, s, s);
  }
  speckle(g, w, h, 16000, .16);
  g.strokeStyle = 'rgba(20,18,14,.6)'; g.lineWidth = 3;
  for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
}
function woodDraw(g, w, h) {
  for (let i = 0; i < 4; i++) {
    g.fillStyle = `hsl(27,42%,${27 + (i * 37 % 4) * 2.5}%)`; g.fillRect(0, i * h / 4, w, h / 4 - 2);
    for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(30,14,4,${rnd() * .22})`; g.fillRect(0, i * h / 4 + rnd() * h / 4, w, 1 + rnd() * 2); }
  }
}

// ---------- materials ----------
const std = (color, roughness, metalness, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, extra));
const M = {
  black: std(0x15171a, .32, .35), iron: std(0x2b3033, .55, .6), cabRoof: std(0x15171a, .4, .3, { side: THREE.DoubleSide }), green: std(0x0f4a33, .22, .25), greenDk: std(0x123226, .45, .3),
  red: std(0xa3161a, .3, .2), brass: std(0xd9a53e, .2, 1), copper: std(0xc0683c, .26, 1), steel: std(0xc4ccd2, .24, 1),
  cream: std(0xe9dfc4, .5, 0), yellow: std(0xe0a81e, .35, .1), white: std(0xf2f2ee, .45, .05), coal: std(0x0d0d0f, .55, .1, { flatShading: true }),
  rope: std(0x7a1222, .85, 0), stone: std(0x8b8880, .9, 0), ballast: std(0x55504a, 1, 0), roof: std(0x4d5a57, .85, .05, { side: THREE.DoubleSide }),
  brick: std(0xffffff, .92, 0, { map: canvasTex(512, 512, brickDraw, [.5, .5]) }),
  wood: std(0xffffff, .55, 0, { map: canvasTex(512, 512, woodDraw, [1, 1]) }),
  grass: std(0x5d8a3c, .95, 0), leaf: std(0x2f6330, .9, 0, { flatShading: true }), water: std(0x3a7f9c, .08, .2),
  bulb: std(0xfff0cc, .4, 0, { emissive: 0xffc777, emissiveIntensity: 1 }),
  fire: std(0x120502, .8, 0, { emissive: 0xff5a14, emissiveIntensity: 0 }),
  headlamp: std(0xfff6dd, .2, 0, { emissive: 0xffe2a8, emissiveIntensity: .15 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xcfe6ee, roughness: .1, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide }),
};

// ---------- batching: everything static of one material becomes one mesh ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), ONE = V3(1, 1, 1);
class Builder {
  constructor() { this.parts = new Map(); }
  addM(geo, mat, matrix) {
    const g = geo.clone(); // corners stay shared between triangles, which takes less than half the room
    g.applyMatrix4(matrix);
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g);
    return this;
  }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = ONE) {
    return this.addM(geo, mat, _m.compose(V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), s));
  }
  box(mat, w, h, d, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz); }
  // r1 is the radius at the positive end of the axis
  cyl(mat, r1, r2, len, x, y, z, axis = 'y', seg = 28, open = false) {
    const r = axis === 'z' ? [PI / 2, 0, 0] : axis === 'x' ? [0, 0, -PI / 2] : [0, 0, 0];
    return this.add(new THREE.CylinderGeometry(r1, r2, len, seg, 1, open), mat, x, y, z, ...r);
  }
  rod(mat, r, a, b, seg = 8) {
    const d = b.clone().sub(a), l = d.length();
    _q.setFromUnitVectors(V3(0, 1, 0), d.normalize());
    return this.addM(new THREE.CylinderGeometry(r, r, l, seg), mat, _m.compose(a.clone().add(b).multiplyScalar(.5), _q, ONE));
  }
  sphere(mat, r, x, y, z, sx = 1, sy = 1, sz = 1) { return this.add(new THREE.SphereGeometry(r, 24, 16), mat, x, y, z, 0, 0, 0, V3(sx, sy, sz)); }
  lathe(mat, pts, x, y, z, rx = 0, ry = 0, rz = 0, seg = 32) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), mat, x, y, z, rx, ry, rz); }
  build(cast, receive) { const job = this.building(cast, receive); let q; do q = job.next(); while (!q.done); return q.value; }
  // The same in small steps, for work that goes on while visitors walk about: const m = yield* b.building();
  *building(cast = true, receive = true) {
    const group = new THREE.Group();
    for (const [mat, list] of this.parts) {
      const n = list.reduce((s, g) => s + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
      for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const arr = new Float32Array(n * size); let o = 0;
        let some = 0; for (const g of list) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; if ((some += g.attributes[name].array.length) > 150000) { some = 0; yield; } }
        out.setAttribute(name, new THREE.BufferAttribute(arr, size)); yield;
      }
      {
        const ix = new (n < 65536 ? Uint16Array : Uint32Array)(list.reduce((s, g) => s + (g.index || g.attributes.position).count, 0)); let o = 0, first = 0, some = 0;
        for (const g of list) { const k = g.attributes.position.count, q = g.index && g.index.array; if (q) for (let i = 0; i < q.length; i++) ix[o++] = q[i] + first; else for (let i = 0; i < k; i++) ix[o++] = i + first; first += k; if ((some += q ? q.length : k) > 150000) { some = 0; yield; } }
        out.setIndex(new THREE.BufferAttribute(ix, 1)); out.userData.finished = true;
      }
      const mesh = new THREE.Mesh(out, mat); mesh.castShadow = cast; mesh.receiveShadow = receive;
      group.add(mesh); yield;
    }
    this.parts = new Map(); // the pieces are not needed again
    return group;
  }
}

// Once the graphics chip has its own copy of a shape or a picture, the one in ordinary memory is thrown away.
const dropArray = function () { this.array = new this.array.constructor(0); };
function* slimShape(g) {
  if (!g || !g.userData.finished || g.userData.slim) return; g.userData.slim = true; g.computeBoundingSphere(); yield;
  const n = g.attributes.normal.array, k = n.length / 3, s = new Int16Array(k * 4);
  for (let i = 0; i < k; i++) { for (let j = 0; j < 3; j++) s[i * 4 + j] = Math.round(clamp(n[i * 3 + j], -1, 1) * 32767); if (i % 60000 === 59999) yield; }
  g.setAttribute('normal', new THREE.BufferAttribute(s, 4, true)); for (const a of [...Object.values(g.attributes), g.index]) a.onUpload(dropArray);
}
function slimShapes(root) { root.traverse(o => { for (const _ of slimShape(o.geometry)); }); }
// Returns the pictures that could not go yet, because nothing has drawn them.
function slimPictures(root, list) {
  const users = new Map(); root.traverse(o => { for (const m of [o.material].flat()) if (m) for (const k in m) { const t = m[k]; if (t && t.isTexture) { if (!users.has(t.source)) users.set(t.source, new Set()); users.get(t.source).add(t); } } });
  return list.filter(t => { const all = users.get(t.source); if (!all || ![...all].every(q => renderer.properties.get(q).__version === q.version)) return true; t.image.width = t.image.height = 1; return false; });
}

// ---------- renderer, planar floor reflection, bloom ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(PHONE ? 60 : 70, 1, .08, 260);
camera.rotation.order = 'YXZ'; camera.layers.enable(1); // layer 1: airborne dust and light shafts, left out of the floor reflection

const GFX = { scale: 1, reflect: true, bloom: true, mirrorDiv: 2 };
const hdr = (samples = 0) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
if (LITE) Object.assign(GFX, { reflect: LITE.reflect, bloom: LITE.bloom });
const rtScene = hdr(LITE ? LITE.msaa : 4), rtMirror = hdr(LITE ? LITE.msaa : 4), mirrorLod = { value: 1.6 }; // the blur stays the same width on the floor whatever size the reflection is drawn at
rtMirror.texture.generateMipmaps = true; rtMirror.texture.minFilter = THREE.LinearMipmapLinearFilter; // soft, steady reflections
// Cap runaway highlights before edges are smoothed, otherwise thin brass sparkles as you move.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\(/g, 'if (directLight.visible) RE_Direct('); // skip lamps that do not reach the spot being drawn
THREE.ShaderChunk.opaque_fragment = 'outgoingLight = min(outgoingLight, vec3(7.));\n' + THREE.ShaderChunk.opaque_fragment;
let turned = false; // an upright phone that cannot turn the page itself: the page is drawn on its side instead (touch.js)
const viewW = () => turned ? innerHeight : innerWidth, viewH = () => turned ? innerWidth : innerHeight;
function resize() {
  const w = Math.max(2, viewW()), h = Math.max(2, viewH());
  renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? LITE.px : 1.75) * GFX.scale); renderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const s = renderer.getDrawingBufferSize(new THREE.Vector2());
  rtScene.setSize(s.x, s.y);
  const z = (rt, k) => rt.setSize(Math.max(2, s.x / k | 0), Math.max(2, s.y / k | 0));
  z(rtMirror, GFX.mirrorDiv); mirrorLod.value = 2.6 - Math.log2(GFX.mirrorDiv); for (const l of LEVELS) z(l.rt, l.k);
}
addEventListener('resize', resize);

const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
const pass = (frag, uniforms) => new THREE.ShaderMaterial({
  uniforms, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: frag,
});
// Glow. Each step averages every pixel of the one before it, so a tiny highlight fades smoothly
// as the camera moves; sampling only some pixels made highlights pop in and out like a strobe.
const LEVELS = [2, 4, 8, 16, 32].map(k => ({ k, rt: hdr() }));
const firstDown = pass(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
  vec4 tap(vec2 o){ vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(8.)); float l=max(c.r,max(c.g,c.b)); return vec4(c*smoothstep(.9,2.6,l),1.)/(1.+l*.5); }
  void main(){ vec4 s=vec4(0.); for(int y=0;y<4;y++) for(int x=0;x<4;x++) s+=tap(vec2(float(x),float(y))*1.-1.5); gl_FragColor=vec4(s.rgb/s.a,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
const down = pass(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv; vec3 s(float x,float y){ return texture2D(t,vUv+vec2(x,y)*px).rgb; }
  void main(){ vec3 c=s(0.,0.)*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
const up = pass(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv; vec3 s(float x,float y){ return texture2D(t,vUv+vec2(x,y)*px).rgb; }
  void main(){ gl_FragColor=vec4((s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.))/16.,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
up.blending = THREE.AdditiveBlending; up.transparent = true;
const finalPass = pass(`uniform sampler2D t,b; uniform float bloom; varying vec2 vUv; void main(){
  vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*bloom;
  vec2 q=vUv-.5; c*=1.-dot(q,q)*.75; gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`, { t: { value: rtScene.texture }, b: { value: LEVELS[0].rt.texture }, bloom: { value: 1 } });
function runPass(mat, target, src) {
  if (src) { mat.uniforms.t.value = src.texture; mat.uniforms.px.value.set(1 / src.width, 1 / src.height); }
  quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam);
}
function renderBloom() {
  runPass(firstDown, LEVELS[0].rt, rtScene);
  for (let i = 1; i < LEVELS.length; i++) runPass(down, LEVELS[i].rt, LEVELS[i - 1].rt);
  renderer.autoClear = false; for (let i = LEVELS.length - 1; i > 0; i--) runPass(up, LEVELS[i - 1].rt, LEVELS[i].rt); renderer.autoClear = true;
}
const mirrorCam = new THREE.PerspectiveCamera(), mirrorMatrix = new THREE.Matrix4(), mirrorOn = { value: 1 };
let floorMesh = null; mirrorCam.layers.enable(2); // layer 2: plain stand-ins that only the reflection sees
function floorMaterial(map) {
  const mat = std(0xffffff, .42, 0, { map, envMapIntensity: .25 }); if (LITE && !LITE.reflect) { mat.envMapIntensity = .7; mat.roughness = .3; return mat; }
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tRefl: { value: rtMirror.texture }, mRefl: { value: mirrorMatrix }, reflOn: mirrorOn, reflLod: mirrorLod });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mRefl; varying vec4 vRefl;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRefl = mRefl * modelMatrix * vec4(position,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl; uniform float reflOn, reflLod; varying vec4 vRefl;')
      .replace('#include <tonemapping_fragment>', `
        vec2 ru = vRefl.xy / vRefl.w; vec3 rc = vec3(0.);
        for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, q = sqrt(float(i) + .5) * .0017; rc += min(textureLod(tRefl, ru + vec2(cos(a), sin(a) * 1.8) * q, reflLod).rgb, vec3(3.)) / 12.; }
        float rf = pow(clamp(1. - abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.5);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, min(rc, vec3(4.)), (.1 + .5 * rf) * reflOn);
        #include <tonemapping_fragment>`);
  };
  return mat;
}
function renderMirror() {
  camera.updateMatrixWorld();
  const p = camera.position, d = camera.getWorldDirection(V3());
  const up = V3(0, 1, 0).applyQuaternion(camera.quaternion);
  mirrorCam.position.set(p.x, -p.y, p.z);
  mirrorCam.up.set(-up.x, up.y, -up.z);
  mirrorCam.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z);
  mirrorCam.updateMatrixWorld();
  mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
  mirrorMatrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  // oblique near plane so nothing below the floor leaks in
  const pl = new THREE.Plane(V3(0, 1, 0), 0).applyMatrix4(mirrorCam.matrixWorldInverse);
  const c = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = mirrorCam.projectionMatrix.elements;
  const q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;
  mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert();
  // shadows are drawn once per frame, by the main view, which sees everything that casts one
  const sm = renderer.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate; sm.autoUpdate = sm.needsUpdate = false;
  if (GFX.beforeMirror) GFX.beforeMirror(); floorMesh.visible = false; renderer.setRenderTarget(rtMirror); renderer.render(scene, mirrorCam); floorMesh.visible = true; if (GFX.afterMirror) GFX.afterMirror(); sm.autoUpdate = au; sm.needsUpdate = nu;
}
function renderFrame() {
  mirrorOn.value = GFX.reflect ? 1 : 0;
  if (GFX.reflect && floorMesh) renderMirror();
  renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
  finalPass.uniforms.bloom.value = GFX.bloom ? .27 : 0;
  if (GFX.bloom) renderBloom();

  runPass(finalPass, null);
}

// ---------- audio, all synthesized ----------
const Snd = {
  ctx: null,
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.out = c.createGain(); this.out.gain.value = .5;
    const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination);
    // a big brick hall echo
    const len = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const conv = c.createConvolver(); conv.buffer = ir; const wet = this.wet = c.createGain(); wet.gain.value = .35;
    this.out.connect(conv); conv.connect(wet); wet.connect(comp);
    // a second, short and muffled echo for the auction room, where cloth and carpet swallow the sound
    const sl = c.sampleRate * .32 | 0, si = c.createBuffer(2, sl, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = si.getChannelData(ch); let y = 0; for (let i = 0; i < sl; i++) d[i] = (y += ((Math.random() * 2 - 1) - y) * .22) * 2.2 * Math.pow(1 - i / sl, 2.6); }
    const near = c.createConvolver(); near.buffer = si; const snug = this.snug = c.createGain(); snug.gain.value = 0; this.out.connect(near); near.connect(snug); snug.connect(comp);
    // station sounds pass through this, so that they arrive dull and distant from the next room
    this.far = c.createBiquadFilter(); this.far.type = 'lowpass'; this.far.frequency.value = 9000; this.far.connect(this.out);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    // the air of a big hall: a low, barely heard breath
    const s = c.createBufferSource(), lp = c.createBiquadFilter(), air = this.air = c.createGain(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = .37; lp.type = 'lowpass'; lp.frequency.value = 210; air.gain.value = 0; s.connect(lp); lp.connect(air); air.connect(comp); s.start(); this.place = null;
  },
  // hush: 0 in the echoing depot, 1 in the auction room. live: false while the menu is open.
  room(hush, live) {
    if (!this.ctx || this.place !== null && Math.abs(hush - this.place) < .01 && live === this.live) return; this.place = hush; this.live = live;
    for (const [p, v] of [[this.wet.gain, lerp(.55, .1, hush)], [this.snug.gain, .5 * hush], [this.far.frequency, lerp(9000, 700, hush)], [this.air.gain, live ? lerp(.022, .006, hush) : 0]]) p.setTargetAtTime(v, this.ctx.currentTime, .12);
  },
  distant(play) { this.bus = this.far; play(); this.bus = null; }, // whatever this plays comes from the depot
  env(vol, a, hold, r, t) {
    const g = this.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + r); g.connect(this.bus || this.out); return g;
  },
  tone(f, { type = 'sine', vol = .2, a = .005, hold = 0, r = .3, delay = 0, lp = 0, bend = 1 } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = this.env(vol, a, hold, r, t);
    o.type = type; o.frequency.setValueAtTime(f * bend, t); o.frequency.linearRampToValueAtTime(f, t + a + .06);
    if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); q.connect(g); } else o.connect(g);
    o.start(t); o.stop(t + a + hold + r + .05);
  },
  hiss({ f = 1000, q = 1, vol = .2, a = .005, hold = 0, r = .2, delay = 0, type = 'bandpass' } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), b = c.createBiquadFilter();
    s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(this.env(vol, a, hold, r, t));
    s.start(t, Math.random()); s.stop(t + a + hold + r + .05);
  },
  step(on = 'stone') {
    const v = .85 + Math.random() * .3, p = .92 + Math.random() * .16;
    if (on === 'carpet') { this.hiss({ f: 150 * p, q: .7, vol: .3 * v, a: .022, r: .12 }); return; } // a soft pad, no heel
    if (on === 'wood') { this.tone(112 * p, { type: 'triangle', vol: .075 * v, r: .1 }); this.hiss({ f: 430 * p, q: 1.4, vol: .12 * v, r: .06 }); return; } // hollow boards
    this.hiss({ f: 270 * p, q: 1.2, vol: .34 * v, r: .08 }); this.hiss({ f: 2300 * p, q: 1.6, vol: .17 * v, r: .028 }); this.hiss({ f: 1500 * p, q: 1.4, vol: .08 * v, r: .03, delay: .07 }); // heel, then toe
  },
  pickup() { [660, 880, 1320, 1760].forEach((f, i) => this.tone(f, { vol: .13, r: .6, delay: i * .08 })); },
  clink(i) { this.tone(700 + i * 120, { vol: .16, r: .5, type: 'triangle' }); this.hiss({ f: 3500, q: 3, vol: .14, r: .08 }); },
  bell() { [620, 1240, 1705, 2520].forEach((f, i) => this.tone(f, { vol: .2 / (i + 1), r: 1.6 - i * .25 })); },
  ding() { this.tone(1150, { vol: .12, r: .35 }); this.tone(2310, { vol: .05, r: .2 }); },
  chuff(v = 1) { this.hiss({ f: 480, q: .6, vol: .34 * v, a: .015, r: .19 }); this.hiss({ f: 110, q: 1, vol: .4 * v, a: .01, r: .14 }); },
  whistle(d = 1.3) { [523, 622, 784, 932].forEach(f => this.tone(f, { type: 'triangle', vol: .1, a: .09, hold: d, r: .5, bend: .86 })); this.hiss({ f: 2400, q: .8, vol: .07, a: .05, hold: d, r: .4 }); },
  horn: {
    steam() { Snd.whistle(1.1); },
    stream() { [349, 440, 523].forEach(f => Snd.tone(f, { type: 'triangle', vol: .13, a: .08, hold: .9, r: .5, bend: .9 })); Snd.hiss({ f: 1500, vol: .06, hold: .9, r: .4 }); },
    diesel() { for (const [dl, h] of [[0, .5], [.85, 1.1]]) [233, 277, 349, 415].forEach(f => Snd.tone(f, { type: 'sawtooth', vol: .07, a: .05, hold: h, r: .25, delay: dl, lp: 1500, bend: .95 })); },
    bullet() { [[0, 740], [.32, 988]].forEach(([dl, f]) => { Snd.tone(f, { vol: .14, hold: .2, r: .5, delay: dl }); Snd.tone(f * 1.5, { vol: .05, hold: .2, r: .5, delay: dl }); }); Snd.hiss({ f: 700, q: .5, vol: .16, a: .9, r: 1.2, delay: .4 }); },
    kettle() { [0, .32].forEach(dl => { Snd.tone(1245, { type: 'triangle', vol: .12, a: .03, hold: .14, r: .12, delay: dl, bend: .8 }); Snd.hiss({ f: 3200, vol: .05, hold: .12, r: .1, delay: dl }); }); },
  },
};
