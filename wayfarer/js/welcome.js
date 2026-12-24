// Wayfarer: who you are to them (Build 18.0). Rod's design, 15 December (section 7): "The victors reshape local life. A holy knight and a necromancer can
// experience the same necropolis very differently."
//   In a town that one of the four holds they look at what you are: what you are good at, and what you have about you. Whoever raises the dead is
// greeted by the drowned, and whoever carries the Lantern's light is stopped at the gate; and it is another sort of person again for the diggers, the
// wood and the ash. If they take you for one of theirs, then their laws are not meant for you, things cost you less, and whoever sits in the hall has
// something for you; but the people of the town are afraid of you. If they cannot bear you, then it is the other way about.
//   Kept with the town, in LS(id).hold: hail (1 you were glad of it, -1 you said that you are not one of theirs), gate (the day until which they let
// you be). Asked for in citylaw.js: X.heldExcuse, X.heldFine, X.heldTrust, X.heldRows.
import { G, S, X, on, dayOf, hourOf, esc } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { ITEMS } from './data.js';
import { LAW } from './cityholdwords.js';
import { heldBy } from './cityday.js';
import { card, bind, open, close } from './ui.js';
const { min, max, round, floor, random, hypot, atan2 } = Math, of = A => A[floor(random() * A.length)];
const idOf = L => `far_${L.gx}_${L.gy}`, HS = L => { const s = X.farLandTest.LS(idOf(L)); return s.hold || (s.hold = { st: 0, n: 0 }); }, mine = k => S.world.far?.rav?.id === k, land = () => G.cell?.far || G.cell?.city?.land || null;
const best = L => max(...L.map(k => R.sk(k)));
const wood = () => { const d = ITEMS[S.eq.weapon]; return !d || /bow|staff/.test(d.wtype || '') || /bark|oak|elder|jungle/.test(S.eq.weapon); };

// ---------- what they see in you ----------
// 1 one of theirs, -1 the kind that they cannot bear, 0 somebody
const SEES = {
  lich: () => { const a = R.sk('necro') + (S.fac.choir > 0 ? 15 : 0), b = R.sk('lamp') + (S.fac.lantern > 0 || S.fac.temple > 0 ? 15 : 0); return a >= 35 && a > b ? 1 : b >= 35 && b >= a ? -1 : 0; },
  gold: () => { const poor = S.gold < 40, thief = S.inv.reduce((t, i) => t + min(i.s || 0, i.n) * (ITEMS[i.id]?.val || 0), 0) > 60; return poor || thief ? -1 : S.gold >= 5000 || R.sk('merc') >= 45 || S.fac.gilded > 0 ? 1 : 0; },
  green: () => { const a = max(R.sk('druid'), R.sk('forage') - 12) - (wood() ? 0 : 12), b = max(R.sk('blast'), R.sk('smith') - 10); return a >= 33 && a > b ? 1 : b >= 42 && b >= a ? -1 : 0; },
  titan: L => { const a = best(['blade', 'axe', 'mace', 'spear', 'block']); return a >= 48 && S.lvl >= L.level - 4 ? 1 : S.lvl < L.level - 9 || a < 25 && best(['illusion', 'speech', 'sneak']) >= 45 ? -1 : 0; } };
export function view(L = land()) { const k = L && S.world && heldBy({ far: L }); if (!k || !SEES[k] || mine(k)) return 0; const h = HS(L); if (h.st >= 50) return 0; const v = SEES[k](L); return v > 0 && h.hail === -1 ? 0 : v; }
const own = L => view(L) > 0 && HS(L).hail === 1;

