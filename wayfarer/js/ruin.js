// Wayfarer: the ruined Vale (Build 11.7). After the fall (vfall.js) the Vale is a place to come back to, far above
// your level. Each of the four bad endings leaves its own ruin, and the choices that shaped the fall shape the ruin.
//   The singing dead (the Choir): grey-green air, graves opened in the streets, pale lamps; the Precentor of the
//     Pale Choir in the graveyard.
//   The counting town (the Folly): brown dust, the streets broken open into shafts you cannot cross; the Counting
//     Engine at the Folly.
//   The ash Vale (Harron): red air and falling embers, pools of fire in the fields that burn to stand in; the Cinder
//     Colossus at the tower.
//   The drowned Vale (the river): blue-green air, the low town flooded knee-deep, reeds and green growing up the
//     streets; the Thing in Dunmere at the dock.
// What shaped the fall shapes the ruin: how bad it was sets how many things walk it and how strong its master is;
// each choice that eased the fall makes the master weaker, each that worsened it makes it stronger; some leave a
// safe place behind (lamps that stayed lit, a Watch barricade, a bell that still rings). Three things written by
// people who were there are left in each ruin, and one of them names what went the way it did. Under the square is
// what was left behind when everybody ran. Kill the master and the ruin goes quieter.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { GB } from './geo.js';
import { M, U, SKY } from './toon.js';
import { MOBS } from './data.js';
import { BUILDINGS } from './places.js';
import { landOf } from './world.js';
import { V } from './vfx.js';
import { Q } from './quests.js';
import * as Cb from './combat.js';

const { flag, st } = Q;
const F = () => S.world?.vfall?.fall || null;
const spot = k => G.cells.vale?.spots?.[k] || (k === 'halwick' ? { x: 0, z: 0 } : null);
const rnd = (() => { let h = 1; return { seed: s => { h = s >>> 0 || 1; }, n: () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h % 100000) / 100000; } }; })();
const C = c => new THREE.Color(c);

export const RUINS = {
  choir: { name: 'The singing dead', fog: '#7c8c86', sun: [.62, .7, .64], shade: [.34, .4, .4], sky: ['#4a5652', '#6c7a74', '#8c9a92'], near: 28, far: 170,
    boss: { at: 'graveyard', mob: 'skeleton', name: 'The Precentor of the Pale Choir', hp: 2600, dmg: 34 },
    notes: [['A page from a hymn book', ['Somebody has written across the printed hymn in pencil, pressing hard.', 'They were singing our names. Not the hymn. Our names, the way you would call children in at night. I heard my mother\'s voice among them and she has been dead nine years.']],
      ['A slate from the school', ['Chalk, in a child\'s letters.', 'We are in the loft. Pa says be quiet. The people in the street are walking slow. Pa says they are not people.']]] },
  folly: { name: 'The counting town', fog: '#5e544a', sun: [.78, .7, .58], shade: [.4, .36, .34], sky: ['#4c443c', '#76685a', '#9a8a76'], near: 24, far: 150,
    boss: { at: 'folly', mob: 'tallykeeper', name: 'The Counting Engine', hp: 3000, dmg: 36 },
    notes: [['A builder\'s tally', ['Osric Plumb\'s hand, the lines getting worse as they go down.', 'Forty-one, forty-two. It counts in the walls now. I have counted with it all night so I will know when it stops. It has not stopped.']],
      ['A guild receipt, torn', ['The back of a dues receipt.', 'Gharro\'s men were taking the doors off houses while the people were still in them. I saw one of them go down with the street, still holding a door.']]] },
  harron: { name: 'The ash Vale', fog: '#6e3c2a', sun: [1.05, .62, .42], shade: [.42, .24, .2], sky: ['#3a1c14', '#8a3a22', '#c8683a'], near: 20, far: 125,
    boss: { at: 'tower', mob: 'emberlord', name: 'The Cinder Colossus', hp: 2800, dmg: 38 },
    notes: [['A burnt letter', ['Only the middle of it is left.', 'the light in the tower went white and the ground opened behind it like a door. The heat came out of it before anything else. The hens died first.']],
      ['A page of Harron\'s', ['Neat, small writing, the paper scorched at one corner.', 'If this is found: the working under the floor was never mine to close. I only kept it shut. Whoever reads this, do not try to finish what I started.']]] },
  river: { name: 'The drowned Vale', fog: '#4c6c70', sun: [.7, .84, .86], shade: [.32, .42, .46], sky: ['#34505a', '#5a7c84', '#86a4a8'], near: 26, far: 160, flood: true,
    boss: { at: 'dock', mob: 'drownedkeeper', name: 'The Thing in Dunmere', hp: 3200, dmg: 35 },
    notes: [['A wet notebook', ['Most of the ink has run. One page can be read.', 'No rain. None at all. The lake came up the street like it was walking, and something walked in it. I saw its back pass the mill. It was longer than the mill.']],
      ['A child\'s drawing', ['Charcoal on a scrap of sacking: a house, water up to the windows, and in the water a long dark shape with many eyes.', 'Underneath, in a grown-up\'s hand: she drew this two weeks before.']]] },
};
// safe places a choice left behind: [spot, radius, why]
const SAFE = {
  choir: () => flag('lampsTaught') ? [['shrine', 45, 'The Shrine Road lamps are still burning. The dead will not come into their light.']] : [],
  folly: () => flag('follyEnd') === 'watch' || flag('cellarEnd') === 'watch' ? [['halwick', 30, 'The Watch built a barricade across the square before they left. Nothing has broken it yet.']] : [],
  harron: () => st('jam') >= 100 && st('notes') >= 100 ? [['hollin', 40, 'Harron\'s warding stones still stand round Little Hollin, and the fire goes round them.']] : [],
  river: () => flag('bellHung') ? [['in_temple', 35, 'The Dunmere bell still hangs in the temple tower, and the water will not come past its sound.']] : [],
};
const at = k => { if (k.startsWith('in_')) { const b = BUILDINGS[k.slice(3)]; return b ? { x: b.x, z: b.z } : null; } return spot(k); };
export const safeZones = () => { const f = F(); return f ? (SAFE[f.line]?.() || []).map(([k, r, why]) => ({ p: at(k), r, why })).filter(z => z.p) : []; };
X.ruinSafe = (x, z) => safeZones().some(s => Math.hypot(s.p.x - x, s.p.z - z) < s.r);

