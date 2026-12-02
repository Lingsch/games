// Elementals. Each is built to its name: slag is molten rock in a cracked crust, cinder is pure flame, brine is a standing
// wave, a storm is a thundercloud with lightning for arms. A light is always held by something: a jar, a lens, a heap of lamps.
// Parts as for a person without legs: arms 3/4 with 13/14, head 5, flicker 7. They rise from a foot of their own element.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, ext, fac } from './people.js';
import { BEASTS, FALLBACK } from './beasts.js';
import { sized } from './far.js';
const octa = r => fac(new THREE.OctahedronGeometry(r)), PI = Math.PI, UP = PI / 2;
const ssph = (r = 1) => new THREE.SphereGeometry(r, 11, 7);   // a smooth ball, for liquid metal: everything else here is faceted
const FL = ['#ffe9a0', '#ffb347', '#ff7a2a', '#ff5a1a'];
const ring = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * PI * 2, i); };
const arms = (B, x, y, o, f) => { for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * x, y, 0, o.rx || 0, 0, s * (o.rz ?? .22))), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -(o.len || .5), 0, o.bend ?? -.35, 0, 0)); f(Sh, El, s); } };
const run = (e, o) => { for (const f of [].concat(o.extra || [])) f(e); return e.g; };
// The Binder's mark: a glowing band round each wrist and the chest, and a sigil over the heart. One colour for every bound pet.
export const RUNE = '#b48cff';
const wrist = (El, o, r, y = -.3) => { if (o.band) { A(El, tor(r, .028), mat(o.band, 1), 0, y, 0, UP); for (let i = 0; i < 4; i++) A(El, box(.03, .09, .03), mat('#ffffff', 1), Math.sin(i * 1.57) * r, y, Math.cos(i * 1.57) * r); } };
const chest = (B, o, r, y, z, sz = 1) => { if (!o.band) return; const m = mat(o.band, 1), w = mat('#ffffff', 1); A(B, tor(r, .035), m, 0, y, 0, UP, 0, 0, 1, sz, 1); ring(6, a => A(B, box(.035, .12, .035), w, Math.sin(a) * r, y, Math.cos(a) * r * sz), .52);
  const S = J(B, 0, y + .02, z); A(S, tor(.15, .025), m, 0, 0, 0); A(S, octa(.07), w, 0, 0, .01, 0, 0, 0, 1, 1.5, .4); for (const t of [-1, 1]) A(S, box(.2, .025, .02), m, 0, 0, 0, 0, 0, t * .78); };
// a small lantern: s is its size, lit its glow colour (null for a dead one), melt squashes and bends it
const lamp = (p, x, y, z, s, frame, lit, ry = 0, rz = 0, melt = 0) => { const L = J(p, x, y, z, 0, ry, rz), fm = mat(frame), sy = 1 - melt * .45; L.scale.set(1 + melt * .25, sy, 1 + melt * .25);
  A(L, box(s * .7, s * .12, s * .7), fm, 0, s * .06, 0); A(L, box(s * .46, s * .7, s * .46), lit ? mat(lit, 1) : mat(shade(frame, .6)), 0, s * .5, 0); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(L, box(s * .08, s * .74, s * .08), fm, a * s * .27, s * .5, b * s * .27);
  A(L, cone(s * .52, s * .34, 4), fm, 0, s * 1.03, 0, 0, PI / 4, 0); A(L, tor(s * .16, s * .035), fm, 0, s * 1.3, 0);
  if (melt) for (let i = 0; i < 3; i++) A(L, cone(s * .09, s * (.3 + i * .12), 4), fm, (i - 1) * s * .3, -s * .1, s * .36, PI); return L; };
// a lightning bolt hanging down from its origin
const bolt = (p, len, w, m, n = 4, part) => { const sg = len / n; for (let i = 0; i < n; i++) { const b = A(p, box(w * (1 - i * .12), sg * 1.25, w * .5), m, (i % 2 ? .5 : -.5) * w * 1.1, -i * sg - sg / 2, 0, 0, 0, i % 2 ? .55 : -.55); if (part) tag(part, b); } tag(7, A(p, cone(w * .4, sg * .8, 4), m, 0, -len - sg * .2, 0, PI)); };

// ---- slag: a body of molten rock holding itself in with plates of its own cooled crust
export function slag(o = {}) {
  const g = new THREE.Group(), cc = o.crust || '#2a2422', cr = mat(cc), cr2 = mat(shade(cc, 1.5)), hot = o.glow || '#ff7a2a', glow = mat(hot, 1), white = mat(o.hot || '#ffe27a', 1), k = o.bulk || 1;
  A(g, cyl(.85 * k, .95 * k, .05, 12), glow, 0, .03, 0); A(g, lathe([[.74 * k, 0], [.66 * k, .14], [.46 * k, .42], [.3 * k, .62]], 9), cr, 0, .02, 0);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; A(g, box(.05, .36, .04), glow, Math.sin(a) * .56 * k, .24, Math.cos(a) * .56 * k, Math.cos(a) * .7, 0, -Math.sin(a) * .7); A(g, octa(.13 * k), cr2, Math.sin(a + .4) * .8 * k, .08, Math.cos(a + .4) * .8 * k, 0, a, 0, 1, .5, 1); }
  const B = J(g, 0, .6, 0); A(B, cyl(.2 * k, .3 * k, .46, 7), glow, 0, .2, 0); A(B, sph(.44 * k), glow, 0, .78, 0, 0, 0, 0, 1.1, 1, .9);
  for (const [x, y, z, sx, sy, rz] of [[-.22, .86, .34, .44, .5, .12], [.24, .84, .34, .42, .48, -.14], [0, .5, .34, .5, .26, 0], [-.26, .8, -.34, .46, .56, -.1], [.26, .8, -.34, .46, .56, .1], [0, 1.14, 0, .7, .2, 0]]) A(B, box(sx * k, sy, .16 * k), cr, x * k, y, z * k, z > 0 ? -.12 : .12, 0, rz);
  A(B, sph(.14 * k), white, 0, .82, .4 * k, 0, 0, 0, .5, 1.6, .5);
  for (const s of [-1, 1]) { A(B, octa(.34 * k), cr, s * .62 * k, 1.04, 0, 0, s * .4, s * .3, 1.1, .8, 1); A(B, cyl(.07, .1, .34, 5), cr2, s * .34 * k, 1.34, -.26 * k, -.3, 0, s * .2); tag(7, A(B, cone(.08, .26, 5), mat(FL[1], 1), s * .34 * k, 1.6, -.32 * k));
    const Sh = tag(s > 0 ? 4 : 3, J(B, s * .66 * k, .98, 0, 0, 0, s * .22)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.48, 0, -.35, 0, 0));
    A(Sh, cyl(.1 * k, .12 * k, .5, 6), glow, 0, -.24, 0); A(Sh, box(.3 * k, .16, .3 * k), cr, 0, -.2, 0, 0, .5, 0); A(El, sph(.13 * k), white);
    A(El, box(.34 * k, .46, .36 * k), cr, 0, -.3, 0); A(El, box(.05, .4, .02), glow, 0, -.3, .185 * k); A(El, box(.36 * k, .05, .38 * k), glow, 0, -.44, 0); A(El, octa(.3 * k), cr2, 0, -.68, 0, 0, .5, 0, 1, .85, 1);
    for (let i = 0; i < 3; i++) tag(7, A(El, cone(.04, .2, 4), glow, (i - 1) * .1, -.96, 0, PI)); }
  const R = .22 * k, H = tag(5, J(B, 0, 1.3, .05, 0, o.turn ?? .15, 0)); A(H, sph(R), glow, 0, R * .9, 0); A(H, box(R * 2.0, R * .5, R * 1.7), cr, 0, R * .2, R * .1, .1); A(H, box(R * 2.1, R * .4, R * 1.5), cr, 0, R * 1.5, R * .15, -.25);
  for (const s of [-1, 1]) { A(H, sph(R * .22), white, s * R * .45, R * 1.0, R * .86, 0, 0, s * .4, 1.4, .6, .5); A(H, octa(R * .5), cr2, s * R * 1.0, R * 1.0, -R * .1, 0, 0, s * .3, .6, 1.3, 1); }
  if (!o.noCrest) for (let i = 0; i < 5; i++) tag(7, A(H, cone(R * (.5 - Math.abs(i - 2) * .08), R * (2.2 - Math.abs(i - 2) * .5), 5), mat(FL[(i + 1) % 4], 1), (i - 2) * R * .34, R * 2.3, -R * .1, -.12, 0, -(i - 2) * .14));
  return run({ g, B, H, k, R, glow, white, hot, cr, cr2 }, o);
}
// the Slag King: a crown of his own crust set with molten stones, and a mantle of cooled drips down the back
const slagCrown = e => { const { H, R, cr2, white, B, k, cr, glow } = e; A(H, cyl(R * 1.15, R * 1.05, R * .5, 8), cr2, 0, R * 1.9, 0); ring(8, (a, i) => { A(H, cone(R * .22, R * (i % 2 ? 1.5 : .9), 4), cr2, Math.sin(a) * R * 1.05, R * (i % 2 ? 2.8 : 2.5), Math.cos(a) * R * 1.05, Math.cos(a) * .2, 0, -Math.sin(a) * .2); if (i % 2) A(H, octa(R * .17), white, Math.sin(a) * R * 1.16, R * 1.92, Math.cos(a) * R * 1.16); });
  tag(7, A(H, cone(R * .5, R * 1.8, 5), mat(FL[1], 1), 0, R * 2.9, 0));
  for (let i = 0; i < 7; i++) { const x = (i - 3) * .17 * k, l = .9 - Math.abs(i - 3) * .12; A(B, box(.15 * k, l, .07), i % 2 ? cr : cr2, x, 1.05 - l / 2, -.5 * k - Math.abs(i - 3) * .02, .16); A(B, cone(.07 * k, .22, 4), cr, x, 1.0 - l - .08, -.6 * k, PI + .16); if (i % 2 === 0) A(B, box(.03, l * .7, .02), glow, x + .085 * k, 1.05 - l / 2, -.53 * k, .16); } };

// ---- flame: nothing but fire, a body of three heats with a face of coals
export function flame(o = {}) {
  const g = new THREE.Group(), cs = o.cols || ['#ff5a1a', '#ff9a2a', '#ffe27a'], m0 = mat(cs[0], 1), m1 = mat(cs[1], 1), m2 = mat(cs[2], 1), k = o.bulk || 1, tall = o.tall || 1, dark = mat(o.eye || '#3a1408');
  A(g, cyl(.56 * k, .66 * k, .04, 10), m1, 0, .03, 0);
  ring(o.skirt || 7, (a, i) => tag(7, A(g, cone(.11 * k, .36 + (i % 2) * .16, 5), i % 2 ? m0 : m1, Math.sin(a) * .5 * k, .2, Math.cos(a) * .5 * k, Math.cos(a) * .35, 0, -Math.sin(a) * .35)));
  const B = J(g, 0, .08, 0); B.scale.y = tall;
  A(B, lathe([[.02, 0], [.36, .12], [.5, .5], [.44, .95], [.32, 1.3], [.2, 1.56]], 9), m0, 0, 0, 0, 0, 0, 0, k, 1, k * .9);
  A(B, lathe([[.02, .1], [.26, .25], [.36, .6], [.3, 1.0], [.16, 1.4]], 8), m1, 0, 0, .15 * k, 0, 0, 0, k, 1, k * .8);
  A(B, lathe([[.02, .3], [.16, .45], [.2, .75], [.1, 1.15]], 7), m2, 0, 0, .31 * k, 0, 0, 0, k, 1, k * .6);
  for (let i = 0; i < 5; i++) tag(7, A(B, cone(.14 * k, .62, 5), i % 2 ? m1 : m0, (i - 2) * .19 * k, 1.05 + (i % 2) * .2, -.3 * k, -.5, 0, -(i - 2) * .22));
  arms(B, .44 * k, 1.22, { len: .46, rz: o.armRz ?? .3 }, (Sh, El, s) => { A(Sh, cone(.16 * k, .58, 6), m0, 0, -.2, 0, PI); A(Sh, sph(.17 * k), m1); A(El, cone(.13 * k, .5, 6), m1, 0, -.2, 0, PI); A(El, sph(.12 * k), m2); wrist(El, o, .12 * k);
    for (let i = 0; i < 3; i++) tag(7, A(El, cone(.05 * k, .26, 4), m2, (i - 1) * .09 * k, -.5, .04, PI, 0, (i - 1) * .3)); });
  chest(B, o, .46 * k, 1.0, .5 * k, .9);
  const R = .26 * k * (o.headK || 1), H = tag(5, J(B, 0, 1.5, .06, 0, o.turn ?? .12, 0)); H.scale.y = 1 / tall;
  A(H, sph(R), m0, 0, R * .8, 0, 0, 0, 0, 1, 1.1, .95); A(H, sph(R * .8), m1, 0, R * .72, R * .3);
  tag(7, A(H, cone(R * .7, R * 2.3, 6), m0, 0, R * 2.3, -R * .25, -.25)); for (const s of [-1, 1]) tag(7, A(H, cone(R * .4, R * 1.4, 5), m1, s * R * .6, R * 1.9, -R * .1, -.15, 0, -s * .45));
  for (const s of [-1, 1]) A(H, sph(R * .21), dark, s * R * .4, R * .86, R * .98, 0, 0, s * (o.eyeRz ?? .35), 1, 1.45, .5);
  if (o.mouth) A(H, box(R * .6, R * .12, R * .1), dark, 0, R * .36, R * 1.04);
  return run({ g, B, H, k, R, m0, m1, m2, dark }, o);
}
// little cinders circling a flame
const brood = (n = 4, r = .95, y = 1.1) => e => ring(n, (a, i) => { const C = tag(7, J(e.B, Math.sin(a) * r * e.k, y + (i % 2) * .34, Math.cos(a) * r * e.k)); A(C, sph(.13), e.m1, 0, 0, 0, 0, 0, 0, 1, 1.15, 1); A(C, cone(.09, .26, 5), e.m0, 0, .2, 0); for (const s of [-1, 1]) A(C, sph(.03), e.dark, s * .05, .02, .12); }, .5);
const hairFl = e => { for (let i = 0; i < 9; i++) tag(7, A(e.H, cone(e.R * .34, e.R * (2.6 - (i % 3) * .4), 5), i % 2 ? e.m0 : e.m1, (i - 4) * e.R * .3, e.R * .6 - Math.abs(i - 4) * e.R * .1, -e.R * 1.0, -2.2, 0, (i - 4) * .12)); };
const wideSkirt = e => ring(10, (a, i) => tag(7, A(e.g, cone(.16 * e.k, .7 + (i % 2) * .2, 5), i % 2 ? e.m0 : e.m1, Math.sin(a) * .74 * e.k, .36, Math.cos(a) * .74 * e.k, Math.cos(a) * .6, 0, -Math.sin(a) * .6)));
// a mask of grey ash over a spirit's face
const ashMask = e => { const { H, R } = e, ash = mat('#8a8480'); A(H, sph(R * .9), ash, 0, R * .8, R * .34, 0, 0, 0, 1, 1.15, .7); for (const s of [-1, 1]) { A(H, sph(R * .22), e.m2, s * R * .38, R * .9, R * .96, 0, 0, s * .3, 1.3, .7, .4); A(H, box(R * .05, R * .5, R * .04), mat('#4a4440'), s * R * .38, R * .45, R * .93); } A(H, box(R * .04, R * .7, R * .04), mat('#4a4440'), 0, R * 1.5, R * .82, -.3); };

