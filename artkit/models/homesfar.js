// Homes of the other far lands (see homes.js for the sizes and for the Wound and the moon lands). Every land lives in
// something of its own: the Deep in caps and stalagmites, the sky islands on floating rock and under balloons, the lamp
// lands in lanterns and candles, the Dusk Hollows in shells, the Ember Isles in cones and urns, the Night Market in wagons,
// jars and stacked tents, the Giants' Steppe under horns, the Observatory under brass. The door faces +z.
import { THREE, A, J, mat, shade, box, tor, lathe, octa, dod, PI, UP, ring, Gp, BONE, GOLD, STYLES, motif } from './propkit.js';
import { ico, c5, cn, gable, wedge, frust, roofGeo, strut, tube, bow, house, SCENE_SAMPLES } from './scenery.js';
import { HOMES, NAMES, sampleHomes, parch, leaf, drop } from './homes.js';

const hemi = (r = 1, n = 9, m = 5) => new THREE.SphereGeometry(r, n, m, 0, PI * 2, 0, UP), ball = (r, n = 8, m = 6) => new THREE.SphereGeometry(r, n, m);
const G1 = (c) => mat(c, 1);
const gw = (g, c, x, y, z, w, h, ry = 0) => leaf(g, G1(c), x, y, z, w, h, ry);                                   // a lit pointed window
const rw = (g, c, fr, x, y, z, r, ry = 0) => { const P = J(g, x, y, z, 0, ry, 0); A(P, c5(r, r, .1, 10), G1(c), 0, 0, 0, UP); A(P, tor(r, r * .2), mat(fr), 0, 0, .05); return P; };   // a lit round window
const rdoor = (g, col, fr, x, y, z, r, ry = 0) => { const P = J(g, x, y, z, 0, ry, 0); A(P, c5(r, r, .14, 12), mat(col), 0, r, 0, UP); A(P, tor(r, r * .13), mat(fr), 0, r, .06); A(P, ico(r * .1), mat(GOLD), r * .4, r, .13); A(P, c5(r * .9, r, .14, 8), mat(fr), 0, .05, .4, 0, 0, 0, 1, 1, .5); return P; };
const round = (g, a) => J(g, 0, 0, 0, 0, a, 0);          // a frame turned a round a tower: put things at (0, y, radius)
const ladder = (g, m, x0, z0, x1, y1, z1, w = .5) => { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, px = -dz / L * w / 2, pz = dx / L * w / 2, n = Math.max(2, Math.round(y1 / .44)); for (const e of [-1, 1]) strut(g, m, x0 + e * px, 0, z0 + e * pz, x1 + e * px, y1, z1 + e * pz, .07); for (let i = 1; i < n; i++) { const t = i / n; strut(g, m, x0 + dx * t - px, y1 * t, z0 + dz * t - pz, x0 + dx * t + px, y1 * t, z0 + dz * t + pz, .05); } };
const lights = (g, c, a, m, b, n = 6, r = .1) => { bow(g, mat('#2a2420'), a, m, b, .015, .015, 3, 8); for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t; A(g, ico(r), G1(c), u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1] - r, u * u * a[2] + 2 * u * t * m[2] + t * t * b[2]); } };   // a string of lamps
const ribs = (g, m, prof, n, y0 = 0, r = .06, a0 = 0, x = 0, z = 0) => ring(n, a => A(g, tube(prof.map(([pr, py]) => [x + Math.cos(a) * (pr + .03), y0 + py, z + Math.sin(a) * (pr + .03)]), r, 4), m), a0);

// ================= the Deep: caps, stalagmites, a split stone full of light
function deepCap(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, stalk = mat('#cfc6b4'), fr = '#6a5a7a';
  A(g, lathe([[2.0, 0], [1.7, .5], [1.35, 2.0], [1.3, 3.4], [1.7, 4.2], [.6, 4.6]], 9), stalk); A(g, cn(3.4, 1.0, 10), mat('#e8dcc8'), q * .2, 3.9, 0, PI); A(g, hemi(1, 10), mat(S.cloth), q * .2, 4.3, 0, 0, 0, 0, 3.7, 2.6, 3.5);
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = .3 + (i % 3) * .22; A(g, ico(.34 - (i % 3) * .06), G1(S.glow), q * .2 + Math.cos(a) * r * 3.7, 4.3 + 2.6 * Math.sqrt(1 - r * r) - .06, Math.sin(a) * r * 3.5, 0, 0, 0, 1, .4, 1); }
  rdoor(g, S.wood, fr, 0, .2, 1.62, .78); rw(g, S.glow, fr, 0, 3.2, 1.34, .3); for (const e of [-1, 1]) { const R = round(g, e * 1.0); rw(R, S.glow, fr, 0, 2.2, 1.38, .34); }
  for (let i = 0; i < 6; i++) { const a = UP - q * (.8 + i * .5), r = 1.75 - i * .05; A(g, c5(.56, .4, .12, 6), mat(i % 2 ? '#b89a7a' : '#a0846a'), Math.cos(a) * r, .5 + i * .46, Math.sin(a) * r, 0, -a, 0, 1, 1, .7); }
  [[-q * 2.7, 1.1, 1.4, .8], [q * 2.9, .7, 1.0, 1.3], [-q * 2.2, .5, .7, -1.7]].forEach(([x, z, h, r2], i) => { A(g, c5(.12, .18, h, 6), stalk, x, h / 2, z); A(g, hemi(1, 7, 4), mat(i % 2 ? S.accent : S.cloth), x, h, z, 0, 0, 0, .6, .4, .6); A(g, ico(.1), G1(S.glow), x + .2, h + .3, z + .1); });
  bow(g, stalk, [q * .2 + q * 1.6, 6.0, -.4], [q * 2.6, 7.6, -.4], [q * 3.0, 7.3, -.2], .12, .05, 5, 5); A(g, ico(.26), G1(S.glow), q * 3.05, 7.0, -.2); return g; }
function deepSpire(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, st = mat(shade(S.stone, 1.35)), dk = mat(shade(S.stone2, 1.4)), P = [[0, 0, 0], [q * .2, 2.5, 0], [-q * .2, 5, .1], [q * .3, 7.5, 0], [q * .5, 9.8, 0]], R = [2.4, 1.9, 1.4, .8, .05], rad = y => 2.4 - y * .22;
  A(g, tube(P, R, 7, .25), st); A(g, tube([[-q * 2.6, 0, -.3], [-q * 2.7, 2.2, -.3], [-q * 2.5, 4.8, -.2]], [1.2, .8, .05], 6, .3), dk); A(g, tube([[q * 2.3, 0, -1.0], [q * 2.5, 1.6, -1.0], [q * 2.3, 3.2, -.9]], [.9, .6, .05], 5, .3), dk);
  parch(g, dk, 0, 0, 2.3, 1.4, 2.5, .16); leaf(g, G1(S.glow), 0, .1, 2.2, .9, 2.0); A(g, box(.08, 1.8, .12), dk, 0, 1.0, 2.26); [2.9, 4.5, 6.1].forEach((y, i) => { gw(g, S.glow, (i % 2 ? .3 : -.3), y, rad(y) * .93, .36, .9); const Rr = round(g, (i % 2 ? -1 : 1) * 1.3); gw(Rr, S.glow, 0, y + .4, rad(y + .4) * .93, .3, .7); });
  A(g, c5(1.75, 1.5, .14, 7), dk, -q * .1, 5.0, .05); ring(7, a => A(g, c5(.03, .03, .5, 4), dk, -q * .1 + Math.cos(a) * 1.65, 5.3, .05 + Math.sin(a) * 1.65));
  strut(g, mat(S.wood), -q * 1.3, 4.1, .1, -q * 2.3, 3.7, -.2, .12); for (const e of [-1, 1]) strut(g, mat(S.wood2), -q * 1.3, 4.6, .1 + e * .24, -q * 2.3, 4.2, -.2 + e * .24, .03);
  [[q * 1.9, .5, 1.6], [-q * 1.5, .4, 2.0], [q * 1.2, 7.9, .3], [-q * 3.4, .4, .8]].forEach(([x, y, z], i) => { for (let k = 0; k < 3; k++) A(g, octa(.26 - k * .05), G1(k % 2 ? S.accent : S.glow), x + k * .2 - .2, y + k * .1, z, 0, k, (k - 1) * .5, .6, 1.9, .6); }); return g; }
function deepGeode(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, st = mat(shade(S.stone, 1.35)), dk = mat(shade(S.stone2, 1.4));
  A(g, dod(2.5), st, -1.45, 1.7, 0, .3, .2, .1, .82, 1.0, 1.0); A(g, dod(2.5), dk, 1.45, 1.6, 0, -.2, .6, -.1, .82, .95, 1.0); A(g, ico(1.9), G1(S.glow), 0, 1.7, -.1, 0, 0, 0, .46, 1.05, .98);
  for (let i = 0; i < 9; i++) { const t = -.5 + i * .46, c = Math.cos(t), sn = Math.sin(t); A(g, octa(.3 + (i % 3) * .1), G1(i % 2 ? S.accent : S.glow), (i % 2 ? .22 : -.22), 1.7 + 2.15 * sn, 2.1 * c, t - UP + (i % 2 ? .3 : -.3), 0, (i % 2 ? -.3 : .3), .55, 2.0, .55); }
  parch(g, dk, 0, 0, 2.2, 1.2, 2.3, .15); leaf(g, mat(S.wood), 0, .1, 2.1, .8, 1.9); A(g, ico(.06), mat(GOLD), .22, 1.0, 2.2); rw(g, S.glow, S.stone2, -1.7, 2.3, 2.02, .36, -.3); rw(g, S.glow, S.stone2, 1.8, 1.5, 1.9, .28, .4);
  for (const e of [-1, 1]) { A(g, c5(.05, .07, 1.5, 5), dk, e * 1.3, .75, 2.9); A(g, octa(.16), G1(S.glow), e * 1.3, 1.7, 2.9, 0, 0, 0, .8, 1.5, .8); } A(g, dod(.7), dk, q * 3.0, .3, 1.2, 1, 2, 0); A(g, dod(.5), st, -q * 2.8, .2, -1.6, 2, 1, 0); return g; }

