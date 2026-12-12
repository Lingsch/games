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
  if ((o.owner==="admiral" && o.w===14) || (o.owner==="brina" && o.w===12) || (o.owner==="tamsin" && o.w===10)) return landmark(gb,o);
  if (o.saltKey) return tideHouse(gb,o);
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
  if (['vantry', 'dora', 'hix'].includes(o.owner)) return frontier(gb,o);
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
  if (['zeli', 'oro', 'ama'].includes(o.owner)) return grove(gb,o);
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
  if (['gorrum'].includes(o.owner)) return caldera(gb,o);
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
// Saltmarrow landmarks, building sheet 4. Local +Z faces the street.
function landmark(g,o) {
  const adm=o.owner==='admiral', inn=o.owner==='brina', shop=!adm&&!inn;
  const W=o.w/2,D=o.d/2,H=shop?3.7:6.7, pi=Math.PI;
  const tar=0x253448, brass=0xe5a643, foam=0xffedc7, green=0x288a85, red=0xb43e32;
  const paint=adm?0x234579:inn?red:green, wall=adm?0xc1ced4:inn?0xffd895:0xe9eedb;
  const box=(x,y,z,w,h,d,col,r,tile)=>g.box(w,h,d,{p:[x,y,z],col,r,tile,uvS:.5});
  const drum=(x,y,z,a,b,h,col,n=10)=>g.cyl(a,b,h,n,{p:[x,y,z],col});
  function eye(x,y,z,s) {
    for(const [i,c] of [brass,tar,0x8ed5db].entries())
      g.poly(Array.from({length:12},(_,j)=>[x+s*(1-i*.21)*Math.cos(j*pi/6),y+s*(1-i*.21)*Math.sin(j*pi/6),z+.06+i*.07]),{col:c});
    box(x,y,z+.22,s*1.3,.08,.08,tar); box(x,y,z+.22,.08,s*1.3,.08,tar);
  }
  function pane(x,y,z,w=1.4) {
    box(x,y,z,w+.26,1.85,.24,tar);
    g.plane(w,1.54,{p:[x,y,z+.13],tile:TILE.window,uvFit:1,col:0xffdc89,glow:1});
    box(x,y+.15,z+.16,w,.075,.08,tar);
    box(x,y,z+.16,.09,1.55,.1,tar);
    box(x,y-.94,z,w+.52,.16,.48,paint);
    box(x,y+.94,z,w+.45,.13,.4,brass);
  }
  box(0,.35,0,o.w+.46,.7,o.d+.46,[tar,0x778597],null,TILE.stone);
  box(0,H/2+.35,0,o.w,H-.7,o.d,[shade(wall,.78),wall],null,adm?TILE.stone:TILE.plaster);
  for(const s of [-1,1]){
    for(const t of [-1,1]) box(s*W,H/2,t*D,.38,H,.38,tar);
    g.push(s*W,0,0,s*pi/2);
    for(const t of [-1,1]) {
      pane(t*D*.52,2,0);
      if(!shop) pane(t*D*.52,5.15,0);
    }
    g.pop();
  }
  for(const y of shop?[H]:[3.52,H]) box(0,y,0,o.w+.56,.32,o.d+.56,tar);
  for(const back of [0,1]){
    g.push(0,0,0,back*pi);
    for(const s of [-1,1]){
      pane(s*W*.55,2,D,shop?2.2:1.8);
      if(!shop) pane(s*W*.55,5.12,D,2);
    }
    if(back) eye(0,2,D+.04,.82);
    g.pop();
  }
  for(let i=0;i<3;i++) box(0,.115+i*.23,D+.55-i*.15,2.8-i*.32,.23,1.2-.3*i,0x81899b);
  box(0,2,D,2.26,2.75,.48,tar);
  g.plane(1.78,2.48,{p:[0,1.94,D+.25],tile:TILE.door,uvFit:1,col:paint});
  box(0,3.32,D+.16,2.48,.18,.55,brass);
  eye(0,2.45,D+.29,.4);
  if(adm){
    // Hipped slate roof and signal gallery
    g.box(15.6,3,11.6,{p:[0,H+1.5,0],col:[tar,0x466995],def:v=>{if(v.y>0){v.x*=.55;v.z*=.21;}}});
    box(0,H+3,0,8.8,.22,2.7,green);
    for(const s of [-1,1]){
      box(s*5.72,4.75,D+.15,1.24,3.5,.15,paint);
      box(s*5.72,3.27,D+.25,1.24,.18,.08,brass);
      box(s*5.72,4.95,D+.25,.61,.61,.09,brass,[0,0,pi/4]);
    }
    eye(0,5.1,D+.08,1.14);
    g.push(-4.65,0,1.85);
    drum(0,5.6,0,1.63,2.25,11.2,[0x8194a5,foam]);
    drum(0,9.95,0,1.78,1.84,1.45,paint);
    drum(0,11,0,2.25,1.72,.66,tar);
    drum(0,11.37,0,2.26,2.26,.16,brass);
    drum(0,12.24,0,1.5,1.5,1.7,0xffbd50);
    for(let i=0;i<8;i++) box(1.56*Math.sin(i*pi/4),12.24,1.56*Math.cos(i*pi/4),.2,1.8,.2,tar);
    drum(0,13.12,0,2,2,.24,tar); drum(0,14,0,.3,2.12,1.65,green);
    drum(0,15.6,0,.065,.1,2.1,brass);
    g.poly([[0,16.6,0],[2.7,16.15,0],[0,15.6,0]],{col:red,ds:1});
    g.pop();
  } else if(inn){
    // Twin gables with bargeboards and a full-width veranda
    for(const x of [-3,3]){
      for(const t of [-1,1]){
        const z=t*D;
        g.poly([[x-3,H,z],[x+3,H,z],[x,H+3.9,z]],{col:paint,ds:1});
        if(t>0) eye(x,H+1.43,z+.08,.78); else {g.push(x,H+1.43,z-.08,pi); eye(0,0,0,.78); g.pop();}
        const b=x+t*1.63, r=[0,0,-t*.88];
        box(b,H+2,0,5.16,.3,10.55,[tar,0x4d7081],r,TILE.shingle);
        for(const end of [-1,1]) box(b,H+2,end*5.3,5.37,.29,.26,foam,r);
      }
      box(x,H+4,0,.34,.35,10.9,brass);
    }
    for(const s of [-1,1]) box(s*3,5.1,D+.22,.12,1.54,.22,tar);
    box(0,3.64,D+.6,12.55,.34,1.65,paint);
    for(const x of [-5.8,-2,2,5.8]) box(x,5.05,D+1.22,.22,2.8,.22,tar);
    for(let i=-9;i<=9;i++) box(i*.6,4.25,D+1.28,.12,1,.12,tar);
    box(0,4.78,D+1.28,12,.16,.24,brass);
    pane(0,5.18,D);
    box(0,6.55,D+.67,13,.24,2.2,green,[.29,0,0]);
  } else {
    // Curved boathouse roof and scalloped sailcloth shade
    for(let i=0;i<10;i++){
      const a=i*pi/10,b=(i+1)*pi/10;
      const x=5.55*Math.cos(a),y=3.48*Math.sin(a),u=5.55*Math.cos(b),v=3.48*Math.sin(b);
      box((x+u)/2,H+(y+v)/2,0,Math.hypot(x-u,y-v)+.06,.28,9.25,i%2?green:0x337778,[0,0,Math.atan2(v-y,u-x)]);
      for(const z of [D,-D]) g.poly([[0,H,z],[x,H+y,z],[u,H+v,z]],{col:tar,ds:1});
    }
    eye(0,H+1.84,D+.03,1.02);
    for(let i=-5;i<=5;i++){
      const c=i%2?foam:0xe79234;
      box(i*.91,3.93,D+.77,.915,.14,1.95,c,[.35,0,0]);
      box(i*.91,3.46,D+1.67,.914,.45,.14,c);
      g.poly(Array.from({length:7},(_,j)=>[i*.91-.455*Math.cos(j*pi/6),3.25-.38*Math.sin(j*pi/6),D+1.74]),{col:c,ds:1});
    }
  }
  const top=H+D+1;
  box(W*.56,(top+H)/2,0,1.03,top-H,.95,[tar,0x718090],null,TILE.stone);
  box(W*.56,top-.15,0,1.33,.32,1.23,paint);
  waterfront(g,o);
  return {H1:H,rh:D+1};
}

