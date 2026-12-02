// The far lands, levels 36 to 50: the Lamplighters' road, the Dusk Sea, the crash and the Forge, the road to the moon
// and the wider world. Designed from scratch in the approved style, like everything in people.js and beasts.js;
// what each thing is comes from the game's own notes in mmo/js/models14.js, models15.js and models16.js.
// Entries are added to BEASTS by the creature's name in the game, so beastkit.js puts them in the world.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, ext, fac, harpy, folk } from './people.js';
import { BEASTS, FALLBACK, quad, bug, spider, grub, crab, shark, bird, serpent, treant, golem, WOLF, HOUND, BEAR, Q, sores, bald, ribs, collar, chains, moss, crown, wisps, scars, flames, cracks, recolor, gShards, gPlates, gMaw } from './beasts.js';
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
    if (o.shut) { A(H, box(.12 * s, .016 * s, .02), bone, 0, -.035 * s, .17 * s); for (let i = -1; i <= 1; i++) A(H, box(.012 * s, .07 * s, .02), bone, i * .04 * s, -.035 * s, .172 * s, 0, 0, .3); }
    else A(H, sph(.075 * s), glow, 0, -.035 * s, .165 * s, 0, 0, 0, .75, 1.3, .45, false);
    if (o.each) o.each(H, s);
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


// ---- fitting: the game sizes each creature for its own model, so a new one is built to the same height (or length)
export const sized = (fn, to, axis = 'y', fat = 1) => () => { const g = fn(), w = new THREE.Group(); w.add(g); g.updateMatrixWorld(true); const bb = new THREE.Box3(), t = new THREE.Box3(); g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.geometry.computeBoundingBox(); bb.union(t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); const low = Math.min(0, bb.min.y), s = to / (axis === 'y' ? bb.max.y - low : bb.max.z - bb.min.z); g.scale.set(s * fat, s * fat, s); g.position.y = -low * s * fat; return w; };
const FL = ['#ffe9a0', '#ffb347', '#ff7a2a', '#ff5a1a'];

// ---- Starwright constructs: plated machines with lit seams. Same parts as a person.
export function construct(o = {}) {
  const g = new THREE.Group(), c = o.c || '#b8c0cc', pl = mat(c), pl2 = mat(shade(c, .8)), dk = mat(o.dark || '#4a5260'), tr = o.trim || '#6affff', glow = mat(tr, 1), k = o.bulk || 1, hip = .95, hd = o.head || 'visor', m = { pl, pl2, dk, glow };
  for (const s of [-1, 1]) { const L = tag(s > 0 ? 2 : 1, J(g, s * .22 * k, hip, 0)), Kn = tag(s > 0 ? 12 : 11, J(L, 0, -.45, 0));
    A(L, box(.2 * k, .46, .24 * k), pl2, 0, -.22, 0); A(Kn, cyl(.1 * k, .1 * k, .26 * k, 6), dk, 0, 0, 0, 0, 0, Math.PI / 2); A(Kn, box(.24 * k, .42, .28 * k), pl, 0, -.24, 0); A(Kn, box(.05, .3, .02), glow, 0, -.24, .145 * k); A(Kn, box(.3 * k, .1, .42 * k), dk, 0, -.45, .05); }
  const B = J(g, 0, hip, 0);
  A(B, box(.52 * k, .18, .34 * k), dk, 0, .06, 0); A(B, cyl(.13 * k, .17 * k, .22, 6), dk, 0, .24, 0);
  A(B, box(.84 * k, .56, .5 * k), pl, 0, .64, 0); A(B, box(.66 * k, .16, .42 * k), pl2, 0, .98, 0); A(B, box(.86 * k, .06, .52 * k), glow, 0, .8, 0);
  A(B, cyl(.12 * k, .12 * k, .06, 8), glow, 0, .56, .26 * k, Math.PI / 2); A(B, tor(.14 * k, .025), dk, 0, .56, .27 * k);
  for (const i of [-1, 1]) A(B, box(.14 * k, .2, .04), dk, i * .28 * k, .5, .25 * k);
  A(B, box(.5 * k, .5, .16 * k), dk, 0, .66, -.3 * k);
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .56 * k, .9, 0, 0, 0, s * .08)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.46, 0, -.25, 0, 0));
    A(Sh, box(.3 * k, .28, .34 * k), pl2, 0, .02, 0); A(Sh, box(.32 * k, .05, .36 * k), glow, 0, -.1, 0); A(Sh, box(.15 * k, .36, .17 * k), dk, 0, -.26, 0);
    A(El, box(.22 * k, .46, .25 * k), pl, 0, -.24, 0); A(El, box(.04, .36, .02), glow, 0, -.24, .13 * k); A(El, box(.2 * k, .16, .22 * k), dk, 0, -.55, 0);
    if (o.arm) o.arm(El, s, k, m); }
  const R = .2 * k * (o.headK || 1), H = tag(5, J(B, 0, 1.08, 0, 0, o.turn ?? .15, 0)); A(H, cyl(R * .5, R * .6, R * .5, 6), dk, 0, R * .1, 0);
  if (hd === 'visor') { A(H, box(R * 2.1, R * 1.5, R * 2), pl, 0, R * 1.05, 0); A(H, box(R * 1.8, R * .28, R * .2), glow, 0, R * 1.15, R * 1.0); A(H, box(R * 2.2, R * .3, R * 2.1), pl2, 0, R * 1.75, -R * .05); }
  else if (hd === 'lens') { A(H, cyl(R * 1.1, R * 1.1, R * 1.6, 10), pl, 0, R * 1.1, 0, Math.PI / 2); A(H, cyl(R * .8, R * .8, R * .2, 10), glow, 0, R * 1.1, R * .82, Math.PI / 2); A(H, tor(R * .95, R * .12), dk, 0, R * 1.1, R * .82); }
  else if (hd === 'cage') { A(H, cyl(R * 1.2, R * 1.2, R * .2, 8), dk, 0, R * .4, 0); A(H, cyl(R * 1.2, R * 1.2, R * .2, 8), dk, 0, R * 2.2, 0); for (let i = 0; i < 8; i++) A(H, cyl(R * .06, R * .06, R * 1.8, 4), dk, Math.sin(i * .785) * R * 1.1, R * 1.3, Math.cos(i * .785) * R * 1.1); for (let i = 0; i < 4; i++) tag(7, A(H, cone(R * (.5 - i * .1), R * (1.3 - i * .15), 5), mat(FL[i], 1), 0, R * (1.1 + i * .15), 0)); }
  else if (hd === 'key') { A(H, box(R * 1.8, R * 2, R * 1.4), pl, 0, R * 1.2, 0); A(H, cyl(R * .4, R * .4, R * .1, 8), glow, 0, R * 1.5, R * .72, Math.PI / 2); A(H, box(R * .26, R * .7, R * .1), glow, 0, R * .95, R * .72); }
  else if (hd === 'clock') { A(H, cyl(R * 1.3, R * 1.3, R * .8, 12), pl, 0, R * 1.3, 0, Math.PI / 2); A(H, cyl(R * 1.1, R * 1.1, R * .1, 12), mat('#f4efe0'), 0, R * 1.3, R * .42, Math.PI / 2); A(H, box(R * .08, R * .8, R * .05), dk, 0, R * 1.6, R * .5); A(H, box(R * .08, R * .55, R * .05), dk, R * .22, R * 1.4, R * .5, 0, 0, -1.2); A(H, sph(R * .12), glow, 0, R * 1.3, R * .5); }
  else if (hd === 'dome') { A(H, dome(R * 1.2, .6), pl, 0, R * .5, 0); A(H, box(R * 1.6, R * .22, R * .2), glow, 0, R * .9, R * 1.0); }
  const e = { g, B, H, k, R, glow, tr, pl, pl2, dk }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}
const cPylons = (n = 2) => e => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) { A(e.B, box(.08, .5 - i * .12, .08), e.dk, s * (.5 + i * .14) * e.k, 1.2 - i * .04, -.2 * e.k); A(e.B, octa(.06), e.glow, s * (.5 + i * .14) * e.k, 1.52 - i * .1, -.2 * e.k); } };
const cRings = c => e => { for (let i = 0; i < 3; i++) A(e.B, tor(.74 - i * .12, .02), mat(c || e.tr, 1), 0, .66, 0, i * 1.0, i * .7, 0); };
const cTower = e => { for (let i = 0; i < 6; i++) A(e.H, box(e.R * .5, e.R * .5, e.R * .5), e.pl2, Math.sin(i * 1.047) * e.R * 1.0, e.R * 2.2, Math.cos(i * 1.047) * e.R * 1.0); };
const cHalo = c => e => A(e.H, tor(e.R * 1.5, e.R * .08), mat(c || e.tr, 1), 0, e.R * 1.4, -e.R * 1.0);
const cKeys = (c = '#e8bd4c') => e => { const K = J(e.B, 0, .9, -.42 * e.k, 0, 0, .35); A(K, cyl(.04, .04, 1.2, 6), mat(c), 0, 0, 0); A(K, tor(.16, .04), mat(c), 0, .72, 0); A(K, box(.2, .08, .04), mat(c), .1, -.5, 0); A(K, box(.14, .08, .04), mat(c), .07, -.36, 0); };
const cVines = (c = '#4f8a3a', fl = '#f29ab8') => e => { for (const [x, y, z] of [[.46, 1.12, .1], [-.48, 1.1, -.05], [.3, .5, .28], [-.2, .9, .27], [0, 1.12, -.3]]) { A(e.B, sph(.13), mat(c), x * e.k, y, z * e.k, 0, 0, 0, 1.3, .6, 1.2); A(e.B, sph(.04), mat(fl), x * e.k + .05, y + .07, z * e.k + .04); } for (let i = 0; i < 4; i++) A(e.B, cone(.03, .5, 4), mat(c), (i - 1.5) * .22 * e.k, .34, .27 * e.k, Math.PI + .1, 0, (i - 1.5) * .1); };
const cWreck = e => { A(e.B, box(.3, .26, .06), mat('#14161c'), .2 * e.k, .72, .26 * e.k, 0, 0, .3); for (let i = 0; i < 4; i++) tag(7, A(e.B, octa(.03), e.glow, .2 * e.k + Math.sin(i * 1.6) * .14, .72 + Math.cos(i * 1.6) * .14, .32 * e.k)); A(e.B, cone(.03, .5, 4), e.dk, -.3 * e.k, .3, .2 * e.k, Math.PI + .3); A(e.H, box(e.R * .6, e.R * .5, e.R * .3), mat('#14161c'), -e.R * .7, e.R * 1.5, e.R * .9, 0, 0, .4); };
const cRust = (c = '#8a4a2a') => e => { for (const [x, y, z] of [[.3, .8, .26], [-.34, .5, .26], [.42, 1.0, 0], [-.1, .96, .22]]) A(e.B, sph(.12), mat(c), x * e.k, y, z * e.k, 0, 0, 0, 1.2, 1, .25); };
const cDial = e => { A(e.B, cyl(.22 * e.k, .22 * e.k, .05, 12), mat('#f4efe0'), 0, .64, .27 * e.k, Math.PI / 2); A(e.B, box(.03, .18, .03), e.dk, 0, .72, .3 * e.k); A(e.B, box(.03, .13, .03), e.dk, .05, .62, .3 * e.k, 0, 0, -1.1); A(e.B, tor(.23 * e.k, .025), mat('#e8bd4c'), 0, .64, .28 * e.k); };
const cWheels = e => { for (const s of [-1, 1]) for (const z of [-.22, .3]) { A(e.g, cyl(.3, .3, .14, 10), e.dk, s * .5 * e.k, .3, z, 0, 0, Math.PI / 2); A(e.g, cyl(.1, .1, .16, 6), e.glow, s * .5 * e.k, .3, z, 0, 0, Math.PI / 2); } A(e.g, box(.9 * e.k, .14, .9), e.pl2, 0, .46, .04); };
const cPlow = e => { A(e.B, box(1.0 * e.k, .5, .08), e.pl2, 0, .3, .5 * e.k, -.35); A(e.B, box(1.02 * e.k, .06, .09), e.glow, 0, .5, .44 * e.k, -.35); };
const cGate = (c = '#e8bd4c') => e => { for (const s of [-1, 1]) A(e.B, box(.1, 1.5, .1), mat(c), s * .62 * e.k, .6, .34 * e.k); A(e.B, box(1.36 * e.k, .12, .12), mat(c), 0, 1.36, .34 * e.k); for (let i = -2; i <= 2; i++) A(e.B, box(.035, 1.3, .035), mat(c), i * .2 * e.k, .68, .34 * e.k); };
const cAnvil = (El, s, k, m) => { if (s > 0) return; A(El, box(.5 * k, .2, .3 * k), m.dk, 0, -.74, .1); A(El, box(.3 * k, .16, .24 * k), m.dk, 0, -.6, .1); A(El, cone(.1 * k, .3, 4), m.dk, 0, -.74, .4, Math.PI / 2); };
const cHammer = (El, s, k, m) => { if (s < 0) return; A(El, cyl(.05, .05, 1.0, 6), m.dk, 0, -.6, .3, Math.PI / 2 - .3); A(El, box(.34 * k, .3, .5 * k), m.pl2, 0, -.86, .72); A(El, box(.36 * k, .08, .52 * k), m.glow, 0, -.86, .72); };
const cShield = (El, s, k, m) => { if (s > 0) return; A(El, box(.08, .9, .7 * k), m.pl, -.14 * k, -.3, .1); A(El, box(.09, .7, .08), m.glow, -.16 * k, -.3, .1); };
const cBlade = (El, s, k, m) => { if (s < 0) return; A(El, box(.03, .9, .16), m.glow, 0, -1.0, 0); A(El, box(.2 * k, .08, .24 * k), m.dk, 0, -.62, 0); };
const cCannon = (El, s, k, m) => { if (s < 0) return; A(El, cyl(.1 * k, .13 * k, .6, 8), m.dk, 0, -.8, 0); A(El, cyl(.07 * k, .07 * k, .06, 8), m.glow, 0, -1.1, 0); };
const cPress = (El, s, k, m) => { A(El, box(.42 * k, .2, .46 * k), m.pl2, 0, -.66, 0); A(El, box(.44 * k, .05, .48 * k), m.glow, 0, -.78, 0); };
const cClaw = (El, s, k, m) => { for (let i = -1; i <= 1; i++) A(El, cone(.035, .34, 4), m.pl2, i * .08, -.78, .04, Math.PI, 0, i * .25); };
const both = (...fs) => (El, s, k, m) => fs.forEach(f => f(El, s, k, m));

// ---- Starwright automatons: tall, robed in white ware, a halo and a slit of light for a face. They glide: no legs.
export function automaton(o = {}) {
  const g = new THREE.Group(), c = o.c || '#e8e2d4', pc = mat(c), pc2 = mat(shade(c, .84)), dk = mat(o.dark || '#8a8478'), hl = o.halo || '#ffe6a0', glow = mat(hl, 1), k = o.bulk || 1, y0 = .2;
  A(g, lathe([[.52 * k, 0], [.5 * k, .1], [.34 * k, .9], [.22 * k, 1.5], [.2 * k, 1.62]], 10), pc, 0, y0, 0);
  A(g, tor(.51 * k, .03), glow, 0, y0 + .08, 0, Math.PI / 2); for (let i = 0; i < 3; i++) A(g, octa(.05), glow, 0, y0 + .45 + i * .32, (.45 - i * .085) * k, 0, 0, 0, 1, 1.6, .5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5; A(g, box(.03, 1.5, .03), pc2, Math.sin(a) * .37 * k, y0 + .8, Math.cos(a) * .37 * k, Math.cos(a) * -.2, 0, Math.sin(a) * .2); }
  const B = J(g, 0, y0 + 1.6, 0); A(B, cyl(.2 * k, .22 * k, .5, 8), pc2, 0, .25, 0); A(B, sph(.26 * k), pc, 0, .5, 0, 0, 0, 0, 1.3, .55, .9); A(B, tor(.14 * k, .035), dk, 0, .62, 0, Math.PI / 2);
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .34 * k, .5, 0, 0, 0, s * .15)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.55, 0, -.4, 0, 0));
    A(Sh, sph(.08 * k), pc); A(Sh, cyl(.05, .045, .55, 6), pc2, 0, -.27, 0); A(El, sph(.055), dk); A(El, cyl(.045, .035, .5, 6), pc2, 0, -.25, 0); A(El, sph(.06), pc, 0, -.54, 0, 0, 0, 0, 1, 1.3, .8);
    if (o.arm) o.arm(El, s, k, { pc, pc2, dk, glow }); else A(El, box(.02, .46, .15), glow, 0, -.84, 0); }
  const R = .2 * k, H = tag(5, J(B, 0, .7, 0, 0, o.turn ?? .12, 0)); A(H, cyl(.05, .07, .16, 6), dk, 0, .02, 0);
  A(H, sph(R), pc, 0, .3, 0, 0, 0, 0, .9, 1.22, .92); A(H, box(R * 1.3, R * .2, R * .2), glow, 0, .32, R * .84); A(H, sph(R * .7), pc2, 0, .5, -R * .2, 0, 0, 0, 1, .7, 1);
  if (o.noHalo) A(H, tor(R * 1.7, .02), dk, 0, .45, -R * .8); else A(H, tor(R * 1.7, .022), glow, 0, .45, -R * .8);
  const e = { g, B, H, k, R, glow, hl, pc, pc2, dk, y0 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}
