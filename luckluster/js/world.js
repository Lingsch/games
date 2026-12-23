// A floor of the barrows: a grid of rooms joined by corridors, explored freely, with backtracking.
// Some rooms hold sleeping packs, some hold graves that keep raising the dead until broken, a couple are trap rooms that seal
// behind you. The stair down (or the boss) is in the room furthest from where you start. Seeded, so a save comes back the same.
export function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const CELL = 28, GW = 4, GH = 3, PAD = 8;
export function makeFloor(seed, floor, last, opts = {}) {
  const r = rng(seed * 31 + floor * 977), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 1. a random tree over the grid, then trim to 8-10 rooms, then add a loop or two
  const id = (x, y) => y * GW + x, start = id(Math.floor(r() * GW), r() < .5 ? 0 : GH - 1);
  const seen = new Set([start]), edges = [], stack = [start];
  while (stack.length) { const c = stack[stack.length - 1], cx = c % GW, cy = Math.floor(c / GW);
    const nb = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cx + dx, cy + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < GW && y < GH && !seen.has(id(x, y))));
    if (!nb.length) { stack.pop(); continue; } const n = id(...nb[0]); seen.add(n); edges.push([c, n]); stack.push(n); }
  let cells = new Set(seen); const want = 8 + Math.floor(r() * 3);
  while (cells.size > want) { const deg = c => edges.filter(e => e.includes(c)).length; const leaves = [...cells].filter(c => c !== start && deg(c) === 1); if (!leaves.length) break; const L = leaves[Math.floor(r() * leaves.length)]; cells.delete(L); edges.splice(edges.findIndex(e => e.includes(L)), 1); }
  const adj = (a, b) => Math.abs(a % GW - b % GW) + Math.abs(Math.floor(a / GW) - Math.floor(b / GW)) === 1;
  for (let k = 0, tries = 0; k < 2 && tries < 30; tries++) { const c = [...cells], a = c[Math.floor(r() * c.length)], b = c[Math.floor(r() * c.length)];
    if (a !== b && adj(a, b) && !edges.some(e => e.includes(a) && e.includes(b))) { edges.push([a, b]); k++; } }
  // 2. room types: start; the furthest room is the stair or the boss; trap rooms, grave rooms, a treasure room; the rest hold packs
  const dist = new Map([[start, 0]]), q = [start]; while (q.length) { const c = q.shift(); for (const e of edges) if (e.includes(c)) { const o = e[0] === c ? e[1] : e[0]; if (!dist.has(o)) { dist.set(o, dist.get(c) + 1); q.push(o); } } }
  const far = [...cells].sort((a, b) => dist.get(b) - dist.get(a))[0];
  const rest = shuffle([...cells].filter(c => c !== start && c !== far)), types = {};
  types[start] = 'start'; types[far] = last || opts.mid ? 'boss' : 'stair';
  const deg = c => edges.filter(e => e.includes(c)).length, leaf = rest.find(c => deg(c) === 1);
  if (leaf != null) { types[leaf] = 'treasure'; rest.splice(rest.indexOf(leaf), 1); }
  const traps = 1 + (r() < .6 ? 1 : 0); for (let i = 0; i < traps && rest.length; i++) types[rest.shift()] = i === 0 ? 'elite' : 'trap';
  for (let i = 0; i < 2 && rest.length; i++) types[rest.shift()] = 'graves';
  for (const c of rest) types[c] = 'pack';
  // 3. carve
  const W = GW * CELL + PAD * 2, H = GH * CELL + PAD * 2, map = new Uint8Array(W * H);
  const set = (x, z, v) => { if (x >= 0 && z >= 0 && x < W && z < H) map[z * W + x] = v; };
  const rooms = [], byCell = {};
  for (const c of [...cells].sort((a, b) => a - b)) { const t = types[c], sz = t === 'boss' ? 24 : t === 'start' ? 12 : t === 'treasure' ? 11 : 14 + Math.floor(r() * 6), szz = t === 'boss' ? 24 : sz - 2 + Math.floor(r() * 5);
    const jx = t === 'boss' ? 0 : Math.round((r() - .5) * (CELL - sz - 4)), jz = t === 'boss' ? 0 : Math.round((r() - .5) * (CELL - szz - 4));
    const cx = PAD + (c % GW) * CELL + CELL / 2 + jx, cz = PAD + Math.floor(c / GW) * CELL + CELL / 2 + jz;
    const rm = { i: rooms.length, cell: c, type: t, cx, cz, x0: Math.round(cx - sz / 2), z0: Math.round(cz - szz / 2), x1: Math.round(cx + sz / 2), z1: Math.round(cz + szz / 2), seen: t === 'start', ring: [] };
    rm.cleared = !(t === 'trap' || t === 'elite' || t === 'boss'); rooms.push(rm); byCell[c] = rm;
    for (let z = rm.z0; z < rm.z1; z++) for (let x = rm.x0; x < rm.x1; x++) { const ex = Math.min(x - rm.x0, rm.x1 - 1 - x), ez = Math.min(z - rm.z0, rm.z1 - 1 - z); if (ex + ez < 3) continue; set(x, z, 1); } }
  const links = edges.map(([a, b]) => [byCell[a], byCell[b]]);
  for (const [A, B] of links) {   // an L-shaped corridor, 3 wide
    const x0 = Math.min(A.cx, B.cx), x1 = Math.max(A.cx, B.cx), z0 = Math.min(A.cz, B.cz), z1 = Math.max(A.cz, B.cz);
    const hFirst = r() < .5, zH = hFirst ? A.cz : B.cz, xV = hFirst ? B.cx : A.cx;
    for (let x = x0 - 1; x <= x1 + 1; x++) for (let d = -1; d <= 1; d++) if (!map[(zH + d) * W + x]) set(x, zH + d, 1);
    for (let z = z0 - 1; z <= z1 + 1; z++) for (let d = -1; d <= 1; d++) if (!map[z * W + xV + d]) set(xV + d, z, 1);
  }
  // the ring of corridor cells just outside each room: what seals when a trap room closes
  for (const rm of rooms) for (let z = rm.z0 - 2; z < rm.z1 + 2; z++) for (let x = rm.x0 - 2; x < rm.x1 + 2; x++) { const inside = x >= rm.x0 && x < rm.x1 && z >= rm.z0 && z < rm.z1; if (!inside && map[z * W + x] === 1) rm.ring.push(z * W + x); }
  // 4. what stands in the rooms
  const scenery = [], S = (k, x, z, s = 1, ry = r() * 6.28) => scenery.push({ k, x, z, s, ry });
  const block = (x, z, rad) => { for (let zz = Math.floor(z - rad); zz <= z + rad; zz++) for (let xx = Math.floor(x - rad); xx <= x + rad; xx++) if ((xx + .5 - x) ** 2 + (zz + .5 - z) ** 2 <= rad * rad) set(xx, zz, 2); };
  const inner = (rm, m) => ({ x: rm.x0 + m + r() * (rm.x1 - rm.x0 - 2 * m), z: rm.z0 + m + r() * (rm.z1 - rm.z0 - 2 * m) });
  for (const rm of rooms) {
    if (rm.type === 'start') { S('stonecircle', rm.cx, rm.cz, .6); continue; }
    if (rm.type === 'boss') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3, x = rm.cx + Math.cos(a) * 9, z = rm.cz + Math.sin(a) * 9; S('grave' + (i % 3), x, z, 1.4, a); block(x, z, .6); } continue; }
    const n = rm.type === 'treasure' ? 0 : 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) { const p = inner(rm, 4); if (Math.hypot(p.x - rm.cx, p.z - rm.cz) < 3) continue; const t = r();
      if (t < .3) { S('mound', p.x, p.z, .6, (r() - .5) * 1.2); block(p.x, p.z, 1.7); } else if (t < .65) { S('grave' + Math.floor(r() * 3), p.x, p.z, 1.2); block(p.x, p.z, .6); } else { S('rock' + Math.floor(r() * 3), p.x, p.z, .5); block(p.x, p.z, 1); } }
    for (let i = 0; i < 5; i++) { const p = inner(rm, 2); S(r() < .5 ? 'bones' : 'shroom', p.x, p.z, r() < .5 ? .5 : .3); }
  }
  // the bog's edge: dead trees, stones and graves on every bit of bog that touches the path
  const near = (x, z, d) => { for (let zz = z - d; zz <= z + d; zz++) for (let xx = x - d; xx <= x + d; xx++) if (xx >= 0 && zz >= 0 && xx < W && zz < H && map[zz * W + xx] === 1) return true; return false; };
  for (let z = 1; z < H - 1; z += 2) for (let x = 1; x < W - 1; x += 2) {
    if (map[z * W + x]) continue; const n1 = near(x, z, 1), n3 = !n1 && near(x, z, 4);
    if (n1 && r() < .5) { const t = r(); S(t < .45 ? 'tree' + Math.floor(r() * 3) + Math.floor(r() * 3) : t < .75 ? 'rock' + Math.floor(r() * 3) : 'grave' + Math.floor(r() * 3), x + r() - .5, z + r() - .5, t < .45 ? .55 + r() * .3 : t < .75 ? .35 + r() * .3 : 1); }
    else if (n3 && r() < .1) S('tree' + Math.floor(r() * 3) + Math.floor(r() * 3), x + r(), z + r(), .6 + r() * .4);
  }
  // a glass desert: crystals and stones instead of trees, graves and barrows
  if (opts.desert) for (const p of scenery) { if (p.k.startsWith('tree')) { if (r() < .85) { p.k = 'crystal'; p.s = .7 + r() * .7; } else { p.k = 'rock' + Math.floor(r() * 3); p.s = .4 + r() * .3; } } else if (p.k.startsWith('grave')) { p.k = 'crystal'; p.s = .6 + r() * .5; } else if (p.k === 'mound') { p.k = 'rock1'; p.s = .9; } else if (p.k === 'bones' && r() < .5) p.k = 'shroom'; }
  return { W, H, cells: map, rooms, links: links.map(([a, b]) => [a.i, b.i]), scenery, seed, start: { x: rooms.find(x => x.type === 'start').cx, z: rooms.find(x => x.type === 'start').cz } };
}

