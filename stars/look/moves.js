// Stars Beneath: how people move (from Wayfarer's chars.js): walking, running, sitting, talking, casting, and every blow and shot, posed in
// code or played from the clips the art was animated with. Guns are Stars Beneath's own: held low when nothing is wrong, shouldered when it is.
import * as THREE from '../js/three.js';
import { X, clamp, TAU } from './core.js';
import { HEAVY_CLIPS } from './heavy-clips.js';
import { REACT_CLIPS } from './react-clips.js';
import { STAFF_CLIPS } from './staff-clips.js';
import { BONES, CLIPS } from './clips.js';
const key = (u, ks) => { if (u <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (u <= ks[i][0]) { const a = ks[i - 1], b = ks[i], t = (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t)); } return ks[ks.length - 1][1]; };
export const ATTACKS = {
  // wR is the wrist: how the weapon sits in the hand. At rest it stands across the fist (.46 of a half turn); a thrust
  // turns it to point along the arm, so a spear or a blade stabs instead of being waved upright; a chop tips the head down.
  slash1: { spine: [[[0, 0], [.3, -.1], [.55, .2], [1, 0]], [[0, 0], [.3, -.7], [.55, .75], [1, 0]], null], armR: [[[0, -.3], [.3, .2], [.55, -1.5], [1, -.3]], null, [[0, 0], [.3, -1.35], [.55, .5], [1, 0]]], foreR: [[[0, -.3], [.3, -1.2], [.55, -.1], [1, -.3]], null, null] },
  slash2: { spine: [[[0, 0], [.55, .15], [1, 0]], [[0, 0], [.3, .7], [.55, -.7], [1, 0]], null], armR: [[[0, -.3], [.3, -1.3], [.55, -1.35], [1, -.3]], null, [[0, 0], [.3, .75], [.55, -1.3], [1, 0]]], foreR: [[[0, -.3], [.3, -1.1], [.55, -.1], [1, -.3]], null, null] },
  chop: { spine: [[[0, 0], [.35, -.28], [.6, .42], [1, 0]], null, null], armR: [[[0, -.3], [.35, -2.95], [.6, -.75], [1, -.3]], null, [[0, 0], [.35, -.2], [1, 0]]], foreR: [[[0, -.3], [.35, -.7], [.6, -.05], [1, -.3]], null, null], wR: [[[0, Math.PI * .46], [.35, Math.PI * .38], [.6, Math.PI * .66], [1, Math.PI * .46]], null, null] },
  thrust: { spine: [[[0, 0], [.35, -.1], [.6, .3], [1, 0]], [[0, 0], [.35, -.5], [.6, .35], [1, 0]], null], armR: [[[0, -.3], [.35, .45], [.6, -1.55], [1, -.3]], null, [[0, 0], [.35, -.3], [.6, .1], [1, 0]]], foreR: [[[0, -.3], [.35, -1.7], [.6, -.02], [1, -.3]], null, null], wR: [[[0, Math.PI * .46], [.3, Math.PI * .7], [.55, Math.PI * .98], [.8, Math.PI * .98], [1, Math.PI * .46]], null, null] },
  punchL: { spine: [null, [[0, 0], [.35, .4], [.6, -.45], [1, 0]], null], armL: [[[0, -.3], [.35, .3], [.6, -1.55], [1, -.3]], null, null], foreL: [[[0, -.9], [.35, -1.8], [.6, -.05], [1, -.9]], null, null] },
  cast: { spine: [null, [[0, 0], [.4, .35], [.65, -.3], [1, 0]], null], armL: [[[0, -.3], [.4, .2], [.65, -1.6], [1, -.3]], null, [[0, 0], [.4, .5], [.65, 0], [1, 0]]], foreL: [[[0, -.3], [.4, -1.6], [.65, -.05], [1, -.3]], null, null] },
  castSelf: { spine: [[[0, 0], [.5, -.2], [1, 0]], null, null], armL: [[[0, -.3], [.5, -2.6], [1, -.3]], null, [[0, 0], [.5, .5], [1, 0]]], armR: [[[0, -.3], [.5, -2.6], [1, -.3]], null, [[0, 0], [.5, -.5], [1, 0]]] },
  // the release: the bow arm stays up and on the mark while the string hand comes off the cheek, then both come down
  loose: { spine: [null, [[0, -.7], [.6, -.7], [1, 0]], null], head: [null, [[0, .6], [.6, .6], [1, 0]], null], armL: [[[0, -1.57], [.6, -1.57], [1, -.3]], null, [[0, .7], [.6, .7], [1, 0]]], foreL: [[[0, -.05], [1, -.05]], null, null],
    armR: [[[0, -1.45], [.6, -1.35], [1, -.4]], null, [[0, .5], [.25, -.25], [.6, -.25], [1, 0]]], foreR: [[[0, -2.1], [.25, -1.1], [.6, -1.0], [1, -.4]], null, null] },
  // a foe's whole shot: the stance comes from the aim, this is the string hand drawing back and letting go at .6
  shoot: { armR: [[[0, -1.45], [1, -1.45]], null, [[0, .5], [.6, .5], [.7, -.25], [1, -.25]]], foreR: [[[0, -.6], [.5, -2.1], [.6, -2.1], [.7, -1.1], [1, -1.0]], null, null] },
  pickup: { spine: [[[0, 0], [.5, .9], [1, 0]], null, null], armR: [[[0, -.3], [.5, -1.3], [1, -.3]], null, null] },
  upper: { spine: [[[0, 0], [.3, .35], [.6, -.35], [1, 0]], [[0, 0], [.3, -.4], [.6, .3], [1, 0]], null], armR: [[[0, -.3], [.3, .6], [.6, -2.8], [1, -.3]], null, [[0, 0], [.3, -.3], [.6, .1], [1, 0]]], foreR: [[[0, -.3], [.3, -.4], [.6, -.9], [1, -.3]], null, null] },
  sweep: { spine: [[[0, 0], [.3, .35], [.6, .4], [1, 0]], [[0, 0], [.3, -1.05], [.62, 1.05], [1, 0]], null], armR: [[[0, -.3], [.3, -.7], [.62, -.95], [1, -.3]], null, [[0, 0], [.3, -1.5], [.62, .9], [1, 0]]], foreR: [[[0, -.3], [.3, -.5], [.62, -.05], [1, -.3]], null, null] },
  slam: { spine: [[[0, 0], [.4, -.45], [.62, .75], [1, 0]], null, null], armR: [[[0, -.3], [.4, -3.05], [.62, -.55], [1, -.3]], null, [[0, 0], [.4, -.25], [1, 0]]], foreR: [[[0, -.3], [.4, -.5], [.62, -.05], [1, -.3]], null, null], armL: [[[0, -.3], [.4, -3.0], [.62, -.6], [1, -.3]], null, [[0, 0], [.4, .3], [1, 0]]], foreL: [[[0, -.3], [.4, -.5], [.62, -.05], [1, -.3]], null, null], wR: [[[0, Math.PI * .46], [.4, Math.PI * .38], [.62, Math.PI * .7], [1, Math.PI * .46]], null, null] },
  roll: {},
};
function clipPose(T, C, u, hk, wrist, upper) {
  const a = C.a[0] === 0 ? [] : C.a, h = hk && hk.length === a.length ? hk : a.map((v, i) => (i + 1) / (a.length + 1)), last = C.n - 1;
  let f = last * u; for (let i = 0, u0 = 0, f0 = 0; i <= a.length; i++) { const u1 = i < a.length ? h[i] : 1, f1 = i < a.length ? a[i] : last; if (u <= u1 || i === a.length) { f = f0 + (f1 - f0) * clamp((u - u0) / Math.max(1e-4, u1 - u0), 0, 1); break; } u0 = u1; f0 = f1; }
  const i0 = Math.min(last, Math.floor(f)), i1 = Math.min(last, i0 + 1), k = f - i0, st = BONES.length * 3 + 1 + (C.w ? 3 : 0), F = C.f, o0 = i0 * st, o1 = i1 * st, g = j => (F[o0 + j] + (F[o1 + j] - F[o0 + j]) * k) / 100;
  // two frames may write one turn of a joint in two different ways; between those, take the nearer frame whole
  const bone = j => { let far = 0; for (let q = 0; q < 3; q++) far = Math.max(far, Math.abs(F[o1 + j + q] - F[o0 + j + q])); if (far < 150) return [g(j), g(j + 1), g(j + 2)]; const o = k < .5 ? o0 : o1; return [F[o + j] / 100, F[o + j + 1] / 100, F[o + j + 2] / 100]; };
  for (let b = upper ? 1 : 0, n = upper ? 9 : BONES.length; b < n; b++) T[BONES[b]] = bone(b * 3);      // upper: the legs go on walking
  if (C.w && wrist) T.wR = bone(BONES.length * 3 + 1);
  return upper ? 0 : g(BONES.length * 3);
}
export const TWOH = { spear: 1, hammer: 1, staff: 1, great: 1 }, GUNS = { rifle: 1, pistol: 1, cannon: 1 };
const CQ = new THREE.Quaternion(), CE = new THREE.Euler();
const Z3 = [0, 0, 0], IKV1 = new THREE.Vector3(), IKV2 = new THREE.Vector3();
// a second pair of arms (the Thuun): thumbs in the belt while nothing happens, and helping with whatever the first pair is at
const e2 = new THREE.Euler(), qa = new THREE.Quaternion();
export function animate(m, dt, st) { pose(m, dt, st); if (!m.extra?.arm2R) return; const B = m.B, t = m.pose.t, run = clamp((st.speed || 0) / 5.2, 0, 1), k = m.k2 = (m.k2 || 0) + ((st.act || st.block ? .78 : st.dead || st.sleep ? .9 : st.work || st.sit || st.ride ? .35 : run * .55) - (m.k2 || 0)) * Math.min(1, dt * 9);
  for (const s of ['R', 'L']) { const g = s === 'R' ? -1 : 1, a = m.extra['arm2' + s], f = m.extra['fore2' + s], h = m.extra['hand2' + s]; e2.set(-.12 + Math.sin(t * 1.3 + g) * .02, 0, g * .42); a.quaternion.copy(B['arm' + s].quaternion).slerp(qa.setFromEuler(e2), 1 - k); e2.set(-1.38 + Math.sin(t * 1.1 + g * 2) * .03, 0, -g * .62); f.quaternion.copy(B['fore' + s].quaternion).slerp(qa.setFromEuler(e2), 1 - k); e2.set(-.2, 0, 0); h.quaternion.setFromEuler(e2); } }
