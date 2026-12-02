// Build 18j: the scenery hook, part 2. models.js asks SCENERY first for its trees, rocks, walls, houses and keeps; this
// does the same for every piece in kit9's GEO table (the later lands' trees, crystals, ruins, lamps...), as 'geo:<key>',
// and gives the art layer a way to rebuild the zone it is standing in when it is switched on or off.
import { S } from './core.js';
import { SCENERY, sceneryHook } from './models.js';
import { GEO } from './kit9.js';
import * as Game from './game.js';
import { INSTANCES } from './dungeons.js';
import * as Cb from './combat.js';

for (const k of Object.keys(GEO)) if (typeof GEO[k] === 'function') GEO[k] = sceneryHook('geo:' + k, GEO[k]);

// rebuild the current zone (scenery and all) where the hero stands. Not inside a dungeon (it would reset), not in a
// fight, not in a scene: then it returns false and the change shows from the next zone.
export function rebuildScenery() {
  const h = S.hero;
  if (!S.running || !h || h.dead || S.scene || S.pendingScene || INSTANCES[S.zone]) return false;
  if (S.party.some(p => !p.dead && Cb.inCombat(p))) return false;
  return Game.travel(S.zone, { x: h.x, z: h.z }, true, true);
}
export { SCENERY };
