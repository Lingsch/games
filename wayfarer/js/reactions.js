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

const { topic, pay } = Q;
const RP = () => S.world.rep || (S.world.rep = { inf: 0, ren: 0, day: dayOf(), grudge: {}, rival: 0 });
export const renown = () => Math.min(250, Math.round(5 * Object.values(S.quests || {}).filter(q => q.st === 100).length + 8 * Object.keys(S.world.cleared || {}).length + (RP().ren || 0)));
export const infamy = () => Math.round(RP().inf || 0);
const renT = r => r < 15 ? 'nobody much' : r < 40 ? 'known' : r < 80 ? 'well thought of' : 'a hero of the Vale';
const infT = i => i < 15 ? '' : i < 40 ? 'talked about' : i < 80 ? 'feared' : 'a villain';
X.repLine = () => { const r = renown(), i = infamy(); if (r < 1 && i < 1) return ''; return `Renown ${r}, ${renT(r)}.${i >= 1 ? ` Infamy ${i}${infT(i) ? `, ${infT(i)}` : ''}.` : ''}`; };
X.repDisp = n => { const r = renown(), i = infamy(); if (n.fence) return i >= 25 ? 10 : 0; return (r >= 25 ? 8 : 0) + (r >= 80 ? 7 : 0) - (i >= 25 ? 10 : 0) - (i >= 80 ? 10 : 0); };

// ---------- infamy and grudges ----------
const holder = k => k.startsWith('kin_') ? `${NPCS[k.slice(4)]?.name || 'Somebody'}'s people` : NPCS[k]?.name || 'Somebody';
on('crime', (type, amt, vk) => { const P = RP(); P.inf += type === 'murder' ? 60 : Math.min(30, (amt || 0) * .12); if (vk && NPCS[vk] && type !== 'murder') P.grudge[vk] = (P.grudge[vk] || 0) + Math.max(10, amt || 0); });
on('npcdead', (k, byMe) => { if (!byMe || !NPCS[k]) return; RP().grudge['kin_' + k] = 100; delete RP().grudge[k]; });
{ const u0 = X.unseen; X.unseen = (type, val) => { if (type === 'murder') RP().inf += 15; return u0?.(type, val); }; }
for (const k in NPCS) topic(k, 'I want to make amends', () => (RP().grudge[k] || 0) >= 20 && npcAlive(k), ['Amends. Is that what this is.', 'A hundred coin, and I stop paying people to find you. That is the price of me pretending.'], null,
  () => [{ t: 'Pay 100', then: () => { if (S.gold < 100) return { lines: ['You have not got it. Of course you have not.'] }; S.gold -= 100; X.sfx?.('coin'); delete RP().grudge[k]; const s = S.npc[k] = S.npc[k] || {}; s.disp = Math.max(s.disp || 0, -5); return { lines: ['Fine. We are done. We are not friends. We are done.'] }; } }, { t: 'Not today.', then: () => null }]);
topic('maren', 'Prayers for the dead', () => Object.keys(RP().grudge).some(k => k.startsWith('kin_')), ['For someone you put there? The Four do not ask. I do, but I will not.', 'Two hundred coin to the alms box, and their people are told the Temple has taken it up. They tend to let it lie, after that.'], null,
  () => [...Object.keys(RP().grudge).filter(k => k.startsWith('kin_')).map(k => ({ t: `${NPCS[k.slice(4)]?.name || 'Them'} (200)`, then: () => { if (S.gold < 200) return { lines: ['Two hundred. The Four are patient. I am fairly patient.'] }; S.gold -= 200; X.sfx?.('coin'); delete RP().grudge[k]; RP().inf = Math.max(0, RP().inf - 10); return { lines: ['It is done. Go carefully. Not for their sake.'] }; } })), { t: 'Not now.', then: () => null }]);

// ---------- doors bolted, beds given, gifts pressed on you ----------
const SHOPS = { store: 1, smithy: 1, tanner: 1, workshop: 1, inn: 1, bank: 1 };
{ const d0 = X.doorBlock; X.doorBlock = o => { if (d0?.(o)) return true; const k = typeof o.to === 'string' && o.to.startsWith('in_') && o.to.slice(3), b = k && BUILDINGS[k], n = b && NPCS[b.owner];
  if (!n || !SHOPS[b.kind] || infamy() < 50 || n.fence || !npcAlive(b.owner) || S.fac[n.faction] > 0) return false;
  X.toast?.(`${n.name.split(' ')[0]} sees you coming. The bolt goes across.`, 'warn'); X.sfx?.('deny'); return true; }; }
const GIFTS = [['f_honeycake', 'For what you did. Go on.'], ['p_heal', 'Take it. You use them faster than we do.'], ['f_sunbread', 'Fresh this morning. You look like you need it.'], ['f_apple', 'It is only an apple. It is a good apple.']];
on('talk', k => { const n = NPCS[k]; if (!n || n.guard || renown() < 50 || infamy() >= 50 || RP().giftDay === dayOf() || (S.npc[k]?.disp || 0) < 0 || Math.random() > .3) return;
  RP().giftDay = dayOf(); const [id, say] = pick(GIFTS); R.addItem(id, 1); X.toast?.(`${n.name.split(' ')[0]} gives you ${ITEMS[id].name.toLowerCase()}. "${say}"`); });

