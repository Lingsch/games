// Wayfarer: companions. Three can travel with you at once (S.followers); swap whenever you like by parting ways with one.
// Nine so far (the tenth is whoever you marry): three for hire (the two Gilded sellswords, Uln), four who come along once
// they like you enough (Brakka, Bryn, Wick, Quiet Tam), and three with a story of their own first:
//   Moth, a Sallow girl in the Smugglers' Cellars: the Watch took her mother's ring; it is in their evidence chest.
//   Hesk Ironside, by the mill: walked out on the Gilded Hand with pay he had not earned; stand with him when they come.
//   Ysa Marrow, by Granny Wenlow's: her crow, Tuppence, has flown; he likes shiny things, and the Shrine has a brass bowl.
// Each has opinions. What you do while they are with you moves their approval; far enough down and they leave; far
// enough up and they give you something of theirs. They talk on the road, and to each other.
import { G, S, X, on, dayOf, pick } from './core.js';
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
    say: ['The Weald smells better than this.', 'You walk loud. It is fine. The deer are not listening.', 'When we stop, I will show you how to skin a hare properly. You do it wrong.', 'Rain later. The crows say so.'] },
  gh1: { mor: { murder: -5 }, gift: [['p_heal2', 3]], join: null,
    say: ['Paid by the day. I am not complaining. I am noting.', 'Gharro would have charged you double for this road.', 'If we die, I would like it noted I was on time.'] },
  brakka: { mor: { murder: -25, livestock: -10, necromancy: -25, grave: -15 }, gift: [['w_spear_bark', 1]], join: n => R.dispOf(n) >= 60,
    joinSay: 'You hunt well enough for a townling. I will come. Do not make me regret it.',
    say: ['The Weald remembers who walks in it.', 'Your bow arm drops when you are tired. Mine does not.', 'Tusk would have liked you. Tusk liked very few people.', 'There. A boar went this way. Yesterday. Big.'] },
  bryn: { mor: { theft: 3, pickpocket: 3, lockpick: 1, murder: -20 }, gift: [['x_dice', 1]], join: n => R.dispOf(n) >= 60,
    joinSay: 'Out of the Cat? With you? I will bring the dice. They are not loaded. They are lightly seasoned.',
    say: ['Five coin says the next person we meet is carrying a cheese.', 'I have never been this far from a tavern on purpose.', 'If anyone asks, I am your accountant.', 'That farmer cheated me at cards in the spring. I respect him.'] },
  wick: { mor: { grave: -30, necromancy: -30, murder: -20 }, gift: [['w_shovel', 1]], join: n => R.dispOf(n) >= 55,
    joinSay: 'Me? Out of the graveyard? Mother will say I am getting ideas. I would like one idea. Just to see.',
    say: ['That soil would dig lovely.', 'Mother says to tell you to eat something.', 'I know a song about worms. No? Fair enough.', 'Everybody ends up with me eventually. I try not to say that at parties.'] },
  qtam: { mor: { necromancy: -40, murder: -25, ruin: -20 }, gift: [['lantern', 1]], join: n => R.dispOf(n) >= 55,
    joinSay: 'The lamps will keep a while. The marsh is patient. Lead.',
    say: ['...', 'The light goes further when you do not look straight at it.', 'Sallow do not hurry. We arrive.', 'Somebody is watching us from the reeds. It is a heron. Probably.'] },
  moth: { mor: { theft: 4, pickpocket: 5, lockpick: 2, murder: -15, assault: -4 }, gift: [['lockpick', 10]], join: () => flag('mothFriend'),
    joinSay: 'You got it back. Nobody gets things back for a Sallow. I am coming with you, and you cannot stop me, and also please.',
    say: ['That house. The back window does not latch. I am only saying.', 'People look at you differently when you have a sword. They look at me differently anyway.', 'My mother could walk across a gravel yard without a sound. I am still learning.', 'If you want something nobody is watching, I can get it. If you do not want it, I will still get it. For practice.'] },
  hesk: { mor: { murder: -15, assault: -5 }, gift: [['sh_kite', 1]], join: () => flag('heskFree'),
    joinSay: 'Then I stop running. If you have a road, I will walk it. Somebody should get some use out of what Gharro taught me.',
    say: ['Gharro taught us to stand in a line. I have stopped standing in lines.', 'I keep looking over my shoulder. Habit. It will pass. Probably.', 'That is a good place for an ambush. So is that. So is most of the world, to be honest.', 'I owe the Hand three months. I owe you more than that.'] },
  ysa: { mor: { necromancy: -40, murder: -25 }, gift: [['p_mana', 3], ['r_star', 1]], join: () => flag('ysaFriend'),
    joinSay: 'Granny says I need to see more of the world. Tuppence says caw. That is two votes.',
    say: ['Tuppence, no. That is not yours. Nothing is yours.', 'Granny says the Vale is older than the hills in it. I do not know what that means. I like it.', 'Sunwort over there. Do not pick it all.', 'I can nearly do a fire spell. Nearly is the important word.'] },
};
const PAIRS = { 'bryn|moth': [['bryn', 'You have quick hands.'], ['moth', 'You have a quick mouth. Mine are more use.']], 'hesk|gh1': [['gh1', 'Ironside. The Hand still has your name on a list.'], ['hesk', 'Then the Hand can come and say it to me.']],
  'qtam|ysa': [['ysa', 'Do you ever talk?'], ['qtam', '...Yes.']], 'brakka|uln': [['brakka', 'You hold your bow like a townling, Uln.'], ['uln', 'And you hold a grudge like a Varr, Hunt-Second. We are both very good at things.']],
  'wick|ysa': [['wick', 'Is your crow allowed in graveyards?'], ['ysa', 'He is not allowed anywhere. He goes anyway.']], 'moth|qtam': [['moth', 'You are Sallow too.'], ['qtam', 'Yes. Walk tall, little sister. They are going to look anyway.']] };