// ================= the sky islands: balloons, a cottage on a rock that will not come down, the sun on a tower
const SW = '#f4f4fa';
const sun = (g, S, x, y, z, r, ry = 0) => { const P = J(g, x, y, z, 0, ry, 0); A(P, c5(r, r, .12, 12), mat(S.metal), 0, 0, 0, UP); A(P, c5(r * .66, r * .66, .16, 12), G1(S.glow), 0, 0, 0, UP); ring(12, (a, i) => A(P, cn(r * .14, r * (i % 2 ? .5 : .8), 4), mat(S.metal), Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, 0, 0, 0, a - UP)); return P; };
function skyBalloon(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, bl = [[.5, 0], [1.3, .7], [1.9, 1.8], [1.95, 2.6], [1.5, 3.5], [.6, 4.0], [.05, 4.1]];
  A(g, lathe([[.9, 0], [1.25, .4], [1.3, 1.5], [1.05, 1.9]], 8), mat(S.wood)); for (let i = 0; i < 3; i++) A(g, tor(1.27, .05), mat(S.wood2), 0, .5 + i * .45, 0, UP); leaf(g, mat(S.cloth), 0, .1, 1.3, .6, 1.4); rw(g, S.glow, S.metal, 0, 1.2, 1.3, .2, 1.1);
  A(g, lathe(bl, 8), mat(S.cloth), 0, 3.5, 0); A(g, lathe(bl, 4), mat(SW), 0, 3.5, 0, 0, PI / 8, 0, .99, 1, .99); A(g, tor(.56, .06), mat(S.metal), 0, 3.56, 0, UP); A(g, ico(.24), G1(S.glow), 0, 3.0, 0); A(g, cn(.12, .5, 5), mat(S.metal), 0, 7.8, 0); A(g, box(.5, .2, .02), mat(S.accent), .3, 8.0, 0);
  ring(4, a => strut(g, mat('#a89a78'), Math.cos(a) * 1.05, 1.9, Math.sin(a) * 1.05, Math.cos(a) * .56, 3.56, Math.sin(a) * .56, .03), PI / 4);
  for (const e of [-1, 1]) { strut(g, mat('#a89a78'), e * 1.2, 1.6, -.3, e * 2.1, 0, -.9, .03); A(g, c5(.05, .07, .4, 4), mat(S.wood2), e * 2.1, .2, -.9); A(g, ico(.2), mat('#b8a070'), e * 1.3, 1.5, .5 * q, 0, 0, 0, 1, 1.3, 1); } return g; }
function skyNest(S, v) { const g = Gp(), q = v % 2 ? 1 : -1; bow(g, mat(S.wood), [0, 0, 0], [q * .5, 2.4, 0], [0, 4.4, 0], .22, .16, 6, 6); for (let i = 0; i < 3; i++) { const a = i * 2.1; strut(g, mat(S.wood2), Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2, q * .2, 1.6, 0, .1); }
  A(g, lathe([[.3, 0], [1.3, .3], [1.7, .9], [1.6, 1.1]], 8), mat(S.wood2), 0, 4.3, 0); A(g, c5(1.0, 1.05, 1.2, 8), mat(SW), 0, 5.6, 0); A(g, hemi(1, 8), mat(S.cloth), 0, 6.2, 0, 0, 0, 0, 1.25, 1.1, 1.25); A(g, cn(.08, .5, 5), mat(S.metal), 0, 7.5, 0); sun(g, S, 0, 8.1, 0, .34, .4);
  leaf(g, mat(S.wood), 0, 5.0, 1.04, .5, 1.0); const R = round(g, q * 1.2); rw(R, S.glow, S.metal, 0, 5.7, 1.04, .22); ladder(g, mat(S.wood2), 0, 2.2, 0, 4.9, 1.6, .5);
  for (const e of [-1, 1]) A(g, gable(1.8, .9, .04), mat(SW), e * 2.3, 5.2, -.3, 0, 0, e * -1.2); return g; }
function skyRock(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, rk = mat(S.stone2), fr = S.metal;
  A(g, cn(2.7, 3.0, 7), rk, 0, 3.1, 0, PI); A(g, cn(1.5, 1.8, 6), mat(shade(S.stone2, .86)), -q * .9, 2.2, .5, PI, 1, 0); A(g, c5(2.8, 2.7, .34, 7), mat(S.leaf), 0, 4.74, 0); for (let i = 0; i < 4; i++) A(g, dod(.24 + (i % 2) * .14), rk, Math.cos(i * 1.9) * 2.4, 1.2 + i * .5, Math.sin(i * 1.9) * 2.0, i, i, 0);
  A(g, c5(1.45, 1.6, 1.7, 8), mat(SW), -q * .3, 5.75, -.2); A(g, hemi(1, 9), mat(S.cloth), -q * .3, 6.6, -.2, 0, 0, 0, 1.8, 1.5, 1.8); A(g, tor(1.62, .07), mat(fr), -q * .3, 6.62, -.2, UP); A(g, cn(.1, .7, 5), mat(fr), -q * .3, 8.4, -.2); sun(g, S, -q * .3, 9.2, -.2, .4, q * .4);
  leaf(g, mat(S.wood), -q * .3, 4.92, 1.34, .6, 1.3); for (const e of [-1, 1]) { const R = J(g, -q * .3, 0, -.2, 0, e * 1.0, 0); rw(R, S.glow, fr, 0, 5.9, 1.52, .26); }
  A(g, c5(.1, .14, 1.2, 5), mat(S.wood), q * 1.7, 5.5, -.6); A(g, ico(.7), mat(shade(S.leaf, 1.15)), q * 1.7, 6.5, -.6, 1, 2, 0, 1, .8, 1);
  // what holds it: a chain to a stone. The way up: a rope ladder. And water off the edge
  for (let i = 0; i < 7; i++) A(g, tor(.2, .05), mat(shade(S.metal, .7)), q * (1.5 + i * .13), 2.6 - i * .4, 1.1 + i * .06, i % 2 ? 0 : UP, i % 2 ? UP : 0, 0); A(g, dod(.5), rk, q * 2.4, .2, 1.5, 1, 1, 0);
  ladder(g, mat('#a89a78'), -q * .3, 2.9, -q * .3, 4.8, 2.5, .5); A(g, box(.5, 3.6, .05), G1('#bfe8ff'), -q * 2.0, 3.0, 1.5, .06); A(g, c5(.6, .7, .06, 8), G1('#bfe8ff'), -q * 2.0, .04, 1.7); return g; }
function skySun(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, wh = mat(SW), gd = mat(S.metal);
  A(g, lathe([[1.9, 0], [1.6, .6], [1.35, 3.5], [1.3, 5.2], [1.75, 5.8], [1.75, 6.1]], 8), wh); A(g, c5(2.05, 2.2, .3, 8), mat(S.stone2), 0, .15, 0); A(g, tor(1.4, .07), gd, 0, 3.0, 0, UP); A(g, drop(1.95, 1.7), mat(S.cloth), 0, 6.1, 0); A(g, c5(.05, .08, 1.0, 5), gd, 0, 8.1, 0); sun(g, S, 0, 9.8, 0, 1.0, q * .3);
  parch(g, gd, 0, 0, 1.72, 1.2, 2.4, .1); leaf(g, mat(S.cloth), 0, .2, 1.62, .8, 1.9); for (const a of [-1.1, 0, 1.1]) { const R = round(g, a); gw(R, S.glow, 0, 3.4, 1.34, .4, 1.3); } ring(8, a => { const R = round(g, a); A(R, box(.3, .3, .1), G1(S.glow), 0, 5.6, 1.6); }, .39);
  // wings
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) bow(g, i % 2 ? wh : mat('#dfe4f4'), [e * 1.3, 3.4 - i * .1, -.5], [e * (2.6 + i * .3), 4.2 - i * .5, -.9], [e * (3.5 - i * .1), 7.2 - i * 1.2, -.7], .26, .03, 4, 6, 0); return g; }
function skyHall(S, v) { const g = Gp(), wh = mat(SW), gd = mat(S.metal), bl = mat(S.cloth);
  A(g, frust(7.6, 3.6, 7.2, 3.3, 2.9), wh, 0, .3, -.3); A(g, frust(8.6, 4.6, 8.4, 4.4, .34), mat(S.stone2), 0, 0, 0); const X = [-3.7, -2.2, -.8, .8, 2.2, 3.7]; for (const x of X) { A(g, c5(.13, .17, 2.6, 6), wh, x, 1.6, 1.9); A(g, c5(.2, .13, .16, 6), gd, x, 2.96, 1.9); }
  A(g, frust(8.2, 4.4, 8.6, 4.8, .26), wh, 0, 3.04, 0);
  for (const e of [-1, 1]) { A(g, wedge(5.0, 2.6, 4.5), bl, e * 2.2, 3.3, 0, 0, -e * UP, 0); for (let i = 0; i < 5; i++) bow(g, i % 2 ? wh : gd, [e * 4.3, 5.7, -2.0 + i * 1.0], [e * 5.2, 6.3, -2.0 + i * 1.0], [e * 5.5, 7.6 - Math.abs(i - 2) * .4, -2.0 + i * 1.0], .22, .03, 4, 5); A(g, box(4.5, .1, .1), gd, e * 2.2, 4.66, 2.5, 0, 0, e * -.52); }
  A(g, c5(.07, .1, 3.4, 5), gd, 0, 5.0, 0); sun(g, S, 0, 7.3, 0, 1.1); parch(g, gd, 0, .3, 1.42, 1.4, 2.5, .1); leaf(g, bl, 0, .4, 1.36, 1.0, 2.0); for (const x of [-2.8, -1.6, 1.6, 2.8]) { gw(g, S.glow, x, 1.1, 1.36, .4, 1.4); gw(g, S.glow, x, 1.1, -1.98, .4, 1.4, PI); } return g; }

// ================= the lamp lands: a people who live inside their lights
const WAX = '#efe4c4';
function lampLantern(S, v) { const g = Gp(), br = mat(S.metal), ir = mat(S.wood2);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { bow(g, br, [a * 1.5, 0, b * 1.5], [a * 1.5, .9, b * 1.5], [a * .95, 1.1, b * .95], .1, .1, 4, 4); strut(g, br, a * 1.0, 1.1, b * 1.0, a * 1.2, 3.7, b * 1.2, .12); }
  A(g, frust(2.2, 2.2, 2.1, 2.1, .16), ir, 0, 1.0, 0); A(g, frust(1.9, 1.9, 2.3, 2.3, 2.5), G1(S.glow), 0, 1.16, 0); A(g, frust(2.6, 2.6, 2.5, 2.5, .14), ir, 0, 3.66, 0);
  ring(4, a => { const R = round(g, a); A(R, box(.06, 2.5, .06), br, 0, 2.4, 1.06, -.08); A(R, box(2.1, .06, .06), br, 0, 2.4, 1.07); });
  A(g, cn(1.9, 1.2, 4), ir, 0, 4.4, 0, 0, PI / 4, 0); A(g, c5(.3, .5, .4, 6), br, 0, 5.1, 0); A(g, tor(.44, .07), br, 0, 5.7, 0); leaf(g, ir, 0, 1.16, 1.0, .8, 1.9); A(g, ico(.06), br, .2, 2.0, 1.08); ladder(g, ir, 0, 2.0, 0, 1.1, 1.2, .6); return g; }
