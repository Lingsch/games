// Wayfarer: money that works. Any trader with a purse will take an investment once you have some Speech (25): four
// hundred coin, and from then on they keep four hundred more on hand and think better of you. Marta sells a share of the
// Wrong Cat (twelve coin a day, thirty on a fair day) and, once the race runs, Haskett a share of the mill (eight a
// day). Ask for what you are owed whenever you like; it keeps for sixty days.
import { S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';

const { topic, flag, pay } = Q;
const INVEST = 400;
for (const k in NPCS) { const n = NPCS[k]; if (!(n.gold > 0) || !(n.sells || []).length || n.fence) continue;
  topic(k, `Invest in the business (${INVEST} coin)`, () => !S.npc[k]?.invest && R.sk('speech') >= 25, ['Invest? In me? Well. Nobody has ever said that out loud before.', `${INVEST} coin, and I keep more on hand for buying from you, and I remember who put it there.`], null,
    () => [{ t: `Pay ${INVEST}`, then: () => { if (S.gold < INVEST) return { lines: ['You have not got it. I was looking forward to that.'] }; S.gold -= INVEST; X.sfx?.('coin'); const s = S.npc[k] = S.npc[k] || {}; s.invest = 1; s.disp = (s.disp || 0) + 10; s.stockDay = -99; S.stats.invested = (S.stats.invested || 0) + 1; return { lines: ['Done. Come and sell to me. I mean it.'] }; } }, { t: 'Not yet.', then: () => null }]); }
export const SHARES = { inn: { who: 'marta', n: 'a share of the Wrong Cat', cost: 1200, day: () => dayOf() % 7 === 0 ? 30 : 12, ok: () => true },
  mill: { who: 'haskett', n: 'a share of the mill', cost: 700, day: () => 8, ok: () => !!flag('raceOpen') } };
const own = () => S.world.shares || (S.world.shares = {});
export function owed(k) { const s = own()[k]; if (!s) return 0; const from = Math.max(s.paid, dayOf() - 60); let t = 0; for (let d = from + 1; d <= dayOf(); d++) t += d % 7 === 0 && k === 'inn' ? 30 : SHARES[k].day(); return t; }
for (const [k, sh] of Object.entries(SHARES)) {
  topic(sh.who, `Buy ${sh.n} (${sh.cost} coin)`, () => !own()[k] && sh.ok() && npcAlive(sh.who), [`${sh.n[0].toUpperCase() + sh.n.slice(1)}? ${sh.cost} coin.`, k === 'inn' ? 'You get a cut of every ale, every bed and every bowl of stew. You do not get a say in the stew.' : 'A cut of every sack that goes through. The wheel turns again. I would like it to turn for somebody.'], null,
    () => [{ t: `Pay ${sh.cost}`, then: () => { if (S.gold < sh.cost) return { lines: ['Not enough. Come back when there is.'] }; S.gold -= sh.cost; X.sfx?.('coin'); own()[k] = { paid: dayOf() }; return { lines: ['It is yours. Come and ask for your money. I will not bring it round.'] }; } }, { t: 'Not yet.', then: () => null }]);
  topic(sh.who, 'My share', () => !!own()[k] && owed(k) > 0, () => [`${owed(k)} coin since you last asked.`], () => { const n = owed(k); own()[k].paid = dayOf(); S.stats.shareCoin = (S.stats.shareCoin || 0) + n; pay(n); }); }
X.econTest = { owed, own, SHARES };
