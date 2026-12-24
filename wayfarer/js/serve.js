// Wayfarer: the same dishes (Build 18.0). Rod's design, 15 December (section 2): "NPCs use the same dishes to serve customers, clear tables and put
// things away."
//   In every inn, whoever keeps it takes a cup or a plate that is really standing there, carries it to somebody who is sitting down, and fetches it
// again when it is empty. It is always the same cup: take it away, and there is one fewer, and they notice. Sit down at a table yourself, and they
// come and ask you what you would like. Nothing here is saved: when you come in again, everything has been washed up and stands where it did.
import * as THREE from './three.js';
import { G, S, X, on, hourOf, esc, openAir } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { BUILDINGS } from './places.js';
import { isChild } from './kidtalk.js';
import { card, bind, open, close } from './ui.js';
const { sin, cos, hypot, atan2, random, floor, min, max } = Math, of = A => A[floor(random() * A.length)];
const CUP = /^(f_ale|x_cup|y_mug|x_goblet|d_cider|d_mead|d_wine|d_palm|d_tea|d_smoketea)$/, DISH = /^(x_plate|y_bowl)$/, STEP = .4, N = 56;
const W = { c: null, t: 9, job: null, out: [], moved: new Map(), asked: null, none: 0, said: 0, at: null, pose: null, no: new Set() };

// ---------- who keeps it, and who sits there ----------
const well = e => e && !e.dead && !e.gone && !e.asleep && !e.hostilePC && !(e.alarm > 0) && !e.follower;
export function keeper(c) { if (!c || openAir(c) || c.dungeon) return null; if (c.city) { if (c.city.role !== 'inn' || c.held) return null; const i = c.city.house?.keeper, e = G.ents.find(e => e.city?.room && e.city.q?.i === i); return well(e) ? e : null; } const b = BUILDINGS[String(c.id).slice(3)]; if (!b || b.kind !== 'inn' || !b.owner) return null; const e = G.ents.find(e => e.key === b.owner); return well(e) && e.npc && !e.leaving && !e.goal ? e : null; }
const guests = () => G.ents.filter(e => well(e) && (e.t === 'npc' || e.city?.room) && e.pose?.act === 'sit' && !e.goal && !(e.npc && isChild(e.npc)) && e.city?.q.kind !== 'child');
const front = g => { const a = g === G.player ? g.seat?.yaw ?? g.yaw : g.pose?.yaw ?? g.city?.at?.yaw ?? g.yaw; return { x: g.x + sin(a) * .62, z: g.z + cos(a) * .62 }; }, atTable = (c, q) => c.col.resolve({ x: q.x, z: q.z }, .02);
const topAt = (c, q) => { let y = .84, d0 = 1.3; for (const o of c.loose || []) { const d = hypot(o.x - q.x, o.z - q.z); if (!W.moved.has(o) && o.y > .5 && o.y < 1.02 && d < d0) { d0 = d; y = o.y; } } return y; };
const dishes = (c, re, sits) => (c.loose || []).filter(o => re.test(o.item) && !o.gone && o.mesh && o.r !== 0 && !S.world.taken?.[o.id] && (o.owner || c.city) && !W.out.some(q => q.o === o) && !sits.some(g => { const f = front(g); return hypot(f.x - o.x, f.z - o.z) < .5; }));