function pose(m, dt, st) {
  const B = m.B, p = m.pose, T = {}; p.t += dt;
  const sp = st.speed || 0, run = clamp(sp / 5.2, 0, 1.25), A = sp > .15 ? .32 + run * .62 : 0, robe = m.robed ? .6 : 1;
  p.cyc += dt * (sp > .15 ? 4.4 + sp * 1.35 : 0); const c = p.cyc, s = Math.sin(c), co = Math.cos(c);
  let by = 0, bz = 0, brx = 0, brz = 0; const br = Math.sin(p.t * 1.7); if (m.body.rotation.x > Math.PI) m.body.rotation.x -= TAU;
  T.spine = [br * .015 + run * .13, s * A * .12, 0]; T.head = [-br * .01 - run * .04, -s * A * .08, 0];
  T.legL = [-s * A * .82 * robe, 0, 0]; T.legR = [s * A * .82 * robe, 0, 0]; T.shinL = [Math.max(0, co) * A * 1.25 * robe, 0, 0]; T.shinR = [Math.max(0, -co) * A * 1.25 * robe, 0, 0];
  T.footL = [0, 0, 0]; T.footR = [0, 0, 0]; T.pelvis = Z3;
  T.armL = [s * A * .7, 0, .09 + br * .01]; T.armR = [-s * A * .7, 0, -.09 - br * .01]; T.foreL = [-.14 - A * .55 - Math.max(0, -s) * A * .35, 0, 0]; T.foreR = [-.14 - A * .55 - Math.max(0, s) * A * .35, 0, 0]; T.handL = Z3; T.handR = Z3;
  T.footL = [(Math.max(0, -s) * .45 - Math.max(0, s) * .3) * A, 0, 0]; T.footR = [(Math.max(0, s) * .45 - Math.max(0, -s) * .3) * A, 0, 0];      // heel down in front, toe down behind
  by = Math.abs(s) * A * .05; brz = s * A * .03;      // the hips roll a little
  { const ry = m.root.rotation.y; let dy = ry - (p.ly ?? ry); p.ly = ry; dy -= Math.round(dy / TAU) * TAU; p.yr = (p.yr || 0) + (clamp(dy / Math.max(dt, .001), -5, 5) - (p.yr || 0)) * Math.min(1, dt * 7); brz -= p.yr * .035 * Math.min(1, sp / 4); }      // lean into a turn
  if (!A && !st.sit) { const w = Math.sin(p.t * .55 + (p.w0 ?? (p.w0 = Math.random() * 6))); brz += w * .02; T.spine[2] = -w * .028; T.head[2] = w * .018; T.spine[0] += br * .014; T.armL[0] += w * .03; T.armR[0] -= w * .03; }      // weight from foot to foot at rest
  { const still = !A && !st.sit && !st.work && !st.talk && !st.act && !st.sneak && !st.air && !st.swim && !st.ride && !st.glide && !st.block && !st.dead && !st.sleep && !st.aim, free = !m.gear.weapon && !m.gear.shield && !m.gear.offhand;      // something to do with the hands
    if (!still) { p.idP = 0; p.idT = 2 + Math.random() * 4; } else if ((p.idT = (p.idT ?? 3 + Math.random() * 6) - dt) < 0) { const r = Math.random(); p.idP = p.idP ? 0 : r < .3 ? 1 : r < .55 ? 2 : r < .8 ? 3 : 4; if (!free && p.idP !== 4) p.idP = 0; if (m.gear.weapon && p.idP === 4) p.idP = 0; p.idT = p.idP === 4 ? 1.6 : p.idP ? 5 + Math.random() * 7 : 3 + Math.random() * 7; }
    if (still && p.idP === 1) { T.armL = [.3, 0, .62]; T.foreL = [-1.25, 0, -1.0]; T.armR = [.3, 0, -.62]; T.foreR = [-1.25, 0, 1.0]; }      // hands on hips
    else if (still && p.idP === 2) { T.armL = [-.5, 0, -.18]; T.foreL = [-1.5, 0, -1.05]; T.armR = [-.42, 0, .18]; T.foreR = [-1.5, 0, 1.05]; T.spine[0] -= .04; }      // arms folded
    else if (still && p.idP === 3) { T.armL = [.5, 0, -.12]; T.foreL = [-.2, 0, -.65]; T.armR = [.5, 0, .12]; T.foreR = [-.2, 0, .65]; T.spine[0] -= .05; }      // hands behind the back
    else if (still && p.idP === 4) { T.armR = [-2.5, 0, -.35]; T.foreR = [-2.0 + Math.sin(p.t * 16) * .12, 0, 0]; T.head[0] += .12; T.head[2] -= .1; } }      // a scratch of the head
  if (st.air) p.airT = (p.airT || 0) + dt; else { if (p.airT > .18) p.land = Math.min(1, p.airT * 1.6); p.airT = 0; } p.land = Math.max(0, (p.land || 0) - dt * 4.5);
  const gun = GUNS[m.gear.weapon?.type] ? m.gear.weapon.type : null; if (m.gear.weapon && !gun) { T.armR[0] -= .18; T.foreR[0] -= .35; }
  if (m.gear.shield) { T.armL[0] -= .2; T.foreL[0] -= .75; T.armL[2] += .12; }
  const ot = m.gear.offhand?.type; if (ot === 'read') { T.armL[0] = -.55; T.foreL[0] = -.75; } else if (ot === 'lantern' || ot === 'orb') { T.armL[0] = Math.min(T.armL[0], -.32); T.foreL[0] = -.70; } else if (ot === 'carry') T.armL[2] += .10; else if (ot && ot !== 'pistol') { T.armL[0] -= .18; T.foreL[0] -= .35; }
  if (m.gear.weapon?.type === 'lantern' || m.gear.weapon?.type === 'orb') { T.armR[0] = Math.min(T.armR[0], -.40); T.foreR[0] -= .55; }
  if (st.sneak) { by -= .16; T.spine[0] += .48; T.head[0] -= .4; for (const k of ['legL', 'legR']) T[k][0] -= .5; for (const k of ['shinL', 'shinR']) T[k][0] += .95; T.armL[0] -= .3; T.armR[0] -= .3; T.footL[0] = T.footR[0] = -.4; }
  if (st.air) { T.legL = [-.7, 0, 0]; T.legR = [-.25, 0, 0]; T.shinL = [1.1, 0, 0]; T.shinR = [.6, 0, 0]; T.armL = [-.5, 0, .9]; T.armR = [-.5, 0, -.9]; }
  if (st.swim) { brx = 1.25; by = -.95; const k = Math.sin(p.t * 4.5), k2 = Math.cos(p.t * 4.5); T.armL = [-2.6 + k * .7, 0, .5 + k2 * .5]; T.armR = [-2.6 - k * .7, 0, -.5 - k2 * .5]; T.foreL = [-.2, 0, 0]; T.foreR = [-.2, 0, 0];
    T.legL = [k * .45, 0, 0]; T.legR = [-k * .45, 0, 0]; T.shinL = [.3 + k * .2, 0, 0]; T.shinR = [.3 - k * .2, 0, 0]; T.head = [-.9, 0, 0]; T.spine = [0, 0, 0]; }
  if (st.ride) { const g = Math.min(1, sp / 6); by = st.ride + Math.abs(Math.sin(p.t * (5 + sp))) * .04 * g; T.spine = [.05 + g * .16, 0, 0]; T.head = [-g * .1, 0, 0]; T.legL = [-.95, 0, .5]; T.legR = [-.95, 0, -.5]; T.shinL = [1.25, 0, 0]; T.shinR = [1.25, 0, 0]; T.footL = [0, 0, 0]; T.footR = [0, 0, 0]; T.armL = [-.8, 0, .14]; T.armR = [-.8, 0, -.14]; T.foreL = [-.5, 0, 0]; T.foreR = [-.5, 0, 0]; }
  if (st.glide) { by = 0; T.armL = [-2.9, 0, .85]; T.armR = [-2.9, 0, -.85]; T.foreL = [-.15, 0, 0]; T.foreR = [-.15, 0, 0]; T.legL = [.25, 0, .05]; T.legR = [.45, 0, -.05]; T.shinL = [.35, 0, 0]; T.shinR = [.55, 0, 0]; T.spine = [-.08, 0, 0]; T.head = [-.15, 0, 0]; }      // hanging under Hobb's glider
  if (st.sit) { by -= .3; T.legL = [-1.5, 0, .08]; T.legR = [-1.5, 0, -.08]; T.shinL = [1.5, 0, 0]; T.shinR = [1.5, 0, 0]; T.armL = [-.5, 0, .1]; T.armR = [-.5, 0, -.1]; T.foreL = [-.7, 0, 0]; T.foreR = [-.7, 0, 0]; }
  if (st.work === 'hammer') { const k = Math.sin(p.t * 6); T.armR = [-1.3 + k * .7, 0, -.1]; T.foreR = [-.9 + k * .4, 0, 0]; T.spine[0] = .12 - k * .06; }
  else if (st.work === 'dig') { const k = Math.sin(p.t * 3.2); T.spine[0] = .5 + k * .25; T.armR = [-1.0 - k * .5, 0, .25]; T.armL = [-1.2 - k * .5, 0, -.25]; T.foreR = [-.5, 0, 0]; T.foreL = [-.4, 0, 0]; T.head[0] = -.2; }
  else if (st.work === 'sweep' || st.work === 'hoe') { const k = Math.sin(p.t * 3); T.spine = [.25, k * .25, 0]; T.armR = [-.9, 0, .3 + k * .2]; T.armL = [-.7, 0, -.2 + k * .2]; T.foreR = [-.6, 0, 0]; T.foreL = [-.9, 0, 0]; }
  else if (st.work === 'sing') { T.head[0] = -.35 + Math.sin(p.t * 2) * .08; T.armL = [-.4, 0, .5]; T.armR = [-.4, 0, -.5]; T.foreL = [-1.2, 0, 0]; T.foreR = [-1.2, 0, 0]; }
  else if (st.work === 'wave') { const k = Math.sin(p.t * 9); T.armR = [-2.75, 0, -.25 + k * .3]; T.foreR = [-.35, 0, 0]; T.head[2] = -.08; }
  else if (st.work === 'bow') { T.spine[0] = .8; T.head[0] = .35; T.armL = [-.15, 0, .05]; T.armR = [-.6, 0, -.1]; T.foreR = [-1.4, 0, 0]; }
  else if (st.work === 'point') { T.armR = [-1.5, .1, -.12]; T.foreR = [-.05, 0, 0]; T.spine[1] -= .15; T.head[1] = .1; }
  else if (st.work === 'shrug') { const k = Math.min(1, Math.sin(Math.min(1, p.t % 1.5 / .5) * Math.PI / 2)); T.armL = [-.15, 0, .55 * k]; T.foreL = [-1.6 * k, 0, 0]; T.armR = [-.15, 0, -.55 * k]; T.foreR = [-1.6 * k, 0, 0]; T.head[2] = .18 * k; by += .03 * k; }
  else if (st.work === 'cheer') { const k = Math.abs(Math.sin(p.t * 7)); T.armL = [-2.85, 0, .45]; T.armR = [-2.85, 0, -.45]; T.foreL = [-.2, 0, 0]; T.foreR = [-.2, 0, 0]; by += k * .1; T.head[0] = -.2; }
  else if (st.work === 'lean') { T.spine[0] = -.12; brz += .05; T.armL = [-.5, 0, -.18]; T.foreL = [-1.5, 0, -1.05]; T.armR = [-.42, 0, .18]; T.foreR = [-1.5, 0, 1.05]; T.legL = [0, 0, .06]; T.legR = [.22, 0, -.14]; T.shinR = [.2, 0, 0]; T.head[2] = .07; }
  else if (st.work === 'ground') { by -= .62; T.legL = [-1.45, 0, .18]; T.legR = [-1.3, 0, -.12]; T.shinL = [.25, 0, 0]; T.shinR = [.6, 0, 0]; T.armL = [.55, 0, .25]; T.armR = [.55, 0, -.25]; T.foreL = [-.15, 0, 0]; T.foreR = [-.15, 0, 0]; T.spine[0] = -.12; }
  else if (st.work === 'pray') { T.spine[0] = .3; T.head[0] = .3; T.armL = [-.9, 0, -.35]; T.armR = [-.9, 0, .35]; T.foreL = [-1.5, 0, 0]; T.foreR = [-1.5, 0, 0]; }
  else if (st.work === 'stir' || st.work === 'write') { const k = p.t * 4; T.armR = [-1.1 + Math.sin(k) * .12, 0, -.1 + Math.cos(k) * .12]; T.foreR = [-.8, 0, 0]; T.spine[0] = .12; T.head[0] = .25; }
  if (st.talk) { const k = Math.sin(p.t * 2.6); T.armR = [-.45 + k * .15, 0, -.25]; T.foreR = [-1.25 + Math.sin(p.t * 3.7) * .25, 0, 0]; T.head[0] += Math.sin(p.t * 3.1) * .04; T.head[2] = Math.sin(p.t * 1.3) * .05; }
  if (st.block) { if (m.gear.shield) { T.armL = [-1.2, 0, -.25]; T.foreL = [-1.05, 0, 0]; } else { T.armR = [-1.25, 0, .55]; T.foreR = [-1.2, 0, 0]; T.armL = [-1.0, 0, -.3]; T.foreL = [-1.3, 0, 0]; } T.spine[0] += .1; by -= .04; }
  if (st.push) { T.spine = [.42, 0, 0]; T.head = [-.3, 0, 0]; T.armR = [-1.5, 0, -.18]; T.foreR = [-.35, 0, 0]; T.armL = [-1.5, 0, .18]; T.foreL = [-.35, 0, 0]; by -= .06; }      // both hands on the stone, leaning in
  // an archer stands side on: left shoulder to the mark, bow arm straight out along the line, string hand drawn back to the chin
  // Build 12.3: the bow arm is carried a little wide of the line and the bow canted, top away from the face, so the
  // over-the-shoulder camera sees the bow beside the head, not hidden behind it
  if (st.aim > 0 && m.bow) { T.spine[1] = -.7; T.head[1] = .6; T.armL = [-1.57, 0, 1.05]; T.foreL = [-.05, 0, 0]; T.armR = [-1.45, 0, .5]; T.foreR = [-.5 - st.aim * 1.6, 0, 0]; }
  let rate = 13; if (B.wR) T.wR = [Math.PI * .46, 0, 0];
  // a gun is aimed when there is something to aim at, and its body turned to it
  const free = !st.dead && !st.sleep && !st.sit && !st.ride && !st.work && !(st.act && st.act.c), aimed = gun && free && (st.fight || st.act?.name === 'shot'); m.aimK = (m.aimK || 0) + ((aimed ? 1 : 0) - (m.aimK || 0)) * (1 - Math.exp(-14 * dt));
  if (gun && free) { const k = m.aimK, w = gun === 'pistol' ? .28 : gun === 'cannon' ? .30 : .62; T.spine[1] -= w * k; T.head[1] += w * .9 * k; T.spine[0] += .05 * k; if (gun !== 'pistol') T.spine[1] -= .12 * (1 - k); }
  const CL = st.act?.c && (CLIPS[st.act.c] || HEAVY_CLIPS[st.act.c] || STAFF_CLIPS[st.act.c] || REACT_CLIPS[st.act.c]);
  if (CL) { rate = 30; by += clipPose(T, CL, st.act.u, st.act.hk, B.wR && !m.bow, st.act.upper); }      // Build 16.3: the art chat's animation, on the game's timing
  else if (st.act && ATTACKS[st.act.name]) { const a = ATTACKS[st.act.name], u = st.act.u; rate = 30;
    for (const b in a) { const ks = a[b], cur = T[b] ? T[b].slice() : [0, 0, 0]; for (let i = 0; i < 3; i++) if (ks[i]) cur[i] = key(u, ks[i]); T[b] = cur; }
    if (st.act.name === 'roll' && (st.act.dir === 'left' || st.act.dir === 'right')) { const k = Math.sin(u * Math.PI), sg = st.act.dir === 'left' ? 1 : -1; by = .45 * k; brz = sg * .55 * k; for (const q of ['legL', 'legR']) T[q] = [-.9 * k, 0, 0]; for (const q of ['shinL', 'shinR']) T[q] = [1.3 * k, 0, 0]; T.armL = [0, 0, 1.1 * k]; T.armR = [0, 0, -1.1 * k]; }
    else if (st.act.name === 'roll') { const th = (st.act.dir === 'back' ? -1 : 1) * u * TAU; brx = th; by = .6 * (1 - Math.cos(th)) - .3 * Math.sin(u * Math.PI); bz = -.6 * Math.sin(th); for (const k of ['legL', 'legR']) T[k] = [-1.6, 0, 0]; for (const k of ['shinL', 'shinR']) T[k] = [1.9, 0, 0]; T.spine = [.9, 0, 0]; T.head = [.5, 0, 0]; }
  }
  if (p.land > 0 && !st.swim && !st.ride && !st.glide) { const l = p.land * p.land; by -= l * .2; T.legL = [T.legL[0] - l * .55, 0, 0]; T.legR = [T.legR[0] - l * .55, 0, 0]; T.shinL = [T.shinL[0] + l * 1.1, 0, 0]; T.shinR = [T.shinR[0] + l * 1.1, 0, 0]; T.spine = [T.spine[0] + l * .3, T.spine[1], T.spine[2]]; }      // knees take a landing
  if (st.hurt > 0) { const a = st.hurtA || 0, c = Math.cos(a), s = Math.sin(a), h = st.hurt * (st.act?.name === 'react' ? .35 : 1); T.spine = [T.spine[0] - h * .45 * c, T.spine[1] + h * .22 * s, T.spine[2] + h * .34 * s]; T.head = [T.head[0] - h * .3 * c, T.head[1], T.head[2] + h * .22 * s]; }      // thrown the way the blow was going
  if (st.dead) { const d = clamp(st.dead, 0, 1), e = d * d * (3 - 2 * d); brx = -e * (Math.PI / 2); by = e * .12; bz = e * .5; T.armL = [-.2, 0, 1.3 * e]; T.armR = [-.2, 0, -1.3 * e]; T.legL = [-.15, 0, .2 * e]; T.legR = [.1, 0, -.2 * e]; T.shinL = [.2, 0, 0]; T.shinR = [.4 * e, 0, 0]; T.head = [0, .4 * e, 0]; T.spine = [0, 0, 0]; rate = 20; }
  if (st.sleep) { brx = -Math.PI / 2; by = (st.bedY || .45) + .1; bz = .8; T.armL = [0, 0, .25]; T.armR = [0, 0, -.25]; T.legL = [0, 0, .06]; T.legR = [0, 0, -.06]; T.shinL = Z3; T.shinR = Z3; T.spine = Z3; T.head = [0, .3, 0]; }
  if (st.look && !st.dead && !st.sleep && !st.act) { const a = clamp(st.look, -1.2, 1.2); T.head = (T.head || Z3).slice(); T.head[1] += a * .68; T.spine = (T.spine || Z3).slice(); T.spine[1] += a * .16; }      // glance at whatever has their attention
  if (m.floaty) by += .25 + Math.sin(p.t * 2) * .08;
  // a long-hafted weapon takes both hands: the left arm follows the right onto the shaft (not while it is sheathed, or a bow)
  const twoH = TWOH[m.gear.weapon?.type] && !m.gear.shield && !m.gear.offhand && !st.swim && !st.ride && !st.sleep && !st.sit && !st.dead && !st.work && !st.push && st.act?.name !== 'roll' && st.act?.name !== 'cast' && st.act?.name !== 'castSelf' && st.act?.name !== 'pickup';
  if (twoH && !st.act) { const a = T.armR || [-.3, 0, 0], f = T.foreR || [-.3, 0, 0]; T.armR = [Math.min(a[0], -.5), a[1], .22]; T.foreR = [Math.min(f[0], -1.05), f[1], f[2]]; T.wR = m.big ? [Math.PI * .47, 0, -.78] : [Math.PI * .34, 0, -.62]; }      // broad heads: the haft leans out past the ear, not through it
  if (twoH && st.block) { T.armR = [-1.1, 0, .1]; T.foreR = [-1.0, 0, 0]; T.wR = [Math.PI * .2, 0, -1.3]; }      // the shaft held level across the chest
  // Lead with opposite edges on the cut and return cut. Keep thrusts point first.
  if(B.wR && st.act && T.wR && !st.block){
    const phase=Math.sin(Math.PI*clamp(st.act.u,0,1))**2;
    const type=m.gear.weapon?.type;
    if(type==='sword' && ['slash1','slash2'].includes(st.act.name))
      T.wR[1]+=(st.act.name==='slash1'?.20:-.20)*phase;
    if(type==='spear' && st.act.name==='thrust' && !st.act.c)
      T.wR[0]+=(Math.PI-T.wR[0])*phase;
  }
  // ease every bone toward its target
  const k = 1 - Math.exp(-rate * dt);
  // while a clip plays, and until its last pose has faded, whole turns are blended and not their three parts, so a joint always goes the short way
  p.qT = CL ? .45 : Math.max(0, (p.qT || 0) - dt);
  for (const b in T) { const o = B[b]; if (!o) continue; const t = T[b], r = o.rotation; if (p.qT > 0) o.quaternion.slerp(CQ.setFromEuler(CE.set(t[0], t[1], t[2])), k); else { r.x += (t[0] - r.x) * k; r.y += (t[1] - r.y) * k; r.z += (t[2] - r.z) * k; } }
  // a long-hafted weapon takes both hands. The left hand is put on the shaft a forearm's length above the right, wherever
  // the right hand has taken it: the elbow bend comes from how far away that point is, the shoulder turns to reach it.
  if (twoH) { const P = B.armL.parent; B.wR.updateWorldMatrix(true, false); const t = IKV1.set(0, .34, 0).applyMatrix4(B.wR.matrixWorld); P.worldToLocal(t).sub(B.armL.position);
    const L1 = .25, L2 = .265, D = clamp(t.length(), .14, L1 + L2 - .004), el = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    B.foreL.rotation.set(-el, 0, 0); B.armL.quaternion.setFromUnitVectors(IKV2.set(0, -L1 - L2 * Math.cos(el), L2 * Math.sin(el)).normalize(), t.normalize()); }
  const bd = m.body, kb = st.act?.name === 'roll' ? 1 : 1 - Math.exp(-12 * dt);
  bd.position.y += (by - bd.position.y) * kb; bd.rotation.x += (brx - bd.rotation.x) * kb; bd.rotation.z += (brz - bd.rotation.z) * kb;
  bd.position.z += (bz - bd.position.z) * kb;
  { const sy = st.dead || st.sleep || st.act?.name === 'roll' ? 1 : 1 - (p.land || 0) * .1 + (st.air ? .045 : 0), ks = 1 - Math.exp(-18 * dt); bd.scale.y += (sy - bd.scale.y) * ks; const sx = 1 / Math.sqrt(bd.scale.y); bd.scale.x = bd.scale.z = sx; }      // a squash on landing, a stretch in the air
  // skirts, cloaks and hair lag behind the body
  { const uc = m.mat.uniforms.uCloth, rp = m.root.position, C0 = p.cl || (p.cl = { x: rp.x, y: rp.y, z: rp.z, vx: 0, vy: 0, vz: 0 }), id = 1 / Math.max(dt, .001), kc = Math.min(1, dt * 6); let vx = (rp.x - C0.x) * id, vy = (rp.y - C0.y) * id, vz = (rp.z - C0.z) * id; C0.x = rp.x; C0.y = rp.y; C0.z = rp.z; if (Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 40) vx = vy = vz = 0; C0.vx += (vx - C0.vx) * kc; C0.vy += (vy - C0.vy) * kc; C0.vz += (vz - C0.vz) * kc;
    uc.value.set(clamp(C0.vx * .022, -.13, .13), st.dead || st.sleep ? 0 : clamp(C0.vy * .03, -.12, .08), clamp(C0.vz * .022, -.13, .13), st.dead || st.sleep ? 0 : .007 + Math.min(.028, sp * .005)); }
  if (gun) { hold(m, gun, free, st, by); if (ot === 'pistol' && free) left(m, st); }
  if (m.gear.weapon?.type === 'lantern' && !st.dead) dangle(m, 'R', p.t); if (ot === 'lantern' && !st.dead) dangle(m, 'L', p.t);
  if (gun) { } else if (B.wR && st.dead) B.wR.rotation.x += (Math.PI * .9 - B.wR.rotation.x) * Math.min(1, dt * 6);
  // eyes that blink, tails that sway, gills, wings and ears
  p.blink -= dt; if (p.blink < -.11) p.blink = Math.random() < .2 ? .16 : 1.5 + Math.random() * 3.5; const E = m.extra, shut = p.blink < 0 || st.dead || st.sleep ? .1 : 1; for (const n of ['eyes', 'eyeL', 'eyeR']) if (E[n]) E[n].scale.y = shut;
  for (const n in E) { const w = SWAY[n]; if (!w) continue; const a = w[0] * (1 + Math.min(1.5, sp / 3)) * (st.dead ? .15 : 1), ph = w[3] || 0; E[n].rotation[w[2]] = Math.sin(p.t * w[1] * (1 + sp * .25) - ph) * a + (w[4] || 0); }
  if (E.wingL) { const fl = st.dead ? 0 : sp > 1 || st.fight ? 1 : .25; for (const [n, x, o] of [['wingL', 1, 0], ['wingR', -1, 0], ['hindL', 1, .7], ['hindR', -1, .7]]) if (E[n]) E[n].rotation.y = x * (-.25 + Math.sin(p.t * (18 + 26 * fl) - o) * (.10 + .42 * fl)); }
}
const SWAY = { tail: [.35, 1.7, 'y'], tip: [.5, 1.7, 'y', .4], tail0: [.16, 1.6, 'y'], tail1: [.20, 1.6, 'y', .6], tail2: [.24, 1.6, 'y', 1.2], tail3: [.26, 1.6, 'y', 1.8], fluke: [.3, 1.6, 'y', 2.4], veil: [.12, 1.1, 'x'], veilMid: [.16, 1.1, 'x', .3], veilEnd: [.2, 1.1, 'x', .6], scarf: [.1, 1.3, 'z'], mantle: [.03, .9, 'x'], hair: [.03, 1.2, 'z'], braids: [.05, 1.3, 'z'], earL: [.06, .7, 'z'], earR: [.06, .7, 'z', 2], crest: [.05, 1.4, 'x'], canopy: [.02, .8, 'z'], sprayL: [.06, 1.1, 'z'], sprayR: [.06, 1.1, 'z', 1],
  gillL0: [.12, 1.5, 'z'], gillL1: [.14, 1.5, 'z', .5], gillL2: [.16, 1.5, 'z', 1], gillR0: [.12, 1.5, 'z', 3.1], gillR1: [.14, 1.5, 'z', 3.6], gillR2: [.16, 1.5, 'z', 4.1], antennaL: [.12, 1.9, 'x'], antennaR: [.12, 1.9, 'x', .8], abdomen: [.05, 1.4, 'x'] };
