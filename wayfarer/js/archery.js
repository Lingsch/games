// Wayfarer: the butts. Two straw targets in the field outside the east gate, a peg twenty-five paces back, and old
// Watchman Oake on the gate, who taught half the Watch to shoot. An arrow that strikes a face sticks in it and scores by
// its ring (gold 10, red 8, blue 6, black 4, white 2); walk up and pull them out again. Ask Oake to count a round: six
// arrows from the peg; forty or better pays, and the first time he hands over his old Ironbark bow. On Fair Day it is
// the Fair Shoot: five coin to enter, a ribbon for beating Watchwoman Brand's forty-four.
import * as THREE from './three.js';
import { G, S, X, on, dayOf } from './core.js';
import { M } from './toon.js';
import { propMesh } from './propart.js';
import { GB } from './geo.js';
import { ITEMS } from './data.js';
import { clears } from './world.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { fairDay } from './life.js';

export const RANGE = { peg: [55, 15], butts: [[80, 12.5], [80, 18]] };      // shooting east, beside the road out of the east gate
const FACE = .85, CY = 1.25, RINGS = [[.17, 10, 'Gold', 0xf0c030], [.34, 8, 'Red', 0xd0402e], [.51, 6, 'Blue', 0x3a6ac8], [.68, 4, 'Black', 0x2a2a30], [.85, 2, 'White', 0xf4f0e4]];
clears.push({ x: 59, z: 15, r: 8 }, { x: 68, z: 15, r: 9 }, { x: 78, z: 15, r: 9 });      // no trees in the lane (registered before the Vale is planted)
const butts = []; let built = false, round = null, aGeo = null;
const seen = new WeakSet();
const pay = n => { S.gold += n; X.toast?.(`${n} coin`, 'loot'); X.sfx?.('coin'); };
const say = t => X.toast?.(`Oake: "${t}"`, 'quest');
function arrowGeo() {
  if (aGeo) return aGeo; aGeo = new THREE.CylinderGeometry(.014, .014, .8, 4).rotateX(Math.PI / 2); const n = aGeo.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { c[i * 3] = .82; c[i * 3 + 1] = .7; c[i * 3 + 2] = .5; } aGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return aGeo;
}
function build(c) {
  built = true; const gb = new GB(), wood = 0x7a5a36, [px, pz] = RANGE.peg;
  RANGE.butts.forEach(([x, z], i) => {
    const y0 = c.hgt(x, z), ry = Math.atan2(px - x, pz - z), nx = Math.sin(ry), nz = Math.cos(ry);
    const hd = propMesh('g_butt', M.world); if (hd) { hd.position.set(x, y0, z); hd.rotation.y = ry; c.group.add(hd); } else {
    gb.push(x, y0, z, ry);
    for (const s of [-1, 1]) gb.box(.1, 1.7, .1, { p: [s * .6, .75, -.34], r: [-.28, 0, s * .06], col: wood });      // the stand
    gb.box(1.5, .09, .09, { p: [0, .45, -.14], col: wood });
    gb.cyl(.88, .88, .5, 18, { p: [0, CY, 0], r: [Math.PI / 2, 0, 0], col: [0xc09a58, 0xe2c884] });                    // the straw boss
    RINGS.slice().reverse().forEach(([r, , , col], k) => gb.cyl(r, r, .02, 24, { p: [0, CY, .26 + k * .006], r: [Math.PI / 2, 0, 0], col }));
    gb.pop(); }
    const b = { x, z, nx, nz, fx: x + nx * .29, fy: y0 + CY, fz: z + nz * .29, stuck: [], o: null };
    b.o = { kind: 'touch', id: 'butt' + i, verb: 'Look', x: x + nx * 1.1, y: y0, z: z + nz * 1.1, r: 2.2, name: 'The Butts', say: 'It is straw and sacking, and somebody has painted the rings on it. You shoot from the peg.' };
    c.objs.push(b.o); c.col.add({ x, z, r: .8 }); butts.push(b);
  });
  const y = c.hgt(px, pz), pm = propMesh('g_peg', M.world); if (pm) { pm.position.set(px, y, pz); c.group.add(pm); } else { gb.cyl(.05, .065, 1.2, 6, { p: [px, y + .6, pz], col: wood }); gb.box(.03, .22, .34, { p: [px, y + 1.05, pz + .18], col: 0xd0402e }); }      // the peg, with a rag on it
  c.objs.push({ kind: 'touch', id: 'peg', verb: 'Look', x: px, y, z: pz, r: 1.6, name: 'The Peg', say: 'You shoot from here. It is twenty-five paces to the straw. Watchman Oake paced it out.' });
  if (!pm) c.group.add(gb.mesh(M.world));
}
const arrowsHeld = () => (S.eq.ammo ? R.itemCount(S.eq.ammo) : 0) + (S.eq.ammo !== 'arrow_iron' ? R.itemCount('arrow_iron') : 0) + (S.eq.ammo !== 'arrow_silver' ? R.itemCount('arrow_silver') : 0) + (S.eq.ammo !== 'arrow_crow' ? R.itemCount('arrow_crow') : 0);
function strike(b, s, x, y, z, r) {
  const ring = RINGS.find(q => r < q[0]), pts = ring[1], p = G.player, ammo = s.ammo; s.life = 0; s.ammo = null;      // it stays in the straw, not on the ground
  const v = Math.hypot(s.vx, s.vy, s.vz) || 1, m = new THREE.Mesh(arrowGeo(), M.char); m.position.set(x - s.vx / v * .25, y - s.vy / v * .25, z - s.vz / v * .25); m.lookAt(m.position.x + s.vx, m.position.y + s.vy, m.position.z + s.vz); G.cell.group.add(m);
  b.stuck.push({ m, ammo }); if (b.stuck.length > 14) { const o = b.stuck.shift(); o.m.parent?.remove(o.m); } b.o.verb = `Pull arrows (${b.stuck.length})`;
  const d = Math.hypot(p.x - b.x, p.z - b.z); R.gain('archery', 1 + pts * .35 * Math.min(1.5, d / 20)); X.sfx?.('hit');
  S.stats.golds = (S.stats.golds || 0) + (pts === 10 ? 1 : 0);
  if (round && round.live.includes(s)) { round.score += pts; X.toast?.(`${ring[2]}. ${pts}. Arrow ${round.n} of 6: ${round.score}.`, pts >= 8 ? 'skill' : '', 'butt'); }
  else X.toast?.(`${ring[2]}. ${pts}.`, pts >= 8 ? 'skill' : '', 'butt');
}
function fired(s) {
  const p = G.player, toB = Math.min(...butts.map(b => Math.hypot(p.x - b.x, p.z - b.z)));
  if (toB < 21) { say('You have to do it from the peg. It is that stick in the ground, with the rag on it.'); return; }
  round.n++; round.live.push(s);
}
function finish() {
  const r = round, sc = r.score, f = S.world.flags; round = null; f.best_butts = Math.max(f.best_butts || 0, sc);
  say(sc >= 50 ? `That is ${sc}. I have been doing this for twenty years, and I have only heard of that. I had never seen it.` : sc >= 40 ? `That is ${sc}. Have you ever thought about the Watch? No, I am serious.` : sc >= 20 ? `That is ${sc}. That is not bad at all. You are letting go a little too soon.` : `That is ${sc}. Never mind. Mine was worse than that, the first time. I hit a cow.`);
  if (r.fair) { if (sc > 44) { R.addItem('x_ribbon', 1); pay(40); if (!f.fairShoot) { f.fairShoot = 1; R.journal(`I won the Fair Shoot at the butts, with ${sc}. Watchwoman Brand had forty-four, and she had not been beaten for nine years. She would like to talk to me.`); } } }
  else if (sc >= 40) { pay(25); if (!f.oakeBow) { f.oakeBow = 1; R.addItem('w_bow_bark', 1); X.toast?.("Oake's old Ironbark Bow", 'loot'); R.journal('Watchman Oake has given me his old Ironbark bow, because I made forty in one round. He told me that it pulls to the left. I do not think that it does. I think that he did.'); } }
}
function check(dt) {
  const p = G.player; let any = false;
  for (const s of C.shots) { if (s.owner !== p || !s.arrow) continue; any = true;
    if (round && !seen.has(s)) { seen.add(s); fired(s); }
    if (s.life <= 0) continue; const ax = s.x - s.vx * dt, ay = s.y - s.vy * dt, az = s.z - s.vz * dt;
    for (const b of butts) { const da = (ax - b.fx) * b.nx + (az - b.fz) * b.nz, db = (s.x - b.fx) * b.nx + (s.z - b.fz) * b.nz;
      if (da > 0 && db <= 0) { const t = da / (da - db), hx = ax + (s.x - ax) * t, hy = ay + (s.y - ay) * t, hz = az + (s.z - az) * t, lat = (hx - b.fx) * b.nz - (hz - b.fz) * b.nx, r = Math.hypot(lat, hy - b.fy);
        if (r < FACE) { strike(b, s, hx, hy, hz, r); break; } } } }
  if (round) { round.live = round.live.filter(s => C.shots.includes(s) && s.life > 0);
    if (Math.hypot(p.x - RANGE.peg[0], p.z - RANGE.peg[1]) > 70) { round = null; say('You left before it was finished. That does not count as a round.'); }
    else if (round.n >= 6 && !round.live.length) finish(); }
}
on('look', id => { const b = butts.find(q => q.o.id === id); if (!b || !b.stuck.length) return; const n = b.stuck.length, by = {};
  for (const o of b.stuck) { o.m.parent?.remove(o.m); if (o.ammo) by[o.ammo] = (by[o.ammo] || 0) + 1; } b.stuck.length = 0; b.o.verb = 'Look';
  for (const k in by) R.addItem(k, by[k]); X.toast?.(`You pull ${n === 1 ? 'an arrow' : n + ' arrows'} out of the straw.`); X.sfx?.('pick'); });
on('enter', id => { if (round && id !== 'vale') { round = null; } });
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = G.cell; if (!c || c.id !== 'vale') return; if (!built) build(c); check(dt); };
X.buttStart = fair => {
  if (ITEMS[S.eq.weapon]?.wtype !== 'bow') return 'bow'; if (arrowsHeld() < 6) return 'arrows';
  if (fair) { if (S.gold < 5) return 'coin'; S.gold -= 5; }
  round = { n: 0, score: 0, live: [], fair: !!fair }; X.toast?.('Six arrows, from the peg.', 'quest'); return 'ok';
};
X.buttState = () => round ? { n: round.n, score: round.score, fair: round.fair } : null;
X.buttTest = { butts, RANGE, RINGS, finish: () => round && finish(), arrowsHeld };
