// Wayfarer: the perks do what they say (Build 17.2). A check of the whole game found twenty-seven perks that could be taken and did nothing:
// their words were from before you chose perks yourself. Each of them acts now. Some of it is here, and the rest is in the place it belongs:
// combat.js (disarming, the thrust that cannot be blocked, the shield bash, blows from the air and from the saddle), rules.js and grades.js
// (what the benches need and what comes off them, the second rune), frame.js and screens.js (pockets), game.js (swimming and sailing).
import { G, S, X, on, dayOf, clamp, pick } from './core.js';
import { ITEMS, EFFECTS } from './data.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { MAPN } from './ui.js';
import { V } from './vfx.js';
import { chunks } from './world.js';

const has = R.hasPerk, { sin, cos, abs, hypot, atan2, max, min } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z);

// ---------- Smithing and Leatherwork: the metal you know ----------
// Steel, silver, kilnsteel and ironbark: a bar (or two hides) less, and a better chance of a fine piece. The benches read `need`, so it answers for itself.
const METAL = [['g_steel', 'smith', 1, 1], ['g_silver', 'smith', 3, 1], ['g_kiln', 'smith', 3, 1]];
for (const r of R.RECIPES) { const full = r.need, bark = r.st === 'tan' && /bark/.test(r.out[0]), m = r.st === 'smith' && METAL.find(q => full.some(([id, n]) => id === q[0] && n >= 2)), rule = m || (bark ? ['m_leather', 'leather', 3, 2] : null); if (!rule || r.out[0] === rule[0]) continue;
  const less = full.map(([id, n]) => id === rule[0] ? [id, max(1, n - rule[3])] : [id, n]); r.eased = [rule[1], rule[2]]; Object.defineProperty(r, 'need', { configurable: true, enumerable: true, get: () => S.perks && has(rule[1], rule[2]) ? less : full }); }
X.craftEase = r => r.eased && has(...r.eased) ? 18 : 0;
// Lampwrought: silver, and a spirit that agrees to stay in it
for (const [w, n] of [['dagger', 1], ['sword', 2], ['axe', 2], ['mace', 3], ['spear', 1]]) { const id = `w_${w}_lamp`; if (ITEMS[id] && !R.RECIPES.some(r => r.out[0] === id)) R.RECIPES.push({ st: 'smith', out: [id, 1], need: [['g_silver', n + 1], ['wicklamp_lit3', 1], ['m_leather', 1]], lv: 85, xp: 40 + n * 6, perk: 4 }); }
// studded and hardened work
for (const [id, need, lv, xp] of [['a_coat_studded', [['m_leather', 5], ['g_iron', 1]], 30, 16], ['a_legs_dark', [['m_leather', 4], ['m_dye', 1]], 35, 16], ['a_coat_hunter', [['m_leather', 4], ['m_hide', 2]], 30, 15], ['a_coat_dark', [['m_leather', 6], ['m_dye', 1], ['g_steel', 1]], 45, 22]]) if (ITEMS[id] && need.every(([k]) => ITEMS[k]) && !R.RECIPES.some(r => r.out[0] === id)) R.RECIPES.push({ st: 'tan', out: [id, 1], need, lv, xp, perk: 1 });

// ---------- Cooking ----------
const POT = /^f_(stew|huntpot|emberstew|duskcap|chowder|beans)$/, BIG = /^f_(feast|ham|pie|pikepie|roastduck|honeycake|sunbread)$/, MEAL = /^f_(?!apple|harryapple|turnip|egg$|meat$|fish$|duck$|eel$|pike$|plum|pear|orange|melon|coconut|cactus|cheese)/;
{ const was = X.craftN; X.craftN = (r, n) => { n = was ? was(r, n) : n; if (r.st === 'cook' && (POT.test(r.out[0]) && has('cooking', 1) || BIG.test(r.out[0]) && has('cooking', 3))) n *= 2; return n; }; }
const BLESS = [['fortHp', 14, 240], ['fortSt', 16, 240], ['fortMp', 14, 240], ['swift', 4, 180], ['regen', 1, 60], ['resFrost', 18, 240], ['resFire', 18, 240], ['resPoison', 25, 240], ['feather', 20, 240], ['fortDmg', 5, 180]];
{ const was = X.ate; X.ate = d => { was?.(d); if (!has('cooking', 4) || !MEAL.test(d.id) || d.raw) return; const f = pick(BLESS.filter(q => EFFECTS[q[0]] && !(d.fx || []).some(e => e[0] === q[0]))); if (!f) return; R.applyFx(G.player, f); X.toast?.(`It sits well. ${EFFECTS[f[0]].n}, for a while.`, 'skill'); }; }

// ---------- Heavy Armour: you are harder to stop ----------
let stunWas = 0; const steady = p => { const s = p.stun || 0; if (s > stunWas + .05 && has('heavy', 2) && R.armorKinds().heavy >= 2) p.stun = stunWas + (s - stunWas) * .35; stunWas = max(0, p.stun || 0); };

