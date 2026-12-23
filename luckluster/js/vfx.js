// Spell effects: trails, impacts, deaths, fire and smoke. Soft sprites and small solid pieces, drawn by render.js.
// Every rune has its own colours, its own way of moving and its own pieces, so a fight can be read by what is flying about.
import * as RD from './render.js';

const P = [], MAX = 900, B = [], BMAX = 130;
const R0 = Math.random, rr = (a, b) => a + R0() * (b - a), one = a => a[(R0() * a.length) | 0];
// kinds: 0 glow, 1 spark, 2 smoke or dust, 3 flame, 4 ring, 9 light only
function add(o) { if (P.length >= MAX) return; P.push({ k: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: .2, s1: .2, a: 1, t: 0, T: .5, seed: R0(), streak: 0, ...o }); }
// a solid piece that tumbles, lands and lies there a moment
function bit(id, x, y, z, vx, vy, vz, s, o = {}) { if (B.length >= BMAX) B.shift(); B.push({ id, x, y, z, vx, vy, vz, s, rx: R0() * 6, ry: R0() * 6, wx: rr(-9, 9), wy: rr(-9, 9), t: 0, T: rr(.7, 1.3), g: 15, ...o }); }

export const RUNE_FX = {
  flame: { col: '#ff7a1a', hot: '#ffd080', smoke: '#2e2620', bit: ['x_ember', .8], sp: 14 },
  wind: { pale: 1, col: '#8ff0dc', hot: '#f0fffa', smoke: '#bfe4dc', bit: ['x_feather', 1.3], sp: 2, float: 1 },
  stone: { col: '#d8b47a', hot: '#fff0c8', smoke: '#8a7458', bit: ['x_shard', .55], sp: 16 },
  blood: { col: '#e0283a', hot: '#ff8a8a', smoke: '#4a0c14', bit: ['x_blood', .7], sp: 16 },
  star: { col: '#b094ff', hot: '#ffffff', smoke: '#4a3a7a', bit: ['x_star', .7], sp: 2, float: 1 },
  storm: { col: '#4a9aff', hot: '#e8f4ff', smoke: '#1e2c48', bit: null, sp: 6, zig: 1 },
  frost: { pale: 1, col: '#5ac0f0', hot: '#eefcff', smoke: '#bfe0ee', bit: ['x_glass', .8], sp: 15 },
  echo: { pale: 1, col: '#d090ff', hot: '#ffffff', smoke: '#5a4a7a', bit: ['x_note', 1.1], sp: 1, float: 1, rings: 1 },
  script: { col: '#9a6aff', hot: '#ffe0a0', smoke: '#30245a', bit: ['x_glyph', .5], sp: 1, float: 1 },
  ink: { col: '#5a48d0', hot: '#b8b0ff', smoke: '#0c0818', bit: ['x_ink', .8], sp: 16 },
  brass: { col: '#e0a030', hot: '#fff0c0', smoke: '#4a4238', bit: ['x_gear', .32], sp: 17 },
  debt: { col: '#e04a70', hot: '#ffc0d0', smoke: '#2a1018', bit: ['x_shackle', .55], sp: 16 },
  gold: { col: '#ffc020', hot: '#fffbe0', smoke: '#5a4a20', bit: ['x_coin', .75], sp: 17 },
  hour: { col: '#3affd0', hot: '#ffffff', smoke: '#164a42', bit: ['x_hand', .7], sp: 0, float: 1, rings: 1 },
};
const fxOf = r => RUNE_FX[r] || { col: '#ffffff', hot: '#ffffff', smoke: '#555', bit: null, sp: 9 };

