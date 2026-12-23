// Age for the machines: tarnish, rust, wiped oil, soot on top and road dust below.
// One small tiling texture is projected onto each part from three sides, so no part needs its own artwork.
// It is an ordinary mipmapped texture, so the detail fades out with distance instead of sparkling.
const GRIME = (() => {
  const N = 512, hash = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  const noise = (u, v, px, py, k) => { const x = u * px, y = v * py, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const h = (a, b) => hash(a % px, b % py, k); return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
  const channels = [
    (u, v) => noise(u, v, 4, 4, 1) * .45 + noise(u, v, 9, 9, 2) * .3 + noise(u, v, 22, 22, 3) * .17 + noise(u, v, 60, 60, 4) * .08, // cloudy patches
    (u, v) => noise(u, v, 34, 34, 5) * .4 + noise(u, v, 90, 90, 6) * .35 + noise(u, v, 200, 12, 7) * .25,                             // pits and wiping marks
    (u, v) => noise(u, v, 40, 2, 8) * .6 + noise(u, v, 90, 4, 9) * .4,                                                                 // runs and drips
  ].map(fn => { const a = new Float32Array(N * N); let lo = 9, hi = -9; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = a[y * N + x] = fn(x / N, y / N); lo = Math.min(lo, v); hi = Math.max(hi, v); } return a.map(v => (v - lo) / (hi - lo)); });
  return canvasTex(N, N, g => { const im = g.createImageData(N, N); for (let i = 0; i < N * N; i++) { for (let c = 0; c < 3; c++) im.data[i * 4 + c] = channels[c][i] * 255; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }, [1, 1], false);
})();

// amount: overall wear. rust: how readily it rusts. tint: what the surface turns toward. dent: how uneven the sheet metal is.
function age(mat, { amount = .7, rust = 0, tint = 0x9a8f80, dent = .05 } = {}) {
  const u = { tGrime: { value: GRIME }, ageK: { value: new THREE.Vector3(amount, rust, dent) }, ageTint: { value: new THREE.Color(tint) } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 agP, agN; varying vec2 agW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        agP = position; agN = normal; float agS = length(modelMatrix[0].xyz);
        agW = vec2(agS > .5 ? (modelMatrix * vec4(position, 1.)).y : 9., normalize(mat3(modelMatrix) * normal).y); // miniatures skip the road dust`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D tGrime; uniform vec3 ageK, ageTint; varying vec3 agP, agN; varying vec2 agW;
        vec3 grime(vec3 p, vec3 w) { return texture2D(tGrime, p.zy).rgb * w.x + texture2D(tGrime, p.xz).rgb * w.y + texture2D(tGrime, p.xy).rgb * w.z; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 agw = abs(agN); agw *= agw; agw *= agw; agw /= max(dot(agw, vec3(1.)), 1e-4);
        vec3 gA = grime(agP * .47, agw), gB = grime(agP * 1.9 + .37, agw);
        float low = 1. - smoothstep(.15, 1.5, agW.x), top = smoothstep(.5, .95, agW.y);
        float worn = smoothstep(.4, .74, gA.r * .62 + gB.g * .38 + low * .12) * ageK.x;
        float run = smoothstep(.55, .85, gA.b) * (1. - top) * ageK.x;
        float where = grime(agP * .19 + .71, agw).r; // broad map of where rust has taken hold, so patches never line up in rows
        float rust = smoothstep(.6, .82, gB.r * .3 + gB.g * .42 + where * .34 + low * .1) * ageK.y * smoothstep(.35, .7, where);
        float dust = (low * .5 + top * .28) * (.45 + .55 * gB.r) * ageK.x;
        diffuseColor.rgb *= mix(vec3(1.), ageTint, worn) * (1. - run * .3);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105, .046, .024) * (.6 + .8 * gB.g), rust);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .14, .115), dust);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + worn * .24 + run * .1 + rust * .4 + dust * .4, .05, 1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= (1. - rust * .85) * (1. - dust * .7);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(gA - .5, 0.)).xyz * ageK.z);')
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal = normal;\n#endif')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= clamp(1. - worn * .55 - dust - rust, 0., 1.); material.clearcoatRoughness = clamp(material.clearcoatRoughness + worn * .25 + run * .12, .05, 1.);\n#endif');
  };
  return mat;
}
age(M.steel, { amount: .8, rust: .55, tint: 0x8d8378, dent: .03 }); age(M.iron, { amount: .8, rust: .5, tint: 0x9a8a7c }); age(M.copper, { amount: .9, tint: 0x6d5a48 });
