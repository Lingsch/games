// Wayfarer: creatures of the Far Lands. Every zone has two beasts of its own and a master, all built here in code.
// Six frames (strider, wyrm, floater, hulk, crawler, walker), each with its own way of moving; a zone picks a frame
// and dresses it: colours, crests, horns, spikes, stripes, moss, crowns. farland.js and fardeep.js ask X.farPool,
// X.farDeepPool and X.farMaster for what lives in a land. The old pools stay as the third kind in each land.
import * as THREE from './three.js';
import { GB, shade, mix } from './geo.js';
import { charMat } from './toon.js';
import { clamp, TAU, X, strike } from './core.js';
import { BEAST_MAKERS } from './creatures.js';
import { dressFar } from './beastart.js';
import { MOBS } from './data.js';

const DARK = 0x16100e, PI = Math.PI;
const frame = lit => { const mat = charMat(lit ? { lit: 1, rim: 1 } : undefined), root = new THREE.Group(), body = new THREE.Group(); root.add(body); return { mat, root, body, put: (b, gb) => { const m = gb.mesh(mat, true); b.add(m); return m; } }; };
const bone = (p, x, y, z) => { const b = new THREE.Group(); b.position.set(x, y, z); p.add(b); return b; };
const eyes = (gb, x, y, z, r, col = DARK) => { for (const s of [-1, 1]) { gb.sph(r, 7, 6, { p: [s * x, y, z], s: [.7, 1.1, 1], col }); gb.sph(r * .32, 5, 4, { p: [s * x * 1.08, y + r * .4, z + r * .55], col: 0xffffff }); } };
const crown = (gb, y, r, col, n = 6) => { gb.torus(r, r * .16, 5, 12, { p: [0, y, 0], r: [PI / 2, 0, 0], col }); for (let i = 0; i < n; i++) { const a = i / n * TAU; gb.cone(r * .2, r * .7, 4, { p: [Math.sin(a) * r, y + r * .38, Math.cos(a) * r], col: shade(col, 1.15) }); } };
const stripe = (a, b, f = 12) => (v, c) => { c.set(Math.sin(v.z * f) > 0 ? a : b); };
const done = (kind, f, B, o, baseY, height, radius, anim) => { const s = o.s ?? 1; f.root.scale.setScalar(s); return { kind: 'far', plan: kind, root: f.root, body: f.body, B, mat: f.mat, d: {}, baseY, height: height * s, radius: Math.min(1.15, radius * s), pose: { cyc: 0, t: Math.random() * 6 }, anim }; };
// what every frame needs each tick
const tick = (m, dt, st) => { const p = m.pose, sp = st.speed || 0; p.t += dt; p.cyc += dt * (sp > .1 ? 4 + sp * 1.3 : 0); const d = clamp(st.dead || 0, 0, 1);
  return { p, sp, c: p.cyc, k: 1 - Math.exp(-14 * dt), e: d * d * (3 - 2 * d), A: sp > .1 ? clamp(.3 + sp * .08, 0, .9) : 0, hit: st.act ? strike(st.act.u, st.act.h) * (st.act.k || 1) : 0, hurt: st.hurt > 0 ? st.hurt : 0 }; };
const rot = (o, ax, v, k) => { o.rotation[ax] += (v - o.rotation[ax]) * k; };
const pos = (o, ax, v, k) => { o.position[ax] += (v - o.position[ax]) * k; };

