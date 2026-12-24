// Wayfarer: the vine-hook (Build 7.9). The Thornwild's way of getting about: a barbed hook on a living vine. Use it
// facing something it can bite (a tree, a balanced boulder, a hooking-post) within forty paces and it hauls you there
// through the air, over rivers, gaps and heads. Let go at the top with a jump to open the glider. On a foe: a small one
// is yanked to your feet, staggered; a big one stays put and you arrive at it, boots first.
// Warden Kaya hands one to every newcomer at the Landing. Old Hobb sells a copy in Halwick, at Hobb's prices.
import * as THREE from './three.js';
import { G, S, X, angDiff, hash2 } from './core.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { NPCS } from './people.js';
import { EXTRA } from './places.js';
import { propsNear } from './world.js';
import { Q } from './quests.js';
const { topic, st, flag, setFlag, give } = Q;
const RANGE = 20, CONE = .6, SPEED = 27;
const POSTS = [];
EXTRA.push(cell => { if (!cell.outdoor) return; POSTS.length = 0;       // hooking-posts on the Thornwild's roads and at a few high places elsewhere
  for (const [k, dx, dz] of [['landing', 10, -14], ['landing', 26, -40], ['itzala', -16, 22], ['itzala', 18, 30], ['moontemple', 0, 18], ['sunshrine', 8, 12], ['apes', 6, 6], ['throne', 0, 22], ['stockade', -10, 10], ['folly', 8, 8], ['tower', 9, 6], ['deepcut', -12, 10], ['lighthouse', 7, 7]]) { const s = cell.spots[k]; if (!s) continue; const x = s.x + dx, z = s.z + dz, y = cell.hgt(x, z); if (y < .5) continue;
    const q = cell.gb; q.push(x, y, z, hash2(x, z, 3) * 6.28); const was = g => { g.cyl(.16, .2, 4.6, 6, { p: [0, 2.3, 0], col: [0x4a3420, 0x7a5a38] }); g.box(1.5, .16, .16, { p: [0, 4.3, 0], col: 0x5a4028 }); g.torus(.22, .05, 4, 10, { p: [.65, 4.05, 0], col: 0xd9a441 }); g.torus(.22, .05, 4, 10, { p: [-.65, 4.05, 0], col: 0xd9a441 }); for (let i = 0; i < 3; i++) g.box(.5, .12, .04, { p: [0, 1.2 + i * .5, .2], r: [0, 0, (i - 1) * .2], col: [0x4a8a3a, 0x7ac85a][i % 2] }); }; if (q.street) q.street.add('g_hook', null, was, [], q.M, 70); else was(q); q.pop(); cell.col.add({ x, z, r: .3, low: true }); POSTS.push({ x, z, y, top: 4.2, post: true }); } cell.hookPosts = POSTS.length; });