// ---------- building it ----------
let built = null, pools = [];

// Build 13.2: the ruin reaches the buildings themselves. Each ending marks every house in the Vale its own way:
//   the singing dead: doors and windows boarded from outside, pale moss, a grave-candle on the step;
//   the counting town: walls split by cracks, a corner fallen into a heap, doors taken off their frames;
//   the ash Vale: walls blackened from the roof down, the roof burned to its charred ribs, embers;
//   the drowned Vale: a dark water-line round every wall, mud on the step, reeds at the corners, driftwood.
function ruinHouses(gb, c, line) { for (const k in BUILDINGS) { const b = BUILDINGS[k]; if (!b || landOf(b.x, b.z) !== 'vale') continue; const o = b.o || {}, w = b.w || 6, d = b.d || 5, base = .5, H = base + (o.h || 3) * (o.floors || 1), zf = d / 2 + .42, dx = o.doorX ?? 0, y = b.y ?? c.hgt(b.x, b.z);
    gb.push(b.x, y, b.z, b.yaw || 0);
    if (line === 'choir') { for (const [a, yy] of [[.35, 1.0], [-.3, 1.7], [.1, 2.3]]) gb.box(1.9, .22, .08, { p: [dx, base + yy, zf + .06], r: [0, 0, a], col: 0x6a5a44 });
      for (const sx of [-1, 1]) { const x = sx * (w * .5 - 1.5); if (Math.abs(x - dx) < 1.6) continue; gb.box(1.3, .2, .08, { p: [x, base + (o.h || 3) * .58, zf], r: [0, 0, sx * .5], col: 0x5e5040 }); gb.box(1.3, .2, .08, { p: [x, base + (o.h || 3) * .58, zf + .02], r: [0, 0, -sx * .5], col: 0x5e5040 }); }
      for (let i = 0; i < 3; i++) { const t = rnd.n(); gb.box(.6 + rnd.n(), .5 + rnd.n() * .8, .05, { p: [(t - .5) * w * .9, base + .3 + rnd.n() * .4, zf - .12], col: 0x6c7c5c }); }
      gb.box(.14, .3, .14, { p: [dx + .7, .55, d / 2 + .7], col: 0xd8e8d0 }); if (rnd.n() < .35) c.fires.push({ x: b.x, y: y + 1, z: b.z, c: [.55, 1, .8], ruin: 1, small: 1 }); }
    if (line === 'folly') { for (let i = 0, x = (rnd.n() - .5) * w * .6, yy = H - .2; i < 5; i++) { const nx = x + (rnd.n() - .5) * 1.2, ny = yy - .55; gb.box(.12, Math.hypot(nx - x, .55) + .05, .06, { p: [(x + nx) / 2, (yy + ny) / 2, zf - .1], r: [0, 0, Math.atan2(nx - x, .55)], col: 0x1a1612 }); x = nx; yy = ny; }
      const sx = rnd.n() < .5 ? -1 : 1; for (let i = 0; i < 9; i++) gb.box(.5 + rnd.n() * .6, .3 + rnd.n() * .4, .5 + rnd.n() * .5, { p: [sx * (w / 2 + .3 + rnd.n() * 1.2), .2 + rnd.n() * .6, d / 2 - rnd.n() * 1.6], r: [rnd.n(), rnd.n() * 3, rnd.n()], col: rnd.n() < .5 ? 0x8a8070 : 0x6a5c4c });
      gb.plane(1.3, 2.15, { p: [dx, base + 1.08, zf + .02], col: 0x0c0a08 }); gb.box(.3, 2.2, .1, { p: [dx + 1.6, .6, d / 2 + 1.2], r: [1.35, .3, 0], col: 0xb8824a }); }
    if (line === 'harron') { for (const ry of [0, Math.PI]) { gb.push(0, 0, 0, ry); for (let i = 0; i < 9; i++) { const pw = .6 + rnd.n() * 1.4, ph = .8 + rnd.n() * (H * .55); gb.push((rnd.n() - .5) * (w - pw), H - ph / 2 + .1, zf + i * .008, 0); gb.plane(pw, ph, { r: [0, 0, (rnd.n() - .5) * .5], col: i % 3 ? 0x161009 : 0x241810 }); gb.pop(); } gb.pop(); }
      for (let i = 0; i < 5; i++) { const x = (i / 4 - .5) * w * .95; gb.box(.22, .22, d * .62, { p: [x, H + .9, d * .17], r: [.75, 0, 0], col: 0x221812 }); gb.box(.22, .22, d * .62, { p: [x, H + .9, -d * .17], r: [-.75, 0, 0], col: 0x221812 }); }
      gb.box(w * 1.02, .26, .26, { p: [0, H + 1.6, 0], col: 0x1a120e }); if (rnd.n() < .4) c.fires.push({ x: b.x, y: y + H, z: b.z, c: [1, .5, .2], ruin: 1, small: 1 }); }
    if (line === 'river') { const hb = .9, yb = base + .85; gb.box(w + .08, hb, .06, { p: [0, yb, zf - .14], col: 0x2c3c30 }); gb.box(w + .08, hb, .06, { p: [0, yb, -zf + .14], col: 0x2c3c30 }); gb.box(.06, hb, d + .08, { p: [w / 2 + .06, yb, 0], col: 0x2c3c30 }); gb.box(.06, hb, d + .08, { p: [-w / 2 - .06, yb, 0], col: 0x2c3c30 });
      gb.box(2.1, .06, 1.2, { p: [dx, .3, d / 2 + .7], col: 0x3a3022 });
      for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) for (let k = 0; k < 4; k++) gb.cone(.05, 1 + rnd.n() * .8, 4, { p: [sx * (w / 2 + .5) + (rnd.n() - .5) * .6, .5, sz * (d / 2 + .5) + (rnd.n() - .5) * .6], col: 0x4a7a3a });
      gb.box(2.4, .12, .3, { p: [(rnd.n() - .5) * w, .2, d / 2 + 1.6], r: [0, rnd.n() * 3, 0], col: 0x7a6a50 }); }
    gb.pop(); } }