function lampCandle(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, wx = mat(WAX), wx2 = mat(shade(WAX, .86)), fl = [[.02, 0], [.4, .3], [.5, .8], [.3, 1.4], [.03, 2.1]];
  A(g, c5(1.9, 2.1, .2, 9), wx2, 0, .1, 0); A(g, lathe([[1.5, 0], [1.35, .3], [1.3, 3.0], [1.45, 3.3], [1.0, 3.5], [.3, 3.6]], 9), wx); for (let i = 0; i < 7; i++) { const a = i * .9 + .3, c = Math.cos(a), sn = Math.sin(a), l = .7 + (i % 3) * .6; bow(g, wx2, [c * 1.4, 3.3, sn * 1.4], [c * 1.5, 3.3 - l * .5, sn * 1.5], [c * 1.36, 3.3 - l, sn * 1.36], .16, .1, 5, 4); A(g, ico(.14), wx2, c * 1.38, 3.24 - l, sn * 1.38); }
  A(g, c5(.05, .05, .5, 4), mat('#1a1410'), 0, 3.8, 0); A(g, lathe(fl, 7), G1('#ff9a3a'), 0, 3.9, 0); A(g, lathe(fl, 6), G1(S.glow), 0, 3.95, 0, 0, 0, 0, .6, .7, .6);
  leaf(g, mat(S.wood), 0, .2, 1.36, .7, 1.6); rw(g, S.glow, S.wood2, q * .7, 2.4, 1.2, .24, q * .5); const R = round(g, -q * 1.2); rw(R, S.glow, S.wood2, 0, 1.6, 1.32, .26);
  A(g, c5(.5, .56, 1.3, 7), wx, -q * 2.0, .65, .8); A(g, lathe(fl, 6), G1('#ff9a3a'), -q * 2.0, 1.4, .8, 0, 0, 0, .4, .4, .4); return g; }
function lampHang(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, br = mat(S.metal), ir = mat(shade(S.wood2, 1.5)), lx = q * .4, prof = [[.7, 0], [1.6, .5], [1.75, 2.4], [1.2, 3.0], [.5, 3.3]];
  bow(g, ir, [-q * 2.3, 0, -.5], [-q * 2.9, 9.4, -.5], [lx, 7.9, 0], .42, .14, 6, 10); A(g, tor(.4, .1), ir, lx - q * .1, 7.5, 0); A(g, c5(.6, .8, .4, 6), ir, -q * 2.3, .2, -.5); A(g, box(.06, .9, .06), ir, lx, 7.0, 0);
  A(g, lathe(prof, 6), G1(S.glow), lx, 3.0, 0); ribs(g, br, prof, 6, 3.0, .07, 0, lx, 0); A(g, tor(1.76, .07), br, lx, 5.4, 0, UP); A(g, cn(.7, .8, 6), br, lx, 2.7, 0, PI); A(g, cn(1.5, 1.0, 6), ir, lx, 6.7, 0); A(g, c5(.2, .3, .3, 6), br, lx, 6.4, 0);
  A(g, c5(.9, .8, .1, 6), br, lx, 3.5, 1.5, 0, 0, 0, 1, 1, .6); leaf(g, ir, lx, 3.56, 1.6, .6, 1.4); ladder(g, ir, lx + q * .1, 2.9, lx, 3.5, 1.9, .5); for (let i = 0; i < 5; i++) A(g, octa(.07), G1(S.glow), lx + Math.cos(i * 2) * 2.4, 3.6 + i * .6, Math.sin(i * 2) * 2.0); return g; }
function lampTower(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, st = mat(shade(S.stone, 1.3)), br = mat(S.metal);
  A(g, lathe([[2.2, 0], [1.9, .6], [1.7, 4.0], [2.0, 4.5]], 8), st); A(g, c5(2.35, 2.5, .3, 8), mat(S.stone2), 0, .15, 0); A(g, c5(2.35, 2.1, .16, 8), br, 0, 4.56, 0); ring(8, a => A(g, c5(.03, .03, .5, 4), br, Math.cos(a) * 2.25, 4.9, Math.sin(a) * 2.25)); A(g, tor(2.25, .04), br, 0, 5.16, 0, UP);
  A(g, c5(1.7, 1.7, 1.8, 8), G1(S.glow), 0, 5.54, 0); ring(8, a => A(g, box(.08, 1.8, .08), br, Math.cos(a) * 1.72, 5.54, Math.sin(a) * 1.72), PI / 8); A(g, hemi(1, 8), br, 0, 6.44, 0, 0, 0, 0, 2.0, 1.4, 2.0); A(g, c5(.2, .34, .5, 6), mat(S.wood2), 0, 7.9, 0); A(g, ico(.2), br, 0, 8.3, 0);
  parch(g, br, 0, 0, 2.02, 1.2, 2.4, .1); leaf(g, mat(S.wood), 0, .2, 1.94, .8, 1.9); for (const a of [-1.2, 1.2]) { const R = round(g, a); gw(R, S.glow, 0, 2.2, 1.8, .26, .9); } gw(g, S.glow, 0, 3.0, 1.76, .26, .8);
  for (let i = 0; i < 9; i++) { const a = UP + q * (.6 + i * .34), c = Math.cos(a), sn = Math.sin(a); A(g, box(.9, .1, .5), mat(i % 2 ? S.stone : S.stone2), c * 2.4, .4 + i * .46, sn * 2.4, 0, UP - a, 0); } return g; }
function lampHall(S, v) { const g = Gp(), st = mat(shade(S.stone, 1.3)), br = mat(S.metal), ir = mat(shade(S.wood2, 1.4));
  A(g, frust(8.2, 4.2, 7.8, 3.8, 2.7), st, 0, 0, 0); A(g, frust(8.5, 4.5, 8.3, 4.3, .36), mat(S.stone2), 0, 0, 0); A(g, roofGeo(8.2, 4.2, 1.9, { round: 1, ns: 6 }), ir, 0, 2.66, 0); for (let i = 0; i < 6; i++) A(g, tor(2.1, .07, PI), br, -3.9 + i * 1.56, 2.66, 0, 0, UP, 0, 1, .93, 1);
  [[-2.6, .8], [0, 1.15], [2.6, .8]].forEach(([x, r]) => { A(g, c5(r, r * 1.1, r * 1.5, 6), G1(S.glow), x, 4.4 + r * .75, 0); ring(6, a => A(g, box(.07, r * 1.5, .07), br, x + Math.cos(a) * r * 1.04, 4.4 + r * .75, Math.sin(a) * r * 1.04)); A(g, cn(r * 1.4, r * .9, 6), ir, x, 4.4 + r * 1.95, 0); A(g, tor(r * .26, .05), br, x, 4.4 + r * 2.6, 0); });
  parch(g, br, 0, 0, 2.14, 1.5, 2.6, .12); leaf(g, mat(S.wood), 0, .2, 2.0, 1.1, 2.0); A(g, c5(.4, .4, .1, 8), G1(S.glow), 0, 2.36, 2.0, UP); for (const x of [-3.0, -1.7, 1.7, 3.0]) { rw(g, S.glow, S.metal, x, 1.5, 2.0, .36); rw(g, S.glow, S.metal, x, 1.5, -2.0, .36, PI); }
  for (const e of [-1, 1]) { A(g, c5(.06, .08, 3.0, 5), ir, e * 4.3, 1.5, 2.6); lights(g, S.glow, [e * 4.3, 3.0, 2.6], [e * 2.4, 2.2, 2.6], [e * .9, 3.0, 2.2], 6, .11); A(g, c5(.4, .45, 1.0, 7), mat(WAX), e * 3.6, 4.9, -.6); A(g, cn(.16, .5, 5), G1('#ff9a3a'), e * 3.6, 5.7, -.6); } return g; }

// ================= the Dusk Hollows: shells, a pearl in its clam, a hall like a turtle's back
const PEARL = '#ece2dc';
function duskShell(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, P = [], R = [], Pe = [], n = 22, cy = 3.25; let last = null;
  for (let i = 0; i <= n; i++) { const th = i / n * 7.4, ph = -UP - .45 + (7.4 - th), rho = .15 + .31 * th, r = .25 + .18 * th, p = [q * Math.cos(ph) * rho, cy + Math.sin(ph) * rho, 0]; P.push(p); R.push(r); Pe.push([q * Math.cos(ph) * (rho + r * .86), cy + Math.sin(ph) * (rho + r * .86), 0]); last = [p, r]; }
  A(g, tube(P, R, 7, 0, .8), mat(PEARL)); A(g, tube(Pe, R.map(r => r * .22), 4, 0, 1), mat(S.cloth)); const [lp, lr] = last; A(g, c5(lr * 1.04, lr * 1.04, .2, 10), mat(S.cloth), lp[0] + q * .3, lp[1], 0, 0, 0, UP - q * .0, 1, 1, .8);
  rdoor(g, S.cloth, S.metal, lp[0] - q * .4, lp[1] - lr * .9, lr * .78, .8); [.62, .74, .86].forEach((t, i) => { const k = Math.round(t * n); rw(g, S.glow, S.metal, P[k][0], P[k][1], R[k] * .78, .22 + i * .04); rw(g, S.glow, S.metal, P[k][0], P[k][1], -R[k] * .78, .2, PI); });
  A(g, hemi(1, 8, 4), mat('#c8b890'), 0, 0, 0, 0, 0, 0, 3.0, .4, 2.3); bow(g, mat('#e07a6a'), [-q * 1.0, 5.6, 0], [-q * 1.3, 6.6, .1], [-q * .9, 7.3, 0], .12, .05, 5, 4); bow(g, mat('#e07a6a'), [-q * 1.15, 6.3, 0], [-q * 1.7, 6.6, 0], [-q * 1.8, 7.2, 0], .08, .04, 4, 3); A(g, ico(.12), G1(S.glow), -q * .9, 7.4, 0); A(g, ico(.1), G1(S.glow), -q * 1.8, 7.3, 0);
  for (let i = 0; i < 5; i++) A(g, cn(.12, .34, 5), mat(i % 2 ? S.accent : '#e07a6a'), q * 2.4 - i * .3 * q, .3, 1.6 + (i % 2) * .3, 1.2, i, 0); return g; }
