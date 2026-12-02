// Mounts. The nine plain horses are horses of different breeds; each named mount is its own beast.
// One skeleton serves them all: legs 21-24 with 31-34 below, neck and head 5, tail 25. The game lifts the rider by a
// fixed amount for every horse kind, so every mount keeps its back at the same height (about 2.05) under the saddle.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, ext, fac } from './people.js';
const octa = r => fac(new THREE.OctahedronGeometry(r));
const LEATHER = '#6b3a22', STEEL = '#aab4c4';

export function steed(o = {}) {
  const g = new THREE.Group(), coat = o.coat || '#8a5a3a', c = mat(coat), c2 = mat(o.belly || shade(coat, .84)), mc = o.mane || '#2a1a12', mn = mat(mc), hoofM = mat(o.hoof || '#2a221a'), sock = o.socks ? mat(o.socks) : null,
    k = o.bulk || 1, lg = o.leg || 1, hip = 1.5 * lg, nl = o.neckL ?? 1, hk = o.headK || 1, w = .86 * k, lea = mat(o.tackC || LEATHER), cl = o.cloth ? mat(o.cloth) : null, tr = mat(o.trim || '#e8bd4c');
  const B = J(g, 0, hip + .1, 0);
  if (o.body === 'wool') { const wm = mat(o.wool || '#eef2f6'), wm2 = mat(shade(o.wool || '#eef2f6', .88));
    for (const [x, y, z, r] of [[0, .05, .6, .62], [0, .1, 0, .68], [0, .05, -.6, .64], [.3, .3, .3, .36], [-.32, .28, -.2, .38], [.28, .32, -.7, .34], [-.26, .34, .7, .32], [0, .5, .2, .34], [.36, -.1, -.1, .34], [-.36, -.12, .4, .34], [0, .46, -.5, .32]]) A(B, sph(r * k), (x + z) > 0 ? wm : wm2, x * k, y * k, z, x, y, z); }
  else { A(B, lathe([[.01, -1.08], [.4, -.98], [.55, -.62], [.5, -.1], [.53, .42], [.5, .82], [.3, 1.06], [.01, 1.1]], 10), c, 0, -.03, 0, Math.PI / 2, 0, 0, w, 1.06, k * 1.08); A(B, sph(.4 * k), c2, 0, -.22 * k, .05, 0, 0, 0, .8, .6, 2.0); }
  if (o.dapples) for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; A(B, sph(.1), mat(o.dapples), s * w * .5, (.15 + (i % 3) * .12) * k, -.85 + i * .19, 0, 0, s * .5, .3, 1, 1); }
  if (o.patches) for (const [s, y, z, r] of [[1, .2, .5, .34], [-1, .1, -.5, .4], [1, .25, -.7, .3], [-1, .3, .6, .26]]) A(B, sph(r), mat(o.patches), s * w * .36, y * k, z, 0, 0, 0, .55, .9, 1.2);
  const leg = (s, z, part, hind) => { const L = tag(part, J(B, s * .3 * k, -.1, z, hind ? -.22 : .06, 0, 0)), up = .78 * lg, lo = .62 * lg, Kn = tag(part + 10, J(L, 0, -up, 0, hind ? .5 : -.08, 0, 0)), lm = o.body === 'wool' ? mat(o.legC || '#3a3a44') : c;
    A(L, cyl(.17 * k, .11 * k, up, 7), lm, 0, -up / 2, 0); if (hind && o.body !== 'wool') A(L, sph(.23 * k), c, 0, -.08, .02, 0, 0, 0, .9, 1.25, 1.15);
    A(Kn, sph(.105 * k), lm); A(Kn, cyl(.085 * k, .075 * k, lo, 6), sock || lm, 0, -lo / 2, 0); A(Kn, sph(.095 * k), sock || lm, 0, -lo, 0); A(Kn, cyl(.1 * k, .125 * k, .16, 7), hoofM, 0, -lo - .1, .02);
    if (o.feather) for (let i = 0; i < 6; i++) A(Kn, cone(.05 * k, .26, 4), mat(o.feather), Math.sin(i * 1.05) * .09 * k, -lo + .04, Math.cos(i * 1.05) * .09 * k, Math.PI, 0, 0);
    if (o.legFx) o.legFx(Kn, lo, k); };
  leg(-1, .66, 21, 0); leg(1, .66, 22, 0); leg(-1, -.72, 23, 1); leg(1, -.72, 24, 1);
  // neck and head: +y runs along the neck, then along the muzzle; the top of the head is the -z side
  const nlen = 1.05 * nl, N = tag(5, J(B, 0, .3 * k, .8, o.neckRx ?? .62, 0, 0)); A(N, cyl(.2 * k, .38 * k, nlen, 8), c, 0, nlen / 2, 0, 0, 0, 0, .72, 1, 1.15); A(B, sph(.4 * k), c, 0, .12 * k, .78, 0, 0, 0, .8, 1.05, .8);
  const R = .23 * hk, H = J(N, 0, nlen, .03, o.headRx ?? 1.3, o.turn ?? 0, 0), hd = o.head || 'horse', fc = mat(o.face || coat), dark = mat('#1a1410');
  if (hd === 'horse') { A(H, sph(R), fc, 0, R * .6, 0, 0, 0, 0, .85, 1.3, 1.0); A(H, cyl(R * .5, R * .8, R * 2.1, 7), fc, 0, R * 2.1, R * .08, 0, 0, 0, .8, 1, .9); A(H, sph(R * .52), mat(o.nose || shade(coat, .55)), 0, R * 3.15, R * .1, 0, 0, 0, .8, .7, .85);
    for (const s of [-1, 1]) { A(H, sph(R * .15), dark, s * R * .7, R * .95, -R * .12, 0, 0, 0, .6, 1.2, 1); A(H, cone(R * .17, R * .6, 4), fc, s * R * .42, R * .12, -R * .82, -Math.PI / 2 - .25, 0, s * .2); A(H, sph(R * .07), dark, s * R * .22, R * 3.3, -R * .1); A(H, sph(R * .5), fc, s * R * .42, R * .9, R * .4, 0, 0, 0, .6, 1, 1); }
    if (o.eyeGlow) for (const s of [-1, 1]) A(H, sph(R * .13), mat(o.eyeGlow, 1), s * R * .74, R * .95, -R * .12);
    if (o.blaze) A(H, box(R * .34, R * 2.3, R * .06), mat(o.blaze), 0, R * 1.9, -R * .58, .12); }
  else if (hd === 'ram') { A(H, sph(R * 1.15), fc, 0, R * .5, 0, 0, 0, 0, .95, 1.2, 1.05); A(H, cyl(R * .6, R * .95, R * 1.5, 7), fc, 0, R * 1.7, R * .1, 0, 0, 0, .85, 1, .95); A(H, sph(R * .55), dark, 0, R * 2.45, R * .12, 0, 0, 0, .8, .6, .8);
    for (const s of [-1, 1]) { A(H, sph(R * .16), mat(o.eyeGlow || '#e8c860', o.eyeGlow ? 1 : 0), s * R * .82, R * .9, -R * .15); A(H, sph(R * .07), dark, s * R * .9, R * .9, -R * .15, 0, 0, 0, .5, 1.6, .6, false);
      const Hn = J(H, s * R * .95, R * .25, -R * .45, .3, 0, s * .25); A(Hn, tor(R * 1.0, R * .3, Math.PI * 1.55), mat(o.horn || '#cfc2a0'), 0, 0, -R * .2, 0, Math.PI / 2, 0); A(Hn, tor(R * .55, R * .2, Math.PI * 1.3), mat(shade(o.horn || '#cfc2a0', .85)), s * R * .3, R * .1, R * .1, 2.4, Math.PI / 2, 0);
      A(H, cone(R * .16, R * .5, 4), fc, s * R * .9, R * .5, -R * .1, 0, 0, -s * 1.5); } }
  if (o.forelock !== 0 && hd === 'horse') A(H, cone(R * .34, R * 1.1, 5), mn, 0, R * .55, -R * .8, -.25, 0, 0, 1, 1, .5);
  // mane: crest along the back of the neck
  const ms = o.maneStyle || 'long';
  if (ms === 'long') { A(N, box(.08, nlen * .95, .18), mn, 0, nlen / 2, -.3 * k); for (let i = 0; i < 6; i++) A(N, box(.04, nlen / 5, .42), mn, .13 * k, .12 + i * nlen / 6.4, -.14 * k, 0, .3, .2); }
  else if (ms === 'crop') A(N, box(.07, nlen * .92, .2), mn, 0, nlen / 2, -.33 * k);
  else if (ms === 'braid') for (let i = 0; i < 7; i++) { A(N, sph(.075), mn, 0, .1 + i * nlen / 7.2, -.36 * k); if (o.ribbon) A(N, sph(.035), mat(o.ribbon), 0, .1 + i * nlen / 7.2, -.44 * k); }
  else if (ms === 'ragged') for (let i = 0; i < 8; i++) A(N, cone(.07, .32 + (i % 3) * .14, 4), mn, (i % 2 ? .08 : -.06) * k, .08 + i * nlen / 8.4, -.3 * k, -1.2 - (i % 2) * .4, 0, (i % 2 ? -.5 : .4));
  else if (ms === 'shag') for (let i = 0; i < 9; i++) A(N, sph(.14), mn, Math.sin(i * 2.2) * .1 * k, .1 + i * nlen / 9.5, -.22 * k - (i % 2) * .05);
  const T = tag(25, J(B, 0, .26 * k, -1.02, 0, 0, 0)), ts = o.tail || 'long';
  if (ts === 'long') { A(T, cyl(.06, .17, 1.3, 6), mn, 0, -.6, -.28, .42); A(T, cone(.17, .4, 6), mn, 0, -1.32, -.6, Math.PI + .42); }
  else if (ts === 'dock') A(T, cyl(.07, .13, .4, 6), mn, 0, -.16, -.1, .5);
  else if (ts === 'braid') { for (let i = 0; i < 6; i++) A(T, sph(.09 - i * .006), mn, 0, -.1 - i * .19, -.08 - i * .08); if (o.ribbon) A(T, sph(.06), mat(o.ribbon), 0, -1.2, -.56); }
  else if (ts === 'ragged') for (let i = 0; i < 5; i++) A(T, cone(.07, .9 + (i % 2) * .4, 4), mn, (i - 2) * .05, -.5, -.25, Math.PI + .4 + (i % 2) * .15, 0, (i - 2) * .12);
  else if (ts === 'tuft') A(T, sph(.2), mn, 0, 0, -.1);
  // tack
  const sd = o.saddle ?? 'riding', bk = (o.back ?? .53) * k;
  if (sd) { A(B, tor(.535 * k, .035), lea, 0, 0, .12, 0, 0, 0, .86, 1, 1); A(B, box(w * 1.12, .05, .9), cl || mat('#8a7a5a'), 0, bk, -.05); for (const s of [-1, 1]) { A(B, box(.04, .42, .86), cl || mat('#8a7a5a'), s * w * .56, bk - .21, -.05, 0, 0, s * .22); A(B, box(.03, .5, .05), lea, s * w * .6, .0, .05); A(B, tor(.07, .016), mat(STEEL), s * w * .62, -.28, .05, 0, Math.PI / 2, 0); }
    A(B, sph(.36), lea, 0, bk + .05, -.05, 0, 0, 0, .9 * k, .3, 1.1); A(B, box(.3 * k, .16, .08), lea, 0, bk + .15, .32, -.3); A(B, box(.44 * k, .22, .08), lea, 0, bk + .15, -.44, .3);
    A(H, tor(R * .7, R * .05), lea, 0, R * 2.3, R * .08, Math.PI / 2, 0, 0, .82, .92, 1); A(H, tor(R * .95, R * .05), lea, 0, R * .95, R * .0, Math.PI / 2, 0, 0, .86, 1.05, 1); for (const s of [-1, 1]) A(H, box(R * .05, R * 1.4, R * .05), lea, s * R * .62, R * 1.6, R * .05); }
  if (o.bags) for (const s of [-1, 1]) { A(B, box(.2, .34, .42), mat(o.bags), s * (w * .56 + .08), .2 * k, -.62); A(B, box(.21, .1, .44), mat(shade(o.bags, .75)), s * (w * .56 + .08), .36 * k, -.62); A(B, sph(.03), tr, s * (w * .56 + .19), .28 * k, -.62); }
  if (o.roll) { A(B, cyl(.13, .13, .9, 8), mat(o.roll), 0, .64 * k, -.68, 0, 0, Math.PI / 2); for (const s of [-1, 1]) A(B, tor(.135, .02), lea, s * .28, .64 * k, -.68, 0, Math.PI / 2, 0); }
  if (o.caparison) { const cm = mat(o.caparison), cm2 = mat(o.capTrim || shade(o.caparison, 1.4)); for (const s of [-1, 1]) { A(B, box(.04, .86, 2.0), cm, s * w * .58, -.1, .0, 0, 0, s * .1); A(B, box(.045, .09, 2.02), cm2, s * w * .62, -.5, .0, 0, 0, s * .1); } A(B, box(w * 1.1, .7, .05), cm, 0, -.08, 1.08, .15); A(B, box(w * 1.12, .09, .055), cm2, 0, -.4, 1.13, .15); A(B, box(w * 1.1, .6, .05), cm, 0, -.05, -1.05, -.15); }
  if (o.barding) { const bm = mat(o.barding), bm2 = mat(shade(o.barding, .8)); if (hd === 'horse') { A(H, box(R * 1.15, R * 2.7, R * .16), bm, 0, R * 1.75, -R * .62, .12); A(H, cone(R * .14, R * .5, 4), bm2, 0, R * 1.0, -R * 1.0, -Math.PI / 2); }
    for (let i = 0; i < 4; i++) A(N, box(.36 * k, nlen / 4.4, .12), i % 2 ? bm : bm2, 0, .14 + i * nlen / 4.3, -.26 * k, .08); A(B, sph(.5), bm, 0, -.02, .86, 0, 0, 0, 1.02 * w / .86 * .86, .86 * k, .5); A(B, sph(.55), bm, 0, .12 * k, -.7, 0, 0, 0, w, .7 * k, .75); A(B, box(w * 1.2, .06, .5), bm2, 0, .5 * k, -.78);
    if (o.bardTrim) { A(B, tor(.5 * k, .03), mat(o.bardTrim), 0, -.02, .98, 0, 0, 0, .86, .86, 1); A(H, sph(R * .16), mat(o.bardTrim, 1), 0, R * 1.0, -R * .74); } }
  if (o.banner) { A(B, cyl(.02, .02, 1.7, 5), mat('#5c3b22'), -.24, 1.3, -.56); A(B, box(.02, .55, .7), mat(o.banner), -.24, 1.82, -.93); A(B, octa(.05), tr, -.24, 2.18, -.56); }
  if (o.plume) for (let i = 0; i < 4; i++) A(H, cone(R * .2, R * (1.4 - i * .2), 4), mat(o.plume), 0, R * (.3 + i * .12), -R * (1.2 + i * .1), -Math.PI / 2 + .5 + i * .2);
  const e = { g, B, N, H, T, R, k, w, nlen, hip, c, mn }; for (const f of [].concat(o.extra || [])) f(e);
  return g;
}
const frost = (c = '#bfe8f4') => e => { for (const [x, y, z] of [[.3, .62, .5], [-.34, .66, -.1], [.2, .7, -.6], [-.2, .74, .3]]) A(e.B, octa(.07), mat(c, 1), x * e.k, y * e.k, z, .2, x, 0, .6, 2.2, .6); };

