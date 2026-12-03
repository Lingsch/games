// Homes of the far lands. The game builds its later towns out of three sizes of home: a tent (small), a hut (middle) and a
// hall (big, its long side to the street). The further from the Vale and the nearer the moon, the stranger they get:
// the dark lands of the Wound live in fangs, claws and ribs of black stone, the moon lands in pale spires under crescents.
// Each is built to the footprint the game bumps you against: small about 4 x 4, middle 6 x 5, big 9 x 5. The door faces +z.
import { THREE, A, J, mat, shade, box, tor, lathe, octa, dod, PI, UP, ring, Gp, STYLES, motif } from './propkit.js';
import { ico, c5, cn, gable, frust, roofGeo, strut, tube, bow, crescent, SCENE_SAMPLES } from './scenery.js';

// a pointed arch standing in the xy plane, w wide and h tall
function parch(g, m, x, y, z, w, h, t = .12, ry = 0) { const P = J(g, x, y, z, 0, ry, 0); for (const q of [-1, 1]) { A(P, c5(t, t * 1.2, h * .5, 5), m, q * w / 2, h * .25, 0); bow(P, m, [q * w / 2, h * .5, 0], [q * w / 2, h * .86, 0], [0, h, 0], t, t * .8, 5, 5); } return P; }
// a tall pointed window or door leaf, lit or not
function leaf(g, m, x, y, z, w, h, ry = 0, rx = 0) { const P = J(g, x, y, z, rx, ry, 0); A(P, box(w, h * .7, .1), m, 0, h * .35, 0); A(P, gable(w, h * .3, .1), m, 0, h * .7, 0); return P; }
// a roof like a drop of water: wide at the eave, drawn up to a point
const drop = (r, h, n = 8) => lathe([[r * 1.22, -.04], [r * 1.04, h * .07], [r * .84, h * .2], [r * .56, h * .4], [r * .3, h * .62], [r * .12, h * .82], [.03, h]], n);

// ================= the dark lands (the Wound, the March, the Throat)
// their stone is lifted from black so the shapes read in a land with no light, and veined with the Wound's own glow
const VS = '#655c7a', VD = '#433c52', VR = '#9a92b4';
const vein = (g, S, P, R, a0 = 0, tw = .5, r = .06) => A(g, tube(P.map((p, i) => [p[0] + Math.cos(a0 + i * tw) * R[i] * .99, p[1], p[2] + Math.sin(a0 + i * tw) * R[i] * .99]), r, 4), mat(S.glow, 1));
const shards = (g, S, r, n = 5, a0 = .4, s = 1, zk = 1) => ring(n, (a, i) => { const c = Math.cos(a), sn = Math.sin(a) * zk, rr = r * (1 + (i % 3) * .08); A(g, cn((.24 + (i % 3) * .08) * s, (1.0 + (i % 2) * .7) * s, 4), mat(i % 2 ? VS : VD), c * rr, (.4 + (i % 2) * .3) * s, sn * rr, sn * .42, a, -c * .42); }, a0);
const motes = (g, S, x, y, z, n = 4, r = .7) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + 1; A(g, octa(.12 + (i % 2) * .08), mat(i % 2 ? VS : VD), x + Math.cos(a) * r, y + (i - n / 2) * .34, z + Math.sin(a) * r, i, i * 2, i * 3, .7, 1.5, .7); } A(g, octa(.16), mat(S.glow, 1), x, y + .1, z); };

// a great fang of black stone, hollowed out and lived in
function voidFang(S, v) { const g = Gp(), dk = mat(VD), st = mat(VS), gl = mat(S.glow, 1), q = v % 2 ? 1 : -1, H = 9.0, P = [], R = [], at = t => [q * (2.9 * t * t - .4), H * t, -.5 * t * t], rad = t => Math.max(.04, 2.15 * (1 - t) ** .72);
  for (let i = 0; i <= 10; i++) { P.push(at(i / 10)); R.push(rad(i / 10)); } A(g, tube(P, R, 7, .3), st); vein(g, S, P, R, 1.2, .5); vein(g, S, P, R, 3.6, -.4); vein(g, S, P, R, 5.2, .3, .04);
  for (const t of [.2, .42, .62]) { const p = at(t); A(g, c5(rad(t) * 1.04, rad(t - .03) * 1.06, .22, 7), dk, p[0], p[1], p[2], 0, t * 9, -q * t * .5); }
  // the way in, and the windows climbing the fang
  parch(g, dk, -q * .4, 0, 2.12, 1.5, 2.7, .2); leaf(g, gl, -q * .4, .1, 1.98, 1.0, 2.1); A(g, box(.1, 1.9, .14), dk, -q * .4, 1.0, 2.04); for (const e of [-1, 1]) bow(g, dk, [-q * .4 + e * 1.0, 0, 2.2], [-q * .4 + e * 1.3, 1.6, 2.5], [-q * .4 + e * .5, 3.1, 2.3], .22, .03, 4, 5);
  [.34, .46, .57, .67, .76].forEach((t, i) => { const p = at(t), r = rad(t); A(g, octa(.2), gl, p[0] + (i % 2 ? .28 : -.24) * r, p[1], p[2] + r * .9, 0, 0, (i % 2 ? -.3 : .3), .7, 1.6, .5); });
  const e = at(.86), er = rad(.86); A(g, ico(.34), gl, e[0], e[1], e[2] + er * .6); A(g, box(.09, .6, .5), dk, e[0], e[1], e[2] + er * .6 + .1); A(g, tor(.36, .07), dk, e[0], e[1], e[2] + er * .6 + .16);
  // the lesser fangs round its foot, and what drifts off its tip
  [[.25, 2.9, 4.4], [2.5, 2.6, 3.6], [3.7, 2.8, 5.0], [5.2, 2.5, 3.2]].forEach(([a, r, h], i) => { const c = Math.cos(a), sn = Math.sin(a) * .86; bow(g, i % 2 ? dk : st, [c * r, 0, sn * r], [c * (r + .9), h * .6, sn * (r + .9)], [c * (r - 1.3), h, sn * (r - 1.3)], .5, .03, 5, 7, .2); });
  const tp = at(1); motes(g, S, tp[0] + q * .5, tp[1] + .2, tp[2], 5, .6); shards(g, S, 2.5, 4, 1.0, .7); return g; }

