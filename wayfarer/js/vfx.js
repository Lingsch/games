// Wayfarer: effects. Puffs, sparks, slashes and notes drawn as flat cartoon sprites (see atlas.fxSheet).
import { G, TAU, WIND } from './core.js';
import { FX } from './atlas.js';
const R = (a = 1) => (Math.random() - .5) * 2 * a;
const add = o => G.fx && G.fx.add(o);
export const V = {
  puff(x, y, z, n = 6, col = [1, 1, 1], s = .6) { for (let i = 0; i < n; i++) add({ x: x + R(.25), y: y + R(.2), z: z + R(.25), vx: R(1.2), vy: .6 + Math.random() * 1.2, vz: R(1.2), life: .5 + Math.random() * .35, size: s * (.5 + Math.random() * .6), grow: s * 1.1, frame: Math.random() < .5 ? FX.puff : FX.swirl, col, rot: R(3), spin: R(2), drag: 2.5, fade: .35 }); },
  poof(x, y, z, col = [.52, .42, .68]) { V.puff(x, y, z, 12, col, 1.0); for (let i = 0; i < 8; i++) add({ x, y, z, vx: R(4), vy: 1 + Math.random() * 3, vz: R(4), life: .5, size: .22, frame: FX.star, col: [1, .95, .6], spin: R(8), grav: 6, fade: .5 }); },
  hit(x, y, z, col = [1, .95, .6]) { add({ x, y, z, life: .16, size: .5, grow: 1.5, frame: FX.star, col, rot: R(3), fade: .3 }); for (let i = 0; i < 6; i++) { const a = Math.random() * TAU; add({ x, y, z, vx: Math.cos(a) * 5, vy: R(3) + 1.5, vz: Math.sin(a) * 5, life: .28, size: .16, frame: FX.dot, col, grav: 9, fade: .4 }); } },
  block(x, y, z) { add({ x, y, z, life: .2, size: .5, grow: 1.6, frame: FX.ring, col: [.8, .9, 1], fade: .2 }); for (let i = 0; i < 5; i++) add({ x, y, z, vx: R(4), vy: 1 + Math.random() * 3, vz: R(4), life: .3, size: .12, frame: FX.dot, col: [1, 1, .8], grav: 10 }); },
  slash(x, y, z, yaw, col = [1, 1, 1]) { add({ x: x + Math.sin(yaw) * .9, y: y + 1.1, z: z + Math.cos(yaw) * .9, life: .18, size: 1.5, grow: .8, frame: FX.slash, col, rot: R(.8), fade: .2, a: .85 }); },
  dust(x, y, z, n = 2) { for (let i = 0; i < n; i++) add({ x: x + R(.2), y: y + .08, z: z + R(.2), vx: R(.6), vy: .3 + Math.random() * .4, vz: R(.6), life: .45, size: .22, grow: .5, frame: FX.dust, col: [.92, .86, .72], a: .7, fade: .2 }); },
  splash(x, y, z, n = 6) { for (let i = 0; i < n; i++) add({ x: x + R(.3), y, z: z + R(.3), vx: R(1.6), vy: 1.6 + Math.random() * 2, vz: R(1.6), life: .5, size: .14, frame: FX.drop, col: [.85, .95, 1], grav: 9, fade: .5 }); add({ x, y: y + .03, z, life: .7, size: .5, grow: 2, frame: FX.ring, col: [1, 1, 1], a: .7, fade: .1 }); },
  magic(x, y, z, col, n = 2, s = .3) { for (let i = 0; i < n; i++) add({ x: x + R(.15), y: y + R(.15), z: z + R(.15), vx: R(.6), vy: R(.6) + .3, vz: R(.6), life: .4 + Math.random() * .3, size: s * (.6 + Math.random() * .7), frame: Math.random() < .5 ? FX.glow : FX.star, col, spin: R(5), fade: .2 }); },
  burst(x, y, z, col, n = 14, sp = 5) { add({ x, y, z, life: .35, size: .6, grow: 4, frame: FX.ring, col, fade: .1 }); for (let i = 0; i < n; i++) { const a = Math.random() * TAU; add({ x, y, z, vx: Math.cos(a) * sp * Math.random(), vy: Math.random() * sp * .7, vz: Math.sin(a) * sp * Math.random(), life: .5 + Math.random() * .3, size: .34, frame: i % 2 ? FX.glow : FX.star, col, drag: 2, fade: .3 }); } },
  fire(x, y, z, s = .5, col = [1, .62, .18]) { add({ x: x + R(.12 * s), y, z: z + R(.12 * s), vx: R(.2), vy: 1.1 + Math.random() * .9, vz: R(.2), life: .45 + Math.random() * .25, size: s * (.5 + Math.random() * .5), grow: -s * .4, frame: FX.flame, col: Math.random() < .3 ? [1, .9, .4] : col, rot: R(.3), fade: .4 }); },
  smoke(x, y, z) { add({ x: x + R(.15), y, z: z + R(.15), vx: .25 + R(.15), vy: .9 + Math.random() * .5, vz: R(.15), life: 2.6, size: .5, grow: 1.6, frame: FX.puff, col: [.93, .93, .96], a: .55, rot: R(3), spin: R(.6), fade: .3 }); },
  meteor(x, y, z) { add({ x, y, z, life: 1.1, size: 4.2, grow: -3.6, frame: FX.glow, col: [1, .96, .74], fade: .25 }); add({ x: x + R(.6), y: y + R(.6), z: z + R(.6), life: 1.3, size: 1.1, frame: FX.star, col: [1, .85, .5], spin: R(3), fade: .5 }); },
  firefly(x, y, z) { add({ x, y, z, vx: R(.35), vy: R(.12), vz: R(.35), life: 3 + Math.random() * 1.5, size: .2, frame: FX.glow, col: [.9, 1, .4], fade: .5 }); },
  note(x, y, z, col = [.8, 1, .9]) { add({ x: x + R(.3), y, z: z + R(.3), vx: R(.3), vy: .7, vz: R(.3), life: 1.4, size: .32, frame: FX.note, col, rot: R(.3), fade: .5 }); },
  leaf(x, y, z, col = [.5, .85, .35]) { add({ x: x + R(1.5), y: y + R(1), z: z + R(1.5), vx: WIND.x * .75 + R(.5), vy: -.5, vz: WIND.z * .75 + R(.5), life: 3, size: .16, frame: FX.leaf, col, spin: R(4), fade: .7 }); },
  heal(x, y, z, col = [1, .95, .55]) { for (let i = 0; i < 10; i++) { const a = Math.random() * TAU; add({ x: x + Math.cos(a) * .5, y: y + Math.random() * .4, z: z + Math.sin(a) * .5, vy: 1.2 + Math.random(), life: .8, size: .22, frame: FX.star, col, spin: R(4), fade: .4 }); } add({ x, y: y + .1, z, life: .5, size: 1, grow: 2, frame: FX.ring, col, fade: .1 }); },
  mark(x, y, z, frame = FX.bang, col = [1, .85, .2]) { add({ x, y, z, vy: .5, life: .8, size: .5, frame, col, fade: .6 }); },
  bones(x, y, z) { for (let i = 0; i < 7; i++) add({ x, y: y + .6, z, vx: R(3), vy: 2 + Math.random() * 3, vz: R(3), life: .9, size: .3, frame: FX.bone, col: [.95, .92, .82], spin: R(10), grav: 10, fade: .7 }); },
  zed(x, y, z) { add({ x: x + R(.1), y, z, vx: .15, vy: .4, life: 1.6, size: .22, grow: .2, frame: FX.zed, col: [1, 1, 1], fade: .5 }); },
  drip(x, y, z) { for (let i = 0; i < 2; i++) add({ x, y: y + .05, z, vx: R(.7), vy: 1.4 + Math.random(), vz: R(.7), life: .2, size: .07, frame: FX.dot, col: [.92, .96, 1], a: .8, grav: 9 }); },      // a raindrop landing
  wind(x, y, z) { add({ x, y, z, vx: 6.5, vy: R(.25), vz: 4.7, life: 1.5, size: 1.8, grow: 1.4, frame: FX.slash, col: [1, 1, 1], a: .34, rot: -.5 + R(.25), spin: R(.25), fade: .55 }); },
  rune(x, y, z, col) { add({ x, y, z, vy: .3, life: 1.2, size: .5, grow: .4, frame: FX.rune, col, fade: .5 }); },
};