// ---- furnace: a thing that was built. Iron, brick, a firebox for a belly and a chimney
export function furnace(o = {}) {
  const g = new THREE.Group(), iron = mat(o.iron || '#3a3838'), iron2 = mat(shade(o.iron || '#3a3838', 1.5)), brick = mat(o.brick || '#8a4a36'), brick2 = mat(shade(o.brick || '#8a4a36', .78)), fire = mat('#ff7a2a', 1), hot = mat('#ffe27a', 1), k = o.bulk || 1;
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { A(g, box(.26, .34, .26), iron, x * .52 * k, .17, z * .4 * k); A(g, box(.34, .08, .34), iron2, x * .52 * k, .04, z * .4 * k); }
  const B = J(g, 0, .3, 0); A(B, box(1.5 * k, 1.2, 1.15 * k), brick, 0, .6, 0);
  for (let r = 0; r < 4; r++) A(B, box(1.52 * k, .03, 1.17 * k), brick2, 0, .16 + r * .3, 0); for (const y of [.02, 1.2]) A(B, box(1.6 * k, .12, 1.25 * k), iron, 0, y, 0);
  for (const s of [-1, 1]) for (const y of [.25, .6, .95]) A(B, sph(.045), iron2, s * .62 * k, y, .59 * k);
  A(B, box(.84 * k, .62, .06), iron, 0, .52, .58 * k); A(B, box(.68 * k, .46, .06), fire, 0, .5, .6 * k); A(B, cyl(.34 * k, .34 * k, .06, 10), fire, 0, .72, .6 * k, UP, 0, 0, 1, 1, .5); A(B, box(.4 * k, .24, .07), hot, 0, .42, .61 * k);
  for (let i = 0; i < 5; i++) A(B, box(.05, .66, .05), iron2, (i - 2) * .16 * k, .52, .64 * k);
  for (let i = 0; i < 3; i++) tag(7, A(B, cone(.08, .3, 4), mat(FL[i + 1], 1), (i - 1) * .2 * k, .98, .62 * k));
  const R = .4 * k, H = tag(5, J(B, .1 * k, 1.26, .12)); A(H, cyl(R * 1.05, R * 1.25, R * 1.4, 8), iron, 0, R * .7, 0); A(H, cyl(R * 1.2, R * 1.2, R * .14, 8), iron2, 0, R * 1.42, 0); A(H, box(R * 1.5, R * .34, R * .1), fire, 0, R * .78, R * 1.08); for (let i = 0; i < 4; i++) A(H, box(R * .07, R * .4, R * .06), iron2, (i - 1.5) * R * .4, R * .78, R * 1.14);
  for (const s of [-1, 1]) A(H, sph(R * .12), iron2, s * R * .95, R * 1.1, R * .5);
  const Ch = J(B, -.46 * k, 1.26, -.3 * k); A(Ch, cyl(.2, .26, .7, 8), brick, 0, .35, 0); A(Ch, cyl(.25, .25, .1, 8), iron, 0, .72, 0); for (let i = 0; i < 3; i++) tag(7, A(Ch, cone(.14 - i * .03, .3, 5), mat(FL[3 - i], 1), 0, .9 + i * .13, 0)); for (const [x, y, r] of [[.1, 1.52, .12], [-.06, 1.7, .15]]) tag(7, A(Ch, sph(r), mat('#4a4644'), x, y, 0));
  arms(B, .88 * k, 1.05, { len: .56, rz: .16 }, (Sh, El, s) => { A(Sh, sph(.24 * k), iron); A(Sh, cyl(.1, .12, .56, 6), iron2, 0, -.28, 0); A(Sh, tor(.13, .03), iron, 0, -.28, 0, UP); A(El, sph(.14 * k), iron); A(El, cyl(.12, .15, .5, 6), iron, 0, -.26, 0); (o.hand || tongs)(El, s, { iron, iron2, fire, hot, k }); });
  return run({ g, B, H, k, R, iron, iron2, brick, brick2, fire, hot, Ch }, o);
}
const tongs = (El, s, m) => { for (const t of [-1, 1]) { A(El, box(.05, .5, .07), m.iron2, t * .08, -.72, 0, 0, 0, t * .16); A(El, box(.05, .16, .07), m.iron2, t * .05, -.99, 0, 0, 0, -t * .5); } A(El, octa(.1), m.hot, 0, -1.02, 0); };
// a ladle of molten metal in one hand, tongs in the other
const ladle = (El, s, m) => { if (s < 0) return tongs(El, s, m); A(El, cyl(.03, .03, .5, 5), m.iron2, 0, -.7, 0); A(El, cyl(.24, .16, .26, 8), m.iron, 0, -1.04, .1); A(El, cyl(.2, .2, .04, 8), m.hot, 0, -.93, .1); tag(7, A(El, cone(.05, .5, 4), m.fire, 0, -1.2, .34, PI)); };
// the Bellows: two great leather lungs on its back that feed the fire, and blast pipes for hands
const lungs = e => { const { B, k, iron, iron2, fire } = e, hide = mat('#7a5232'), hide2 = mat('#5a3a22'), wood = mat('#6b4a2a');
  for (const s of [-1, 1]) { const L = tag(7, J(B, s * .5 * k, 1.1, -.62 * k, -.5, s * .25, 0)); A(L, box(.62, .08, .9), wood, 0, .34, 0, -.2); A(L, box(.62, .08, .9), wood, 0, -.3, 0, .2); for (let i = 0; i < 5; i++) A(L, box(.56 - (i % 2) * .08, .1, .74 - i * .03), i % 2 ? hide : hide2, 0, -.2 + i * .115, -.06 + i * .0, (i - 2) * .07);
    A(L, cyl(.06, .1, .5, 6), iron, 0, 0, .62, UP); A(L, tor(.11, .03), iron2, 0, 0, .44); A(L, box(.3, .05, .1), iron2, 0, .42, -.4); }
  for (let i = 0; i < 4; i++) tag(7, A(e.H, cone(e.R * (.5 - i * .08), e.R * 1.1, 5), mat(FL[3 - (i % 4)], 1), 0, e.R * (1.9 + i * .5), 0)); };
const pipeHand = (El, s, m) => { A(El, cyl(.2, .13, .5, 7), m.iron2, 0, -.74, 0); A(El, tor(.2, .04), m.iron, 0, -.98, 0, UP); A(El, cyl(.16, .16, .04, 7), m.fire, 0, -.99, 0); for (let i = 0; i < 3; i++) tag(7, A(El, cone(.1 - i * .02, .3, 5), mat(FL[3 - i], 1), 0, -1.14 - i * .14, 0, PI)); };

// ---- a heart of molten rock beating in the bowl of its own caldera
export function caldera(o = {}) {
  const g = new THREE.Group(), cr = mat('#2a2422'), cr2 = mat('#4a3e38'), glow = mat('#ff7a2a', 1), hot = mat('#ffe27a', 1), red = mat('#ff4a1a', 1);
  A(g, lathe([[1.15, 0], [1.05, .22], [.86, .42], [.74, .44], [.66, .32], [.5, .26], [.01, .24]], 11), cr, 0, 0, 0); A(g, cyl(.68, .68, .04, 11), glow, 0, .3, 0);
  ring(11, (a, i) => { A(g, cone(.14, .2 + (i % 3) * .1, 4), i % 2 ? cr : cr2, Math.sin(a) * .8, .5 + (i % 3) * .04, Math.cos(a) * .8, Math.cos(a) * -.2, a, Math.sin(a) * .2); A(g, box(.05, .4, .03), glow, Math.sin(a + .3) * 1.0, .2, Math.cos(a + .3) * 1.0, Math.cos(a + .3) * .9, 0, -Math.sin(a + .3) * .9); });
  const B = J(g, 0, .3, 0), H = tag(5, J(B, 0, .5, 0)), K = 1.35;
  A(B, cone(.26, .6, 6), glow, 0, .3, 0, PI); for (let i = 0; i < 4; i++) tag(7, A(B, sph(.09), hot, Math.sin(i * 1.6) * .4, .06, Math.cos(i * 1.6) * .4));
  A(H, cone(.62 * K, .9 * K, 7), red, 0, .3 * K, 0, PI, 0, 0, 1, 1, .72); for (const s of [-1, 1]) A(H, sph(.4 * K), red, s * .27 * K, .86 * K, 0, 0, 0, 0, 1, 1, .8); A(H, sph(.3 * K), glow, 0, .7 * K, .22 * K, 0, 0, 0, 1.3, 1.2, .6); A(H, sph(.15 * K), hot, 0, .72 * K, .4 * K, 0, 0, 0, 1, 1.5, .5);
  for (const [x, y, rz, l] of [[-.36, 1.0, .5, .34], [.38, .9, -.6, .36], [0, .26, 0, .4], [-.24, .46, .3, .3], [.24, .5, -.3, .26]]) { A(H, box(.3 * K, l * K, .1), cr, x * K, y * K, .28 * K - Math.abs(x) * .2, 0, 0, rz); }
  for (const s of [-1, 1]) { A(H, cyl(.09 * K, .12 * K, .3 * K, 6), cr2, s * .3 * K, 1.28 * K, -.05, 0, 0, -s * .4); tag(7, A(H, cone(.1 * K, .34 * K, 5), mat(FL[1], 1), s * .4 * K, 1.54 * K, -.05)); A(H, sph(.07 * K), mat('#1a0a04'), s * .15 * K, .86 * K, .43 * K, 0, 0, s * .4, 1.4, .7, .5); }
  arms(B, .82, .16, { len: .5, rz: -2.5, bend: .5 }, (Sh, El, s) => { A(Sh, cone(.17, .56, 6), glow, 0, -.2, 0, PI); A(Sh, octa(.2), cr, 0, -.06, 0, 0, .5, 0, 1, .8, 1); A(El, cone(.12, .5, 5), red, 0, -.2, 0, PI); A(El, octa(.13), cr2, 0, -.14, 0, 0, .5, 0); for (let i = 0; i < 3; i++) tag(7, A(El, cone(.045, .2, 4), hot, (i - 1) * .09, -.5, 0, PI, 0, (i - 1) * .4)); });
  return run({ g, B, H, k: 1 }, o);
}