// five claws out of the ground, and a crooked house held in them
function voidClaw(S, v) { const g = Gp(), dk = mat(VD), st = mat(VS), gl = mat(S.glow, 1), q = v % 2 ? 1 : -1, hy = 3.1;
  A(g, dod(1.7), dk, 0, .5, -.1, .3, .5, 0, 1.2, .62, 1.05); A(g, tube([[0, .4, -.1], [.1, 1.6, -.1], [0, hy, 0]], [1.5, .95, 1.25], 6, .3), st); for (const a of [1.0, 2.6, 4.4]) vein(g, S, [[0, .4, -.1], [.1, 1.6, -.1], [0, hy, 0]], [1.5, .95, 1.25], a, .4);
  for (let i = 0; i < 5; i++) { const a = UP + (i + 1) / 6 * PI * 2, c = Math.cos(a), sn = Math.sin(a) * .84, tall = i === 2 ? 1.2 : 1; bow(g, i % 2 ? st : dk, [c * 2.3, 0, sn * 2.3], [c * 3.9, 3.0 * tall, sn * 3.9], [c * 1.5, 6.3 * tall, sn * 1.5], .62, .04, 5, 9, .16); A(g, c5(.7, .86, .3, 5), dk, c * 2.36, .14, sn * 2.36, 0, a, 0); A(g, octa(.13), gl, c * 1.5, 6.3 * tall + .1, sn * 1.5, 0, 0, 0, .7, 1.6, .7); A(g, tor(.74, .05), gl, c * 2.36, .3, sn * 2.36, UP); }
  // the house: leaning, steep-roofed, lit
  const Hs = J(g, 0, hy, .1, 0, 0, q * .09); A(Hs, frust(2.7, 2.3, 3.2, 2.7, 2.0), mat(shade(S.stone, 1.5)), 0, 0, 0); A(Hs, frust(2.9, 2.5, 2.8, 2.4, .26), dk, 0, 0, 0);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(Hs, dk, a * 1.36, 0, b * 1.16, a * 1.6, 2.0, b * 1.36, .16);
  A(Hs, roofGeo(4.0, 3.5, 2.5, { sag: .5, prow: .7, flare: .4, ns: 6 }), mat(shade(S.cloth, 1.4)), 0, 1.94, 0); bow(Hs, dk, [q * 1.1, 4.3, 0], [q * 1.3, 5.6, 0], [q * 2.0, 5.9, .2], .16, .02, 4, 5); A(Hs, octa(.14), gl, q * 2.1, 5.7, .2);
  leaf(Hs, gl, -q * .7, .5, 1.3, .5, 1.1); leaf(Hs, gl, q * .76, .5, 1.3, .5, 1.1); A(Hs, c5(.3, .3, .1, 8), gl, 0, 3.0, 1.76, UP); A(Hs, tor(.3, .06), dk, 0, 3.0, 1.8); for (const e of [-1, 1]) leaf(Hs, gl, e * 1.52, .6, 0, .44, 1.0, e * UP);
  A(Hs, box(.7, 1.3, .1), dk, 0, .66, 1.2); A(Hs, box(.5, 1.1, .12), mat(S.cloth), 0, .6, 1.21); A(Hs, c5(.14, .2, 1.5, 5), dk, -q * 1.0, 3.5, -.5, 0, 0, q * .12); A(Hs, octa(.2), gl, -q * 1.1, 4.6, -.5);
  // the ladder up
  for (const e of [-1, 1]) strut(g, dk, e * .3, 0, 3.0, e * .3 + q * .1, hy + .1, 1.36, .08); for (let i = 1; i < 7; i++) A(g, box(.6, .06, .08), dk, q * .014 * i, i * .44, 3.0 - i * .23);
  motes(g, S, -q * 2.9, 6.6, -.6, 4, .5); shards(g, S, 2.9, 3, 1.3, .6); return g; }

