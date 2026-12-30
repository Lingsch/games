// Wayfarer: fighting. Real swings that hit what is in front of them, blocks, bows, spells, and what everything
// else does about it: beasts, raiders, the risen, the Watch. Also who notices you, which is most of sneaking.
import { react } from './react.js';
import * as THREE from './three.js';
import { G, S, X, TAU, clamp, rnd, pick, angDiff, dist, emit, dayOf } from './core.js';
import { ITEMS, MOBS, SPELLS, TIER_NEED, EFFECTS, ELEMENTAL, SKILLS } from './data.js';
import * as R from './rules.js';
import { V } from './vfx.js';
import { flash } from './chars.js';
import { SPELLART } from './clips.js';
import { M } from './toon.js';
import { env, cutGrass } from './world.js';
import * as Gm from './game.js';
import { isChild, kid } from './kidtalk.js';

const P = () => G.player;
export const clearSight = (a, b) => !b.gone && !G.cell?.col?.blocksBlow?.(a, b);
const openBlow = (a, b) => Math.abs((a.y || 0) - (b.y || 0)) <= 2.2 && clearSight(a, b);
export const canAim = (p, e, range, allowSummons = false) =>
  e !== p && !e.dead && !e.yielded && (allowSummons || (e.team !== 'summon' && !e.follower && !e.dog)) &&
  dist(p, e) <= range && clearSight(p, e);
const fxHas = (e, id) => e.fx.some(f => f.id === id);
const fxMag = (e, id) => R.fxSum(e.fx, id);
const AGGRO = { beast: 1, undead: 1, gilt: 1, choir: 1, poach: 1 };
// would a attack b on sight?
export function hostile(a, b) {
  if (a === b || a.dead || b.dead || a.yielded || b.yielded || fxHas(a, 'calm')) return false; if (a.t !== 'pc' && fxHas(a, 'frenzy')) return true; const ta = a.team, tb = b.team, p = P();
  if (ta === 'summon') return tb !== 'pc' && tb !== 'summon' && !b.brawl && (b.hostilePC || (AGGRO[tb] && !disguised(b)) || b === p.lastHit);
  if (tb === 'summon') return !a.brawl && (hostile(a, p) || !!AGGRO[ta]);
  if (tb === 'pc') return !!a.hostilePC || (AGGRO[ta] && !disguised(a) && !X.leaveBe?.(a));
  if (ta === 'pc') return !!b.hostilePC || !!AGGRO[tb];
  if (ta === 'law' || ta === 'free') return !!AGGRO[tb] && (a.npc?.fight || a.def?.townguard || false) && !(tb === 'choir' && !b.hostilePC && !b.revealed);
  if (AGGRO[ta]) return (tb === 'law' || tb === 'free') && ta !== 'choir' && (ta !== 'beast' || b.t === 'npc');
  return false;
}
// wearing their colours (or being one of them) keeps you from being attacked on sight
const disguised = a => { const f = a.def?.faction; return !!f && (S.fac[f] > 0 || (R.wearing(f) && !a.hostilePC && dist(a, P()) > 2.6)); };
export function lightAt(p) {
  const c = G.cell; let l = c.outdoor ? 1 - env.night * .62 : (c.amb?.near < 20 ? .5 : .85); if (S.eq.light || fxHas(p, 'light')) return 1.15;
  if (l < .9) { for (const f of c.fires || []) if (Math.hypot(f.x - p.x, f.z - p.z) < 7) return 1; if (c.outdoor) for (const q of c.lamps) if (!S.world.lampsOut[q.id] && Math.hypot(q.x - p.x, q.z - p.z) < 8.5) return 1; }
  return l;
}
// can e notice t?
export function perceives(e, t) { if (S.cheat?.ghost && t === P() && !(e.ai?.tgt === t)) return false;
  if (e.dead || e.asleep || fxHas(e, 'hold')) return false; const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz); let range = e.def?.aggro || (e.t === 'npc' ? 24 : e.def?.ai === 'timid' ? 13 : 17); if (e.distractT > G.time) range *= .4; if (fxHas(e, 'blind')) range *= .3;
  if (t === P()) { let k = .4 + .6 * Math.min(1, lightAt(t)); const sp = t.an.speed;
    if (t.sneak) { k *= 1 - R.sk('sneak') * .0056; if (sp < .3) k *= .68; else if (sp > 3 && !R.hasPerk('sneak', 3)) k *= 1.5; }
    if (fxHas(t, 'invis')) k *= .1; if (t.barrel) k *= sp < .25 ? 0 : .45; const ak = R.armorKinds(); if (!R.hasPerk('sneak', 2)) k *= 1 + ak.heavy * .07; k *= (X.noiseK?.() ?? 1) * (X.seenBy?.(e) ?? 1); range *= k;      // nobody looks twice at a barrel standing still
    const noise = fxHas(t, 'muffle') || (t.sneak && R.hasPerk('sneak', 2)) ? 0 : sp > 5.6 ? 9 : sp > 1 ? (t.sneak ? 2 : 5) : t.act && !t.sneak ? 6 : 0; if (d < noise) return true; }
  if (d > range) return false; if ((d > 1.8 || (t === P() && t.sneak)) && Math.abs(angDiff(e.yaw, Math.atan2(dx, dz))) > 1.8) return false;      // a creeper behind you is not seen, however close
  // Thin portcullises can fall between the usual sight samples.
  if (G.cell.dv?.discovery) return !G.cell.col.blocksBlow(e, t);
  return !G.cell.col.blocked(e.x, e.z, t.x, t.z);
}