const aSnuffer = (El, s, k, m) => { if (s < 0) { A(El, box(.02, .3, .1), m.dk, 0, -.74, 0); return; } A(El, cyl(.025, .025, 1.9, 5), m.dk, 0, -.2, .1, .15); A(El, cone(.14, .26, 8), mat('#2a2630'), 0, .86, .26, .15); A(El, sph(.05), mat('#ff8a3a', 1), 0, .72, .24); };
const aLantern = (El, s, k, m) => { if (s < 0) { A(El, box(.02, .46, .15), m.glow, 0, -.84, 0); return; } A(El, cyl(.015, .015, .3, 4), m.dk, 0, -.7, 0); A(El, cyl(.1, .1, .22, 6), m.glow, 0, -.94, 0); A(El, cone(.13, .1, 6), m.dk, 0, -.8, 0); A(El, cyl(.12, .12, .03, 6), m.dk, 0, -1.06, 0); };
const aWheel = (El, s, k, m) => { if (s < 0) return; A(El, cyl(.26, .26, .06, 12), mat('#c9d2de'), 0, -.82, .05, 0, 0, Math.PI / 2); A(El, cyl(.2, .2, .07, 12), m.glow, 0, -.82, .05, 0, 0, Math.PI / 2); };
const aTools = (El, s, k, m) => { A(El, cyl(.02, .02, .4, 4), m.dk, 0, -.74, 0); A(El, s > 0 ? box(.16, .1, .06) : octa(.07), s > 0 ? m.dk : m.glow, 0, -.96, 0); };
const aCrack = e => { A(e.H, box(.015, e.R * 1.6, .02), mat('#2a2420'), e.R * .3, .34, e.R * .82, 0, 0, .5); A(e.H, box(.015, e.R * .8, .02), mat('#2a2420'), e.R * .5, .2, e.R * .7, 0, 0, -.6); A(e.B, box(.02, .34, .02), mat('#2a2420'), -.1, .3, .21 * e.k, 0, 0, .3); A(e.g, cone(.2, .5, 4), mat('#14120e'), .3 * e.k, e.y0 + .26, .3 * e.k, Math.PI, 0, .3); };
const aWings = e => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tag(s > 0 ? 28 : 29, A(e.B, box(.02, .9 - i * .2, .16), e.glow, s * (.3 + i * .16) * e.k, .7 - i * .1, -.26, .2, 0, -s * (.5 + i * .3))); };
const aCrown = e => { for (let i = 0; i < 7; i++) A(e.H, cone(.025, .2, 4), e.glow, Math.sin(i * .9) * e.R * .7, .58, Math.cos(i * .9) * e.R * .7 - .02); };

// ---- divers of the Covenant: brass helm with a lit faceplate, a suit weighted for the sea floor, a lamp-headed harpoon
export function diver(o = {}) {
  const g = new THREE.Group(), c = o.c || '#3a2a4a', su = mat(c), su2 = mat(shade(c, .72)), br = mat(o.brass || '#b8863a'), br2 = mat(shade(o.brass || '#b8863a', .7)), gl = o.glow || '#6affef', glow = mat(gl, 1), k = o.bulk || 1, hip = .8;
  for (const s of [-1, 1]) { const L = tag(s > 0 ? 2 : 1, J(g, s * .16 * k, hip, 0)), Kn = tag(s > 0 ? 12 : 11, J(L, 0, -.38, 0));
    A(L, cyl(.13 * k, .11 * k, .4, 7), su, 0, -.19, 0); A(Kn, sph(.11 * k), su2); A(Kn, cyl(.11 * k, .1 * k, .3, 7), su, 0, -.16, 0); A(Kn, box(.2 * k, .16, .34 * k), br2, 0, -.34, .05); A(Kn, box(.22 * k, .05, .36 * k), br, 0, -.4, .05); }
  const B = J(g, 0, hip, 0); A(B, lathe([[.22 * k, 0], [.28 * k, .2], [.3 * k, .55], [.22 * k, .78]], 9), su, 0, 0, 0, 0, 0, 0, 1, 1, .85);
  A(B, tor(.27 * k, .045), br2, 0, .16, 0, Math.PI / 2, 0, 0, 1, .85, 1); for (let i = 0; i < 6; i++) A(B, box(.08, .12, .06), br, Math.sin(i * 1.047) * .28 * k, .12, Math.cos(i * 1.047) * .24 * k, 0, i * 1.047, 0);
  A(B, sph(.3 * k), br, 0, .74, 0, 0, 0, 0, 1.15, .42, .95); A(B, cyl(.07, .07, .05, 8), glow, .1 * k, .52, .27 * k, Math.PI / 2);
  for (const s of [-1, 1]) { A(B, cyl(.09 * k, .09 * k, .56, 8), br2, s * .12 * k, .46, -.3 * k); A(B, sph(.09 * k), br, s * .12 * k, .76, -.3 * k); }
  A(B, tor(.16, .025, Math.PI), su2, .1 * k, .9, -.16 * k, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .34 * k, .68, 0, 0, 0, s * .1)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.34, 0, -.3, 0, 0));
    A(Sh, sph(.12 * k), su2); A(Sh, cyl(.1 * k, .09 * k, .34, 7), su, 0, -.17, 0); A(El, cyl(.09 * k, .1 * k, .3, 7), su, 0, -.15, 0); A(El, tor(.1 * k, .03), br, 0, -.26, 0, Math.PI / 2); A(El, sph(.1 * k), su2, 0, -.38, 0, 0, 0, 0, 1, 1.1, .9);
    if (s > 0 && !o.noSpear) { A(El, cyl(.025, .025, 1.5, 5), br2, 0, -.4, .25, Math.PI / 2); A(El, cone(.06, .3, 4), mat('#c9d2de'), 0, -.4, 1.12, Math.PI / 2); A(El, sph(.07), glow, 0, -.4, .9); A(El, tor(.08, .015), br, 0, -.4, .9); }
    if (o.arm) o.arm(El, s, k, { su, br, br2, glow }); }
  const R = .26 * k * (o.headK || 1), H = tag(5, J(B, 0, .86, 0, 0, o.turn ?? .15, 0));
  A(H, sph(R), br, 0, R * .95, 0); A(H, cyl(R * .62, R * .62, R * .2, 10), glow, 0, R * .95, R * .86, Math.PI / 2); A(H, tor(R * .68, R * .12), br2, 0, R * .95, R * .9);
  for (const i of [-1, 0, 1]) A(H, box(R * .05, R * 1.2, R * .06), br2, i * R * .34, R * .95, R * 1.0); A(H, box(R * 1.2, R * .05, R * .06), br2, 0, R * .95, R * 1.0);
  for (const s of [-1, 1]) { A(H, cyl(R * .3, R * .3, R * .16, 8), br2, s * R * .92, R * .95, 0, 0, 0, Math.PI / 2); A(H, cyl(R * .2, R * .2, R * .18, 8), glow, s * R * .94, R * .95, 0, 0, 0, Math.PI / 2); }
  A(H, cyl(R * .16, R * .22, R * .3, 6), br2, 0, R * 1.95, 0); A(H, cyl(R * .9, R * 1.0, R * .24, 10), br2, 0, R * .05, 0);
  const e = { g, B, H, k, R, glow, gl, su, br, br2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- Lanternfolk: moth-winged people of the Night Market, tall and thin, kept light at the belt
export function mothfolk(o = {}) {
  const g = new THREE.Group(), body = o.c || '#3a3044', wc = o.wing || '#6a5a7a', gl = o.glow || '#ffd27a', bm = mat(body), bm2 = mat(shade(body, .7)), fuzz = mat(o.fuzz || shade(wc, 1.35)), wm = mat(wc), wm2 = mat(shade(wc, .72)), glow = mat(gl, 1), k = o.bulk || 1, hip = .95;
  for (const s of [-1, 1]) { const L = tag(s > 0 ? 2 : 1, J(g, s * .1 * k, hip, 0)), Kn = tag(s > 0 ? 12 : 11, J(L, 0, -.46, 0)); A(L, cyl(.06 * k, .05 * k, .48, 6), bm2, 0, -.23, 0); A(Kn, cyl(.05 * k, .04 * k, .46, 6), bm2, 0, -.23, 0); A(Kn, cone(.05 * k, .22, 4), bm2, 0, -.46, .08, Math.PI / 2); }
  const B = J(g, 0, hip, 0); A(B, lathe([[.3 * k, -.5], [.2 * k, 0], [.15 * k, .4], [.2 * k, .74], [.1 * k, .86]], 9), bm, 0, 0, 0, 0, 0, 0, 1, 1, .8);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; A(B, sph(.1 * k), fuzz, Math.sin(a) * .15 * k, .82, Math.cos(a) * .12 * k); }       // the ruff
  A(B, tor(.19 * k, .025), mat('#8a7a6a'), 0, .06, 0, Math.PI / 2, 0, 0, 1, .8, 1); const Ln = J(B, .2 * k, 0, .14 * k); A(Ln, cyl(.012, .012, .12, 4), mat('#8a7a6a'), 0, -.04, 0); A(Ln, cyl(.07, .07, .16, 6), glow, 0, -.2, 0); A(Ln, cone(.09, .07, 6), mat('#8a7a6a'), 0, -.09, 0); A(Ln, cyl(.08, .08, .02, 6), mat('#8a7a6a'), 0, -.29, 0);
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .2 * k, .72, 0, 0, 0, s * .12)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.42, 0, -.4, 0, 0)); A(Sh, cyl(.05 * k, .04 * k, .44, 6), bm, 0, -.21, 0); A(El, cyl(.04 * k, .03 * k, .42, 6), bm2, 0, -.21, 0); for (let i = -1; i <= 1; i++) A(El, cone(.012, .14, 3), bm2, i * .025, -.48, 0, Math.PI, 0, i * .3); if (o.arm) o.arm(El, s, k, { bm, glow }); }
  for (const s of [-1, 1]) { const Wg = tag(s > 0 ? 28 : 29, J(B, s * .08, .66, -.14 * k, 0, -s * .5, 0));
    A(Wg, ext([[0, 0], [.5, .9], [1.3, 1.1], [1.5, .3], [.9, -.2]], .03, .008), wm, 0, 0, 0, 0, s > 0 ? 0 : Math.PI, 0, .8 * k, .8 * k, 1); A(Wg, ext([[0, 0], [.9, -.2], [1.1, -.9], [.4, -1.1]], .03, .008), wm2, 0, -.04, 0, 0, s > 0 ? 0 : Math.PI, 0, .8 * k, .8 * k, 1);
    A(Wg, sph(.15 * k), glow, s * .78 * k, .44 * k, .03, 0, 0, 0, 1, 1, .15); A(Wg, sph(.08 * k), mat('#14101c'), s * .78 * k, .44 * k, .05, 0, 0, 0, 1, 1, .15, false); A(Wg, sph(.08 * k), glow, s * .56 * k, -.5 * k, .03, 0, 0, 0, 1, 1, .15); }
  const R = .2 * k, H = tag(5, J(B, 0, .9, 0, 0, o.turn ?? .15, 0)); A(H, sph(R), bm, 0, R * .9, 0, 0, 0, 0, .92, 1.1, .95);
  for (const s of [-1, 1]) { A(H, sph(R * .42), glow, s * R * .46, R * 1.0, R * .62, 0, s * .4, 0, 1, 1.25, .6); const An = J(H, s * R * .35, R * 1.8, R * .2, -.5, 0, -s * .5); A(An, cyl(.01, .014, .5 * k, 3), fuzz, 0, .25 * k, 0); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) A(An, cone(.008, .12 * k * (1 - i * .08), 3), fuzz, q * .04, (.1 + i * .07) * k, 0, 0, 0, -q * 1.1); }
  A(H, cone(R * .12, R * .3, 4), bm2, 0, R * .6, R * .92, Math.PI / 2 + .5);
  const e = { g, B, H, k, R, glow, gl, bm, bm2, wm }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- drones: a floating eye of white ware in a ring
export function drone(o = {}) {
  const g = new THREE.Group(), sh = mat(o.c || '#c8d0dc'), sh2 = mat(shade(o.c || '#c8d0dc', .7)), dk = mat('#4a5260'), gl = o.core || '#6affff', glow = mat(gl, 1), k = o.bulk || 1, y = 1.6;
  const B = J(g, 0, y, 0), H = tag(5, J(B, 0, 0, 0));
  A(H, sph(.4 * k), sh); A(H, sph(.34 * k), sh2, 0, -.1 * k, -.06 * k); A(H, cyl(.24 * k, .24 * k, .1, 10), dk, 0, .02, .34 * k, Math.PI / 2); A(H, sph(.18 * k), glow, 0, .02, .34 * k, 0, 0, 0, 1, 1, .6); A(H, sph(.07 * k), mat('#ffffff', 1), .05 * k, .07, .43 * k, 0, 0, 0, 1, 1, .4);
  for (const s of [-1, 1]) A(H, box(.04, .1, .3 * k), glow, s * .36 * k, .1 * k, 0, 0, 0, s * .3);
  A(B, tor(.64 * k, .05), sh2, 0, 0, 0, Math.PI / 2 + .12, 0, .1); A(B, tor(.64 * k, .02), glow, 0, .03, 0, Math.PI / 2 + .12, 0, .1);
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; A(B, cyl(.02, .035, .5 * k, 4), dk, Math.cos(a) * .26 * k, -.52 * k, Math.sin(a) * .26 * k, Math.sin(a) * .25, 0, -Math.cos(a) * .25); A(B, octa(.04), glow, Math.cos(a) * .32 * k, -.78 * k, Math.sin(a) * .32 * k); }
  A(B, cyl(.012, .012, .4 * k, 4), dk, -.14 * k, .52 * k, -.1 * k); A(B, sph(.035), glow, -.14 * k, .74 * k, -.1 * k);
  const e = { g, B, H, k, R: .4 * k, glow, gl, sh, dk }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- the Remnant: what is left of the One Beneath. A dark mass hung with mouths, each full of light it took.