// a home hung like a cocoon from a hooked thorn
function voidPod(S, v) { const g = Gp(), dk = mat(VD), st = mat(VS), gl = mat(S.glow, 1), q = v % 2 ? 1 : -1, px = q * .45;
  bow(g, st, [-q * 1.3, 0, -.4], [-q * 1.9, 6.6, -.5], [px, 5.3, 0], .42, .1, 5, 10, .2); bow(g, dk, [-q * 1.55, 3.0, -.45], [-q * 2.5, 3.8, -.3], [-q * 2.4, 5.0, 0], .16, .02, 4, 5); bow(g, dk, [-q * 1.3, 1.4, -.4], [-q * .5, 1.9, -.9], [-q * .2, 2.9, -1.2], .14, .02, 4, 5);
  A(g, dod(.8), dk, -q * 1.3, .2, -.4, .2, .4, 0, 1.2, .5, 1); A(g, box(.05, .9, .05), dk, px, 4.86, 0);
  const Pd = J(g, px, 1.5, 0, 0, 0, -q * .06); A(Pd, lathe([[.03, 0], [.5, .22], [.92, .9], [.98, 1.5], [.7, 2.2], [.3, 2.7], [.08, 3.0]], 7), mat(shade(S.cloth, 1.3))); for (let i = 0; i < 3; i++) A(Pd, tor(.96 - i * .2, .05), dk, 0, 1.2 + i * .6, 0, UP);
  A(Pd, c5(.3, .3, .1, 8), gl, 0, 1.9, .82, UP - .2); A(Pd, tor(.3, .06), dk, 0, 1.9, .86, -.2); leaf(Pd, gl, 0, .55, .9, .5, 1.0, 0, .12); for (const e of [-1, 1]) A(Pd, octa(.13), gl, e * .9, 1.5, .2, 0, 0, 0, .5, 1.5, .5);
  for (let i = 0; i < 4; i++) { const a = i * 1.7; A(Pd, cn(.1, .5, 4), dk, Math.cos(a) * .5, 2.5, Math.sin(a) * .5, Math.sin(a) * .6, 0, -Math.cos(a) * .6); }
  for (const e of [-1, 1]) strut(g, dk, px + e * .22, 0, 1.3, px + e * .22, 2.0, .8, .05); for (let i = 1; i < 5; i++) A(g, box(.44, .05, .06), dk, px, i * .42, 1.3 - i * .105);
  A(g, box(.03, .6, .03), dk, -q * 2.4, 4.7, 0); A(g, octa(.16), gl, -q * 2.4, 4.3, 0, 0, 0, 0, .8, 1.4, .8); shards(g, S, 1.7, 4, .2, .55); return g; }

// hide stretched over six black ribs
function voidTent(S, v) { const g = Gp(), dk = mat(VD), rb = mat(VR), gl = mat(S.glow, 1);
  A(g, c5(.3, 1.6, 2.9, 6), mat(shade(S.cloth, 1.4)), 0, 1.45, 0, 0, PI / 6, 0); A(g, c5(.36, 1.2, 1.5, 6), mat(S.cloth), 0, 2.2, 0, 0, PI / 6 + .3, 0);
  for (let i = 0; i < 6; i++) { const a = UP + (i + .5) / 6 * PI * 2, c = Math.cos(a), sn = Math.sin(a); bow(g, rb, [c * 1.8, 0, sn * 1.8], [c * 2.2, 2.7, sn * 2.2], [-c * .5, 4.0 + (i % 2) * .4, -sn * .5], .17, .03, 5, 8); A(g, dod(.24), dk, c * 1.84, .1, sn * 1.84, i, i, 0); }
  A(g, box(.9, 1.6, .06), mat('#0e0a14'), 0, .8, 1.26, -.42); A(g, box(.12, 1.2, .08), gl, 0, .8, 1.3, -.42); const m = motif(g, S, 0, 2.0, 1.0, 1.7); m.rotation.x = -.42;
  for (const e of [-1, 1]) { A(g, c5(.04, .05, 1.5, 4), dk, e * 1.1, .75, 1.9); A(g, octa(.14), gl, e * 1.1, 1.66, 1.9, 0, 0, 0, .8, 1.4, .8); } return g; }

