// Wayfarer: wear on weapons and armour, and what fire, frost and storm do to the world (Build 6.8).
//   wear: every blow landed wears the weapon; every blow taken wears a piece of armour; a blocked blow wears the shield.
//     Worn gear still works. Ruined gear (0%) does half its job until a smith mends it, or you use a whetstone (weapon)
//     or an armour kit (armour). Thrown weapons wear faster. Named items last much longer.
//   fire: sets dry ground alight where it lands. The patch burns what stands in it and creeps into grass next to it.
//     Rain puts it out. Burning things set light to things that touch them.
//   frost: three touches of frost inside six seconds (one, if the target is standing in water) freezes a foe solid.
//     The next blow on a frozen foe does double and shatters the ice.
//   storm: if the target is wet (in water, or it is raining) the shock jumps to everything near and staggers it.
import { G, S, X, dist } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { env, cutGrass } from './world.js';
import { Q } from './quests.js';
const { topic } = Q;
// ---------- wear ----------
const W = () => S.wear || (S.wear = {});
export const wearMax = id => { const d = ITEMS[id]; if (!d) return 100; return d.unique ? 500 : Math.round(70 + Math.min(230, (d.val || 0) * .45)) * (d.mat === 'rusty' ? .5 : 1); };
export const cond = id => Math.max(0, 1 - (W()[id] || 0) / wearMax(id));
X.wearK = id => !id || !ITEMS[id] ? 1 : cond(id) <= 0 ? .5 : 1;
X.condOf = id => (ITEMS[id]?.type === 'weapon' && ITEMS[id].wtype !== 'bow') || ITEMS[id]?.type === 'armor' || ITEMS[id]?.type === 'shield' ? cond(id) : null;
function use(id, n) { if (!id || !ITEMS[id]) return; const w = W(), was = cond(id); w[id] = Math.min(wearMax(id), (w[id] || 0) + n); const now = cond(id);
  if (was > 0 && now <= 0) { X.toast?.(`${ITEMS[id].name} is ruined. It does half its work until it is mended.`, 'warn'); X.sfx?.('deny'); } else if (was > .25 && now <= .25) X.toast?.(`${ITEMS[id].name} is wearing thin.`, 'warn'); }
X.wearUse = (what, n, id) => { if (what === 'weapon') use(S.eq.weapon, n); else if (what === 'shield') use(S.eq.shield, n); else if (what === 'thrown') use(id, n); else if (what === 'armor') { const sl = ['head', 'chest', 'legs', 'feet', 'hands', 'back'].filter(k => S.eq[k]); if (sl.length) use(S.eq[sl[(Math.random() * sl.length) | 0]], n); } };
const worn = () => Object.keys(W()).filter(id => W()[id] > 0 && R.itemCount(id) > 0);
const mendCost = () => Math.max(5, Math.round(worn().reduce((a, id) => a + (1 - cond(id)) * (12 + (ITEMS[id].val || 0) * .12), 0)));
X.onUse = id => { if (id === 'k_whet' && S.eq.weapon && W()[S.eq.weapon]) { W()[S.eq.weapon] = Math.max(0, W()[S.eq.weapon] - wearMax(S.eq.weapon) * .4); X.toast?.('The edge comes back.', 'skill'); }
  if (id === 'k_armorkit') for (const k of ['head', 'chest', 'legs', 'feet', 'hands', 'back', 'shield']) { const e = S.eq[k]; if (e && W()[e]) W()[e] = Math.max(0, W()[e] - wearMax(e) * .4); } };
for (const k in NPCS) if ((NPCS[k].buys || []).includes('weapon')) topic(k, 'Mend my gear', () => worn().some(id => cond(id) < .95), () => [`${worn().filter(id => cond(id) < .95).length} pieces, some worse than others. ${mendCost()} coin for the lot.`], null,
  () => [{ t: `Mend it all (${mendCost()} coin)`, then: () => { const c = mendCost(); if (S.gold < c) return { lines: ['You have not got it on you, have you? Come back when you have. I will not start on anybody else\'s.'] }; S.gold -= c; for (const id of worn()) delete W()[id]; X.sfx?.('anvil'); R.gain('smith', 2); return { lines: ['There. It is as good as it was. I did a bit more to the edge, while I had it. I could not leave it like that.'] }; } }, { t: 'Not now.', then: () => null }]);
