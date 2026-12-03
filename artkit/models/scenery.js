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

// ================= houses
// Nothing here is a plain box: walls lean, roofs sag and sweep past the walls, upper floors hang over the street, and some
// houses are round. Each area has its own way: the Vale's crooked half-timber, the north's log halls under boat-keel roofs
// with crossed dragon beams, the coast's round whitewashed houses under upturned-hull roofs.
// A wall that leans: a w0 x d0 foot rising to w1 x d1
function frust(w0, d0, w1, d1, h) { const B = [[-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2]], T = [[-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]], P = [];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; P.push(...B[n], ...B[k], ...T[k], ...B[n], ...T[k], ...T[n]); } P.push(...T[0], ...T[3], ...T[2], ...T[0], ...T[2], ...T[1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }
// A roof with its ridge along x. sag lifts the ridge at the ends, flare kicks the eaves out, prow pushes the ridge out past the
// gable like a ship's stem, round gives an upturned-hull section
function roofGeo(L, W, H, o = {}) { const sag = o.sag || 0, fl = o.flare || 0, prow = o.prow || 0, ns = o.ns || 6, P = [];
  const half = o.round ? [[W / 2 + fl, 0], [W / 2 * .94, H * .4], [W / 2 * .66, H * .76], [W / 2 * .3, H * .95], [0, H]] : fl ? [[W / 2 + fl, 0], [W / 2 * .6, H * .3], [0, H]] : [[W / 2, 0], [0, H]];
  const prof = [...half.map(([z, y]) => [-z, y]), ...half.slice(0, -1).reverse()], S = [], tri = (p, q, r) => P.push(...p, ...q, ...r);
  for (let i = 0; i <= ns; i++) { const t = i / ns * 2 - 1, lift = 1 + sag * t * t; S.push(prof.map(([z, y]) => [t * L / 2 + Math.sign(t) * prow * (y / H) * Math.abs(t) ** 3, y * lift, z])); }
  const m = prof.length - 1; for (let i = 0; i < ns; i++) { for (let j = 0; j < m; j++) { tri(S[i][j], S[i][j + 1], S[i + 1][j + 1]); tri(S[i][j], S[i + 1][j + 1], S[i + 1][j]); } tri(S[i][0], S[i + 1][0], S[i + 1][m]); tri(S[i][0], S[i + 1][m], S[i][m]); }
  for (const e of [0, ns]) { const c = [S[e][0][0], 0, 0]; for (let j = 0; j < m; j++) e ? tri(c, S[e][j], S[e][j + 1]) : tri(c, S[e][j + 1], S[e][j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }
const _u = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
// A bent, tapering tube through the points P, radius R (one number, or one for each point), n sides. tw turns each ring a
// little more than the last (a twisted horn), sz flattens it. This is what fangs, ribs, boughs and crescents are made of
const _q = new THREE.Quaternion(), _t = new THREE.Vector3(), _p = new THREE.Vector3();
function tube(P, R, n = 6, tw = 0, sz = 1) { const rings = [], V = [], tri = (a, b, c) => V.push(...a, ...b, ...c);
  for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; _t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); _q.setFromUnitVectors(_u, _t); const r = typeof R === 'number' ? R : R[i], rg = [];
    for (let j = 0; j < n; j++) { const an = j / n * PI * 2 + tw * i; _p.set(Math.cos(an) * r, 0, Math.sin(an) * r * sz).applyQuaternion(_q); rg.push([P[i][0] + _p.x, P[i][1] + _p.y, P[i][2] + _p.z]); } rings.push(rg); }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; tri(rings[i][j], rings[i + 1][j], rings[i + 1][k]); tri(rings[i][j], rings[i + 1][k], rings[i][k]); }
  for (const e of [0, rings.length - 1]) for (let j = 1; j < n - 1; j++) e ? tri(rings[e][0], rings[e][j + 1], rings[e][j]) : tri(rings[e][0], rings[e][j], rings[e][j + 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); return g; }
// a tube bowed from a to b by way of c, thinning from r0 to r1
function bow(g, m, a, c, b, r0, r1 = .03, n = 5, k = 8, tw = 0) { const P = [], R = []; for (let i = 0; i <= k; i++) { const t = i / k, u = 1 - t; P.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * t * c[j] + t * t * b[j])); R.push(r0 + (r1 - r0) * t); } return A(g, tube(P, R, n, tw), m); }
// a crescent moon standing up, horns to the sky
function crescent(R, fat = .26, s = 2.1, n = 12) { const P = [], Rr = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, a = -UP + t * s; P.push([Math.cos(a) * R, Math.sin(a) * R, 0]); Rr.push(Math.max(.02, R * fat * Math.cos(t * UP) ** .8)); } return tube(P, Rr, 6, 0, .45); }
export { ico, c5, cn, gable, wedge, frust, roofGeo, strut, tube, bow, crescent };
function strut(g, m, x0, y0, z0, x1, y1, z1, t = .16) { _d.set(x1 - x0, y1 - y0, z1 - z0); const l = _d.length(), me = A(g, box(t, l, t), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); me.quaternion.setFromUnitVectors(_u, _d.normalize()); return me; }

