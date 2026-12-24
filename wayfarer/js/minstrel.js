// Wayfarer: music that somebody is really playing (Build 18.1). In the evening there is a band in the inn: three people in a corner, with instruments that
// can be seen in their hands (bandart.js), playing one of eleven tunes (music/tav_*, made in the soundtrack's own engine) and moving to its beat. You hear
// them through the wall as you come up the street, and clearly when you open the door. You can ask what it is called, ask for a quick one or a slow one, put a
// coin in the hat, ask them to stop, hear about their lives, and, if you have a fiddle, stand up and play with them. When a tune is over people clap, and some
// of them dance. The bands of the home lands go round the inns of their land; every town in the Far Lands has one of its own, unless something else rules there.
// Whoever plays the fiddle in the open (Jory at the fair, a minstrel in a square) is heard in the same way.
import * as THREE from './three.js';
import { G, S, X, on, hourOf, dayOf, esc, openAir } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { MOBS } from './data.js';
import { V } from './vfx.js';
import { NPCS } from './people.js';
import { BUILDINGS } from './places.js';
import { landOf } from './world.js';
import { isChild } from './kidtalk.js';
import { dressed, cityWear } from './citywear.js';
import { townOf } from './cityfolk.js';
import { route, keeper } from './serve.js';
import { TRACKS } from './musiclist.js';
import { KITS } from './bandart.js';
import { GB } from './geo.js';
import { put, hasProp, loadProps, forget } from './props.js';
import { M } from './toon.js';
import { card, bind, open, close } from './ui.js';
import * as W from './bandwords.js';
const { sin, cos, hypot, atan2, random, floor, min, max, abs, PI } = Math, TAU = PI * 2, of = A => A[floor(random() * A.length)];
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const now = () => performance.now() / 1000;

// ---------- the tunes: how many beats there are to a minute as they are felt, whether it is a quick one, and who has nothing to do in it ----------
const T = { cat: [110.7, 1], lantern: [80, 0, 'drum'], fair: [112, 1], herring: [118, 1], door: [112, 0, 'drum'], dust: [108, 1], horses: [86, 0], stair: [104, 1], rain: [74, 0], hammer: [138, 1], left: [74, 0] };
const BOW = { cat: 1.5, fair: 2, herring: 1, lantern: .5, door: .34 };
const FAM = { vale: { kit: ['fiddle', 'lute', 'drum'], set: ['cat', 'fair', 'lantern'], z: 'shire' }, north: { kit: ['box', 'fiddle', 'drum'], set: ['herring', 'door'], z: 'storm' }, west: { kit: ['lute', 'mouth', 'drum'], set: ['dust', 'horses'], z: 'canyon' }, south: { kit: ['pipes', 'thumb', 'hand'], set: ['stair', 'rain'], z: 'jungle' }, east: { kit: ['whistle', 'harp', 'drum'], set: ['hammer', 'left'], z: 'fire' } };
const famOfZone = z => X.musicTest?.FAMILY?.[z] || 'vale';
const OPENS = 18.5, SHUTS = 23.5, GAP = 17, SOLO = ['solo_fair', 'solo_cat', 'solo_lantern'], SOLOT = { solo_fair: 'fair', solo_cat: 'cat', solo_lantern: 'lantern' };
const len = id => TRACKS[id]?.[1] || 0;

// ---------- where there is a band tonight ----------
let INNS = null; const inns = () => INNS || (INNS = Object.entries(BUILDINGS).filter(([, b]) => b.kind === 'inn').map(([k, b]) => ({ k, b, land: landOf(b.x, b.z) })));
const evening = (h = hourOf()) => h >= OPENS && h < SHUTS;
// a place is the id of an inn's room: in_KEY at home, or a room of a far town (its role is 'inn')
function bandAt(id, c) { if (S.world?.vfall?.fall && /^in_/.test(id)) { const q = inns().find(q => 'in_' + q.k === id); if (!q || q.land === 'vale') return null; }
  if (/^in_/.test(id)) { const q = inns().find(q => 'in_' + q.k === id); if (!q) return null; const L = inns().filter(p => p.land === q.land && !X.innShut?.(p.k)), i = L.indexOf(q); if (i < 0) return null; const n = L.length, d = dayOf(); if (n > 1 ? (d % (n + 1)) !== i : d % 4 === 3) return null; const next = n > 1 ? L[(d + 1) % (n + 1)]?.b.name : (d + 1) % 4 === 3 ? null : q.b.name; return { id, fam: q.land, home: 1, here: q.b.name, next }; }
  if (c?.city?.role === 'inn' && !c.held) { const L = c.city.land, d = (dayOf() + hash(id)) % 3; return d === 2 ? null : { id, fam: famOfZone(L.zone), L, here: '', next: d === 0 ? 1 : 0 }; } return null; }