// ---- lights and what holds them
const eyes2 = (p, x, y, z, r, m) => { for (const s of [-1, 1]) A(p, sph(r), m, s * x, y, z, 0, 0, s * .3, 1, 1.4, .5); };
// a plain wisp: a small light with a tail of sparks, and one thing of its own
export function wisp(o = {}) {
  const g = new THREE.Group(), c = o.c || '#bfe8ff', m = mat(c, 1), core = mat(o.core || '#ffffff', 1), dark = mat(o.eye || '#1a2a4a'), y = 1.45;
  const H = tag(5, J(g, 0, y, 0)); A(H, sph(.3), m, 0, 0, 0); A(H, sph(.21), core, 0, 0, .14); eyes2(H, .1, .02, .31, .05, dark); tag(7, A(H, cone(.18, .5, 6), m, 0, .36, -.08, -.3)); A(H, tor(.42, .02), core, 0, 0, 0, UP + .3, 0, .2);
  for (let i = 0; i < 7; i++) { const t = i / 6; tag(i < 3 ? 6 : 7, A(g, octa(.11 - t * .07), i % 2 ? m : core, Math.sin(i * 1.7) * .1, y - .34 - t * .95, -.12 - t * .5 + Math.cos(i * 2.1) * .05, i, i, 0, 1, 1.5, 1)); }
  A(g, cyl(.16, .2, .02, 8), m, 0, .02, -.3);
  return run({ g, H, m, core, y }, o);
}
const spireOn = e => { const st = mat('#dfe8f4'); for (let i = 0; i < 5; i++) A(e.H, cone(.07, i === 2 ? .6 : .34, 4), st, (i - 2) * .12, .36 + (i === 2 ? .14 : 0) - Math.abs(i - 2) * .05, 0, 0, 0, -(i - 2) * .2); A(e.H, tor(.31, .03), st, 0, .12, 0, UP); };
const galeOn = e => { for (let i = 0; i < 3; i++) tag(7, A(e.g, tor(.5 - i * .1, .025, PI * 1.4), mat('#eaf6ff'), 0, e.y + .1 - i * .3, 0, UP, 0, i * 2.1)); for (const s of [-1, 1]) tag(7, A(e.H, tor(.2, .025, PI * 1.2), mat('#eaf6ff'), s * .44, 0, 0, 0, UP, s)); };
const iceOn = e => { const ice = mat('#9fd8f0'), ice2 = mat('#e4f6ff'); ring(6, (a, i) => A(e.H, octa(.13), i % 2 ? ice : ice2, Math.sin(a) * .36, (i % 2 ? .1 : -.12), Math.cos(a) * .36 - .05, .3, a, 0, .6, 2 + (i % 2), .6), .5); A(e.H, cone(.09, .4, 4), ice2, 0, .5, 0); for (let i = 0; i < 3; i++) A(e.g, cone(.03, .2, 4), ice2, (i - 1) * .12, e.y - .5, 0, PI); };

// a jar with a fire shut inside it
export function jar(o = {}) {
  const g = new THREE.Group(), brass = mat('#c8963c'), brass2 = mat('#8a6424'), glass = mat('#cfeaf0'), f0 = mat('#ff5a1a', 1), f1 = mat('#ffb347', 1), f2 = mat('#ffe9a0', 1), dark = mat('#3a1408');
  for (let i = 0; i < 3; i++) { const a = i * 2.1; A(g, cyl(.06, .09, .3, 5), brass2, Math.sin(a) * .5, .13, Math.cos(a) * .5, Math.cos(a) * .3, 0, -Math.sin(a) * .3); A(g, sph(.08), brass, Math.sin(a) * .56, .05, Math.cos(a) * .56); }
  const B = J(g, 0, .28, 0); A(B, cyl(.7, .62, .14, 12), brass, 0, .07, 0); A(B, tor(.7, .04), glass, 0, .2, 0, UP); A(B, tor(.72, .035), glass, 0, 1.5, 0, UP); A(B, tor(.5, .05), brass, 0, 1.78, 0, UP);
  ring(4, a => A(B, box(.035, 1.3, .02), glass, Math.sin(a) * .71, .85, Math.cos(a) * .71, 0, a, 0), .8); A(B, box(.05, .9, .02), mat('#ffffff'), -.4, 1.0, .58, 0, -.6, .05);
  A(B, lathe([[.72, 1.5], [.6, 1.7], [.5, 1.78]], 12), glass, 0, 0, 0);
  A(B, cyl(.54, .5, .16, 10), brass2, 0, 1.86, 0); A(B, cyl(.3, .36, .1, 8), brass, 0, 1.98, 0); A(B, tor(.14, .035), brass, 0, 2.12, 0); A(B, box(.12, .5, .06), brass2, .56, 1.7, 0, 0, 0, -.3); A(B, sph(.07), brass, .64, 1.48, 0);
  // the fire, pressed against the glass
  const H = tag(5, J(B, 0, .2, 0)); tag(7, A(H, lathe([[.02, 0], [.44, .14], [.52, .5], [.4, .9], [.2, 1.2]], 9), f0, 0, 0, 0)); A(H, sph(.34), f1, 0, .6, .2, 0, 0, 0, 1, 1.2, .8); A(H, sph(.2), f2, 0, .56, .42, 0, 0, 0, 1, 1.3, .5);
  eyes2(H, .15, .78, .5, .07, dark); A(H, box(.2, .05, .04), dark, 0, .5, .56, 0, 0, 0);
  for (let i = 0; i < 4; i++) tag(7, A(H, cone(.13, .44, 5), i % 2 ? f1 : f0, (i - 1.5) * .22, 1.14, -.05, 0, 0, -(i - 1.5) * .2));
  for (const s of [-1, 1]) { const P = tag(s > 0 ? 4 : 3, J(B, s * .34, .86, .5)); A(P, sph(.11), f1, 0, 0, .1, 0, 0, 0, 1, 1, .5); for (let i = 0; i < 3; i++) A(P, cone(.04, .16, 4), f2, (i - 1) * .07, .14, .12, 0, 0, -(i - 1) * .3); }
  return run({ g, B, H }, o);
}

// a lens in a frame: n small lenses on arms round one great one, a point of fire where they meet
export function lens(o = {}) {
  const g = new THREE.Group(), fr = mat(o.frame || '#c8963c'), fr2 = mat(shade(o.frame || '#c8963c', .66)), gl = mat(o.glass || '#f4e4a8'), hot = mat('#ffffff', 1), fire = mat(o.fire || '#ffb347', 1), k = o.k || 1;
  ring(3, a => { A(g, cyl(.05, .07, 1.1, 6), fr2, Math.sin(a) * .42, .5, Math.cos(a) * .42, Math.cos(a) * .5, 0, -Math.sin(a) * .5); A(g, sph(.09), fr, Math.sin(a) * .7, .06, Math.cos(a) * .7); }, .5);
  const B = J(g, 0, 1.0, 0); A(B, sph(.16), fr); A(B, cyl(.07, .07, .34, 6), fr2, 0, .2, 0);
  A(B, tor(.78 * k, .05, PI), fr2, 0, 1.12, 0, 0, 0, PI); for (const s of [-1, 1]) A(B, sph(.09), fr, s * .78 * k, 1.12, 0);
  const H = tag(5, J(B, 0, 1.12, 0, o.tilt ?? -.12, 0, 0)); A(H, tor(.68 * k, .09), fr, 0, 0, 0); A(H, cyl(.64 * k, .64 * k, .07, 16), gl, 0, 0, 0, UP); A(H, sph(.26 * k), hot, 0, 0, .02, 0, 0, 0, 1, 1, .2); A(H, sph(.5 * k), mat(o.glass2 || '#ffe9a0'), 0, 0, 0, 0, 0, 0, 1, 1, .1); A(H, box(.05, .5 * k, .02), mat('#ffffff'), -.36 * k, .2 * k, .045, 0, 0, .5);
  ring(8, a => A(H, box(.07, .12, .16), fr2, Math.sin(a) * .68 * k, Math.cos(a) * .68 * k, 0, 0, 0, -a));
  eyes2(H, .2 * k, .1, .09, .07 * k, mat('#7a3a08'));
  // the beam and the point where it lands
  tag(7, A(H, cone(.3 * k, 1.0, 8), mat('#ffe9a0', 1), 0, 0, .56, UP)); tag(7, A(H, octa(.14), hot, 0, 0, 1.12)); for (let i = 0; i < 3; i++) tag(7, A(H, cone(.06, .24, 4), fire, (i - 1) * .1, .16, 1.12, 0, 0, -(i - 1) * .4));
  return run({ g, B, H, k, fr, fr2, gl, hot, fire }, o);
}
// the Burning Lens: the frame itself is alight, the glass is cracked, and three lesser lenses feed it
const burning = e => { const { H, k, fr, fr2, gl, hot } = e; ring(12, (a, i) => tag(7, A(H, cone(.1, .34 + (i % 3) * .14, 5), mat(FL[1 + i % 3], 1), Math.sin(a) * .8 * k, Math.cos(a) * .8 * k, 0, 0, 0, -a)));
  for (const [x, y, rz, l] of [[.1, .2, .5, .5], [-.2, -.1, -.7, .4], [.24, -.26, 1.2, .3]]) A(H, box(.025, l, .02), mat('#7a3a08'), x, y, .06, 0, 0, rz);
  ring(3, (a, i) => { const P = tag(i ? (i > 1 ? 4 : 3) : 7, J(e.B, Math.sin(a) * 1.25, 1.12 + Math.cos(a) * 1.25, .2)); A(P, tor(.24, .04), fr, 0, 0, 0); A(P, cyl(.22, .22, .04, 10), gl, 0, 0, 0, UP); A(P, sph(.1), hot, 0, 0, .02, 0, 0, 0, 1, 1, .3); A(P, cyl(.03, .03, .62, 5), fr2, -Math.sin(a) * .5, -Math.cos(a) * .5, -.1, 0, 0, -a); }, PI); };

// a red lamp on an iron post: a signal that means stop
export function redlight(o = {}) {
  const g = new THREE.Group(), iron = mat('#5a5654'), iron2 = mat('#3a3636'), ash = mat('#9a948e'), red = mat('#ff2a1a', 1), red2 = mat('#ff8a6a', 1);
  A(g, cyl(.5, .62, .16, 8), iron2, 0, .08, 0); for (let i = 0; i < 5; i++) A(g, sph(.12 + (i % 2) * .05), ash, Math.sin(i * 1.3) * .6, .06, Math.cos(i * 1.3) * .6, 0, 0, 0, 1, .5, 1);
  const B = J(g, 0, .16, 0); A(B, cyl(.07, .1, 1.5, 6), iron, 0, .75, 0, 0, 0, .04); A(B, tor(.11, .03), iron2, 0, .5, 0, UP); A(B, tor(.1, .03), iron2, .03, 1.1, 0, UP); A(B, tor(.34, .05, PI * .9), iron, .28, 1.52, 0, 0, 0, .3);
  const H = tag(5, J(B, .5, 1.52, 0)); A(H, tor(.07, .02), iron2, 0, .02, 0); A(H, cone(.34, .22, 6), iron, 0, -.12, 0); A(H, cyl(.28, .28, .56, 8), red, 0, -.5, 0); A(H, cyl(.3, .3, .07, 8), iron, 0, -.8, 0); A(H, cyl(.3, .3, .05, 8), iron, 0, -.22, 0);
  ring(4, a => A(H, box(.04, .56, .04), iron2, Math.sin(a) * .29, -.5, Math.cos(a) * .29), .8); A(H, sph(.17), red2, 0, -.5, .2, 0, 0, 0, 1, 1.2, .5); A(H, box(.34, .1, .08), iron, 0, -.32, .27, .5); A(H, cone(.06, .2, 4), iron2, 0, -.92, 0, PI);
  eyes2(H, .08, -.46, .3, .035, mat('#3a0804'));
  arms(B, .1, 1.05, { len: .4, rz: .9, bend: -.8 }, (Sh, El, s) => { A(Sh, cyl(.035, .045, .4, 5), iron, 0, -.2, 0); A(El, sph(.05), iron2); A(El, cyl(.03, .04, .36, 5), iron, 0, -.18, 0); A(El, box(.3, .24, .03), s > 0 ? red : iron2, 0, -.46, 0); A(El, box(.34, .04, .04), iron2, 0, -.34, 0); });
  for (let i = 0; i < 4; i++) tag(7, A(g, octa(.04), red2, .5 + Math.sin(i * 2) * .3, .5 - i * .1, .3 + Math.cos(i * 2) * .2));
  return run({ g, B, H }, o);
}