function duskClam(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, sh = mat(PEARL), sh2 = mat(shade(S.cloth, 1.3));
  A(g, hemi(1, 10), sh2, 0, 1.1, 0, PI, 0, 0, 2.9, 1.0, 2.4); A(g, tor(1, .1), mat(S.metal), 0, 1.1, 0, UP, 0, 0, 2.9, 2.4, 1); const U = J(g, 0, 1.2, -2.2, -.95, 0, 0); A(U, hemi(1, 10), sh2, 0, 0, 2.3, 0, 0, 0, 2.9, 1.2, 2.4); A(U, c5(1, 1, .08, 10), sh, 0, .02, 2.3, 0, 0, 0, 2.78, 1, 2.3); A(U, c5(1, 1, .1, 10), mat(shade(PEARL, .9)), 0, -.02, 2.3, 0, 0, 0, 2.0, 1, 1.6);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; bow(U, mat(S.metal), [Math.sin(a) * .4, .3, .2], [Math.sin(a) * 2.2, 1.5, 2.3 - Math.abs(a) * .3], [Math.sin(a) * 2.8, .2, 2.3 + Math.cos(a) * 2.3], .07, .05, 4, 6); }
  A(g, ball(1.55, 10, 7), G1('#f4fff8'), 0, 2.3, .2); rdoor(g, S.cloth, S.metal, 0, 1.2, 1.66, .6); for (const e of [-1, 1]) { const R = J(g, 0, 0, .2, 0, e * .9, 0); A(R, c5(.2, .2, .1, 8), mat(S.cloth), 0, 2.7, 1.5, UP); }
  for (let i = 0; i < 4; i++) A(g, c5(.4, .46, .1, 6), sh, (i % 2 ? .2 : -.2), .06 + i * .28, 3.4 - i * .44); for (const e of [-1, 1]) for (let k = 0; k < 2; k++) { const x = e * (3.1 + k * .3), z = -.6 + k * 1.3; bow(g, mat(S.leaf), [x, 0, z], [x + e * .5, 1.6, z + .2], [x - e * .2, 3.0 + k * .5, z], .1, .04, 4, 6); A(g, ico(.1), G1(S.glow), x - e * .2, 3.1 + k * .5, z); } return g; }
function duskUrchin(S, v) { const g = Gp(), bd = mat(shade(S.cloth, 1.2));
  A(g, ball(1.5, 9, 6), bd, 0, 1.4, 0, 0, 0, 0, 1, .86, 1); A(g, c5(1.3, 1.5, .2, 9), mat(PEARL), 0, .1, 0);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, el = .1 + ((i * .37) % 1.25), c = Math.cos(el), x = Math.cos(a) * c, z = Math.sin(a) * c, y = Math.sin(el); if (z > .55 && y < .5) continue; strut(g, mat(i % 2 ? S.stone : S.stone2), x * 1.4, 1.4 + y * 1.2, z * 1.4, x * 2.7, 1.4 + y * 2.5, z * 2.7, .07); if (i % 3 === 0) A(g, ico(.09), G1(S.glow), x * 2.75, 1.4 + y * 2.55, z * 2.75); }
  A(g, c5(.6, .6, .12, 10), G1(S.glow), 0, 1.0, 1.42, UP); A(g, tor(.6, .1), mat(PEARL), 0, 1.0, 1.46); A(g, box(.5, 1.0, .1), mat(S.cloth), 0, .7, 1.5); return g; }
function duskHall(S, v) { const g = Gp(), sh = mat(PEARL), tl = mat(shade(S.cloth, 1.25)), top = (x, z) => .9 + 3.5 * Math.sqrt(Math.max(.02, 1 - (x / 4.3) ** 2 - (z / 2.45) ** 2));
  A(g, c5(1, 1.04, 1.0, 12), sh, 0, .5, 0, 0, 0, 0, 4.25, 1, 2.35); A(g, hemi(1, 12, 6), tl, 0, .9, 0, 0, 0, 0, 4.3, 3.5, 2.45); A(g, tor(1, .07), mat(S.metal), 0, 1.0, 0, UP, 0, 0, 4.32, 2.47, 1.6);
  [[0, 0, 1.1], [-1.9, 0, .95], [1.9, 0, .95], [-1.0, 1.2, .8], [1.0, 1.2, .8], [-1.0, -1.2, .8], [1.0, -1.2, .8], [-3.2, 0, .7], [3.2, 0, .7], [0, 1.9, .6]].forEach(([x, z, r], i) => A(g, c5(r * .8, r, .16, 6), mat(i % 2 ? S.cloth : shade(S.cloth, 1.5)), x, top(x, z) + .02, z, z / 2.45 * 1.0, 0, -x / 4.3 * 1.0));
  rdoor(g, S.cloth, S.metal, 0, 0, 2.36, 1.0); for (const x of [-2.9, -1.7, 1.7, 2.9]) { const zz = 2.35 * Math.sqrt(1 - (x / 4.25) ** 2); rw(g, S.glow, S.metal, x, .6, zz + .02, .26, x * .2); rw(g, S.glow, S.metal, x, .6, -zz - .02, .26, PI - x * .2); }
  for (const e of [-1, 1]) { const x = e * 2.4, y = top(x, -.6); bow(g, mat('#e07a6a'), [x, y - .2, -.6], [x + e * .2, y + 1.4, -.6], [x - e * .3, y + 2.6, -.5], .2, .07, 5, 5); bow(g, mat('#e07a6a'), [x + e * .1, y + 1.0, -.6], [x + e * .9, y + 1.5, -.6], [x + e * 1.0, y + 2.4, -.6], .12, .05, 4, 4); A(g, ico(.14), G1(S.glow), x - e * .3, y + 2.7, -.5); A(g, ico(.11), G1(S.glow), x + e * 1.0, y + 2.5, -.6);
    A(g, gable(2.0, 1.6, .16), tl, e * 4.5, .1, 0, 0, UP, 0); A(g, ball(.3, 7, 5), G1('#f4fff8'), e * 1.6, .5, 3.0); A(g, c5(.1, .2, .4, 5), sh, e * 1.6, .1, 3.0); } return g; }

// ================= the Ember Isles: a little volcano, a great urn, a hall of basalt
const LAVA = '#ff7a2a';
function emberCone(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, rk = mat(shade(S.stone, 1.3)), dk = mat(shade(S.stone2, 1.3)), prof = [[3.0, 0], [2.4, 1.2], [1.7, 3.0], [1.2, 4.6], [.9, 5.4]];
  A(g, lathe([...prof, [.7, 5.3]], 8), rk); A(g, c5(.8, .6, .3, 8), G1('#ffb347'), 0, 5.26, 0); for (const a of [.4, 2.2, 3.5, 5.2]) A(g, tube(prof.slice().reverse().map(([r, y], i) => [Math.cos(a + i * .12) * (r + .02), y, Math.sin(a + i * .12) * (r + .02)]), [.14, .12, .1, .09, .07], 4), G1(LAVA));
  for (let i = 0; i < 3; i++) A(g, ico(.4 + i * .16), mat('#5a5050'), q * i * .4, 6.2 + i * .9, -.2 * i, i, i, 0);
  parch(g, dk, 0, 0, 2.72, 1.3, 2.3, .16); leaf(g, mat(S.cloth), 0, .1, 2.6, .9, 1.9); A(g, box(.1, 1.4, .1), G1(LAVA), 0, .9, 2.66); for (const e of [-1, 1]) { const R = round(g, e * .85); gw(R, LAVA, 0, 1.4, 2.26, .36, .9, 0); const R2 = round(g, e * 2.0); gw(R2, '#ffb347', 0, 2.6, 1.84, .3, .7); }
  ring(6, (a, i) => A(g, cn(.3 + (i % 2) * .1, 1.2 + (i % 3) * .5, 4), i % 2 ? dk : rk, Math.cos(a) * 3.0, .5, Math.sin(a) * 2.5, Math.sin(a) * .4, a, -Math.cos(a) * .4), .9); return g; }
function emberUrn(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, cl = mat('#8a4428'), dk = mat(shade(S.stone2, 1.3));
  A(g, lathe([[1.3, 0], [2.2, .8], [2.5, 2.2], [2.1, 3.6], [1.3, 4.4], [1.5, 4.9], [1.7, 5.0]], 9), cl, 0, .3, 0); for (const [y, r] of [[1.1, 2.24], [2.5, 2.52], [4.7, 1.34]]) A(g, tor(r, .09), mat(S.metal), 0, y, 0, UP); A(g, c5(1.5, 1.4, .2, 9), G1('#ffb347'), 0, 5.2, 0); A(g, cn(.9, 2.0, 6), G1(LAVA), 0, 6.2, 0); A(g, cn(.5, 1.3, 5), G1('#ffd27a'), q * .2, 6.0, .1);
  for (const e of [-1, 1]) A(g, tor(.8, .17), mat('#7a3a22'), e * 2.3, 3.9, 0, 0, 0, 0, 1, 1.1, 1); for (let i = 0; i < 3; i++) A(g, dod(.6), dk, Math.cos(i * 2.1 + .5) * 1.6, .2, Math.sin(i * 2.1 + .5) * 1.6, i, i, 0);
  rdoor(g, S.cloth, S.metal, 0, .34, 2.14, .8); for (const e of [-1, 1]) { const R = round(g, e * .9); rw(R, LAVA, S.metal, 0, 2.6, 2.5, .32); }
  [[q * .9, 3.2, 2.2], [-q * 1.1, 1.6, 2.3]].forEach(([x, y, z]) => { strut(g, G1(LAVA), x, y, z, x + .3, y + .6, z - .06, .06); strut(g, G1(LAVA), x + .3, y + .6, z - .06, x + .1, y + 1.1, z - .2, .05); }); return g; }
