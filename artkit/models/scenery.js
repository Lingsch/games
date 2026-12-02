// Scenery: houses, town walls and towers, and trees, in the style of the area they stand in.
// These replace the game's own shapes through its scenery hook (window.__G.SCENERY, see ../scenekit.js), so they are
// built to the game's sizes: a house fills the footprint the game gives it (its walls are what you bump into).
// Trees are drawn many hundreds of times in a land, so they are kept to a few hundred points each.
import { THREE, A, J, mat, shade, cyl, cone, box, tor, octa, dod, PI, UP, ring, rnd, Gp, BONE, GOLD, DARK, STYLES, motif, rock } from './propkit.js';

// ---- low shapes for things drawn in their hundreds
const ico = r => new THREE.IcosahedronGeometry(r, 0), c5 = (a, b, h, n = 5) => new THREE.CylinderGeometry(a, b, h, n, 1), cn = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n, 1);
// a roof: a three-sided bar with its ridge along z
function gable(w, h, d) { const x = w / 2, z = d / 2, P = [[-x, 0, z], [x, 0, z], [0, h, z], [x, 0, -z], [-x, 0, -z], [0, h, -z], [-x, 0, -z], [-x, 0, z], [0, h, z], [-x, 0, -z], [0, h, z], [0, h, -z], [x, 0, z], [x, 0, -z], [0, h, -z], [x, 0, z], [0, h, -z], [0, h, z]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return g; }
// a lean-to roof: a wedge, high along -z
function wedge(w, h, d) { const x = w / 2, z = d / 2, P = [[-x, 0, z], [x, 0, z], [x, h, -z], [-x, 0, z], [x, h, -z], [-x, h, -z], [-x, 0, -z], [-x, 0, z], [-x, h, -z], [x, 0, z], [x, 0, -z], [x, h, -z], [x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, 0, -z], [-x, h, -z], [x, h, -z]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return g; }

// ================= houses: how each area builds. wall colours, timber frame or not, the roof and what lies on it
// roof: 'tile' (plain pitch), 'steep', 'low', 'thatch' (thick, rounded eaves), 'flat' (parapet). top: what the weather leaves on the ridge
const HM = {
  vale: { walls: ['#d8cdb5', '#e0d4b8', '#cfc2a8'], frame: 1, roof: 'tile', roofs: ['#8a4a32', '#6a3a2a', '#7a5a32', '#5a6a3a'], top: 'moss', shut: 1 },
  weald: { walls: ['#6a5a3a', '#5a4a2e'], frame: 0, logs: 1, roof: 'thatch', roofs: ['#6a7a3a', '#5a6a34', '#7a7a44'], top: 'moss', shut: 0 },
  marsh: { walls: ['#8a8470', '#7a7a68'], frame: 1, roof: 'thatch', roofs: ['#8a7a4a', '#7a6a44'], top: 'reed', stilts: 1 },
  ash: { walls: ['#4a4644', '#5a5654'], frame: 0, roof: 'flat', roofs: ['#2a2422', '#3a3432'], top: 'ember', iron: 1 },
  coast: { walls: ['#eee8dc', '#e4dccc', '#d8e0dc'], frame: 0, roof: 'low', roofs: ['#3a4a6a', '#4a5a7a', '#5a6a6a', '#7a4a3a'], top: 'gull', shut: 1 },
  grave: { walls: ['#8a8496', '#7a748a'], frame: 0, roof: 'steep', roofs: ['#3a2a4a', '#2a2030', '#4a3a4a'], top: 'bone', lancet: 1 },
  north: { walls: ['#6a5238', '#5a4a3a', '#7a5a3a'], frame: 0, logs: 1, roof: 'steep', roofs: ['#4a5a4a', '#3a4a7a', '#5a4a3a'], top: 'snow', shut: 1 },
  crown: { walls: ['#e8e0d0', '#d8d0c0'], frame: 1, roof: 'steep', roofs: ['#7a1a2a', '#2a3a6a', '#4a4a5a'], top: 'gilt', shut: 1 },
};
const manner = S => HM[S.id] || { walls: [shade(S.stone, 1.15), shade(S.stone, 1.0)], frame: 0, roof: 'tile', roofs: [S.cloth, shade(S.cloth, .8), S.wood2], top: S.dress, shut: 1 };
function ridgeDress(g, S, M, x0, x1, y, z = 0) { const t = M.top, n = 3;
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n;
    if (t === 'snow') A(g, box((x1 - x0) / n * .9, .16, .7), mat('#ffffff'), x, y - .02, z, 0, 0, 0);
    else if (t === 'moss') { if (i !== 1) A(g, box(.5, .08, .4), mat(i ? '#5a7a3a' : '#6a9a44'), x, y - .16, z + .32, .75, 0, 0); }
    else if (t === 'reed') A(g, cn(.06, .5, 4), mat('#6a7a4a'), x, y + .2, z);
    else if (t === 'ember') { if (i === 1) A(g, octa(.06), mat(S.glow, 1), x, y + .3, z); }
    else if (t === 'gull') { if (i === 2) { A(g, ico(.1), mat('#f4f4f0'), x, y + .1, z, 0, 0, 0, 1.4, .9, .8); A(g, cn(.03, .1, 3), mat('#e8a03a'), x + .16, y + .12, z, 0, 0, -UP); } }
    else if (t === 'bone') { if (i === 0) A(g, ico(.09), mat(BONE), x, y + .08, z); }
    else if (t === 'gilt') { if (i !== 1) A(g, cn(.06, .26, 4), mat(GOLD), x, y + .12, z); }
    else if (i === 1) A(g, cn(.06, .26, 4), mat(S.metal), x, y + .12, z); } }

// one block of a house: footing, walls, frame, and a roof with its ridge along x. Returns the height of the eaves
function block(g, S, M, v, x, z, w, d, h, o = {}) { const wallC = o.stone ? S.stone : M.walls[v % M.walls.length], wm = mat(wallC), tr = mat(S.wood2), y0 = M.stilts ? .5 : 0;
  A(g, box(w + .16, .44, d + .16), mat(S.stone2), x, .22 + y0 * .2, z); A(g, box(w, h - .3, d), wm, x, .3 + (h - .3) / 2, z);
  if (M.stilts) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, c5(.1, .12, .7, 5), tr, x + a * (w / 2 - .2), .2, z + b * (d / 2 - .2));
  if (M.logs && !o.stone) { for (let i = 0; i < Math.floor((h - .5) / .5); i++) A(g, box(w + .12, .07, d + .12), mat(shade(wallC, .72)), x, .7 + i * .5, z); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, box(.26, h - .3, .26), mat(shade(wallC, .8)), x + a * w / 2, .3 + (h - .3) / 2, z + b * d / 2); }
  else if (M.frame && !o.stone) { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, box(.24, h - .3, .24), tr, x + a * (w / 2 - .06), .3 + (h - .3) / 2, z + b * (d / 2 - .06));
    for (const y of o.floors > 1 ? [h * .5, h - .12] : [h - .12]) for (const s of [-1, 1]) A(g, box(w + .06, .2, .08), tr, x, y, z + s * (d / 2 + .02));
    for (const s of [-1, 1]) { A(g, box(.14, h - .5, .08), tr, x + s * w * .25, .3 + (h - .3) / 2, z + d / 2 + .02); A(g, box(.12, 1.3, .08), tr, x + s * w * .38, h * (o.floors > 1 ? .76 : .6), z + d / 2 + .025, 0, 0, s * .6); } }
  else if (o.stone || M.iron) for (let i = 0; i < 5; i++) A(g, box(w * .22, .3, .06), mat(shade(wallC, .82)), x - w * .36 + (i % 3) * w * .34, .8 + Math.floor(i / 3) * 1.3 + (i % 2) * .5, z + d / 2 + .01);
  return h; }