const gone = () => (S.world.compGone || (S.world.compGone = {}));
X.isCompanion = e => !!e && (!!e.follower || F().includes(e.key));

// ---------- joining ----------
X.compOk = n => { const c = COMP[n.id]; return !!c && !!c.join && !gone()[n.id] && c.join(n); };
X.compJoin = n => COMP[n.id]?.joinSay;
for (const k in COMP) topic(k, 'How are we?', () => with_(k), () => { const a = A()[k] || 0; return [a >= 60 ? 'Good. Better than good. Do not let it go to your head.' : a >= 20 ? 'Fine. Getting finer.' : a > -20 ? 'Fine.' : a > -50 ? 'I have been thinking about some of the things you do. I do not like most of the thoughts.' : 'One more like that and I am going home.']; });

// ---------- approval ----------
function judge(type, quiet) { for (const k of F()) { const d = COMP[k]?.mor?.[type]; if (!d) continue; const a = A()[k] = Math.max(-100, Math.min(100, (A()[k] || 0) + d * (quiet ? .6 : 1)));
  const e = G.ents.find(q => q.key === k && !q.dead); if (e && d < 0 && Math.random() < .6) Gm.bark(e, pick(['Was that necessary?', 'I saw that.', 'I am going to pretend I did not see that.', 'Hm.']));
  if (e && d > 0 && Math.random() < .5) Gm.bark(e, pick(['Nicely done.', 'Ha. Good.', 'Quietly, though. Quietly.']));
  if (a <= -60) leave(k, e); else gift(k); } }
function gift(k) { if ((A()[k] || 0) < 60 || A()['gift_' + k] || !COMP[k]) return; A()['gift_' + k] = 1; for (const [id, n] of COMP[k].gift) R.addItem(id, n); X.toast?.(`${NPCS[k].name} gives you something of theirs.`, 'loot'); }
function leave(k, e) { if (e) { Gm.bark(e, "That is it. I am going home. Do not follow me."); Gm.dismiss(e); } else S.followers = F().filter(q => q !== k); gone()[k] = dayOf(); const s = S.npc[k] = S.npc[k] || {}; s.disp = (s.disp || 0) - 20; R.journal(`${NPCS[k].name} left. They did not like what I was doing.`); }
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
topic('moth', 'You look like you lost something', () => !flag('mothRing'), ["The Watch took my mother's ring off me in the spring. Said it looked stolen. It looked like my mother's, because it was.", "It is in the evidence chest at the Watch-House. It is the only thing of hers I have. I cannot go in there. I am Sallow; they would keep me."],
  () => { setFlag('mothRing'); const ev = S.world.cont.evidence || (S.world.cont.evidence = []); if (!ev.some(q => q[0] === 'x_mothring')) ev.push(['x_mothring', 1]); R.journal("Moth's mother's ring is in the evidence chest at the Watch-House."); });
