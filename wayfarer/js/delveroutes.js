// Each new floor has its own persistent identity. Leave every occupied floor on
// its original plan, even when the rest of that dungeon is still unexplored.
import { VALE } from './delvevale.js';
import { FRONTIERS } from './delvefrontiers.js';
import { enrichFar } from './delvewild.js';

const plans = { ...VALE, ...FRONTIERS };
// The copper sign is consistent, but the work behind it belongs to the site.
// A returning player can spot the sign before finding the explanation.
const secrets = {
  mines_d1: ['heat', 'The foreman sealed the catch in pitch. Soften it with a flame.'],
  ossuary_d1: ['gate', 'The gate and the wall share a counterweight. Raise the gate first.'],
  ossuary_d2: ['token', 'You pocket a thin coin. Its clipped rim fits the gap under the three studs.'],
  oak_d1: ['heat', 'Dry strands fill the joint. A little flame should free the catch.'],
  lighthouse_d1: ['token', 'You keep a wedge of glass. It fits the slot beneath the middle stud.'],
  kell_d1: ['key', 'The armourer used the gate key on his own box too.'],
  grim_d1: ['return', 'The customs clerk ran a chain from the short passage. Pull the brass release and come back.'],
  mournkeep_d1: ['token', 'You lift a ferry token from the pile. It fits the slot between the studs.'],
  mournkeep_d2: ['key', 'The bell ringer kept one key for both locks. Take it from its plinth.'],
  warshaft_d1: ['gate', 'The lift chain runs behind the wall. Raise the gate to take the strain off it.'],
  undercity_d1: ['heat', 'Wax fills the seam. The lamp holds a slow match.'],
  undercity_d2: ['return', 'The sluice shares its catch with the short passage. Pull the brass release first.'],
  deepcut_d1: ['key', 'A single key fits the powder door and the shotfirer’s box.'],
  deepcut_d2: ['token', 'You take the lightest weight. Its flat edge will lift the catch.'],
  steps_d1: ['token', 'A flat stone slips into your hand. One edge fits the slot in the wall.'],
  thronedeep_d1: ['gate', 'The fire in all three bowls once lit the missing days. Light them again.'],
  thronedeep_d3: ['heat', 'The dry roots will burn. A slow match hangs inside the lamp.'],
  emberdeep_d2: ['gate', 'The three braziers feed a single flue. Light them all to draw the bolt.'],
  titanheart_d1: ['heat', 'The smith set a plug of wax below the studs. Melt it.'],
  titanheart_d2: ['return', 'The other end of this chain runs to the brass release. Open the short passage.'],
  titanheart_d3: ['token', 'You take a small iron wedge from the groove. It fits under the middle stud.']
};
const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function walk(map, blocked) {
  const j = map.findIndex(r => /[Eu]/.test(r));
  const queue = [[map[j].search(/[Eu]/), j]], seen = new Set([queue[0].join()]);
  for (const [x, y] of queue) for (const [dx, dy] of dirs) {
    const i = x + dx, j = y + dy, key = i + ',' + j;
    if (seen.has(key) || blocked.includes(map[j]?.[i] || '#')) continue;
    seen.add(key);
    queue.push([i, j]);
  }
  return { seen, queue };
}
function draw(floor) {
  const { rows, mobs } = floor, N = rows.length, placements = {};
  const gates = [], discovery = { ...floor };
  const type = rows.some(row => row.includes('k')) ? 'key' : rows.some(row => row.includes('L')) ? 'lever' : 'brazier';
  const map = rows.map((row, j) => [...row].map((ch, i) => {
    if (ch === 'G') gates.push({ i, j, k: 0, type, hz: rows[j - 1][i] === '#' });
    if (ch === 'S') discovery.seam = [i, j];
    if (mobs[ch]) { placements[i + ',' + j] = mobs[ch]; return 'm'; }
    return ch;
  }).join(''));
  // Room keys index puzzle state. The whole floor shares one lock.
  const rooms = [{ k: 0, i0: 0, j0: 0, w: N - 1, h: N - 1, beat: 'route', gt: type }];
  return { map, meta: { N, placements, rooms, gates, discovery } };
}
function toll(base) {
  // Enlarge around the centre so the cell, kit, guards and tutorial triggers
  // keep their world coordinates. The store adjoins the brazier chamber.
  const pad = 4, N = base.meta.N + pad * 2;
  const g = Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, i) => base.map[j - pad]?.[i - pad] || '#'));
  const set = (i, j, ch) => { g[j + pad][i + pad] = ch; };
  for (let j = -3; j < 0; j++) for (let i = 12; i <= 14; i++) set(i, j, '.');
  set(13, -2, '$'); set(13, 0, 'S'); set(13, 2, '@'); set(12, 8, 'D'); set(12, 9, '!');
  const discovery = {
    name: 'The Gaoler’s Store', seam: [13 + pad, pad], mark: 'A Stack of Toll Weights',
    clue: 'The gaoler kept the extra tolls for himself. Three copper studs on these weights match three more in the wall just north of you. Press the ones in the wall.',
    cache: 'The Gaoler’s Second Purse'
  };
  const gates = base.meta.gates.map(g => ({ ...g, i: g.i + pad, j: g.j + pad }));
  const rooms = base.meta.rooms.map(r => ({ ...r, i0: r.i0 + pad, j0: r.j0 + pad }));
  return { map: g.map(row => row.join('')), meta: { gates, rooms, N, discovery } };
}
export function route(id, f, D, world, original) {
  const cid = id + '_d' + f, prior = world?.dv?.[cid];
  if (prior ? prior.routeVersion !== 1 : world?.floors?.[cid]) return original(id, f);
  const floor = plans[id]?.[f - 1];
  const plan = floor ? draw(floor) : D.tutorial ? toll(original(id, f)) : enrichFar(original(id, f), id, f, D);
  const { map, meta } = plan, d = meta.discovery;
  if (!d) return plan;
  const lock = secrets[cid];
  if (lock) { d.lock = lock[0]; d.clue += ' ' + lock[1]; }
  // Face the studs out of the vault, including east/west walls and curved maps.
  const [i, j] = d.seam, { seen } = walk(map, '#SD');
  d.face = dirs.find(([dx, dy]) => seen.has((i + dx) + ',' + (j + dy)));
  // A breakable surface slab must drop into a safe part of the approach.
  if (floor && f === 1) {
    const danger = [];
    map.forEach((row, y) => [...row].forEach((ch, x) => { if ('mM^~To'.includes(ch)) danger.push([x, y]); }));
    const clear = ([x, y]) => map[y][x] === '.' && danger.every(([a, b]) => Math.hypot(a - x, b - y) >= 4.5);
    const { queue } = walk(map, '#SDGo^~T');
    meta.landing = queue.filter(clear).at(-1) || queue[0];
  }
  return plan;
}
