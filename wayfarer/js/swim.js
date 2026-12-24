// Wayfarer: what a body does where there is no floor under it (Build 18.1): swimming, waiting in the water, going under, and hanging on a wall. Until now a
// swimmer lay two metres below the surface and could not be seen. Whoever needs both hands puts what they carry on their back (stow), and takes it up again afterwards.
const { sin, cos, min, max, abs, PI } = Math, TAU = PI * 2, cl = (v, a, b) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => k * k * (3 - 2 * k);
// a turn that never ends: the arm is brought round to the same side first, so that it does not swing back through the body
const near = (rot, a) => { a -= Math.round(a / TAU) * TAU; while (a - rot.x > PI) rot.x += TAU; while (rot.x - a > PI) rot.x -= TAU; return a; };
// a movement from its stops: [[when, [x, y, z]], ...]
const along = (K, u) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const [a, A] = K[i], [b, C] = K[i + 1], k = smooth(cl((u - a) / (b - a), 0, 1)); return A.map((v, j) => mix(v, C[j], k)); };
const FLIP = v => [v[0], -v[1], -v[2]];

// under water: both arms out in front, out to the sides, in to the chest, and forward again; the legs like a frog
const D_ARM = [[0, [-2.95, 0, .10]], [.30, [-2.95, 0, .10]], [.56, [-1.45, 0, 1.25]], [.72, [-.95, 0, .30]], [1, [-2.95, 0, .10]]], D_FORE = [[0, [-.08, 0, 0]], [.30, [-.08, 0, 0]], [.56, [-.35, 0, 0]], [.72, [-1.85, 0, -.35]], [1, [-.08, 0, 0]]];
const D_LEG = [[0, [.10, 0, .06]], [.52, [.10, 0, .06]], [.78, [-.75, 0, .55]], [.90, [-.10, 0, .60]], [1, [.10, 0, .06]]], D_SHIN = [[0, [.10, 0, 0]], [.52, [.10, 0, 0]], [.78, [1.65, 0, 0]], [.90, [.30, 0, 0]], [1, [.10, 0, 0]]];

