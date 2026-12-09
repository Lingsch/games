// Wayfarer: four guilds, on top of the standing work in work.js (one job at a time, paid when done, rank after one,
// three, six and ten jobs; the fourth rank leads the guild and draws a leader's cut, fifteen coin a day).
//   The Cellar Ring (Mags, in the Smugglers' Cellars): fence stolen goods, lift from a named house unseen.
//     Wants 15 in sneak, locks or fingers.
//   The Quiet Book (Sable, in the tunnel under the hatch in the grass): names, and people who answer to them. Sable finds
//     you once you have killed someone or people fear you; Mags passes the word. Quiet work pays half again.
//   Harron's Circle (at the tower): arcane errands, enchanting, putting down things made of magic. Wants 20 in any magic.
//   The Iron Company (Captain Rook, at the Wrong Cat): beasts, raiders, pelts. Wants level 3.
import { G, S, X, on, dayOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { BUILDINGS, POSTSTOPS } from './places.js';
import { Q } from './quests.js';
import { HOUSES, JOBS, houseTopics } from './work.js';

const { topic, flag, setFlag, pay } = Q;
const magic = () => Math.max(...['blast', 'touch', 'shaping', 'druid', 'necro', 'lamp', 'illusion', 'binding'].map(k => R.sk(k)));
const LEAD = (n, x) => `${n}. ${x}`;
Object.assign(HOUSES, {
  cellar: { n: 'the Cellar Ring', boss: 'mags', ask: 'Any work for clever hands?', ranks: ['Pocket', 'Cutpurse', 'Night-Key', 'Keeper'], ok: () => R.sk('sneak') >= 15 || R.sk('lock') >= 15 || R.sk('pick') >= 15,
    no: ['Come back when you can cross a room without the room knowing. Sneak, locks or fingers: fifteen in any of them.'],
    up: ['A Pocket. Everybody starts as somewhere to put things.', "Cutpurse. I will buy from you like I buy from family, which is to say slightly less badly.", 'Night-Key. That opens Odd\'s gate now. Do not let him see you use it; it upsets him.', LEAD('Keeper', 'They are yours. I will keep the counter. You keep the rest, and a cut of everything that goes through.')],
    gifts: { 2: ['lockpick', 'lockpick', 'lockpick', 'p_unseen'], 3: ['k_cellar', 'sb_lock'], 4: ['sb_sneak', 'gem_star'] },
    done: ['Good. Nobody screamed. I like it when nobody screams.', 'Clean hands, full bag. Here.', 'Lovely. Do not tell me how. Tell me how later.'] },
  quiet: { n: 'the Quiet Book', boss: 'sable', ask: 'Is there a name in the book?', ranks: ['Unwritten', 'Pen', 'Ink', 'Keeper'], ok: () => !!flag('quietMet'),
    up: ['Unwritten. You are nobody. That is the point.', 'Pen. You write the endings now. Neatly, please.', 'Ink. People say your name in this tunnel and then stop talking.', LEAD('Keeper', 'The book is yours. Choose carefully. I always did, mostly.')],
    gifts: { 2: ['p_poison', 'p_poison', 'p_unseen'], 3: ['w_dagger_silver', 'c_hood_grey'], 4: ['sb_sneak', 'p_unseen', 'p_unseen'] },
    done: ['It is written. Here.', 'Quiet. I could hardly hear it from here.', 'Another line ruled through. Here is your share.'] },
  circle: { n: "Harron's Circle", boss: 'corwin', ask: 'Has the Circle any work?', ranks: ['Apprentice', 'Adept', 'Magister', 'Archmage'], ok: () => magic() >= 20,
    no: ['Magic first, then the Circle. Twenty in anything, and do not tell me lamp-lighting counts. It does count. Do not tell me.'],
    up: ['Apprentice. You may touch the books. Gently.', 'Adept. You may disagree with me. Out loud, even.', 'Magister. I have stopped explaining things to you. That is a compliment.', LEAD('Archmage', 'I am old, the socks are going, and the tower likes you. It is yours, in all the ways that matter.')],
    gifts: { 2: ['p_mana', 'p_mana', 'r_star'], 3: ['c_robe_blue', 'c_hat_wizard', 'sb_elem'], 4: ['w_staff_oak', 'gem_star', 'r_star'] },
    done: ['Adequate. That is high praise. Here.', 'Good. Now go and rest your hands; you are holding them wrong.', 'Correct. I did not expect correct.'] },
  company: { n: 'the Iron Company', boss: 'rook', ask: 'Does the Company need a sword?', ranks: ['Hireling', 'Blade', 'Sergeant-at-Arms', 'Captain'], ok: () => (S.lvl || 1) >= 3,
    no: ['Come back when more things have tried to kill you and failed. Third level, if anybody counted.'],
    up: ['Hireling. You get paid. Do not get killed; it is bad for business.', 'Blade. The lads stand up when you come in. Some of them.', 'Sergeant-at-Arms. You may now shout at people. I recommend it.', LEAD('Captain', 'I am retiring to a chair by that fire. The Company is yours. Do not sell it to Gharro.')],
    gifts: { 2: ['p_heal2', 'p_stam', 'k_whet'], 3: ['a_helm_steel', 'sh_kite'], 4: ['a_cuirass_steel', 'w_sword_silver'] },
    done: ['Done and nobody lost a hand. Here.', 'Good work. The Company pays on the nail.', 'That is a tale for the Cat. Here, drink some of this on me.'] },
});

// ---------- what there is to do ----------
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} ${ITEMS[item].name.toLowerCase()}.` });
const stolenVal = () => S.inv.reduce((t, e) => t + (e.s > 0 ? Math.min(e.s, e.n) * (ITEMS[e.id]?.val || 0) : 0), 0);
const HOUSE_KEYS = ['houseB', 'houseB2', 'houseC', 'houseE', 'houseF', 'wenlock', 'cotA', 'cotB', 'cotC'];
const lift = () => { const ks = HOUSE_KEYS.filter(k => BUILDINGS[k] && NPCS[BUILDINGS[k].owner]), k = pick(ks); if (!k) return null; const b = BUILDINGS[k];
  return { k: 'lift', t: 'lift', cnt: 1, cell: 'in_' + k, n: 30, got: 0, pay: 80, say: `${b.name}. Get in, take thirty coin's worth, get out. If anyone sees you, you have never heard of me.`, log: `Take 30 coin's worth from ${b.name}, unseen.` }; };
const fence = () => ({ k: 'fence', t: 'fence', cnt: 1, n: 120, pay: 60, say: "Bring me a hundred and twenty coin's worth of things that are not yours. I am not fussy what. I am fussy that they are not yours.", log: "Bring Mags 120 coin's worth of stolen goods." });
export const MARKS = [
  { n: 'Garrick Fell', who: 'he sells names to the Choir, children\'s mostly', at: 0, place: 'the east post stop' },
  { n: 'Ossy Rendle', who: 'he drowned his brother for the farm and wept at the funeral', at: 2, place: 'the west post stop' },
  { n: 'Hollis Crane', who: 'a Gilded courier who knows a little too much, and says so', at: 1, place: 'the south post stop' },
  { n: 'Wenna Scathe', who: 'she poisons wells, for whoever pays', at: 3, place: 'the north fields' },
];
const SPOTS = [...POSTSTOPS.map(([x, z]) => ({ x, z })), { x: 60, z: 200 }];
const mark = () => { const i = Math.floor(Math.random() * MARKS.length), m = MARKS[i], q = SPOTS[m.at] || SPOTS[0];
  return { k: 'mark' + i, t: 'mark', cnt: 1, mi: i, x: q.x, z: q.z, n: 1, got: 0, pay: 150, say: `${m.n}. ${m.who[0].toUpperCase() + m.who.slice(1)}. Near ${m.place}. Quietly, and there is half as much again.`, log: `Find ${m.n}, near ${m.place}, and end them.` }; };
const ench = () => ({ k: 'ench', t: 'ench', cnt: 1, n: 1, pay: 150, say: 'Enchant something. Anything. Bring it here and I will tell you everything you did wrong.', log: 'Bring Harron something you enchanted.' });
Object.assign(JOBS, {
  cellar: [fence, lift],
  quiet: [mark],
  circle: [bring('ash', 'i_wispash', 2, 90, 'Wraith ash, two pinches. For ink. Do not ask what I write with it.'), bring('ecto', 'i_ectoplasm', 2, 80, 'Cold air, two jars. The mill has plenty. So does the Ossuary, which I do not recommend.'), ench,
    slay('made', ['firespirit', 'golem', 'wraith'], 2, 110, 'Things made of magic that should have stopped. Two of them, unmade.', 'Unmake two things made of magic (fire spirits, golems, wraiths).')],
  company: [slay('bear', ['bear'], 1, 120, 'A cave bear has taken a liking to a farm. Change its mind.', 'Kill a cave bear.'), slay('spiders', ['spider', 'bigspider'], 4, 90, 'Spiders in somebody\'s cellar. Four. The client does not want to know how big.', 'Kill four spiders.'),
    slay('boar', ['boar', 'bristle'], 3, 70, 'Boars in the barley. Three. The farmer wants the barley; you can keep the boar.', 'Kill three boars.'), slay('raid', ['bandit', 'banditbow'], 3, 120, 'Gilt raiders, three, on the east road. The Company does not like competition.', 'Kill three Gilt raiders.'),
    bring('pelt', 'm_bearpelt', 1, 100, 'A bear pelt. For the captain\'s chair. The captain is me.')],
});
const enchanted = () => S.inv.find(e => e.id.includes('~') && !R.isEquipped(e.id));
X.jobCount = j => j.t === 'fence' ? Math.min(stolenVal(), j.n) : j.t === 'lift' ? Math.min(j.got || 0, j.n) : j.t === 'mark' ? (j.got ? 1 : 0) : j.t === 'ench' ? (enchanted() ? 1 : 0) : 0;
X.jobFinish = j => {
  if (j.t === 'fence') { for (const e of S.inv.slice()) if (e.s > 0) { const k = Math.min(e.s, e.n); e.s = 0; R.removeItem(e.id, k); } }
  if (j.t === 'ench') { const e = enchanted(); if (e) R.removeItem(e.id, 1); }
  if (j.t === 'mark' && j.quiet) pay(Math.round(j.pay * .5));
  if (j.t === 'mark') { const e = G.ents.find(q => q.markOf === j.k); if (e && !e.dead) Gm.removeEnt(e); }
};
{ const u0 = X.unseen; X.unseen = (type, val) => { const j = S.world.work?.cellar?.job; if (type === 'theft' && j?.t === 'lift' && G.cell?.id === j.cell) { j.got = (j.got || 0) + (val || 0); if (j.got >= j.n && !j.told) { j.told = 1; X.toast?.('Work done. Back to Mags.', 'quest'); } } return u0?.(type, val); }; }

// marks: whoever it is turns up when you get near the place, and stays till it is done
const quietJob = () => S.world.work?.quiet?.job;
on('kill', (e, byMe) => { const j = quietJob(); if (!byMe || !j || j.t !== 'mark' || e.markOf !== j.k || j.got) return; j.got = 1; const p = G.player;
  j.quiet = !G.ents.some(q => q.t === 'npc' && !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 22); X.toast?.(`Work done${j.quiet ? ', and quietly' : ''}. Back to Sable.`, 'quest'); });
let tM = 0;
function tick(dt) {
  if ((tM -= dt) > 0 || !S.world || !G.player) return; tM = 1; const j = quietJob(), p = G.player; if (!j || j.t !== 'mark' || j.got || G.cell?.id !== 'vale') return;
  if (Math.hypot(p.x - j.x, p.z - j.z) > 80 || G.ents.some(q => q.markOf === j.k && !q.dead && !q.gone)) return;
  const q = Gm.safeSpot(j.x + 6, j.z + 4), m = Gm.spawnMob('mark', q.x, q.z, {}), M = MARKS[j.mi]; m.name = M.n; m.markOf = j.k; m.home = { x: q.x, z: q.z, r: 5 };
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };

// ---------- how Sable finds you ----------
topic('mags', 'Somebody asked after me?', () => !flag('quietMet') && ((S.stats.murders || 0) > 0 || (X.repTest?.infamy?.() || 0) >= 30), ['A woman. In the old tunnel, under the hatch in the grass. She asked for you by name, and I did not like how she said it.', 'Her name is Sable. If you go, go quiet. If you do not go, also go quiet.'],
  () => { setFlag('quietMet'); R.journal('Someone called Sable wants to meet me in the old tunnel under the Smugglers\' Cellars. The hatch in the grass, outside the west wall.'); });
topic('sable', 'Who are you?', () => !flag('sableTold'), ['Sable. I keep a book. People pay to have names written in it, and then somebody closes the matter.', 'Not anybody. People who earned it. I read every page before I write. You will want to believe that. You may.'], () => setFlag('sableTold'));

// ---------- the fourth rank: running the place ----------
for (const h of ['cellar', 'quiet', 'circle', 'company']) {
  houseTopics(h); const H = HOUSES[h], W = () => S.world.work[h];
  const owed = () => { const w = W(); if (!w || (S.fac[h] | 0) < 4) return 0; const from = Math.max(w.cut ?? w.rankDay ?? dayOf(), dayOf() - 30); return (dayOf() - from) * 15; };
  topic(H.boss, "The leader's cut", () => owed() > 0, () => [`${owed()} coin since you last asked. It is yours. It always was, technically.`], () => { const n = owed(); W().cut = dayOf(); pay(n); });
}
X.guildTest = { MARKS, stolenVal, lift, fence, mark };
