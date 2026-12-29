// A second pass over a finished Far Lands floor. Keep the seed, the room beats,
// the notes and every puzzle. Work on a copy, before the floor is built.
const marks = {
  halls:  ['The Porters’ Turn', 'Porter’s Tally', 'Six loads went down. The clerk signed for five. Beside the sixth tally someone drew three copper studs and an arrow pointing SIDE.', 'The Sixth Load'],
  nave:   ['The Last Offering', 'Votive Tablet', 'Under the prayer, a smaller hand has added “For the children, when the grain runs out. The SIDE wall, three copper studs.”', 'Winter Alms'],
  hub:    ['The Long Watch', 'Watch Roster', 'One name at dusk and the same again at noon. Under it, “Left your supper behind the three copper studs in the SIDE wall.”', 'Watch Rations'],
  ring:   ['The Second Circuit', 'Lap Tally', 'On the last circuit the tally keeper drew a little door. It faces the three copper studs on the wall to the SIDE.', 'Tally Keeper’s Purse'],
  cave:   ['The Dry Ledge', 'Flood Mark', 'A line shows how high the water came. On the SIDE wall, three copper studs sit just above it.', 'Ferryman’s Box'],
  maze:   ['The Thread', 'Spool of Red Thread', 'A strand of red runs SIDE along the floor. It catches on the lowest of three copper studs in the wall.', 'Spindle Case'],
  bridge: ['The Toll', 'Toll Stone', 'Someone cut a little boat through the list of fares. Its prow points SIDE, straight at three copper studs in the stone.', 'Crossing Money'],
  cells:  ['The Night Round', 'Turnkey’s Roster', '“A penny from each of us, every night until we can buy her out. Hide it in the SIDE wall behind the three copper studs.”', 'The Prisoners’ Pool'],
  spiral: ['The Winding Stair', 'Mason’s Count', 'The mason counted the turns here. Beside the last mark he drew a pay chest, three copper studs and an arrow pointing SIDE.', 'Mason’s Wages'],
  mine:   ['The Split Share', 'Assay Record', '“Give the company its half. Ours goes in the SIDE wall. Look for three copper studs.”', 'The Crew’s Share'],
  flood:  ['The High Water', 'Depth Gauge', 'The highest notch bears a date and a message. “Moved the strongbox today. Look on the SIDE wall for three copper studs.”', 'Sluice Keeper’s Box'],
  twin:   ['The Parting', 'Caravan Bill', 'Two drivers have signed for one bag of wages. A thumbprint marks the drop, SIDE of here, behind three copper studs.', 'Drivers’ Pay'],
  winding:['The Spare Key', 'Locksmith’s Bill', '“One false front in the SIDE wall. Three copper studs. Balance on collection.”', 'Locksmith’s Deposit']
};
const ranged = new Set(['skelarcher', 'wraith', 'inkwraith', 'piratebow', 'poacherbow', 'banditbow', 'siren', 'chanter', 'hollowscout', 'listener', 'deacon', 'firespirit', 'firewisp']);
const heavy = new Set(['risenshield', 'golem', 'rustwalker', 'walkingtree', 'troll', 'bigcrab', 'bigspider', 'giltshield']);
const { abs, floor, hypot, min, max } = Math;