function roofOn(g, S, M, v, x, z, w, d, y, col, o = {}) { const rc = mat(col), k = M.roof, ph = (d / 2 + .3) * (k === 'steep' ? 1.25 : k === 'low' ? .62 : k === 'thatch' ? 1.0 : .9);
  if (k === 'flat') { A(g, box(w + .3, .24, d + .3), rc, x, y + .12, z); for (const s of [-1, 1]) { A(g, box(w + .3, .4, .2), mat(S.stone2), x, y + .36, z + s * (d / 2 + .05)); A(g, box(.2, .4, d + .3), mat(S.stone2), x + s * (w / 2 + .05), y + .36, z); } for (let i = 0; i < 3; i++) A(g, box(.3, .26, .22), mat(S.stone), x - w * .3 + i * w * .3, y + .66, z + d / 2 + .05); return y + .6; }
  A(g, gable(d + .7, ph, w + .5), rc, x, y - .06, z, 0, UP, 0); A(g, box(w + .56, .1, .16), mat(shade(col, .72)), x, y + ph - .04, z);
  if (k === 'thatch') { for (const s of [-1, 1]) A(g, box(w + .5, .16, .5), mat(shade(col, .8)), x, y + .06, z + s * (d / 2 + .2), s * -.75, 0, 0); for (let i = 0; i < 3; i++) A(g, box(.06, .5, .06), mat(S.wood2), x - w * .3 + i * w * .3, y + ph + .06, z, 0, 0, (i - 1) * .5); }
  else for (const s of [-1, 1]) for (let i = 0; i < 2; i++) A(g, box(w + .52, .05, .1), mat(shade(col, .84)), x, y + ph * (.3 + i * .34), z + s * (d / 2 + .34) * (.7 - i * .34), 0, 0, 0);
  if (!o.bare) ridgeDress(g, S, M, x - w / 2, x + w / 2, y + ph + .06, z); return y + ph; }