// ---------- harm ----------
// o: { el, melee, ranged, magic, silver, pierce, power, fx, kb, sneak, dot }
// Nothing can hurt a child (17.3): they are out of the way before it lands, and they go and tell somebody. Little Wat
// is dead already, and one end of his story is a blow, so he is not counted.
function spared(e) { e.alarm = 14; e.ai.tgt = null; if ((e.tellCd || 0) > G.time) return; e.tellCd = G.time + 15; Gm.bark(e, kid(e.key, 'mam')); Gm.commit('assault', 0, e); }
export function damage(src, tgt, amt, o = {}) { if (tgt.kid) return 0;      // a child of your own (cradle.js)
  if (tgt.t === 'npc' && isChild(tgt.npc) && !tgt.npc.look.kind) { if (src === P() && !o.dot && amt > 0) spared(tgt); return 0; }
  if (tgt.dead || amt <= 0 && !o.fx) return 0; const ch = S.cheat; if (ch) { if (tgt === P() && ch.god) return 0; if (src === P() && ch.oneHit && tgt !== P()) { amt = Math.max(amt, (tgt.hp + 50) * 5); o = { ...o, magic: true }; } }      // the testing menu
  const p = P(), el = o.el || 'phys', d = tgt.def || {};
  if (tgt !== p) {
    if (d.ghostly && el === 'phys' && !o.silver && !o.magic) { if (src === p) X.toast?.('It goes straight through. You need silver, or else magic.', 'warn', 'ghost'); V.puff(tgt.x, tgt.y + 1.2, tgt.z, 3, [.7, .9, 1], .4); return 0; }
    if (d.undead && (o.silver || el === 'holy')) amt *= 1.5; if (d.weakFire && el === 'fire') amt *= 1.6; if (d.undead && el === 'shadow') amt *= .5; if (o.only === 'undead' && !d.undead) amt *= .15;
    const ar = (tgt.t === 'npc' ? (ITEMS[tgt.npc.gear?.chest]?.ar || 2) * 1.3 : d.person ? (ITEMS[d.model?.[2]?.chest]?.ar || 2) * 1.2 : (d.lvl || 1) * .8) + fxMag(tgt, 'armor');
    if (el === 'phys') amt *= 1 - Math.min(.75, ar * .012 * (1 - (o.pierce || 0)));
    if (el === 'phys' && tgt.model.gear?.shield && !o.sneak && !o.unblock && !tgt.act && src && Math.abs(angDiff(tgt.yaw, Math.atan2(src.x - tgt.x, src.z - tgt.z))) < 1.1 && !(tgt.stun > 0)) { if (o.brk || o.power || (tgt.def?.wall && o.stagger)) { tgt.stun = Math.max(tgt.stun || 0, tgt.def?.wall ? 1.8 : 1); tgt.act = null; react(tgt, 'break'); X.impact?.('break', src, tgt); if (src === p) X.toast?.('Guard broken.', 'skill', 'gbreak'); V.burst(tgt.x, tgt.y + 1.2, tgt.z, [1, .8, .4], 10, 5); } else if (tgt.def?.wall || Math.random() < (src === p ? .7 : .28)) { amt *= tgt.def?.wall ? .04 : .15; V.block(tgt.x, tgt.y + 1.2, tgt.z); react(tgt, 'hit'); X.impact?.('guard', src, tgt); X.sfx?.('block'); if (src === p) { X.toast?.(tgt.def?.wall ? 'A shield-bearer. Nothing gets past the front: break the guard with a held blow, stagger them, or get round the side.' : 'Blocked. Break the guard with a held blow, or get behind.', '', 'shieldtip'); if (tgt.def?.wall) X.hint?.('shieldwall', 'Shield-bearers', 'A shield-bearer blocks every blow from the front. Hold the attack for a heavy blow to break the guard, stagger them (hammers, maces, a thrown pot), or dodge round to the side or back.'); } } }
    if (tgt.tally > 0 && src === p && !o.dot && amt > 0 && X.tallyHit) amt = X.tallyHit(tgt, amt);      // a mark (reckon.js)
    if (src === p) { p.lastHit = tgt; if (tgt.brawl && X.brawlHit) { const r = X.brawlHit(tgt, amt, o); amt = r.amt; if (r.foul && !o.dot) provoke(tgt); } else if (!o.dot) provoke(tgt); }
    else if (src && !tgt.ai.tgt) tgt.ai.tgt = src;
    if (src) tgt.lastBy = src;
  } else {
    if (p.iframe > 0) return 0; if (src?.brawl && X.brawlDmg) amt = X.brawlDmg(src); amt *= [.6, 1, 1.45][S.opts?.diff ?? 1];      // System: fights gentle, fair or cruel
    if (el === 'phys') { let ar = R.armorRating(); amt *= 1 - Math.min(.8, ar * .012); const ak = R.armorKinds(); if (ak.heavy) R.gain('heavy', .5 + ak.heavy * .25); if (ak.light) R.gain('light', .5 + ak.light * .25);
      if ((R.hasPerk('light', 3) && ak.light >= 3 && Math.random() < .1) || X.slipBlow?.(ak)) { X.toast?.('You slip the blow.', '', 'slip'); return 0; } }
    else if (el === 'fire') amt *= 1 - Math.min(.8, R.fxP('resFire') / 100); else if (el === 'frost') amt *= 1 - Math.min(.8, R.fxP('resFrost') / 100);
    if (fxHas(p, 'stoneform')) amt *= .6; if (el === 'phys' && amt > 0) X.wearUse?.('armor', 1);
    if (p.blocking && p.st > 0 && src && (o.melee || (o.ranged && R.hasPerk('block', 3))) && Math.abs(angDiff(p.yaw, o.incoming ?? Math.atan2(src.x - p.x, src.z - p.z))) < 1.25) {
      const sh = ITEMS[S.eq.shield], red = clamp(.42 + R.sk('block') * .0042 + (sh ? sh.ar * .012 : 0), 0, .92), cost = amt * (R.hasPerk('block', 1) ? .4 : .62);
      // A red blow costs twice the stamina and gets through half the guard.
      const stamina = p.st;
      amt *= 1 - red * (o.heavy ? .5 : 1); p.st = Math.max(0, stamina - cost * (o.heavy ? 2 : 1)); R.gain('block', 1.6 + amt * .05); V.block(p.x + Math.sin(p.yaw) * .5, p.y + 1.2, p.z + Math.cos(p.yaw) * .5); react(p, 'hit'); X.impact?.('guard', src, p); X.sfx?.('block');
      if (o.melee && p.blockT < (R.hasPerk('block', 2) ? .32 : .22) && src.ai) { src.stun = src.def?.named ? .7 : 1.6; src.act = null; react(src, 'parry'); X.impact?.('parry', src, p); p.st = Math.min(R.maxSt(), stamina + 8); G.hitStop = .1; V.burst(p.x + Math.sin(p.yaw) * .6, p.y + 1.2, p.z + Math.cos(p.yaw) * .6, [1, 1, .7], 14, 6); X.toast?.('Parried.', 'skill', 'parry'); X.sfx?.('anvil'); R.gain('block', 5); S.stats.parries = (S.stats.parries || 0) + 1;
        G.combatT = 8;
        return 0; // The blade never touched us, including any poison on it.
      }
      X.wearUse?.('shield', 1);
      if (p.st <= 0) { p.blocking = false; p.stun = .7; react(p, 'break'); X.impact?.('break', src, p); X.toast?.('Your guard breaks.', 'warn', 'guard'); } o.kb = 0; }
    const w = fxMag(p, 'ward'); if (w > 0) { const f = p.fx.find(f => f.id === 'ward'), a = Math.min(f.mag, amt); f.mag -= a; amt -= a; if (f.mag <= 0) p.fx.splice(p.fx.indexOf(f), 1); V.burst(p.x, p.y + 1, p.z, [.9, .95, 1], 6, 2); }
    if (R.hasPerk('heavy', 4) && o.melee && src && src !== p) damage(null, src, amt * .1, { el: 'phys' });
    G.combatT = 8;
  }
  if (src === p && tgt !== p && o.melee && !o.power && !o.sneak && !o.stagger && el === 'phys' && (tgt.def?.hp || 0) >= 140 && !tgt.def?.named && !(tgt.stun > 0)) { amt *= tgt.stairFight ? .76 : .55; X.toast?.('Thick hide. Stagger it with a finisher or a held blow, then hit it.', '', 'hidetip'); }
  amt = X.elemHit?.(src, tgt, amt, el, o) ?? amt;
  amt = Math.max(0, amt); if (src?.brawl && tgt === p) amt = Math.min(amt, Math.max(0, p.hp - 1)); if (tgt.brawl && src === p) amt = Math.min(amt, Math.max(0, tgt.hp - 1)); if (tgt.dog && tgt.hp - amt < 1) { X.dogBolt?.(tgt); return 0; }      // Muddle does not die; he goes home
  tgt.hp -= amt; if (tgt === p && amt > 0) G.shake = Math.max(G.shake || 0, Math.min(1, .3 + amt / R.maxHp() * 3)); tgt.hurt = Math.min(1, .5 + amt / tgt.hpMax * 2); tgt.flashT = .09; if (tgt.ai) tgt.ai.alertT = 8;
  if (amt > 0 && !o.dot) { V.hit(tgt.x, tgt.y + (tgt.h || 1.6) * .6, tgt.z, el === 'fire' ? [1, .6, .2] : el === 'frost' ? [.7, .9, 1] : el === 'shadow' ? [.75, .5, 1] : el === 'holy' ? [1, 1, .7] : [1, .95, .6]); if (tgt === p) { X.sfx?.('hurt'); if (o.melee) X.hitSound?.(stuffOf(p), o.heavy); } else if (o.melee) X.hitSound?.(stuffOf(tgt), o.power || o.big, o.edge); else X.sfx?.('hit'); }
  if (o.fx) for (const f of o.fx) { if (f[0] === 'calm' || f[0] === 'fear' || f[0] === 'hold' || f[0] === 'charm' || f[0] === 'bindspirit') { if (tgt !== p) tgt.fx.push({ id: f[0], mag: f[1], t: f[2] * (d.named ? .4 : 1), a: 0 }); } else R.applyFx(tgt, f, src); }
  if (o.kb && src && !d.named) { const a = Math.atan2(tgt.x - src.x, tgt.z - src.z); tgt.vx = (tgt.vx || 0) + Math.sin(a) * o.kb * 4; tgt.vz = (tgt.vz || 0) + Math.cos(a) * o.kb * 4; tgt.kbT = .18; }
  if (src && src !== tgt) tgt.hurtA = angDiff(tgt.yaw || 0, Math.atan2(src.x - tgt.x, src.z - tgt.z));
  if (o.stagger && tgt.ai && !d.named) { const was = tgt.stun || 0; tgt.stun = Math.max(was, o.stagger); tgt.act = null; if (tgt.stun > was && tgt.rx?.what !== 'break') react(tgt, 'stagger', tgt.hurtA); }
  if (tgt === p && src?.brawl) X.brawlCheck?.();
  if (tgt.hp <= 0) kill(tgt, src);
  return amt;
}
// what it sounds like to hit him
function stuffOf(e) { const k = e === P() ? '' : e.mk || ''; if (e !== P() && e.def?.model?.[1]?.kind === 'skeleton' || /skel|bonegiant|crab|scorpion/.test(k)) return 'bone'; if (/wreck|sapling|tree|greenfather|scarecrow/.test(k)) return 'wood'; if (/golem|titan|stone|magma/.test(k)) return 'stone'; if (e.model?.gear?.chest?.cls === 'heavy' || /rust|engine|gilt|warden/.test(k)) return 'metal'; return 'flesh'; }
// hitting someone who was not fighting you has consequences
function provoke(t) {
  const p = P(); if (t.team === 'summon' || t.dead) return; t.ai.tgt = p; t.ai.alertT = 10; t.yielded = false;
  if (t.hostilePC || hostile(t, p)) { t.hostilePC = true; return; }
  t.hostilePC = true; X.provoked?.(t); if (t.t === 'npc') { (S.npc[t.key] = S.npc[t.key] || {}).hostile = 1; Gm.commit('assault', 0, t); Gm.bark(t, t.npc.fight ? pick(['Right. You asked.', 'Wrong choice.', 'Guards!']) : pick(['Help! Help!', 'Murder!', 'Get away from me!']));
    for (const e of G.ents) if (e !== t && e.t === 'npc' && !e.dead && dist(e, t) < 30 && e.npc.faction === t.npc.faction && e.npc.fight && !e.follower && (t.npc.guard || !e.npc.guard)) { e.hostilePC = true; (S.npc[e.key] = S.npc[e.key] || {}).hostile = 1; } }
  else if (t.def?.owned) Gm.commit('livestock', 5, null);
  if (t.t === 'npc') for (const e of G.ents) if (e.def?.guards === t.key && !e.dead && dist(e, t) < 40) { e.hostilePC = true; e.ai.tgt = p; }      // a hound minds its master
  if (t.def?.guards) { const m = G.ents.find(e => e.key === t.def.guards && !e.dead && dist(e, t) < 40); if (m && !m.hostilePC) { m.hostilePC = true; (S.npc[m.key] = S.npc[m.key] || {}).hostile = 1; Gm.bark(m, 'That is my dog! What are you doing?'); } }
  else if (t.def?.faction) for (const e of G.ents) if (e.def?.faction === t.def.faction && dist(e, t) < 30) { e.hostilePC = true; e.revealed = true; }
}
// An examined pocket or a shop with a live inventory is authoritative.
// Rebuilding it from the templates would undo a theft or sale. Keep the
// usual small sample of merchandise, plus all identifiable property.
function personalEffects(e, st) {
  const n = e.npc;
  for (const [id, count, origins] of st.pocket || n.pocket || []) {
    if (count > 0) R.putRow(e.loot, id, count, origins);
  }
  if (!st.pocket || st.pocketTrade) {
    const coins = Math.min(st.gold ?? Infinity, Math.round((n.gold || 12) * (.3 + Math.random() * .4)));
    if (coins > 0) R.putRow(e.loot, 'gold', coins);
    if (st.gold != null) st.gold -= coins;
  }
  st.pocket = [];
  delete st.pocketTrade;
  st.hot = 0;
  const stock = st.stock || (X.shopClosed?.(n) ? [] : n.sells || []);
  for (const [i, row] of stock.entries()) {
    const [id, count, origins] = row;
    const take = Math.max(i < 4 ? Math.min(count, 2) : 0, origins?.length || 0);
    if (!take) continue;
    R.putRow(e.loot, id, take, origins);
    if (st.stock) { row[1] -= take; row.length = 2; }
  }
}
export function kill(e, src) {
  if (e.dead) return; const p = P(); e.dead = true; e.deadT = 0; e.hp = 0; e.act = null; e.an.speed = 0; X.sfx?.('die');
  if (e === p) { emit('died'); X.died?.(); return; }
  // The original death already produced the loot and notified the world.
  // A raised body can fall again without generating new goods or kills.
  if (e.raised) { if (G.lockOn === e) G.lockOn = null; return; }
  const d = e.def || {}, byMe = src === p || src?.team === 'summon' || e.lastBy === p;
  // what it leaves behind: its table, plus what it was carrying and wearing
  e.loot = e.loot || []; if (d.loot && !e.robbed) for (const [id, ch, mx] of d.loot) if (Math.random() < ch * (id.startsWith('m_') && R.hasPerk('forage', 2) ? 1.3 : 1)) e.loot.push([id, mx ? 1 + Math.floor(Math.random() * mx) : 1]);
  const gear = e.t === 'npc' ? e.npc.gear : d.model?.[0] === 'human' ? d.model[2] : null;
  const bare = e.t === 'npc' && S.npc[e.key]?.bare;
  for (const k in gear) {
    if (!ITEMS[gear[k]] || (bare && bare.includes(k)) || (k === 'weapon' && e.unarmed) ||
        (k === 'chest' && X.chestWorn?.(e))) continue;
    // A guaranteed drop can also be the weapon on the model (Ned's spade).
    // Keep the roll in sequence, but leave that item to the loot table alone.
    if (e.t !== 'npc' && (Math.random() >= .45 || d.loot?.some(([id, chance]) => id === gear[k] && chance === 1))) continue;
    R.putRow(e.loot, gear[k], 1);
  }
  if (e.t !== 'npc' && !e.robbed) for (const q of X.dropGear?.(e) || []) e.loot.push(q);
  if (e.t === 'npc') {
    const n = e.npc, st = S.npc[e.key] ||= {};
    st.dead = dayOf();
    if ((S.followers || []).includes(e.key)) { S.followers = S.followers.filter(k => k !== e.key); R.journal(`${e.name} is dead. They were travelling with me.`); }
    personalEffects(e, st);
    if (byMe) { S.stats.murders++; if (!e.wasHostile && !(n.faction === 'gilded' && false)) Gm.commit('murder', 0, e); } emit('npcdead', e.key, byMe); }
  else { if (e.spawn) { e.spawn.left = (e.spawn.left || 1) - 1; if (e.spawn.left <= 0) S.world.dead[e.spawn.id] = dayOf(); } if (e.dkey) S.world.dead[e.dkey] = dayOf();
    if (d.undead || d.ghostly || d.model?.[0] === 'spirit' || e.team === 'summon') { V.poof(e.x, e.y + 1, e.z, d.ghostly ? [.6, .85, 1] : [.52, .42, .68]); if (d.model?.[1]?.kind === 'skeleton' && !d.model[1].body) V.bones(e.x, e.y, e.z); X.sfx?.('poof'); }
    if (d.owned && byMe) Gm.commit('livestock', 30, null); }
  if (byMe) { S.stats.kills++; if (fxHas(e, 'bindspirit') && R.itemCount('wicklamp')) { R.addItem(X.spiritFor ? X.spiritFor(e) : 'wicklamp_lit', 1, R.takeItem('wicklamp')); X.toast?.('One of your wick-lamps has lit up. There is something burning in it.'); R.gain('binding', 8); } }
  if (G.lockOn === e) G.lockOn = null; emit('kill', e, byMe);
}

// ---------- swings ----------
const curWeapon = () => ITEMS[P().bound?.id || S.eq.weapon];
// every kind of weapon has its own string of blows. Tap to walk through it; the last blow is the finisher. Hold the
// attack and you get the charged blow instead. Attack out of a sprint and you lunge; attack in the air and you come down on them.
const MV = (n, dur, dm, o = {}) => ({ n, dur, dm, ...o });
// the point in each blow where the pose meets the target, so the hit lands when it looks as if it should
export const HITU = { slash1: .55, slash2: .55, chop: .6, thrust: .58, slam: .62, sweep: .6, upper: .6, punchL: .58 };
// what a foe does with what is in its hand: [ordinary blows], heavy blow
const FOEMOVES = { sword: [['slash1', 'slash2', 'thrust'], 'slam'], dagger: [['thrust', 'slash2', 'thrust'], 'thrust'], axe: [['chop', 'slash1'], 'slam'], mace: [['chop', 'slash2'], 'slam'], hammer: [['sweep', 'slam'], 'slam'], shovel: [['slam', 'sweep'], 'slam'], hoe: [['chop', 'sweep'], 'slam'], pick: [['chop'], 'slam'], spear: [['thrust', 'thrust', 'sweep'], 'thrust'], staff: [['thrust', 'sweep', 'slash2'], 'sweep'], broom: [['sweep'], 'sweep'], torch: [['slash2', 'chop'], 'slam'], rod: [['thrust', 'sweep'], 'sweep'], lantern: [['slash2'], 'slam'], bow: [['slash2'], 'thrust'], none: [['punchL', 'thrust'], 'upper'] };
export const MOVES = {
  sword: [MV('slash1', 1, 1), MV('slash2', 1, 1.05), MV('thrust', 1.05, 1.2, { lunge: 5 }), MV('slash1', 1.55, 1.7, { spin: 1, all: 1, arc: 3.3, kb: .9, fin: 1 })],
  great: [MV('slash1', 1.15, 1, { all: 1, arc: 1.45 }), MV('slash2', 1.15, 1.1, { all: 1, arc: 1.45 }), MV('slam', 1.5, 1.9, { aoe: 2.6, stag: .8, fin: 1 })],
  dagger: [MV('slash1', .78, .8), MV('slash2', .78, .8), MV('thrust', .8, .9, { lunge: 3 }), MV('slash1', .78, .9), MV('thrust', 1.1, 1.9, { lunge: 6, fin: 1 })],
  axe: [MV('chop', 1, 1.1), MV('slash1', 1.1, 1.1, { all: 1, arc: 1.3 }), MV('slam', 1.45, 1.9, { stag: .9, fin: 1 })],
  mace: [MV('slash2', 1, 1), MV('chop', 1.05, 1.15), MV('upper', 1.3, 1.6, { stag: 1.2, kb: 1.2, fin: 1 })],
  hammer: [MV('sweep', 1.2, 1, { all: 1, arc: 1.6, kb: .8 }), MV('slam', 1.6, 2.0, { aoe: 3.2, stag: 1, fin: 1 })],
  spear: [MV('thrust', 1, 1), MV('thrust', .85, .9), MV('sweep', 1.2, 1.1, { all: 1, arc: 1.7, kb: .7 }), MV('thrust', 1.3, 1.8, { lunge: 8, all: 1, fin: 1 })],
  staff: [MV('thrust', 1, 1), MV('slash2', 1, 1), MV('sweep', 1.2, 1.2, { all: 1, arc: 1.8, kb: 1 }), MV('slash1', 1.5, 1.5, { spin: 1, all: 1, arc: 3.3, kb: 1.2, fin: 1 })],
  fist: [MV('punchL', .8, 1), MV('thrust', .8, 1), MV('punchL', .8, 1.1), MV('upper', 1.2, 1.9, { stag: .8, kb: 1.3, fin: 1 })],
};
const CHARGED = { sword: MV('slash1', 1, 1.1, { spin: 1, all: 1, arc: 3.3, kb: 1.2 }), great: MV('slash2', 1.1, 1.15, { spin: 1, all: 1, arc: 3.3, kb: 1.4 }), dagger: MV('thrust', .9, 1.25, { lunge: 9 }), axe: MV('slam', 1, 1.2, { stag: 1.2, brk: 1 }),
  mace: MV('upper', 1, 1.1, { stag: 1.8, kb: 1.5, brk: 1 }), hammer: MV('slam', 1.1, 1.2, { aoe: 4.2, stag: 1.4, brk: 1 }), spear: MV('thrust', 1.25, .55, { multi: [.3, .5, .7], lunge: 3, all: 1 }), staff: MV('sweep', 1, 1, { all: 1, arc: 2, kb: 2.2, stag: .6 }), fist: MV('upper', 1, 1.1, { stag: 1.2, kb: 1.6 }) };