// ---------- Sneak: out of sight, and gone ----------
let unseen = 0; function vanish(p, dt) { if (!p.sneak || !has('sneak', 4) || !(G.combatT > 0)) { unseen = 0; return; } const after = G.ents.filter(e => !e.dead && e !== p && e.ai?.tgt === p && dist(e, p) < 45); if (!after.length) { unseen = 0; return; }
  if (after.some(e => dist(e, p) < 3.2 || !G.cell.col.blocked(e.x, e.z, p.x, p.z) && dist(e, p) < 26)) { unseen = 0; return; } unseen += dt; if (unseen < 1.1) return; unseen = 0;
  for (const e of after) { e.ai.tgt = null; e.ai.alertT = 0; e.act = null; if (e.t !== 'npc') e.hostilePC = e.def?.team !== 'tame' && e.hostilePC; e.distractT = G.time + 6; } G.combatT = 0; G.threat = false; G.lockOn = null; V.puff?.(p.x, p.y + 1, p.z, 8, [.5, .55, .65], .5); X.toast?.('They have lost you.', 'skill', 'vanish'); R.gain('sneak', 6); }

// ---------- Lockpicking: any trap ----------
// Underground every trap has something that can be undone, if you know where to put your hands. What you have undone stays undone.
function traps(c) { const T = c.dv, st = S.world.dv?.[c.id]; if (!T || c.trapsUp) return; c.trapsUp = 1; const say = { spikes: ['The Spikes in the Floor', 'Something under the plate goes slack. The spikes stay where they are.'], darts: ['A Dart Plate', 'You lift the plate a finger, and take out what is under it.'], blades: ['The Blade on Its Chain', 'You find the pin, and pull it. The blade comes to rest against the wall.'] };
  for (const k of ['spikes', 'darts', 'blades']) for (const [i, t] of T[k].slice().entries()) { const id = `${c.id}_${k}${i}`, off = () => { T[k] = T[k].filter(q => q !== t); if (t.m) { if (k === 'spikes') t.m.position.y = -1.3; else t.m.visible = false; } }; if (st?.s?.['x' + k + i]) { off(); continue; }
    c.objs.push({ kind: 'touch', id, trap: 1, x: t.x, y: 0, z: t.z, get r() { return !this.done && S.perks && has('lock', 3) ? k === 'blades' ? 2.6 : 3.1 : 0; }, name: say[k][0], verb: 'Undo it', act() { this.done = 1; off(); const w = S.world.dv || (S.world.dv = {}), q = w[c.id] || (w[c.id] = { g: {}, k: {}, b: {}, s: {} }); q.s['x' + k + i] = 1; X.sfx?.('lock'); R.gain('lock', 5); X.toast?.(say[k][1], 'skill'); } }); } }

// ---------- Pickpocket: what they are wearing, and what is in their hand ----------
const SLOT = { head: 'head', chest: 'body', legs: 'legs', feet: 'feet', hands: 'hands', back: 'back' }, nst = e => S.npc[e.key] || (S.npc[e.key] = {});
const gearId = (e, slot) => { const g = e.npc?.gear?.[slot], id = typeof g === 'string' ? g : null; return id && ITEMS[id] && !ITEMS[id].quest && !(nst(e).bare || []).includes(slot) ? id : null; };
const odds = (e, slot, id) => Math.round(clamp(14 + R.sk('pick') * .8 + R.sk('sneak') * .15 - ITEMS[id].wt * 3 + (e.asleep ? 34 : 0) - (slot === 'weapon' ? 8 : 0), 3, 92));
const wearing = e => { if (!e.npc || e.npc.kind) return []; const out = []; if (has('pick', 3)) for (const s in SLOT) { const id = gearId(e, s); if (id) out.push([s, id]); } if (has('pick', 4)) { const id = gearId(e, 'weapon'); if (id) out.unshift(['weapon', id]); } return out; };
X.wearRows = (e, row, icon) => { const l = wearing(e); return l.length ? `<p class="dim" style="margin:10px 0 4px">On them</p><div class="rows">${l.map(([s, id]) => row(icon(id), ITEMS[id].name, `${odds(e, s, id)}%`, { a: 'strip', id: s, sub: s === 'weapon' ? 'in the hand' : `on the ${SLOT[s]}`, col: 'var(--red)' })).join('')}</div>` : ''; };
X.strip = (e, slot, fail) => { const id = gearId(e, slot); if (!id) return; if (Math.random() * 100 >= odds(e, slot, id)) return fail(ITEMS[id].val); const st = nst(e); (st.bare = st.bare || []).push(slot); st.bareDay = dayOf(); R.addItem(id, 1, { owner: e.key, id: slot }); R.gain('pick', 14 + ITEMS[id].val * .05); Gm.commit('pickpocket', ITEMS[id].val, null, e); X.sfx?.('pick'); X.toast?.(`${ITEMS[id].name}. They have not noticed yet.`, 'loot'); dressAs(e); X.pickpocket(e); };
// somebody is seen without what has been taken from them, until they have bought another (a week)
function dressAs(e) { const st = nst(e), b = st.bare || []; e.bared = b.length; const g = { ...(e.model?.gear || {}) }; for (const s of b) delete g[s]; if (b.includes('weapon')) e.npc = { ...e.npc, gear: { ...e.npc.gear, weapon: null } }; X.reclothe?.(e, g); }
let tBare = 0; function bareTick(dt) { if ((tBare -= dt) > 0) return; tBare = .8; for (const e of G.ents) { if (e.t !== 'npc' || e.dead) continue; const st = S.npc[e.key]; if (!st?.bare?.length) continue; if (dayOf() - (st.bareDay || 0) > 6) { delete st.bare; continue; } if (e.bared !== st.bare.length) dressAs(e); } }
// ---------- a weapon struck out of a hand (combat.js calls it) ----------
X.disarm = e => { const g = e.model?.gear; if (!g?.weapon || e.def?.named || e.mini || e.unarmed || e.model.kind !== 'human') return false; const id = e.t === 'npc' ? e.npc.gear?.weapon : e.def?.gear?.weapon || e.def?.model?.[2]?.weapon; e.unarmed = 1; const a = { ...g }; delete a.weapon; X.reclothe?.(e, a);
  if (e.t === 'npc') e.npc = { ...e.npc, gear: { ...e.npc.gear, weapon: null } }; else e.def = { ...e.def, dmg: (e.def.dmg || 8) * .5, ai: /archer|caster/.test(e.def.ai || '') ? 'melee' : e.def.ai };
  if (typeof id === 'string' && ITEMS[id]) Gm.dropItem(id, 1, e.x + (Math.random() - .5) * 2.4, e.z + (Math.random() - .5) * 2.4, true); X.sfx?.('anvil'); V.burst(e.x, (e.y || 0) + 1.2, e.z, [1, .95, .7], 14, 6); X.toast?.('You strike the weapon out of their hand.', 'skill', 'disarm'); return true; };

