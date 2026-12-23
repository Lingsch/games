// Stars Beneath, Build 14: the dungeon ladder. Every dungeon in the open world can also be entered sealed off, with only your own group in it:
// Hard, once you have cleared it, and Nightmare, once you have cleared it on Hard. The enemies are of your level and stronger, the ones in charge
// have learned something new, and Nightmare comes with two twists that change from day to day.
import { S, TAU, X, chat, pick, rnd, floatText } from './core.js';
import { world, hgt, registerZone, zoneGen, ZONE_SIZE, addWall, linkDoors, mergeBuilt, mat4, meshWithOutline } from './world.js';
import { MOBS, randomGear, CLASSES } from './data.js';
import { INSTANCES } from './dungeons.js';
import * as Cb from './combat.js';
import * as Loot5 from './loot5.js';
import { LFG_D } from './social6.js';
import { ZONE_PATH } from './light4.js';
import * as SC from './sets.js';
import { COVER } from '../look/cover.js';
import { WORLDS } from '../look/worlds.js';
export const TIER = { dh: { name: 'Hard', n: 2, hp: 1.45, dmg: 1.2, bhp: 1.35, bdmg: 1.25, learn: 1 }, dn: { name: 'Nightmare', n: 3, hp: 1.9, dmg: 1.7, bhp: 1.8, bdmg: 1.85, learn: 2 } };
export const TWIST = {
  volatile: ['Volatile', 'What you kill bursts a moment later. Step away from it.'], bound: ['Bound together', 'When one of them falls, the others near it grow stronger.'], swift: ['Relentless', 'They are fast, and nothing holds them for long.'],
  thin: ['Thin air', 'Healing is a quarter weaker in here.'], dark: ['Lights out', 'You cannot see far. Neither, for long, can your lamps.'], hunted: ['Hunted', 'Something has followed you in, and it will find you.'],
};
const clears = () => (S.ext.clears = S.ext.clears || {}), day = () => Math.floor(Date.now() / 864e5);
export const twistsOf = k => { const K = Object.keys(TWIST); let h = day() * 7919; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = h % K.length, b = (a + 1 + (h >>> 8) % (K.length - 1)) % K.length; return [K[a], K[b]]; };
const inside = () => { const m = /^(dh|dn)_(.+)$/.exec(S.zone || ''); return m ? { t: m[1], k: m[2], T: TIER[m[1]] } : null; };
const LEARN = ['volley', 'pool', 'knock', 'slam', 'charge', 'fear', 'web'];
for (const [k, d] of Object.entries(LFG_D)) { if (d.raid || !d.at) continue;
  for (const t of ['dh', 'dn']) { const Z = `${t}_${k}`, T = TIER[t], P = d.zone; ZONE_SIZE[Z] = ZONE_SIZE[P]; if (ZONE_PATH[P]) ZONE_PATH[Z] = ZONE_PATH[P]; SC.sets[Z] = SC.sets[P]; COVER[Z] = COVER[P];
    X.land = X.land || {}; Object.defineProperty(X.land, Z, { enumerable: true, configurable: true, get: () => { const own = X.land[P], base = own?.land || P, dark = t === 'dn' && twistsOf(k).includes('dark'); return { land: base, spec: dark ? () => ({ ...(WORLDS[base] || {}), ...(typeof own?.spec === 'function' ? own.spec() : own?.spec || {}), see: [6, 46], mist: [.6, 0, 12, .05] }) : own?.spec }; } });
    INSTANCES[Z] = { parent: P, name: `${d.name} · ${T.name}` }; Object.defineProperty(INSTANCES[Z], 'out', { get: () => d.at() });
    LFG_D[Z] = { name: `${d.name} · ${T.name}`, zone: Z, hide: true, of: k, get lvl() { const L = Math.max(d.lvl[1], S.hero?.lvl || 1); return [L, L]; } };
    X.gate = X.gate || {}; X.gate[Z] = () => why(k, t); registerZone(Z, seed => seal(k, d, Z, t, seed)); } }
