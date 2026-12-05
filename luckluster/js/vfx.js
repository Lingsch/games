// Spell effects: trails, impacts, deaths, fire and smoke. A small particle system drawn as soft sprites (render.js).
// Every rune has its own look, so you can read a fight by its colours and shapes.
import * as RD from './render.js';

const P = []; const MAX = 900;
const R0 = Math.random, rr = (a, b) => a + R0() * (b - a);
// kinds: 0 glow, 1 spark, 2 smoke/dust, 3 flame
function add(o) { if (P.length >= MAX) return; P.push({ k: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: .2, s1: .2, a: 1, t: 0, T: .5, seed: R0(), streak: 0, ...o }); }

export const RUNE_FX = {
  flame: { col: '#ff8a2a', hot: '#ffd080', smoke: '#2e2620' },
  wind: { col: '#bff8ea', hot: '#ffffff', smoke: '#c8e8e0' },
  stone: { col: '#d8b47a', hot: '#fff0c8', smoke: '#8a7458' },
  blood: { col: '#e0283a', hot: '#ff8a8a', smoke: '#4a0c14' },
  star: { col: '#c8b4ff', hot: '#ffffff', smoke: '#5a4a8a' },
};

// ---- trails: called each frame for each flying shot
export function trail(s, dt) {
  const ru = s.rune, x = s.x, z = s.z, y = s.y ?? .9, sz = s.size || .3;
  if (s.enemy) { if (R0() < dt * 30) add({ k: 0, x, y, z, s0: sz * 1.4, s1: 0, col: s.col, a: .7, T: .25 }); return; }
  const n = dt * 60 * (P.length > 550 ? .4 : 1);   // busy fights get thinner trails
  if (ru === 'flame') {
    if (R0() < n * .8) add({ k: 0, x: x + rr(-.1, .1), y, z: z + rr(-.1, .1), vx: rr(-.6, .6), vy: rr(.6, 1.8), vz: rr(-.6, .6), s0: rr(.06, .12), s1: 0, col: R0() < .5 ? '#ffd080' : '#ff7a2a', T: rr(.3, .6) });
    if (R0() < n * .35) add({ k: 2, x, y, z, vy: rr(.6, 1.2), s0: sz * .8, s1: sz * 3, col: '#2e2620', a: .4, T: rr(.6, 1.1) });
    if (R0() < n * .5) add({ k: 3, x, y: y - .1, z, s0: sz * 1.6, s1: sz * .6, col: '#ff7a2a', T: .18 });
  } else if (ru === 'wind') {
    if (R0() < n * .9) { const a = R0() * 6.28; add({ k: 1, x: x + Math.sin(a) * .25, y: y + Math.cos(a) * .2, z, vx: -s.vx * .15, vz: -s.vz * .15, s0: .1, s1: .02, col: '#e8fff8', a: .8, T: .3, streak: 1.8 }); }
    if (R0() < n * .25) add({ k: 2, x, y, z, s0: sz, s1: sz * 2.5, col: '#d8f4ec', a: .16, T: .45 });
  } else if (ru === 'stone') {
    if (R0() < n * .5) add({ k: 2, x, y: y - .2, z, vy: rr(.2, .7), s0: sz * .7, s1: sz * 2.2, col: '#9a8464', a: .35, T: rr(.5, .9) });
    if (R0() < n * .4) add({ k: 1, x, y, z, vx: rr(-1.5, 1.5), vy: rr(0, 2), vz: rr(-1.5, 1.5), g: 12, s0: .07, s1: .05, col: '#c8a070', T: .5 });
  } else if (ru === 'blood') {
    if (R0() < n * .6) add({ k: 1, x, y, z, vx: rr(-1, 1), vy: rr(-.5, 1.5), vz: rr(-1, 1), g: 9, s0: .08, s1: .04, col: '#c01828', T: .5 });
    if (R0() < n * .4) add({ k: 0, x, y, z, s0: sz * 1.4, s1: 0, col: '#ff2a3a', a: .5, T: .3 });
    if (R0() < n * .2) add({ k: 2, x, y, z, s0: sz * .6, s1: sz * 1.8, col: '#4a0c14', a: .35, T: .6 });
  } else if (ru === 'star') {
    if (R0() < n * .9) add({ k: 1, x: x + rr(-.25, .25), y: y + rr(-.25, .25), z: z + rr(-.25, .25), s0: rr(.08, .16), s1: 0, col: R0() < .5 ? '#ffffff' : '#c8b4ff', T: rr(.4, .9), twinkle: 1 });
  } else if (R0() < n * .5) add({ k: 0, x, y, z, s0: sz, s1: 0, col: s.col || '#fff', a: .6, T: .3 });
}

