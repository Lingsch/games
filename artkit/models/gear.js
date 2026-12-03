// Gear you can see. A figure is dressed slot by slot from what it has equipped: head, chest, legs, feet, weapon, off-hand,
// neck and ring. Every piece belongs to a SET, and a set belongs to an area, a wear type (plate, leather, cloth) and a
// context: 'story' (quest rewards and drops in the open land), 'dungeon' (its dungeons and raids) and 'craft' (made by hand).
// So an area has at least nine sets. The game knows three wear types; the art draws six kinds of armour over them
// (plate and mail, leather and hide, robe and silk), so a land's three plate sets need not all be plate.
// Rarity (0 common .. 4 legendary) adds to a piece: trim, then gems, then bigger shoulders and a cape, then glow.
// This file is the SAMPLE: the Vale's nine sets. The game is not yet drawing from it.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, cap, box, tor, lathe, dome, ext, KIT } from './people.js';
import { STYLES, motif, GOLD, BONE } from './propkit.js';
const UP = Math.PI / 2, SILV = '#c9d2de';
// what rarity adds: [trim colour, gem colour or null, glow]
const RAR = [['#6a6258', null, 0], ['#9aa3ab', null, 0], [SILV, '#4fa0ff', 0], [GOLD, '#b86bff', 1], [GOLD, '#ff9a2a', 1]];
// the Vale's sets. kind: how it is made. a, b: its two main colours. c: its cloth. hat: what the head piece is
export const SETS = {
  vale: {
    plate: { story: { n: 'Vale Militia', kind: 'mail', a: '#8a929e', b: '#5c6470', c: '#b8241c', hat: 'kettle' }, dungeon: { n: 'Catacomb Warden', kind: 'plate', a: '#4c5160', b: '#2a2d38', c: '#5a2a8a', hat: 'visor', bone: 1 }, craft: { n: "Valesmith's", kind: 'plate', a: '#b9c4d6', b: '#74809a', c: '#2f6a3a', hat: 'crest', rivets: 1 } },
    leather: { story: { n: 'Wayfarer', kind: 'leather', a: '#7a5a3a', b: '#4a3322', c: '#3f7a3a', hat: 'hood' }, dungeon: { n: 'Mine-Crawler', kind: 'hide', a: '#5a4a3a', b: '#3a2e24', c: '#8a6a44', hat: 'lampcap' }, craft: { n: "Tanner's", kind: 'leather', a: '#a0683a', b: '#5c3b22', c: '#c8a04a', hat: 'feather', studs: 1 } },
    cloth: { story: { n: 'Hedge-Scholar', kind: 'robe', a: '#5a6a4a', b: '#3a4a34', c: '#c8b07a', hat: 'straw' }, dungeon: { n: 'Crypt Vestments', kind: 'robe', a: '#5a5466', b: '#3a3444', c: '#b9a6ff', hat: 'cowl', bone: 1 }, craft: { n: "Loomwright's", kind: 'silk', a: '#efe4c4', b: '#c0392b', c: '#e8bd4c', hat: 'circlet' } },
  },
};
const P = (set, rar) => ({ ...set, rar, T: RAR[rar][0], G: RAR[rar][1], glow: RAR[rar][2] });
const gem = (g, p, x, y, z, s = 1) => { if (p.G) A(g, sph(.022 * s), mat(p.G, p.glow), x, y, z); };

