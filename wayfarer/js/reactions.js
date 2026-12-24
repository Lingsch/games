// Wayfarer: how the Vale sees you. Renown comes from finished work (quests done, dungeons cleared). Infamy comes from
// crimes people saw, and murders seen or not; it fades a little each day, but never below what the murders earned.
// Renown: better prices, a gift now and then, a free bed at the Wrong Cat, and the town's children following you about.
// Infamy: worse prices, muttering, and shop doors bolted as you reach them (fences like you better for it).
// People you wrong hold grudges and hire blades to find you out in the country; make amends (or pay the Temple to pray
// for the ones you killed) and it stops. And once you are known, Brannoc Teague, a sellsword who thinks the songs should
// be about him, comes looking. Four times at most, and he yields if he has the sense.
import { G, S, X, on, dayOf, hourOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { ITEMS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { BUILDINGS } from './places.js';
import { Q } from './quests.js';
import { isChild } from './kidtalk.js';

const { topic, pay } = Q;
const RP = () => S.world.rep || (S.world.rep = { inf: 0, ren: 0, day: dayOf(), grudge: {}, rival: 0 });
export const renown = () => Math.min(250, Math.round(5 * Object.values(S.quests || {}).filter(q => q.st === 100).length + 8 * Object.keys(S.world.cleared || {}).length + (RP().ren || 0)));
export const infamy = () => Math.round(RP().inf || 0);
const renT = r => r < 15 ? 'nobody much' : r < 40 ? 'known' : r < 80 ? 'well thought of' : 'a hero of the Vale';
const infT = i => i < 15 ? '' : i < 40 ? 'talked about' : i < 80 ? 'feared' : 'a villain';
X.repGain = n => { const r = RP(); r.ren = Math.max(0, (r.ren || 0) + n); };      // a deed that people talk about
X.infGain = n => { const r = RP(); r.inf = Math.max(0, (r.inf || 0) + n); }; X.infamyNow = () => infamy();      // and one that they talk about more quietly
X.repLine = () => { const r = renown(), i = infamy(); if (r < 1 && i < 1) return ''; return `Renown ${r}, ${renT(r)}.${i >= 1 ? ` Infamy ${i}${infT(i) ? `, ${infT(i)}` : ''}.` : ''}`; };
X.repDisp = n => { const r = renown(), i = infamy(); if (n.fence) return i >= 25 ? 10 : 0; return (r >= 25 ? 8 : 0) + (r >= 80 ? 7 : 0) - (i >= 25 ? 10 : 0) - (i >= 80 ? 10 : 0); };

// ---------- infamy and grudges ----------
const holder = k => k.startsWith('kin_') ? `${NPCS[k.slice(4)]?.name || 'Somebody'}'s people` : NPCS[k]?.name || 'Somebody';
on('crime', (type, amt, vk) => { const P = RP(); P.inf += type === 'murder' ? 60 : Math.min(30, (amt || 0) * .12); if (vk && NPCS[vk] && type !== 'murder') P.grudge[vk] = (P.grudge[vk] || 0) + Math.max(10, amt || 0); });
on('npcdead', (k, byMe) => { if (!byMe || !NPCS[k]) return; RP().grudge['kin_' + k] = 100; delete RP().grudge[k]; });
{ const u0 = X.unseen; X.unseen = (type, val) => { if (type === 'murder') RP().inf += 15; return u0?.(type, val); }; }
for (const k in NPCS) topic(k, 'I want to make amends', () => (RP().grudge[k] || 0) >= 20 && npcAlive(k), ['Do you? I had wondered whether you would ever come. I had thought about what I would say.', 'It would be a hundred coin. That is what I have been paying to people, to go and look for you. I cannot give them back what they lost, and I cannot give it back to you, either. But I would stop.'], null,
  () => [{ t: 'Pay 100', then: () => { if (S.gold < 100) return { lines: ['You have not got it. I believe you. Come back when you have. I would sooner that it was finished.'] }; S.gold -= 100; X.sfx?.('coin'); delete RP().grudge[k]; const s = S.npc[k] = S.npc[k] || {}; s.disp = Math.max(s.disp || 0, -5); return { lines: ['Then it is finished. I am not going to shake your hand. If I see you in the street then I will look the other way, and you can do the same.'] }; } }, { t: 'Not today.', then: () => null }]);
topic('maren', 'Prayers for the dead', () => Object.keys(RP().grudge).some(k => k.startsWith('kin_')), ['Is it for somebody who died because of you? You need not say it. The Four do not ask. I will not, either.', 'It would be two hundred coin, for the alms box. I would go to see the family, and tell them that their name is being said here every night. They do not always forgive it. But mostly they are able to put it down.'], null,
  () => [...Object.keys(RP().grudge).filter(k => k.startsWith('kin_')).map(k => ({ t: `${NPCS[k.slice(4)]?.name || 'Them'} (200)`, then: () => { if (S.gold < 200) return { lines: ['It is two hundred. It has to be something that you will feel. Come back when you can. I will say the name tonight, anyway.'] }; S.gold -= 200; X.sfx?.('coin'); delete RP().grudge[k]; RP().inf = Math.max(0, RP().inf - 10); return { lines: ['It is done. I will go there this evening. Go carefully, will you? You did a hard thing, coming in here.'] }; } })), { t: 'Not now.', then: () => null }]);

// ---------- doors bolted, beds given, gifts pressed on you ----------
const SHOPS = { store: 1, smithy: 1, tanner: 1, workshop: 1, inn: 1, bank: 1 };
{ const d0 = X.doorBlock; X.doorBlock = o => { if (d0?.(o)) return true; const k = typeof o.to === 'string' && o.to.startsWith('in_') && o.to.slice(3), b = k && BUILDINGS[k], n = b && NPCS[b.owner];
  if (!n || !SHOPS[b.kind] || infamy() < 50 || n.fence || !npcAlive(b.owner) || S.fac[n.faction] > 0) return false;
  X.toast?.(`${n.name.split(' ')[0]} sees you coming, and you hear the bolt go across.`, 'warn'); X.sfx?.('deny'); return true; }; }
const GIFTS = [['f_honeycake', 'This is for you, because of what you did. Go on, take it.'], ['p_heal', 'Would you take these? You will have more use for them than we do. I hope that you do not.'], ['f_sunbread', 'I made it this morning. You look as though you have not sat down to eat for a week.'], ['f_apple', 'It is only an apple. It is off our own tree. It was my father\'s.']];
on('talk', k => { const n = NPCS[k]; if (!n || n.guard || renown() < 50 || infamy() >= 50 || RP().giftDay === dayOf() || (S.npc[k]?.disp || 0) < 0 || Math.random() > .3) return;
  RP().giftDay = dayOf(); const [id, say] = pick(GIFTS); R.addItem(id, 1); X.toast?.(`${n.name.split(' ')[0]} gives you ${ITEMS[id].name.toLowerCase()}. "${say}"`); });

// ---------- out in the country: hired blades, and Brannoc Teague ----------
let blade = null, rival = null, tC = 20, tK = 0, tB = 0;
const far = () => Math.hypot(G.player.x, G.player.z) > 90;
const spawnAhead = (mk, d) => { const p = G.player, a = p.yaw + (Math.random() - .5) * .8, q = Gm.safeSpot(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d), m = Gm.spawnMob(mk, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; return m; };
function blades() {
  const P = RP(), [k, v] = Object.entries(P.grudge).sort((a, b) => b[1] - a[1])[0] || []; if (!k || v < 40 || dayOf() - (P.bladeDay ?? -9) < 3 || Math.random() > .25) return;
  P.bladeDay = dayOf(); const n = v >= 100 ? 2 : 1; for (let i = 0; i < n; i++) { const m = spawnAhead('hunter', 18 + i * 3); m.name = 'Hired Blade'; m.grudge = k; if (!i) blade = m; }
  Gm.bark(blade, pick([`${holder(k)} ${k.startsWith('kin_') ? 'have' : 'has'} not forgotten you.`, `${holder(k)} paid me for this. They cried, when they were telling me why.`, 'I have not got anything against you. I want you to know that. I needed the money.']));
}
const RIV = ['You are the one whom they sing about. I am Brannoc Teague. I came eleven days to find you. I would like them to sing about me, and I do not know how else it is done.', 'It is Teague again. I have done nothing but practise. My wife thinks that I am buying a horse. Shall we?', 'This is the third time. There is a song now, about how I keep losing to you. I heard it in an inn. I joined in, before I knew what it was.', 'This is the last time. I have promised her. I would only like to know.'];
const RIVY = ['All right! That is enough. I am going to go and sit down somewhere.', 'I yield. I yield! You did that last time, as well. I practised for that one, and I still did not see it.', 'That is enough. I had you, for a moment, did I not? You did think so?', 'You are better than I am. There. It is quite a relief to have said it. I am going to go home, to Aurmouth. I have a little boy. I have been telling him that I was nearly there.'];
function rivalCome() { const P = RP(); if (P.rival >= 4 || renown() < 30 || dayOf() - (P.rivalDay ?? -9) < 4 || Math.random() > .25) return;
  P.rivalDay = dayOf(); const m = spawnAhead('rival', 16); m.lvl = 7 + P.rival * 2; m.hpMax = m.hp = Math.round(m.hpMax * (1 + .3 * P.rival)); rival = m; Gm.bark(m, RIV[P.rival]); }
function tick(dt) {
  const p = G.player; if (!p || !S.world || p.dead) return; const P = RP();
  if (P.day < dayOf()) { const murders = (S.stats.murders || 0) * 15; P.inf = Math.max(Math.min(P.inf, murders), P.inf - 1.5 * (dayOf() - P.day)); P.day = dayOf(); }
  // a hired blade who yields tells you who paid and drops it
  if (blade && blade.yielded && !blade.told) { blade.told = true; Gm.bark(blade, `It was ${holder(blade.grudge)}. I am going to go back, and I am going to tell them that I could not do it. They might even be glad.`); if (RP().grudge[blade.grudge]) RP().grudge[blade.grudge] = Math.floor(RP().grudge[blade.grudge] / 2); }
  if (rival && (rival.dead || rival.yielded) && !rival.done) { rival.done = true; if (rival.dead) { P.rival = 9; R.journal('Brannoc Teague did not yield. I do not think that anybody will want to make a song about that.'); } else { Gm.bark(rival, RIVY[Math.min(3, P.rival)]); P.rival++; if (P.rival >= 4) R.journal('Brannoc Teague has gone home to Aurmouth. He shook my hand. He said that he was going to teach his boy to fish.'); const r = rival; setTimeout(() => { if (!r.dead) Gm.removeEnt(r); }, 3500); } }
  if (G.cell?.outdoor && far() && !G.threat && !(G.combatT > 0) && !p.boat && !G.menu && (tC -= dt) < 0) { tC = 30; if (!(blade && !blade.dead && !blade.gone && !blade.yielded)) blades(); if (!(rival && !rival.done)) rivalCome(); }
  // the Wrong Cat: a bed on the house for somebody people like
  if (G.cell?.id === 'in_inn' && renown() >= 50 && infamy() < 50 && !(S.world.flags.rent > S.clock)) { S.world.flags.rent = S.clock + 12 * 60; if (P.bedDay !== dayOf()) { P.bedDay = dayOf(); X.toast?.("Marta: \"The bed's on the house. Do not tell anyone. They will all want one.\""); } }
  // the children of Halwick, when you are someone worth following
  if ((tK -= dt) < 0) { tK = .5; const kids = G.cell?.outdoor && renown() >= 40 && infamy() < 40 && hourOf() >= 8 && hourOf() < 19 && Math.hypot(p.x, p.z) < 44 ? G.ents.filter(e => KIDS.includes(e.key) && !e.dead && !e.talking) : [];
    kids.forEach((e, i) => { if (Math.hypot(e.x - p.x, e.z - p.z) > 16) return; const a = p.yaw + Math.PI + (i - 1) * .7; e.ai.wx = p.x + Math.sin(a) * 2.3; e.ai.wz = p.z + Math.cos(a) * 2.3; e.ai.t = 3; e.following = true;
      if (Math.random() < .012) Gm.bark(e, pick(['Is there going to be a fight? Can I watch, from behind you?', 'I could carry that for you. I am very strong. Feel my arm.', 'Everybody is looking at us. They are all looking at us!', 'When you are old, and you do not need it any more, can I have your sword?', 'Can you do the walk again? The way that you came through the gate?'])); }); }
  // people talk
  if ((tB -= dt) < 0) { tB = 20; const r = renown(), i = infamy(); if (r < 40 && i < 25) return; const e = G.ents.find(q => q.t === 'npc' && !q.dead && !q.npc?.guard && !q.talking && !isChild(q.npc) && Math.hypot(q.x - p.x, q.z - p.z) < 6); if (!e || Math.random() > .4) return;
    Gm.bark(e, i >= 25 && i >= r / 2 ? pick(['Please keep your hands where I can see them. I would sooner not have any trouble.', 'It is that one. Do not look round.', 'We will lock the door tonight.', 'I did not see you. I have not seen anybody.']) : pick(['It is you! Good morning! Good morning to you!', 'My nan says that you are a good person. She does not say that about anybody.', 'Could I shake your hand? I would like to be able to tell my father.', 'I thought that you would be taller. I am so glad that you are not.'])); }
}
const KIDS = ['pip', 'nell', 'tuck'];
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.repTest = { renown, infamy, RP, blades, rivalCome, kids: KIDS, ent: () => ({ blade, rival }) };
