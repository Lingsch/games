// Wayfarer: companions. Three can travel with you at once (S.followers); swap whenever you like by parting ways with one.
// Nine so far (the tenth is whoever you marry): three for hire (the two Gilded sellswords, Uln), four who come along once
// they like you enough (Brakka, Bryn, Wick, Quiet Tam), and three with a story of their own first:
//   Moth, a Sallow woman of twenty-four in the Smugglers' Cellars: the Watch took her mother's ring; it is in their evidence chest.
//   Hesk Ironside, by the mill: walked out on the Gilded Hand with pay he had not earned; stand with him when they come.
//   Ysa Marrow, by Granny Wenlow's: her crow, Tuppence, has flown; he likes shiny things, and the Shrine has a brass bowl.
// Each has opinions. What you do while they are with you moves their approval; far enough down and they leave; far
// enough up and they give you something of theirs. They talk on the road, and to each other.
import { G, S, X, on, dayOf, pick, lapsed } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';

const { topic, flag, setFlag, has } = Q;
const F = () => S.followers || (S.followers = S.follower ? [S.follower] : []);
const A = () => S.world.approve || (S.world.approve = {});
const with_ = k => F().includes(k);
// what each of them thinks of what you do: crime type -> change in approval; join: what it takes; gift: what they give at 60
export const COMP = {
  uln: { mor: { murder: -30, necromancy: -20, grave: -10, theft: -3 }, gift: [['arrow_silver', 20]], join: null,
    say: ['It smells better in the Weald. I do not know how you people sleep, with all these chimneys.', 'You walk loudly, but it does not matter. There is nothing here to frighten.', 'When we stop tonight I will show you how to skin a hare. My uncle showed me. He was a hard man, and it is the only thing of his that I kept.', 'It will rain. Look at the crows, they are all going the same way.', 'I dreamed about the old sow last night. She was only standing there.'] },
  gh1: { mor: { murder: -5 }, gift: [['p_heal2', 3]], join: null,
    say: ['I am paid by the day. I do not say it to complain. I say it so that you will know that I am keeping count.', 'This is a bad road. Gharro always sent two of us on this one.', 'I have a daughter in Saltmarrow. I have not told anybody in the Hand about her. I do not know why I told you.', 'If I fall over, then leave the sword, and take my boots. They are good boots.'] },
  brakka: { mor: { murder: -25, livestock: -10, necromancy: -25, grave: -15 }, gift: [['w_spear_bark', 1]], join: n => R.dispOf(n) >= 60,
    joinSay: 'I have watched you hunt. You do not waste anything. I will walk with you for a while. The camp can do without me, and I would like to find out if that is true.',
    say: ['A boar went through here. It was yesterday, and it was a big one, and it was not in a hurry.', 'Your bow arm drops when you are tired. Lean on something. There is no shame in it.', 'Old Tusk taught me to walk. He would stand behind me, and say, "I can hear you." He is still the only one who can.', 'Stop here for a moment. Listen. That is what it sounds like when nobody is afraid.', 'I am not used to walking behind somebody. No, you go first. I am trying it.'] },
  bryn: { mor: { theft: 3, pickpocket: 3, lockpick: 1, murder: -20 }, gift: [['x_dice', 1]], join: n => R.dispOf(n) >= 60,
    joinSay: 'Out of the Cat? With you? Do you know, I have not been past the south gate for four years. I had better leave the dice. No. I had better bring them. I would only lie awake, wondering who had got them.',
    say: ['Would you bet me that there is somebody round that corner? No, do not. I am trying to stop.', 'That was my uncle\'s orchard. He sold it. We need not talk about it.', 'Is it always as far as this, between one place and another? I had thought that they were closer together.', 'That barrel is one of my father\'s. Look at the hoops. You could float to Saltmarrow in that.', 'I slept last night. I slept right through, on the ground, with a stone in my back. I had forgotten that you could.'] },
  wick: { mor: { grave: -30, necromancy: -30, murder: -20 }, gift: [['w_shovel', 1]], join: n => R.dispOf(n) >= 55,
    joinSay: 'You would like me to come? Me? Nobody has asked me to go anywhere since I was at school. I would have to bring the lanterns. All three of them. Would that be all right?',
    say: ['This is good soil. You could go down six feet here, and it would hold. I am sorry. I cannot help seeing it.', 'It is getting dark. I am only mentioning it. I am quite all right.', 'Somebody ought to have buried that horse. It would not take very long, if you wanted to wait.', 'I know a song. My father used to sing it, when he was digging. It is about a girl and a boat. There is nothing sad in it at all.', 'I like this. There are so many living people about. I had got out of the way of it.'] },
  qtam: { mor: { necromancy: -40, murder: -25, ruin: -20 }, gift: [['lantern', 1]], join: n => R.dispOf(n) >= 55,
    joinSay: 'I have filled them all. They will burn for three nights. I have never been away for one. I think that I would like to come with you.',
    say: ['If you do not look straight at the light, then you will see further.', 'There is somebody in the reeds. No, it is a heron. It has been standing there for as long as we have.', 'There was a face in the window of that house, and it did not look away from me. That was kind of it.', 'It will be getting dark on the marsh now. I should be at the ninth one.', 'You do not mind it when I do not talk. I wanted to say that I had noticed.'] },
  moth: { mor: { theft: 4, pickpocket: 5, lockpick: 2, murder: -15, assault: -4 }, gift: [['lockpick', 10]], join: () => flag('mothFriend'),
    joinSay: 'You got it back. You went in there, and you got it back, and you gave it to me. Nobody does that for one of us. I am going to come with you. I hope that you want me to. I had already packed.',
    say: ['The window at the back of that house does not shut. I am not going to do anything about it. I only thought that somebody should tell them.', 'When you have got a sword people look at your hands. They always look at mine.', 'My mother could cross a gravel yard, and you would not hear her. I can do it as far as the pump.', 'I do not like it when it is as open as this. There is nothing to put your back against. How do you stand it?', 'Somebody waved to me, just now. I looked behind me, to see who it was for.'] },
  hesk: { mor: { murder: -15, assault: -5 }, gift: [['sh_kite', 1]], join: () => flag('heskFree'),
    joinSay: 'Then I can stop running. I had not thought about what I would do after that. If you are going somewhere, then I would be glad to walk beside you. I can use a shield. I would like to use it for somebody.',
    say: ['They would hide just there, behind that wall. I always look. I used to be the one who was behind the wall.', 'I looked round again, did I not? It is a habit. There is nobody there.', 'We used to march in step. I still do it. I have to tell my feet to stop.', 'I took three months of Gharro\'s money. I have worked out what it comes to, and I am going to give it to somebody. I have not decided who.', 'It is a nice evening. I have been trying to notice that sort of thing.'] },
  ysa: { mor: { necromancy: -40, murder: -25 }, gift: [['p_mana', 3], ['r_star', 1]], join: () => flag('ysaFriend'),
    joinSay: 'Granny says that I may go. She says that I have to come back with all my fingers, and with something that she has not got. Tuppence has already gone on ahead. He does not ask.',
    say: ['Tuppence, put it down. It is not ours. No, I know that you found it.', 'That is sunwort. You have to leave some, or it does not come back. Granny can tell when I have not.', 'I can nearly do fire. I did it in my sleep, once, and she had to throw a bucket over me.', 'I have never been this far away from her. Do you think that she will remember to eat? She forgets, if nobody puts it in front of her.', 'There is a lot of it, is there not? The world. She did tell me, but I thought that she was making a point.'] },
};
const PAIRS = { 'bryn|moth': [['bryn', 'You have very quick hands. Have you ever thought of cards?'], ['moth', 'I have watched you play. You look so sad when you win. No, thank you.']], 'hesk|gh1': [['gh1', 'They still read your name out, you know. In the mornings. Gharro has never had it taken off.'], ['hesk', 'Do they? Then somebody ought to answer for me. Tell them that I am well.']],
  'qtam|ysa': [['ysa', 'Granny says that you were awake for a hundred years. What did you do?'], ['qtam', 'I looked for somewhere to sit down.']], 'brakka|uln': [['brakka', 'You are holding your bow as they do down here, Uln. You have been away too long.'], ['uln', 'I have been away for exactly as long as you have, Hunt-Second. I count it as well.']],
  'wick|ysa': [['wick', 'Is that bird going to follow us into the graveyard? They do not like it. The people who visit, I mean.'], ['ysa', 'He only wants to sit on something. He is very quiet about it. He took his hat off, once. It was somebody else\'s hat.']], 'moth|qtam': [['moth', 'You are one of us. I did not know that there was anybody who was that old. Does it get easier, when they stare?'], ['qtam', 'No. But you find out that you can go on walking while they do it.']] };