// height, forward, lean and roll of the whole body. p.y stands 1.28 below the surface while somebody swims (game.js)
export function swimPose(m, T, p, st, sp, dt) {
  const h = m.root.scale.y || 1, B = m.B, go = cl((sp - .25) / .9, 0, 1), under = cl((st.dive || 0) / .9, 0, 1); p.swL = mix(p.swL ?? 0, max(go, under), 1 - Math.exp(-5 * dt)); p.swD = mix(p.swD ?? 0, under, 1 - Math.exp(-5 * dt)); const L = p.swL, D = p.swD;
  p.swT = (p.swT || 0) + dt * (D > .5 ? .62 + sp * .10 : .55 + sp * .16); const u = p.swT % 1, a = u * TAU, w = p.t * 1.9;
  if (D > .5) { T.armL = along(D_ARM, u); T.foreL = along(D_FORE, u); T.legL = along(D_LEG, u); T.shinL = along(D_SHIN, u); T.armR = FLIP(T.armL); T.foreR = FLIP(T.foreL); T.legR = FLIP(T.legL); T.shinR = FLIP(T.shinL); near(B.armL.rotation, T.armL[0]); near(B.armR.rotation, T.armR[0]); T.footL = T.footR = [.7, 0, 0]; T.spine = [-.05, 0, 0]; T.head = [-.75, 0, 0]; p.swV = mix(p.swV ?? 0, cl(st.diveV || 0, -4, 3), 1 - Math.exp(-4 * dt));      // the head goes first, up or down
    const calm = sp < .35 && abs(st.diveV || 0) < .45; p.swH = mix(p.swH ?? 0, calm ? 1 : 0, 1 - Math.exp(-(calm ? 2.6 : 5) * dt)); const H = smooth(cl(p.swH * 1.06 - .03, 0, 1));      // whoever stops for a moment comes upright, and hangs there
    if (H > .01) { const s = sin(w * 1.3), c = cos(w * 1.3), k = sin(w * 1.1) * .15, k2 = cos(w * 1.1) * .14, J = (n, v) => { T[n] = T[n].map((x, i) => mix(x, v[i], H)); }; J('armL', [-.46 + c * .11, 0, .58 + s * .22]); J('armR', [-.46 + c * .11, 0, -.58 - s * .22]); J('foreL', [-.52, 0, -.22]); J('foreR', [-.52, 0, .22]); J('legL', [-.10 + k, 0, .07]); J('legR', [-.10 - k, 0, -.07]); J('shinL', [.36 + k2, 0, 0]); J('shinR', [.36 - k2, 0, 0]); J('footL', [.60, 0, 0]); T.footR = T.footL; J('spine', [.03, 0, 0]); J('head', [-.06, 0, 0]); if (H > .5) { near(B.armL.rotation, 0); near(B.armR.rotation, 0); } }
    return { by: mix(.35, -.30, H), bz: mix(-.72, 0, H), brx: mix(1.42 + p.swV * (p.swV < 0 ? .19 : .13), .08, H), brz: sin(p.t * .9) * .05 }; }
  if (L > .35) {      // the crawl: one arm comes over while the other pulls, and the body rolls with them; the head stays up, to see where it is going
    const aL = near(B.armL.rotation, a), aR = near(B.armR.rotation, a + PI), over = q => max(0, sin(q)); T.armL = [aL, 0, .16 + over(a) * .30]; T.armR = [aR, 0, -.16 - over(a + PI) * .30]; T.foreL = [-.15 - over(a) * .95, 0, 0]; T.foreR = [-.15 - over(a + PI) * .95, 0, 0];
    const k = sin(p.t * 9.5) * .30; T.legL = [k + .06, 0, .05]; T.legR = [-k + .06, 0, -.05]; T.shinL = [.18 + max(0, k) * .6, 0, 0]; T.shinR = [.18 + max(0, -k) * .6, 0, 0]; T.footL = T.footR = [.75, 0, 0]; T.spine = [-.10, sin(a) * .16, 0]; T.head = [-.92, -sin(a) * .20, 0];
    return { by: 1.28 / h - .23 + sin(p.t * 2.1) * .02, bz: -.72 * L, brx: 1.36, brz: sin(a) * .20 }; }
  // waiting: upright, up to the chin, the hands going to and fro and the feet round
  near(B.armL.rotation, 0); near(B.armR.rotation, 0); const s = sin(w * 1.5), c = cos(w * 1.5); T.armL = [-.62 + c * .12, 0, .72 + s * .26]; T.armR = [-.62 + c * .12, 0, -.72 - s * .26]; T.foreL = [-.55, 0, -.25]; T.foreR = [-.55, 0, .25]; const k = sin(w * 1.8), k2 = cos(w * 1.8); T.legL = [-.42 + k * .32, 0, .12]; T.legR = [-.42 - k * .32, 0, -.12]; T.shinL = [.75 + k2 * .38, 0, 0]; T.shinR = [.75 - k2 * .38, 0, 0]; T.footL = T.footR = [.5, 0, 0]; T.spine = [.10, 0, 0]; T.head = [-.12, 0, 0];
  return { by: 1.28 / h - 1.20 + sin(w) * .035, bz: 0, brx: .14, brz: sin(w * .6) * .04 }; }

// the people of the sea (drowned.js): one long wave that begins at the chest and leaves by the toes, the arms lying back along the sides; at rest they hang upright, feet together
export function merPose(m, T, p, st, sp, dt) { const go = cl((st.dive || 0) / .9, 0, 1); p.swL = mix(p.swL ?? go, go, 1 - Math.exp(-3 * dt)); const L = smooth(p.swL); p.swT = (p.swT || 0) + dt * (.42 + sp * .30); const a = p.swT * TAU, w = p.t * 1.15 + (p.w0 ?? 0), J = (still, on) => still.map((v, i) => mix(v, on[i], L)); near(B0(m, 'armL'), 0); near(B0(m, 'armR'), 0);
  const hip = sin(a - 1.0) * .30 + .05, knee = .30 + max(0, sin(a - 1.9)) * .62, toe = .78 + sin(a - 2.6) * .30, r = sin(w) * .07 + .12, sc = sin(w * 1.25), cc = cos(w * 1.25);
  T.legL = J([r, 0, .015], [hip, 0, .01]); T.legR = J([r + .05, 0, -.015], [hip, 0, -.01]); T.shinL = J([.26 + sin(w - .9) * .10, 0, 0], [knee, 0, 0]); T.shinR = J([.32 + sin(w - 1.1) * .10, 0, 0], [knee, 0, 0]); T.footL = T.footR = J([.78, 0, 0], [toe, 0, 0]);
  T.armL = J([-.24 + cc * .10, 0, .46 + sc * .16], [.16 + sin(a) * .07, 0, .13]); T.armR = J([-.24 + cc * .10, 0, -.46 - sc * .16], [.16 + sin(a) * .07, 0, -.13]); T.foreL = J([-.42 - sc * .12, 0, -.18], [-.10, 0, 0]); T.foreR = J([-.42 - sc * .12, 0, .18], [-.10, 0, 0]); T.spine = J([.02 + sin(w + .6) * .03, sin(w * .5) * .05, 0], [-.10 + sin(a) * .15, 0, 0]); T.head = J([-.05, 0, 0], [-.74 - sin(a) * .12, 0, 0]);
  p.swV = mix(p.swV ?? 0, cl(st.diveV || 0, -3, 3), 1 - Math.exp(-4 * dt)); return { by: L * (.35 + sin(a - .5) * .05), bz: -.72 * L, brx: mix(.04, 1.42 + p.swV * .15, L), brz: sin(w * .6) * .03 }; }
