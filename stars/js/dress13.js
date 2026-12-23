// Stars Beneath, Build 13: the things people leave about in towns. Little groups (somewhere to sit, somewhere to buy, somebody's freight)
// put down where there is room: clear of the people who stand there, of doors, of whatever is already built and of the way through.
import { S, X, mulberry32, TAU } from './core.js';
import { world, hgt, addWall, mat4 } from './world.js';
import * as SC from './sets.js';
import { entry } from '../look/props.js';
const pr = SC.prop, B = (dx, dz, ry = 0, s = 1) => [SC.box(), dx, dz, ry, .7 * s, s];
const crateC = () => { const b = SC.box(); return b.c; }, col = n => pr(n, crateC());
const STALLC = [['#c8542a', '#e8d8b0'], ['#2e6a9e', '#e8e2d0'], ['#7a4a9a', '#e8c86a'], ['#3a8a6a', '#f0e0b8']];
// a group: [what, x, z, turned, how much room it takes for your feet, size]
const G = {
  seats: (r) => [[pr('table_in', crateC()), 0, 0, r() * 6, 1.2], ...[0, 1, 2].map(k => { const a = k * TAU / 3 + r(); return [pr('chair_in', crateC()), Math.sin(a) * 1.9, Math.cos(a) * 1.9, a + Math.PI, 0]; })],
  market: (r) => { const [a, b] = STALLC[(r() * 4) | 0], [c, d] = STALLC[(r() * 4) | 0]; return [[pr(r() < .5 ? 'stall' : 'booth', [crateC()[0], crateC()[1], a, '#ffe0a0']), -2.2, 0, .12, 1.8], [pr('stall', [crateC()[0], crateC()[1], c, '#ffe0a0']), 2.4, .3, -.16, 1.8], B(-4.4, .9, .5), B(4.7, 1.1, 1.2), [col('drum'), 0, -.9, 0, .4]]; },
  freight: (r) => [[col('stack'), 0, 0, r() * .4, 1.3], B(2.0, .5, .4 + r()), [col('drum'), -1.9, .7, 0, .5], [col('drum'), -2.3, -.4, 1, .5], B(1.4, 1.7, 1.1, .8)],
  fire: (r) => [[pr('firebarrel', crateC()), 0, 0, 0, .6], ...[0, 1, 2].map(k => { const a = k * TAU / 3 + r() * .6; return [SC.box(), Math.sin(a) * 2.0, Math.cos(a) * 2.0, a, .6, .8]; })],
  bikes: () => [[pr('speeder', ['#a8542a', '#4a4e54', '#e8c86a', '#8dffef']), -1.2, 0, .1, .9], [pr('speeder', ['#3a5a7a', '#4a4e54', '#e8e2d0', '#8dffef']), 1.2, .2, -.08, .9], [col('drum'), 3.0, -.8, 0, .4]],
  bench: () => [[pr('workbench', crateC()), 0, 0, 0, 1], [col('drum'), 1.9, .2, 0, .4], B(-1.9, .3, .3), [pr('console', ['#6a7480', '#3a424c', '#c8782a', SC.style().glow]), 0, 2.4, Math.PI, .6]],
  guard: () => [[pr('sandbags', ['#9a8a68', '#7a6c50']), 0, 1.2, 0, 1.4], [pr('sandbags', ['#9a8a68', '#7a6c50']), -2.4, -.2, 1.2, 1.2], [pr('terminal', ['#5a646e', '#3a424c', '#c8782a', SC.style().glow]), 1.4, -.4, 2.8, .5], B(2.8, .4, .7)],
  block: () => [[pr('barricade', crateC()), 0, 0, 0, 1.4], [pr('barricade', crateC()), 3.4, .7, .3, 1.4], [col('drum'), -2.2, .6, 0, .4]],
  braziers: () => [[pr('brazier', ['#34343e', '#26262e', '#8a1a24', '#ff7a2a']), -1.8, 0, 0, .9], [pr('brazier', ['#34343e', '#26262e', '#8a1a24', '#ff7a2a']), 1.8, 0, 0, .9]],
  garden: (r) => [[pr('hedge', ['#5ab88a', '#e8e4d8', '#d8b24a', '#ffe9a0']), 0, -1.6, 0, 1.2], [pr('tree_city', ['#5ab88a', '#8a7a9a', '#c8f0a8', '#ffe9a0'], { size: .8 }), -1.4, .3, r() * 6, .4], [pr('plant_city_a', ['#f0a8d8', '#5a9a6a', null, '#ffe9a0']), .9, 0, 1, 0], [pr('plant_city_a', ['#c8a8f0', '#5a9a6a', null, '#ffe9a0']), 1.7, .5, 3, 0], [pr('chair_in', ['#e8e4d8', '#8a98a8', '#d8b24a']), .2, 1.8, 0, 0], [pr('chair_in', ['#e8e4d8', '#8a98a8', '#d8b24a']), 1.4, 1.9, -.2, 0]],
  pods: (r) => [[pr('plant_moon_a', ['#8a9a5a', null, '#d87a8a', '#ffe07a']), 0, 0, r() * 6, .6], [pr('plant_moon_b', ['#c86a5a', '#8a7a5a', '#e8c06a', '#ffe07a']), 1.3, .8, r() * 6, 0], B(-1.6, .9, .4, .8), B(.4, -1.7, 1.3, .8)],
  carts: (r) => [[pr('orecart', ['#7a7a5a', '#4a4438', '#e8a03a', '#ffcf6a']), 0, 0, r(), 1], [pr('orecart', ['#6a5a48', '#4a4438', '#c8782a', '#ffcf6a']), 2.6, .8, .5 + r(), 1], [pr('scrap_c', ['#8a7a5a', '#4a4438', '#a8643a', '#ffcf6a']), -2.6, .4, r() * 6, 1]],
  bells: (r) => [[pr('bellstalk', ['#b87ae8', '#4a5a68', null, '#ffe0ff']), 0, 0, r() * 6, .4], [pr('bellstalk', ['#8a7ae8', '#4a5a68', null, '#e0f0ff'], { size: .7 }), 1.7, .6, r() * 6, .3], B(-1.4, .8, .5, .8), [pr('reed', ['#c8b0e0', '#5a5470', null, '#5affd8'], { size: .6 }), -.6, -1.4, 0, 0]],
  cots: () => [[pr('leanto', crateC()), 0, 0, 0, 2], [pr('stretcher', ['#c8ccd0', '#5a626c', '#c8302a']), 3.2, .4, .2, .7], B(-2.8, .9, .3)],
};
// what each world's towns are given to choose from
const HAS = { moon: ['seats', 'market', 'freight', 'fire', 'bikes', 'pods', 'bench', 'market'], sunder: ['market', 'seats', 'market', 'bikes', 'freight', 'seats', 'bench', 'market'], fort: ['guard', 'fire', 'freight', 'cots', 'bench', 'fire', 'guard'], city: ['garden', 'seats', 'garden', 'market', 'garden', 'seats', 'market'], cinder: ['braziers', 'freight', 'block', 'bench', 'braziers', 'guard', 'freight'], hollow: ['carts', 'seats', 'freight', 'fire', 'market', 'carts', 'bench'], front: ['guard', 'cots', 'freight', 'fire', 'block', 'bench', 'guard'], grave: ['market', 'bells', 'seats', 'fire', 'freight', 'bells', 'bench'] };
export const dressing = HAS, groups = G;
const wallNear = (x, z, r) => { for (const w of world.walls) { const t = Math.max(0, Math.min(1, ((x - w.x1) * w.dx + (z - w.z1) * w.dz) / (w.l2 || 1))); if (Math.hypot(x - w.x1 - w.dx * t, z - w.z1 - w.dz * t) < r) return true; } return false; };
X.zone.push(zone => { const L = HAS[zone]; if (!L || !world.scenery || world.dressed === world.stamp) return; world.dressed = world.stamp; const rng = mulberry32(world.seed * 31 + zone.length * 977 + 5);
  const folk = S.ents.filter(e => !e.isHero && !e.mob && !e.fake && e.x !== undefined).map(e => [e.x, e.z, 2.6]), use = (world.props || []).map(p => [p.x, p.z, 3]), lines = (world.zoneLines || []).map(l => [l.x, l.z, (l.r || 6) + 3]);
  const doors = world.scenery.filter(i => /^(hab_|dome|chapel|citadel|govspire|chamber|observatory|lanternhall)/.test(i.name)).map(i => { const e = i.m.elements, k = Math.hypot(e[8], e[10]) || 1; return [e[12] + e[8] / k * 5, e[14] + e[10] / k * 5, 3.2]; });
  const busy = [...folk, ...use, ...lines, ...doors], pads = [], towns = world.places.filter(p => p.kind === 'town'); let i = 0;
  for (const T of towns) { const pad = /pad|field|terrace/i.test(T.name), n = pad ? 3 : Math.max(3, Math.min(11, Math.round(T.R / 3.6))), r0 = pad ? .72 : .34, r1 = pad ? 1.0 : .88; let made = 0;
    for (let t = 0; t < 160 && made < n; t++) { const kind = pad ? ['freight', 'bikes', 'bench'][made % 3] : L[i % L.length], a = rng() * TAU, d = T.R * (r0 + (r1 - r0) * rng()), x = T.x + Math.cos(a) * d, z = T.z + Math.sin(a) * d, R = 3.6; if (busy.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + R) || wallNear(x, z, R + .4)) continue;
      const ry = Math.atan2(T.x - x, T.z - z) + (rng() - .5) * .5, c = Math.cos(ry), s = Math.sin(ry); if (Math.abs(hgt(x + 3, z) - hgt(x - 3, z)) + Math.abs(hgt(x, z + 3) - hgt(x, z - 3)) > 1.4) continue;
      for (const [d2, dx, dz, r2, room, size = 1] of G[kind](rng)) { const X2 = x + dx * c + dz * s, Z2 = z - dx * s + dz * c; world.scenery.push(entry(d2, mat4(X2, hgt(X2, Z2), Z2, ry + r2, size))); if (room) { const h = room * .8; addWall(X2 - h, Z2 - h, X2 + h, Z2 - h, .2); addWall(X2 + h, Z2 - h, X2 + h, Z2 + h, .2); addWall(X2 + h, Z2 + h, X2 - h, Z2 + h, .2); addWall(X2 - h, Z2 + h, X2 - h, Z2 - h, .2); } }
      busy.push([x, z, R + 1.6]); made++; i++; } } });