// the Cinderlands have no inn left: theirs plays in the open, where the people of Cragholm sit in the evening
const OPEN = { east: ['cragholm', 'Cragholm'] };
const openAt = (c, p) => { if (c.id !== 'vale' || S.world.vfall && 0 || dayOf() % 4 === 3) return null; for (const k in OPEN) { const s = c.spots?.[OPEN[k][0]]; if (s && hypot(s.x - p.x, s.z - p.z) < 58) return { id: 'open_' + k, fam: k, home: 1, out: s, here: OPEN[k][1], next: (dayOf() + 1) % 4 === 3 ? null : OPEN[k][1] }; } return null; };
function openStage(c, s) { let b = null, bs = -1e9; for (const r of [3, 3.8, 4.8, 6, 7.5]) for (let i = 0; i < 20; i++) { const a = i * TAU / 20, x = s.x + sin(a) * r, z = s.z + cos(a) * r, yaw = a + PI, fx = sin(yaw), fz = cos(yaw), Q = [[0, -.22], [1, 0], [-1, 0]].map(([u, v]) => ({ x: x + fz * u * .98 + fx * v, z: z - fx * u * .98 + fz * v })); if (!Q.every(q => clear(c, q.x, q.z, .42)) || !clear(c, x + fx * 1.2, z + fz * 1.2, .3)) continue; const H = Q.map(q => c.hgt(q.x, q.z)), rough = max(...H) - min(...H); if (rough > .3) continue; const score = -abs(r - 4.4) * .5 - rough * 3 - c.objs.filter(o => hypot(o.x - x, o.z - z) < 1.7).length * .6; if (score > bs) { bs = score; b = { x, z, yaw, Q, n: 3 }; } } return b; }

// ---------- what they are playing at this moment, whether or not you are there to hear it: it goes round and round ----------
const ASKED = {};      // id: { t0, tune } something that was asked for, or { t0, quiet } for a while
function nowAt(id, fam) { const set = FAM[fam].set, a = ASKED[id], n = now(); if (a) { if (a.quiet) { if (n < a.t0 + a.quiet) return { tune: null, quiet: 1 }; delete ASKED[id]; } else if (a.tune) { const l = len('tav_' + a.tune), u = n - a.t0; if (u < 0) return { tune: null, next: a.tune }; if (u < l) return { tune: a.tune, at: u, left: l - u }; if (u < l + GAP) return { tune: null, was: a.tune }; ASKED[id] = { base: a.t0 + l + GAP, i: (set.indexOf(a.tune) + 1) % set.length }; } }
  const b = ASKED[id], Q = b ? [...set.slice(b.i), ...set.slice(0, b.i)] : set, cyc = Q.reduce((s, k) => s + len('tav_' + k) + GAP, 0) || 60; let u = ((n - (b ? b.base : -(hash(id) % 997))) % cyc + cyc) % cyc; for (const k of Q) { const l = len('tav_' + k); if (u < l) return { tune: k, at: u, left: l - u }; u -= l; if (u < GAP) return { tune: null, was: k }; u -= GAP; } return { tune: null }; }