function build(c) { const f = F(), R0 = RUINS[f.line]; built = { cell: c, line: f.line, group: new THREE.Group() }; pools = []; const gb = new GB(), h = spot('halwick'); rnd.seed(f.day * 7919 + f.sev * 31 + 7);
  let cnt = 0; const n = 10 + f.sev * 4, around = (r0, r1) => { if (cnt++ < 4) { r0 = 9; r1 = 24; } const a = rnd.n() * Math.PI * 2, r = r0 + rnd.n() * (r1 - r0); return { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r }; };
  if (f.line === 'choir') for (let i = 0; i < n * 2; i++) { const q = around(8, 140), y = c.hgt(q.x, q.z); if (landOf(q.x, q.z) !== 'vale') continue; gb.push(q.x, y, q.z, rnd.n() * 6);
      gb.box(1.1, .25, 2, { p: [0, .08, 0], col: 0x4a3c2e }); gb.box(.6, .8, .14, { p: [0, .45, -.95], r: [-.25 + rnd.n() * .4, 0, (rnd.n() - .5) * .3], col: 0x9a9a92 }); gb.pop();
      if (i % 5 === 0) c.fires.push({ x: q.x, y: y + .8, z: q.z, c: [.55, 1, .8], ruin: 1 }); }
  if (f.line === 'folly') for (let i = 0; i < n; i++) { const q = around(10, 120), y = c.hgt(q.x, q.z); if (landOf(q.x, q.z) !== 'vale') continue; const r = 2.5 + rnd.n() * 3; gb.push(q.x, y, q.z, 0);
      gb.cyl(r, r * .8, 1.2, 14, { p: [0, -.55, 0], col: 0x0c0a08 }); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; gb.box(.9, .5, .7, { p: [Math.cos(a) * r, .1, Math.sin(a) * r], r: [rnd.n() * .5, a, 0], col: 0x6a5c4c }); } gb.pop();
      c.col.add?.({ x: q.x, z: q.z, r: r * .85 }); }
  if (f.line === 'harron') for (let i = 0; i < n; i++) { const q = around(10, 160), y = c.hgt(q.x, q.z); if (landOf(q.x, q.z) !== 'vale') continue; const r = 2 + rnd.n() * 2.6; gb.push(q.x, y, q.z, 0);
      gb.cyl(r, r, .06, 16, { p: [0, .05, 0], col: 0xff7a24 }); gb.cyl(r * .55, r * .55, .07, 12, { p: [0, .06, 0], col: 0xffd060 }); gb.pop(); pools.push({ x: q.x, z: q.z, r }); if (i % 2 === 0) c.fires.push({ x: q.x, y: y + .6, z: q.z, c: [1, .5, .2], ruin: 1 }); }
  if (f.line === 'river') { let y = -99; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; y = Math.max(y, c.hgt(h.x + Math.cos(a) * 22, h.z + Math.sin(a) * 22)); } y = Math.max(y, c.hgt(h.x, h.z)) + .4; gb.push(h.x, y, h.z, 0); gb.cyl(150, 150, .06, 64, { p: [0, 0, 0], col: 0x3e6a72 }); gb.cyl(60, 60, .065, 40, { p: [0, .002, 0], col: 0x47767c }); gb.pop();
    for (let i = 0; i < n * 2; i++) { const q = around(5, 150); if (landOf(q.x, q.z) !== 'vale') continue; const yy = c.hgt(q.x, q.z); gb.push(q.x, yy, q.z, rnd.n() * 6); for (let k = 0; k < 5; k++) gb.cone(.06, 1.3 + rnd.n(), 4, { p: [(rnd.n() - .5) * .8, .6, (rnd.n() - .5) * .8], col: 0x4a7a3a }); gb.pop(); } }
  // the notes, and the last one tells what went the way it did
  const notes = [...R0.notes, ['A letter, never sent', ['Somebody wrote this in the days after, meaning to send it to family over the hills.', ...(f.mods.length ? f.mods.slice(0, 4) : ['None of it had to happen the way it did. I keep thinking that. None of it had to.'])]]];
  notes.forEach(([title, lines], i) => { const q = around(15 + i * 25, 30 + i * 30), y = c.hgt(q.x, q.z); gb.push(q.x, y, q.z, rnd.n() * 6); gb.box(.5, .02, .38, { p: [0, .03, 0], col: 0xe8dcb8 }); gb.pop();
    c.objs.push({ kind: 'touch', id: 'ruinnote' + i, verb: 'Read', x: q.x, y, z: q.z, r: 1.6, name: title, act: () => X.say?.(title, lines), ruin: 1 }); });
  // what was left behind, under the square
  { const q = { x: h.x + 4, z: h.z - 3 }, y = c.hgt(q.x, q.z); gb.push(q.x, y, q.z, .4); gb.box(1.1, .7, .7, { p: [0, .35, 0], col: 0x5a3e24 }); gb.box(1.14, .1, .74, { p: [0, .72, 0], col: 0x3a2a1a }); gb.pop();
    c.objs.push({ kind: 'container', x: q.x, y, z: q.z, r: 1.9, cid: 'ruin_cache', loot: 'chestGood', name: 'What Was Left Behind', lock: 3, items: [['gold', 600 + f.sev * 150], ['p_heal2', 4], ['gem_pearl', 3]], ruin: 1 }); }
  ruinHouses(gb, c, f.line);      /* Build 13.2 */
  built.group.add(gb.mesh(M.world)); c.group.add(built.group); }
