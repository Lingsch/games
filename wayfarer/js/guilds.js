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
    no: ['You would be caught. I am not saying it to be unkind. I would have to go and see your mother. Come back when you can cross a room and nobody looks up. I would want fifteen, in Sneak, or in locks, or in fingers.'],
    up: ['We will call you a Pocket. It is where everybody begins. You carry things, and you do not ask, and you eat here if you want to.', 'You are a Cutpurse now. I will buy from you at the price that I give my own people. Do not take anything from anybody who is thinner than you are.', 'Night-Key. This opens Odd\'s gate. I have not told him that I am giving it to you. He likes to be the one who opens it. If he is there, then let him.', LEAD('Keeper', 'They are all yours. I will go on standing here, because I do not know where else I would stand. There is a share of everything for you, and you have to settle it when they quarrel.')],
    gifts: { 2: ['lockpick', 'lockpick', 'lockpick', 'p_unseen'], 3: ['k_cellar', 'sb_lock'], 4: ['sb_sneak', 'gem_star'] },
    done: ['That was good. Did anybody see you? Did anybody cry? Good. Here.', 'I will take that. This is yours. Go and sit by the fire for a bit, your hands are shaking.', 'That was lovely work. I used to be able to do that. Tell me how you got in. No, eat something first.'] },
  quiet: { n: 'the Quiet Book', boss: 'sable', ask: 'Is there a name in the book?', ranks: ['Unwritten', 'Pen', 'Ink', 'Keeper'], ok: () => !!flag('quietMet'),
    up: ['You are Unwritten. It only means that nobody knows about you yet. You can still walk away from this. I say that to everybody, once.', 'I am going to call you a Pen. You will find that you remember all of them. I do not know if anybody told you that.', 'Ink. They stop talking when you come down the tunnel. I am sorry about that. It happened to me, as well. You get to miss it.', LEAD('Keeper', 'I would like you to have the book. You will have to be the one who decides. I was careful. I have gone back over all of it, many times, and I think that I was right about nearly all of them.')],
    gifts: { 2: ['p_poison', 'p_poison', 'p_unseen'], 3: ['w_dagger_silver', 'c_hood_grey'], 4: ['sb_sneak', 'p_unseen', 'p_unseen'] },
    done: ['It is written, then. Did he say anything? You need not tell me. Here.', 'I did not hear anything, and I was listening. Here is what I owe you.', 'I have drawn a line through it. This is your share. I am going to sit here for a while. You can stay, if you like.'] },
  circle: { n: "Harron's Circle", boss: 'corwin', ask: 'Has the Circle any work?', ranks: ['Apprentice', 'Adept', 'Magister', 'Archmage'], ok: () => magic() >= 20,
    no: ['You must have some magic first, and after that there is the Circle. I would want twenty, in any of the schools. I do not mind which. It is only so that when a thing goes wrong, there will be two of us who know that it has.'],
    up: ['You may be an Apprentice. You can read anything on those shelves. If one of them is warm, then put it back, and come and tell me.', 'I think that we may say Adept. You may tell me now, when you think that I am wrong. I would be glad of it. Nobody has, for about thirty years.', 'You are a Magister. I noticed this morning that I had asked you a question, and I had wanted to know the answer.', LEAD('Archmage', 'I am getting old. I went upstairs for something yesterday, and I was there for an hour. I would like you to have the tower. I will not be any trouble. I would only like to keep the chair by the window.')],
    gifts: { 2: ['p_mana', 'p_mana', 'r_star'], 3: ['c_robe_blue', 'c_hat_wizard', 'sb_elem'], 4: ['w_staff_oak', 'gem_star', 'r_star'] },
    done: ['That is adequate. I had a master who said that to me once. I was so happy that I walked into a door. Here.', 'That is good. Now sit down, and put your hands flat on the table, and leave them there. You are holding them as if they were still full.', 'That is quite right. I had written down four things to say to you about it, and I do not need any of them.'] },
  company: { n: 'the Iron Company', boss: 'rook', ask: 'Does the Company need a sword?', ranks: ['Hireling', 'Blade', 'Sergeant-at-Arms', 'Captain'], ok: () => (S.lvl || 1) >= 3,
    no: ['I would like to have you. But I have seen what happens to people who come to me too soon. I have to go through their pockets, to find out where to send the letter. Come back at the third level.'],
    up: ['You are a Hireling, then. You are paid by the job, and you eat with us. If I tell you to run then you must run. I will not think any less of you.', 'You can call yourself a Blade. They stand up now, when you come in. They did not do that for me until my second winter.', 'I am making you Sergeant-at-Arms. They are going to look at your face, when it goes badly, to see how badly it is going. You will have to do something about your face.', LEAD('Captain', 'I would like to sit down. There is a chair by that fire, and I have had my eye on it for some time. The Company is yours. You must not sell it to Gharro. He will ask you very nicely.')],
    gifts: { 2: ['p_heal2', 'p_stam', 'k_whet'], 3: ['a_helm_steel', 'sh_kite'], 4: ['a_cuirass_steel', 'w_sword_silver'] },
    done: ['It is done, and everybody has come back with everything that they went with. Here.', 'That was good work. We always pay on the same day. My first captain did not, and I have never forgotten what it was like.', 'I would like to hear about that. Not now. Come to the Cat tonight, and tell me, and I will pay for whatever you are drinking.'] },
});