const pane = (g, S, M, x, y, z, w, h, lit, ry = 0, shut = 1) => { const P = J(g, x, y, z, 0, ry, 0); A(P, box(w + .16, h + .16, .08), mat(S.wood2)); A(P, box(w, h, .1), mat(lit ? S.glow : '#2a3a4a', lit ? 1 : 0)); A(P, box(.05, h, .12), mat(S.wood2)); if (!M.lancet) A(P, box(w, .05, .12), mat(S.wood2)); else A(P, cn(w * .62, .4, 4), mat(S.wood2), 0, h / 2 + .16, 0, 0, PI / 4, 0, 1, 1, .2);
  if (shut && M.shut) for (const s of [-1, 1]) A(P, box(w * .4, h + .06, .05), mat(S.cloth), s * (w * .72 + .04), 0, .02); A(P, box(w + .3, .07, .16), mat(S.stone2), 0, -h / 2 - .1, .04); return P; };
function doorAt(g, S, x, z, big = 1) { A(g, box(.9 * big, .14, .5), mat(S.stone2), x, .37, z + .2); A(g, box(.94 * big, 1.9, .1), mat(S.wood2), x, 1.3, z + .02); A(g, box(.76 * big, 1.74, .12), mat(S.wood), x, 1.24, z + .04); for (let i = 0; i < 2; i++) A(g, box(.78 * big, .07, .14), mat(S.metal), x, .8 + i * .9, z + .05); A(g, ico(.045), mat(GOLD), x + .26 * big, 1.2, z + .12); A(g, box(1.2 * big, .12, .3), mat(S.wood2), x, 2.34, z + .12, .25, 0, 0); }
function chimney(g, S, M, x, y, z, h = 1.5) { if (M.iron) { A(g, c5(.16, .2, h, 6), mat(shade(S.metal, .6)), x, y + h / 2, z); A(g, cn(.26, .2, 6), mat(shade(S.metal, .6)), x, y + h + .16, z); return; } A(g, box(.5, h, .5), mat(S.stone2), x, y + h / 2, z); A(g, box(.62, .12, .62), mat(S.stone), x, y + h, z); A(g, c5(.12, .15, .26, 5), mat('#8a4a32'), x, y + h + .16, z); }
const flowerbox = (g, S, x, y, z, w) => { A(g, box(w, .16, .2), mat(S.wood), x, y, z); for (let i = 0; i < 4; i++) { A(g, cn(.07, .2, 4), mat(S.leaf), x - w * .36 + i * w * .24, y + .16, z); A(g, ico(.05), mat(i % 2 ? S.accent : '#fff3c4'), x - w * .36 + i * w * .24, y + .28, z); } };
const signAt = (g, S, x, y, z, col) => { A(g, box(.08, .08, .9), mat(S.wood2), x, y + .5, z + .4); A(g, box(.03, .3, .03), mat(S.metal), x, y + .34, z + .7); const b = J(g, x, y, z + .7); A(b, box(.08, .56, .7), mat(S.wood)); A(b, box(.1, .44, .58), mat(col)); const m = motif(b, S, .06, 0, 0, 1.4); m.rotation.y = UP; const m2 = motif(b, S, -.06, 0, 0, 1.4); m2.rotation.y = -UP; };