function emberTent(S, v) { const g = Gp(), dk = mat(shade(S.stone2, 1.4));
  A(g, c5(.25, 1.6, 2.8, 6), mat(shade(S.wood, 1.5)), 0, 1.4, 0, 0, PI / 6, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5, c = Math.cos(a), sn = Math.sin(a); strut(g, mat(S.wood2), c * 1.6, 0, sn * 1.6, -c * .5, 3.7, -sn * .5, .09); }
  A(g, hemi(1, 8, 4), mat(S.metal), 0, 4.1, 0, PI, 0, 0, .7, .4, .7); A(g, cn(.44, 1.1, 6), G1(LAVA), 0, 4.6, 0); A(g, cn(.24, .7, 5), G1('#ffd27a'), .06, 4.5, .06);
  A(g, box(.8, 1.5, .06), mat(S.cloth), 0, .75, 1.2, -.44); const m = motif(g, S, 0, 1.9, .95, 1.5); m.rotation.x = -.44; ring(7, (a, i) => A(g, dod(.2), i % 2 ? G1(LAVA) : dk, Math.cos(a) * 2.0, .1, Math.sin(a) * 2.0, i, i, 0)); return g; }
function emberHall(S, v) { const g = Gp(), dk = mat(shade(S.stone2, 1.4)), rk = mat(shade(S.stone, 1.4)), cu = mat(S.metal), H = i => 2.4 + ((i * 7) % 5) * .44;
  for (let i = 0; i < 9; i++) { const x = -4 + i * 1.0; for (const e of [-1, 1]) { if (e > 0 && Math.abs(x) < .6) continue; const h = H(i + (e > 0 ? 3 : 0)); A(g, c5(.56, .58, h, 6), (i + (e > 0 ? 1 : 0)) % 2 ? dk : rk, x, h / 2, e * 2.0, 0, i, 0); if (e > 0 && i < 8 && Math.abs(x + .5) > .6) A(g, box(.14, 1.7, .1), G1(LAVA), x + .5, 1.2, 1.86); } }
  for (const e of [-1, 1]) for (let k = 0; k < 3; k++) { const h = 2.6 + k * .5; A(g, c5(.56, .58, h, 6), k % 2 ? dk : rk, e * 4.1, h / 2, -1.0 + k * 1.0, 0, k, 0); }
  A(g, roofGeo(8.6, 4.2, 1.7, { sag: .3, prow: .4, ns: 6 }), mat('#3a2422'), 0, 3.0, 0); for (let i = 0; i < 6; i++) strut(g, G1(LAVA), -3.6 + i * 1.4, 4.74, 0, -3.0 + i * 1.4, 4.7 + (i % 2) * .1, (i % 2 ? .3 : -.3), .07);
  [-2.8, 0, 2.6].forEach((x, i) => { const h = 6.0 + (i % 2) * 1.2; A(g, c5(.6, .7, h, 6), i % 2 ? rk : dk, x, h / 2, -1.9); A(g, c5(.5, .5, .2, 6), G1('#ffb347'), x, h, -1.9); A(g, cn(.4, 1.2, 5), G1(LAVA), x, h + .7, -1.9); });
  parch(g, cu, 0, 0, 2.2, 1.9, 3.0, .16); leaf(g, G1('#ffb347'), 0, .1, 1.9, 1.3, 2.4); A(g, box(.1, 2.0, .12), dk, 0, 1.1, 1.96); A(g, box(1.3, .1, .12), dk, 0, 1.4, 1.96);
  for (const e of [-1, 1]) { bow(g, cu, [e * 4.2, 3.4, 0], [e * 5.4, 4.2, 0], [e * 5.0, 6.0, 0], .3, .04, 5, 6); A(g, c5(.7, .8, .16, 8), G1(LAVA), e * 2.6, .08, 3.0, 0, 0, 0, 1, 1, .6); A(g, tor(.76, .1), dk, e * 2.6, .1, 3.0, UP, 0, 0, 1, .6, 1); } return g; }

// ================= Corrandel by night: a booth, and a hall with a lit clock
function nightBooth(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, wl = mat(shade(S.stone, 1.1)), sl = mat(S.cloth);
  A(g, frust(1.7, 1.7, 2.1, 2.1, 3.0), wl); A(g, frust(1.9, 1.9, 1.8, 1.8, .3), mat(S.stone2)); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(g, mat(S.wood2), a * .85, 0, b * .85, a * 1.05, 3.0, b * 1.05, .14);
  A(g, roofGeo(2.9, 2.8, 2.6, { sag: .4, prow: .4, flare: .4, ns: 5 }), sl, 0, 2.96, 0); bow(g, sl, [q * .3, 5.4, 0], [q * .6, 6.4, 0], [q * 1.2, 6.5, 0], .16, .03, 4, 4);
  leaf(g, mat(S.wood), 0, .2, .9, .7, 1.7); gw(g, '#ffd27a', 0, 2.2, 1.0, .3, .6); for (const e of [-1, 1]) gw(g, S.glow, e * .95, 1.3, 0, .3, 1.0, e * UP);
  A(g, c5(.05, .07, 3.6, 5), mat(S.wood2), -q * 1.5, 1.8, 1.2); A(g, box(.34, .44, .34), G1('#ffd27a'), -q * 1.5, 3.8, 1.2); A(g, cn(.34, .3, 4), mat(S.wood2), -q * 1.5, 4.16, 1.2, 0, PI / 4, 0); return g; }
function nightClock(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, wl = mat(shade(S.stone, 1.1)), sl = mat(S.cloth), tr = mat(S.wood2), tx = -q * 3.3, bx = q * .9;
  A(g, frust(6.0, 4.0, 6.5, 4.5, 3.2), wl, bx, 0, 0); A(g, frust(6.3, 4.3, 6.1, 4.1, .4), mat(S.stone2), bx, 0, 0); for (const x of [-3.0, -1.0, 1.0, 3.0]) strut(g, tr, bx + x, .4, 2.02, bx + x * 1.08, 3.2, 2.26, .16); strut(g, tr, bx - 3.2, 3.14, 2.26, bx + 3.2, 3.14, 2.26, .16);
  A(g, roofGeo(7.2, 5.2, 3.6, { sag: .3, prow: .5, flare: .5, ns: 6 }), sl, bx, 3.16, 0); [[-1.8, 1], [.2, -1], [2.2, 1], [1.2, -1]].forEach(([x, e], i) => { const h = 2.2 + (i % 3) * .5; for (let k = 0; k < 3; k++) A(g, box(.5 - k * .05, h / 3 + .05, .5 - k * .05), mat(k % 2 ? S.stone : S.stone2), bx + x + k * .06 * e, 5.0 + h / 3 * (k + .5), e * .9, 0, k * .2, k * .05 * e); A(g, c5(.1, .14, .3, 5), mat('#8a4a32'), bx + x + .14 * e, 5.2 + h, e * .9); });
  parch(g, tr, bx - q * .4, 0, 2.3, 1.3, 2.5, .13); leaf(g, mat(S.wood), bx - q * .4, .2, 2.12, .9, 2.0); [[-2.2, 1.6, '#ffd27a'], [1.4, 1.6, S.glow], [2.4, 1.6, '#ffd27a'], [-1.2, 4.3, S.glow], [.8, 4.4, '#ffd27a']].forEach(([x, y, c]) => gw(g, c, bx + q * x, y - .5, y > 3 ? 2.0 : 2.16 + (y - .5) * .07, .4, 1.1)); for (const x of [-2, 0, 2]) gw(g, x ? S.glow : '#ffd27a', bx + x, 1.0, -2.14, .4, 1.1, PI);
  // the clock tower
  A(g, frust(2.0, 2.0, 2.3, 2.3, 8.6), wl, tx, 0, 0); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(g, tr, tx + a * 1.0, 0, b * 1.0, tx + a * 1.16, 8.6, b * 1.16, .16); A(g, frust(2.7, 2.7, 2.6, 2.6, .24), tr, tx, 8.5, 0);
  A(g, roofGeo(3.2, 3.2, 3.4, { sag: .2, prow: .2, flare: .5, ns: 4 }), sl, tx, 8.7, 0); bow(g, sl, [tx, 12.0, 0], [tx + q * .2, 13.0, 0], [tx + q * .8, 13.2, 0], .14, .02, 4, 4); A(g, cn(.1, .3, 4), mat(GOLD), tx + q * .9, 13.3, 0);
  for (const [ry, zz] of [[0, 1], [PI, -1]]) { const C = J(g, tx, 6.9, zz * 1.14, 0, ry, 0); A(C, c5(.86, .86, .12, 14), G1('#fff0c8'), 0, 0, 0, UP); A(C, tor(.86, .09), mat(S.metal), 0, 0, .05); A(C, box(.07, .62, .05), mat('#1a1410'), .0, .26, .1); A(C, box(.42, .07, .05), mat('#1a1410'), .18, 0, .1); }
  gw(g, S.glow, tx, 1.6, 1.05, .34, 1.0); gw(g, '#ffd27a', tx, 4.0, 1.1, .34, 1.0); leaf(g, mat(S.wood), tx, .2, 1.02, .7, 1.3); return g; }