// ---------- a corner for them ----------
const clear = (c, x, z, r) => !c.col.resolve({ x, z }, r);
export function corner(c) { const door = c.objs.find(o => o.kind === 'door') || { x: 0, z: 5 }, seats = c.seats || (c.city?.at?.sit || []), bar = c.spots?.bar || c.city?.at?.keeper || null, mid = seats.length ? { x: seats.reduce((a, s) => a + s.x, 0) / seats.length, z: seats.reduce((a, s) => a + s.z, 0) / seats.length } : { x: 0, z: 0 }, way = bar && route(c, { x: door.x, z: door.z - .9 }, bar, 1.2) || []; let best = null, bs = -1e9;
  const taken = G.ents.filter(e => e !== G.player && !e.dead && !e.band && (e.t === 'npc' || e.city)); const fires = (c.fires || []).filter(f => (f.y ?? 0) < 1.3); const ok = (x, z) => clear(c, x, z, .36) && !fires.some(f => hypot(f.x - x, f.z - z) < 1.35) && hypot(x - door.x, z - door.z) > 2 && (!bar || hypot(x - bar.x, z - bar.z) > 1.3) && !seats.some(s => hypot(s.x - x, s.z - z) < .85) && !way.some(q => hypot(q.x - x, q.z - z) < .55);
  for (let n = 3; n && !best; n--) for (let x = -8; x <= 8; x += .4) for (let z = -8; z <= 8; z += .4) { if (!clear(c, x, z, .34)) continue; for (let a = 0; a < 8; a++) { const yaw = a * PI / 4, fx = sin(yaw), fz = cos(yaw), rx = fz, rz = -fx, P = n === 3 ? [[0, -.22], [1, 0], [-1, 0]] : n === 2 ? [[.52, 0], [-.52, 0]] : [[0, 0]], Q = P.map(([u, v]) => ({ x: x + rx * u * .98 + fx * v, z: z + rz * u * .98 + fz * v })); if (!Q.every(q => ok(q.x, q.z))) continue;
        let back = 0; for (let s = .3; s < 2.4; s += .2) { if (!clear(c, x - fx * s, z - fz * s, .16)) break; back = s; } if (back > 1.7) continue; const front = clear(c, x + fx * 1.15, z + fz * 1.15, .3) ? 1 : 0, dx = mid.x - x, dz = mid.z - z, d = hypot(dx, dz) || 1, look = (dx * fx + dz * fz) / d; if (look < .35) continue; const score = look * 2.2 + front * 1.2 - back * 1.1 - abs(d - 3.6) * .22 - taken.filter(e => Q.some(q => hypot(e.x - q.x, e.z - q.z) < .6)).length * .5; if (score > bs) { bs = score; best = { x, z, yaw, Q, n }; } } }
  return best; }

// ---------- the band itself ----------
let B = null;      // { c, id, w: bandAt, P: [ent], kit, at: corner, st: on|over|off, extra: [mesh] }
// they come in and go out by themselves, one behind the other, along the way that was found round the tables; if you stand in it they wait a moment
function stroll(e, dt) { const v = e.srv, c = B?.c, w = v.P[0], p = G.player; if (!c || !w) { e.srv = null; e.an.speed = 0; return true; } if ((v.late -= dt) > 0) { e.an.speed = 0; return true; } const dx = w.x - e.x, dz = w.z - e.z, d = hypot(dx, dz), st = 1.45 * dt; if (d <= st) { e.x = w.x; e.z = w.z; v.P.shift(); return true; }
  if (hypot(p.x - e.x - dx / d * .5, p.z - e.z - dz / d * .5) < .55 && (v.wait = (v.wait || 0) + dt) < 2.5) { e.an.speed = 0; return true; } e.x += dx / d * st; e.z += dz / d * st; e.y = c.hgt?.(e.x, e.z) || 0; let a = atan2(dx, dz) - e.yaw; a -= Math.round(a / TAU) * TAU; e.yaw += a * min(1, dt * 9); e.an.speed = 1.45; return true; }
{ const s0 = X.srvStep; X.srvStep = (e, dt) => e.band ? stroll(e, dt) : s0 ? s0(e, dt) : false; }
const doorOf = c => { const d = c.objs.find(o => o.kind === 'door'); return d && { x: d.x, z: d.z - .85 }; };
// from how far away, and from which side, they come up to a place in the open
function upFrom(c, s) { const p = G.player, f = G.camYaw === undefined ? null : [-sin(G.camYaw), -cos(G.camYaw)]; let b = null, bs = -1e9; for (let i = 0; i < 24; i++) { const a = i * TAU / 24, P = [18, 14, 10, 6].map(r => ({ x: s.x + sin(a) * r, z: s.z + cos(a) * r })); if (P.some((q, j) => !clear(c, q.x, q.z, .5) || j && abs(c.hgt(q.x, q.z) - c.hgt(P[j - 1].x, P[j - 1].z)) > 2.4 || c.water != null && c.hgt(q.x, q.z) < c.water)) continue; const q = P[0], dx = q.x - p.x, dz = q.z - p.z, score = min(40, hypot(dx, dz)) + (f && dx * f[0] + dz * f[1] < 0 ? 25 : 0); if (score > bs) { bs = score; b = P; } } return b; }
const geos = new Map(), piece = k => { let g = geos.get(k); if (!g && hasProp(k)) { const gb = new GB(); put(gb, k); g = gb.build(); geos.set(k, g); forget(); } return g; };
function setDown(c, k, x, z, yaw = 0, s = 1) { const g = piece(k); if (!g) return null; const m = new THREE.Mesh(g, M.worldIn || M.world); m.position.set(x, c.hgt?.(x, z) || 0, z); m.rotation.y = yaw; m.scale.setScalar(s); c.group.add(m); return m; }
function folk(w, i) { if (w.home) { const q = W.BAND[w.fam].who[i]; return { n: q.n, f: !!q.f, say: q.say, tune: l => { const d = dressed('minstrel', !!q.f, hash(q.n) % 7 + i, FAM[w.fam].z); Object.assign(l, d); l.female = !!q.f; l.beard = 0; l.stubble = false; if (q.hair !== undefined) l.hair = q.hair; if (q.style !== undefined) l.hairStyle = q.style; if (q.old) { l.old = true; } if (!q.f && (q.beard || q.stub)) { if (q.beard) l.beard = q.beard; if (q.stub) l.stubble = true; } if (q.h) l.h = q.h; }, seed: hash(q.n) % 9000, key: 'b:' + q.n }; }
  const L = w.L, N = townOf(L).folk || [], h = hash(w.id), q = N.length ? N[(h + i * 7) % N.length] : null, name = (q?.name || 'Somebody').split(' ')[0] + ' ' + (N[(h + i * 13 + 5) % (N.length || 1)]?.name || 'Lowe').split(' ').slice(-1)[0], A = W.FAR, say = [0, 1, 2].map(k => A[(h + i * 4 + k * 5) % A.length]); return { n: name, say, tune: l => Object.assign(l, cityWear(L, { i: 1960 + i + h % 30, name: '', job: 'minstrel', kind: 'worker', off: .5 })), seed: h % 9000 + i, key: `b:${w.id}:${i}` }; }
