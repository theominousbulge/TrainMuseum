// Aged brickwork: a 4 m square of individually painted bricks with matching relief,
// plus slow-changing stains tied to position in the hall so the repeat never shows.
const REAL_BRICK = (() => {
  const SPAN = 4.05, COLS = 18, ROWS = 54, S = 2048, R = 1024;
  const seedAt = (r, c, k) => { const v = Math.sin(r * 127.1 + ((c % COLS) + COLS) % COLS * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  // English garden wall bond: every fourth course shows the short ends
  const eachBrick = (size, fn) => {
    const ph = size / ROWS, joint = size / COLS * .045;
    for (let r = 0; r < ROWS; r++) {
      const head = r % 4 === 3, n = head ? COLS * 2 : COLS, pw = size / n, off = head ? pw / 2 : r % 2 ? pw / 2 : 0;
      for (let c = -1; c < n; c++) {
        const id = ((c % n) + n) % n, q = k => seedAt(r, id + (head ? 100.5 : 0), k), j = k => (q(k) - .5) * joint * .9;
        fn(c * pw + off + joint / 2 + j(1), r * ph + joint / 2 + j(2) * .6, pw - joint + j(3), ph - joint + j(4) * .6, q, r, c);
      }
    }
  };
  // slightly ragged outline so edges look worn, not ruled
  const outline = (g, x, y, w, h, q, grow = 0) => {
    const d = h * .09; g.beginPath(); g.moveTo(x - grow + d * q(11), y - grow + d * q(12)); g.lineTo(x + w * .5, y - grow + d * q(13) * .7); g.lineTo(x + w + grow - d * q(14), y - grow + d * q(15)); g.lineTo(x + w + grow - d * q(16) * .6, y + h * .5); g.lineTo(x + w + grow - d * q(17), y + h + grow - d * q(18)); g.lineTo(x + w * .45, y + h + grow - d * q(19) * .7); g.lineTo(x - grow + d * q(20), y + h + grow - d * q(21)); g.closePath();
  };
  const color = canvasTex(S, S, (g, w, h) => {
    g.fillStyle = '#9a8c7b'; g.fillRect(0, 0, w, h); speckle(g, w, h, 60000, .22);
    eachBrick(S, (x, y, bw, bh, q) => {
      const t = q(5), hue = 9 + q(6) * 13, burnt = t > .91, pale = t < .08;
      g.fillStyle = burnt ? `hsl(${345 + q(6) * 20},16%,${21 + q(7) * 7}%)` : pale ? `hsl(${hue + 8},38%,${50 + q(7) * 7}%)` : `hsl(${hue},${40 + q(8) * 14}%,${31 + q(7) * 15}%)`;
      outline(g, x, y, bw, bh, q); g.fill(); g.save(); g.clip();
      for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '40,14,10' : '226,150,112'},${.05 + rnd() * .1})`; g.beginPath(); g.ellipse(x + rnd() * bw, y + rnd() * bh, bw * (.08 + rnd() * .25), bh * (.15 + rnd() * .35), rnd() * 3, 0, TAU); g.fill(); }
      for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${rnd() < .6 ? '30,12,9' : '240,205,180'},${.15 + rnd() * .3})`; g.fillRect(x + rnd() * bw, y + rnd() * bh, 1 + rnd() * 2, 1 + rnd() * 2); }
      g.fillStyle = 'rgba(255,214,186,.10)'; g.fillRect(x, y, bw, bh * .13); g.fillStyle = 'rgba(18,7,5,.26)'; g.fillRect(x, y + bh * .86, bw, bh * .2); g.restore();
    });
    speckle(g, w, h, 40000, .09);
  }, [1 / SPAN, 1 / SPAN]);
  // height field to normal map, wrapped so it tiles
  const normal = canvasTex(R, R, (g, w, h) => {
    g.fillStyle = '#3c3c3c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 30000, .14);
    eachBrick(R, (x, y, bw, bh, q) => {
      const v = 150 + q(9) * 60 | 0; g.fillStyle = `rgb(${v - 45},${v - 45},${v - 45})`; outline(g, x, y, bw, bh, q); g.fill(); g.fillStyle = `rgb(${v},${v},${v})`; outline(g, x + 1, y + 1, bw - 2, bh - 2, q); g.fill();
      if (q(10) > .6) { g.fillStyle = `rgba(60,60,60,${.3 + q(11) * .4})`; g.beginPath(); g.ellipse(x + q(12) * bw, y + q(13) * bh, 1 + q(14) * 3, 1 + q(15) * 2, 0, 0, TAU); g.fill(); }
    });
    speckle(g, w, h, 26000, .1);
    const src = g.getImageData(0, 0, w, h), out = g.createImageData(w, h), s = src.data, o = out.data, H = (x, y) => s[(((y + h) % h) * w + (x + w) % w) * 4];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x - 1, y) - H(x + 1, y)) / 90, dy = (H(x, y + 1) - H(x, y - 1)) / 90, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (y * w + x) * 4; o[i] = (dx * l * .5 + .5) * 255; o[i + 1] = (dy * l * .5 + .5) * 255; o[i + 2] = (l * .5 + .5) * 255; o[i + 3] = 255; }
    g.putImageData(out, 0, 0);
  }, [1 / SPAN, 1 / SPAN], false);
  const m = std(0xffffff, .93, 0, { map: color, normalMap: normal, normalScale: new THREE.Vector2(.85, .85) });
  m.shadowSide = THREE.DoubleSide; // the outer face blocks the sun too, so none slips through at the corners
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWall;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWall;
      float wh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + 1.), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 wp = vec2(vWall.x + vWall.z, vWall.y);
        float broad = wn(wp * .33) * .6 + wn(wp * .9 + 7.) * .4;             // whole areas fired darker or lighter
        float streak = wn(vec2(wp.x * 2.6, wp.y * .28 + 3.));                // rain and soot run downward
        float soot = smoothstep(5.5, 13., vWall.y) * .45 + (1. - smoothstep(1.2, 2.6, vWall.y)) * .22;
        float bloomSalt = smoothstep(.66, .86, wn(wp * vec2(.7, .9) + 21.)) * (1. - smoothstep(2., 6., vWall.y));
        diffuseColor.rgb *= mix(.74, 1.3, broad) * mix(1., .74, smoothstep(.45, .85, streak)) * (1. - soot);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .37, .33), bloomSalt * .3);`);
  };
  return m;
})();
