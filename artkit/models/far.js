// The far lands, levels 36 to 50: the Lamplighters' road, the Dusk Sea, the crash and the Forge, the road to the moon
// and the wider world. Designed from scratch in the approved style, like everything in people.js and beasts.js;
// what each thing is comes from the game's own notes in mmo/js/models14.js, models15.js and models16.js.
// Entries are added to BEASTS by the creature's name in the game, so beastkit.js puts them in the world.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, ext, fac } from './people.js';
import { BEASTS } from './beasts.js';
const octa = r => fac(new THREE.OctahedronGeometry(r));
const BONE = '#d8d0ba';

// ---- a Choir: many robed singers grown into one body. One robe, many hoods, every mouth open and lit.
// Parts: 5 the cantor at the top, 3/4 with 13/14 the arms (several pairs share the parts and move together), 7 tatters and notes.
export function choir(o = {}) {
  const g = new THREE.Group(), c1 = o.c1 || '#2c2734', c2 = o.c2 || shade(c1, .62), gl = o.glow || '#ff8a3a', rb = mat(c1), rb2 = mat(c2), rb3 = mat(shade(c1, 1.3)), glow = mat(gl, 1), dark = mat('#05060a'), bone = mat(o.skin || BONE), k = o.bulk || 1, y0 = .5;
  // the robe they share: a bell that narrows where the bodies knot together
  A(g, lathe([[.2, y0], [1.0, y0 + .22], [.9, y0 + .75], [.66, y0 + 1.2], [.74, y0 + 1.45], [.46, y0 + 1.78], [.2, y0 + 1.95]], 12), rb, 0, 0, 0, 0, 0, 0, k, 1, k * .86);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; tag(7, A(g, cone(.24, .5 + (i % 3) * .2, 4), i % 2 ? rb : rb2, Math.sin(a) * .86 * k, y0 + .12, Math.cos(a) * .74 * k, Math.PI, a, 0, 1, 1, .5)); }
  for (const [y, r] of [[y0 + .62, .93], [y0 + 1.3, .7]]) A(g, tor(r, .035), mat(o.rope || '#6a5a44'), 0, y, 0, Math.PI / 2, 0, 0, k, k * .86, 1);          // bound together
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .3; A(g, box(.11, .9, .03), rb3, Math.sin(a) * .8 * k, y0 + .82, Math.cos(a) * .69 * k, 0, a, 0); }   // the seams between one robe and the next
  // one singer: hood, the dark where a face was, a lit open mouth, shoulders sinking back into the mass
  const singer = (parent, x, y, z, a, tilt, s) => {
    const O = J(parent, x, y, z, 0, a, 0), H = J(O, 0, 0, 0, tilt, 0, 0);
    A(H, cone(.36 * s, .4 * s, 7), rb2, 0, -.26 * s, -.04 * s); A(H, sph(.17 * s), dark, 0, .05 * s, .03 * s);
    A(H, dome(.24 * s, .62), rb, 0, .09 * s, -.03 * s, -.42); A(H, cone(.11 * s, .3 * s, 5), rb, 0, .27 * s, -.24 * s, -1.8);
    A(H, sph(.075 * s), glow, 0, -.035 * s, .165 * s, 0, 0, 0, .75, 1.3, .45, false);
    for (const e of [-1, 1]) A(H, sph(.024 * s), glow, e * .065 * s, .085 * s, .17 * s, 0, 0, 0, 1, 1, .5, false);
    A(H, box(.22 * s, .035 * s, .03), bone, 0, -.2 * s, .2 * s, .5);                                                                      // a collar of bone at each throat
    return H;
  };
  const n = o.n || 8, low = Math.max(3, n - 4);
  for (let i = 0; i < low; i++) { const a = i / low * Math.PI * 2 + .35; singer(g, Math.sin(a) * .8 * k, y0 + .98 + (i % 2) * .16, Math.cos(a) * .7 * k, a, -.5, .95 + (i % 3) * .08); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 1.1; singer(g, Math.sin(a) * .56 * k, y0 + 1.62 + (i % 2) * .12, Math.cos(a) * .5 * k, a, -.35, 1.02); }
  const top = y0 + 2.2, C = tag(5, J(g, 0, top, 0)); singer(C, 0, 0, 0, 0, -.3, 1.4);                                                    // the cantor
  A(g, cyl(.26, .36, .4, 8), rb2, 0, top - .42, 0);
  // arms: the cantor's raised, the rest reaching out of the robe wherever a body used to be
  const arm = (x, y, z, s, lift, len) => {
    const Sh = tag(s > 0 ? 4 : 3, J(g, x, y, z, -.25, 0, s * lift)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -len, 0, -.9, 0, 0));
    A(Sh, cyl(.075, .11, len, 6), rb, 0, -len / 2, 0); A(El, cyl(.09, .17, len * .85, 6), rb2, 0, -len * .42, 0); A(El, sph(.055), bone, 0, -len * .9, 0, 0, 0, 0, 1, 1.2, .7);
    for (let i = -1; i <= 1; i++) A(El, cone(.014, .17, 4), bone, i * .035, -len * .9 - .11, 0, Math.PI, 0, i * .3);
  };
  for (const s of [-1, 1]) { arm(s * .34, top - .3, .02, s, 2.45, .5); arm(s * .7 * k, y0 + 1.25, .3 * k, s, 1.75, .46); arm(s * .82 * k, y0 + .8, -.25 * k, s, 1.35, .44); }
  // the song: notes of light rising off the mass
  for (let i = 0; i < 8; i++) { const a = i * 2.4; tag(7, A(g, octa(.035 + (i % 3) * .012), glow, Math.sin(a) * (.3 + (i % 4) * .2), top + .35 + (i % 5) * .13, Math.cos(a) * (.3 + (i % 3) * .2), 0, 0, 0, 1, 1.7, 1)); }
  const e = { g, C, top, y0, k, glow, gl, rb, rb2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- the Unlit: what grew in the dark. Too tall, too thin, arms nearly dragging, and a lit slit where a face should be.
export function unlit(o = {}) {
  const g = new THREE.Group(), c = o.c || '#2e2936', gl = o.glow || '#ff8a3a', m = mat(c), m2 = mat(shade(c, .62)), m3 = mat(shade(c, 1.45)), glow = mat(gl, 1), k = o.bulk || 1, hip = 1.0;
  for (const s of [-1, 1]) { const L = tag(s > 0 ? 2 : 1, J(g, s * .12 * k, hip, .02, -.32, 0, s * .05)), Kn = tag(s > 0 ? 12 : 11, J(L, 0, -.5, 0, .7, 0, 0));
    A(L, cyl(.085 * k, .06 * k, .52, 6), m, 0, -.25, 0); A(Kn, sph(.07 * k), m3); A(Kn, cyl(.055 * k, .04 * k, .52, 6), m, 0, -.26, 0);
    for (let i = -1; i <= 1; i++) A(Kn, cone(.03, .3, 4), m2, i * .05, -.5, .12, Math.PI / 2 - .38, 0, -i * .35); }
  const B = J(g, 0, hip, 0, .34, 0, 0);
  A(B, lathe([[.1, -.04], [.14, .12], [.1, .42], [.2, .72], [.18, .92], [.07, 1.0]], 8), m, 0, 0, 0, 0, 0, 0, k, 1, k * .78);
  for (let i = 0; i < 3; i++) A(B, tor(.185 - i * .022, .02, Math.PI), m3, 0, .8 - i * .12, .03, Math.PI / 2 + .25, 0, Math.PI, k, k * .8, 1);     // ribs through the skin
  for (let i = 0; i < 6; i++) A(B, cone(.035, .16 - (i % 2) * .04, 4), m2, 0, .16 + i * .15, -.12 - Math.sin(i * .62) * .05, -1.25);                 // the spine
  A(B, box(.03, .34, .03), glow, 0, .66, .155 * k, -.1); for (const s of [-1, 1]) A(B, box(.012, .1, .02), glow, s * .06, .52 + s * .05, .13 * k, 0, 0, s * .7);   // the light it ate, showing through
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; tag(7, A(B, cone(.07, .3 + (i % 3) * .1, 4), m2, Math.sin(a) * .13 * k, .04, Math.cos(a) * .1 * k, Math.PI, a, 0, 1, 1, .4)); }   // rags
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .21 * k, .93, 0, -.3, 0, s * .16)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.62, 0, -.35, 0, 0));
    A(Sh, sph(.085 * k), m3, 0, 0, 0); A(Sh, cyl(.06 * k, .045 * k, .62, 6), m, 0, -.31, 0); A(El, sph(.055 * k), m3); A(El, cyl(.045 * k, .035 * k, .62, 6), m, 0, -.31, 0);
    A(El, sph(.06 * k), m2, 0, -.64, 0, 0, 0, 0, 1, 1.3, .7); for (let i = -1; i <= 1; i++) A(El, cone(.018, .3, 4), m2, i * .04, -.84, .02, Math.PI - .15, 0, i * .22);
    tag(7, A(Sh, cone(.06, .34, 4), m2, 0, -.2, -.05, Math.PI, 0, 0, 1, 1, .4)); }
  const H = tag(5, J(B, 0, 1.02, .03, -.22, o.turn ?? .12, 0)); A(H, cyl(.045, .06, .14, 6), m, 0, .04, 0);
  A(H, sph(.15 * k), m, 0, .22, .02, 0, 0, 0, .92, 1.38, 1.05); A(H, sph(.1 * k), m2, 0, .36, -.08, 0, 0, 0, 1, 1.2, 1);
  A(H, box(.03, .27, .04), glow, 0, .2, .145 * k, 0, 0, 0, 1, 1, 1, false); for (const s of [-1, 1]) A(H, box(.022, .3, .05), m2, s * .034, .2, .14 * k, 0, s * .5, 0);   // the mouth, top to bottom
  for (let i = -3; i <= 3; i++) A(H, cone(.008, .04, 3), mat('#fbf7ee'), (i % 2 ? .016 : -.016), .2 + i * .034, .165 * k, 0, 0, (i % 2 ? 1 : -1) * Math.PI / 2, 1, 1, 1, false);
  for (let i = 0; i < 4; i++) tag(7, A(H, cone(.025, .2 + (i % 2) * .08, 4), m2, (i - 1.5) * .05, .4, -.1, -.9 - i * .1, 0, (i - 1.5) * .25));
  const e = { g, B, H, k, glow, gl, m, m2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- anglers of the Dusk Sea: a mouth with a lamp hung in front of it. It hangs in the dark water above the ground.
export function angler(o = {}) {
  const g = new THREE.Group(), c = o.c || '#22323f', m = mat(c), m2 = mat(shade(c, 1.5)), dk = mat(shade(c, .6)), fin = mat(o.fin || '#3a5a68'), gl = o.glow || '#9affef', glow = mat(gl, 1), tooth = mat('#eee8d2'), k = o.bulk || 1, y = 1.35, R = .56 * k;
  const B = J(g, 0, y, 0), H = tag(5, J(B, 0, 0, -.1));
  A(H, sph(R), m, 0, 0, 0, 0, 0, 0, .95, .92, 1.2); A(H, sph(R * .8), m2, 0, -R * .22, R * .05, 0, 0, 0, .9, .7, 1.2);                      // body, pale belly
  for (let i = 0; i < 6; i++) A(H, ext([[0, 0], [.34, 0], [.06, .5]], .03, .01), fin, 0, R * (.86 - i * .02) - Math.abs(i - 2) * .03, R * (.5 - i * .34), 0, -Math.PI / 2, 0, R * (1 - i * .08), R * (1.1 - i * .1), 1);   // back spines
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) A(H, sph(.035 * k), glow, s * R * (.9 - i * .05), -R * .05 + Math.sin(i * 1.3) * .06, R * (.5 - i * .32), 0, 0, 0, .4, 1, 1, false);   // lights along the flank
  for (const s of [-1, 1]) { A(H, sph(R * .11), mat('#dfeee8', 1), s * R * .6, R * .34, R * .92, 0, 0, 0, 1, 1, .6); A(H, sph(R * .05), mat('#05080a'), s * R * .62, R * .34, R * .98, 0, 0, 0, 1, 1, .5, false);
    A(H, box(R * .34, R * .07, R * .1), dk, s * R * .56, R * .48, R * .9, .2, s * .3, s * .35); }
  // the mouth: an underbite the width of the fish, needle teeth up and down
  A(H, sph(R * .62), mat('#0a0608'), 0, -R * .1, R * .78, 0, 0, 0, 1.25, .5, .7); A(H, box(R * 1.5, R * .12, R * .5), dk, 0, R * .1, R * .98, .15);
  for (let i = -4; i <= 4; i++) A(H, cone(R * .035, R * (.34 - Math.abs(i) * .03), 4), tooth, i * R * .16, -R * .06, R * (1.14 - Math.abs(i) * .05), Math.PI + .1, 0, i * .04);
  const Jw = tag(27, J(H, 0, -R * .3, R * .45, .38, 0, 0)); A(Jw, sph(R * .72), dk, 0, -R * .08, R * .34, 0, 0, 0, 1.2, .42, 1.05);
  for (let i = -4; i <= 4; i++) A(Jw, cone(R * .04, R * (.5 - Math.abs(i) * .04), 4), tooth, i * R * .17, R * .22, R * (.98 - Math.abs(i) * .06), -.12, 0, -i * .05);
  // the lure: a stalk off the brow, bent forward, with the lamp on the end
  const St = J(H, 0, R * .8, R * .55, .5, 0, 0); A(St, cyl(.025, .04, .6, 5), dk, 0, .3, 0); const S2 = J(St, 0, .6, 0, .9, 0, 0); A(S2, cyl(.018, .025, .5, 5), dk, 0, .25, 0);
  const S3 = J(S2, 0, .5, 0, .8, 0, 0); A(S3, cyl(.012, .018, .26, 5), dk, 0, .13, 0); A(S3, sph(.13 * k), glow, 0, .34, 0); A(S3, sph(.06 * k), mat('#ffffff', 1), 0, .34, .09);
  for (let i = 0; i < 4; i++) tag(7, A(S3, octa(.025), glow, Math.sin(i * 1.6) * .2, .34 + Math.cos(i * 1.6) * .2, 0));
  for (const s of [-1, 1]) { const F = tag(s > 0 ? 28 : 29, J(H, s * R * .88, -R * .15, R * .1, 0, 0, -s * .5)); A(F, ext([[0, 0], [.7, .2], [.6, -.3], [.2, -.4]], .03, .01), fin, 0, 0, 0, 0, s > 0 ? 0 : Math.PI, 0, R * 1.1, R * 1.1, 1); }
  const T = tag(6, J(H, 0, 0, -R * 1.1)); A(T, cone(R * .42, R * .9, 6), m, 0, 0, -R * .2, -Math.PI / 2, 0, 0, .7, 1, 1); A(T, ext([[0, 0], [.5, .7], [.25, 0], [.5, -.7]], .03, .01), fin, 0, 0, -R * .55, 0, Math.PI / 2, 0, R * 1.3, R * 1.3, 1);
  const e = { g, B, H, T, Jw, R, k, glow, gl }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

Object.assign(BEASTS, {
  'The Silent Choir': [() => choir({}), 'choir'],
  'The Unlit': [() => unlit({}), 'unlit14'],
  'Lantern Angler': [() => angler({}), 'angler14'],
});
