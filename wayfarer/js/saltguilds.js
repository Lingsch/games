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
    no: ['You want to work here? I would like to have you. But I have written to too many mothers this year. Go and find something that bites, and come back to me when it has not killed you. Sixth level would do.'],
    up: ['Deckhand, then. You scrub, and you haul, and you will be paid the same day. That hat on the hook is nobody\'s. We leave it there.', 'I am making you Bosun. They will do what you tell them now. You must be sure that it is what you want, before you say it.', 'First Mate. If I should not come back, then all of this is yours to look after. I have told them. They did not cheer, and that is how I know that they took it seriously.', 'I would like you to be Captain of the Cove. I am going to sit on the beach. I have wanted to do it for eleven years. It is fifteen a day, and you will have to know all of their birthdays.'],
    gifts: { 2: ['p_heal2', 'p_heal2', 'x_spyglass'], 3: ['w_sword_silver', 'sh_kite'], 4: ['gem_star', 'a_cuirass_steel'] },
    done: ['That was well done. Here is your share. Get something to eat before you do anything else.', 'And everybody came back? Then it was a good day. Here.', 'I heard about it already. They are telling it all along the beach. You were a good deal taller. Here is what I owe you.'] },
  wrights: { n: "the Shipwrights' Hall", boss: 'wright', ask: 'Does the Hall need anything?', ranks: ['Hand', 'Joiner', 'Master Joiner', 'Master of the Hall'], ok: () => true,
    up: ['You can be a Hand. You carry things, and you hold the other end. Look where you put your fingers. I have made eleven wooden ones.', 'I think that you could be a Joiner. That is my father\'s saw. You may look after it for me. Keep it dry.', 'You are a Master Joiner. If you have a ship of your own, then bring her in here, and I will go over her. I would like to do it. She would be faster, when I had finished.', 'I should like you to have the Hall. My knees have gone. I can hear when somebody is planing with the grain, so I will sit out there, on the bench, and you will only have to look at my face.'],
    gifts: { 2: ['k_whet', 'k_whet', 'p_stam'], 3: ['a_helm_steel', 'm_cloth', 'm_cloth'], 4: ['gem_star', 'w_sword_silver'] },
    done: ['This is good wood. There is somebody going to be glad of that, one night, when they are lying in their bunk listening to it. Here.', 'Yes. That will do very well. Here is your money.', 'That is neat work. I did not have to do any of it again. Here is your pay. There is hot water in the back, for the tar.'] },
});

