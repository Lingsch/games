// What a moment of an expedition looks like: reads the state of the fight (game.js) and puts every figure, spell, mark and light in the picture.
import { ELITE_AFFIX, FOES, RUNES, SPELLS, COMBOS } from './data.js';
import { S } from './state.js';
import { HK, G } from './game.js';
import * as RD from './render.js';
import * as VFX from './vfx.js';
const R0 = Math.random, cc = RD.cc, fx = RD.fx, PI = Math.PI, TAU = PI * 2;

// ---- how each spell flies: [model, size against the shot's own size, how it turns, tint, how bright]. Turns: 0 points ahead, 1 tumbles, 2 spins flat, 3 drills
const FLY = {
  firebolt: ['x_fire', 4.6, 3], ember: ['x_ember', 6.5, 3], galeblade: ['x_blade', 1.25, 0], shard: ['x_shard', 3.0, 3], crescent: ['x_blade', 1.25, 0, '#ff9a3a', 1.6], firestorm: ['x_fire', 4, 3], squall: ['x_feather', 7, 3], boulder: ['x_boulder', 1.45, 1],
  leech: ['x_blood', 4.6, 0], hemorrhage: ['x_thorn', 7.5, 3], starshard: ['x_star', 6.5, 2], lance: ['x_lance', 5, 3], magmashard: ['x_magma', 3.4, 1], boilingblood: ['x_blood', 4.6, 0, '#ffb080', 1.7], starwind: ['x_blade', 1.2, 0, '#c8b0ff', 1.6], bloodlance: ['x_lance', 5, 3, '#ff5a78', 1.3],
  arcbolt: ['x_bolt', 5, 3], forked: ['x_bolt', 4.4, 3], icespear: ['x_ice', 4.4, 3], hail: ['x_glass', 7, 3], glacier: ['x_ice', 3.6, 3], shout: ['x_echo', 3.0, 0], refrain: ['x_note', 9, 2], glyphdart: ['x_glyph', 5.2, 2], sentence: ['x_glyph', 3.4, 0], blot: ['x_ink', 4.2, 0], spatter: ['x_ink', 6.5, 0],
  rivet: ['x_rivet', 7.5, 3], cogsaw: ['x_gear', 2.7, 2], lien: ['x_chain', 4.2, 3], interest: ['x_shackle', 5.5, 1], foreclose: ['x_chain', 5, 3], cointoss: ['x_coin', 7.5, 1], gildedlance: ['x_lance', 5, 3, '#ffc840', 1.3], twice: ['x_hand', 5, 0], stasis: ['x_hour', 2.6, 1], unmake: ['x_hand', 5.5, 0],
  thunderchain: ['x_bolt', 5.4, 3], frozenthunder: ['x_ice', 4.4, 3, '#a8d0ff', 1.3], overture: ['x_echo', 3.0, 0], illumination: ['x_glyph', 5.4, 2, '#ffe08a', 1.4], sentencing: ['x_chain', 5.6, 3], blackice: ['x_boulder', 1.2, 1, '#3a3478', 1], sawmill: ['x_gear', 2.5, 2], compounding: ['x_shackle', 5.8, 1], sunlance: ['x_lance', 6, 3, '#ffd050', 1.5], zerohour: ['x_hour', 2.8, 1],
  tide: ['x_blood', 5, 0, '#4ac8ff', 1.6], pebble: ['x_shard', 3.2, 1], sprite: ['x_ember', 6.5, 3], mimic: ['x_coin', 6.5, 1], tome: ['x_page', 4, 2], cat: ['x_ink', 5, 0],
};
// what foes throw, by the colour they throw it in
const EFLY = { '#d8ccb0': ['x_bone', 2.6, 1], '#9ae8f0': ['x_glass', 5.2, 3], '#ff7a2a': ['x_ember', 5.2, 3], '#ff8a3a': ['x_ember', 5.2, 3], '#c8862a': ['x_page', 2.6, 2], '#fff4c8': ['x_bolt', 4.4, 3], '#5a9cf0': ['x_echo', 3.0, 0, '#7ab4ff', 1.2], '#c8a03a': ['x_coin', 5, 1], '#b48cff': ['x_glyph', 3.6, 2, '#c8a0ff', 1.2], '#5affd8': ['x_hand', 4, 0] };
// the pieces that circle you, by rune
const ORBIT = { wind: ['x_blade', 1.0, 0], blood: ['x_thorn', 4.2, 0], storm: ['x_bolt', 1.5, 3], brass: ['x_gear', 1.35, 2], debt: ['x_shackle', 1.1, 1], frost: ['x_ice', 1.2, 3], gold: ['x_coin', 1.6, 1], star: ['x_star', 1.8, 2], script: ['x_glyph', 1.2, 2], ink: ['x_ink', 1.6, 0], echo: ['x_echo', 1, 0], hour: ['x_hand', 1.2, 0], flame: ['x_fire', 1.4, 3], stone: ['x_shard', 1.6, 1] };
const WARDS = { wind: ['x_feather', 2.4], echo: ['x_echo', .8], script: ['x_glyph', 1.1], ink: ['x_ink', 1.4], brass: ['x_hex', 1.1] };
const DROPS = { ring1: 'i_ring', ring2: 'i_ring', weapon: 'i_weapon', offhand: 'i_offhand', robe: 'i_robe', amulet: 'i_amulet', shoes: 'i_shoes' }, RARE = ['#d8d4cc', '#4aa8ff', '#b46aff', '#ff9a2a', '#5ad07a'];
function fly(F, x, y, z, a, size, t, seed, glow = 1) { const k = F[2], T = t * 9 + seed; RD.spun(F[0], x, y, z, k === 1 ? T : 0, k === 2 ? T : a, k === 3 ? T : 0, size * F[1], F[3] ? cc(F[3]) : null, (F[4] || 1) * glow); }