// a heap of lamps. n lamps, melt 0..1; a great lamp on top is its head and two strings of lamps its arms
export function hoard(o = {}) {
  const g = new THREE.Group(), fc = o.frame || '#c8963c', lit = o.lit || '#ffd27a', melt = o.melt || 0, n = o.n || 22, fr = mat(fc), fr2 = mat(shade(fc, .66));
  A(g, lathe([[1.0, 0], [.9, .2], [.6, .6], [.3, .9], [.01, 1.0]], 10), mat(shade(fc, .5)), 0, 0, 0, 0, 0, 0, 1, 1 - melt * .2, 1);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.4, r = (1 - t) * .86 + .06, y = t * .95 * (1 - melt * .2) + .02, s = .34 - t * .08 + rnd() * .08; lamp(g, Math.sin(a) * r, y, Math.cos(a) * r, s, i % 3 ? fc : shade(fc, .7), (i % 4 === 3 && melt) || (i % 7 === 6) ? null : (o.lits ? o.lits[i % o.lits.length] : lit), a + rnd(), (rnd() - .5) * (.9 + melt), melt * (.4 + rnd() * .6)); }
  if (melt) ring(9, (a, i) => { A(g, sph(.2 + (i % 3) * .06), fr2, Math.sin(a) * 1.0, .04, Math.cos(a) * 1.0, 0, 0, 0, 1.3, .3, 1.3); A(g, cone(.08, .4, 4), fr, Math.sin(a) * .7, .5, Math.cos(a) * .7, PI); });
  const B = J(g, 0, 1.0 * (1 - melt * .2), 0), H = tag(5, J(B, 0, 0, 0, 0, 0, melt * .25)); lamp(H, 0, 0, 0, .78, fc, lit, 0, 0, melt * .5); eyes2(H, .1, .42 * (1 - melt * .2), .2, .05, mat('#5a3008')); tag(7, A(H, cone(.1, .3, 5), mat('#ffe9a0', 1), 0, 1.28 * (1 - melt * .25), 0));
  arms(B, .5, .0, { len: .42, rz: 1.0, bend: -.6 }, (Sh, El, s) => { A(Sh, cyl(.025, .025, .42, 4), fr2, 0, -.21, 0); lamp(Sh, 0, -.36, 0, .2, fc, lit, .4, PI, melt); A(El, cyl(.025, .025, .4, 4), fr2, 0, -.2, 0); lamp(El, 0, -.4, 0, .26, fc, lit, 0, PI, melt); });
  return run({ g, B, H, fr, fr2 }, o);
}

// a shard of a fallen star, point down in the ground it struck
export function star(o = {}) {
  const g = new THREE.Group(), c = mat(o.c || '#ffe9a0', 1), c2 = mat(o.c2 || '#ffd34d', 1), w = mat('#ffffff', 1), rock = mat('#3a3640'), rock2 = mat('#5a5464'), n = o.n || 1;
  A(g, lathe([[.9, 0], [.8, .16], [.5, .22], [.3, .08], [.01, .06]], 9), rock, 0, 0, 0); ring(7, (a, i) => A(g, octa(.14 + (i % 2) * .06), i % 2 ? rock : rock2, Math.sin(a) * .8, .14, Math.cos(a) * .8, i, a, 0, 1, .7, 1)); A(g, cyl(.3, .3, .03, 8), c2, 0, .1, 0);
  const B = J(g, 0, .1, 0), H = tag(5, J(B, 0, 0, 0, 0, 0, o.lean ?? .12));
  A(H, octa(.4), c, 0, 1.05, 0, 0, .4, 0, .9, 2.6, .7); A(H, octa(.26), w, 0, 1.15, .14, 0, .4, 0, .8, 2.2, .5); eyes2(H, .11, 1.3, .3, .05, mat('#7a5a08'));
  for (let i = 1; i < n; i++) { const a = i * 2.3, l = 1.6 - (i % 3) * .3; A(H, octa(.22), i % 2 ? c2 : c, Math.sin(a) * .34, .7 + (i % 3) * .2, Math.cos(a) * .3, Math.cos(a) * .4, a, -Math.sin(a) * .5, .8, l * 1.6, .6); }
  ring(o.rays || 4, (a, i) => tag(7, A(H, cone(.035, .5 + (i % 2) * .3, 4), w, Math.sin(a) * .5, 1.2 + Math.cos(a) * .7, -.05, 0, 0, -a)));
  ring(o.bits || 5, (a, i) => tag(7, A(g, octa(.06 + (i % 2) * .03), i % 2 ? c : w, Math.sin(a) * .9, .7 + (i % 3) * .4, Math.cos(a) * .9, i, i, 0)), .3);
  return run({ g, B, H, c, c2, w, rock, rock2 }, o);
}
// The Fallen: a whole star come down, wearing the ring it fell with and reaching with two long shards
const fallen = e => { const { g, H, c, c2, w } = e; tag(7, A(H, tor(.86, .035), c2, 0, 1.2, 0, UP + .35, 0, .2)); tag(7, A(H, tor(.7, .025), w, 0, 1.2, 0, UP - .5, 0, -.3));
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(H, s * .46, 1.5, 0, 0, 0, s * 1.9)); A(Sh, octa(.14), c, 0, -.4, 0, 0, 0, 0, .8, 3.4, .6); A(Sh, octa(.08), w, 0, -.9, 0, 0, 0, 0, .8, 2.4, .6); } A(H, cone(.1, .5, 4), w, 0, 2.3, 0); };

// a prism on a stand, the light inside it thrown out in its colours
export function prism(o = {}) {
  const g = new THREE.Group(), sil = mat('#c9d2e0'), sil2 = mat('#8a94a8'), w = mat('#ffffff', 1), pale = mat('#cfe6f4'), RB = ['#ff5a5a', '#ffb347', '#fff07a', '#7ae08a', '#6ab8ff', '#b07aff'];
  ring(3, a => { A(g, cyl(.04, .06, .9, 5), sil2, Math.sin(a) * .34, .42, Math.cos(a) * .34, Math.cos(a) * .5, 0, -Math.sin(a) * .5); A(g, sph(.07), sil, Math.sin(a) * .56, .05, Math.cos(a) * .56); }); A(g, cyl(.2, .14, .12, 6), sil, 0, .86, 0);
  const B = J(g, 0, .92, 0), H = tag(5, J(B, 0, .78, 0, 0, .5, 0)); A(H, cyl(.5, .5, 1.3, 3), pale, 0, 0, 0); ring(3, a => A(H, box(.3, .8, .02), w, Math.sin(a + PI / 3) * .28, 0, Math.cos(a + PI / 3) * .28, 0, a + PI / 3, 0));
  ring(3, a => A(H, cyl(.03, .03, 1.34, 4), sil, Math.sin(a) * .5, 0, Math.cos(a) * .5)); for (const y of [-.66, .66]) { A(H, cyl(.54, .54, .05, 3), sil, 0, y, 0); } A(H, cone(.12, .3, 4), sil, 0, .86, 0); A(H, octa(.08), w, 0, 1.08, 0);
  eyes2(H, .1, .1, .27, .045, mat('#3a4a7a'));
  for (let i = 0; i < 6; i++) tag(7, A(B, box(.07, .05, 1.1 + (i % 2) * .15), mat(RB[i], 1), .0, .5 + i * .11, .95, -(i - 2.5) * .1, .1, 0));
  tag(7, A(B, box(.06, .06, .8), w, 0, .78, -.8, 0, .1, 0));
  return run({ g, B, H }, o);
}

// lights swallowed whole: a belly of dark ribs with the lights still burning inside it and a mouth on top
export function gullet(o = {}) {
  const g = new THREE.Group(), hide = mat('#2a2030'), hide2 = mat('#4a3a52'), bone = mat('#d8ccb0'), gold = mat('#ffd34d', 1), w = mat('#fff3c4', 1), gum = mat('#7a2a3a');
  A(g, cyl(.6, .8, .2, 9), hide, 0, .1, 0); ring(5, a => A(g, cone(.12, .5, 5), hide2, Math.sin(a) * .7, .1, Math.cos(a) * .7, UP * Math.cos(a) * 1.0, 0, -UP * Math.sin(a) * 1.0));
  const B = J(g, 0, .2, 0); ring(10, (a, i) => { const Rb = J(B, 0, .78, 0, 0, a, 0); A(Rb, tor(.74, .06, PI * .92), i % 2 ? hide : hide2, 0, 0, 0, 0, UP, -UP * .92); });
  A(B, sph(.3), hide, 0, .1, 0, 0, 0, 0, 1.6, .6, 1.6);
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + rnd() * .34; tag(7, A(B, sph(.14 + rnd() * .1), i % 3 ? gold : w, Math.sin(a) * r, .4 + rnd() * .8, Math.cos(a) * r)); }
  const H = tag(5, J(B, 0, 1.5, 0)); A(H, tor(.46, .12), gum, 0, 0, 0, UP); ring(9, (a, i) => A(H, cone(.06, .26, 4), bone, Math.sin(a) * .4, .14, Math.cos(a) * .4, -Math.cos(a) * .5, 0, Math.sin(a) * .5)); A(H, cyl(.36, .36, .04, 9), gold, 0, -.04, 0); tag(7, A(H, sph(.12), w, .1, .3, 0)); tag(7, A(H, sph(.08), gold, -.14, .52, .1));
  for (const s of [-1, 1]) A(H, sph(.07), w, s * .3, -.1, .46);
  arms(B, .72, 1.0, { len: .5, rz: .5, bend: -.7 }, (Sh, El, s) => { A(Sh, cone(.13, .56, 6), hide2, 0, -.22, 0, PI); A(El, cone(.1, .5, 6), hide, 0, -.2, 0, PI); A(El, sph(.12), s > 0 ? gold : w, 0, -.5, .04); for (let i = 0; i < 3; i++) A(El, cone(.03, .2, 4), bone, (i - 1) * .1, -.44, .12, UP + .6, 0, (i - 1) * .4); });
  return run({ g, B, H }, o);
}

// everything he ate: a slumped giant made of the things, a cracked great lantern for a head
export function glut(o = {}) {
  const g = new THREE.Group(), dk = mat('#3a3038'), dk2 = mat('#5a4a52'), gold = mat('#e8bd4c'), bone = mat('#d8ccb0'), steel = mat('#aab4c4'), wood = mat('#6b4a2a'), lit = mat('#ffd27a', 1), w = mat('#fff3c4', 1), red = mat('#a3323a');
  A(g, lathe([[1.1, 0], [1.0, .3], [.8, .8], [.62, 1.2], [.5, 1.45], [.01, 1.5]], 10), dk, 0, 0, 0, 0, 0, 0, 1, 1, .85);
  // things, sticking out of him
  lamp(g, .7, .1, .5, .3, '#c8963c', '#ffd27a', .4, .5); lamp(g, -.8, .2, .3, .26, '#8a6424', null, 1, -.7); lamp(g, .2, .7, .68, .28, '#c8963c', '#ffd27a', 0, .2); lamp(g, -.5, 1.0, .5, .22, '#c8963c', '#ffb347', 2, -.3); lamp(g, .6, 1.0, -.3, .26, '#8a6424', '#ffd27a', 1, .6);
  A(g, tor(.2, .05), gold, -.3, .5, .78, .3, 0, 0); ring(5, a => A(g, cone(.04, .14, 4), gold, -.3 + Math.sin(a) * .2, .5 + Math.cos(a) * .2, .82, .3, 0, -a));                         // a crown
  A(g, box(.08, 1.1, .03), steel, .95, .7, .1, 0, 0, -.5); A(g, box(.3, .06, .06), gold, .72, .3, .1, 0, 0, -.5);                                                                         // a sword
  A(g, cyl(.34, .34, .06, 10), wood, -.9, .7, -.1, 0, 0, 1.2); A(g, sph(.1), steel, -.95, .72, -.1);                                                                                       // a shield
  for (const [x, y, z, rz] of [[.4, .3, .8, .4], [-.6, .34, .7, -.9], [0, 1.2, .5, 1.4]]) { A(g, cyl(.035, .035, .44, 5), bone, x, y, z, 0, 0, rz); for (const t of [-1, 1]) A(g, sph(.06), bone, x - Math.sin(rz) * .22 * t, y + Math.cos(rz) * .22 * t, z); }
  A(g, box(.24, .3, .2), red, .3, .14, .9, 0, .3, 0); A(g, box(.26, .06, .22), gold, .3, .3, .9, 0, .3, 0);                                                                                  // a strongbox
  A(g, cyl(.07, .07, .4, 6), mat('#f4e8c8'), -.2, 1.5, .3); tag(7, A(g, cone(.05, .14, 4), lit, -.2, 1.78, .3));                                                                             // a candle
  for (let i = 0; i < 6; i++) A(g, box(.05, .3 + (i % 3) * .1, .02), lit, Math.sin(i * 1.1) * .7, .5 + (i % 3) * .3, Math.cos(i * 1.1) * .6 + .1, 0, i * 1.1, (i % 2 ? .4 : -.3));         // light through the seams
  const B = J(g, 0, 1.45, 0), H = tag(5, J(B, 0, 0, .1, .1, 0, -.1)); lamp(H, 0, 0, 0, .8, '#8a6424', '#fff3c4'); A(H, box(.03, .4, .02), dk, .1, .44, .2, 0, 0, .5); A(H, box(.03, .3, .02), dk, -.08, .3, .2, 0, 0, -.7); eyes2(H, .1, .46, .2, .05, mat('#5a3008'));
  A(H, box(.3, .1, .04), dk, 0, .22, .2); for (let i = 0; i < 4; i++) A(H, cone(.03, .1, 4), bone, (i - 1.5) * .07, .25, .22, PI);
  arms(B, .78, -.2, { len: .62, rz: .35, bend: -.4 }, (Sh, El, s) => { A(Sh, sph(.3), dk2, 0, 0, 0); A(Sh, cyl(.16, .2, .62, 6), dk, 0, -.3, 0); lamp(Sh, s * .12, -.4, .14, .22, '#c8963c', '#ffd27a', 0, s * .4); A(El, sph(.2), dk2); A(El, cyl(.2, .26, .6, 6), dk, 0, -.3, 0); A(El, sph(.3), dk2, 0, -.68, 0, 0, 0, 0, 1, .8, 1);
    for (let i = 0; i < 3; i++) A(El, cone(.07, .3, 4), i === 1 ? gold : bone, (i - 1) * .16, -.92, .1, PI); if (s > 0) A(El, tor(.24, .04), gold, 0, -.4, 0, UP); });
  return run({ g, B, H }, o);
}