// small helpers other files use for steady effects
export const mote = (x, y, z, col) => add({ k: 0, x: x + rr(-.08, .08), y: y + rr(-.08, .08), z, vx: rr(-.4, .4), vy: rr(-.1, .7), vz: rr(-.4, .4), s0: rr(.05, .10), s1: 0, col, T: rr(.25, .55) });
export const rise = (x, z, r, col) => { const a = R0() * 6.283, q = r * rr(.6, 1.1); add({ k: 0, x: x + Math.sin(a) * q, y: .1, z: z + Math.cos(a) * q, vy: rr(1, 2.2), s0: rr(.06, .11), s1: 0, col, T: rr(.6, 1.1) }); };
export const suck = (x, z, r, col) => { const a = R0() * 6.283, q = r * rr(.7, 1); add({ k: 1, x: x + Math.sin(a) * q, y: rr(.2, 1.4), z: z + Math.cos(a) * q, vx: -Math.sin(a) * q * 1.9 + Math.cos(a) * 2.4, vz: -Math.cos(a) * q * 1.9 - Math.sin(a) * 2.4, s0: .10, s1: .02, col, T: .5, streak: 1.6 }); };
export const dust = (x, z, r) => add({ k: 2, x: x + rr(-r, r), y: .1, z: z + rr(-r, r), vy: rr(.3, 1), s0: .3, s1: 1, col: '#6a5a48', a: .4, T: rr(.4, .8) });
export const bubble = (x, z, col) => add({ k: 4, x, y: rr(.05, .3), z, vy: rr(.2, .6), s0: .05, s1: rr(.14, .28), col, a: .8, T: rr(.4, .8) });