// o.gear: { head, chest, legs, feet, neck, ring } each a piece (a set with a rarity), or missing: then the body shows.
// o.weapon, o.off: what is held. o.skin, o.hair: whose body it is
export function dressed(o) { const g = new THREE.Group(), S = KIT.st(), G = o.gear || {}, r = S.limb, hip = S.leg, sh = hip + S.torso, R = S.head, W = S.sw * .95, skin = o.skin || '#d9a47c', sk = mat(skin), area = STYLES[o.area || 'vale'];
  const ch = G.chest, lg = G.legs, ft = G.feet, hd = G.head, under = mat('#8a7a62'), long = ch && ch.kind === 'robe';
  // ---- legs and feet
  for (const s of [-1, 1]) { const L = tag(s > 0 ? 2 : 1, J(g, s * W * .46, hip, 0, s > 0 ? .14 : -.12, 0, s * .09)), Kn = tag(s > 0 ? 12 : 11, J(L, 0, -S.leg * .45, 0)), lm = lg ? mat(lg.kind === 'plate' ? lg.b : lg.a) : under;
    A(L, cap(r * 1.08, S.leg * .32), lm, 0, -S.leg * .25, 0);
    if (lg && (lg.kind === 'plate' || lg.kind === 'mail')) { A(L, cyl(r * 1.34, r * 1.16, S.leg * .26, 8), mat(lg.a), 0, -S.leg * .2, r * .12); A(Kn, sph(r * 1.4), mat(lg.a), 0, 0, r * .5, 0, 0, 0, 1, 1.1, .9); A(Kn, sph(r * .42), mat(lg.T), 0, 0, r * 1.7); if (lg.rar > 2) A(Kn, cone(r * .5, r * 1.4, 4), mat(lg.T), 0, r * .9, r * 1.2, -.5); }
    if (lg && lg.kind === 'hide') A(Kn, tor(r * 1.3, r * .5), mat('#c8b890'), 0, r * .3, 0, UP); if (lg && lg.kind === 'leather') { A(L, tor(r * 1.14, r * .2), mat(lg.b), 0, -S.leg * .14, 0, UP); if (lg.studs) for (let i = 0; i < 3; i++) A(L, sph(r * .2), mat(lg.T), (i - 1) * r * .7, -S.leg * .14, r * 1.1); A(L, box(r * 1.1, r * 1.2, r * .5), mat(lg.b), s * r * 1.1, -S.leg * .1, 0); }
    if (lg && lg.kind === 'silk') A(L, cyl(r * 1.5, r * 1.2, S.leg * .34, 8), mat(lg.a), 0, -S.leg * .28, 0);
    if (ft) { const k = ft.kind, fm = mat(k === 'plate' || k === 'mail' ? ft.a : ft.b); A(Kn, cyl(r * (k === 'hide' ? 1.44 : 1.28), r * .98, S.leg * .48), fm, 0, -S.leg * .23, 0); A(Kn, tor(r * 1.3, r * (k === 'hide' ? .46 : .24)), mat(k === 'hide' ? '#c8b890' : ft.T), 0, 0, 0, UP); A(Kn, sph(r), fm, 0, -S.leg * .55 + r * .6, r * .8, 0, 0, 0, 1.2 * S.foot, .8, 1.9 * S.foot);
      if (k === 'plate') A(Kn, sph(r * .7), mat(ft.T), 0, -S.leg * .55 + r * .6, r * 2.1, 0, 0, 0, 1, .7, 1); if (k === 'silk' || k === 'robe') A(Kn, cone(r * .4, r * 1.2, 5), fm, 0, -S.leg * .55 + r * .9, r * 2.5, 1.0); if (ft.rar > 1) gem(Kn, ft, 0, -S.leg * .1, r * 1.3, 1.3); if (ft.rar > 3) A(Kn, tor(r * 1.36, r * .1), mat(ft.G, 1), 0, -S.leg * .3, 0, UP); }
    else { A(Kn, cyl(r * .9, r * .8, S.leg * .48), sk, 0, -S.leg * .23, 0); A(Kn, sph(r * .9), sk, 0, -S.leg * .55 + r * .6, r * .7, 0, 0, 0, 1.1 * S.foot, .7, 1.7 * S.foot); } }
  if (lg && (lg.kind === 'robe' || lg.kind === 'silk') && !long) A(g, lathe([[W * 1.4, -S.leg * (lg.kind === 'robe' ? .8 : .5)], [W * 1.0, .02], [W * .5, .03]]), mat(lg.kind === 'robe' ? lg.a : lg.b), 0, hip + S.torso * .28, 0, 0, 0, 0, 1, 1, .8);
  if (lg && lg.kind === 'mail') A(g, lathe([[W * 1.2, -S.leg * .3], [W * 1.0, .02], [W * .5, .03]]), mat(lg.b), 0, hip + S.torso * .28, 0, 0, 0, 0, 1, 1, .78);
  // ---- chest
  let up = sk, fore = sk, hm = sk;
  if (!ch) { KIT.torsoOf(g, W, hip, under); KIT.beltOf(g, W, hip + S.torso * .3, r, mat('#5c3b22'), null); }
  else { const k = ch.kind, a = mat(ch.a), b = mat(ch.b), c = mat(ch.c), t = mat(ch.T), y = hip + S.torso; up = a; fore = b; hm = mat(k === 'robe' || k === 'silk' ? skin : ch.b);
    if (k === 'robe') { KIT.robeOf(g, W, sh, a); A(g, tor(W * 1.72, r * .5), c, 0, r * .5, 0, UP, 0, 0, 1, .82, 1); A(g, tor(W * .9, r * .45), b, 0, sh * .66, 0, UP, 0, 0, 1, .82, 1); A(g, box(r * 1.2, sh * .5, .03), c, 0, sh * .36, W * 1.06, -.18); A(g, cone(W * 1.4, S.torso * .45, 10), b, 0, sh - S.torso * .1, 0, 0, 0, 0, 1, 1, .82); if (ch.bone) for (let i = 0; i < 3; i++) A(g, box(W * .5, r * .2, .03), mat(BONE), 0, sh * (.74 + i * .05), W * .8, -.1); }
    else { A(g, lathe(k === 'plate' ? [[W * .5, 0], [W * .98, -.02], [W * 1.12, S.torso * .3], [W * .82, S.torso * .55], [W * 1.3, S.torso * .9], [W * 1.05, S.torso * 1.06], [W * .5, S.torso * 1.12]] : [[W * .5, 0], [W * 1.0, 0], [W * .92, S.torso * .35], [W * .82, S.torso * .55], [W * 1.14, S.torso * .9], [W * .92, S.torso * 1.04], [W * .4, S.torso * 1.1]]), a, 0, hip, 0, 0, 0, 0, 1, 1, .72); KIT.beltOf(g, W, hip + S.torso * .3, r, mat(k === 'silk' ? ch.b : '#5c3b22'), t); }
    if (k === 'plate') { for (let i = -2; i <= 2; i++) A(g, ext([[-.5, 0], [.5, 0], [.36, -1], [0, -1.25], [-.36, -1]], .12, .03), i % 2 ? b : a, Math.sin(i * .62) * W, hip + S.torso * .22, Math.cos(i * .62) * W * .74, .12, i * .62, 0, r * 2.3, S.leg * .34, r * 2); A(g, cyl(R * .5, R * .62, R * .5), b, 0, sh + R * .1, 0); A(g, box(W * .1, S.torso * .6, .03), t, 0, hip + S.torso * .66, W * .9); if (ch.rivets) for (let i = 0; i < 6; i++) A(g, sph(r * .16), t, (i % 2 ? 1 : -1) * W * .5, hip + S.torso * (.5 + Math.floor(i / 2) * .16), W * .84); if (ch.bone) for (let i = 0; i < 3; i++) A(g, tor(W * .5, r * .12, Math.PI), mat(BONE), 0, hip + S.torso * (.56 + i * .14), W * .78, 0, 0, Math.PI, 1, .5, 1); }
    if (k === 'mail') { for (let i = 0; i < 4; i++) A(g, tor(W * (.9 + i * .06), r * .16), b, 0, hip + S.torso * (.44 + i * .15), 0, UP, 0, 0, 1, .73, 1); A(g, ext([[-.5, 0], [.5, 0], [.5, -1], [0, -1.2], [-.5, -1]], .1, .02), c, 0, hip + S.torso * .98, W * .8, -.06, 0, 0, W * .95, S.torso * .9 + S.leg * .3, .2); const m = motif(g, area, 0, hip + S.torso * .62, W * .9, 1.6); }
    if (k === 'leather') { for (const e of [-1, 1]) A(g, box(r * .5, S.torso * 1.1, .03), b, e * W * .1, hip + S.torso * .62, W * .8, -.1, 0, e * .5); A(g, sph(r * .5), t, 0, hip + S.torso * .62, W * .86); A(g, box(r * 1.5, r * 1.6, r * .8), b, W * .8, hip + S.torso * .2, W * .4); A(g, dome(W * .4, .6), b, -W * 1.1, sh, 0, 0, 0, .4); if (ch.studs) for (let i = 0; i < 5; i++) A(g, sph(r * .18), t, -W * 1.1 + Math.cos(i * 1.2) * W * .3, sh + W * .12, Math.sin(i * 1.2) * W * .3); A(g, cone(W * 1.1, S.torso * .3, 8), c, 0, sh - S.torso * .04, 0, 0, 0, 0, 1, 1, .82); }
    if (k === 'hide') { A(g, cone(W * 1.5, S.torso * .5, 9), mat('#c8b890'), 0, sh - S.torso * .08, 0, 0, 0, 0, 1, 1, .84); for (let i = -2; i <= 2; i++) A(g, cone(r * .22, r * .9, 4), mat(BONE), i * W * .26, sh - S.torso * .34, W * .86, Math.PI - .2); A(g, box(W * 1.0, S.torso * .5, .03), b, 0, hip + S.torso * .2, W * .8, -.06); up = sk; }
    if (k === 'silk') { A(g, box(W * 1.5, r * .9, .04), b, 0, hip + S.torso * .7, W * .8, -.1, 0, .6); A(g, box(r * .8, S.leg * .6, .03), b, W * .5, hip - S.leg * .1, W * .8, -.1); A(g, sph(r * .5), c, W * .5, hip - S.leg * .42, W * .86); A(g, cone(W * 1.3, S.torso * .3, 10), c, 0, sh - S.torso * .02, 0, 0, 0, 0, 1, 1, .82); }
    // what the chest shows on the shoulders, by kind and by rarity
    const pk = (k === 'plate' ? .46 : k === 'mail' ? .36 : k === 'hide' ? .4 : 0) * (1 + ch.rar * .09); if (pk) for (const s of [-1, 1]) { A(g, dome(W * pk, .6), k === 'hide' ? mat('#c8b890') : a, s * W * 1.12, sh, 0, 0, 0, -s * .4); if (k !== 'hide') A(g, tor(W * pk * .98, W * pk * .12), t, s * W * 1.12, sh, 0, UP, 0, -s * .4); if (ch.rar > 2) A(g, cone(W * .12, W * .5, 4), t, s * W * 1.22, sh + W * pk, 0, 0, 0, -s * .3); if (ch.bone) A(g, cone(W * .1, W * .44, 4), mat(BONE), s * W * 1.3, sh + W * .3, 0, 0, 0, -s * .9); }
    if (ch.rar > 1) gem(g, ch, 0, hip + S.torso * .8, W * .92, 1.6); if (ch.rar > 2) KIT.capeOf(g, W, sh, c, ch.rar > 3 ? .7 : .5); if (ch.rar > 3) for (const e of [-1, 1]) A(g, box(.012, S.torso * .5, .012), mat(ch.G, 1), e * W * .5, hip + S.torso * .62, W * .88, 0, 0, e * .2); }
  const hs = KIT.armsOf(g, W, r, sh, up, fore, hm, { '-1': [-.15, .32, -.5], '1': [-.3, .55, -1.0] });
  if (ch && (ch.kind === 'robe' || ch.kind === 'silk')) for (const s of [-1, 1]) A(hs[s].parent, cone(r * 1.9, S.torso * .4, 8), mat(ch.kind === 'robe' ? ch.a : ch.c), 0, -S.torso * .34, 0, Math.PI);
  if (o.weapon) KIT.hold(hs[1], o.weapon, 1); if (o.off) KIT.hold(hs[-1], o.off, -1);
  // ---- neck and ring
  if (G.neck) { A(g, tor(R * .52, R * .04), mat(G.neck.T), 0, sh + R * .1, R * .1, UP - .5); A(g, sph(R * .13), mat(G.neck.G || G.neck.T, G.neck.glow), 0, sh - R * .26, W * .86, 0, 0, 0, 1, 1.3, .5); }
  if (G.ring) { A(hs[1], tor(r * .5, r * .16), mat(G.ring.T), r * .6, -r * .5, r * .5, 0, UP); A(hs[1], sph(r * .26), mat(G.ring.G || G.ring.T, G.ring.glow), r * 1.1, -r * .5, r * .5); }
  // ---- head
  const Hd = KIT.headOf(g, sh, R, { skin, iris: '#5a3a22', hair: o.hair || '#4a2e18', brow: -.1, mouth: 'stern', jaw: 1.05 }, 0, .15), hat = hd && hd.hat;
  if (!hd || hat === 'circlet' || hat === 'feather' || hat === 'straw') KIT.hairOf(Hd, R, o.hair || '#4a2e18', .6);
  if (hd) { const a = mat(hd.a), b = mat(hd.b), c = mat(hd.c), t = mat(hd.T);
    if (hat === 'kettle') { A(Hd, dome(R * 1.08, .5), a, 0, R * .5, -R * .04, -.08); A(Hd, cyl(R * 1.7, R * 1.8, R * .1, 12), a, 0, R * .56, 0, -.08); A(Hd, tor(R * 1.74, R * .06), t, 0, R * .56, 0, UP - .08); A(Hd, cone(R * 1.24, R * .9, 10), b, 0, -R * .5, -R * .1, Math.PI, 0, 0, 1, 1, .9); }
    else if (hat === 'visor') { A(Hd, sph(R * 1.14), a, 0, R * .12, 0, 0, 0, 0, 1, 1.12, 1.04); A(Hd, box(R * 1.5, R * .16, R * .2), mat('#0e0c14'), 0, R * .2, R * 1.0); A(Hd, ext([[-.6, .2], [.6, .2], [.4, -.7], [0, -1], [-.4, -.7]], .2, .04), b, 0, R * .1, R * .96, 0, 0, 0, R, R * .8, R * .6); for (const s of [-1, 1]) A(Hd, cone(R * .16, R * 1.0, 5), mat(BONE), s * R * 1.0, R * 1.1, -R * .05, 0, 0, -s * .6); for (let i = 0; i < 5; i++) A(Hd, sph(R * (.26 - i * .03)), c, 0, R * (1.6 - i * i * .04), -R * (i * .28 - .2), 0, 0, 0, .5, 1, 1); for (const s of [-1, 1]) A(Hd, sph(R * .08), mat(hd.c, 1), s * R * .34, R * .2, R * 1.06); }
    else if (hat === 'crest') { A(Hd, dome(R * 1.1, .5), a, 0, R * .5, -R * .04, -.1); A(Hd, tor(R * 1.07, R * .08), t, 0, R * .58, -R * .06, UP - .1); for (const s of [-1, 1]) A(Hd, ext([[-.5, .5], [.5, .5], [.4, -.5], [-.1, -.8]], .1, .03), a, s * R * 1.02, -R * .2, R * .12, 0, s * 1.35, 0, R * .7, R * .9, R); A(Hd, box(R * .11, R * .42, R * .08), a, 0, R * .5, R * 1.0, -.1); A(Hd, ext([[-1, 0], [1, 0], [.8, .5], [-.6, .6]], .1, .03), c, 0, R * 1.5, -R * .2, 0, UP, 0, R * .9, R * .8, R); }
    else if (hat === 'hood' || hat === 'cowl') { A(Hd, dome(R * 1.22, .6), a, 0, R * .3, -R * .16, -.38); A(Hd, cone(R * .45, R * 1.0, 6), a, 0, R * 1.0, -R * 1.15, -1.9); A(Hd, tor(R * 1.12, R * .1), hat === 'cowl' ? c : b, 0, R * .2, R * .1, .3); if (hat === 'cowl') A(Hd, cone(R * 1.3, R * .7, 8), b, 0, -R * .9, 0); }
    else if (hat === 'lampcap') { A(Hd, dome(R * 1.08, .5), b, 0, R * .42, -R * .05, -.15); A(Hd, tor(R * 1.06, R * .2), mat('#c8b890'), 0, R * .5, -R * .05, UP - .15); A(Hd, box(R * .5, R * .5, R * .4), mat('#3a3a40'), 0, R * .9, R * .9); A(Hd, sph(R * .2), mat('#ffd27a', 1), 0, R * .9, R * 1.1); }
    else if (hat === 'feather') { A(Hd, dome(R * 1.08, .5), b, 0, R * .5, -R * .05, -.2); A(Hd, cyl(R * 1.5, R * 1.56, R * .08, 10), b, 0, R * .6, 0, -.2, 0, .1); A(Hd, cone(R * .16, R * 1.5, 4), c, R * .8, R * 1.3, -R * .3, -.5, 0, -.3, 1, 1, .3); }
    else if (hat === 'straw') KIT.hat(Hd, R, 'straw', hd.c, hd.b);
    else if (hat === 'circlet') { A(Hd, tor(R * .98, R * .07), t, 0, R * .56, -R * .05, UP - .15); A(Hd, sph(R * .14), mat(hd.G || hd.b, hd.glow), 0, R * .6, R * .96); A(Hd, ext([[-1, 0], [1, 0], [.7, -1], [-.7, -1]], .04, .01), b, 0, R * .5, -R * .96, .2, 0, 0, R * .8, R * 1.4, 1); }
    if (hd.rar > 1) gem(Hd, hd, 0, R * .8, R * .98, 1.5); if (hd.rar > 3) A(Hd, tor(R * 1.3, R * .04), mat(hd.G, 1), 0, R * 1.5, -R * .2, UP - .2); }
  return g; }
