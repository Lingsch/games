// Scenery: gives the game the art layer's houses, walls, towers and trees through its scenery hook (Build 18j).
// The game asks SCENERY[name](zone, ...what it would have built) for a geometry before building its own; every shape
// here is in the style of the zone's area. Switching the art off, or Graphics: Low, hands the game's own shapes back.
// The zone is rebuilt where the hero stands when that changes (not in a dungeon or a fight: then it shows from the next zone).
import { STYLES, styleOf } from './models/propkit.js';
import { house, wall, tower, treeOf } from './models/scenery.js';
import { homeFor } from './models/homesfar.js';
import { keep, gate, gateDoor, citadel, BUILDING, chapel, mill, hermitTower, dock, palm, cactus, rock, PIECE, palisade, watch } from './models/landmarks.js';
import { setStyle, bake, THREE } from './models/people.js';
export function initScenery(G) {
  if (G.game !== 'mmo') return { setOn() { } };
  const st = z => STYLES[styleOf(z)]; let n = 0, last = 0, on = false, timer = 0; const hn = {}; G.sceneryCalls = {};
  // scenery does not move: every point is part 0, whatever the model's flickering bits were tagged
  const geo = (name, fig) => { setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .3 }); const g = bake(fig, 1); g.attributes.part.array.fill(0); soften(g); G.sceneryCalls[name] = (G.sceneryCalls[name] || 0) + 1; return g; };
  // a big glowing face (a lantern's pane, a pearl, a lit doorway) would bloom into a white blob in a dark land: big faces are
  // lit from within but not blinding, small ones (windows, lamps, crystals) keep their full glow
  const soften = g => { const p = g.attributes.position.array, gl = g.attributes.glow && g.attributes.glow.array; if (!gl || g.index) return;
    for (let i = 0; i < gl.length; i += 3) { if (!gl[i]) continue; const o = i * 3, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const area = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2; if (area > .22) gl[i] = gl[i + 1] = gl[i + 2] = area > .8 ? .4 : .62; } };
  const live = () => on && G.quality() !== 'low';
  const far = (zone, size, name) => { if (!live()) return null; const f = homeFor(st(zone), size, hn[size] = (hn[size] || 0) + 1); return f ? geo(name, f) : null; };
  const little = (zone, k, name) => { if (!live()) return null; const g = new THREE.Group(), h = house(st(zone), hn.l = (hn.l || 0) + 1, {}); h.scale.setScalar(k); g.add(h); return geo(name, g); };
  const one = (name, f) => live() ? geo(name, f()) : null;
  const HOOKS = {
    // the game builds a town's houses one after another: each takes the next of the area's twelve shapes
    townhouse: (zone, o) => { if (!live()) return null; const t = performance.now(); if (t - last > 500) n = 0; last = t; return geo('townhouse', house(st(zone), n++, o || {})); },
    // the later lands' towns are tents, huts and halls: every land has its own (the far lands strange ones, the near lands their houses or a tent): each takes the next of that size
    'geo:tent': zone => far(zone, 'small', 'tent'), 'geo:hut': zone => far(zone, 'mid', 'hut'), 'geo:hall': zone => far(zone, 'big', 'hall'),
    'geo:cavehouse': zone => far(zone, 'cave', 'cavehouse'), 'geo:icehut': zone => far(zone, 'ice', 'icehut'), 'geo:giantyurt': zone => far(zone, 'giant', 'giantyurt'), 'geo:stall': zone => far(zone, 'stall', 'stall'),
    // the coast's fisher huts and the little houses of ports and forts: the area's houses, small
    hut: zone => little(zone, .6, 'hut'), house: (zone, f, s = 1) => f === 'human' ? little(zone, .5 * s, 'house') : null,
    wall: (zone, f, len) => live() ? geo('wall', f === 'human' ? wall(st(zone), f, len) : palisade(st(zone), len, f)) : null,
    tower: (zone, f) => live() ? geo('tower', f === 'human' ? tower(st(zone), f) : watch(st(zone), f)) : null,
    // landmarks, each to its own design
    keep: (zone, f) => one('keep', () => keep(st(zone), f)), gate: (zone, f, len) => one('gate', () => gate(st(zone), f, len)), door: (zone, len) => one('door', () => gateDoor(st(zone), len)),
    citadel: (zone, R, style) => one('citadel', () => citadel(st(zone), R, style)), chapel: zone => one('chapel', () => chapel(st(zone))), mill: zone => one('mill', () => mill(st(zone))), hermittower: zone => one('hermittower', () => hermitTower(st(zone))),
    dock: (zone, len) => one('dock', () => dock(st(zone), len)), palm: zone => one('palm', () => palm(st(zone))), cactus: zone => one('cactus', () => cactus(st(zone))), rock: (zone, c1, c2, v) => one('rock', () => rock(st(zone), c1, c2, v | 0)),
    pine: (zone, snow, v) => live() ? geo('pine', treeOf(st(zone), 0, v | 0)) : null, oak: (zone, v) => live() ? geo('oak', treeOf(st(zone), 1, v | 0)) : null, dead: (zone, v) => live() ? geo('dead', treeOf(st(zone), 2, v | 0)) : null,
  };
  for (const k in BUILDING) HOOKS['building:' + k] = zone => one('building:' + k, () => BUILDING[k](st(zone)));
  for (const k in PIECE) HOOKS['geo:' + k] = (zone, arg) => one(k, () => PIECE[k](st(zone), arg));
  // the game's handle may not be there yet when the art layer starts: keep looking until it is
  function apply() { clearTimeout(timer); const W = window.__G; if (!W || !W.SCENERY) { timer = setTimeout(apply, 500); return; }
    if (on) Object.assign(W.SCENERY, HOOKS); else for (const k in HOOKS) if (W.SCENERY[k] === HOOKS[k]) delete W.SCENERY[k];
    try { W.rebuildScenery && W.rebuildScenery(); } catch (e) { console.warn('art: scenery rebuild', e); } }
  function setOn(v) { v = !!v; if (v === on) return; on = v; apply(); }
  return { setOn };
}