// ---------- a way round the tables ----------
const grid = c => c.srvGrid || (c.srvGrid = new Int8Array(N * N)), cx = i => (i - N / 2) * STEP, ci = v => Math.round(v / STEP) + N / 2;
const free = (c, i, j) => { if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) return false; const g = grid(c), k = j * N + i; if (!g[k]) g[k] = c.col.resolve({ x: cx(i), z: cx(j) }, .3) ? 2 : 1; return g[k] === 1; };
export function route(c, a, b, reach = 1) { let s = null, bd = 9; for (let i = ci(a.x) - 3; i <= ci(a.x) + 3; i++) for (let j = ci(a.z) - 3; j <= ci(a.z) + 3; j++) { const d = hypot(cx(i) - a.x, cx(j) - a.z); if (d < bd && free(c, i, j)) { bd = d; s = [i, j]; } } if (!s) return null; const from = new Int32Array(N * N).fill(-1), q = [s[1] * N + s[0]]; from[q[0]] = q[0];
  for (let h = 0; h < q.length; h++) { const k = q[h], i = k % N, j = (k / N) | 0; if (hypot(cx(i) - b.x, cx(j) - b.z) <= reach) { const P = [[i, j]]; let m = k; while (from[m] !== m) { m = from[m]; P.push([m % N, (m / N) | 0]); } P.reverse(); const out = []; for (let n = 1; n < P.length; n++) { const e = P[n + 1], d = P[n], f = P[n - 1]; if (!e || e[0] - d[0] !== d[0] - f[0] || e[1] - d[1] !== d[1] - f[1]) out.push({ x: cx(d[0]), z: cx(d[1]) }); } return out.length ? out : [{ x: cx(i), z: cx(j) }]; }
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = (j + v) * N + i + u; if (from[n] >= 0 || !free(c, i + u, j + v) || u && v && !(free(c, i + u, j) && free(c, i, j + v))) continue; from[n] = k; q.push(n); } } return null; }
// whoever is on an errand is walked here, whether they belong to the Vale or to a town far away
function send(e, to, reach, back) { const c = G.cell, P = route(c, e, to, reach); if (!P) return false; const l = P[P.length - 1], g = back || { x: l.x, z: l.z, yaw: atan2(to.x - l.x, to.z - l.z) }; e.srv = { P, g, back: !!back, t: 0 }; if (e.pose?.act) e.pose = null; return true; }
const reach = (e, to, L = [1.05, 1.5, 2.1]) => L.some(r => send(e, to, r));      // across the table, if there is no way round it
const there = e => !e.srv, astray = e => !e.city && !!e.goal;
function arrive(e, v) { e.srv = null; e.an.speed = 0; if (v.back) { e.x = v.g.x; e.z = v.g.z; e.pose = W.pose || null; } if (v.g.yaw !== undefined) e.yaw = v.g.yaw; e.home = { x: e.x, z: e.z, r: 0 }; return true; }
function pace(e, dt) { const v = e.srv; if (!v || astray(e)) { e.srv = null; return false; } const w = v.P[0]; if (!w) return arrive(e, v); if (C.moveToward(e, w.x, w.z, 1.3, dt, v.P.length > 1 ? .42 : .2)) v.P.shift(); if (e.city?.ob) { e.city.ob.x = e.x; e.city.ob.z = e.z; } if ((v.t += dt) > 24) v.P.length = 0; return true; }
X.srvStep = pace; { const s0 = X.cityStep; X.cityStep = (e, dt, spd) => e.srv ? pace(e, dt) : s0 ? s0(e, dt, spd) : false; }

// ---------- the dish itself ----------
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function note(o) { if (W.moved.has(o)) return W.moved.get(o); const P = o.mesh.parent; P.updateWorldMatrix(true, false); const m = { x: o.x, y: o.y, z: o.z, r: o.r, p: o.mesh.position.clone(), a: P.worldToLocal(new THREE.Vector3(o.x, o.y, o.z)) }; W.moved.set(o, m); return m; }
function put(o, x, y, z) { const m = note(o), v = o.mesh.parent.worldToLocal(_a.set(x, y, z)); o.mesh.position.copy(m.p).add(v).sub(m.a); o.mesh.updateMatrix(); }
const setAt = (o, x, y, z) => { put(o, x, y, z); o.x = x; o.y = y; o.z = z; };
const home = o => { const m = W.moved.get(o); if (!m) return; o.x = m.x; o.y = m.y; o.z = m.z; o.r = m.r; o.mesh.position.copy(m.p); o.mesh.updateMatrix(); W.moved.delete(o); };
// between the two hands, wherever this body has them
function palms(e) { const B = e.model?.B; if (!B?.handL || !B.handR) return null; B.handL.updateWorldMatrix(true, false); B.handR.updateWorldMatrix(true, false); _a.set(0, -.075, .03).applyMatrix4(B.handL.matrixWorld); _b.set(0, -.075, .03).applyMatrix4(B.handR.matrixWorld); return { x: (_a.x + _b.x) / 2, y: (_a.y + _b.y) / 2 - .05, z: (_a.z + _b.z) / 2 }; }
const held = (o, e) => { const h = palms(e) || { x: e.x + sin(e.yaw) * .36, y: e.y + 1, z: e.z + cos(e.yaw) * .36 }; put(o, h.x, h.y, h.z); };