// a hall under a row of ribs, like something huge that died here
function voidHall(S, v) { const g = Gp(), dk = mat(VD), st = mat(VS), rb = mat(VR), gl = mat(S.glow, 1), q = v % 2 ? 1 : -1;
  A(g, frust(8.2, 4.2, 7.7, 3.7, 1.7), st, 0, 0, 0); A(g, frust(8.5, 4.5, 8.3, 4.3, .4), dk, 0, 0, 0); A(g, roofGeo(8.0, 4.2, 3.0, { round: 1, sag: .34, prow: .8, ns: 8 }), mat(shade(S.cloth, 1.4)), 0, 1.6, 0);
  for (const x of [-3.5, -2.3, -1.15, 1.15, 2.3, 3.5]) { const t = x / 4, top = 1.6 + 3.0 * (1 + .34 * t * t); for (const e of [-1, 1]) bow(g, rb, [x, 0, e * 2.75], [x, top * .9, e * 3.2], [x + (e * .12), top + 1.0 + Math.abs(t) * .8, -e * .7], .26, .04, 5, 9); A(g, cn(.16, .8, 4), dk, x * 1.0 + .58, top + .2, 0); for (const e of [-1, 1]) A(g, octa(.12), gl, x + e * .12, top + 1.1 + Math.abs(t) * .8, -e * .7, 0, 0, 0, .7, 1.6, .7); }
  for (const e of [-1, 1]) A(g, box(8.3, .1, .08), gl, 0, .46, e * 2.18);
  for (const e of [-1, 1]) { bow(g, dk, [e * 3.9, 2.0, 0], [e * 5.6, 4.0, 0], [e * 4.5, 7.6, 0], .5, .04, 5, 9, .2); bow(g, dk, [e * 4.0, 1.2, 0], [e * 5.0, 1.5, 0], [e * 5.3, 2.9, 0], .26, .03, 4, 5); }
  // the door between two tusks, the eye over it
  parch(g, dk, 0, 0, 2.5, 2.1, 3.3, .24); leaf(g, gl, 0, .1, 2.2, 1.3, 2.5); A(g, box(.12, 2.2, .14), dk, 0, 1.2, 2.26); A(g, box(1.3, .12, .14), dk, 0, 1.5, 2.26); for (const e of [-1, 1]) bow(g, rb, [e * 1.5, 0, 2.7], [e * 2.0, 2.2, 3.1], [e * .9, 4.2, 2.6], .3, .03, 5, 7);
  A(g, ico(.4), gl, 0, 4.0, 2.2); A(g, box(.1, .7, .4), dk, 0, 4.0, 2.4); A(g, tor(.44, .08), dk, 0, 4.0, 2.44);
  for (const x of [-2.9, -1.74, 1.74, 2.9]) leaf(g, gl, x, .5, 2.0, .34, 1.0);
  motes(g, S, q * 4.6, 8.1, 0, 5, .6); shards(g, S, 4.4, 3, 2.4, .7, .55); return g; }

// a hall whose spire has broken, and not come down
function voidSpire(S, v) { const g = Gp(), dk = mat(VD), st = mat(VS), gl = mat(S.glow, 1), q = v % 2 ? 1 : -1, tx = -q * 2.9;
  const B = J(g, q * 1.0, 0, 0); A(B, frust(5.2, 4.0, 4.7, 3.5, 2.8), st, 0, 0, 0); A(B, frust(5.5, 4.3, 5.3, 4.1, .4), dk, 0, 0, 0); A(B, roofGeo(5.5, 4.0, 3.2, { sag: .5, prow: .9, flare: .3, ns: 6 }), mat(shade(S.cloth, 1.4)), 0, 2.74, 0);
  for (const e of [-1, 1]) { bow(B, dk, [e * 2.75, 5.9, 0], [e * 3.6, 7.0, 0], [e * 3.2, 8.3, 0], .16, .02, 4, 5); for (const z of [-1, 1]) strut(B, dk, e * 2.5, 0, z * 1.94, e * 2.3, 2.8, z * 1.7, .2); }
  parch(B, dk, -q * .3, 0, 2.06, 1.6, 2.7, .2); leaf(B, gl, -q * .3, .1, 1.86, 1.0, 2.1); A(B, box(.1, 1.9, .14), dk, -q * .3, 1.0, 1.92); for (const x of [-1.9, 1.5]) leaf(B, gl, q * x + (q > 0 ? 0 : .4), .7, 1.82, .36, 1.2); A(B, c5(.34, .34, .1, 8), gl, 0, 4.6, 1.3, UP - .5); for (const x of [-1.6, 0, 1.6]) leaf(B, gl, x, .7, -1.82, .36, 1.2, PI); for (let i = 0; i < 5; i++) { const t = (i - 2) / 2.4; A(B, cn(.16, .9, 4), dk, t * 2.75, 2.74 + 3.2 * (1 + .5 * t * t) + .3, 0, 0, 0, -t * .3); }
  // the apse at the far end
  A(g, c5(1.25, 1.45, 2.2, 6), st, q * 3.5, 1.1, -.2); A(g, cn(1.6, 2.4, 6), mat(shade(S.cloth, .8)), q * 3.5, 3.4, -.2); leaf(g, gl, q * 3.5, .7, 1.1, .34, 1.0);
  // the spire: twisted, snapped, its top still hanging in the air over the break
  const P = [], R = []; for (let i = 0; i <= 6; i++) { P.push([tx + Math.sin(i * .9) * .16, i * 1.1, -.1]); R.push(1.55 - i * .08); } A(g, tube(P, R, 5, .4), st); vein(g, S, P, R, .6, .4); vein(g, S, P, R, 3.4, .4); A(g, c5(1.7, 1.8, .4, 5), dk, tx, .2, -.1);
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; A(g, cn(.34, 1.0 + (i % 2) * .7, 4), i % 2 ? st : dk, tx + Math.cos(a) * .8, 6.9 + (i % 2) * .3, -.1 + Math.sin(a) * .8, Math.sin(a) * .2, a, -Math.cos(a) * .2); }
  [.2, .42, .62, .8].forEach((t, i) => leaf(g, gl, tx + (i % 2 ? .3 : -.3), t * 6.2, 1.3 - t * .3, .3, .8));
  A(g, ico(.5), gl, tx + q * .1, 8.2, -.1); A(g, tor(.7, .05), dk, tx + q * .1, 8.2, -.1, UP + .3, 0, .2);
  A(g, tube([[tx + q * .2, 9.0, 0], [tx + q * .3, 10.0, .05]], [1.0, .82], 5, .4), st, 0, 0, 0); A(g, cn(.8, 2.6, 5), dk, tx + q * .5, 11.9, .1, 0, .3, -q * .14); for (let i = 0; i < 4; i++) { const a = i * 1.6 + .5; A(g, octa(.2), i % 2 ? st : dk, tx + Math.cos(a) * 1.6, 7.6 + i * .5, Math.sin(a) * 1.4, i, i, i, .7, 1.4, .7); }
  shards(g, S, 4.3, 3, .5, .7, .55); return g; }

