// Wayfarer: a little magic in ordinary things (Build 18.0). Rod's design, 15 December (section 3): "NPCs use the same furnishings and objects as the
// player. Both can enchant ordinary possessions and recognize unusual magical effects."
//   At any rune bench. An ordinary thing has a bent of its own, and one only has to ask it for a little more of that: a cup stays warm, a candle does
// not go out, a broom gets up early. It burns a wick-lamp, as the other kind of enchanting does (magic.js), and it wants some skill. Most of these
// things work in your pack, and three of them where you put them down. Each is an entry of its own ('x_cup~warm'). People in the Vale have a few of
// them as well, and those who know about such things will notice yours.
import { G, S, X, on, dayOf, hourOf, esc, openAir } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { ITEMS, SKILLS } from './data.js';
import { NPCS } from './people.js';
import { isChild } from './kidtalk.js';
import './thingkinds.js';      // (the mugs and baskets have to be there first)
import { V as FX } from './vfx.js';
import { Q } from './quests.js';
const { topic } = Q, { min, max, hypot, random, floor, round } = Math;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
// [which things, how much skill, what is added to the name, what it does, what one reads about it]
export const BENT = {
  warm: [['x_cup', 'y_mug', 'x_goblet', 'y_jug'], 0, 'That Stays Warm', 'What you eat and drink does you more good.', 'Whatever is poured into it comes out as hot as one would like it to be. In the summer it is the other way about.'],
  lamp: [['x_candle', 'y_wax'], 5, 'That Does Not Go Out', 'Put it down somewhere. It burns there, and wild animals keep away from it.', 'You have blown on it, and held it under a pump. It waits until you have finished.'],
  ring: [['y_bottle', 'y_float'], 10, 'That Hears Feet', 'Put it down somewhere. It rings when somebody is coming who means you harm.', 'It is quite quiet as long as you are by yourself. It rang once for a goose.'],
  night: [['y_toy', 'y_ship', 'y_trinket'], 10, 'That Says Good Night', 'If you have a child, the child will be fonder of you.', 'It says it once, and then it says the name. You never told it the name.'],
  fresh: [['x_plate', 'y_bowl', 'y_jar'], 15, 'That Keeps Things Fresh', 'Nothing that you carry goes off, and a meal lasts you longer.', 'There was an apple lying on it from the spring until the first snow. It still had the leaf on.'],
  light: [['y_basket', 'y_bucket', 'y_rope'], 15, 'That Helps to Carry', 'You can carry 25 more. One of them is enough, two are no better.', 'If you set it down then the grass does not bend.'],
  sweep: [['x_broom'], 20, 'That Gets Up Early', 'Put it down where you sleep. You will wake up better rested.', 'It begins in the corners. If you get up to look, it is leaning against the wall.'],
  stir: [['y_pot', 'y_tool'], 25, 'That Knows When It Is Done', 'When you cook, there is sometimes one more than you had counted on.', 'It gets warm in your hand a moment before anything burns.'],
  dream: [['y_cloth', 'm_cloth'], 30, 'With a Dream in It', 'Sleep with it in your pack. You will have learned a little of something by the morning.', 'It is folded in four, and it does not stay folded. By the morning it has got itself over your shoulders.'],
  count: [['x_ledger', 'y_abacus', 'y_scales', 'x_quill'], 35, 'That Can Count', 'Everything that you buy is a little cheaper.', 'If there is a mistake in the sum, then it clears its throat.'],
  sea: [['y_shell'], 40, 'With the Sea in It', 'You can breathe under water.', 'You can hear the sea in any shell. In this one there is weather, too, and once there was a bell.'],
  fit: [['y_key'], 45, 'That Very Nearly Fits', 'Every lock is a little easier.', 'It has been tried in eleven doors. It did not open any of them, but each time it was closer.'],
  luck: [['y_shoe'], 60, 'the Right Way Up', 'Once a day a blow that would have killed you does not.', 'You can lay it down as you like. When you look again it is standing with the ends up, so that nothing runs out.'] };