// how each area builds. flare: how far the walls lean out (in, if negative). pitch, sag, eave, prow, hull: the roof. win: its windows.
// logs, lancet, top and roof are also read by the walls and towers below
const HM = {
  vale: { walls: ['#e0d4b8', '#d8cdb5', '#e8dcc0'], frame: 1, flare: .3, pitch: 1.0, sag: .22, eave: .55, prow: .3, bell: 1, roofs: ['#8a4a32', '#a05a36', '#6a7a3a', '#3a4a6a'], win: 'shut', hat: 'cone', deco: 'vale', top: 'moss', roof: 'tile' },
  weald: { walls: ['#6a5a3a', '#5a4a2e'], logs: 1, flare: .12, pitch: 1.15, sag: .3, eave: .7, prow: .2, hull: 1, roofs: ['#6a7a3a', '#5a6a34', '#7a7a44'], win: 'small', hat: 'cone', deco: 'vale', top: 'moss', roof: 'thatch' },
  marsh: { walls: ['#8a8470', '#7a7a68'], frame: 1, flare: .2, pitch: 1.2, sag: .12, eave: .6, prow: 0, hull: 1, roofs: ['#8a7a4a', '#7a6a44'], win: 'small', hat: 'cone', deco: 'vale', top: 'reed', roof: 'thatch' },
  ash: { walls: ['#4a4644', '#5a5654'], flare: -.2, pitch: .5, sag: 0, eave: .2, prow: 0, roofs: ['#2a2422', '#3a3432'], win: 'slit', hat: 'cone', deco: 'ash', top: 'ember', roof: 'flat', iron: 1 },
  coast: { walls: ['#f2ece0', '#e8e0d0', '#e0e8e4'], round: 1, flare: 0, pitch: .78, sag: 0, eave: .4, prow: .0, hull: 1, roofs: ['#3a5a8a', '#4a6a9a', '#a85a3a', '#3a7a7a'], win: 'port', hat: 'dome', deco: 'coast', top: 'gull', roof: 'low' },
  grave: { walls: ['#8a8496', '#7a748a'], flare: -.1, pitch: 1.8, sag: .34, eave: .3, prow: .35, roofs: ['#3a2a4a', '#2a2030', '#4a3a4a'], win: 'lancet', hat: 'cone', deco: 'grave', top: 'bone', roof: 'steep', lancet: 1 },
  north: { walls: ['#6a5238', '#5a4a3a', '#7a5a3a'], logs: 1, flare: -.14, pitch: 1.5, sag: .16, eave: .3, prow: 1.0, roofs: ['#4a5a4a', '#5a4a3a', '#3a4a5a'], win: 'small', hat: 'stave', deco: 'north', top: 'snow', roof: 'steep' },
  night: { walls: ['#4a4a5e', '#3e3e52', '#55506a'], frame: 1, flare: .34, pitch: 1.7, sag: .3, eave: .5, prow: .4, bell: 1, roofs: ['#2a2a4a', '#3a2a4a', '#22283a'], win: 'lancet', hat: 'cone', deco: 'crown', top: 'soot', roof: 'steep', lancet: 1 },
  crown: { walls: ['#ece4d4', '#dcd4c4'], frame: 1, flare: .22, pitch: 1.35, sag: .12, eave: .5, prow: .2, bell: 1, roofs: ['#7a1a2a', '#2a3a6a', '#4a4a5a'], win: 'shut', hat: 'cone', deco: 'crown', top: 'gilt', roof: 'steep' },
};
const manner = S => HM[S.id] || { walls: [shade(S.stone, 1.15), S.stone], frame: 0, flare: .2, pitch: 1.0, sag: .2, eave: .5, prow: .25, bell: 1, roofs: [S.cloth, shade(S.cloth, .8), S.wood2], win: 'shut', hat: 'cone', deco: 'plain', top: S.dress, roof: 'tile' };

// one block of walls. Returns how wide and deep it is at the top
function body(g, C, x, z, w, d, h, y0 = 0, o = {}) { const { S, M } = C, f = o.flare === undefined ? M.flare : o.flare, w1 = w + 2 * f, d1 = d + 2 * f, wc = o.stone ? S.stone : (o.col || C.wall), tr = mat(S.wood2);
  if (M.round && !o.square) A(g, new THREE.CylinderGeometry(1.06, 1, h, 8, 1), mat(wc), x, y0 + h / 2, z, 0, PI / 8, 0, w / 2 * 1.07, 1, d / 2 * 1.07); else A(g, frust(w, d, w1, d1, h), mat(wc), x, y0, z);
  if (!y0) A(g, frust(w + .3, d + .3, w + .14, d + .14, .42), mat(S.stone2), x, 0, z);
  const at = (sx, sz, y) => [x + sx * (w / 2 + f * (y - y0) / h), y, z + sz * (d / 2 + f * (y - y0) / h)];
  if (M.logs && !o.stone) { for (let i = 0; i < Math.floor(h / .56); i++) { const y = y0 + .5 + i * .56, k = (y - y0) / h; A(g, frust(w + 2 * f * k + .14, d + 2 * f * k + .14, w + 2 * f * k + .14, d + 2 * f * k + .14, .09), mat(shade(wc, .68)), x, y, z); } for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(g, mat(shade(wc, .8)), ...at(a * 1.03, b * 1.03, y0), ...at(a * 1.03, b * 1.03, y0 + h), .3); }
  else if (M.frame && !o.stone && !M.round) { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(g, tr, ...at(a, b, y0 + (y0 ? 0 : .3)), ...at(a, b, y0 + h), .24); for (const b of [-1, 1]) { strut(g, tr, ...at(-1, b, y0 + h - .1), ...at(1, b, y0 + h - .1), .2); strut(g, tr, ...at(-1, b, y0 + (y0 ? .1 : .5)), ...at(1, b, y0 + (y0 ? .1 : .5)), .16); }
    for (const a of [-1, 1]) { strut(g, tr, ...at(a, -1, y0 + h - .1), ...at(a, 1, y0 + h - .1), .2); const p = at(a * .5, 1.01, y0 + (y0 ? .1 : .5)), q = at(a * .5, 1.01, y0 + h - .1); strut(g, tr, ...p, ...q, .14); const e = at(a * 1, 1.01, y0 + (y0 ? .1 : .5)), t = at(a * .5, 1.01, y0 + h * .62); strut(g, tr, ...e, ...t, .12); } }
  else if (o.stone || M.iron || M.deco === 'grave') for (let i = 0; i < 6; i++) { const y = y0 + .7 + (i % 3) * (h - 1) / 3, q = at((i % 2 ? .3 : -.4) + (i > 2 ? .2 : 0), 1.005, y); A(g, box(w * .2, .3, .07), mat(shade(wc, .84)), ...q); }
  if (M.round && !o.square) for (let i = 0; i < 2; i++) A(g, tor(1, .05), mat(shade(wc, .86)), x, y0 + h * (.3 + i * .5), z, UP, 0, 0, w / 2 * 1.08, d / 2 * 1.08, 1);
  return { w1, d1, at }; }
function roofAt(g, C, x, y, z, L, W, col, along = 'x', o = {}) { const { S, M } = C, H = o.H || W * .5 * M.pitch * (o.pitch || 1), R = J(g, x, y, z, 0, along === 'z' ? UP : 0, 0), sag = o.sag === undefined ? M.sag : o.sag, prow = M.prow * (o.prow === undefined ? 1 : o.prow), rc = mat(col), dk = mat(shade(col, .72)), yEnd = H * (1 + sag);
  A(R, roofGeo(L, W, H, { sag, flare: M.bell || M.hull ? M.eave : 0, prow, round: M.hull, ns: 6 }), rc, 0, -.08, 0);
  for (let i = 0; i < 9; i++) { const t = (i - 4) / 4.3, yy = H * (1 + sag * t * t); A(R, box(L / 9.2, .1, .2), dk, t * L / 2, yy - .05, 0); }
  if (M.deco === 'north') { if (!o.plain) for (const e of [-1, 1]) { const xe = e * (L / 2 + prow * .7); for (const q of [-1, 1]) { strut(R, mat(S.wood2), e * L / 2, H * .1, q * W * .42, xe + e * .1, yEnd + .9, -q * .4, .16); A(R, cn(.12, .4, 4), mat(S.wood2), xe + e * .2, yEnd + 1.1, -q * .46, 0, 0, e * -.7); } } A(R, roofGeo(L * .98, W * .56, H * .5, { sag, prow: prow * .5, ns: 4 }), mat('#ffffff'), 0, H * .53, 0); }
  else if (M.deco === 'coast') { A(R, box(L + .3, .14, .12), mat(S.wood2), 0, H + .02, 0); for (let i = 0; i < 4; i++) A(R, tor(W / 2 * .8, .04, PI), mat(shade(col, .8)), -L * .36 + i * L * .24, 0, 0, 0, UP, 0, 1, H / (W / 2 * .8) * 1.01, 1); if (!o.plain) { A(R, c5(.02, .03, .9, 4), mat(S.metal), L * .4, H + .45, 0); A(R, box(.5, .04, .04), mat(S.metal), L * .4, H + .8, 0); A(R, cn(.1, .24, 3), mat(GOLD), L * .4 + .3, H + .8, 0, 0, 0, -UP); } }
  else if (M.deco === 'vale' || M.deco === 'plain') { for (let i = 0; i < 2; i++) A(R, box(.6, .1, .5), mat(i ? '#5a7a3a' : '#6a9a44'), (i ? .3 : -.34) * L, H * .46, (i ? 1 : -1) * W * .27, (i ? .9 : -.9), 0, 0); }
  else for (const e of [-1, 1]) A(R, cn(.09, .5, 4), mat(M.deco === 'crown' ? GOLD : M.deco === 'ash' ? S.metal : BONE), e * (L / 2 + prow * .8), yEnd + .2, 0);
  return H; }
