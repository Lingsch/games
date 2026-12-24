// Wayfarer: Reckoning, the makers' own school of magic (Build 17.7). It is not in any college. Its six spells do sums on what is there: a mark that
// makes the next blows count for more, harm put off until later, half of whatever something has left, the last few moments taken back, everybody's
// health shared out evenly, and one thing struck out for good. The Clerk at the makers' ground teaches it, to somebody who has seen the count end one
// way or another, or who has begun again. The spells are in spellbook.js; how they look is in spellart.js; what the Clerk says, in againwords.js.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import * as C from './combat.js';
import * as Gm from './game.js';
import { SPELLS } from './data.js';
import { V } from './vfx.js';
import { M } from './toon.js';
const { min, max, round, hypot, sin, cos, atan2, abs, PI } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), has = id => !!X.hasTree?.(id);
export const plus = () => { try { return JSON.parse(localStorage.getItem('wf_plus') || '{}') || {}; } catch (e) { return {}; } };
let openT = -9, isOpen = false; export const reckOpen = () => { if (!S.world) return false; if (S.stats?.lastDone || S.spells?.some(k => SPELLS[k]?.sch === 'reck') || S.plus) return true; const t = performance.now(); if (t - openT > 4000) { openT = t; isOpen = !!plus().n; } return isOpen; }; X.reckOpen = reckOpen;
// whatever stands nearest to where you are looking
function aimed(p, range = 24) { let t = G.lockOn && !G.lockOn.dead ? G.lockOn : null, bs = 1e9; if (!t) for (const e of G.ents) { if (e === p || e.dead || e.team === 'summon' || e.follower) continue; const d = dist(e, p); let a = atan2(e.x - p.x, e.z - p.z) - (G.camYaw + PI); a = abs(((a + PI * 5) % (PI * 2)) - PI); if (d < range && a < .5 && d + a * 20 < bs) { bs = d + a * 20; t = e; } } return t; }
const big = e => !!(e.boss || e.farBossOf || e.farBoss || e.def?.named || e.def?.boss), foe = (e, p) => e !== p && !e.dead && e.team !== 'summon' && !e.follower && (e.hostilePC || C.hostile(e, p) || e.ai?.tgt === p);
const wronged = t => { if (t.t === 'npc' && t.law) Gm.commit('assault', 0, t); }, miss = s => { X.toast?.(s, 'warn', 'reck'); X.sfx?.('deny'); return false; };
// ---------- the last few moments, kept so that they can be taken back ----------
const PAST = []; let pT = 0, owed = null;
const DO = {
  // five blows that count for more, and the fifth one crosses it through
  tally: (p, sp, mul) => { const t = aimed(p); if (!t) return miss('There is nothing in front of you to count.'); X.spellAt?.(sp, t); t.tally = 5; t.tallyK = .35 * min(1.8, mul); t.tallyT = 24; wronged(t); V.burst(t.x, t.y + 1.6, t.z, sp.col, 10, 2); X.sfx?.('cast'); return true; },
  // take it now, and pay it back afterwards
  carry: (p, sp, mul) => { if (owed) return miss('You are still paying for the last time.'); const n = round(sp.amt * mul), got = min(n, R.maxHp() - p.hp); p.hp += got; owed = { left: got * (has('re_interest') ? .5 : 1), wait: 14, t: 0, all: got }; V.heal(p.x, p.y, p.z, sp.col); X.sfx?.('heal'); X.toast?.(got > 1 ? `${round(got)} health, on loan. It will be wanted back.` : 'You had nothing to put right.', 'skill'); return got > 1; },
  // half of what it has
  halve: (p, sp, mul) => { const t = aimed(p); if (!t) return miss('There is nothing in front of you to divide.'); X.spellAt?.(sp, t); const k = big(t) ? .1 : has('re_long') ? .6 : .5, n = min(t.hp * k * min(1.15, .85 + mul * .15), big(t) ? 400 * mul : 1e9); C.damage(p, t, max(4, n), { magic: true, el: 'none' }); wronged(t); X.toast?.(big(t) ? 'It does not divide evenly. It is too large.' : 'Half.', big(t) ? 'warn' : 'skill', 'halve'); return true; },
  // you, as you were a few moments ago
  undo: (p, sp) => { const back = has('re_memory') ? 12 : 8, q = PAST.find(q => G.time - q.t <= back && q.c === G.cell) || null; if (!q) return miss('There is nothing to put back.'); V.poof(p.x, p.y + 1, p.z, sp.col); p.x = q.x; p.z = q.z; p.y = max(q.y, G.cell.hgt(q.x, q.z)); p.yaw = q.yaw; p.hp = max(p.hp, q.hp); p.st = max(p.st, q.st); p.fx = p.fx.filter(f => q.fx.includes(f.id)); if (owed) owed = null; p.vx = p.vz = p.vy = 0; PAST.length = 0; V.poof(p.x, p.y + 1, p.z, sp.col); X.sfx?.('poof'); X.spellAt?.(sp, p); X.toast?.('You put it back as it was.', 'skill'); return true; },
  // everybody has the same
  equals: (p, sp, mul, sv) => { const L = G.ents.filter(e => foe(e, p) && !big(e) && dist(e, p) < sp.area); if (L.length < 2) return miss('It takes two of them, at least, to be equal.'); L.push(p); let has1 = 0, of = 0; for (const e of L) { has1 += e === p ? p.hp / R.maxHp() : e.hp / (e.hpMax || e.hp); of++; } const k = min(1, has1 / of + sv * .0015); for (const e of L) { if (e === p) { p.hp = max(p.hp, R.maxHp() * min(1, k + .1)); X.spellAt?.(sp, p); continue; } const want = (e.hpMax || e.hp) * k, d = e.hp - want; X.spellAt?.(sp, e); if (d > 0) C.damage(p, e, d, { magic: true, el: 'none' }); else e.hp = want; wronged(e); } V.burst(p.x, p.y + 1, p.z, sp.col, 26, sp.area); X.sfx?.('cast'); X.toast?.(`${L.length} of you, and nobody has more than anybody else.`, 'skill'); return true; },
  // gone, and nobody will remember that it was there
  strike: (p, sp, mul, sv) => { const t = aimed(p, 20); if (!t) return miss('There is nothing in front of you to strike out.'); if (t.t === 'npc' && !t.hostilePC) return miss('No. Not a person.'); const cap = has('re_page') ? .5 : .33; if (big(t)) return miss('It has been written down too many times.'); if (t.hp > (t.hpMax || t.hp) * cap && (t.lvl || 1) > sv * .16 + S.lvl * .25) return miss('There is too much of it left.'); X.spellAt?.(sp, t); wronged(t); V.poof(t.x, t.y + 1, t.z, sp.col); X.sfx?.('snap'); S.stats.struck = (S.stats.struck || 0) + 1; R.gain?.('reck', 4); C.kill(t, p); t.loot = []; setTimeout(() => { if (!t.gone) Gm.removeEnt(t); }, 60); X.toast?.('There was something there. You are nearly sure of it.', 'skill'); return true; } };