// ---- the wizard: which way he leans, which move he is in, and the light on the end of his staff
const HP = {}, W = { ph: 0, mv: 0, face: 0, lean: 0 };
function drawHero(P, t, dt) {
  const mv = P.dash ? 1 : P.mv, sp = P.dash ? 9 : (G.st ? G.st.move : 4.4) * P.mv, back = P.mv > .1 && P.moveA != null ? Math.cos(P.moveA - P.face) : 1;
  W.mv += (Math.min(1, mv * 1.2) - W.mv) * Math.min(1, dt * 12); W.ph = (W.ph + dt * RD.stride('hero', Math.max(1.5, sp)) * (back < -.3 ? -1 : 1) + 64) % 64;
  let da = P.face - W.face; da = Math.atan2(Math.sin(da), Math.cos(da)); W.face += da * Math.min(1, dt * 18);   // turns quickly, but turns
  const o = HP; o.x = P.x; o.z = P.z; o.y = 0; o.ry = W.face; o.t = t; o.ph = W.ph; o.mv = W.mv < .02 ? 0 : W.mv; o.at = -1; o.dead = 0; o.lean = P.dash ? .5 : W.mv * .08 * Math.sign(back + .01); o.sway = .06 + W.mv * .05;
  const c = P.cast; if (c) { c.t += dt; const D = c.D || (c.D = RD.lenOf('hero', c.act) * .8), a0 = c.re ? .14 : 0; const u = c.t < .07 ? a0 + (.38 - a0) * c.t / .07 : .38 + (c.t - .07) / D * .62; if (u >= 1) P.cast = null; else { o.at = u; o.act = c.act; } }
  if (P.recall && !c) { o.act = 'crown'; o.at = .35 + .12 * Math.sin(t * 3); }
  if (P.focus && !c) { o.act = 'pray'; o.at = .5 + .06 * Math.sin(t * 2); }
  if (P.hp <= 0) { W.dead = Math.min(1, (W.dead || 0) + dt / 1.0); o.dead = W.dead; o.at = -1; o.mv = 0; } else W.dead = 0;
  o.hurt = P.fl * .7; o.fl = P.fl * .7 + (P.inv > 0 && P.inv % .2 < .1 ? .22 : 0); o.tint = P.skin > 0 ? cc('#e8c890') : null; o.crack = P.rage > 0 ? cc('#ff2a3a') : null; o.crackK = .7; o.dz = 1; const T = RD.hero(o); G.tip = T;
  // the staff burns with the rune you have in hand
  const b = S.char.build, id = b && b.attack[P.sel], sp0 = id && (SPELLS[id] || COMBOS[id]), col = sp0 ? RUNES[sp0.rune].col : '#ffb060', hot = P.cast ? 1 : 0; G.tipCol = col; if (P.hp > 0) { fx.glow(T[0], T[1], T[2], .34 + .05 * Math.sin(t * 7) + hot * .26, col, .5 + hot * .3); fx.glow(T[0], T[1], T[2], .10 + hot * .10, '#ffffff', .6); if (R0() < dt * (6 + hot * 30)) VFX.mote(T[0], T[1], T[2], col); fx.light(T[0] + Math.sin(P.face) * .9, T[1] + .5, T[2] + Math.cos(P.face) * .9 + .3, col, 1.6 + hot * 3.4); }
}

// ---- the friend beside you
const FP = {}, FW = { ph: 0, mv: 0, face: 0 };
function drawFriend(f, t, dt) { FW.mv += (Math.min(1, (f.dashing ? 1 : f.mv) * 1.2) - FW.mv) * Math.min(1, dt * 12); FW.ph = (FW.ph + dt * RD.stride('hero', Math.max(1.5, 4.6 * f.mv)) + 64) % 64; let da = f.face - FW.face; da = Math.atan2(Math.sin(da), Math.cos(da)); FW.face += da * Math.min(1, dt * 14);
  const o = FP; o.x = f.x; o.z = f.z; o.ry = FW.face; o.t = t; o.seed = .4; o.ph = FW.ph; o.mv = FW.mv < .03 ? 0 : FW.mv; o.at = -1; o.dead = f.hp > 0 ? 0 : 1; o.lean = f.dashing ? .5 : FW.mv * .08; o.sway = .06; o.tint = f.skinR ? cc('#e8c890') : null; o.dz = 1; o.fl = 0;
  const c = f.cast; if (c) { c.t += dt; const u = .2 + c.t / (RD.lenOf('hero', c.act) * .8) * .8; if (u >= 1) f.cast = null; else { o.at = u; o.act = c.act; } } else if (f.recall) { o.act = 'crown'; o.at = .4; } else if (f.focus) { o.act = 'pray'; o.at = .5; }
  const T = RD.friend(o); fx.glow(T[0], T[1], T[2], .34, '#8affc8', .5); fx.light(T[0], T[1] + .4, T[2] + .3, '#ffd8a0', 1.8); fx.mark(1, f.x, f.z, .72, '#8affc8', .5, 0, t * .4);
  if (f.wardR) fx.mark(1, f.x, f.z, 1.05, RUNES[f.wardR] ? RUNES[f.wardR].col : '#c8fff0', .8, 0, -t); if (f.cycR) for (let i = 0; i < f.cycR[0]; i++) { const a = t * 4 + i / f.cycR[0] * TAU; fx.glow(f.x + Math.sin(a) * 1.9, .9, f.z + Math.cos(a) * 1.9, .5, RUNES[f.cycR[1]].col, .8); } }