// A horde arena (Build 4.8): one open field with no way out, in the region's own land. Things to dodge round, and a wall of the region behind them.
export function makeArena(seed, opts = {}) { const r = rng(seed * 53 + 11), W = 64, H = 64, map = new Uint8Array(W * H), cx = 32, cz = 32, R = 22;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const d = Math.hypot(x + .5 - cx, z + .5 - cz) + Math.sin(Math.atan2(z - cz, x - cx) * 5) * 1.4; if (d < R) map[z * W + x] = 1; }
  const scenery = [], S = (k, x, z, s = 1, ry = r() * 6.28) => scenery.push({ k, x, z, s, ry });
  const block = (x, z, rad) => { for (let zz = Math.floor(z - rad); zz <= z + rad; zz++) for (let xx = Math.floor(x - rad); xx <= x + rad; xx++) if ((xx + .5 - x) ** 2 + (zz + .5 - z) ** 2 <= rad * rad && map[zz * W + xx] === 1) map[zz * W + xx] = 2; };
  for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = 5 + r() * 15, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, t = r();
    if (t < .45) { S('grave' + ((r() * 3) | 0), x, z, 1); block(x, z, .55); } else if (t < .75) { S('rock' + ((r() * 3) | 0), x, z, .8 + r() * .5); block(x, z, .9); } else { S('tree' + ((r() * 4) | 0), x, z, .9 + r() * .4); block(x, z, .6); } }
  for (let i = 0; i < 12; i++) { const a = r() * 6.283, d = 3 + r() * 17; S('shroom', cx + Math.sin(a) * d, cz + Math.cos(a) * d, 1); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, d = R + 1.6 + r() * 3; S(i % 9 === 4 ? 'rock' + (i % 3) : 'tree' + (i % 4), cx + Math.sin(a) * d, cz + Math.cos(a) * d, 1 + r() * .5); }
  if (opts.desert) for (const p of scenery) if (p.k.startsWith('tree') || p.k.startsWith('grave')) { p.k = 'crystal'; p.s = .7 + r() * .7; }
  const rm = { i: 0, x0: cx - R, x1: cx + R, z0: cz - R, z1: cz + R, w: R * 2, h: R * 2, cx, cz, type: 'start', ring: [], cleared: true, seen: true };
  return { W, H, cells: map, rooms: [rm], links: [], scenery, seed, start: { x: cx, z: cz }, arena: 1 }; }