// ---------- out in the country: hired blades, and Brannoc Teague ----------
let blade = null, rival = null, tC = 20, tK = 0, tB = 0;
const far = () => Math.hypot(G.player.x, G.player.z) > 90;
const spawnAhead = (mk, d) => { const p = G.player, a = p.yaw + (Math.random() - .5) * .8, q = Gm.safeSpot(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d), m = Gm.spawnMob(mk, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = p; return m; };
function blades() {
  const P = RP(), [k, v] = Object.entries(P.grudge).sort((a, b) => b[1] - a[1])[0] || []; if (!k || v < 40 || dayOf() - (P.bladeDay ?? -9) < 3 || Math.random() > .25) return;
  P.bladeDay = dayOf(); const n = v >= 100 ? 2 : 1; for (let i = 0; i < n; i++) { const m = spawnAhead('hunter', 18 + i * 3); m.name = 'Hired Blade'; m.grudge = k; if (!i) blade = m; }
  Gm.bark(blade, pick([`${holder(k)} ${k.startsWith('kin_') ? 'send' : 'sends'} their regards.`, `${holder(k)} paid me. They said you would know why.`, 'Nothing personal. Somebody else made it personal.']));
}
const RIV = ["So you are the one they sing about. Brannoc Teague. You will have heard of me. No? You will.", 'Teague again. I have been practising. Have you? Does not matter.', 'Third time. They have started a song about me losing to you. It ends today.', 'Last time, I swear it. One of us is getting a song.'];
const RIVY = ['All right! All right. Next time.', 'Yield. YIELD. I had something in my eye.', 'Enough. You got lucky. Three times.', 'Fine. You are better. I am going to Aurmouth, where nobody has heard of you.'];
function rivalCome() { const P = RP(); if (P.rival >= 4 || renown() < 30 || dayOf() - (P.rivalDay ?? -9) < 4 || Math.random() > .25) return;
  P.rivalDay = dayOf(); const m = spawnAhead('rival', 16); m.lvl = 7 + P.rival * 2; m.hpMax = m.hp = Math.round(m.hpMax * (1 + .3 * P.rival)); rival = m; Gm.bark(m, RIV[P.rival]); }
function tick(dt) {
  const p = G.player; if (!p || !S.world || p.dead) return; const P = RP();
  if (P.day < dayOf()) { const murders = (S.stats.murders || 0) * 15; P.inf = Math.max(Math.min(P.inf, murders), P.inf - 1.5 * (dayOf() - P.day)); P.day = dayOf(); }
  // a hired blade who yields tells you who paid and drops it
  if (blade && blade.yielded && !blade.told) { blade.told = true; Gm.bark(blade, `It was ${holder(blade.grudge)}. I am going to tell them you were too much. It is true.`); if (RP().grudge[blade.grudge]) RP().grudge[blade.grudge] = Math.floor(RP().grudge[blade.grudge] / 2); }
  if (rival && (rival.dead || rival.yielded) && !rival.done) { rival.done = true; if (rival.dead) { P.rival = 9; R.journal('Brannoc Teague did not yield. Nobody will sing about that.'); } else { Gm.bark(rival, RIVY[Math.min(3, P.rival)]); P.rival++; if (P.rival >= 4) R.journal('Brannoc Teague has gone to Aurmouth. I think that means I won.'); const r = rival; setTimeout(() => { if (!r.dead) Gm.removeEnt(r); }, 3500); } }
  if (G.cell?.outdoor && far() && !G.threat && !(G.combatT > 0) && !p.boat && !G.menu && (tC -= dt) < 0) { tC = 30; if (!(blade && !blade.dead && !blade.gone && !blade.yielded)) blades(); if (!(rival && !rival.done)) rivalCome(); }
  // the Wrong Cat: a bed on the house for somebody people like
  if (G.cell?.id === 'in_inn' && renown() >= 50 && infamy() < 50 && !(S.world.flags.rent > S.clock)) { S.world.flags.rent = S.clock + 12 * 60; if (P.bedDay !== dayOf()) { P.bedDay = dayOf(); X.toast?.("Marta: \"The bed's on the house. Do not tell anyone. They will all want one.\""); } }
  // the children of Halwick, when you are someone worth following
  if ((tK -= dt) < 0) { tK = .5; const kids = G.cell?.outdoor && renown() >= 40 && infamy() < 40 && hourOf() >= 8 && hourOf() < 19 && Math.hypot(p.x, p.z) < 44 ? G.ents.filter(e => KIDS.includes(e.key) && !e.dead && !e.talking) : [];
    kids.forEach((e, i) => { if (Math.hypot(e.x - p.x, e.z - p.z) > 16) return; const a = p.yaw + Math.PI + (i - 1) * .7; e.ai.wx = p.x + Math.sin(a) * 2.3; e.ai.wz = p.z + Math.cos(a) * 2.3; e.ai.t = 3; e.following = true;
      if (Math.random() < .012) Gm.bark(e, pick(['Are we going to fight something?', 'I can carry that. I am very strong.', 'Everyone is looking at us.', 'When you are old can I have your sword?', 'Do the walk again. The hero walk.'])); }); }
  // people talk
  if ((tB -= dt) < 0) { tB = 20; const r = renown(), i = infamy(); if (r < 40 && i < 25) return; const e = G.ents.find(q => q.t === 'npc' && !q.dead && !q.npc?.guard && !q.talking && !KIDS.includes(q.key) && Math.hypot(q.x - p.x, q.z - p.z) < 6); if (!e || Math.random() > .4) return;
    Gm.bark(e, i >= 25 && i >= r / 2 ? pick(['Keep your hands where I can see them.', 'That is the one. Do not look.', 'Lock the door tonight.', 'I never saw you. I never see anything.']) : pick(['It is you! Morning!', 'My nan says you are a hero. My nan is never wrong.', 'Can I shake your hand? No? Fair.', 'You are taller than in the song.'])); }
}
const KIDS = ['pip', 'nell', 'tuck'];
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.repTest = { renown, infamy, RP, blades, rivalCome, kids: KIDS, ent: () => ({ blade, rival }) };