const DASH = MV('thrust', 1, 1.35, { lunge: 10 }), DASHES = { axe: MV('chop', 1, 1.35, { lunge: 9 }), mace: MV('chop', 1, 1.35, { lunge: 9 }), hammer: MV('slam', 1.1, 1.4, { lunge: 8, aoe: 2 }), great: MV('slash1', 1, 1.35, { lunge: 9, all: 1, arc: 1.5 }) }, PLUNGE = MV('slam', 1.1, 1.6, { aoe: 2.4, stag: .7, plunge: 1 });
// Build 16.3: the art chat's clip for each move (clips.js). Moves a perk adds keep the game's own poses.
const CLIPOF = new Map([[MOVES.sword[0], 'sword.slash'], [MOVES.sword[1], 'sword.backhand'], [MOVES.sword[2], 'sword.thrust'], [MOVES.sword[3], 'sword.spin'],
  [MOVES.spear[0], 'spear.thrust'], [MOVES.spear[1], 'spear.quick'], [MOVES.spear[2], 'spear.sweep'], [MOVES.spear[3], 'spear.lunge'],
  [MOVES.dagger[0], 'dagger.slash'], [MOVES.dagger[1], 'dagger.backhand'], [MOVES.dagger[2], 'dagger.short'], [MOVES.dagger[3], 'dagger.return'], [MOVES.dagger[4], 'dagger.lunge'],
  [MOVES.great[0], 'great.slash'], [MOVES.great[1], 'great.backhand'], [MOVES.great[2], 'great.slam'],
  [CHARGED.sword, 'sword.charged'], [CHARGED.spear, 'spear.triple'], [CHARGED.dagger, 'dagger.charged'], [CHARGED.great, 'great.spin'], [DASHES.great, 'great.sprint']]);
for (const [move, clip] of [
  [MOVES.axe[0], 'axe.chop'],
  [MOVES.axe[1], 'axe.wide-slash'],
  [MOVES.axe[2], 'axe.overhead-slam'],
  [CHARGED.axe, 'axe.charged-slam'],
  [DASHES.axe, 'axe.lunging-chop'],
  [MOVES.mace[0], 'mace.backhand'],
  [MOVES.mace[1], 'mace.chop'],
  [MOVES.mace[2], 'mace.uppercut'],
  [CHARGED.mace, 'mace.charged-uppercut'],
  [DASHES.mace, 'mace.lunging-chop'],
  [MOVES.hammer[0], 'hammer.wide-sweep'],
  [MOVES.hammer[1], 'hammer.ground-slam'],
  [CHARGED.hammer, 'hammer.charged-slam'],
  [DASHES.hammer, 'hammer.lunging-slam'],
  // Build 16.37: the staff and bare hands (motion/blows.py on the art branch)
  [MOVES.staff[0], 'staff.thrust'], [MOVES.staff[1], 'staff.back'], [MOVES.staff[2], 'staff.sweep'], [MOVES.staff[3], 'staff.whirl'], [CHARGED.staff, 'staff.charged'],
  [MOVES.fist[0], 'fist.jab'], [MOVES.fist[1], 'fist.cross'], [MOVES.fist[2], 'fist.elbow'], [MOVES.fist[3], 'fist.upper'], [CHARGED.fist, 'fist.haymaker'],
]) CLIPOF.set(move, clip);
const DASHCLIP = { sword: 'sword.sprint', spear: 'spear.sprint', dagger: 'dagger.sprint', staff: 'staff.sprint', fist: 'fist.knee' };
// a spell's casting clip: the art's own pairing by name, else the motion that fits its kind
const DUELCLIP = { Fireball: 'Fireball', Ward: 'Ward', Spark: 'Spark', 'Frost Shard': 'FrostShard' };
const KINDCLIP = { bolt: 'Sweep', touch: 'Flick', self: 'Mantle', area: 'Pulse', summon: 'Crown', corpse: 'Crown', target: 'Snap', mark: 'Seal', return: 'Seal', unlock: 'Snap' };
export const castClip = sp => { const c = DUELCLIP[sp.n] || SPELLART[sp.n] || KINDCLIP[sp.kind] || 'Gather'; return 'cast.' + c; };
export const clipOf = (mv, mk) => mv === DASH ? DASHCLIP[mk] || null : CLIPOF.get(mv) || null;
const moveKey = w => !w ? 'fist' : w.twoH && (w.wtype === 'sword' || w.wtype === 'axe') ? 'great' : MOVES[w.wtype] ? w.wtype : 'sword';
// Build 16.46: where you are aiming. With a foe locked, at him. While you push a direction, that way. Standing still, the way you last chose:
// where you are looking if you have moved the view since you last walked, or else the way you face. A foe near that line, or near the middle of
// your view, draws the blow to himself: the nearer the line the better, and the nearer to you.
export const wayOf = I => Math.atan2(-Math.sin(G.camYaw) * I.my + Math.cos(G.camYaw) * I.mx, -Math.cos(G.camYaw) * I.my - Math.sin(G.camYaw) * I.mx);
export function aimYaw(p) { const I = G.input, L = G.lockOn; if (L && !L.dead) return Math.atan2(L.x - p.x, L.z - p.z); if (I.aim != null) return G.camYaw + Math.PI + I.aim; return Math.hypot(I.mx, I.my) > .2 ? wayOf(I) : (G.lookT || 0) > .12 ? G.camYaw + Math.PI : p.act?.yaw0 ?? p.yaw; }
export function foeAhead(p, maxD = 4.6, want = aimYaw(p)) { const L = G.lockOn; if (L && !L.dead && !L.gone && !L.yielded && dist(p, L) <= maxD + (L.r || .4)) return openBlow(p, L) ? L : null; const look = G.camYaw + Math.PI, hard = G.input.aim != null; let best = null, bs = 1e9;
  for (const e of G.ents) { if (e === p || e.dead || e.gone || e.team === 'summon' || !(e.hostilePC || hostile(e, p)) || Math.abs((e.y || 0) - p.y) > 2.2) continue; const d = dist(e, p) - (e.r || .4); if (d > maxD) continue; const b = Math.atan2(e.x - p.x, e.z - p.z), a = Math.min(Math.abs(angDiff(want, b)), hard ? 9 : Math.abs(angDiff(look, b)) + .5), lim = hard ? .7 : d < 1 ? 1.75 : 1.2; if (a > lim) continue; const q = a * 1.5 + Math.max(0, d) * .32; if (q < bs && openBlow(p, e)) { bs = q; best = e; } } return best; }
function faceFoe(p, maxD = 4.6) { const t = foeAhead(p, maxD); p.yaw = t ? Math.atan2(t.x - p.x, t.z - p.z) : aimYaw(p); return t; }
function weaponSpeed(w) {
  const swift = R.weaponRunes().find(q => q[0] === 'runeSwift');
  return (w?.spd || 1.35) * (swift ? 1 + swift[1] / 100 : 1);
}
function runeHit(runes, target, o) {
  let bonus = 0;
  for (const [id, mag] of runes) {
    if (id === 'runeFire') o.fx = (o.fx || []).concat([['burn', Math.round(mag * .4), 4]]);
    if (id === 'runeHoly' && target.def?.undead) bonus += mag * 2;
    if (id === 'runeStagger' && Math.random() < mag / 100) o.stagger = Math.max(o.stagger || 0, .8);
  }
  return bonus;
}
function drainHealth(p, runes, done) {
  for (const [id, mag] of runes) if (id === 'runeLeech' && done > 0) p.hp = Math.min(R.maxHp(), p.hp + done * mag / 100);
}
function startSwing(p, power) {
  if (S.sheathed && S.eq.weapon && !p.bound) { p.act = null; X.sheath?.(true); }      // the first press draws it, and strikes
  const w = curWeapon(), mk = moveKey(w), fl = p.flurry > 0, sp = weaponSpeed(w) * (fl ? 2 : 1), cost = fl ? 0 : (4 + (w?.wt || 1) * .3) * (power ? 2.3 : 1), weak = p.st < cost;
  const list = X.moveList?.(mk) || MOVES[mk]; let mv;      // Build 14.5: perks add moves (fight.js)
  if (power) mv = X.powerMove?.(mk) || CHARGED[mk]; else if (!p.grounded && !p.swim && !p.glide) { mv = PLUNGE; p.vy = Math.min(p.vy, -11); p.comboT = 0; }
  else if (!(p.comboT > 0) && G.input.sprint && (p.an?.speed || 0) > 5.5) mv = X.dashMove?.(mk) || DASHES[mk] || DASH;
  else { p.combo = p.comboT > 0 ? ((p.combo || 0) + 1) % list.length : 0; if (!(p.combo >= 0)) p.combo = 0; mv = list[p.combo]; }      /* Build 13.3: a held finisher left combo at -2, which crashed the next swing */
  const paid = Math.min(p.st, cost * (X.stK?.() ?? 1));
  p.st -= paid;
  p.act = { name: mv.n, t: 0, dur: (power ? .8 : .45) * mv.dur / sp * (weak ? 1.3 : 1), hitU: power ? .54 : mv.fin || mv === PLUNGE ? .52 : .45, kind: power ? 'power' : 'light', paid, weak, slow: .45, swing: true, mv, off: X.offSwing?.(p, power) || 0, yaw0: p.yaw, hits: mv.multi ? mv.multi.slice() : null, clip: clipOf(mv, mk) };
  { const a = p.act, reach = w ? w.reach : 1.25, t = foeAhead(p, reach + 2.4), far = t ? dist(t, p) - (t.r || .4) - reach * .62 : 0; a.foe = t; a.yaw0 = t ? Math.atan2(t.x - p.x, t.z - p.z) : aimYaw(p); a.step = mv.lunge || mv === PLUNGE ? 0 : t ? clamp(far, 0, power || mv.fin ? 1.7 : 1.15) : .30; a.near = t && mv.lunge ? Math.max(0, far) : null; p.readyT = 4; }
  // Protect bystanders if a locked opponent slips away during the swing.
  if (G.lockOn && !G.lockOn.dead && !G.lockOn.yielded) p.act.locked = G.lockOn;
  if (p.act.clip) p.act.hk = mv.multi ? mv.multi.slice() : [p.act.hitU];
  p.comboT = mv.fin ? 0 : 1.1; if (mv.fin) p.combo = -1; p.buf = 0;
}
function playerHit(p) {
  const a = p.act, mv = a.mv || {}, w = (a.off === 1 && !p.bound && ITEMS[S.eq.left]) || curWeapon(), t = w ? w.wtype : 'fist', skill = w ? w.sk : 'unarmed', sv = R.sk(skill), power = a.kind === 'power', runes = R.weaponRunes(), rune = runes[0], wk = X.wearK?.(S.eq.weapon) ?? 1;
  const reach = (w ? w.reach : 1.25) + (t === 'spear' && R.hasPerk('spear', 1) ? .35 : 0) + (p.ride ? 1.1 : 0), arc = mv.arc || (a.name === 'thrust' || a.name === 'punchL' ? .55 : 1.05); let any = false, n = 0;
  if (mv.aoe) { const ax = p.x + Math.sin(p.yaw) * 1.2, az = p.z + Math.cos(p.yaw) * 1.2; V.burst(ax, p.y + .1, az, [1, .9, .6], 16, 6); V.dust?.(ax, p.y + .2, az, 10); X.impact?.('slam', p, { x: ax, y: p.y - 1.15, z: az, h: 1.7 }, mv.aoe); G.shake = Math.max(G.shake || 0, .35); X.sfx?.('land'); }
  if (G.cell.outdoor && (t === 'sword' || t === 'dagger' || t === 'axe' || t === 'spear')) { const cut = cutGrass(p.x + Math.sin(p.yaw) * reach * .6, p.z + Math.cos(p.yaw) * reach * .6, reach * .8);      // a blade cuts grass, and now and then there is a coin in it
    for (const [gx, gy, gz] of cut) { for (let k = 0; k < 4; k++) V.leaf(gx, gy + .45, gz, [.42, .78, .28]); if (Math.random() < .08) Gm.dropItem('gold', 1 + ((Math.random() * 3) | 0), gx, gz, true); } if (cut.length) { X.sfx?.('pick'); S.stats.grass = (S.stats.grass || 0) + cut.length; for (const [gx, , gz] of cut) X.grassFind?.(gx, gz); } }
  X.swingWorld?.(p, reach, arc, w, mv);
  for (const o of G.cell.pots || []) { if (o.gone || o.held) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d > reach + .35 || Math.abs(o.y - p.y) > 2 || Math.abs(angDiff(p.yaw, Math.atan2(o.x - p.x, o.z - p.z))) > arc + (d < 1 ? .6 : 0)) continue; Gm.smashPot(o); }      // pots do not survive being hit
  const list = G.ents.filter(e => e !== p && !e.dead && e.team !== 'summon').map(e => [e, dist(e, p)]).sort((x, y) => (y[0] === a.foe) - (x[0] === a.foe) || x[1] - y[1]);      // whoever you were aiming at comes first
  const side = e => angDiff(a.yaw0 ?? p.yaw, Math.atan2(e.x - p.x, e.z - p.z)), within = (e, d) => mv.aoe ? d <= mv.aoe + e.r : d <= reach + e.r && Math.abs(side(e)) <= arc + (d < 1 ? .6 : 0);
  const strike = (e, d) => { if (e.dead || e.follower || e.dog || !openBlow(p, e)) return false;
    if (e.yielded && a.foe && a.foe !== e) return false;
    if (!(e.hostilePC || hostile(e, p))) {
      if (n > 0 || (a.locked && a.locked !== e)) return false;
      if ((mv.all || mv.aoe) && G.lockOn !== e && list.some(([q, qd]) => qd < reach + 3 && (q.hostilePC || hostile(q, p)))) return false;
    }
    let dmg = (w ? w.dmg : 3 + R.sk('unarmed') * .08) * (.55 + sv * .009) * (1 + (R.at('str') - 40) * .006) * (power ? 2.0 : 1) * (mv.dm || 1) * wk * (e.stun > 0 ? 1.4 : 1) * (a.weak ? .6 : 1) * (1 + R.fxP('fortDmg') / 100 + (fxHas(p, 'howl') ? .2 : 0)) * (X.treeDmg?.(skill, power) ?? 1) * (a.off ? X.offK?.(a.off) ?? 1 : 1) * rnd(.9, 1.1);
    if (mv.fin && R.hasPerk('blade', 1) && skill === 'blade') dmg *= 1.35; if (e.frozenT > 0) { dmg *= 2; e.frozenT = 0; e.stun = 0; X.toast?.('Shattered.', 'skill', 'shatter'); V.burst(e.x, e.y + 1, e.z, [.7, .9, 1], 14, 6); } p.hits = (p.hits || 0) + 1; if (R.hasPerk('blade', 4) && skill === 'blade' && p.hits % 5 === 0) dmg *= 2;
    const unaware = e.ai && !e.ai.tgt && !(e.ai.alertT > 0) && !perceives(e, p), o = { el: 'phys', melee: true, silver: w?.silver, magic: !!rune || !!p.bound, power, brk: mv.brk, kb: mv.kb || (power ? 1 : .35) }; if (mv.stag) o.stagger = mv.stag; o.big = !!mv.fin; o.edge = t === 'sword' || t === 'dagger' || t === 'axe' || t === 'spear';
    if (unaware) { const m = t === 'dagger' ? (R.hasPerk('blade', 3) ? 8 : 4) : (w?.twoH ? 2 : 2.5) + (R.hasPerk('sneak', 1) ? 1 : 0); dmg *= m; o.sneak = true; X.toast?.(`Sneak attack, ${m} times the harm`, 'skill', 'sneakhit'); R.gain('sneak', 7); X.sneakFlash?.(e, m); }
    if (skill === 'unarmed') { if (power && R.hasPerk('unarmed', 2)) o.stagger = Math.max(o.stagger || 0, .9); if (R.hasPerk('unarmed', 3)) o.pierce = .25; if (R.hasPerk('unarmed', 4) && p.hits % 3 === 0) { o.stagger = 1.8; o.kb = 2.5; } }      // Build 14.3: fists are their own skill
    if (skill === 'mace') { if (R.hasPerk('mace', 2)) o.pierce = .25; if (power && R.hasPerk('mace', 1)) o.stagger = Math.max(o.stagger || 0, R.hasPerk('mace', 4) ? 1.8 : .8); if (e.stun > 0 && R.hasPerk('mace', 3)) dmg *= 1.5; }
    if (skill === 'axe') { if ((mv.all || mv.aoe) && R.hasPerk('axe', 1)) dmg *= 1.3; if (R.hasPerk('axe', 2)) o.fx = (o.fx || []).concat([['poison', 3, 5]]); if (R.hasPerk('axe', 3)) o.brk = 1; if (e.stun > 0 && R.hasPerk('axe', 4)) dmg *= 1.5; }
    if (skill === 'spear' && e.ai?.charge && R.hasPerk('spear', 3)) dmg *= 2; if (skill === 'spear' && R.hasPerk('spear', 4)) o.unblock = 1;
    if (mv.plunge && R.hasPerk('acrobatics', 3)) { dmg *= 1.5; o.stagger = Math.max(o.stagger || 0, 1.1); }
    dmg += runeHit(runes, e, o);
    { const pz = X.coatHit?.('blade'); if (pz) o.fx = (o.fx || []).concat(pz); else if (S.poisoned) { o.fx = (o.fx || []).concat(ITEMS[S.poisoned].fx); S.poisoned = null; } }
    const done = damage(p, e, dmg, o); if (done > 0 && power && skill === 'blade' && !e.dead && R.hasPerk('blade', 2) && Math.random() < .4) X.disarm?.(e); if (done > 0) X.impact?.(o.sneak ? 'crit' : power || mv.fin ? 'heavy' : ['mace', 'hammer', 'staff', 'fist'].includes(t) ? 'blunt' : 'cut', p, e); drainHealth(p, runes, done);
    if (done > 0 || o.sneak) { any = true; R.gain(skill, 1.2 + Math.min(12, done * .11)); } n++; return !(mv.all || mv.aoe) && !(skill === 'spear' && R.hasPerk('spear', 2) && n < 2) && t !== 'hammer'; };
  // a wide blow goes through them one after another, in the order the edge comes to them; a slam reaches the near ones first
  { const wide = !!(mv.all || mv.aoe), hitList = list.filter(([e, d]) => within(e, d)); if (wide && !mv.aoe) { const back = /back|return/.test(a.clip || a.name) || a.name === 'slash2' ? -1 : 1; hitList.sort((x, y) => (side(x[0]) - side(y[0])) * back); } let k = 0;
    for (const [e, d] of hitList) { if (k && wide) { const at = k++ * .04; (p.late || (p.late = [])).push({ t: at, f: () => { const now = dist(e, p); if (p.dead || e.yielded || !within(e, now)) return; any = false; strike(e, now); if (any) G.hitStop = Math.max(G.hitStop || 0, .035); } }); continue; } if (strike(e, d)) break; if (n) k++; } }
  if (any) { G.hitStop = mv.fin || power ? .10 : .06; G.shake = Math.max(G.shake || 0, mv.fin || power ? .30 : .14); X.wearUse?.('weapon', 1); }
}
X.shake = (k = .5) => { G.shake = Math.max(G.shake || 0, Math.min(1.2, k)); };
// a push with the shield, or with the flat of whatever you hold: strike while your guard is up. It opens them; with the last perk of Block it puts them on the ground
function bash(p) { const sh = ITEMS[S.eq.shield], flat = R.hasPerk('block', 4); p.bashT = .85; p.st = Math.max(0, p.st - 13); p.blocking = false; const f = foeAhead(p, 3.4); if (f) p.yaw = Math.atan2(f.x - p.x, f.z - p.z); p.act = { name: 'punchL', t: 0, dur: .44, hitU: 2, kind: 'light', bash: 1, slow: .5 }; X.swingSound?.('fist');
  (p.late || (p.late = [])).push({ t: .17, f: () => { let n = 0;
    // The marked foe takes the bash first, even when another attacker spawned earlier.
    const order = f ? [f, ...G.ents.filter(e => e !== f)] : G.ents;
    for (const e of order) { if (e === p || e.dead || e.gone || e.yielded || e.team === 'summon' || e.follower || e.dog || !(e.hostilePC || hostile(e, p) || e === G.lockOn)) continue; const d = dist(e, p); if (d > 1.95 + (e.r || .4) || !openBlow(p, e) || Math.abs(angDiff(p.yaw, Math.atan2(e.x - p.x, e.z - p.z))) > 1.05) continue;
    damage(p, e, 3 + R.sk('block') * .07 + (sh?.ar || 0) * .35, { el: 'phys', melee: true, unblock: 1, stagger: flat ? 2 : .75, kb: flat ? 2.2 : 1.1 }); if (flat && !e.dead && !e.def?.named) react(e, 'break'); X.impact?.('guard', p, e); n++; if (n >= (flat ? 3 : 1)) break; } if (n) { X.sfx?.('block'); G.hitStop = .07; G.shake = Math.max(G.shake || 0, .2); R.gain('block', 3); } } }); }