const fill = t => t.replace(/\{T\}/g, B?.w.L?.town || 'this town').replace(/\{W\}/g, () => { const L = B?.w.L, N = L && X.farLand?.(L.gx + 1, L.gy); return N?.town || 'the next town'; }).replace(/\{I\}/g, B?.w.next || 'home');
function come(c, w, walk) { if (!MOBS.traveller) return; if (walk) ASKED[w.id] = { base: now() + 11, i: 0 }; const at = w.out ? openStage(c, w.out) : corner(c); if (!at) return; loadProps('music'); const kit = FAM[w.fam].kit, door = w.out ? null : doorOf(c), up = walk && w.out ? upFrom(c, at) : null, P = []; B = { c, id: w.id, w, P, kit, at, st: 'on', was: null, extra: [], said: 0, req: {}, dance: [] };
  for (let i = 0; i < at.n; i++) { const q = at.Q[i], f = folk(w, i), k = kit[i], dx = at.x + sin(at.yaw) * 3 - q.x, dz = at.z + cos(at.yaw) * 3 - q.z, yaw = atan2(dx, dz) + (KITS[k].turn || 0) * (i === 2 ? 1 : i === 1 ? -1 : 1), e = Gm.spawnMob('traveller', q.x, q.z, { r: .05, seed: f.seed, tune: f.tune }); e.x = q.x; e.z = q.z; e.y = c.hgt?.(q.x, q.z) || 0; e.yaw = yaw; e.name = f.n; e.team = 'tame'; e.settler = 1; e.band = { i, k, f, x: q.x, z: q.z, yaw }; e.home = { x: q.x, z: q.z, r: 0 }; e.hp = e.hpMax = 200; P.push(e);
    c.objs.push({ kind: 'touch', id: `band_${i}`, band: 1, x: e.x, y: e.y, z: e.z, r: 1.9, name: f.n, title: '', verb: 'Talk', ent: e, act: () => talk(e) });
    if (KITS[k].sit) { e.pose = { act: 'sit' }; const m = setDown(c, 'stool', q.x, q.z, yaw); if (m) B.extra.push(m); }
    const R0 = walk ? up ? [...up.slice(1), q] : door ? route(c, door, q, .5) : null : null; if (R0) { const a = up ? up[0] : door; e.x = a.x; e.z = a.z; e.y = c.hgt?.(e.x, e.z) || 0; e.srv = { P: R0, late: i * 1.1 }; e.band.pose = e.pose; e.pose = null; } }
  const hx = at.x + sin(at.yaw) * 1.12, hz = at.z + cos(at.yaw) * 1.12; if (clear(c, hx, hz, .15)) { const m = setDown(c, 'mu_hat', hx, hz, at.yaw + .4); if (m) B.extra.push(m); else B.hatLate = [hx, hz]; c.objs.push({ kind: 'touch', id: 'band_hat', band: 1, x: hx, y: c.hgt?.(hx, hz) || 0, z: hz, r: 1.25, name: W.HAT[0], get verb() { return G.player?.sneak ? W.HAT[2] : W.HAT[1]; }, act: hat }); } }