// a round tower with its hat: a bent cone, a stave spire or a dome
function turret(g, C, x, z, r, h, col, o = {}) { const { S, M } = C, wc = o.stone ? S.stone : C.wall, f = M.flare > 0 ? .12 : M.flare < 0 ? -.1 : 0;
  A(g, new THREE.CylinderGeometry(r + f, r, h, 8, 1), mat(wc), x, h / 2, z); A(g, c5(r + .12, r + .16, .4, 8), mat(S.stone2), x, .2, z); for (let i = 0; i < 2; i++) A(g, c5(r + f * (.3 + i * .5) + .05, r + f * (.3 + i * .5) + .05, .1, 8), mat(M.logs ? shade(wc, .7) : S.wood2), x, h * (.34 + i * .5), z);
  if (M.hat === 'dome') { A(g, c5(r + .2, r + f + .06, .2, 8), mat(wc), x, h + .1, z); A(g, ico(r + .1), mat(col), x, h + .2, z, 0, 0, 0, 1, .9, 1); A(g, c5(.03, .04, .6, 4), mat(S.metal), x, h + r + .5, z); A(g, ico(.09), mat(GOLD), x, h + r + .84, z); }
  else if (M.hat === 'stave') { for (let i = 0; i < 3; i++) A(g, cn((r + .5) * (1 - i * .28), 1.5, 4), mat(i % 2 ? shade(col, .85) : col), x, h + .6 + i * 1.05, z, 0, PI / 4, 0); A(g, cn(.5, .3, 4), mat('#ffffff'), x, h + 3.4, z, 0, PI / 4, 0); }
  else { const rr = r + .55; A(g, new THREE.CylinderGeometry(rr * .5, rr, 1.3, 8, 1), mat(col), x, h + .56, z); A(g, new THREE.CylinderGeometry(rr * .2, rr * .5, 1.2, 8, 1), mat(shade(col, .92)), x + .1, h + 1.76, z, 0, 0, -.14); A(g, cn(rr * .2, 1.0, 6), mat(col), x + .34, h + 2.74, z, 0, 0, -.4); A(g, ico(.08), mat(M.deco === 'crown' ? GOLD : S.metal), x + .56, h + 3.2, z); }
  return h; }
function win(g, C, x, y, z, ry = 0, s = 1, lit = 0, fb = 0) { const { S, M } = C, P = J(g, x, y, z, 0, ry, 0), k = M.win, gl = mat(lit ? S.glow : '#2a3a4a', lit ? 1 : 0), fr = mat(S.wood2);
  if (k === 'port') { A(P, c5(.36 * s, .36 * s, .1, 10), gl, 0, 0, .02, UP); A(P, tor(.36 * s, .07), mat(S.cloth), 0, 0, .06); A(P, box(.05, .7 * s, .14), mat(S.cloth)); A(P, box(.7 * s, .05, .14), mat(S.cloth)); return P; }
  const w = (k === 'small' ? .5 : k === 'slit' ? .26 : .64) * s, h = (k === 'lancet' ? 1.0 : k === 'slit' ? .9 : k === 'small' ? .56 : .84) * s; A(P, box(w + .18, h + .18, .1), fr); A(P, box(w, h, .13), gl); A(P, box(.05, h, .16), fr); if (k !== 'lancet' && k !== 'slit') A(P, box(w, .05, .16), fr); if (k === 'lancet') A(P, cn(w * .66, .44, 4), fr, 0, h / 2 + .2, 0, 0, PI / 4, 0, 1, 1, .2);
  if (k === 'shut' || k === 'small') for (const q of [-1, 1]) A(P, box(w * .46, h + .08, .05), mat(S.cloth), q * (w * .7 + .08), 0, .1, 0, q * -.5, 0); A(P, box(w + .34, .08, .2), mat(S.stone2), 0, -h / 2 - .1, .06); if (fb) flowerbox(P, S, 0, -h / 2 - .02, .22, w + .2); return P; }
function door(g, C, x, z, big = 1, ry = 0) { const { S, M } = C, D = J(g, x, 0, z, 0, ry, 0), dc = M.deco === 'coast' ? S.cloth : S.wood; A(D, box(1.1 * big, .16, .6), mat(S.stone2), 0, .36, .22); A(D, box(1.0 * big, 2.0, .12), mat(S.wood2), 0, 1.36, .02); A(D, box(.8 * big, 1.84, .16), mat(dc), 0, 1.3, .03); A(D, c5(.4 * big, .4 * big, .16, 8), mat(dc), 0, 2.2, .03, UP, 0, 0); A(D, tor(.44 * big, .07, PI), mat(S.wood2), 0, 2.2, .04);
  for (let i = 0; i < 2; i++) A(D, box(.82 * big, .08, .2), mat(S.metal), 0, .8 + i * .9, .04); A(D, ico(.05), mat(GOLD), .26 * big, 1.24, .16); motif(D, S, 0, 2.86, .1, 1.1); if (M.deco === 'north') for (const q of [-1, 1]) { A(D, box(.16, 2.5, .16), mat(S.wood2), q * .62 * big, 1.5, .06); A(D, cn(.1, .34, 4), mat(S.wood2), q * .62 * big, 2.9, .06); } return D; }