X.selfKinds = { ...(X.selfKinds || {}), carry: 1, undo: 1, equals: 1 };
X.castKinds = X.castKinds || {}; for (const k in DO) X.castKinds[k] = DO[k];
// what a mark is worth to the one who strikes
X.tallyHit = (t, amt) => { if (!(t.tally > 0)) return amt; t.tally--; const k = 1 + (t.tallyK || .35) + (t.tally ? 0 : .5); V.burst(t.x, t.y + 1.7, t.z, [.95, .85, .5], 5, 1.6); if (!t.tally) { t.stun = max(t.stun || 0, big(t) ? .5 : 1.4); X.toast?.('Five.', 'skill', 'tally'); } return amt * k; };
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const p = G.player; if (!p || !S.world) return; if ((pT -= dt) <= 0) { pT = .5; if (reckOpen() && !p.dead && S.spells.includes('correction')) { PAST.push({ t: G.time, c: G.cell, x: p.x, y: p.y, z: p.z, yaw: p.yaw, hp: p.hp, st: p.st, fx: p.fx.map(f => f.id) }); while (PAST.length && G.time - PAST[0].t > 12.6) PAST.shift(); } }
  for (const e of G.ents) if (e.tally > 0 && (e.tallyT -= dt) <= 0) e.tally = 0;
  if (owed && !p.dead) { owed.wait -= dt; if (owed.wait <= 0) { if (!owed.told) { owed.told = 1; X.toast?.('It is wanted back now.', 'warn', 'owed'); } const n = min(owed.left, dt * max(3, owed.all / 24)); owed.left -= n; p.hp = max(1, p.hp - n); if (owed.left <= 0) owed = null; } } }; }
X.reckTest = { DO, PAST, plus, reckOpen, aimed, get owed() { return owed; } };
void cos; void sin; void dayOf; void M;