export const KIND = {}; for (const k in BENT) for (const id of BENT[k][0]) KIND[id] = k;
for (const id in KIND) { const b = ITEMS[id], q = BENT[KIND[id]]; if (!b || ITEMS[`${id}~${KIND[id]}`]) continue; const nid = `${id}~${KIND[id]}`; ITEMS[nid] = { ...b, id: nid, base: id, name: `${b.name} ${q[2]}`, charm: KIND[id], val: round((b.val || 2) + 40 + q[1] * 4), d: `${q[4]} ${q[3]}` }; }
export const has = k => BENT[k][0].some(id => R.itemCount(`${id}~${k}`) > 0), mine = () => Object.keys(BENT).filter(has);

// ---------- at the bench ----------
const LAMPS = ['wicklamp_lit', 'wicklamp_lit2', 'wicklamp_lit3'], lit = () => LAMPS.find(k => R.itemCount(k) > 0);
export function charm(id) { const k = KIND[id], s = lit(); if (!k || !s || !R.itemCount(id) || R.sk('rune') < BENT[k][1]) return null; const nid = `${id}~${k}`, stolen = (S.inv.find(i => i.id === id)?.s || 0) >= (S.inv.find(i => i.id === id)?.n || 1); R.removeItem(s, 1); R.addItem('wicklamp', 1); R.removeItem(id, 1); R.addItem(nid, 1, stolen); R.gain('rune', 14); X.sfx?.('cast'); S.stats.charmed = (S.stats.charmed || 0) + 1; return nid; }
{ const b0 = X.benchRows; X.benchRows = (row, icon) => { const L = [...new Set(S.inv.map(i => i.id))].filter(id => KIND[id]), s = lit(); return `${b0?.(row, icon) || ''}<p style="margin:12px 0 4px"><b>Ordinary things</b> <span class="dim">· a cup or a broom takes a little of it too</span></p>${L.length ? `<div class="rows">${L.map(id => { const q = BENT[KIND[id]], low = R.sk('rune') < q[1]; return row(icon(id), `${ITEMS[id].name} ${q[2]}`, low ? `Enchanting ${q[1]}` : s ? 'ask it' : 'no lamp', { a: 'charm', id, off: low || !s, sub: q[3] }); }).join('')}</div>` : '<p class="dim">You have nothing with you that would do. A cup, a plate, a candle, a broom, a basket, a bottle, a toy, a pot, a horseshoe, an old key: that kind of thing.</p>'}`; };
  const a0 = X.benchActs; X.benchActs = redo => ({ ...(a0?.(redo) || {}), charm: d => { const n = charm(d.id); if (n) X.toast?.(`${ITEMS[n].name}.`, 'loot'); else X.sfx?.('deny'); redo(); } }); }

// ---------- what they do in your pack ----------
{ const a0 = X.ate; X.ate = d => { a0?.(d); const p = G.player; if (!p || !S.inv) return; if (has('warm')) { R.applyFx(p, ['heal', 2, 15 + round(S.lvl / 2)]); R.applyFx(p, ['resFrost', 10, 300]); } if (has('fresh') && d?.type === 'food') R.applyFx(p, ['fortSt', 12, 420]); }; }
X.keepsFood = () => !!S.inv && has('fresh');
{ const f0 = X.perkFx; X.perkFx = id => (f0?.(id) || 0) + (id === 'feather' && S.inv && has('light') ? 25 : 0) + (id === 'waterBr' && S.inv && has('sea') ? 1 : 0); }
{ const p0 = X.priceK; X.priceK = (n, d) => (p0?.(n, d) || 0) + (S.inv && has('count') ? .04 : 0); }
{ const c0 = X.craftN; X.craftN = (r, n) => { const m = c0?.(r, n) ?? n; return r.st === 'cook' && has('stir') && random() < .35 ? m + 1 : m; }; }
{ const l0 = X.lockpick; X.lockpick = (ob, lk, cb) => l0?.(ob, has('fit') && lk?.lvl > 1 ? { ...lk, lvl: lk.lvl - 1 } : lk, cb); }
{ const e0 = X.elemHit; X.elemHit = (src, tgt, amt, el, o) => { const a = e0?.(src, tgt, amt, el, o) ?? amt, p = G.player; if (tgt !== p || !p || p.dead || a < p.hp || p.hp <= 1 || S.world.shoeDay === dayOf() || !has('luck')) return a; S.world.shoeDay = dayOf(); X.toast?.('Something in your pack has gone very cold. That blow should have killed you.', 'warn'); X.sfx?.('anvil'); FX.burst?.(p.x, p.y + 1.2, p.z, [1, .95, .7], 20, 5); return max(0, p.hp - 1); }; }
on('time', (h, sleeping) => { if (!sleeping || !(h >= 3) || !S.inv || !G.player) return; const d = dayOf(); if (has('dream') && S.world.dreamDay !== d) { S.world.dreamDay = d; const L = Object.keys(S.skills || {}).filter(k => SKILLS[k] && S.skills[k].v > 5 && S.skills[k].v < 90), k = L[hash(d + 'dream') % (L.length || 1)]; if (k) { R.gain(k, 16); setTimeout(() => X.toast?.(`You dreamed that you were doing something well. It was ${SKILLS[k].n}.`, 'skill'), 900); } }
  if (here('sweep').length) { R.applyFx(G.player, ['fortSt', 18, 1200]); R.applyFx(G.player, ['fortHp', 10, 1200]); setTimeout(() => X.toast?.('The floor has been swept, and your boots are standing side by side.'), 1500); } });
