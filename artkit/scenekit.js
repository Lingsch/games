// Scenery: gives the game the art layer's houses, walls, towers and trees through its scenery hook (Build 18j).
// The game asks SCENERY[name](zone, ...what it would have built) for a geometry before building its own; every shape
// here is in the style of the zone's area. Switching the art off, or Graphics: Low, hands the game's own shapes back.
// The zone is rebuilt where the hero stands when that changes (not in a dungeon or a fight: then it shows from the next zone).
import { STYLES, styleOf } from './models/propkit.js';
import { house, wall, tower, treeOf } from './models/scenery.js';
import { home, hasHome } from './models/homes.js';
import { setStyle, bake } from './models/people.js';
export function initScenery(G) {
  if (G.game !== 'mmo') return { setOn() { } };
  const st = z => STYLES[styleOf(z)]; let n = 0, last = 0, on = false, timer = 0; const hn = { small: 0, mid: 0, big: 0 }; G.sceneryCalls = {};
  // scenery does not move: every point is part 0, whatever the model's flickering bits were tagged
  const geo = (name, fig) => { setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .3 }); const g = bake(fig, 1); g.attributes.part.array.fill(0); G.sceneryCalls[name] = (G.sceneryCalls[name] || 0) + 1; return g; };
  const live = () => on && G.quality() !== 'low';
  const far = (zone, size, name) => live() && hasHome(st(zone)) ? geo(name, home(st(zone), size, hn[size]++)) : null;
  const HOOKS = {
    // the game builds a town's houses one after another: each takes the next of the area's twelve shapes
    townhouse: (zone, o) => { if (!live()) return null; const t = performance.now(); if (t - last > 500) n = 0; last = t; return geo('townhouse', house(st(zone), n++, o || {})); },
    // the later lands' towns are tents, huts and halls: where a land has homes of its own, each takes the next of that size
    'geo:tent': zone => far(zone, 'small', 'tent'), 'geo:hut': zone => far(zone, 'mid', 'hut'), 'geo:hall': zone => far(zone, 'big', 'hall'),
    wall: (zone, f, len) => live() && f === 'human' ? geo('wall', wall(st(zone), f, len)) : null,
    tower: (zone, f) => live() && f === 'human' ? geo('tower', tower(st(zone), f)) : null,
    pine: zone => live() ? geo('pine', treeOf(st(zone), 0)) : null, oak: zone => live() ? geo('oak', treeOf(st(zone), 1)) : null, dead: zone => live() ? geo('dead', treeOf(st(zone), 2)) : null,
  };
  // the game's handle may not be there yet when the art layer starts: keep looking until it is
  function apply() { clearTimeout(timer); const W = window.__G; if (!W || !W.SCENERY) { timer = setTimeout(apply, 500); return; }
    if (on) Object.assign(W.SCENERY, HOOKS); else for (const k in HOOKS) if (W.SCENERY[k] === HOOKS[k]) delete W.SCENERY[k];
    try { W.rebuildScenery && W.rebuildScenery(); } catch (e) { console.warn('art: scenery rebuild', e); } }
  function setOn(v) { v = !!v; if (v === on) return; on = v; apply(); }
  return { setOn };
}