let vine = null, cd = 0;
function vineMesh(c) { if (vine && vine.parent !== c.group) { vine.parent?.remove(vine); vine = null; } if (!vine) { const g = new GB(); g.cyl(.035, .035, 1, 5, { p: [0, .5, 0], col: [0x3a7a2a, 0x6ab84a] }); vine = g.mesh(c.outdoor ? M.world : M.worldIn); vine.frustumCulled = false; c.group.add(vine); } return vine; }
const UP = new THREE.Vector3(0, 1, 0), DIR = new THREE.Vector3();
function drawVine(c, ax, ay, az, bx, by, bz) { const v = vineMesh(c); DIR.set(bx - ax, by - ay, bz - az); const L = DIR.length() || .01; v.visible = true; v.position.set(ax, ay, az); v.scale.set(1, L, 1); v.quaternion.setFromUnitVectors(UP, DIR.multiplyScalar(1 / L)); }
const reach = () => S.world?.far?.means?.shot ? 32 : 20;
function target(p, c) { const RANGE = reach(), yaw = p.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw); let best = null, bs = 1e9; const tryT = (t, d, a, w) => { const sc = d * (1 + a * 1.5) * w; if (sc < bs) { bs = sc; best = t; } };
  // a foe first: the locked one, or one in front
  for (const e of G.ents) { if (e === p || e.dead || !e.ai || e.team === 'summon' || e.follower) continue; if (!(e === G.lockOn || e.hostilePC || C.hostile(e, p))) continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d < 2.2 || d > RANGE) continue; const a = Math.abs(angDiff(yaw, Math.atan2(dx, dz))); if (a > (e === G.lockOn ? 1.2 : CONE)) continue; tryT({ ent: e, x: e.x, z: e.z, y: e.y }, d, a, e === G.lockOn ? .3 : .7); }
  if (c.outdoor) { for (const t of POSTS) { const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz); if (d < 3 || d > RANGE) continue; const a = Math.abs(angDiff(yaw, Math.atan2(dx, dz))); if (a <= CONE) tryT(t, d, a, .8); }
    for (const b of X.mayhemTest?.BOULDERS || []) { if (b.gone || b.roll) continue; const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz); if (d < 3 || d > RANGE) continue; const a = Math.abs(angDiff(yaw, Math.atan2(dx, dz))); if (a <= CONE) tryT({ x: b.x, z: b.z, y: b.y, top: b.r * 1.7, rock: true }, d, a, 1); }
    for (const q of propsNear(p.x + fx * RANGE * .5, p.z + fz * RANGE * .5, RANGE * .6)) { if (X.propType?.(q) !== 'tree' && !/^(oak|pine|birch|apple|willow|dead|jtree|palm|seapine)/.test(q.t || '')) continue; if (q.felled || S.world?.felled?.[q.id] != null) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d < 3.5 || d > RANGE) continue; const a = Math.abs(angDiff(yaw, Math.atan2(dx, dz))); if (a <= CONE) tryT({ x: q.x, z: q.z, y: c.hgt(q.x, q.z), top: 4.4, tree: true }, d, a, 1.1); } }
  if (c.far || c.makers) for (const t of c.hooks || []) { const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz); if (d < 3.5 || d > RANGE) continue; const a = Math.abs(angDiff(yaw, Math.atan2(dx, dz))); if (a <= CONE) tryT(t, d, a, 1.1); }      // anything that grows tall in a far land
  return best; }
