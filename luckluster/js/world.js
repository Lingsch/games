// A floor: a chain of rooms joined by corridors, cut out of bog. Seeded, so a saved expedition comes back the same.
export function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const SLOT = 30;
export function makeFloor(seed, floor, last) {
  const r = rng(seed * 31 + floor * 977), pick = a => a[Math.floor(r() * a.length)];
  const plan = ['start', 'fight', 'elite', 'fight', last ? 'boss' : 'stair'];
  const slots = [[0, 0]], used = new Set(['0,0']);
  const dirs = [[1, 0], [0, -1], [-1, 0], [0, 1]];
  for (let i = 1; i < plan.length; i++) {
    const [px, pz] = slots[i - 1]; let opts = dirs.map(d => [px + d[0], pz + d[1]]).filter(s => !used.has(s + ''));
    // lean away from the start so the floor reads as a journey
    opts.sort((a, b) => (Math.abs(b[0]) + Math.abs(b[1])) - (Math.abs(a[0]) + Math.abs(a[1])) + (r() - .5) * 1.5);
    const s = opts[0] || [px + 1, pz]; slots.push(s); used.add(s + '');
  }
  // a side room off one of the fights, holding a chest
  let side = null; for (const i of [2, 1, 3]) { const [px, pz] = slots[i], o = dirs.map(d => [px + d[0], pz + d[1]]).filter(s => !used.has(s + '')); if (o.length) { side = { at: i, s: pick(o) }; used.add(side.s + ''); break; } }
  const all = slots.concat(side ? [side.s] : []), mx = Math.min(...all.map(s => s[0])), mz = Math.min(...all.map(s => s[1]));
  const Mx = Math.max(...all.map(s => s[0])), Mz = Math.max(...all.map(s => s[1]));
  const pad = 20, W = (Mx - mx) * SLOT + pad * 2, H = (Mz - mz) * SLOT + pad * 2, cells = new Uint8Array(W * H);
  const size = { start: 12, fight: 18, elite: 20, stair: 15, boss: 26, side: 11 };
  const rooms = []; const mk = (s, type) => { const sz = size[type] + (type === 'fight' ? Math.floor(r() * 4) : 0), cx = (s[0] - mx) * SLOT + pad, cz = (s[1] - mz) * SLOT + pad;
    const rm = { type, cx, cz, x0: Math.round(cx - sz / 2), z0: Math.round(cz - sz / 2), x1: Math.round(cx + sz / 2), z1: Math.round(cz + sz / 2), gates: [], cleared: type === 'start' || type === 'stair' }; rooms.push(rm); return rm; };
  slots.forEach((s, i) => mk(s, plan[i])); if (side) { const sr = mk(side.s, 'side'); sr.from = side.at; }
  const set = (x, z, v) => { if (x >= 0 && z >= 0 && x < W && z < H) cells[z * W + x] = v; };
  for (const rm of rooms) for (let z = rm.z0; z < rm.z1; z++) for (let x = rm.x0; x < rm.x1; x++) {
    const cx = Math.min(x - rm.x0, rm.x1 - 1 - x), cz = Math.min(z - rm.z0, rm.z1 - 1 - z); if (cx + cz < 3) continue;   // round the corners
    set(x, z, 1); }
  // corridors, 4 wide, and the gates where they meet each room
  const links = []; for (let i = 1; i < plan.length; i++) links.push([i - 1, i]); if (side) links.push([side.at, rooms.length - 1]);
  for (const [a, b] of links) {
    const A = rooms[a], B = rooms[b], hor = A.cz === B.cz;
    if (hor) { const x0 = Math.min(A.cx, B.cx), x1 = Math.max(A.cx, B.cx); for (let x = x0; x <= x1; x++) for (let z = A.cz - 2; z < A.cz + 2; z++) if (!cells[z * W + x]) set(x, z, 1); }
    else { const z0 = Math.min(A.cz, B.cz), z1 = Math.max(A.cz, B.cz); for (let z = z0; z <= z1; z++) for (let x = A.cx - 2; x < A.cx + 2; x++) if (!cells[z * W + x]) set(x, z, 1); }
    for (const [R, O] of [[A, B], [B, A]]) {   // the gate: the corridor's cells just outside the room's edge
      let g; if (hor) { const x = O.cx > R.cx ? R.x1 : R.x0 - 2; g = { x0: x, x1: x + 2, z0: R.cz - 2, z1: R.cz + 2, ry: Math.PI / 2, wx: x + 1, wz: R.cz }; }
      else { const z = O.cz > R.cz ? R.z1 : R.z0 - 2; g = { x0: R.cx - 2, x1: R.cx + 2, z0: z, z1: z + 2, ry: 0, wx: R.cx, wz: z + 1 }; }
      R.gates.push(g); }
  }
  // what stands in the rooms: barrows, graves and stones block the way; bones and mushrooms do not
  const scenery = [], S = (k, x, z, s = 1, ry = r() * 6.28) => scenery.push({ k, x, z, s, ry });
  const block = (x, z, rad) => { for (let zz = Math.floor(z - rad); zz <= z + rad; zz++) for (let xx = Math.floor(x - rad); xx <= x + rad; xx++) if ((xx + .5 - x) ** 2 + (zz + .5 - z) ** 2 <= rad * rad) set(xx, zz, 2); };
  for (const rm of rooms) {
    if (rm.type === 'fight' || rm.type === 'elite') {
      const n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) {
        const x = rm.x0 + 4 + r() * (rm.x1 - rm.x0 - 8), z = rm.z0 + 4 + r() * (rm.z1 - rm.z0 - 8); if (Math.hypot(x - rm.cx, z - rm.cz) < 4) continue;
        const t = r(); if (t < .35) { S('mound', x, z, .7, (r() - .5) * 1.2); block(x, z, 1.9); } else if (t < .7) { S('grave' + Math.floor(r() * 3), x, z, 1.2); block(x, z, .6); } else { S('rock' + Math.floor(r() * 3), x, z, .55); block(x, z, 1.1); } }
      for (let i = 0; i < 5; i++) S(r() < .5 ? 'bones' : 'shroom', rm.x0 + 2 + r() * (rm.x1 - rm.x0 - 4), rm.z0 + 2 + r() * (rm.z1 - rm.z0 - 4), r() < .5 ? .5 : .3);
    }
    if (rm.type === 'boss') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3, x = rm.cx + Math.cos(a) * 9.5, z = rm.cz + Math.sin(a) * 9.5; S('grave' + (i % 3), x, z, 1.4, a); block(x, z, .6); } S('mound', rm.cx, rm.z0 + 1, 1.1, 0); }
    if (rm.type === 'start') S('stonecircle', rm.cx, rm.cz, .7);
  }
  // the edges: dead trees, reeds and stones on every bit of bog that touches the path
  const near = (x, z, d) => { for (let zz = z - d; zz <= z + d; zz++) for (let xx = x - d; xx <= x + d; xx++) if (xx >= 0 && zz >= 0 && xx < W && zz < H && cells[zz * W + xx] === 1) return true; return false; };
  for (let z = 1; z < H - 1; z += 2) for (let x = 1; x < W - 1; x += 2) {
    if (cells[z * W + x]) continue; const n1 = near(x, z, 1), n3 = !n1 && near(x, z, 4);
    if (n1 && r() < .55) { const t = r(); S(t < .45 ? 'tree' + Math.floor(r() * 3) + Math.floor(r() * 3) : t < .75 ? 'rock' + Math.floor(r() * 3) : 'grave' + Math.floor(r() * 3), x + r() - .5, z + r() - .5, t < .45 ? .55 + r() * .3 : t < .75 ? .35 + r() * .3 : 1); }
    else if (n3 && r() < .12) S('tree' + Math.floor(r() * 3) + Math.floor(r() * 3), x + r(), z + r(), .6 + r() * .4);
  }
  const start = rooms[0];
  return { W, H, cells, rooms, scenery, start: { x: start.cx, z: start.cz } };
}

