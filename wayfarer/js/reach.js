// Shared by keyboard focus, Nearby, pointer selection and the final action.
// Light goods and opening a lid get the full fourfold reach. As a load
// grows, skill buys back distance. A normal hand always keeps its reach.
import { G } from './core.js';
import { sk, hasFxP } from './rules.js';

export function handRange(normal, weight = 0) {
  if (!(weight > 1)) return normal * 4;
  const strength = 1 + Math.max(sk('binding'), sk('myst')) / 10;
  return normal * (1 + 3 * Math.min(1, strength / weight));
}

export function handReach(o, distance, normal, magic = hasFxP('farhand'), weight = 0, edge = 0) {
  if (distance <= normal) return true;
  if (!magic || !(distance <= handRange(normal, weight))) return false;
  const p = G.player, dx = o.x - p.x, dz = o.z - p.z;
  const k = Math.max(0, 1 - (edge + .04) / (Math.hypot(dx, dz) || 1));
  // Stop at the near face of a cupboard, so it cannot block its own handle.
  const y = p.y + .49;
  return !G.cell.col.blocksBlow({x:p.x, y, z:p.z}, {x:p.x + dx*k, y, z:p.z + dz*k});
}