// a house, eight shapes. o is what the game asked for: w, d (the footprint), h, floors, stone, chimney, sign (a colour)
export function house(S, v = 0, o = {}) { const g = Gp(), M = manner(S), w = o.w || 6, d = o.d || 5, h = o.h || 3.4, fl = o.floors || 1, k = v % 8, rc = M.roofs[(v >> 1) % M.roofs.length], F = d / 2;
  let mw = w, mx = 0, md = d, mz = 0;                                                                        // the main block
  if (k === 1 || k === 6) { mw = w * (k === 6 ? .58 : .7); mx = (w - mw) / 2 * (k === 6 ? -1 : 1); }       // a side wing takes the rest of the footprint
  if (k === 3 || k === 5) { md = d * .76; mz = -(d - md) / 2; }                                             // set back, with a porch or a lean-to in front
  block(g, S, M, v, mx, mz, mw, md, h, { ...o, floors: fl }); const top = roofOn(g, S, M, v, mx, mz, mw, md, h, rc), fz = mz + md / 2, wide = mw > 4.4, yUp = h * .76, yLo = fl > 1 ? h * .3 + .2 : h * .56;
  const win = (x, y, z, lit, shut = 1) => { pane(g, S, M, x, y, z + .03, .62, .8, lit, 0, shut); if ((v + Math.round(x * 3)) % 4 === 0) flowerbox(g, S, x, y - .62, z + .2, .8); };
  // the wing, the bay over the door, the porch, the lean-to
  if (k === 1 || k === 6) { const sw = w - mw, sx = mx + (mx > 0 ? -1 : 1) * (mw / 2 + sw / 2), sh = k === 6 ? h * .62 : Math.min(h * .7, 2.6), sd = d * (k === 6 ? 1 : .8); block(g, S, M, v + 1, sx, 0, sw, sd, sh, { stone: k === 1 || o.stone });
    if (k === 6) roofOn(g, S, M, v, sx, 0, sw, sd, sh, shade(rc, .86), { bare: 1 }); else A(g, wedge(sd + .5, 1.0, sw + .3), mat(shade(rc, .86)), sx, sh - .04, 0, 0, mx > 0 ? UP : -UP, 0); pane(g, S, M, sx, sh * .56, sd / 2 + .03, .5, .6, 0, 0, 0); }
  if (k === 2 || k === 7) { const bw = Math.min(2.6, mw * .42), bx = mx + (k === 7 ? mw * .22 : -mw * .22); A(g, box(bw, .9, .5), mat(M.walls[(v + 1) % M.walls.length]), bx, h + .3, fz - .2); A(g, gable(bw + .5, 1.1, 1.8), mat(shade(rc, .88)), bx, h + .7, fz - .7); pane(g, S, M, bx, h + .36, fz + .08, .5, .56, 1, 0, 0); }
  if (k === 3) { const pd = d - md; for (const s of [-1, 1]) A(g, box(.16, h * .62, .16), mat(S.wood2), mx + s * (mw / 2 - .2), .3 + h * .31, F - .16); A(g, wedge(mw + .4, .7, pd + .5), mat(shade(rc, .86)), mx, h * .62 + .26, F - pd / 2 + .1); A(g, box(mw, .1, pd), mat(S.wood), mx, .4, F - pd / 2); A(g, box(.9, .5, .4), mat(S.wood), mx + mw * .3, .7, F - .4); }
  if (k === 5) { const pd = d - md; block(g, S, M, v + 2, mx, F - pd / 2, mw * .6, pd, h * .6, { stone: 1 }); A(g, wedge(mw * .6 + .4, .8, pd + .4), mat(shade(rc, .86)), mx, h * .6 - .04, F - pd / 2 + .06); }
  if (k === 4) { A(g, box(1.0, .8, .9), mat(M.walls[v % M.walls.length]), mx - mw * .2, h + .5, fz - .7); A(g, gable(1.3, .6, 1.2), mat(shade(rc, .88)), mx - mw * .2, h + .86, fz - .6); pane(g, S, M, mx - mw * .2, h + .5, fz - .22, .44, .46, 1, 0, 0); }
  // the door and the windows of the front
  const dz = k === 5 ? F : fz, dx = wide || k === 5 ? mx : mx - mw * .2; doorAt(g, S, dx, dz, w > 8 ? 1.3 : 1); motif(g, S, dx, 2.62, dz + .12, 1.1);
  if (k === 5) { for (const s of [-1, 1]) pane(g, S, M, mx + s * mw * .21, h * .34, F + .03, .44, .56, s > 0 && v % 2, 0, 0); if (fl > 1) for (const s of [-1, 1]) win(mx + s * mw * .28, yUp, fz, s < 0); }
  else if (wide) { for (const s of [-1, 1]) { win(mx + s * mw * .3, yLo, fz, (v + (s > 0 ? 1 : 0)) % 3 === 0); if (fl > 1) win(mx + s * mw * .3, yUp, fz, (v + (s > 0 ? 0 : 1)) % 3 === 0); } if (fl > 1) win(mx, yUp, fz, 0, 0); }
  else { win(mx + mw * .24, yLo, fz, v % 2, 0); if (fl > 1) win(mx, yUp, fz, 1); }
  for (const s of [-1, 1]) { pane(g, S, M, mx + s * (mw / 2 + .03), fl > 1 ? yUp : yLo, mz, .56, .76, (v + (s > 0 ? 1 : 0)) % 2, s * UP, 0); if (fl > 1) pane(g, S, M, mx + s * (mw / 2 + .03), yLo, mz + md * .2, .56, .76, 0, s * UP, 0); }
  pane(g, S, M, mx - mw * .2, yLo, mz - md / 2 - .03, .56, .76, 0, PI, 0);
  // a shop front, a hanging sign, the chimney, a woodpile
  if (k === 7 || (o.sign && w > 8)) { const aw = Math.min(mw * .36, 3.0), ax = mx + mw * .3; A(g, box(aw, .06, 1.0), mat(o.sign || S.cloth), ax, 2.3, fz + .46, .3, 0, 0); for (let i = 0; i < 4; i++) A(g, box(aw / 8, .07, 1.0), mat('#f4f0e8'), ax - aw * .38 + i * aw * .25, 2.3, fz + .47, .3, 0, 0); for (const s of [-1, 1]) A(g, box(.06, 1.9, .06), mat(S.wood2), ax + s * (aw / 2 - .1), 1.24, fz + .9); A(g, box(aw * .8, .6, .5), mat(S.wood), ax, .64, fz + .5); for (let i = 0; i < 3; i++) A(g, ico(.13), mat([S.accent, GOLD, S.leaf][i]), ax - aw * .2 + i * aw * .2, 1.04, fz + .5); }
  if (o.sign) signAt(g, S, mx - mw / 2 + .5, 2.9, fz, o.sign);
  if (o.chimney !== false) chimney(g, S, M, mx + mw * (k % 2 ? -.28 : .28), M.roof === 'flat' ? h + .2 : h + (top - h) * .5, mz - md * .12, M.roof === 'flat' ? 1.3 : (top - h) * .7 + .4);
  if (k === 0 || k === 4) for (let i = 0; i < 3; i++) A(g, c5(.1, .1, .9, 5), mat(i % 2 ? S.wood : S.wood2), mx + mw / 2 - .7, .5 + (i === 2 ? .17 : 0), fz + .14 + (i === 1 ? .2 : i === 2 ? .1 : 0), 0, 0, UP);
  return g; }

