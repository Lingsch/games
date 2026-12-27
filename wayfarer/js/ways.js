// Wayfarer: other ways of being the one who can sign (Build 18.0). Rod's design, 15 December (section 9): "There are many routes to victory. Conquest,
// diplomacy, economic influence, magic and defeating every calamity leader without governing their former territories are supported directions."
//   The last story begins when one hand holds at least seven parts of the world in ten (realms.js). It can begin in four other ways, too: when there
// has been no war anywhere for four weeks, and you had a part in that; when the last of the invading rulers is gone; when you
// have seven halls; and when you can read what the makers wrote underneath. W.last.how says which: peace, heads, coin or lore.
import { G, S, X, on, dayOf } from './core.js';
import * as R from './rules.js';
import { RW, RUINK, realmCounts, say, share } from './realms.js';
const { floor } = Math, NUM = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n);
const halls = () => Object.values(S.world.far?.lands || {}).filter(s => s.guild).length, SCHOOLS = ['blast', 'touch', 'shaping', 'druid', 'necro', 'lamp', 'illusion', 'binding', 'alter', 'conj', 'myst', 'reck'];
// An escape route can spare one region. Count the invaders in this journey,
// and wait for a new front even if it has not taken its first town yet.
const invaders = w => Object.keys(RUINK).filter(c => w?.R[c]);
// what has to be so
export const WAYS = {
  peace: w => { const L = Object.keys(w.R).filter(c => !w.R[c].end && !w.R[c].over && c !== 'Y'); return L.length >= 3 && (S.stats.peaces || 0) >= 2 && S.world.calm != null && dayOf() - S.world.calm >= 28; },
  heads: w => {
    const all = invaders(w);
    if (all.length < 3 || all.some(c => !w.R[c].end) || (S.stats.townsFreed || 0) < 3) return false;
    if (Object.values(S.world.far?.fronts || {}).some(f => f && !f.over)) return false;
    return !(w.R.Y && !w.R.Y.end && (realmCounts(w).Y || 0) > w.n * w.n * .25);
  },
  coin: () => halls() >= 7,
  lore: () => S.stats.makersDone > 0 && SCHOOLS.filter(k => R.sk(k) >= 75).length >= 4 };
export const LINE = {
  peace: () => ['There is a second line under the rule. I had to hold it up to the lamp to read it. "Or if nobody has a quarrel with anybody." They did not think that it would ever be needed.', `There has been no war anywhere for four weeks. I have been through all of the letters, and your name is at the bottom of ${NUM(S.stats.peaces || 2)} of them. So I came to you.`],
  heads: () => ['There is a second line under the rule. "Or if there is nobody left who would take all of it by force."', `There were ${NUM(RW()?.last?.invaders || invaders(RW()).length || 4)} of them who wanted that, and now there are none. I have crossed them out myself. It says that you were there, and that you did not sit down in any of their chairs. I have written that down as well. So I came to you.`],
  coin: () => ['There is a second line under the rule. "Or if somebody has a door in every other town."', `You have started ${NUM(halls())} halls, and they all write letters to each other. None of it belongs to you. I looked, twice. But if you were to ask for something then it would come, from everywhere. So I came to you.`],
  lore: () => ['There is a second line under the rule. It is very small, and it is in their own hand, and in all of that time nobody has been able to read it. Would you look at it for me?', 'You see? Your lips moved. It says, "Or if somebody can read this." So I came to you.'] };
X.lastHow = () => { const h = RW()?.last?.how; return h && LINE[h] ? LINE[h]() : null; };
export function look() { const w = RW(); if (!w || S.world.fin) return; let war = false; for (const c in w.R) if (!w.R[c].end && Object.keys(w.R[c].wars || {}).length) war = true; if (war || S.world.calm == null) S.world.calm = dayOf(); if (w.last || dayOf() < 45 || S.world.flags.tutDone === undefined) return; for (const how in WAYS) if (WAYS[how](w)) { const L = Object.keys(w.R).filter(c => !w.R[c].end && !w.R[c].over).sort((a, b) => share(b) - share(a)), by = w.R.Y && !w.R.Y.end ? 'Y' : L[0] || ''; w.last = { day: dayOf(), by, share: by ? share(by) : 0, how }; if (how === 'heads') w.last.invaders = invaders(w).length; if (by) say(w, dayOf(), 'most', w.R[by].seat ?? 0, by); return how; } }
on('time', () => { if (S.world?.realms && S.world.waysDay !== dayOf()) { S.world.waysDay = dayOf(); look(); } });
let tW = 5; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tW -= dt) > 0) return; tW = 9; if (S.world?.realms && G.player && S.world.waysDay !== dayOf()) { S.world.waysDay = dayOf(); look(); } }; }
X.waysTest = { WAYS, LINE, look, halls }; void floor;