// kind in the game -> the model. Names are what the game calls each mount.
export const MOUNTS = {
  horse_bay: () => steed({ coat: '#8a5a3a', mane: '#2a1a12', socks: '#e8dcc8', blaze: '#f0e8d8', bags: '#7a5a3a', roll: '#5a6a4a', cloth: '#5a6a4a' }),
  horse_rimewool: () => steed({ body: 'wool', head: 'ram', wool: '#eef2f6', face: '#3a3e4a', legC: '#3a3e4a', hoof: '#1e2028', horn: '#cfd8e0', eyeGlow: '#9fe8ff', leg: .86, bulk: 1.22, neckL: .62, neckRx: .8, headRx: 1.0, headK: 1.25, maneStyle: 'shag', mane: '#dfe6ee', tail: 'tuft',
    tackC: '#2e4a7a', cloth: '#2e4a7a', back: .78, banner: '#2e4a7a', legFx: (Kn, lo, k) => { A(Kn, cyl(.12 * k, .1 * k, .3, 6), mat('#8fb0d0'), 0, -lo * .45, 0); for (let i = 0; i < 4; i++) A(Kn, cone(.03, .14, 4), mat('#bfe8f4', 1), Math.sin(i * 1.57) * .1 * k, -lo + .02, Math.cos(i * 1.57) * .1 * k, Math.PI); }, extra: [frost(), e => { A(e.N, tor(.36 * e.k, .06), mat('#8fb0d0'), 0, .12, 0, Math.PI / 2); A(e.N, octa(.1), mat('#9fe8ff', 1), 0, .04, .36 * e.k); }] }),
};
export const MOUNT_NAMES = { horse_bay: 'Vale Palfrey', horse_rimewool: 'Rimewool Charger' };