// ---------- what they say ----------
const SAY = { here: ['There you are. Mind your sleeve.', 'That is yours. I have filled it right up.', 'Here. That is the good one, without the crack.', 'There you are. There is more, if you want it.', 'Let it stand for a moment. It is hot.'], thanks: ['Thank you.', 'I have been thinking about that since noon.', 'You are very kind. Put it on the slate.', 'Thank you. You ought to sit down yourself, some time.'], clear: ['Have you finished with that?', 'I will take this, if you are done.', 'I will just clear that away.'], gone: ['There was a cup here. I put it here myself.', 'Where has it gone? It cannot have walked.', 'Somebody has taken it. Did anybody see who it was?'], none: ['I have got ale, and nothing to pour it into.', 'You will all have to wait. There is not one clean cup in the house.', 'Somebody has been carrying off my cups. There used to be a whole shelf of them.'],
  ask: ['What would you like?', 'You look as if you could do with something. What is it to be?', 'Good. You are sitting down. What may I bring you?', 'We have got nearly everything today. What would you like?'], sit: ['Sit there as long as you like. The chair does not cost anything.', 'That is all right. Somebody has got to sit in them.'], poor: ['Then we shall call it water. It is quite good water.'], table: ['I have put it on the table.', 'It is on the table, when you want it.'] };
const speak = (e, L) => { if (W.said > G.time) return; W.said = G.time + 5; Gm.bark(e, of(L)); };

// ---------- one errand after another ----------
function drop(back) { const j = W.job, e = W.K; if (j?.o && !j.o.gone) home(j.o); W.job = null; if (e) { e.bear = null; if (back !== false && !e.gone && !e.dead && W.at) send(e, W.at, .7, W.at) || arrive(e, { g: W.at, back: 1 }); } W.t = 5; }
export function reset() { for (const o of [...W.moved.keys()]) home(o); for (const q of W.out) if (q.g?.srvSup) { q.g.work = q.g.srvWork ?? null; q.g.srvSup = 0; } if (W.K) { W.K.bear = null; W.K.srv = null; } W.job = null; W.out = []; W.K = null; W.at = W.pose = null; W.c = null; W.t = 7 + random() * 8; W.asked = null; W.none = 0; W.no = new Set(); if (G.cell) G.cell.srvGrid = null; }
on('enter', reset);
function pickJob(c, K) { const p = G.player, sits = guests(); for (const g of sits) if (g !== K && !W.out.some(q => q.g === g)) { const f = front(g), o = (c.loose || []).find(o => !o.gone && o.mesh && o.r !== 0 && CUP.test(o.item) && hypot(o.x - f.x, o.z - f.z) < .42 && !W.out.some(q => q.o === o)); if (o) W.out.push({ o, g, at: { x: o.x, y: o.y, z: o.z }, left: 1e6, next: 2 + random() * 9, n: 0 }); }
  if (p.seat && W.asked !== p.seat && !(G.combatT > 0) && atTable(c, front(p))) { W.asked = p.seat; W.job = { k: 'ask', to: p }; if (!reach(K, p, [1.2, 1.9, 2.6])) W.job = null; return; }      // somebody new at a table comes before the second cup of anybody else
  const dry = W.out.find(q => q.left > 1e5 && q.n >= 3 && !q.sup && !q.o.gone); if (dry) { W.out = W.out.filter(q => q !== dry); W.job = { k: 'fetch', o: dry.o, g: dry.g, at: dry.at, to: { ...dry.at } }; if (reach(K, dry.at)) return; W.job = null; }
  const old = W.out.find(q => q.left <= 0 && !q.sup); if (old) { if (old.g !== p) { const o = old.o; if (o.gone) { W.out = W.out.filter(q => q !== old); W.job = { k: 'miss', to: old.at }; return reach(K, old.at) || drop(false); } } W.job = { k: 'clear', o: old.o, q: old, to: old.o }; return reach(K, old.o) || (W.out = W.out.filter(q => q !== old), home(old.o), W.job = null); }
  const want = sits.filter(g => g !== K && !W.no.has(g) && !W.out.some(q => q.g === g) && atTable(c, front(g)) && !(c.loose || []).some(o => !o.gone && (CUP.test(o.item) || DISH.test(o.item)) && hypot(o.x - front(g).x, o.z - front(g).z) < .42)); if (!want.length) return; const L = dishes(c, CUP, [...sits, ...(p.seat ? [p] : [])]); if (!L.length) { if (!W.none++) { K.yaw = atan2(p.x - K.x, p.z - K.z); speak(K, SAY.none); } W.t = 30; return; }
  serve(c, K, want[floor(random() * want.length)], CUP); }
