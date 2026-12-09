// Wayfarer: a look for each land (Build 7.2). The Vale keeps its timber, plaster and thatch. Everywhere else builds
// from what it has:
//   port    the Salt Coast: whitewashed stone, steep blue slate, copper gone green, sea-blue shutters, painted doors,
//           chimney pots, a balcony on anything with an upstairs, nets and floats on the wall
//   adobe   the Red Reach: sun-baked mud, flat roofs behind a parapet, roof-beams poking out of the wall, small deep
//           windows with turquoise frames, a plank porch, a ladder to the roof, strings of red peppers
//   temple  the Thornwild: stepped stone gone green at the edges, a flat roof with a carved comb, a red doorway wider
//           at the foot than the head, banners, broad steps, vines
//   basalt  the Cinderlands: walls of black six-sided columns, a tilted slab for a roof, bronze doors, slit windows
//           with the forge-light behind them, and the glow coming up through the cracks at the foot of the wall
// Every kit keeps the door where the plain house has it (middle of the front, or o.doorX), so doors still line up.
import { TILE } from './atlas.js';
import { hash2, TAU } from './core.js';

const shade = (c, k) => { const r = Math.min(255, (c >> 16 & 255) * k), g = Math.min(255, (c >> 8 & 255) * k), b = Math.min(255, (c & 255) * k); return (r << 16) | (g << 8) | b; };
const pick = (a, s) => a[(Math.abs(s) * a.length) | 0];
function port(gb, o) {
  const w = o.w, d = o.d, fl = o.floors || 1, hh = o.h || 3, h = hh * fl, base = .7, H1 = base + h, sd = hash2(w * 7.1 + (o.seed || 0), d * 3.3, 4), dx = o.doorX ?? 0, zf = d / 2;
  const wall = pick([0xf4f1e8, 0xf0ece0, 0xe8eef0, 0xf6ead8], sd), slate = pick([0x4a6078, 0x3f5a70, 0x566a86, 0x486a74], hash2(w, d, 9)), blue = pick([0x2f6fb0, 0x2a8a9a, 0x3a5a9a], hash2(d, w, 2)), doorC = pick([0x2f6fb0, 0xc8443a, 0xe8b830, 0x2a8a6a, 0xf0f0e8], hash2(w + d, sd * 9, 6)), cop = 0x4aa890;
  gb.box(w + .5, base, d + .5, { p: [0, base / 2, 0], col: [0x4a5058, 0x7a8088], tile: TILE.stone, uvS: .45 });
  gb.box(w, h, d, { p: [0, base + h / 2, 0], col: [shade(wall, .82), wall], tile: TILE.plaster, uvS: .3 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < Math.floor(h / .55); i++) gb.box(i % 2 ? .5 : .34, .42, i % 2 ? .34 : .5, { p: [sx * (w / 2 - .02), base + .3 + i * .55, sz * (d / 2 - .02)], col: [0x8a909a, 0xb4bac4] });
  gb.box(w + .12, .22, d + .12, { p: [0, H1 - .2, 0], col: blue });
  if (fl > 1) gb.box(w + .1, .14, d + .1, { p: [0, base + hh, 0], col: 0xb4bac4 });
  // steep slate roof, copper ridge, two pots
  const over = .45, s = d / 2 + over, rh = s * 1.25, sl = Math.hypot(s, rh) + .1, th = Math.atan2(rh, s), rc = [shade(slate, .75), slate];
  const roofOn = (rw, rd) => { const s2 = rd / 2 + over, sl2 = Math.hypot(s2, rh) + .1, th2 = Math.atan2(rh, s2); for (const sg of [1, -1]) gb.box(rw + over * 2, .18, sl2, { p: [0, H1 + rh / 2, sg * s2 / 2], r: [sg * th2, 0, 0], col: rc, tile: TILE.shingle, uvS: .7 }); gb.box(rw + over * 2 + .1, .16, .26, { p: [0, H1 + rh + .04, 0], col: cop }); for (const sx of [1, -1]) gb.poly([[sx * rw / 2 * .99, H1 - .05, rd / 2], [sx * rw / 2 * .99, H1 - .05, -rd / 2], [sx * rw / 2 * .99, H1 + rh, 0]], { col: shade(wall, .92), ds: 1 }); };
  if (o.gable) { gb.push(0, 0, 0, Math.PI / 2); roofOn(d, w); gb.pop(); } else roofOn(w, d);
  if (o.chimney !== false) { const cx = w * .28, cz = o.gable ? 0 : -d * .18; gb.box(.9, rh + 1.1, .7, { p: [cx, H1 + rh * .55, cz], col: [shade(wall, .8), wall] }); gb.box(1.05, .14, .85, { p: [cx, H1 + rh * .55 + (rh + 1.1) / 2, cz], col: 0x8a909a }); for (const k of [-1, 1]) gb.cyl(.13, .16, .5, 7, { p: [cx + k * .24, H1 + rh * .55 + (rh + 1.1) / 2 + .3, cz], col: [0xa8553a, 0xd0764e] }); }
  gb.cyl(.03, .03, .9, 4, { p: [-w * .3, H1 + rh + .5, 0], col: 0x2a2a30 }); gb.box(.5, .2, .03, { p: [-w * .3 + .2, H1 + rh + .85, 0], col: cop });
  // door: painted, with a stone arch and a ship's lantern
  gb.box(1.9, 2.6, .34, { p: [dx, base + 1.25, zf], col: [0x8a909a, 0xb4bac4] }); gb.cyl(.95, .95, .34, 10, { p: [dx, base + 2.5, zf], r: [Math.PI / 2, 0, 0], col: 0xb4bac4 }); gb.plane(1.3, 2.2, { p: [dx, base + 1.1, zf + .18], col: doorC, tile: TILE.door, uvFit: 1 });
  gb.box(2.2, .25, 1, { p: [dx, .13, d / 2 + .7], col: 0x7a8088 }); gb.box(1.8, .25, .6, { p: [dx, .38, d / 2 + .45], col: 0x7a8088 }); gb.box(1.6, .25, .3, { p: [dx, .6, d / 2 + .3], col: 0x7a8088 });
  gb.box(.06, .06, .45, { p: [dx + 1.2, base + 2.45, zf + .3], col: 0x2a2a30 }); gb.cyl(.13, .13, .3, 6, { p: [dx + 1.2, base + 2.2, zf + .5], col: 0xfff0b0, glow: 1 }); gb.cone(.18, .14, 6, { p: [dx + 1.2, base + 2.42, zf + .5], col: cop });
  // tall windows, blue shutters
  const win = (x, y, z, ry) => { gb.push(x, y, z, ry); gb.box(.95, 1.5, .2, { col: 0xf8f8f4 }); gb.plane(.7, 1.25, { p: [0, 0, .11], col: 0xfff6e0, tile: TILE.window, uvFit: 1, glow: 1 }); for (const sx of [-1, 1]) gb.box(.4, 1.45, .07, { p: [sx * .7, 0, .07], col: blue, tile: TILE.planks, uvS: 1.5 }); gb.box(1.1, .1, .28, { p: [0, -.8, .12], col: 0xb4bac4 }); gb.pop(); };
  const nf = o.win ?? (w > 8 ? 2 : 1);
  for (let f = 0; f < fl; f++) { const y = base + hh * .58 + f * hh; for (let i = 0; i < nf; i++) { const x = (i === 0 ? -1 : 1) * (w * .5 - 1.4) * (nf === 1 ? (dx > 0 ? -1 : 1) : 1); if (f === 0 && Math.abs(x - dx) < 1.7) continue; win(x, y, d / 2 + .01, 0); } if (f > 0 && Math.abs(dx) < 1) win(0, y, d / 2 + .01, 0); win(w / 2 + .01, y, d * .12, Math.PI / 2); win(-w / 2 - .01, y, -d * .12, -Math.PI / 2); if (w > 7) win(w * .2, y, -d / 2 - .01, Math.PI); }
  // an upstairs gets a balcony over the door
  if (fl > 1) { const by = base + hh + .05; gb.box(2.6, .14, 1.1, { p: [dx, by, zf + .55], col: 0x6a5a48 }); for (const sx of [-1, 1]) gb.box(.1, .5, .1, { p: [dx + sx * 1.2, by - .3, zf + .9], r: [.5, 0, 0], col: 0x4a3a30 }); for (let i = -3; i <= 3; i++) gb.box(.05, .7, .05, { p: [dx + i * .4, by + .4, zf + 1.05], col: 0x2a2a30 }); gb.box(2.6, .06, .06, { p: [dx, by + .78, zf + 1.05], col: 0x2a2a30 }); }
  // things a port leaves on its walls
  if (sd < .6) { const sx = w / 2 + .06; for (let i = 0; i < 3; i++) gb.sph(.16, 6, 5, { p: [sx, base + 1 + i * .38, -d * .3 + (i % 2) * .2], col: [0xc8443a, 0xe8b830, 0xf0f0e8][i] }); gb.plane(1.6, 1.4, { p: [sx + .01, base + 1.4, -d * .05], r: [0, Math.PI / 2, 0], col: 0x7a6a50, tile: TILE.planks, uvS: 2.5, ds: 1 }); }
  if (o.sign) { gb.box(.08, .08, 1.0, { p: [dx - 1.35, base + 2.9, zf + .5], col: 0x2a2a30 }); gb.box(.06, .7, .9, { p: [dx - 1.35, base + 2.45, zf + .7], col: o.sign, tile: TILE.planks, uvS: 1.4 }); }
  if (o.tower) { const tx = -w * .28, tz = -d * .3, tH = H1 + rh + 3.5; gb.cyl(1.5, 1.7, tH, 10, { p: [tx, tH / 2, tz], col: [shade(wall, .8), wall], tile: TILE.plaster, uvS: .3 }); gb.sph(1.55, 10, 7, { p: [tx, tH, tz], s: [1, .8, 1], col: [shade(cop, .8), cop] }); gb.cyl(.04, .04, 1.2, 4, { p: [tx, tH + 1.6, tz], col: 0x2a2a30 }); }
  return { H1, rh };
}
function adobe(gb, o) {
  const w = o.w, d = o.d, fl = o.floors || 1, hh = (o.h || 3) * .95, h = hh * fl, base = .25, H1 = base + h, sd = hash2(w * 5.3 + (o.seed || 0), d * 2.1, 3), dx = o.doorX ?? 0, zf = d / 2;
  const mud = pick([0xe8a868, 0xf0b878, 0xdc9858, 0xf4c488], sd), tq = 0x3aa8a0, wood = 0x7a5a3a;
  const round = v => { const t = v.y / h + .5; v.x *= 1.06 - t * .1; v.z *= 1.06 - t * .1; };
  gb.box(w + .3, base, d + .3, { p: [0, base / 2, 0], col: shade(mud, .7) });
  gb.box(w, h, d, { p: [0, base + h / 2, 0], col: [shade(mud, .86), mud], uvS: .22, def: round });
  // parapet round a flat roof
  const pw = w * .965, pd = d * .965; gb.box(pw, .5, .34, { p: [0, H1 + .2, pd / 2 - .17], col: mud }); gb.box(pw, .5, .34, { p: [0, H1 + .2, -pd / 2 + .17], col: mud }); gb.box(.34, .5, pd, { p: [pw / 2 - .17, H1 + .2, 0], col: mud }); gb.box(.34, .5, pd, { p: [-pw / 2 + .17, H1 + .2, 0], col: mud });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gb.box(.5, .3, .5, { p: [sx * (pw / 2 - .25), H1 + .58, sz * (pd / 2 - .25)], col: mud });
  gb.box(pw - .6, .06, pd - .6, { p: [0, H1 - .02, 0], col: shade(mud, .65) });
  for (let f = 1; f <= fl; f++) for (let i = 0; i < Math.floor(w / 1.1); i++) gb.cyl(.09, .09, .7, 6, { p: [-w / 2 + .7 + i * 1.1, base + hh * f - .35, zf + .2], r: [Math.PI / 2, 0, 0], col: [shade(wood, .7), wood] });
  // plank porch across the front
  const py = base + Math.min(hh, 2.7); for (const sx of [-1, 1]) gb.cyl(.1, .11, py, 6, { p: [sx * (w / 2 - .3), py / 2, zf + 1.7], col: [shade(wood, .7), wood] }); gb.box(w + .3, .1, 1.9, { p: [0, py + .02, zf + .9], r: [.12, 0, 0], col: [shade(wood, .8), 0xa8845a], tile: TILE.planks, uvS: .8 }); gb.box(w + .3, .12, .12, { p: [0, py - .1, zf + 1.7], col: wood });
  gb.box(w + .2, .14, 1.9, { p: [0, .09, zf + .95], col: [0x8a6a48, 0xa8845a], tile: TILE.planks, uvS: .8 });
  gb.box(1.6, 2.3, .3, { p: [dx, base + 1.1, zf], col: shade(mud, .6) }); gb.plane(1.25, 2.05, { p: [dx, base + 1.02, zf + .16], col: pick([0x8a6a48, tq, 0xa8553a], hash2(w, d, 5)), tile: TILE.door, uvFit: 1 });
  gb.cyl(.1, .12, .28, 6, { p: [dx + 1.1, py - .3, zf + 1.6], col: 0xfff0b0, glow: 1 });
  const win = (x, y, z, ry) => { gb.push(x, y, z, ry); gb.box(.95, .95, .3, { p: [0, 0, -.06], col: shade(mud, .55) }); gb.box(.82, .82, .08, { p: [0, 0, .06], col: tq }); gb.plane(.62, .62, { p: [0, 0, .11], col: 0xffe8b0, tile: TILE.window, uvFit: 1, glow: 1 }); gb.pop(); };
  const nf = o.win ?? (w > 8 ? 2 : 1);
  for (let f = 0; f < fl; f++) { const y = base + hh * .6 + f * hh; for (let i = 0; i < nf; i++) { const x = (i === 0 ? -1 : 1) * (w * .5 - 1.5) * (nf === 1 ? (dx > 0 ? -1 : 1) : 1); if (f === 0 && Math.abs(x - dx) < 1.6) continue; win(x, y, d / 2 * .99, 0); } win(w / 2 * .99, y, d * .12, Math.PI / 2); win(-w / 2 * .99, y, -d * .12, -Math.PI / 2); }
  // ladder to the roof, and peppers drying
  { const lx = -w / 2 - .25, lz = -d * .2; for (const k of [-1, 1]) gb.box(.07, H1 + .9, .07, { p: [lx - .12, (H1 + .9) / 2, lz + k * .3], r: [0, 0, -.13], col: wood }); for (let i = 1; i < Math.floor(H1 / .45) + 1; i++) gb.box(.06, .06, .62, { p: [lx - .23 + i * .058, i * .45, lz], col: wood }); }
  if (sd > .35) for (let i = 0; i < 5; i++) gb.box(.09, .26 - (i % 2) * .06, .09, { p: [dx - 1.25, base + 2.0 - i * .19, zf + .12], col: i % 3 ? 0xc8322a : 0xe85a30 });
  if (o.chimney !== false) { gb.cyl(.3, .4, 1.1, 7, { p: [w * .28, H1 + .5, -d * .2], col: [shade(mud, .75), mud] }); }
  if (o.sign) { gb.box(.08, .08, 1.0, { p: [dx - 1.25, base + 2.75, zf + .5], col: 0x3a3a46 }); gb.box(.06, .7, .9, { p: [dx - 1.25, base + 2.3, zf + .7], col: o.sign, tile: TILE.planks, uvS: 1.4 }); }
  if (o.tower) { const tx = -w * .28, tz = -d * .3, tH = H1 + 3.5; gb.box(2.4, tH, 2.4, { p: [tx, tH / 2, tz], col: [shade(mud, .78), mud], tile: TILE.plaster, uvS: .22 }); gb.box(2.7, .3, 2.7, { p: [tx, tH, tz], col: mud }); gb.sph(.3, 8, 6, { p: [tx, tH - 1.0, tz], col: 0xd9a441 }); }
  return { H1, rh: .7 };
}
function temple(gb, o) {
  const w = o.w, d = o.d, fl = o.floors || 1, hh = o.h || 3, h = hh * fl, base = .9, H1 = base + h, sd = hash2(w * 3.7 + (o.seed || 0), d * 6.1, 7), dx = o.doorX ?? 0, zf = d / 2;
  const st = [0x7a8474, 0xb4bca4], moss = 0x5a8a4a, red = 0xb8402a, ban = o.owner === 'tahla' || o.kind === 'temple' && sd > .5 ? [0x5a6ac8, 0xe8e8f0] : pick([[0xe8b830, 0xc8443a], [0x2aa878, 0xe8b830], [0xc8443a, 0xf0e0b0]], sd);
  // three broad steps all round, then a battered wall
  for (let i = 0; i < 3; i++) gb.box(w + 1.8 - i * .6, .3, d + 1.8 - i * .6, { p: [0, .15 + i * .3, 0], col: [shade(st[0], .9), st[1]], tile: TILE.stone, uvS: .4 });
  const batter = v => { const t = v.y / h + .5; v.x *= 1.07 - t * .12; v.z *= 1.07 - t * .12; };
  gb.box(w, h, d, { p: [0, base + h / 2, 0], col: st, tile: TILE.stone, uvS: .38, def: batter });
  gb.box(w * .98, .22, d * .98, { p: [0, base + h * .62, 0], col: shade(st[1], .8) });
  // cornice with teeth, flat roof, and the comb on top
  gb.box(w * .98, .4, d * .98, { p: [0, H1 + .05, 0], col: [st[0], st[1]], tile: TILE.stone, uvS: .4 }); for (let i = 0; i < Math.floor(w / .8); i++) { gb.box(.4, .3, .25, { p: [-w * .47 + .4 + i * .8, H1 + .4, d * .47], col: st[1] }); gb.box(.4, .3, .25, { p: [-w * .47 + .4 + i * .8, H1 + .4, -d * .47], col: st[1] }); }
  const cw = w * .55, chh = Math.min(2.6, w * .28); gb.box(cw, chh, .5, { p: [0, H1 + .25 + chh / 2, -d * .1], col: st, tile: TILE.stone, uvS: .4 }); for (let i = 0; i < 3; i++) gb.box(cw * .16, chh * .4, .52, { p: [(i - 1) * cw * .3, H1 + .25 + chh * .55, -d * .1], col: 0x1a2018 }); gb.box(cw * 1.08, .2, .6, { p: [0, H1 + .3 + chh, -d * .1], col: st[1] });
  // the doorway: wider at the foot, painted red
  gb.poly([[dx - 1.15, base, zf + .04], [dx + 1.15, base, zf + .04], [dx + .8, base + 2.6, zf + .04], [dx - .8, base + 2.6, zf + .04]], { col: red, ds: 1 }); gb.poly([[dx - .8, base, zf + .08], [dx + .8, base, zf + .08], [dx + .55, base + 2.25, zf + .08], [dx - .55, base + 2.25, zf + .08]], { col: 0x161a14, ds: 1 }); gb.box(2.2, .3, .3, { p: [dx, base + 2.75, zf + .05], col: st[1] });
  for (const sx of [-1, 1]) { gb.box(.06, .06, .5, { p: [dx + sx * 1.7, base + 2.9, zf + .2], col: 0x3a2a20 }); gb.plane(.7, 2.1, { p: [dx + sx * 1.7, base + 1.8, zf + .42], col: [ban[1], ban[0]], ds: 1, sway: .3 }); gb.box(.75, .08, .04, { p: [dx + sx * 1.7, base + 2.85, zf + .42], col: 0xd9a441 }); }
  for (const sx of [-1, 1]) { gb.cyl(.22, .28, .7, 7, { p: [dx + sx * 2.5, base + .35, zf + .9], col: st }); gb.cone(.2, .5, 5, { p: [dx + sx * 2.5, base + .95, zf + .9], col: 0xffa030, glow: 2 }); }
  // slit windows and vines
  const win = (x, y, z, ry) => { gb.push(x, y, z, ry); gb.box(.5, 1.2, .2, { col: shade(st[0], .7) }); gb.plane(.28, .95, { p: [0, 0, .11], col: 0xffe090, glow: 1 }); gb.pop(); };
  for (let f = 0; f < fl; f++) { const y = base + hh * .55 + f * hh; win(w / 2 * .97, y, d * .15, Math.PI / 2); win(-w / 2 * .97, y, -d * .15, -Math.PI / 2); if (w > 7) { win(-(w * .5 - 1.4), y, d / 2 * .97, 0); win(w * .5 - 1.4, y, d / 2 * .97, 0); } }
  for (let i = 0; i < 6; i++) { const x = (hash2(i, w, 3) - .5) * w * .9, L = .6 + hash2(i, d, 4) * 1.8, side = hash2(i, sd * 9, 5) < .5; gb.box(.14, L, .08, { p: side ? [x, H1 - L / 2, d * .47 + .06] : [w * .47 + .06, H1 - L / 2, x * d / w], col: [moss, 0x8aba5a], sway: .2 }); }
  gb.box(w * .5, .05, d * .4, { p: [w * .1, H1 + .28, d * .15], col: moss });
  if (o.sign) { gb.box(.06, .7, .9, { p: [dx - 2.2, base + 2.2, zf + .5], col: o.sign, tile: TILE.planks, uvS: 1.4 }); }
  return { H1, rh: chh + .5 };
}
function basalt(gb, o) {
  const w = o.w, d = o.d, fl = o.floors || 1, hh = o.h || 3, h = hh * fl, base = .3, H1 = base + h, sd = hash2(w * 9.7 + (o.seed || 0), d * 1.3, 8), dx = o.doorX ?? 0, zf = d / 2, bz = 0xb8823a, glow = 0xff7a1a;
  const col = [0x24242a, 0x4a4a56], cr = .62;
  gb.box(w + .6, base, d + .6, { p: [0, base / 2, 0], col: [0x1a1a1e, 0x34343c] });
  gb.box(w - .5, h, d - .5, { p: [0, base + h / 2, 0], col: [0x1c1c22, 0x3a3a44] });
  // the wall is a row of columns, each its own height
  const colm = (x, z, i) => { const k = hash2(x * 3.1, z * 2.7, 6), ch = h * (.86 + k * .34); if (Math.abs(x - dx) < 1.1 && z > zf - .4) return; gb.cyl(cr, cr * 1.06, ch, 6, { p: [x, base + ch / 2, z], r: [0, k * 1.2, 0], col: [shade(col[0], .9 + k * .3), shade(col[1], .85 + k * .3)] }); };
  const nx = Math.max(3, Math.round(w / (cr * 1.75))), nz = Math.max(3, Math.round(d / (cr * 1.75)));
  for (let i = 0; i <= nx; i++) { const x = -w / 2 + w * i / nx; colm(x, zf - .1, i); colm(x, -zf + .1, i + 50); } for (let j = 1; j < nz; j++) { const z = -d / 2 + d * j / nz; colm(w / 2 - .1, z, j + 100); colm(-w / 2 + .1, z, j + 150); }
  // the glow in the cracks at the foot of it
  gb.box(w + .2, .1, .12, { p: [0, base + .06, zf + .52], col: glow, glow: 2 }); gb.box(w + .2, .1, .12, { p: [0, base + .06, -zf - .52], col: glow, glow: 2 }); gb.box(.12, .1, d + .2, { p: [w / 2 + .52, base + .06, 0], col: glow, glow: 2 }); gb.box(.12, .1, d + .2, { p: [-w / 2 - .52, base + .06, 0], col: glow, glow: 2 });
  // a tilted slab for a roof
  const tilt = (sd - .5) * .22; gb.box(w + .7, .5, d + .7, { p: [0, H1 + .55, 0], r: [.09, 0, tilt], col: [0x1e1e24, 0x44444e] }); gb.box(w * .6, .35, d * .6, { p: [w * .08, H1 + .95, -d * .05], r: [.09, .3, tilt], col: [0x2a2a30, 0x50505c] });
  // bronze door with a round head; slit windows with the forge behind them
  gb.box(1.9, 2.5, .5, { p: [dx, base + 1.25, zf - .05], col: [0x2a2a30, 0x50505c] }); gb.box(1.4, 2.0, .16, { p: [dx, base + 1.0, zf + .24], col: [shade(bz, .7), bz] }); gb.cyl(.7, .7, .16, 10, { p: [dx, base + 2.0, zf + .24], r: [Math.PI / 2, 0, 0], col: [shade(bz, .7), bz] }); gb.sph(.1, 6, 5, { p: [dx + .4, base + 1.1, zf + .36], col: 0xe8c060 }); for (let i = 0; i < 3; i++) gb.box(1.42, .07, .03, { p: [dx, base + .5 + i * .6, zf + .34], col: shade(bz, .55) });
  gb.box(2.4, .25, 1.1, { p: [dx, .13, zf + .8], col: 0x34343c });
  for (const sx of [-1, 1]) { gb.cyl(.2, .26, 1.3, 6, { p: [dx + sx * 1.55, base + .65, zf + .75], col: col }); gb.ico(.22, 0, { p: [dx + sx * 1.55, base + 1.5, zf + .75], col: glow, glow: 2 }); }
  const win = (x, y, z, ry) => { gb.push(x, y, z, ry); gb.box(.34, 1.3, .1, { p: [0, 0, cr * .9], col: glow, glow: 2 }); gb.pop(); };
  for (let f = 0; f < fl; f++) { const y = base + hh * .55 + f * hh; win(w / 2 - .1, y, d * .14, Math.PI / 2); win(-w / 2 + .1, y, -d * .14, -Math.PI / 2); if (w > 6.5) { win(-(w * .5 - 1.6), y, zf - .1, 0); win(w * .5 - 1.6, y, zf - .1, 0); } }
  if (o.chimney !== false) { gb.cyl(.45, .6, 2.2, 6, { p: [w * .28, H1 + 1.5, -d * .2], col: col }); gb.cyl(.36, .36, .1, 6, { p: [w * .28, H1 + 2.62, -d * .2], col: glow, glow: 2 }); }
  if (o.sign) { gb.box(.08, .08, 1.0, { p: [dx - 1.5, base + 2.75, zf + .6], col: 0x3a3a46 }); gb.box(.06, .7, .9, { p: [dx - 1.5, base + 2.3, zf + .8], col: bz }); }
  if (o.tower) { const tx = -w * .28, tz = -d * .3, tH = H1 + 4; for (let i = 0; i < 6; i++) gb.cyl(.5, .56, tH * (.8 + hash2(i, w, 2) * .3), 6, { p: [tx + Math.cos(i / 6 * TAU) * .8, tH * .45, tz + Math.sin(i / 6 * TAU) * .8], col: col }); gb.ico(.5, 0, { p: [tx, tH + .4, tz], col: glow, glow: 2 }); }
  return { H1, rh: 1.6 };
}
export const KITS = { port, adobe, temple, basalt };
export const KITLAND = { north: 'port', west: 'adobe', south: 'temple', east: 'basalt' };