// ---------- the words ----------
export const W = {
  lich: { plus: ['You do that, too. We felt it when you came in through the gate. It was as if somebody was humming a tune that one knows.', 'You need not mind the bell. It is meant for the others. And if there is something that you would like to ask of the harbour, then ask it at low water. They speak more clearly then.'],
    minus: ['Stop there. You have got a light with you. We can feel it right through your coat.', 'It makes the old ones restless. They begin to remember things, and then they want to go home. You can put it out, or you can pay for the trouble, or you can go back by the way that you came.'], hide: 'I will put it out.', hid: 'They look at you for a long time. Then one of them says that it must have been the sun.', no: 'It is of no use. One of them has put up a hand in front of his eyes.', pay: 'Pay for the trouble.',
    let: ['Not you. You may go on.', 'It is one of ours. Let it be.', 'They mean the others.'], near: ['You have got their cold about you. I would sooner not talk to you out here.', 'My husband nodded to you just now. He has not nodded to me since the autumn.'], far: ['You are from the Lantern, are you not? My mother puts a candle into the window every night. She does not light it.', 'I saw that they stopped you. They have never been afraid of anybody before.'],
    gift: ['c_cloak_dead', 'What have you got for me?', ['You have been expected. I was told that somebody would come who could do it without being told how.', 'This belonged to one who went out past the bar, and did not turn round. He does not feel the wind any more. You still do.']] },
  gold: { plus: ['You must forgive us. We did not know who it was. Somebody ought to have carried your bag. The toll is only for people who cannot pay it.', 'The office is open for you at any hour. There is coffee. There is a chair that has got arms.'],
    minus: ['Turn out your pockets. Is that all of it? And some of it has got other people\'s names on. How were you going to pay for the air?', 'I can write it down. Everybody here has begun with a little that was written down. Or you can show me that I have made a mistake, or you can go.'], hide: 'You have made a mistake.', hid: 'The deputy goes through the whole of the list again, and says that he is sorry, and that it was a different coat.', no: 'The deputy says that he does not make mistakes. He has got it written down.', pay: 'Pay what it says there.',
    let: ['That is only a formality, for you. Please go on.', 'I did not see that. Have a pleasant day.', 'It will be put on the account of the house.'], near: ['They have swept the step for you. They never sweep the step.', 'I owe forty to the office. If you were to say a word to them. No. I am sorry. Please forget that I spoke to you.'], far: ['They have written your name down, have they? Mine is on page nine. You get used to it. That is the bad part.', 'If you need to eat, then come round to the back, after dark. We do not write it down.'],
    gift: ['c_cloak_ermine', 'Is there something for me?', ['For a customer of your sort there is always something. It is a small token. It has already been deducted.', 'I will be open with you. We should be very glad if you were to leave your money where it is, and to stand next to it from time to time, where it can be seen.']] },
  green: { plus: ['The gate opened by itself when you came. It has not done that for anybody since the spring.', 'Walk where you like. If something takes hold of your ankle, then stand still and tell it your name. It only wants to know.'],
    minus: ['You smell of smoke. It is in your hair. The whole of the street has turned round to look at you.', 'We do not mind it ourselves. It is they who mind. You can wash it off at the pump, or you can pay for the leaves that have curled up, or you can go round by the outside.'], hide: 'I will wash it off.', hid: 'You hold your head under the pump until your ears hurt. A branch bends down over you, and then it goes up again.', no: 'You have washed, and it is still there. Something behind the wall has begun to creak.', pay: 'Pay for the leaves.',
    let: ['They have said that you may.', 'Not that one. That one is known.', 'It let you by. Then so do we.'], near: ['It leans towards you when you go past. Did you know that? It leans away from us.', 'You could ask it to let go of my son. It would listen to you. I do not know what you would have to give it.'], far: ['You have been near a fire. I could tell with my eyes shut. Would you stand there for just a moment longer?', 'We still have a box of matches. I am telling you because you smell as if you would understand.'],
    gift: ['c_robe_elder', 'You were waiting for me.', ['Not I. I do not wait. But it has been growing this since the thaw, and nobody here has got shoulders like that.', 'Put it on when it rains. It likes to be asked first.']] },
  titan: { plus: ['That is how somebody ought to stand. Did you see it? It looked at you, and then it was the first to look away.', 'You will not have to show us your hands. If you want the ring tonight, then the ring is yours. They will all come to watch.'],
    minus: ['You will not last until the evening. I am not saying it to be unkind. There is a mark for people like you, and it is not a nice one.', 'You can carry something for us. Nobody eats a carrier. Or you can pay, or you can go away and come back when you have got bigger.'], hide: 'Look at me again.', hid: 'You do not move, and you do not blink. In the end the herd says that it must have been the smoke, and that you may go on.', no: 'The herd laughs. It is not even an unfriendly laugh.', pay: 'Pay to be let alone.',
    let: ['Let that one be. That one bites.', 'You may. Who would stop you?', 'It has got nothing to say to you.'], near: ['They step out of the way for you. Nobody does that. I should be glad to know what you had to do for it.', 'You are the sort that it likes. I had a brother whom it liked.'], far: ['They have laughed at you, too? Good. They do not watch the ones whom they have laughed at.', 'You are small enough to get through the gap behind the baths. I am only mentioning it.'],
    gift: ['w_axe_fire', 'Give me something to do.', ['There is nothing here that is big enough. That is the trouble with this town.', 'Take this. It was made for somebody who was going to be the next to sit here. He was very strong, and he slept too soundly.']] } };
const ROW = { ok: 'I am glad to hear it.', no: 'I am not one of yours.', back: 'I will go back.', fight: 'Get out of my way.' }, SAID = { ok: 'They stand aside for you. Nobody else in the street looks at you any more.', no: { lich: 'Nobody ever says so, to begin with.', gold: 'As you like. The offer will be kept on file.', green: 'It heard that. It does not mind. It can wait.', titan: 'Then you are something to eat. It is a pity.' }, back: 'You turn round. They do not take their eyes off you until you are out of the gate.' };

