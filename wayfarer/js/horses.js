// Wayfarer: a horse of your own. Three ways:
// - Buy Thursday from Dapple (400 coin). He is yours to ride any day, stays where you leave him, and comes to the
//   whistle. Dapple has opinions about it.
// - Buy a horse at the stable: Dapple keeps three for sale (a steady grey, a quick bay, a fast black).
// - Tame a wild one: a herd of moor ponies grazes east of the Coast Road. They bolt from anyone walking up; creep,
//   get close, and offer an apple, a turnip or a candied apple. Animal patience (Druidry) and Soothe Beast help.
// One horse of your own at a time (plus Thursday, if you bought him); the whistle calls whichever you rode last.
import { G, S, X, dayOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { Q } from './quests.js';

export const HORSES = { horse_grey: { n: 'Old Pewter', cost: 450, d: 'a grey. She is slow to get going, and then she does not stop' }, horse_bay: { n: 'Hazel', cost: 650, d: 'a quick bay mare with opinions about gates' }, horse_black: { n: 'Sorrow', cost: 950, d: 'a black, and he is fast. He was a Gilded courier\'s, and he was not well treated there' } };
const W = () => S.world;
const mine = () => W().horse;
let ent = null, herd = [];
function spawnMine() { const h = mine(); if (!h || G.cell?.id !== 'vale') return; if (ent && !ent.gone && !ent.dead) return; const c = G.cells.vale; const q = Gm.safeSpot(h.x, h.z);
  ent = Gm.spawnMob(h.mk, q.x, q.z, { r: 1.5 }); ent.name = h.name; ent.mine = true; ent.home = { x: q.x, z: q.z, r: 2 }; }
X.ownsHorse = e => !!e && (e.mine || (e.mk === 'pony' && !!W().flags.ownThursday));
function give(mk, name, x, z) { const h = W().horse; if (ent && !ent.gone) Gm.removeEnt(ent); ent = null; W().horse = { mk, name, x, z }; W().flags.lastRide = 'mine'; spawnMine(); S.stats.horses = (S.stats.horses || 0) + 1; return h; }
// ---------- Dapple: Thursday, and the stable ----------
const { topic, disp } = Q;
topic('dapple', 'Would you sell me Thursday?', () => !W().flags.ownThursday, ['Sell him? Thursday? I could not... Wait. Let me think. My knees are not what they were, and he does love to run, and I have not let him run properly for two years.', 'It would have to be four hundred. That is not what he is worth. It is so that I would know that you had thought about it. And you would have to bring him to see me.'], null,
  () => [{ t: 'Pay 400', then: () => { if (S.gold < 400) return { lines: ['You have not got it. I am so glad. No, I do not mean it like that. Well. I do.'] }; S.gold -= 400; X.sfx?.('coin'); W().flags.ownThursday = 1; W().flags.lastRide = 'thursday'; R.addItem('x_whistle', R.itemCount('x_whistle') ? 0 : 1); return { lines: ['There. He is yours. He likes to have his ears done, and he will not drink if you are looking at him. Go on. Go on, Thursday. I am not going to wave.'] }; } }, { t: 'Not yet.', then: () => null }]);
topic('dapple', 'A horse of my own', () => true, () => mine() ? [`You have got ${mine().name}. I would not let anybody have two. They notice.`] : ['I have got three, in the back. Go in slowly, and let them have a look at you.', ...Object.entries(HORSES).map(([k, h]) => `${h.n}: ${h.d}. ${h.cost} coin.`)], null,
  () => mine() ? [{ t: 'Fair enough.', then: () => null }] : Object.entries(HORSES).map(([k, h]) => ({ t: `${h.n} (${h.cost})`, then: () => { if (S.gold < h.cost) return { lines: [`That is ${h.cost}. Come back when you have got it. I will tell ${h.n} that somebody is coming.`] }; S.gold -= h.cost; X.sfx?.('coin'); const st = W().flags; give(k, h.n, 41, 6); if (!R.itemCount('x_whistle')) R.addItem('x_whistle', 1); return { lines: [`${h.n} is yours. You can have the saddle. It was my father's first one, and it has been mended, but it is a good shape.`] }; } })).concat([{ t: 'Not today.', then: () => null }]));
topic('dapple', 'How is Thursday?', () => !!W().flags.ownThursday, () => [pick(['You have got him. You tell me. Is he eating? He goes off his food when it is windy. Does he look at the road?', 'Does he still do that thing with his ear? He puts the one back, and leaves the other. It means that he is pretending not to be listening.', 'I still go into the stable, in the mornings. I have got as far as saying good morning, before I remember.'])]);
// ---------- the wild herd ----------
const HERD = { x: 236, z: 150 }, FOOD = ['f_apple', 'f_turnip', 'f_candyapple'];
function spawnHerd() { if (G.cell?.id !== 'vale' || herd.some(e => !e.gone && !e.dead)) return; const p = G.player; if (Math.hypot(p.x - HERD.x, p.z - HERD.z) > 140) return; herd = [];
  for (let i = 0; i < 4; i++) { if (W().flags['tamed_' + i]) continue; const q = Gm.safeSpot(HERD.x + Math.cos(i * 1.7) * 7, HERD.z + Math.sin(i * 1.7) * 7); const e = Gm.spawnMob('horse_wild', q.x, q.z, { r: 9 }); e.wildIx = i; e.name = ['A Dun Pony', 'A Moor Pony', 'A Skewbald Pony', 'A Mealy Pony'][i]; herd.push(e); } }
X.tame = e => {
  const p = G.player, food = FOOD.find(f => R.itemCount(f)); if (!food) { X.toast?.('It looks at your hands, and there is nothing in them. It looks at you, and then it walks away a little.', 'warn'); return; }
  R.removeItem(food, 1); const soothed = e.fx?.some(f => f.id === 'calm'), odds = Math.min(95, 25 + R.sk('druid') * .5 + (p.sneak ? 15 : 0) + (soothed ? 40 : 0) + R.luck() + (e.tries || 0) * 10); e.tries = (e.tries || 0) + 1;
  if (Math.random() * 100 < odds) { W().flags['tamed_' + e.wildIx] = 1; const old = mine(); const name = e.name.replace(/^A /, ''); give('horse_moor', name, e.x, e.z); Gm.removeEnt(e); R.gain('druid', 15); X.toast?.(`It takes the ${food === 'f_turnip' ? 'turnip' : 'apple'}. It puts its nose against your chest, and breathes out. ${old ? old.name + ' has gone home to the stable.' : 'It is yours now.'}`, 'quest'); window.__tame = true; }
  else { X.toast?.('It takes the food, and backs away. It has not made up its mind.', 'warn'); e.ai.alertT = 0; window.__tame = false; }
};
// ---------- riding: whose horse, how fast ----------
{ const w0 = X.whistle; X.whistle = () => { const p = G.player; if (!mine() || W().flags.lastRide === 'thursday' || p.ride) return w0?.();
  if (!G.cell.outdoor) { X.toast?.('You whistle. A horse could not get down here.', 'warn'); return true; } X.sfx?.('sing'); spawnMine(); if (!ent) return true;
  if (Math.hypot(ent.x - p.x, ent.z - p.z) > 30) { const a = p.yaw + Math.PI, q = Gm.safeSpot(p.x + Math.sin(a) * 12, p.z + Math.cos(a) * 12); ent.x = q.x; ent.z = q.z; }
  ent.home = { x: p.x, z: p.z, r: 2.5 }; ent.ai.wx = p.x + Math.sin(p.yaw + 1.6) * 1.6; ent.ai.wz = p.z + Math.cos(p.yaw + 1.6) * 1.6; ent.ai.t = 14; X.toast?.(`You whistle, and ${mine().name} comes.`); return true; }; }
function tick(dt) {
  const p = G.player; if (!p || G.cell?.id !== 'vale' || !S.world) return; spawnMine(); spawnHerd();
  if (p.ride && p.ride === ent) { mine().x = +p.x.toFixed(1); mine().z = +p.z.toFixed(1); W().flags.lastRide = 'mine'; } else if (p.ride?.mk === 'pony') W().flags.lastRide = 'thursday';
  for (const e of herd) if (!e.gone && !e.dead && e.ai && Math.hypot(e.x - HERD.x, e.z - HERD.z) > 45) { e.ai.wx = HERD.x; e.ai.wz = HERD.z; e.ai.t = 8; }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.horseTest = { ent: () => ent, herd: () => herd, mine, give, HERD };