// ================= the Night Market: wagons, a tower of tents, a house in a jar, the big top
const scallop = (g, c, x, y, z, r, n = 10) => ring(n, a => A(g, cn(r * .16, r * .3, 3), mat(c), x + Math.cos(a) * r, y, z + Math.sin(a) * r, PI, -a, 0));
const wheel = (g, S, x, y, z, r) => { const W = J(g, x, y, z); A(W, tor(r, r * .13), mat(S.wood2)); A(W, c5(r * .2, r * .2, .2, 6), mat(S.metal), 0, 0, 0, UP); for (let i = 0; i < 4; i++) A(W, box(.06, r * 1.9, .06), mat(S.metal), 0, 0, 0, 0, 0, i * PI / 4); };
function marketWagon(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, bd = mat(S.cloth), gd = mat(S.metal), tl = mat('#2a7a7a');
  A(g, frust(2.7, 1.4, 3.0, 1.7, 1.6), bd, 0, .9, -.1); A(g, frust(2.9, 1.6, 2.8, 1.5, .14), gd, 0, .84, -.1); A(g, roofGeo(3.4, 2.0, .8, { round: 1, ns: 5 }), tl, 0, 2.46, -.1); for (let i = 0; i < 4; i++) A(g, tor(1.0, .04, PI), gd, -1.5 + i * 1.0, 2.46, -.1, 0, UP, 0, 1, .8, 1);
  for (const e of [-1, 1]) for (const z of [-.95, .75]) wheel(g, S, e * 1.0, .56, z - .1, .56); strut(g, mat(S.wood2), -q * 1.4, .8, -.1, -q * 2.9, .3, -.1, .08);
  // the counter under its awning, and what is for sale
  A(g, box(2.2, .08, .9), mat(S.wood), 0, 1.5, 1.1); for (const e of [-1, 1]) { strut(g, mat(S.wood2), e * 1.05, 0, 1.5, e * 1.05, 1.5, 1.5, .07); strut(g, mat(S.wood2), e * 1.15, 1.5, 1.5, e * 1.2, 2.5, 1.7, .05); }
  A(g, box(2.7, .06, 1.2), gd, 0, 2.66, 1.2, .34); for (let i = 0; i < 4; i++) A(g, box(.34, .07, 1.2), bd, -1.02 + i * .68, 2.665, 1.2, .34);
  for (let i = 0; i < 5; i++) { const x = -.84 + i * .42; A(g, c5(.12, .14, .3 + (i % 2) * .1, 6), G1([S.glow, '#9affd8', '#ff9ad8', S.glow, '#9ad8ff'][i]), x, 1.72, 1.2); A(g, c5(.08, .08, .06, 6), mat(S.wood2), x, 1.92 + (i % 2) * .05, 1.2); }
  lights(g, S.glow, [-1.3, 2.9, 1.75], [0, 2.3, 1.85], [1.3, 2.9, 1.75], 6, .09); rw(g, S.glow, S.metal, q * .8, 1.9, .76, .22); A(g, c5(.07, .07, .9, 5), mat(S.wood2), -q * .9, 3.2, -.4); A(g, tor(.14, .05), mat(S.wood2), -q * .9, 3.75, -.4); return g; }
function marketStall(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, cols = ['#2a7a7a', S.cloth, '#a03a5a'];
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, c5(.05, .07, 2.7 + (b < 0 ? .5 : 0), 5), mat(S.wood2), a * 1.4, 1.35 + (b < 0 ? .25 : 0), b * .8); A(g, roofGeo(3.3, 2.2, .5, { sag: 1.2, ns: 6 }), mat(cols[v % 3]), 0, 2.6, 0, .26); A(g, box(3.0, .9, 1.0), mat(S.wood), 0, .45, .3); A(g, box(3.1, .06, 1.1), mat(S.metal), 0, .92, .3); A(g, box(3.0, .7, .04), mat(cols[(v + 1) % 3]), 0, .5, .82);
  for (let i = 0; i < 6; i++) { const x = -1.2 + i * .48; A(g, c5(.13, .15, .3 + (i % 3) * .1, 6), G1([S.glow, '#9affd8', '#ff9ad8'][i % 3]), x, 1.14 + (i % 3) * .05, .3); } lights(g, S.glow, [-1.4, 2.6, .85], [0, 2.1, .9], [1.4, 2.6, .85], 6, .1); A(g, box(1.6, 1.8, .04), mat(cols[(v + 2) % 3]), 0, 1.8, -.82); return g; }
function marketStack(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, T = [[0, 1.2, 1.6, 2.4, 2.4, S.cloth], [q * .3, 3.6, 1.0, 1.75, 2.0, '#c8a04a'], [-q * .2, 5.5, .2, 1.3, 2.2, '#2a7a7a']];
  T.forEach(([x, y, r0, r1, h, c], i) => { A(g, c5(r0, r1, h, 8), mat(c), x, y, 0); A(g, c5(r0 + .01, r1 + .01, h, 4), mat(shade(c, .72)), x, y, 0, 0, PI / 8, 0, .97, 1, .97); scallop(g, c, x, y - h / 2 + .12, 0, r1 + .08, 10); if (i < 2) A(g, c5(r0 + .5, r0 + .4, .1, 8), mat(S.wood), x, y + h / 2 + .05, 0); rw(g, S.glow, S.metal, x + (i % 2 ? .3 : -.3), y + .1, (r0 + r1) / 2 * .93, .24 - i * .03); });
  A(g, box(.9, 1.6, .06), mat('#1a1020'), 0, .8, 2.16, -.3); A(g, box(.3, 1.2, .08), G1(S.glow), 0, .8, 2.2, -.3); A(g, c5(.03, .04, 1.4, 4), mat(S.wood2), -q * .2, 7.2, 0); A(g, box(.6, .26, .02), mat('#a03a5a'), -q * .2 + .32, 7.7, 0);
  lights(g, S.glow, [-q * .2, 6.5, 0], [q * 2.0, 3.4, 1.0], [q * 3.0, .3, 1.6], 8, .1); lights(g, '#ff9ad8', [-q * .2, 6.5, 0], [-q * 2.2, 3.6, .6], [-q * 3.0, .3, 1.2], 8, .1); ladder(g, mat(S.wood2), -q * 2.4, .6, -q * 1.5, 2.4, .4, .5); return g; }
function marketJar(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, gls = mat('#3a6a68'), prof = [[1.6, 0], [2.3, .6], [2.4, 2.8], [1.9, 3.8], [1.2, 4.3], [1.3, 4.8]];
  A(g, lathe(prof, 9), G1('#f4f0b8')); A(g, lathe([[1.62, 0], [2.33, .6]], 9), gls); A(g, lathe([[1.92, 3.8], [1.22, 4.3], [1.32, 4.8]], 9), gls); ribs(g, gls, prof, 3, 0, .05, .5);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, y = .8 + (i % 5) * .6, r = y < 2.8 ? 2.4 : 2.0; A(g, ico(.1), mat(i % 3 ? '#3a6a2a' : '#6a4a1a'), Math.cos(a) * r * .99, y, Math.sin(a) * r * .99); }
  A(g, c5(1.5, 1.4, .3, 9), mat(S.wood), 0, 4.9, 0); A(g, hemi(1, 9, 4), mat('#a03a5a'), 0, 5.0, 0, 0, 0, 0, 1.6, .6, 1.6); A(g, tor(1.36, .07), mat('#a89a78'), 0, 4.72, 0, UP); scallop(g, '#a03a5a', 0, 4.9, 0, 1.6, 10);
  rdoor(g, S.wood, S.metal, 0, 0, 2.2, .8); rw(g, '#fff4c0', S.metal, q * 1.3, 2.4, 2.02, .6, q * .55); A(g, box(1.0, .7, .04), mat('#efe4c4'), -q * 1.2, 2.5, 2.06, 0, -q * .5, .06); motif(g, S, -q * 1.2, 2.5, 2.1, 1.6); return g; }
function marketBigTop(S, v) { const g = Gp(), gd = mat(S.metal), cs = [S.cloth, '#c8a04a', '#a03a5a'];
  [[0, 3.0, 2.0, 3.8, 10, 0], [-3.0, 1.8, 1.6, 2.6, 8, 1], [3.0, 1.8, 1.6, 2.6, 8, 2]].forEach(([x, r, hw, hr, n, ci]) => { A(g, c5(r, r, hw, n), mat(cs[ci]), x, hw / 2, x ? -.2 : 0); A(g, c5(r + .01, r + .01, hw, n / 2), mat('#efe4c4'), x, hw / 2, x ? -.2 : 0, 0, PI / n, 0, .955, 1, .955); A(g, cn(r + .3, hr, n), mat(cs[ci]), x, hw + hr / 2, x ? -.2 : 0); A(g, cn(r + .31, hr, n / 2), mat('#efe4c4'), x, hw + hr / 2, x ? -.2 : 0, 0, PI / n, 0, .955, 1, .955); scallop(g, cs[(ci + 1) % 3], x, hw + .06, x ? -.2 : 0, r + .3, n + 4); A(g, c5(.03, .04, 1.2, 4), gd, x, hw + hr + .5, x ? -.2 : 0); A(g, box(.6, .26, .02), mat(cs[(ci + 2) % 3]), x + .32, hw + hr + .9, x ? -.2 : 0); });
  A(g, gable(1.8, 2.6, .1), mat('#1a1020'), 0, 0, 2.86); A(g, gable(1.0, 1.9, .12), G1(S.glow), 0, 0, 2.9); parch(g, gd, 0, 0, 3.0, 2.0, 2.9, .1); lights(g, S.glow, [0, 5.8, 0], [-1.6, 4.0, 0], [-3.0, 4.4, -.2], 6, .1); lights(g, '#ff9ad8', [0, 5.8, 0], [1.6, 4.0, 0], [3.0, 4.4, -.2], 6, .1);
  for (const e of [-1, 1]) { A(g, c5(.05, .07, 2.2, 5), mat(S.wood2), e * 1.6, 1.1, 3.4); A(g, c5(.2, .24, .44, 6), G1(e > 0 ? '#9affd8' : '#ff9ad8'), e * 1.6, 2.4, 3.4); A(g, c5(.14, .14, .08, 6), mat(S.wood2), e * 1.6, 2.66, 3.4); } return g; }