// heat with nothing to burn: rings of shimmer climbing off a scorched plate round one white bar
export function heat(o = {}) {
  const g = new THREE.Group(), w = mat('#ffffff', 1), y1 = mat('#fff3c4', 1), y2 = mat('#ffd34d', 1), or = mat('#ffa23a', 1), blk = mat('#2a2422'), blk2 = mat('#4a3e38');
  A(g, cyl(.9, 1.0, .1, 9), blk, 0, .05, 0); ring(8, (a, i) => { A(g, box(.04, .02, .6), or, Math.sin(a) * .5, .11, Math.cos(a) * .5, 0, a, 0); A(g, octa(.12), blk2, Math.sin(a + .3) * .95, .1, Math.cos(a + .3) * .95, 0, a, 0, 1, .5, 1); });
  const B = J(g, 0, .1, 0); A(B, cyl(.08, .14, 1.9, 6), w, 0, .95, 0);
  for (let i = 0; i < 7; i++) { const t = i / 6; tag(7, A(B, tor(.62 - t * .34 + (i % 2) * .08, .04 - t * .015), [or, y2, y1][i % 3], Math.sin(i * 1.9) * .06, .25 + t * 1.45, Math.cos(i * 1.9) * .06, UP + Math.sin(i * 1.3) * .14, 0, Math.cos(i) * .14)); }
  const H = tag(5, J(B, 0, 1.9, 0)); A(H, octa(.2), w, 0, .1, 0, 0, 0, 0, 1, 1.6, 1); for (const s of [-1, 1]) A(H, box(.12, .03, .03), mat('#7a3a08'), s * .09, .12, .13, 0, 0, s * .4); tag(7, A(H, cone(.07, .4, 4), y1, 0, .56, 0));
  arms(B, .3, 1.5, { len: .5, rz: .7, bend: -.5 }, (Sh, El, s) => { for (let i = 0; i < 3; i++) tag(7, A(Sh, tor(.12 - i * .02, .025), y2, 0, -.1 - i * .16, 0, UP)); for (let i = 0; i < 3; i++) tag(7, A(El, tor(.09 - i * .02, .02), y1, 0, -.08 - i * .15, 0, UP)); A(El, octa(.08), w, 0, -.52, 0); });
  return run({ g, B, H }, o);
}

// =============================== water ===============================
const shell = (p, x, y, z, s, c = '#f0d8c0', ry = 0) => { const L = J(p, x, y, z, .3, ry, .2); A(L, sph(s), mat(c), 0, 0, 0, 0, 0, 0, 1, .5, 1); for (let i = 0; i < 4; i++) A(L, box(s * .08, s * .1, s * 1.6), mat(shade(c, .75)), (i - 1.5) * s * .42, s * .2, 0, 0, (i - 1.5) * .25, 0); };
const whelk = (p, x, y, z, s, c = '#e8c8a8', rz = .5) => { const L = J(p, x, y, z, 0, 0, rz); for (let i = 0; i < 4; i++) A(L, sph(s * (1 - i * .22)), mat(i % 2 ? shade(c, .8) : c), 0, i * s * .62, 0, 0, 0, 0, 1, .7, 1); A(L, cone(s * .2, s * .5, 5), mat(c), 0, s * 2.5, 0); };
const kelp = (p, x, y, z, l, c = '#3a6a3a', rz = 0, rx = 0) => { const L = tag(7, J(p, x, y, z, rx, 0, rz)); for (let i = 0; i < 4; i++) { A(L, box(.11, l / 4 * 1.1, .03), mat(i % 2 ? c : shade(c, 1.3)), Math.sin(i * 1.4) * .05, -i * l / 4 - l / 8, 0, 0, 0, Math.sin(i * 1.4) * .3); if (i % 2) A(L, sph(.05), mat(shade(c, 1.5)), .07, -i * l / 4, .02); } };
const starfish = (p, x, y, z, s, c = '#e8744a') => { const L = J(p, x, y, z, UP - .3, 0, .4); ring(5, a => A(L, cone(s * .3, s, 4), mat(c), Math.sin(a) * s * .5, Math.cos(a) * s * .5, 0, 0, 0, -a)); A(L, sph(s * .3), mat(shade(c, 1.2)), 0, 0, 0, 0, 0, 0, 1, 1, .5); };

// ---- a wave that stands up and does not fall
export function wave(o = {}) {
  const g = new THREE.Group(), cc = o.c || '#2e7a9a', c = mat(cc), c2 = mat(o.c2 || '#5ab0c8'), deep = mat(o.deep || shade(cc, .7)), foam = mat(o.foam || '#eef8fa', o.foamGlow ? 1 : 0), k = o.bulk || 1, tall = o.tall || 1, dark = mat(o.eye || '#0e2a3a', o.eyeGlow ? 1 : 0);
  A(g, cyl(.92 * k, 1.02 * k, .06, 12), deep, 0, .03, 0); ring(9, (a, i) => A(g, sph(.13 + (i % 3) * .04), foam, Math.sin(a) * .9 * k, .06, Math.cos(a) * .9 * k, 0, 0, 0, 1, .5, 1));
  const B = J(g, 0, .06, 0, .1, 0, 0); B.scale.y = tall;
  A(B, lathe([[.02, 0], [.72, .04], [.66, .3], [.54, .8], [.44, 1.3], [.36, 1.66]], 10), c, 0, 0, 0, 0, 0, 0, k, 1, k * .9);
  A(B, lathe([[.02, .1], [.5, .16], [.44, .6], [.34, 1.1], [.24, 1.5]], 9), c2, 0, 0, .2 * k, 0, 0, 0, k, 1, k * .8);
  for (let i = 0; i < 4; i++) A(B, tor((.5 - i * .07) * k, .035, PI * .7), foam, 0, .36 + i * .3, .26 * k, UP, 0, PI * .15 + (i % 2) * .5 - .25);
  A(B, lathe([[.3, 0], [.5, .5], [.2, 1.3]], 6), deep, 0, .15, -.4 * k, .12, 0, 0, k, 1, .6);
  chest(B, o, .5 * k, 1.02, .5 * k);
  arms(B, .5 * k, 1.3, { len: .5, rz: o.armRz ?? .35, bend: o.bend ?? -.4 }, (Sh, El, s) => { A(Sh, sph(.2 * k), c2); A(Sh, cone(.17 * k, .6, 7), c, 0, -.22, 0, PI); A(El, sph(.13 * k), c2); A(El, cone(.14 * k, .5, 7), c2, 0, -.2, 0, PI); wrist(El, o, .12 * k);
    for (let i = 0; i < 4; i++) A(El, sph(.085 * k), foam, Math.sin(i * 1.57) * .08 * k, -.52 + (i % 2) * .06, Math.cos(i * 1.57) * .08 * k); });
  const R = .34 * k, H = tag(5, J(B, 0, 1.56, .0, 0, o.turn ?? .1, 0)); H.scale.y = 1 / tall;
  A(H, tor(R * .86, R * .62, PI * 1.25), c, 0, R * .5, R * .5, 0, UP, 0, 1, 1, 1.5); A(H, tor(R * .86, R * .4, PI * 1.0), c2, 0, R * .5, R * .62, 0, UP, 0, 1, 1, 1.3);
  for (let i = 0; i < 7; i++) A(H, sph(R * (.26 + (i % 2) * .1)), foam, (i - 3) * R * .34, R * (.3 - Math.abs(i - 3) * .03), R * (1.5 - Math.abs(i - 3) * .06));
  for (let i = 0; i < 5; i++) A(H, sph(R * .2), foam, (i - 2) * R * .44, R * 1.4, R * 1.0);
  for (let i = 0; i < 4; i++) tag(7, A(H, sph(R * .14), foam, (i - 1.5) * R * .5, R * (1.9 + (i % 2) * .3), R * .7));
  for (const s of [-1, 1]) A(H, sph(R * .19), dark, s * R * .36, -R * .38, R * 1.02, 0, 0, s * .3, 1, 1.4, .5);
  return run({ g, B, H, k, R, c, c2, deep, foam }, o);
}
const brine = e => { const { g, B, H, R } = e; shell(B, -.4, .5, .5, .16, '#f0d8c0', .4); shell(B, .3, .98, .46, .12, '#f4c8b0', -.3); whelk(B, .5, .3, .3, .11, '#e8c8a8', -.6); whelk(g, -.86, .1, .5, .13, '#d8b898', 1.2); starfish(B, .1, .62, .64, .18); shell(g, .8, .12, .56, .15, '#e8e0d0', 1);
  kelp(H, -R * .9, R * 1.2, 0, .9, '#3a6a3a', .2); kelp(H, R * .9, R * 1.3, -.1, 1.1, '#2e5a34', -.25); kelp(B, 0, 1.4, -.5, 1.2, '#3a6a3a', 0, -.2); kelp(B, -.5, 1.2, -.2, .8, '#2e5a34', .3); };
// the Moontide rises toward the moon it carries over its head
const moon = e => { const { H, R, B } = e, m = mat('#fff7d8', 1); const M = tag(7, J(H, 0, R * 3.3, 0)); A(M, tor(R * 1.0, R * .2, PI * 1.25), m, 0, 0, 0, 0, 0, PI * .6); for (let i = 0; i < 3; i++) A(M, octa(R * .1), mat('#ffffff', 1), R * (.2 + i * .34), R * (.5 - i * .5), 0);
  for (let i = 0; i < 5; i++) A(B, tor(.2, .02), m, 0, .3 + i * .26, .34 + i * .04, UP - .3, 0, 0, 1.6 - i * .16, 1, 1); };
// a tide of quicksilver: drops flung off the crest, and lesser swells with faces rising round its foot
const quick = e => { const { g, H, R, c2, foam } = e; ring(7, (a, i) => tag(7, A(H, sph(R * (.14 + (i % 2) * .07)), foam, Math.sin(a) * R * 1.5, R * (1.9 + (i % 3) * .3), Math.cos(a) * R * 1.0)));
  for (const [x, z, s] of [[-1.0, .5, .3], [1.05, .3, .36], [.3, .95, .24], [-.6, -.8, .28]]) { A(g, sph(s), c2, x, s * .7, z, 0, 0, 0, 1, 1.3, 1); A(g, sph(s * .7), e.c, x, s * 1.7, z); for (const t of [-1, 1]) A(g, sph(s * .13), mat('#b07aff', 1), x + t * s * .28, s * 1.75, z + s * .62); } };