topic('moth', "Your mother's ring", () => has('x_mothring') && !flag('mothFriend'), ['...', 'You got it. You actually got it. I do not know what to say. I am going to say thank you and then not cry.'], () => { R.removeItem('x_mothring', 1); setFlag('mothFriend'); const s = S.npc.moth = S.npc.moth || {}; s.disp = (s.disp || 0) + 30; R.journal('I gave Moth her mother\'s ring.'); });
// ---------- Hesk stops running ----------
let collectors = [];
topic('hesk', 'Waiting for someone?', () => !flag('heskAsk') && !flag('heskFree'), ['The Gilded Hand. I walked out on Gharro with three months\' pay I had not earned. They send collectors.', 'I am tired of running. When they come, will you stand with me?'], null,
  () => [{ t: 'I will stand with you.', then: () => { setFlag('heskAsk'); const h = G.ents.find(q => q.key === 'hesk'); if (h && G.cell.outdoor) setTimeout(() => callCollectors(h), 4000); return { lines: ['Then we wait. They are never late. It is the one thing Gharro taught them.'] }; } }, { t: 'Not my fight.', then: () => null }]);
function callCollectors(h) { collectors = []; for (let i = 0; i < 2; i++) { const a = i * 2.2 + 1, q = Gm.safeSpot(h.x + Math.sin(a) * 16, h.z + Math.cos(a) * 16), m = Gm.spawnMob('hunter', q.x, q.z, {}); m.name = 'Gilded Collector'; m.hostilePC = true; m.ai.tgt = G.player; collectors.push(m); } Gm.bark(collectors[0], 'Ironside. Gharro wants his money. And your friend wants a lesson.'); }
topic('hesk', 'Waiting for someone?', () => flag('heskAsk') && !flag('heskFree') && !collectors.some(m => !m.dead), ['They did not come. They will. Stand with me again?'], null, () => [{ t: 'I am here.', then: () => { const h = G.ents.find(q => q.key === 'hesk'); if (h && G.cell.outdoor) setTimeout(() => callCollectors(h), 3000); return { lines: ['Good.'] }; } }, { t: 'Later.', then: () => null }]);
on('kill', e => { if (!collectors.includes(e) || !collectors.every(m => m.dead)) return; setFlag('heskFree'); const h = G.ents.find(q => q.key === 'hesk'); if (h) Gm.bark(h, 'That is that. Talk to me.'); R.journal('Hesk Ironside and I saw off the Gilded collectors.'); });
// ---------- Tuppence ----------
export const PERCH = { x: -92, z: 25 };
let crow = null;
topic('ysa', 'Are you all right?', () => !flag('ysaCrow'), ['Tuppence is gone. My crow. Granny says familiars wander when they are bored. He is not bored; he is stupid.', 'He likes shiny things. The Shrine of the Four has a brass bowl. I would go, but Granny needs me, and also I am scared of the road.'], () => { setFlag('ysaCrow'); R.journal("Ysa Marrow's crow, Tuppence, may be at the Shrine of the Four, after the brass bowl."); });
topic('ysa', 'Tuppence', () => has('x_tuppence') && !flag('ysaFriend'), ['TUPPENCE. You stupid, stupid bird. Thank you. Not you, bird. You.'], () => { R.removeItem('x_tuppence', 1); setFlag('ysaFriend'); const s = S.npc.ysa = S.npc.ysa || {}; s.disp = (s.disp || 0) + 30; R.journal('Tuppence is home with Ysa.'); });
function perch() { const c = G.cells.vale; if (!c || crow || !flag('ysaCrow') || flag('ysaFriend') || has('x_tuppence')) return; const y = c.hgt(PERCH.x, PERCH.z), g = new GB();
  g.push(PERCH.x, y, PERCH.z, .6); g.cyl(.05, .06, 1.3, 5, { p: [0, .65, 0], col: 0x5a3a22 }); g.sph(.16, 8, 6, { p: [0, 1.45, 0], s: [1, .9, 1.3], col: 0x22222a }); g.sph(.1, 7, 5, { p: [0, 1.6, .14], col: 0x2a2a32 }); g.cone(.035, .12, 4, { p: [0, 1.6, .28], r: [Math.PI / 2, 0, 0], col: 0x3a3a3a }); g.box(.3, .04, .12, { p: [0, 1.46, -.2], col: 0x1a1a22 }); g.pop();
  const mesh = g.mesh(M.world); c.group.add(mesh); const ob = { kind: 'touch', id: 'tuppence', x: PERCH.x, y, z: PERCH.z, r: 2, name: 'A Crow on a Post', verb: 'Coax', act: () => { R.addItem('x_tuppence', 1); ob.gone = true; mesh.visible = false; X.sfx?.('ui'); X.toast?.('Tuppence hops onto your arm, bites it, and settles in.'); return true; } };
  c.objs.push(ob); crow = { mesh, ob }; }

function tick(dt) { if (!S.world || !G.player) return; F(); daily(); perch(); chatter(dt); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.compTest = { COMP, A, F, judge, collectors: () => collectors, crow: () => crow, tT: v => { tT = v; } };
