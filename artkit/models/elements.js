// Elementals. Each is built to its name: slag is molten rock in a cracked crust, cinder is flame, brine is a standing wave.
// Parts as for a person without legs: arms 3/4 with 13/14, head 5, flicker 7. They rise from a foot of their own element.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, ext, fac } from './people.js';
import { BEASTS, FALLBACK } from './beasts.js';
import { sized } from './far.js';
const octa = r => fac(new THREE.OctahedronGeometry(r));
const FL = ['#ffe9a0', '#ffb347', '#ff7a2a', '#ff5a1a'];

// ---- slag: a body of molten rock holding itself in with plates of its own cooled crust
export function slag(o = {}) {
  const g = new THREE.Group(), cc = o.crust || '#2a2422', cr = mat(cc), cr2 = mat(shade(cc, 1.5)), hot = o.glow || '#ff7a2a', glow = mat(hot, 1), white = mat(o.hot || '#ffe27a', 1), k = o.bulk || 1;
  A(g, cyl(.85 * k, .95 * k, .05, 12), glow, 0, .03, 0); A(g, lathe([[.74 * k, 0], [.66 * k, .14], [.46 * k, .42], [.3 * k, .62]], 9), cr, 0, .02, 0);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; A(g, box(.05, .36, .04), glow, Math.sin(a) * .56 * k, .24, Math.cos(a) * .56 * k, Math.cos(a) * .7, 0, -Math.sin(a) * .7); A(g, octa(.13 * k), cr2, Math.sin(a + .4) * .8 * k, .08, Math.cos(a + .4) * .8 * k, 0, a, 0, 1, .5, 1); }
  const B = J(g, 0, .6, 0); A(B, cyl(.2 * k, .3 * k, .46, 7), glow, 0, .2, 0); A(B, sph(.44 * k), glow, 0, .78, 0, 0, 0, 0, 1.1, 1, .9);
  for (const [x, y, z, sx, sy, rz] of [[-.22, .86, .34, .44, .5, .12], [.24, .84, .34, .42, .48, -.14], [0, .5, .34, .5, .26, 0], [-.26, .8, -.34, .46, .56, -.1], [.26, .8, -.34, .46, .56, .1], [0, 1.14, 0, .7, .2, 0]]) A(B, box(sx * k, sy, .16 * k), cr, x * k, y, z * k, z > 0 ? -.12 : .12, 0, rz);
  A(B, sph(.14 * k), white, 0, .82, .4 * k, 0, 0, 0, .5, 1.6, .5);
  for (const s of [-1, 1]) { A(B, octa(.34 * k), cr, s * .62 * k, 1.04, 0, 0, s * .4, s * .3, 1.1, .8, 1); A(B, cyl(.07, .1, .34, 5), cr2, s * .34 * k, 1.34, -.26 * k, -.3, 0, s * .2); tag(7, A(B, cone(.08, .26, 5), mat(FL[1], 1), s * .34 * k, 1.6, -.32 * k));
    const Sh = tag(s > 0 ? 4 : 3, J(B, s * .66 * k, .98, 0, 0, 0, s * .22)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.48, 0, -.35, 0, 0));
    A(Sh, cyl(.1 * k, .12 * k, .5, 6), glow, 0, -.24, 0); A(Sh, box(.3 * k, .16, .3 * k), cr, 0, -.2, 0, 0, .5, 0); A(El, sph(.13 * k), white);
    A(El, box(.34 * k, .46, .36 * k), cr, 0, -.3, 0); A(El, box(.05, .4, .02), glow, 0, -.3, .185 * k); A(El, box(.36 * k, .05, .38 * k), glow, 0, -.44, 0); A(El, octa(.3 * k), cr2, 0, -.68, 0, 0, .5, 0, 1, .85, 1);
    for (let i = 0; i < 3; i++) tag(7, A(El, cone(.04, .2, 4), glow, (i - 1) * .1, -.96, 0, Math.PI)); }
  const R = .22 * k, H = tag(5, J(B, 0, 1.3, .05, 0, o.turn ?? .15, 0)); A(H, sph(R), glow, 0, R * .9, 0); A(H, box(R * 2.0, R * .5, R * 1.7), cr, 0, R * .2, R * .1, .1); A(H, box(R * 2.1, R * .4, R * 1.5), cr, 0, R * 1.5, R * .15, -.25);
  for (const s of [-1, 1]) { A(H, sph(R * .22), white, s * R * .45, R * 1.0, R * .86, 0, 0, s * .4, 1.4, .6, .5); A(H, octa(R * .5), cr2, s * R * 1.0, R * 1.0, -R * .1, 0, 0, s * .3, .6, 1.3, 1); }
  for (let i = 0; i < 5; i++) tag(7, A(H, cone(R * (.5 - Math.abs(i - 2) * .08), R * (2.2 - Math.abs(i - 2) * .5), 5), mat(FL[(i + 1) % 4], 1), (i - 2) * R * .34, R * 2.3, -R * .1, -.12, 0, -(i - 2) * .14));
  const e = { g, B, H, k, R, glow, hot, cr, cr2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

Object.assign(BEASTS, {
  'Slag Elemental': [sized(() => slag({}), 2.3), 'firepet'],
});