export function remnant(o = {}) {
  const g = new THREE.Group(), c = o.c || '#1a1622', m = mat(c), m2 = mat(shade(c, 1.6)), dk = mat('#07060a'), gl = o.glow || '#ff9a3a', glow = mat(gl, 1), tooth = mat('#e8dcc4'), k = o.bulk || 1, y = 1.75, n = o.mouths || 6;
  const B = J(g, 0, y, 0); A(B, sph(1.05 * k), m, 0, 0, 0, 0, 0, 0, 1.15, 1, 1.05);
  for (const [x, yy, z, r] of [[.7, .5, -.3, .6], [-.8, .2, -.2, .55], [.2, -.6, .2, .6], [-.3, .8, -.4, .5], [.5, -.3, -.7, .5]]) A(B, sph(r * k), m, x * k, yy * k, z * k, x, yy, z);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; tag(7, A(B, cone(.16 * k, (.6 + (i % 3) * .3) * k, 4), i % 2 ? m : m2, Math.sin(a) * .7 * k, -.85 * k, Math.cos(a) * .6 * k, Math.PI, a, 0, 1, 1, .5)); }
  const mouth = (x, yy, z, r, part) => { const a = Math.atan2(x, z), O = J(B, x * k, yy * k, z * k, 0, a, 0), M = part ? tag(part, J(O, 0, 0, 0, -Math.asin(Math.max(-1, Math.min(1, yy / 1.1))) * .7, 0, 0)) : J(O, 0, 0, 0, -Math.asin(Math.max(-1, Math.min(1, yy / 1.1))) * .7, 0, 0);
    A(M, sph(r * k), dk, 0, 0, 0, 0, 0, 0, 1.25, .7, .4, false); A(M, sph(r * .62 * k), glow, 0, 0, .04 * k, 0, 0, 0, 1.2, .6, .4, false); A(M, tor(r * 1.02 * k, r * .16 * k), m2, 0, 0, .02, 0, 0, 0, 1.25, .72, 1);
    for (let i = -2; i <= 2; i++) { A(M, cone(r * .1 * k, r * .42 * k, 4), tooth, i * r * .4 * k, r * .42 * k, .08 * k, Math.PI, 0, 0, 1, 1, 1, false); A(M, cone(r * .1 * k, r * .42 * k, 4), tooth, (i + .5) * r * .4 * k, -r * .42 * k, .08 * k, 0, 0, 0, 1, 1, 1, false); } };
  mouth(0, .05, 1.05, .42, 5);
  for (let i = 1; i < n; i++) { const a = i * 2.4, yy = Math.sin(i * 1.3) * .7; mouth(Math.sin(a) * 1.02 * Math.cos(yy * .8), yy, Math.cos(a) * 1.0 * Math.cos(yy * .8), .2 + (i % 3) * .05, 0); }
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .95 * k, .3 * k, .1, .2, 0, s * .9)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.9 * k, 0, -.6, 0, -s * .3));
    A(Sh, cyl(.12 * k, .2 * k, .95 * k, 6), m, 0, -.45 * k, 0); A(El, cyl(.05 * k, .12 * k, .95 * k, 6), m2, 0, -.46 * k, 0); for (let i = -1; i <= 1; i++) A(El, cone(.03 * k, .4 * k, 4), m, i * .05 * k, -1.08 * k, 0, Math.PI, 0, i * .35); }
  for (let i = 0; i < 7; i++) { const a = i * .9; tag(7, A(B, sph((.07 + (i % 2) * .03) * k), mat(['#ffe27a', '#7ad8ff', '#ff7aa8'][i % 3], 1), Math.cos(a) * 1.5 * k, (-.3 + (i % 4) * .4) * k, Math.sin(a) * 1.35 * k)); }
  const e = { g, B, H: B, k, R: .5 * k, glow, gl, m, m2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- star-eater fragments: a shard of the dark between stars, one violet eye, legs like struts
export function eater(o = {}) {
  const g = new THREE.Group(), c = o.c || '#15121c', m = mat(c), m2 = mat(shade(c, 1.9)), gl = o.glow || '#c86aff', glow = mat(gl, 1), k = o.bulk || 1, y = 1.25 * k, legs = o.legs || 3;
  const B = J(g, 0, y, 0); A(B, octa(.62 * k), m, 0, 0, 0, 0, .4, 0, 1.25, .8, 1.7); A(B, octa(.4 * k), m2, 0, .16 * k, -.3 * k, .4, 0, .3, 1, .7, 1.5);
  for (let i = 0; i < 5; i++) A(B, octa(.12 * k), glow, Math.sin(i * 2.3) * .2 * k, (.4 + (i % 2) * .12) * k, (-.6 + i * .25) * k, .3, i, 0, .5, 3 - Math.abs(i - 2) * .5, .5);
  const H = tag(5, J(B, 0, .05 * k, .72 * k)); A(H, octa(.34 * k), m2, 0, 0, 0, 0, 0, 0, 1, .9, 1.2); A(H, sph(.2 * k), glow, 0, .02, .22 * k, 0, 0, 0, 1, 1, .5); A(H, sph(.08 * k), mat('#0a0410'), 0, .02, .31 * k, 0, 0, 0, .5, 1.5, .4, false);
  for (const s of [-1, 1]) A(H, cone(.05 * k, .4 * k, 4), m, s * .16 * k, -.18 * k, .26 * k, Math.PI / 2 + .5, 0, -s * .3);
  for (const s of [-1, 1]) for (let i = 0; i < legs; i++) { const z = (.45 - i * .45) * k, Lg = tag((s > 0 ? 45 : 41) + i, J(B, s * .4 * k, -.05 * k, z, 0, 0, -s * 1.15)), Kn = J(Lg, 0, .85 * k, 0, 0, 0, -s * 1.9);
    A(Lg, cyl(.035 * k, .06 * k, .85 * k, 4), m2, 0, .42 * k, 0); A(Kn, sph(.07 * k), glow); A(Kn, cyl(.015 * k, .045 * k, 1.5 * k, 4), m, 0, .75 * k, 0); }
  const e = { g, B, H, k, R: .34 * k, glow, gl, m, m2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- the Sleeper and its parts: an eye in a shell of silver plates (mode 'eye'), one arm of it ('tendril'), a hand ('hand')
export function sleeper(o = {}) {
  const g = new THREE.Group(), c = o.c || '#e8ecf4', wh = mat(c), sv = mat(o.plate || '#a8acc0'), sv2 = mat(shade(o.plate || '#a8acc0', .7)), gl = o.glow || '#7a3aff', glow = mat(gl, 1), dk = mat('#0a0410'), k = o.bulk || 1, mode = o.mode || 'eye';
  const tendril = (parent, x, y, z, rz, rx, len, r, p0, tip) => { let P = J(parent, x, y, z, rx, 0, rz); const n = 6; for (let i = 0; i < n; i++) { const S = p0 ? tag(p0 + i, J(P, 0, i ? len / n : 0, 0, .22, 0, 0)) : J(P, 0, i ? len / n : 0, 0, .22, 0, 0), rr = r * (1 - i / n * .75);
      A(S, cyl(rr * .8, rr, len / n * 1.1, 6), i % 2 ? sv : wh, 0, len / n * .5, 0); if (i % 2) A(S, sph(rr * .5), glow, 0, len / n * .5, rr * .8, 0, 0, 0, 1, 1, .5); P = S; } if (tip) tip(P, len / n); return P; };
  if (mode === 'tendril') { A(g, sph(.6 * k), sv2, 0, .05, 0, 0, 0, 0, 1.3, .3, 1.3); tendril(g, 0, .1, 0, 0, -.5, 2.8 * k, .34 * k, 50, (P, l) => { A(P, cone(.1 * k, .5 * k, 5), glow, 0, l + .2 * k, 0); }); for (let i = 0; i < 5; i++) A(g, cone(.1 * k, .5 * k, 4), sv, Math.sin(i * 1.26) * .5 * k, .2, Math.cos(i * 1.26) * .5 * k, Math.cos(i * 1.26) * .5, 0, -Math.sin(i * 1.26) * .5); return g; }
  if (mode === 'hand') { A(g, sph(.7 * k), sv2, 0, .05, 0, 0, 0, 0, 1.3, .3, 1.3); const W = tag(5, J(g, 0, .1, 0)); A(W, cyl(.3 * k, .4 * k, 1.1 * k, 8), wh, 0, .55 * k, 0); A(W, sph(.5 * k), sv, 0, 1.3 * k, 0, 0, 0, 0, 1.2, .7, .7); A(W, sph(.2 * k), glow, 0, 1.3 * k, .3 * k, 0, 0, 0, 1, 1, .5); A(W, sph(.08 * k), dk, 0, 1.3 * k, .4 * k, 0, 0, 0, .5, 1.5, .4, false);
    for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; tendril(W, Math.sin(a) * .45 * k, 1.5 * k, 0, -a * .9, i === 0 || i === 4 ? .3 : .1, (1.3 - Math.abs(i - 2) * .15) * k, .13 * k, 0, (P, l) => A(P, cone(.05 * k, .3 * k, 4), glow, 0, l + .1 * k, 0)); } return g; }
  const y = 1.6 * k, B = J(g, 0, y, 0), R = 1.0 * k; A(B, sph(R), wh);
  const H = tag(5, J(B, 0, 0, 0)); A(H, sph(R * .62), glow, 0, 0, R * .66, 0, 0, 0, 1, 1, .5); A(H, sph(R * .26), dk, 0, 0, R * .93, 0, 0, 0, .5, 1.6, .3, false); A(H, tor(R * .64, R * .05), sv2, 0, 0, R * .78);
  if (o.closed) { A(H, sph(R * 1.03), sv, 0, 0, 0, 0, 0, 0, 1, 1, 1); A(H, box(R * 1.3, R * .05, R * .1), glow, 0, -R * .05, R * 1.0); for (let i = -3; i <= 3; i++) A(H, cone(R * .03, R * .2, 3), sv2, i * R * .18, -R * .16, R * (1.0 - Math.abs(i) * .03), Math.PI); }
  else { A(H, sph(R * 1.04), sv, 0, R * .3, -R * .02, -.75, 0, 0, 1, .55, 1); A(H, sph(R * 1.04), sv, 0, -R * .36, -R * .02, .75, 0, 0, 1, .5, 1); }
  const np = o.plates ?? 7; for (let i = 0; i < np; i++) { const a = i / np * Math.PI * 2 + .4; if (Math.cos(a) > .55) continue; A(B, box(R * .9, R * .14, R * .7), i % 2 ? sv : sv2, Math.sin(a) * R * 1.0, Math.sin(i * 1.7) * R * .4, Math.cos(a) * R * 1.0 - R * .1, 0, a, .3); A(B, box(R * .5, R * .04, R * .04), glow, Math.sin(a) * R * 1.06, Math.sin(i * 1.7) * R * .4, Math.cos(a) * R * 1.06 - R * .1, 0, a, .3); }
  if (o.arms !== 0) for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * R * .8, R * .25, -R * .1, .3, 0, s * 1.0)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -R * 1.1, 0, -.7, 0, -s * .4));
    A(Sh, cyl(R * .14, R * .22, R * 1.1, 6), wh, 0, -R * .55, 0); A(El, sph(R * .16), sv); A(El, cyl(R * .07, R * .14, R * 1.2, 6), sv, 0, -R * .6, 0); for (let i = -1; i <= 1; i++) A(El, cone(R * .06, R * .5, 4), glow, i * R * .09, -R * 1.4, 0, Math.PI, 0, i * .35); }
  if (o.tail) for (let i = 0; i < 4; i++) tag(7, A(B, cone(R * (.2 - i * .03), R * (.9 + i * .2), 5), i % 2 ? sv : wh, Math.sin(i * 1.6) * R * .3, -R * .9, Math.cos(i * 1.6) * R * .3 - R * .2, Math.PI, 0, 0));
  const e = { g, B, H, k, R, glow, gl, wh, sv, sv2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- antibodies: what the Sleeper's shell sends against intruders. A white cell with one eye and a skirt of feelers.
export function antibody(o = {}) {
  const g = new THREE.Group(), c = o.c || '#f0f2f8', wh = mat(c), wh2 = mat(shade(c, .82)), gl = o.glow || '#b07aff', glow = mat(gl, 1), k = o.bulk || 1, y = 1.5;
  const B = J(g, 0, y, 0); A(B, fac(new THREE.IcosahedronGeometry(.62 * k, 1)), wh); for (let i = 0; i < 8; i++) { const a = i * 2.4, yy = Math.sin(i * 1.9) * .45; A(B, cone(.07 * k, .3 * k, 4), wh2, Math.sin(a) * .56 * k * Math.cos(yy), (yy + .15) * k, Math.cos(a) * .56 * k * Math.cos(yy) - .08, Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); }
  const H = tag(5, J(B, 0, .03, .42 * k)); A(H, sph(.3 * k), glow, 0, 0, .05, 0, 0, 0, 1, 1, .6); A(H, sph(.12 * k), mat('#0a0410'), 0, 0, .2 * k, 0, 0, 0, .5, 1.5, .4, false); A(H, tor(.31 * k, .04), wh2, 0, 0, .1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, Lg = tag(i % 2 ? 1 : 2, J(B, Math.cos(a) * .42 * k, -.36 * k, Math.sin(a) * .42 * k, Math.sin(a) * .5, 0, -Math.cos(a) * .5)), Kn = tag(i % 2 ? 11 : 12, J(Lg, 0, -.55 * k, 0, -Math.sin(a) * .5, 0, Math.cos(a) * .5));
    A(Lg, cyl(.06 * k, .04 * k, .56 * k, 5), wh2, 0, -.28 * k, 0); A(Kn, cyl(.035 * k, .012 * k, .6 * k, 5), wh, 0, -.3 * k, 0); A(Kn, sph(.04 * k), glow, 0, -.62 * k, 0); }
  const e = { g, B, H, k, R: .3 * k, glow, gl, wh, wh2 }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- machines that stand where they were left: a foot, a mast, and a head that says what it was for
export function machine(o = {}) {
  const g = new THREE.Group(), c = o.c || '#9aa4b2', m1 = mat(c), m2 = mat(shade(c, 1.25)), dk = mat(shade(c, .55)), gl = o.glow || '#c86aff', glow = mat(gl, 1), k = o.bulk || 1, hd = o.head || 'antenna', h = o.mast ?? 1.6;
  A(g, cyl(.5 * k, .7 * k, .4, 8), m1, 0, .2, 0); A(g, cyl(.56 * k, .56 * k, .06, 8), glow, 0, .42, 0); for (let i = 0; i < 4; i++) A(g, box(.5 * k, .16, .2 * k), dk, Math.sin(i * 1.57) * .6 * k, .1, Math.cos(i * 1.57) * .6 * k, 0, i * 1.57, 0);
  if (o.legs) for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78, Lg = tag(i % 2 ? 1 : 2, J(g, Math.sin(a) * .4 * k, .5, Math.cos(a) * .4 * k, 0, a, 0)), Kn = tag(i % 2 ? 11 : 12, J(Lg, 0, .2, .5 * k)); A(Lg, cyl(.05, .07, .6 * k, 5), dk, 0, .1, .26 * k, 1.2); A(Kn, cyl(.03, .05, .8, 5), m1, 0, -.36, .1, -.25); }
  A(g, cyl(.11 * k, .15 * k, h, 6), m2, 0, .4 + h / 2, 0); for (let i = 1; i < 4; i++) A(g, tor(.15 * k, .03), dk, 0, .4 + h * i / 4, 0, Math.PI / 2);
  const H = tag(5, J(g, 0, .4 + h, 0)), R = .4 * k;
  if (hd === 'antenna') { A(H, dome(R * 1.5, .5), m2, 0, R * .2, 0, Math.PI - .5); A(H, cyl(.02, .02, R * 2.4, 4), dk, 0, R * 1.3, R * .3, .5); A(H, octa(R * .3), glow, 0, R * 2.3, R * .86); for (let i = 0; i < 3; i++) tag(7, A(H, tor(R * (.5 + i * .35), .02), glow, 0, R * (2.3 + i * .1), R * (.86 + i * .3), -.9)); for (const s of [-1, 1]) A(H, cyl(.015, .015, R * 2, 4), dk, s * R * .9, R * 1.2, -R * .3, 0, 0, -s * .3); }
  else if (hd === 'hive') { for (let i = 0; i < 9; i++) { const a = i * 2.4, yy = (i % 3) * R * .7; A(H, cyl(R * .42, R * .42, R * .5, 6), i % 2 ? m1 : m2, Math.sin(a) * R * .6, R * .5 + yy, Math.cos(a) * R * .6, Math.PI / 2, 0, a); A(H, cyl(R * .26, R * .26, R * .52, 6), glow, Math.sin(a) * R * .66, R * .5 + yy, Math.cos(a) * R * .66, Math.PI / 2, 0, a); } for (let i = 0; i < 5; i++) tag(7, A(H, sph(R * .16), m2, Math.sin(i * 1.3) * R * 2, R * (1 + (i % 3) * .6), Math.cos(i * 1.3) * R * 2)); }
  else if (hd === 'cradle') { A(H, sph(R * 1.1), mat('#bfe8f4'), 0, R * 1.2, 0, 0, 0, 0, 1, 1.2, 1); A(H, sph(R * .6), glow, 0, R * 1.2, 0, 0, 0, 0, 1.1, .8, 1.3); for (let i = 0; i < 3; i++) A(H, tor(R * .5 - i * .03, R * .06, Math.PI), mat('#ff9ad0'), 0, R * 1.25, -R * .3 + i * R * .3); for (let i = 0; i < 4; i++) A(H, tor(R * 1.15, R * .08, Math.PI), dk, 0, R * 1.2, 0, 0, i * .785, 0); A(H, cyl(R * 1.0, R * .7, R * .3, 8), dk, 0, R * .1, 0); for (let i = 0; i < 5; i++) A(H, cone(.03, R * 2, 4), dk, Math.sin(i * 1.26) * R * .9, -R * .6, Math.cos(i * 1.26) * R * .9, Math.PI, 0, 0); }
  else if (hd === 'lens') { for (const s of [-1, 1]) A(H, box(.08, R * 2.6, .1), dk, s * R * 1.5, R * 1.3, 0); A(H, tor(R * 1.4, R * .16), m2, 0, R * 1.5, 0, .3); A(H, cyl(R * 1.3, R * 1.3, R * .12, 14), glow, 0, R * 1.5, 0, Math.PI / 2 + .3); A(H, sph(R * .4), mat('#ffffff', 1), R * .4, R * 1.9, R * .2, 0, 0, 0, 1, 1, .3); }
  else if (hd === 'coil') { for (let i = 0; i < 5; i++) A(H, tor(R * (1.0 - i * .1), R * .14), i % 2 ? glow : m2, 0, R * (.3 + i * .5), 0, Math.PI / 2); A(H, sph(R * .5), glow, 0, R * 3.1, 0); for (let i = 0; i < 4; i++) tag(7, A(H, box(.03, R * .9, .03), glow, Math.sin(i * 1.6) * R * .8, R * 3.1 + Math.cos(i * 2.1) * R * .5, Math.cos(i * 1.6) * R * .8, i, 0, i * .8)); }
  else if (hd === 'tank') { A(H, cyl(R * 1.1, R * 1.1, R * .2, 10), dk, 0, R * .1, 0); A(H, cyl(R * 1.0, R * 1.0, R * 2.4, 10), mat('#8ff7c8', 1), 0, R * 1.4, 0); A(H, sph(R * .5), mat('#2a5a44'), 0, R * 1.3, 0, 0, 0, 0, .8, 1.5, .8); A(H, sph(R * .12), mat('#ffef6a', 1), R * .2, R * 1.7, R * .5); A(H, cyl(R * 1.1, R * 1.1, R * .2, 10), dk, 0, R * 2.7, 0); for (let i = 0; i < 3; i++) A(H, tor(R * 1.3, .03, Math.PI), dk, 0, R * 1.4, 0, 0, i * 1.05, 0); }
  else if (hd === 'mirror') { A(H, box(R * 3.2, R * 3.2, R * .2), dk, 0, R * 1.8, 0, -.5); A(H, box(R * 2.9, R * 2.9, R * .22), mat(o.face || '#e8ecf4', 1), 0, R * 1.8, .02, -.5); A(H, octa(R * .5), glow, 0, R * 3.6, -R * .7); for (const s of [-1, 1]) A(H, box(.08, R * 1.6, .08), m2, s * R * 1.7, R * .9, -R * .3); }
  else if (hd === 'gate') { for (const s of [-1, 1]) { A(H, box(R * .5, R * 4, R * .5), m2, s * R * 2, R * 1.4, 0); A(H, box(R * 1.4, R * 1.8, R * .12), mat(o.face || '#e8ecf4', 1), s * R * 2.9, R * 2, .1, 0, -s * .6, 0); } A(H, box(R * 4.6, R * .5, R * .5), m2, 0, R * 3.5, 0); A(H, box(R * 3.3, R * 3.6, R * .06), glow, 0, R * 1.6, 0); A(H, octa(R * .5), mat('#ffffff', 1), 0, R * 4.2, 0); }
  else if (hd === 'lamp') { A(H, box(R * 1.5, R * 1.7, R * 1.5), dk, 0, R * .9, 0); A(H, box(R * 1.1, R * 1.25, R * 1.56), glow, 0, R * .9, 0); A(H, box(R * 1.56, R * 1.25, R * 1.1), glow, 0, R * .9, 0); A(H, cone(R * 1.3, R * 1.1, 4), dk, 0, R * 2.3, 0, 0, Math.PI / 4); for (let i = 0; i < 3; i++) tag(7, A(H, octa(.04), glow, Math.sin(i * 2.1) * R * 1.4, R * (1.5 + i * .4), Math.cos(i * 2.1) * R * 1.4)); }
  const e = { g, B: g, H, k, R, glow, gl, m1, m2, dk, top: .4 + h }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- salamanders of the Ember Isles: low, long, legs out to the sides, fire in the cracks
export function lizard(o = {}) {
  const g = new THREE.Group(), c = o.c || '#3a1e14', sk = mat(c), sk2 = mat(shade(c, 1.5)), dk = mat(shade(c, .55)), gl = o.glow || '#ff7a2a', glow = mat(gl, 1), k = o.bulk || 1, y = .34 * k;
  const B = J(g, 0, y, 0); A(B, sph(.34 * k), sk, 0, 0, .3 * k, 0, 0, 0, 1, .7, 1.5); A(B, sph(.38 * k), sk, 0, 0, -.25 * k, 0, 0, 0, 1.05, .72, 1.6); A(B, sph(.3 * k), sk2, 0, -.08 * k, 0, 0, 0, 0, 1, .5, 2.4);
  for (let i = 0; i < 7; i++) { A(B, box(.05, .04, .2 * k), glow, 0, .25 * k, (.55 - i * .2) * k); if (i % 2) for (const s of [-1, 1]) A(B, box(.03, .03, .16 * k), glow, s * .2 * k, .18 * k, (.5 - i * .2) * k, 0, s * .7, 0); A(B, cone(.045 * k, .14 * k, 4), dk, 0, .3 * k, (.45 - i * .2) * k); }
  for (const [s, z, p] of [[-1, .42, 21], [1, .42, 22], [-1, -.5, 23], [1, -.5, 24]]) { const L = tag(p, J(B, s * .26 * k, 0, z * k, 0, 0, s * 1.2)), Kn = tag(p + 10, J(L, 0, -.32 * k, 0, 0, 0, -s * 1.2)); A(L, cyl(.09 * k, .07 * k, .34 * k, 5), sk, 0, -.16 * k, 0); A(Kn, cyl(.06 * k, .05 * k, .3 * k, 5), sk, 0, -.13 * k, 0); for (let i = -1; i <= 1; i++) A(Kn, cone(.02 * k, .16 * k, 4), dk, i * .05 * k, -.3 * k, .06 * k, Math.PI / 2 + .3, 0, -i * .4); }
  const T = tag(25, J(B, 0, 0, -.75 * k, -.08, 0, 0)); A(T, cone(.24 * k, 1.5 * k, 6), sk, 0, 0, -.7 * k, -Math.PI / 2, 0, 0, 1, 1, .7); A(T, cone(.1 * k, .5 * k, 5), glow, 0, 0, -1.55 * k, -Math.PI / 2); for (let i = 0; i < 4; i++) A(T, box(.04, .03, .14 * k), glow, 0, .12 * k - i * .02, (-.2 - i * .3) * k);
  const R = .24 * k * (o.headK || 1), H = tag(5, J(B, 0, .04 * k, .72 * k, 0, o.turn ?? .15, 0)); A(H, sph(R), sk, 0, 0, R * .5, 0, 0, 0, 1.15, .7, 1.5); A(H, box(R * 1.6, R * .3, R * 1.3), sk2, 0, R * .1, R * 1.4);
  for (const s of [-1, 1]) { A(H, sph(R * .2), glow, s * R * .62, R * .42, R * .7); A(H, sph(R * .09), mat('#1a0804'), s * R * .68, R * .44, R * .82, 0, 0, 0, .5, 1.4, .5, false); A(H, cone(R * .16, R * .6, 4), dk, s * R * .6, R * .5, -R * .1, -1.0, 0, -s * .5); }
  const Jw = tag(27, J(H, 0, -R * .25, R * .5, .3, 0, 0)); A(Jw, box(R * 1.4, R * .22, R * 1.5), dk, 0, 0, R * .8); A(Jw, box(R * 1.0, R * .1, R * 1.2), glow, 0, R * .14, R * .85); for (let i = -2; i <= 2; i++) A(Jw, cone(R * .07, R * .24, 4), mat('#eee8d2'), i * R * .28, R * .2, R * 1.45);
  if (o.frill) for (let i = -2; i <= 2; i++) A(H, ext([[0, 0], [.3, 1], [-.3, 1]], .03, .01), mat(o.frill, o.frillGlow), i * R * .3, R * .5, -R * .2, -.6, 0, -i * .35, R * 1.0, R * (1.3 - Math.abs(i) * .25), 1);
  const e = { g, B, N: H, H, T, Jw, R, k, L: 1, hh: y, glow, gl }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- eels of the Dusk Sea and the wyrms like them: a ribbon of a body that swims through the air, light along its back
export function eel(o = {}) {
  const g = new THREE.Group(), c = o.c || '#3a5a48', m = mat(c), m2 = mat(shade(c, .7)), bl = mat(o.belly || shade(c, 1.5)), gl = o.glow || '#8affc8', glow = mat(gl, 1), k = o.bulk || 1, n = 8, y = 1.25, seg = .46 * k;
  let P = J(g, 0, y, .5 * k), last = null;
  for (let i = 0; i < n; i++) { const r = .26 * k * (1 - i / n * .7), S = tag(50 + i, J(P, 0, 0, i ? -seg : 0, 0, Math.sin(i * 1.1) * .16, 0));
    A(S, sph(r), i % 2 ? m2 : m, 0, 0, -seg * .5, 0, 0, 0, .8, 1.15, seg / r * .62); A(S, sph(r * .8), bl, 0, -r * .3, -seg * .5, 0, 0, 0, .7, .9, seg / r * .55);
    A(S, ext([[-.5, 0], [.5, 0], [.2, 1], [-.4, .8]], .03, .008), glow, 0, r * 1.0, -seg * .5, 0, Math.PI / 2, 0, seg * .9, r * (o.fin || 1.1), 1);
    if (o.dots) for (const s of [-1, 1]) A(S, sph(r * .16), mat(o.dots, 1), s * r * .78, 0, -seg * .5, 0, 0, 0, .4, 1, 1);
    P = S; last = S; }
  A(last, ext([[0, 0], [.5, .8], [.2, 0], [.5, -.8]], .03, .008), glow, 0, 0, -seg * .9, 0, Math.PI / 2, 0, .5 * k, .5 * k, 1);
  const R = .24 * k * (o.headK || 1), H = tag(5, J(g, 0, y, .5 * k, 0, o.turn ?? .12, 0)); A(H, sph(R), m, 0, 0, R * .5, 0, 0, 0, .95, .85, 1.5); A(H, box(R * 1.2, R * .5, R * 1.1), m, 0, R * .1, R * 1.4);
  for (const s of [-1, 1]) { A(H, sph(R * .2), mat(o.eye || '#ffef6a', 1), s * R * .6, R * .4, R * 1.1); A(H, cone(.012, R * 1.4, 3), m2, s * R * .5, -R * .1, R * 1.9, Math.PI / 2 + .6, 0, -s * .4); A(H, ext([[0, 0], [.8, .3], [.6, -.5]], .03, .008), glow, s * R * .8, 0, R * .2, 0, s > 0 ? 0 : Math.PI, 0, R * 1.5, R * 1.5, 1); }
  const Jw = tag(27, J(H, 0, -R * .28, R * .6, .32, 0, 0)); A(Jw, box(R * 1.1, R * .26, R * 1.5), m2, 0, 0, R * .75); for (let i = -2; i <= 2; i++) { A(Jw, cone(R * .06, R * .36, 4), mat('#eee8d2'), i * R * .22, R * .26, R * 1.4); A(H, cone(R * .06, R * .3, 4), mat('#eee8d2'), i * R * .22, -R * .18, R * 1.85, Math.PI); }
  if (o.maw) A(Jw, box(R * .8, R * .1, R * 1.1), mat(o.maw, 1), 0, R * .16, R * .8);
  if (o.sparks) for (let i = 0; i < 6; i++) tag(7, A(g, box(.025, .26 * k, .025), mat(o.sparks, 1), Math.sin(i * 2.1) * .4 * k, y + Math.cos(i * 1.7) * .35 * k, .3 - i * .55 * k, i, 0, i * .9));
  const e = { g, B: g, N: H, H, T: last, Jw, R, k, L: 1, hh: y, glow, gl }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}

// ---- small pieces used by the entries below
const GD = '#c9a04a', GD2 = '#6a5018', LT = '#fff2b0', ASH = '#3e3a3a', ASH2 = '#1e1a1a', EMB = '#ff7a2a', VIO = '#c86aff', SIL = '#c8ccd8', MOONV = '#b07aff';
const head5 = g => { let H = null; g.traverse(o => { if (!H && !o.isMesh && o.userData.part === 5) H = o; }); return H; };
const embers = (n = 5, r = .5, y = 0) => e => { for (let i = 0; i < n; i++) tag(7, A(e.H || e.B, cone(.04, .18, 4), mat(FL[i % 4], 1), Math.sin(i * 2.1) * r * .3, y + .3 + (i % 3) * .1, Math.cos(i * 2.1) * r * .3)); };
const swarm = (c, glow, n = 8, r = 1) => e => { for (let i = 0; i < n; i++) { const a = i * 2.4, M = tag(7, J(e.g, Math.sin(a) * r * (.6 + (i % 3) * .2), (e.hh || 1.2) + Math.cos(i * 1.7) * .5, Math.cos(a) * r * (.5 + (i % 2) * .3), 0, a, 0)); for (const s of [-1, 1]) A(M, ext([[0, 0], [.8, .5], [.9, -.3], [.3, -.5]], .03, .006), mat(c, glow), 0, 0, 0, .3, s > 0 ? 0 : Math.PI, 0, .14, .14, 1); A(M, sph(.025), mat('#2a2018'), 0, 0, 0, 0, 0, 0, 1, 1, 2); } };
const coins = (n = 8) => e => { for (let i = 0; i < n; i++) A(e.B, cyl(.05, .05, .015, 8), mat('#ffd34d'), Math.sin(i * 2.3) * .22 * (e.k || 1), .16 + (i % 3) * .05, Math.cos(i * 2.3) * .3 * (e.L || 1), i, 0, i * .7); };
const eggs = (c = '#eef0f8', gl = MOONV, n = 4) => e => { for (let i = 0; i < n; i++) { A(e.B, sph(.11), mat(c), (i % 2 ? .12 : -.12), .2, .2 - i * .3, 0, 0, 0, 1, 1.3, 1); A(e.B, tor(.09, .015), mat(gl, 1), (i % 2 ? .12 : -.12), .22, .2 - i * .3, Math.PI / 2); } };
const maw = (c = EMB) => e => { A(e.H, cyl(e.R * .8, e.R * .55, e.R * .5, 8), mat('#140c08'), 0, 0, e.R * .8, Math.PI / 2); A(e.H, cyl(e.R * .55, e.R * .35, e.R * .2, 8), mat(c, 1), 0, 0, e.R * 1.02, Math.PI / 2); for (let i = 0; i < 8; i++) A(e.H, cone(e.R * .08, e.R * .34, 4), mat('#e8dcc4'), Math.sin(i * .785) * e.R * .62, Math.cos(i * .785) * e.R * .62, e.R * 1.1, Math.PI / 2 - Math.cos(i * .785) * .4, 0, Math.sin(i * .785) * .4); };
const slime = (c = '#7ac85a') => e => { for (let i = 0; i < 5; i++) A(e.B, cone(.05, .2, 5), mat(c, 1), Math.sin(i * 2.2) * .2, -.1, .3 - i * .28, Math.PI); };
const barn = e => { for (let i = 0; i < 6; i++) { A(e.B, cone(.07, .09, 6), mat('#d8d0c0'), Math.sin(i * 2.3) * .25 * (e.k || 1), .18, .3 - i * .22, .3, 0, Math.sin(i * 2.3) * -.8); } };
const horns = (c = '#d8ccb0', kk = 1) => e => { for (const s of [-1, 1]) { const Hn = J(e.H, s * e.R * .8, e.R * .6, -e.R * .1, 0, 0, -s * .3); A(Hn, tor(e.R * .9 * kk, e.R * .2 * kk, Math.PI * 1.15), mat(c), s * e.R * .5 * kk, 0, 0, Math.PI / 2, 0, s > 0 ? Math.PI : 0); A(Hn, cone(e.R * .2 * kk, e.R * .5 * kk, 5), mat(c), s * e.R * 1.4 * kk, 0, e.R * .2, Math.PI / 2); } };
const turf = (grass = '#6a8a3a', rock = '#8a8a7a', tree) => e => { A(e.B, sph(.3 * e.k), mat(grass), 0, .2 * e.k, -.05, 0, 0, 0, 1.05, .6, 1.0 * e.L); for (const [x, z] of [[.1, .25], [-.14, -.1], [.06, -.4]]) A(e.B, octa(.09 * e.k), mat(rock), x * e.k, .42 * e.k, z * e.L); for (let i = 0; i < 9; i++) A(e.B, cone(.02, .14, 3), mat(shade(grass, 1.3)), Math.sin(i * 2.4) * .2 * e.k, .4 * e.k, .4 - i * .11); if (tree) for (const [x, z] of [[-.08, .1], [.1, -.25]]) { A(e.B, cyl(.02, .025, .2, 4), mat('#5c3b22'), x, .5 * e.k, z); A(e.B, cone(.1, .3, 6), mat(tree), x, .72 * e.k, z); } };
const snowcap = e => { A(e.B, sph(.3 * e.k), mat('#ffffff'), 0, .32 * e.k, -.05, 0, 0, 0, 1, .4, 1.6 * e.L); A(e.H, sph(e.R * .6), mat('#ffffff'), 0, e.R * .7, -e.R * .1, 0, 0, 0, 1.2, .4, 1); };
const giantFx = (fire, club) => fn => () => { const g = fn(), H = head5(g); if (H && fire) for (let i = 0; i < 6; i++) tag(7, A(H, cone(.05, .22, 4), mat(FL[i % 4], 1), Math.sin(i * 1.05) * .14, .34, Math.cos(i * 1.05) * .14 - .02)); return g; };
const stole = (c = '#8a7a9a', gl) => e => { for (const s of [-1, 1]) { A(e.B, box(.07, .7, .02), mat(c), s * .1, .5, .17 * e.k, -.12); if (gl) A(e.B, octa(.03), mat(gl, 1), s * .1, .3, .2 * e.k); } };
const mitre = (c = '#c8c0d0', gl) => e => { A(e.H, cone(.14 * e.k, .4, 4), mat(c), 0, .58, -.02, 0, Math.PI / 4, 0, 1, 1, .6); if (gl) A(e.H, box(.03, .2, .02), mat(gl, 1), 0, .56, .07); };
const thorns = (c = '#0c0a10', n = 7) => e => { for (let i = 0; i < n; i++) A(e.H, cone(.03, .3 + (i % 2) * .12, 4), mat(c), Math.sin(i * .9) * .12, .46, Math.cos(i * .9) * .1 - .04, Math.cos(i * .9) * .5, 0, -Math.sin(i * .9) * .5); };

// ---- shorthands: each builds one family at the size the game expects of it
const C = o => sized(() => construct(o), 2.5), CV = o => C({ trim: VIO, ...o }), CG = o => C({ c: GD, dark: GD2, trim: LT, ...o }), CA = o => C({ c: ASH, dark: ASH2, trim: EMB, ...o });
const AU = o => sized(() => automaton(o), 3.4), UN = o => sized(() => unlit(o), 2.6), DV = o => sized(() => diver(o), 2.1), MF = o => sized(() => mothfolk(o), 2.6);
const LV = o => sized(() => grub(o), 3.3, 'z', 1.7), GT = o => sized(() => grub({ fur: '#4a3a32', fur2: '#3a2e28', dark: '#1a1410', headC: '#2a201c', mand: 1.3, mandC: '#1a1410', eye: EMB, eyeGlow: 1, ...o, extra: [maw(o.mawC || EMB)].concat(o.extra || []) }), 3.6, 'z', 1.6);
const EE = o => sized(() => eel(o), 3.4, 'z', 1.35), AN = o => sized(() => angler(o), 3.0), DR = o => sized(() => drone(o), 2.1), RM = o => sized(() => remnant(o), 3.1), ET = o => sized(() => eater(o), 2.2), SL = o => sized(() => sleeper(o), 3.8), AB = o => sized(() => antibody(o), 2.2);
const MC = (o, top = 3.8) => sized(() => machine(o), top), LZ = o => sized(() => lizard(o), 5.8, 'z'), CH = o => sized(() => choir(o), 2.7);
const MO = o => sized(() => bug({ wing: 'moth', fuzzy: 1, feeler: 'feather', fat: 1.15, segs: 3, wingK: 1.6, ...o }), 1.95);
const MOON = { fur: '#d8dce8', fur2: '#c8ccd8', headC: '#eef0f8', dots: MOONV, eye: MOONV, eyeGlow: 1 }, GOLDG = { fur: '#e8dcb0', fur2: '#d8c890', headC: '#f4e8c0', dots: '#ffb04a', eye: '#ffb04a', eyeGlow: 1 };
const EYELESS = { ...HOUND, blind: 1, fur: '#2a2630', fur2: '#1a181e', dark: '#0e0c12', earK: 1.5, fang: 1.4 };
const HILL = { ...BEAR, hh: .98, fur: '#7a6a4a', fur2: '#5a4a32', dark: '#3a2e1e', bulk: 1.9, len: 1.3, ears: 'side', earK: .8, noFang: 1, muzzle: [.8, 1.4] };
const HB = o => sized(Q(HILL, o), 7.4);
const GIANT = { c1: '#3a3a44', skin: '#8a8a8a', hair: '#e8e8e8', beard: 1, hairStyle: 'long', right: 'staff', wide: 1.2, thin: 1.3, belly: 1.1, glowEyes: EMB, brow: -.3, jaw: 1.2, legs: '#2a2a32', boots: '#3a2e20' };
export const GI = (o, fire) => sized(giantFx(fire)(() => folk({ ...GIANT, ...o })), 9.8);

Object.assign(BEASTS, {
  // ---- Choirs: many singers grown into one
  'The Silent Choir': [CH({}), 'choir'],
  'The Lightless Choir': [CH({ c1: '#15121c', glow: '#7a5aff', n: 10, bulk: 1.1, extra: [e => { for (let i = 0; i < 9; i++) A(e.g, cone(.06, .6, 4), mat('#0a0810'), Math.sin(i * .7) * .5, e.top + .3, Math.cos(i * .7) * .5, Math.cos(i * .7) * .5, 0, -Math.sin(i * .7) * .5); }] }), 'choir'],
  'The Ribcage Choir': [CH({ c1: '#3a2e2e', glow: '#b6ff3a', rope: BONE, extra: [e => { for (let i = 0; i < 6; i++) A(e.g, tor(.98 - i * .07, .04, Math.PI), mat(BONE), 0, e.y0 + .5 + i * .26, .05, 0, 0, Math.PI, 1, 1, .9); A(e.g, cyl(.05, .05, 1.6, 5), mat(BONE), 0, e.y0 + 1.2, -.8); }] }), 'choir'],
  'The Chorus of the Drowned': [CH({ c1: '#1e3a44', c2: '#122a30', glow: '#7fe9ff', rope: '#3a7a5a', skin: '#b8d0c8', extra: [e => { for (let i = 0; i < 10; i++) { const a = i * .63; tag(7, A(e.g, cone(.03, .9 + (i % 3) * .3, 4), mat('#3a7a5a'), Math.sin(a) * .9, e.y0 + .7, Math.cos(a) * .78, Math.PI, 0, 0)); A(e.g, cone(.06, .08, 6), mat('#d8d0c0'), Math.sin(a + .3) * .86, e.y0 + .9 + (i % 4) * .2, Math.cos(a + .3) * .74, Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); } }] }), 'choir'],
  'The Choir in the Throat': [CH({ c1: '#4a1e22', c2: '#2a0e12', glow: '#ff5a3a', rope: '#7a2a2a', extra: [e => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; A(e.g, cone(.07, .34, 4), mat(BONE), Math.sin(a) * 1.0, e.y0 + .34, Math.cos(a) * .86, Math.cos(a) * -.5, 0, Math.sin(a) * .5); } }] }), 'choir'],
  'The Choir of the Dusk': [CH({ c1: '#3a2a4a', c2: '#241a30', glow: '#ff9ad0', n: 10, bulk: 1.05, extra: [e => { A(e.g, tor(.5, .03), mat('#ff9ad0', 1), 0, e.top + .5, -.1, -.3); for (let i = 0; i < 5; i++) tag(7, A(e.g, octa(.05), mat('#ffd27a', 1), Math.sin(i * 1.26) * .5, e.top + .5 + Math.cos(i * 1.26) * .5, -.1)); }] }), 'choir'],
  'The Choir of Shut Mouths': [CH({ c1: '#2a2a32', glow: '#bfefff', shut: 1, rope: '#8a8f9a', extra: [e => { for (let i = 0; i < 3; i++) A(e.g, tor(1.0 - i * .1, .03), mat('#8a8f9a'), 0, e.y0 + .4 + i * .5, 0, Math.PI / 2 + (i - 1) * .15, 0, 0, 1, .86, 1); }] }), 'choir'],
  "The Kindlers' Circle": [CH({ c1: '#4a2a1a', c2: '#2a160c', glow: '#ffb347', each: (H, s) => { for (let i = 0; i < 3; i++) tag(7, A(H, cone(.07 * s * (1 - i * .25), .22 * s, 5), mat(FL[i], 1), 0, (.38 + i * .06) * s, -.1 * s)); } }), 'choir'],
  'The Moonward Choir': [CH({ c1: '#c8ccd8', c2: '#8a90a8', glow: '#ffffff', rope: '#e8ecf4', extra: [e => { A(e.g, tor(.4, .08, Math.PI * 1.2), mat('#ffffff', 1), 0, e.top + .75, 0, 0, 0, -1.0); for (let i = 0; i < 4; i++) tag(7, A(e.g, octa(.04), mat('#ffffff', 1), Math.sin(i * 1.6) * .6, e.top + .5 + (i % 2) * .4, Math.cos(i * 1.6) * .3)); }] }), 'choir'],
  'The Ascending Choir': [CH({ c1: '#4a3a7a', c2: '#2a2050', glow: MOONV, extra: [e => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tag(s > 0 ? 28 : 29, A(e.g, box(.03, 1.2 - i * .22, .2), mat(MOONV, 1), s * (.5 + i * .22), e.top - .2 - i * .12, -.5, .25, 0, -s * (.5 + i * .25))); for (let i = 0; i < 6; i++) tag(7, A(e.g, box(.03, .3, .03), mat('#ffffff', 1), Math.sin(i * 2.1) * .3, e.top + .6 + i * .22, Math.cos(i * 2.1) * .3)); }] }), 'choir'],
  'The Hallowed Choir': [CH({ c1: '#e8d8a0', c2: '#b89a5a', glow: LT, rope: GD, skin: '#fff6d8', extra: [e => { A(e.g, tor(.62, .035), mat(LT, 1), 0, e.top + .1, -.25); for (let i = 0; i < 12; i++) A(e.g, box(.025, .22, .025), mat(LT, 1), Math.sin(i * .524) * .78, e.top + .1 + Math.cos(i * .524) * .78, -.25, 0, 0, -i * .524); }] }), 'choir'],
  // ---- Starwright constructs
  'Forge Construct': [C({}), 'construct14'],
  'The Salvage-Mind': [C({ c: '#9a9488', head: 'dome', arm: cClaw, extra: [cRust(), cWreck, cPylons(1)] }), 'construct14'],
  'The Repeater': [C({ trim: '#ffe27a', head: 'lens', arm: cCannon, extra: [cPylons(2)] }), 'construct14'],
  'The Hammer of Making': [C({ bulk: 1.2, trim: '#ffb347', arm: cHammer, extra: [cPylons(1)] }), 'construct14'],
  'The Anvil-Guard': [C({ bulk: 1.25, c: '#8a94a2', trim: '#ffb347', head: 'dome', arm: both(cAnvil, cHammer) }), 'construct14'],
  'The Great Press': [CA({ bulk: 1.2, arm: cPress, extra: [cRust('#5a2a1a')] }), 'construct14'],
  'The Fire-Cage': [CA({ bulk: 1.3, head: 'cage', headK: 1.2, arm: cClaw, extra: [cPylons(1)] }), 'construct14'],
  'The Iron Wagon': [CA({ c: '#4a4444', bulk: 1.3, head: 'dome', arm: cCannon, extra: [cWheels, cPlow] }), 'construct14'],
  'The Gardener-Engine': [CG({ trim: '#b6ff8a', arm: cClaw, extra: [cVines()] }), 'construct14'],
  'Tower Automaton': [CG({ extra: [cTower] }), 'construct14'],
  'The Stair-Warden': [CG({ arm: both(cShield, cBlade), extra: [cHalo()] }), 'construct14'],
  'The Vault Sentinel': [CG({ head: 'key', arm: cShield, extra: [cKeys(), cPylons(1)] }), 'construct14'],
  'The Hallowed Gate': [C({ c: '#e8d8a0', dark: '#8a6a2a', trim: '#ffffff', bulk: 1.2, head: 'dome', extra: [cGate(LT), cHalo('#ffffff')] }), 'construct14'],
  'Wreck-Walker': [CV({ c: '#8a909a', extra: [cWreck, cRust('#4a4a52')] }), 'construct14'],
  'The Lock': [CV({ bulk: 1.1, head: 'key', extra: [cKeys('#c9d2de')] }), 'construct14'],
  'The Wreck-Sentries': [CV({ c: '#8a909a', arm: both(cShield, cBlade), extra: [cWreck, cPylons(2)] }), 'construct14'],
  'The Curtain-Key': [CV({ c: '#3a3448', dark: '#1a1626', head: 'key', arm: cBlade, extra: [cKeys(VIO), e => A(e.B, box(.95 * e.k, 1.1, .04), mat('#241e36'), 0, .4, -.42 * e.k, .12)] }), 'construct14'],
  'The Key-Warden': [CV({ head: 'key', arm: cShield, extra: [cKeys()] }), 'construct14'],
  'The First Key': [CV({ c: '#2a2638', dark: '#12101c', bulk: 1.3, head: 'key', headK: 1.3, arm: cBlade, extra: [cKeys('#e0b0ff'), cRings(VIO), cHalo()] }), 'construct14'],
  'The Lock That Thinks': [CG({ trim: VIO, head: 'key', headK: 1.4, extra: [cDial, cPylons(2)] }), 'construct14'],
  'Observatory Construct': [CV({ c: SIL, trim: MOONV, head: 'lens' }), 'construct14'],
  'The Old Watcher': [CG({ trim: MOONV, head: 'lens', headK: 1.3, arm: cClaw, extra: [cRust('#8a6a2a')] }), 'construct14'],
  'The Clockheart': [CG({ head: 'clock', extra: [cDial] }), 'construct14'],
  'The Great Orrery': [CG({ trim: MOONV, head: 'dome', extra: [cRings(MOONV), e => { for (let i = 0; i < 4; i++) tag(7, A(e.B, sph(.06 + (i % 2) * .03), mat(['#ffe27a', '#7ad8ff', '#ff9ad0', '#ffffff'][i], 1), Math.sin(i * 1.6) * .8, .66 + Math.cos(i * 2.2) * .3, Math.cos(i * 1.6) * .8)); }] }), 'construct14'],
  'The Last Watch': [C({ c: '#e8d8a0', dark: '#8a6a2a', trim: MOONV, bulk: 1.3, head: 'clock', headK: 1.2, arm: both(cShield, cBlade), extra: [cHalo(MOONV), cPylons(2)] }), 'construct14'],
  // ---- Starwright automatons
  'Forge Automaton': [AU({}), 'automaton14'],
  'The Broken Starwright': [AU({ c: '#d8d0c0', noHalo: 1, extra: [aCrack] }), 'automaton14'],
  'Foreman Prime': [AU({ bulk: 1.1, arm: aTools, extra: [aCrown] }), 'automaton14'],
  'The Nurse': [AU({ halo: '#9affd8', arm: aLantern, extra: [e => A(e.B, box(.3 * e.k, .08, .03), mat('#ff6a5a'), 0, .3, .22 * e.k)] }), 'automaton14'],
  "The Maker's Echo": [AU({ bulk: 1.15, halo: '#fff6d8', extra: [aWings, aCrown] }), 'automaton14'],
  'Snuffer Automaton': [AU({ c: '#4a4650', dark: '#1e1c22', halo: '#ff8a3a', noHalo: 1, arm: aSnuffer }), 'automaton14'],
  'Ashwick the Snuffer': [AU({ c: '#3a3640', dark: '#16141a', halo: '#ff8a3a', noHalo: 1, bulk: 1.1, arm: aSnuffer, extra: [embers(5, .6, .3)] }), 'automaton14'],
  'The Snuffers of the Stair': [AU({ c: '#2e2a34', dark: '#121016', halo: '#ff5a1a', noHalo: 1, bulk: 1.15, arm: aSnuffer, extra: [aCrown] }), 'automaton14'],
  'Keeper Automaton': [AU({ c: '#e8d8a0', dark: '#8a6a2a', halo: LT, arm: aLantern }), 'automaton14'],
  'The Lens-Grinder': [AU({ c: '#e8d8a0', dark: '#8a6a2a', halo: '#7fe9ff', arm: aWheel }), 'automaton14'],
  'The Keeper of the Seven': [AU({ c: '#f0e2b0', dark: '#8a6a2a', halo: LT, arm: aLantern, extra: [aCrown, e => { for (let i = 0; i < 7; i++) tag(7, A(e.B, sph(.05), mat(LT, 1), Math.sin(i * .9) * .6, .9 + Math.cos(i * .9) * .25, Math.cos(i * .9) * .5 - .1)); }] }), 'automaton14'],
  // ---- the Unlit
  'The Unlit': [UN({}), 'unlit14'],
  'The Wick-Gnawer': [UN({ bulk: 1.15, extra: [e => { for (let i = 0; i < 4; i++) { A(e.B, cyl(.03, .03, .2, 5), mat('#e8dcc4'), (i - 1.5) * .09, .86, -.16, -.5); tag(7, A(e.B, cone(.025, .08, 4), mat('#ffd27a', 1), (i - 1.5) * .09, .98, -.22)); } }] }), 'unlit14'],
  'The Door-Warden': [UN({ bulk: 1.3, c: '#262230', extra: [e => { A(e.B, box(.5, .9, .05), mat('#4a3a2a'), 0, .5, -.2, .1); for (const y of [.2, .8]) A(e.B, box(.54, .06, .07), mat('#5a5f6a'), 0, y, -.21, .1); A(e.B, tor(.06, .018), mat('#5a5f6a'), .16, .5, -.26); }] }), 'unlit14'],
  'Pale Unlit': [UN({ c: '#8a8090', glow: '#7affef' }), 'unlit14'],
  'Saint Ondrel the Eyeless': [UN({ c: '#9a90a0', glow: '#7affef', extra: [stole('#5a4a6a', '#7affef'), e => A(e.H, tor(.2, .015), mat('#3a3440'), 0, .3, -.14)] }), 'unlit14'],
  'The Blind Abbot': [UN({ c: '#a89eb0', glow: '#bfefff', bulk: 1.2, extra: [mitre('#6a5a7a', '#bfefff'), stole('#6a5a7a', '#bfefff')] }), 'unlit14'],
  'The Lightless': [UN({ c: '#141018', glow: '#ff5a1a', bulk: 1.35, extra: [thorns(), embers(4, .5, .2)] }), 'unlit14'],
  // ---- divers of the Covenant
  'Covenant Diver': [DV({}), 'diver14'],
  'Diver-Captain Morrow': [DV({ c: '#2a3a5a', brass: '#d8a84a', extra: [e => { for (let i = 0; i < 5; i++) A(e.H, cone(e.R * .12, e.R * (.9 - Math.abs(i - 2) * .15), 4), mat('#c0362c'), 0, e.R * 2.2, e.R * (.4 - i * .2), -.3 + i * .15); A(e.B, box(.5 * e.k, .7, .04), mat('#c0362c'), 0, .3, -.36 * e.k, .12); }] }), 'diver14'],
  'The Lamphouse Warden': [DV({ c: '#4a3a2a', glow: '#ffd27a', bulk: 1.15, noSpear: 1, arm: (El, s, k, m) => { if (s < 0) return; A(El, cyl(.02, .02, .3, 4), m.br2, 0, -.5, .05); A(El, cyl(.13, .13, .26, 6), m.glow, 0, -.78, .05); A(El, cone(.17, .12, 6), m.br, 0, -.6, .05); A(El, cyl(.15, .15, .04, 6), m.br, 0, -.92, .05); } }), 'diver14'],
  'The Tide-Gate Guardians': [DV({ c: '#1e3a3a', brass: '#8a9a8a', glow: '#7fe9ff', bulk: 1.25, arm: (El, s, k, m) => { if (s > 0) return; A(El, cyl(.4, .4, .06, 10), m.br2, -.14, -.3, .1, 0, 0, Math.PI / 2); A(El, cyl(.14, .14, .08, 8), m.glow, -.16, -.3, .1, 0, 0, Math.PI / 2); }, extra: [e => { for (const [x, y, z] of [[.2, .6, .26], [-.24, .4, .24], [.1, .2, .22]]) A(e.B, cone(.05, .07, 6), mat('#d8d0c0'), x, y, z, 1.3); }] }), 'diver14'],
  // ---- Lanternfolk
  'The Clerk of Debts': [MF({ arm: (El, s, k, m) => { if (s > 0) { A(El, box(.2, .26, .04), mat('#5a3a22'), 0, -.5, .08, -.4); A(El, box(.17, .22, .045), mat('#f4efe0'), 0, -.5, .1, -.4); } else A(El, cone(.012, .3, 4), mat('#f4efe0'), 0, -.56, .04, .5); } }), 'mothfolk16'],
  'Market Debt-Collector': [MF({ c: '#1a1420', wing: '#2a2236', glow: MOONV }), 'mothfolk16'],
  'Uncle Tally': [MF({ c: '#1a1420', wing: '#2a2236', glow: MOONV, bulk: 1.1, extra: [e => { for (let i = 0; i < 6; i++) A(e.B, cyl(.035, .035, .012, 8), mat('#ffd34d'), -.16 + i * .065, .34 - Math.abs(i - 2.5) * .03, .17 * e.k, Math.PI / 2); A(e.B, tor(.2, .008, Math.PI), mat('#8a7a6a'), 0, .4, .14 * e.k, 0, 0, Math.PI); }] }), 'mothfolk16'],
  'Madame Sabel, the Broker': [MF({ c: '#2a1430', wing: '#4a1e4a', glow: '#ff9ad0', extra: [e => { A(e.H, tor(e.R * .8, .02), mat('#ffd34d'), 0, e.R * 1.75, 0, Math.PI / 2); for (let i = 0; i < 5; i++) A(e.H, octa(.03), mat('#ff9ad0', 1), Math.sin(i * 1.26) * e.R * .8, e.R * 1.85, Math.cos(i * 1.26) * e.R * .8); A(e.B, lathe([[.34, -.5], [.2, 0]], 9), mat('#4a1e4a'), 0, 0, 0, 0, 0, 0, 1, 1, .8); }] }), 'mothfolk16'],
  'Lanternfolk Sleepwalker': [MF({ c: '#6a6050', wing: '#c8c0a8', glow: '#c8e0ff' }), 'mothfolk16'],
  'The Sleepwalker of the Gardens': [MF({ c: '#6a6050', wing: '#c8c0a8', glow: '#c8e0ff', bulk: 1.15, extra: [e => { for (const [x, y] of [[.5, 1.0], [-.6, .9], [.7, .5], [-.4, .3], [0, .9]]) { A(e.B, sph(.07), mat('#58a84a'), x * .6, y, -.2, 0, 0, 0, 1.3, .7, 1); A(e.B, sph(.035), mat('#f29ab8'), x * .6 + .03, y + .05, -.16); } }] }), 'mothfolk16'],
  // ---- eyeless hounds
  'Eyeless Hound': [Q(EYELESS, { extra: [ribs(BONE)] }), 'wolf'],
  'Lampless Hound': [Q(EYELESS, { fur: '#1a161e', tongue: '#ff8a3a', tongueGlow: 1, extra: [ribs('#3a3440')] }), 'wolf'],
  'Specimen Hound': [Q(EYELESS, { fur: '#4a4450', fur2: '#34303a', extra: [bald('#8a7a80'), collar('#c9d2de'), e => A(e.N, box(.08, .1, .02), mat('#f4efe0'), 0, .0, .2)] }), 'wolf'],
  'Old Blind': [Q(EYELESS, { fur: '#3a363e', fur2: '#6a666e', bulk: 1.1, torn: 1, extra: [scars(3), bald('#6a5a60')] }), 'wolf'],
  'The Black Dog of Fell Street': [Q(EYELESS, { fur: '#0e0c12', fur2: '#08060a', bulk: 1.2, fang: 1.8, tongue: '#ff5a1a', tongueGlow: 1, paw: '#ff5a1a', pawGlow: 1, extra: [chains('#3a3a44'), collar('#3a3a44', 1)] }), 'wolf'],
  'The Black Kennel': [Q(EYELESS, { fur: '#16121a', bulk: 1.15, extra: [collar('#5a5f6a', 1), chains('#5a5f6a'), sores('#ff8a3a', 5)] }), 'wolf'],
  'Star-Hound': [Q(EYELESS, { fur: '#1e2448', fur2: '#12163a', dark: '#0a0c24', extra: [sores('#fff2b0', 9)] }), 'wolf'],
  'The Star-Hound': [Q(EYELESS, { fur: '#1e2448', fur2: '#12163a', dark: '#0a0c24', bulk: 1.15, paw: LT, pawGlow: 1, extra: [sores('#fff2b0', 12), crown(GD, '#ffffff'), wisps(LT, 5)] }), 'wolf'],
  'Ash Hound': [Q(EYELESS, { fur: '#3e3838', fur2: '#262222', extra: [cracks(EMB)] }), 'wolf'],
  'Old Cinder': [Q(EYELESS, { fur: '#4a4444', fur2: '#8a8484', bulk: 1.1, torn: 1, extra: [cracks('#ffb347'), scars(2), e => embers(3, .4, .1)({ H: e.T })] }), 'wolf'],
  'The Cinder Pack-Leader': [Q(EYELESS, { fur: '#2e2828', fur2: '#1a1616', bulk: 1.15, tongue: '#ffb347', tongueGlow: 1, extra: [cracks(EMB), flames(1)] }), 'wolf'],
  // ---- moon-grubs, the Sleeper's young
  'Fallen Moon-Grub': [LV({ ...MOON }), 'spider'],
  'Moon-Hatchling': [LV({ ...MOON, segs: 5, headK: 1.3, extra: [e => A(e.H, dome(e.R * 1.1, .5), mat('#eef0f8'), 0, e.R * .3, 0)] }), 'spider'],
  'The First Grub': [LV({ ...MOON, bulk: 1.2, segs: 9, spine: 1, spineC: MOONV, spineGlow: 1 }), 'spider'],
  'The First Hatched': [LV({ ...MOON, bulk: 1.3, plate: '#a8acc0', mand: 1.3, mandC: MOONV, extra: [crown(SIL, MOONV)] }), 'spider'],
  'The Hatching Swarm': [LV({ ...MOON, bulk: 1.2, extra: [e => { for (const [x, z] of [[.5, .3], [-.55, -.1], [.45, -.6], [-.4, -.9], [.6, -1.2]]) { A(e.g, sph(.1), mat('#d8dce8'), x, .1, z, 0, 0, 0, 1, .9, 1.7); A(e.g, sph(.04), mat(MOONV, 1), x, .12, z + .17); A(e.g, dome(.14, .5), mat('#eef0f8'), x * 1.3, .0, z - .3, Math.PI * .8); } }] }), 'spider'],
  'Dreamling': [LV({ fur: '#e0d0f0', fur2: '#c8b0e0', headC: '#f0e4fa', dots: '#ffffff', eye: '#ffffff', eyeGlow: 1, segs: 6, extra: [wisps('#e0b0ff', 4)] }), 'spider'],
  'Nesting Grub': [LV({ ...GOLDG }), 'spider'],
  'The Gilded Grub': [LV({ ...GOLDG, bulk: 1.15, plate: '#e8bd4c', plateGlow: 0 }), 'spider'],
  'The Fallen Star': [LV({ ...GOLDG, bulk: 1.2, spine: 1, spineC: '#ffb04a', spineGlow: 1, extra: [e => { for (let i = 0; i < 4; i++) tag(7, A(e.T, cone(.12 - i * .02, .4, 5), mat(FL[i], 1), 0, .2 + i * .2, 0)); }] }), 'spider'],
  'The Fallen Brood': [LV({ ...GOLDG, bulk: 1.3, extra: [eggs('#f4e8c0', '#ffb04a', 5)] }), 'spider'],
  'The Clutch-Mother': [LV({ ...GOLDG, bulk: 1.4, segs: 8, extra: [eggs('#f4e8c0', '#ffb04a', 6), crown('#e8bd4c', '#ffb04a')] }), 'spider'],
  'The Brood That Waits': [LV({ ...GOLDG, bulk: 1.3, segs: 9, mand: 1.4, mandC: '#3a2e1e', plate: '#b89a5a' }), 'spider'],
  'The Brood-Mother': [LV({ ...GOLDG, bulk: 1.6, segs: 9, mand: 1.5, spine: 1.2, spineC: '#ffb04a', spineGlow: 1, extra: [eggs('#f4e8c0', '#ffb04a', 6), crown('#e8bd4c', '#ffffff')] }), 'spider'],
  // ---- gutterworms
  'Gutterworm': [GT({}), 'spider'],
  'Sewer Gutterworm': [GT({ fur: '#4a4a32', fur2: '#34361e', mawC: '#b6ff3a', eye: '#b6ff3a', extra: [slime()] }), 'spider'],
  'Mother Gutter': [GT({ bulk: 1.25, segs: 8, extra: [e => sores(EMB, 6)({ ...e, L: 1, k: .8 })] }), 'spider'],
  'The Gutter-King': [GT({ bulk: 1.3, segs: 8, spine: 1, spineC: '#1a1410', extra: [crown('#5a5f6a', EMB)] }), 'spider'],
  'The Glutton': [GT({ bulk: 1.7, segs: 6, mawC: '#ffb347', extra: [e => { for (const z of [.1, -.3]) A(e.B, sph(.3), mat('#5a4a40'), 0, .05, z, 0, 0, 0, 1.3, .8, 1); }] }), 'spider'],
  'The Thing in the Bilge': [GT({ fur: '#2a3a3a', fur2: '#1e2a2c', mawC: '#7fe9ff', eye: '#7fe9ff', bulk: 1.3, extra: [barn, slime('#3a7a5a')] }), 'spider'],
  // ---- eels and wyrms
  'Glass Eel': [EE({ c: '#9fd8ec', belly: '#e8fbff', glow: '#ffffff', sparks: '#ffef6a' }), 'eel14'],
  'The Long Eel': [EE({ bulk: 1.15, sparks: '#ffef6a', dots: '#ffef6a', fin: 1.5 }), 'eel14'],
  'The Oil-Wyrm': [EE({ c: '#16141a', belly: '#2a2630', glow: EMB, maw: EMB, eye: '#ffb347', extra: [e => { for (let i = 0; i < 6; i++) A(e.g, cone(.04, .22, 5), mat('#0a080c'), 0, e.hh - .3, .2 - i * .5, Math.PI); }] }), 'eel14'],
  'The Ember Wyrm': [EE({ c: '#3a1e14', belly: '#5a2a1a', glow: '#ffb347', maw: '#ffe27a', eye: '#ffe27a', fin: 1.6, sparks: EMB, bulk: 1.15 }), 'eel14'],
  'The Beam-Wyrm': [EE({ c: '#e8d8a0', belly: '#fff6d8', glow: '#ffffff', eye: '#ffffff', dots: '#ffe27a', fin: 1.3 }), 'eel14'],
  'The Dust-Wyrm': [EE({ c: '#a89878', belly: '#c8b898', glow: '#e8dcc0', eye: '#ffd27a', fin: .8, extra: [e => { for (let i = 0; i < 7; i++) tag(7, A(e.g, sph(.07), mat('#c8b898'), Math.sin(i * 2.1) * .4, e.hh - .3 + (i % 3) * .2, .2 - i * .5)); }] }), 'eel14'],
  // ---- anglers
  'Lantern Angler': [AN({}), 'angler14'],
  'Mother of Anglers': [AN({ bulk: 1.1, extra: [e => { for (const [x, y, z] of [[.9, .5, .3], [-1.0, .2, .1], [.7, -.4, -.5]]) { A(e.B, sph(.14), mat('#22323f'), x, y, z, 0, 0, 0, 1, .9, 1.2); A(e.B, sph(.04), mat('#9affef', 1), x, y + .22, z + .14); } }] }), 'angler14'],
  'The Great Lure': [AN({ c: '#1a2430', glow: '#ffd27a', extra: [e => { for (const s of [-1, 1]) { const St = J(e.H, s * e.R * .5, e.R * .7, e.R * .3, .2, 0, -s * .7); A(St, cyl(.02, .03, .8, 5), mat('#101820'), 0, .4, 0); A(St, sph(.1), mat('#ffd27a', 1), 0, .86, 0); } }] }), 'angler14'],
  'The Leviathan Lure': [AN({ c: '#101820', glow: '#ff9ad0', fin: '#2a3a5a', bulk: 1.2, extra: [e => { for (let i = 0; i < 7; i++) A(e.H, cone(e.R * .1, e.R * .7, 4), mat('#2a3a5a'), Math.sin(i * .5 - 1.5) * e.R * .9, e.R * .6, -e.R * .2, -.4, 0, -Math.sin(i * .5 - 1.5)); for (const [x, y] of [[.7, .2], [-.8, -.1], [.5, -.4]]) A(e.H, cone(.07, .09, 6), mat('#d8d0c0'), x * e.R, y * e.R, e.R * .9, 1.4); }] }), 'angler14'],
  // ---- drones
  'Scout Drone': [DR({}), 'drone14'],
  'Lens-Drone': [DR({ core: MOONV, extra: [e => A(e.H, tor(.26 * e.k, .04), mat('#e8bd4c'), 0, .02, .44 * e.k)] }), 'drone14'],
  "The Orrery's Eye": [DR({ core: MOONV, c: '#e8d8a0', bulk: 1.2, extra: [e => { for (let i = 0; i < 3; i++) A(e.B, tor(.8 + i * .12, .02), mat(MOONV, 1), 0, 0, 0, i * 1.0, i * .8, 0); }] }), 'drone14'],
  'Hunter Drone': [DR({ core: '#ff4a4a', c: '#5a5f6a', extra: [e => { for (const s of [-1, 1]) A(e.B, box(.03, .1, .7), mat('#c9d2de'), s * .5 * e.k, -.1, .2, 0, s * .3, 0); }] }), 'drone14'],
  'Unit Ninety-Nine': [DR({ core: '#ff4a4a', c: '#3a3e48', bulk: 1.2, extra: [e => { for (const s of [-1, 1]) { A(e.B, box(.03, .12, .9), mat('#c9d2de'), s * .55 * e.k, -.1, .2, 0, s * .3, 0); A(e.B, cyl(.06, .08, .5, 6), mat('#1e2028'), s * .3 * e.k, -.36 * e.k, .3, Math.PI / 2); } for (let i = 0; i < 3; i++) A(e.H, box(.02, .16, .02), mat('#c9d2de'), -.1 + i * .05, .3 * e.k, .22 * e.k, -.6, 0, .4); }] }), 'drone14'],
  // ---- moths of the dark and of the moon
  'Lampmoth': [MO({ fur: '#6a5a44', fur2: '#3a2e22', wingC: '#5a4a3a', wingC2: '#3a2e22', spot: '#ffd27a', spotGlow: 1, eye: '#ffd27a', eyeGlow: 1 }), 'wasp'],
  'Lantern Moth': [MO({ fur: '#4a3a6a', fur2: '#2a2044', wingC: '#5a4a8a', wingC2: '#34285a', spot: MOONV, spotGlow: 1, eye: MOONV, eyeGlow: 1, feelerC: MOONV }), 'wasp'],
  'The Light-Drinker': [MO({ fur: '#2a2430', fur2: '#141018', wingC: '#3a3040', wingC2: '#1a141e', spot: '#ffe27a', spotGlow: 1, eye: '#ffe27a', eyeGlow: 1, glowBody: 0, fat: 1.5, wingK: 2.1, bulk: 1.2, extra: [e => A(e.B, sph(.16), mat('#ffe27a', 1), 0, -.02, -.22, 0, 0, 0, 1, 1, 1.6), crown('#3a3040', '#ffe27a')] }), 'wasp'],
  'The Swarm of the Hoard': [MO({ fur: '#c9a04a', fur2: '#6a5018', wingC: '#e8bd4c', wingC2: '#b8904a', spot: '#ffffff', spotGlow: 1, eye: MOONV, eyeGlow: 1, wingK: 1.9, extra: [swarm('#e8bd4c', 0, 9, 1.1), coins(6)] }), 'wasp'],
  'Curtain Moth': [MO({ fur: '#c8c0b0', fur2: '#8a8272', wingC: '#d8d0c0', wingC2: '#a8a090', spot: '#7affef', spotGlow: 1, eye: '#7affef', eyeGlow: 1 }), 'wasp'],
  'Egg-Moth': [MO({ fur: '#d8dce8', fur2: '#a8acc0', wingC: '#e8ecf4', wingC2: '#b8bcd0', spot: MOONV, spotGlow: 1, eye: MOONV, eyeGlow: 1, extra: [e => { A(e.B, sph(.12), mat('#eef0f8'), 0, -.2, .05, 0, 0, 0, 1, 1.3, 1); A(e.B, tor(.1, .015), mat(MOONV, 1), 0, -.2, .05, Math.PI / 2); }] }), 'wasp'],
  'Beam-Moth': [MO({ fur: '#f0e2b0', fur2: '#c9a04a', wingC: '#fff6d8', wingC2: '#e8d8a0', spot: '#ffffff', spotGlow: 1, eye: '#ffffff', eyeGlow: 1, wingGlow: 0 }), 'wasp'],
  'The Moth Queen': [MO({ fur: '#c8c0b0', fur2: '#8a8272', wingC: '#d8d0c0', wingC2: '#a8a090', spot: '#7affef', spotGlow: 1, eye: '#7affef', eyeGlow: 1, wingK: 2.0, fat: 1.3, extra: [crown(SIL, '#7affef')] }), 'wasp'],
  'The Moth-Cloud': [MO({ fur: '#c8c0b0', fur2: '#8a8272', wingC: '#d8d0c0', wingC2: '#a8a090', spot: '#7affef', spotGlow: 1, eye: '#7affef', eyeGlow: 1, wingK: 1.8, extra: [swarm('#d8d0c0', 0, 12, 1.3)] }), 'wasp'],
  'The Great Moth': [MO({ fur: '#b8b0a0', fur2: '#6a6458', wingC: '#c8c0b0', wingC2: '#8a8272', spot: '#ffe27a', spotGlow: 1, eye: '#ffe27a', eyeGlow: 1, wingK: 2.4, fat: 1.4, bulk: 1.2 }), 'wasp'],
  'The Moth of the Lamp': [MO({ fur: '#c8b890', fur2: '#8a7a52', wingC: '#e8d8a0', wingC2: '#b8a070', spot: '#ffb347', spotGlow: 1, eye: '#ffb347', eyeGlow: 1, wingK: 2.0, extra: [e => { A(e.B, cyl(.1, .1, .18, 6), mat('#ffd27a', 1), 0, -.3, .1); A(e.B, cone(.13, .09, 6), mat('#5a5260'), 0, -.17, .1); A(e.B, cyl(.012, .012, .12, 4), mat('#5a5260'), 0, -.1, .1); }] }), 'wasp'],
  'The Moth That Ate the Moonlight': [MO({ fur: '#e8ecf4', fur2: '#a8acc0', glowBody: 1, wingC: '#c8ccd8', wingC2: '#8a90a8', spot: '#ffffff', spotGlow: 1, eye: '#ffffff', eyeGlow: 1, wingK: 2.0, fat: 1.5, extra: [wisps('#ffffff', 5)] }), 'wasp'],
  'The Monarch': [MO({ fur: '#1a1410', fur2: '#0e0a08', wingC: '#e8742a', wingC2: '#1a1410', spot: '#ffffff', eye: '#ffffff', eyeGlow: 1, wingK: 2.1, feeler: 'feather', extra: [crown('#1a1410', '#e8742a')] }), 'wasp'],
  'The Hoarder': [MO({ fur: '#c9a04a', fur2: '#6a5018', wingC: '#e8bd4c', wingC2: '#b8904a', spot: '#ffffff', spotGlow: 1, eye: '#ffffff', eyeGlow: 1, wingK: 2.3, fat: 1.6, bulk: 1.25, extra: [coins(10), crown(GD, '#ffffff'), e => { for (let i = 0; i < 5; i++) A(e.B, octa(.05), mat(['#ff5a4a', '#7fe9ff', '#b6ff3a'][i % 3], 1), Math.sin(i * 1.3) * .14, -.14, .1 - i * .1); }] }), 'wasp'],
  'The Egg-Thief': [MO({ fur: '#8a90a8', fur2: '#4a4e68', wingC: '#a8acc0', wingC2: '#6a6e88', spot: MOONV, spotGlow: 1, eye: MOONV, eyeGlow: 1, wingK: 1.9, mand: 1.3, extra: [e => { for (const s of [-1, 1]) { A(e.B, sph(.11), mat('#eef0f8'), s * .12, -.22, .06, 0, 0, 0, 1, 1.3, 1); A(e.B, tor(.09, .015), mat(MOONV, 1), s * .12, -.22, .06, Math.PI / 2); } }] }), 'wasp'],
  'The Nurse-Moth': [MO({ fur: '#eef0f8', fur2: '#c8ccd8', wingC: '#f4f6fc', wingC2: '#d8dce8', spot: '#9affd8', spotGlow: 1, eye: '#9affd8', eyeGlow: 1, wingK: 2.0, fat: 1.4, extra: [e => { for (const [x, z] of [[.3, -.2], [-.34, .0], [.26, .3]]) { A(e.g, sph(.07), mat('#d8dce8'), x, e.hh - .3, z, 0, 0, 0, 1, .9, 1.6); A(e.g, sph(.03), mat(MOONV, 1), x, e.hh - .28, z + .11); } }] }), 'wasp'],
  'The Moonmoth Queen': [MO({ fur: '#e8ecf4', fur2: '#a8acc0', wingC: '#d8dce8', wingC2: '#8a90c0', spot: MOONV, spotGlow: 1, eye: MOONV, eyeGlow: 1, wingK: 2.5, fat: 1.6, bulk: 1.3, feelerC: MOONV, extra: [crown(SIL, MOONV), wisps(MOONV, 6)] }), 'wasp'],
  // ---- the Remnant
  'Remnant Mouthling': [RM({ mouths: 2, bulk: .9 }), 'remnant14'],
  'The First Mouth of the Remnant': [RM({ mouths: 3 }), 'remnant14'],
  'The Second Mouth of the Remnant': [RM({ mouths: 5, glow: '#ff7aa8' }), 'remnant14'],
  'Specimen Three Hundred': [RM({ mouths: 4, c: '#221c2c', extra: [e => { for (let i = 0; i < 3; i++) A(e.B, tor(1.12 * e.k, .04), mat('#5a5f6a'), 0, 0, 0, Math.PI / 2 + (i - 1) * .6, i * 1.0, 0); A(e.B, box(.2, .26, .03), mat('#f4efe0'), .5, -.6, .86); }] }), 'remnant14'],
  'The Stair-Mouth': [RM({ mouths: 6, c: '#201a2a' }), 'remnant14'],
  'The Wick-Mother of the Remnant': [RM({ mouths: 7, glow: '#ffd27a', extra: [e => { for (let i = 0; i < 6; i++) { const x = Math.sin(i * 1.05) * .5, z = Math.cos(i * 1.05) * .5; A(e.B, cyl(.05, .05, .3, 5), mat('#e8dcc4'), x, 1.05, z); tag(7, A(e.B, cone(.04, .14, 4), mat('#ffd27a', 1), x, 1.28, z)); } }] }), 'remnant14'],
  'The Remnant of Vhorun': [RM({ mouths: 9, bulk: 1.15, glow: '#ff5a3a', extra: [e => { for (let i = 0; i < 6; i++) A(e.B, cone(.12, .9, 5), mat('#0c0a10'), Math.sin(i * 1.05) * .6, 1.2, Math.cos(i * 1.05) * .5 - .1, Math.cos(i * 1.05) * .5, 0, -Math.sin(i * 1.05) * .5); for (const s of [-1, 1]) tag(s > 0 ? 4 : 3, A(e.B, cone(.14, 1.6, 5), mat('#1a1622'), s * 1.2, -.2, -.5, Math.PI, 0, s * .7)); }] }), 'remnant14'],
  // ---- star-eater fragments
  'Star-Eater Fragment': [ET({}), 'eater14'],
  'The Thing Still Falling': [ET({ extra: [e => { for (let i = 0; i < 5; i++) tag(7, A(e.B, cone(.16 - i * .025, .6, 5), mat(FL[i % 4], 1), 0, .5 + i * .22, -.5 - i * .12, -.5)); }] }), 'eater14'],
  'The Hull-Crawler': [ET({ legs: 4, extra: [e => { A(e.B, box(1.0, .06, .9), mat('#8a94a2'), 0, .42, -.2, .2, 0, .1); A(e.B, box(1.02, .03, .08), mat('#6affff', 1), 0, .46, .1, .2, 0, .1); }] }), 'eater14'],
  'The Breach': [ET({ bulk: 1.2, glow: '#ff6ad8', extra: [e => { A(e.B, box(.06, .7, 1.2), mat('#ff6ad8', 1), 0, .1, 0, 0, 0, .2); }] }), 'eater14'],
  'The Pilot': [ET({ extra: [e => { A(e.H, dome(e.R * 1.3, .6), mat('#c8d0dc'), 0, e.R * .1, 0); A(e.H, box(e.R * 1.6, e.R * .2, e.R * .2), mat('#6affff', 1), 0, e.R * .3, e.R * 1.1); }] }), 'eater14'],
  'The Navigator': [ET({ legs: 4, bulk: 1.1, extra: [e => { for (let i = 0; i < 3; i++) A(e.B, tor(1.0 + i * .14, .02), mat(VIO, 1), 0, .1, 0, i * 1.0, i * .8, 0); for (let i = 0; i < 5; i++) tag(7, A(e.B, octa(.05), mat('#ffffff', 1), Math.sin(i * 1.3) * 1.1, .2 + Math.cos(i * 2.1) * .5, Math.cos(i * 1.3) * 1.1)); }] }), 'eater14'],
  'The Eye That Fell': [ET({ bulk: 1.3, legs: 4, extra: [e => { A(e.H, sph(e.R * 1.6), mat('#e8ecf4'), 0, 0, e.R * .2); A(e.H, sph(e.R * 1.0), mat(VIO, 1), 0, 0, e.R * 1.3, 0, 0, 0, 1, 1, .5); A(e.H, sph(e.R * .4), mat('#0a0410'), 0, 0, e.R * 1.75, 0, 0, 0, .5, 1.6, .3, false); }] }), 'eater14'],
  // ---- the Sleeper
  'Watching Eye': [SL({ arms: 0, plates: 3, tail: 1 }), 'sleeper15'],
  'The Wandering Eye': [SL({ arms: 0, plates: 4, tail: 1, glow: MOONV }), 'sleeper15'],
  'A Closed Eye': [SL({ closed: 1, arms: 0, plates: 5, tail: 1 }), 'sleeper15'],
  'The Lid': [SL({ closed: 1, plates: 9, bulk: 1.1 }), 'sleeper15'],
  'The First Tendril': [SL({ mode: 'tendril' }), 'sleeper15'],
  "The Sleeper's Hand": [SL({ mode: 'hand' }), 'sleeper15'],
  'The Sleeper': [SL({ plates: 11, extra: [e => { for (let i = 0; i < 7; i++) A(e.B, box(e.R * .3, e.R * .8, e.R * .1), mat('#c8ccd8'), Math.sin(i * .5 - 1.5) * e.R * .9, e.R * 1.0, -e.R * .2, -.3, 0, -Math.sin(i * .5 - 1.5) * .9); for (const s of [-1, 1]) tag(s > 0 ? 4 : 3, A(e.B, cone(e.R * .16, e.R * 1.8, 5), mat('#c8ccd8'), s * e.R * .9, -e.R * .9, -e.R * .3, Math.PI, 0, s * .5)); }] }), 'sleeper15'],
  // ---- machines left standing
  'The Antenna That Sings': [MC({ head: 'antenna', glow: '#7fe9ff' }), 'beacon14'],
  'The Drone-Hive': [MC({ head: 'hive', glow: '#ff4a4a', c: '#6a7080' }), 'beacon14'],
  'The Cradle-Mind': [MC({ head: 'cradle', glow: '#7fe9ff' }), 'beacon14'],
  'The Grand Lens': [MC({ head: 'lens', glow: '#ffe27a', c: GD }), 'beacon14'],
  'The Heart of the Scout': [MC({ head: 'coil', glow: VIO, mast: .5 }, 2.1), 'beacon14'],
  'The Growing-Tank': [MC({ head: 'tank', glow: '#8ff7c8', mast: .3 }, 2.1), 'beacon14'],
  'The Great Mirror': [MC({ head: 'mirror', c: '#4a4458', glow: MOONV, mast: 2.2 }, 4.5), 'beacon14'],
  'The Gate of Mirrors': [MC({ head: 'gate', c: '#4a4458', glow: MOONV, mast: 1.4, bulk: 1.1 }, 4.5), 'beacon14'],
  'The Lamp That Walks': [MC({ head: 'lamp', legs: 1, c: '#5a5260', glow: '#ffd27a', mast: 1.9 }, 3.7), 'lampwalk'],
  // ---- antibodies of the shell
  'Shell Antibody': [AB({}), 'antibody15'],
  'The White Cell': [AB({ bulk: 1.1, extra: [e => { for (const [x, y, z] of [[.6, .3, -.2], [-.66, -.1, .1], [.3, .62, -.3]]) A(e.B, fac(new THREE.IcosahedronGeometry(.22, 0)), mat('#e0e4ee'), x, y, z); }] }), 'antibody15'],
  'The Pulse': [AB({ glow: '#ff7aa8', extra: [e => { for (let i = 0; i < 3; i++) tag(7, A(e.B, tor(.8 + i * .22, .02), mat('#ff7aa8', 1), 0, 0, 0, Math.PI / 2)); }] }), 'antibody15'],
  'The Tether-Warden': [AB({ bulk: 1.2, extra: [e => { for (let i = 0; i < 5; i++) { const a = i * 1.26; tag(7, A(e.B, cyl(.012, .012, 1.6, 4), mat(MOONV, 1), Math.sin(a) * .9, -.6, Math.cos(a) * .9, Math.cos(a) * .6, 0, -Math.sin(a) * .6)); } A(e.B, tor(.74, .05), mat('#a8acc0'), 0, .1, 0, Math.PI / 2); }] }), 'antibody15'],
  // ---- hill-beasts and the giants who herd them
  'Hill-Calf': [HB({ extra: [horns(), turf()] }), 'hillbeast16'],
  'Stampeding Hill-Calf': [HB({ eye: '#ff5a3a', eyeGlow: 1, extra: [horns(), turf('#8a7a3a'), e => { for (let i = 0; i < 5; i++) tag(7, A(e.g, sph(.14), mat('#c8b898'), Math.sin(i * 2.1) * .5, .14, -.5 - i * .2)); }] }), 'hillbeast16'],
  'The Stampede': [HB({ bulk: 2.0, fur: '#6a5a3e', eye: '#ff5a3a', eyeGlow: 1, extra: [horns('#e8dcc0', 1.4), turf('#8a7a3a'), scars(3)] }), 'hillbeast16'],
  'The River Bull': [HB({ fur: '#d8d0c0', fur2: '#b8b0a0', dark: '#6a6458', extra: [horns('#8a8a7a', 1.2), turf('#8aa86a', '#9fc0d8')] }), 'hillbeast16'],
  'Old Mountain': [HB({ fur: '#d8d0c0', fur2: '#b8b0a0', dark: '#6a6458', bulk: 2.1, extra: [horns('#e8e8e8', 1.6), turf('#8aa86a', '#8a8a7a', '#2f6a3a'), snowcap] }), 'hillbeast16'],
  'Fire-Mad Giant': [GI({}, 1), 'giant16'],
  'Gorm the Fire-Mad': [GI({ c1: '#4a2a22', right: 'club', weapK: 1.3, hat: 'horned', hatC: '#5a5f6a' }, 1), 'giant16'],
  'The Fire-Mad Giants': [GI({ c1: '#2e2a2a', skin: '#7a7474', right: 'axe', weapK: 1.3, pauld: 1.3 }, 1), 'giant16'],
  // ---- salamanders
  'Fire Salamander': [LZ({}), 'salamander16'],
  'The Temple Salamander': [LZ({ frill: '#ffb347', frillGlow: 1, extra: [e => { A(e.H, tor(e.R * 1.0, e.R * .12), mat(GD), 0, 0, -e.R * .3); for (let i = -1; i <= 1; i++) A(e.H, cone(e.R * .14, e.R * .22, 6), mat(GD), i * e.R * .5, -e.R * .8, -e.R * .3, Math.PI); }] }), 'salamander16'],
  'Old Flint': [LZ({ c: '#e8dcc8', glow: '#ffd04a', extra: [e => { for (let i = 0; i < 5; i++) A(e.B, octa(.09), mat('#4a4a52'), Math.sin(i * 2.3) * .12, .3, .4 - i * .26, .4, i, 0, .8, 1.8, .8); }, scars(2)] }), 'salamander16'],
  'The Ash-Mother': [LZ({ c: '#d8d0c8', glow: '#ffb04a', bulk: 1.15, frill: '#8a8480', extra: [e => { for (const [x, z] of [[.1, .2], [-.12, -.2]]) { A(e.B, sph(.09), mat('#d8d0c8'), x, .3, z, 0, 0, 0, 1, .7, 2.2); A(e.B, sph(.03), mat('#ffb04a', 1), x, .32, z + .2); } }] }), 'salamander16'],
  // ---- the far lands' own wolves, crabs, sharks, birds, spiders, tree-folk, golems and serpents
  'Steppe Wolf': [Q(WOLF, { fur: '#b89a6a', fur2: '#e8d8b0', dark: '#6a5232', sock: '#e8d8b0' }), 'wolf'],
  'One-Eye': [Q(WOLF, { fur: '#8a7450', fur2: '#c8b890', dark: '#4a3a22', bulk: 1.15, torn: 1, extra: [scars(3), e => A(e.H, sph(e.R * .26), mat('#3a2616'), -e.R * .42, e.R * .22, e.R * .7, 0, 0, 0, 1, 1, .4)] }), 'wolf'],
  'The Herd-Hounds': [Q(HOUND, { fur: '#3e3838', fur2: '#262222', dark: '#161212', eye: EMB, bulk: 1.1, extra: [collar('#6b4526', 1), cracks(EMB)] }), 'wolf'],
  'Moon-Touched Wolf': [Q(WOLF, { fur: '#c8ccd8', fur2: '#eef0f8', dark: '#6a6e88', eye: MOONV, eyeGlow: 1, paw: MOONV, pawGlow: 1 }), 'wolf'],
  'Greyjaw': [Q(WOLF, { fur: '#a8acc0', fur2: '#e8ecf4', dark: '#4a4e68', eye: MOONV, eyeGlow: 1, bulk: 1.2, fang: 1.6, muzzle: [1.2, 1.2], extra: [wisps(MOONV, 5), scars(2)] }), 'wolf'],
  'Dusk Shark': [() => shark({ fur: '#2a2e4a', fur2: '#6a6a8a', dark: '#14162a', gill: '#8affc8', gillGlow: 1, eye: '#8affc8', eyeGlow: 1 }), 'shark'],
  'Old Sixteeth': [() => shark({ fur: '#3a3e52', fur2: '#8a8ea0', dark: '#1a1c2a', bulk: 1.2, headK: 1.2, fang: 1.9, extra: [scars(3), e => { for (const [x, z] of [[.1, .1], [-.12, -.3]]) A(e.B, cone(.05, .07, 6), mat('#d8d0c0'), x, .26, z); }] }), 'shark'],
  'Hollow Crab': [() => crab({ fur: '#8a8478', fur2: '#5a5448', dark: '#2a2620', eye: '#8affc8', eyeGlow: 1, extra: [e => { A(e.B, sph(.14), mat('#0a0a0c'), .1, .24, -.05, 0, 0, 0, 1, .5, 1); A(e.B, sph(.07), mat('#8affc8', 1), .1, .24, -.05, 0, 0, 0, 1, .5, 1); }] }), 'crab'],
  'The Vault-Crab': [() => crab({ fur: '#c9a04a', fur2: '#e8d8a0', dark: '#6a5018', bulk: 1.2, bigClaw: 1, extra: [coins(8)] }), 'crabbig'],
  'The Pearl Mother': [() => crab({ fur: '#e8e0e8', fur2: '#ffffff', dark: '#a8a0b0', bulk: 1.3, bigClaw: 1, clawC: '#f4d8e8', extra: [e => { for (let i = 0; i < 6; i++) A(e.B, sph(.07 + (i % 2) * .03), mat('#fff6fa', 1), Math.sin(i * 1.05) * .26, .26, Math.cos(i * 1.05) * .18); }] }), 'crabbig'],
  'Magma Crab': [() => crab({ fur: '#3a2e2e', fur2: '#241c1c', dark: '#141010', clawC: EMB, clawGlow: 1, eye: '#ffb347', eyeGlow: 1, extra: [e => cracks(EMB)({ ...e, k: 1.1 })] }), 'crab'],
  'The Pit-Crab': [() => crab({ fur: '#2a2222', fur2: '#161212', dark: '#0c0a0a', bulk: 1.25, bigClaw: 1, clawC: '#ffb347', clawGlow: 1, eye: '#ffe27a', eyeGlow: 1, extra: [e => cracks('#ffb347')({ ...e, k: 1.2 }), e => { for (let i = 0; i < 5; i++) A(e.B, cone(.06, .22, 4), mat('#0c0a0a'), Math.sin(i * 1.26) * .3, .26, Math.cos(i * 1.26) * .2); }] }), 'crabbig'],
  'Moontide Crab': [() => crab({ fur: '#a8acc0', fur2: '#e8ecf4', dark: '#4a4e68', clawC: MOONV, clawGlow: 1, eye: MOONV, eyeGlow: 1 }), 'crab'],
  'The Tide-Mother': [() => crab({ fur: '#8a90c0', fur2: '#d8dcf0', dark: '#3a3e68', bulk: 1.3, bigClaw: 1, clawC: MOONV, clawGlow: 1, eye: '#ffffff', eyeGlow: 1, extra: [e => { for (let i = 0; i < 5; i++) { A(e.B, sph(.07), mat('#eef0f8'), Math.sin(i * 1.26) * .26, .26, Math.cos(i * 1.26) * .18, 0, 0, 0, 1, 1.3, 1); } }] }), 'crabbig'],
  'The Pearl-Eater': [() => serpent({ bulk: .8, fur: '#e8e0e8', fur2: '#ffffff', dark: '#a8a0b0', frill: '#f4d8e8', eye: '#ff9ad0', dots: '#fff6fa', spine: .5 }), 'leviathan'],
  'The Night Tide': [() => serpent({ fur: '#141c38', fur2: '#2a3a6a', dark: '#0a0e20', frill: '#7fe9ff', frillGlow: 1, dots: '#bfefff', eye: '#bfefff', spine: 1, spineC: '#7fe9ff', spineGlow: 1, horns: 1, hornC: '#bfefff', hornGlow: 1 }), 'leviathan'],
  'Ember Gull': [() => bird({ fur: '#3e3838', fur2: '#262222', dark: '#161212', beakC: '#ffb347', eye: '#ffb347', eyeGlow: 1, crest: EMB, crestGlow: 1 }), 'harpy'],
  'The Black Gull': [() => bird({ fur: '#16141a', fur2: '#0c0a10', dark: '#060508', beakC: '#c0362c', eye: '#ff5a3a', eyeGlow: 1, bulk: 1.3, headK: 1.1 }), 'harpynamed'],
  'The Bone-Picker': [() => bird({ fur: '#2e2a2a', fur2: '#4a4444', dark: '#161212', beakC: BONE, eye: '#ff5a3a', bulk: 1.3, extra: [e => { A(e.H, sph(e.R * 1.02), mat('#d99a8a'), 0, 0, 0); A(e.N, tor(e.R * .9, e.R * .3), mat('#e8dcc4'), 0, -e.R * .6, 0, Math.PI / 2); }] }), 'harpynamed'],
  'Steppe Harpy': [recolor({ '#6a5a7a': '#b89a6a', '#3f344a': '#6a5232', '#b8a8a0': '#e8d8b0', '#9aa08a': '#c8b890', '#e0a030': '#e8742a' }, harpy), 'harpy'],
  'The Thunderbird': [() => bird({ fur: '#c9a04a', fur2: '#2a3a6a', dark: '#141c38', beakC: LT, eye: '#7fe9ff', eyeGlow: 1, bulk: 1.5, headK: 1.15, crest: '#7fe9ff', crestGlow: 1, extra: [e => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tag(7, A(e.B, box(.03, .34, .03), mat('#7fe9ff', 1), s * (.5 + i * .3), -.1, -.1, 0, 0, s * (.6 + i * .3))); }] }), 'harpynamed'],
  'The Storm-Hawk': [() => bird({ fur: '#e8d8a0', fur2: '#c9a04a', dark: '#6a5018', beakC: '#2a3a6a', eye: '#ffffff', eyeGlow: 1, bulk: 1.6, headK: 1.2, crest: '#ffffff', crestGlow: 1, extra: [crown(GD, '#7fe9ff'), e => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tag(7, A(e.B, octa(.05), mat('#ffffff', 1), s * (.4 + i * .3), .05, -.1, 0, 0, s * .6, .7, 2.8, .7)); }] }), 'harpynamed'],
  'Under-Stall Spider': [() => spider({ fur: '#3e3838', fur2: '#262222', dark: '#161212', eye: '#ffb347', mark: EMB, markGlow: 1 }), 'spider'],
  'Old Weaver': [() => spider({ fur: '#4a4444', fur2: '#2e2a2a', dark: '#1a1616', bulk: 1.2, abd: 1.3, eye: '#ffb347', fang: 1.4, sac: '#8a8480', extra: [e => cracks(EMB)({ ...e, k: .9 })] }), 'spider'],
  'Shell-Weaver': [() => spider({ fur: '#c8ccd8', fur2: '#8a90a8', dark: '#4a4e68', legC: '#e8ecf4', eye: MOONV, mark: MOONV, markGlow: 1 }), 'spider'],
  'The Old Weaver': [() => spider({ fur: '#a8acc0', fur2: '#6a6e88', dark: '#3a3e58', legC: '#c8ccd8', bulk: 1.2, abd: 1.3, eye: '#ffffff', fang: 1.4, fangC: MOONV, fangGlow: 1, extra: [scars(2)] }), 'spider'],
  'The Weaver-Mother': [() => spider({ fur: '#d8dce8', fur2: '#8a90c0', dark: '#4a4e78', legC: '#eef0f8', bulk: 1.3, abd: 1.5, eye: MOONV, mark: MOONV, markGlow: 1, sac: '#eef0f8', extra: [crown(SIL, MOONV)] }), 'spider'],
  'The Crawlspace': [() => spider({ fur: '#6a6e88', fur2: '#3a3e58', dark: '#1e2038', legC: '#8a90a8', bulk: 1.25, legK: 1.3, tall: .7, eye: '#bfefff', eyes: 8, extra: [e => { for (let i = 0; i < 5; i++) A(e.B, box(.3, .03, .03), mat('#a8acc0'), 0, .3, -.2 - i * .12, 0, i * .5, .2); }] }), 'spider'],
  'The Lashes': [() => spider({ fur: '#e8ecf4', fur2: '#c8ccd8', dark: '#3a3e58', legC: '#1a1622', bulk: 1.2, legK: 1.7, abd: .9, eye: MOONV, mark: '#0a0410', extra: [e => { A(e.B, sph(.2), mat(MOONV, 1), 0, .2, -.3, 0, 0, 0, 1, .6, 1); A(e.B, sph(.08), mat('#0a0410'), 0, .3, -.3, 0, 0, 0, 1.6, .5, .6); }] }), 'spider'],
  'The Garden': [() => treant({ bulk: 1.25, fur: '#4f6a3a', fur2: '#6a8a4a', leaf: '#58a84a', canopy: 'leaf', eye: '#ffe27a', tuft: '#f29ab8', extra: [moss('#58a84a'), e => { for (let i = 0; i < 7; i++) A(e.C, sph(.07), mat(['#f29ab8', '#ffe27a', '#ffffff'][i % 3]), Math.sin(i * .9) * .45, .2 + (i % 3) * .2, Math.cos(i * .9) * .4); }] }), 'treant'],
  'Specimen Eighty-Eight': [() => treant({ bulk: 1.2, fur: '#6a5a3a', fur2: '#8a7a52', leaf: '#8ff7c8', canopy: 'mush', spot: '#8ff7c8', spotGlow: 1, eye: '#8ff7c8', extra: [e => { for (let i = 0; i < 3; i++) A(e.B, tor(.3, .03), mat('#c9d2de'), 0, -.3 + i * .4, 0, Math.PI / 2); A(e.B, box(.12, .16, .02), mat('#f4efe0'), .1, .1, .26); }] }), 'treant'],
  'The Night-Gardener': [() => treant({ fur: '#2a2a3a', fur2: '#3e3e52', dark: '#141420', canopy: 'bare', eye: '#bfefff', thin: .85, extra: [e => { for (let i = 0; i < 6; i++) tag(7, A(e.C, sph(.07), mat('#bfefff', 1), Math.sin(i * 1.05) * .3, .3 + (i % 3) * .16, Math.cos(i * 1.05) * .14)); }] }), 'treant'],
  'Vein-Walker': [() => treant({ fur: '#a8acc0', fur2: '#c8ccd8', dark: '#4a4e68', canopy: 'bare', eye: MOONV, extra: [e => { for (let i = 0; i < 5; i++) A(e.B, box(.03, .34, .03), mat(MOONV, 1), Math.sin(i * 1.3) * .2, -.3 + i * .2, .2, 0, 0, Math.sin(i * 2) * .5); }] }), 'treant'],
  'The Vein-Knot': [() => treant({ bulk: 1.25, fur: '#8a90a8', fur2: '#c8ccd8', dark: '#3a3e58', canopy: 'bare', eye: '#ffffff', tuft: MOONV, extra: [e => { A(e.B, sph(.2), mat(MOONV, 1), 0, .1, .18, 0, 0, 0, 1, 1.2, .5); for (let i = 0; i < 6; i++) A(e.B, box(.03, .4, .03), mat(MOONV, 1), Math.sin(i * 1.05) * .22, .1 + Math.cos(i * 1.05) * .3, .2, 0, 0, -i * 1.05); }] }), 'treant'],
  'The Moon Garden': [() => treant({ bulk: 1.3, fur: '#c8ccd8', fur2: '#e8ecf4', dark: '#6a6e88', leaf: '#d8dcf0', canopy: 'leaf', eye: MOONV, tuft: '#eef0f8', extra: [e => { for (let i = 0; i < 8; i++) tag(7, A(e.C, octa(.05), mat(MOONV, 1), Math.sin(i * .8) * .6, .1 + (i % 4) * .2, Math.cos(i * .8) * .5)); }] }), 'treant'],
  'The Basalt Warden': [() => golem({ bulk: 1.15, fur: '#2a2628', fur2: '#3e383a', dark: '#141012', core: EMB, head: 'rock', extra: [e => { for (let i = 0; i < 7; i++) A(e.B, cyl(.1, .1, .5 + (i % 3) * .2, 6), mat('#1e1a1c'), Math.sin(i * .9) * .5, 1.1 + (i % 3) * .08, -.2 + Math.cos(i * .9) * .2); }] }), 'golempet'],
  'Kept-Light Golem': [() => golem({ fur: GD, fur2: '#f0d890', dark: GD2, core: '#fff6d8', head: 'lens', eye: '#fff6d8' }), 'golempet'],
  'The Hoard-Golem': [() => golem({ bulk: 1.3, fur: '#b8904a', fur2: '#f0d890', dark: '#5a4418', core: '#ffffff', head: 'helm', rim: GD, extra: [gPlates(GD), e => coins(10)({ B: e.B, k: 2, L: 1 }), e => { for (let i = 0; i < 6; i++) A(e.B, octa(.07), mat(['#ff5a4a', '#7fe9ff', '#b6ff3a'][i % 3], 1), Math.sin(i * 1.05) * .5, .5 + Math.cos(i * 1.05) * .3, .5); }] }), 'golempet'],
  'Fault Golem': [() => golem({ fur: '#8a90a8', fur2: '#c8ccd8', dark: '#3a3e58', core: MOONV }), 'golempet'],
  'Moondust Golem': [() => golem({ fur: '#c8ccd8', fur2: '#eef0f8', dark: '#6a6e88', eye: '#ffffff', headK: .8, extra: [e => { for (let i = 0; i < 6; i++) tag(7, A(e.B, sph(.08), mat('#eef0f8'), Math.sin(i * 1.05) * .8, .3 + (i % 3) * .3, Math.cos(i * 1.05) * .5)); }] }), 'golempet'],
  'The Fault-Warden': [() => golem({ bulk: 1.2, fur: '#b8904a', fur2: '#e8d8a0', dark: '#5a4418', core: MOONV, head: 'helm', rim: GD, extra: [gPlates('#e8d8a0')] }), 'golempet'],
  'The Heart of the Fault': [() => golem({ bulk: 1.3, fur: '#6a6e88', fur2: '#a8acc0', dark: '#2a2e48', core: '#ffffff', spikes: MOONV, spikeGlow: 1, headK: .8, extra: [gShards(MOONV, 1, 7)] }), 'golempet'],
  'The Fault Colossus': [() => golem({ bulk: 1.55, fur: '#4a4e68', fur2: '#8a90a8', dark: '#1e2038', core: MOONV, spikes: '#c8ccd8', head: 'helm', rim: '#8a90a8', fistC: MOONV, fistGlow: 1, extra: [gShards('#e0b0ff', 1, 8, 1.2), crown(SIL, MOONV)] }), 'golempet'],
  'The Scar-Warden': [() => golem({ bulk: 1.4, fur: '#c9a04a', fur2: '#f0d890', dark: GD2, core: MOONV, head: 'helm', rim: LT, bigFist: 1, extra: [gPlates(LT), e => A(e.B, box(.06, 1.0, .06), mat(MOONV, 1), .1, .6, .56, 0, 0, .5)] }), 'golempet'],
  'The Thing in the Old Crater': [() => golem({ bulk: 1.3, fur: '#8a7a52', fur2: '#c9a04a', dark: '#3a2e1e', eye: '#ff5a3a', headK: .7, extra: [gMaw('#ff5a3a'), gShards('#c9a04a', 0, 6)] }), 'golempet'],
  'The Heart of the Dust': [() => golem({ bulk: 1.5, fur: '#d8dce8', fur2: '#ffffff', dark: '#8a90a8', core: '#ffffff', spikes: '#eef0f8', head: 'none', extra: [e => { tag(7, A(e.B, sph(.26), mat('#ffffff', 1), 0, 1.4, .1)); for (let i = 0; i < 8; i++) tag(7, A(e.B, sph(.09), mat('#eef0f8'), Math.sin(i * .8) * 1.0, .4 + (i % 4) * .3, Math.cos(i * .8) * .6)); }] }), 'golempet'],
});

