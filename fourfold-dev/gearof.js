// item ids to the gear shape buildHuman wants, the way the game itself does it
import { ITEMS } from '../wayfarer/js/data.js';
export function gearOf(g) { const o = {}; for (const k in g || {}) if (g[k]) o[k] = typeof g[k] !== 'string' ? g[k] : k === 'offhand' ? { type: g[k] } : ITEMS[g[k]]?.look; return o; }