// from the saddle: the horse goes on as it was going, and you strike to either side
function saddle(p, I, dt) { const a = p.act; if (a) { if (!a.saddle) { p.act = null; return true; } a.t += dt; if (!a.done && a.t >= a.dur * a.hitU) { a.done = true; a.yaw0 = a.at; playerHit(p); } if (a.t >= a.dur) p.act = null; return true; } if (I.cast || I.roll) return false;
  if (I.atkDown && p.st > 6) { startSwing(p, false); const q = p.act; if (q) { q.saddle = 1; q.upper = true; q.step = 0; q.near = null; q.hits = null; q.at = q.yaw0; q.mv = { ...q.mv, lunge: 0, all: 1, arc: 2.3, aoe: 0, multi: null, plunge: 0 }; X.swingSound?.(moveKey(curWeapon())); } } return true; }
export function playerCombat(dt) {
  const p = P(), I = G.input, w = curWeapon(), bow = w?.wtype === 'bow'; p.comboT = Math.max(0, (p.comboT || 0) - dt); p.iframe = Math.max(0, (p.iframe || 0) - dt); p.flurry = Math.max(0, (p.flurry || 0) - dt); p.buf = Math.max(0, (p.buf || 0) - dt); p.heldT = I.atk ? (p.heldT || 0) + dt : 0; p.readyT = Math.max(0, (p.readyT || 0) - dt); G.slowT = Math.max(0, (G.slowT || 0) - dt); X.fightTick?.(dt);
  if (p.ride) { p.blocking = false; p.aim = 0; if (!bow && R.hasPerk('ride', 3) && saddle(p, I, dt)) return; if (I.atkDown || I.cast || I.roll) X.getDown?.(); return; }      // nobody fights from Thursday: reach for a weapon and you are on your feet
  if (G.fishing) { p.blocking = false; p.aim = 0; p.buf = 0; return; }      // both hands on the rod (angling.js)
  if (p.barrel) { p.blocking = false; p.aim = 0; if (I.atkDown || I.cast || I.roll || I.alt) X.barrelOut?.(); return; }
  if (p.boat && X.boatFire?.(I)) { p.blocking = false; p.aim = 0; return; }      // aboard the warship, the attack key fires the guns      // out of the barrel first, then the fighting
  if (X.carryTick?.(I)) { p.aim = 0; if (p.act) { p.act.t += dt; if (p.act.t >= p.act.dur) p.act = null; } return; }
  const free = !p.act && !p.swim && !(p.stun > 0) && !fxHas(p, 'hold');
  if (I.alt && free && !bow && S.sheathed && S.eq.weapon) X.sheath?.(true);      // the shield is on your back with the rest
  const wasB = p.blocking; p.blocking = !!(I.alt && free && !bow); p.blockT = p.blocking ? (wasB ? p.blockT + dt : 0) : 9;
  p.bashT = Math.max(0, (p.bashT || 0) - dt); if (p.blocking && I.atkDown && !(p.bashT > 0) && p.st > 12) { bash(p); p.buf = 0; }
  if (bow) { const ammo = S.eq.ammo && R.itemCount(S.eq.ammo) ? S.eq.ammo : R.itemCount('arrow_iron') ? 'arrow_iron' : R.itemCount('arrow_crow') ? 'arrow_crow' : R.itemCount('arrow_silver') ? 'arrow_silver' : null;
    if (I.atk && free) { if (S.sheathed && I.atkDown) X.sheath?.(true); if (!ammo) { if (I.atkDown) X.toast?.('No arrows.', 'warn'); } else { p.aim = Math.min(1, (p.aim || 0) + dt * 1.15 * weaponSpeed(w) * (R.hasPerk('archery', 1) ? 1.2 : 1) * (X.drawK?.() ?? 1)); p.yaw += angDiff(p.yaw, G.lockOn ? Math.atan2(G.lockOn.x - p.x, G.lockOn.z - p.z) : G.camYaw + Math.PI) * Math.min(1, dt * 18); X.bowTick?.(p, dt, I, true); } }
    else { if (p.aim > 0) { const rel = X.bowRelease?.(p) || {}; if (p.aim > .2 && ammo) { const origins = R.takeItem(ammo); shoot(p, p.aim, ammo, null, rel, origins); X.afterShot?.(p, ammo, rel); const full = p.aim > .95; p.act = { name: 'loose', t: 0, dur: .3, hitU: 2, clip: full ? 'bow.loose' : 'bow.snap' }; p.follow = { c: p.act.clip, t: 0, dur: full ? 1.05 : .6 }; } p.aim = 0; } else X.bowTick?.(p, dt, I, false); } }
  else if (!p.act?.bash) { p.aim = 0; if (I.atkDown && free && !p.swim && X.staffStrike?.(p)) { /* a staff with charges casts its spell (arcana.js) */ }
    // a press during a blow is kept for a third of a second and answered as soon as the blow has landed, so a string of taps is a string of blows
    else if ((I.atkDown || p.buf > 0) && (free || (p.act?.swing && p.act.done && !p.act.hits?.length && p.act.t / p.act.dur > (p.act.mv?.fin ? .80 : .64))) && !p.swim && !(p.stun > 0) && !p.blocking) { p.act = null; startSwing(p, false); }
    else if (I.atkDown && p.act?.swing) p.buf = .34;
    // held down: the blow becomes a heavy one, whether it was still being drawn back or had already landed (a dagger is that quick). Once for each time you hold it
    else if (I.atk && !I.atkDown && p.st > 12 && !p.swim && !p.blocking && (p.act ? p.act.kind === 'light' && p.act.swing && (p.act.done ? p.heldT > .26 && p.act.t / p.act.dur > .62 : p.act.t > .14 && p.heldT > .13) : free && p.heldT > .26 && p.heldT < .8 && p.comboT > 0 && p.readyT > 3)) { const c = p.combo;
      // A wind-up converted before contact is one blow. A light hit that landed still costs stamina.
      if (p.act && !p.act.done) p.st = Math.min(R.maxSt(), p.st + (p.act.paid || 0));
      p.act = null; p.comboT = 1; p.combo = Math.max(0, c - 1); p.heldT = -99; startSwing(p, true); } }
  if (X.castInput) X.castInput(p, I, free); else if (I.cast && free) castSpell(S.spell);      // Build 13.3: hold to charge, cast with both hands (arcana.js)
  const rollCost = R.hasPerk('acrobatics', 1) ? 9 : 14;
  if (I.roll && (free || (p.act?.swing && (p.act.done || p.act.t < p.act.dur * .22))) && p.grounded && p.st >= rollCost) { p.buf = 0; if (p.act) p.act = null; p.st -= rollCost;
    // which way: with a foe locked (or one close and after you), back on the stick is a backflip and sideways is a side-hop; anything else is the old roll
    let dir = 'fwd', off = 0; const wy = I.mx || I.my ? Math.atan2(-Math.sin(G.camYaw) * I.my + Math.cos(G.camYaw) * I.mx, -Math.cos(G.camYaw) * I.my - Math.sin(G.camYaw) * I.mx) : null; let foe = G.lockOn && !G.lockOn.dead ? G.lockOn : null; if (!foe) { let bd = 6; for (const e of G.ents) { if (e === p || e.dead || !e.ai || e.ai.tgt !== p) continue; const d = dist(e, p); if (d < bd) { bd = d; foe = e; } } }
    if (foe && wy != null) { const ref = Math.atan2(foe.x - p.x, foe.z - p.z), rel = angDiff(ref, wy); if (Math.abs(rel) > 2.2) { dir = 'back'; off = Math.PI; p.yaw = ref; } else if (Math.abs(rel) > .8) { dir = rel > 0 ? 'left' : 'right'; off = rel > 0 ? Math.PI / 2 : -Math.PI / 2; p.yaw = ref; } else p.yaw = wy; } else if (wy != null) p.yaw = wy;
    perfectDodge(p, dir); p.act = { name: 'roll', t: 0, dur: dir === 'fwd' ? .55 : dir === 'back' ? .5 : .4, hitU: 2, roll: true, dir, off }; p.iframe = Math.max(p.iframe || 0, R.hasPerk('acrobatics', 4) ? .5 : .3); R.gain('acrobatics', 1.5); }
  if (p.late?.length) { const L = p.late; p.late = []; for (const q of L) { q.t -= dt; if (q.t <= 0) q.f(); else p.late.push(q); } }
  if (p.act) { const a = p.act, mv = a.mv; a.t += dt; const u = a.t / a.dur, first = a.hits?.[0] ?? a.hitU;
    if (a.swing) { // Build 16.46: until the edge is on its way he goes on turning to what you are aiming at, and takes the step that brings it within reach
      if (u < first - .10) { const f = a.foe, want = f && !f.dead && !f.gone ? Math.atan2(f.x - p.x, f.z - p.z) : aimYaw(p); a.yaw0 += angDiff(a.yaw0, want) * Math.min(1, dt * (I.aim != null ? 26 : f ? 16 : 11)); }
      p.yaw += angDiff(p.yaw, a.yaw0) * Math.min(1, dt * 26); const t0 = a.dur * first * .30, t1 = a.dur * (first + .03), go = p.grounded && a.t > t0 && a.t < t1;
      if (go && mv.lunge) { const far = a.near == null ? 9 : a.near, v = far > .05 ? mv.lunge : 0; p.vx = Math.sin(a.yaw0) * v; p.vz = Math.cos(a.yaw0) * v; if (a.near != null) a.near -= v * dt; }
      else if (go && a.step > .02) { const v = a.step / Math.max(.05, t1 - t0); p.vx = Math.sin(a.yaw0) * v; p.vz = Math.cos(a.yaw0) * v; }
      if (!a.woosh && u > first - .14) { a.woosh = 1; if (!a.hits) X.swingSound?.(moveKey(w), !!mv?.fin || a.kind === 'power'); } }
    if (a.hits) { while (a.hits.length && u >= a.hits[0]) { a.hits.shift(); X.swingSound?.(moveKey(w)); playerHit(p); } a.done = true; }
    if (a.swing && !a.done && (mv?.plunge ? p.grounded || u >= .9 : a.t >= a.dur * a.hitU)) { a.done = true; if (mv?.plunge) { a.landT = a.t; a.dur = Math.max(a.dur, a.t + .42); } playerHit(p); } if (a.cast && !a.done && a.t >= a.dur * .6) { a.done = true; a.cast(); } if (a.t >= a.dur) { if (a.swing) p.yaw = a.yaw0; p.act = null; } }
}