X.hookUse = () => { const p = G.player, c = G.cell; if (!p || !c || p.dead || p.swim || p.ride || p.boat || p.hook || p.carry) return false; if (cd > 0) return false; if (p.st < 8) { X.toast?.('Too winded to throw it.', 'warn', 'hook'); return false; }
  const t = target(p, c); if (!t) { X.toast?.(c.outdoor || c.far || c.makers ? 'Nothing for the hook to bite. Face a tree, a boulder, a hooking-post or a foe, inside forty paces.' : 'Nothing to hook in here but a foe.', '', 'hook'); return false; }
  p.st -= 8; cd = .7; p.yaw = Math.atan2(t.x - p.x, t.z - p.z); p.act = { name: 'chop', t: 0, dur: .3, hitU: 2 }; X.sfx?.('swing'); S.stats.hooks = (S.stats.hooks || 0) + 1; p.glide = false;
  if (t.ent) { const e = t.ent, big = (e.def?.hp || 0) >= 140 || e.def?.named || e.def?.wall; if (!big) { p.hook = { pull: e, t: 0 }; if (e.ai) { e.ai.tgt = p; e.hostilePC = e.hostilePC || C.hostile(e, p); } X.hint?.('hookfoe', 'Hooking a foe', 'Small foes are pulled to your feet and staggered. Big ones do not move: the vine pulls you to them instead.'); return true; }
    p.hook = { tx: e.x, tz: e.z, ty: e.y + .2, ent: e, t: 0, x0: p.x, y0: p.y, z0: p.z }; return true; }
  const d = Math.hypot(t.x - p.x, t.z - p.z) || 1, back = t.post || t.tree ? .9 : (t.top ? 0 : .9); p.hook = { tx: t.x - (t.x - p.x) / d * back, tz: t.z - (t.z - p.z) / d * back, ty: t.y + (t.top || 1) * (t.rock ? 1 : .8), t: 0, x0: p.x, y0: p.y, z0: p.z, ax: t.x, ay: t.y + (t.top || 1), az: t.z };
  X.hint?.('hook', 'The vine-hook', 'It pulls you to trees, balanced boulders and hooking-posts, over water and gaps. You arrive high: jump in the air to open the glider, or just drop. On a foe it pulls them to you, or you to them.'); return true; };
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const p = G.player, c = G.cell; if (!p || !c) return; if (cd > 0) cd -= dt; const h = p.hook; if (!h) { if (vine) vine.visible = false; return; }
  h.t += dt; const hy = p.y + 1.3;
  if (h.pull) { const e = h.pull; if (e.dead || h.t > 1.2 || !G.ents.includes(e)) { p.hook = null; return; } const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz); drawVine(c, p.x, hy, p.z, e.x, e.y + (e.h || 1.6) * .6, e.z); if (h.t < .12) return;
    if (d < 1.7) { p.hook = null; C.damage(p, e, 4 + (S.lvl || 1), { el: 'phys', stagger: 1.2 }); if (!e.dead) e.stun = Math.max(e.stun || 0, 1.1); V.dust(e.x, e.y + .2, e.z, 6); R.gain('acrobatics', 2); return; } const s = Math.min(d - 1.4, SPEED * dt); e.x += dx / d * s; e.z += dz / d * s; e.y = c.hgt ? Math.max(e.y, c.hgt(e.x, e.z)) : e.y; e.stun = Math.max(e.stun || 0, .3); e.act = null; return; }
  if (h.ent && !h.ent.dead) { h.tx = h.ent.x; h.tz = h.ent.z; h.ty = h.ent.y + .2; }
  drawVine(c, p.x, hy, p.z, h.ax ?? h.tx, h.ay ?? h.ty + 1, h.az ?? h.tz); if (h.t < .14) { p.vx = p.vz = 0; return; }
  const dx = h.tx - p.x, dz = h.tz - p.z, dy = h.ty - p.y, d = Math.hypot(dx, dz, dy), step = SPEED * dt; p.iframe = Math.max(p.iframe || 0, .15); p.grounded = false; p.vy = 0; p.vx = p.vz = 0; p.act = null;
  if (d <= Math.max(step, h.ent ? 1.6 : .5) || h.t > 2.2) { const e = h.ent; p.hook = null; if (!e) { p.x = h.tx; p.z = h.tz; p.y = Math.max(h.ty, c.hgt ? c.hgt(p.x, p.z) : h.ty); p.vy = 4.5; p.vx = dx / (d || 1) * 3; p.vz = dz / (d || 1) * 3; R.gain('acrobatics', 2.5); S.stats.hookPulls = (S.stats.hookPulls || 0) + 1; } else if (!e.dead) { C.damage(p, e, 10 + (S.lvl || 1) * 1.5, { el: 'phys', kb: .6, stagger: .9 }); V.hit(e.x, e.y + 1, e.z); p.vy = 3; R.gain('acrobatics', 3); } return; }
  const nx = p.x + dx / d * step, nz = p.z + dz / d * step; p.x = nx; p.z = nz; const gy = c.hgt ? c.hgt(nx, nz) : -1e9; p.y = Math.max(gy + .3, p.y + dy / d * step + (h.t < .5 && !h.ent ? 2.5 * dt : 0)); if (Math.random() < dt * 20) V.leaf?.(p.x, p.y + 1, p.z); }; }
// where they come from
topic('kaya', 'Is there a quicker way through the jungle?', () => st('arr_south') >= 20 && !flag('gotHook'), ['You walked here from the Landing? On the ground? There are snakes on the ground.', 'Take this. All of the wardens have one. You throw it at a tree, or at one of the posts by the road that have brass rings on them, and you hold on.', 'It is alive, you know. You must give it some water. I had one that I forgot about, and it let go of me.'], () => { give('x_vinehook'); setFlag('gotHook', 1); });
if (NPCS.hobb?.sells) NPCS.hobb.sells.push(['x_vinehook', 1]);
X.hookTest = { POSTS, target, reach };