// Reusable local primitives. Keep the center of the street face clear for entry.
function district(g) {
  const box=(x,y,z,w,h,d,col,roll=0,pitch=0,glow=0)=>g.box(w,h,d,{p:[x,y,z],r:[pitch,0,roll],col,glow});
  const ring=(x,y,z,a,b,h,col,n=8,glow=0)=>g.cyl(a,b,h,n,{p:[x,y,z],col,glow});
  const disc=(x,y,z,r,col,n=12)=>g.poly(Array.from({length:n},(_,i)=>[x+r*Math.cos(TAU*i/n),y+r*Math.sin(TAU*i/n),z]),{col});
  const leaf=(x,y,z,w,h,d,col,roll=0)=>g.ico(1,0,{p:[x,y,z],s:[w,h,d],r:[0,0,roll],col});
  const door=(z,c,b,base=.25)=>{
    box(0,base+1.2,z,2.2,2.5,.44,b);
    g.plane(1.7,2.32,{p:[0,base+1.16,z+.23],tile:TILE.door,col:c,uvFit:1});
    box(.56,base+1,z+.27,.18,.18,.14,0xffc052);
    box(0,base*.5,z+.38,2.5,base,1.14,b);
  };
  const flue=(x,z,from,top,c,b)=>{
    ring(x,(top+from)/2,z,.39,.73,top-from,c);
    ring(x,top-.25,z,.54,.54,.34,b);
    ring(x,top-.06,z,.32,.32,.06,0x231d28);
  };
  return {box,ring,disc,leaf,door,flue};
}