// ---------- the work ----------
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} ${ITEMS[item].name.toLowerCase()}.` });
// a word, carried by mouth: no letter, no parcel, nothing to find on you
const WORDS = {
  captains: [['tamsin', 'The tide is high tonight', 'Would you go to Tamsin, at the chandlery, and say to her, "The tide is high tonight"? You need not know what it means. It is better.', ['High tide. Is it? Right. You had better tell Bess that the back door will be open. And tell her to be careful.', 'Tonight? I had thought that it was next week. All right. I will leave the lamp out. You go home, and you did not come here.']],
    ['brina', 'Redd says that the casks are dry', 'Go to Brina, at the Salt Cellar, and tell her that the casks are dry. That is all that you need to say.', ['The casks are dry. Oh, are they? Then there are more people coming than she thought. Tell her Thursday, and tell her that I will have some soup on.', 'I see. Tell her that the cellar door has started to stick. She will know what I mean by it. I do hope that she will.']],
    ['ness', 'A message from the Cove', 'It is for Ness Tarry. Tell her that we have got some fish, for Gullsend. There is nothing to pay. She is not to ask where it is from, and she is not to thank anybody.', ['There is nothing to pay? From Bess Redd? I had a line on my list, for tonight, and I had only written "supper?" on it. ...Tell her thank you. I know that I am not to. Tell her.', 'The Admiral would hang her for this. She knows that, does she not? Tell her that we will take it. Tell her that there were four of the children who had not had anything since yesterday.']]],
  wrights: [['tolland', 'Wright says that the Kestrel is ready', 'It is for Captain Tolland. The new mast is in, and the Kestrel is ready. She has not finished paying me for it. You need not say that part. She will say it herself.', ['She is ready? Is she straight? Tell him that I will come down now. Tell him that he will be paid. No, he knows that. Just tell him that I am coming.', 'Tell him that I will pay him on the tide. I do not know which one. I have never not paid him, he knows that, but I would like him to hear me say it.']],
    ['gorm', 'The Hall wants nails', 'Go to Gorm, at the Anchor Forge, and tell him that we need two barrels of ship nails, by the end of the week.', ['He wants nails. Everybody wants a sword from me, and then it is the nails that hold them up. Tell him yes. I like making them.', 'Two barrels. He always says two, and then he comes round himself, and he stands there, and it is three. Tell him that I am making three.']]],
};
const word = h => () => { const list = WORDS[h].filter(([k]) => NPCS[k]), w = pick(list); if (!w) return null; const [to, topicT, say, back] = w; return { k: 'word' + to, t: 'word', cnt: 1, to, tt: topicT, back, pay: 60, say, log: `I am to take a message to ${NPCS[to].name}.` }; };
Object.assign(JOBS, {
  captains: [slay('ghosts', ['ghostcrew'], 4, 140, 'There are ghost crews, out on the Shoals. We had a boat go through there last night, with people in it. If there were four less of them, then I would sleep.', 'Put four of the ghost crew back into the sea.'),
    slay('merrow', ['merrow'], 3, 120, 'There are merrow by the lighthouse rocks, and they have been pulling the nets under. There was a man holding on to one of them. I want three of them gone.', 'Kill three merrow.'),
    bring('pearls', 'gem_pearl', 2, 130, 'I need two pearls. There is somebody in the Vale who will give me a good price, and I have got forty people to feed until the spring.'), word('captains'),
    slay('crabs', ['crab', 'bigcrab'], 5, 80, 'There are crabs on the beach, at the Cove, and they are eating the bait. It would be five of them. I know that it is not much of a job. It matters to whoever has to dig the worms.', 'Kill five crabs.')],
  wrights: [bring('wood', 'm_wood', 6, 70, 'I need six lengths of wood. Would you look along it for me first, with one eye shut? If it bends then somebody is going to be out in it.'), bring('cloth', 'm_cloth', 3, 75, 'I need three bolts of sailcloth. Ours got wet, and nobody told me. They were afraid to. I have been thinking about that.'),
    bring('iron', 'g_iron', 3, 85, 'I need three iron ingots, for the fittings. A ship is nearly all wood, but it is the iron that you are thinking about at three in the morning.'), word('wrights'),
    slay('slip', ['crab', 'bigcrab'], 4, 70, 'There are crabs on the slipway. They have been at my keel blocks. There are four of them. That keel has to sit there until the summer, and I would like it to be there when I come in.', 'Kill four crabs.')],
});
for (const h of ['captains', 'wrights']) houseTopics(h);
// carrying a word: the person it is for has a line to say back
const wordJob = k => ['captains', 'wrights'].map(h => S.world.work?.[h]?.job).find(j => j && j.t === 'word' && j.to === k && !j.ok);
for (const h of ['captains', 'wrights']) for (const [k, tt] of WORDS[h]) topic(k, tt, () => wordJob(k)?.tt === tt, () => { const j = wordJob(k); j.ok = 1; disp(k, 3); X.toast?.('I have delivered it. I should go back, and be paid.', 'quest'); return [pick(j.back)]; });
{ const c0 = X.jobCount; X.jobCount = j => j.t === 'word' ? (j.ok ? 1 : 0) : (c0?.(j) || 0); }

// ---------- the fourth rank ----------
for (const h of ['captains', 'wrights']) {
  const H = HOUSES[h], W = () => S.world.work?.[h];
  const owed = () => { const w = W(); if (!w || (S.fac[h] | 0) < 4) return 0; const from = Math.max(w.cut ?? w.rankDay ?? dayOf(), dayOf() - 30); return (dayOf() - from) * 15; };
  topic(H.boss, "The leader's cut", () => owed() > 0, () => [`There are ${owed()} coin for you, since the last time. I have counted it twice.`], () => { const n = owed(); W().cut = dayOf(); pay(n); });
}
// ---------- the third rank of the Hall: a faster warship ----------
topic('wright', 'Refit my warship', () => (S.fac.wrights | 0) >= 3 && flag('warship') && !flag('shipRefit'), ['I can go over her for you. She would have new canvas, and I would have her out of the water and clean her. I would move the guns back by a foot. She has been wanting that since the day that I built her, and I could not think what it was.', 'It would be four hundred coin, and I would have her finished by the morning. That is what it costs me. I am not making anything on it.'], null,
  () => [{ t: 'Pay 400', then: () => { if (S.gold < 400) return { lines: ['It is four hundred. That is only what I have to pay for the canvas and the hands.'] }; S.gold -= 400; X.sfx?.('coin'); setFlag('shipRefit'); fast(); R.journal(`Master Wright went over ${S.world.shipName || 'my warship'}. She is faster now. He stood on the quay until I was out of sight.`); return { lines: ['She will be ready in the morning. Please do not take her on to the Shoals. I would hear it. I do not know how, but I always do.'] }; } }, { t: 'Not now.', then: () => null }]);
function fast() { const sb = X.fleetTest?.SB?.(); if (sb && flag('shipRefit')) sb.speed = 2.1; }
{ const t0 = X.questTick; let tF = 0; X.questTick = dt => { t0?.(dt); if ((tF -= dt) > 0) return; tF = 3; if (S.world && G.player) fast(); }; }
X.saltGuildTest = { WORDS, wordJob, fast };