// a whole set at one rarity, with what such a wearer carries
const HELD = { plate: ['mace', 'shield'], leather: ['dagger', null], cloth: ['staff', 'book'] };
export const wearing = (area, wear, ctx, rar, full = 1) => { const p = P(SETS[area][wear][ctx], rar); return dressed({ area, gear: { head: p, chest: p, legs: p, feet: p, neck: full ? p : null, ring: full ? p : null }, weapon: HELD[wear][0], off: HELD[wear][1] }); };
export const GEAR_SAMPLES = {};
{ const RN = ['common', 'uncommon', 'rare', 'epic', 'legendary'], CN = { story: 'story', dungeon: 'dungeon', craft: 'crafted' };
  for (const wear of ['plate', 'leather', 'cloth']) for (const [ctx, rar] of [['story', 1], ['dungeon', 2], ['craft', 3]]) GEAR_SAMPLES['Gear: ' + SETS.vale[wear][ctx].n + ' (' + wear + ', ' + CN[ctx] + ', ' + RN[rar] + ')'] = () => wearing('vale', wear, ctx, rar);
  for (let rar = 0; rar < 5; rar++) GEAR_SAMPLES['Rarity: Catacomb Warden ' + RN[rar]] = () => wearing('vale', 'plate', 'dungeon', rar);
  GEAR_SAMPLES['Slots: nothing on'] = () => dressed({ area: 'vale' }); const w = P(SETS.vale.leather.story, 1), k = P(SETS.vale.plate.craft, 3), v = P(SETS.vale.cloth.craft, 2);
  GEAR_SAMPLES['Slots: boots and legs only'] = () => dressed({ area: 'vale', gear: { legs: w, feet: w } }); GEAR_SAMPLES['Slots: chest added'] = () => dressed({ area: 'vale', gear: { legs: w, feet: w, chest: w } }); GEAR_SAMPLES['Slots: mixed sets'] = () => dressed({ area: 'vale', gear: { head: k, chest: w, legs: v, feet: k, neck: v, ring: k }, weapon: 'sword', off: 'round' }); }