// ---- pools, walls and sigils on the ground
function drawHazard(h, t, dt) { const T0 = h.T0 ??= h.t, k = Math.min(1, (T0 - h.t) * 5) * Math.min(1, h.t * 2.5), r = h.r, s = h.x * 3.1 + h.z, col = h.col, hurt = !!h.edps, rune = h.rune;
  if (h.wall) { RD.spun('x_wall', h.x, 0, h.z, 0, s + Math.sin(t * 9 + s) * .15, 0, (1.15 + .18 * Math.sin(t * 13 + s)) * k * r, null, 1); VFX.burning(h.x, .2, h.z, 1.1 * k, '#ff7a2a', dt * .6); fx.mark(3, h.x, h.z, r * 1.15, '#ff5a10', .55 * k, s % 1); return; }
  if (hurt && col === '#b48cff') { fx.mark(1, h.x, h.z, r * 1.08, col, .8 * k, 0, t * .3); fx.mark(3, h.x, h.z, r * 1.05, '#5a2aa0', .6 * k, s % 1); fx.light(h.x, .8, h.z, col, 4 * k); return; }
  if (hurt || rune === 'flame' || !rune) { fx.mark(3, h.x, h.z, r * 1.2, hurt ? '#ff3a08' : '#ff7a1a', (hurt ? .75 : .6) * k, s % 1); for (let i = 0; i < 2; i++) VFX.burning(h.x + Math.sin(t * 1.3 + i * 3 + s) * r * .45, 0, h.z + Math.cos(t * 1.1 + i * 2 + s) * r * .45, (.55 + .2 * r) * k * (.8 + .2 * Math.sin(t * 12 + i + s)), hurt ? '#ff5a1a' : '#ff8a2a', dt * .5); return; }
  const c1 = RUNES[rune].col;
  if (rune === 'storm') { fx.mark(3, h.x, h.z, r * 1.1, '#0c2050', .55 * k, s % 1); fx.mark(1, h.x, h.z, r, c1, .35 * k, 0, -t * .6); for (let i = 0; i < 4; i++) { const a = t * .7 + i * 1.57; fx.smoke(h.x + Math.sin(a) * r * .5, 3.1 + .2 * Math.sin(t * 2 + i), h.z + Math.cos(a) * r * .5, 1.3, '#2a3a5a', .5 * k, i + s); } if (R0() < dt * 7) { const a = R0() * TAU, q = Math.sqrt(R0()) * r; G.bolts.push({ x: h.x + Math.sin(a) * q, z: h.z + Math.cos(a) * q, t: .2, s: R0() * 99, k: .6 }); } }
  else if (rune === 'gold') { fx.mark(3, h.x, h.z, r * 1.1, '#8a5a08', .28 * k, s % 1); fx.mark(1, h.x, h.z, r, c1, .35 * k, 0, t * .4); for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i * .37 + s) % 1, a = i * 2.4 + Math.floor(t * 1.5 + i * .37 + s) * 1.7, q = Math.sqrt((i * .618 + s) % 1) * r * .9; RD.spun('x_coin', h.x + Math.sin(a) * q, 4.6 * (1 - u * u), h.z + Math.cos(a) * q, t * 11 + i, i, 0, 1.0 * k); } }
  else if (rune === 'echo') { for (let i = 0; i < 3; i++) { const u = (t * .55 + i / 3) % 1; fx.mark(2, h.x, h.z, r * (.15 + u), c1, (1 - u) * .45 * k); } RD.spun('x_echo', h.x, .9 + .1 * Math.sin(t * 2), h.z, 0, t, 0, 1.1 * k); }
  else if (rune === 'ink') { fx.mark(3, h.x, h.z, r * 1.22, '#1c1046', .85 * k, s % 1); fx.mark(3, h.x, h.z, r * .8, '#06030e', .8 * k, (s + .4) % 1); if (R0() < dt * 9) VFX.bubble(h.x + (R0() - .5) * r * 1.3, h.z + (R0() - .5) * r * 1.3, '#8a7aff'); }
  else if (rune === 'script') { fx.mark(1, h.x, h.z, r * 1.06, c1, .7 * k, 0, t * .35); fx.mark(1, h.x, h.z, r * .55, '#ffd890', .7 * k, 0, -t * .5); for (let i = 0; i < 3; i++) { const a = t * .8 + i * 2.09; RD.spun('x_glyph', h.x + Math.sin(a) * r * .7, .7 + .15 * Math.sin(t * 2 + i), h.z + Math.cos(a) * r * .7, 0, a, 0, .9 * k); } }
  else if (rune === 'frost') { fx.mark(3, h.x, h.z, r * 1.15, '#4a90b8', .42 * k, s % 1); fx.mark(1, h.x, h.z, r, '#c8f0ff', .3 * k); }
  else if (rune === 'hour') { fx.mark(1, h.x, h.z, r * 1.05, c1, .8 * k, 0, -t); fx.mark(4, h.x, h.z, r, c1, .35 * k); }
  else { fx.mark(3, h.x, h.z, r * 1.1, c1, .6 * k, s % 1); fx.mark(1, h.x, h.z, r, c1, .4 * k); }
  fx.light(h.x, 1.3, h.z, c1, 3.4 * k); }