// ================= town walls and towers
export function wall(S, f, len = 3.4) { const g = Gp(), M = manner(S), st = mat(S.stone), st2 = mat(S.stone2);
  if (M.logs) { A(g, box(len, .5, 1.0), st2, 0, .25, 0); const n = 6; for (let i = 0; i < n; i++) { const hh = 2.7 + (i % 2) * .34; A(g, c5(len / n * .5, len / n * .56, hh, 5), mat(i % 2 ? S.wood : S.wood2), -len / 2 + len * (i + .5) / n, .4 + hh / 2, 0); A(g, cn(len / n * .5, .46, 5), mat(S.wood2), -len / 2 + len * (i + .5) / n, .4 + hh + .23, 0); } A(g, box(len, .18, .16), mat(S.wood2), 0, 1.7, .3); A(g, box(len, .12, .7), mat(S.wood), 0, 2.0, -.6); if (M.top === 'snow') A(g, box(len, .1, .7), mat('#ffffff'), 0, 2.1, -.6); return g; }
  A(g, box(len + .02, .5, 1.1), st2, 0, .25, 0); A(g, box(len, 2.3, .9), st, 0, 1.5, 0); A(g, box(len + .02, .2, 1.05), st2, 0, 2.7, 0);
  for (let i = 0; i < 3; i++) { const x = (i - 1) * len * .34; A(g, box(len * .19, .56, .34), st, x, 3.06, .3); if (M.lancet) A(g, cn(len * .1, .3, 4), st2, x, 3.5, .3, 0, PI / 4, 0); }
  for (let i = 0; i < 5; i++) A(g, box(len * .2, .34, .06), mat(shade(S.stone, .86)), -len * .34 + (i % 3) * len * .32, .9 + Math.floor(i / 3) * .9 + (i % 2) * .3, .46);
  A(g, box(.5, 2.0, .3), st2, 0, 1.2, .5, -.12, 0, 0); if (M.top === 'moss') A(g, box(len * .3, .1, .3), mat('#5a7a3a'), len * .2, 2.84, .2); if (M.top === 'snow') A(g, box(len, .1, .5), mat('#ffffff'), 0, 2.84, -.2); if (M.top === 'gilt') A(g, box(len, .06, .08), mat(GOLD), 0, 2.6, .46);
  return g; }