const gone = () => (S.world.compGone || (S.world.compGone = {}));
X.isCompanion = e => !!e && (!!e.follower || F().includes(e.key));

// ---------- joining ----------
X.compOk = n => { const c = COMP[n.id]; return !!c && !!c.join && !gone()[n.id] && c.join(n); };
X.compJoin = n => COMP[n.id]?.joinSay;
for (const k in COMP) topic(k, 'How are we?', () => with_(k), () => { const a = A()[k] || 0; return [a >= 60 ? 'I am glad that I came. I was thinking about it only this morning. I would not have missed it.' : a >= 20 ? 'I think that we do quite well. You are easy to walk with. You do not talk when I am tired.' : a > -20 ? 'I am all right. I do not know you very well yet. I expect that you could say the same about me.' : a > -50 ? 'I have been thinking about some of the things that you do. I have not said anything. I thought that you might notice that I was not saying it.' : 'I have nearly gone home three times. If I see you do that again, then I will.']; });

// ---------- approval ----------
function judge(type, quiet) { for (const k of F()) { const d = COMP[k]?.mor?.[type]; if (!d) continue; const a = A()[k] = Math.max(-100, Math.min(100, (A()[k] || 0) + d * (quiet ? .6 : 1)));
  const e = G.ents.find(q => q.key === k && !q.dead); if (e && d < 0 && Math.random() < .6) Gm.bark(e, pick(['You did not have to do that.', 'I saw that. I wish that I had not.', 'What did you do that for?', 'I do not want to be part of that.']));
  if (e && d > 0 && Math.random() < .5) Gm.bark(e, pick(['That was neatly done.', 'I did not even see your hand move.', 'Good. Now walk, do not run.']));
  if (a <= -60) leave(k, e); else gift(k); } }