// ---- lightning between two points, thin and jagged
const zig = (x, y, z, X, Y, Z, col, w, a, seed) => { const n = 7; let px = x, py = y, pz = z; for (let i = 1; i <= n; i++) { const k = i / n, j = i < n ? 1 : 0, nx = x + (X - x) * k + (Math.sin(seed * 7 + i * 5.3) * .22) * j, ny = y + (Y - y) * k + (Math.sin(seed * 3 + i * 3.1) * .22) * j, nz = z + (Z - z) * k + (Math.cos(seed * 5 + i * 4.7) * .22) * j; for (let q = 0; q < 3; q++) { const u = q / 3; fx.glow(px + (nx - px) * u, py + (ny - py) * u, pz + (nz - pz) * u, w * 2.6, col, a * .5); fx.glow(px + (nx - px) * u, py + (ny - py) * u, pz + (nz - pz) * u, w, '#ffffff', a); } px = nx; py = ny; pz = nz; } };

export function draw() {
  if (!G.on && !G.dying && !(G.P && G.P.hp <= 0)) return; const P = G.P, t = G.t, dt = G.pause ? 0 : (G.dtFx || .016), run = S.run;
  if (P && P.hp <= 0) { G.t += .016; }
  if (G.tap) { fx.mark(1, G.tap.x, G.tap.z, .62 + .05 * Math.sin(t * 10), '#ff9a4c', .8, 0, t * 2); }
  if (P) {
    drawHero(P, t, dt); const col = G.tipCol || '#ffb060';
    if (P.focus) { fx.mark(1, P.x, P.z, 1.25, '#5ab8ff', .85, 0, t); fx.mark(4, P.x, P.z, 1.7, '#3a90ff', .4); for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1, a = t * 2 + i * 2.1; fx.glow(P.x + Math.sin(a) * .7 * (1 - u * .5), u * 2.1, P.z + Math.cos(a) * .7 * (1 - u * .5), .13, '#9ad8ff', 1 - u); } fx.light(P.x, 1.2, P.z, '#5ab8ff', 4); }
    // where the next spell will fly
    if (G.aimA != null && !P.dash && P.hp > 0) fx.mark(7, P.x + Math.sin(G.aimA) * 3.1, P.z + Math.cos(G.aimA) * 3.1, .20, col, .22, 1, G.aimA, 11);
    if (P.ward) { const F = WARDS[P.ward.rune] || WARDS.wind, wc = RUNES[P.ward.rune || 'wind'].col; for (let i = 0; i < P.ward.n; i++) { const a = t * 2.6 + i / P.ward.n * TAU, x = P.x + Math.sin(a) * 1.05, z = P.z + Math.cos(a) * 1.05; RD.spun(F[0], x, 1.0 + .1 * Math.sin(t * 3 + i), z, 0, a + PI / 2, 0, F[1]); fx.glow(x, 1.0, z, .28, wc, .5); } fx.mark(2, P.x, P.z, 1.25, wc, .45); }
    if (P.skin > 0) { const sr = P.skinRune || 'stone', k = Math.min(1, P.skin * 2); for (let i = 0; i < 5; i++) { const a = -t * 1.5 + i / 5 * TAU; RD.spun(sr === 'stone' ? 'x_shard' : sr === 'frost' ? 'x_glass' : sr === 'gold' ? 'x_coin' : sr === 'brass' ? 'x_hex' : 'x_shard', P.x + Math.sin(a) * .85, .9 + .25 * Math.sin(t * 2 + i * 2), P.z + Math.cos(a) * .85, sr === 'gold' ? PI / 2 : 0, a, 0, (sr === 'brass' ? 1.1 : 1.25) * k, sr === 'brass' ? cc('#ffcf70') : null); } fx.mark(1, P.x, P.z, 1.1, RUNES[sr].col, .5 * k, 0, -t * .6); }
    if (P.recall) { const k = 1 - P.recall / 2.5; fx.mark(1, P.x, P.z, .5 + k * 1.3, '#ffd34d', .9, 0, t * 2); fx.beam(P.x, P.z, 5 * k + .5, '#ffcf5a', .5 + .3 * k); fx.light(P.x, 1.5, P.z, '#ffd34d', 6 * k + 2); }
    if (P.burn) VFX.burning(P.x, .2, P.z, .6, '#ff7a2a', dt);
    if (P.mend) { fx.mark(1, P.x, P.z, 1.0, '#ff6a8a', .6, 0, t); if (R0() < dt * 14) VFX.rise(P.x, P.z, .6, '#ff7a94'); }
    if (P.rage > 0) fx.mark(4, P.x, P.z, 1.6, '#d0303a', .6);
    if (P.cyc) { const F = ORBIT[P.cyc.rune] || ORBIT.wind, oc = RUNES[P.cyc.rune || 'wind'].col, k = Math.min(1, P.cyc.t * 2); for (let i = 0; i < P.cyc.n; i++) { const a = t * 4 + i / P.cyc.n * TAU, x = P.x + Math.sin(a) * 1.9, z = P.z + Math.cos(a) * 1.9; RD.spun(F[0], x, .85, z, F[2] === 1 ? t * 9 + i : 0, F[2] === 2 ? t * 12 : a + PI / 2, F[2] === 3 ? t * 12 : 0, F[1] * 1.2 * k); fx.glow(x, .85, z, .55, oc, .5 * k); if (R0() < dt * 9) VFX.mote(x, .85, z, oc); } fx.mark(2, P.x, P.z, 2.35, oc, .4 * k); fx.light(P.x + Math.sin(t * 4) * 1.9, 1, P.z + Math.cos(t * 4) * 1.9, oc, 3); }
  }
  // falling things, and where they will land
  for (const m of G.met) { const k = 1 - m.t / m.T, u = 1 - k, x = m.x + u * 3, y = .3 + u * 12, z = m.z - u * 2, star = m.rune === 'star', br = m.rune === 'brass'; fx.mark(0, m.x, m.z, m.r, m.col, .75, k); if (star) RD.spun('x_star', x, y, z, t * 6, t * 4, 0, 4.2); else if (br) RD.spun('x_rivet', x, y, z, 1.3, 0, t * 9, 5); else RD.spun('x_meteor', x, y, z, t * 3 + m.x, m.z, 0, 1.0 + m.r * .15); fx.glow(x, y, z, star ? 1.0 : 1.7, m.col, .8); VFX.trail({ x, y, z, size: .8, vx: 0, vz: 0, rune: star ? 'star' : br ? 'brass' : 'flame' }, dt * 1.6); fx.light(m.x, 2, m.z, m.col, 6 * k); }
  for (const w of G.wells) { const c = w.rune === 'flame' ? '#ff8a4a' : '#9a7aff', k = Math.min(1, (3 - w.t) * 3) * Math.min(1, w.t * 3); fx.mark(1, w.x, w.z, w.r, c, .5 * k, 0, -t * 1.4); fx.mark(1, w.x, w.z, w.r * .55, '#e8dcff', .5 * k, 0, t * 2); fx.mark(3, w.x, w.z, w.r * .45, '#1a0a3a', .9 * k, .3); for (let i = 0; i < 3; i++) { const u = 1 - (t * .8 + i / 3) % 1; fx.mark(2, w.x, w.z, w.r * u, c, (1 - u) * .8 * k); } RD.spun('x_swirl', w.x, 0, w.z, 0, -t * 6, 0, 2.2 * k, cc('#b9a6ff')); fx.glow(w.x, 1.1, w.z, .9, c, .9 * k); fx.glow(w.x, 1.1, w.z, .35, '#ffffff', k); if (R0() < dt * 26) VFX.suck(w.x, w.z, w.r, c); fx.light(w.x, 1.4, w.z, c, 9 * k); }
  // a burning forest: flames on the trees nearest you
  if (G.map && G.map.fires && P) { let n = 0; for (const f of G.map.fires) { if (Math.abs(f.x - P.x) > 17 || f.z - P.z > 9 || P.z - f.z > 19 || n > 34) continue; n++; VFX.burning(f.x + Math.sin(t * 5 + f.x) * .12, (f.y || 0) + f.s * .7, f.z, f.s * (.7 + .2 * Math.sin(t * 9 + f.z)), '#ff7a2a', dt * .5); } }
  for (const b of G.beams) { const dx = Math.sin(b.a), dz = Math.cos(b.a); if (b.warm > 0) fx.mark(7, b.x + dx * b.len / 2, b.z + dz * b.len / 2, b.w * .8, '#ff4a3a', .75, 1 - b.warm / .8, b.a, b.len / 2 / (b.w * .8)); else { for (let i = 1; i <= 22; i++) { const q = i / 22 * b.len; fx.glow(b.x + dx * q, 1.2, b.z + dz * q, .62, ['#ff9ad8', '#ffe28a', '#8affc8', '#8ad0ff'][i & 3], .55); fx.glow(b.x + dx * q, 1.2, b.z + dz * q, .26, '#ffffff', .9); } fx.wall(b.x + dx * b.len / 2, b.z + dz * b.len / 2, b.len, 1.5, b.a + PI / 2, '#a8ecff'); fx.mark(7, b.x + dx * b.len / 2, b.z + dz * b.len / 2, b.w * .8, '#8ae8ff', .6, 1, b.a, b.len / 2 / (b.w * .8)); fx.light(b.x + dx * 4, 1.2, b.z + dz * 4, '#9ae8f0', 7); } }
  if (HK.on && HK.f && HK.f.seen) drawFriend(HK.f, t, dt);
  // foes, and those who have just stopped being foes
  RD.drawFell(t, dt);
  for (const e of G.foes) { if (e.dead) continue; const ec = e.elite ? ELITE_AFFIX[e.aff].col : null; RD.foe(e, t, dt, ec ? cc(ec) : null); if (e.hidden) continue; const up = e.rise > 0 ? 0 : 1;
    if (e.elite) { fx.mark(1, e.x, e.z, e.r * 2.1, ec, .75 * up, 0, t * .8); if (R0() < dt * 7) VFX.rise(e.x, e.z, e.r, ec); }
    if (e.boss && FOES[e.type].kit !== 'wyrm') fx.mark(4, e.x, e.z, e.r * 2.6, '#000000', .0);
    if (e.burn) VFX.burning(e.x, .2, e.z, .55 * (e.scale || 1), '#ff7a2a', dt * .5); if (e.slowT > 0) { fx.mark(3, e.x, e.z, e.r * 1.7, '#8ab8ff', .5, e.x % 1); if (R0() < dt * 5) VFX.rise(e.x, e.z, e.r, '#cfe8ff'); }
    if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.09; RD.spun('x_star', e.x + Math.sin(a) * .42, (e.scale || 1) * 1.9 + .15, e.z + Math.cos(a) * .42, 0, a, 0, .75, cc('#ffe28a')); }
    if (e.rise > 0 && !e.hidden && R0() < dt * 20) VFX.dust(e.x, e.z, e.r); 
    if (FOES[e.type].spawner) { const near = e.cd < .8 && e.aggro ? 1 - e.cd / .8 : 0; fx.mark(1, e.x, e.z, 1.7, '#b48cff', .55 + near * .4, 0, t * (.5 + near * 3)); if (near) fx.glow(e.x, .8, e.z, 1.2 * near, '#b48cff', .6 * near); } }
  if (G.taunt) { const Q = G.taunt; Q.ph2 = ((Q.ph2 || 0) + dt * RD.stride('p_bookmaker', 2.4)) % 64; RD.figure('p_bookmaker', { x: Q.x, z: Q.z, ry: Q.face, t, ph: Q.ph2, mv: Q.mv, at: Q.at > 0 ? 1 - Q.at : -1, act: 'cheer' }); fx.mark(1, Q.x, Q.z, .85, '#c8a03a', .7, 0, t * .5); }
  if (G.ally) { const A = G.ally; if (!(A.down > 0)) { A._ph = ((A._ph || 0) + dt * RD.stride('p_' + A.id, 4.6)) % 64; A._mv = (A._mv || 0) + ((A.mv ? 1 : 0) - (A._mv || 0)) * Math.min(1, dt * 9); fx.mark(1, A.x, A.z, .72, A.hp > .5 ? '#9be36b' : A.hp > .25 ? '#ffd27a' : '#ff4a3a', .6, 0, t * .6); RD.figure('p_' + A.id, { x: A.x, z: A.z, ry: A.face, t, seed: .4, ph: A._ph, mv: A._mv, at: A.at > 0 ? 1 - A.at : -1, act: 'attack' }); }
    for (const o of A.orbs) { const k = 1 - o.t / o.T, x = o.x0 + (o.x - o.x0) * k, y = 1.3 + Math.sin(k * PI) * 1.6 - k * .6, z = o.z0 + (o.z - o.z0) * k; RD.spun('x_fire', x, y, z, 0, Math.atan2(o.x - o.x0, o.z - o.z0), t * 9, 1.7); fx.glow(x, y, z, .7, '#ff8a3c', .8); fx.mark(0, o.x, o.z, o.r, '#ff8a3c', .4, k); VFX.trail({ x, y, z, size: .4, vx: 0, vz: 0, rune: 'flame' }, dt); } }
  if (G.fam) { const f = G.fam, d = Math.hypot(f.x - (f.lx ?? f.x), f.z - (f.lz ?? f.z)); if (d > .002) f.face = Math.atan2(f.x - f.lx, f.z - f.lz); if (f.aimA != null && f.t > 0 && f.at > 0) f.face = f.aimA; f.lx = f.x; f.lz = f.z; f.at = Math.max(0, (f.at || 0) - dt * 2.4); const walker = f.kind === 'sapling' || f.kind === 'pebble' || f.kind === 'cat' || f.kind === 'mimic', m = Math.min(1, d / Math.max(.001, dt) / 2); f.ph = ((f.ph || 0) + dt * (walker ? RD.stride('fam_' + f.kind, 2 * m) : .9)) % 64; RD.figure('fam_' + f.kind, { x: f.x, y: walker ? 0 : .35 + Math.sin(t * 2.6) * .12, z: f.z, ry: f.face || 0, t, ph: f.ph, mv: walker ? m : .8, at: f.at > 0 ? 1 - f.at : -1, glow: 1.4, sway: .1 }); const fc = f.col || '#ffffff'; fx.glow(f.x, .9, f.z, .5, fc, .22); fx.light(f.x, 1.2, f.z, fc, 1.6); }
  // everything in the air
  for (const s of G.shots) drawShot(s, t, dt);
  for (const h of G.hz) drawHazard(h, t, dt);
  for (const b of G.bolts || []) { const k = b.t / .28, w = b.k || 1; zig(b.x + Math.sin(b.s) * 1.2, 9, b.z - 1.5, b.x, .1, b.z, '#8ac0ff', .10 * w, k, b.s + Math.floor(t * 30)); fx.glow(b.x, .4, b.z, 1.9 * k * w, '#bfe0ff', .8); fx.mark(4, b.x, b.z, 2.6 * w, '#8ac0ff', .8 * k); fx.light(b.x, 2, b.z, '#bfe0ff', 14 * k * w); }
  // a wave: a wall of water, with foam along the foot of it
  for (const s of G.shots) if (s.wave && s.enemy) { const a = Math.atan2(s.vx, s.vz); fx.wall(s.x, s.z, 1.05, 1.15 + .2 * Math.sin(t * 9 + s.x * 2 + s.z), a, '#1e96ff'); fx.wall(s.x, s.z, 1.05, .5, a, '#d8f8ff'); fx.glow(s.x, .2, s.z, .42, '#e8fbff', .5); if (R0() < dt * 3) VFX.mote ? VFX.rise(s.x, s.z, .3, '#d8f4ff') : 0; }
  // danger on the ground
  for (const q of G.tele) { const k = 1 - q.t / q.T, c = q.col || '#ff4a3a'; if (q.circle) fx.mark(0, q.x, q.z, q.r, c, q.dmg ? 1 : .55, k); else if (q.line) fx.mark(7, q.x + Math.sin(q.a) * q.len / 2, q.z + Math.cos(q.a) * q.len / 2, q.w * .6, '#ff4a3a', .95, k, q.a, q.len / 2 / (q.w * .6)); else if (q.cone) fx.mark(6, q.x, q.z, q.r, '#ff4a3a', k, 1.05, q.a); }
  VFX.draw(t);
  for (const p of G.parts) { const k = p.t / p.T; if (p.chunk) { fx.chunk(p.x, p.y, p.z, p.s * Math.min(1, k * 3), p.col, p.rx, p.ry); continue; } if (p.stain) { fx.stain(p.x, p.z, p.r, p.col, Math.min(1, k * 2)); continue; } if (p.ring) { const r = p.r + (p.R - p.r) * (1 - k * k); fx.mark(2, p.x, p.z, r * 1.06, p.col, Math.min(.7, k)); } else if (p.zap) zig(p.x, 1.1, p.z, p.x2, 1, p.z2, p.col, .07, k, p.sd ??= R0() * 99); else fx.glow(p.x, p.y, p.z, (p.s * k + .02) * 1.7, p.col, 1); }
  // what they dropped
  for (const d of G.drops) { const bob = Math.sin(t * 3.4 + d.x) * .08; if (P && (Math.abs(d.x - P.x) > 20 || Math.abs(d.z - P.z) > 24)) continue;
    if (d.kind === 'xp') { RD.spun('x_gem', d.x, .34 + bob, d.z, 0, t * 2 + d.x, .15, .26); fx.glow(d.x, .34 + bob, d.z, .34, '#4aa8ff', .5); }
    else if (d.kind === 'heal') { RD.thing('heart', d.x, .25 + bob, d.z, t * 1.6, .9); fx.mark(4, d.x, d.z, .8, '#ff3a4a', .6); fx.glow(d.x, .5 + bob, d.z, .5, '#ff4a4a', .35); }
    else if (d.kind === 'gold') { const rest = d.t > .5 && !d.pull; RD.spun('x_coin', d.x, rest ? .08 : .3, d.z, rest ? .12 : t * 11 + d.x, d.x * 7, 0, .95); if ((t * .7 + d.x) % 1 < .12) fx.spark(d.x, .16, d.z, .22, '#fff0b0', 1); }
    else if (d.kind === 'item') { const c = RARE[d.it.rar], big = d.it.rar >= 2; fx.beam(d.x, d.z, big ? 4.6 : 2.6, c, big ? .22 : .13); fx.mark(1, d.x, d.z, big ? .95 : .7, c, .7, 0, t * .7); RD.thing(DROPS[d.it.slot] || 'egg', d.x, .12 + bob, d.z, t * .9, d.it.slot === 'weapon' ? .62 : .95); fx.glow(d.x, .4, d.z, .7, c, .28); if (big) fx.light(d.x, 1.2, d.z, c, 3); }
    else if (d.kind === 'tablet') { RD.thing('tablet', d.x, .1 + bob, d.z, t * .8, 1); fx.beam(d.x, d.z, 3.4, '#ffd27a', .16); fx.mark(1, d.x, d.z, .85, '#ffd27a', .7, 0, t); }
    else if (d.kind === 'egg') { RD.thing('egg', d.x, .02, d.z, t * .4, 1 + .03 * Math.sin(t * 9)); fx.beam(d.x, d.z, 3.4, '#c8ffb0', .16); fx.mark(1, d.x, d.z, .85, '#c8ffb0', .7, 0, t); } }
  for (const c of G.chests) { RD.thing(c.open ? 'chesto' : 'chest', c.x, 0, c.z, 0, c.rich ? 1.25 : 1.0); if (!c.open) { fx.mark(4, c.x, c.z, c.rich ? 1.7 : 1.2, '#ffc050', .35 + .1 * Math.sin(t * 2 + c.x)); if ((t * .5 + c.x) % 1 < .1) fx.spark(c.x + .2, .8, c.z + .3, .4, '#fff0b0', 1); } }
  if (G.stair) { const c = G.stair.home ? '#ffd34d' : '#6affe0'; RD.thing('stair', G.stair.x, 0, G.stair.z, 0, 1); fx.mark(1, G.stair.x, G.stair.z, 2.1, c, .75, 0, t * .4); fx.light(G.stair.x, 1.6, G.stair.z + .4, c, 6); if (R0() < dt * 6) VFX.rise(G.stair.x, G.stair.z, 1.2, c); }
  // a sealed room: spikes of rune light across every way out
  if (G.active) { const Wd = G.map.W; G.sealT = Math.min(1, (G.sealT || 0) + dt * 3); for (const k of G.active.ring) { const x = k % Wd, z = Math.floor(k / Wd); if ((x + z) % 2 || P && (Math.abs(x - P.x) > 20 || Math.abs(z - P.z) > 24)) continue; RD.thing('x_spike', x + .5, -1.3 * (1 - G.sealT), z + .5, x * 1.7 + z, 1.15 + .1 * Math.sin(x * 3 + z), cc('#9a6aff'), 1.6 + .5 * Math.sin(t * 4 + x)); fx.glow(x + .5, .8, z + .5, .7, '#8a5aff', .22); } } else G.sealT = 0;
}