function leave() { if (!B) return; for (const e of B.P) { e.srv = null; if (!e.gone) Gm.removeEnt(e); } for (const m of B.extra) m.parent?.remove(m); restore(); B.c.objs = B.c.objs.filter(o => !o.band); B = null; }
on('enter', () => { leave(); door0 = null; const c = G.cell; if (!c || openAir(c) || c.dungeon || !S.world) return; const w = bandAt(c.id, c); if (w && evening()) try { come(c, w); } catch (e) { console.error('band', e); } });

// ---------- talking to them ----------
const told = k => { const s = S.world.bands = S.world.bands || {}; return s[k] = s[k] || { n: 0 }; };
const coinOf = () => B?.w.L ? 2 + floor((B.w.L.level || 1) / 6) : 1;
function talk(e, line) { if (!B) return; const f = e.band.f, m = nowAt(B.id, B.w.fam), st = told(f.key), quiet = !!m.quiet, tn = m.tune || m.was, W1 = W.ROW, over = B.st !== 'on', rows = [], acts = { x: () => close() }, add = (a, t, fn, sub = '', off) => { acts[a] = off ? () => {} : fn; rows.push(`<div class="row${off ? ' off' : ''}" data-a="${a}"><span class="n">${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></div>`); };
  e.yaw = atan2(G.player.x - e.x, G.player.z - e.z); const say = t => talk(e, fill(t)); if (!line) line = over ? of(W.SAY.over) : of(m.tune ? W.SAY.busy : W.SAY.hello);
  if (tn && !over && !quiet) add('t', m.tune ? W1.tune : W1.tune0, () => say(W.TUNE[tn][1]));
  add('y', W1.you, () => { if (st.n >= f.say.length && st.d !== dayOf()) { st.n = 0; } const t = st.n < f.say.length ? f.say[st.n] : null; if (t) { st.n++; st.d = dayOf(); if (st.n === 1) X.repGain?.(.2); } say(t || W.SAY.more[hash(f.key) % W.SAY.more.length]); });
  if (!over && !quiet) for (const [k, q] of [['quick', 1], ['slow', 0]]) add(k, W1[k], () => { const L = FAM[B.w.fam].set.filter(t => T[t][1] === q); if (m.tune && T[m.tune][1] === q) return say(of(W.SAY.same)); const t = L.find(t => t !== tn) || L[0]; if (!t) return say(W.SAY.more[0]); ASKED[B.id] = { t0: now() + 2.6, tune: t }; B.was = null; say(of(W.SAY[k])); });
  if (!over && R.itemCount('x_fiddle') > 0 && !quiet) add('j', W1.join, () => { if (!m.tune || !T[m.tune][1] || m.left < 14) return say(m.tune && !T[m.tune][1] ? W.SAY.joinno[0] : of(W.SAY.join).split('? ')[0] + '? ' + W.SAY.joinno[0].split('. ').pop()); join(e); });
  { const n = coinOf(); add('c', W1.coin, () => { S.gold -= n; X.sfx?.('coin'); S.stats.hat = (S.stats.hat || 0) + n; const day = dayOf(); if (st.c !== day) { st.c = day; X.repGain?.(.4); } say(of(W.SAY.coin)); }, `${n} coin`, S.gold < n); }
  if (!over) add('w', W1.where, () => say(B.w.home ? B.w.next && B.w.next !== B.w.here ? W.SAY.where[1] : B.w.next ? W.SAY.where[0] : W.SAY.where[2] : B.w.next ? W.SAY.where[0] : W.SAY.where[2]));
  if (!over) add('s', quiet ? W1.go : W1.stop, () => { if (quiet) { delete ASKED[B.id]; B.was = null; ASKED[B.id] = { t0: now() + 1.5, tune: FAM[B.w.fam].set[0] }; return say(W.SAY.go[0]); } ASKED[B.id] = { t0: now(), quiet: 240 }; B.hush = 1.6; say(of(W.SAY.stop)); });
  rows.push(`<div class="row" data-a="x"><span class="n">${esc(W1.bye)}</span></div>`); const k = card({ title: esc(f.n), sub: esc(tn && m.tune && !over ? W.TUNE[tn][0] : B.w.home ? W.BAND[B.w.fam].n : ''), cls: 'sm', body: `<p class="say">${esc(line)}</p><div class="rows" style="margin-top:8px">${rows.join('')}</div>` }); bind(k, acts); open(k, { name: 'band' }); X.sfx?.('ui'); }