// a toy that says good night
on('enter', () => { const c = G.cell; if (!S.world?.kids?.length || !c || openAir(c) || hourOf() < 17 || !has('night')) return; const k = S.world.kids.find(k => k.home && (c.id === k.home || c.id === 'in_' + k.home)); if (!k || k.toyDay === dayOf()) return; k.toyDay = dayOf(); k.heart = min(100, (k.heart || 0) + 3); setTimeout(() => X.toast?.(`Something in your pack has said good night to ${k.n}.`), 1800); });

// ---------- and where you put them down ----------
const here = k => (S.world.drops || []).filter(d => d.cell === G.cell?.id && String(d.item).endsWith('~' + k)), wild = e => e.t === 'mob' && !e.dead && e.hostilePC && !e.def?.person && !e.def?.undead && !e.def?.named && !e.boss && !e.mini && !e.holeBoss && !e.key;
const fires = new Map(); let tC = 0, rung = new WeakSet();
function flames(c, L) { for (const [id, f] of fires) if (f.c !== c || !L.some(d => d.id === id)) { f.c.fires = (f.c.fires || []).filter(q => q !== f.f); fires.delete(id); } for (const d of L) { if (fires.has(d.id)) continue; const y = (d.y ?? c.hgt?.(d.x, d.z) ?? 0) + (/x_candle/.test(d.item) ? .27 : .15), f = { x: d.x, y, z: d.z, s: .11 }; (c.fires ||= []).push(f); fires.set(d.id, { c, f }); } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tC -= dt) > 0) return; tC = .6; const c = G.cell, p = G.player; if (!c || !p || !S.world?.drops) return; const L = here('lamp'), B = here('ring'); if (L.length || fires.size) flames(c, L);
  if (L.length) for (const e of G.ents) if (wild(e) && (e.lvl || 1) <= S.lvl + 8) for (const d of L) if (hypot(e.x - d.x, e.z - d.z) < 13) { if (e.ai?.tgt === p) e.ai.tgt = null; if (e.fx && !e.fx.some(f => f.id === 'fear')) e.fx.push({ id: 'fear', mag: 1, t: 2, a: 0 }); break; }
  if (B.length) for (const e of G.ents) { if (e.t !== 'mob' && e.t !== 'npc' || e.dead || !e.hostilePC || rung.has(e)) continue; const d = B.find(d => hypot(e.x - d.x, e.z - d.z) < 26 && hypot(p.x - d.x, p.z - d.z) < 45); if (!d) continue; rung.add(e); X.sfx?.('bell'); X.toast?.(`${/float/.test(d.item) ? 'The glass float' : 'The bottle'} is ringing. Somebody is coming.`, 'warn', 'ring'); FX.burst?.(d.x, (c.hgt?.(d.x, d.z) || 0) + .4, d.z, [.8, .95, 1], 8, 2); break; } }; }