function why(k, t) { const d = LFG_D[k], c = clears()[k] || 0, T = TIER[t]; return (S.hero?.lvl || 1) < d.lvl[0] ? `${d.name} is for level ${d.lvl[0]}.` : c < T.n - 1 ? `Clear ${d.name}${t === 'dn' ? ' on Hard' : ''} first.` : null; }
X.ladder = (k, d, busy) => d.at ? ['dh', 'dn'].map(t => { const w = why(k, t); return ` <button data-k="${t}_${k}" ${busy ? 'disabled' : ''} ${w ? `data-why="${w}" style="opacity:.5"` : ''}>${TIER[t].name}</button>`; }).join('') + (clears()[k] === 3 && S.ext.best?.[k] ? `<br><small class="dim">best time on Nightmare: ${clock(S.ext.best[k])}</small>` : '') : '';
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// the place itself, cut out of its world: same ground, same walls, nobody else
function seal(k, d, Z, t, seed) { const T = TIER[t], w = zoneGen(d.zone)(seed), p = d.at(), q = world.places.filter(a => a.kind !== 'town').sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || { x: p.x, z: p.z - 30, R: 34 }, L = Math.max(d.lvl[1], S.hero?.lvl || 1), dx = p.x - q.x, dz = p.z - q.z, D = Math.hypot(dx, dz) || 1, rim = Math.max(q.R + 14, D + 11), near = (o, r) => Math.hypot(o.x - q.x, o.z - q.z) < r;
  const all = world.spawns.filter(s => near(s, q.R + 7)), deep = all.filter(s => s.dungeon), keep = deep.length >= 8 ? deep : all; world.spawns.length = 0; for (const s of keep) { const big = s.boss || s.boss2 || s.named; world.spawns.push({ ...s, ph: null, lvl: [L, L], respawn: 99999, solo: true, dungeon: true, mods: { hpMul: big ? T.bhp : T.hp, dmgMul: big ? T.bdmg : T.dmg, ladder: t } }); }
  if (!world.spawns.some(s => s.boss)) { const b = world.spawns.filter(s => s.named).sort((a, c) => (c.boss2 ? 1 : 0) - (a.boss2 ? 1 : 0))[0]; if (b) { b.boss = true; b.boss2 = false; } else { const c = world.spawns.sort((a, e) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(e.x - q.x, e.z - q.z))[0]; if (c) { Object.assign(c, { boss: true, named: c.mob, mods: { ...c.mods, scale: (MOBS[c.mob].scale || 1) * 1.2 } }); world.names[c.mob] = `${MOBS[c.mob].name}, in charge`; } } }
  const pr = world.props.filter(s => near(s, q.R + 9)); world.props.length = 0; world.props.push(...pr); world.towns = []; world.storyNpcs = []; world.camps = []; world.ferries = []; world.docks = []; world.zoneLines.length = 0; world.zoneLines.push({ x: q.x + dx / D * (D + 7), z: q.z + dz / D * (D + 7), r: 2.8, to: d.zone, label: 'Leave the dungeon' });
  const items = [], geo = SC.prop('markpylon', ['#3a4450', '#22282e', '#c8b070', t === 'dn' ? '#ff5a4a' : '#8ad8ff']); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, b = (i + 1) / 30 * TAU, x = q.x + Math.cos(a) * rim, z = q.z + Math.sin(a) * rim; addWall(x, z, q.x + Math.cos(b) * rim, q.z + Math.sin(b) * rim, .4); items.push({ geo, m: mat4(x, hgt(x, z), z, -a, 1) }); } meshWithOutline(mergeBuilt(items), .05); linkDoors();
  world.town = { x: p.x, z: p.z, R: 5 }; world.huntAreas = []; world.mapLabels = [{ t: d.name, x: q.x, z: q.z + q.R + 4 }]; Object.assign(world.names, { zone: `${d.name} · ${T.name}` }); return w; }
X.arrive = (prev => (zone, from) => { const m = /^(dh|dn)_(.+)$/.exec(zone); if (m && LFG_D[m[2]]) { const p = LFG_D[m[2]].at(); return { x: p.x, z: p.z }; } return prev?.(zone, from); })(X.arrive);
// ---------- what happens in there ----------
let run = null;
X.zone.push(zone => { const I = inside(); run = null; if (!I) return; const tw = I.t === 'dn' ? twistsOf(I.k) : []; run = { ...I, tw, t0: null, kills: 0, hunt: tw.includes('hunted') ? rnd(70, 120) : 0 };
  for (const e of S.ents) if (e.mob && e.boss) { const M = MOBS[e.mob]; e.mechs2 = LEARN.filter(x => !(M.mechs || []).includes(x)).sort(() => Math.random() - .5).slice(0, I.T.learn); }
  if (tw.includes('swift')) for (const e of S.ents) if (e.mob) { e.spd *= 1.22; e.ccImmune = true; }
  chat('sys', null, `${LFG_D[I.k].name}, ${I.T.name}. Everything in here is level ${S.ents.find(e => e.mob)?.lvl || S.hero.lvl}.`); for (const x of tw) chat('sys', null, `${TWIST[x][0]}: ${TWIST[x][1]}`); });