function hat() { if (!B) return; const p = G.player; if (p.sneak) { if (B.robbed) return X.toast?.('There is nothing in it.'); B.robbed = 1; const n = 5 + floor(random() * 8) * coinOf(); S.gold += n; X.sfx?.('coin'); X.toast?.(`${n} coin`, 'loot'); Gm.commit('theft', n * 3); ASKED[B.id] = { t0: now(), quiet: 900 }; const e = B.P[0]; if (e) Gm.bark(e, of(W.SAY.theft)); B.sour = 1; X.infGain?.(1); return; }
  const n = coinOf(); if (S.gold < n) return X.toast?.('I have nothing to put in it.', 'warn'); S.gold -= n; X.sfx?.('coin'); S.stats.hat = (S.stats.hat || 0) + n; const st = told('hat'); if (st.d !== dayOf()) { st.d = dayOf(); X.repGain?.(.4); } if (B.said < now()) { B.said = now() + 6; const e = of(B.P.filter(e => !e.srv)); if (e) Gm.bark(e, of(W.SAY.coin)); } }

// ---------- playing with them ----------
let J = null; function join(e) { close(); const p = G.player, a = B.at, s = { x: a.x + sin(a.yaw) * .95 + cos(a.yaw) * 1.25, z: a.z + cos(a.yaw) * .95 - sin(a.yaw) * 1.25 }; B.c.col.resolve(s, .36); p.x = s.x; p.z = s.z; p.yaw = a.yaw; p.gesture = { name: 'fiddle', t: 1e9 }; const m = nowAt(B.id, B.w.fam); J = { id: B.id, tune: m.tune, t0: now(), x: p.x, z: p.z }; X.toast?.(`${W.TUNE[m.tune][0]}. Stand still, and play.`, 'quest', 'joinband'); Gm.bark(e, of(W.SAY.join)); }
function joinTick() { const p = G.player; if (!J) return; const m = B && B.id === J.id ? nowAt(B.id, B.w.fam) : null; if (!m || p.gesture?.name !== 'fiddle' || p.dead || G.combatT > 0) { const long = now() - J.t0 > 20; J = null; if (p.gesture?.name === 'fiddle') p.gesture = null; if (B && !long && B.P[0]) Gm.bark(B.P[0], W.SAY.left[0]); return; }
  if (m.tune === J.tune) { p.model.beat = beatOf(m); p.model.bowRate = BOW[m.tune] || 1; return; } const s = min(1, (now() - J.t0) / 60), n = floor(3 + s * 9 + R.sk('speech') / 14) * coinOf(); p.gesture = null; p.model.beat = null; J = null; S.gold += n; X.sfx?.('coin'); X.toast?.(`${n} coin, out of the hat`, 'loot'); R.gain?.('speech', 6 + s * 14); S.stats.played = (S.stats.played || 0) + 1; const day = dayOf(), st = told('join'); if (st.d !== day) { st.d = day; X.repGain?.(1.2); } S.world.flags.buskFine = 1; setTimeout(() => { if (B?.P[0]) Gm.bark(B.P[0], of(W.SAY.joined)); }, 2600); }

// ---------- the room: clapping, and dancing ----------
const beatOf = m => { const id = 'tav_' + m.tune, a = X.musicPos?.(id); return (a ?? m.at) * T[m.tune][0] / 60; };
const guests = () => G.ents.filter(e => e !== G.player && !e.band && !e.dead && !e.gone && !e.asleep && !e.hostilePC && !(e.alarm > 0) && !e.srv && (e.t === 'npc' || e.city?.room) && !(e.npc && isChild(e.npc)) && hypot(e.x - B.at.x, e.z - B.at.z) < 11);
function clap() { const L = guests(), n = min(7, 2 + L.length); for (let i = 0; i < n; i++) setTimeout(() => X.sfx?.('clap'), i * 60 + random() * 200); setTimeout(() => X.sfx?.('clap'), 700); setTimeout(() => X.sfx?.('clap'), 1250); const A = L.sort(() => random() - .5); if (A[0]) Gm.bark(A[0], of(W.SAY.clap)); if (A[1] && random() < .5) setTimeout(() => { if (B && !A[1].gone) Gm.bark(A[1], of(W.SAY.clap)); }, 1600); for (const e of A.slice(0, 3)) if (e.pose?.act !== 'sit' && !e.work && !e.bear) { e.work = 'cheer'; setTimeout(() => { if (e.work === 'cheer') e.work = null; }, 1900); } }
function restore() { for (const q of B?.dance || []) { q.e.work = q.was; q.e.model && (q.e.model.beat = null); if (q.home) q.e.yaw = q.yaw; } if (B) B.dance = []; }
function dancers(m) { if (!m.tune || !T[m.tune][1] || hourOf() < 19.2) { if (B.dance.length) restore(); return; } if (B.dance.length || B.tried === m.tune) return; B.tried = m.tune; const K = keeper(B.c), L = guests().filter(e => e !== K && !e.pose?.act && !e.goal && !e.work && !e.talking && clear(B.c, e.x, e.z, .3)).sort(() => random() - .5).slice(0, 3); for (const e of L) { B.dance.push({ e, was: e.work ?? null, yaw: e.yaw, home: 1 }); e.work = 'dance'; } if (L[0] && random() < .7) setTimeout(() => { if (B && !L[0].gone && L[0].work === 'dance') Gm.bark(L[0], of(W.SAY.dance)); }, 5000); }

