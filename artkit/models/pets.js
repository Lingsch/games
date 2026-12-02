// Companions. A Binder's four pets wear the binding: a glowing band round each wrist and the chest and a sigil over the
// heart, the same colour on all four. The stone guardian and the Druid's sapling are their own small designs, built to
// stand beside someone rather than against them. Pets are not named creatures, so these go in by the game's kind.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, fac } from './people.js';
import { flame, wave, cloud, RUNE, ring, octa } from './elements.js';
import { sized } from './far.js';
const PI = Math.PI, UP = PI / 2;

// ---- a compact stone guardian: a boulder with short legs and big hands, the binding cut into it
export function guardian(o = {}) {
  const g = new THREE.Group(), st = mat('#8e887c'), st2 = mat('#6a655c'), st3 = mat('#aaa496'), rune = mat(o.band || RUNE, 1), w = mat('#ffffff', 1), moss = mat('#5a7a3a');
  for (const s of [-1, 1]) { const L = tag(s < 0 ? 1 : 2, J(g, s * .32, .66, 0)); A(L, box(.34, .4, .38), st2, 0, -.18, 0); const Kn = tag(s < 0 ? 11 : 12, J(L, 0, -.34, 0)); A(Kn, box(.4, .32, .5), st, 0, -.16, .05); A(Kn, box(.42, .08, .52), st2, 0, -.29, .05); A(Kn, box(.3, .06, .04), rune, 0, -.1, .31); }
  const B = J(g, 0, .66, 0); A(B, sph(.66), st, 0, .52, 0, 0, 0, 0, 1.18, 1, .95); A(B, box(.9, .5, .3), st3, 0, .62, .46, -.12); A(B, box(.7, .2, .26), st2, 0, .2, .46, .2); A(B, octa(.34), st2, 0, .8, -.5, .3, .4, 0, 1.2, 1, .8);
  for (const [x, y, z, r] of [[-.4, 1.05, -.2, .16], [.3, 1.1, -.3, .12]]) A(B, sph(r), moss, x, y, z, 0, 0, 0, 1.3, .5, 1.3);
  // the binding
  A(B, tor(.74, .04), rune, 0, .46, 0, UP, 0, 0, 1, .82, 1); ring(6, a => A(B, box(.045, .14, .045), w, Math.sin(a) * .76, .46, Math.cos(a) * .62), .5);
  const S = J(B, 0, .64, .62, -.12); A(S, tor(.17, .028), rune); A(S, octa(.08), w, 0, 0, .01, 0, 0, 0, 1, 1.5, .4); for (const t of [-1, 1]) A(S, box(.24, .028, .02), rune, 0, 0, 0, 0, 0, t * .78);
  for (const s of [-1, 1]) { A(B, octa(.34), st3, s * .74, .92, 0, 0, s * .5, s * .2, 1, .8, 1);
    const Sh = tag(s > 0 ? 4 : 3, J(B, s * .82, .82, 0, 0, 0, s * .16)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.4, 0, -.3, 0, 0)); A(Sh, box(.3, .44, .32), st2, 0, -.2, 0); A(El, sph(.14), st3); A(El, box(.42, .5, .46), st, 0, -.3, 0); A(El, tor(.3, .035), rune, 0, -.16, 0, UP); A(El, octa(.3), st3, 0, -.64, 0, 0, .5, 0, 1.1, .8, 1.1); }
  const H = tag(5, J(B, 0, 1.06, .1)); A(H, box(.5, .36, .44), st3, 0, .2, 0, 0, 0, .03); A(H, box(.56, .12, .48), st2, 0, .36, .02, .12); A(H, box(.3, .1, .1), st2, 0, .06, .2);
  for (const s of [-1, 1]) A(H, sph(.06), rune, s * .13, .2, .22, 0, 0, 0, 1.2, 1, .5); A(H, octa(.1), rune, 0, .52, 0, 0, 0, 0, .7, 1.6, .7); A(H, sph(.14), moss, -.16, .42, -.08, 0, 0, 0, 1.3, .5, 1.3);
  return g;
}