// ---------- strider: two long legs, a level body, a neck out front and a tail behind ----------
function strider(o) {
  const f = frame(), { body, put } = f, col = o.col, bel = o.bel ?? shade(col, 1.35), dk = shade(col, .62), leg = o.leg ?? .7, g = o.g ?? .27, B = {}, baseY = leg + g * .3;
  body.position.y = baseY;
  { const gb = new GB(); gb.sph(1, 12, 9, { s: [g, g * .95, g * 1.85], col: o.stripe ? stripe(col, o.stripe, 14) : [bel, col] });
    if (o.crest) for (let i = 0; i < 5; i++) gb.cone(g * .2, g * (.9 - i * .1), 4, { p: [0, g * 1.05, g * (1.1 - i * .55)], r: [-.45, 0, 0], col: o.crest });
    if (o.plate) for (let i = 0; i < 4; i++) gb.sph(1, 7, 5, { p: [0, g * .55, g * (1 - i * .65)], s: [g * .8, g * .5, g * .42], col: o.plate });
    if (o.wing) for (const s of [-1, 1]) gb.sph(1, 8, 6, { p: [s * g * .95, g * .2, -g * .1], s: [g * .16, g * .6, g * 1.3], col: o.wing });
    put(body, gb); }
  B.tail = bone(body, 0, g * .1, -g * 1.5);
  { const gb = new GB(); if (o.tail === 'fan') for (let i = -2; i <= 2; i++) gb.sph(1, 6, 5, { p: [i * g * .28, g * (.5 - Math.abs(i) * .1), -g * .6], s: [g * .14, g * .75, g * .3], r: [-.6, 0, -i * .25], col: i % 2 ? o.crest || dk : col });
    else { gb.cone(g * .62, g * 3.2, 7, { p: [0, 0, -g * 1.5], r: [-PI / 2, 0, 0], col: [dk, col] }); if (o.club) gb.sph(g * .42, 7, 6, { p: [0, 0, -g * 3.1], col: o.club }); }
    put(B.tail, gb); }
  const nl = o.neck ?? g * 1.9; B.neck = bone(body, 0, g * .45, g * 1.45); B.neck.rotation.x = .55;
  { const gb = new GB(); gb.cyl(g * .34, g * .5, nl, 7, { p: [0, nl / 2 - g * .1, 0], col: [bel, col] }); put(B.neck, gb); }
  B.head = bone(B.neck, 0, nl, 0); B.head.rotation.x = -.55; const h = o.hd ?? g * .62;
  { const gb = new GB(); gb.sph(1, 10, 8, { s: [h * .9, h * .85, h * 1.1], col: [mix(col, bel, .5), col] });
    if (o.beak) gb.cone(h * .5, h * (o.beak > 1 ? 3 : 1.7), 5, { p: [0, -h * .15, h * (o.beak > 1 ? 2.1 : 1.6)], r: [PI / 2, 0, 0], s: [1, 1, .7], col: o.beakCol ?? 0xe8b040 });
    else { gb.sph(1, 8, 6, { p: [0, -h * .2, h * 1.05], s: [h * .62, h * .5, h * .95], col: [bel, col] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) gb.cone(h * .09, h * .3, 4, { p: [s * h * .4, -h * .62, h * (.7 + i * .42)], r: [PI, 0, 0], col: 0xfff6dc }); }
    eyes(gb, h * .72, h * .25, h * .45, h * .22, o.eye ?? DARK);
    if (o.horn) for (const s of [-1, 1]) gb.cone(h * .2, h * 1.5, 5, { p: [s * h * .5, h * 1.2, -h * .3], r: [-.5, 0, -s * .3], col: o.horn });
    if (o.comb) for (let i = 0; i < 3; i++) gb.sph(h * .3, 6, 5, { p: [0, h * (1 - i * .08), h * (.35 - i * .4)], s: [.4, 1, 1], col: o.comb });
    if (o.crown) crown(gb, h * .85, h * .7, o.crown);
    put(B.head, gb); }
  B.legs = [-1, 1].map(s => { const b = bone(body, s * g * .72, -g * .3, 0), gb = new GB();
    gb.cyl(g * .2, g * .36, leg * .5, 6, { p: [0, -leg * .225, leg * .075], r: [-.32, 0, 0], col: [dk, col] }); gb.cyl(g * .11, g * .17, leg * .55, 5, { p: [0, -leg * .7, leg * .05], r: [.38, 0, 0], col: o.legCol ?? dk });
    gb.box(g * .5, leg * .07, g * 1.1, { p: [0, -leg * .965, leg * .06], col: o.legCol ?? dk }); for (let i = -1; i <= 1; i++) gb.cone(g * .09, g * .4, 4, { p: [i * g * .18, -leg * .965, leg * .06 + g * .7], r: [PI / 2, 0, 0], col: 0xf0e6d0 }); put(b, gb); return b; });
  return done('strider', f, B, o, baseY, leg + g * 2.6, g * 1.7, (m, dt, st) => { const { p, c, k, e, A, hit, hurt } = tick(m, dt, st), s1 = Math.sin(c);
    rot(B.legs[0], 'x', e ? .7 : -s1 * A * 1.1, k); rot(B.legs[1], 'x', e ? -.5 : s1 * A * 1.1, k); rot(B.tail, 'y', Math.sin(p.t * 1.7 + c) * (.18 + A * .25), k); rot(B.tail, 'x', A * .15 - hit * .3, k);
    rot(B.neck, 'x', .55 + hit * .85 - hurt * .4 + Math.sin(c * 2) * A * .08 + (A ? .15 : Math.sin(p.t * .9) * .05), k); rot(B.head, 'x', -.55 - hit * .3, k); rot(B.head, 'y', A || hit ? 0 : Math.sin(p.t * .6) * .35, k);
    pos(body, 'y', baseY * (1 - e) + g * e + Math.abs(s1) * A * .06, k); pos(body, 'z', hit * .3, k); rot(body, 'z', e * 1.45, k); rot(body, 'x', A * .12, k); });
}

// ---------- wyrm: a chain of segments that slides along the ground with its head up ----------
function wyrm(o) {
  const f = frame(o.lit), { body, put } = f, col = o.col, bel = o.bel ?? shade(col, 1.4), dk = shade(col, .6), r = o.r ?? .24, N = o.n ?? 10, B = { segs: [] };
  body.position.y = 0;
  for (let i = 0; i < N; i++) { const ri = r * (1 - i / N * .72), b = bone(body, 0, ri, -i * r * 1.25), gb = new GB(); b.userData.r = ri;
    gb.sph(1, 9, 7, { s: [ri, ri * .95, ri * 1.2], col: o.stripe && i % 2 ? [bel, o.stripe] : [bel, col] });
    if (o.spike && i < N - 1) gb.cone(ri * .28, ri * (o.spike > 1 ? 1.5 : .9), 4, { p: [0, ri * 1.05, 0], r: [-.3, 0, 0], col: o.spikeCol ?? dk });
    if (o.fin && i % 2 === 0) for (const s of [-1, 1]) gb.sph(1, 6, 5, { p: [s * ri * 1.05, 0, 0], s: [ri * .7, ri * .08, ri * .6], col: o.fin });
    if (o.rib) gb.torus(ri * .98, ri * .1, 4, 10, { r: [0, 0, 0], col: o.rib });
    put(b, gb); B.segs.push(b); }
  B.head = bone(body, 0, r, r * 1.1); const h = r * 1.15;
  { const gb = new GB(); gb.sph(1, 10, 8, { s: [h, h * .85, h * 1.25], col: [bel, col] }); gb.sph(1, 8, 6, { p: [0, -h * .1, h * 1.2], s: [h * .72, h * .5, h * .9], col: [bel, col] });
    gb.sph(1, 8, 5, { p: [0, -h * .55, h * .9], s: [h * .6, h * .2, h * 1.0], col: o.mouth ?? 0x7a2030 }); for (const s of [-1, 1]) gb.cone(h * .1, h * .5, 4, { p: [s * h * .35, -h * .5, h * 1.75], r: [PI, 0, 0], col: 0xfff6dc });
    if (!o.blind) eyes(gb, h * .7, h * .35, h * .7, h * .2, o.eye ?? DARK);
    if (o.horn) for (const s of [-1, 1]) gb.cone(h * .2, h * 1.3, 5, { p: [s * h * .55, h * .85, -h * .3], r: [-.7, 0, -s * .4], col: o.horn });
    if (o.frill) for (let i = -2; i <= 2; i++) gb.sph(1, 6, 5, { p: [i * h * .42, h * .3, -h * .7], s: [h * .2, h * (1 - Math.abs(i) * .15), h * .1], r: [0, 0, -i * .35], col: o.frill });
    if (o.whisker) for (const s of [-1, 1]) gb.cyl(h * .03, h * .05, h * 1.4, 4, { p: [s * h * 1.1, -h * .1, h * 1.3], r: [0, 0, s * 1.2], col: o.whisker });
    if (o.crown) crown(gb, h * .85, h * .75, o.crown);
    put(B.head, gb); }
  return done('wyrm', f, B, o, 0, r * 3.6, r * 2.4, (m, dt, st) => { const { p, c, k, e, A, hit } = tick(m, dt, st), ph = c + p.t * 1.6, amp = r * (.55 + A * 1.3), up = 1 - e;
    B.segs.forEach((b, i) => { const lift = Math.max(0, 3 - i) * r * .55 * up * (1 + hit * .5); b.position.x = Math.sin(ph - i * .75) * amp * (.25 + i / N); pos(b, 'y', b.userData.r * (e ? .7 : 1) + lift, k); });
    B.head.position.x = Math.sin(ph + .75) * amp * .2; pos(B.head, 'y', r * (e ? .6 : 1) + 3.4 * r * .55 * up * (1 + hit * .5), k); pos(B.head, 'z', r * 1.1 + hit * r * 2.4, k);
    rot(B.head, 'x', hit * .6 - (st.hurt > 0 ? st.hurt * .5 : 0) + Math.sin(p.t * 1.1) * .06, k); rot(B.head, 'z', e * 1.2, k); rot(B.head, 'y', Math.sin(ph + .75) * .25, k); });
}

// ---------- floater: a bell that hangs in the air and trails arms under it ----------
function floater(o) {
  const f = frame(o.lit), { body, put } = f, col = o.col, top = o.top ?? shade(col, 1.3), r = o.r ?? .36, baseY = o.y ?? 1.25, B = { arms: [] }, n = o.arms ?? 6;
  body.position.y = baseY; B.bell = bone(body, 0, 0, 0);
  { const gb = new GB(); gb.sph(1, 12, 9, { s: [r, r * (o.tall ?? .78), r], col: o.stripe ? (v, c) => { c.set(Math.sin(Math.atan2(v.x, v.z) * 5) > 0 ? col : o.stripe); } : [col, top] });
    if (o.skirt) gb.torus(r * .88, r * .14, 5, 12, { p: [0, -r * .35, 0], r: [PI / 2, 0, 0], col: o.skirt });
    if (o.eyeball) { gb.sph(r * .5, 9, 7, { p: [0, 0, r * .68], col: 0xf4f0e8 }); gb.sph(r * .3, 8, 6, { p: [0, 0, r * 1.0], col: o.eyeball }); gb.sph(r * .14, 6, 5, { p: [0, 0, r * 1.22], col: DARK }); }
    else if (!o.blind) eyes(gb, r * .42, r * .05, r * .82, r * .14, o.eye ?? DARK);
    if (o.core) gb.sph(r * .4, 7, 6, { p: [0, -r * .25, 0], col: o.core });
    if (o.wing) for (const s of [-1, 1]) gb.sph(1, 8, 6, { p: [s * r * 1.35, 0, -r * .1], s: [r * .9, r * .08, r * .75], col: o.wing });
    if (o.spike) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; gb.cone(r * .14, r * .6, 4, { p: [Math.sin(a) * r * .7, r * .55, Math.cos(a) * r * .7], r: [Math.cos(a) * .7, 0, -Math.sin(a) * .7], col: o.spike }); }
    if (o.crown) crown(gb, r * .78, r * .5, o.crown);
    if (o.halo) gb.torus(r * 1.25, r * .06, 5, 16, { p: [0, r * .95, 0], r: [PI / 2, 0, 0], col: o.halo });
    put(B.bell, gb); }
  const al = o.armLen ?? r * 1.5; for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, b = bone(body, Math.sin(a) * r * .6, -r * .42, Math.cos(a) * r * .6), gb = new GB(); b.userData.a = a;
    gb.cyl(r * .1, r * .07, al * .55, 5, { p: [0, -al * .27, 0], col: o.armCol ?? shade(col, .8) }); gb.cyl(r * .07, r * .02, al * .5, 4, { p: [0, -al * .77, 0], col: o.tip ?? top }); put(b, gb); B.arms.push(b); }
  return done('floater', f, B, o, baseY, baseY + r, r * 1.1, (m, dt, st) => { const { p, k, e, A, hit, hurt } = tick(m, dt, st);
    pos(body, 'y', e ? r * .55 : baseY + Math.sin(p.t * 2) * .09 - hit * .25, k); pos(body, 'z', hit * .45, k); rot(body, 'x', hit * .55 + A * .22 - hurt * .4, k); rot(body, 'z', e * .9, k);
    const pulse = 1 + Math.sin(p.t * 3.2) * .05 * (1 - e); B.bell.scale.set(pulse, 2 - pulse, pulse);
    B.arms.forEach((b, i) => { const a = b.userData.a, sw = Math.sin(p.t * 2.4 + i * 1.3) * .22, out = e ? 1.35 : .12 + hit * .9; rot(b, 'x', sw + A * .7 - Math.cos(a) * out, k); rot(b, 'z', Math.sin(a) * out + Math.cos(p.t * 1.9 + i) * .15, k); }); });
}