function chimney(g, C, x, y, z, h = 2) { const { S, M, v } = C, q = v % 2 ? 1 : -1; if (M.iron) { A(g, c5(.16, .2, h, 6), mat(shade(S.metal, .6)), x, y + h / 2, z, 0, 0, q * .06); A(g, cn(.28, .22, 6), mat(shade(S.metal, .6)), x + q * .06, y + h + .14, z); return; }
  const c = M.deco === 'coast' ? '#f2ece0' : S.stone2; for (let i = 0; i < 3; i++) A(g, box(.62 - i * .07, h / 3 + .05, .62 - i * .07), mat(i % 2 ? shade(c, .86) : c), x + (i - 1) * .09 * q, y + h / 3 * (i + .5), z, 0, i * .25, (i - 1) * .07 * q); A(g, box(.7, .12, .7), mat(S.stone), x + .1 * q, y + h, z, 0, .5, 0); A(g, c5(.12, .17, .34, 5), mat(M.deco === 'coast' ? S.cloth : '#8a4a32'), x + .1 * q, y + h + .22, z); }
const flowerbox = (g, S, x, y, z, w) => { A(g, box(w, .16, .2), mat(S.wood), x, y, z); for (let i = 0; i < 4; i++) { A(g, cn(.07, .2, 4), mat(S.leaf), x - w * .36 + i * w * .24, y + .16, z); A(g, ico(.05), mat(i % 2 ? S.accent : '#fff3c4'), x - w * .36 + i * w * .24, y + .28, z); } };
const signAt = (g, S, x, y, z, col) => { A(g, box(.08, .08, 1.0), mat(S.wood2), x, y + .5, z + .44); A(g, box(.03, .3, .03), mat(S.metal), x, y + .34, z + .8); const b = J(g, x, y, z + .8); A(b, box(.08, .6, .76), mat(S.wood)); A(b, box(.1, .48, .64), mat(col)); const m = motif(b, S, .06, 0, 0, 1.5); m.rotation.y = UP; const m2 = motif(b, S, -.06, 0, 0, 1.5); m2.rotation.y = -UP; };
const lamp = (g, S, x, y, z) => { A(g, box(.05, .05, .5), mat(S.metal), x, y + .2, z + .22); A(g, box(.2, .26, .2), mat(S.glow, 1), x, y, z + .46); A(g, cn(.18, .12, 4), mat(S.metal), x, y + .19, z + .46, 0, PI / 4, 0); };
// what an area leaves about the door
function yard(g, C, x, z, w) { const { S, M, v } = C;
  if (M.deco === 'north') { for (let i = 0; i < 4; i++) A(g, c5(.1, .1, .9, 5), mat(i % 2 ? S.wood : S.wood2), x + w * .34, .5 + Math.floor(i / 2) * .19, z + .16 + (i % 2) * .2, 0, 0, UP); A(g, c5(.34, .34, .06, 8), mat(S.cloth), x - w * .32, 1.6, z + .06, UP); A(g, ico(.09), mat(S.metal), x - w * .32, 1.6, z + .1); }
  else if (M.deco === 'coast') { for (let i = 0; i < 5; i++) { A(g, box(.02, .5, .02), mat('#a89a78'), x + w * .2 + i * .2, 1.2 - Math.sin(i / 4 * PI) * .2, z + .1, 0, 0, (i - 2) * .2); A(g, ico(.08), mat(i % 2 ? S.accent : '#e04a4a'), x + w * .2 + i * .2, .96 - Math.sin(i / 4 * PI) * .2, z + .12); } A(g, ico(.5), mat(S.wood), x - w * .34, .22, z + .5, 0, .4, 0, 1.5, .5, .6); A(g, tor(.2, .05), mat('#a89a78'), x - w * .1, .44, z + .5, UP); }
  else { A(g, c5(.24, .2, .5, 7), mat(S.wood), x + w * .36, .62, z + .34); if (v % 2) for (let i = 0; i < 5; i++) A(g, ico(.14), mat(i % 2 ? S.leaf : shade(S.leaf, 1.2)), x - w * .42 + (i % 2) * .1, .7 + i * .5, z + .08, i, i, 0, 1, 1, .5); } }