function frontier(g,o) {
  const {box,ring,disc,door,flue}=district(g), W=o.w/2,D=o.d/2;
  const law=o.kind==='watch',bar=o.kind==='inn',H=bar?6.4:3.55;
  const beam=0x512f29, sun=0xffbf50, cream=0xffe1a4, mud=law?0xd78b50:bar?0xb54d31:0xf4ac60,trim=law?0x324857:bar?0x267678:0x337e72;
  box(0,H/2,0,o.w,H,o.d,[shade(mud,.67),mud]);
  box(0,.29,0,o.w+.3,.58,o.d+.3,0x8d5140);
  box(0,H,0,o.w+.42,.32,o.d+.48,beam);
  for(const s of [-1,1]){
    box(0,H+.3,s*(D-.1),o.w,.54,.36,mud);
    box(s*(W-.1),H+.3,0,.36,.54,o.d,mud);
    for(const t of [-1,1]) box(s*(W-.17),H*.51,t*(D-.14),.45,H+.8,.45,beam);
  }
  function window(x,y,z){
    box(x,y,z,1.64,1.83,.24,trim);
    box(x,y,z+.13,1.3,1.47,.1,law?0x302b34:0xffca68);
    for(const k of (law?[-.4,0,.4]:[0]))box(x+k,y,z+.2,.1,1.55,.1,beam);
    box(x,y-.9,z+.1,1.97,.16,.48,cream);
  }
  for(let i=0;i<4;i++){
    g.push(0,0,0,i*TAU/4);
    const depth=i%2?W:D, span=i%2?D:W;
    for(const s of [-1,1])for(const y of bar?[1.66,4.86]:[1.66])window(s*span*.6,y,depth);
    if(bar)box(0,3.25,depth,span*2,.3,.53,beam);
    g.pop();
  }
  door(D,trim,beam);
  // Boardwalk, diagonal knee braces and a raised shop front
  box(0,.11,D+.81,o.w+.35,.22,1.88,0xac7045);
  for(const s of [-1,1])for(const x of [W-.26,1.55]){
    box(s*x,1.59,D+1.47,.23,3.18,.23,beam);
    box(s*(x+.35),2.73,D+1.47,.18,1.16,.18,beam,-s*.78);
    box(s*x,.44,D+1.47,.36,.55,.36,trim);
  }
  box(0,3.24,D+.87,o.w+.88,.25,2.38,trim,0,bar?0:.19);
  box(0,bar?3.27:3.04,D+2.04,o.w+.93,.19,.16,cream);
  if(bar){
    for(let i=-12;i<=12;i++)box(i*.445,3.87,D+1.76,.12,1,.12,cream);
    box(0,4.42,D+1.76,o.w+.25,.21,.25,beam);
    window(0,4.94,D);
    box(0,6.39,D+.85,12,.25,2.46,trim,0,.15);
    for(const s of [-1,1])for(const x of [5.24,1.55])box(s*x,4.83,D+1.48,.2,3,.2,beam);
  }
  if(law||bar){
    const z=D+.17;
    for(let j=0;j<3;j++){
      const width=o.w+.2-j*(bar?3.18:2.24);
      box(0,H+.51+j*.62,z,width,1.02,.44,trim);
      box(0,H+.95+j*.62,z,width+.24,.15,.56,cream);
    }
    disc(0,H+1.22,z+.33,1.16,beam);
    if(law){
      for(let j=0;j<6;j++){
        const a=j*TAU/6;
        g.poly([[0,H+1.22,z+.36],[Math.cos(a-.95)*.56,H+1.22+Math.sin(a-.95)*.56,z+.36],[Math.cos(a),H+1.22+Math.sin(a),z+.36],[Math.cos(a+.95)*.56,H+1.22+Math.sin(a+.95)*.56,z+.36]],{col:sun,ds:1});
      }
    }else{
      disc(0,H+1.22,z+.35,.92,sun);
      for(let i=0;i<3;i++)box(0,H+.93+i*.25,z+.38,1.85,.1,.08,beam);
    }
  }else{
    // Wind pump above the general store
    g.push(-2.25,H,-.6);
    for(const s of [-1,1])box(s*.58,1.86,0,.21,4.1,.25,beam,s*.2);
    for(let i=0;i<8;i++){
      g.push(0,4,.28,0,1,0,i*TAU/8);
      box(0,1,0,.13,2,.14,beam);
      box(0,1.63,.12,.65,1.12,.14,i%2?cream:0xc05333,.17);
      g.pop();
    }
    disc(0,4,.6,.43,sun);g.pop();
    for(let i=-4;i<=4;i++)box(i,2.84,D+2.06,.995,.39,.14,i%2?cream:0xbe4831);
  }
  flue(W*.56,0,H,H+D+1.45,[beam,mud],beam);
  return {H1:H,rh:D+1.45};
}

