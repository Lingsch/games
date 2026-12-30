// The Vale's fall starts one thirty-day clock for the three other directions.
// Existing saves from before the Vale fall system keep their travel-based clocks.
//   north falls: the Gravelord takes Saltmarrow (the Necropolis of Salt; saltend.js), and his fleet sails
//   west falls: the Combine's gold rush strips the Reach; the Red Mesa and the Hollow are scattered; people starve
//   south falls: the god in the ruins wakes; the jungle comes alive and its people are made into godlings (south.js)
//   east falls: the Titan King eats the Lava Hydra and grows its heads; the many-headed titan ravages (east.js)
import { G, S, X, emit, on, dayOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { landOf } from './world.js';
import { SPAWNS } from './people.js';
import { Q } from './quests.js';

const { st, flag, setFlag } = Q;
export const LANDNAME = { vale: 'The Vale', north: 'The Salt Coast', west: 'The Red Reach', south: 'The Thornwild', east: 'The Cinderlands' };
export const DAYS = 30;
export const DONE = { north: () => !!flag('gravelordDead') || !!S.world.darkEnd, west: () => st('west12') === 100, south: () => !!flag('southDone'), east: () => !!flag('eastDone') };
export const FALL = { north: 'necropolis', west: 'westRuin', south: 'godWoke', east: 'manyTitan' };
// Unlike the four regions, the Vale can be restored by the Quiet.
export const fallen = k => k === 'vale' ? !!S.world?.vfall?.fall && !S.world.vfall.clean : !!flag(FALL[k]);
export const playerLand = () => { const c = G.cell, p = G.player; if (!c || !p) return 'vale'; if (c.outdoor) return landOf(p.x, p.z); const b = c.land ? null : c.backTo; return c.land || (b ? landOf(b.x, b.z) : 'vale'); };
X.landName = (x, z) => LANDNAME[landOf(x, z)];
X.playerLand = playerLand;
const clocks = () => S.world.clocks || (S.world.clocks = {});
export const daysLeft = k => {
  if (S.world.fallOn) {
    const v = S.world.vfall;
    if (!v?.fall || v.regionalWaveDay != null || k === v.fall.exit || !DONE[k] || DONE[k]() || fallen(k)) return null;
    return Math.max(0, v.fall.day + DAYS - dayOf());
  }
  const start = clocks()[k];
  return start == null ? null : Math.max(0, DAYS - (dayOf() - start));
};
const NEWS = {
  north: ['Word comes from the north: Saltmarrow has fallen. They call it the Necropolis of Salt now.'],
  west: ['Word comes from the west: the Combine struck gold under Deepcut, and the Reach went mad for it. The barons hired every gun, took every well and every wagon, and the Red Mesa and the Hollow were driven off. They say people in Ironwater are eating their mules.', 'The Red Reach has fallen to the gold rush. Whatever was left to save there, nobody saved it.'],
  south: ['Word comes up the river: the god under the Thornwild ruins has woken. The jungle moves now. The temples are empty, and the women who kept them have been made into something else.', 'The Thornwild has fallen to its god.'],
  east: ['The ground shakes for a whole night. Travellers say the Titan King of the Cinderlands ate the Lava Hydra whole, and the hydra\'s heads are growing out of him. He has started walking.', 'The Cinderlands have fallen to the many-headed titan.'],
};
function fall(k, day = dayOf()) {
  if (fallen(k)) return; setFlag(FALL[k], day); delete clocks()[k];
  if (NEWS[k]) { X.toast?.(NEWS[k][0], 'warn'); R.journal(NEWS[k][0]); X.sfx?.('alarm'); } X.landFell?.(k);
}
export function resolveRegionalDeadline(v) {
  for (const k of Object.keys(DONE)) {
    if (k !== v.fall.exit && !DONE[k]() && !fallen(k)) fall(k, v.regionalDue);
  }
  v.regionalWaveDay = v.regionalDue;
  emit('regionalDeadline', v.regionalDue, v.fall);
}
X.fallLand = fall;
let tL = 0;
function tick(dt) {
  if ((tL -= dt) > 0 || !S.world || !G.player || !G.cell) return; tL = 3;
  const cur = playerLand(), today = dayOf(), C = clocks();
  if (cur in DONE) (S.world.landsSeen = S.world.landsSeen || {})[cur] = S.world.landsSeen[cur] || today;
  if (S.world.fallOn) return; // Earlier save formats retain their original travel clocks.
  if (cur in DONE) {
    if (C[cur] != null && !fallen(cur)) { delete C[cur]; /* Build 12.7: no 'in time' notice */ }
    for (const k in DONE) if (k !== cur && !DONE[k]() && !fallen(k) && C[k] == null) C[k] = today;
    // the north keeps its own older clock (saltend.js): keep the two in step
    if (cur === 'north') { if (S.world.westDay && !flag('necropolis')) delete S.world.westDay; } else X.leftForWest?.();
  }
  for (const k in C) { if (k === 'north') continue; if (DONE[k]()) { delete C[k]; continue; } if (today - C[k] > DAYS) fall(k); }
  if (flag('necropolis')) delete C.north; else if (S.world.westDay) C.north = S.world.westDay;
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
// the journal shows the clocks
{ const j0 = X.workList; X.workList = () => [...(j0?.() || [])]; }      /* Build 12.7: no countdowns shown (Rod: "there shouldn't be any in game countdown"); the clocks still run */
// ---------- the west, fallen: the gold rush ----------
const WESTGONE = ['ruby', 'lark', 'ash', 'ketta'];
{ const w0 = X.whereOver; X.whereOver = (n, h) => flag('westRuin') && WESTGONE.includes(n.id) && !(S.followers || []).includes(n.id) ? { gone: true } : w0?.(n, h) ?? null; }
const RUIN = [{ id: 'wr1', mob: 'goldthug', x: -680, z: 120, n: 3, r: 12, resp: 2 }, { id: 'wr2', mob: 'goldthug', x: -950, z: -180, n: 3, r: 12, resp: 2 }, { id: 'wr3', mob: 'goldthug', x: -1200, z: 240, n: 4, r: 14, resp: 2 }, { id: 'wr4', mob: 'goldthug', x: -1440, z: -220, n: 3, r: 12, resp: 2 },
  { id: 'wr5', mob: 'listener', x: -880, z: -100, n: 3, r: 16, resp: 1, when: 'night' }, { id: 'wr6', mob: 'starveling', x: -860, z: -40, n: 3, r: 14, resp: 1 }];
// SPAWNS is shared by the loaded game, but each saved world has its own
// disasters. Reconcile only the groups registered by their region.
export function calamitySpawns(region, group) {
  function sync() {
    if (!S.world) return;
    const present = SPAWNS.includes(group[0]);
    if (fallen(region)) {
      if (!present) SPAWNS.push(...group);
    } else if (present) {
      for (const s of group) {
        const i = SPAWNS.indexOf(s);
        if (i >= 0) SPAWNS.splice(i, 1);
        s.ents = null;
      }
    }
  }
  on('enter', sync);
  const previous = X.landFell;
  X.landFell = k => { previous?.(k); if (k === region) sync(); };
  return sync;
}
const ruinSpawns = calamitySpawns('west', RUIN);
{ const t0 = X.questTick; let t = 0; X.questTick = dt => { t0?.(dt); if ((t -= dt) > 0) return; t = 5; ruinSpawns(); }; }
X.landsTest = { tick: () => { tL = 0; tick(1); }, clocks, fall, playerLand, daysLeft };