// a dodge at the last moment: the world slows, and for a few breaths every blow of yours is twice as quick and free
// the right dodge for the blow: the foe is left open, and for a few breaths your blows are quick and free
function counter(p, e, line) { e.stun = Math.max(e.stun || 0, 1.1); e.act = null; react(e, 'stagger', 0); G.slowT = 1.4; p.flurry = 2.4; p.iframe = .8; p.st = Math.min(R.maxSt(), p.st + 24); X.toast?.(line, 'skill', 'flurry'); X.sfx?.('quest'); V.burst(p.x, p.y + 1, p.z, [1, .85, .4], 18, 7); V.mark(e.x, e.y + (e.h || 1.6) + .4, e.z); R.gain('acrobatics', 7); S.stats.counters = (S.stats.counters || 0) + 1; return true; }
function perfectDodge(p, dir = 'fwd') {
  const side = dir === 'left' || dir === 'right';
  if (dir !== 'fwd') X.hint?.('dodges', 'Backflips and side-hops', 'With a foe in front of you, roll with the stick pulled back to backflip, or sideways to side-hop. A backflip beats thrusts and charges; a side-hop beats swings and slams. Get the right one and you have a moment to hit back for free.');
  for (const e of G.ents) { if (e === p || e.dead || dist(e, p) > 7 || !openBlow(p, e)) continue;
    // a charge coming at you: a backflip lets it go past, and it stumbles
    if (dir === 'back' && e.ai?.charge && e.ai.charge.t > -.3 && e.ai.tgt === p) { e.ai.charge = null; e.cd = 1.6; e.stun = Math.max(e.stun || 0, 1.3); return counter(p, e, 'A backflip. It goes straight past you. Now hit back!'); }
    const a = e.act; if (!a || a.done || a.tgt !== p || a.shot) continue; const left = a.dur * a.hitU - a.t; if (left < -.02 || dist(e, p) > 6) continue;
    const beats = dir === 'back' ? a.name === 'thrust' : side ? (a.name === 'slam' || a.name === 'sweep' || a.name === 'slash1' || a.name === 'slash2' || a.name === 'chop') : false;
    if (beats && left <= .6) return counter(p, e, dir === 'back' ? 'A backflip. The thrust does not reach you. Now hit back!' : 'A side-hop. The blow goes wide. Now hit back!');
    if (left > .32) continue;
    G.slowT = 2.4; p.flurry = 2.8; p.iframe = .7; p.st = Math.min(R.maxSt(), p.st + 20); G.lockOn = G.lockOn || null; X.toast?.('Flurry!', 'skill', 'flurry'); X.sfx?.('quest'); V.burst(p.x, p.y + 1, p.z, [.7, .9, 1], 18, 7); R.gain('acrobatics', 6); S.stats.flurries = (S.stats.flurries || 0) + 1; return true; }
  return false;
}
// throw what is in your hand: twice the harm, and then it is on the ground over there
X.throwWeapon = () => { const p = P(), id = S.eq.weapon, w = ITEMS[id]; if (!w || p.act || p.bound || w.wtype === 'bow' || p.swim || p.ride) { if (!w) X.toast?.('You have nothing in your hand to throw.', 'warn'); return false; }
  const t = faceFoe(p, 16) || (G.lockOn && !G.lockOn.dead && !G.lockOn.yielded && dist(G.lockOn, p) < 18 && openBlow(p, G.lockOn) ? G.lockOn : null), sv = R.sk(w.sk), dx = Math.sin(p.yaw), dz = Math.cos(p.yaw);
  if (!t && G.cell.col.blocksBlow(p, { x: p.x + dx * 9, y: p.y, z: p.z + dz * 9 })) { X.toast?.('There is no room for the throw.', 'warn'); return false; }
  p.act = { name: 'chop', t: 0, dur: .5, hitU: 2 }; X.sfx?.('swing'); const origins = R.takeItem(id); if (!R.itemCount(id)) delete S.eq.weapon; X.regear?.();
  const tx = t ? t.x : p.x + dx * 9, tz = t ? t.z : p.z + dz * 9; for (let i = 1; i < 6; i++) V.magic?.(p.x + (tx - p.x) * i / 6, p.y + 1.3, p.z + (tz - p.z) * i / 6, [.9, .9, .8], 2, .3);
  if (t) { const un = t.ai && !t.ai.tgt && !perceives(t, p); damage(p, t, w.dmg * (.55 + sv * .009) * 2.2 * (un ? 2 : 1) * (X.wearK?.(id) ?? 1), { el: 'phys', ranged: true, kb: .9, stagger: .6, silver: w.silver }); R.gain(w.sk, 3); }
  Gm.dropItem(id, 1, tx + (Math.random() - .5), tz + (Math.random() - .5), true, origins); X.wearUse?.('thrown', 6, id); return true; };

// ---------- arrows and bolts ----------
export const shots = []; let arrowGeo = null;
// The sight sampler skips short segments. Reuse the continuous test at flight
// height (blocksBlow measures .8 above the supplied ground point).
function shotBlocked(a, b) {
  return G.cell.col.blocksBlow({ x: a.x, y: a.y - .8, z: a.z }, { x: b.x, y: b.y - .8, z: b.z });
}
function launchPoint(e, forward, high) {
  const from = new THREE.Vector3(e.x + Math.sin(e.yaw) * forward, e.y + (e.h || 1.7) * high, e.z + Math.cos(e.yaw) * forward);
  // A hand pressed against a door must not put the shot on the far side.
  if (shotBlocked({ x: e.x, y: from.y, z: e.z }, from)) from.set(e.x, from.y, e.z);
  return from;
}
function aimDir(e, tgt, spd, from) {
  if (tgt) { const d = Math.hypot(tgt.x - from.x, tgt.z - from.z), lead = e === P() ? 0 : .35, tx = tgt.x + (tgt.vx || 0) * d / spd * lead, tz = tgt.z + (tgt.vz || 0) * d / spd * lead, ty = tgt.y + (tgt.h || 1.6) * .6; const v = new THREE.Vector3(tx - from.x, ty - from.y + d * d * .0016 * (spd < 30 ? 1 : 0), tz - from.z); return v.normalize(); }
  const c = G.cam, f = new THREE.Vector3(); c.getWorldDirection(f); const aim = c.position.clone().addScaledVector(f, 60); return aim.sub(from).normalize();
}
function autoTarget(p, maxD = 38, cone = .32) { if (G.lockOn) return canAim(p, G.lockOn, maxD) ? G.lockOn : null; if (!G.touch) return null; let best = null, bs = 1e9; const yaw = G.camYaw + Math.PI;
  for (const e of G.ents) { if (e === p || e.dead || e.gone || e.yielded || !(e.hostilePC || hostile(e, p))) continue; const d = dist(e, p), a = Math.abs(angDiff(yaw, Math.atan2(e.x - p.x, e.z - p.z))); if (d < maxD && a < cone && d + a * 30 < bs && !G.cell.col.blocksBlow(p, e)) { bs = d + a * 30; best = e; } } return best; }