function unbuild() { if (!built) return; built.cell.group.remove(built.group); built.cell.fires = built.cell.fires.filter(f => !f.ruin); built.cell.objs = built.cell.objs.filter(o => !o.ruin); built = null; pools = []; }

// ---------- its master ----------
function bossTick() { const f = F(), R0 = RUINS[f.line], b = R0.boss, w = S.world.vfall; if (w.bossDown) return; const p = G.player, s = spot(b.at); if (!s || Math.hypot(p.x - s.x, p.z - s.z) > 90) return;
  if (G.ents.some(e => e.ruinBoss && !e.dead)) return; const d = MOBS[b.mob]; if (!d) return; const e = Gm.spawnMob(b.mob, s.x + 3, s.z + 3, { r: 18 });
  const k = (f.mods || []).length ? f.tags.reduce((a, t) => a * (t.endsWith('-') ? .85 : 1.15), 1) : 1, L = 40 + f.sev * 5;
  e.ruin = 1; e.ruinBoss = 1; e.boss = true; e.lvl = Math.max(L, (S.lvl || 1) + 16); e.name = b.name; e.def = { ...d, n: b.name, dmg: Math.round(b.dmg * (.8 + f.sev * .1) * k), loot: [['gold', 1, 400], ['p_heal2', 1, 2]] }; e.hp = e.hpMax = Math.round(b.hp * (.8 + f.sev * .12) * k); e.scale = 1.6; if (e.model?.root) e.model.root.scale.setScalar(1.6);
  X.toast?.(`${b.name}.`, 'warn'); }
