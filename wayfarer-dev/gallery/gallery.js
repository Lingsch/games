// Runs inside the game page. Photographs models into labelled sheets. window.GAL.run(group) -> [dataURL...]
window.GAL = (() => {
  const W = 220, H = 260, VIEWS = [[0.55, 'front'], [Math.PI + 0.55, 'back']], COLS = 4, ROWS = 5;
  let THREE, C, B, D, P, T, ren, scene, cam;
  async function init() {
    THREE = await import('/wayfarer/js/three.js'); C = await import('/wayfarer/js/chars.js'); B = await import('/wayfarer/js/creatures.js');
    D = await import('/wayfarer/js/data.js'); P = await import('/wayfarer/js/people.js'); T = await import('/wayfarer/js/toon.js');
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); ren.outputColorSpace = THREE.LinearSRGBColorSpace; ren.setPixelRatio(1); ren.setSize(W, H, false);
    scene = new THREE.Scene(); scene.background = new THREE.Color(0xc9d3da); cam = new THREE.PerspectiveCamera(32, W / H, .05, 200);
  }
  const ITEMS = () => D.ITEMS || {};
  const gearLooks = g => { const o = {}; for (const k in g || {}) if (g[k]) o[k] = k === 'offhand' ? { type: g[k] } : ITEMS()[g[k]]?.look; return o; };
  function shoot(root) { scene.add(root); root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(root, true), sz = box.getSize(new THREE.Vector3()), ct = box.getCenter(new THREE.Vector3());
    const r = Math.max(sz.y * .56, Math.max(sz.x, sz.z) * .66, .25), d = r / Math.tan(16 * Math.PI / 180) * 1.05, out = [];
    for (const [yaw] of VIEWS) { cam.position.set(ct.x + Math.sin(yaw) * d, ct.y + d * .22, ct.z + Math.cos(yaw) * d); cam.lookAt(ct.x, ct.y, ct.z); cam.updateMatrixWorld(); T.U.uCamPos.value.copy(cam.position); T.charLight?.(cam); ren.render(scene, cam); const im = document.createElement('canvas'); im.width = W; im.height = H; im.getContext('2d').drawImage(ren.domElement, 0, 0); out.push(im); }
    scene.remove(root); return { out, h: sz.y }; }
  function modelOf(it) { try {
    if (it.kind === 'human') { const m = C.buildHuman(C.makeLook(it.seed, it.look), it.gear || {}); try { C.animate(m, .016, { speed: 0 }); } catch (e) {} return m; }
    if (it.kind === 'beast') { const m = B.buildBeast(it.type, it.o || {}); try { B.animateBeast(m, .016, { speed: 0 }); } catch (e) {} return m; }
    if (it.kind === 'spirit') return B.buildBeast('spirit', { col: it.col });
  } catch (e) { return { err: String(e.message || e) }; } }
  function items(group) { const out = [], M = D.MOBS;
    if (group === 'peoples') { const L = [['Human man', { female: false }], ['Human woman', { female: true, hairStyle: 4 }], ['Human, old', { old: true, beard: 3, hair: 0xdcd8d0 }], ['Varr, stag horns', { people: 'varr', horns: 'stag' }], ['Varr woman, ram horns', { people: 'varr', horns: 'ram', female: true }], ['Varr, goat horns', { people: 'varr', horns: 'goat' }], ['Grael man', { people: 'grael' }], ['Grael woman', { people: 'grael', female: true }], ['Sallow man', { people: 'sallow' }], ['Sallow woman', { people: 'sallow', female: true, hairStyle: 3 }]];
      L.forEach(([n, lk], i) => out.push({ name: n, kind: 'human', seed: 'gal_p' + i, look: lk }));
      for (let i = 0; i < 11; i++) out.push({ name: 'Hair style ' + i + ' (man)', kind: 'human', seed: 'gal_h' + i, look: { female: false, hairStyle: i, beard: 0, hat: null } });
      for (let i = 0; i < 11; i++) out.push({ name: 'Hair style ' + i + ' (woman)', kind: 'human', seed: 'gal_f' + i, look: { female: true, hairStyle: i, hat: null } });
      for (let b = 1; b <= 5; b++) out.push({ name: 'Beard ' + b, kind: 'human', seed: 'gal_b' + b, look: { female: false, hairStyle: 1, beard: b, hat: null } });
      for (const w of ['sword', 'axe', 'mace', 'hammer', 'spear', 'staff', 'bow', 'dagger']) out.push({ name: 'Holding: ' + w, kind: 'human', seed: 'gal_w' + w, look: {}, gear: { weapon: { type: w } } });
      for (const [n, g] of [['Light armour', { chest: { cls: 'light', col: 0x8a5a34 } }], ['Heavy armour', { chest: { cls: 'heavy', col: 0x5c5c6a } }], ['Round shield', { weapon: { type: 'sword' }, shield: { type: 'round' } }], ['Kite shield', { weapon: { type: 'sword' }, shield: { type: 'kite', col: 0x3a62a8 } }], ['Lantern', { offhand: { type: 'lantern' } }]]) out.push({ name: n, kind: 'human', seed: 'gal_g' + n, look: {}, gear: g });
    }
    if (group === 'townsfolk') for (const id in P.NPCS) { const n = P.NPCS[id]; out.push({ name: n.name || id, kind: 'human', seed: 'npc_' + id, look: { people: n.people, ...n.look }, gear: gearLooks(n.gear) }); }
    if (group === 'foes') for (const id in M) { const d = M[id]; if (d.model?.[0] === 'human') out.push({ name: d.n || id, kind: 'human', seed: 'gal_m' + id, look: { ...d.model[1] }, gear: gearLooks(d.model[2]) }); }
    if (group === 'creatures') { const seen = new Set();
      for (const id in M) { const d = M[id]; if (d.model?.[0] === 'beast') { const k = d.model[1] + JSON.stringify(d.model[2] || {}); if (seen.has(k)) continue; seen.add(k); out.push({ name: d.n || id, kind: 'beast', type: d.model[1], o: d.model[2] || {} }); } else if (d.model?.[0] === 'spirit') out.push({ name: d.n || id, kind: 'spirit', col: d.model[1] }); }
      const have = new Set(out.map(x => x.type)); for (const t of ['wolf', 'greymane', 'dog', 'fox', 'cat', 'boar', 'bristle', 'pig', 'deer', 'stag', 'sheep', 'cow', 'pony', 'bear', 'rabbit', 'rat', 'chicken', 'crow', 'spider', 'wasp', 'crab', 'sapling', ...Object.keys(B.BEAST_MAKERS)]) if (!have.has(t)) { have.add(t); out.push({ name: t + ' (animal)', kind: 'beast', type: t }); } }
    return out; }
  async function run(group, title) { if (!THREE) await init(); const list = items(group), sheets = [], per = COLS * ROWS, CW = W * 2, CH = H + 26; let errs = [];
    for (let s = 0; s * per < list.length; s++) { const part = list.slice(s * per, (s + 1) * per), sh = document.createElement('canvas'); sh.width = COLS * CW; sh.height = 44 + Math.ceil(part.length / COLS) * CH; const g = sh.getContext('2d');
      g.fillStyle = '#f3efe6'; g.fillRect(0, 0, sh.width, sh.height); g.fillStyle = '#222'; g.font = 'bold 22px sans-serif'; g.fillText(`Wayfarer art: ${title}, sheet ${s + 1} of ${Math.ceil(list.length / per)} (front and back)`, 12, 30);
      part.forEach((it, j) => { const n = s * per + j + 1, x = (j % COLS) * CW, y = 44 + Math.floor(j / COLS) * CH, m = modelOf(it);
        if (!m || m.err || !m.root) { errs.push(it.name + ': ' + (m?.err || 'no model')); g.fillStyle = '#a33'; g.fillText('could not build', x + 20, y + 120); }
        else { const r = shoot(m.root); r.out.forEach((im, v) => g.drawImage(im, x + v * W, y)); try { C.disposeModel?.(m); } catch (e) {} }
        g.strokeStyle = '#999'; g.strokeRect(x + .5, y + .5, CW - 1, CH - 1); g.fillStyle = '#222'; g.font = '15px sans-serif'; g.fillText(`${n}. ${it.name}`.slice(0, 52), x + 8, y + H + 18); });
      sheets.push(sh.toDataURL('image/png')); }
    return { sheets, count: list.length, errs, names: list.map((x, i) => `${i + 1}. ${x.name}`) }; }
  // buildings: photographed where they stand in the Vale, from the door side and from behind
  async function runB(title) { if (!THREE) await init(); const PL = await import('/wayfarer/js/places.js'), BW = 440, BH = 300, rb = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rb.outputColorSpace = THREE.LinearSRGBColorSpace; rb.setPixelRatio(1); rb.setSize(BW, BH, false);
    const cb = new THREE.PerspectiveCamera(45, BW / BH, .2, 900), list = Object.values(PL.BUILDINGS).filter(b => b && b.x != null), sheets = [], per = 12, COLS2 = 3, CW = BW * 2, CH = BH + 26, names = [];
    for (let s = 0; s * per < list.length; s++) { const part = list.slice(s * per, (s + 1) * per), sh = document.createElement('canvas'); sh.width = COLS2 * CW; sh.height = 44 + Math.ceil(part.length / COLS2) * CH; const g = sh.getContext('2d');
      g.fillStyle = '#f3efe6'; g.fillRect(0, 0, sh.width, sh.height); g.fillStyle = '#222'; g.font = 'bold 22px sans-serif'; g.fillText(`Wayfarer art: ${title}, sheet ${s + 1} of ${Math.ceil(list.length / per)} (from both front corners)`, 12, 30);
      for (let j = 0; j < part.length; j++) { const b = part[j], n = s * per + j + 1, x = (j % COLS2) * CW, y = 44 + Math.floor(j / COLS2) * CH; names.push(`${n}. ${b.name || b.key}`);
        const fx = Math.sin(b.yaw || 0), fz = Math.cos(b.yaw || 0), dx = b.door ? b.door.x - b.x : fx, dz = b.door ? b.door.z - b.z : fz, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl, R = Math.max(b.w || 6, b.d || 6) * 1.35 + 4;
        wf.Gm.enterCell('vale', { x: b.x + ux * (R + 6), z: b.z + uz * (R + 6), yaw: 0 }); wf.G.player.x = b.x + ux * (R + 30); wf.G.player.z = b.z + uz * (R + 30); wf.step(6);
        const gy = wf.G.cell.hgt(b.x, b.z);
        for (const [v, sx] of [[0, 1], [1, -1]]) { const a = Math.atan2(ux, uz) + .62 * sx; cb.position.set(b.x + Math.sin(a) * R, gy + R * .8, b.z + Math.cos(a) * R); cb.lookAt(b.x, gy + 2.2, b.z); cb.updateMatrixWorld(); T.U.uCamPos.value.copy(cb.position); T.charLight?.(cb); rb.render(wf.G.scene, cb); g.drawImage(rb.domElement, x + v * BW, y); }
        g.strokeStyle = '#999'; g.strokeRect(x + .5, y + .5, CW - 1, CH - 1); g.fillStyle = '#222'; g.font = '15px sans-serif'; g.fillText(`${n}. ${b.name || b.key}`.slice(0, 80), x + 8, y + BH + 18); }
      sheets.push(sh.toDataURL('image/png')); }
    return { sheets, count: list.length, errs: [], names }; }
  return { run, runB, items: g => items(g).length };
})();