// ---------- guns ----------
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), vv = Array.from({ length: 12 }, () => new THREE.Vector3()), UPV = new THREE.Vector3(0, 1, 0);
// put a hand somewhere (in the root's space): the elbow bends as far as it must, and out toward the pole
function reach(m, s, P, px, py, pz) { const B = m.B, sh = B['arm' + s], fo = B['fore' + s], ha = B['hand' + s], [t, d, pole, el, a, b] = vv; sh.parent.updateWorldMatrix(true, false); m1.copy(sh.parent.matrixWorld).invert().multiply(m.root.matrixWorld); t.copy(P).applyMatrix4(m1).sub(sh.position);
  const l1 = fo.position.length(), l2 = ha.position.length() + .03, D = clamp(t.length(), Math.abs(l1 - l2) + .004, l1 + l2 - .002); d.copy(t).normalize(); const al = (l1 * l1 + D * D - l2 * l2) / (2 * D); pole.set(px, py, pz); pole.addScaledVector(d, -pole.dot(d)).normalize(); el.copy(d).multiplyScalar(al).addScaledVector(pole, Math.sqrt(Math.max(0, l1 * l1 - al * al)));
  sh.quaternion.setFromUnitVectors(a.copy(fo.position).normalize(), b.copy(el).normalize()); b.copy(d).multiplyScalar(D).sub(el).applyQuaternion(q1.copy(sh.quaternion).invert()).normalize(); fo.quaternion.setFromUnitVectors(a.copy(ha.position).normalize(), b); ha.rotation.set(0, 0, 0); }