// ---- a sapling guardian: a young tree that walks, with a druid's charm hung on it
export function sapling(o = {}) {
  const g = new THREE.Group(), bark = mat('#7a5a3a'), bark2 = mat('#5a4028'), pale = mat('#a8845a'), leaf = mat('#5aa03a'), leaf2 = mat('#7cc04a'), leaf3 = mat('#3a7a34'), bloom = mat('#ffd0e0'), bloom2 = mat('#fff3c4', 1), charm = mat('#7dff9a', 1), cord = mat('#c8a050');
  for (const s of [-1, 1]) { const L = tag(s < 0 ? 1 : 2, J(g, s * .3, 1.0, 0, 0, 0, s * .06)); A(L, cyl(.15, .12, .54, 6), bark, 0, -.26, 0); const Kn = tag(s < 0 ? 11 : 12, J(L, 0, -.5, 0)); A(Kn, sph(.13), bark2); A(Kn, cyl(.11, .17, .46, 6), bark, 0, -.24, 0);
    for (let i = 0; i < 4; i++) A(Kn, cone(.07, .4, 5), bark2, Math.sin(i * 1.57 + .8) * .14, -.46, Math.cos(i * 1.57 + .8) * .14 + .04, UP * Math.cos(i * 1.57 + .8) * 1.05, 0, -UP * Math.sin(i * 1.57 + .8) * 1.05); A(Kn, sph(.07), leaf2, s * .1, -.1, .1, 0, 0, 0, 1.4, .5, 1); }
  const B = J(g, 0, 1.0, 0, .04); A(B, cyl(.3, .4, .5, 7), bark, 0, .2, 0); A(B, cyl(.24, .3, 1.1, 7), bark, 0, .95, 0, 0, 0, .04); A(B, box(.06, .9, .04), bark2, -.12, .9, .25, 0, 0, .05); A(B, box(.05, .6, .04), bark2, .14, .7, .24, 0, 0, -.08); A(B, sph(.1), bark2, .12, 1.2, .22, 0, 0, 0, 1, 1.3, .5);
  A(B, sph(.2), pale, 0, .5, .28, 0, 0, 0, 1, 1.4, .4);
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .26, 1.4, 0, 0, 0, s * .7)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.56, 0, -.5, 0, 0)); A(Sh, cyl(.07, .1, .58, 6), bark, 0, -.28, 0); A(El, sph(.08), bark2); A(El, cyl(.05, .07, .5, 6), bark, 0, -.24, 0);
    for (let i = 0; i < 3; i++) A(El, cone(.03, .26, 4), bark2, (i - 1) * .06, -.6, 0, PI, 0, (i - 1) * .4); A(Sh, sph(.16), leaf2, 0, -.06, -.06, 0, 0, 0, 1.2, .7, 1.2); A(El, sph(.13), leaf, s * .06, -.2, -.05, 0, 0, 0, 1.2, .7, 1.2); A(El, sph(.05), bloom, s * .1, -.14, .06);
    if (s > 0) { A(El, tor(.065, .02), mat('#c0392b'), 0, -.36, 0, UP); for (const t of [-1, 1]) tag(7, A(El, box(.05, .26, .015), mat('#c0392b'), t * .05, -.5, -.07, .3, 0, t * .3)); } }
  // the charm: a carved disc on a cord, with two feathers
  A(B, tor(.27, .022), cord, 0, 1.36, 0, UP + .3); const C = tag(7, J(B, 0, 1.12, .3)); A(C, cyl(.014, .014, .2, 4), cord, 0, .12, 0); A(C, cyl(.1, .1, .03, 8), pale, 0, 0, 0, UP); A(C, tor(.06, .016), charm, 0, 0, .02); A(C, box(.02, .12, .02), charm, 0, 0, .02); for (const t of [-1, 1]) A(C, cone(.03, .2, 4), mat(t > 0 ? '#e8e0d0' : '#5a8ac0'), t * .07, -.16, 0, PI, 0, t * .3);
  const H = tag(5, J(B, 0, 1.5, .02)); A(H, cyl(.26, .25, .5, 7), bark, 0, .25, 0); A(H, sph(.2), pale, 0, .24, .16, 0, 0, 0, 1, 1.1, .5);
  for (const s of [-1, 1]) { A(H, sph(.05), mat('#1a1410'), s * .09, .3, .25, 0, 0, 0, 1, 1.3, .5); A(H, sph(.018), mat('#ffffff'), s * .09 + .01, .32, .28); A(H, box(.1, .025, .03), bark2, s * .09, .39, .25, 0, 0, s * .2); } A(H, tor(.05, .012, PI), bark2, 0, .18, .26, 0, 0, PI);
  for (const [x, y, z, r, m] of [[0, .78, 0, .42, leaf], [-.36, .6, .05, .3, leaf2], [.36, .64, 0, .32, leaf3], [0, .62, -.3, .3, leaf3], [.14, 1.06, .05, .28, leaf2], [-.2, .98, -.05, .26, leaf], [0, .56, .3, .2, leaf2]]) A(H, sph(r), m, x, y, z, 0, 0, 0, 1, .82, 1);
  for (const [x, y, z] of [[-.3, .82, .26], [.36, .88, .2], [.06, 1.26, .14], [-.1, .66, .46]]) { ring(5, a => A(H, sph(.035), bloom, x + Math.sin(a) * .05, y + Math.cos(a) * .05, z), 0); A(H, sph(.025), bloom2, x, y, z + .02); }
  for (const s of [-1, 1]) A(H, cone(.04, .34, 4), bark2, s * .2, .56, -.05, 0, 0, -s * .7);
  return g;
}

export const PETS = {
  firepet: sized(() => flame({ bulk: .88, cols: ['#ff6a1a', '#ffa23a', '#ffe9a0'], eyeRz: .1, band: RUNE }), 2.3),
  waterpet: sized(() => wave({ bulk: .86, band: RUNE }), 2.3),
  stormpet: sized(() => cloud({ bulk: .9, dark: '#5a6074', mid: '#7a8298', band: RUNE }), 1.8),
  golempet: sized(() => guardian({}), 2.2),
  treant: sized(() => sapling({}), 3.7),
};
export const PET_NAMES = { firepet: 'Bound fire spirit', waterpet: 'Bound water spirit', stormpet: 'Bound storm sprite', golempet: 'Bound stone guardian', treant: 'Sapling guardian' };