export function enrichFar(base, id, f, D) {
  // Keep two spare rows of rock on every edge while looking for a recess.
  // Trim them again unless there was no room inside the old bounds.
  const n = base.map.length + 4, g = Array(n * n).fill('#'), dir = [1, -1, n, -n];
  base.map.forEach((row, j) => [...row].forEach((ch, i) => { g[(j + 2) * n + i + 2] = ch; }));
  const x = p => p % n, y = p => floor(p / n), gap = (a, b) => hypot(x(a) - x(b), y(a) - y(b));
  const edge = p => min(x(p), y(p), n - 1 - x(p), n - 1 - y(p));
  const along = d => abs(d) === n ? 1 : n;
  const bore = (p, d) => g[p] === '#' && g[p + along(d)] === '#' && g[p - along(d)] === '#';
  const start = g.indexOf(f === 1 ? 'E' : 'u'), end = g.indexOf('>');
  if (start < 0 || end < 0) return base;
  let seed = f;
  for (const ch of id) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
  const pick = (p, size) => ((Math.imul(seed ^ p, 2654435761) >>> 0) / 4294967296 * size) | 0;
  function walk(from, shut = false) {
    const q = [from], dist = new Int32Array(g.length).fill(-1);
    dist[from] = 0;
    for (let h = 0; h < q.length; h++) for (const d of dir) {
      const p = q[h] + d;
      if (dist[p] >= 0 || '#SD'.includes(g[p]) || (shut && g[p] === 'G')) continue;
      q.push(p);
      dist[p] = dist[q[h]] + 1;
    }
    return { q, dist };
  }
  const { q, dist } = walk(start), back = walk(end).dist, first = walk(start, true).dist;
  const excess = p => dist[p] + back[p] - dist[end];
  const safe = q.filter(p => 'EuR'.includes(g[p]));
  // Each cell spans 4 m. Keep 17 m of notice plus room for the stair spawn offset.
  const clear = p => safe.every(a => gap(p, a) > 4.7);

  // A straight sightline from the landmark to the studs, with no extra
  // openings into the cache. Favour a first visit along the route to the stair.
  let nook;
  for (const p of q) if (g[p] === '.') for (const d of dir) {
    const seam = p + d, box = p + 2 * d;
    if (!bore(seam, d) || !bore(box, d) || g[box + d] !== '#') continue;
    for (let k = 0; k <= 4; k++) {
      const mark = p - k * d;
      if (!'.m'.includes(g[mark])) break;
      if (g[mark] !== '.') continue;
      const cost = (edge(box) < 3 ? 10000 : 0) + (first[mark] < 0 ? 1000 : 0)
        + excess(mark) * 5 + abs(dist[mark] - min(12, dist[end] * .32)) + abs(k - 2) * 2
        + (dir.some(s => 'RmMGEu>'.includes(g[mark + s])) ? 8 : 0) + pick(mark, 10) / 10;
      if (!nook || cost < nook.cost) nook = { mark, seam, box, d, cost };
    }
  }
  if (!nook) return base;
  const { mark, seam, box, d } = nook;
  g[mark] = '@';
  g[seam] = 'S';
  g[box] = '$';
  const pad = max(0, 3 - edge(box)), trim = 2 - pad, N = n - 2 * trim;
  const cell = p => [x(p) - trim, y(p) - trim];

  // Label the connected regions with *every* gate shut. A new passage
  // may only link two points in the same region, with rock on both flanks.
  const region = new Int32Array(g.length);
  for (const p of q) if (!region[p] && g[p] !== 'G') for (const a of walk(p, true).q) region[a] = p;
  let cut;
  for (const a of q) if (g[a] === '.' && a !== seam - d) for (const s of dir) {
    for (let k = 1; k <= 8; k++) {
      const door = a + k * s, latch = door + s;
      if (edge(door) <= trim || !bore(door, s)) break;
      if (g[latch] !== '.' || region[a] !== region[latch] || latch === seam - d) continue;
      const saved = dist[latch] - dist[a] - k - 1;
      if (saved < 6) continue;
      const value = saved - k - excess(latch) / 2;
      if (!cut || value > cut.value) cut = { door, latch, a, s, saved, value };
    }
  }
  if (cut) {
    for (let a = cut.a + cut.s; a !== cut.door; a += cut.s) g[a] = '.';
    g[cut.door] = 'D';
    g[cut.latch] = '!';
  }

  // Give each encounter its local cast. Move within two steps of the
  // original post except when a stair or campfire needs more breathing room.
  const placements = {}, posts = q.filter(p => g[p] === 'm'), pool = D.mobs || [];
  const chokepoint = a => dir.some(s => '#G'.includes(g[a + s]) && '#G'.includes(g[a - s]));
  function rank(a, m) {
    let lane = 0, cover = false;
    for (const s of dir) {
      if (g[a + s] === '#') cover = true;
      for (let k = 1; k <= 4; k++) {
        const b = a + k * s;
        if ('#GDS'.includes(g[b])) break;
        if (dist[b] >= 0 && dist[b] < dist[a]) lane = max(lane, k);
      }
    }
    const crowded = dir.some(s => 'mM@!'.includes(g[a + s]));
    const role = ranged.has(m) ? lane * 2 + (cover ? 2 : 0)
      : heavy.has(m) ? (chokepoint(a) ? 7 : 0) + (lane >= 2 ? 3 : 0)
      : (cover ? 3 : 0) + (lane <= 2 ? 3 : 0) + (dir.some(s => 'ckL'.includes(g[a + s])) ? 3 : 0);
    return role - (crowded ? 7 : 0);
  }
  for (const p of posts) {
    const mob = pool[pick(p, pool.length)];
    const quiet = clear(p);
    let best = p, value = -Infinity;
    g[p] = '.';
    const nearby = new Set([p]);
    for (let t = 0; t < 2; t++) for (const a of [...nearby]) for (const s of dir) if (g[a + s] === '.') nearby.add(a + s);
    for (const a of quiet ? nearby : q) {
      if (g[a] !== '.' || region[a] !== region[p] || !clear(a)) continue;
      const score = rank(a, mob) - gap(p, a) * (quiet ? 1.4 : 2);
      if (score > value) { best = a; value = score; }
    }
    g[best] = 'm';
    if (mob) placements[cell(best)] = mob;
  }

  const [name, landmark, note, cache] = marks[base.plan] || marks.winding;
  const side = ['east', 'west', 'south', 'north'][dir.indexOf(d)];
  const clue = note.replace('SIDE', side);
  const types = new Set(base.meta.gates.map(t => t.type));
  const hints = {
    block: 'Look for a loose block and a plate in the floor. Push the block onto the plate.',
    lever: 'Look for a lever in the rooms on this side of the bars.',
    brazier: 'Light all the braziers on this side of the bars.',
    key: 'The key is on this side of the lock. Check the side rooms.'
  };
  const hint = !types.size ? 'There is no gate on this floor.'
    : types.size === 1 && hints[base.meta.gates[0].type] || 'Check the side rooms before each gate.';

  const discovery = { name, mark: landmark, clue, cache, hint, seam: cell(seam), mobs: {}, saved: cut?.saved || 0 };
  if (['mine', 'cave', 'bridge'].includes(base.plan)) {
    discovery.lock = 'heat';
    discovery.clue += ' Pitch seals the joint. A slow match from this lamp will melt it.';
  } else if (cut && ['hub', 'ring', 'spiral', 'cells'].includes(base.plan)) {
    discovery.lock = 'return';
    discovery.clue += ' Pull the brass release at the other end of the short passage to free the catch.';
  } else if (['maze', 'twin', 'halls'].includes(base.plan)) {
    discovery.lock = 'token';
    discovery.clue += ' You take a copper pin from the lamp. It fits the hole beneath the studs.';
  }
  const meta = { ...base.meta, N, discovery, placements };
  if (pad) {
    meta.gates = meta.gates.map(t => ({ ...t, i: t.i + pad, j: t.j + pad }));
    meta.rooms = meta.rooms.map(r => ({
      ...r, i0: r.i0 + pad, j0: r.j0 + pad,
      ...(r.c ? { x: r.x + pad, y: r.y + pad, c: r.c.map(a => a + pad) } : {})
    }));
  }
  const map = Array.from({ length: N }, (_, j) => {
    const a = (j + trim) * n + trim;
    return g.slice(a, a + N).join('');
  });
  return { ...base, map, meta };
}