function hold(m, gun, free, st, by) { const B = m.B; if (!free) { B.wR.rotation.set(Math.PI * (st.dead ? .9 : .8), 0, 0); return; } const k = m.aimK, at = m.at, ks = m.big ? 1.12 : 1, S = at.armR, sw = Math.abs(S[0]), sy = S[1] + m.body.position.y, AL = at.armR[1] - at.handR[1], R = vv[9], D = vv[10], Lh = vv[11], t = m.pose.t, br = Math.sin(t * 1.7) * .006, act = st.act?.name === 'shot' ? st.act : null, kick = act ? Math.exp(-Math.max(0, act.u - act.h) * 9) * (act.u >= act.h ? 1 : 0) : 0, mvb = Math.sin(m.pose.cyc * 2) * .02 * Math.min(1, (st.speed || 0) / 4), mix = (a, b) => a + (b - a) * k;
  m.root.updateMatrixWorld(true);
  if (gun === 'pistol') { if (k > .02) { R.set(mix(-sw * 1.05, -sw * .42), sy + mix(-AL * .95, -AL * .04) + br + kick * .03, mix(AL * .10, AL * .96) - kick * .05); reach(m, 'R', R, -.6, -1, -.2); } D.set(mix(0, .02), mix(-.92, st.pitch || 0) + kick * .32, mix(.40, 1)).normalize(); }
  else if (gun === 'cannon') { R.set(-sw * .92 * ks, sy - AL * mix(.80, .72) + br + mvb, AL * mix(.30, .40) - kick * .07); D.set(mix(.34, .03), mix(-.20, (st.pitch || 0) + .02) + kick * .10, 1).normalize(); reach(m, 'R', R, -.8, -.4, -.9); }
  else { R.set(mix(-sw * .52, -sw * .34) * ks, sy - AL * mix(.60, .13) + br + mvb, AL * mix(.42, .60) - kick * .055); D.set(mix(.62, .02), mix(-.30, st.pitch || 0) + kick * .12, mix(.66, 1)).normalize(); reach(m, 'R', R, -.75, -1, -.25); }
  // the barrel is turned to where it points, whatever the hand is doing
  B.handR.updateWorldMatrix(true, false); const X_ = vv[0], Z_ = vv[1], u = vv[2].copy(UPV); u.addScaledVector(D, -u.dot(D)).normalize(); Z_.copy(u).negate(); X_.crossVectors(D, Z_).normalize(); m2.makeBasis(X_, D, Z_); q1.setFromRotationMatrix(m2); m.root.getWorldQuaternion(q2); q1.premultiply(q2); B.handR.getWorldQuaternion(q2).invert(); B.wR.quaternion.copy(q2.multiply(q1));
  if (gun !== 'pistol' && !m.gear.offhand && !m.gear.shield) { const g = m.gear.weapon.fore ?? (gun === 'cannon' ? .20 : .19), uy = gun === 'cannon' ? .11 : -.012; Lh.copy(R).addScaledVector(D, g).addScaledVector(u, uy); reach(m, 'L', Lh, .7, -1, -.1); } }