// a house, eight shapes that do not look alike: cottage, jettied gable-front, round tower house, L with a cross wing, catslide,
// A-frame, shop with a bay and a balcony, twin gables. o is what the game asked for: w, d (its footprint), h, floors, stone, sign
export function house(S, v = 0, o = {}) { const g = Gp(), M = manner(S), w = o.w || 6, d = o.d || 5, h = o.h || 3.4, fl = o.floors || 1, k = v % 12, F = d / 2;
  const C = { S, M, v, wall: o.stone ? S.stone : M.walls[v % M.walls.length], rc: M.roofs[(v >> 1) % M.roofs.length] }, f = M.flare, lit = i => (v + i) % 3 === 0, ov = M.bell || M.hull ? .3 : .9;
  // the windows and door of a block's front and sides
  const face = (B, x, z, bw, bd, bh, y0 = 0, dr = null, n = 2) => { const lv = bh > 4.4 ? [.3, .76] : [.56]; lv.forEach((t, li) => { for (let i = 0; i < n; i++) { const sx = n > 1 ? (i ? .56 : -.56) : (dr === null ? 0 : .5); if (dr !== null && !y0 && !li && Math.abs(sx - dr * 2) < .5) continue; const p = B.at(sx, 1, y0 + bh * t); win(g, C, p[0], p[1], p[2] + .04, 0, 1, lit(i + li), (v + i + li) % 2 === 0 && M.win === 'shut'); } });
    for (const q of [-1, 1]) { const p = B.at(q, 0, y0 + bh * lv[lv.length - 1]); win(g, C, p[0] + q * .04, p[1], p[2], q * UP, .9, lit(q + 2)); } if (dr !== null && !y0) { const p = B.at(dr * 2, 1, 0); door(g, C, p[0], p[2], w > 8 ? 1.25 : 1); } };
  if (k > 7) { oddHouse(g, C, k, w, d, h, o); if (o.sign) signAt(g, S, -w * .46, 3.0, F - .3, o.sign); return g; }
  if (k === 0) { const B = body(g, C, 0, 0, w, d, h); const H = roofAt(g, C, 0, h, 0, B.w1 + 1.1, B.d1 + ov, C.rc); face(B, 0, 0, w, d, h, 0, 0); chimney(g, C, -w * .3, h, -d * .1, H + .9); body(g, C, w * .2, F - .5, 1.3, .8, .9, h + .1, { flare: 0, square: 1 }); roofAt(g, C, w * .2, h + 1.0, F - .5, 1.5, 1.6, shade(C.rc, .9), 'z', { H: .7, sag: 0, prow: 0, plain: 1 }); win(g, C, w * .2, h + .56, F - .06, 0, .7, 1); yard(g, C, 0, F, w); }
  else if (k === 1) { const h1 = h * .5, lo = body(g, C, 0, 0, w * .86, d * .88, h1, 0, { stone: M.deco !== 'coast', flare: 0 }), up = body(g, C, 0, 0, w * .9, d * .94, h - h1 + .6, h1, { flare: Math.max(f, .16) + .1 });
    for (let i = 0; i < 4; i++) strut(g, mat(S.wood2), -w * .36 + i * w * .24, h1 - .6, d * .44, -w * .36 + i * w * .24, h1 + .04, d * .47 + .3, .14); const H = roofAt(g, C, 0, h + .6, 0, up.d1 + 1.3, up.w1 + ov, C.rc, 'z', { pitch: 1.15 });
    face(lo, 0, 0, w * .86, d * .88, h1, 0, 0, 2); const p = up.at(0, 1, h1 + (h - h1) * .5); for (const q of [-1, 1]) win(g, C, p[0] + q * w * .22, p[1], p[2] + .04, 0, 1, lit(q), q > 0 && M.win === 'shut'); win(g, C, 0, h + .6 + H * .36, up.d1 / 2 + .5, 0, .7, 1); strut(g, mat(S.wood2), 0, h + .6 + H * .8, up.d1 / 2, 0, h + .6 + H * .8, up.d1 / 2 + 1.2, .12); A(g, box(.02, .6, .02), mat('#a89a78'), 0, h + .3 + H * .8, up.d1 / 2 + 1.1); chimney(g, C, w * .09, h + .6 + H * .5, -d * .2, H * .5 + .7); lamp(g, S, -w * .3, 2.2, d * .44); }
  else if (k === 2) { const r = Math.min(w * .34, d * .44), tx = -w / 2 + r + .1, th = h + 1.3; turret(g, C, tx, 0, r, th, C.rc, { stone: o.stone }); const aw = w - 2 * r - .3, ax = w / 2 - aw / 2, ah = h * .74, B = body(g, C, ax, 0, aw, d * .78, ah, 0, { stone: !M.round, square: 1 }); roofAt(g, C, ax - .2, ah, 0, B.w1 + .9, B.d1 + ov, shade(C.rc, .9), 'x', { prow: .5, plain: 1 });
    door(g, C, tx, r * .98, 1); for (let i = 0; i < 2; i++) win(g, C, tx + (i ? .0 : 0), h * .62 + i * 1.5, r + .02, 0, .8, lit(i)); win(g, C, tx - r * .72, h * .7, r * .7, -.8, .7, 0); const p = B.at(0, 1, ah * .56); win(g, C, p[0], p[1], p[2] + .04, 0, 1, lit(2), M.win === 'shut'); chimney(g, C, ax + aw * .2, ah, -d * .14, 1.9); yard(g, C, ax, d * .39, aw); }
  else if (k === 3) { const md = d * .6, mz = -(d - md) / 2, B = body(g, C, 0, mz, w, md, h); const H = roofAt(g, C, 0, h, mz, B.w1 + 1.0, B.d1 + ov, C.rc); const ww = w * .44, wx = w / 2 - ww / 2, wz = F - d * .34, wd = d * .68, W2 = body(g, C, wx, wz, ww, wd, h * .92, 0, { col: M.walls[(v + 1) % M.walls.length] }); roofAt(g, C, wx, h * .92, wz + .1, W2.d1 + 1.0, W2.w1 + ov, shade(C.rc, .9), 'z', { plain: 1 });
    const p = W2.at(0, 1, h * .5); win(g, C, p[0], p[1], p[2] + .04, 0, 1.1, lit(0), M.win === 'shut'); win(g, C, p[0], h * .92 + .7, p[2] + .3, 0, .6, 1); const q = B.at(-.5, 1, 0); door(g, C, q[0], q[2], 1); const q2 = B.at(-.56, 1, h * .76); if (fl > 1) win(g, C, q2[0], q2[1], q2[2] + .04, 0, 1, lit(1), 1); const q3 = B.at(-1, 0, h * .56); win(g, C, q3[0] - .04, q3[1], q3[2], -UP, .9, lit(2)); chimney(g, C, -w * .3, h, mz - md * .1, H + .8); A(g, box(w * .5, .12, d * .3), mat(S.stone2), -w * .22, .1, F - d * .16); lamp(g, S, -w * .44, 2.3, mz + md / 2 + f * .6); yard(g, C, -w * .2, mz + md / 2, w * .5); }
  else if (k === 4) { const md = d * .7, mz = (d - md) / 2, B = body(g, C, 0, mz, w, md, h); const H = roofAt(g, C, 0, h, mz, B.w1 + 1.0, B.d1 + ov, C.rc); const bd = d - md + .5, bz = -F + bd / 2 - .1; const R = J(g, 0, .9, bz, 0, 0, 0); A(R, wedge(w + .8, h - .5, bd), mat(shade(C.rc, .9)), 0, 0, 0, 0, PI, 0); for (const q of [-1, 0, 1]) A(g, c5(.1, .12, 1.0, 5), mat(S.wood2), q * w * .44, .5, -F + .2);
    for (let i = 0; i < 6; i++) A(g, c5(.11, .11, .9, 5), mat(i % 2 ? S.wood : S.wood2), -w * .2 + (i % 3) * .24, .2 + Math.floor(i / 3) * .2, -F + .5, UP); face(B, 0, mz, w, md, h, 0, -.22, 2); chimney(g, C, w * .28, h, mz - .2, H + .8); yard(g, C, 0, F, w); }
  else if (k === 5) { const hk = 1.5, B = body(g, C, 0, 0, w, d, hk), H = h + 1.5, RW = B.w1 + ov + .7; roofAt(g, C, 0, hk, 0, B.d1 + 1.3, RW, C.rc, 'z', { H });   // a great roof on knee-high walls
    const gw = B.w1 * (M.bell ? .6 : .84), gh = H * (M.bell ? .8 : .86); for (const q of [-1, 1]) A(g, gable(gw, gh, .3), mat(C.wall), 0, hk, q * (B.d1 / 2 - .16)); strut(g, mat(S.wood2), -gw * .34, hk + gh * .3, B.d1 / 2 + .02, gw * .34, hk + gh * .3, B.d1 / 2 + .02, .16);
    door(g, C, 0, B.d1 / 2 - .02, 1.15); win(g, C, 0, hk + gh * .52, B.d1 / 2 + .02, 0, .9, 1); for (const q of [-1, 1]) { const p = B.at(q * .62, 1, hk * .6); win(g, C, p[0], p[1], p[2] + .04, 0, .66, lit(q));
      const dx = q * RW * .24, dy = hk + H * .3; body(g, C, dx, 0, 1.0, 1.5, .9, dy, { flare: 0, square: 1 }); roofAt(g, C, dx, dy + .9, 0, 1.3, 1.9, shade(C.rc, .9), 'x', { H: .7, sag: 0, prow: 0, plain: 1 }); win(g, C, dx + q * .52, dy + .46, 0, q * UP, .7, q > 0); }
    chimney(g, C, w * .07, hk + H * .6, -d * .22, H * .4 + .8); yard(g, C, 0, B.d1 / 2, w * .8); }
  else if (k === 6) { const md = d * .86, mz = -(d - md) / 2, B = body(g, C, 0, mz, w, md, h, 0, { flare: Math.max(f, 0) }); const H = roofAt(g, C, 0, h, mz, B.w1 + 1.0, B.d1 + ov, C.rc); const fz = mz + md / 2, bx = -w * .24;
    A(g, new THREE.CylinderGeometry(1.0, .9, 1.5, 6, 1), mat(M.walls[(v + 1) % M.walls.length]), bx, 1.36, fz + .1, 0, 0, 0, 1, 1, .5); A(g, cn(1.16, .6, 6), mat(shade(C.rc, .9)), bx, 2.4, fz + .1, 0, 0, 0, 1, 1, .5); for (let i = 0; i < 3; i++) win(g, C, bx + (i - 1) * .62, 1.4, fz + .52 - Math.abs(i - 1) * .26, (i - 1) * .9, .66, i === 1);
    const ax = w * .2; door(g, C, ax, fz + (B.d1 - md) / 2 * .1, 1.1); const sc = o.sign || S.accent; A(g, box(2.0, .07, 1.1), mat(sc), ax, 2.72, fz + .5, .32, 0, 0); for (let i = 0; i < 4; i++) A(g, box(.25, .08, 1.1), mat('#f4f0e8'), ax - .76 + i * .5, 2.72, fz + .51, .32, 0, 0); for (const q of [-1, 1]) strut(g, mat(S.wood2), ax + q * .94, .3, fz + .96, ax + q * .94, 2.5, fz + .96, .08);
    if (fl > 1) { A(g, box(w * .5, .12, .8), mat(S.wood), ax * .2, h * .56, fz + .5); for (let i = 0; i < 6; i++) A(g, box(.06, .6, .06), mat(S.wood2), ax * .2 - w * .23 + i * w * .092, h * .56 + .34, fz + .86); A(g, box(w * .5, .07, .08), mat(S.wood2), ax * .2, h * .56 + .66, fz + .86); for (const q of [-1, 1]) { const p = B.at(q * .3, 1, h * .76); win(g, C, p[0], p[1], p[2] + .04, 0, 1, lit(q), 0); } }
    for (const q of [-1, 1]) { roofAt(g, C, q * w * .24, h + H * .3, fz - .5, 1.3, 1.2, shade(C.rc, .9), 'z', { H: .7, sag: 0, prow: 0, plain: 1 }); A(g, box(.9, .7, .5), mat(C.wall), q * w * .24, h + H * .3 + .2, fz - .34); win(g, C, q * w * .24, h + H * .3 + .3, fz - .06, 0, .6, q > 0); } signAt(g, S, w * .46, 3.0, fz + .1, sc); chimney(g, C, -w * .3, h, mz - md * .16, H + .8); A(g, c5(.26, .22, .56, 7), mat(S.wood), ax + 1.3, .64, fz + .5); }
  else { const hw = w / 2, hs = [h + .5, h * .86]; for (const q of [-1, 1]) { const i = q > 0 ? 1 : 0, bx = q * hw / 2, bh = hs[i], B = body(g, C, bx, 0, hw - .1, d * (i ? .88 : 1), bh, 0, { col: M.walls[(v + i) % M.walls.length], stone: i && !M.round && !M.logs }); roofAt(g, C, bx, bh, i ? -d * .06 : 0, B.d1 + 1.0 - i * .3, B.w1 + ov * .8, i ? shade(C.rc, .88) : C.rc, 'z', { pitch: 1.2, plain: i });
      const p = B.at(0, 1, bh * .56); if (i) door(g, C, p[0], B.at(0, 1, 0)[2], 1); else win(g, C, p[0], p[1], p[2] + .04, 0, 1.1, lit(0), M.win === 'shut'); win(g, C, p[0], bh + .9, p[2] + .3, 0, .64, !i); const s2 = B.at(q, 0, bh * .56); win(g, C, s2[0] + q * .04, s2[1], s2[2], q * UP, .9, lit(i + 1)); }
    chimney(g, C, 0, hs[1], -d * .1, 3.6); lamp(g, S, hw * .5 + .7, 2.3, d * .44); yard(g, C, -hw / 2, F, hw); }
  if (o.sign && k !== 6 && k < 8) signAt(g, S, -w * .46, 3.0, F - .3, o.sign);
  return g; }