function gift(k) { if ((A()[k] || 0) < 60 || A()['gift_' + k] || !COMP[k]) return; A()['gift_' + k] = 1; for (const [id, n] of COMP[k].gift) R.addItem(id, n); X.toast?.(`${NPCS[k].name} gives you something of theirs.`, 'loot'); }
function leave(k, e) { if (e) { Gm.bark(e, "I cannot do this any more. I am going home. Please do not come after me."); Gm.dismiss(e); } else S.followers = F().filter(q => q !== k); gone()[k] = dayOf(); const s = S.npc[k] = S.npc[k] || {}; s.disp = (s.disp || 0) - 20; R.journal(`${NPCS[k].name} left. They had told me why, more than once, and I had not listened.`); }
on('crime', type => judge(type, false));
{ const u0 = X.unseen; X.unseen = (type, val) => { if (type === 'theft' || type === 'murder') judge(type, true); return u0?.(type, val); }; }
// a day on the road together counts for something; a fortnight away lets a grudge go
let lastDay = 0;
function daily() { if (lastDay === dayOf()) return; lastDay = dayOf(); const D = S.world.compDay || 0; if (D >= dayOf()) return; S.world.compDay = dayOf();
  for (const k of F()) { A()[k] = Math.max(A()[k] || 0, Math.min(40, (A()[k] || 0) + 1)); gift(k); }
  for (const k in gone()) if (dayOf() - gone()[k] >= 14) { delete gone()[k]; A()[k] = Math.max(A()[k] || 0, -20); } }