// ---------- the law, for you ----------
let eased = -99; X.heldExcuse = (c, law, e) => { const L = c.far; if (!own(L) || law === 'theft') return false; if (eased < G.time) { eased = G.time + 24; Gm.bark(e, of(W[c.hold.k].let)); } return true; };
X.heldFine = c => view(c.far) < 0 ? 1.5 : 1;
X.heldTrust = L => own(L) ? -.2 : view(L) < 0 ? .25 : 0;
{ const p0 = X.priceK; X.priceK = (n, d) => { const L = G.cell?.city?.land; return (p0?.(n, d) || 0) + (L && S.world ? own(L) ? .15 : view(L) < 0 ? -.08 : 0 : 0); }; }
{ const h0 = X.cityHeldSay; X.cityHeldSay = (c, e, kind) => { const L = c.far, k = heldBy(c), v = L ? view(L) : 0, q = e.city?.q; if (!v || !W[k] || !q || kind === 'chat') return h0?.(c, e, kind); if (q.crew) return v > 0 && HS(L).hail === 1 ? of(W[k].let) : h0?.(c, e, kind); const set = own(L) ? 'near' : v < 0 ? 'far' : ''; return set && random() < .34 && q.kind !== 'child' ? of(W[k][set]) : h0?.(c, e, kind); }; }

// ---------- at the gate ----------
const ask = (e, lines, rows) => { const acts = {}, k = card({ title: esc(e.city.q.name), sub: esc(e.city.q.job), cls: 'sm', noX: true, body: `${lines.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px">${rows.map(([a, t, s, fn]) => { acts[a] = fn; return `<div class="row" data-a="${a}"><span class="n">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></div>`; }).join('')}</div>` }); bind(k, acts); open(k, { name: 'heldgate' }); };
const near = d => { const p = G.player; let b = null, bd = d; for (const e of G.ents) if (e.city?.q.crew && !e.dead && !e.hostilePC) { const q = hypot(e.x - p.x, e.z - p.z); if (q < bd && (q < 5 || C.perceives(e, p))) { bd = q; b = e; } } return b; };
export function meet(c, e, v) { const L = c.far, k = heldBy(c), h = HS(L), w = W[k], p = G.player, n = round((16 + L.level * 1.4) * 1.5); e.yaw = atan2(p.x - e.x, p.z - e.z); X.sfx?.(v > 0 ? 'ui' : 'alarm'); S.stats.heldMet = (S.stats.heldMet || 0) + 1;
  if (v > 0) return ask(e, w.plus, [['ok', ROW.ok, '', () => { h.hail = 1; close(); X.toast?.(SAID.ok, 'quest'); R.journal(`In ${L.town} they took me for one of their own.`); }], ['no', ROW.no, '', () => { h.hail = -1; close(); Gm.bark(e, SAID.no[k]); }]]);
  const done = (t, cls) => { close(); h.gate = dayOf() + 1; X.toast?.(t, cls); }, odds = min(.9, .25 + (k === 'titan' ? best(['block', 'blade', 'axe', 'mace']) : max(R.sk('speech'), R.sk('illusion'))) * .007);
  ask(e, w.minus, [['hide', w.hide, `${round(odds * 100)} in a hundred`, () => { R.gain?.('speech', 3); if (random() < odds) done(w.hid, 'quest'); else { close(); X.toast?.(w.no, 'warn'); h.gate = null; c.shut = G.time + 14; } }], ['pay', w.pay, S.gold < n ? 'You do not have that much.' : `${n} coin`, () => { if (S.gold < n) return X.sfx?.('deny'); S.gold -= n; X.sfx?.('coin'); done('You may go in, until tomorrow night.', 'quest'); }], ['back', ROW.back, '', () => { close(); X.toast?.(SAID.back); c.shut = G.time + 16; }], ['fight', ROW.fight, 'They will all come.', () => { close(); X.lawTest.anger(c); }]]); }
let tG = 2; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tG -= dt) > 0) return; tG = .7; const c = G.cell, p = G.player; if (!c?.far || c.hold?.n !== 1 || !p || p.dead || G.menu || G.cut || G.combatT > 0) return; const L = c.far, k = heldBy(c); if (!W[k] || mine(k)) return; const h = HS(L); if (h.wanted != null && dayOf() - h.wanted < 2) return; const inside = hypot(p.x, p.z) < c.plan.radius * .98 && c.plan.edge(p.x, p.z) > -1, v = view(L); if (!inside) { return; }
  if (c.shut) { if (G.time < c.shut) return; c.shut = 0; if (h.gate == null || h.gate < dayOf()) return X.lawTest.anger(c, 40); }
  if (v > 0 && !h.hail || v < 0 && !(h.gate >= dayOf())) { const e = near(v > 0 ? 9 : 13); if (e) meet(c, e, v); } }; }

// ---------- in the hall ----------
X.heldRows = (c, k) => { const L = c.city?.land; if (!L || !own(L) || !W[k] || S.world.flags['heldgift_' + k]) return []; return [['gift', W[k].gift[1], '']]; };
X.heldGift = (c, k) => { const [id, , t] = W[k].gift, it = ITEMS[id] ? id : null; S.world.flags['heldgift_' + k] = dayOf(); if (it) { R.addItem(it, 1); X.sfx?.('loot'); } X.say?.('In the hall', t); setTimeout(() => it && X.toast?.(`${ITEMS[it].name}.`, 'loot'), 500); R.journal(`Whoever sits in the hall of ${c.city.land.town} has given me something.`); };
X.welcomeTest = { view, SEES, W, meet, own, HS }; void hourOf; void on; void LAW;