// ---------- as it goes on ----------
let tS = 0, HEARD = null, door0 = null, tV = 0;
function inside(dt) { const c = B.c, h = hourOf(), m = nowAt(B.id, B.w.fam); if (B.st === 'on' && !evening(h)) { if (h < SHUTS) return leave(); B.st = 'over'; B.offT = 9; restore(); const e = B.P[0]; if (e) Gm.bark(e, of(W.SAY.over)); } if (B.st === 'over' && !B.w.out && G.menu !== 'band' && (B.offT -= dt) < 0) pack(); if (B.st === 'off' && !B.P.length) return leave();
  if (B.hatLate) { const [x, z] = B.hatLate, g = setDown(c, 'mu_hat', x, z, B.at.yaw + .4); if (g) { B.extra.push(g); B.hatLate = null; } }
  const on = B.st === 'on' && m.tune && !(G.combatT > 0 || G.threat), beat = on ? beatOf(m) : 0; for (const e of B.P) { if (e.srv) { const o = c.objs.find(o => o.ent === e); if (o) { o.x = e.x; o.z = e.z; } e.work = null; e.band.walk = 1; continue; } if (e.band.walk) { e.band.walk = 0; if (B.st === 'off') { Gm.removeEnt(e); c.objs = c.objs.filter(o => o.ent !== e); B.P = B.P.filter(q => q !== e); X.sfx?.('door'); continue; } if (e.band.pose) e.pose = e.band.pose; e.x = e.band.x; e.z = e.band.z; e.y = c.hgt?.(e.x, e.z) || 0; const o = c.objs.find(o => o.ent === e); if (o) { o.x = e.x; o.z = e.z; } }
    if (e.dead) { ASKED[B.id] = { t0: now(), quiet: 9999 }; continue; } const scared = e.ai?.alertT > 0 || e.alarm > 0; e.work = B.st !== 'on' || scared ? null : e.band.k; if (!e.talking && G.menu !== 'band') { let d = e.band.yaw - e.yaw; d -= Math.round(d / TAU) * TAU; e.yaw += d * min(1, dt * 4); } if (e.model) { e.model.beat = beat; e.model.beatOn = !!on && T[m.tune]?.[2] !== e.band.k; e.model.bowRate = BOW[m.tune] || 1; } }
  if (B.dance.length) for (const q of B.dance) { if (q.e.model) q.e.model.beat = beat; if (q.e.work === 'dance') q.e.yaw += dt * (.7 + (q.e.x * 7 % 1) * .5); } if (on && (tV -= dt) < 0) { tV = 1.1 + random() * 1.4; const e = of(B.P); if (e && !e.srv) V.note(e.x, e.y + 1.9, e.z); }
  if (B.hush > 0 && (B.hush -= dt) <= 0) { const g = of(guests()); if (g) Gm.bark(g, of(W.SAY.hush)); }
  const tn = on ? m.tune : null; if (B.was !== tn) { if (B.was && !tn && m.was === B.was && B.st === 'on') { clap(); restore(); B.tried = null; } B.was = tn; } if (B.st === 'on') dancers(on ? m : {}); }