const B0 = (m, k) => m.B[k].rotation;

// hand over hand
export function climbPose(m, T, p, sp, dt) { p.clT = (p.clT || 0) + dt * (.4 + sp * 1.6); const k = sin(p.clT * 3.4), q = cos(p.clT * 3.4); T.armL = [-2.45 + k * .42, 0, .22]; T.armR = [-2.45 - k * .42, 0, -.22]; T.foreL = [-.55 - max(0, -k) * .55, 0, 0]; T.foreR = [-.55 - max(0, k) * .55, 0, 0]; T.legL = [-.62 + k * .42, 0, .28]; T.legR = [-.62 - k * .42, 0, -.28]; T.shinL = [1.05 - k * .45, 0, 0]; T.shinR = [1.05 + k * .45, 0, 0]; T.footL = T.footR = [-.25, 0, 0]; T.spine = [-.04, 0, q * .05]; T.head = [-.30, 0, 0]; return { by: .02, bz: .06, brx: 0, brz: k * .04 }; }

// one hand on the sheet and the other behind you on the tiller, the feet well apart
export function sailPose(T, p) { const s = sin(p.t * 1.3), k = sin(p.t * .7 + 1); T.legL = [-.10, 0, .16]; T.legR = [.10, 0, -.16]; T.shinL = [.16 + s * .04, 0, 0]; T.shinR = [.10 - s * .04, 0, 0]; T.armL = [-1.02 + s * .06, 0, .10]; T.foreL = [-.62 - k * .10, 0, 0]; T.armR = [.42 + k * .05, 0, -.36]; T.foreR = [-.42, 0, 0]; T.spine = [.03 - s * .02, 0, s * .03]; T.head = [-.04, k * .10, 0]; }

// ---------- both hands free ----------
const LONG = new Set(['spear', 'staff', 'hammer', 'axe', 'shovel', 'hoe', 'broom', 'pick', 'rod']);
// long shafts across the back with the head up; a sword with its hilt behind the right shoulder; a bow flat against the back; what is short goes on the hip
export function onBack(w, type, twoH, spine) { spine.add(w); if (type === 'bow') { w.position.set(-.07, .015, -.165); w.rotation.set(0, PI / 2, PI / 2 - .55, 'ZYX'); return; } if (type === 'sword') { w.position.set(-.185, .335, -.150); w.rotation.set(0, 0, twoH ? -2.72 : -2.55); return; } if (LONG.has(type) || twoH) { w.position.set(.04, -.02, -.19); w.rotation.set(-.12, 0, -.38); } else { w.position.set(.19, -.04, -.04); w.rotation.set(.35, 0, PI * .88); } }
export function shieldBack(s, spine) { spine.add(s); s.position.set(0, .13, -.195); s.rotation.set(.06, PI, .10); }
export function stow(m, on) { if (!!m.stowed === !!on) return; const M = m.mounts, sp = m.B?.spine; if (!M || !sp) return;
  if (on) { m.stowed = []; const keep = q => m.stowed.push([q, q.parent, q.position.clone(), q.quaternion.clone(), q.visible]); if (M.weapon && M.weapon.parent !== sp) { keep(M.weapon); onBack(M.weapon, m.gear.weapon?.type, m.gear.weapon?.twoH, sp); } if (M.shield && M.shield.parent !== sp) { keep(M.shield); shieldBack(M.shield, sp); } if (M.off) { keep(M.off); M.off.visible = false; } return; }
  for (const [q, P, pos, rot, vis] of m.stowed) { P.add(q); q.position.copy(pos); q.quaternion.copy(rot); q.visible = vis; } m.stowed = null; }
void abs;