function grove(g,o) {
  const {box,ring,disc,leaf,door,flue}=district(g),W=o.w/2,D=o.d/2;
  const inn=o.kind==='inn', forge=o.kind==='smithy', dark=0x203e40,jade=0x177c68,gold=0xf6b43d,stone=0xcac69b,red=0xb9432a;
  for(let i=0;i<3;i++)box(0,.13+i*.26,0,o.w+.85-i*.42,.27,o.d+.85-i*.42,[0x656e50,stone]);
  g.box(o.w,3,o.d,{p:[0,2.25,0],col:[0x72866a,stone],def:v=>{if(v.y>0){v.x*=.91;v.z*=.91;}}});
  for(let j=0;j<4;j++){
    g.push(0,0,0,j*TAU/4);
    const d=j%2?W:D,w=j%2?D:W;
    for(const s of [-1,1]){
      box(s*w*.64,2.25,d-.12,1.46,2.91,.45,dark);
      for(const k of [-1,1])box(s*w*.64+k*.29,2.2,d+.13,.27,1.74,.1,forge?0xff792d:0xffce60,0,0,1);
      box(s*w*.64,3.39,d+.18,1.74,.34,.43,red);
      box(s*w*.64,3.42,d+.44,.49,.49,.15,gold,.785);
    }
    g.pop();
  }
  door(D,inn?jade:forge?0x865034:red,dark,.7);
  if(inn){
    box(0,3.84,D+.85,o.w+.7,.32,2.4,jade,0,.19);
    for(const side of [-1,1]){
      for(const a of [1.78,W-.33]){
        ring(side*a,2.16,D+1.55,.18,.3,2.92,0x523532,6);
        ring(side*a,3.32,D+1.55,.42,.32,.23,gold,6);
      }
      box(side*3.45,1.19,D+1.55,3.34,.68,.38,0x563b2f);
      box(side*3.45,1.56,D+1.55,3.5,.16,.55,gold);
      box(side*3.45,.53,D+.88,3.6,.66,2.14,dark);
      for(let j=0;j<3;j++)ring(side*(2.3+j*1.12),2.97,D+1.89,.28,.22,.66,0xff9e3e,6,1);
    }
  }else if(forge){
    for(const side of [-1,1]){
      for(const x of [1.62,3.6]){
        box(side*x,2.1,D+.29,.62,3.35,.78,dark);
        box(side*x,1.04,D+.3,.83,.61,.88,red);
        box(side*x,3.4,D+.32,.82,.32,.96,gold);
      }
      box(side*2.57,1.36,D+.36,1.37,.58,.56,0x583536);
      box(side*2.57,1.72,D+.48,1.33,.13,.48,0xff7e22,0,0,1);
    }
    box(0,3.56,D+.65,3.27,.45,.65,dark);
    box(0,3.67,D+1,1,1,.16,red,.785);
    box(0,3.67,D+1.1,.63,.63,.14,gold,.785);
  }else{
    for(let j=-4;j<=4;j++){
      box(j*.95,3.76,D+.69,.96,.15,2.04,j%2?red:0xffa42d,0,.41);
      g.poly([[j*.95-.48,3.38,D+1.61],[j*.95+.48,3.38,D+1.61],[j*.95,2.86,D+1.61]],{col:j%2?red:0xffa42d,ds:1});
    }
    for(const side of [-1,1]){
      box(side*2.89,1.11,D+.61,2.37,.89,1.24,0x784630);
      for(let j=0;j<4;j++)leaf(side*(2.06+j*.56),1.67,D+.64,.35,.31,.39,j%2?gold:0x93bb42);
    }
  }
  for(const s of [-1,1])box(s*1.22,2.14,D+.21,.36,2.87,.46,gold,s*.1);
  for(let j=0;j<3;j++)box(0,3.82+j*.32,0,o.w+.5+j*.48,.35,o.d+.5+j*.48,[dark,gold,jade][j]);
  if(inn){
    // Living canopy rooted in a stone terrace
    ring(-1,6,0,.62,1.45,3.2,[0x422a27,0x945531]);
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      leaf(-.6+3.55*Math.cos(a),7.06+.64*Math.cos(a*3),2.4*Math.sin(a),3.24,1.64,2.67,[0x155445,i%2?0x77ad3c:0x389955]);
    }
    leaf(-1,8.52,0,3.8,2,3,[0x36793d,0xb6d94e]);
    for(const s of [-1,1])box(s*2.34,5.45,D-.66,.25,2.32,.27,dark,s*.35);
  }else if(forge){
    for(let i=0;i<4;i++)box(0,5+i*.67,0,7-i*1.44,.72,5.8-i*1.14,i%2?dark:red);
    for(const s of [-1,1]){
      ring(s*2.61,5.72,1.75,.86,.56,2.56,dark,6);
      ring(s*2.61,7.06,1.75,.98,.95,.32,gold,6);
      leaf(s*2.61,7.62,1.75,.6,1.23,.61,0xff7625,s*.24);
    }
  }else{
    for(let i=-2;i<=2;i++){
      const h=4.46-Math.abs(i)*1.23;
      box(i*1.53,4.55+h/2,0,1.54,h,2.23,[jade,dark]);
      box(i*1.53,4.55+h,0,1.68,.3,2.5,gold);
    }
    disc(0,6.45,1.22,1.7,red);disc(0,6.45,1.25,1.28,gold);
    box(0,6.45,1.33,1.14,1.14,.12,jade,.785);
  }
  for(const s of [-1,1]){
    for(let j=0;j<(forge?0:5);j++)leaf(s*(W-.48)+.44*Math.sin(j*3),4.78-j*.51,D+.48,.55,.73,.42,[0x17573b,0x75ad45],s*.28);
    for(let j=0;j<(forge?0:4);j++)leaf(s*(W-1.3)+j*.42,4.92,D-.22,.44,1.02,.44,0x4fa450,(j-1.5)*.6);
  }
  flue(.56*W,0,4.55,D+4.7,dark,gold);
  return {H1:3.9,rh:D+.8};
}

