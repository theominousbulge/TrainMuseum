// Weather indoors, and fireworks: every engine arrives with its own air, a mirror ball scatters light while the floor turns,
// northern lights and shooting stars cross the dome, and the last engine gets a finale. Runs from salon.js, which calls salon.ticks and salon.arrive.
// Everything here is drawn as points or thin sheets, hidden when unused, with its own dice instead of rnd().
const spectacle = (() => {
  let seed = 90210; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const { CX, IN, OPEN, CEIL } = ST, all = new THREE.Group(), v3 = (...c) => ({ value: new THREE.Vector3(...c) }); showroom.add(all);
  const cloud = (n, sizes, fill, uniforms, head, vert, frag, blending = THREE.AdditiveBlending) => {
    const g = new THREE.BufferGeometry(), data = sizes.map(([, s]) => new Float32Array(n * s)); for (let i = 0; i < n; i++) fill(i).forEach((v, j) => data[j].set(v, i * sizes[j][1])); sizes.forEach(([name, s], j) => g.setAttribute(name, new THREE.BufferAttribute(data[j], s)));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { T: { value: 0 }, h: pMat.uniforms.h, ...uniforms }, vertexShader: `uniform float T, h; ${head} void main(){ ${vert} }`, fragmentShader: `${head.replace(/attribute[^;]*;/g, '')} void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; ${frag} }` }));
    m.frustumCulled = false; m.layers.set(1); m.renderOrder = 7; all.add(m); return m;
  };

  // ---------- the air each engine brings with it ----------
  // fall: metres a second (negative rises); shape: 0 soft flake, 1 fluttering paper or leaf; stay: how much is left once the welcome is over
  const AIR = [
    { fall: .75, shape: 1, size: .1, sway: .5, first: 1, stay: 0, c: [[.85, .1, .1], [.95, .86, .66], [.12, .24, .62]] }, // Rocket: paper streamers for the opening day of 1830
    { fall: -.42, shape: 0, size: .034, sway: .35, first: .8, stay: .3, c: [[4, 1.5, .3], [3, .8, .12], [4.5, 2.4, .8]] }, // Jupiter: sparks from a wood fire
    { fall: .55, shape: 1, size: .1, sway: .9, first: .75, stay: .22, c: [[.85, .3, .05], [.62, .1, .04], [.9, .56, .1]] }, // No. 1187: autumn in the Alleghenies
    { fall: .5, shape: 0, size: .05, sway: .4, first: 1, stay: .75, c: [[1.0, 1.05, 1.2], [.85, .95, 1.15], [1.1, 1.1, 1.1]] }, // Berkshire: snow
    { fall: .3, shape: 1, size: .04, sway: .3, first: 1, stay: .12, c: [[2.6, 1.7, .5], [1.9, 1.1, .25], [2.8, 2.2, 1.1]] }, // Big Boy: gold leaf
  ];
  const wx = cloud(900, [['position', 3], ['k', 3]], () => [[lerp(CX - 8.5, 9.5, r()), r() * 10, lerp(-9.5, 9.5, r())], [r(), r(), r()]],
    { amount: { value: 0 }, fall: { value: 0 }, shape: { value: 0 }, size: { value: .05 }, sway: { value: .4 }, room: { value: 1 }, c0: v3(), c1: v3(), c2: v3() },
    'attribute vec3 k; uniform float amount, fall, shape, size, sway, room; uniform vec3 c0, c1, c2; varying vec4 c; varying vec2 s;',
    `vec3 p=position; float u=T*(.6+k.y*.8); p.y=mod(p.y-fall*(.7+k.y*.6)+1000.,10.2)+.03; p.x+=sin(u*1.3+k.z*40.)*sway; p.z+=cos(u+k.x*40.)*sway; vec4 m=modelViewMatrix*vec4(p,1.);
     float on=step(k.x,amount)*smoothstep(.35,1.4,-m.z)*smoothstep(0.,.5,p.y)*smoothstep(10.2,9.4,p.y); c=vec4((k.z<.34?c0:k.z<.67?c1:c2)*room*(shape>.5?.55+.45*abs(sin(u*3.+k.x*9.)):.6+.4*sin(u*5.+k.x*20.)*step(fall,0.)+.0),on); s=vec2(u*2.+k.z*30.,cos(u*3.7+k.y*20.));
     gl_PointSize=on>0.?size*(.7+k.z*.7)*h/-m.z:0.; gl_Position=projectionMatrix*m;`,
    `float a; if(shape>.5){ float C=cos(s.x),S=sin(s.x); vec2 e=mat2(C,-S,S,C)*q; e.y/=max(.12,abs(s.y)); a=1.-smoothstep(.3,.36,length(e*vec2(.8,1.5))); } else a=1.-smoothstep(.15,1.,d); a*=c.a; if(a<.02) discard; gl_FragColor=vec4(c.rgb,a);`, THREE.NormalBlending);
  let kind = -1, gust = 0, drift = 0;

  // ---------- the mirror ball ----------
  // Its spots are worked out by following each ray from the ball to the floor or the wall, so they stretch and hurry the way real ones do.
  const BY = 8.55, ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.32, 4), new THREE.MeshStandardMaterial({ color: 0xffe9c4, roughness: .06, metalness: 1, flatShading: true, envMapIntensity: 2.6 })); ball.position.set(CX, BY, 0); ball.layers.set(1); all.add(ball);
  const spots = (() => {
    const n = 380, dir = [], uv = [], k = [], idx = []; for (let i = 0; i < n; i++) { const a = r() * TAU, y = -Math.pow(r(), .8) * .98 + .12, q = Math.sqrt(1 - y * y), t = r(), z = r(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { dir.push(Math.cos(a) * q, y, Math.sin(a) * q); uv.push(u, v); k.push(t, z); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); for (const [name, d, size] of [['position', dir, 3], ['uv', uv, 2], ['k', k, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(d, size)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, power: { value: 0 }, spin: { value: 0 } },
      vertexShader: `attribute vec2 k; uniform float power, spin; varying vec3 c; varying vec2 u;
        void main(){ u=uv; float C=cos(spin),S=sin(spin); vec3 e=vec3(C*position.x+S*position.z,position.y,C*position.z-S*position.x); float R=length(e.xz)+1e-4, w=${(IN - .28).toFixed(2)}/R, f=e.y<0.?${(BY - .035).toFixed(3)}/-e.y:1e4, t=min(w,f), size=t*(.011+.008*k.y);
          vec3 along=vec3(e.xz/R,0.).xzy, side=vec3(-along.z,0.,along.x), p=vec3(${CX.toFixed(2)},${BY.toFixed(2)},0.)+e*t; bool wall=w<f; p+=side*uv.x*size+(wall?vec3(0.,1.,0.)*uv.y*size/max(.35,R):along*uv.y*size/max(.3,-e.y));
          float open=wall?smoothstep(${(OPEN - .02).toFixed(3)},${(OPEN + .03).toFixed(3)},abs(atan(e.z,e.x)))*step(p.y,${(CEIL - 1.3).toFixed(2)}):1.; c=(k.x<.5?vec3(1.,.8,.46):k.x<.75?vec3(1.,.5,.3):vec3(.5,.7,1.))*power*open*(.45+.55*k.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: 'varying vec3 c; varying vec2 u; void main(){ gl_FragColor=vec4(c*(1.-smoothstep(.35,1.,length(u))),1.); }' }));
    m.frustumCulled = false; m.layers.set(1); m.renderOrder = 4; all.add(m); return m;
  })();

  // ---------- northern lights and shooting stars, in the dome ----------
  const aurora = [[6.0, 0, 1], [4.9, 2.1, .7]].map(([R, turnBy, k]) => {
    const n = 220, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; for (const y of [0, 1]) { pos.push(Math.cos(a) * R, y, Math.sin(a) * R); uv.push(i / n, y); } if (i) { const j = i * 2; idx.push(j - 2, j, j - 1, j, j + 1, j - 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, k: { value: 0 } },
      vertexShader: 'uniform float T; varying vec2 u; void main(){ u=uv; float a=uv.x*6.28318; vec3 p=position; float w=1.+.09*sin(a*3.+T*.23)+.05*sin(a*7.-T*.31); p.xz*=w*(1.-.12*uv.y); p.y=11.0+uv.y*1.75+.2*sin(a*4.+T*.4); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'uniform float T,k; varying vec2 u; void main(){ float a=u.x*6.28318, r=.5+.5*sin(a*46.+sin(a*9.+T*.5)*5.); r=.35+.65*r*(.5+.5*sin(a*113.-T*1.1)); float w=.5+.5*sin(a*2.+T*.17+sin(a*5.-T*.1)); float v=smoothstep(0.,.12,u.y)*pow(max(0.,1.-u.y),1.5); vec3 c=mix(vec3(.12,1.,.5),vec3(.6,.2,1.),smoothstep(.1,.75,u.y)); gl_FragColor=vec4(c*v*r*w*k*1.5,1.); }' }));
    m.position.set(CX, 0, 0); m.rotation.y = turnBy; m.frustumCulled = false; m.layers.set(1); m.renderOrder = 3; m.userData.k = k; all.add(m); return m;
  });
  const DR = 8.98, DH = 4.4, SR = (DR * DR + DH * DH) / (2 * DH), SY = CEIL + DH - SR;
  const meteor = cloud(40, [['position', 3], ['k', 1]], i => [[0, 0, 0], [i / 39]], { a: v3(1, 0, 0), b: v3(0, 0, 1), go: { value: 2 } }, 'attribute float k; uniform vec3 a, b; uniform float go; varying float c;',
    `float t=go-k*.28; vec2 q=mix(a.xz,b.xz,t); float y=${SY.toFixed(3)}+sqrt(max(0.,${(SR * SR).toFixed(3)}-dot(q,q)))-.12; vec4 m=modelViewMatrix*vec4(${CX.toFixed(2)}+q.x,y,q.y,1.); c=(1.-k)*step(0.,t)*step(t,1.)*(1.-smoothstep(.75,1.,go)); gl_PointSize=mix(.16,.04,k)*h/-m.z; gl_Position=projectionMatrix*m;`, 'gl_FragColor=vec4(vec3(1.,.9,.75)*c*c*2.6*(1.-smoothstep(.1,1.,d)),1.);');
  let nextStar = 4;

  // ---------- fireworks ----------
  let spark; const SHELLS = 12, SPARKS = 110, TRAIL = 5, // each spark is drawn TRAIL times, a little later and fainter each time
    shells = Array.from({ length: SHELLS }, () => new THREE.Vector4(0, -50, 0, 99)), hues = Array.from({ length: SHELLS }, () => new THREE.Vector4(1, 1, 1, 1)); // position and age; colour and reach
  const fire = cloud(SHELLS * SPARKS * TRAIL, [['position', 3], ['k', 3]], i => { const lag = i % TRAIL; if (!lag) { const y = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - y * y); spark = [[Math.cos(a) * q, y, Math.sin(a) * q], r()]; } return [spark[0], [Math.floor(i / SPARKS / TRAIL), spark[1], lag]]; }, { shell: { value: shells }, hue: { value: hues } },
    `attribute vec3 k; uniform vec4 shell[${SHELLS}], hue[${SHELLS}]; varying vec3 c;`,
    'int i=int(k.x+.5); vec4 s=shell[i], u=hue[i]; float t=max(0.,s.w-k.z*.045), o=1.-exp(-t*2.6); vec3 p=s.xyz+position*o*u.w*(.72+.28*k.y); p.y-=.3*t*t; vec4 m=modelViewMatrix*vec4(p,1.); float f=1.-smoothstep(.9,2.4+k.y*.5,t); c=mix(vec3(5.,4.4,3.4),u.rgb*3.6,smoothstep(0.,.35,t))*f*(1.-k.z*.18)*step(k.z*.045,s.w)*(t>1.3?.45+.55*sin(t*42.+k.y*60.):1.); gl_PointSize=t<3.?(.07+.07*f)*(1.-k.z*.1)*h/-m.z:0.; gl_Position=projectionMatrix*m;',
    'gl_FragColor=vec4(max(c,0.)*(1.-smoothstep(.1,1.,d)),1.);');
  const HUES = [[1, .5, .1], [1, .16, .12], [.25, .55, 1], [.35, 1, .4], [1, .8, .35], [.8, .3, 1], [1, .95, .85]]; let nextShell = 0, side = 1, show = -1, volley = 0; const LONG = 13.5;
  const launch = (x, y, z, reach) => { const s = shells[nextShell], u = hues[nextShell]; nextShell = (nextShell + 1) % SHELLS; s.set(x, y, z, 0); u.set(...HUES[r() * HUES.length | 0], reach); const near = clamp(1.3 - Math.hypot(P.pos.x - x, P.pos.z - z) / 40, .4, 1); Snd.tone(68, { vol: .34 * near, a: .004, r: .5, bend: 1.7 }); Snd.hiss({ f: 240, q: .5, vol: .4 * near, r: .4 }); for (let i = 0; i < 9; i++) Snd.hiss({ f: 3600 + r() * 2600, q: 2, vol: .07 * near, r: .03, delay: .45 + r() * .9 }); };
  // brass, all in tune with one another: a rising call, then a broad last chord
  const brass = (f, at, hold, vol = .055) => { for (const q of [.997, 1.003]) Snd.tone(f * q, { type: 'sawtooth', vol, a: .045, hold, r: .3, delay: at, lp: 1500, bend: .985 }); };
  const fanfare = () => { for (const [f, at, hold] of [[392, 0, .1], [392, .2, .06], [392, .34, .06], [523, .48, .34], [659, .96, .34], [784, 1.44, .7], [659, 2.3, .16], [784, 2.56, 1.5]]) { brass(f, at, hold); brass(f / 2, at, hold, .04); } for (const [at, chord] of [[.48, [262, 330]], [1.44, [262, 330, 392]], [2.56, [196, 262, 330, 523]]]) for (const f of chord) brass(f, at, at > 2 ? 1.5 : .5, .035); for (const at of [0, .48, 1.44, 2.56]) Snd.tone(65.4, { type: 'triangle', vol: .24, r: .9, delay: at }); };
  function finale() { if (show >= 0) return; show = 0; volley = .5; fanfare(); }

  // ---------- running it ----------
  salon.arrive.push(e => {
    kind = -1; gust = 13; Snd.crowd.murmur(); // every engine greets the visitors with its own voice
    setTimeout(() => { if (state.on && !turn.on && EX[turn.i] === e) { e.s.blow = 1.6; e.blow(); } }, 900); if (e.i === EX.length - 1) setTimeout(() => { if (!turn.on && EX[turn.i] === e) finale(); }, 3000);
  });
  salon.ticks.push((dt, T) => {
    const U = wx.material.uniforms, ease = q => 1 - Math.exp(-dt * q); for (const m of [wx, spots, meteor, fire, ...aurora]) m.material.uniforms.T.value = T;
    // weather: the old kind thins out while the floor turns, then the new one comes in with the engine
    gust = Math.max(0, gust - dt); const at = turn.i, A = AIR[at]; if (kind !== at && !turn.on && salon.met && (kind < 0 && U.amount.value < .02 || kind >= 0)) { kind = at; for (const n of ['shape', 'size', 'sway']) U[n].value = A[n]; A.c.forEach((c, i) => U['c' + i].value.set(...c)); }
    const now = kind >= 0 && !turn.on ? lerp(A.stay, A.first, smooth(0, 5, gust)) : 0; U.amount.value = lerp(U.amount.value, now, ease(now > U.amount.value ? 1.2 : turn.on || kind < 0 ? 2.2 : .5)); if (now === 0 && U.amount.value < .01) U.amount.value = 0;
    drift += dt * (kind >= 0 ? A.fall : 0); U.fall.value = drift; U.room.value = kind >= 0 && A.c[0][0] > 1.2 ? 1 : lerp(.45, .95, salon.house); wx.visible = U.amount.value > 0;
    // mirror ball: bright only while the floor turns, or during the finale
    const s = spots.material.uniforms, want = turn.on ? smooth(.03, .2, turn.t) * (1 - smooth(.8, 1, turn.t)) : show >= 0 ? .8 : 0; s.power.value = lerp(s.power.value, want * .75, ease(3)); spots.visible = s.power.value > .01; const w = (turn.on ? .5 * turn.dir : .12) * dt; s.spin.value += w; ball.rotation.y += w;
    const cold = at === 3 && !turn.on && salon.met ? 1 : 0; for (const m of aurora) { const k = m.material.uniforms.k; k.value = lerp(k.value, cold * m.userData.k, ease(.7)); m.visible = k.value > .01; m.rotation.y += dt * .02; }
    const M0 = meteor.material.uniforms; M0.go.value += dt * 1.1; meteor.visible = M0.go.value < 1.3; if ((nextStar -= dt) < 0) { nextStar = 5 + r() * 9; const a = r() * TAU, b = a + 1.2 + r() * 1.4; M0.a.value.set(Math.cos(a) * 7.6, 0, Math.sin(a) * 7.6); M0.b.value.set(Math.cos(b) * 5, 0, Math.sin(b) * 5); M0.go.value = 0; }
    // the finale: shells over the stage, where the dark above the curtain shows them best, and in the dome
    let alive = false; for (const q of shells) { q.w += dt; if (q.w < 3) alive = true; } fire.visible = alive; if (turn.on && show >= 0) show = LONG;
    if (show >= 0) { show += dt; if (show < LONG - 2.5 && (volley -= dt) < 0) { const last = show > LONG - 5; volley = last ? .2 : .36 + r() * .3; if (r() < .72) { side = -side; launch(lerp(2, 5, r()), lerp(7.2, 8.8, r()), side * lerp(3.6, 10, r()), lerp(2.2, 3.3, r())); } else { const a = (r() - .5) * 2.4; launch(CX + Math.cos(a) * 4.8, lerp(11.6, 12.4, r()), Math.sin(a) * 4.8, 1.9); } if (r() < .4) gust = Math.max(gust, 6); } if (show >= LONG) { show = -1; Snd.crowd.cheer(); } }
    salon.hush = lerp(salon.hush, show >= 0 ? 1 : 0, ease(1.6));
  });
  return { finale };
})();