// ================= the Giants' Steppe: under horn and hide
const horsetail = (g, x, y, z) => { for (let i = 0; i < 4; i++) A(g, box(.03, .9, .03), mat(i % 2 ? '#3a2a20' : '#e6dcc2'), x + (i - 1.5) * .05, y - .45, z, 0, 0, (i - 1.5) * .12); A(g, ico(.09), mat(GOLD), x, y, z); };
function steppeYurt(S, v) { const g = Gp(), hide = mat('#b8a888'), felt = mat('#8a7a5a'), wd = mat(S.wood), prof = [[7.2, 0], [6.4, .8], [4.0, 2.6], [1.6, 3.8], [1.3, 4.4]];
  A(g, c5(6.6, 6.8, 4.6, 14), hide, 0, 2.3, 0); for (const y of [1.2, 3.6]) A(g, tor(6.76, .15), wd, 0, y, 0, UP); A(g, c5(6.74, 6.78, .5, 14), mat(S.cloth), 0, 4.2, 0); ring(14, (a, i) => { A(g, box(.5, .5, .1), mat(i % 2 ? S.accent : GOLD), Math.cos(a) * 6.8, 4.2, Math.sin(a) * 6.8, 0, UP - a, PI / 4); });
  A(g, lathe(prof, 14), felt, 0, 4.6, 0); ribs(g, wd, prof, 14, 4.6, .1, .22); A(g, tor(1.4, .22), wd, 0, 9.0, 0, UP); A(g, ico(.9), G1(S.glow), 0, 8.8, 0, 0, 0, 0, 1, .5, 1); for (let i = 0; i < 3; i++) A(g, ico(.6 + i * .3), mat('#6a6058'), i * .5, 10.2 + i * 1.3, -.3 * i, i, i, 0);
  // a door for giants, between two tusks
  A(g, box(3.0, 4.8, .3), mat(S.cloth), 0, 2.4, 6.72); A(g, box(3.4, .3, .4), wd, 0, 4.9, 6.74); for (let i = 0; i < 3; i++) A(g, box(2.6, .14, .34), mat(GOLD), 0, 1.2 + i * 1.3, 6.74); const m = motif(g, S, 0, 3.2, 6.92, 5); for (const e of [-1, 1]) { bow(g, mat(BONE), [e * 2.3, 0, 7.2], [e * 3.6, 5.4, 7.9], [e * .7, 8.2, 7.1], .5, .06, 6, 9); const px = e * 5.4, pz = 5.8; A(g, c5(.12, .18, 9.5, 6), wd, px, 4.75, pz); bow(g, mat(BONE), [px, 9.2, pz], [px + e * 1.0, 9.6, pz], [px + e * 1.3, 10.6, pz], .2, .03, 5, 5); bow(g, mat(BONE), [px, 9.2, pz], [px - e * 1.0, 9.6, pz], [px - e * 1.3, 10.6, pz], .2, .03, 5, 5); A(g, box(1.3, 2.4, .05), mat(S.cloth), px + e * .7, 7.4, pz); horsetail(g, px, 8.9, pz + .2); }
  ring(9, (a, i) => { if (Math.sin(a) > .8) return; A(g, box(.04, 1.6, .04), mat('#a89a78'), Math.cos(a) * 6.95, 3.3, Math.sin(a) * 6.95); A(g, dod(.34), mat(S.stone), Math.cos(a) * 6.95, 2.4, Math.sin(a) * 6.95, i, i, 0); }, .35); return g; }
function steppeTent(S, v) { const g = Gp(), q = v % 2 ? 1 : -1;
  bow(g, mat(BONE), [-q * 1.7, 0, -.7], [-q * 1.5, 5.2, -.5], [q * 1.7, 4.0, .2], .42, .05, 6, 9); A(g, c5(.2, 1.55, 2.6, 6), mat('#b8a888'), q * .1, 1.3, 0, 0, PI / 6, 0); A(g, c5(.3, 1.0, 1.2, 6), mat(S.cloth), q * .1, 2.1, 0, 0, PI / 6, 0); strut(g, mat('#a89a78'), q * .1, 2.6, 0, q * .6, 4.3, .1, .03);
  A(g, box(.8, 1.5, .06), mat('#2a1e16'), q * .1, .75, 1.14, -.44); A(g, c5(.05, .07, 3.6, 5), mat(S.wood), q * 1.9, 1.8, 1.2); horsetail(g, q * 1.9, 3.5, 1.24); A(g, c5(.5, .5, .08, 8), mat(S.cloth), -q * 1.3, .8, 1.3, UP - .3); A(g, ico(.1), mat(GOLD), -q * 1.3, .8, 1.36); return g; }
function steppeHall(S, v) { const g = Gp(), wd = mat(S.wood), wd2 = mat(S.wood2);
  A(g, frust(8.0, 4.0, 7.6, 3.6, 2.5), wd, 0, 0, 0); for (let i = 0; i < 4; i++) A(g, frust(8.1 - i * .1, 4.1 - i * .1, 8.1 - i * .1, 4.1 - i * .1, .09), wd2, 0, .5 + i * .56, 0); A(g, frust(8.3, 4.3, 8.2, 4.2, .34), mat(S.stone2), 0, 0, 0);
  A(g, roofGeo(8.6, 4.6, 2.3, { sag: .9, prow: .6, round: 1, ns: 8 }), mat('#b8a888'), 0, 2.46, 0); for (let i = 0; i < 5; i++) A(g, box(.5, .06, 1.0), mat(i % 2 ? S.cloth : '#8a7a5a'), -3 + i * 1.5, 4.3 + Math.abs(i - 2) * .5, 1.3, .7, 0, 0);
  for (const e of [-1, 1]) { bow(g, mat(BONE), [e * 4.2, 5.6, 0], [e * 6.6, 7.2, 0], [e * 5.2, 10.2, 0], .56, .05, 6, 9); bow(g, mat(BONE), [e * 1.2, 0, 2.2], [e * 1.9, 2.6, 2.6], [e * .5, 4.0, 2.2], .26, .04, 5, 6); A(g, c5(.7, .7, .1, 10), mat(S.cloth), e * 2.9, 1.7, 1.96, UP); A(g, ico(.14), mat(GOLD), e * 2.9, 1.7, 2.04); }
  A(g, box(1.5, 2.3, .16), mat(S.cloth), 0, 1.3, 1.96); for (let i = 0; i < 2; i++) A(g, box(1.3, .1, .2), mat(GOLD), 0, .9 + i * .9, 1.98); for (const x of [-2.9, -1.6, 0, 1.6, 2.9]) A(g, box(.5, .4, .1), G1(S.glow), x, 1.6, -1.88);
  A(g, c5(.2, .26, 3.4, 6), wd2, -4.6, 1.7, 2.2); A(g, box(.8, .5, .7), mat(S.cloth), -4.6, 2.6, 2.2); for (const e of [-1, 1]) A(g, cn(.2, .7, 4), mat(BONE), -4.6 + e * .5, 3.0, 2.2, 0, 0, -e * .8); return g; }

// ================= the Observatory: brass, glass and wheels
const gear = (g, c, x, y, z, r, ry = 0, n = 10) => { const W = J(g, x, y, z, 0, ry, 0); A(W, c5(r, r, .16, n), mat(c), 0, 0, 0, UP); A(W, c5(r * .3, r * .3, .22, 6), mat(shade(c, .7)), 0, 0, 0, UP); for (let i = 0; i < n; i++) A(W, box(r * .28, r * .34, .16), mat(c), Math.cos(i / n * PI * 2) * r * 1.08, Math.sin(i / n * PI * 2) * r * 1.08, 0, 0, 0, i / n * PI * 2 - UP); return W; };
const star = (g, c, x, y, z, s = .3, ry = 0) => { const P = J(g, x, y, z, 0, ry, 0); A(P, octa(s), G1(c), 0, 0, 0, 0, 0, 0, .5, 1.5, .2); A(P, octa(s), G1(c), 0, 0, 0, 0, 0, UP, .5, 1.5, .2); return P; };
function brassDome(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, br = mat(S.metal), st = mat(S.stone);
  A(g, c5(2.3, 2.5, 2.6, 10), st, 0, 1.3, 0); A(g, c5(2.6, 2.75, .3, 10), mat(S.stone2), 0, .15, 0); A(g, tor(2.36, .1), br, 0, 2.6, 0, UP); A(g, hemi(1, 10, 6), br, 0, 2.6, 0, 0, 0, 0, 2.4, 2.2, 2.4); A(g, tor(2.42, .34, PI * .56), mat('#1a1a24'), 0, 2.6, 0, 0, -UP, 0, 1, .92, .3);
  const T = J(g, 0, 4.2, .9, .85, 0, 0); A(T, c5(.34, .5, 3.2, 8), br, 0, 1.0, 0); A(T, c5(.56, .5, .4, 8), mat(shade(S.metal, .75)), 0, 2.7, 0); A(T, c5(.46, .46, .06, 8), G1(S.glow), 0, 2.92, 0); A(T, tor(.5, .06), br, 0, .2, 0, UP);
  gear(g, S.metal, q * 2.5, 1.5, .5, .7, q * UP); gear(g, shade(S.metal, .75), q * 2.52, 2.5, -.3, .46, q * UP, 8); parch(g, br, 0, 0, 2.42, 1.2, 2.3, .1); leaf(g, mat(S.cloth), 0, .2, 2.34, .8, 1.8); for (const e of [-1, 1]) { const R = round(g, e * .9); star(R, S.glow, 0, 1.6, 2.4, .34); } A(g, c5(.03, .04, .7, 4), br, 0, 5.1, -.6); star(g, S.glow, 0, 5.7, -.6, .26); return g; }
function brassOrrery(S, v) { const g = Gp(), q = v % 2 ? 1 : -1, br = mat(S.metal), st = mat(S.stone);
  A(g, frust(2.7, 2.7, 2.2, 2.2, 5.2), st, 0, 0, 0); A(g, frust(3.0, 3.0, 2.9, 2.9, .36), mat(S.stone2), 0, 0, 0); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(g, br, a * 1.36, 0, b * 1.36, a * 1.1, 5.2, b * 1.1, .14); A(g, frust(2.6, 2.6, 2.5, 2.5, .2), br, 0, 5.1, 0); A(g, drop(1.7, 1.7), mat(S.cloth), 0, 5.3, 0); ribs(g, br, [[2.07, -.04], [1.77, .12], [1.43, .34], [.95, .68], [.51, 1.05], [.2, 1.4], [.05, 1.7]], 4, 5.3, .05, PI / 4);
  for (const [ry, zz] of [[0, 1]]) { const C = J(g, 0, 3.8, 1.2, 0, ry, 0); A(C, c5(.9, .9, .12, 14), G1('#f4f8ff'), 0, 0, 0, UP); A(C, tor(.9, .1), br, 0, 0, .05); A(C, box(.07, .66, .05), mat('#1a1a24'), 0, .28, .1); A(C, box(.44, .07, .05), mat('#1a1a24'), .2, 0, .1, 0, 0, .3); }
  A(g, c5(.04, .06, 1.6, 5), br, 0, 7.6, 0); A(g, ico(.5), G1('#ffd27a'), 0, 8.6, 0); [[1.2, .3, .1, '#9ad8ff', .16], [1.9, -.25, .2, '#ff9a6a', .2], [2.6, .15, -.1, '#c8ffb0', .24]].forEach(([r, tx, tz, c, pr], i) => { A(g, tor(r, .035), br, 0, 8.6, 0, UP + tx, 0, tz); const a = i * 2.2 + q; A(g, ico(pr), mat(c), Math.cos(a) * r, 8.6 + Math.sin(a) * r * Math.sin(tx) * -1, Math.sin(a) * r * Math.cos(tx)); });
  gear(g, S.metal, -q * 1.5, .9, 1.44, .9, 0, 12); gear(g, shade(S.metal, .75), -q * .5, 1.9, 1.4, .5, 0, 8); leaf(g, mat(S.cloth), q * .6, .3, 1.3, .7, 1.7); A(g, c5(.14, .14, 2.8, 6), br, q * 1.5, 3.4, -.8); A(g, ico(.3), mat('#e8e8f0'), q * 1.5, 5.2, -.8); A(g, ico(.22), mat('#e8e8f0'), q * 1.7, 5.7, -.8); return g; }