// ---------- talk on the road ----------
let tT = 120, pairsDone = null;
function chatter(dt) {
  if ((tT -= dt) > 0) return; tT = 150 + Math.random() * 110; if (G.threat || G.combatT > 0 || G.menu || !F().length) return;
  const es = F().map(k => G.ents.find(q => q.key === k && !q.dead && q.follower)).filter(e => e && Math.hypot(e.x - G.player.x, e.z - G.player.z) < 14); if (!es.length) return;
  pairsDone = S.world.compPairs || (S.world.compPairs = {});
  if (es.length === 2) { const key = [es[0].key, es[1].key].sort().join('|'), lines = PAIRS[key]; if (lines && !pairsDone[key]) { pairsDone[key] = dayOf(); lines.forEach(([k, l], i) => { const say = () => { const e = es.find(q => q.key === k); if (e && !e.dead) Gm.bark(e, l); }; if (i) setTimeout(say, i * 3200); else say(); }); return; } }
  const e = pick(es), c = COMP[e.key]; if (c) Gm.bark(e, pick(c.say));
}

// ---------- Moth's mother's ring ----------
topic('moth', 'You look like you lost something', () => !flag('mothRing'), ["In the spring the Watch stopped me, and they took a ring off me. It was my mother's. They said that it looked stolen. They asked me how I could prove whose it was, and I could not think of anything.", "It is in the chest at the Watch-house, where they put what they have taken from people. It was the only thing of hers that I had. I cannot go in there and ask. I am Sallow. I have been as far as the step, twice."],
  () => { setFlag('mothRing'); const ev = S.world.cont.evidence || (S.world.cont.evidence = []); if (!ev.some(q => q[0] === 'x_mothring')) ev.push(['x_mothring', 1]); R.journal("Moth's mother's ring is in the evidence chest at the Watch-House."); });
topic('moth', "Your mother's ring", () => has('x_mothring') && !flag('mothFriend'), ['...', 'You have got it. That is it. There is the place where it was mended. ...Would you look the other way for a moment? Thank you. I had thought that I would never have it on again.'], () => { R.removeItem('x_mothring', 1); setFlag('mothFriend'); const s = S.npc.moth = S.npc.moth || {}; s.disp = (s.disp || 0) + 30; R.journal('I gave Moth her mother\'s ring.'); });
// ---------- Hesk stops running ----------
let collectors = []; on('enter', () => { if (lapsed(collectors)) collectors = []; });
topic('hesk', 'Waiting for someone?', () => !flag('heskAsk') && !flag('heskFree'), ['I am waiting for the Gilded Hand. I used to work for Gharro. When I left I had three months\' pay in my pocket, and I had not done the three months. He sends people to fetch it. I do not blame him for that.', 'I have moved house four times, and I do not want to do it again. They will come along this road. Would you stand here with me, when they do?'], null,
  () => [{ t: 'I will stand with you.', then: () => { setFlag('heskAsk'); const h = G.ents.find(q => q.key === 'hesk'); if (h && G.cell.outdoor) setTimeout(() => callCollectors(h), 4000); return { lines: ['Then we will wait for them. They always come at the same hour. I used to be the one who told them when to go.'] }; } }, { t: 'Not my fight.', then: () => null }]);