// ================= the moon lands
const MW = '#e8eaf2', MOONLIGHT = '#eef2ff';
const orb = (g, x, y, z, r = .3) => { A(g, ico(r), mat(MOONLIGHT, 1), x, y, z); };
const moonTop = (g, S, x, y, z, R = .8, ry = 0) => { A(g, c5(.03, .06, R * .9, 5), mat(S.metal), x, y + R * .45, z); A(g, crescent(R), mat(S.metal), x, y + R * 1.9, z, 0, ry, 0); orb(g, x, y + R * 1.9, z, R * .4); };
const lit = (g, S, x, y, z, w, h, ry = 0) => { const P = J(g, x, y, z, 0, ry, 0); leaf(P, mat(MOONLIGHT, 1), 0, 0, 0, w, h); A(P, box(w + .16, .08, .16), mat(S.metal), 0, -.04, .02); A(P, box(.04, h * .7, .13), mat(S.metal), 0, h * .35, 0); return P; };

// a slender tower house with the moon on its head
function moonTower(S, v) { const g = Gp(), wh = mat(MW), sv = mat(S.metal), rf = mat(S.cloth), q = v % 2 ? 1 : -1;
  A(g, lathe([[2.05, 0], [1.8, .5], [1.42, 2.0], [1.3, 3.8], [1.42, 5.1], [1.95, 5.7], [1.95, 6.0]], 8), wh); A(g, c5(2.2, 2.35, .3, 8), mat(S.stone2), 0, .15, 0);
  A(g, tor(1.44, .07), sv, 0, 2.0, 0, UP); A(g, tor(1.98, .08), sv, 0, 5.85, 0, UP); A(g, drop(2.15, 3.4), rf, 0, 6.0, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; A(g, box(.34, .34, .1), mat(MOONLIGHT, 1), Math.cos(a) * 1.8, 5.5, Math.sin(a) * 1.8, 0, UP - a, 0); }
  moonTop(g, S, 0, 9.3, 0, 1.0, q * .5);
  // the door, the long windows, the gallery and the stair that winds up to it
  parch(g, sv, 0, 0, 1.86, 1.3, 2.6, .1); leaf(g, rf, 0, .2, 1.74, .9, 2.0); A(g, c5(.9, 1.0, .2, 8), mat(S.stone2), 0, .1, 2.1, 0, 0, 0, 1, 1, .6); A(g, ico(.06), sv, .24, 1.2, 1.82);
  for (const a of [-1.15, 0, 1.15]) { const P = J(g, 0, 0, 0, 0, a, 0); lit(P, S, 0, 3.0 + (a ? 0 : .3), 1.33, .42, 1.5); }
  A(g, c5(2.0, 1.7, .14, 8), sv, 0, 2.6, 0, 0, 0, 0); ring(12, (a, i) => { if (i === 2 || i === 3) return; A(g, c5(.03, .03, .5, 4), sv, Math.cos(a) * 1.9, 2.92, Math.sin(a) * 1.9); }); A(g, tor(1.9, .04), sv, 0, 3.18, 0, UP);
  for (let i = 0; i < 8; i++) { const a = -q * (.5 + i * .3) + UP, c = Math.cos(a), sn = Math.sin(a); A(g, box(.8, .1, .5), mat(i % 2 ? MW : S.stone), c * 2.3, .3 + i * .3, sn * 2.3, 0, -a + UP, 0); }
  // the little tower at its side, joined by a flying arch
  const ax = q * 2.35, az = -.7; A(g, lathe([[1.0, 0], [.82, .5], [.74, 2.8], [.98, 3.2], [.98, 3.4]], 7), wh, ax, 0, az); A(g, drop(1.12, 2.0, 7), rf, ax, 3.4, az); A(g, c5(.02, .04, .5, 4), sv, ax, 5.6, az); orb(g, ax, 5.95, az, .14); lit(g, S, ax, 1.4, az + .78, .3, 1.0);
  bow(g, wh, [ax * .6, 3.3, az * .6], [ax * .5, 4.9, az * .5], [q * 1.2, 4.6, -.2], .14, .12, 5, 6); return g; }