// a second pistol in the left hand
function left(m, st) { const B = m.B, k = m.aimK, at = m.at, sw = Math.abs(at.armL[0]), sy = at.armL[1] + m.body.position.y, AL = at.armL[1] - at.handL[1], R = vv[9], D = vv[10], act = st.act?.name === 'shot' ? st.act : null, kick = act && act.both ? Math.exp(-Math.max(0, act.u - act.h) * 9) * (act.u >= act.h ? 1 : 0) : 0, mix = (a, b) => a + (b - a) * k; if (k > .02) { R.set(mix(sw * 1.05, sw * .62), sy + mix(-AL * .95, -AL * .10) + kick * .03, mix(AL * .10, AL * .90) - kick * .05); reach(m, 'L', R, .6, -1, -.2); } D.set(mix(0, -.02), mix(-.92, st.pitch || 0) + kick * .32, mix(.40, 1)).normalize(); turnTo(m, 'L', D); }
function turnTo(m, s, D) { const B = m.B, h = B['hand' + s]; h.updateWorldMatrix(true, false); const X_ = vv[0], Z_ = vv[1], u = vv[2].copy(UPV); u.addScaledVector(D, -u.dot(D)).normalize(); Z_.copy(u).negate(); X_.crossVectors(D, Z_).normalize(); m2.makeBasis(X_, D, Z_); q1.setFromRotationMatrix(m2); m.root.getWorldQuaternion(q2); q1.premultiply(q2); h.getWorldQuaternion(q2).invert(); B['w' + s].quaternion.copy(q2.multiply(q1)); }
// a lantern hangs, however the arm is held, and swings a little
function dangle(m, s, t) { const D = vv[10], a = Math.sin(t * 2.1) * .06 + clamp(m.pose.cl?.vz || 0, -3, 3) * .03; D.set(0, Math.sin(a), Math.cos(a)); turnTo(m, s, D); }