function serve(c, K, g, re, what) { const L = dishes(c, re, guests()).sort((a, b) => hypot(a.x - K.x, a.z - K.z) - hypot(b.x - K.x, b.z - K.z)), o = L[0] || (re === DISH ? dishes(c, CUP, guests())[0] : null); if (!o) return false; W.job = { k: 'fetch', o, g, what, to: { x: o.x, y: o.y, z: o.z } }; if (!send(K, o, 1.05)) { W.job = null; return false; } return true; }
// every cup in the house is out: whoever pays gets the one that has been standing longest in front of somebody else. She takes it to be filled first
function spare(K, g, what) { const q = W.out.filter(q => q.g !== g && !q.sup && !q.o.gone).sort((a, b) => (b.n || 0) - (a.n || 0))[0]; if (!q) return false; W.job = { k: 'fetch', o: q.o, g, what, wash: 1, to: { ...q.at } }; if (!reach(K, q.at)) { W.job = null; return false; } W.out = W.out.filter(k => k !== q); return true; }
function askYou(K) { const p = G.player, rows = [['ale', 'A cup of ale', '2 coin', 2, 'f_ale', CUP], ['tea', 'Something hot to drink', '3 coin', 3, 'd_tea', CUP], ['stew', 'Whatever is in the pot', '6 coin', 6, 'f_stew', DISH]].filter(r => ITEMS[r[4]]), acts = {}, name = K.name || K.npc?.name || 'The innkeeper'; K.yaw = atan2(p.x - K.x, p.z - K.z);
  for (const [a, , , n, id, re] of rows) acts[a] = () => { close(); if (S.gold < n) { speak(K, SAY.poor); return drop(); } S.gold -= n; X.sfx?.('coin'); const st = S.npc[K.key]; if (st?.gold != null) st.gold += n; W.job = null; if (!serve(G.cell, K, p, re, id) && !spare(K, p, id)) { R.addItem(id, 1); W.said = 0; speak(K, SAY.table); drop(); } }; acts.no = () => { close(); W.said = 0; speak(K, SAY.sit); drop(); };
  const k = card({ title: esc(name), sub: esc(G.cell.name || ''), cls: 'sm', noX: true, body: `<p>${esc(of(SAY.ask))}</p><div class="rows" style="margin-top:8px">${rows.map(([a, t, s]) => `<div class="row" data-a="${a}"><span class="n">${esc(t)}<small>${esc(s)}</small></span></div>`).join('')}<div class="row" data-a="no"><span class="n">Nothing, thank you. I only wanted to sit.</span></div></div>` }); bind(k, acts); open(k, { name: 'inn' }); X.sfx?.('ui'); }
function step(c, K, dt) { const j = W.job, p = G.player; if (astray(K)) return drop(false); if (j.o && j.o.gone && j.k !== 'miss') { speak(K, SAY.gone); return drop(); } if (j.have) held(j.o, K); if ((j.t = (j.t || 0) + dt) > 45) return drop(); if (!there(K)) return; j.w = (j.w ?? .5) - dt;
  if (j.k === 'ask') { W.job = null; if (!p.seat || G.menu) return drop(); return askYou(K); }
  if (j.k === 'miss') { if (j.w > 0) return; W.said = 0; speak(K, SAY.gone); return drop(); }
  if (j.k === 'fetch') { if (j.w > 0) return; note(j.o); j.o.r = 0; j.have = 1; K.bear = 'bear'; X.sfx?.('pick'); j.k = j.o.item === 'f_ale' && !j.at && !j.wash ? 'filled' : 'fill'; j.w = 1.7; if (j.k === 'fill' && !send(K, W.at, .8)) j.k = 'filled'; return; }
  if (j.k === 'fill') { if (!j.poured) { j.poured = 1; X.sfx?.('drink'); } if (j.w > 0) return; j.k = 'filled'; }
  if (j.k === 'filled') { if (j.g !== p && !well(j.g)) { home(j.o); return drop(); } const f = j.at || front(j.g); j.f = f; j.k = 'bring'; j.w = .5; if (reach(K, f, j.g === p ? [1, 1.5, 2.1, 2.8, 3.4] : [1, 1.5, 2.1])) return;
    W.no.add(j.g); if (j.g === p && j.what) { R.addItem(j.what, 1); W.said = 0; speak(K, SAY.table); } return drop(); }
  if (j.k === 'bring') { const y = j.at ? j.at.y : topAt(c, j.f); if (j.w > 0) { const h = palms(K), u = 1 - j.w / .5; if (h) put(j.o, h.x + (j.f.x - h.x) * u, h.y + (y - h.y) * u + .10 * sin(u * 3.14), h.z + (j.f.z - h.z) * u); return; } const m = W.moved.get(j.o); setAt(j.o, j.f.x, y, j.f.z); j.o.r = m?.r || 1.5; K.bear = null; X.sfx?.('ui'); const you = j.g === p; speak(K, you && !p.seat ? SAY.table : SAY.here); W.out.push({ o: j.o, g: j.g, at: { ...j.f, y }, left: j.at ? 1e6 : you ? 40 : 34 + random() * 26, next: you ? 1.4 : 5 + random() * 5, what: j.what, n: 0 }); if (!you && random() < .5) setTimeout(() => { if (G.cell === c && well(j.g)) Gm.bark(j.g, of(SAY.thanks)); }, 1700); S.stats.served = (S.stats.served || 0) + 1; W.job = null; return drop(); }
  if (j.k === 'clear') { if (j.w > 0) return; if (j.o.gone) { speak(K, SAY.gone); W.out = W.out.filter(q => q !== j.q); return drop(); } if (random() < .5) speak(K, SAY.clear); j.o.r = 0; j.have = 1; K.bear = 'bear'; X.sfx?.('pick'); W.out = W.out.filter(q => q !== j.q); if (j.q.ob) c.objs = c.objs.filter(o => o !== j.q.ob); const m = note(j.o); j.k = 'away'; j.w = .5; if (!send(K, m, 1.05)) return drop(); return; }
  if (j.k === 'away') { if (j.w > 0) return; home(j.o); X.sfx?.('ui'); j.o = null; return drop(); } }
