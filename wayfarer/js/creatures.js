// Wayfarer: beasts. Four-legged animals from one adjustable frame (wolf to pony), plus birds and spiders.
// Same idea as the people: simple rounded shapes, flat colours with a belly gradient, big dark eyes, posed in code.
import * as THREE from './three.js';
import { GB, shade, mix } from './geo.js';
import { charMat } from './toon.js';
import { clamp, TAU, strike } from './core.js';
import { dressBeast } from './beastart.js';

// len: body length, g: girth, leg: leg length, nk: neck length, hd: head size, sn: snout length
export const BEASTS = {
  wolf: { len: .95, g: .2, leg: .42, nk: .2, hd: .15, sn: .17, ear: 'point', tail: 'bush', col: 0x8d8d96, belly: 0xd4d4da, s: 1 },
  greymane: { len: .95, g: .22, leg: .42, nk: .22, hd: .16, sn: .18, ear: 'point', tail: 'bush', col: 0xb9bcc6, belly: 0xeeeef2, mane: 0xe8e8f0, scar: 1, s: 1.55 },
  dog: { len: .7, g: .16, leg: .3, nk: .16, hd: .13, sn: .12, ear: 'flop', tail: 'up', col: 0xb98a52, belly: 0xf0e2c8, s: 1 },
  fox: { len: .68, g: .13, leg: .24, nk: .14, hd: .12, sn: .14, ear: 'point', tail: 'bush', col: 0xe07a2a, belly: 0xfff2dc, tailTip: 0xffffff, s: 1 },
  cat: { len: .44, g: .1, leg: .17, nk: .08, hd: .1, sn: .04, ear: 'point', tail: 'long', col: 0x4a4a52, belly: 0x6a6a72, s: 1 },
  boar: { len: 1.0, g: .29, leg: .28, nk: .1, hd: .2, sn: .2, ear: 'point', tail: 'short', col: 0x6e4d34, belly: 0x8a6a4c, tusk: 1, mane: 0x3a2a1e, hump: 1, s: 1 },
  bristle: { len: 1.0, g: .31, leg: .28, nk: .1, hd: .21, sn: .2, ear: 'point', tail: 'short', col: 0x4e3a30, belly: 0x6a5446, tusk: 1.6, mane: 0xc8c0b0, hump: 1, scar: 1, s: 1.5 },
  pig: { len: .8, g: .26, leg: .2, nk: .06, hd: .17, sn: .1, ear: 'flop', tail: 'curl', col: 0xf2a6a6, belly: 0xf8c8c4, flatSnout: 1, s: 1 },
  deer: { len: 1.0, g: .19, leg: .62, nk: .36, hd: .13, sn: .15, ear: 'leaf', tail: 'short', col: 0xb9814a, belly: 0xf2e2c4, tailTip: 0xffffff, s: 1 },
  stag: { len: 1.1, g: .21, leg: .66, nk: .4, hd: .14, sn: .16, ear: 'leaf', tail: 'short', col: 0x9a6a3c, belly: 0xe8d6b4, antler: 1, tailTip: 0xffffff, s: 1.08 },
  sheep: { len: .85, g: .25, leg: .3, nk: .12, hd: .13, sn: .1, ear: 'flop', tail: 'short', col: 0xf4f0e4, belly: 0xe2dccb, wool: 1, face: 0x3a3230, s: 1 },
  cow: { len: 1.5, g: .36, leg: .6, nk: .2, hd: .2, sn: .16, ear: 'flop', tail: 'long', col: 0xf2ece0, belly: 0xf8f4ea, patch: 0x5a3a26, horn: 1, flatSnout: 1, s: 1 },
  pony: { len: 1.4, g: .3, leg: .72, nk: .5, hd: .17, sn: .2, ear: 'point', tail: 'horse', col: 0xb0703a, belly: 0xc98a52, mane: 0x2e221a, s: 1 },
  horse_grey: { len: 1.7, g: .34, leg: .88, nk: .6, hd: .19, sn: .24, ear: 'point', tail: 'horse', col: 0xa8aab2, belly: 0xc4c6cc, mane: 0xe8e8ee, s: 1.1 },
  horse_bay: { len: 1.7, g: .33, leg: .9, nk: .62, hd: .19, sn: .24, ear: 'point', tail: 'horse', col: 0x8a4a22, belly: 0xa05a2e, mane: 0x1c1410, s: 1.1 },
  horse_black: { len: 1.75, g: .34, leg: .92, nk: .64, hd: .19, sn: .25, ear: 'point', tail: 'horse', col: 0x2a2630, belly: 0x36323c, mane: 0x101014, s: 1.14 },
  horse_wild: { len: 1.35, g: .3, leg: .68, nk: .48, hd: .17, sn: .2, ear: 'point', tail: 'horse', col: 0xc8a066, belly: 0xe0c08a, mane: 0x4a3420, s: 1 },
  bear: { len: 1.35, g: .42, leg: .5, nk: .14, hd: .24, sn: .14, ear: 'round', tail: 'short', col: 0x5e4230, belly: 0x7a5a40, hump: 1, s: 1.1 },
  rabbit: { len: .3, g: .1, leg: .1, nk: .04, hd: .09, sn: .03, ear: 'long', tail: 'short', col: 0xc8b08a, belly: 0xf4ead8, tailTip: 0xffffff, hop: 1, s: 1 },
  jaguar: { len: 1.14, g: .26, leg: .44, nk: .21, hd: .22, sn: .1, ear: 'round', tail: 'long', col: 0xd8a040, belly: 0xf0e0b0, s: 1 },
  ape: { len: .95, g: .34, leg: .52, nk: .1, hd: .22, sn: .08, ear: 'round', tail: 'short', col: 0x3a3430, belly: 0x7a6a60, hump: 1, s: 1 },
  rat: { len: .26, g: .07, leg: .05, nk: .02, hd: .07, sn: .06, ear: 'round', tail: 'long', col: 0x6a6258, belly: 0x8a8278, s: 1 },
};
// other files can add whole frames of their own here (farbeasts.js does): a maker returns a model with its own `anim`
export const BEAST_MAKERS = {};
export function buildBeast(type, o = {}) {
  if (BEAST_MAKERS[type]) return BEAST_MAKERS[type](o);
  if (type === 'chicken' || type === 'crow') return dressBeast(buildBird(type, o), type, o);
  if (type === 'wasp') return dressBeast(buildWasp(o), type, o);
  if (type === 'sapling' || type === 'treant') return dressBeast(buildSapling(o), type, o);
  if (type === 'hydra' || type === 'hydrahead') return dressBeast(buildSapling({ bark: 0x6a1a10, dk: 0x3a0a08, leaf: 0xff6a1a, lf2: 0xffb030, ...o }), type, o);
  if (type === 'spider' || type === 'scorpion') return dressBeast(buildSpider(o), type, o);
  if (type === 'crab' || type === 'magma') return dressBeast(buildCrab(o), type, o);
  if (type === 'spirit') { const mat = charMat({ lit: 1, rim: 1 }), root = new THREE.Group(), body = new THREE.Group(), gb = new GB(), c = o.col ?? 0xff8020; root.add(body); body.position.y = 1.1;
    gb.sph(.3, 9, 7, { s: [1, 1.15, 1], col: [c, 0xfff0a0] }); for (let i = 0; i < 5; i++) gb.cone(.14, .5, 5, { p: [Math.cos(i * 1.26) * .2, .32, Math.sin(i * 1.26) * .2], r: [Math.sin(i * 1.26) * .5, 0, -Math.cos(i * 1.26) * .5], col: [c, 0xffe060] });
    for (const sx of [-1, 1]) gb.sph(.06, 6, 5, { p: [sx * .11, .06, .25], s: [1, 1.5, .6], col: 0x2a1408 }); gb.cone(.2, .5, 6, { p: [0, -.4, 0], r: [Math.PI, 0, 0], col: [0xffe060, c] }); body.add(gb.mesh(mat, true));
    return dressBeast({ kind: 'bird', root, body, B: { head: body, FL: new THREE.Group(), FR: new THREE.Group(), wL: new THREE.Group(), wR: new THREE.Group() }, mat, d: {}, baseY: 1.1, height: 1.5, pose: { cyc: 0, t: 0 }, radius: .35, spirit: true }, type, o); }
  const d = { ...BEASTS[type], ...o }, mat = charMat(), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const { len, g, leg, nk, hd, sn } = d, col = d.col, bel = d.belly, dk = shade(col, .7);
  body.position.y = leg + g * .55; const B = {};
  const put = (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; };
  const bone = (p, x, y, z) => { const b = new THREE.Group(); b.position.set(x, y, z); p.add(b); return b; };
  { const gb = new GB(), cf = d.patch ? (v, c, t) => { const n = Math.sin(v.x * 7 + 1) * Math.cos(v.z * 5 + v.y * 6); c.set(n > .25 ? d.patch : t < .4 ? bel : col); } : [bel, col];
    gb.sph(1, 12, 9, { s: [g, g * .96, len / 2], col: cf });
    if (d.hump) gb.sph(1, 9, 7, { p: [0, g * .28, len * .2], s: [g * .9, g * .8, len * .28], col: col });
    if (d.wool) for (let i = 0; i < 9; i++) { const a = i * 2.4; gb.sph(g * .55, 7, 5, { p: [Math.cos(a) * g * .55, Math.sin(a * 1.7) * g * .35 + g * .2, (i / 8 - .5) * len * .8], col: i % 2 ? 0xffffff : col }); }
    if (d.mane && d.tail !== 'horse') for (let i = 0; i < 7; i++) gb.cone(g * .14, g * .5, 4, { p: [0, g * (.95 + (d.hump ? .1 : 0)), len * (.36 - i * .11)], r: [-.5, 0, 0], col: d.mane });
    put(body, gb); }
  B.neck = bone(body, 0, g * .3, len * .42); B.neck.rotation.x = -.75;
  { const gb = new GB(); gb.cyl(g * .5, g * .68, nk + g * .5, 8, { p: [0, (nk + g * .5) / 2 - g * .25, 0], col: [bel, col] });
    if (d.tail === 'horse') for (let i = 0; i < 5; i++) gb.sph(g * .28, 6, 5, { p: [0, nk * (.15 + i * .2), -g * .5], s: [.6, 1.2, 1], col: d.mane });
    if (d.mane && type === 'greymane') gb.sph(g * .9, 8, 6, { p: [0, nk * .3, 0], s: [1.05, .8, 1], col: d.mane });
    if (d.collar) gb.cyl(g * .66, g * .7, g * .3, 10, { p: [0, nk * .3, 0], col: d.collar });
    put(B.neck, gb); }
  B.head = bone(B.neck, 0, nk + g * .15, 0); B.head.rotation.x = .75;
  { const gb = new GB(), fc = d.face ?? col;
    gb.sph(1, 10, 8, { s: [hd * .92, hd * .9, hd * 1.05], col: [mix(fc, bel, .5), fc] });
    if (d.flatSnout) { gb.cyl(hd * .5, hd * .56, sn, 8, { p: [0, -hd * .2, hd * .8 + sn / 2], r: [Math.PI / 2, 0, 0], col: mix(fc, 0xffffff, .2) }); gb.cyl(hd * .5, hd * .5, .01, 8, { p: [0, -hd * .2, hd * .8 + sn], r: [Math.PI / 2, 0, 0], col: shade(fc, .8) }); }
    else { gb.cone(hd * .62, sn * 2.2, 8, { p: [0, -hd * .22, hd * .55 + sn * .5], r: [Math.PI / 2, 0, 0], s: [1, 1, .8], col: [bel, fc] }); gb.sph(hd * .16, 6, 5, { p: [0, -hd * .2, hd * .62 + sn * 1.45], col: 0x1e1614 }); }
    for (const s of [-1, 1]) { gb.sph(hd * .19, 7, 6, { p: [s * hd * .62, hd * .22, hd * .62], s: [.6, 1.15, 1], col: 0x16100e }); gb.sph(hd * .06, 5, 4, { p: [s * hd * .7, hd * .32, hd * .72], col: 0xffffff });
      if (d.ear === 'point') gb.cone(hd * .32, hd * .7, 4, { p: [s * hd * .55, hd * .95, -hd * .2], r: [0, 0, -s * .25], s: [1, 1, .5], col: [dk, col] });
      else if (d.ear === 'leaf') gb.cone(hd * .28, hd * 1.0, 5, { p: [s * hd * .9, hd * .7, -hd * .3], r: [0, 0, -s * 1.0], s: [1, 1, .4], col: [dk, col] });
      else if (d.ear === 'flop') gb.sph(hd * .34, 6, 5, { p: [s * hd * .92, hd * .25, -hd * .2], s: [.35, 1.1, .8], col: dk });
      else if (d.ear === 'round') gb.sph(hd * .3, 6, 5, { p: [s * hd * .68, hd * .8, -hd * .1], s: [1, 1, .5], col: dk });
      else if (d.ear === 'long') gb.sph(hd * .3, 6, 6, { p: [s * hd * .35, hd * 1.6, -hd * .3], s: [.6, 2.6, .35], col: [col, dk] });
      if (d.tusk) gb.cone(hd * .1 * d.tusk, hd * .55 * d.tusk, 5, { p: [s * hd * .45, -hd * .1, hd * .7 + sn], r: [.5, 0, -s * .4], col: 0xfff6dc });
      if (d.horn) gb.cone(hd * .14, hd * .6, 5, { p: [s * hd * .7, hd * .85, -hd * .1], r: [0, 0, -s * .9], col: 0xf0e6d0 });
      if (d.antler) { gb.cyl(.012, .022, hd * 2.2, 5, { p: [s * hd * .6, hd * 1.9, -hd * .3], r: [-.3, 0, -s * .4], col: 0xe8dcc0 }); gb.cyl(.01, .016, hd * 1.1, 4, { p: [s * hd * 1.25, hd * 2.5, -hd * .5], r: [0, 0, -s * 1.1], col: 0xe8dcc0 }); gb.cyl(.01, .016, hd * 1.0, 4, { p: [s * hd * .8, hd * 2.9, -hd * .2], r: [.6, 0, s * .2], col: 0xe8dcc0 }); gb.cyl(.01, .014, hd * .8, 4, { p: [s * hd * .5, hd * 1.6, hd * .2], r: [1.0, 0, -s * .2], col: 0xe8dcc0 }); } }
    if (d.scar) gb.box(.012, hd * .7, .012, { p: [hd * .5, hd * .3, hd * .8], r: [0, 0, .4], col: 0xd0606a });
    put(B.head, gb); }
  const lx = g * .58, lz = len * .32, lr = g * .3 + .012;
  for (const [nm, x, z] of [['FL', lx, lz], ['FR', -lx, lz], ['BL', lx, -lz], ['BR', -lx, -lz]]) { B[nm] = bone(body, x, -g * .35, z); const gb = new GB();
    gb.cyl(lr, lr * .7, leg, 6, { p: [0, -leg / 2 + g * .15, 0], col: [dk, col] }); gb.sph(lr * .85, 6, 4, { p: [0, -leg + g * .15 + lr * .3, lr * .25], s: [1, .6, 1.3], col: d.wool ? 0x3a3230 : shade(col, .5) }); put(B[nm], gb); }
  B.tail = bone(body, 0, g * .35, -len * .47);
  { const gb = new GB(), tt = d.tailTip ?? col;
    if (d.tail === 'bush') gb.sph(1, 8, 6, { p: [0, -g * .2, -len * .22], r: [-.7, 0, 0], s: [g * .42, g * .42, len * .32], col: (v, c) => c.set(v.z < -.35 ? tt : col) });
    else if (d.tail === 'short') gb.sph(g * .3, 6, 5, { p: [0, 0, -g * .15], col: tt });
    else if (d.tail === 'curl') gb.torus(g * .2, .018, 4, 8, { p: [0, .02, -g * .1], r: [0, Math.PI / 2, 0], col: shade(col, .9) });
    else if (d.tail === 'up') gb.cone(g * .2, g * 1.6, 5, { p: [0, g * .6, -g * .2], r: [.5, 0, 0], col: [col, bel] });
    else if (d.tail === 'long') { gb.cyl(.012, .02, len * .55, 5, { p: [0, -len * .2, -len * .1], r: [-.5, 0, 0], col: dk }); if (type === 'cow') gb.sph(.05, 5, 4, { p: [0, -len * .43, -len * .22], col: d.patch }); }
    else if (d.tail === 'horse') gb.cone(g * .35, leg * 1.05, 6, { p: [0, -leg * .42, -g * .25], r: [Math.PI + .25, 0, 0], col: [d.mane, shade(d.mane, 1.3)] });
    put(B.tail, gb); }
  root.scale.setScalar(d.s);
  return dressBeast({ kind: 'quad', root, body, B, mat, d, baseY: leg + g * .55, height: (leg + g * 2 + (nk + hd) * .7) * d.s, pose: { cyc: Math.random() * 6, t: Math.random() * 9 }, radius: Math.max(g * 1.2, len * .42) * d.s }, type, d);
}
// a walking sapling: a young tree that has decided against staying put. Bird frame: roots for feet, two boughs where wings would be
function buildSapling(o) {
  const mat = charMat(), root = new THREE.Group(), body = new THREE.Group(); root.add(body); const B = {}, s = o.s ?? 1, bark = o.bark ?? 0x7a5a3a, dk = o.dk ?? 0x5a4028, leaf = o.leaf ?? 0x58a83a, lf2 = o.lf2 ?? 0x86c84a;
  const put = (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; }, bone = (p, x, y, z) => { const b = new THREE.Group(); b.position.set(x, y, z); p.add(b); return b; };
  body.position.y = .5;
  { const gb = new GB(); gb.cyl(.085, .15, 1.05, 7, { p: [0, .5, 0], col: [dk, bark] }); for (const sx of [-1, 1]) gb.sph(.04, 6, 5, { p: [sx * .055, .72, .1], s: [1, 1.4, .6], col: 0x140e0a }); gb.sph(.045, 6, 5, { p: [0, .56, .12], s: [1.3, .7, .6], col: 0x140e0a }); gb.cone(.04, .14, 4, { p: [.11, .4, .02], r: [0, 0, -1.2], col: dk }); put(body, gb); }
  B.head = bone(body, 0, 1.02, 0);
  { const gb = new GB(); for (const [x, y, z, r] of [[0, .22, 0, .3], [.2, .12, .05, .2], [-.2, .14, -.04, .21], [0, .1, .2, .18], [.05, .42, -.05, .2]]) gb.sph(r, 7, 6, { p: [x, y, z], col: [leaf, lf2] }); put(B.head, gb); }
  for (const [nm, sx] of [['wL', 1], ['wR', -1]]) { B[nm] = bone(body, sx * .08, .8, 0); const gb = new GB(); gb.cyl(.03, .045, .5, 5, { p: [sx * .24, .1, 0], r: [0, 0, -sx * 1.15], col: bark }); gb.sph(.13, 6, 5, { p: [sx * .5, .22, 0], col: [leaf, lf2] }); gb.cone(.03, .16, 4, { p: [sx * .52, .08, .05], r: [.4, 0, -sx * 1.9], col: dk }); put(B[nm], gb); }
  for (const [nm, sx] of [['FL', 1], ['FR', -1]]) { B[nm] = bone(body, sx * .08, .02, 0); const gb = new GB(); gb.cyl(.05, .03, .5, 5, { p: [sx * .03, -.25, .02], col: dk }); gb.cone(.04, .2, 4, { p: [sx * .06, -.47, .1], r: [1.5, 0, 0], col: dk }); put(B[nm], gb); }
  root.scale.setScalar(s);
  return { kind: 'bird', root, body, B, mat, d: {}, baseY: .5, height: 1.75 * s, pose: { cyc: 0, t: Math.random() * 9 }, radius: .32 * s };
}
// a stinger: a wasp the size of a goose. It hovers, so it borrows the bird frame with the wings always going
function buildWasp(o) {
  const mat = charMat(), root = new THREE.Group(), body = new THREE.Group(); root.add(body); const B = {}, s = o.s ?? 1, ye = 0xf2c230, bk = 0x2a2018;
  const put = (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; }, bone = (p, x, y, z) => { const b = new THREE.Group(); b.position.set(x, y, z); p.add(b); return b; };
  body.position.y = 1.0;
  { const gb = new GB(); gb.sph(1, 9, 7, { s: [.1, .1, .13], col: [bk, ye] });
    gb.sph(1, 12, 9, { p: [0, -.04, -.27], s: [.115, .115, .2], col: (v, c) => { c.set(Math.sin(v.z * 9 + .6) > 0 ? ye : bk); } });
    gb.cone(.035, .16, 5, { p: [0, -.07, -.5], r: [-Math.PI / 2 - .3, 0, 0], col: bk }); put(body, gb); }
  B.head = bone(body, 0, .02, .14);
  { const gb = new GB(); gb.sph(.08, 8, 7, { p: [0, 0, .04], col: ye }); for (const sx of [-1, 1]) { gb.sph(.045, 6, 5, { p: [sx * .05, .02, .08], s: [.8, 1.2, 1], col: 0x120c0a }); gb.cyl(.008, .008, .14, 4, { p: [sx * .03, .1, .08], r: [.5, 0, -sx * .3], col: bk }); } put(B.head, gb); }
  for (const [nm, sx] of [['wL', 1], ['wR', -1]]) { B[nm] = bone(body, sx * .06, .09, -.02); const gb = new GB(); gb.sph(1, 7, 5, { p: [sx * .2, 0, -.06], s: [.22, .012, .09], col: 0xdff2ff }); put(B[nm], gb); }
  for (const [nm, sx] of [['FL', 1], ['FR', -1]]) { B[nm] = bone(body, sx * .05, -.08, .04); const gb = new GB(); gb.cyl(.008, .008, .16, 4, { p: [0, -.08, 0], col: bk }); put(B[nm], gb); }
  root.scale.setScalar(s);
  return { kind: 'bird', root, body, B, mat, d: {}, baseY: 1.0, height: 1.3 * s, pose: { cyc: 0, t: Math.random() * 9 }, radius: .28 * s, buzz: true };
}
function buildBird(type, o) {
  const mat = charMat(), root = new THREE.Group(), body = new THREE.Group(); root.add(body); const B = {}, crow = type === 'crow', col = crow ? 0x24242c : (o.col ?? 0xf6f2e6), s = crow ? .9 : 1;
  const put = (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; }, bone = (p, x, y, z) => { const b = new THREE.Group(); b.position.set(x, y, z); p.add(b); return b; };
  body.position.y = .2;
  { const gb = new GB(); gb.sph(1, 10, 8, { s: [.12, .13, .17], col: [shade(col, .8), col] }); gb.cone(.09, .2, 5, { p: [0, .06, -.17], r: [-1.1, 0, 0], s: [1, 1, .4], col: shade(col, .75) }); put(body, gb); }
  B.head = bone(body, 0, .12, .11);
  { const gb = new GB(); gb.sph(.075, 8, 7, { p: [0, .06, .02], col }); gb.cone(.03, .08, 4, { p: [0, .05, .11], r: [Math.PI / 2, 0, 0], col: crow ? 0x3a3a40 : 0xf0a020 });
    for (const sx of [-1, 1]) gb.sph(.016, 5, 4, { p: [sx * .055, .08, .06], col: 0x100c0a });
    if (!crow) { for (let i = 0; i < 3; i++) gb.sph(.024, 5, 4, { p: [0, .14 - i * .012, .04 - i * .03], col: 0xe03030 }); gb.sph(.02, 5, 4, { p: [0, 0, .07], s: [1, 1.5, 1], col: 0xe03030 }); } put(B.head, gb); }
  for (const [nm, sx] of [['wL', 1], ['wR', -1]]) { B[nm] = bone(body, sx * .1, .04, 0); const gb = new GB(); gb.sph(1, 6, 5, { p: [sx * (crow ? .12 : .02), 0, -.02], s: [crow ? .16 : .03, crow ? .02 : .09, .13], col: shade(col, .85) }); put(B[nm], gb); }
  for (const [nm, sx] of [['FL', 1], ['FR', -1]]) { B[nm] = bone(body, sx * .05, -.08, 0); const gb = new GB(); gb.cyl(.01, .01, .12, 4, { p: [0, -.06, 0], col: 0xe8a020 }); gb.box(.05, .012, .07, { p: [0, -.12, .02], col: 0xe8a020 }); put(B[nm], gb); }
  root.scale.setScalar(s);
  return { kind: 'bird', root, body, B, mat, d: { fly: crow }, baseY: .2, height: .45, pose: { cyc: 0, t: Math.random() * 9 }, radius: .16 };
}
// a shore crab: the spider's frame, wide and low, six legs, two claws held up, eyes on stalks
function buildCrab(o) {
  const mat = charMat(), root = new THREE.Group(), body = new THREE.Group(); root.add(body); const B = { legs: [] }, s = o.s ?? 1, col = o.col ?? 0xd8582a;
  const put = (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; };
  body.position.y = .22;
  { const gb = new GB(); gb.sph(1, 12, 8, { p: [0, .04, 0], s: [.34, .14, .26], col: [shade(col, .7), col] }); gb.sph(1, 8, 6, { p: [0, -.04, .02], s: [.28, .08, .2], col: 0xf0d0a0 });
    for (const sx of [-1, 1]) { gb.cyl(.018, .018, .12, 4, { p: [sx * .07, .16, .2], col: shade(col, .8) }); gb.sph(.035, 6, 5, { p: [sx * .07, .23, .2], col: 0x141018 });
      gb.cyl(.04, .05, .22, 5, { p: [sx * .3, .06, .22], r: [0, 0, sx * -.9], col }); gb.sph(1, 8, 6, { p: [sx * .42, .14, .34], s: [.1, .07, .13], col: [shade(col, .8), shade(col, 1.15)] }); gb.cone(.05, .12, 4, { p: [sx * .44, .14, .47], r: [Math.PI / 2, 0, 0], col: shade(col, .6) }); }
    put(body, gb); }
  for (let i = 0; i < 6; i++) { const sx = i < 3 ? 1 : -1, j = i % 3, b = new THREE.Group(); b.position.set(sx * .22, 0, .08 - j * .12); b.rotation.y = sx * (-.3 + j * .35); body.add(b);
    const gb = new GB(); gb.cyl(.025, .02, .26, 5, { p: [sx * .14, .06, 0], r: [0, 0, sx * -1.15], col }); gb.cyl(.02, .01, .28, 5, { p: [sx * .3, -.08, 0], r: [0, 0, sx * .45], col: shade(col, .75) }); put(b, gb); B.legs.push(b); b.userData.ry = b.rotation.y; }
  root.scale.setScalar(s);
  return { kind: 'spider', root, body, B, mat, d: {}, baseY: .22, height: .4 * s, pose: { cyc: 0, t: 0 }, radius: .45 * s };
}
function buildSpider(o) {
  const mat = charMat(), root = new THREE.Group(), body = new THREE.Group(); root.add(body); const B = { legs: [] }, s = o.s ?? 1, col = o.col ?? 0x3a2a3a;
  const put = (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; };
  body.position.y = .32;
  { const gb = new GB(); gb.sph(1, 10, 8, { p: [0, .05, -.3], s: [.3, .26, .36], col: [shade(col, .7), col] }); gb.sph(1, 9, 7, { p: [0, 0, .12], s: [.2, .17, .2], col: shade(col, 1.2) });
    for (const sx of [-1, 1]) { for (let i = 0; i < 3; i++) gb.sph(.03 - i * .006, 5, 4, { p: [sx * (.05 + i * .045), .09 + i * .02, .27 - i * .05], col: 0xff4040 }); gb.cone(.025, .12, 4, { p: [sx * .06, -.08, .3], r: [Math.PI, 0, 0], col: 0xf0e0c0 }); }
    for (let i = 0; i < 5; i++) gb.sph(.05, 5, 4, { p: [(i - 2) * .09, .26, -.3 + Math.abs(i - 2) * -.04], col: 0xd9a441 }); put(body, gb); }
  for (let i = 0; i < 8; i++) { const sx = i < 4 ? 1 : -1, j = i % 4, b = new THREE.Group(); b.position.set(sx * .15, 0, .2 - j * .12); b.rotation.y = sx * (-.7 + j * .47); body.add(b);
    const gb = new GB(); gb.cyl(.03, .025, .5, 5, { p: [sx * .22, .12, 0], r: [0, 0, sx * -1.05], col }); gb.cyl(.025, .012, .62, 5, { p: [sx * .55, -.08, 0], r: [0, 0, sx * .5], col: shade(col, .75) }); put(b, gb); B.legs.push(b); b.userData.ry = b.rotation.y; }
  root.scale.setScalar(s);
  return { kind: 'spider', root, body, B, mat, d: {}, baseY: .32, height: .7 * s, pose: { cyc: 0, t: 0 }, radius: .5 * s };
}
// st: { speed, dead (0..1), act:{name,u}, graze, hurt, air }
export function animateBeast(m, dt, st) {
  if (m.anim) return m.anim(m, dt, st);
  const B = m.B, p = m.pose, sp = st.speed || 0; p.t += dt; p.cyc += dt * (sp > .1 ? 5 + sp * 1.6 : 0); const c = p.cyc, k = 1 - Math.exp(-14 * dt), dead = clamp(st.dead || 0, 0, 1), e = dead * dead * (3 - 2 * dead);
  const to = (o, ax, v) => { o.rotation[ax] += (v - o.rotation[ax]) * k; };
  if (m.kind === 'quad') {
    const A = sp > .1 ? clamp(.35 + sp * .09, 0, .95) : 0, gal = sp > 5 ? 1 : 0, s1 = Math.sin(c), s2 = Math.sin(c + (gal ? .5 : Math.PI));
    to(B.FL, 'x', dead ? -.3 : -s1 * A); to(B.BR, 'x', dead ? .3 : -(gal ? s2 : s1) * A); to(B.FR, 'x', dead ? -.3 : -(gal ? s1 : s2) * A); to(B.BL, 'x', dead ? .3 : -s2 * A);
    let by = m.baseY + (m.d.hop ? Math.abs(Math.sin(c * .5)) * .12 * (A > 0 ? 1 : 0) : Math.abs(Math.sin(c)) * A * .04), nx = -.75 + Math.sin(p.t * 1.3) * .03, hx = .75, bz = 0;
    if (st.graze) { nx = .45; hx = .2; }
    if (st.act) { const u = st.act.u, l = strike(u, st.act.h) * (st.act.k || 1); nx = -.75 + l * .6; hx = .75 - l * .5; bz = l * .25; }
    if (st.hurt > 0) nx -= st.hurt * .3;
    if (!dead && !st.act) { nx += Math.sin(c * 2) * A * .07; if (!A && !st.graze) to(B.head, 'y', Math.sin(p.t * .7 + (p.w0 ?? (p.w0 = Math.random() * 6))) > .55 ? Math.sin(p.t * .31) * .7 : 0); else to(B.head, 'y', 0); }
    to(B.neck, 'x', nx); to(B.head, 'x', hx); if (!dead) to(m.body, 'x', gal ? Math.sin(c) * .07 : 0); to(B.tail, 'y', dead ? 0 : Math.sin(p.t * (sp > .1 ? 9 : 3)) * .35);
    m.body.position.y += ((dead ? m.d.g * 1.0 : by) - m.body.position.y) * k; m.body.position.z += (bz - m.body.position.z) * k; to(m.body, 'z', e * 1.45);
  } else if (m.spirit) { m.body.position.y = (dead ? .2 : m.baseY + Math.sin(p.t * 3) * .12); m.body.rotation.y += dt * 1.5; m.body.scale.setScalar(dead ? Math.max(.01, 1 - e) : 1);
  } else if (m.kind === 'bird') {
    const fly = st.air || (m.buzz && !dead), A = sp > .1 ? .7 : 0; to(B.FL, 'x', fly ? .9 : Math.sin(c) * A); to(B.FR, 'x', fly ? .9 : -Math.sin(c) * A);
    const fl = fly ? Math.sin(p.t * (m.buzz ? 58 : 16)) * (m.buzz ? .65 : 1.0) : st.hurt > 0 ? Math.sin(p.t * 30) * .8 : 0; B.wL.rotation.z = fl + (fly ? 0 : 0); B.wR.rotation.z = -fl;
    to(B.head, 'x', st.graze ? .9 + Math.sin(p.t * 9) * .25 : Math.sin(c * 2) * .12 * (A ? 1 : 0)); m.body.position.y += ((dead ? .08 : m.baseY + (m.buzz ? Math.sin(p.t * 4.3) * .09 : 0)) - m.body.position.y) * k; to(m.body, 'z', e * 1.5);
  } else {
    const A = sp > .1 ? .32 : .02; B.legs.forEach((b, i) => { const ph = c * 1.4 + (i % 2 ? 0 : Math.PI) + (i < 4 ? 0 : Math.PI); b.rotation.y += (b.userData.ry + Math.sin(ph) * A - b.rotation.y) * k; b.rotation.z += ((dead ? (i < 4 ? -.9 : .9) : Math.max(0, Math.cos(ph)) * A * (i < 4 ? .6 : -.6)) - b.rotation.z) * k; });
    let bz = 0; if (st.act) bz = strike(st.act.u, st.act.h) * .35 * (st.act.k || 1);
    m.body.position.y += ((dead ? .16 : m.baseY + Math.sin(p.t * 3) * .015) - m.body.position.y) * k; m.body.position.z += (bz - m.body.position.z) * k; to(m.body, 'x', e * 3.0);
  }
}
