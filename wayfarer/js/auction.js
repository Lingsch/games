// Wayfarer: the Fair auction. On a fair evening Marta Vane sells one good thing at the Wrong Cat to whoever will pay the
// most for it, which is usually somebody else. Also the spyglass that is sometimes the lot.
import { G, S, X, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import { MAPN, placeName } from './ui.js';

export const LOTS = [
  { id: 'x_spyglass', name: 'a spyglass off a Saltmarrow ship', start: 20, step: 5, rivals: [['Netmender Aldous', 70], ['Aurelian Gharro', 115]] },
  { id: 'x_newsail', name: 'a new sail, good Saltmarrow cloth', start: 30, step: 10, rivals: [['Bryn Holloway', 60], ['Netmender Aldous', 140]] },
  { id: 'x_goodrod', name: 'a fishing rod of Saltmarrow make, whalebone and silk', start: 15, step: 5, rivals: [['Old Pike', 55], ['Netmender Aldous', 85]] },
  { id: 'b_kilnmap', name: 'a map of the Kilnlands, drawn by somebody who had been there', start: 10, step: 5, rivals: [['Harron Ashlar', 60], ['Slag-Sister Onna', 95]] },
];
const fairNo = () => Math.floor(dayOf() / 7);
const open = () => dayOf() % 7 === 0 && hourOf() >= 18 && hourOf() < 23 && S.world.flags.aucDone !== fairNo();
let A = null;
function ensure() { if (!A || A.fair !== fairNo()) { const lot = LOTS[fairNo() % LOTS.length]; A = { lot, cur: lot.start - lot.step, lead: null, mine: false, fair: fairNo() }; } return A; }
const opts = () => [{ t: `Bid ${A.cur + A.lot.step}`, then: bid }, { t: 'Let it go', then: pass }];
function bid() {
  if (!A) return null; const L = A.lot, next = A.cur + L.step;
  if (S.gold < next) return { lines: [`It is ${next}, and you have not got ${next}, my dear. Put your hand down, or somebody will think that you mean it.`], opts: opts() };
  A.cur = next; A.mine = true; A.lead = null;
  const r = L.rivals.filter(q => q[1] >= A.cur + L.step).sort((a, b) => a[1] - b[1])[0];      // the weaker purse keeps up until it cannot
  if (r) { A.cur += L.step; A.mine = false; A.lead = r[0]; return { lines: [`${r[0]} bids ${A.cur}.`], opts: opts() }; }
  return end();
}
function pass() { if (!A) return null; if (!A.lead) { A.lead = A.lot.rivals.slice().sort((a, b) => b[1] - a[1])[0][0]; A.cur = Math.max(A.cur, A.lot.start); } A.mine = false; return end(); }
function end() {
  const a = A, L = a.lot; A = null; S.world.flags.aucDone = fairNo();
  if (a.mine) { S.gold -= a.cur; R.addItem(L.id, 1); X.sfx?.('coin'); S.stats.lots = (S.stats.lots || 0) + 1; return { lines: [`That is ${a.cur}. Does nobody else want it? Then it is yours. Come up here to me, and mind the step.`] }; }
  if (L.id === 'x_newsail' && a.lead === 'Netmender Aldous') S.world.flags.newSail = 1;      // he rigs it on the Patience himself
  return { lines: [`That is ${a.cur}. Does nobody else want it? Then it goes to ${a.lead}.`, a.lead === 'Aurelian Gharro' ? 'He has wanted one of those since he was a boy. He will not use it. He will only like to have it.' : 'Never mind. There will be another Fair.'] };
}
X.aucOpen = () => !!S.world && (open() || !!(A && A.fair === fairNo()));
X.aucIntro = () => { ensure(); const L = A.lot; return A.lead || A.mine ? [`Let me see, where were we? It is ${L.name}, and it stands at ${A.cur}, with ${A.lead || 'you'}.`] : [`What I have got here tonight is ${L.name}. Would somebody say ${L.start}?`, 'Do I hear ' + L.start + '? Somebody will.']; };
X.aucOpts = () => X.aucOpen() ? (ensure(), opts()) : [];
// the spyglass: the nearest place you have not been goes on your map
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
X.spyglass = () => {
  const c = G.cell, p = G.player; if (!c?.outdoor || c.id !== 'vale') { X.toast?.('You can see the walls. You can see them very clearly.'); return false; }
  let best = null, bd = 1e9, bs = null; for (const k in MAPN) { if (S.world.found[k] || (S.world.told || {})[k]) continue; const s = k === 'halwick' ? { x: 0, z: 0 } : c.spots[k]; if (!s) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; best = k; bs = s; } }
  X.sfx?.('pick'); if (!best) { X.toast?.('You look through the glass. You have been to everything that you can see.'); return true; }
  (S.world.told = S.world.told || {})[best] = 1; const b = Math.atan2(bs.x - p.x, -(bs.z - p.z)), dir = DIRS[((Math.round(b / (Math.PI / 4)) % 8) + 8) % 8];
  X.toast?.(`Through the glass you can see ${placeName(best)}, to the ${dir}. You mark it on your map.`, 'quest'); return true;
};
X.aucTest = { lots: LOTS, state: () => A && { cur: A.cur, lead: A.lead, mine: A.mine, lot: A.lot.id } };