// ---- moving through it
export function cellAt(map, x, z) { const xi = Math.floor(x), zi = Math.floor(z); if (xi < 0 || zi < 0 || xi >= map.W || zi >= map.H) return 0; return map.cells[zi * map.W + xi]; }
export function free(map, x, z, shut) {
  const xi = Math.floor(x), zi = Math.floor(z); if (xi < 0 || zi < 0 || xi >= map.W || zi >= map.H) return false; const k = zi * map.W + xi;
  return map.cells[k] === 1 && !(shut && shut.has(k));
}
// is there room here for something this wide?
export function fits(map, x, z, r, shut) {
  return free(map, x + r, z, shut) && free(map, x - r, z, shut) && free(map, x, z + r, shut) && free(map, x, z - r, shut) &&
    free(map, x + r * .7, z + r * .7, shut) && free(map, x - r * .7, z - r * .7, shut) && free(map, x + r * .7, z - r * .7, shut) && free(map, x - r * .7, z + r * .7, shut);
}
// Nothing is ever left standing in a wall: anything that does not fit where it is goes to the nearest place it does (inside `rm`, if one is given).
export function settle(map, e, r, shut, rm, far = 6) {
  if (fits(map, e.x, e.z, r, shut)) return false; const x0 = e.x, z0 = e.z;
  for (let d = .2; d <= far; d += .2) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832 + d, x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d;
    if (rm && (x < rm.x0 || x > rm.x1 || z < rm.z0 || z > rm.z1)) continue; if (fits(map, x, z, r, shut)) { e.x = x; e.z = z; return true; } }
  return false;
}
export function move(map, e, dx, dz, r, shut) {
  const ok = (x, z) => fits(map, x, z, r, shut);
  let moved = false; if (ok(e.x + dx, e.z)) { e.x += dx; moved = true; } if (ok(e.x, e.z + dz)) { e.z += dz; moved = true; } return moved;
}
export function roomAt(map, x, z, inset = 0) { for (const rm of map.rooms) if (x > rm.x0 + inset && x < rm.x1 - inset && z > rm.z0 + inset && z < rm.z1 - inset) return rm; return null; }
export function spotIn(map, rm, r, awayX, awayZ, minD = 5) {
  for (let i = 0; i < 40; i++) { const x = rm.x0 + 2 + r() * (rm.x1 - rm.x0 - 4), z = rm.z0 + 2 + r() * (rm.z1 - rm.z0 - 4);
    if (free(map, x, z) && free(map, x + .6, z) && free(map, x - .6, z) && Math.hypot(x - awayX, z - awayZ) >= minD) return { x, z }; }
  return { x: rm.cx, z: rm.cz };
}
// A distance field to the player over walkable cells, so the dead can follow you through corridors and around graves.
export function flowField(map, px, pz, max = 90, shut, two) {
  const { W, H, cells } = map, d = map.flow || (map.flow = new Int16Array(W * H)), q = map.flowQ || (map.flowQ = new Int32Array(W * H));
  d.fill(-1); const s = Math.floor(pz) * W + Math.floor(px); if (s < 0 || s >= W * H) return d; d[s] = 0; let h = 0, t = 0; q[t++] = s; if (two) { const s2 = Math.floor(two.z) * W + Math.floor(two.x); if (s2 >= 0 && s2 < W * H && d[s2] < 0) { d[s2] = 0; q[t++] = s2; } }
  while (h < t) { const c = q[h++], dc = d[c]; if (dc >= max) continue; const x = c % W;
    for (const n of [c - 1, c + 1, c - W, c + W]) { if (n < 0 || n >= W * H || d[n] !== -1 || cells[n] !== 1 || (shut && shut.has(n))) continue; if ((n === c - 1 && x === 0) || (n === c + 1 && x === W - 1)) continue; d[n] = dc + 1; q[t++] = n; } }
  return d;
}
// which way to step from (x, z) to get closer to the player, by the field; null if there is no path
export function flowDir(map, x, z) {
  const d = map.flow; if (!d) return null; const W = map.W, xi = Math.floor(x), zi = Math.floor(z), c = zi * W + xi, here = d[c];
  let best = here < 0 ? 1e9 : here, bx = 0, bz = 0;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const n = c + dz * W + dx, v = d[n]; if (v < 0) continue;
    if (dx && dz && (d[c + dx] < 0 || d[c + dz * W] < 0)) continue; const vv = v + (dx && dz ? .4 : 0); if (vv < best) { best = vv; bx = dx; bz = dz; } }
  if (!bx && !bz) return null; return Math.atan2(xi + bx + .5 - x, zi + bz + .5 - z);
}