// ---- a spell striking something
export function impact(x, y, z, rune, big = 0) {
  const f = RUNE_FX[rune] || { col: '#ffffff', hot: '#ffffff', smoke: '#555' }, n = big ? 16 : 7;
  add({ k: 0, x, y, z, s0: big ? 2.2 : 1.1, s1: big ? 3 : 1.5, col: f.hot, a: .9, T: .14 });
  for (let i = 0; i < n; i++) { const a = R0() * 6.28, sp = rr(3, big ? 9 : 6), vy = rr(1, 5);
    add({ k: 1, x, y, z, vx: Math.sin(a) * sp, vy, vz: Math.cos(a) * sp, g: rune === 'star' || rune === 'wind' ? 2 : 14, drag: 2, s0: rr(.06, .11), s1: .02, col: R0() < .4 ? f.hot : f.col, T: rr(.25, .5), streak: 2.2 }); }
  if (rune === 'stone' || big) for (let i = 0; i < (big ? 4 : 2); i++) add({ k: 2, x: x + rr(-.3, .3), y: .3, z: z + rr(-.3, .3), vy: rr(.3, .8), s0: .4, s1: 1.4, col: f.smoke, a: .4, T: rr(.6, 1) });
  add({ k: 9, x, y: y + .3, z, col: f.col, power: big ? 14 : 5, T: .15 });
}

// ---- something dying: a flash, a shock ring on the ground, smoke, and motes of the rune that killed it rising away
export function death(x, z, size, rune, col) {
  const f = RUNE_FX[rune] || RUNE_FX.flame, y = .6 + size * .4;
  add({ k: 0, x, y, z, s0: 1.6 + size, s1: 2.6 + size * 1.5, col: f.hot, a: 1, T: .2 });
  add({ k: 4, x, y: .15, z, s0: .4, s1: 2.4 + size * 1.6, col: f.col, a: .9, T: .35, flat: 1 });
  for (let i = 0; i < 4 + size * 4; i++) add({ k: 2, x: x + rr(-.5, .5) * size, y: rr(.3, 1) * (1 + size * .5), z: z + rr(-.5, .5) * size, vx: rr(-.6, .6), vy: rr(.4, 1.1), vz: rr(-.6, .6), drag: 1, s0: .5 + size * .3, s1: 1.6 + size, col: rune === 'flame' ? '#2a2420' : col, a: rune === 'flame' ? .5 : .32, T: rr(.8, 1.4) });
  for (let i = 0; i < 6 + size * 6; i++) add({ k: 0, x: x + rr(-.4, .4), y: rr(.4, 1.2), z: z + rr(-.4, .4), vx: rr(-.5, .5), vy: rr(1, 2.5), vz: rr(-.5, .5), s0: rr(.08, .16), s1: 0, col: f.col, T: rr(.6, 1.2) });
  if (rune === 'flame') for (let i = 0; i < 3; i++) add({ k: 3, x: x + rr(-.3, .3), y: .5, z: z + rr(-.3, .3), s0: .9 + size * .4, s1: .2, col: '#ff7a2a', T: rr(.4, .7) });
  add({ k: 9, x, y: 1, z, col: f.col, power: 10 + size * 8, T: .3 });
}

// ---- a burst on the ground (meteor landing, novas)
export function blast(x, z, rad, rune) {
  const f = RUNE_FX[rune] || RUNE_FX.flame;
  add({ k: 0, x, y: .8, z, s0: rad * 1.4, s1: rad * 2.2, col: f.hot, a: 1, T: .22 });
  add({ k: 4, x, y: .15, z, s0: .5, s1: rad * 2.1, col: f.col, a: 1, T: .4, flat: 1 });
  for (let i = 0; i < 10 + rad * 4; i++) { const a = R0() * 6.28, sp = rr(2, 7) * Math.sqrt(rad);
    add({ k: 1, x, y: .4, z, vx: Math.sin(a) * sp, vy: rr(2, 7), vz: Math.cos(a) * sp, g: 14, drag: 1.5, s0: rr(.08, .14), s1: .02, col: R0() < .5 ? f.hot : f.col, T: rr(.4, .8), streak: 2 }); }
  for (let i = 0; i < 4 + rad * 2; i++) { const a = R0() * 6.28, r = R0() * rad * .7;
    add({ k: 2, x: x + Math.sin(a) * r, y: .4, z: z + Math.cos(a) * r, vy: rr(.5, 1.5), drag: .8, s0: .6, s1: 1.8 + rad * .3, col: f.smoke, a: .45, T: rr(.9, 1.6) }); }
  if (rune === 'flame') for (let i = 0; i < 4 + rad; i++) { const a = R0() * 6.28, r = R0() * rad * .6; add({ k: 3, x: x + Math.sin(a) * r, y: .6, z: z + Math.cos(a) * r, s0: 1.2, s1: .3, col: '#ff7a2a', T: rr(.4, .8) }); }
  add({ k: 9, x, y: 1.2, z, col: f.col, power: 22 + rad * 4, T: .35 });
}