export function shoot(e, power, ammoId, tgt, rel = {}, origins) {
  // Build 11.6: your own arrows fly to what is under the crosshair, fast and nearly flat, and scatter by how steady you were
  const me = e === P(), w = me ? curWeapon() : null, am = ITEMS[ammoId] || { dmg: 5 }, from = launchPoint(e, .5, .72), spd = me ? 34 + power * 40 : 30 + power * 22;
  if (me) tgt = autoTarget(e); let dir;
  if (me && !tgt && X.aimPoint) { const ap = X.aimPoint(); dir = ap.sub(from).normalize(); const sp = rel.perfect ? 0 : (X.bowSpread?.() || 0); if (sp) { dir.x += rnd(-sp, sp); dir.y += rnd(-sp, sp) * .7; dir.z += rnd(-sp, sp); dir.normalize(); } }
  else dir = aimDir(e, tgt, spd, from); if (!me && tgt) dir.x += rnd(-.04, .04), dir.z += rnd(-.04, .04);
  const dmg = me ? (w.dmg + am.dmg) * (.5 + R.sk('archery') * .01) * (.35 + power * .65) * (1 + (R.at('agi') - 40) * .006) * (me ? X.treeDmg?.('archery', power > .95) ?? 1 : 1) * (rel.perfect ? 1.3 : 1) : (e.def?.dmg || 8) * rnd(.85, 1.1);
  if (me && rel.perfect) X.sfx?.('bowfull');
  // Capture the bow at release. A weapon change in flight cannot alter the arrow.
  const runes = me ? R.weaponRunes() : [];
  if (!arrowGeo) { arrowGeo = new THREE.CylinderGeometry(.014, .014, .8, 4).rotateX(Math.PI / 2); const n = arrowGeo.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = .82; c[i * 3 + 1] = .7; c[i * 3 + 2] = .5; } arrowGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const mesh = new THREE.Mesh(arrowGeo, M.char); mesh.position.copy(from); G.cell.group.add(mesh);
  shots.push({ x: from.x, y: from.y, z: from.z, vx: dir.x * spd, vy: dir.y * spd, vz: dir.z * spd, grav: me ? (am.flat ? 3.2 : 4.5) : am.flat ? 5.2 : 7, owner: e, dmg, el: 'phys', ranged: true, silver: am.silver || w?.silver, runes, magic: runes.length > 0, mesh, life: 3, ammo: ammoId, origins, power, sneak: me && !G.detected, arrow: true, fx: me ? X.coatHit?.('arrow') || undefined : undefined }); X.sfx?.('bow');
}
export function bolt(e, sp, tgt, mul = 1) {
  const me = e === P(), from = launchPoint(e, .6, .68); if (me) tgt = autoTarget(e);
  const dir = aimDir(e, tgt, 99, from); if (!me) dir.x += rnd(-.05, .05), dir.z += rnd(-.05, .05);
  const art = X.boltArt?.(sp) || undefined; if (art) { art.position.copy(from); G.cell.group.add(art); }      // spells with a shape of their own (spellart.js)
  shots.push({ mesh: art, art: !!art, x: from.x, y: from.y, z: from.z, vx: dir.x * sp.spd, vy: dir.y * sp.spd, vz: dir.z * sp.spd, grav: 0, owner: e, dmg: sp.dmg * mul, el: sp.el, magic: true, fx: sp.fx, area: sp.area, col: sp.col, life: 2.2, only: sp.only });
  X.sfx?.(sp.el === 'fire' ? 'fire' : sp.el === 'frost' ? 'frost' : sp.el === 'storm' ? 'spark' : 'cast');
}
const shotMargin = .32;
// Find the first body on this frame's segment. Intersect the horizontal
// circle and the vertical interval separately so a fast shot at a short foe
// works the same at 20 and 60 frames a second.
function firstHit(s, a, p) {
  const dx = s.x - a.x, dy = s.y - a.y, dz = s.z - a.z, len2 = dx * dx + dz * dz;
  let hit = null, first = 1;
  for (const e of G.ents) {
    if (e === s.owner || e.dead || e.gone || (s.owner !== p && s.owner.team === e.team) ||
        (s.owner === p && e.team === 'summon') || (s.owner.team === 'summon' && e === p)) continue;
    const x = e.x - a.x, z = e.z - a.z, r = e.r + shotMargin;
    if (Math.abs(x) > r + Math.abs(dx) || Math.abs(z) > r + Math.abs(dz)) continue;
    let enter = 0, exit = first;
    const outside = x * x + z * z - r * r;
    if (len2 > 0) {
      const dot = x * dx + z * dz, disc = dot * dot - len2 * outside;
      if (disc < 0) continue;
      const root = Math.sqrt(disc);
      enter = Math.max(enter, (dot - root) / len2);
      exit = Math.min(exit, (dot + root) / len2);
    } else if (outside > 0) continue;
    const h = e.h || 1.6, bottom = e.y - .05 * h - a.y, top = e.y + 1.15 * h - a.y;
    if (dy) {
      enter = Math.max(enter, (dy > 0 ? bottom : top) / dy);
      exit = Math.min(exit, (dy > 0 ? top : bottom) / dy);
    } else if (bottom > 0 || top < 0) continue;
    if (enter > exit || (hit && enter >= first)) continue;
    // The generous hit radius can reach through a wall ahead of the body.
    const at = { x: a.x + dx * enter, y: a.y + dy * enter, z: a.z + dz * enter };
    if (shotBlocked(at, { x: e.x, y: at.y, z: e.z })) continue;
    first = enter; hit = e;
  }
  if (hit) { s.x = a.x + dx * first; s.y = a.y + dy * first; s.z = a.z + dz * first; }
  return hit;
}
// Keep a blast or a recoverable arrow on the shooter's side of cover.
function stopAtWall(s, a) {
  if (!shotBlocked(a, s)) return false;
  let lo = 0, hi = 1;
  const dx = s.x - a.x, dy = s.y - a.y, dz = s.z - a.z;
  for (let i = 0; i < 9; i++) {
    const t = (lo + hi) * .5;
    if (shotBlocked(a, { x: a.x + dx * t, y: a.y + dy * t, z: a.z + dz * t })) hi = t;
    else lo = t;
  }
  s.x = a.x + dx * lo; s.y = a.y + dy * lo; s.z = a.z + dz * lo;
  return true;
}
// Guard turns an arrow from the front with Block III. Gust can turn bolts too.
// Use the incoming flight path, even if the archer moved after releasing it.
function parryArrow(p, s, incoming) {
  if (!s.arrow || s.area || !p.blocking || p.st <= 0 || p.blockT >= .3 ||
      Math.abs(angDiff(p.yaw, incoming)) >= 1.25 || !R.hasPerk('block', 3)) return false;
  const old = s.owner;
  s.owner = p;
  s.vx *= -1.15; s.vz *= -1.15; s.vy = Math.abs(s.vy) * .3 + 1;
  s.life = 3; s.dmg *= 1.5;
  if (old && !old.dead) {
    const d = Math.hypot(old.x - s.x, old.z - s.z) || 1, speed = Math.hypot(s.vx, s.vz);
    s.vx = (old.x - s.x) / d * speed;
    s.vz = (old.z - s.z) / d * speed;
  }
  X.toast?.('Sent back.', 'skill', 'parry'); X.sfx?.('anvil');
  V.burst(p.x, p.y + 1.2, p.z, [1, 1, .7], 10, 5);
  return true;
}
function arrowHit(p, s, hit, o) {
  const sneak = s.sneak && hit.ai && !hit.ai.tgt;
  const mult = sneak ? (R.hasPerk('archery', 4) && s.power > .95 ? 3.5 : 2.5) : 1;
  const head = s.y > hit.y + (hit.h || 1.6) * .8 && hit.ai;
  if (sneak) o.sneak = true;
  if (s.power > .95 && R.hasPerk('archery', 3)) o.stagger = .7;
  if (head) o.stagger = 1;
  const runes = s.runes || [];
  const done = damage(p, hit, s.dmg * mult * (head ? 2 : 1) + runeHit(runes, hit, o), o);
  if (!(done > 0)) return;
  drainHealth(p, runes, done);
  if (sneak) {
    X.toast?.(`Sneak attack, ${mult} times the harm`, 'skill', 'sneakhit');
    R.gain('sneak', 7); X.sneakFlash?.(hit, mult);
  }
  if (head) {
    X.toast?.('Headshot.', 'skill', 'headshot');
    S.stats.headshots = (S.stats.headshots || 0) + 1; s.head = 1;
  }
  X.hitMark?.(s.head);
  R.gain('archery', 2 + Math.min(12, done * .12));
}
export function updateShots(dt) {
  const c = G.cell, p = P();
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    // A bird or straw target may already have taken this shot after the last tick.
    // Discard an invalid trajectory before the intersection tests. NaN
    // comparisons would otherwise match unrelated actors across the map.
    if (s.life <= 0 || !Number.isFinite(s.x + s.y + s.z + s.vx + s.vy + s.vz + s.grav)) {
      if (s.mesh) c.group.remove(s.mesh);
      if (s.art) X.boltHit?.(s.mesh, s.x, s.y, s.z, null);
      shots.splice(i, 1);
      continue;
    }
    const a = { x: s.x, y: s.y, z: s.z };
    s.vy -= s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.life -= dt;
    let hit = firstHit(s, a, p);
    const wall = stopAtWall(s, a);
    if (wall) hit = null;
    const end = wall || s.life <= 0 || s.y < c.hgt(s.x, s.z) + .05;
    if (s.mesh) { s.mesh.position.set(s.x, s.y, s.z); s.mesh.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz); if (s.art) { X.boltFly?.(s.mesh, dt); V.magic(s.x, s.y, s.z, s.col, 1, .26); } } else V.magic(s.x, s.y, s.z, s.col, 2, s.area ? .55 : .38);
    if (hit || end) { X.shotEnd?.(s, hit);
      if (hit) {
        const incoming = hit === p ? Math.atan2(-s.vx, -s.vz) : undefined;
        if (hit === p && parryArrow(p, s, incoming)) continue;
        const o = { el: s.el, ranged: s.ranged, magic: s.magic, silver: s.silver, fx: s.fx, kb: .3, only: s.only, incoming };
        if (s.owner === p && s.arrow) arrowHit(p, s, hit, o);
        else damage(s.owner, hit, s.dmg, o);
      }
      if (s.area) {
        V.burst(s.x, s.y, s.z, s.col, 18, 6); X.sfx?.('fire');
        for (const e of G.ents) {
          if (e === hit || e === s.owner || e.dead || e.gone || Math.hypot(e.x - s.x, e.z - s.z) >= s.area) continue;
          if ((s.owner === p && e.team === 'summon') || (s.owner.team === 'summon' && (e === p || e.team === 'summon'))) continue;
          if (shotBlocked(s, { x: e.x, y: e.y + (e.h || 1.6) * .55, z: e.z })) continue;
          damage(s.owner, e, s.dmg * .6, { el: s.el, magic: true, fx: s.fx });
        }
      }
      else if (!s.mesh || s.art) V.burst(s.x, s.y, s.z, s.col, 6, 2.5);
      if (s.art) { c.group.remove(s.mesh); X.boltHit?.(s.mesh, s.x, s.y, s.z, hit); }
      else if (s.mesh) {
        c.group.remove(s.mesh);
        // The shaft sticks in the body, not in the extra margin used for aiming.
        if (hit) {
          if (hit.def?.ghostly && !s.silver && !s.magic) { shots.splice(i, 1); continue; }
          const k = shotMargin / (Math.hypot(s.vx, s.vy, s.vz) || 1);
          X.arrowStick?.({ ...s, x: s.x + s.vx * k, y: s.y + s.vy * k, z: s.z + s.vz * k }, hit);
          if (s.owner === p && s.ammo && Math.random() < .3) R.putRow(hit.loot ||= [], s.ammo, 1, s.origins);
        } else if (s.owner === p && s.ammo && Math.random() < (R.hasPerk('archery', 2) ? .75 : .45)) Gm.dropItem(s.ammo, 1, s.x, s.z, true, s.origins);
        else if (s.arrow) X.arrowStick?.(s, null);
        X.sfx?.('arrow');
      }
      shots.splice(i, 1); } }
}

// ---------- spells ----------
// If the locked foe ducks behind cover during a cast, do not switch to a bystander.
export function aimedSpell(p, range = 20, allowSummons = false) {
  const locked = p.act?.locked || G.lockOn;
  if (locked) return canAim(p, locked, range, allowSummons) ? locked : null;
  let best = null, score = Infinity;
  for (const e of G.ents) {
    const d = dist(p, e);
    if (d > range) continue;
    const a = Math.abs(angDiff(G.camYaw + Math.PI, Math.atan2(e.x - p.x, e.z - p.z)));
    if (a < .5 && d + a * 20 < score && canAim(p, e, range, allowSummons)) {
      best = e;
      score = d + a * 20;
    }
  }
  return best;
}
// A summon needs room on the caster's side of a gate. Try the flanks if the
// first spot is blocked. Use the same clearance as spawnMob.
function summonSite(caster, angle, radius) {
  for (const offset of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const point = { x: caster.x + Math.sin(angle + offset) * radius, z: caster.z + Math.cos(angle + offset) * radius, y: caster.y };
    if (!G.cell.col.resolve(point, .5) && clearSight(caster, point)) return point;
  }
  return caster;
}
export const overRank = sp => R.sk(sp.sch) < (TIER_NEED[sp.tier] ?? 0);      // Build 13.3: a spell above your rank works, at four times the mana
export const spellCost = sp => Math.max(1, Math.round(sp.cost * (1.35 - (R.sk(sp.sch) || 0) * .007) * (overRank(sp) ? 4 : 1) * (X.costK?.(sp) ?? 1)));
export function castSpell(id, o = {}) {
  const p = P(); let sp = SPELLS[id]; if (!sp) { X.toast?.('No spell readied.', 'warn', 'nospell'); return; }
  sp = X.modSpell?.(sp, o) || (o.k && o.k !== 1 ? X.chargedSpell?.(sp, o) : null) || sp;      // charged, both hands (arcana.js), and perks (perks.js)
  if (overRank(sp) && !o.free) X.toast?.(`${sp.n} is above your ${SKILLS[sp.sch]?.n || sp.sch} rank: four times the mana.`, 'warn', 'tier');
  const cost = o.free ? 0 : Math.round(spellCost(sp) * (o.k || 1)); if (p.mp < cost) { X.toast?.('Not enough mana.', 'warn', 'mana'); X.sfx?.('deny'); return; }
  const self = sp.kind === 'self' || sp.kind === 'summon' || sp.kind === 'area' || sp.kind === 'mark' || sp.kind === 'return' || !!X.selfKinds?.[sp.kind]; if (!self) faceFoe(p, 20);
  X.spellFx?.(p, sp);
  p.act = { name: self ? 'castSelf' : 'cast', locked: G.lockOn, clip: castClip(sp), hk: [.6], t: 0, dur: .55, hitU: 2, slow: .4, cast: () => {
    p.mp -= cost; V.magic(p.x, p.y + 1.4, p.z, sp.col, 8, .4); let ok = true;
    const sv = R.sk(sp.sch), mul = (.7 + sv * .008) * (1 + (R.at('wil') - 40) * .004) * (o.pow || 1) * (X.spellMul?.(sp) ?? 1);
    if (X.castKinds?.[sp.kind]) ok = X.castKinds[sp.kind](p, sp, mul, sv) !== false;
    else if (sp.kind === 'bolt') bolt(p, sp, null, mul);
    else if (sp.kind === 'touch') { let t = null, bd = 2.8; for (const e of G.ents) if (e !== p && !e.dead && !e.yielded && e.team !== 'summon' && !e.follower && !e.dog && dist(e, p) < (e === G.lockOn ? 2.8 : bd) && Math.abs(angDiff(p.yaw, Math.atan2(e.x - p.x, e.z - p.z))) < 1 && openBlow(p, e)) { bd = dist(e, p); t = e; if (t === G.lockOn) break; } if (t) { X.spellAt?.(sp, t); if (sp.leechMp) { const m = Math.min(sp.leechMp * mul, t.mp ?? sp.leechMp); if (t.mp != null) t.mp = Math.max(0, t.mp - m); p.mp = Math.min(R.maxMp(), p.mp + m); } if (sp.grip && t !== p) { t.chill = (t.chillT > 0 ? t.chill || 0 : 0) + sp.grip - 1; t.chillT = 6; } const d = damage(p, t, sp.dmg * mul * (ELEMENTAL.includes(sp.sch) ? 1.15 : 1), { el: sp.el, magic: true, fx: sp.fx, stagger: sp.stag, kb: sp.stag ? .8 : 0 }); V.burst(t.x, t.y + 1, t.z, sp.col, 10, 4); if (sp.leech) { p.hp = Math.min(R.maxHp(), p.hp + d); V.heal(p.x, p.y, p.z, [.8, .4, 1]); } } X.sfx?.('cast'); }
    else if (sp.kind === 'wall') { if (!G.cell.outdoor) { X.toast?.('There is nothing here that will burn. You have to be outdoors.', 'warn'); ok = false; } else { const n = 5 + Math.round(sv / 25), fx = Math.sin(p.yaw), fz = Math.cos(p.yaw); for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; X.ignite?.(p.x + fx * 3.4 + fz * k * 1.5, p.z + fz * 3.4 - fx * k * 1.5, 2, 1.4); } X.sfx?.('fire'); } }
    else if (sp.kind === 'gust') {
      V.burst(p.x + Math.sin(p.yaw) * 2, p.y + 1, p.z + Math.cos(p.yaw) * 2, sp.col, 20, 9);
      X.sfx?.('cast');
      const inCone = o => Math.abs(angDiff(p.yaw, Math.atan2(o.x - p.x, o.z - p.z))) <= .9;
      for (const e of G.ents) {
        if (e === p || e.dead || e.team === 'summon' || e.follower || dist(e, p) > 8 || !inCone(e) || !openBlow(p, e)) continue;
        damage(p, e, sp.dmg * mul, { el: 'storm', magic: true, kb: 4.5 + sv * .03, stagger: .5 });
      }
      for (const b of G.cell.burns || []) if (Math.hypot(b.x - p.x, b.z - p.z) < 9) b.t = 0;
      const hand = { x: p.x, y: p.y + (p.h || 1.7) * .68, z: p.z };
      for (const s of shots) {
        if (s.life <= 0 || s.owner === p || s.owner?.team === 'summon' || s.owner?.follower) continue;
        const dx = s.x - p.x, dz = s.z - p.z;
        // Deflect incoming shots in the visible cone. Leave outgoing fire alone.
        if (Math.hypot(dx, dz) >= 7 || dx * s.vx + dz * s.vz >= 0 || !inCone(s) || shotBlocked(hand, s)) continue;
        s.vx *= -1;
        s.vz *= -1;
        s.owner = p;
      }
    }
    else if (sp.kind === 'self') { if (sp.bound) { p.bound = { id: sp.bound, t: sp.dur }; X.regear?.(); } for (const f of sp.fx || []) R.applyFx(p, f[0] === 'heal' || f[0] === 'armor' || f[0] === 'ward' ? [f[0], Math.round(f[1] * mul), f[2]] : f); V.heal(p.x, p.y, p.z, sp.col); X.sfx?.(sp.fx?.[0]?.[0] === 'heal' ? 'heal' : 'cast'); }
    else if (sp.kind === 'area') { V.burst(p.x, p.y + .3, p.z, sp.col, 22, sp.area * 1.4); X.sfx?.('cast'); for (const e of G.ents) { if (e === p || e.dead || e.team === 'summon' || dist(e, p) > sp.area || !openBlow(p, e)) continue; if (sp.only === 'undead' && !e.def?.undead) continue; if (sp.grip) { e.chill = (e.chillT > 0 ? e.chill || 0 : 0) + sp.grip - 1; e.chillT = 6; } damage(p, e, (sp.dmg || 0) * mul, { el: sp.el || 'nature', magic: true, fx: sp.fx, kb: sp.quake ? 1 : .6, stagger: sp.quake }); } if (sp.quake) G.shake = .6; }
    else if (sp.kind === 'target') { const t = aimedSpell(p);
      if (!t || (sp.only === 'beast' && !t.def?.beast) || (sp.only === 'person' && t.t !== 'npc')) { X.toast?.('It will not work on anything here.', 'warn'); ok = false; }
      else { const lv = t.lvl || 1, cap = (4 + sv * .22) * (sp.capK || 1); if (lv > cap && sp.fx[0][0] !== 'bindspirit') X.toast?.(`${t.name} shrugs it off.`, 'warn'); else { X.spellAt?.(sp, t); for (const f of sp.fx) { if (f[0] === 'charm' && t.t === 'npc') { (S.npc[t.key] = S.npc[t.key] || {}).disp = Math.min(40, (S.npc[t.key].disp || 0) + 12); } t.fx.push({ id: f[0], mag: f[1], t: f[2], a: 0 }); if (f[0] === 'calm') { t.hostilePC = false; t.ai.tgt = null; } } V.burst(t.x, t.y + 1.2, t.z, sp.col, 10, 2); }
        if (t.t === 'npc' && t.law && !sp.illegal && sp.fx[0][0] !== 'charm' && sp.fx[0][0] !== 'calm') Gm.commit('assault', 0, t); } X.sfx?.('cast'); }
    else if (sp.kind === 'summon') { const a = p.yaw + rnd(-.6, .6), at = summonSite(p, a, 2), e = Gm.spawnMob(sp.summon, at.x, at.z, { team: 'summon' }); e.timer = sp.dur * (sp.sch === 'druid' && R.hasPerk('druid', 4) ? 2 : sp.sch === 'necro' && R.hasPerk('necro', 4) ? 99 : 1) * (X.summonDurK?.(sp) ?? 1); e.lvl = Math.round(e.lvl * (.8 + sv * .006) * (sp.lvlK || 1)); X.onSummon?.(e, sp); X.spellAt?.(sp, e); V.poof(e.x, e.y + 1, e.z, sp.col); X.sfx?.('poof');
      if (G.ents.filter(q => q.team === 'summon' && !q.dead).length > 4) { X.toast?.('You have five bound already. The second article of the Law says four.', 'warn', 'horde'); Gm.commit('horde', 0); } }
    else if (sp.kind === 'corpse') { let t = null, bd = 9; for (const e of G.ents) if (e.dead && !e.raised && e.t !== 'pc' && !e.def?.ghostly && dist(e, p) < bd && clearSight(p, e)) { bd = dist(e, p); t = e; } if (!t) { X.toast?.('There is nobody here to ask.', 'warn'); ok = false; } else { t.dead = false; t.deadT = 0; t.hp = t.hpMax * .7; t.team = 'summon'; t.hostilePC = false; t.raised = true; t.timer = sp.dur; t.ai = { st: 'idle', t: 0 }; t.fx = []; X.spellAt?.(sp, t); V.poof(t.x, t.y + 1, t.z, sp.col); X.sfx?.('poof'); } }
    else if (sp.kind === 'unlock') { const f = G.focus?.ob; if (f && f.lock && !S.world.unlocked[f.lockId || f.cid] && f.lock <= sp.lvl + (sv >= 75 ? 1 : 0)) { S.world.unlocked[f.lockId || f.cid] = 1; X.sfx?.('lock'); X.toast?.('The lock opens.'); if (f.owner) Gm.commit('lockpick', 0); } else { X.toast?.(f?.lock ? 'It is not strong enough for this lock.' : 'There is nothing locked in front of you.', 'warn'); ok = false; } }
    else if (sp.kind === 'mark') { S.mark = { cell: G.cell.id, x: p.x, z: p.z, back: G.cell.backTo }; X.toast?.('You will remember this place.'); }
    else if (sp.kind === 'return') { if (!S.mark) { X.toast?.('You have not marked anywhere.', 'warn'); ok = false; } else { V.poof(p.x, p.y + 1, p.z, sp.col); Gm.enterCell(S.mark.cell, { x: S.mark.x, z: S.mark.z, back: S.mark.back }); X.spellAt?.(sp, p); } }
    if (!ok) p.mp += cost;
    else { R.gain(sp.sch, 1.5 + cost * .22); if (sp.illegal) Gm.commit('necromancy', 0); }
    if (fxHas(p, 'invis') && sp.kind !== 'self') p.fx = p.fx.filter(f => f.id !== 'invis');
  } };
}