// a house like a bulb about to open, with a ring adrift round its spire
function moonDome(S, v) { const g = Gp(), wh = mat(MW), sv = mat(S.metal), rf = mat(S.cloth), q = v % 2 ? 1 : -1;
  A(g, lathe([[2.45, 0], [2.55, .6], [2.38, 1.9], [2.5, 2.15]], 10), wh); A(g, c5(2.7, 2.85, .3, 10), mat(S.stone2), 0, .15, 0);
  const prof = [[2.6, 0], [2.72, .5], [2.45, 1.4], [1.75, 2.3], [.95, 2.9], [.4, 3.5], [.15, 4.3], [.04, 5.1]]; A(g, lathe(prof, 10), rf, 0, 2.1, 0); A(g, tor(2.6, .1), sv, 0, 2.12, 0, UP);
  ring(8, a => A(g, tube(prof.map(([r, y]) => [Math.cos(a) * (r + .04), 2.1 + y, Math.sin(a) * (r + .04)]), .07, 4), sv), PI / 8);
  A(g, tor(1.5, .06), sv, 0, 6.3, 0, UP + .3, 0, q * .2); for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4; orb(g, Math.cos(a) * 1.5, 6.3 + Math.sin(a) * .44 - Math.cos(a) * q * .3, Math.sin(a) * 1.44, .13); } orb(g, 0, 7.5, 0, .3);
  // the round moon door, round windows, and four arms holding the bulb
  A(g, c5(1.0, 1.0, .16, 14), rf, 0, 1.2, 2.44, UP); A(g, tor(1.0, .1), sv, 0, 1.2, 2.5); A(g, crescent(.4, .3), sv, .1, 1.5, 2.56, 0, 0, -UP); A(g, c5(1.0, 1.1, .2, 8), mat(S.stone2), 0, .1, 2.8, 0, 0, 0, 1, 1, .5);
  for (const e of [-1, 1]) { const P = J(g, 0, 0, 0, 0, e * .95, 0); A(P, c5(.44, .44, .12, 12), mat(MOONLIGHT, 1), 0, 1.3, 2.44, UP); A(P, tor(.44, .06), sv, 0, 1.3, 2.5); A(P, box(.04, .86, .1), sv, 0, 1.3, 2.5); }
  for (const a of [.5, PI - .5, PI + .5, -.5]) { const c = Math.cos(a), sn = Math.sin(a); bow(g, wh, [c * 3.05, 0, sn * 3.05], [c * 3.5, 3.0, sn * 3.5], [c * 2.3, 3.9, sn * 2.3], .2, .1, 5, 7); A(g, c5(.26, .32, .3, 6), sv, c * 3.05, .15, sn * 3.05); orb(g, c * 3.36, 2.3, sn * 3.36, .12); } return g; }

// an open pavilion: five thin pillars, a drop roof, and a little moon kept inside
function moonPavilion(S, v) { const g = Gp(), wh = mat(MW), sv = mat(S.metal), rf = mat(S.cloth), silk = mat('#8a7ac8');
  A(g, c5(1.85, 2.0, .24, 10), mat(S.stone), 0, .12, 0); A(g, c5(1.6, 1.7, .1, 10), wh, 0, .29, 0); const C = [];
  for (let i = 0; i < 5; i++) { const a = UP + (i + .5) / 5 * PI * 2, x = Math.cos(a) * 1.5, z = Math.sin(a) * 1.5; C.push([x, z]); A(g, c5(.08, .11, 2.4, 6), wh, x, 1.5, z); A(g, c5(.15, .09, .16, 6), sv, x, 2.74, z); A(g, c5(.13, .17, .14, 6), sv, x, .4, z); }
  for (let i = 0; i < 5; i++) { const [x0, z0] = C[i], [x1, z1] = C[(i + 1) % 5], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; for (const [x, z] of [[x0, z0], [x1, z1]]) bow(g, sv, [x, 2.8, z], [x * .8 + mx * .2, 3.4, z * .8 + mz * .2], [mx, 3.7, mz], .06, .05, 4, 5); if (i === 1 || i === 2) { const d = Math.atan2(x1 - x0, z1 - z0); A(g, box(.05, 2.2, 1.3), silk, mx, 1.9, mz, 0, d, 0); A(g, box(.06, .14, 1.36), sv, mx, .86, mz, 0, d, 0); } }
  A(g, tor(1.56, .07), sv, 0, 3.74, 0, UP); A(g, drop(1.9, 2.7), rf, 0, 3.76, 0); moonTop(g, S, 0, 6.3, 0, .5, .5);
  A(g, lathe([[.4, 0], [.3, .1], [.16, .5], [.34, .62]], 7), wh, 0, .34, 0); orb(g, 0, 1.75, 0, .42); A(g, tor(.62, .03), sv, 0, 1.75, 0, UP + .4, 0, .3); return g; }