X.ruinBossDown = e => { if (!e?.ruinBoss) return; const w = S.world.vfall; w.bossDown = 1; R.journal(`${e.name} is dead. ${RUINS[w.fall.line].name} is quieter now. Not quiet.`); X.toast?.('The ruin goes quieter.', 'quest'); };

// ---------- every frame ----------
let tB = 0, embT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const f = F(), c = G.cell; if (!f || !c || c.id !== 'vale') { if (built && (!f || c?.id !== 'vale')) unbuild(); return; }
  if (!built || built.cell !== c || built.line !== f.line) { if (built) unbuild(); build(c); }
  const p = G.player; if (!p || X.playerLand?.() !== 'vale') return;
  tB -= dt; if (tB <= 0) { tB = 1; bossTick(); for (const e of G.ents) if (e.ruinBoss && e.dead && !S.world.vfall.bossDown) X.ruinBossDown(e); }
  for (const q of pools) if (Math.hypot(p.x - q.x, p.z - q.z) < q.r * .9 && p.grounded) { p.hurtT = (p.hurtT || 0) - dt; if (p.hurtT <= 0) { p.hurtT = .5; Cb.damage(null, p, 8, { el: 'fire' }); X.toast?.('The ground is fire.', 'warn', 'lava'); } }
  if (f.line === 'harron') { embT -= dt; if (embT <= 0) { embT = .25; V.burst(p.x + (Math.random() - .5) * 16, p.y + 4 + Math.random() * 4, p.z + (Math.random() - .5) * 16, [1, .5, .2], 2, .6); } }
  if (!f.seenSafe) for (const z of safeZones()) if (Math.hypot(z.p.x - p.x, z.p.z - p.z) < z.r) { f.seenSafe = 1; X.toast?.(z.why, 'quest'); } }; }
// the air of the ruin, laid over the hour's own light
X.afterEnv = (dt, c) => { const f = F(); if (!f || !c?.outdoor || c.id !== 'vale' || X.playerLand?.() !== 'vale') return; const R0 = RUINS[f.line], k = S.world.vfall.bossDown ? .55 : .85;
  U.uFogCol.value.lerp(C(R0.fog), k); U.uSunCol.value.multiply(new THREE.Color(...R0.sun).lerp(new THREE.Color(1, 1, 1), 1 - k)); U.uShade.value.lerp(new THREE.Color(...R0.shade), k);
  SKY.uTop.value.lerp(C(R0.sky[0]), k); SKY.uMid.value.lerp(C(R0.sky[1]), k); SKY.uBot.value.lerp(C(R0.sky[2]), k); SKY.uStars.value *= 1 - k;
  U.uFogNear.value = Math.min(U.uFogNear.value, R0.near / k * .85); U.uFogFar.value = Math.min(U.uFogFar.value, R0.far / k * .85); };

X.ruinTest = { RUINS, safeZones, built: () => built, pools: () => pools };
