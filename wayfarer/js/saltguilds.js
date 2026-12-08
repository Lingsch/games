// Wayfarer: Saltmarrow's two guilds, on the same footing as the Vale's (work.js: one job at a time, rank after one,
// three, six and ten jobs, the fourth rank runs the place and draws fifteen coin a day).
//   The Free Captains (Bess Redd, at Blackwater Cove): ghost crews, merrow, pearls, and messages nobody writes down.
//     Wants level 6.
//   The Shipwrights' Hall (Master Wright, Saltmarrow): timber, sailcloth, iron, crabs on the slipway. Anyone can ask.
//     Third rank: Wright will refit your warship to run faster.
import { G, S, X, dayOf, pick } from './core.js';
import * as R from './rules.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { Q } from './quests.js';
import { HOUSES, JOBS, houseTopics } from './work.js';

const { topic, flag, setFlag, pay, disp } = Q;
Object.assign(HOUSES, {
  captains: { n: 'the Free Captains', boss: 'redd', ask: 'Anything for a spare pair of hands?', ranks: ['Deckhand', 'Bosun', 'First Mate', 'Captain of the Cove'], ok: () => (S.lvl || 1) >= 6,
    no: ['You? You would drown in a puddle. Come back when something with teeth has had a go at you and lost. Sixth level, if you count.'],
    up: ['Deckhand. You scrub, you haul, you get paid. Do not touch my hat.', 'Bosun. You may shout at deckhands now. It is the best part.', 'First Mate. If I go down, you run the Cove. Try not to want that too much.', 'Captain of the Cove. Fine. I am going to sit on the beach and be old. You get the fifteen a day and the worry.'],
    gifts: { 2: ['p_heal2', 'p_heal2', 'x_spyglass'], 3: ['w_sword_silver', 'sh_kite'], 4: ['gem_star', 'a_cuirass_steel'] },
    done: ['Good. Here. Do not spend it all on one tavern.', 'Nobody got hanged. I count that a win.', 'Neat work. The Admiral will hate it. Here.'] },
  wrights: { n: "the Shipwrights' Hall", boss: 'wright', ask: 'Does the Hall need anything?', ranks: ['Hand', 'Joiner', 'Master Joiner', 'Master of the Hall'], ok: () => true,
    up: ['A Hand. You carry things. Mind your fingers; we need them for the carrying.', 'Joiner. You may now hold the good saw. Not use it. Hold it.', 'Master Joiner. I will refit a warship for you now, if you have one. Fast hull, fresh canvas.', 'Master of the Hall. My knees are done and the yard likes you. It is yours. I will be on the bench outside, criticising.'],
    gifts: { 2: ['k_whet', 'k_whet', 'p_stam'], 3: ['a_helm_steel', 'm_cloth', 'm_cloth'], 4: ['gem_star', 'w_sword_silver'] },
    done: ['Good timber in, good ships out. Here.', 'That will do. Wright does not say "that will do" lightly.', 'Tidy. Here is your pay. Go and wash; you smell of tar.'] },
});