// ---- frost: shards of ice hung round a cold core
export function frost(o = {}) {
  const g = new THREE.Group(), ice = mat(o.c || '#9fd8f0'), ice2 = mat(o.c2 || '#e4f6ff'), ice3 = mat(o.c3 || '#5aa0c8'), cold = mat(o.core || '#cfefff', 1), w = mat('#ffffff', 1), k = o.bulk || 1;
  A(g, cyl(.8, .9, .04, 9), ice2, 0, .02, 0); ring(6, (a, i) => A(g, cone(.09, .3 + (i % 2) * .2, 4), i % 2 ? ice : ice2, Math.sin(a) * .7, .16, Math.cos(a) * .7, Math.cos(a) * .5, 0, -Math.sin(a) * .5));
  const B = J(g, 0, .2, 0); A(B, sph(.27 * k), cold, 0, 1.05, 0); A(B, sph(.17 * k), w, 0, 1.05, .16 * k);
  for (let i = 0; i < 4; i++) A(B, octa(.14 * k), [ice, ice2, ice3][i % 3], Math.sin(i * 1.6) * .16, .3 + (i % 2) * .1, Math.cos(i * 1.6) * .16, 0, i, 0, .7, 2.6, .7);
  ring(7, (a, i) => { const front = Math.cos(a) > .5; A(B, octa(.2 * k), [ice, ice2, ice3][i % 3], Math.sin(a) * .52 * k, 1.05 + (i % 3 - 1) * .16, Math.cos(a) * .5 * k, Math.cos(a) * .3, a, -Math.sin(a) * .3, .55, front ? 1.6 : 2.5 + (i % 2) * .6, .55); }, .45);
  ring(5, (a, i) => tag(7, A(B, octa(.07), ice2, Math.sin(a) * .85, .6 + (i % 3) * .5, Math.cos(a) * .85, i, i, 0, .6, 1.8, .6)), .2);
  chest(B, o, .5 * k, 1.05, .5 * k);
  arms(B, .62 * k, 1.3, { len: .5, rz: .3 }, (Sh, El, s) => { A(Sh, octa(.2 * k), ice, 0, -.2, 0, 0, .4, 0, .7, 1.9, .7); A(Sh, octa(.12 * k), ice2, s * .1, -.05, 0, 0, 0, s * .8, .7, 1.8, .7); A(El, sph(.08), cold); A(El, octa(.17 * k), ice2, 0, -.26, 0, 0, .2, 0, .7, 1.9, .7); wrist(El, o, .13 * k, -.22); for (let i = 0; i < 3; i++) A(El, cone(.04, .3, 4), ice3, (i - 1) * .09, -.6, 0, PI, 0, (i - 1) * .3); });
  const R = .22 * k, H = tag(5, J(B, 0, 1.56, .04)); A(H, octa(R * 1.5), ice, 0, R, 0, 0, .78, 0, .9, 1.2, .8); A(H, octa(R), ice2, 0, R * 1.05, R * .5, 0, .78, 0, .9, 1.1, .5);
  for (const s of [-1, 1]) A(H, sph(R * .2), mat(o.eye || '#2a6aff', 1), s * R * .36, R * 1.1, R * .98, 0, 0, s * .3, 1.2, .8, .5);
  for (let i = 0; i < 5; i++) A(H, cone(R * .26, R * (i === 2 ? 2.4 : 1.5), 4), i % 2 ? ice2 : ice3, (i - 2) * R * .5, R * 2.4 - Math.abs(i - 2) * R * .3, -R * .2, -.15, 0, -(i - 2) * .25);
  return run({ g, B, H, k, R, ice, ice2, ice3, cold, w }, o);
}
// ---- the heart of a glacier: a berg with something beating in the cleft
export function glacier(o = {}) {
  const g = new THREE.Group(), ice = mat('#9fd8f0'), ice2 = mat('#e4f6ff'), ice3 = mat('#5aa0c8'), ice4 = mat('#3a7aa8'), snow = mat('#ffffff'), heart = mat('#7ae8ff', 1), w = mat('#ffffff', 1);
  A(g, cyl(1.0, 1.1, .05, 9), ice2, 0, .03, 0);
  const B = J(g, 0, .05, 0); for (const [x, y, z, sx, sy, sz, ry, rz, m] of [[-.45, .85, 0, .62, 1.7, .8, .3, .08, ice], [.45, .8, 0, .62, 1.6, .8, -.3, -.1, ice3], [0, .5, -.4, 1.2, 1.0, .5, 0, 0, ice4], [-.3, 1.75, -.1, .5, .5, .6, .5, .2, ice2], [.34, 1.62, -.1, .46, .5, .6, -.4, -.2, ice]]) A(B, box(sx, sy, sz), m, x, y, z, 0, ry, rz);
  A(B, box(.5, 1.3, .1), ice4, 0, .8, .1); const Hh = tag(7, J(B, 0, .95, .3)); Hh.scale.set(1.7, 1.7, 1.2); A(Hh, cone(.2, .3, 6), heart, 0, -.1, 0, PI, 0, 0, 1, 1, .7); for (const s of [-1, 1]) A(Hh, sph(.13), heart, s * .09, .08, 0, 0, 0, 0, 1, 1, .8); A(Hh, sph(.07), w, 0, .04, .1);
  for (const [x, y, rz] of [[-.16, 1.3, .5], [.18, 1.2, -.6], [-.14, .5, -.4], [.16, .46, .5]]) A(B, box(.04, .3, .03), heart, x, y, .42, 0, 0, rz);
  for (const [x, y, z, r] of [[-.4, 1.98, -.1, .3], [.34, 1.86, -.1, .28], [0, 1.72, -.2, .26]]) A(B, sph(r), snow, x, y, z, 0, 0, 0, 1.2, .4, 1.2);
  for (let i = 0; i < 7; i++) A(B, cone(.05, .2 + (i % 3) * .12, 4), ice2, -.7 + i * .23, 1.5 - (i % 2) * .5, .42, PI);
  arms(B, .86, 1.3, { len: .56, rz: .2 }, (Sh, El, s) => { A(Sh, box(.36, .66, .4), s > 0 ? ice3 : ice, 0, -.26, 0, 0, .3, 0); A(Sh, sph(.2), snow, 0, .1, 0, 0, 0, 0, 1.2, .4, 1.2); A(El, box(.4, .6, .44), ice2, 0, -.32, 0, 0, -.2, 0); for (let i = 0; i < 3; i++) A(El, cone(.07, .34, 4), ice4, (i - 1) * .13, -.76, .05, PI); });
  const H = tag(5, J(B, 0, 1.6, .26)); A(H, box(.5, .4, .4), ice2, 0, .2, 0, 0, 0, .05); A(H, box(.56, .12, .44), ice4, 0, .36, .02, .15); for (const s of [-1, 1]) A(H, sph(.05), heart, s * .12, .22, .2, 0, 0, s * .3, 1.4, .7, .5); A(H, sph(.2), snow, 0, .44, -.05, 0, 0, 0, 1.3, .4, 1.1);
  return run({ g, B, H }, o);
}
// ---- the undertow: a whirlpool on end, with what it pulled down still going round in it
export function whirl(o = {}) {
  const g = new THREE.Group(), cs = ['#0e3a4a', '#1a5a6a', '#2e7a8a', '#5ab0c0'], foam = mat('#eef8fa'), wood = mat('#6b4a2a'), bone = mat('#d8ccb0');
  A(g, cyl(.6, .7, .05, 10), mat(cs[0]), 0, .03, 0); const B = J(g, 0, .05, 0), N = 9;
  for (let i = 0; i < N; i++) { const t = i / (N - 1), r = .14 + t * t * .8; const m = A(B, tor(r, .07 + t * .07), mat(cs[Math.min(3, Math.floor(t * 4))]), Math.sin(i * 1.4) * .05, .12 + t * 1.6, Math.cos(i * 1.4) * .05, UP + Math.sin(i * 1.9) * .1, 0, Math.cos(i * 1.3) * .1); if (i % 3 === 1) tag(7, m); }
  ring(12, (a, i) => A(B, sph(.1 + (i % 3) * .04), foam, Math.sin(a) * .97, 1.8 + (i % 2) * .05, Math.cos(a) * .97)); A(B, cyl(.8, .5, .3, 12), mat('#061e28'), 0, 1.6, 0);
  const H = tag(5, J(B, 0, 1.62, 0)); A(H, sph(.4), mat('#061e28'), 0, .0, 0, 0, 0, 0, 1.5, .5, 1.5); for (const s of [-1, 1]) A(H, sph(.1), mat('#7affea', 1), s * .2, .17, .3, 0, 0, s * .4, 1.4, .7, .6);
  // what it took
  A(B, box(.5, .07, .12), wood, .62, 1.3, .3, 0, .5, .3); A(B, box(.4, .06, .1), wood, -.5, .9, -.3, .3, 1, -.2); A(B, cyl(.035, .035, .34, 5), bone, -.3, 1.5, .78, 0, 0, 1.2); A(B, sph(.11), bone, .2, .7, .34); for (const s of [-1, 1]) A(B, sph(.03), mat('#1a1410'), .2 + s * .04, .72, .44);
  A(B, tor(.12, .03), mat('#5a5654'), -.76, 1.5, .1, 0, .4, 0); A(B, box(.04, .3, .04), mat('#5a5654'), -.76, 1.3, .1); A(B, tor(.14, .03, PI), mat('#5a5654'), -.76, 1.16, .1, 0, .4, PI);
  arms(B, .8, 1.5, { len: .6, rz: .8, bend: -.7 }, (Sh, El, s) => { A(Sh, cone(.2, .7, 7), mat(cs[2]), 0, -.26, 0, PI); A(Sh, tor(.16, .04), foam, 0, -.1, 0, UP); A(El, cone(.14, .6, 7), mat(cs[3]), 0, -.24, 0, PI); A(El, tor(.1, .03), foam, 0, -.2, 0, UP); for (let i = 0; i < 4; i++) A(El, sph(.07), foam, Math.sin(i * 1.57) * .07, -.56, Math.cos(i * 1.57) * .07); });
  return run({ g, B, H }, o);
}
// ---- quicksilver. An ooze is one drop of it; a lake has a shore, and several swells
export function ooze(o = {}) {
  const g = new THREE.Group(), s1 = mat(o.c || '#b8c0cc'), s2 = mat(o.c2 || '#e8ecf4'), s3 = mat(o.c3 || '#7a8494'), eye = mat(o.eye || '#b07aff', 1), w = mat('#ffffff'), k = o.bulk || 1, lake = o.lake;
  if (lake) { A(g, cyl(1.5, 1.6, .08, 14), s3, 0, .04, 0); A(g, cyl(1.3, 1.3, .03, 14), s1, 0, .09, 0); ring(9, (a, i) => A(g, octa(.2 + (i % 3) * .07), mat(i % 2 ? '#4a4458' : '#6a6478'), Math.sin(a) * 1.55, .1, Math.cos(a) * 1.55, 0, a, 0, 1, .7, 1));
    for (const [x, z, s] of [[-.9, .3, .34], [.86, -.2, .4], [.5, .8, .26], [-.4, -.8, .3]]) { A(g, ssph(s), s1, x, s * .5, z, 0, 0, 0, 1, 1.4, 1); A(g, ssph(s * .5), s2, x - s * .2, s * 1.0, z + s * .3); for (const t of [-1, 1]) A(g, ssph(s * .12), eye, x + t * s * .3, s * .8, z + s * .8); } }
  else { A(g, cyl(.9 * k, 1.0 * k, .05, 12), s3, 0, .03, 0); ring(6, (a, i) => A(g, ssph(.1 + (i % 2) * .06), i % 2 ? s1 : s2, Math.sin(a) * 1.05 * k, .08, Math.cos(a) * 1.05 * k, 0, 0, 0, 1, .7, 1), .4); }
  const B = J(g, 0, .05, 0), T = o.tall || 1; A(B, ssph(.8 * k), s1, 0, .3, 0, 0, 0, 0, 1, .75 * T, 1); A(B, ssph(.6 * k), s1, 0, .82 * T, .05, 0, 0, 0, 1, .9 * T, 1); for (const [x, y, z, r] of [[-.5, .3, .4, .3], [.56, .26, .2, .34], [.1, .3, -.6, .36]]) A(B, ssph(r * k), s1, x * k, y, z * k);
  A(B, ssph(.3 * k), s2, -.26 * k, 1.02 * T, .3 * k, 0, 0, -.5, 1, .5, .6); A(B, ssph(.12 * k), w, -.34 * k, 1.12 * T, .4 * k, 0, 0, -.5, 1, .5, .5); A(B, ssph(.2 * k), s2, .5 * k, .44, .36 * k, 0, 0, .4, 1, .5, .6);
  for (const [x, y, z, r, rz] of [[-.5, .5, .46, .2, -.6], [.3, .9 * T, .44, .14, .5], [.62, .5, .1, .12, .8], [-.2, .2, .7, .16, -.3]]) A(B, ssph(r * k), w, x * k, y, z * k, 0, 0, rz, 1, .34, .4);
  chest(B, o, .62 * k, .62 * T, .62 * k);
  arms(B, .56 * k, .95 * T, { len: .4, rz: .7, bend: -.5 }, (Sh, El, s) => { A(Sh, ssph(.2 * k), s1, 0, 0, 0); A(Sh, cone(.16 * k, .46, 7), s1, 0, -.18, 0, PI); A(El, ssph(.13 * k), s2, 0, -.04, 0); A(El, cone(.11 * k, .4, 7), s1, 0, -.2, 0, PI); A(El, ssph(.1 * k), s1, 0, -.44, 0, 0, 0, 0, 1, 1.3, 1); wrist(El, o, .11 * k, -.2); tag(7, A(El, ssph(.05), s2, 0, -.66, 0)); });
  const R = .3 * k, H = tag(5, J(B, 0, 1.22 * T, .1)); A(H, ssph(R), s1, 0, R * .5, 0, 0, 0, 0, 1.1, 1, 1); A(H, ssph(R * .4), s2, -R * .4, R * 1.0, R * .5, 0, 0, -.5, 1, .5, .6);
  for (const s of [-1, 1]) { A(H, ssph(R * .26), mat('#2a2438'), s * R * .4, R * .56, R * .82, 0, 0, 0, 1, 1.2, .6); A(H, ssph(R * .13), eye, s * R * .4, R * .56, R * .98); }
  for (let i = 0; i < 3; i++) tag(7, A(H, ssph(R * (.22 - i * .05)), s2, (i - 1) * R * .5, R * (1.5 + (i % 2) * .3), 0));
  return run({ g, B, H, k, R, s1, s2, s3 }, o);
}
// ---- a well, and what has come up it
export function well(o = {}) {
  const g = new THREE.Group(), st = mat('#6a6478'), st2 = mat('#4a4458'), wood = mat('#5a4030'), iron = mat('#3a3640'), s1 = mat('#b8c0cc'), s2 = mat('#e8ecf4'), eye = mat('#b07aff', 1);
  A(g, lathe([[.78, 0], [.8, .5], [.72, .56], [.56, .56], [.56, .3]], 10), st, 0, 0, 0); ring(10, (a, i) => A(g, box(.3, .16, .12), i % 2 ? st : st2, Math.sin(a) * .76, .14 + (i % 2) * .2, Math.cos(a) * .76, 0, a, 0)); A(g, cyl(.56, .56, .04, 10), s1, 0, .5, 0);
  for (const s of [-1, 1]) A(g, box(.1, 1.5, .1), wood, s * .74, 1.25, 0); A(g, box(1.7, .1, .12), wood, 0, 2.0, 0); for (const s of [-1, 1]) A(g, box(.9, .05, .5), wood, s * .4, 2.14, 0, 0, 0, s * -.35); A(g, cyl(.06, .06, 1.4, 6), wood, 0, 1.7, 0, 0, 0, UP); A(g, box(.05, .3, .05), iron, .82, 1.6, 0); A(g, box(.05, .05, .24), iron, .82, 1.48, .12);
  for (let i = 0; i < 4; i++) A(g, tor(.05, .015), iron, .5, 1.6 - i * .1, .1, 0, i % 2 ? UP : 0, 0); A(g, cyl(.14, .11, .24, 7), wood, .5, 1.08, .1); A(g, tor(.14, .02), iron, .5, 1.16, .1, UP); A(g, cyl(.12, .12, .03, 7), s2, .5, 1.2, .1);
  const B = J(g, 0, .5, 0); A(B, lathe([[.5, 0], [.34, .3], [.3, .7], [.2, .86]], 9), s1, 0, 0, 0); A(B, ssph(.14), s2, -.16, .5, .26, 0, 0, -.4, 1, .5, .5);
  arms(B, .32, .66, { len: .4, rz: 1.0, bend: -1.0 }, (Sh, El, s) => { A(Sh, cone(.13, .46, 6), s1, 0, -.18, 0, PI); A(El, ssph(.1), s2); A(El, cone(.1, .4, 6), s1, 0, -.16, 0, PI); A(El, ssph(.1), s1, 0, -.4, 0); for (let i = 0; i < 3; i++) A(El, ssph(.045), s2, (i - 1) * .08, -.48, .06); });
  const R = .26, H = tag(5, J(B, 0, .84, .04)); A(H, ssph(R), s1, 0, R * .5, 0); A(H, ssph(R * .4), s2, -R * .4, R * 1.0, R * .5, 0, 0, -.5, 1, .5, .6); for (const s of [-1, 1]) { A(H, ssph(R * .26), mat('#2a2438'), s * R * .4, R * .56, R * .82, 0, 0, 0, 1, 1.2, .6); A(H, ssph(R * .13), eye, s * R * .4, R * .56, R * .98); } tag(7, A(H, ssph(.06), s2, .1, R * 1.7, 0));
  for (const [x, z] of [[-.9, .6], [.95, .5]]) { A(g, ssph(.16), s1, x, .06, z, 0, 0, 0, 1, .4, 1); A(g, ssph(.07), s2, x + .2, .04, z + .14, 0, 0, 0, 1, .5, 1); }
  return run({ g, B, H }, o);
}
// ---- the Shell-Marrow: a great whorled shell, cracked, and the bright marrow that lives in it
export function shellm(o = {}) {
  const g = new THREE.Group(), sh = mat('#e4d8b8'), sh2 = mat('#b89a6a'), sh3 = mat('#8a6a48'), bone = mat('#f0e8d0'), gold = mat('#ffd34d', 1), w = mat('#fff3c4', 1), eye = mat('#7a4a08');
  A(g, cyl(.9, 1.0, .05, 10), sh3, 0, .03, 0); const S = J(g, 0, .75, -.2, -.5, 0, .12);
  for (let i = 0; i < 6; i++) { const r = .78 * Math.pow(.76, i); A(S, sph(r), i % 2 ? sh2 : sh, 0, i * .36 - i * i * .012, 0, 0, 0, 0, 1, .66, 1); A(S, tor(r * .98, r * .08), sh3, 0, i * .36 - i * i * .012 - r * .1, 0, UP); if (i < 4) ring(5, a => A(S, cone(r * .14, r * .5, 4), bone, Math.sin(a) * r * .98, i * .36 + r * .05, Math.cos(a) * r * .98, Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2), i * .6); } A(S, cone(.1, .4, 5), sh, 0, 1.92, 0);
  for (const [x, y, rz, l] of [[.3, .5, .5, .5], [-.4, .9, -.4, .4], [.16, 1.2, .9, .3]]) A(S, box(.05, l, .03), gold, x, y, .62 - y * .26, -.3, 0, rz);
  A(g, tor(.5, .13, PI * 1.3), sh2, 0, .56, .5, -.2, 0, -PI * .15);
  const B = J(g, 0, .2, .56), H = tag(5, J(B, 0, .3, .12)); A(B, sph(.44), gold, 0, .3, 0, 0, 0, 0, 1, .9, .7); tag(7, A(B, sph(.3), gold, .3, .06, .26, 0, 0, 0, 1, .5, 1)); tag(7, A(B, sph(.24), w, -.34, .04, .3, 0, 0, 0, 1, .5, 1));
  A(H, sph(.3), w, 0, .16, .1, 0, 0, 0, 1, 1.1, .8); for (const s of [-1, 1]) A(H, sph(.06), eye, s * .12, .22, .33, 0, 0, s * .3, 1, 1.4, .5); A(H, box(.14, .03, .03), eye, 0, .06, .36);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) A(g, box(.05, .7, .05), bone, s * (.3 + i * .22), .5, .5 - i * .2, .5, 0, s * (.5 + i * .2));
  arms(B, .4, .34, { len: .44, rz: 1.2, bend: -.5 }, (Sh, El, s) => { A(Sh, cone(.13, .5, 6), gold, 0, -.2, 0, PI); A(El, sph(.1), w); A(El, cone(.1, .46, 6), gold, 0, -.2, 0, PI); A(El, sph(.09), w, 0, -.46, 0); for (let i = 0; i < 3; i++) tag(7, A(El, cone(.03, .18, 4), w, (i - 1) * .07, -.58, 0, PI, 0, (i - 1) * .4)); });
  return run({ g, B, H }, o);
}