// ---------- everything else's turn ----------
export function moveToward(e, tx, tz, spd, dt, stop = .3) {
  const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz), A = e.ai; if (d < stop || d < 1e-6) { e.an.speed = 0; return true; }
  let ux = dx / d, uz = dz / d; if (A.side > 0) { A.side -= dt; const s = A.sideDir || 1; [ux, uz] = [ux * .3 - uz * s, uz * .3 + ux * s]; }
  const slow = fxMag(e, 'slow'); spd *= 1 - Math.min(.8, slow / 100); const c = G.cell, nx = e.x + ux * spd * dt, nz = e.z + uz * spd * dt;
  if (c.water != null && c.hgt(nx, nz) < c.water - .9 && !e.model.floaty) { A.side = .8; A.sideDir = Math.random() < .5 ? 1 : -1; e.an.speed = 0; return false; }
  if (e.def?.undead && c.outdoor && env.night > .4) for (const q of c.lamps) if (!S.world.lampsOut[q.id] && Math.hypot(q.x - nx, q.z - nz) < 6.5 && Math.hypot(q.x - e.x, q.z - e.z) >= Math.hypot(q.x - nx, q.z - nz)) { e.an.speed = 0; return false; }
  const ox = e.x, oz = e.z; e.x = nx; e.z = nz; c.col.resolve(e, e.r); e.yaw += angDiff(e.yaw, Math.atan2(ux, uz)) * Math.min(1, dt * 9); e.an.speed = spd;
  A.prog = (A.prog || 0) + Math.hypot(e.x - ox, e.z - oz); A.progT = (A.progT || 0) + dt; if (A.progT > .8) { if (A.prog < spd * .25) { A.side = .7; A.sideDir = Math.random() < .5 ? 1 : -1; } A.prog = 0; A.progT = 0; }
  return false;
}
function pickTarget(e) {
  const p = P(); let best = null, bd = 1e9;
  if (e.team !== 'summon' && (e.hostilePC || hostile(e, p)) && (perceives(e, p) || e.ai.alertT > 0)) { best = p; bd = dist(e, p); }
  for (const o of G.ents) { if (o === e || o === p || o.dead || !hostile(e, o)) continue; const d = dist(e, o); if (d < bd && d < 20 && clearSight(e, o)) { bd = d; best = o; } }
  return best;
}
const packN = e => { let n = 0; for (const o of G.ents) if (o !== e && !o.dead && o.mk === e.mk && o.ai?.tgt === e.ai.tgt && Math.abs(o.x - e.x) < 10 && Math.abs(o.z - e.z) < 10) n++; return n; };
// Build 16.37: and foes swing the same way. [name of the blow]: the clip for it, '!' for the slow heavy one. The Gilt Shield-Bearer keeps the poses made for his shield.
const SLAM = 'axe.overhead-slam'; export const FOECLIP = { sword: { slash1: 'sword.slash', slash2: 'sword.backhand', thrust: 'sword.thrust', slam: SLAM }, dagger: { thrust: 'dagger.short', slash2: 'dagger.backhand', '!thrust': 'dagger.lunge' }, axe: { chop: 'axe.chop', slash1: 'axe.wide-slash', slam: SLAM }, mace: { chop: 'mace.chop', slash2: 'mace.backhand', slam: SLAM },
  hammer: { sweep: 'hammer.wide-sweep', slam: 'hammer.ground-slam', '!slam': 'hammer.charged-slam' }, shovel: { sweep: 'hammer.wide-sweep', slam: 'hammer.ground-slam' }, pick: { chop: 'hammer.ground-slam', slam: 'hammer.charged-slam' }, hoe: { chop: 'hammer.ground-slam', sweep: 'hammer.wide-sweep', slam: 'hammer.charged-slam' }, spear: { thrust: 'spear.thrust', sweep: 'spear.sweep', '!thrust': 'spear.lunge' },
  staff: { thrust: 'staff.thrust', sweep: 'staff.sweep', slash2: 'staff.back', '!sweep': 'staff.charged' }, broom: { sweep: 'staff.sweep', '!sweep': 'staff.charged' }, torch: { slash2: 'mace.backhand', chop: 'mace.chop', slam: SLAM }, lantern: { slash2: 'mace.backhand', slam: 'mace.chop' }, none: { punchL: 'fist.jab', thrust: 'fist.cross', upper: 'fist.upper' } };