// somebody lifts it to their mouth
const DUR = 3.2; function sup(q, dt) { const g = q.g, o = q.o, you = g === G.player; if (o.gone || !you && (!well(g) || g.pose?.act !== 'sit') || you && !G.player.seat) { if (q.sup) { q.sup = 0; if (!you) { g.work = q.was ?? null; g.srvSup = 0; } if (!o.gone) setAt(o, q.at.x, q.at.y, q.at.z); } if (you && !G.player.seat && q.what && !q.mine) leave(q); return; }
  if (!q.sup) { if ((q.next -= dt) > 0 || q.left <= 0) return; q.sup = .001; if (you) G.player.gesture = { name: 'sup', t: DUR }; else { q.was = g.work ?? null; g.srvWork = q.was; g.srvSup = 1; g.work = 'sup'; } } q.sup += dt; const u = q.sup / DUR, h = palms(g), k = min(1, min(u, 1 - u) * 6); if (h && k > 0) put(o, q.at.x + (h.x - q.at.x) * k, q.at.y + (h.y - q.at.y) * k, q.at.z + (h.z - q.at.z) * k);
  if (u >= 1) { q.sup = 0; setAt(o, q.at.x, q.at.y, q.at.z); if (you) { q.n = (q.n || 0) + 1; q.next = .8; if (q.n >= 2 && q.what) { const id = q.what; q.what = null; q.left = 8; eat(id); } } else { g.work = q.was; g.srvSup = 0; q.n = (q.n || 0) + 1; q.next = 6 + random() * 7; } } }
const eat = id => { R.addItem(id, 1); R.useItem(id); };
// you have got up: it stays there for you
function leave(q) { q.mine = 1; const c = G.cell, d = ITEMS[q.what], ob = { kind: 'touch', id: 'inn_yours', x: q.at.x, y: q.at.y, z: q.at.z, r: 1.7, name: d.name, verb: d.type === 'food' ? 'Eat' : 'Drink', act: () => { c.objs = c.objs.filter(o => o !== ob); if (q.what) { const id = q.what; q.what = null; eat(id); } q.left = 6; } }; q.ob = ob; c.objs.push(ob); setTimeout(() => { c.objs = c.objs.filter(o => o !== ob); }, 60000); }
export function tick(dt) { const c = G.cell, p = G.player; if (!c || !p || openAir(c) || G.menu || p.dead) return; if (W.c !== c) { if (W.c) reset(); W.c = c; } const K = keeper(c); if (!K || G.combatT > 0) { if (W.job) drop(false); return; } if (W.K !== K) { W.K = K; W.at = { x: K.x, z: K.z, yaw: K.city?.at?.yaw ?? K.pose?.yaw ?? K.yaw }; W.pose = K.pose; }
  for (const q of W.out) { q.left -= dt; sup(q, dt); } if (!p.seat) W.asked = null; if (W.job) { if (!K.talking) step(c, K, dt); return; } if (!there(K)) return; if (hypot(K.x - W.at.x, K.z - W.at.z) > 1) return drop(); if ((W.t -= dt * (p.seat && W.asked !== p.seat ? 3 : 1)) > 0) return; W.t = 4 + random() * 5; const h = hourOf(); if (h < 5 && h > 2) return; pickJob(c, K); }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { (window.wfArtErrors ||= []).push('serve: ' + String(e?.stack || e)); reset(); } }; }
X.waiterTest = { W, keeper, guests, route, dishes, front, tick, reset, pickJob, serve, askYou, palms, CUP, DISH, SAY }; void max; void NPCS;