function caldera(g,o) {
  const {box,ring,door,flue}=district(g),D=o.d/2;
  const iron=0x292837,fire=0xff6b21,brass=0xd48a38;
  box(0,2,0,7.8,4,6.88,[0x171827,0x494355]);
  door(D,brass,iron,.24);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const h=4.5+(j*3+(s+1))%5;
      const x=s*(j===0?2.33:3.32),z=2.53-j*1.84;
      ring(x,h/2,z,.79,1.18,h,[0x211d31,0x655973],6);
      ring(x,h-.66,z,.83,.86,.26,fire,6,1);
      ring(x,h+.62,z,0,.81,1.28,iron,6);
    }
    box(s*1.5,1.58,D+.12,.36,3.35,.62,brass,s*.2);
    box(s*.72,3.37,D+.12,.34,2,.62,brass,s*.86);
    for(let i=0;i<3;i++)box(s*(2.1+i*.54),1.87,D+.11,.19,2.96-i*.54,.22,fire,0,0,1);
  }
  for(let i=0;i<3;i++)ring(0,4.34+i*.63,0,3.64-i*.62,4-i*.62,.68,[iron,0x51465b],8);
  box(0,4.38,D+.38,1.12,1.12,.37,iron,.785);
  box(0,4.38,D+.6,.72,.72,.16,fire,.785,0,1);
  flue(.56*4,0,4,8.2,iron,brass);
  return {H1:4,rh:4.2};
}