export function tower(S, f) { const g = Gp(), M = manner(S), st = mat(S.stone), st2 = mat(S.stone2), rc = M.roofs[0];
  if (M.logs) { for (let i = 0; i < 4; i++) { const a = i * UP + PI / 4; A(g, c5(.2, .24, 5.0, 6), mat(S.wood2), Math.cos(a) * 1.0, 2.5, Math.sin(a) * 1.0); A(g, box(.1, 2.6, .1), mat(S.wood), Math.cos(a + PI / 4) * .72, 1.6, Math.sin(a + PI / 4) * .72, 0, -a + PI / 4, .5); } A(g, box(2.6, .24, 2.6), mat(S.wood), 0, 4.5, 0); for (const s of [-1, 1]) { A(g, box(2.6, .7, .12), mat(S.wood2), 0, 5.0, s * 1.25); A(g, box(.12, .7, 2.6), mat(S.wood2), s * 1.25, 5.0, 0); } for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, box(.14, 1.5, .14), mat(S.wood2), a * 1.1, 5.4, b * 1.1); A(g, cn(2.1, 1.5, 4), mat(rc), 0, 6.9, 0, 0, PI / 4, 0); if (M.top === 'snow') A(g, cn(1.3, .6, 4), mat('#ffffff'), 0, 7.4, 0, 0, PI / 4, 0); }
  else { A(g, c5(1.4, 1.6, .6, 8), st2, 0, .3, 0); A(g, c5(1.2, 1.36, 4.4, 8), st, 0, 2.6, 0); A(g, c5(1.5, 1.24, .5, 8), st2, 0, 4.9, 0); ring(8, (a, i) => { if (i % 2) A(g, box(.5, .5, .3), st, Math.sin(a) * 1.4, 5.4, Math.cos(a) * 1.4, 0, a, 0); }); A(g, cn(1.5, M.roof === 'steep' ? 2.6 : 1.9, 8), mat(rc), 0, M.roof === 'steep' ? 6.6 : 6.2, 0);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; A(g, box(.16, .7, .1), mat(DARK), Math.sin(a) * 1.27, 2.2 + i * .9, Math.cos(a) * 1.27, 0, a, 0); } ring(4, (a, i) => A(g, box(.5, .3, .08), mat(shade(S.stone, .86)), Math.sin(a + .4) * 1.3, 1.2 + i * .8, Math.cos(a + .4) * 1.3, 0, a + .4, 0)); if (M.top === 'snow') A(g, cn(.9, .6, 8), mat('#ffffff'), 0, M.roof === 'steep' ? 7.7 : 6.9, 0); }
  const y = M.logs ? 7.6 : (M.roof === 'steep' ? 7.9 : 7.1); A(g, c5(.03, .04, 1.4, 4), mat(S.wood2), 0, y + .6, 0); const b = J(g, 0, y + .9, .34); A(b, box(.04, .6, .7), mat(S.cloth)); A(b, box(.05, .1, .7), mat(S.accent), 0, .25, 0); const m = motif(b, S, .04, -.02, 0, 1.3); m.rotation.y = UP; return g; }