// ---------- hulk: upright, wide, long arms, small head; the arms come up and then down ----------
function hulk(o) {
  const f = frame(), { body, put } = f, col = o.col, bel = o.bel ?? shade(col, 1.25), dk = shade(col, .62), B = {}, baseY = .58;
  body.position.y = baseY;
  { const gb = new GB(); gb.sph(1, 12, 9, { p: [0, .48, 0], s: [.5, .56, .37], col: o.stripe ? stripe(col, o.stripe, 14) : [bel, col] }); gb.sph(1, 10, 7, { p: [0, .86, -.04], s: [.6, .3, .36], col });
    gb.sph(1, 9, 7, { p: [0, .1, 0], s: [.4, .26, .3], col: o.kilt ?? dk });
    if (o.spike) for (let i = 0; i < 5; i++) gb.cone(.09, .34 * (o.spike > 1 ? 1.6 : 1), 4, { p: [(i % 2 ? .12 : -.12) * (i ? 1 : 0), 1.02 - i * .16, -.3 - (i === 2 ? .05 : 0)], r: [-.9, 0, 0], col: o.spikeCol ?? 0xdfe8f0 });
    if (o.moss) for (let i = 0; i < 6; i++) gb.sph(.15, 6, 5, { p: [Math.sin(i * 2.2) * .45, .95 + Math.cos(i * 1.7) * .1, -.1 + Math.cos(i * 2.9) * .2], s: [1, .6, 1], col: i % 2 ? o.moss : shade(o.moss, .8) });
    if (o.belt) gb.torus(.42, .06, 5, 12, { p: [0, .22, 0], r: [PI / 2, 0, 0], col: o.belt });
    if (o.crack) for (let i = 0; i < 4; i++) gb.box(.03, .3, .02, { p: [-.2 + i * .14, .45 + (i % 2) * .15, .36], r: [0, 0, .5 - i * .3], col: o.crack });
    put(body, gb); }
  B.head = bone(body, 0, .98, .16);
  { const gb = new GB(), fc = o.face ?? col; gb.sph(1, 10, 8, { s: [.21, .2, .21], col: [bel, fc] }); gb.sph(1, 8, 6, { p: [0, -.1, .1], s: [.2, .12, .17], col: shade(fc, .85) }); gb.box(.3, .05, .1, { p: [0, .09, .15], col: dk });
    eyes(gb, .1, .02, .17, .045, o.eye ?? DARK); if (o.tusk) for (const s of [-1, 1]) gb.cone(.035, .16, 4, { p: [s * .11, -.08, .22], col: 0xfff6dc });
    if (o.horn) for (const s of [-1, 1]) gb.cone(.07, .42, 5, { p: [s * .22, .2, -.02], r: [0, 0, -s * .95], col: o.horn });
    if (o.antler) for (const s of [-1, 1]) { gb.cyl(.02, .035, .6, 5, { p: [s * .2, .42, -.05], r: [-.2, 0, -s * .5], col: o.antler }); gb.cyl(.015, .025, .32, 4, { p: [s * .42, .62, -.08], r: [0, 0, -s * 1.2], col: o.antler }); gb.cyl(.015, .025, .3, 4, { p: [s * .26, .74, .02], r: [.5, 0, s * .2], col: o.antler }); }
    if (o.hat) { gb.cyl(.3, .32, .03, 10, { p: [0, .17, 0], col: o.hat }); gb.cone(.2, .3, 8, { p: [0, .32, 0], col: shade(o.hat, .9) }); }
    if (o.crown) crown(gb, .2, .19, o.crown);
    put(B.head, gb); }
  B.arms = [-1, 1].map(s => { const b = bone(body, s * .6, .84, 0), gb = new GB(); b.rotation.z = s * .14;
    gb.sph(.2, 8, 6, { col }); gb.cyl(.15, .12, .56, 7, { p: [0, -.3, 0], col: [dk, col] }); gb.cyl(.19, .14, .52, 7, { p: [0, -.8, .05], r: [.1, 0, 0], col: [o.fist ?? dk, col] }); gb.sph(.21, 8, 6, { p: [0, -1.12, .09], col: o.fist ?? dk });
    if (o.club && s > 0) { gb.cyl(.08, .05, .9, 6, { p: [0, -1.12, .5], r: [PI / 2, 0, 0], col: o.club }); gb.sph(.16, 7, 5, { p: [0, -1.12, .95], col: shade(o.club, .8) }); } put(b, gb); return b; });
  B.legs = [-1, 1].map(s => { const b = bone(body, s * .23, .02, 0), gb = new GB(); gb.cyl(.19, .16, .52, 7, { p: [0, -.26, 0], col: [dk, col] }); gb.box(.3, .1, .42, { p: [0, -.53, .06], col: dk }); put(b, gb); return b; });
  return done('hulk', f, B, o, baseY, 1.95, .62, (m, dt, st) => { const { p, c, k, e, A, hit, hurt } = tick(m, dt, st), s1 = Math.sin(c), br = Math.sin(p.t * 1.4) * .04;
    rot(B.legs[0], 'x', e ? 0 : -s1 * A * .8, k); rot(B.legs[1], 'x', e ? 0 : s1 * A * .8, k);
    rot(B.arms[0], 'x', e ? -.4 : s1 * A * .6 - hit * 2.5 + br, k); rot(B.arms[1], 'x', e ? -.6 : -s1 * A * .6 - hit * 2.7 - br, k);
    rot(B.head, 'x', hit * .3 - hurt * .5 + br, k); rot(B.head, 'y', A || hit ? 0 : Math.sin(p.t * .5) * .3, k);
    rot(body, 'x', e * 1.5 + hit * .28 + A * .1 - hurt * .15, k); rot(body, 'z', Math.cos(c) * A * .06, k); pos(body, 'y', baseY - e * (baseY - .36) + Math.abs(s1) * A * .05, k); });
}