// Nine non-enterable dwellings, all inside the original 3.8 unit collision circle.
export function cragHome(g,i) {
  const {box,ring,leaf}=district(g),type=i%3, tier=Math.floor(i/3);
  const iron=0x292534,metal=[0xbf7640,0xe5a54a,0x9297af][tier],heat=[0xff6926,0xffbd41,0xff4c24][type];
  const H=3.25+tier*.32;
  ring(0,H/2,0,2.81,3.16,H,[0x252336,0x595064],10);
  ring(0,.21,0,3.31,3.41,.28,heat,10,1);
  for(let j=1;j<10;j++){
    const a=j*TAU/10,h=H+((j*7+i*5)%4)*.34;
    g.push(0,0,0,a);
    ring(0,h/2,2.95,.46,.68,h,[iron,0x716078],6);
    box(0,h*.58,3.48,.17,h*.55,.12,heat,0,0,1);
    g.pop();
  }
  box(0,1.27,2.96,1.9,2.52,.27,metal);
  box(0,1.1,3.11,1.5,2.2,.11,iron);
  box(0,1.62,3.2,.47,.47,.12,heat,.785,0,1);
  ring(0,H+.34,0,3.53,3.23,.62,iron);
  ring(0,H+.72,0,3.47,3.51,.18,metal);
  if(type===0){
    for(let j=0;j<3;j++)ring(0,H+1.16+j*.62,0,2.88-j*.67,3.21-j*.67,.66,[iron,0x675a70],8);
    ring(0,H+3,0,.94,.67,.95,metal);
    ring(0,H+3.5,0,.75,.75,.1,heat,8,1);
  }else if(type===1){
    for(let j=-1;j<=1;j++){
      const h=j===0?4.5:2.46+tier*.42;
      ring(j*1.96,H+.8+h/2,0,.67,1.15,h,[iron,0x675364],6);
      ring(j*1.96,H+.69+h,0,.83,.86,.33,metal,6);
      ring(j*1.96,H+.93+h,0,.64,.64,.18,heat,6,1);
    }
  }else{
    for(let j=-1;j<=1;j++)leaf(1.42*j,H+1.56,0,.96,j?2.25:3.33,1.28,[0x8a2033,0xffac39],-j*.42);
    for(let j=0;j<5;j++)ring(1.87*Math.cos(j*TAU/5),H+1.42,1.87*Math.sin(j*TAU/5),0,1.15,2.4,iron,5);
  }
}

function waterfront(g,o){
  const {box,ring,disc,leaf}=district(g),D=o.d/2,W=o.w/2;
  const tar=0x223348,brass=0xf8b646,red=0xb13631,foam=0xffefca,green=0x238880;
  if(o.owner==='admiral'){
    // Forward observation deck with a compass rose
    box(0,3.66,D+.52,7.66,.32,1.37,tar);
    for(const s of [-1,1]){
      box(s*3.58,5.11,D+.88,.37,3,.42,tar);
      box(s*3.58,4.02,D+.88,.52,.45,.57,brass);
      for(let j=0;j<3;j++)box(s*(1.74+j*.63),4.28,D+1.11,.11,1,.12,foam);
      box(s*2.56,4.77,D+1.11,2.14,.15,.21,brass);
    }
    for(let j=0;j<8;j++){
      g.push(0,5.14,D+.39,0,1,0,j*TAU/8);
      g.poly([[-.21,.92,0],[.21,.92,0],[0,j%2?1.36:1.61,0]],{col:brass,ds:1});g.pop();
    }
    for(let j=0;j<3;j++){
      const u=(j+1)*.23;
      box(0,6.7+3*u,0,15.84*(1-.45*u),.16,11.84*(1-.79*u),0x334f65);
    }
    for(const s of [-1,1])box(s*6.12,2.01,D+.13,.88,3.68,.56,0x6c8190);
  }else if(o.owner==='brina'){
    for(const s of [-1,1]){
      for(const d of [D,-D])for(const t of [-1,1])box(s*3+t*1.34,7.63,d+.06,.17,2.5,.2,tar,t*.7);
      box(s*3.46,3.16,D+.35,2.92,.18,.97,green,0,.32);
      for(let j=0;j<6;j++)leaf(s*3.5+(j-2.5)*.37,4.12,D+1.48,.39,.31,.33,j%3===0?red:0x497340);
      box(s*3.48,3.91,D+1.5,2.46,.36,.44,tar);
    }
    for(let j=0;j<7;j++){
      const x=(j-3)*1.53;
      box(x,6.08,D+1.86,.68,.63,.09,j%2?red:foam);
      g.poly([[x-.34,5.8,D+1.86],[x+.34,5.8,D+1.86],[x,5.38,D+1.86]],{col:j%2?red:foam,ds:1});
    }
  }else{
    // Raised ribs follow the upturned hull, mast and sail mark the shop
    for(const z of [-4.57,-1.56,1.56,4.57])for(let j=0;j<10;j++){
      const a=j*TAU/20,b=(j+1)*TAU/20,x=5.57*Math.cos(a),y=3.51*Math.sin(a),u=5.57*Math.cos(b),v=3.51*Math.sin(b);
      box((x+u)/2,3.7+(y+v)/2,z,Math.hypot(x-u,y-v)+.12,.44,.24,tar,Math.atan2(v-y,u-x));
    }
    ring(-2.24,8.24,0,.08,.15,4.42,tar);
    g.poly([[-2.04,10.05,0],[.72,7.42,0],[-2.04,7.42,0]],{col:foam,ds:1});
    g.poly([[-2.44,9.6,0],[-4.08,7.18,0],[-2.44,7.18,0]],{col:red,ds:1});
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=s*(W+.12),z=(i-1)*1.12;
      ring(x,1.76,z,.24,.24,.78,i%2?red:brass);
      ring(x,1.74,z,.255,.255,.23,foam);
    }
  }
  for(const s of [-1,1]){
    const x=s*1.47;
    box(x,2.67,D+.31,.19,.17,.66,tar);
    ring(x,2.27,D+.57,.23,.18,.52,0xffc244,6,1);
    ring(x,2.6,D+.57,.11,.34,.21,tar,6);
    ring(x,1.98,D+.57,.23,.23,.12,tar,6);
  }
}