// ---- trails: called each frame for each flying shot
export function trail(s, dt) {
  const ru = s.rune, x = s.x, z = s.z, y = s.y ?? .9, sz = Math.min(.42, s.size || .3), f = fxOf(ru), n = dt * 60 * (P.length > 550 ? .4 : 1), C = p => R0() < n * p;   // busy fights get thinner trails
  if (ru === 'flame') { if (C(.8)) add({ k: 0, x: x + rr(-.1, .1), y, z: z + rr(-.1, .1), vx: rr(-.6, .6), vy: rr(.6, 1.8), vz: rr(-.6, .6), s0: rr(.06, .12), s1: 0, col: one(['#ffd080', '#ff7a2a']), T: rr(.3, .6) }); if (C(.3)) add({ k: 2, x, y, z, vy: rr(.6, 1.2), s0: sz * .8, s1: sz * 3, col: f.smoke, a: .4, T: rr(.6, 1.1) }); if (C(.5)) add({ k: 3, x, y: y - .1, z, s0: sz * 1.6, s1: sz * .6, col: '#ff7a2a', T: .18 }); }
  else if (ru === 'wind') { if (C(.8)) { const a = R0() * 6.28; add({ k: 1, x: x + Math.sin(a) * .25, y: y + Math.cos(a) * .2, z, vx: -s.vx * .15, vz: -s.vz * .15, s0: .1, s1: .02, col: '#e8fff8', a: .8, T: .3, streak: 1.8 }); } if (C(.2)) add({ k: 2, x, y, z, s0: sz, s1: sz * 2.5, col: '#d8f4ec', a: .14, T: .45 }); }
  else if (ru === 'stone') { if (C(.5)) add({ k: 2, x, y: y - .2, z, vy: rr(.2, .7), s0: sz * .7, s1: sz * 2.2, col: '#9a8464', a: .35, T: rr(.5, .9) }); if (C(.4)) add({ k: 1, x, y, z, vx: rr(-1.5, 1.5), vy: rr(0, 2), vz: rr(-1.5, 1.5), g: 12, s0: .07, s1: .05, col: '#c8a070', T: .5 }); }
  else if (ru === 'blood' || ru === 'debt') { if (C(.6)) add({ k: 1, x, y, z, vx: rr(-1, 1), vy: rr(-.5, 1.5), vz: rr(-1, 1), g: 9, s0: .08, s1: .04, col: f.col, T: .5 }); if (C(.4)) add({ k: 0, x, y, z, s0: sz * 1.3, s1: 0, col: f.col, a: .45, T: .3 }); if (C(.2)) add({ k: 2, x, y, z, s0: sz * .6, s1: sz * 1.8, col: f.smoke, a: .4, T: .6 }); }
  else if (ru === 'star') { if (C(.9)) add({ k: 1, x: x + rr(-.25, .25), y: y + rr(-.25, .25), z: z + rr(-.25, .25), s0: rr(.08, .16), s1: 0, col: one(['#ffffff', '#c8b4ff', '#ffe8a0']), T: rr(.4, .9), twinkle: 1 }); }
  else if (ru === 'storm') { if (C(.9)) add({ k: 1, x: x + rr(-.3, .3), y: y + rr(-.3, .3), z: z + rr(-.3, .3), vx: rr(-7, 7), vy: rr(-4, 4), vz: rr(-7, 7), s0: .07, s1: .02, col: one(['#ffffff', '#7ab8ff', '#4a9aff']), T: .10, streak: 3 }); if (C(.3)) add({ k: 0, x, y, z, s0: sz * 1.4, s1: 0, col: '#4a9aff', a: .5, T: .2 }); }
  else if (ru === 'frost') { if (C(.6)) add({ k: 1, x: x + rr(-.15, .15), y, z: z + rr(-.15, .15), vy: rr(-.6, .1), g: 1.5, s0: rr(.05, .10), s1: .02, col: one(['#ffffff', '#a8e8ff']), T: rr(.5, .9), twinkle: 1 }); if (C(.35)) add({ k: 2, x, y: y - .1, z, vy: -.2, s0: sz * .9, s1: sz * 2.8, col: '#c8ecfa', a: .22, T: .7 }); }
  else if (ru === 'echo') { if (C(.18)) add({ k: 4, x, y, z, s0: sz * .6, s1: sz * 2.6, col: one(['#d090ff', '#8aa0ff']), a: .7, T: .45 }); if (C(.3)) add({ k: 0, x, y, z, s0: sz, s1: 0, col: '#e0c0ff', a: .4, T: .3 }); }
  else if (ru === 'script') { if (C(.5)) add({ k: 0, x: x + rr(-.12, .12), y: y + rr(-.1, .1), z, vy: rr(.1, .5), s0: rr(.05, .09), s1: 0, col: one(['#ffd890', '#b48cff']), T: rr(.5, 1) }); if (C(.12)) bit('x_glyph', x, y, z, rr(-.4, .4), .4, rr(-.4, .4), .28, { g: 0, T: .6, wx: 0 }); }
  else if (ru === 'ink') { if (C(.6)) add({ k: 2, x: x + rr(-.1, .1), y: y + rr(-.1, .1), z, vy: rr(-.4, .1), s0: sz * .7, s1: sz * 1.5, col: '#0c0818', a: .75, T: rr(.3, .6) }); if (C(.35)) add({ k: 0, x, y, z, vx: rr(-.6, .6), vy: rr(-.4, .8), vz: rr(-.6, .6), g: 5, s0: .07, s1: 0, col: '#7a6aff', T: .5 }); }
  else if (ru === 'brass') { if (C(.8)) add({ k: 1, x, y, z, vx: rr(-3, 3) - s.vx * .1, vy: rr(0, 3), vz: rr(-3, 3) - s.vz * .1, g: 14, s0: .06, s1: .02, col: one(['#fff0c0', '#ffb040']), T: rr(.2, .45), streak: 2 }); if (C(.15)) add({ k: 2, x, y, z, vy: .6, s0: sz * .6, s1: sz * 2.2, col: '#8a8478', a: .25, T: .7 }); }
  else if (ru === 'gold') { if (C(.7)) add({ k: 1, x: x + rr(-.15, .15), y: y + rr(-.15, .15), z: z + rr(-.15, .15), vy: rr(-.5, .5), s0: rr(.06, .13), s1: 0, col: one(['#ffffff', '#ffd24a', '#ffb020']), T: rr(.3, .7), twinkle: 1 }); }
  else if (ru === 'hour') { if (C(.7)) { const a = R0() * 6.28; add({ k: 0, x: x + Math.sin(a) * sz, y: y + Math.cos(a) * sz, z, s0: rr(.05, .10), s1: .02, col: one(['#3affd0', '#ffffff', '#1a9a88']), T: rr(.6, 1.1) }); } if (C(.10)) add({ k: 4, x, y, z, s0: sz * 2.2, s1: sz * .3, col: '#3affd0', a: .7, T: .4 }); }
  else if (C(.5)) add({ k: 0, x, y, z, s0: sz, s1: 0, col: s.col || '#fff', a: .6, T: .3 });
}