// a creature of one of these kinds that is not listed above gets its kind's ordinary model
Object.assign(FALLBACK, { choir: 'The Silent Choir', construct14: 'Forge Construct', constructv14: 'Wreck-Walker', automaton14: 'Forge Automaton', unlit14: 'The Unlit', unlitpale14: 'Pale Unlit', diver14: 'Covenant Diver',
  mothfolk16: 'The Clerk of Debts', mothfolkdark16: 'Market Debt-Collector', mothfolkpale16: 'Lanternfolk Sleepwalker', hound14: 'Eyeless Hound', larva15: 'Fallen Moon-Grub', larvagold15: 'Nesting Grub', gutter14: 'Gutterworm',
  eel14: 'Glass Eel', angler14: 'Lantern Angler', drone14: 'Scout Drone', dronered14: 'Hunter Drone', moth14: 'Lampmoth', mothpale14: 'Curtain Moth', remnant14: 'The Stair-Mouth', eater14: 'Star-Eater Fragment', sleeper15: 'Watching Eye',
  beacon14: 'The Antenna That Sings', antibody15: 'Shell Antibody', hillbeast16: 'Hill-Calf', hillbeastwhite16: 'The River Bull', giantgrey16: 'Fire-Mad Giant', coil14: 'The Heart of the Scout', salamander16: 'Fire Salamander',
  salamanderwhite16: 'Old Flint', mirror15: 'The Great Mirror', wayshrinelit14: 'The Lamp That Walks' });