// a silk tent hung from a mast bent like a tusk
function moonTent(S, v) { const g = Gp(), sv = mat(S.metal), rf = mat(S.cloth), silk = mat('#dcdcf0'), q = v % 2 ? 1 : -1;
  bow(g, sv, [-q * .5, 0, -1.7], [-q * .9, 6.6, -2.3], [0, 5.5, .5], .24, .05, 6, 10); A(g, c5(.36, .44, .3, 6), mat(S.stone), -q * .5, .15, -1.7); A(g, box(.02, .6, .02), sv, 0, 5.2, .5); orb(g, 0, 4.8, .5, .2);
  A(g, c5(.1, 1.62, 3.4, 8), silk, 0, 1.7, 0); A(g, c5(.11, 1.66, 3.4, 4), rf, 0, 1.7, 0, 0, PI / 4, 0); A(g, tor(1.64, .06), sv, 0, .06, 0, UP); A(g, cn(.26, .6, 8), rf, 0, 3.6, 0); A(g, box(.02, 1.1, .02), sv, 0, 4.2, .24, .44);
  const D = J(g, 0, 0, 1.56, -.44, 0, 0); leaf(D, mat('#3a2e5e'), 0, 0, 0, .8, 1.9); leaf(D, mat(MOONLIGHT, 1), 0, .04, .02, .4, 1.4); for (const e of [-1, 1]) A(D, box(.08, 1.5, .06), sv, e * .44, .7, .03);
  A(g, box(.7, .3, .03), rf, -q * 1.0, 4.6, -1.45); A(g, box(.3, .2, .03), rf, -q * 1.46, 4.56, -1.45); for (const e of [-1, 1]) { A(g, c5(.03, .04, 1.3, 4), sv, e * 1.5, .65, 1.6); orb(g, e * 1.5, 1.42, 1.6, .12); } return g; }

// a hall between two spires of unequal height, a bridge thrown from one to the other
function moonHall(S, v) { const g = Gp(), wh = mat(MW), sv = mat(S.metal), rf = mat(S.cloth), q = v % 2 ? 1 : -1;
  A(g, frust(6.0, 4.0, 5.8, 3.8, 3.0), wh, 0, 0, 0); A(g, frust(6.3, 4.4, 6.2, 4.2, .34), mat(S.stone2), 0, 0, 0); A(g, roofGeo(6.4, 4.5, 2.5, { sag: .34, prow: .7, flare: .5, ns: 8 }), rf, 0, 2.96, 0); A(g, box(5.9, .1, .16), sv, 0, 5.46, 0);
  for (const x of [-2.2, -1.2, 1.2, 2.2]) lit(g, S, x, .9, 1.97, .44, 1.6); for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) lit(g, S, x, .9, -1.97, .44, 1.6, PI); A(g, c5(.4, .4, .1, 10), mat(MOONLIGHT, 1), 0, 4.2, -1.5, UP + .6); parch(g, sv, 0, 0, 2.12, 1.4, 2.8, .11); leaf(g, rf, 0, .2, 2.0, 1.0, 2.2); A(g, c5(1.0, 1.1, .2, 8), mat(S.stone2), 0, .1, 2.4, 0, 0, 0, 1, 1, .6);
  A(g, c5(.4, .4, .1, 10), mat(MOONLIGHT, 1), 0, 4.2, 1.5, UP - .6);
  const tall = -q * 3.5, low = q * 3.55;
  A(g, lathe([[1.15, 0], [1.0, .6], [.84, 4.2], [.8, 7.2], [1.08, 7.7], [1.08, 8.0]], 8), wh, tall, 0, 0); A(g, drop(1.22, 2.8), rf, tall, 8.0, 0); moonTop(g, S, tall, 10.7, 0, .7, q * .4); A(g, tor(.86, .06), sv, tall, 4.2, 0, UP);
  A(g, lathe([[.98, 0], [.86, .6], [.72, 3.6], [.7, 5.0], [.94, 5.4], [.94, 5.6]], 8), wh, low, 0, 0); A(g, drop(1.06, 2.3), rf, low, 5.6, 0); A(g, c5(.02, .04, .6, 4), sv, low, 8.1, 0); orb(g, low, 8.5, 0, .16);
  [[tall, 1.6, .84], [tall, 3.4, .84], [tall, 5.4, .8], [tall, 6.9, .82], [low, 1.6, .74], [low, 3.4, .72], [low, 4.7, .72]].forEach(([x, y, r], i) => { const P = J(g, x, 0, 0, 0, (i % 3 - 1) * .7, 0); lit(P, S, 0, y, r + .02, .26, .9); });
  // the bridge
  const a = [tall + q * .8, 6.4, 0], b = [low - q * .7, 4.7, 0], c = [0, 8.0, 0]; bow(g, wh, a, c, b, .15, .15, 5, 10); bow(g, sv, [a[0], a[1] + .5, 0], [0, 8.5, 0], [b[0], b[1] + .5, 0], .03, .03, 4, 10); for (let i = 1; i < 8; i++) { const t = i / 8, u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]; A(g, box(.03, .5, .03), sv, x, y + .25, 0); } return g; }