// ---------- crawler: a shell on six legs, with something sharp at the front ----------
function crawler(o) {
  const f = frame(), { body, put } = f, col = o.col, dk = shade(col, .6), w = o.w ?? .4, l = o.l ?? .55, hg = o.h ?? .3, baseY = .34, B = { legs: [] };
  body.position.y = baseY;
  { const gb = new GB(); gb.sph(1, 12, 8, { p: [0, .08, -.05], s: [w, hg, l], col: o.stripe ? stripe(col, o.stripe, 13) : [dk, col] }); gb.sph(1, 9, 6, { p: [0, -.05, 0], s: [w * .8, .12, l * .85], col: o.bel ?? shade(col, .45) });
    if (o.seam) gb.box(.02, .02, l * 1.7, { p: [0, .08 + hg, -.05], col: o.seam });
    if (o.spike) for (let i = 0; i < 7; i++) { const a = i * 2.4, rr = i ? .55 : 0; gb.cone(.06, .26 * (o.spike > 1 ? 1.6 : 1), 4, { p: [Math.sin(a) * w * rr, .08 + hg * (1 - rr * rr * .5), -.05 + Math.cos(a) * l * rr], r: [Math.cos(a) * rr, 0, -Math.sin(a) * rr], col: o.spikeCol ?? 0xf0e6d0 }); }
    if (o.glow) gb.sph(1, 8, 6, { p: [0, .08, -l * .85], s: [w * .6, hg * .7, l * .4], col: o.glow });
    if (o.plates) for (let i = 0; i < 4; i++) gb.torus(w * (.98 - Math.abs(i - 1.5) * .12), .035, 4, 12, { p: [0, .06, l * (.5 - i * .34) - .05], r: [0, 0, 0], s: [1, hg / w * 1.05, 1], col: o.plates });
    if (o.wing) for (const s of [-1, 1]) gb.sph(1, 7, 5, { p: [s * w * .7, .1 + hg, -.2], s: [w * .5, .02, l * .8], r: [0, s * .3, s * .3], col: o.wing });
    put(body, gb); }
  B.head = bone(body, 0, .02, l * .85);
  { const gb = new GB(), hc = o.headCol ?? dk; gb.sph(1, 9, 7, { s: [w * .52, hg * .62, .2], col: [shade(hc, .8), hc] }); eyes(gb, w * .36, .06, .13, .05, o.eye ?? DARK);
    for (const s of [-1, 1]) gb.cone(.045, o.jaw ?? .3, 4, { p: [s * w * .3, -.05, .2 + (o.jaw ?? .3) / 2], r: [PI / 2, 0, s * .35], col: o.jawCol ?? 0xf0e6d0 });
    if (o.horn) { gb.cone(.07, .5 * o.horn, 5, { p: [0, .16, .22], r: [.9, 0, 0], col: o.hornCol ?? dk }); if (o.horn > 1) for (const s of [-1, 1]) gb.cone(.05, .4, 5, { p: [s * w * .35, .14, .1], r: [.6, 0, -s * .7], col: o.hornCol ?? dk }); }
    if (o.feeler) for (const s of [-1, 1]) gb.cyl(.012, .02, .5, 4, { p: [s * w * .3, .22, .25], r: [.8, 0, -s * .4], col: o.feeler });
    if (o.crown) crown(gb, hg * .55, w * .34, o.crown);
    put(B.head, gb); }
  for (let i = 0; i < 6; i++) { const sx = i < 3 ? 1 : -1, j = i % 3, b = bone(body, sx * w * .7, -.02, l * (.55 - j * .5)), gb = new GB(); b.rotation.y = sx * (-.4 + j * .4);
    gb.cyl(.04, .032, .36, 5, { p: [sx * .16, .08, 0], r: [0, 0, sx * -1.12], col: o.legCol ?? dk }); gb.cyl(.03, .014, .46, 5, { p: [sx * .4, -.1, 0], r: [0, 0, sx * .42], col: shade(o.legCol ?? dk, .8) }); put(b, gb); B.legs.push(b); b.userData.ry = b.rotation.y; }
  return done('crawler', f, B, o, baseY, .75, .6, (m, dt, st) => { const { p, c, k, e, A, hit, hurt } = tick(m, dt, st), a = A ? .34 : .02;
    B.legs.forEach((b, i) => { const ph = c * 1.4 + (i % 2 ? 0 : PI) + (i < 3 ? 0 : PI); rot(b, 'y', b.userData.ry + Math.sin(ph) * a, k); rot(b, 'z', e ? (i < 3 ? -.9 : .9) : Math.max(0, Math.cos(ph)) * a * (i < 3 ? .6 : -.6), k); });
    rot(B.head, 'x', -hit * .5 + hurt * .3 + Math.sin(p.t * 2) * .04, k); pos(body, 'z', hit * .4, k); pos(body, 'y', e ? .42 : baseY + Math.sin(p.t * 3) * .015 + hit * .08, k); rot(body, 'z', e * 3.05, k); rot(body, 'x', -hit * .2, k); });
}