// sparks thrown out of a point, in the way the rune throws them
function spray(x, y, z, f, n, v, up) { for (let i = 0; i < n; i++) { const a = R0() * 6.28, sp = rr(.4, 1) * v; add({ k: 1, x, y, z, vx: Math.sin(a) * sp, vy: rr(.2, 1) * up, vz: Math.cos(a) * sp, g: f.sp, drag: f.float ? 3.2 : 2, s0: rr(.06, .11), s1: .02, col: R0() < .4 ? f.hot : f.col, T: rr(.25, .5) * (f.float ? 1.7 : 1), streak: f.zig ? 4 : 2.2 }); } }
function pieces(x, y, z, f, n, v, up) { if (!f.bit) return; for (let i = 0; i < n; i++) { const a = R0() * 6.28, sp = rr(.4, 1) * v; bit(f.bit[0], x, y, z, Math.sin(a) * sp, rr(.4, 1) * up, Math.cos(a) * sp, f.bit[1] * rr(.7, 1.25), f.float ? { g: 1.6, drag: 1.8, T: rr(.8, 1.5) } : {}); } }

// ---- a spell striking something
export function impact(x, y, z, rune, big = 0) {
  const f = fxOf(rune); add({ k: 0, x, y, z, s0: big ? 1.1 : .6, s1: big ? 1.7 : 1.0, col: f.col, a: .5, T: .16 }); add({ k: 0, x, y, z, s0: big ? .6 : .36, s1: 0, col: f.hot, a: .8, T: .14 });
  spray(x, y, z, f, big ? 15 : 7, big ? 9 : 6, 5); pieces(x, y, z, f, big ? 4 : R0() < .5 ? 1 : 0, 3.6, 5);
  if (f.rings) add({ k: 4, x, y, z, s0: .2, s1: big ? 2 : 1.1, col: f.col, a: .9, T: .3 });
  if (rune === 'stone' || rune === 'frost' || rune === 'ink' || big) for (let i = 0; i < (big ? 4 : 2); i++) add({ k: 2, x: x + rr(-.3, .3), y: .4, z: z + rr(-.3, .3), vy: rr(.3, .8), s0: .4, s1: 1.4, col: f.smoke, a: .4, T: rr(.5, .9) });
  add({ k: 9, x, y: y + .3, z, col: f.col, power: big ? 8 : 3, T: .14 }); }

// ---- something dying: a flash, a ring on the ground, smoke, and motes of the rune that killed it going up. The body itself falls and burns away (render.js).
export function death(x, z, size, rune, col) {
  const f = fxOf(rune), y = .6 + size * .4; add({ k: 0, x, y, z, s0: .8 + size * .7, s1: 1.4 + size, col: f.col, a: .5, T: .2 }); add({ k: 0, x, y, z, s0: .5 + size * .3, s1: .1, col: f.hot, a: .8, T: .14 }); add({ k: 4, x, y: .15, z, s0: .4, s1: 2.2 + size * 1.5, col: f.col, a: .8, T: .35, flat: 1 });
  for (let i = 0; i < 3 + size * 3; i++) add({ k: 2, x: x + rr(-.5, .5) * size, y: rr(.2, .8) * (1 + size * .5), z: z + rr(-.5, .5) * size, vx: rr(-.6, .6), vy: rr(.4, 1.1), vz: rr(-.6, .6), drag: 1, s0: .4 + size * .3, s1: 1.4 + size, col: rune === 'flame' ? '#2a2420' : f.smoke, a: f.pale ? .14 : .30, T: rr(.7, 1.3) });
  for (let i = 0; i < 6 + size * 6; i++) add({ k: 0, x: x + rr(-.4, .4) * size, y: rr(.2, 1.1), z: z + rr(-.4, .4) * size, vx: rr(-.5, .5), vy: rr(1, 2.6), vz: rr(-.5, .5), s0: rr(.07, .15), s1: 0, col: R0() < .3 ? f.hot : f.col, T: rr(.6, 1.3) });
  pieces(x, y, z, f, Math.round(1 + size * 2), 3.4, 5.5); if (rune === 'flame') for (let i = 0; i < 3; i++) add({ k: 3, x: x + rr(-.3, .3), y: .5, z: z + rr(-.3, .3), s0: .6 + size * .3, s1: .2, col: '#ff7a2a', T: rr(.35, .55) });
  if (f.zig) for (let i = 0; i < 6; i++) add({ k: 1, x, y: rr(.3, 1.6), z, vx: rr(-14, 14), vy: rr(-3, 6), vz: rr(-14, 14), s0: .12, s1: .03, col: '#e8f4ff', T: .14, streak: 4 });
  add({ k: 9, x, y: 1, z, col: f.col, power: 6 + size * 5, T: .28 }); }