// ---------- the work ----------
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} ${ITEMS[item].name.toLowerCase()}.` });
// a word, carried by mouth: no letter, no parcel, nothing to find on you
const WORDS = {
  captains: [['tamsin', 'The tide is high tonight', 'Tell Tamsin at the chandlery: "the tide is high tonight". She will know.', ['High tide. Good. Tell Bess the back door is open.', 'Tonight? Fine. I will leave the lamp out.']],
    ['brina', 'Redd says the casks are dry', 'Tell Brina at the Salt Cellar the casks are dry. Just that.', ['Dry casks. Of course they are. Tell her Thursday.', 'Hm. Tell her the cellar door sticks. She will understand.']],
    ['ness', 'A message from the Cove', 'Ness Tarry. Tell her the Cove has fish for Gullsend, no charge, and nobody needs to know where from.', ['No charge? From Bess Redd? Tell her... tell her thank you. Do not tell her I cried.', 'Free fish. The Admiral would hang her for less. Tell her we will take it.']]],
  wrights: [['tolland', 'Wright says the Kestrel is ready', 'Captain Tolland. Tell her the Kestrel\'s new mast is in. She owes me for it, and she knows it.', ['Ready? Good. Tell him he will be paid when she floats.', 'Tell him I will pay on the tide. Which tide is my business.']],
    ['gorm', 'The Hall wants nails', 'Gorm at the Anchor Forge. Tell him the Hall wants two barrels of ship nails by the end of the week.', ['Nails. Always nails. Tell him yes.', 'Two barrels. He always says two and means three. Tell him three.']]],
};
const word = h => () => { const list = WORDS[h].filter(([k]) => NPCS[k]), w = pick(list); if (!w) return null; const [to, topicT, say, back] = w; return { k: 'word' + to, t: 'word', cnt: 1, to, tt: topicT, back, pay: 60, say, log: `Carry a word to ${NPCS[to].name}.` }; };
Object.assign(JOBS, {
  captains: [slay('ghosts', ['ghostcrew'], 4, 140, 'Ghost crews out on the Shoals, scaring off honest smugglers. Four of them back in the water, please.', 'Put four ghost crewmen back in the sea.'),
    slay('merrow', ['merrow'], 3, 120, 'Merrow by the lighthouse rocks, pulling nets. Three of them, and tell their queen we said so.', 'Kill three merrow.'),
    bring('pearls', 'gem_pearl', 2, 130, 'Pearls. Two. I have a buyer in the Vale who does not ask where.'), word('captains'),
    slay('crabs', ['crab', 'bigcrab'], 5, 80, 'Crabs on the beach at the Cove, eating the bait. Five. Yes, it is beneath you. Do it anyway.', 'Kill five crabs.')],
  wrights: [bring('wood', 'm_wood', 6, 70, 'Six lengths of wood. Good wood. Not the stuff that bends when you look at it.'), bring('cloth', 'm_cloth', 3, 75, 'Sailcloth, three bolts. Ours went mouldy. Do not ask how.'),
    bring('iron', 'g_iron', 3, 85, 'Three iron ingots. For fittings. A ship is mostly wood, but the bits that matter are iron.'), word('wrights'),
    slay('slip', ['crab', 'bigcrab'], 4, 70, 'Crabs on the slipway, chewing my keel blocks. Four. Big ones count double. They do not count double.', 'Kill four crabs.')],
});
for (const h of ['captains', 'wrights']) houseTopics(h);
// carrying a word: the person it is for has a line to say back
const wordJob = k => ['captains', 'wrights'].map(h => S.world.work?.[h]?.job).find(j => j && j.t === 'word' && j.to === k && !j.ok);
for (const h of ['captains', 'wrights']) for (const [k, tt] of WORDS[h]) topic(k, tt, () => wordJob(k)?.tt === tt, () => { const j = wordJob(k); j.ok = 1; disp(k, 3); X.toast?.('Delivered. Go and be paid.', 'quest'); return [pick(j.back)]; });
{ const c0 = X.jobCount; X.jobCount = j => j.t === 'word' ? (j.ok ? 1 : 0) : (c0?.(j) || 0); }

// ---------- the fourth rank ----------
for (const h of ['captains', 'wrights']) {
  const H = HOUSES[h], W = () => S.world.work?.[h];
  const owed = () => { const w = W(); if (!w || (S.fac[h] | 0) < 4) return 0; const from = Math.max(w.cut ?? w.rankDay ?? dayOf(), dayOf() - 30); return (dayOf() - from) * 15; };
  topic(H.boss, "The leader's cut", () => owed() > 0, () => [`${owed()} coin since you last asked. Yours. I counted it twice and only kept the counting.`], () => { const n = owed(); W().cut = dayOf(); pay(n); });
}
// ---------- the third rank of the Hall: a faster warship ----------
topic('wright', 'Refit my warship', () => (S.fac.wrights | 0) >= 3 && flag('warship') && !flag('shipRefit'), ['A refit. New canvas, a cleaner hull, the guns moved aft a foot so she sits right. She will be a knot faster, and turn like she means it.', 'Four hundred coin, and she is done by morning. Hall rate.'], null,
  () => [{ t: 'Pay 400', then: () => { if (S.gold < 400) return { lines: ['Four hundred. Hall rate, not charity rate.'] }; S.gold -= 400; X.sfx?.('coin'); setFlag('shipRefit'); fast(); R.journal(`Master Wright refitted ${S.world.shipName || 'my warship'}. She is faster now.`); return { lines: ['Done by morning. Do not scrape her on the Shoals; I will hear about it.'] }; } }, { t: 'Not now.', then: () => null }]);
function fast() { const sb = X.fleetTest?.SB?.(); if (sb && flag('shipRefit')) sb.speed = 2.1; }
{ const t0 = X.questTick; let tF = 0; X.questTick = dt => { t0?.(dt); if ((tF -= dt) > 0) return; tF = 3; if (S.world && G.player) fast(); }; }
X.saltGuildTest = { WORDS, wordJob, fast };