// ---------- what there is to do ----------
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} ${ITEMS[item].name.toLowerCase()}.` });
const stolenVal = () => S.inv.reduce((t, e) => t + (e.s > 0 ? Math.min(e.s, e.n) * (ITEMS[e.id]?.val || 0) : 0), 0);
const HOUSE_KEYS = ['houseB', 'houseB2', 'houseC', 'houseE', 'houseF', 'wenlock', 'cotA', 'cotB', 'cotC'];
const lift = () => { const ks = HOUSE_KEYS.filter(k => BUILDINGS[k] && NPCS[BUILDINGS[k].owner]), k = pick(ks); if (!k) return null; const b = BUILDINGS[k];
  return { k: 'lift', t: 'lift', cnt: 1, cell: 'in_' + k, n: 30, got: 0, pay: 80, say: `It is ${b.name}. Go in, and take about thirty coin's worth, and come out again. Leave them what they need for the winter. If somebody sees you, then you have never met me.`, log: `Take 30 coin's worth from ${b.name}, and let nobody see me.` }; };
const fence = () => ({ k: 'fence', t: 'fence', cnt: 1, n: 120, pay: 60, say: 'Bring me a hundred and twenty coin\'s worth of things. I do not mind what they are. I would sooner not hear about it, if any of it was somebody\'s mother\'s.', log: 'Bring Mags 120 coin\'s worth of stolen goods.' });
export const MARKS = [
  { n: 'Garrick Fell', who: 'he sells names to the Choir, and most of them are children', at: 0, place: 'the east post stop' },
  { n: 'Ossy Rendle', who: 'he drowned his brother for the farm and wept at the funeral', at: 2, place: 'the west post stop' },
  { n: 'Hollis Crane', who: 'a courier for the Gilded Hand, who has found out something, and has begun to say so', at: 1, place: 'the south post stop' },
  { n: 'Wenna Scathe', who: 'she puts things into wells, for anybody who will pay her', at: 3, place: 'the north fields' },
];
const SPOTS = [...POSTSTOPS.map(([x, z]) => ({ x, z })), { x: 60, z: 200 }];
const mark = () => { const i = Math.floor(Math.random() * MARKS.length), m = MARKS[i], q = SPOTS[m.at] || SPOTS[0];
  return { k: 'mark' + i, t: 'mark', cnt: 1, mi: i, x: q.x, z: q.z, n: 1, got: 0, pay: 150, say: `It is ${m.n}. ${m.who[0].toUpperCase() + m.who.slice(1)}. You will find them near ${m.place}. I have read it through four times. If nobody sees you, then it is half as much again.`, log: `Find ${m.n}, near ${m.place}, and kill them.` }; };
const ench = () => ({ k: 'ench', t: 'ench', cnt: 1, n: 1, pay: 150, say: 'I would like you to enchant something. It does not matter what. Bring it here, and we will look at it together. I shall probably have a good deal to say. You must not mind that. It is how I enjoy myself.', log: 'Bring Harron something that I have enchanted.' });
Object.assign(JOBS, {
  cellar: [fence, lift],
  quiet: [mark],
  circle: [bring('ash', 'i_wispash', 2, 90, 'I need two pinches of wraith ash. It is for ink. I am writing something down that I do not want to be read until after I am dead.'), bring('ecto', 'i_ectoplasm', 2, 80, 'I need two jars of cold air. There is a lot of it at the old mill. There is a great deal in the Ossuary, too, but please do not go there on my account.'), ench,
    slay('made', ['firespirit', 'golem', 'wraith'], 2, 110, 'There are things walking about which were made by magic, and ought to have stopped by now. I would like you to unmake two of them. They are very tired.', 'Unmake two things that were made by magic (fire spirits, golems, wraiths).')],
  company: [slay('bear', ['bear'], 1, 120, 'There is a cave bear, and it has moved in at somebody\'s farm. It is in the barn. The people are in the loft over it. They have been there since Tuesday.', 'Kill a cave bear.'), slay('spiders', ['spider', 'bigspider'], 4, 90, 'There are four spiders in a cellar. The woman went down for some potatoes. She is all right. She would like somebody to go down there and get her basket.', 'Kill four spiders.'),
    slay('boar', ['boar', 'bristle'], 3, 70, 'There are three boars in the barley. If the farmer loses that then he loses the farm. He says that you may keep the boars.', 'Kill three boars.'), slay('raid', ['bandit', 'banditbow'], 3, 120, 'There are three Gilt raiders on the east road. They stopped a cart yesterday. It was a man with his mother in it, going to the doctor.', 'Kill three Gilt raiders.'),
    bring('pelt', 'm_bearpelt', 1, 100, 'I would like a bear pelt. It is for my chair. I sit in it at night, and I feel the cold now. I have not told the lads why I want it.')],
});
const enchanted = () => S.inv.find(e => e.id.includes('~') && !R.isEquipped(e.id));
X.jobCount = j => j.t === 'fence' ? Math.min(stolenVal(), j.n) : j.t === 'lift' ? Math.min(j.got || 0, j.n) : j.t === 'mark' ? (j.got ? 1 : 0) : j.t === 'ench' ? (enchanted() ? 1 : 0) : 0;
X.jobFinish = j => {
  if (j.t === 'fence') { for (const e of S.inv.slice()) if (e.s > 0) { const k = Math.min(e.s, e.n); e.s = 0; R.removeItem(e.id, k); } }
  if (j.t === 'ench') { const e = enchanted(); if (e) R.removeItem(e.id, 1); }
  if (j.t === 'mark' && j.quiet) pay(Math.round(j.pay * .5));
  if (j.t === 'mark') { const e = G.ents.find(q => q.markOf === j.k); if (e && !e.dead) Gm.removeEnt(e); }
};
{ const u0 = X.unseen; X.unseen = (type, val) => { const j = S.world.work?.cellar?.job; if (type === 'theft' && j?.t === 'lift' && G.cell?.id === j.cell) { j.got = (j.got || 0) + (val || 0); if (j.got >= j.n && !j.told) { j.told = 1; X.toast?.('That is done. I should go back to Mags.', 'quest'); } } return u0?.(type, val); }; }

// marks: whoever it is turns up when you get near the place, and stays till it is done
const quietJob = () => S.world.work?.quiet?.job;
on('kill', (e, byMe) => { const j = quietJob(); if (!byMe || !j || j.t !== 'mark' || e.markOf !== j.k || j.got) return; j.got = 1; const p = G.player;
  j.quiet = !G.ents.some(q => q.t === 'npc' && !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 22); X.toast?.(`That is done${j.quiet ? ', and nobody saw me' : ''}. I should go back to Sable.`, 'quest'); });
let tM = 0;
function tick(dt) {
  if ((tM -= dt) > 0 || !S.world || !G.player) return; tM = 1; const j = quietJob(), p = G.player; if (!j || j.t !== 'mark' || j.got || G.cell?.id !== 'vale') return;
  if (Math.hypot(p.x - j.x, p.z - j.z) > 80 || G.ents.some(q => q.markOf === j.k && !q.dead && !q.gone)) return;
  const q = Gm.safeSpot(j.x + 6, j.z + 4), m = Gm.spawnMob('mark', q.x, q.z, {}), M = MARKS[j.mi]; m.name = M.n; m.markOf = j.k; m.home = { x: q.x, z: q.z, r: 5 };
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };

// ---------- how Sable finds you ----------
topic('mags', 'Did somebody ask after me?', () => !flag('quietMet') && ((S.stats.murders || 0) > 0 || (X.repTest?.infamy?.() || 0) >= 30), ['There was a woman. She was in the old tunnel, under that hatch in the grass. She asked for you, and she had your name right. She was very quiet about it. I have been in this trade for nineteen years, and I moved my chair, so that I had the wall behind me.', 'Her name is Sable. If you go, then go by yourself, and do not run. If you would sooner not go, then I will tell her that I never saw you.'],
  () => { setFlag('quietMet'); R.journal('There is somebody called Sable, who wants to meet me. She is in the old tunnel, under the Smugglers\' Cellars. You go down by the hatch in the grass, outside the west wall.'); });
topic('sable', 'You asked for me?', () => !flag('sableTold'), ['I am Sable. I keep a book. People come down here, and they give me a name, and they tell me why. If I write it down, then somebody goes to see to it.', 'It is not just anybody. I ask. I go and look. I turn away nine out of ten. I used to think that this made it all right. I do not know what I think now. But I go on asking.'], () => setFlag('sableTold'));

// ---------- the fourth rank: running the place ----------
for (const h of ['cellar', 'quiet', 'circle', 'company']) {
  houseTopics(h); const H = HOUSES[h], W = () => S.world.work[h];
  const owed = () => { const w = W(); if (!w || (S.fac[h] | 0) < 4) return 0; const from = Math.max(w.cut ?? w.rankDay ?? dayOf(), dayOf() - 30); return (dayOf() - from) * 15; };
  topic(H.boss, "The leader's cut", () => owed() > 0, () => [`There are ${owed()} coin for you, since the last time. It is yours. I only looked after it.`], () => { const n = owed(); W().cut = dayOf(); pay(n); });
}
X.guildTest = { MARKS, stolenVal, lift, fence, mark };