// Civic and residential buildings on the three terraces
function tideHouse(g,o) {
  const {box,ring,disc,leaf,door,flue}=district(g);
  const id=o.saltKey,W=o.w/2,D=o.d/2, chapel=id==='schapel', smith=id==='sforge',
    yard=id==='swrights', hall=id==='scompany', home=id==='shome', rose=id==='srose', quiet=id==='squiet';
  const H=chapel?5.9:hall?5.1:yard?4.55:home?4:3.48;
  const dark=0x273746, copper=0x318d87, gold=0xeeb551, cream=0xffefce;
  const paint=({sforge:0xa74426,schapel:0x24558c,swrights:0x27646a,scompany:0x9f3235,squiet:0x51445d,shome:0x1b7597,srose:0xb44648,shouseA:0x296391,shouseB:0x1d796f,shouseC:0xb94433,shouseD:0xc28a30})[id];
  const wall=smith?0x857d77:yard?0xcb874a:quiet?0xb3afb9:rose?0xffcfaf:hall?0xc7c5b8:0xffefd5;
  box(0,.32,0,o.w+.32,.64,o.d+.32,[0x515967,0x879498]);
  g.box(o.w,H-.56,o.d,{p:[0,(H+.56)/2,0],col:[shade(wall,.78),wall],tile:smith||chapel||hall?TILE.stone:yard?TILE.planks:TILE.plaster,uvS:.43});
  box(0,H,0,o.w+.45,.27,o.d+.45,dark);
  for(const s of [-1,1])for(const t of [-1,1])box(s*W,H/2,t*D,.32,H,.32,chapel?cream:dark);
  for(let j=0;j<4;j++){
    g.push(0,0,0,j*TAU/4);
    const d=j%2?W:D,w=j%2?D:W;
    for(const x of (w<3.8&&j!==0?[0]:[-.64*w,.64*w])){
      const h=chapel?3.2:hall?2.5:1.5,y=1.32+h*.5;
      const width=smith?1.72:yard?1.85:1.09;
      if(chapel){disc(x,y+h/2,d+.15,.64,paint);disc(x,y+h/2,d+.16,.47,0x84d8df);}
      box(x,y,d,width+.24,h,.28,chapel?paint:dark);
      box(x,y,d+.15,width,h-.25,.09,smith?0xff7a23:chapel?0x8edfe3:quiet?0x49586c:0xffda85,0,0,smith?1:0);
      box(x,y,d+.23,.1,h,.08,dark);
      box(x,y+.14,d+.23,width,.1,.08,dark);
      box(x,y-h/2,d+.16,width+.42,.17,.39,paint);
      if(rose||home){
        box(x,y-h/2+.08,d+.29,width+.24,.32,.42,0x935136);
        for(let k=-2;k<=2;k++)leaf(x+k*.26,y-h/2+.34,d+.35,.22,.2,.21,k%2?0x63804c:rose?0xec4c5c:cream);
      }
    }
    g.pop();
  }
  door(D,paint,dark,.49);
  box(0,.14,D+.76,2.78,.28,1.03,0x969799);
  box(0,3.04,D+.19,2.61,.22,.52,gold);
  function gable(w,d,y,r,c){
    const a=Math.atan2(r,w);
    for(const s of [-1,1]){
      g.poly([[-w,y,s*d],[w,y,s*d],[0,y+r,s*d]],{col:paint,ds:1});
      const len=Math.hypot(r,w)+.92;
      box(s*w/2,y+r/2,0,len,.31,d*2+1.28,c,-s*a);
      for(const t of [-1,1])box(s*w/2,y+r/2,t*(d+.65),len,.35,.19,cream,-s*a);
    }
    box(0,y+r,0,.38,.32,2*d+1.57,copper);
  }
  if(chapel){
    gable(W,D,H,5.9,0x315474);
    for(const [r,c,z] of [[2.07,gold,.11],[1.79,dark,.16],[1.5,0x46adbc,.19]])disc(0,7.12,D+z,r,c,16);
    for(let j=0;j<6;j++)box(0,7.12,D+.25,.11,3.23,.1,gold,j*TAU/12);
    disc(0,7.12,D+.36,.54,cream);
    for(const s of [-1,1]){
      g.push(s*4.26,0,D-1.05);
      const h=s<0?12.6:9.25;
      ring(0,h/2,0,1.14,1.59,h,[0x8093a6,cream]);
      ring(0,h-.42,0,1.44,1.42,.64,paint);
      ring(0,h+.06,0,1.54,1.55,.23,gold);
      ring(0,h+2.2,0,.09,1.64,4.17,copper);
      leaf(0,h+4.37,0,.32,.58,.32,gold);
      box(0,h-1.95,1.2,.46,1.54,.17,dark);g.pop();
    }
    for(const s of [-1,1])box(s*.76,3.74,D+.26,2.34,.33,.61,paint,-s*.69);
  }else if(smith||hall){
    for(let j=0;j<3;j++)box(0,H+.27+j*.53,0,o.w+1-j*1.2,.57,o.d+.92-j*1.12,j===1?paint:dark);
    if(smith){
      for(const s of [-1,1]){
        ring(s*2.52,5.94,0,.64,1.32,4.55,[0x563334,0xad5c3d],7);
        ring(s*2.52,8.18,0,.86,.88,.46,dark,7);
        ring(s*2.52,8.42,0,.62,.62,.05,0xff8734,7,1);
      }
      box(0,3.93,D+.62,o.w+.62,.27,1.72,paint,0,.23);
    }else{
      for(const s of [-1,1]){
        box(s*3.97,4.12,D-.16,1.9,8.26,2.01,[dark,0x586578]);
        box(s*3.97,8.25,D-.16,2.41,.52,2.51,dark);
        box(s*3.97,5.57,D+.88,1.16,3.82,.14,paint);
        box(s*3.97,5.76,D+.99,.69,.69,.14,gold,.785);
      }
      disc(0,4.24,D+.22,1.02,paint);box(0,4.24,D+.26,.92,.92,.12,gold,.785);
    }
  }else if(yard){
    gable(W,D,H,3.85,dark);
    for(let j=-2;j<=2;j++)box(j*1.52,H+1.63-Math.abs(j)*.59,D+.13,.24,3.32-Math.abs(j)*1.14,.31,cream);
    box(0,H+1.55,D+.98,.34,.38,3.32,0x825333);
    ring(0,H+.78,D+2.41,.08,.08,1.47,dark,5);
    box(0,H-.24,D+2.41,1.11,1.08,1.08,0xad743e);
    for(const s of [-1,1])box(s*.38,H-.24,D+2.41,.12,1.14,1.14,dark);
  }else{
    const cross=home||rose||o.gable;
    g.push(0,0,0,cross?0:TAU/4);
    const r=quiet?4.75:home?3.6:rose?2.9:2.27;
    gable(cross?W:D,cross?D:W,H,r,quiet?0x3c3a4c:rose?0xaa4636:paint);
    disc(0,H+1,(cross?D:W)+.1,.63,cream);disc(0,H+1,(cross?D:W)+.13,.46,dark);
    g.pop();
    if(home||rose||quiet)box(0,3.3,D+.57,home?o.w+.25:2.84,.22,1.55,home?copper:paint,0,.28);
    if(home){for(const s of [-1,1])box(s*3.54,1.58,D+1.07,.24,3.17,.24,cream);}
  }
  if(!chapel&&!smith)flue(W*.56,0,H,1.7+(o.h||3)+D,dark,paint);
  return {H1:H,rh:D+1.2};
}