function callCollectors(h) { collectors = []; for (let i = 0; i < 2; i++) { const a = i * 2.2 + 1, q = Gm.safeSpot(h.x + Math.sin(a) * 16, h.z + Math.cos(a) * 16), m = Gm.spawnMob('hunter', q.x, q.z, {}); m.name = 'Gilded Collector'; m.hostilePC = true; m.ai.tgt = G.player; collectors.push(m); } Gm.bark(collectors[0], 'Ironside! He wants his money back. You ought to have come alone.'); }
topic('hesk', 'Waiting for someone?', () => flag('heskAsk') && !flag('heskFree') && !collectors.some(m => !m.dead), ['They have not come today. They will come, though. Would you wait here with me once more?'], null, () => [{ t: 'I am here.', then: () => { const h = G.ents.find(q => q.key === 'hesk'); if (h && G.cell.outdoor) setTimeout(() => callCollectors(h), 3000); return { lines: ['Good.'] }; } }, { t: 'Later.', then: () => null }]);
on('kill', e => { if (!collectors.includes(e) || !collectors.every(m => m.dead)) return; setFlag('heskFree'); const h = G.ents.find(q => q.key === 'hesk'); if (h) Gm.bark(h, 'That is that. Talk to me.'); R.journal('Hesk Ironside and I saw off the Gilded collectors.'); });
// ---------- Tuppence ----------
export const PERCH = { x: -92, z: 25 };
let crow = null;
topic('ysa', 'Are you all right?', () => !flag('ysaCrow'), ['Tuppence has gone. He is my crow. Granny says that they go off when they are bored. I do not think that he is bored. I think that he went out, and then he could not remember which house it was.', 'He likes anything that shines. There is a brass bowl at the Shrine of the Four. I would go and look, only Granny needs me here. And I do not like that road. I ran all the way, the last time.'], () => { setFlag('ysaCrow'); R.journal("Ysa Marrow's crow, Tuppence, may be at the Shrine of the Four, after the brass bowl."); });
topic('ysa', 'Tuppence', () => has('x_tuppence') && !flag('ysaFriend'), ['Tuppence! Where have you been? Where did you think that you were going? ...Thank you. He does not say thank you, so I have to do it for him.'], () => { R.removeItem('x_tuppence', 1); setFlag('ysaFriend'); const s = S.npc.ysa = S.npc.ysa || {}; s.disp = (s.disp || 0) + 30; R.journal('Tuppence is home with Ysa.'); });
function perch() { const c = G.cells.vale; if (!c || crow || !flag('ysaCrow') || flag('ysaFriend') || has('x_tuppence')) return; const y = c.hgt(PERCH.x, PERCH.z), g = new GB();
  g.push(PERCH.x, y, PERCH.z, .6); g.cyl(.05, .06, 1.3, 5, { p: [0, .65, 0], col: 0x5a3a22 }); g.sph(.16, 8, 6, { p: [0, 1.45, 0], s: [1, .9, 1.3], col: 0x22222a }); g.sph(.1, 7, 5, { p: [0, 1.6, .14], col: 0x2a2a32 }); g.cone(.035, .12, 4, { p: [0, 1.6, .28], r: [Math.PI / 2, 0, 0], col: 0x3a3a3a }); g.box(.3, .04, .12, { p: [0, 1.46, -.2], col: 0x1a1a22 }); g.pop();
  const mesh = g.mesh(M.world); c.group.add(mesh); const ob = { kind: 'touch', id: 'tuppence', x: PERCH.x, y, z: PERCH.z, r: 2, name: 'A Crow on a Post', verb: 'Coax', act: () => { R.addItem('x_tuppence', 1); ob.gone = true; mesh.visible = false; X.sfx?.('ui'); X.toast?.('Tuppence hops onto your arm, bites it, and settles in.'); return true; } };
  c.objs.push(ob); crow = { mesh, ob }; }

function tick(dt) { if (!S.world || !G.player) return; F(); daily(); perch(); chatter(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.compTest = { COMP, A, F, judge, collectors: () => collectors, crow: () => crow, tT: v => { tT = v; } };