// ---------- Speech: people tell you more ----------
X.tellPlace = () => { const c = G.cell; if (c?.far?.spots) { const F = S.world.far?.lands?.[c.id], A = c.far.spots.map((s, i) => [i, s]).filter(([i]) => i < 5 && !(((F?.saw || 0) | (F?.told || 0)) >> i & 1)); if (!F || !A.length) return []; const [i, s] = pick(A); F.told = (F.told || 0) | 1 << i; return [`Have you been out to ${s.name}? Give me your map. I will put it on for you.`]; }
  const sp = G.cells.vale?.spots; if (!sp || c?.id !== 'vale' && !c?.id?.startsWith('in_')) return []; const p = c.outdoor ? G.player : c.backTo || G.player, T = S.world.told || (S.world.told = {}), A = Object.keys(MAPN).filter(k => sp[k] && !S.world.found[k] && !T[k]).map(k => [k, hypot(sp[k].x - p.x, sp[k].z - p.z)]).sort((a, b) => a[1] - b[1]).slice(0, 4); if (!A.length) return []; const [k] = pick(A), s = sp[k], a = atan2(s.x - p.x, -(s.z - p.z)), D = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; T[k] = 1;
  return [`Do you know ${MAPN[k]}? It is ${D[(Math.round(a / (Math.PI / 4)) + 8) % 8]} of here. Give me your map, and I will show you where.`]; };

// ---------- Foraging: what is worth picking, from far off ----------
let tGl = 0; function glints(p, dt) { if ((tGl -= dt) > 0) return; tGl = .22; if (!has('forage', 3) || !G.cell?.outdoor) return; const A = []; if (G.cell.id === 'vale') { for (const ch of chunks) { if (!ch.built || abs(ch.x0 + 20 - p.x) > 90 || abs(ch.z0 + 20 - p.z) > 90) continue; for (const q of ch.plants) if (q.mesh?.visible) A.push(q); } } else for (const o of G.cell.objs) if (o.kind === 'plant' && o.plant?.mesh?.visible !== false) A.push(o);
  const near = A.filter(q => { const d = hypot(q.x - p.x, q.z - p.z); return d > 3 && d < 48; }); for (let i = 0; i < min(3, near.length); i++) { const q = near[(Math.random() * near.length) | 0], y = q.y ?? G.cell.hgt(q.x, q.z); V.magic?.(q.x + (Math.random() - .5) * .4, y + .5 + Math.random() * .5, q.z + (Math.random() - .5) * .4, [.95, 1, .55], 1, .5); } }

// ---------- Riding: a rest, not a labour ----------
const saddleRest = (p, dt) => { if (!p.ride || !has('ride', 2) || G.combatT > 0) return; p.st = min(R.maxSt(), p.st + dt * 6); p.hp = min(R.maxHp(), p.hp + dt * R.maxHp() * .006); };

{ const was = X.questTick; X.questTick = dt => { was?.(dt); const p = G.player; if (!p || p.dead || !S.perks) return; steady(p); vanish(p, dt); saddleRest(p, dt); glints(p, dt); bareTick(dt); }; }
on('enter', () => { const c = G.cell; if (c?.dv) traps(c); unseen = 0; stunWas = 0; });
X.perkWorkTest = { traps, vanish, wearing, dressAs, odds, METAL };