// ================= trees: each land's own three (the game has a list of needle trees, one of broad-leaved, one of bare)
const trunk = (g, c, h, r = .2, lean = 0) => A(g, c5(r * .6, r, h, 5), mat(c), lean * h / 2, h / 2, 0, 0, 0, -lean);
const SP = {
  oak: (g, S, o) => { trunk(g, o.bark || '#4e3524', 2.0, .28, .04); A(g, c5(.05, .09, .9, 4), mat(o.bark || '#4e3524'), .4, 1.6, 0, 0, 0, -.9); [[0, 2.7, 0, 1.25], [.85, 2.4, .3, .9], [-.75, 2.5, -.4, .85], [.1, 3.3, -.2, .8]].forEach(([x, y, z, r], i) => A(g, ico(r), mat(o.leaves[i % o.leaves.length]), x, y, z, i, i * 2, 0, 1.1, .85, 1.1)); },
  birch: (g, S, o) => { A(g, c5(.09, .14, 3.0, 5), mat('#e8e4d8'), .05, 1.5, 0, 0, 0, -.03); for (let i = 0; i < 3; i++) A(g, box(.2, .05, .2), mat('#3a3430'), .03 + i * .01, .6 + i * .7, 0, 0, i, 0); [[0, 3.2, 0, .8], [.4, 2.6, .2, .6], [-.35, 2.8, -.2, .55]].forEach(([x, y, z, r], i) => A(g, ico(r), mat(o.leaves[i % o.leaves.length]), x, y, z, i, i, 0, .9, 1.2, .9)); },
  pine: (g, S, o) => { trunk(g, o.bark || '#4a3322', 1.4, .2); [[1.35, 1.7, 1.9], [1.05, 1.5, 2.8], [.7, 1.3, 3.6]].forEach(([r, h, y], i) => { A(g, cn(r, h, 6), mat(o.leaves[i % o.leaves.length]), 0, y, 0, 0, i, 0); if (o.snow) A(g, cn(r * .74, h * .5, 6), mat('#f4f8f9'), 0, y + h * .26, 0, 0, i, 0); }); },
  spruce: (g, S, o) => { trunk(g, o.bark || '#3a2e24', 1.0, .16); for (let i = 0; i < 4; i++) { A(g, cn(1.0 - i * .2, 1.3, 6), mat(o.leaves[i % o.leaves.length]), 0, 1.4 + i * .82, 0, 0, i, 0); if (o.snow) A(g, cn(.76 - i * .16, .6, 6), mat('#f4f8f9'), 0, 1.76 + i * .82, 0, 0, i, 0); } },
  palm: (g, S, o) => { for (let i = 0; i < 5; i++) A(g, c5(.15 - i * .012, .18 - i * .012, .8, 5), mat(o.bark || '#8a6a42'), i * i * .04, .4 + i * .74, 0, 0, 0, -i * .08); for (let i = 0; i < 6; i++) { const a = i * 1.05; A(g, ico(.5), mat(o.leaves[i % o.leaves.length]), .64 + Math.sin(a) * .8, 3.6, Math.cos(a) * .8, .5, a, 0, .4, .1, 2.0); } A(g, ico(.16), mat('#6a4a2e'), .7, 3.56, 0); },
  willow: (g, S, o) => { trunk(g, o.bark || '#5a5440', 2.2, .3, .08); A(g, ico(1.2), mat(o.leaves[0]), .2, 2.9, 0, 0, 0, 0, 1.2, .6, 1.2); for (let i = 0; i < 7; i++) { const a = i * .9, l = 1.2 + (i % 3) * .5; A(g, box(.14, l, .06), mat(o.leaves[i % o.leaves.length]), .2 + Math.sin(a) * 1.2, 2.8 - l / 2, Math.cos(a) * 1.2); } },
  bare: (g, S, o) => { const bk = o.bark || '#3b3029', lean = .05; trunk(g, bk, 2.6, .22, lean);
    [[1.3, .6, 1.2, .9], [1.7, 3.4, 1.0, .8], [2.1, 2.0, .9, .6], [2.4, 5.0, .8, .5], [2.5, .2, .7, .2]].forEach(([y, a, l, tilt], i) => { const sx = Math.sin(a) * Math.sin(tilt), sz = Math.cos(a) * Math.sin(tilt), cy = Math.cos(tilt), bx = lean * y;
      A(g, c5(.035, .075, l, 4), mat(bk), bx + sx * l / 2, y + cy * l / 2, sz * l / 2, Math.cos(a) * tilt, 0, -Math.sin(a) * tilt); if (o.tips && i !== 2) A(g, octa(.09), mat(o.tips, o.glow ? 1 : 0), bx + sx * (l + .1), y + cy * (l + .1), sz * (l + .1), 0, 0, 0, .7, 1.4, .7);
      if (o.few && i % 2 === 0) A(g, ico(.3), mat(o.few), bx + sx * l, y + cy * l + .1, sz * l, i, i, 0, 1, .6, 1); }); },
  apple: (g, S, o) => { trunk(g, o.bark || '#5a4028', 1.5, .24, .06); A(g, ico(1.25), mat(o.leaves[0]), .1, 2.3, 0, 0, 1, 0, 1.2, .8, 1.2); A(g, ico(.8), mat(o.leaves[1 % o.leaves.length]), -.6, 2.0, .4, 1, 0, 0); for (let i = 0; i < 6; i++) A(g, octa(.1), mat(o.fruit || '#c82a2a'), .1 + Math.sin(i * 1.05) * 1.1, 2.0 + (i % 3) * .3, Math.cos(i * 1.05) * 1.1); },
};
// [the needle-tree list, the broad-leaved list, the bare list] for each area
const MIX = {
  vale: [['pine', { leaves: ['#2f5034', '#355a38', '#3d653e'] }], ['oak', { leaves: ['#c27a2c', '#d39a3a', '#a85a26'] }], ['bare', { few: '#8a5a2a' }]],
  weald: [['spruce', { leaves: ['#1e4a2e', '#24542e'] }], ['oak', { leaves: ['#2e6a34', '#3a7a3a', '#24542e'], bark: '#3a3020' }], ['bare', { bark: '#3a3020', few: '#6a9a44' }]],
  marsh: [['willow', { leaves: ['#5a7a4a', '#6a8a52'] }], ['willow', { leaves: ['#6a8a52', '#7a9a5a'] }], ['bare', { bark: '#4a463a', tips: '#c8ffb0', glow: 1 }]],
  ash: [['bare', { bark: '#2a2420', tips: '#ff8a3a', glow: 1 }], ['bare', { bark: '#3a302a', few: '#5a3a2a' }], ['bare', { bark: '#1e1a18' }]],
  coast: [['palm', { leaves: ['#4a8a3a', '#5a9a42'] }], ['apple', { leaves: ['#5a9a4a', '#6aaa52'], fruit: '#f0a030' }], ['bare', { bark: '#8a7a62', few: '#7a9a6a' }]],
  grave: [['spruce', { leaves: ['#3a3a44', '#44424e'], bark: '#2a2030' }], ['bare', { bark: '#3a2e3a', few: '#7a6a9a' }], ['bare', { bark: '#2a2030', tips: '#b9a6ff', glow: 1 }]],
  north: [['spruce', { leaves: ['#2e5a4a', '#356452'], snow: 1 }], ['birch', { leaves: ['#d8c86a', '#c8b85a'] }], ['bare', { bark: '#4a4038', tips: '#dff4ff' }]],
  crown: [['pine', { leaves: ['#2a5a3a', '#346a42', '#3e7a4a'] }], ['apple', { leaves: ['#4a7a3a', '#5a8a42'], fruit: GOLD }], ['birch', { leaves: ['#7aaa5a', '#8aba62'] }]],
};
const mixOf = S => MIX[S.id] || [['pine', { leaves: [shade(S.leaf, .8), S.leaf, shade(S.leaf, 1.15)] }], ['oak', { leaves: [S.leaf, shade(S.leaf, 1.2), shade(S.leaf, .85)], bark: S.wood2 }], ['bare', { bark: S.wood2, tips: S.glow, glow: 1 }]];
// which: 0 the needle list, 1 the broad-leaved list, 2 the bare list. Fitted to the height of the game's own tree
export function treeOf(S, which = 0) { const g = Gp(), [sp, o] = mixOf(S)[which], B = Gp(); SP[sp](B, S, o); g.add(B); B.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(B), want = [4.6, 4.2, 3.4][which]; B.scale.setScalar(want / (bb.max.y || 1)); return g; }