// ---- moving through it
export function cellAt(map, x, z) { const xi = Math.floor(x), zi = Math.floor(z); if (xi < 0 || zi < 0 || xi >= map.W || zi >= map.H) return 0; return map.cells[zi * map.W + xi]; }
export function free(map, x, z, shut) {
  if (cellAt(map, x, z) !== 1) return false;
  if (shut) for (const g of shut) if (x >= g.x0 && x < g.x1 && z >= g.z0 && z < g.z1) return false;
  return true;
}
// slide a circle along the walls
export function move(map, e, dx, dz, r, shut) {
  const ok = (x, z) => free(map, x + r, z, shut) && free(map, x - r, z, shut) && free(map, x, z + r, shut) && free(map, x, z - r, shut) &&
    free(map, x + r * .7, z + r * .7, shut) && free(map, x - r * .7, z - r * .7, shut) && free(map, x + r * .7, z - r * .7, shut) && free(map, x - r * .7, z + r * .7, shut);
  if (ok(e.x + dx, e.z)) e.x += dx; if (ok(e.x, e.z + dz)) e.z += dz;
}
export function roomAt(map, x, z, inset = 0) { for (const rm of map.rooms) if (x > rm.x0 + inset && x < rm.x1 - inset && z > rm.z0 + inset && z < rm.z1 - inset) return rm; return null; }
// a free spot in a room, away from a point
export function spotIn(map, rm, r, awayX, awayZ, minD = 5) {
  for (let i = 0; i < 40; i++) { const x = rm.x0 + 2 + r() * (rm.x1 - rm.x0 - 4), z = rm.z0 + 2 + r() * (rm.z1 - rm.z0 - 4);
    if (free(map, x, z) && free(map, x + .6, z) && free(map, x - .6, z) && Math.hypot(x - awayX, z - awayZ) >= minD) return { x, z }; }
  return { x: rm.cx, z: rm.cz };
}