// fire that burns in place: burning trees, fire walls, burning foes. Adds rising embers and smoke as it goes.
export function burning(x, y, z, s, col, dt) {
  RD.fx.flame(x, z, s, col, y);
  if (R0() < dt * 10 * s) add({ k: 0, x: x + rr(-.2, .2) * s, y: y + s * .8, z, vx: rr(-.4, .4), vy: rr(1.2, 2.6), vz: rr(-.4, .4), s0: rr(.05, .1), s1: 0, col: R0() < .5 ? '#ffd080' : col, T: rr(.6, 1.2) });
  if (R0() < dt * 3 * s) add({ k: 2, x, y: y + s * 1.1, z, vy: rr(.8, 1.4), vx: rr(-.2, .4), s0: s * .5, s1: s * 1.8, col: '#2a2420', a: .35, T: rr(1.2, 2) });
}

export function clear() { P.length = 0; }
export function update(dt) {
  for (const p of P) { p.t += dt; const dr = Math.max(0, 1 - p.drag * dt); p.vx *= dr; p.vz *= dr; p.vy = p.vy * dr - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.g && p.y < .05) { p.y = .05; p.vy *= -.3; p.vx *= .5; p.vz *= .5; } }
  let j = 0; for (let i = 0; i < P.length; i++) if (P[i].t < P[i].T) P[j++] = P[i]; P.length = j;   // drop the finished ones in one pass
}
export function draw(t) {
  const fx = RD.fx;
  for (const p of P) { const k = p.t / p.T, s = p.s0 + (p.s1 - p.s0) * k, a = p.a * (p.k === 2 ? Math.min(1, k * 4) * (1 - k) : 1 - k * k);
    if (p.k === 9) { fx.light(p.x, p.y, p.z, p.col, p.power * (1 - k)); continue; }
    if (p.k === 1) { const sp = Math.hypot(p.vx, p.vy, p.vz); fx.spark(p.x, p.y, p.z, s, p.col, p.twinkle ? a * (.5 + .5 * Math.sin(t * 30 + p.seed * 40)) : a, p.streak ? RD.screenAngle(p.vx, p.vy, p.vz) : 0, p.streak ? Math.min(4, sp * .25 * p.streak) : 0); }
    else if (p.k === 2) fx.smoke(p.x, p.y, p.z, s, p.col, a, p.seed);
    else if (p.k === 3) fx.fire(p.x, p.y + s * .4, p.z, s, p.col, 1 - k, p.seed);
    else if (p.k === 4) { if (p.flat) fx.ringA(p.x, p.z, s, p.col, a, p.y); else fx.shock(p.x, p.y, p.z, s, p.col, a); }
    else fx.glow(p.x, p.y, p.z, s, p.col, a); }
}
// the head of a flying shot: a glowing core with a hot middle, and the light it throws
export function head(s, t) {
  const fx = RD.fx, y = s.y ?? .9, sz = s.size || .3, f = RUNE_FX[s.rune];
  fx.glow(s.x, y, s.z, sz * 3.2, s.col, .9); fx.glow(s.x, y, s.z, sz * 1.3, f ? f.hot : '#ffffff', 1);
  if (s.rune === 'flame') fx.fire(s.x, y + sz * .3, s.z, sz * 1.8, '#ff7a2a', 1, (s.x * 3.1) % 1);
  if (s.rune === 'star') fx.spark(s.x, y, s.z, sz * 2.4, '#ffffff', .8 + .2 * Math.sin(t * 20), t * 3);
  fx.glow(s.x, .1, s.z, sz * 4, s.col, .25);
  fx.light(s.x, y + .2, s.z, s.col, s.enemy ? 2.5 : 4 + sz * 6);
}