X.tick.push(dt => { if (!run || S.zone !== `${run.t}_${run.k}`) return; if (run.t0 === null) { if (S.party.some(p => Cb.inCombat(p))) run.t0 = S.time; return; }
  if (run.tw.includes('thin')) for (const p of S.party) if (!p.buffs.some(b => b.id === 'thinair')) Cb.buff(p, 'thinair', 600, { healIn: -.25 }, p);
  if (run.hunt > 0 && (run.hunt -= dt) <= 0) { const h = S.hero, a = rnd(0, TAU), L = S.ents.find(e => e.mob && !e.dead)?.lvl || h.lvl, e = Cb.makeMob(MOBS.nh_coll ? 'nh_coll' : 'nh_assess', L, { x: h.x + Math.cos(a) * 9, z: h.z + Math.sin(a) * 9, home: { x: h.x, z: h.z }, dungeon: true, named: null, elite: true, hpMul: 1.6, dmgMul: 1.3, name: 'The one that followed you' }); e.y = hgt(e.x, e.z); Cb.addThreat(e, h, 20); X.fx?.arrive?.(e); chat('sys', null, 'It has found you.'); }
  if (run.late?.length) { for (const g of run.late) if ((g.t -= dt) <= 0) { for (const p of S.party) if (!p.dead && Math.hypot(p.x - g.x, p.z - g.z) < 4.2) Cb.damage(g.src, p, p.maxHp * .28, 'fire', { noMiss: true }); X.fx?.boom?.(g.x, g.y, g.z, 4); } run.late = run.late.filter(g => g.t > 0); } });
X.kill.push(m => { if (!run || !m.ladder && !m.dungeon) return; run.kills++;
  if (run.tw.includes('volatile') && !m.boss) { S.dangers.push({ kind: 'circle', x: m.x, z: m.z, r: 4.2, t: 2, tele: true, col: '#ff8a3a' }); (run.late = run.late || []).push({ x: m.x, y: m.y, z: m.z, t: 2, src: m }); }
  if (run.tw.includes('bound')) for (const e of S.ents) if (e.mob && !e.dead && e !== m && Math.hypot(e.x - m.x, e.z - m.z) < 14) { const b = e.buffs.find(x => x.id === 'bound'), n = Math.min(5, (b?.data.stacks || 0) + 1); Cb.buff(e, 'bound', 30, { pow: .12 * n, stacks: n }, e); }
  if (!m.boss) return; const k = run.k, secs = S.time - (run.t0 ?? S.time), was = clears()[k] || 0; clears()[k] = Math.max(was, run.T.n); const who = () => Math.random() < .6 ? S.heroCls : pick(S.party.filter(p => p.cls)).cls, gt = [...Loot5.TIERS].filter(t => t.lvl <= m.lvl).pop();
  const n = run.t === 'dn' ? 2 : 1; m.loot = m.loot || []; for (let i = 0; i < n; i++) m.loot.push(gt ? Loot5.setPieceFor(who(), gt.t) : randomGear(m.lvl, who(), .9)); if (run.t === 'dn' && secs < 900) { m.loot.push(randomGear(m.lvl, S.heroCls, 1)); chat('sys', null, 'Under fifteen minutes. There is something extra for you.'); }
  if (run.t === 'dn') { const B = S.ext.best = S.ext.best || {}; if (!B[k] || secs < B[k]) { B[k] = secs; chat('sys', null, `Your best time here: ${clock(secs)}.`); } if (Object.values(clears()).filter(x => x === 3).length >= 5) Loot5.collect('title_ladder'); }
  if (was < run.T.n) chat('sys', null, run.t === 'dh' ? `${LFG_D[k].name} is cleared on Hard. Nightmare is open to you.` : `${LFG_D[k].name} is cleared on Nightmare.`); });
// clearing it in the open world opens Hard
X.kill.push(m => { if (inside() || !(m.boss || m.boss2) || !m.dungeon) return; for (const [k, d] of Object.entries(LFG_D)) { if (d.zone !== S.zone || !d.at || d.hide) continue; const p = d.at(); if (Math.hypot(p.x - m.x, p.z - m.z) > 86) continue; const near = Object.values(LFG_D).filter(q => q.zone === S.zone && q.at && !q.hide).sort((a, b) => { const A = a.at(), B = b.at(); return Math.hypot(A.x - m.x, A.z - m.z) - Math.hypot(B.x - m.x, B.z - m.z); })[0]; if (near !== d) continue; if (!clears()[k]) { clears()[k] = 1; chat('sys', null, `${d.name} is cleared. You can now try it on Hard (Book, Group).`); } } });
Loot5.COLLECT.title_ladder = { type: 'title', name: 'the Sleepless', from: 'ladder' };
