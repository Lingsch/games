// Wayfarer: treasure maps (Build 7.7). Five maps, one for each land. They turn up in chests underground and in the
// stock of people who do not ask where things come from. Reading one picks a real mound of soft earth in that land
// and puts an X on the map screen; the objective line can follow it like any task. Dig it up (shovel) for a good deal
// more than a mound usually holds. The map is used up when its X is dug.
import { G, S, X, on, dayOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { Q } from './quests.js';
import { LANDNAME } from './lands.js';
const { QD } = Q;
const TP = ['b', 'tmap', ''].join('_');
export const TLANDS = ['vale', 'north', 'west', 'south', 'east'];
const TM = () => S.world.tmaps || (S.world.tmaps = {});
const PRIZE = { vale: ['gem_star', 'j_ring_gold', 'p_heal2'], north: ['gem_pearl', 'gem_pearl', 'j_amulet_gold'], west: ['o_silver', 'j_ring_gold', 'gem_star'], south: ['j_amulet_gold', 'gem_pearl', 'gem_star'], east: ['gem_star', 'gem_star', 'r_flame'] };
const TOWN = { vale: ['halwick', 'Halwick'], north: ['salt', 'Saltmarrow'], west: ['ironwater', 'Ironwater'], south: ['itzala', 'Itzala'], east: ['cragholm', 'Cragholm'] };
const mounds = land => (X.wreckTest?.BR || []).filter(o => o.id && o.id.startsWith('md_') && o.land === land);
function whereText(land, m) { const [k, n] = TOWN[land], s = k === 'halwick' ? { x: 0, z: 0 } : G.cells.vale?.spots[k]; if (!s) return 'out in the country'; const dx = m.x - s.x, dz = m.z - s.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz), dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; return d < 40 ? `just outside ${n}` : `${d < 160 ? 'a short walk' : d < 400 ? 'a fair way' : 'a long way'} ${dir} of ${n}`; }
for (const land of TLANDS) QD['tm_' + land] = { name: `Treasure Map: ${LANDNAME[land].replace(/^The /, 'the ')}`, mark: s => s === 10 && TM()[land] ? { x: TM()[land].x, z: TM()[land].z } : null, stages: { 10: () => `The X on the map is ${TM()[land]?.w || 'somewhere'}. The earth will be soft. You will need a shovel.`, 100: 'I have dug up what was on the map.' } };
function wrap() { const c = G.cells.vale; if (!c || c.tmWrapped) return; const all = (X.wreckTest?.BR || []).filter(o => o.id && o.id.startsWith('md_')); if (!all.length) return; c.tmWrapped = true;
  for (const o of all) { const b0 = o.onBreak; o.onBreak = oo => { const land = TLANDS.find(l => TM()[l] && TM()[l].id === oo.id); if (!land) return b0?.(oo); dug(land, oo); }; } }
function dug(land, o) { delete TM()[land]; Gm.dropItem('gold', 140 + (S.lvl || 1) * 18 + ((Math.random() * 60) | 0), o.x, o.z, true); let i = 0; for (const it of PRIZE[land]) if (ITEMS[it]) Gm.dropItem(it, 1, o.x + .5 * Math.cos(i * 2.1), o.z + .5 * Math.sin(i++ * 2.1), true);
  R.removeItem(TP + land, 1); R.gain('forage', 8); S.stats.dug = (S.stats.dug || 0) + 1; S.stats.tmaps = (S.stats.tmaps || 0) + 1; if (S.quests['tm_' + land]) Q.set('tm_' + land, 100); X.toast?.('This is where the X is. The earth is soft. Somebody took a good deal of trouble over it.', 'quest'); X.sfx?.('coin'); R.journal(`I dug up the treasure on the map of ${LANDNAME[land].replace(/^The /, 'the ')}.`); }
on('read', id => { if (typeof id !== 'string' || !id.startsWith(TP)) return; const land = id.slice(7); if (!TLANDS.includes(land)) return; wrap();
  if (TM()[land]) { X.toast?.(`The same X as before: ${TM()[land].w}.`, 'quest'); return; }
  const c = mounds(land).filter(o => !o.gone); if (!c.length) { X.toast?.('The map has gone so soft that you cannot tell what it is of.', 'warn'); return; }
  const s0 = G.cells.vale?.spots[TOWN[land][0]] || { x: 0, z: 0 }, good = c.filter(o => { const d = Math.hypot(o.x - s0.x, o.z - s0.z); return d > 60 && d < 520; }), o = (good.length ? good : c)[(Math.random() * (good.length ? good : c).length) | 0];
  TM()[land] = { id: o.id, x: o.x, z: o.z, d: dayOf(), w: whereText(land, o) }; const q = S.quests['tm_' + land]; if (q) q.st = 0; Q.set('tm_' + land, 10);
  R.journal(`A treasure map of ${LANDNAME[land].replace(/^The /, 'the ')}. The X is ${TM()[land].w}. It is marked on my map. Bring a shovel.`); X.hint?.('tmap', 'Treasure maps', 'The X is on your map screen, and the line under the compass can follow it. It marks a mound of soft earth. A shovel opens it.'); });
{ const t0 = X.questTick; let t = 0; X.questTick = dt => { t0?.(dt); if ((t -= dt) > 0) return; t = 3; if (S.world && G.cells.vale) wrap(); }; }
X.treasureMarks = () => S.world ? TLANDS.map(l => TM()[l]).filter(Boolean) : [];
// who sells them
for (const [k, ...ids] of [['bryn', 'b_tmap_vale'], ['mags', 'b_tmap_north', 'b_tmap_west'], ['tamsin', 'b_tmap_north'], ['hix', 'b_tmap_west'], ['ama', 'b_tmap_south'], ['thrain', 'b_tmap_east']]) { const n = NPCS[k]; if (n && n.sells) for (const id of ids) n.sells.push([id, 1]); }
// and where they are found: now and then, in a chest underground, a map of the land you are in (or, less often, another)
X.chestMap = big => { if (Math.random() > (big ? .3 : .07)) return null; const here = X.playerLand?.() || 'vale'; return TP + (Math.random() < .7 && TLANDS.includes(here) ? here : TLANDS[(Math.random() * 5) | 0]); };
X.treasureTest = { TM, mounds, wrap, dug };