// ---------- walker: a pod on three long legs, with one lens. Somebody built these ----------
function walker(o) {
  const f = frame(), { body, put } = f, col = o.col, dk = shade(col, .6), baseY = 1.5, B = { legs: [] };
  body.position.y = baseY; B.pod = bone(body, 0, 0, 0);
  { const gb = new GB(); gb.sph(1, 12, 9, { s: [.42, .34, .42], col: [dk, col] }); gb.torus(.42, .045, 5, 14, { r: [PI / 2, 0, 0], col: o.band ?? shade(col, 1.3) });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gb.sph(.03, 5, 4, { p: [Math.sin(a) * .43, .08, Math.cos(a) * .43], col: o.rivet ?? 0xf0e0b0 }); }
    gb.cyl(.17, .2, .12, 10, { p: [0, 0, .38], r: [PI / 2, 0, 0], col: dk }); gb.sph(.14, 8, 6, { p: [0, 0, .44], col: o.lens ?? 0xff5030 }); gb.sph(.05, 6, 5, { p: [.04, .05, .55], col: 0xffffff });
    if (o.stack) { gb.cyl(.07, .09, .4, 7, { p: [-.15, .45, -.15], col: dk }); gb.sph(.1, 6, 5, { p: [-.15, .72, -.15], col: o.stack }); }
    if (o.dial) for (const s of [-1, 1]) { gb.cyl(.1, .1, .03, 10, { p: [s * .25, .12, .33], r: [PI / 2, 0, s * .6], col: 0xf4f0e0 }); }
    if (o.flag) { gb.cyl(.015, .015, .8, 4, { p: [.12, .7, -.1], col: dk }); gb.box(.02, .22, .36, { p: [.12, .95, -.3], col: o.flag }); }
    if (o.dome) gb.sph(1, 9, 6, { p: [0, .26, 0], s: [.28, .2, .28], col: o.dome });
    if (o.crown) crown(gb, .36, .26, o.crown);
    put(B.pod, gb); }
  for (let i = 0; i < 3; i++) { const a = PI + i * TAU / 3, b = bone(body, Math.sin(a) * .3, -.1, Math.cos(a) * .3), gb = new GB(); b.rotation.y = a; b.userData.ry = a;
    gb.sph(.1, 6, 5, { col: dk }); gb.cyl(.05, .07, .76, 6, { p: [0, .125, .35], r: [1.23, 0, 0], col: o.legCol ?? col }); gb.sph(.09, 6, 5, { p: [0, .25, .7], col: dk });
    gb.cyl(.06, .035, 1.68, 6, { p: [0, -.575, .85], r: [-.18, 0, 0], col: o.legCol ?? col }); gb.sph(1, 7, 5, { p: [0, -1.37, 1.0], s: [.14, .05, .18], col: dk }); put(b, gb); B.legs.push(b); }
  return done('walker', f, B, o, baseY, 2.0, .6, (m, dt, st) => { const { p, c, k, e, A, hit, hurt } = tick(m, dt, st);
    B.legs.forEach((b, i) => { const ph = c * .9 + i * TAU / 3; rot(b, 'y', b.userData.ry + Math.sin(ph) * A * .4, k); rot(b, 'x', e ? -1.05 : -Math.max(0, Math.cos(ph)) * A * .16, k); });
    rot(B.pod, 'y', A || hit || e ? 0 : Math.sin(p.t * .7) * .5, k); rot(B.pod, 'x', hit * .7 - hurt * .3 + e * .4, k); pos(B.pod, 'z', hit * .35, k); pos(body, 'y', e ? .36 : baseY + Math.sin(p.t * 2.2) * .03 + Math.abs(Math.sin(c * .9)) * A * .05 - hit * .2, k); rot(body, 'z', e * .25, k); });
}
const PLAN = { strider, wyrm, floater, hulk, crawler, walker };

