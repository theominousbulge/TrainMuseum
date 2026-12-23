// The opening: a slow flight round the hall behind the title, then a smooth glide to the front doors on Enter.
const TOUR = (() => {
  const SECS = 95; // one lap
  const stops = [ // camera position, and the point it looks at
    [[-4.0, 2.2, 30], [-14, 2.2, 19]],      // the American, head on
    [[-3.6, 2.5, 22], [-10.5, 1.7, 16.5]],  // Promontory Summit, with her behind
    [[-2.2, 3.7, 14.5], [-9, 2.4, 4]],
    [[.6, 6.2, 7], [0, 4.6, -38]],          // up over the dust sheets, toward the sign
    [[3.9, 4.0, -3], [12, 1.7, -13]],       // the Consolidation
    [[4.1, 2.9, -13], [13, 1.7, -14]],      // Horseshoe Curve
    [[4.1, 3.6, -20], [13, 1.8, -15.5]],
    [[4.2, 5.2, -7], [8.5, 1.8, 15]],       // back up the hall
    [[3.7, 3.4, 9], [11.5, 1.6, 18.5]],
    [[3.4, 2.4, 18.5], [13, 1.9, 18.3]],    // the Sankey Viaduct, with Rocket behind
    [[2.6, 2.3, 27], [13, 2.1, 19]],
    [[-.6, 2.3, 32.5], [-2.5, 2.8, 0]],     // the whole hall
  ];
  const n = stops.length, path = new THREE.CatmullRomCurve3(stops.map(s => V3(...s[0])), true, 'centripetal'); path.arcLengthDivisions = 600;
  const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), yaw = [], pitch = []; // turn: the short way round
  for (const [p, q] of stops) { const x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], a = Math.atan2(-x, -z); yaw.push(yaw.length ? yaw[yaw.length - 1] + turn(a - yaw[yaw.length - 1]) : a); pitch.push(Math.atan2(y, Math.hypot(x, z))); }
  // Fly the path at a steady speed, note where the camera is ten times a second, then average each note with its neighbours.
  // That turns every corner, and the place where the path doubles back, into a gentle drift.
  const N = SECS * 10, len = path.getLengths(n * 200), marks = stops.map((_, i) => len[i * 200] / len[n * 200]).concat(1); yaw.push(yaw[n - 1] + turn(yaw[0] - yaw[n - 1])); pitch.push(pitch[0]);
  let notes = Array.from({ length: N }, (_, k) => { const u = k / N, p = path.getPointAt(u); let i = 0; while (marks[i + 1] <= u) i++; const t = (u - marks[i]) / (marks[i + 1] - marks[i]); return [p.x, p.y, p.z, lerp(yaw[i], yaw[i + 1], t), lerp(pitch[i], pitch[i + 1], t)]; });
  for (const w of [26, 26, 14]) notes = notes.map((_, k) => { const sum = [0, 0, 0, 0, 0]; for (let j = -w; j <= w; j++) notes[(k + j + N) % N].forEach((v, a) => sum[a] += v); return sum.map(v => v / (2 * w + 1)); });
  const at = (secs, out) => {
    const f = (secs / SECS % 1) * N, i = Math.floor(f) % N, t = f - Math.floor(f), [a, b, c, d] = [-1, 0, 1, 2].map(k => notes[(i + k + N) % N]), mix = k => b[k] + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
    out.pos.set(mix(0), mix(1), mix(2)); out.yaw = mix(3); out.pitch = mix(4); return out;
  };
  const ease = t => t * t * t * (t * (t * 6 - 15) + 10), view = { pos: V3(), yaw: 0, pitch: 0 }, end = V3(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let clock = 0, glide = null, back = null;
  const door = () => end.set(P.pos.x, P.pos.y + P.eye, P.pos.z);
  return {
    SECS, at, view, get gliding() { return !!glide; }, get clock() { return clock; }, set clock(v) { clock = v; },
    // Leave the tour. The tour keeps moving underneath while its pull fades, so there is no jolt at the start.
    enter() { const d = view.pos.distanceTo(door()); glide = { t: 0, secs: still ? .01 : clamp(2.6 + d * .075, 3, 6.5), lift: clamp(d * .085, 0, 4.2), yaw: view.yaw + turn(P.yaw - view.yaw) }; },
    // Interrupted on the way: drift back to the tour from wherever the camera got to.
    cancel() { glide = null; back = { pos: view.pos.clone(), yaw: view.yaw, pitch: view.pitch, t: 0 }; },
    update(dt) { // returns true on arrival
      let there = false; if (!still) clock += dt; at(clock, view);
      if (back) { back.t = Math.min(1, back.t + dt / 4); const k = ease(back.t), y = back.yaw + turn(view.yaw - back.yaw); view.pos.lerpVectors(back.pos, view.pos, k); view.yaw = lerp(back.yaw, y, k); view.pitch = lerp(back.pitch, view.pitch, k); if (back.t === 1) back = null; }
      if (glide) { glide.t = Math.min(1, glide.t + dt / glide.secs); const k = ease(glide.t); view.pos.lerp(door(), k); view.pos.y += Math.sin(PI * k) * glide.lift; view.yaw = lerp(view.yaw, glide.yaw, k); view.pitch = lerp(view.pitch, P.pitch, k); if (glide.t === 1) { glide = back = null; there = true; } }
      camera.position.copy(view.pos); camera.rotation.set(view.pitch, view.yaw, 0); return there;
    },
  };
})();