// ---- a burst on the ground (meteor landing, novas)
export function blast(x, z, rad, rune) {
  const f = fxOf(rune); add({ k: 0, x, y: .7, z, s0: rad * .8, s1: rad * 1.35, col: f.col, a: .42, T: .24 }); add({ k: 0, x, y: .7, z, s0: rad * .45, s1: rad * .1, col: f.hot, a: .85, T: .16 }); add({ k: 4, x, y: .15, z, s0: .5, s1: rad * 2.0, col: f.col, a: 1, T: .4, flat: 1 }); if (f.rings) for (let i = 1; i < 3; i++) add({ k: 4, x, y: .2, z, s0: .3, s1: rad * (2 - i * .5), col: i & 1 ? f.hot : f.col, a: .7, T: .4 + i * .16, flat: 1 });
  spray(x, .4, z, f, 10 + rad * 4, 7 * Math.sqrt(rad) * .8, 7); pieces(x, .5, z, f, Math.min(9, Math.round(2 + rad * 1.6)), 3.2 * Math.sqrt(rad), 6.5);
  for (let i = 0; i < 4 + rad * 2; i++) { const a = R0() * 6.28, r = R0() * rad * .7; add({ k: 2, x: x + Math.sin(a) * r, y: .4, z: z + Math.cos(a) * r, vy: rr(.5, 1.5), drag: .8, s0: .5, s1: 1.5 + rad * .25, col: f.smoke, a: f.pale ? .13 : .34, T: rr(.8, 1.4) }); }
  if (rune === 'flame') for (let i = 0; i < 4 + rad; i++) { const a = R0() * 6.28, r = R0() * rad * .6; add({ k: 3, x: x + Math.sin(a) * r, y: .6, z: z + Math.cos(a) * r, s0: .8, s1: .25, col: '#ff7a2a', a: .8, T: rr(.35, .6) }); }
  if (rune === 'frost') for (let i = 0; i < 5 + rad * 2; i++) { const a = i / (5 + rad * 2) * 6.283, r = rad * rr(.55, .95); bit('x_ice', x + Math.sin(a) * r, .1, z + Math.cos(a) * r, 0, 0, 0, rr(.6, 1.1), { g: 0, stand: 1, T: rr(.7, 1.1), rx: -1.45 + rr(-.3, .3), ry: a, wx: 0, wy: 0 }); }
  if (rune === 'stone' || rune === 'brass') for (let i = 0; i < 4 + rad; i++) { const a = R0() * 6.28, r = rad * rr(.3, .9); bit('x_spike', x + Math.sin(a) * r, 0, z + Math.cos(a) * r, 0, 0, 0, rr(.4, .8), { g: 0, stand: 1, T: rr(.6, .9), rx: 0, ry: a, wx: 0, wy: 0, col: rune === 'stone' ? '#8a6c46' : '#c08a3a' }); }
  add({ k: 9, x, y: 1.2, z, col: f.col, power: 12 + rad * 2.4, T: .3 }); }