function brassTent(S, v) { const g = Gp(), br = mat(S.metal);
  A(g, hemi(1, 9), mat(S.cloth), 0, 0, 0, 0, 0, 0, 1.6, 2.1, 1.6); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .3 + (i % 3) * .25; star(g, S.glow, Math.cos(a) * r * 1.62, 2.1 * Math.sqrt(1 - r * r) + .02, Math.sin(a) * r * 1.62, .12, -a + UP); }
  [[UP, 0, 0], [.5, 0, .3], [-.5, 0, -.3]].forEach(([rx, ry, rz], i) => A(g, tor(2.1, .05), br, 0, 1.5, 0, rx, ry, rz)); A(g, c5(.03, .05, 1.4, 4), br, 0, 2.7, 0); star(g, S.glow, 0, 3.6, 0, .34); A(g, gable(.9, 1.6, .1), mat('#1a1a24'), 0, 0, 1.5, -.26); A(g, gable(.4, 1.1, .12), G1(S.glow), 0, 0, 1.54, -.26); return g; }
function brassHall(S, v) { const g = Gp(), br = mat(S.metal), st = mat(S.stone);
  A(g, frust(8.0, 4.2, 7.8, 4.0, 2.8), st, 0, 0, 0); A(g, frust(8.3, 4.5, 8.2, 4.4, .36), mat(S.stone2), 0, 0, 0); A(g, roofGeo(8.3, 4.5, 2.0, { round: 1, ns: 6 }), mat(S.cloth), 0, 2.76, 0); for (let i = 0; i < 7; i++) A(g, tor(2.25, .07, PI), br, -4.0 + i * 1.33, 2.76, 0, 0, UP, 0, 1, .91, 1);
  // the great lens on its fork
  for (const e of [-1, 1]) strut(g, br, e * .9, 4.6, 0, e * 1.9, 6.6, 0, .16); A(g, tor(1.8, .17), br, 0, 6.7, 0); A(g, c5(1.66, 1.66, .1, 16), G1(S.glow), 0, 6.7, 0, UP); A(g, tor(1.0, .1), br, 0, 6.9, -1.2); A(g, c5(.9, .9, .08, 12), G1('#e8f0ff'), 0, 6.9, -1.2, UP); strut(g, br, 0, 4.7, -.6, 0, 5.9, -1.2, .12); star(g, S.glow, 0, 9.0, 0, .3);
  parch(g, br, 0, 0, 2.2, 1.4, 2.6, .12); leaf(g, mat(S.cloth), 0, .2, 2.08, 1.0, 2.1); for (const x of [-3.0, -1.8, 1.8, 3.0]) { star(g, S.glow, x, 1.6, 2.08, .36); star(g, S.glow, x, 1.6, -2.08, .36, PI); }
  for (const e of [-1, 1]) { A(g, hemi(1, 8), br, e * 3.5, 4.3, 0, 0, 0, 0, .9, 1.0, .9); A(g, cn(.08, .7, 4), br, e * 3.5, 5.6, 0); gear(g, S.metal, e * 4.06, 1.6, .8, .6, e * UP); } return g; }

// ================= the north's own: a hide tent under antlers, an ice house
function northTent(S, v) { const g = Gp(), q = v % 2 ? 1 : -1;
  A(g, c5(.2, 1.7, 3.0, 7), mat('#9a8262'), 0, 1.5, 0); A(g, c5(.24, 1.0, 1.4, 7), mat('#f4f8ff'), 0, 2.36, 0); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; strut(g, mat(S.wood2), Math.cos(a) * 1.0, 1.4, Math.sin(a) * 1.0, -Math.cos(a) * .5, 4.0, -Math.sin(a) * .5, .07); }
  for (const e of [-1, 1]) { bow(g, mat(BONE), [e * .2, 3.4, .3], [e * .9, 3.6, .4], [e * 1.2, 4.6, .4], .09, .03, 4, 4); bow(g, mat(BONE), [e * .7, 3.6, .4], [e * .9, 4.0, .4], [e * .6, 4.5, .4], .06, .02, 4, 3); }
  A(g, box(.8, 1.6, .06), mat(S.cloth), 0, .8, 1.26, -.44); const m = motif(g, S, 0, 2.0, 1.02, 1.5); m.rotation.x = -.44; A(g, hemi(1, 7, 4), mat('#f4f8ff'), -q * 1.4, 0, -1.0, 0, 0, 0, 1.4, .7, 1.2); for (const e of [-.1, .1]) strut(g, mat(S.wood), q * 1.5 + e, 0, .9, q * 1.3 + e, 2.4, .5, .06); return g; }
function iceHut(S, v) { const g = Gp(), ice = mat('#d8ecf8'), ice2 = mat('#b4d4ea'), q = v % 2 ? 1 : -1;
  A(g, hemi(1, 9, 5), ice, 0, 0, 0, 0, 0, 0, 2.6, 2.3, 2.6); for (const y of [.6, 1.2, 1.7, 2.05]) A(g, tor(2.6 * Math.sqrt(1 - (y / 2.3) ** 2) + .01, .04), ice2, 0, y, 0, UP);
  A(g, c5(.95, .95, 1.7, 8), ice, 0, .3, 2.7, UP); A(g, c5(.6, .6, .1, 8), mat('#1a1a2a'), 0, .5, 3.52, UP); for (const e of [-1, 1]) bow(g, mat(BONE), [e * 1.1, 0, 3.6], [e * 1.3, 2.0, 3.7], [e * .1, 2.5, 3.6], .13, .04, 5, 6);
  for (let i = 0; i < 3; i++) A(g, octa(.3 - i * .06), G1(S.glow), (i - 1) * .34, 2.6 + (i === 1 ? .3 : 0), 0, 0, i, (i - 1) * -.4, .6, 2.0, .6); const R = round(g, q * 1.3); rw(R, S.glow, '#b4d4ea', 0, 1.1, 2.34, .3);
  for (let i = 0; i < 3; i++) A(g, c5(.04, .04, 1.7, 4), mat(S.wood2), -q * 2.6 + (i - 1) * .1, .85, 1.6 + (i - 1) * .5, (i - 1) * .3, 0, 0); for (let i = 0; i < 3; i++) A(g, ico(.12), mat('#8a9aaa'), -q * 2.6, 1.3 - i * .1, 1.3 + i * .3, 0, 0, 0, .5, 1.6, .9); return g; }

// a plain traveller's tent in an area's colours, for lands with nothing stranger
export function anyTent(S, v) { const g = Gp(), q = v % 2 ? 1 : -1; A(g, c5(.14, 1.7, 2.8, 8), mat(S.cloth), 0, 1.4, 0); A(g, c5(.15, 1.72, 2.8, 4), mat(shade(S.accent, .9)), 0, 1.4, 0, 0, PI / 8, 0, .955, 1, .955); A(g, c5(.03, .04, 1.2, 4), mat(S.wood2), 0, 3.3, 0); A(g, box(.6, .26, .02), mat(S.accent), .32, 3.7, 0);
  A(g, gable(.9, 1.7, .08), mat('#1a1410'), 0, 0, 1.62, -.5); const m = motif(g, S, 0, 2.0, .7, 1.4); m.rotation.x = -.5; ring(4, a => { strut(g, mat('#a89a78'), Math.cos(a) * 1.2, 1.3, Math.sin(a) * 1.2, Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2, .02); A(g, c5(.03, .04, .3, 4), mat(S.wood2), Math.cos(a) * 2.2, .12, Math.sin(a) * 2.2); }, PI / 4); return g; }

Object.assign(HOMES, {
  deep: { mid: [deepCap, deepSpire, deepGeode] },
  sky: { small: [skyBalloon, skyNest], mid: [skyRock, skySun], big: [skyHall] },
  lamp: { small: [lampLantern, lampCandle], mid: [lampHang, lampTower], big: [lampHall] },
  dusk: { small: [duskUrchin], mid: [duskShell, duskClam], big: [duskHall] },
  ember: { small: [emberTent], mid: [emberCone, emberUrn], big: [emberHall] },
  night: { small: [nightBooth], mid: [nightBooth], big: [nightClock] },
  market: { small: [marketStall, marketWagon], stall: [marketWagon, marketStall], mid: [marketStack, marketJar], big: [marketBigTop] },
  steppe: { small: [steppeTent], mid: [steppeTent], big: [steppeHall], giant: [steppeYurt] },
  brass: { small: [brassTent], mid: [brassDome, brassOrrery], big: [brassHall] },
  north: { small: [northTent], ice: [iceHut] },
});
Object.assign(NAMES, { deep: 'the Deep', sky: 'the sky islands', lamp: 'the lamp lands', dusk: 'the Dusk Hollows', ember: 'the Ember Isles', night: 'Corrandel by night', market: 'the Night Market', steppe: "the Giants' Steppe", brass: 'the Observatory', north: 'the north' });
for (const s of ['deep', 'sky', 'lamp', 'dusk', 'ember', 'night', 'market', 'steppe', 'brass', 'north']) sampleHomes(s);
export { iceHut };
// any land, any size: its own strange home if it has one, else a house in its own way of building, or a plain tent
const BIG = [5, 3, 7, 11, 0, 6];
export function homeFor(S, size, n) { const L = HOMES[S.id];
  if (size === 'ice') return iceHut(L && L.ice ? S : STYLES.north, n); if (L && L[size]) return L[size][n % L[size].length](S, Math.floor(n / L[size].length));
  if (size === 'giant') return null; if (size === 'small' || size === 'stall') return L && L.small ? L.small[n % L.small.length](S, n) : anyTent(S, n);
  if (L && L.mid && size === 'cave') return L.mid[n % L.mid.length](S, Math.floor(n / L.mid.length));
  return size === 'big' ? house(S, BIG[n % BIG.length], { w: 9, d: 5, floors: n % 2 + 1, h: n % 2 ? 4.6 : 3.4 }) : house(S, n, {}); }
SCENE_SAMPLES['Home tent (vale)'] = () => anyTent(STYLES.vale, 0); SCENE_SAMPLES['Home tent (crown)'] = () => anyTent(STYLES.crown, 1); SCENE_SAMPLES['Home ice (north)'] = () => iceHut(STYLES.north, 0);