// at the end of the evening they take the hat and go home
function pack() { const c = B.c, d = doorOf(c); B.st = 'off'; for (const m of B.extra) m.parent?.remove(m); B.extra = []; B.hatLate = null; c.objs = c.objs.filter(o => o.id !== 'band_hat'); B.P.forEach((e, i) => { const P = d && !e.dead && route(c, e, d, .6); if (e.dead) { e.band.walk = 0; return; } e.pose = null; e.work = null; e.srv = { P: P || [], late: i * 1.2 }; e.band.walk = 1; }); B.P = B.P.filter(e => !e.dead); }
// the doors of the inns in the place where you are, for hearing it from the street
function doorsOf(c) { if (door0?.c === c && door0.n === c.objs.length) return door0.L; const L = []; for (const o of c.objs) { if (o.kind !== 'door' || typeof o.to !== 'string') continue; if (c.far && c.plan) { if (c.plan.lots?.[o.lot]?.role === 'inn') L.push({ x: o.x, z: o.z, id: o.to, L: c.far }); } else if (/^in_/.test(o.to) && BUILDINGS[o.to.slice(3)]?.kind === 'inn') L.push({ x: o.x, z: o.z, id: o.to }); } door0 = { c, n: c.objs.length, L }; return L; }
function listen() { HEARD = null; const c = G.cell, p = G.player; if (!c || !p || p.dead || p.boat) return; if (G.combatT > 0 || G.threat) return;
  if (B && B.c === c) { const d = hypot(p.x - B.at.x, p.z - B.at.z); if (B.st !== 'on' || B.w.out && d > 32) return; const m = nowAt(B.id, B.w.fam); if (B.w.out) { HEARD = m.tune ? { id: 'tav_' + m.tune, at: m.at, level: (1 - d / 32) ** 1.25, cut: 20000 } : d < 14 ? { id: null } : null; return; } if (B.P.some(e => e.srv)) { HEARD = { id: null }; return; } HEARD = m.tune ? { id: 'tav_' + m.tune, at: m.at, level: max(.5, 1 - max(0, d - 2) * .05), cut: 20000 } : { id: null }; return; }
  if (!openAir(c)) return; let best = null; if (evening() && !X.cityHeld?.(c)) for (const o of doorsOf(c)) { const d = hypot(o.x - p.x, o.z - p.z); if (d > 17 || best && d > best.d) continue; const w = bandAt(o.id, o.L ? { city: { role: 'inn', land: o.L } } : null); if (w) best = { d, w }; }
  for (const e of G.ents) { if (e.ast?.work !== 'fiddle' || e === p || e.dead) continue; const d = hypot(e.x - p.x, e.z - p.z); if (d > 26 || best && d * .8 > best.d) continue; best = { d: d * .8, e, D: d }; }
  if (!best) return; if (best.e) { const e = best.e, s = soloAt(e); HEARD = s.id ? { id: s.id, at: s.at, level: .95 * (1 - best.D / 26) ** 1.3, cut: 20000 } : { id: null }; return; }
  const m = nowAt(best.w.id, best.w.fam); HEARD = m.tune ? { id: 'tav_' + m.tune, at: m.at, level: .5 * (1 - best.d / 17) ** 1.2 + .02, cut: 380 + 500 * max(0, 1 - best.d / 5) } : null; }
function soloAt(e) { const o = hash(e.key || e.name) % 700, L = SOLO.map(id => [id, len(id)]), cyc = L.reduce((s, q) => s + q[1] + 12, 0) || 60; let u = (now() + o) % cyc; for (const [id, l] of L) { if (u < l) return { id, at: u }; u -= l + 12; if (u < 0) return { id: null }; } return { id: null }; }
X.bandHeard = () => HEARD;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c || !p || !S.world) return; if (B && B.c !== c) leave(); if (B) try { inside(dt); joinTick(); } catch (e) { console.error('band', e); leave(); } else if (J) { J = null; }
  for (const e of G.ents) if (e.ast?.work === 'fiddle' && !e.band && e !== p && e.model) { const s = soloAt(e), k = SOLOT[s.id]; e.model.beatOn = !!k; if (k) { e.model.beat = (X.musicPos?.(s.id) ?? s.at) * T[k][0] / 60; e.model.bowRate = BOW[k]; } }
  if ((tS -= dt) > 0) return; tS = .25; listen(); if (B?.w.out && hypot(p.x - B.w.out.x, p.z - B.w.out.z) > (evening() ? 74 : 42)) leave(); if (!B && c.id === 'vale' && evening()) { const w = openAt(c, p); if (w) try { come(c, w, hypot(w.out.x - p.x, w.out.z - p.z) < 40); } catch (e) { console.error('band', e); } } if (!B && !openAir(c) && !c.dungeon && evening()) { const w = bandAt(c.id, c); if (w) try { come(c, w, true); } catch (e) { console.error('band', e); } } }; }
X.bandTest = { T, FAM, bandAt, nowAt, corner, come, leave, talk, hat, join, inns, evening, soloAt, listen, get B() { return B; }, get J() { return J; }, heard: () => HEARD, ASKED, dancers, clap };
void NPCS;
// a town that is fought over has a piece of its own (music.js)
X.bigFight = () => !!(X.warTest?.war?.() || X.realmTown?.fight);