// the four strange ones: a home dug under a mound, a tower of rooms each bigger than the one below, a house in a great
// tree, and two narrow houses joined by a room over an archway
function oddHouse(g, C, k, w, d, h, o) { const { S, M, v } = C, F = d / 2, lit = i => (v + i) % 3 !== 1, ov = M.bell || M.hull ? .3 : .9, tr = mat(S.wood2), dead = M.deco === 'ash' || M.deco === 'grave';
  const turf = M.top === 'snow' ? '#f4f8ff' : M.deco === 'coast' ? '#d8c890' : M.deco === 'ash' ? '#3a3432' : M.deco === 'grave' ? '#5a5a52' : S.leaf;
  const rwin = (x, y, z, r, on, ry = 0) => { const P = J(g, x, y, z, 0, ry, 0); A(P, c5(r, r, .12, 10), mat(on ? S.glow : '#2a3a4a', on ? 1 : 0), 0, 0, 0, UP); A(P, tor(r, .07), tr, 0, 0, .05); A(P, box(.05, r * 2, .15), tr); A(P, box(r * 2, .05, .15), tr); };
  if (k === 8) { const tm = mat(turf), MX = w * .58, MY = h * 1.2, MZ = d * .56, mz = -d * .12, top = (x, z) => MY * Math.sqrt(Math.max(.02, 1 - (x / MX) ** 2 - ((z - mz) / MZ) ** 2));
    const hump = (x, z, rx, ry, rz) => A(g, new THREE.SphereGeometry(1, 9, 5, 0, PI * 2, 0, UP), tm, x, 0, z, 0, x, 0, rx, ry, rz); hump(0, mz, MX, MY, MZ); hump(-w * .36, -d * .14, w * .26, h * .62, d * .4); hump(w * .38, -d * .2, w * .24, h * .52, d * .36);
    // the front, let into the mound: a round face with a round door in it
    const fz = d * .34, fw = w * .34, R = h * .37, cy = R * .92, dz = fz + .55; A(g, c5(1, 1, 1.1, 12), mat(C.wall), 0, cy, fz, UP, 0, 0, fw, 1, R); A(g, tor(1, .09, PI), tr, 0, cy, dz, 0, 0, 0, fw, R, 1); for (const q of [-1, 1]) strut(g, tr, q * fw, 0, dz, q * fw, cy, dz, .2);
    const dr = Math.min(.85, R * .6), dx = w * .05; A(g, c5(dr, dr, .14, 14), mat(M.deco === 'coast' ? S.cloth : S.accent), dx, dr + .16, dz, UP); A(g, tor(dr, .09), tr, dx, dr + .16, dz + .06); A(g, ico(.08), mat(GOLD), dx, dr + .16, dz + .12); for (const q of [-1, 1]) A(g, box(dr * 1.5, .07, .05), mat(S.metal), dx, dr + .16 + q * dr * .5, dz + .09);
    A(g, c5(dr * .9, dr * 1.05, .14, 8), mat(S.stone2), dx, .08, dz + .5, 0, 0, 0, 1, 1, .6); rwin(-fw * .62, cy + R * .1, dz + .02, .27, 1); rwin(fw * .66, cy + R * .16, dz + .02, .24, lit(1)); rwin(w * .39, .8, -d * .2 + d * .32, .28, lit(2));
    chimney(g, C, w * .2, top(w * .2, -d * .14) - .3, -d * .14, 1.6); chimney(g, C, -w * .37, h * .5, -d * .14, 1.0);
    for (let i = 0; i < 4; i++) A(g, c5(.3, .34, .08, 6), mat(i % 2 ? S.stone : S.stone2), dx + Math.sin(i * 2) * .2, .05, dz + 1.0 + i * .55, 0, i, 0);
    if (!dead && M.top !== 'snow') for (let i = 0; i < 10; i++) { const a = i * 2.4, r = .14 + (i % 4) * .08, x = Math.cos(a) * w * r, z = mz + Math.sin(a) * d * r * 1.1; A(g, ico(.1), mat(i % 3 ? S.accent : '#fff3c4'), x, top(x, z) + .03, z); }
    for (let i = 0; i < 5; i++) A(g, c5(.05, .06, .7, 4), tr, -w * .5 + i * .36, .35, dz + .7 + (i % 2) * .06, 0, 0, (i % 2 ? .08 : -.06)); strut(g, tr, -w * .52, .5, dz + .72, -w * .5 + 1.6, .46, dz + .74, .06); lamp(g, S, fw + .1, cy * 1.1, fz + .2); }
  else if (k === 9) { const bw = Math.min(w, d) * .6, lv = [[bw, 2.7, .1], [bw + .8, 2.3, -.3], [bw + 1.5, 2.1, .25]]; let y = 0, last = null, top = null;
    lv.forEach(([s, hh, ox], i) => { const B = body(g, C, ox, 0, s, s * .9, hh, y, { stone: !i && !M.logs && !M.round, flare: .14, col: M.walls[(v + i) % M.walls.length] });
      if (last) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strut(g, tr, last.x + a * last.s * .5, y - 1.0, b * last.s * .44, ox + a * (s * .5 - .1), y + .1, b * (s * .45 - .1), .14);
      const p = B.at(i % 2 ? .34 : -.3, 1, y + hh * .56); if (i) win(g, C, p[0], p[1], p[2] + .04, 0, i === 2 ? .8 : 1, lit(i), i === 1 && M.win === 'shut'); for (const q of [-1, 1]) { const sp = B.at(q, 0, y + hh * .56); win(g, C, sp[0] + q * .04, sp[1], sp[2], q * UP, .8, lit(i + q)); }
      last = { x: ox, s }; top = B; y += hh; });
    const H = roofAt(g, C, lv[2][2], y, 0, top.d1 + 1.1, top.w1 + ov, C.rc, 'z', { pitch: M.pitch > 1.3 ? 1.0 : 1.5 }); win(g, C, lv[2][2], y + H * .36, top.d1 / 2 + .46, 0, .6, 1);
    door(g, C, lv[0][2] + .1, lv[0][0] * .45 + .02, .95); const q = v % 2 ? 1 : -1, bx = lv[1][2], bz = (lv[1][0]) * .45 + .14 * .5;
    A(g, box(1.7, .1, .8), mat(S.wood), bx + q * .3, 2.74, bz + .36); for (let i = 0; i < 5; i++) A(g, box(.06, .56, .06), tr, bx + q * .3 - .78 + i * .39, 3.06, bz + .72); A(g, box(1.7, .07, .08), tr, bx + q * .3, 3.36, bz + .72); for (const e of [-1, 1]) strut(g, tr, bx + q * .3 + e * .7, 1.9, bz - .1, bx + q * .3 + e * .7, 2.7, bz + .6, .1);
    chimney(g, C, lv[2][2] - q * (lv[2][0] * .3), y + H * .3, -.3, H * .7 + .9); lamp(g, S, lv[0][2] - .9, 2.1, lv[0][0] * .45); strut(g, tr, lv[0][2] + lv[0][0] * .5 + 1.5, 0, .3, lv[1][2] + lv[1][0] * .5, 4.4, .1, .16); }
  else if (k === 10) { const bark = mat(shade(S.wood, .82)), bark2 = mat(shade(S.wood, .64)), TH = 8.2, tx = -w * .08, tz = -d * .12;
    A(g, tube([[tx, 0, tz], [tx + .2, 1.2, tz], [tx + .1, 3.2, tz + .1], [tx - .2, 5.4, tz], [tx + .1, TH, tz + .1]], [1.7, 1.25, 1.0, .9, .55], 7, .22), bark);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, c = Math.cos(a), sn = Math.sin(a); bow(g, bark2, [tx + c * .9, .9, tz + sn * .9], [tx + c * 1.9, .7, tz + sn * 1.9], [tx + c * 2.6, -.1, tz + sn * 2.3], .34, .1, 5, 5); }
    // the room at the roots
    const rw = w * .5, rx = w * .2, rz = d * .2, B = body(g, C, rx, rz, rw, d * .5, 2.3, 0, { flare: .12 }); roofAt(g, C, rx, 2.3, rz, B.d1 + .9, B.w1 + ov, C.rc, 'z', { pitch: 1.1, plain: 1 }); const dp = B.at(-.1, 1, 0); door(g, C, dp[0], dp[2], .9); const wp = B.at(1, 0, 1.4); win(g, C, wp[0] + .04, wp[1], wp[2], UP, .8, lit(0));
    // the room in the boughs, on its deck
    const dy = 4.3, ux = tx - .2, uz = tz + .5; A(g, c5(2.5, 2.3, .16, 8), mat(S.wood), ux, dy, uz, 0, PI / 8, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05, c = Math.cos(a), sn = Math.sin(a); strut(g, tr, tx + c * .9, dy - 1.5, tz + sn * .9, ux + c * 2.1, dy - .06, uz + sn * 2.1, .13); }
    ring(10, (a, i) => { if (i === 3) return; A(g, box(.07, .6, .07), tr, ux + Math.cos(a) * 2.3, dy + .36, uz + Math.sin(a) * 2.3); }); A(g, tor(2.3, .045), tr, ux, dy + .68, uz, UP);
    const U = body(g, C, ux + .1, uz - .2, 2.7, 2.4, 1.9, dy + .08, { flare: .16, col: M.walls[(v + 1) % M.walls.length] }); const UH = roofAt(g, C, ux + .1, dy + 1.98, uz - .2, U.w1 + 1.0, U.d1 + ov, shade(C.rc, .92), 'x', { pitch: 1.2 }); const up = U.at(.1, 1, dy + 1.1); win(g, C, up[0], up[1], up[2] + .04, 0, .9, 1, M.win === 'shut'); const us = U.at(-1, 0, dy + 1.1); win(g, C, us[0] - .04, us[1], us[2], -UP, .8, lit(2));
    // the ladder up, and the crown of the tree
    const lx = ux + Math.cos(3 * PI / 5) * 2.3, lz = uz + Math.sin(3 * PI / 5) * 2.3; for (const e of [-1, 1]) strut(g, tr, lx + e * .26 - .5, 0, lz + 1.5, lx + e * .26, dy + .1, lz, .08); for (let i = 1; i < 9; i++) A(g, box(.56, .06, .08), tr, lx - .5 + i * .055, i * .48, lz + 1.5 - i * .167);
    const boughs = [[2.6, 9.0, .4], [-2.4, 9.4, -.5], [.4, 10.6, -1.6], [-.6, 10.2, 1.6], [1.6, 11.2, .2], [-2.9, 7.4, 1.0]];
    boughs.forEach(([bx, by, bz], i) => { bow(g, i % 2 ? bark : bark2, [tx, 5.2 + (i % 3) * .8, tz], [tx + bx * .3, by - 1.2, tz + bz * .3], [tx + bx, by - (dead ? 0 : .6), tz + bz], .42, dead ? .05 : .2, 5, 5);
      if (dead) { bow(g, bark2, [tx + bx * .7, by - .8, tz + bz * .7], [tx + bx * 1.0, by, tz + bz * .9], [tx + bx * 1.4, by + .9, tz + bz * 1.3], .12, .02, 4, 3); return; }
      const r = 1.7 + (i % 3) * .3; A(g, ico(r), mat(i % 2 ? S.leaf : shade(S.leaf, 1.16)), tx + bx, by, tz + bz, i, i * 2, 0, 1, .74, 1); if (M.top === 'snow') A(g, ico(r * .8), mat('#f4f8ff'), tx + bx, by + r * .36, tz + bz, i, i * 2, 0, 1, .5, 1); });
    if (dead) { A(g, box(.03, 1.2, .03), mat(S.metal), tx + 2.2, 7.6, tz + .4); A(g, box(.3, .4, .3), mat(S.glow, 1), tx + 2.2, 6.9, tz + .4); } lamp(g, S, dp[0] + .8, 2.0, dp[2] - .06); }
  else { const sw = w * .34, th = Math.max(h, 4.4), ty = [th, th + 1.1], q0 = v % 2 ? 1 : -1, by0 = 2.5, bh = 1.9, gap = w - 2 * sw;
    for (const q of [-1, 1]) { const i = q * q0 > 0 ? 1 : 0, bx = q * (w / 2 - sw / 2), B = body(g, C, bx, 0, sw, d * (i ? .9 : .8), ty[i], 0, { stone: !i && !M.logs && !M.round, col: M.walls[(v + i) % M.walls.length], flare: .1 }); const H = roofAt(g, C, bx, ty[i], 0, B.d1 + 1.0, B.w1 + ov * .8, i ? C.rc : shade(C.rc, .88), 'z', { pitch: 1.3, plain: !i });
      const f0 = B.at(0, 1, 0); if (i) door(g, C, f0[0], f0[2], .9); else { const p = B.at(0, 1, 1.5); win(g, C, p[0], p[1], p[2] + .04, 0, .9, lit(0), M.win === 'shut'); } const p2 = B.at(0, 1, ty[i] - 1.1); win(g, C, p2[0], p2[1], p2[2] + .04, 0, .8, lit(i + 1)); win(g, C, bx, ty[i] + H * .34, B.d1 / 2 + .46, 0, .56, i); const sp = B.at(q, 0, ty[i] * .6); win(g, C, sp[0] + q * .04, sp[1], sp[2], q * UP, .8, lit(i + 2));
      if (i) chimney(g, C, bx + q * sw * .2, ty[i] + H * .4, -d * .2, H * .6 + .8); }
    const R = body(g, C, 0, 0, gap + .7, d * .56, bh, by0, { flare: .1, col: M.walls[(v + 2) % M.walls.length] }); roofAt(g, C, 0, by0 + bh, 0, gap + .5, R.d1 + ov * .7, shade(C.rc, .94), 'x', { pitch: 1.0, sag: 0, prow: 0, plain: 1 });
    for (const q of [-1, 1]) { const p = R.at(q * .4, 1, by0 + bh * .52); win(g, C, p[0], p[1], p[2] + .04, 0, .8, 1, q > 0 && M.win === 'shut'); for (const e of [-1, 1]) strut(g, tr, q * (gap / 2 + .04), by0 - 1.3, e * d * .24, q * (gap / 2 - .7), by0 + .02, e * d * .26, .14); }
    for (const e of [-1, 1]) A(g, tor(gap / 2, .1, PI), tr, 0, by0 - gap / 2 + .3, e * d * .27, 0, 0, 0, 1, .7, 1);
    A(g, box(.03, .6, .03), mat(S.metal), 0, by0 - .3, 0); A(g, box(.26, .34, .26), mat(S.glow, 1), 0, by0 - .74, 0); A(g, cn(.24, .14, 4), mat(S.metal), 0, by0 - .5, 0, 0, PI / 4, 0);
    for (let i = 0; i < 6; i++) A(g, c5(.34, .38, .07, 6), mat(i % 2 ? S.stone : S.stone2), (i % 2 ? .3 : -.3), .04, -d * .3 + i * d * .15, 0, i, 0); yard(g, C, q0 * (w / 2 - sw / 2), d * .4, sw); }
}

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
  for (const v of [1, 2, 9, 11]) P['House ' + (v + 1) + ' (night)'] = () => house(STYLES.night, v, O[v % 8]);
  for (const s of ['vale', 'grave', 'north', 'coast', 'weald', 'crown']) for (let v = 8; v < 12; v++) P['House ' + (v + 1) + ' (' + s + ')'] = () => house(STYLES[s], v, O[v - 8]);
  for (const s of ['weald', 'marsh', 'ash', 'grave', 'crown', 'deep', 'sky', 'moon']) for (const v of [0, 3]) P['House ' + (v + 1) + ' (' + s + ')'] = () => house(STYLES[s], v, O[v]);
  for (const s in STYLES) for (let i = 0; i < 3; i++) P['Trees: ' + s + ' ' + ['needle', 'leaf', 'bare'][i]] = () => treeOf(STYLES[s], i);
  for (const s of ['vale', 'north', 'coast', 'grave', 'crown', 'ash']) { P['Town wall (' + s + ')'] = () => { const g = Gp(); for (let i = 0; i < 3; i++) { const w = wall(STYLES[s], 'human', 3.4); w.position.x = (i - 1) * 3.4; g.add(w); } return g; }; P['Town tower (' + s + ')'] = () => tower(STYLES[s], 'human'); } }
