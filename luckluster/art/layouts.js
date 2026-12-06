// Layouts in the Crypt style: the same wizard, monsters and fire, in four different places.
const blob = (x, cx, cy, r, col) => { const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
export const LAYOUTS = {
  // ---- 1. the crypt (the first scene)
  crypt: { name: 'The Crypt', note: 'a sunken crypt, lit by braziers', fog: ['#030306', .042], ambient: ['#2c3555', .9], moon: ['#6f86c8', 1.1], floor: { repeat: 5, bump: 2.5, rough: .8 },
    paint(g, b, rnd) { g.fillStyle = '#0c0b0d'; g.fillRect(0, 0, 1024, 1024); b.fillStyle = '#000'; b.fillRect(0, 0, 1024, 1024);
      for (let y = 0; y < 1024;) { const h = 90 + Math.floor(Math.random() * 3) * 22; for (let x = -Math.random() * 80; x < 1024;) { const w = 100 + Math.random() * 120, l = 17 + Math.random() * 11, hue = 25 + Math.random() * 25;
          g.fillStyle = `hsl(${hue},${6 + Math.random() * 8}%,${l}%)`; g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, h - 6, 7); g.fill(); const v = 150 + Math.random() * 90; b.fillStyle = `rgb(${v},${v},${v})`; b.beginPath(); b.roundRect(x + 4, y + 4, w - 8, h - 8, 9); b.fill();
          for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '200,190,170'},${Math.random() * .1})`; g.beginPath(); g.arc(x + Math.random() * w, y + Math.random() * h, 1 + Math.random() * 7, 0, 7); g.fill(); }
          if (Math.random() < .4) { g.strokeStyle = '#050505'; b.strokeStyle = '#222'; g.lineWidth = b.lineWidth = 1.6; let cx = x + Math.random() * w, cy = y + 6; g.beginPath(); b.beginPath(); g.moveTo(cx, cy); b.moveTo(cx, cy); for (let k = 0; k < 5; k++) { cx += rnd(-18, 18); cy += h / 6; g.lineTo(cx, cy); b.lineTo(cx, cy); } g.stroke(); b.stroke(); }
          x += w; } y += h; }
      for (let i = 0; i < 26; i++) blob(g, Math.random() * 1024, Math.random() * 1024, 30 + Math.random() * 90, i % 5 ? 'rgba(40,60,30,.4)' : 'rgba(70,10,8,.55)'); },
    build(K) { const { T, S, add, grp, stone, stoneD } = K;
      for (const [x, z, br] of [[-7, -6, 0], [-2.4, -7, 1], [2.4, -7, 0], [7, -6, 1], [-8, 0, 1], [8.5, .5, 0], [-7, 6, 1], [7, 6.5, 1]]) K.pillar(x, z, 4.6, br);
      const a = grp(S, 0, 0, -7); add(a, new T.TorusGeometry(2.4, .3, 8, 20, Math.PI), stone, 0, 5.4, 0).scale.z = 1.6; add(a, new T.BoxGeometry(.5, .7, .6), stoneD, 0, 7.9, 0);
      K.sarcophagus(-4.5, -3.5, .4); K.sarcophagus(5, -3, -.5); K.sarcophagus(4.2, 4.4, 1.2); K.sarcophagus(-5.2, 4, -1.1);
      K.brazier(-3.2, 2.6, 1); K.brazier(3.6, 1.2, 0); K.brazier(.4, -4.6, 0); K.bones(16); K.candles(9); } },

  // ---- 2. Duhrmarrow: the barrow-moor at night. Black water, standing stones, a barrow door, mist, and lights that are not lanterns.
  moor: { name: 'Duhrmarrow', note: 'the barrow-moor: black water, standing stones, wisps', fog: ['#0a1216', .034], ambient: ['#3a566a', 1.7], moon: ['#a8c4e8', 2.6], exposure: 1.6, floor: { repeat: 4, bump: 3.5, rough: .92 },
    paint(g, b, rnd) { g.fillStyle = '#14160e'; g.fillRect(0, 0, 1024, 1024); b.fillStyle = '#777'; b.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 240; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, r = 20 + Math.random() * 80; blob(g, x, y, r, ['rgba(38,50,24,.7)', 'rgba(40,30,18,.7)', 'rgba(22,34,22,.7)', 'rgba(60,62,36,.5)'][i % 4]); const v = Math.floor(60 + Math.random() * 160); blob(b, x, y, r, `rgba(${v},${v},${v},.7)`); }
      for (let i = 0; i < 2600; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, l = 4 + Math.random() * 10; g.strokeStyle = i % 3 ? 'rgba(70,90,44,.7)' : 'rgba(110,112,62,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-4, 4), y - l); g.stroke(); b.strokeStyle = 'rgba(230,230,230,.5)'; b.lineWidth = 1.6; b.beginPath(); b.moveTo(x, y); b.lineTo(x + 2, y - l); b.stroke(); }
      for (let i = 0; i < 40; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, r = 5 + Math.random() * 12; g.fillStyle = '#3a3a34'; g.beginPath(); g.ellipse(x, y, r, r * .7, rnd(0, 3), 0, 7); g.fill(); b.fillStyle = '#eee'; b.beginPath(); b.ellipse(x, y, r, r * .7, 0, 0, 7); b.fill(); } },
    build(K) { const { T, S, add, grp, M, glow, glowTex, rnd, stone } = K, moss = M('#4d5544', { roughness: 1 }), bark = M('#1c1713', { roughness: 1 });
      const water = M('#10262c', { roughness: .05, metalness: .6 });
      for (const [x, z, rx, rz] of [[-7.5, 1.5, 3.4, 2.2], [7.5, -1.5, 3, 2], [1.5, 7, 4, 1.8], [-2, -8, 3.2, 1.6], [9, 6, 2.6, 2]]) { const w = add(S, new T.CircleGeometry(1, 28), water, x, .025, z, -Math.PI / 2); w.scale.set(rx, rz, 1); w.castShadow = false;
        for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28), px = x + Math.cos(a) * rx * .95, pz = z + Math.sin(a) * rz * .95, h = rnd(.6, 1.3); add(S, new T.CylinderGeometry(.012, .018, h, 4), M('#4a5230'), px, h / 2, pz, rnd(-.15, .15), 0, rnd(-.15, .15)); if (i % 2) add(S, new T.CylinderGeometry(.035, .035, .2, 6), M('#3a2416'), px, h, pz); } }
      // the ring of stones, one pair still carrying its lintel
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .2, r = 5.6, x = Math.sin(a) * r, z = Math.cos(a) * r * .8, h = rnd(1.8, 3.1); if (i === 4 || i === 5) continue; const fallen = i === 7;
        const st = add(S, new T.CylinderGeometry(.3, .48, h, 5), i % 2 ? stone : moss, x, fallen ? .35 : h / 2, z, fallen ? Math.PI / 2 - .1 : rnd(-.08, .08), rnd(0, 3), rnd(-.08, .08)); st.scale.z = .6; }
      { const p = grp(S, 0, 0, -5.2); for (const s of [-1, 1]) add(p, new T.BoxGeometry(.7, 3.2, .55), stone, s * 1.1, 1.6, 0, 0, 0, s * .03); add(p, new T.BoxGeometry(3.3, .55, .7), moss, 0, 3.45, 0, 0, .04, .03); }
      // the barrow: a mound with a low stone door, and something pale inside
      { const p = grp(S, -9.5, 0, -6.5); const m = add(p, new T.SphereGeometry(4.4, 24, 12, 0, 6.283, 0, Math.PI / 2), M('#1c2416', { roughness: 1 })); m.scale.y = .55; const d = grp(p, 2.9, 0, 2.9); d.rotation.y = .78;
        for (const s of [-1, 1]) add(d, new T.BoxGeometry(.4, 1.5, .5), stone, s * .65, .75, 0); add(d, new T.BoxGeometry(1.9, .4, .6), stone, 0, 1.65, 0); add(d, new T.PlaneGeometry(1.0, 1.5), new T.MeshBasicMaterial({ color: '#000' }), 0, .75, -.05).castShadow = false; glow(d, '#6affc0', 1.6, 0, .7, .1, .35); }
      // dead trees
      const branch = (p, len, r, d) => { add(p, new T.CylinderGeometry(r * .65, r, len, 6), bark, 0, len / 2, 0); if (d > 0) for (const s of [-1, 1]) { const c = grp(p, 0, len * rnd(.7, 1), 0); c.rotation.set(rnd(-.5, .5), rnd(0, 3), s * rnd(.5, .9)); branch(c, len * .66, r * .6, d - 1); } };
      for (const [x, z, s] of [[-5, -8, 1.3], [6.5, -7, 1.1], [10, 2.5, 1.4], [-10.5, 5.5, 1.2], [4.5, 8.5, 1], [-3.5, 8, .9]]) { const t = grp(S, x, 0, z); t.rotation.set(rnd(-.1, .1), rnd(0, 6), rnd(-.1, .1)); t.scale.setScalar(s); branch(t, 1.7, .2, 3); }
      // wisps: the moor's own lights
      const wisps = [[-6, 2, '#7affc8'], [6.5, -2.5, '#8ad8ff'], [1, 6.5, '#7affc8']].map(([x, z, col], i) => { const p = grp(S, x, 1.1, z); glow(p, col, 1.5); glow(p, '#ffffff', .35); const Lt = new T.PointLight(col, 11, 9, 1.7); p.add(Lt); return { p, Lt, x, z, i, col }; });
      const mist = []; for (let i = 0; i < 16; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#9fb8c8', transparent: true, opacity: .16, depthWrite: false })); sp.scale.set(rnd(7, 12), rnd(2, 3.5), 1); sp.position.set(rnd(-12, 12), rnd(.5, 1.2), rnd(-10, 10)); S.add(sp); mist.push({ sp, v: rnd(.15, .4) }); }
      K.brazier(3.4, 1.8, 1); K.bones(12, 10, 9);
      return { tick(t, dt) { for (const w of wisps) { w.p.position.set(w.x + Math.sin(t * .5 + w.i * 2) * 1.6, 1.1 + Math.sin(t * 1.3 + w.i) * .35, w.z + Math.cos(t * .4 + w.i) * 1.3); w.Lt.intensity = 11 * (.7 + .3 * Math.sin(t * 5 + w.i * 3)); if (Math.random() < dt * 4) K.ember(w.p.position.x, w.p.position.y, w.p.position.z, w.col, .12, 1.2, rnd(-.2, .2), rnd(-.4, 0), rnd(-.2, .2)); }
          for (const m of mist) { m.sp.position.x += m.v * dt; if (m.sp.position.x > 14) m.sp.position.x = -14; } } }; } },

  // ---- 3. Brannoch: the forest that never stops burning. Ash underfoot with fire still in its cracks, black trunks, falling ash.
  brannoch: { name: 'Brannoch', note: 'the burning forest: ash, black trunks, fire in the ground', fog: ['#1e0e08', .034], ambient: ['#6a3a26', 1.6], moon: ['#c88058', 1.3], exposure: 1.4, floor: { repeat: 4, bump: 3, rough: .95, glow: .7 },
    paint(g, b, rnd, e) { g.fillStyle = '#17120f'; g.fillRect(0, 0, 1024, 1024); b.fillStyle = '#888'; b.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 220; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, r = 20 + Math.random() * 90; blob(g, x, y, r, ['rgba(70,64,60,.6)', 'rgba(10,8,7,.7)', 'rgba(48,40,36,.6)'][i % 3]); const v = Math.floor(70 + Math.random() * 150); blob(b, x, y, r, `rgba(${v},${v},${v},.6)`); }
      for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '150,140,130' : '0,0,0'},${Math.random() * .25})`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 3, 2 + Math.random() * 3); }
      for (let i = 0; i < 12; i++) { let x = Math.random() * 1024, y = Math.random() * 1024; const pts = [[x, y]]; for (let k = 0; k < 7; k++) { x += rnd(-55, 55); y += rnd(-55, 55); pts.push([x, y]); }
        for (const [c, w, col] of [[g, 9, '#050403'], [b, 10, '#000'], [e, 8, 'rgba(255,70,10,.3)'], [e, 2.5, '#ff5a10'], [g, 2, '#b03a0a']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } }
      for (let i = 0; i < 120; i++) { e.fillStyle = i % 2 ? '#ff8a2a' : '#ffb85a'; e.beginPath(); e.arc(Math.random() * 1024, Math.random() * 1024, 1 + Math.random() * 2, 0, 7); e.fill(); } },
    build(K) { const { T, S, add, grp, M, glow, rnd } = K, char = M('#0e0b0a', { roughness: 1 }), charG = M('#241a14', { roughness: 1 }), emb = new T.MeshBasicMaterial({ color: '#ff5a14' });
      const burning = [];
      [[-7, -6, 5.5, 1], [-3, -8, 4.2, 0], [2, -8.5, 6, 0], [6.5, -6.5, 4.8, 1], [9.5, -2, 5.2, 0], [-9.5, -1.5, 4.5, 0], [-8.5, 5, 5.8, 0], [8.5, 5, 4.4, 1], [3.5, 8.5, 5, 0], [-3, 8.5, 4, 0], [-5.5, 2.5, 2.2, 0], [5.6, -2.6, 1.8, 0]].forEach(([x, z, h, fire], i) => { const t = grp(S, x, 0, z); t.rotation.set(rnd(-.1, .1), rnd(0, 6), rnd(-.1, .1));
        add(t, new T.CylinderGeometry(.2, .42, h, 8), i % 2 ? char : charG, 0, h / 2, 0); add(t, new T.ConeGeometry(.2, .7, 5), char, .05, h + .3, 0, 0, 0, .25); for (let k = 0; k < 4; k++) add(t, new T.ConeGeometry(.22, .5, 4), char, Math.sin(k * 1.57) * .4, .2, Math.cos(k * 1.57) * .4, Math.cos(k * 1.57) * .9, 0, -Math.sin(k * 1.57) * .9);
        for (let k = 0; k < 3; k++) { const c = grp(t, 0, h * rnd(.45, .9), 0); c.rotation.set(0, rnd(0, 6), rnd(.7, 1.2)); add(c, new T.CylinderGeometry(.04, .09, rnd(.7, 1.5), 5), char, 0, .5, 0); }
        for (let k = 0; k < 5; k++) { const a = rnd(0, 6.28), y = rnd(.3, h * .8); add(t, new T.BoxGeometry(.03, rnd(.2, .5), .03), emb, Math.sin(a) * .3, y, Math.cos(a) * .3).castShadow = false; }
        if (fire) burning.push([x, z, h]); });
      burning.forEach(([x, z, h], i) => { K.flame(x, h * .55, z, 1.5, i === 0); K.flame(x + .1, h + .1, z, 1.1, 0, 0); });
      for (const [x, z, ry, l] of [[-2.5, 4.5, .5, 3.2], [3.8, 3.6, -.9, 2.6], [-.5, -4.8, 1.3, 3.5]]) { const p = grp(S, x, .28, z); p.rotation.y = ry; add(p, new T.CylinderGeometry(.28, .32, l, 8), char, 0, 0, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { add(p, new T.CircleGeometry(.26, 8), emb, s * (l / 2 + .01), 0, 0, 0, s * Math.PI / 2, 0).castShadow = false; glow(p, '#ff6a1c', 1.3, s * l / 2, 0, 0, .7); } }
      K.flame(-2.5, .5, 4.5, .9, 0); K.flame(.8, .1, 2.6, .5, 0, 0); K.flame(-4.6, .1, -2.2, .45, 0, 0); K.flame(6.2, .1, 1.5, .5, 0, 0);
      for (let i = 0; i < 16; i++) add(S, new T.DodecahedronGeometry(rnd(.2, .6)), charG, rnd(-11, 11), .12, rnd(-9, 9), rnd(0, 3), rnd(0, 3), 0); K.bones(10, 10, 9);
      const ashMat = () => new T.SpriteMaterial({ map: K.glowTex, color: '#b8b0a8', transparent: true, opacity: .55, depthWrite: false });
      return { tick(t, dt, w) { for (let i = 0; i < 2; i++) if (Math.random() < dt * 22) { const sp = new T.Sprite(ashMat()); sp.position.set(w.x + rnd(-12, 12), rnd(5, 9), w.z + rnd(-9, 9)); S.add(sp); K.parts.push({ o: sp, vx: rnd(.3, .9), vy: rnd(-1.4, -.7), vz: rnd(-.2, .2), grav: 0, t: 0, T: 6, s: rnd(.05, .11), smoke: 1 }); }
          if (Math.random() < dt * 14) K.ember(w.x + rnd(-11, 11), .1, w.z + rnd(-8, 8), '#ff8a2a', rnd(.05, .1), rnd(1.5, 3), rnd(-.3, .6), rnd(.8, 1.8), rnd(-.3, .3)); } }; } },

  // ---- 4. Glasmuir: the desert the old war turned to glass. Cold moon, dunes, shards taller than a man that hold their own light.
  glasmuir: { name: 'Glasmuir', note: 'the glass desert: cold dunes, shards that hold light', fog: ['#050a10', .034], ambient: ['#2c4660', 1.25], moon: ['#a8cdf0', 2.2], exposure: 1.35, floor: { repeat: 3, bump: 5, rough: .85, glow: 1.2 },
    paint(g, b, rnd, e) { g.fillStyle = '#4a3f30'; g.fillRect(0, 0, 1024, 1024); b.fillStyle = '#808080'; b.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 120; i++) blob(g, Math.random() * 1024, Math.random() * 1024, 40 + Math.random() * 120, i % 2 ? 'rgba(96,82,60,.5)' : 'rgba(40,34,28,.5)');
      for (let y = -20; y < 1044; y += 13) { for (const [c, col, w] of [[g, 'rgba(110,96,72,.5)', 4], [b, 'rgba(255,255,255,.75)', 6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = 0; x <= 1024; x += 16) { const yy = y + Math.sin(x * .012 + y * .05) * 9 + Math.sin(x * .045 + y) * 3; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
        g.strokeStyle = 'rgba(20,16,12,.45)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 1024; x += 16) { const yy = y + 6 + Math.sin(x * .012 + y * .05) * 9 + Math.sin(x * .045 + y) * 3; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      for (let i = 0; i < 14; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, r = 30 + Math.random() * 70; blob(g, x, y, r, 'rgba(10,50,58,.95)'); blob(b, x, y, r, 'rgba(128,128,128,1)'); blob(e, x, y, r * .8, 'rgba(20,120,140,.5)'); }
      for (let i = 0; i < 500; i++) { e.fillStyle = i % 3 ? '#8ae8ff' : '#ffffff'; e.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); } },
    build(K) { const { T, S, add, grp, M, glow, rnd, bone } = K, sand = M('#8a7658', { roughness: 1 }), sandD = M('#5e5040', { roughness: 1 });
      const glass = (c, em) => new T.MeshStandardMaterial({ color: c, roughness: .06, metalness: .35, emissive: em, emissiveIntensity: .75, transparent: true, opacity: .88, flatShading: true });
      const gA = glass('#8fe0f0', '#1a7088'), gB = glass('#c8f6ff', '#2a8aa0'), gC = glass('#5ab8d8', '#0e5068'); const lit = [];
      const cluster = (x, z, s, light) => { const p = grp(S, x, 0, z); p.rotation.y = rnd(0, 6); for (let i = 0; i < 6; i++) { const a = i * 1.1, r = i ? rnd(.3, .9) * s : 0, h = (i ? rnd(.9, 2.2) : 3.2) * s, m = add(p, new T.OctahedronGeometry(.34 * s), [gA, gB, gC][i % 3], Math.cos(a) * r, h * .42, Math.sin(a) * r, i ? Math.sin(a) * .5 : 0, rnd(0, 3), i ? -Math.cos(a) * .5 : 0); m.scale.y = h / (.68 * s); }
        if (light) { glow(p, '#5ae0ff', 5 * s, 0, 1.4 * s, 0, .45); const Lt = new T.PointLight('#5ad8ff', 16, 11, 1.6); Lt.position.set(0, 1.6 * s, 0); p.add(Lt); lit.push({ Lt, x, z, s }); } };
      cluster(-5.5, -4.5, 1.3, 1); cluster(6, -5, 1, 1); cluster(-7.5, 4, .9, 0); cluster(7.2, 4.2, 1.4, 1); cluster(-1.5, -8, 1.1, 0); cluster(1.5, 7.5, .8, 0); cluster(10.5, -.5, 1.1, 0); cluster(-10.5, -1, 1, 0);
      // two great shards fallen across each other
      { const p = grp(S, 0, 0, -6.2); for (const s of [-1, 1]) { const m = add(p, new T.OctahedronGeometry(.6), s > 0 ? gA : gC, s * 1.6, 2.4, 0, 0, s * .4, -s * .55); m.scale.y = 5.2; } glow(p, '#5ae0ff', 6, 0, 3, 0, .3); }
      // what is left of whoever lived here: sandstone blocks, a leaning obelisk with lit marks
      for (const [x, z, w, h, d, ry] of [[-3.8, 3.6, 1.6, .9, .8, .3], [-2.6, 4.3, 1.1, .5, .8, .5], [4.2, 2.2, .9, 1.6, .9, -.2], [5.3, 2.6, 1.4, .6, .9, .1], [3.6, -3.4, 1.2, .7, 1, .8]]) add(S, new T.BoxGeometry(w, h, d), Math.random() < .5 ? sand : sandD, x, h / 2 - .08, z, rnd(-.06, .06), ry, rnd(-.08, .08));
      { const p = grp(S, -3.2, 0, -2.6); p.rotation.set(.05, .4, .16); add(p, new T.CylinderGeometry(.28, .5, 3.6, 4), sand, 0, 1.8, 0); add(p, new T.ConeGeometry(.28, .5, 4), sandD, 0, 3.85, 0); for (let i = 0; i < 5; i++) add(p, new T.BoxGeometry(.2, .05, .02), new T.MeshBasicMaterial({ color: '#8ae8ff' }), 0, 1 + i * .5, .3 - i * .04, 0, .785, 0).castShadow = false; glow(p, '#5ae0ff', 2.2, 0, 2, .4, .3); }
      // ribs of something very large, half under the sand
      for (let i = 0; i < 6; i++) { const r = add(S, new T.TorusGeometry(1.5 - Math.abs(i - 2.5) * .12, .09, 6, 14, Math.PI), bone, 7.5 + i * .1, -.1, -1.8 + i * .85, 0, 1.45, 0); r.scale.y = 1.2; }
      const pool = M('#0e4450', { roughness: .04, metalness: .55, emissive: '#06262e' }); for (const [x, z, rx, rz] of [[-8, -7.5, 2.6, 1.6], [2.5, 4.6, 2, 1.2], [9, 7, 2.6, 1.8]]) { const w = add(S, new T.CircleGeometry(1, 24), pool, x, .03, z, -Math.PI / 2); w.scale.set(rx, rz, 1); w.castShadow = false; }
      K.brazier(-1.6, 2.8, 1); K.bones(10, 10, 9);
      return { tick(t, dt) { lit.forEach((c, i) => { c.Lt.intensity = 16 * (.8 + .2 * Math.sin(t * 1.7 + i * 2)); if (Math.random() < dt * 5) K.ember(c.x + rnd(-.8, .8) * c.s, rnd(.3, 2.5) * c.s, c.z + rnd(-.8, .8) * c.s, i % 2 ? '#8ae8ff' : '#ffffff', rnd(.06, .12), rnd(1.2, 2.4), rnd(-.1, .1), rnd(.3, .8), rnd(-.1, .1)); }); } }; } },
};