// ---------- fire on the ground ----------
const burns = c => c.burns || (c.burns = []);
export function ignite(x, z, gen = 0, r = 1.6) { const c = G.cell; if (!c?.outdoor || env.rain > .1) return; const y = c.hgt(x, z); if (c.water != null && y < c.water + .1) return; const B = burns(c); if (B.length > 40 || B.some(b => Math.hypot(b.x - x, b.z - z) < 1.2)) return; B.push({ x, y, z, r, t: 5 + Math.random() * 2, gen, tk: 0, sp: 1 + Math.random() }); }
X.ignite = ignite;
function burnTick(dt) { const c = G.cell, B = c?.burns; if (!B || !B.length) return; const p = G.player;
  for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; b.t -= dt * (env.rain > .1 ? 4 : 1); if (b.t <= 0) { B.splice(i, 1); continue; }
    if (Math.random() < dt * 14) V.fire(b.x + (Math.random() - .5) * b.r, b.y + .1, b.z + (Math.random() - .5) * b.r, .9);
    b.tk -= dt; if (b.tk <= 0) { b.tk = .5; for (const e of G.ents) { if (e.dead || Math.hypot(e.x - b.x, e.z - b.z) > b.r + (e.r || .4) || Math.abs((e.y || 0) - b.y) > 2) continue; if (e === p && p.iframe > 0) continue; C.damage(null, e, e === p ? 3 : 5, { el: 'fire', dot: true, ground: true }); if (!e.fx.some(f => f.id === 'burn')) R.applyFx(e, ['burn', 2, 3]); } }
    b.sp -= dt; if (b.sp <= 0 && b.gen < 3) { b.sp = 99; const cut = cutGrass(b.x, b.z, b.r + 1.2); let n = 0; for (const [gx, , gz] of cut) { if (n++ > 2) break; ignite(gx + (Math.random() - .5), gz + (Math.random() - .5), b.gen + 1); } } } }
// ---------- what the elements do when they land ----------
X.elemHit = (src, tgt, amt, el, o) => {
  if (o.dot && !o.ground) return amt; const c = G.cell, p = G.player, wet = (c?.water != null && tgt.y < c.water + .35) || env.rain > .1 || !!tgt.fx?.some(f => f.id === 'wet');
  if (el === 'fire' && !o.ground) { if (wet) amt *= .7; else ignite(tgt.x, tgt.z); if (tgt.frozenT > 0) { tgt.frozenT = 0; tgt.stun = 0; } tgt.chill = 0; }
  if (el === 'frost') { if (tgt !== p) { tgt.chill = (tgt.chillT > 0 ? tgt.chill || 0 : 0) + (wet ? 3 : 1); tgt.chillT = 6; if (tgt.chill >= 3 && !(tgt.frozenT > 0)) { const nm = tgt.def?.named; tgt.frozenT = nm ? 1.2 : 3; tgt.stun = Math.max(tgt.stun || 0, tgt.frozenT); tgt.act = null; tgt.chill = 0; V.burst(tgt.x, tgt.y + 1, tgt.z, [.7, .9, 1], 12, 4); if (src === p) X.toast?.('Frozen solid. Hit it.', 'skill', 'frozen'); } } for (const b of c?.burns || []) if (Math.hypot(b.x - tgt.x, b.z - tgt.z) < 3) b.t = 0; }
  if (el === 'storm' && wet && !o.chain) { amt *= 1.3; let n = 0; for (const e of G.ents) { if (e === tgt || e === src || e.dead || n >= 4 || dist(e, tgt) > 6) continue; if (src === p && (e.team === 'summon' || e.follower)) continue; n++; V.magic?.((e.x + tgt.x) / 2, e.y + 1, (e.z + tgt.z) / 2, [.8, .8, 1], 4, .5); C.damage(src, e, amt * .5, { el: 'storm', magic: true, chain: true, stagger: .6 }); } if (tgt.ai && !tgt.def?.named) { tgt.stun = Math.max(tgt.stun || 0, .8); tgt.act = null; } if (n && src === p) X.toast?.('The water carries it.', 'skill', 'chain'); }
  return amt; };
// burning things light what they touch; frozen things thaw
let tS = 0;
X.fightTick = dt => { burnTick(dt); for (const e of G.ents) { if (e.chillT > 0) e.chillT -= dt; if (e.frozenT > 0) { e.frozenT -= dt; if (Math.random() < dt * 6) V.magic?.(e.x, e.y + 1, e.z, [.7, .9, 1], 1, .3); } }
  if ((tS -= dt) > 0) return; tS = .6; const c = G.cell; if (!c?.outdoor || env.rain > .1) return; for (const e of G.ents) if (!e.dead && e.fx?.some(f => f.id === 'burn') && Math.random() < .35) ignite(e.x, e.z, 1, 1.2); };
X.elemTest = { ignite, burns: () => G.cell.burns || [], cond, wearMax, W, mendCost };