// =============================== storm ===============================
const puffs = (p, pts, ms) => pts.forEach(([x, y, z, r, m = 0], i) => A(p, sph(r), ms[m], x, y, z, 0, 0, 0, 1, .82, 1));
// ---- a thundercloud that hangs just off the ground, lightning for arms
export function cloud(o = {}) {
  const g = new THREE.Group(), dk = mat(o.dark || '#4a4e5e'), md = mat(o.mid || '#6a7084'), lt = mat(o.light || '#c8ccd8'), zap = mat(o.zap || '#fff07a', 1), w = mat('#ffffff', 1), k = o.bulk || 1, ms = [dk, md, lt];
  const B = J(g, 0, 1.0, 0);
  for (let i = 0; i < 6; i++) { const t = i / 5; const m = A(B, tor((.42 - t * .34) * k, .05 - t * .02), i % 2 ? md : dk, Math.sin(i * 1.7) * .05, -.25 - t * .6, Math.cos(i * 1.7) * .05, UP + Math.sin(i * 2) * .14, 0, 0); if (i % 2) tag(7, m); }
  for (let i = 0; i < 5; i++) tag(7, A(B, box(.02, .22, .02), mat('#9fc8e8'), Math.sin(i * 1.3) * .4, -.5 - (i % 2) * .2, Math.cos(i * 1.3) * .3, 0, 0, .15));
  puffs(B, [[0, .1, 0, .56 * k, 0], [-.46 * k, .12, .1, .4 * k, 0], [.48 * k, .1, .05, .42 * k, 0], [0, .1, -.4 * k, .44 * k, 0], [-.3 * k, .44, 0, .4 * k, 1], [.3 * k, .46, .05, .42 * k, 1], [0, .4, .3 * k, .36 * k, 1], [0, .76, -.05, .4 * k, 2], [-.34 * k, .7, -.1, .26 * k, 2], [.34 * k, .72, -.1, .28 * k, 2], [.1, 1.0, 0, .24 * k, 2]], ms);
  chest(B, o, .62 * k, -.14, .5 * k);
  const H = tag(5, J(B, 0, .22, .44 * k)); A(H, sph(.26 * k), mat(shade(o.dark || '#4a4e5e', .6)), 0, 0, 0, 0, 0, 0, 1.3, .8, .5); for (const s of [-1, 1]) { A(H, sph(.085 * k), zap, s * .15 * k, .02, .12 * k, 0, 0, s * .45, 1.4, .8, .6); A(H, box(.2 * k, .05, .06), dk, s * .15 * k, .13, .14 * k, 0, 0, -s * .4); }
  arms(B, .6 * k, .2, { len: .5, rz: .5, bend: -.6 }, (Sh, El, s) => { A(Sh, sph(.2 * k), md); if (o.arm) return o.arm(Sh, El, s, { dk, md, lt, zap, w, k }); bolt(Sh, .5, .13, zap, 3); bolt(El, .5, .1, w, 3); wrist(El, o, .1, -.06); });
  for (let i = 0; i < 4; i++) tag(7, A(B, octa(.04), w, Math.sin(i * 1.6) * .8, .3 + (i % 2) * .4, Math.cos(i * 1.6) * .6));
  return run({ g, B, H, k, dk, md, lt, zap, w }, o);
}
// the Herald: cloud arms, a great horn at its mouth, a crest, and long streamers of wind behind
const cloudArm = (Sh, El, s, m) => { A(Sh, cone(.16, .56, 7), m.md, 0, -.22, 0, PI); A(El, sph(.14), m.lt); A(El, cone(.13, .46, 7), m.lt, 0, -.2, 0, PI); A(El, sph(.12), m.lt, 0, -.46, 0); };
const herald = e => { const { B, H, k, lt, w } = e, brass = mat('#d8a83c'), brass2 = mat('#a87a2c'); const Hn = J(H, .0, -.12, .16, .5, .3, 0); for (let i = 0; i < 6; i++) A(Hn, cyl(.04 + i * .03, .05 + i * .033, .22, 7), i % 2 ? brass : brass2, 0, -i * .03 + i * i * .012, i * .2, UP - .1 + i * .07); A(Hn, tor(.24, .03), brass2, 0, .26, 1.14, .25);
  for (let i = 0; i < 3; i++) tag(7, A(Hn, tor(.2 + i * .1, .02, PI * 1.2), w, 0, .34 + i * .06, 1.3 + i * .16, .3, 0, i));
  for (let i = 0; i < 4; i++) tag(15, A(B, box(.2, .04, 1.0 + i * .2), i % 2 ? lt : w, (i - 1.5) * .3, .5 - i * .08, -.9 - i * .1, .12 + i * .04, (i - 1.5) * .1, 0));
  for (let i = 0; i < 3; i++) tag(7, A(B, tor(.16, .035, PI * 1.5), w, (i - 1) * .3, 1.3 + (i === 1 ? .16 : 0), 0, 0, 0, i)); };
// the Cold Within: the cloud is a shell, open at the front, round a heart of ice
const coldIn = e => { const { B, k, w } = e, ice = mat('#9fd8f0'), ice2 = mat('#e4f6ff'), cold = mat('#7ae8ff', 1); const C = tag(7, J(B, 0, .1, .5 * k)); A(C, octa(.26), cold, 0, 0, 0, 0, .5, 0, .8, 1.5, .7); A(C, octa(.15), w, 0, .02, .1, 0, .5, 0, .8, 1.4, .5); ring(6, a => A(C, cone(.05, .34, 4), ice2, Math.sin(a) * .3, Math.cos(a) * .36, 0, 0, 0, -a));
  for (let i = 0; i < 9; i++) A(B, cone(.045, .22 + (i % 3) * .14, 4), i % 2 ? ice : ice2, -.7 + i * .17, -.34 + (i % 2) * .06, .2 - Math.abs(i - 4) * .06, PI); for (let i = 0; i < 6; i++) tag(7, A(B, octa(.04), ice2, Math.sin(i * 1.1) * .7, -.5 - (i % 3) * .2, Math.cos(i * 1.1) * .5)); };