// ---------- who lives where: [name, frame, dress] twice, then the master's [frame, dress] ----------
const Z = {
  frost: [['Rime Stalker', 'strider', { col: 0xc8dcec, bel: 0xf4f8fc, crest: 0x8fc4e8, eye: 0x2a5a9a }], ['Icefall Troll', 'hulk', { col: 0x9fc0d8, bel: 0xdcecf4, spike: 2, spikeCol: 0xe8f6ff, tusk: 1, fist: 0x6f94b4 }], ['hulk', { col: 0xdce8f4, bel: 0xffffff, spike: 2, spikeCol: 0x9fd8ff, crown: 0x9fd8ff, kilt: 0x6f94b4, eye: 0x2a5a9a }]],
  storm: [['Squall Jelly', 'floater', { col: 0x7d93a8, top: 0xc8d8e4, skirt: 0xe8f0f4, core: 0xfff29a, lit: 1 }], ['Tide Beetle', 'crawler', { col: 0x4d6478, plates: 0x8aa4b8, jaw: .36, legCol: 0x34485a }], ['wyrm', { col: 0x45607c, bel: 0xc8d8e4, fin: 0x8fb4d0, whisker: 0xfff29a, horn: 0xe8f0f4, crown: 0xfff29a }]],
  isles: [['Reef Crawler', 'crawler', { col: 0xe07860, spike: 1, spikeCol: 0xffd8c0, bel: 0xf4d8b8, legCol: 0xb85440 }], ['Drowned Eel', 'wyrm', { col: 0x2f8a8a, bel: 0xc8f0e0, fin: 0x1f6a70, r: .2 }], ['floater', { col: 0x2f6a8a, top: 0x8fd8d0, skirt: 0xe8f4f0, arms: 8, core: 0xbff8e8, crown: 0xf0d890, lit: 1 }]],
  plains: [['Grass Runner', 'strider', { col: 0xc8a25c, bel: 0xf0e0b4, beak: 1, tail: 'fan', crest: 0x8a5a2a, leg: .85 }], ['Dung Roller', 'crawler', { col: 0x5a4028, horn: 1, hornCol: 0x2e2014, seam: 0x2e2014 }], ['strider', { col: 0x8a5a2a, bel: 0xe8d0a0, horn: 0xf0e6d0, plate: 0x5a3a1c, club: 0x5a3a1c, crown: 0xd9a441 }]],
  sands: [['Sand Viper', 'wyrm', { col: 0xd8b068, bel: 0xf4e4b8, stripe: 0x9a6a30, frill: 0xc88040, r: .19 }], ['Dune Strider', 'strider', { col: 0xe0c890, bel: 0xf8f0d8, leg: .95, g: .24, crest: 0xb07840, beak: 1, beakCol: 0x6a4a2a }], ['crawler', { col: 0xd9a441, stripe: 0x2a6a7a, horn: 2, hornCol: 0x2a2018, seam: 0x2a2018, crown: 0x40c0c8, legCol: 0x2a2018 }]],
  canyon: [['Rock Raptor', 'strider', { col: 0xb0583a, bel: 0xe8c0a0, stripe: 0x7a3420, crest: 0xe8b040, g: .24 }], ['Mesa Brute', 'hulk', { col: 0xb86a48, bel: 0xd89a70, crack: 0x6a3420, fist: 0x8a4428, belt: 0x4a2a1a }], ['wyrm', { col: 0x9a4a30, bel: 0xe8c0a0, spike: 2, spikeCol: 0x4a2418, horn: 0x4a2418, n: 12, crown: 0xe8b040 }]],
  jungle: [['Vine Snake', 'wyrm', { col: 0x3f9a48, bel: 0xd8f0a0, stripe: 0x1f6a2a, r: .17, n: 12 }], ['Spore Drifter', 'floater', { col: 0xd86a9a, top: 0xf4c0d8, stripe: 0xf8e8a0, skirt: 0x6ab04a, armCol: 0x6ab04a, blind: 1 }], ['hulk', { col: 0x4a7a3a, bel: 0x8ab060, moss: 0x9ad04a, antler: 0x6a4a2a, fist: 0x3a5a2a, crown: 0xe86a8a }]],
  river: [['Mud Crawler', 'crawler', { col: 0x7a6a4a, bel: 0xc8b890, feeler: 0x4a3e2a, jaw: .22 }], ['River Eel', 'wyrm', { col: 0x5a7888, bel: 0xd8e4e0, fin: 0x3a5868, whisker: 0xd8e4e0 }], ['strider', { col: 0xf0f0ec, bel: 0xffffff, beak: 2, leg: 1.15, g: .25, neck: .8, tail: 'fan', crest: 0x5a7888, legCol: 0xe8b040, crown: 0xd9a441 }]],
  fen: [['Marsh Light', 'floater', { col: 0x9ae86a, top: 0xf0ffc0, r: .24, arms: 4, blind: 1, core: 0xffffff, lit: 1, y: 1.4 }], ['Bog Lurker', 'hulk', { col: 0x4a5a38, bel: 0x7a8a50, moss: 0x6a8a3a, kilt: 0x2e3a22, fist: 0x2e3a22, eye: 0xd8e84a }], ['crawler', { col: 0x3a4a30, spike: 2, spikeCol: 0x9ae86a, glow: 0x9ae86a, jaw: .42, crown: 0xd8e84a, plates: 0x5a6a44 }]],
  peaks: [['Crag Bird', 'strider', { col: 0x8a8f98, bel: 0xdcdfe4, beak: 1, wing: 0x5a5f68, tail: 'fan', crest: 0x5a5f68, beakCol: 0x3a3a40 }], ['Stoneback', 'hulk', { col: 0x8a8a84, bel: 0xb0b0a8, spike: 1, spikeCol: 0x9fe0e8, crack: 0x4a4a48, fist: 0x5a5a56 }], ['hulk', { col: 0x6a6a70, bel: 0x9a9aa0, spike: 2, spikeCol: 0x9fe0e8, horn: 0xdcdfe4, crack: 0x9fe0e8, crown: 0xdcdfe4 }]],
  fire: [['Ember Worm', 'wyrm', { col: 0x2a2020, bel: 0xff8a30, stripe: 0xff5a20, spike: 1, spikeCol: 0xffc040, eye: 0xffe060, mouth: 0xffa030 }], ['Cinder Beetle', 'crawler', { col: 0x2a2224, glow: 0xff7a20, seam: 0xff9a30, jawCol: 0xff9a30, eye: 0xffe060 }], ['hulk', { col: 0x2e2626, bel: 0x5a3a30, crack: 0xff8a30, horn: 0xff9a30, fist: 0xff6a20, eye: 0xffe060, spike: 1, spikeCol: 0xff9a30, crown: 0xffc040 }]],
  sky: [['Cloud Ray', 'floater', { col: 0xe8f0f8, top: 0xffffff, wing: 0xc8dcf0, arms: 3, armLen: .8, tall: .5, y: 1.7 }], ['Wind Runner', 'strider', { col: 0x6aa8e0, bel: 0xe8f4ff, crest: 0xffffff, wing: 0xe8f4ff, tail: 'fan', beak: 1, leg: .8 }], ['floater', { col: 0xb8d0f0, top: 0xffffff, halo: 0xffe890, wing: 0xe8f4ff, eyeball: 0x4a8ad8, arms: 8, lit: 1, y: 1.6 }]],
  elder: [['Root Walker', 'hulk', { col: 0x6a4a30, bel: 0x8a6a48, moss: 0x5a8a3a, crack: 0x3a2818, fist: 0x4a3420, eye: 0x9ae86a }], ['Seed Drifter', 'floater', { col: 0xe8d890, top: 0xffffe0, r: .22, arms: 5, armLen: .7, armCol: 0xffffff, tip: 0xffffff, blind: 1, y: 1.5 }], ['hulk', { col: 0x4a3a28, bel: 0x6a5a40, moss: 0x3a6a2a, antler: 0xe8dcc0, crack: 0x9ae86a, eye: 0x9ae86a, crown: 0x9ae86a }]],
  dead: [['Bone Crawler', 'crawler', { col: 0xe8e0cc, plates: 0xb8b09c, bel: 0x8a8474, legCol: 0xd8d0bc, eye: 0x9cf2ff, jaw: .34 }], ['Grave Worm', 'wyrm', { col: 0x6a6078, bel: 0xb8b0c0, rib: 0xe8e0cc, blind: 1, mouth: 0x2a2030 }], ['wyrm', { col: 0xe8e0cc, bel: 0xffffff, rib: 0x8a8474, spike: 1, spikeCol: 0xb8b09c, horn: 0xb8b09c, eye: 0x9cf2ff, mouth: 0x2a2030, n: 12, crown: 0x9cf2ff }]],
  machine: [['Tripod Counter', 'walker', { col: 0xb08a40, lens: 0xff5030, dial: 1, stack: 0x4a4a4a }], ['Scrap Crawler', 'crawler', { col: 0x6a6e74, plates: 0xb08a40, jawCol: 0xc8ccd0, eye: 0xff5030, legCol: 0x4a4e54, seam: 0xb08a40 }], ['walker', { col: 0x5a5e66, band: 0xd9a441, lens: 0x40e0ff, stack: 0xff8a30, dial: 1, dome: 0xb08a40, crown: 0xd9a441 }]],
  under: [['Cave Louse', 'crawler', { col: 0xd8d0c8, plates: 0xf0ece8, feeler: 0xf0ece8, eye: 0xd8d0c8, bel: 0xa89a90, legCol: 0xc0b4a8 }], ['Blind Worm', 'wyrm', { col: 0xe0b0a8, bel: 0xf8e0d8, blind: 1, r: .22, mouth: 0x5a1a2a }], ['floater', { col: 0x4a3a6a, top: 0x8a6ab8, eyeball: 0xe8d040, spike: 0x2a2040, arms: 7, armCol: 0x2a2040, crown: 0x9a8ad8 }]],
  shire: [['Barn Drake', 'strider', { col: 0xa8502a, bel: 0xf0d8a8, beak: 1, comb: 0xd83030, tail: 'fan', crest: 0x2a4a3a, g: .25, leg: .6 }], ['Straw Man', 'hulk', { col: 0xd8b84a, bel: 0xf0dc8a, hat: 0x5a4028, belt: 0x5a4028, kilt: 0x6a7a9a, fist: 0xc8a030, eye: 0x2a2018 }], ['hulk', { col: 0xe0b030, bel: 0xf8e080, stripe: 0xc88a20, horn: 0xf8f0d8, tusk: 1, belt: 0xd83030, fist: 0xa87a18, crown: 0xd83030 }]],
  empire: [['Old Sentinel', 'walker', { col: 0x4a8a78, band: 0x8ac0a8, lens: 0xffe060, dome: 0x6aa890, rivet: 0xc8e0d0 }], ['Fallen Statue', 'hulk', { col: 0xe4e0d8, bel: 0xf8f4ec, crack: 0x8a867e, fist: 0xc8c4bc, eye: 0x8a867e, kilt: 0xc8c4bc }], ['walker', { col: 0xc8a040, band: 0x8a2a2a, lens: 0xffffff, dome: 0x8a2a2a, flag: 0x8a2a2a, rivet: 0xfff0b0, crown: 0xfff0b0 }]],
  giant: [['Hill Lout', 'hulk', { col: 0xb89a78, bel: 0xd8c0a0, club: 0x6a4a2a, kilt: 0x5a6a3a, belt: 0x3a2a1a, tusk: 1, s: 1.35 }], ['Giant Moa', 'strider', { col: 0x6a5238, bel: 0xb8a078, beak: 1, leg: 1.1, g: .34, neck: .9, tail: 'fan', beakCol: 0x3a3028, s: 1.25 }], ['hulk', { col: 0xa88a68, bel: 0xd0b890, club: 0x4a3420, kilt: 0x8a2a2a, belt: 0xd9a441, horn: 0xf0e6d0, tusk: 1, crown: 0xd9a441 }]],
  bright: [['Sun Jelly', 'floater', { col: 0xf8c840, top: 0xfff4b0, skirt: 0xff9a40, core: 0xffffff, lit: 1, arms: 7 }], ['Pearl Scuttler', 'crawler', { col: 0xe8e4f0, stripe: 0xc8d8f0, bel: 0xf8c8d0, legCol: 0xd0a8b8, jawCol: 0xf8c8d0, feeler: 0xf8c8d0 }], ['wyrm', { col: 0x30b8c0, bel: 0xfff4b0, fin: 0xf8c840, frill: 0xf8c840, whisker: 0xfff4b0, n: 12, crown: 0xf8c840 }]],
  market: [['Toll Engine', 'walker', { col: 0xa83a30, band: 0xd9a441, lens: 0xd9a441, flag: 0xd9a441, dial: 1 }], ['Ledger Bird', 'strider', { col: 0x6a4a8a, bel: 0xd8c8e8, beak: 2, beakCol: 0x2a2030, crest: 0xd9a441, tail: 'fan', leg: .9, g: .23 }], ['hulk', { col: 0xd9a441, bel: 0xf8e090, belt: 0x6a4a8a, kilt: 0x6a4a8a, hat: 0x2a2030, fist: 0xa87a18, tusk: 1, crown: 0xffffff }]],
  dream: [['Wandering Eye', 'floater', { col: 0x8a5ac8, top: 0xd8b8f8, eyeball: 0x40d0c0, arms: 5, lit: 1 }], ['Ribbon', 'wyrm', { col: 0xf088b8, bel: 0xfff0f8, stripe: 0x60a8f0, fin: 0xfff0a0, r: .15, n: 14, blind: 1 }], ['floater', { col: 0x3a2a6a, top: 0xf088b8, stripe: 0x60a8f0, eyeball: 0xfff0a0, halo: 0xfff0a0, spike: 0xf088b8, arms: 9, lit: 1, y: 1.6 }]],
  godbones: [['Rib Giantling', 'hulk', { col: 0xe4dcc4, bel: 0xf8f4e4, stripe: 0xb8ae90, fist: 0xc8be9c, eye: 0xd9a441, kilt: 0x8a2a2a }], ['Relic Beetle', 'crawler', { col: 0xd9a441, seam: 0xe4dcc4, horn: 1, hornCol: 0xe4dcc4, legCol: 0xe4dcc4, bel: 0x8a6a20 }], ['strider', { col: 0xe4dcc4, bel: 0xffffff, stripe: 0x9a9078, horn: 0xd9a441, plate: 0xb8ae90, club: 0xd9a441, eye: 0xd9a441, leg: 1.0, crown: 0xd9a441 }]],
  hive: [['Comb Soldier', 'crawler', { col: 0xf0b820, stripe: 0x2a2018, wing: 0xf4f0e0, jaw: .34, legCol: 0x2a2018, headCol: 0x2a2018 }], ['Honey Drifter', 'floater', { col: 0xe89a20, top: 0xffd870, stripe: 0x6a3a10, wing: 0xf4f0e0, arms: 4, armLen: .5, lit: 1, r: .3 }], ['crawler', { col: 0xf0b820, stripe: 0x2a2018, wing: 0xf4f0e0, glow: 0xffd870, horn: 2, hornCol: 0x2a2018, feeler: 0x2a2018, legCol: 0x2a2018, crown: 0xffffff, l: .75 }]],
};
// master sizes by frame, so a crowned beetle and a crowned giant both fill a room
const MS = { strider: 1.9, wyrm: 2.1, floater: 2.3, hulk: 1.9, crawler: 2.6, walker: 1.6 };
const AI = { strider: 'pack', wyrm: 'beast', floater: 'beast', hulk: 'beast', crawler: 'beast', walker: 'beast' };
const STAT = { strider: [58, 10, 6.4], wyrm: [64, 11, 5.2], floater: [46, 12, 4.6], hulk: [120, 16, 4.4], crawler: [80, 11, 4.8], walker: [96, 14, 4.2] };
const mobKey = (z, w) => ['fz', z, w].join('_');
export const FAR_BEASTS = {};
for (const z in Z) { const [a, b, m] = Z[z];
  [a, b].forEach(([n, plan, dress], i) => { const k = mobKey(z, i ? 'b' : 'a'), [hp, dmg, spd] = STAT[plan]; BEAST_MAKERS[k] = () => dressFar(PLAN[plan]({ ...dress }), `${z}_${i ? 'b' : 'a'}`); FAR_BEASTS[k] = { zone: z, plan, name: n };
    MOBS[k] = { n, model: ['beast', k], lvl: 6, hp, dmg, spd, ai: AI[plan], beast: plan === 'walker' ? 0 : 1, farBeast: 1, loot: plan === 'walker' ? [['gold', .8, 14]] : [['gold', .4, 8], ['f_meat', plan === 'floater' ? 0 : .4]] }; });
  { const [plan, dress] = m, k = mobKey(z, 'm'); BEAST_MAKERS[k] = () => dressFar(PLAN[plan]({ ...dress, s: MS[plan] * (dress.s ?? 1) }), z + '_m'); FAR_BEASTS[k] = { zone: z, plan, master: 1 };
    MOBS[k] = { n: 'Master of the Land', model: ['beast', k], lvl: 10, hp: 260, dmg: 20, spd: plan === 'hulk' || plan === 'walker' ? 4.6 : 5.2, ai: 'beast', named: 1, farBeast: 1, loot: [['gold', 1, 140]] }; } }

// a land's own two, then one of the old kinds so it is not all strangers
X.farPool = L => { const z = L?.zone; return Z[z] ? [mobKey(z, 'a'), mobKey(z, 'b')] : null; };
X.farDeepPool = L => { const z = L?.zone; return Z[z] ? [mobKey(z, 'b'), mobKey(z, 'a')] : null; };
X.farMaster = L => { const z = L?.zone; return Z[z] ? mobKey(z, 'm') : null; };
X.farBeastTest = { Z, FAR_BEASTS, PLAN, keys: () => Object.keys(FAR_BEASTS), mobKey };