// fire that burns in place: burning trees, walls of fire, burning foes. Embers and smoke go up as it burns.
export function burning(x, y, z, s, col, dt) { RD.fx.flame(x, z, s, col, y);
  if (R0() < dt * 10 * s) add({ k: 0, x: x + rr(-.2, .2) * s, y: y + s * .8, z, vx: rr(-.4, .4), vy: rr(1.2, 2.6), vz: rr(-.4, .4), s0: rr(.05, .1), s1: 0, col: R0() < .5 ? '#ffd080' : col, T: rr(.6, 1.2) });
  if (R0() < dt * 2.5 * s) add({ k: 2, x, y: y + s * 1.1, z, vy: rr(.8, 1.4), vx: rr(-.2, .4), s0: s * .5, s1: s * 1.8, col: '#2a2420', a: .35, T: rr(1.2, 2) }); }

export function clear() { P.length = 0; B.length = 0; }
export function update(dt) {
  for (const p of P) { p.t += dt; const dr = Math.max(0, 1 - p.drag * dt); p.vx *= dr; p.vz *= dr; p.vy = p.vy * dr - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g && p.y < .05) { p.y = .05; p.vy *= -.3; p.vx *= .5; p.vz *= .5; } }
  let j = 0; for (let i = 0; i < P.length; i++) if (P[i].t < P[i].T) P[j++] = P[i]; P.length = j;   // drop the finished ones in one pass
  for (const b of B) { b.t += dt; if (b.stand) continue; const dr = Math.max(0, 1 - (b.drag || 0) * dt); b.vx *= dr; b.vz *= dr; b.vy = b.vy * dr - b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rx += b.wx * dt; b.ry += b.wy * dt; if (b.y < .07) { b.y = .07; b.vy *= -.32; b.vx *= .55; b.vz *= .55; b.wx *= .5; b.wy *= .5; } }
  j = 0; for (let i = 0; i < B.length; i++) if (B[i].t < B[i].T) B[j++] = B[i]; B.length = j; }
export function draw(t) { const fx = RD.fx;
  for (const p of P) { const k = p.t / p.T, s = p.s0 + (p.s1 - p.s0) * k, a = p.a * (p.k === 2 ? Math.min(1, k * 4) * (1 - k) : 1 - k * k);
    if (p.k === 9) { fx.light(p.x, p.y, p.z, p.col, p.power * (1 - k)); continue; }
    if (p.k === 1) { const sp = Math.hypot(p.vx, p.vy, p.vz); fx.spark(p.x, p.y, p.z, s, p.col, p.twinkle ? a * (.5 + .5 * Math.sin(t * 30 + p.seed * 40)) : a, p.streak ? RD.screenAngle(p.vx, p.vy, p.vz) : 0, p.streak ? Math.min(4, sp * .25 * p.streak) : 0); }
    else if (p.k === 2) fx.smoke(p.x, p.y, p.z, s, p.col, a, p.seed); else if (p.k === 3) fx.fire(p.x, p.y + s * .4, p.z, s, p.col, 1 - k, p.seed);
    else if (p.k === 4) { if (p.flat) fx.mark(2, p.x, p.z, s, p.col, a, 0, 0, 1, p.y); else fx.shock(p.x, p.y, p.z, s, p.col, a); }
    else fx.glow(p.x, p.y, p.z, s, p.col, a); }
  for (const b of B) { const k = b.t / b.T, s = b.s * (b.stand ? Math.min(1, b.t * 14) * Math.min(1, (1 - k) * 4) : Math.min(1, (1 - k) * 3)); RD.spun(b.id, b.x, b.y, b.z, b.rx, b.ry, 0, s, b.col ? RD.cc(b.col) : null); } }
// the bright front of something flying, for the few things that have no model
export function head(s, t) { const fx = RD.fx, y = s.y ?? .9, sz = s.size || .3, f = fxOf(s.rune); fx.glow(s.x, y, s.z, sz * 3.2, s.col, .9); fx.glow(s.x, y, s.z, sz * 1.3, f.hot, 1); fx.light(s.x, y + .2, s.z, s.col, s.enemy ? 2.5 : 4 + sz * 6); }