FOECLIP.giant = { punchL: 'giant.swipe', thrust: 'giant.smash', upper: 'giant.smash' };
const giant = (e, w) => !w && (e.model.L?.h || 1) >= 1.5;
const foeClip = (e, w, name, heavy) => { if (e.mk === 'giltshield') return null; const t = giant(e, w) ? FOECLIP.giant : FOECLIP[w || 'none']; return t ? (heavy && t['!' + name]) || t[name] || null : null; };
// how far off the middle of somebody is when each of these just reaches him
const ARMS = { none: .72, dagger: 1.0, sword: 1.4, axe: 1.25, mace: 1.2, hammer: 1.45, spear: 1.7, staff: 1.6, shovel: 1.5, hoe: 1.5, pick: 1.3, broom: 1.5, torch: 1.1, lantern: .9, rod: 1.6 }, SWINGS = new Set(['slash1', 'slash2', 'thrust', 'chop', 'slam', 'sweep', 'upper', 'punchL']);
function mobSwing(e, tgt, d) {
  const hum = e.model.kind === 'human', w = hum && e.model.gear?.weapon ? e.model.gear.weapon.type : null, lv = e.lvl || d?.lvl || 1, r = Math.random(), sum = e.team === 'summon';
  const base = (e.t === 'npc' ? 6 + e.lvl * 1.5 : d.dmg * (e.dmgK || 1)) * rnd(.85, 1.15) * (sum ? .8 + (e.lvl || 1) * .03 : 1), hy = e.y + (e.h || 1.6) + .35;
  let kind = 'norm'; if (!sum && tgt === P()) { const hv = Math.min(.3, .06 + lv * .014); if (r < hv) kind = 'heavy'; else if (r < hv + (hum ? .2 : .26) && lv >= 2) kind = hum ? 'double' : 'lunge'; }
  const fm = FOEMOVES[w || 'none'] || FOEMOVES.sword, name = hum ? (kind === 'heavy' ? fm[1] : pick(fm[0])) : 'bite';
  e.act = { name, t: 0, dur: (hum ? .78 : .62) * (kind === 'heavy' ? 1.7 : kind === 'lunge' ? 1.25 : 1), hitU: hum ? HITU[name] ?? .55 : kind === 'heavy' ? .62 : .55, tgt, dmg: base * (X.foeDmgK?.(e, kind) ?? 1) * (kind === 'heavy' ? 1.7 : kind === 'lunge' ? 1.2 : kind === 'double' ? .8 : 1), heavy: kind === 'heavy', lunge: kind === 'lunge', again: kind === 'double' };
  if (hum) { e.act.clip = foeClip(e, w, name, kind === 'heavy'); if (e.act.clip) e.act.hk = [e.act.hitU]; if (giant(e, w)) { e.act.dur *= 1.3; e.act.quake = e.act.clip === 'giant.smash'; } }
  e.cd = rnd(1.0, 1.7) + (d?.undead ? .4 : 0) + (kind === 'heavy' ? .5 : 0);
  if (!sum && tgt === P()) { if (kind === 'heavy') { V.mark(e.x, hy, e.z, undefined, [1, .25, .2]); V.burst(e.x, hy, e.z, [1, .3, .2], 6, 2); X.sfx?.('growl'); } else V.mark(e.x, hy, e.z, undefined, [1, 1, 1]); }
}
export function updateAI(e, dt) {
  const A = e.ai, d = e.def || {}, p = P(), n = e.npc, hum = e.model.kind === 'human'; A.alertT = Math.max(0, (A.alertT || 0) - dt); e.cd = Math.max(0, e.cd - dt);
  if (e.ridden) return;      // somebody else is doing the thinking
  if (e.timer !== undefined) { e.timer -= dt; if (e.timer <= 0 && !e.dead) { V.poof(e.x, e.y + 1, e.z); if (e.raised) kill(e); else e.remove = true; return; } }
  if (e.stun > 0 || fxHas(e, 'hold')) { e.stun = Math.max(0, (e.stun || 0) - dt); e.an.speed = 0; return; }
  if (e.kbT > 0) { e.kbT -= dt; e.x += e.vx * dt; e.z += e.vz * dt; G.cell.col.resolve(e, e.r); e.vx *= .85; e.vz *= .85; }
  // a blow in progress
  if (e.act) { const a = e.act; a.t += dt; e.an.speed = 0; // Finish the swing on its chosen line so a late sidestep can clear it.
    if (a.tgt && !a.done && (a.shot || a.t < a.dur * a.hitU - (a.heavy || a.lunge ? .22 : .09))) e.yaw += angDiff(e.yaw, Math.atan2(a.tgt.x - e.x, a.tgt.z - e.z)) * Math.min(1, dt * (a.heavy ? 2.2 : 5));
    // Build 16.46: he steps in with it, as far as what he holds really reaches (a fist is not a spear), so that a blow that hurts you is one you saw arrive
    if (hum && !a.shot && !a.done && a.tgt && SWINGS.has(a.name) && a.t > a.dur * a.hitU * .4) { const k = e.model.L?.h || 1, w = e.model.gear?.weapon?.type || 'none', d0 = dist(e, a.tgt), gap = d0 - ((ARMS[w] || 1.2) * k + a.tgt.r * .5), left = a.dur * a.hitU - a.t; if (gap > .04 && (a.steps || 0) < 1.1) { const v = Math.min(4.2, gap / Math.max(.05, left)) * dt; a.steps = (a.steps || 0) + v; e.x += Math.sin(e.yaw) * v; e.z += Math.cos(e.yaw) * v; G.cell.col.resolve(e, e.r); e.an.speed = .5; } }
    if (a.lunge && !a.done && a.t > a.dur * .3 && a.tgt && dist(e, a.tgt) > e.r + a.tgt.r + .6) { e.x += Math.sin(e.yaw) * 9 * dt; e.z += Math.cos(e.yaw) * 9 * dt; G.cell.col.resolve(e, e.r); }
    if (!a.done && a.t >= a.dur * a.hitU) { a.done = true; const t = a.tgt; if (a.quake) { const k = e.model.L?.h || 1, qx = e.x + Math.sin(e.yaw) * .9 * k, qz = e.z + Math.cos(e.yaw) * .9 * k; X.impact?.('slam', e, { x: qx, y: (e.y || 0) - 1.15, z: qz, h: 1.7 }, 1.1 * k); V.dust?.(qx, (e.y || 0) + .2, qz, 8); if (dist(e, p) < 9) G.shake = Math.max(G.shake || 0, .4); X.sfx?.('land'); } if (a.shot) a.shot(); else if (t && !t.dead && openBlow(e, t) && dist(e, t) < (d.range || (hum ? 2.3 : 1.9)) + e.r + t.r && Math.abs(angDiff(e.yaw, Math.atan2(t.x - e.x, t.z - e.z))) < 1.2) { damage(e, t, a.dmg, { el: 'phys', melee: true, heavy: a.heavy, kb: a.heavy ? 1 : .3, fx: d.poison ? [['poison', d.poison, 6]] : null }); t.lastBy = e.team === 'summon' ? p : e; } }
    if (a.t >= a.dur) { const ag = a.again && a.tgt && !a.tgt.dead && !(e.stun > 0) && openBlow(e, a.tgt) && dist(e, a.tgt) < (d.range || 2.3) + e.r + a.tgt.r + .5; e.act = null; if (ag) { mobSwing(e, a.tgt, d); e.act.again = false; e.act.dur *= .8; } else if (a.heavy || a.lunge) e.cd = Math.max(e.cd, .45); } return; }
  A.scan = (A.scan || 0) - dt; if (A.scan <= 0) { A.scan = .28 + Math.random() * .2; const t = pickTarget(e); if (t) { if (!A.tgt && t === p && e.team !== 'summon') { V.mark(e.x, e.y + (e.h || 1.6) + .4, e.z); if (d.say && !A.said) { A.said = 1; Gm.bark(e, d.say[0]); } else if (d.beast && Math.random() < .5) X.sfx?.('growl'); } A.tgt = t; A.lost = 4; } else if (A.tgt) { A.lost -= .4; if (A.lost <= 0 || A.tgt.dead) A.tgt = null; } }
  const tgt = A.tgt && !A.tgt.dead ? A.tgt : null, home = e.home || { x: e.x, z: e.z, r: 6 };
  const fear = fxHas(e, 'fear'), spd = (d.spd || (n ? 4.6 : 4)) * (e.team === 'summon' ? 1.15 : 1), ai = n ? (e.hostilePC || (tgt && tgt !== p) ? (n.fight || e.brawl ? 'melee' : 'coward') : 'npc') : d.ai;
  if (e.team === 'summon' && !tgt) { if (e.fetch && !e.waitHere && !p.boat && X.fetchAI?.(e, dt, spd)) return; if ((e.follower && e.waitHere) || p.boat) { e.an.speed = 0; return; } const dp = dist(e, p); if (dp > 3.5) moveToward(e, p.x, p.z, dp > 9 ? spd * 1.5 : spd * .8, dt, 2.5); else e.an.speed = 0; if (dp > 45 && G.cell.hgt(p.x + 1, p.z + 1) > (G.cell.water ?? -99) - .3) { e.x = p.x + 1; e.z = p.z + 1; } return; }
  // runners: deer, rabbits, frightened people, anything under a fear spell
  if (ai === 'timid' || ai === 'coward' || fear || (ai === 'farm' && A.alertT > 0) || (e.yielded)) {
    const threat = fear || ai === 'coward' || A.alertT > 0 ? (tgt || p) : (dist(e, p) < 11 && perceives(e, p) ? p : null);
    if (e.yielded) { e.an.speed = 0; return; }
    if (threat && dist(e, threat) < 26) { const a = Math.atan2(e.x - threat.x, e.z - threat.z) + Math.sin(G.time * 2 + e.x) * .5; moveToward(e, e.x + Math.sin(a) * 6, e.z + Math.cos(a) * 6, spd * (ai === 'coward' ? 1.15 : 1), dt); if (ai === 'coward' && Math.random() < dt * .25) Gm.bark(e, pick(['Help!', 'Guards! Guards!', 'Somebody!'])); if (d.fly) e.fly = 1; return; }
    e.fly = 0;
  }
  if (tgt && ai !== 'timid' && ai !== 'farm' && ai !== 'npc' && ai !== 'coward') {
    const dt2 = dist(e, tgt), reach = (d.range || (hum ? 2.3 : 1.9)) + e.r + tgt.r - .35;
    if (d.yield && tgt === p && e.hp < e.hpMax * .18 && !e.yieldDone) { e.yieldDone = true; if (Math.random() < .7) { e.yielded = true; e.hostilePC = false; A.tgt = null; if (G.lockOn === e) G.lockOn = null; Gm.bark(e, pick(['I yield! I yield!', 'That is enough! Take it, take all of it!'])); return; } }
    if (d.ai === 'pack' && e.hp < e.hpMax * .2 && !e.fled) { e.fled = true; e.fx.push({ id: 'fear', mag: 1, t: 5, a: 0 }); return; }
    if (d.summons) {
      // A first volley should leave time to clear the guard. In the coast
      // chambers call reinforcements as the fight turns, never on a loop.
      const beats = d.reinforceAt;
      const next = A.reinforced || 0;
      A.sumT = (A.sumT ?? (beats ? 3 : 5)) - dt;
      if (A.sumT <= 0 && (!beats || (next < beats.length && e.hp <= e.hpMax * beats[next])) &&
          G.ents.filter(q => q.owner === e && !q.dead && !q.gone).length < (beats ? 2 : 4)) {
        A.sumT = beats ? 6 : 13;
        if (beats) A.reinforced = next + 1;
        if (d.say) Gm.bark(e, d.say[1]);
        for (let i = 0; i < (beats ? 1 : 2); i++) {
          const a = Math.random() * TAU, at = summonSite(e, a, 3), m = Gm.spawnMob(d.summons, at.x, at.z, {});
          // Summoned casters in a confined fight get the same single
          // retreat between casts as the casters placed on that floor.
          if (e.delveStep && m.def.ai === 'caster') m.delveStep = true;
          m.owner = e; m.hostilePC = e.hostilePC; m.ai.tgt = tgt; V.poof(m.x, m.y + 1, m.z, [.6, 1, .8]);
        }
        X.sfx?.('poof'); e.act = { name: 'castSelf', t: 0, dur: .8, hitU: 2 }; return;
      }
    }
    if (ai === 'archer' || ai === 'caster') { const los = !G.cell.col.blocksBlow(e, tgt);
      // An underground caster gets one short retreat per cast. Otherwise
      // repeated frost hits can keep a pursuer just outside sword reach.
      const stepLeft = !e.delveStep || (A.backTime || 0) < .48;
      if (los && stepLeft && dt2 < (e.stairFight?.retreat ?? 5.5)) {
        if (e.delveStep) A.backTime = (A.backTime || 0) + dt;
        const a = Math.atan2(e.x - tgt.x, e.z - tgt.z);
        moveToward(e, e.x + Math.sin(a) * 4, e.z + Math.cos(a) * 4, spd * (e.delveStep ? .62 : .9), dt);
        e.yaw = Math.atan2(tgt.x - e.x, tgt.z - e.z);
      } else if (dt2 > 17 || !los) moveToward(e, tgt.x, tgt.z, spd, dt, los ? 6 : .2); else { e.an.speed = 0; e.yaw += angDiff(e.yaw, Math.atan2(tgt.x - e.x, tgt.z - e.z)) * Math.min(1, dt * 8); }
      if (e.cd <= 0 && los && dt2 < 24 && !(ai === 'caster' && fxHas(e, 'silence'))) { if (e.delveStep) A.backTime = 0; e.cd = rnd(1.8, 2.8); const sp = SPELLS[(ai === 'caster' && X.foeSpell?.(e, tgt)) || d.spell]; e.act = { name: ai === 'archer' ? 'shoot' : 'cast', t: 0, dur: ai === 'archer' ? .9 : .7, hitU: .6, tgt, shot: () => { if (tgt.dead) return; if (ai === 'archer') shoot(e, .8, 'arrow_iron', tgt); else bolt(e, { ...sp, dmg: d.dmg * (X.foeSpellK?.(e, sp) ?? 1) }, tgt); } }; if (ai === 'archer') e.aimT = .5; }
      return; }
    // charge: a boar lowers its head from a way off
    if ((d.charge || e.stairFight?.charge) && !A.charge && dt2 > 5 && dt2 < 13 && e.cd <= 0 && clearSight(e, tgt) && Math.random() < dt * 1.2) { A.charge = { t: -.55, a: Math.atan2(tgt.x - e.x, tgt.z - e.z) }; V.mark(e.x, e.y + e.h + .3, e.z); X.sfx?.('growl'); }
    if (A.charge) { const c = A.charge; c.t += dt; if (c.t < 0) { e.an.speed = 0; e.yaw += angDiff(e.yaw, Math.atan2(tgt.x - e.x, tgt.z - e.z)) * Math.min(1, dt * 6); c.a = e.yaw; return; }
      const sp2 = spd * 2.3; e.x += Math.sin(c.a) * sp2 * dt; e.z += Math.cos(c.a) * sp2 * dt; const hitWall = G.cell.col.resolve(e, e.r); e.an.speed = sp2; e.yaw = c.a; if (Math.random() < dt * 20) V.dust(e.x, e.y, e.z, 1);
      if (!c.hit && dist(e, tgt) < e.r + tgt.r + .5 && openBlow(e, tgt)) {
        c.hit = true;
        const guarded = tgt.blocking && tgt.st > 0 && Math.abs(angDiff(tgt.yaw, Math.atan2(e.x - tgt.x, e.z - tgt.z))) < 1.25;
        const harm = damage(e, tgt, d.dmg * 1.6, { el: 'phys', melee: true, kb: 1.4 });
        if (tgt === p && harm > 0 && !guarded) p.stun = Math.max(p.stun || 0, .5);
      }
      if (c.t > .95 || hitWall) { A.charge = null; e.cd = 1.4; if (hitWall) e.stun = .8; } return; }
    if (!hum && e.cd > .5 && dt2 < reach * 3.2 && tgt === p && packN(e) >= 2) { e.circ = e.circ || (Math.random() < .5 ? 1 : -1); const ca = Math.atan2(e.x - tgt.x, e.z - tgt.z) + e.circ * .8; moveToward(e, tgt.x + Math.sin(ca) * reach * 2.3, tgt.z + Math.cos(ca) * reach * 2.3, spd * .8, dt, .3); e.yaw = Math.atan2(tgt.x - e.x, tgt.z - e.z); }      // a pack goes round you while it waits its turn
    else if (dt2 > reach || !openBlow(e, tgt)) moveToward(e, tgt.x, tgt.z, spd * (dt2 > 9 && e.stairFight?.advance ? e.stairFight.advance : (d.ai === 'undead' ? 1 : 1.05)), dt, dt2 > reach ? reach * .8 : .2); else { e.an.speed = 0; e.yaw += angDiff(e.yaw, Math.atan2(tgt.x - e.x, tgt.z - e.z)) * Math.min(1, dt * 8); if (e.cd <= 0) mobSwing(e, tgt, d); }
    return;
  }
  if (n) return Gm.npcIdle(e, dt, spd);
  if (e.srv && !e.city && X.srvStep?.(e, dt)) return;      // on the way to somewhere inside a room (serve.js, minstrel.js)
  if (e.city && (e.city.after && X.cityAfter(e, dt) || X.cityStep(e, dt, spd))) return;      // somebody who lives in a far town has a day of their own (cityday.js)
  // nothing to fight: work, graze, wander near home
  if (e.work && A.alertT <= 0) { e.an.speed = 0; if (dist(e, home) > 1.5) moveToward(e, home.x, home.z, spd * .5, dt, 1); return; }
  if (dist(e, home) > home.r + 16) { moveToward(e, home.x, home.z, spd * .8, dt, 2); return; }
  A.t -= dt; if (A.t <= 0) { A.t = 2 + Math.random() * 6; if (Math.random() < .6) { const a = Math.random() * TAU, r = Math.random() * home.r; A.wx = home.x + Math.sin(a) * r; A.wz = home.z + Math.cos(a) * r; A.graze = false; } else { A.wx = null; A.graze = Math.random() < .6; } }
  if (A.wx != null) { if (moveToward(e, A.wx, A.wz, spd * (d.ai === 'undead' ? .35 : .3), dt, .6)) A.wx = null; } else e.an.speed = 0;
}