// ================= for the sample page
export const SCENE_SAMPLES = {};
{ const P = SCENE_SAMPLES, O = [{}, { floors: 2, h: 5.4 }, { w: 5.5 }, { stone: true, sign: '#9a2a2a' }, {}, { floors: 2, h: 5.2 }, { w: 7 }, { w: 10, d: 7, floors: 2, h: 5.6, sign: '#c8782a' }];
  for (const s of ['vale', 'north', 'coast']) for (let v = 0; v < 8; v++) P['House ' + (v + 1) + ' (' + s + ')'] = () => house(STYLES[s], v, O[v]);
  for (const s of ['weald', 'marsh', 'ash', 'grave', 'crown', 'deep', 'sky', 'moon']) for (const v of [0, 3]) P['House ' + (v + 1) + ' (' + s + ')'] = () => house(STYLES[s], v, O[v]);
  for (const s in STYLES) for (let i = 0; i < 3; i++) P['Trees: ' + s + ' ' + ['needle', 'leaf', 'bare'][i]] = () => treeOf(STYLES[s], i);
  for (const s of ['vale', 'north', 'coast', 'grave', 'crown', 'ash']) { P['Town wall (' + s + ')'] = () => { const g = Gp(); for (let i = 0; i < 3; i++) { const w = wall(STYLES[s], 'human', 3.4); w.position.x = (i - 1) * 3.4; g.add(w); } return g; }; P['Town tower (' + s + ')'] = () => tower(STYLES[s], 'human'); } }