const iceArm = (Sh, El, s, m) => { bolt(Sh, .5, .13, mat('#9fd8f0'), 3); bolt(El, .5, .1, mat('#e4f6ff'), 3); };
// ---- a cage of wind with a storm shut in it
export function windcage(o = {}) {
  const g = new THREE.Group(), wd = mat('#e4f0f8'), wd2 = mat('#a8c4d8'), dk = mat('#4a4e5e'), zap = mat('#fff07a', 1), w = mat('#ffffff', 1);
  const B = J(g, 0, 1.15, 0); ring(6, (a, i) => { const m = A(J(B, 0, 0, 0, 0, a, 0), tor(.8, .035 + (i % 2) * .012, PI), i % 2 ? wd : wd2, 0, 0, 0, 0, 0, -UP); if (i % 2) tag(7, m); });
  A(B, tor(.8, .04), wd, 0, 0, 0, UP); tag(7, A(B, tor(.9, .025), wd2, 0, 0, 0, UP + .5, 0, .3)); tag(7, A(B, tor(.95, .02), w, 0, 0, 0, UP - .4, 0, -.4)); A(B, sph(.12), wd, 0, .8, 0); A(B, cone(.08, .3, 5), wd, 0, 1.0, 0);
  for (let i = 0; i < 5; i++) { const t = i / 4; tag(7, A(B, tor(.3 - t * .24, .03), i % 2 ? wd : wd2, 0, -.86 - t * .16, 0, UP)); }
  const H = tag(5, J(B, 0, -.05, 0)); puffs(H, [[0, 0, 0, .3, 0], [-.22, .06, 0, .2, 0], [.22, .04, 0, .22, 0], [0, .2, 0, .2, 1]], [dk, mat('#6a7084')]); for (const s of [-1, 1]) A(H, sph(.06), zap, s * .1, .02, .27, 0, 0, s * .45, 1.4, .8, .6);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4, L = tag(7, J(H, Math.sin(a) * .3, -.1, Math.cos(a) * .3, Math.cos(a) * .9, 0, -Math.sin(a) * .9)); bolt(L, .34, .07, i % 2 ? zap : w, 3); }
  arms(B, .82, .1, { len: .4, rz: 1.2, bend: -.6 }, (Sh, El, s) => { tag(7, A(Sh, tor(.2, .03, PI * 1.3), wd, 0, -.2, 0, 0, UP, 0)); A(El, tor(.15, .025, PI * 1.3), w, 0, -.14, 0, 0, UP, 1); A(El, octa(.06), w, 0, -.34, 0); });
  return run({ g, B, H }, o);
}
// ---- the Eye: a cyclone seen from the side, and the thing in the middle of it
export function cyclone(o = {}) {
  const g = new THREE.Group(), dk = mat('#5a5448'), md = mat('#8a8068'), lt = mat('#e8dcc0'), gold = mat('#ffd34d', 1), w = mat('#fffbe8', 1);
  const B = J(g, 0, 1.2, 0); for (let i = 0; i < 5; i++) { const t = i / 4; tag(7, A(B, tor(.4 - t * .32, .05), i % 2 ? md : dk, 0, -.5 - t * .5, 0, UP + (i % 2 ? .1 : -.1))); }
  ring(12, (a, i) => A(B, sph(.26 + (i % 3) * .05), [dk, md, md][i % 3], Math.sin(a) * .78, -.1 + (i % 2) * .1, Math.cos(a) * .78, 0, 0, 0, 1, .8, 1));
  ring(10, (a, i) => A(B, sph(.2 + (i % 2) * .05), i % 2 ? lt : md, Math.sin(a) * .72, .26 + (i % 2) * .06, Math.cos(a) * .72, 0, 0, 0, 1, .8, 1), .3);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (1.2 + i * .34), r = 1.0 + i * .14; tag(i > 2 ? 7 : 0, A(B, sph(.2 - i * .028), i % 2 ? lt : md, Math.sin(a) * r * s, .1 - i * .03, Math.cos(a) * r - .2, 0, 0, 0, 1, .7, 1)); }
  const H = tag(5, J(B, 0, .72, .1)), E = .58; A(H, ssph(E), w, 0, 0, 0); A(H, ssph(E * .62), gold, 0, 0, E * .74, 0, 0, 0, 1, 1, .5); A(H, ssph(E * .3), mat('#1a1408'), 0, 0, E * .98, 0, 0, 0, .6, 1.5, .4); A(H, sph(.06), w, .12, .14, E * 1.08);
  A(H, sph(E * 1.04), md, 0, E * .62, -.2, -.5, 0, 0, 1.05, .5, 1.0); A(H, sph(E * 1.02), dk, 0, -E * .7, -.1, .3, 0, 0, 1.05, .36, 1.0);
  for (const [x, rz] of [[-.4, .5], [.36, -.6], [.0, .1], [-.2, -.2]]) A(H, box(.025, .2, .02), mat('#c8563c'), x, -.2 + Math.abs(x) * .2, E * .92 - Math.abs(x) * .3, 0, 0, rz);
  ring(8, (a, i) => tag(7, A(H, cone(.04, .3, 4), gold, Math.sin(a) * E * 1.2, Math.cos(a) * E * 1.2, -.1, 0, 0, -a)));
  arms(B, .9, .05, { len: .5, rz: .7, bend: -.6 }, (Sh, El, s) => { bolt(Sh, .5, .12, gold, 3); bolt(El, .46, .09, w, 3); });
  return run({ g, B, H }, o);
}
// ---- two bolts that struck the same place and stayed
export function twins(o = {}) {
  const g = new THREE.Group(), dk = mat('#4a4e5e'), md = mat('#6a7084'), blk = mat('#2a2422'), y1 = mat('#fff07a', 1), b1 = mat('#9fd8ff', 1), w = mat('#ffffff', 1);
  A(g, cyl(.9, 1.0, .04, 9), blk, 0, .02, 0); ring(8, (a, i) => A(g, box(.04, .02, .5), i % 2 ? y1 : b1, Math.sin(a) * .5, .05, Math.cos(a) * .5, 0, a, 0));
  const B = J(g, 0, 0, 0); puffs(B, [[0, 2.0, 0, .4, 0], [-.4, 1.96, 0, .3, 1], [.4, 1.98, 0, .32, 1], [0, 2.2, -.1, .28, 1]], [dk, md]);
  for (const s of [-1, 1]) { const m = s < 0 ? y1 : b1, T = tag(s < 0 ? 3 : 4, J(B, s * .4, 1.9, 0)); T.userData.part = 0; const seg = .36;
    for (let i = 0; i < 5; i++) A(B, box(.26 - i * .025, seg * 1.3, .12), m, s * .4 + (i % 2 ? .13 : -.13) * s, 1.75 - i * seg, 0, 0, 0, (i % 2 ? .6 : -.6) * s); A(B, cone(.1, .3, 4), m, s * .4, .16, 0, PI);
    A(B, box(.1, seg * 1.1, .14), w, s * .4 - .1 * s, 1.75, 0, 0, 0, -.6 * s); A(B, sph(.07), mat('#1a1a2a'), s * .34, 1.74, .08, 0, 0, 0, 1, 1.3, .5); A(B, sph(.03), w, s * .34, 1.76, .12);
    const Sh = tag(s > 0 ? 4 : 3, J(B, s * .56, 1.3, 0, 0, 0, s * 1.1)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.36, 0, -.6, 0, 0)); bolt(Sh, .36, .09, m, 2); bolt(El, .36, .07, w, 2); }
  for (let i = 0; i < 4; i++) tag(7, A(B, box(.34, .03, .03), w, 0, 1.4 - i * .32, 0, 0, 0, (i % 2 ? .5 : -.5)));
  const H = tag(5, J(B, 0, 2.0, .3)); A(H, octa(.05), w, 0, 0, 0);
  return run({ g, B, H }, o);
}

const F = (fn, to = 2.3) => sized(fn, to), FP = 'firepet';
Object.assign(BEASTS, {
  'Slag Elemental': [F(() => slag({})), FP],
  'The Slag King': [F(() => slag({ bulk: 1.12, crust: '#241c1c', noCrest: 1, extra: slagCrown })), FP],
  'Cinder Elemental': [F(() => flame({})), FP],
  'Cinderling': [F(() => flame({ bulk: 1.15, tall: .72, headK: 1.35, cols: ['#ff7a2a', '#ffb347', '#fff07a'], skirt: 5, eyeRz: 0 })), FP],
  'Cinder Spirit': [F(() => flame({ bulk: .8, tall: 1.15, cols: ['#c2401a', '#ff6a2a', '#ffb347'], armRz: .5, extra: ashMask })), FP],
  'The Cinder-Mother': [F(() => flame({ bulk: 1.15, cols: ['#e8401a', '#ff8a2a', '#ffe27a'], mouth: 1, extra: [brood(5), hairFl, wideSkirt] })), FP],
  'The Smelter': [F(() => furnace({ hand: ladle })), FP],
  'The Bellows': [F(() => furnace({ iron: '#33302e', brick: '#6a3a30', bulk: 1.05, hand: pipeHand, extra: lungs })), FP],
  'The Heart of the Caldera': [F(() => caldera({})), FP],
  'Spire Wisp': [F(() => wisp({ c: '#bfe8ff', extra: spireOn })), FP],
  'Gale Wisp': [F(() => wisp({ c: '#d4f4e8', core: '#ffffff', extra: galeOn })), FP],
  'Ice-Wisp': [F(() => wisp({ c: '#9fd8f0', core: '#e4f6ff', extra: iceOn })), FP],
  'The Prismatic': [F(() => prism({})), FP],
  'Fallen Starlight': [F(() => star({})), FP],
  'The Fallen': [F(() => star({ n: 6, rays: 8, bits: 8, lean: .05, extra: fallen })), FP],
  'The Swallowed Lights': [F(() => gullet({})), FP],
  'Everything He Ate': [F(() => glut({})), FP],
  'The Lampmelt': [F(() => hoard({ frame: '#6a6460', lit: '#ff6a2a', melt: 1, n: 18 })), FP],
  'The Hoard of Lamps': [F(() => hoard({ frame: '#a87a2c', lit: '#ffd27a', lits: ['#ffd27a', '#fff3c4', '#ffb347'], n: 26 })), FP],
  'The Jarred Fire': [F(() => jar({})), FP],
  'The Red Light': [F(() => redlight({})), FP],
  'The Focus': [F(() => lens({})), FP],
  'The Burning Lens': [F(() => lens({ frame: '#a8742c', glass: '#f0c860', glass2: '#ffb347', fire: '#ff5a1a', extra: burning })), FP],
  'The Heat': [F(() => heat({})), FP],
});
const WP = 'waterpet', SP = 'stormpet', ST = fn => sized(fn, 1.8);
Object.assign(BEASTS, {
  'Brine Elemental': [F(() => wave({ extra: brine })), WP],
  'The Moontide': [F(() => wave({ c: '#5a7ab8', c2: '#9ab8e0', deep: '#3a4a7a', foam: '#f4f8ff', tall: 1.2, bulk: .9, armRz: 2.6, bend: .4, eye: '#fff7d8', eyeGlow: 1, extra: moon })), WP],
  'The Silverblood Tide': [F(() => wave({ c: '#b8c0cc', c2: '#e8ecf4', deep: '#7a8494', foam: '#ffffff', bulk: 1.1, eye: '#b07aff', eyeGlow: 1, armRz: .6, extra: quick })), WP],
  'Frost Elemental': [F(() => frost({})), WP],
  "The Glacier's Heart": [F(() => glacier({})), WP],
  'The Undertow': [F(() => whirl({})), WP],
  'Silverblood Ooze': [F(() => ooze({})), WP],
  'The Silverblood Lake': [F(() => ooze({ lake: 1, tall: 1.25, bulk: .9 })), WP],
  'The Silver Well': [F(() => well({})), WP],
  'The Shell-Marrow': [F(() => shellm({})), WP],
  'Storm Elemental': [ST(() => cloud({})), SP],
  'The Herald of Gales': [ST(() => cloud({ dark: '#5a6478', mid: '#8a94a8', light: '#e4e8f0', arm: cloudArm, extra: herald })), SP],
  'The Cold Within': [ST(() => cloud({ dark: '#3a4a6a', mid: '#5a7090', light: '#b8d0e8', zap: '#7ae8ff', arm: iceArm, extra: coldIn })), SP],
  'The Wind-Cage': [ST(() => windcage({})), SP],
  'The Eye': [ST(() => cyclone({})), SP],
  'The Twin Bolts': [ST(() => twins({})), SP],
});
Object.assign(FALLBACK, { firepet: 'Cinder Elemental', waterpet: 'Brine Elemental', stormpet: 'Storm Elemental' });

// the builders the pets are made from
export { ring, arms, octa, chest, wrist };