// a hall whose roof is a moon lying on its back, horns to the sky, on a row of arches
function moonBoat(S, v) { const g = Gp(), wh = mat(MW), sv = mat(S.metal), rf = mat(S.cloth), q = v % 2 ? 1 : -1;
  A(g, frust(8.6, 4.6, 8.4, 4.4, .36), mat(S.stone), 0, 0, 0); A(g, frust(7.0, 2.9, 6.8, 2.9, 3.0), wh, 0, .3, -.6); const X = [-3.75, -2.25, -.75, .75, 2.25, 3.75];
  for (const x of X) { A(g, c5(.11, .15, 2.4, 6), wh, x, 1.56, 1.9); A(g, c5(.2, .12, .18, 6), sv, x, 2.84, 1.9); A(g, c5(.17, .22, .16, 6), sv, x, .44, 1.9); } for (const x of [-3.75, 3.75]) A(g, c5(.11, .15, 2.4, 6), wh, x, 1.56, -1.9);
  for (let i = 0; i < 5; i++) { const mx = (X[i] + X[i + 1]) / 2; for (const x of [X[i], X[i + 1]]) bow(g, sv, [x, 2.9, 1.9], [x * .8 + mx * .2, 3.3, 1.9], [mx, 3.6, 1.9], .07, .05, 4, 5); }
  A(g, frust(8.2, 4.4, 8.9, 5.0, .34), wh, 0, 3.3, 0);
  A(g, roofGeo(9.0, 5.0, 1.9, { sag: 1.5, prow: 1.1, flare: .5, ns: 12 }), rf, 0, 3.6, 0); for (const e of [-1, 1]) { bow(g, sv, [e * 5.3, 8.1, 0], [e * 6.1, 9.6, 0], [e * 4.9, 10.9, 0], .22, .03, 5, 7); A(g, box(.02, 1.9, .02), sv, e * 5.2, 7.0, 0); orb(g, e * 5.2, 5.9, 0, .24); }
  // the moon window over the door
  A(g, c5(1.3, 1.3, 1.5, 12), mat(shade(S.cloth, .8)), 0, 4.9, 1.0, UP); A(g, c5(1.08, 1.08, .1, 14), mat(MOONLIGHT, 1), 0, 4.9, 1.76, UP); A(g, tor(1.14, .1), sv, 0, 4.9, 1.8); A(g, crescent(.8, .3), mat(S.cloth), -.1, 4.9, 1.84, 0, 0, UP);
  parch(g, sv, 0, .3, .92, 1.4, 2.6, .1); leaf(g, rf, 0, .4, .88, 1.0, 2.1); for (const x of [-2.6, -1.5, 1.5, 2.6]) lit(g, S, x, 1.2, .87, .4, 1.4); for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) lit(g, S, x, 1.2, -2.07, .4, 1.4, PI); A(g, box(6.9, .1, .1), sv, 0, 2.9, -2.08);
  A(g, c5(1.3, 1.3, 1.5, 12), mat(shade(S.cloth, .8)), 0, 4.9, -1.0, UP); A(g, c5(1.08, 1.08, .1, 14), mat(MOONLIGHT, 1), 0, 4.9, -1.76, UP); A(g, tor(1.14, .1), sv, 0, 4.9, -1.8); return g; }

// what each land lives in, by size. homesfar.js adds the other lands
export const HOMES = {
  void: { small: [voidPod, voidTent], mid: [voidFang, voidClaw], big: [voidHall, voidSpire] },
  moon: { small: [moonPavilion, moonTent], mid: [moonTower, moonDome], big: [moonHall, moonBoat] },
};
export const hasHome = (S, size = 'mid') => !!(HOMES[S.id] && (HOMES[S.id][size] || (size !== 'giant' && HOMES[S.id].mid)));
export function home(S, size = 'mid', v = 0) { const L = HOMES[S.id]; if (!L) return null; const list = L[size] || L.mid; if (!list) return null; return list[v % list.length](S, Math.floor(v / list.length)); }
export const NAMES = { void: 'the Wound', moon: 'the moon lands' };
export const sampleHomes = s => { for (const size in HOMES[s]) HOMES[s][size].forEach((f, i) => { SCENE_SAMPLES['Home ' + s + ' ' + size + ' ' + (i + 1) + ' (' + (NAMES[s] || s) + ')'] = () => home(STYLES[s], size, i); }); };
sampleHomes('void'); sampleHomes('moon');
export { parch, leaf, drop, orb, MOONLIGHT };