// ---------- people who have such things themselves ----------
const OWN = {
  marta: ['Is there something about that kettle?', ['Oh, that. Nobody has put it on. It begins when it hears a boot on the step, and it is hardly ever wrong about who takes honey.', 'Hobb did it for me in the winter when I had broken my wrist. In the spring he asked whether he ought to take it out again. I said that there was no hurry. That was six years ago.']],
  hobb: ['Does that stool follow you about?', ['Only in here, and only when I am tired. I asked it for something to sit on, and I did not say where.', 'One must always say where. It is the first thing that one learns, and I have learned it eleven times. If you want to try it, then take something that you use every day. It should be something that you would miss.']],
  mabel: ['Is that an ordinary peel?', ['It was my mother\'s. When a loaf is ready the handle gets warm. I do not know who did it, or whether anybody did. She had it in her hands for forty years, and perhaps it only listened.', 'I did try to burn one, to see what would happen. It knocked on the oven door until I came.']],
  odda: ['Your scales are humming.', ['They cannot be wrong. I paid a great deal for that. I thought that people would like it.', 'They do not. They like to see me put my thumb on it, and then take it away again. So now I put my thumb on, and I take it away, and the scales wait until I have finished.']],
  vibell: ['What is the matter with your iron?', ['It will not burn anything. I went to sleep over it once, with it standing on a shirt. When I woke up it had moved itself on to the brick.', 'It was a present. The one who gave it to me could do that sort of thing, and he never said a word about it. I found out by falling asleep.']],
  wenlock: ['That candle is not getting any shorter.', ['No. It is only the end of one, and it has been the end of one for nine years. I light it, and it burns all night, and in the morning there is as much of it as there was.', 'There was somebody at the Lantern who could do it. She did it for all of us, so that nobody would know which of us she was fond of. We all knew.']],
  corwin: ['Your cup has filled itself up again.', ['Yes. It is very tiresome. I made it in a summer when I was busy, and I have not been able to finish a cup of tea since.', 'You will want to try it yourself now. Then begin with something small, and be polite to it. A sword will do as it is told. A cup has seen you in the mornings.']] };
const wise = () => (S.stats?.charmed || 0) > 0 || mine().length > 0 || R.sk('rune') >= 12;
for (const k in OWN) if (NPCS[k]) topic(k, OWN[k][0], () => wise() && !S.world.flags['oth_' + k], OWN[k][1], () => { S.world.flags['oth_' + k] = 1; S.npc[k] = S.npc[k] || {}; S.npc[k].disp = (S.npc[k].disp || 0) + 3; R.gain('rune', 4); });
// they notice what you have got with you
const SEE = { any: ['There is something humming in your bag. I thought at first that it was me.', 'Has your {x} just moved? No. I expect that I am tired.', 'That is a nice {x}. Is it meant to be doing that?', 'My grandmother had a {x} like that. We were not allowed to be rude in front of it.'], wise: ['You have got a {x} in there that has been spoken to. Kindly, I should say. It sounds quite happy.', 'Who made you that {x}? You did? Then you have the hands for it. Most people ask for too much.'] };
{ const g0 = X.greet; X.greet = k => { const g = g0?.(k); if (g) return g; const n = NPCS[k], M = S.inv && mine(); if (!M?.length || !n || isChild(n) || n.guard) return g; const s = S.npc[k] = S.npc[k] || {}; if (s.humDay && dayOf() - s.humDay < 12 || hash(k + dayOf()) % 7) return g; s.humDay = dayOf(); const m = M[hash(k) % M.length], id = BENT[m][0].find(i => R.itemCount(`${i}~${m}`)), L = ['hobb', 'corwin', 'edda', 'nilly'].includes(k) ? SEE.wise : SEE.any; return L[hash(k + m) % L.length].replace('{x}', ITEMS[id].name.toLowerCase()); }; }
// and some are for sale: at Hobb's, and wherever magic is sold in the Far Lands
{ const s0 = X.stockUp; X.stockUp = (n, st) => { s0?.(n, st); const id = String(n.id); if (!Array.isArray(st.stock) || !(id === 'hobb' || id.startsWith('cshop_') && (n.sells || []).some(q => /^(sc_|w_staff|r_)/.test(q[0])))) return; const K = Object.keys(KIND).filter(i => ITEMS[`${i}~${KIND[i]}`] && BENT[KIND[i]][1] <= 40); for (let i = 0; i < 2; i++) { const b = K[hash(id + dayOf() + i) % K.length], nid = `${b}~${KIND[b]}`; if (!st.stock.some(q => q[0] === nid)) st.stock.push([nid, 1]); } }; }
X.charmTest = { BENT, KIND, charm, has, mine, here, fires, wise, OWN, SEE }; void Gm; void esc; void floor;