function drawShot(s, t, dt) { s.age = (s.age || 0) + dt; const k = s.age < .16 && s.tp ? (1 - s.age / .16) ** 2 : 0, x = s.x + (k ? s.tp[0] * k : 0), z = s.z + (k ? s.tp[2] * k : 0), y = .9 + (k ? s.tp[1] * k : 0), a = Math.atan2(s.vx, s.vz) || s.ry || 0, sd = s.sd ??= R0() * 9, sz = s.size || .3;
  if (s.enemy) { if (s.wave) return; const F = EFLY[s.col]; if (F) { fly(F, x, y, z, a, sz, t, sd); fx.glow(x, y, z, sz * 2.4, s.col, .6); } else { RD.spun('x_orb', x, y, z, t * 5 + sd, a, 0, sz * 1.25, cc(s.col), 1.3); fx.glow(x, y, z, sz * 3, s.col, .65); } fx.mark(4, x, z, sz * 2.6, s.col, .5); if (R0() < dt * 24) VFX.mote(x, y, z, s.col); fx.light(x, y, z, s.col, 2.2); return; }
  const F = FLY[s.sp], col = s.col;
  if (s.storm) { for (let i = 0; i < 9; i++) { const q = t * (5 + i % 3) + i * .698 + sd, h = .2 + (i % 5) * .45, r = s.size * (.35 + h * .28); RD.spun('x_shard', x + Math.sin(q) * r, h, z + Math.cos(q) * r, q * 2, q, 0, .9 + (i % 3) * .3); fx.smoke(x + Math.sin(q + .5) * r, h + .2, z + Math.cos(q + .5) * r, .8, '#b89a6a', .34, i + sd); } RD.spun('x_swirl', x, 0, z, 0, -t * 9, 0, s.size * 2.2, cc('#e8c890'), .6); fx.mark(2, x, z, s.size * 1.5, '#d8b070', .5); fx.light(x, 1, z, '#d8b070', 4); return; }
  if (F) fly(F, x, y, z, s.cres ? s.ry ?? a : a, sz, t, sd);
  if (s.cres || s.sp === 'shout') { const n = Math.min(5, 2 + (sz * 2 | 0)); for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 1.8, q = (s.ry ?? a), cx = x + Math.cos(q) * u * sz * .55 - Math.sin(q) * Math.abs(u) * sz * .2, cz = z - Math.sin(q) * u * sz * .55 - Math.cos(q) * Math.abs(u) * sz * .2; fx.glow(cx, y, cz, .34, col, .5); if (R0() < dt * 16) VFX.mote(cx, y, cz, col); } fx.light(x, 1, z, col, 5); }
  else if (s.streak) { const sp = Math.hypot(s.vx, s.vz) || 1; for (let i = 0; i < 7; i++) { const q = i * .34; fx.glow(x - s.vx / sp * q, y, z - s.vz / sp * q, sz * (1.5 - i * .17), i ? col : '#ffffff', .8 - i * .1); } fx.mark(4, x, z, 1.1, col, .4); fx.light(x, 1, z, col, 6); }
  else { fx.glow(x, y, z, Math.min(1.1, sz * 2.4), col, .42); fx.mark(4, x, z, Math.min(1.6, sz * 3.4), col, .26); fx.light(x, y + .5, z, col, 3 + Math.min(.5, sz) * 5); }
  s.y = y; VFX.trail(s, dt); }
