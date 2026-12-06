// Luckluster's own models, in the Crypt style Rod chose (2026-12-05): real proportions, no outlines, made to be lit by fire.
// Everything here is built from scratch for this game. A model is a tree of plain shapes; groups carry a "part" number that the
// pose shader in render.js moves (1/2 legs, 11/12 knees, 3/4 arms, 13/14 elbows, 5 head, 15 cloth, 21-24 four legs, 25 tail, 27 neck,
// 8/9 fast wings, 28/29 slow wings, 41-48 spider legs, 50-59 a chain of segments, 7 flame). bake() turns the tree into one mesh.
import * as T from '../../vendor/three.module.min.js';

const MC = {}; const mat = (c, glow = 0) => MC[c + glow] || (MC[c + glow] = glow ? new T.MeshBasicMaterial({ color: c }) : new T.MeshStandardMaterial({ color: c }));
const add = (p, geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); p.add(m); return m; };
const J = (p, part, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); if (part) g.userData.part = part; p.add(g); return g; };
const sp = (r, a = 18, b = 14) => new T.SphereGeometry(r, a, b), cy = (rt, rb, h, n = 12, hs = 1, open = false, ts = 0, tl = 6.2832) => new T.CylinderGeometry(rt, rb, h, n, hs, open, ts, tl), co = (r, h, n = 10) => new T.ConeGeometry(r, h, n), bx = (w, h, d) => new T.BoxGeometry(w, h, d);
const lt = (pts, n = 20) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n), to = (r, t, arc = 6.2832, n = 20) => new T.TorusGeometry(r, t, 7, n, arc), oc = r => new T.OctahedronGeometry(r), dd = r => new T.DodecahedronGeometry(r), ico = (r, d = 1) => new T.IcosahedronGeometry(r, d);
const G = (c) => mat(c, 1);
const shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
const mute = (c, s = .55, l = .7) => { const q = new T.Color(c), h = {}; q.getHSL(h); q.setHSL(h.h, h.s * s, h.l * l); return '#' + q.getHexString(); };
let seed = 1; const rr = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

// one mesh from a tree of shapes, with what the pose shader needs on every corner
export function bake(root, k = 1) {
  root.scale.setScalar(k); root.updateMatrixWorld(true);
  const pos = [], nor = [], col = [], piv = [], pv2 = [], prt = [], glw = [], v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3();
  const at = o => { const p = o.getWorldPosition(new T.Vector3()); return [p.x, p.y, p.z]; };
  root.traverse(o => { if (!o.isMesh) return; let part = 0, pv = [0, 0, 0], p2 = null;
    for (let a = o.parent, found = 0; a && a !== root.parent; a = a.parent) { const t = a.userData.part; if (t === undefined) continue;
      if (!found) { found = 1; part = t; if ((t > 10 && t < 15) || t === 27 || (t > 30 && t < 35)) p2 = at(a); else { pv = at(a); break; } } else { pv = at(a); break; } }
    if (!p2) p2 = pv; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = g.attributes.position, N = g.attributes.normal, c = o.material.color, glow = o.material.isMeshBasicMaterial ? 1.4 : 0; nm.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); piv.push(pv[0], pv[1], pv[2]); pv2.push(p2[0], p2[1], p2[2]); prt.push(part); glw.push(glow); } });
  const g = new T.BufferGeometry(), f = (a, m) => new T.Float32BufferAttribute(a, m);
  g.setAttribute('position', f(pos, 3)); g.setAttribute('normal', f(nor, 3)); g.setAttribute('color', f(col, 3)); g.setAttribute('pivot', f(piv, 3)); g.setAttribute('pivot2', f(pv2, 3)); g.setAttribute('part', f(prt, 1)); g.setAttribute('glow', f(glw, 1)); g.computeBoundingSphere(); return g;
}

const BONE = '#cfc5a6', BONE2 = '#a89c7c', IRON = '#2a2826', RUST = '#5a4030', GOLD = '#a8843a', LEATHER = '#3a281a';
// ---- pieces shared by anything on two legs
// a two-part limb hanging from a joint: upper, a second joint, lower. Returns the lower joint, to hang a hand or a foot on.
function limb(p, part, part2, x, y, z, l1, l2, r, c1, c2, bend = 0, rz = 0) { const a = J(p, part, x, y, z, 0, 0, rz); add(a, cy(r, r * .85, l1, 10), c1, 0, -l1 / 2, 0); add(a, sp(r * 1.05, 10, 8), c1, 0, -l1, 0); const b = J(a, part2, 0, -l1, 0, bend); add(b, cy(r * .85, r * .65, l2, 10), c2 || c1, 0, -l2 / 2, 0); return b; }
function sword(p, y, len = .8, c = '#6a6258') { add(p, bx(.045, len, .014), c, 0, y - len / 2 - .08, .03); add(p, co(.03, .1, 4), c, 0, y - len - .12, .03, Math.PI); add(p, bx(.2, .03, .04), IRON, 0, y - .06, .03); add(p, cy(.018, .018, .16, 6), LEATHER, 0, y + .04, .03); }
function skull(p, r, c = BONE, eye = '#ff3a1a') { add(p, sp(r), c, 0, 0, 0, 0, 0, 0, .88, 1, 1.02); add(p, bx(r * 1.1, r * .55, r * .95), c, 0, -r * .85, r * .22); add(p, bx(r * .9, r * .12, r * .1), shade(c, .3), 0, -r * .72, r * .68);
  for (const s of [-1, 1]) { add(p, sp(r * .27, 8, 6), '#050404', s * r * .36, r * .05, r * .8); add(p, sp(r * .09, 6, 6), G(eye), s * r * .36, r * .05, r * .9); } add(p, co(r * .1, r * .22, 3), '#050404', 0, -r * .3, r * .92, Math.PI); }

// ---- the wizard: hooded, layered, carrying an iron staff with a coal in a cage. The robe takes the colours chosen in the creator.
export function wizard(robe, trim, glow, skin) { const g = new T.Group(), c1 = mute(robe, .7, .36), c2 = mute(robe, .6, .5), tr = mute(trim, .8, .55);
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .11, .86, 0, .42, .4, .07, c1, LEATHER); add(f, sp(.07, 10, 8), LEATHER, 0, -.42, .05, 0, 0, 0, 1, .7, 1.7); }
  add(g, lt([[.5, .04], [.47, .1], [.4, .34], [.31, .72], [.25, 1.0], [.27, 1.24], [.2, 1.46]], 28), c1);                    // the robe
  add(g, lt([[.53, .02], [.5, .06], [.46, .2]], 28), tr);
  add(g, lt([[.4, 1.16], [.37, 1.28], [.27, 1.42], [.15, 1.52]], 24), c2); add(g, to(.385, .022), GOLD, 0, 1.17, 0, Math.PI / 2);                              // mantle and its chain
  add(g, to(.275, .03), LEATHER, 0, .98, 0, Math.PI / 2); add(g, bx(.09, .08, .03), GOLD, 0, .98, .28); add(g, sp(.07, 8, 6), LEATHER, .26, .88, .12);
  add(g, bx(.16, .2, .07), '#4a1418', -.27, .86, .1, 0, -.4, .1); add(g, bx(.15, .19, .075), '#c8bc98', -.275, .86, .1, 0, -.4, .1); add(g, bx(.03, .03, .08), GOLD, -.27, .86, .14, 0, -.4, .1);   // the ledger at his hip
  const cl = J(g, 15, 0, 1.4, -.2); add(cl, bx(.56, 1.15, .03), shade(c2, .8), 0, -.58, -.02, .08); for (let i = 0; i < 4; i++) add(cl, co(.07, .2, 4), shade(c2, .8), -.21 + i * .14, -1.2, -.07, Math.PI, 0, 0, 1, 1, .3);   // a cloak that lifts as he moves
  const h = J(g, 5, 0, 1.63, 0); add(h, new T.SphereGeometry(.2, 22, 16, .7, 6.283 - 1.4), c2, 0, 0, -.02, 0, Math.PI / 2, 0, 1.08, 1.18, 1.2); add(h, co(.12, .34, 8), c2, 0, .12, -.24, -2.0);
  add(h, sp(.15, 14, 10), '#030304', 0, -.01, .0); add(h, sp(.1, 12, 8), shade(skin, .55), 0, -.1, .07, 0, 0, 0, .9, .8, .8);                                  // a chin in the shadow of the hood
  for (const s of [-1, 1]) add(h, sp(.015, 6, 6), G('#cfe6ff'), s * .055, .0, .145);
  for (const s of [-1, 1]) { const sh = J(g, s > 0 ? 4 : 3, s * .27, 1.36, 0, s > 0 ? -.75 : -.12, 0, s * .14); add(sh, cy(.075, .1, .34, 10), c2, 0, -.16, 0); const el = J(sh, s > 0 ? 14 : 13, 0, -.32, 0, s > 0 ? -.5 : -.2); add(el, cy(.085, .13, .32, 10), c2, 0, -.15, 0); add(el, sp(.05, 8, 6), shade(skin, .7), 0, -.34, 0);
    if (s > 0) { const st = J(el, 0, 0, -.34, 0, 1.25); add(st, cy(.02, .026, 2.1, 6), IRON, 0, .35, 0); add(st, to(.035, .012), GOLD, 0, 1.3, 0, Math.PI / 2); for (let i = 0; i < 4; i++) add(st, to(.1, .011, Math.PI, 10), IRON, 0, 1.5, 0, 0, i * .785, Math.PI / 2, 1, 1.5, 1); add(st, sp(.06, 10, 8), G(glow), 0, 1.5, 0); add(st, co(.02, .12, 5), IRON, 0, -.72, 0, Math.PI); } }
  return g; }

// ---- the dead on two legs. One builder, many bodies.
function skeleton(o = {}) { seed = 7 + (o.v || 0); const g = new T.Group(), c = o.bone || BONE, c2 = o.bone2 || BONE2;
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .1, .9, 0, .44, .42, .028, c, c); add(f, bx(.06, .035, .16), c2, 0, -.43, .05); }
  add(g, bx(.26, .1, .13), c2, 0, .92, 0); add(g, sp(.06, 8, 6), c, -.1, .92, 0); add(g, sp(.06, 8, 6), c, .1, .92, 0); for (let i = 0; i < 5; i++) add(g, cy(.03, .03, .08, 6), c, 0, .99 + i * .085, -.02);
  for (let i = 0; i < 5; i++) add(g, to(.15 - Math.abs(i - 1.5) * .018, .014, 6.2832, 14), c, 0, 1.36 - i * .07, .01, Math.PI / 2 + .18, 0, 0, 1, .72, 1); add(g, bx(.04, .26, .03), c2, 0, 1.24, .1); add(g, bx(.4, .04, .05), c, 0, 1.42, 0);
  if (o.armor) { add(g, lt([[.2, .98], [.22, 1.2], [.26, 1.4], [.16, 1.48]], 14), o.armor, 0, 0, 0, 0, 0, 0, 1, 1, .8); for (const s of [-1, 1]) add(g, sp(.11, 10, 8), o.armor, s * .24, 1.44, 0, 0, 0, 0, 1, .7, 1); add(g, lt([[.2, .98], [.26, .7]], 12), shade(o.armor, .6)); }
  if (o.rags) add(g, lt([[.15, .96], [.2, .8], [.24, .55]], 10), o.rags);
  const h = J(g, 5, 0, 1.56, 0); skull(h, .11, c, o.eye); if (o.crown) { add(h, cy(.115, .105, .07, 10), GOLD, 0, .1, 0); for (let i = 0; i < 6; i++) add(h, co(.022, .1, 4), GOLD, Math.sin(i * 1.047) * .105, .17, Math.cos(i * 1.047) * .105); add(h, sp(.025, 6, 6), G('#ff4a2a'), 0, .12, .11); }
  if (o.helm) { add(h, new T.SphereGeometry(.125, 12, 8, 0, 6.283, 0, 1.7), o.helm, 0, .01, 0); add(h, bx(.03, .16, .03), o.helm, 0, -.04, .12); }
  for (const s of [-1, 1]) { const el = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .2, 1.42, 0, .3, .28, .024, c, c, s > 0 ? -1.0 : -.4, s * .12); add(el, sp(.035, 6, 6), c2, 0, -.3, 0);
    if (s > 0) { const w = J(el, 0, 0, -.3, 0, 1.4); if (o.weapon === 'axe') { add(w, cy(.018, .018, .9, 6), LEATHER, 0, -.3, .03); add(w, bx(.26, .2, .02), '#5a544c', .1, -.68, .03); } else if (o.weapon === 'great') sword(w, 0, 1.25, '#7a746a'); else sword(w, 0, .8, o.blade || '#6a5a48'); }
    else if (o.shield !== 0) { add(el, cy(.22, .22, .03, 12), o.shieldC || '#3a2c20', -.04, -.2, .04, 0, 0, Math.PI / 2); add(el, to(.2, .02), IRON, -.06, -.2, .04, 0, Math.PI / 2); add(el, sp(.05, 8, 6), IRON, -.07, -.2, .04); } }
  if (o.cape) { const cp = J(g, 15, 0, 1.44, -.12); add(cp, bx(.46, 1.0, .02), o.cape, 0, -.5, -.03, .1); }
  return g; }
// flesh still on it: the drowned, ghouls, trolls. bulk makes it wide, hunch bends it over.
function corpse(o = {}) { const g = new T.Group(), f = o.flesh || '#5d6654', f2 = shade(f, .7), B = o.bulk || 1, hu = o.hunch || 0, q = J(g, 0, 0, 0, 0);
  for (const s of [-1, 1]) { const ft = limb(q, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .13 * B, .8, 0, .4, .38, .075 * B, o.cloth || f2, f); add(ft, sp(.08 * B, 10, 8), f2, 0, -.4, .06, 0, 0, 0, 1, .6, 1.7); }
  const t = J(q, 0, 0, .8, 0, hu); add(t, sp(.3, 16, 12), f, 0, .34, 0, 0, 0, 0, B, 1.15, .8 * B); add(t, sp(.24, 14, 10), f, 0, .1, .02, 0, 0, 0, B * 1.05, .9, .85 * B); if (hu > .2) add(t, sp(.22, 12, 10), f2, 0, .58, -.14, 0, 0, 0, B, .8, 1);
  if (o.cloth) { add(t, lt([[.27 * B, .0], [.3 * B, -.2], [.34 * B, -.42]], 12), o.cloth, 0, .05, 0, 0, 0, 0, 1, 1, .85); for (let i = 0; i < 7; i++) add(t, co(.05, .16, 4), o.cloth, Math.sin(i * .9) * .32 * B, -.42, Math.cos(i * .9) * .27 * B, Math.PI, 0, 0, 1, 1, .4); }
  if (o.weed) for (let i = 0; i < 6; i++) add(t, bx(.03, rr(.2, .5), .012), '#2e4a30', rr(-.25, .25) * B, rr(.1, .5), .2 * B, .1, 0, rr(-.3, .3));
  if (o.cracks) for (let i = 0; i < 9; i++) add(t, bx(.02, rr(.08, .2), .02), G(o.cracks), rr(-.26, .26) * B, rr(0, .55), (i % 2 ? .23 : -.2) * B, 0, 0, rr(-1, 1));
  const h = J(t, 5, 0, .66 + (hu > .2 ? -.04 : 0), hu > .2 ? .16 : .02); add(h, sp(.15, 14, 12), f, 0, .08, 0, 0, 0, 0, .92, 1.05, 1); add(h, bx(.2, .1, .16), f2, 0, -.06, .05, .25); for (const s of [-1, 1]) { add(h, sp(.035, 8, 6), '#050404', s * .06, .1, .12); add(h, sp(.018, 6, 6), G(o.eye || '#e8ff5a'), s * .06, .1, .145); for (let i = 0; i < 2; i++) add(h, co(.012, .05, 4), BONE, s * (.03 + i * .04), -.03, .13, Math.PI); }
  if (o.hair) for (let i = 0; i < 8; i++) add(h, bx(.02, rr(.2, .4), .01), o.hair, Math.sin(i * .8 - 2.8) * .14, .0, Math.cos(i * .8 - 2.8) * .13 - .02);
  if (o.fire) { for (let i = 0; i < 5; i++) add(J(h, 7, rr(-.08, .08), .2, rr(-.08, .08)), co(.07, .3, 6), G(i % 2 ? '#ff7a1a' : '#ffc050'), 0, .15, 0); }
  for (const s of [-1, 1]) { const el = limb(t, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .33 * B, .5, .02, .36, .36, .065 * B, f, f2, hu > .2 ? -.5 : -.7, s * .16); for (let i = -1; i <= 1; i++) add(el, co(.016, .1, 4), BONE, i * .03, -.42, .02, Math.PI);
    if (s > 0 && o.weapon === 'club') { add(el, cy(.03, .06, .8, 6), '#2e2218', 0, -.6, .05, .3); for (let i = 0; i < 4; i++) add(el, co(.02, .09, 4), IRON, Math.sin(i * 1.57) * .07, -.9, .14 + Math.cos(i * 1.57) * .07, 1.57, 0, i * 1.57); }
    if (s < 0 && o.lantern) { add(el, cy(.005, .005, .3, 4), IRON, 0, -.5, 0); add(el, bx(.12, .16, .12), IRON, 0, -.72, 0); add(el, bx(.08, .1, .13), G(o.lantern), 0, -.72, 0); }
    if (o.chains) add(el, to(.07, .014, 6.2832, 10), IRON, 0, -.3, 0, Math.PI / 2); }
  return g; }
// no legs: a hood, a shroud that ends in tatters, long hands
function wraith(o = {}) { const g = new T.Group(), c = o.shroud || '#2a3a3a', c2 = shade(c, .65), gl = o.glow || '#9affe0';
  add(g, lt([[.05, .25], [.2, .4], [.3, .8], [.26, 1.15], [.3, 1.36], [.18, 1.5]], 18), c); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, t = J(g, 15, Math.sin(a) * .2, .5, Math.cos(a) * .2); add(t, co(.07, .5 + (i % 3) * .14, 4), i % 2 ? c : c2, 0, -.26, 0, Math.PI, a, 0, 1, 1, .35); }
  add(g, sp(.12, 10, 8), G(gl), 0, .95, .0, 0, 0, 0, 1, 2.2, .7);                                                                       // a light inside the ribs
  for (let i = 0; i < 4; i++) add(g, to(.22 - i * .02, .012, 3.4, 12), BONE2, 0, 1.2 - i * .1, .04, Math.PI / 2 + .2, 0, -1.7 + 0);
  const h = J(g, 5, 0, 1.62, 0); add(h, new T.SphereGeometry(.2, 18, 14, .7, 6.283 - 1.4), c2, 0, 0, -.02, 0, Math.PI / 2, 0, 1.05, 1.2, 1.2); add(h, co(.1, .4, 6), c2, 0, .1, -.26, -2.1); add(h, sp(.15, 12, 10), '#020203', 0, 0, 0);
  for (const s of [-1, 1]) add(h, sp(.024, 6, 6), G(gl), s * .055, .0, .14); if (o.lens) { add(h, to(.09, .012), GOLD, 0, 0, .19); add(h, cy(.085, .085, .01, 14), G('#fff4c8'), 0, 0, .19, Math.PI / 2); }
  if (o.embers) for (let i = 0; i < 12; i++) add(g, sp(.02, 5, 4), G('#ff7a2a'), rr(-.28, .28), rr(.4, 1.4), rr(-.2, .28));
  for (const s of [-1, 1]) { const el = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .28, 1.4, 0, .34, .36, .05, c, c2, -.9, s * .25); for (let i = -1; i <= 1; i++) add(el, cy(.008, .005, .18, 4), BONE, i * .025, -.44, .01, .2, 0, i * .25); }
  return g; }
// a bent old woman of power: robe, shawl, a staff with her region's light on it
function hag(o = {}) { const g = new T.Group(), c = o.robe || '#2e3a2a', c2 = shade(c, .65), gl = o.glow || '#7affc0', q = J(g, 0, 0, 0, 0, .12);
  add(q, lt([[.46, .02], [.4, .3], [.3, .7], [.26, 1.0], [.3, 1.2], [.2, 1.34]], 18), c); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; add(q, co(.06, .2, 4), c2, Math.sin(a) * .45, .0, Math.cos(a) * .45, Math.PI, a, 0, 1, 1, .4); }
  add(q, sp(.26, 12, 10), c2, 0, 1.22, -.1, 0, 0, 0, 1.1, .7, 1); if (o.deco) o.deco(q);
  const h = J(q, 5, 0, 1.42, .12); add(h, sp(.14, 14, 12), o.skin || '#8a9078', 0, 0, 0, 0, 0, 0, .9, 1.1, 1); add(h, co(.03, .14, 5), o.skin || '#8a9078', 0, -.02, .15, 1.9); add(h, new T.SphereGeometry(.17, 14, 10, .9, 6.283 - 1.8), c2, 0, .02, -.02, 0, Math.PI / 2, 0, 1, 1.1, 1.1);
  for (const s of [-1, 1]) { add(h, sp(.022, 6, 6), G(gl), s * .05, .03, .12); for (let i = 0; i < 4; i++) add(h, bx(.015, rr(.25, .5), .01), '#b8b4a8', s * (.08 + i * .02), -.2, .04 - i * .03); }
  for (const s of [-1, 1]) { const el = limb(q, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .27, 1.2, .02, .3, .3, .055, c, c2, s > 0 ? -1.1 : -.5, s * .2); add(el, sp(.04, 6, 6), o.skin || '#8a9078', 0, -.32, 0);
    if (s > 0) { const st = J(el, 0, 0, -.32, 0, 1.5); add(st, cy(.022, .03, 1.8, 6), '#2a2018', 0, .3, 0); add(st, to(.1, .02, 4.4, 10), '#2a2018', 0, 1.26, 0, 0, 0, -.6); add(st, o.gem === 'shard' ? oc(.08) : sp(.07, 10, 8), G(gl), 0, 1.26, 0, 0, 0, 0, 1, o.gem === 'shard' ? 1.8 : 1, 1); } }
  return g; }

// ---- on four legs
function quad(o = {}) { const g = new T.Group(), c = o.fur || '#3a3430', c2 = shade(c, .65), L = o.len || 1, H = o.h || .55, W = o.w || .2;
  const b = J(g, 0, 0, H, 0); add(b, sp(W, 14, 12), c, 0, 0, L * .28, 0, 0, 0, 1, 1.05, 1.5); add(b, sp(W * .85, 14, 12), c, 0, -.01, -L * .28, 0, 0, 0, 1, .95, 1.6); add(b, cy(W * .8, W * .9, L * .5, 10), c, 0, 0, 0, Math.PI / 2);
  if (o.spine) for (let i = 0; i < 6; i++) add(b, co(W * .22, W * (o.spine), 4), o.spineC || c2, 0, W * .95, L * (.4 - i * .16), -.3);
  if (o.ribs) for (let i = 0; i < 5; i++) add(b, to(W * 1.02, .014, 6.2832, 12), BONE, 0, 0, L * (.2 - i * .1), 0, 0, 0);
  if (o.glow) for (let i = 0; i < 8; i++) add(b, bx(.02, rr(.06, .16), .02), G(o.glow), rr(-W, W) * .9, rr(-.1, W), rr(-L, L) * .45, rr(-1, 1), 0, rr(-1, 1));
  [[21, 1, .36], [22, -1, .36], [23, 1, -.4], [24, -1, -.4]].forEach(([part, s, z]) => { const a = J(g, part, s * W * .75, H - .02, z * L); add(a, cy(W * .36, W * .26, H * .5, 8), c, 0, -H * .25, 0); const k = J(a, part + 10, 0, -H * .5, 0, z > 0 ? .1 : -.2); add(k, cy(W * .24, W * .17, H * .5, 8), c2, 0, -H * .25, 0); add(k, sp(W * .26, 8, 6), c2, 0, -H * .5 + .02, .03, 0, 0, 0, 1, .6, 1.5); });
  const n = J(g, 27, 0, H + W * .3, L * .5); const hd = J(n, 0, 0, W * .5, W * 1.1, o.headTilt || .25); add(n, cy(W * .55, W * .75, W * 1.6, 10), c, 0, W * .25, W * .5, 1.0);
  add(hd, sp(W * .62, 12, 10), c, 0, 0, 0, 0, 0, 0, 1, .95, 1.15); add(hd, cy(W * .22, W * .4, W * 1.0, 8), c2, 0, -W * .12, W * .75, Math.PI / 2 + .1); add(hd, sp(W * .16, 6, 6), '#0a0808', 0, -W * .1, W * 1.25);
  for (const s of [-1, 1]) { add(hd, co(W * .2, W * (o.ear || .5), 4), c2, s * W * .4, W * .55, -W * .15, -.2, 0, -s * .3); add(hd, sp(W * .09, 6, 6), G(o.eye || '#ffcf5a'), s * W * .3, W * .15, W * .5); for (let i = 0; i < 2; i++) add(hd, co(W * .05, W * .22, 4), BONE, s * W * .15, -W * .36, W * (.75 + i * .3), Math.PI); }
  if (o.antler) for (const s of [-1, 1]) { const an = J(hd, 0, s * W * .3, W * .5, -W * .1, -.3, 0, -s * .5); add(an, cy(.025, .04, .7, 6), o.antler, 0, .35, 0); for (let i = 0; i < 4; i++) { const t = add(an, cy(.012, .025, .32, 5), o.antler, s * -.08, .3 + i * .14, 0, 0, 0, s * (.9 - i * .1)); if (o.antlerFire && i > 1) add(J(an, 7, s * -.2, .4 + i * .14, 0), co(.05, .22, 6), G('#ff8a2a'), 0, .1, 0); } }
  if (o.tusk) for (const s of [-1, 1]) add(hd, co(W * .09, W * .6, 5), o.tusk, s * W * .32, -W * .1, W * .95, -.5, 0, -s * .5);
  const t = J(g, 25, 0, H + W * .2, -L * .56); if (o.tail !== 0) { add(t, cy(W * .14, W * .05, L * (o.tail || .6), 6), c2, 0, -.06, -L * (o.tail || .6) * .45, Math.PI / 2 - .5); if (o.tailTip) add(t, sp(W * .2, 6, 6), G(o.tailTip), 0, -.3, -L * (o.tail || .6) * .85); }
  if (o.shards) for (let i = 0; i < 9; i++) add(b, oc(W * .3), o.shards[i % o.shards.length], rr(-W, W) * .6, W * .8, L * (.45 - i * .11), rr(-.4, .4), 0, rr(-.5, .5), 1, 2.2 + rr(0, 1.5), 1);
  return g; }
// a long low thing with a chain for a tail (the Ash-Mother)
function lizard(o = {}) { const g = quad({ fur: o.c || '#2a1e18', len: 1.5, h: .4, w: .26, tail: 0, ear: .2, glow: '#ff6a1a', eye: '#ffb040', spine: .6, spineC: '#120c0a', headTilt: .1 }); for (let i = 0; i < 8; i++) { const s = J(g, 50 + i, 0, .4 - i * .03, -.85 - i * .3); add(s, sp(.2 - i * .02, 10, 8), i % 2 ? '#2a1e18' : '#1a1210', 0, 0, 0, 0, 0, 0, 1, .9, 1.4); if (i % 2) add(s, bx(.03, .03, .1), G('#ff6a1a'), 0, .14 - i * .012, 0); } return g; }

// ---- things with wings
function flyer(o = {}) { const g = new T.Group(), c = o.c || '#4a443a', c2 = shade(c, .6), y = .9, fast = o.fast !== 0;
  add(g, sp(.14, 12, 10), c, 0, y, .05, 0, 0, 0, 1, 1, 1.3); add(g, sp(.12, 12, 10), c2, 0, y - .02, -.22, 0, 0, 0, 1, .9, 2.0); add(g, sp(.1, 10, 8), c, 0, y + .03, .26);
  for (const s of [-1, 1]) { add(g, sp(.03, 6, 6), G(o.eye || '#ff5a2a'), s * .05, y + .06, .34); add(g, cy(.004, .004, .22, 3), c2, s * .04, y + .16, .33, .5, 0, -s * .4);
    const w = J(g, fast ? (s > 0 ? 8 : 9) : (s > 0 ? 28 : 29), s * .1, y + .06, 0); const k = s * (o.span || 1), shp = new T.Shape(); shp.moveTo(0, 0); shp.quadraticCurveTo(.35 * k, .32, .78 * k, .12); shp.quadraticCurveTo(.6 * k, -.1, .5 * k, -.3); shp.quadraticCurveTo(.25 * k, -.16, 0, -.08); const wg = new T.ShapeGeometry(shp, 8);
    add(w, wg, o.wing || '#8a8068', 0, 0, 0, -Math.PI / 2);
    if (o.wing2) add(w, wg, o.wing2, 0, -.01, -.12, -Math.PI / 2, 0, 0, .7, .8, 1);
    for (let i = 0; i < 3; i++) add(g, cy(.006, .004, .2, 3), c2, s * .09, y - .14, .1 - i * .1, 0, 0, s * .6); }
  if (o.sting) add(g, co(.03, .2, 5), o.sting, 0, y - .04, -.55, -Math.PI / 2 - .2); if (o.fire) for (let i = 0; i < 3; i++) add(J(g, 7, 0, y + .05, -.2 - i * .12), co(.05, .2, 5), G('#ff7a1a'), 0, .1, 0);
  return g; }

// ---- on eight legs
function crawler(o = {}) { const g = new T.Group(), c = o.c || '#2a2a22', c2 = shade(c, .6), R = o.r || .22, y = R * 1.3;
  add(g, sp(R, 14, 12), o.glass ? o.glass : c, 0, y, -R * .7, 0, 0, 0, 1, .85, 1.25); add(g, sp(R * .6, 12, 10), c2, 0, y - R * .1, R * .45); for (const s of [-1, 1]) { add(g, co(R * .1, R * .5, 4), BONE, s * R * .2, y - R * .3, R * 1.0, Math.PI - .4); for (let i = 0; i < 2; i++) add(g, sp(R * .09, 6, 6), G(o.eye || '#ff3a1a'), s * R * (.14 + i * .16), y + R * .1, R * (.95 - i * .1)); }
  for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, k = i % 4, a = (k - 1.5) * .5, L = J(g, 41 + i, s * R * .45, y, R * (.3 - k * .12), 0, -s * a, 0); add(L, cy(R * .07, R * .06, R * 1.6, 5), c, s * R * .7, R * .35, 0, 0, 0, s * (Math.PI / 2 - .55)); add(L, cy(R * .06, R * .025, R * 1.9, 5), c2, s * R * 1.75, -R * .2, 0, 0, 0, s * .5); }
  if (o.spikes) for (let i = 0; i < 7; i++) add(g, o.glass ? oc(R * .2) : co(R * .12, R * .7, 4), o.spikes, rr(-R, R) * .6, y + R * .7, -R * .7 + rr(-R, R) * .7, rr(-.5, .5), 0, rr(-.5, .5), 1, o.glass ? 2.4 : 1, 1);
  return g; }

// ---- built, not born: golems of rock and glass
function golem(o = {}) { const g = new T.Group(), c = o.c || '#4a4640', c2 = shade(c, .65), gl = o.glow || '#5ae0ff', sh = o.shards || ['#8fe0f0', '#c8f6ff', '#5ab8d8'];
  for (const s of [-1, 1]) { const k = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .22, .62, 0, .3, .3, .13, c, c2); add(k, bx(.26, .12, .34), c2, 0, -.3, .04); }
  add(g, dd(.42), c, 0, 1.0, 0, .3, .4, 0, 1.1, 1, .85); add(g, dd(.3), c2, 0, .68, 0, 0, .8, 0); add(g, oc(.16), G(gl), 0, 1.0, .3, 0, 0, 0, 1, 1.5, .6);
  for (let i = 0; i < 7; i++) add(g, oc(.12), sh[i % sh.length], Math.sin(i * 1.1) * .32, 1.32 + (i % 3) * .06, -.1 + Math.cos(i * 1.1) * .22, Math.cos(i * 1.1) * .5, 0, -Math.sin(i * 1.1) * .6, 1, 2.6 + (i % 3), 1);
  const h = J(g, 5, 0, 1.38, .12); add(h, dd(.17), c2, 0, 0, 0, .5, .3, 0); for (const s of [-1, 1]) add(h, bx(.06, .025, .03), G(gl), s * .07, .02, .15);
  for (const s of [-1, 1]) { const el = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .5, 1.18, 0, .36, .4, .12, c, c2, -.35, s * .22); add(el, dd(.2), c, 0, -.46, 0, .4, .2, 0); add(el, oc(.1), sh[0], 0, -.2, .1, .5, 0, 0, 1, 2, 1); add(J(el, 0, 0, 0, 0), oc(.08), sh[1], s * .1, -.05, 0, 0, 0, s * .8, 1, 2.4, 1); }
  return g; }

// ---- small companions that float at the shoulder
function familiar(id) { const g = new T.Group(), f = J(g, 60, 0, .7, 0); const C = { wisp: '#aaffd0', sprite: '#ff9a3a', tide: '#5ac8ff', storm: '#c8b4ff', sapling: '#8ad05a', pebble: '#9a9488' }[id] || '#aaffd0';
  if (id === 'pebble') { add(f, dd(.14), '#5a564e', 0, 0, 0, .4, .3); add(f, dd(.08), '#6e6a60', .12, .1, 0); for (const s of [-1, 1]) add(f, sp(.02, 5, 4), G('#ffd27a'), s * .05, .03, .12); }
  else if (id === 'sapling') { add(f, cy(.03, .05, .22, 6), '#3a2a1a', 0, -.05, 0); for (let i = 0; i < 4; i++) add(f, sp(.07, 8, 6), i % 2 ? '#4a8a3a' : '#6ab04a', Math.sin(i * 1.57) * .08, .1, Math.cos(i * 1.57) * .08, 0, 0, 0, 1, .6, 1); add(f, sp(.03, 6, 6), G('#d8ffb0'), 0, .16, 0); }
  else if (id === 'storm') { for (let i = 0; i < 5; i++) add(f, sp(.09, 8, 6), '#3a3a4a', Math.sin(i * 1.26) * .1, (i % 2) * .05, Math.cos(i * 1.26) * .08); add(f, bx(.02, .16, .02), G(C), 0, -.12, 0, 0, 0, .4); }
  else if (id === 'sprite') { add(f, sp(.07, 8, 6), G('#ffd27a')); for (let i = 0; i < 4; i++) add(J(f, 7, Math.sin(i * 1.57) * .04, 0, Math.cos(i * 1.57) * .04), co(.05, .22, 5), G(i % 2 ? '#ff7a1a' : '#ffb040'), 0, .1, 0); }
  else if (id === 'tide') { add(f, sp(.11, 12, 10), G(C)); add(f, to(.15, .015), '#2a6a8a', 0, 0, 0, 1.2); add(f, to(.15, .015), '#2a6a8a', 0, 0, 0, -.6, .8); }
  else { add(f, sp(.09, 10, 8), G(C)); for (let i = 0; i < 3; i++) add(f, sp(.03, 6, 6), G('#ffffff'), Math.sin(i * 2.1) * .16, Math.cos(i * 2.1) * .1, 0); }
  return g; }

// ---- which model each foe in data.js gets (keyed by the model name the game already uses), and how it moves
export const FOE_MODELS = {
  'Restless Bones': v => skeleton({ v, weapon: v % 3 === 1 ? 'axe' : 'sword', shield: v % 2 ? 0 : 1, rags: v % 2 ? '#3a3026' : null, helm: v === 2 ? RUST : null }),
  'Night-Tide Drowned': v => corpse({ flesh: '#566e66', cloth: '#26302c', weed: 1, bulk: 1.15, hair: '#1a2420', eye: '#9affe0' }),
  'Fen Ghoul': v => corpse({ flesh: '#5d6654', hunch: .5, eye: '#e8ff5a' }),
  'Tide Wight': v => wraith({ shroud: '#24383a', glow: '#9affe0' }), 'Bogwight': v => wraith({ shroud: '#2a3420', glow: '#b8ff6a' }),
  'Ashwraith': v => wraith({ shroud: '#2e2a28', glow: '#ff8a3a', embers: 1 }), 'Lens-Wraith': v => wraith({ shroud: '#4a4636', glow: '#fff4c8', lens: 1 }),
  'Old Bog-Mother': v => hag({ robe: '#2e3a2a', glow: '#7affc0' }), 'Mother Cinder': v => hag({ robe: '#3a1e16', glow: '#ff8a2a', skin: '#6a5a50' }),
  'The Glass Maiden': v => hag({ robe: '#2a4650', glow: '#8ae8ff', skin: '#a8c8d0', gem: 'shard' }),
  'The Bog-Beast': v => corpse({ flesh: '#4a5a3e', bulk: 1.9, hunch: .45, weed: 1, eye: '#b8ff6a' }),
  'The Barrow-King': v => skeleton({ crown: 1, armor: '#3a3632', weapon: 'great', shield: 0, cape: '#4a1418', bone: '#d8d0b4', eye: '#7affc0' }),
  'The Drowned Gaoler': v => corpse({ flesh: '#4e625c', cloth: '#1e2624', bulk: 1.4, chains: 1, lantern: '#9affe0', weapon: 'club', weed: 1 }),
  'Ashen Troll': v => corpse({ flesh: '#4a4644', bulk: 1.6, hunch: .35, cracks: '#ff6a1a', weapon: 'club', eye: '#ff8a2a' }),
  'Covenant Mirrorwright': v => { const g = hag({ robe: '#3a3a4a', glow: '#c8f6ff', skin: '#b8a890', gem: 'shard' }); return g; },
  'Fire-Mad Giant': v => { const g = corpse({ flesh: '#5a4a40', bulk: 1.5, cloth: '#2a1e18', cracks: '#ff6a1a', fire: 1, weapon: 'club', eye: '#ffb040' }); g.scale.setScalar(3); const w = new T.Group(); w.add(g); return w; },
  'Plague Rat': v => quad({ fur: v % 2 ? '#4a4038' : '#3a3430', len: .5, h: .2, w: .1, tail: 1.1, ear: .4, eye: '#ff5a3a', headTilt: .1 }),
  'Ashwood Wolf': v => quad({ fur: '#34302c', len: 1.05, h: .6, w: .2, spine: .35, eye: '#ffcf5a' }),
  'Emberhound': v => quad({ fur: '#241a16', len: 1.0, h: .58, w: .21, glow: '#ff6a1a', eye: '#ffb040', spine: .5, spineC: '#120c0a', tailTip: '#ff7a1a' }),
  'The Shard-Beast': v => quad({ fur: '#3a4a50', len: 1.3, h: .75, w: .34, tusk: '#c8f6ff', shards: [mat('#8fe0f0'), mat('#c8f6ff'), G('#5ae0ff')], eye: '#8ae8ff', tail: .3, ear: .25 }),
  'The Hollow Stag': v => quad({ fur: '#1e1814', len: 1.15, h: .85, w: .2, ribs: 1, antler: '#120e0c', antlerFire: 1, eye: '#ff8a2a', glow: '#ff6a1a', tail: .25, ear: .45, headTilt: .05 }),
  'The Ash-Mother': v => lizard({}),
  'Gravemoth': v => flyer({ c: '#5a5448', wing: '#a89c80', wing2: '#7a7260', eye: '#b8ff9a' }),
  'Shardwing': v => flyer({ c: '#3a5a66', wing: '#c8f6ff', wingGlow: 0, wing2: '#8fe0f0', eye: '#ffffff', sting: '#c8f6ff' }),
  'Cinderwing': v => flyer({ c: '#2a1e1a', wing: '#4a2a1e', span: 1.5, fast: 0, eye: '#ffb040', fire: 1 }),
  'Thornling': v => crawler({ c: '#2e3a22', r: .26, spikes: '#4a5a2a', eye: '#d8ff6a' }),
  'Glassmite': v => crawler({ c: '#2a4a54', r: .15, glass: mat('#8fe0f0'), spikes: mat('#c8f6ff'), eye: '#ffffff' }),
  'Glass Spider': v => crawler({ c: '#24424c', r: .3, glass: mat('#6ac8dc'), spikes: G('#8ae8ff'), eye: '#ffffff' }),
  'Crystal Golem': v => golem({}), 'Prism Golem': v => golem({ c: '#4a4458', glow: '#e8a8ff', shards: ['#e8dcff', '#b8a0f0', '#fff0ff'] }),
};
export function foeModel(name, v) { const f = FOE_MODELS[name]; return f ? f(v) : null; }
export function familiarModel(id) { return familiar(id); }

// ---- the land: what stands on a floor. kind is the name world.js gives it; region is marsh, ember or steppe.
const STONE = '#6b665e', STONE2 = '#45423d', MOSS = '#4d5544', BARK = '#1c1713', CHAR = '#0e0b0a';
function branch(p, len, r, d, c) { add(p, cy(r * .62, r, len, 7), c, 0, len / 2, 0); if (d > 0) for (const s of [-1, 1]) { const q = J(p, 0, 0, len * rr(.7, 1), 0, rr(-.5, .5), rr(0, 3), s * rr(.5, .9)); branch(q, len * .66, r * .6, d - 1, c); } }
export function scenery(kind, region) { const g = new T.Group(); seed = kind.length * 131 + kind.charCodeAt(kind.length - 1) * 17 + region.length; const n = +kind.replace(/\D/g, '') || 0;
  if (kind.startsWith('tree')) { if (region === 'ember') { const h = 3.5 + (n % 3); add(g, cy(.2, .42, h, 9), n % 2 ? CHAR : '#241a14', 0, h / 2, 0); add(g, co(.2, .7, 5), CHAR, .05, h + .3, 0, 0, 0, .25); for (let k = 0; k < 5; k++) add(g, co(.2, .5, 4), CHAR, Math.sin(k * 1.26) * .4, .2, Math.cos(k * 1.26) * .4, Math.cos(k * 1.26) * .9, 0, -Math.sin(k * 1.26) * .9);
        for (let k = 0; k < 3; k++) { const c = J(g, 0, 0, h * rr(.45, .9), 0, 0, rr(0, 6), rr(.7, 1.2)); add(c, cy(.04, .09, rr(.7, 1.5), 5), CHAR, 0, .5, 0); } for (let k = 0; k < 7; k++) { const a = rr(0, 6.28); add(g, bx(.03, rr(.2, .5), .03), G('#ff5a14'), Math.sin(a) * .3, rr(.3, h * .8), Math.cos(a) * .3); } }
    else { const t = J(g, 0, 0, 0, 0, rr(-.1, .1), 0, rr(-.1, .1)); branch(t, 1.9, .24, 4, BARK); for (let k = 0; k < 5; k++) add(g, co(.16, .5, 4), BARK, Math.sin(k * 1.26) * .32, .12, Math.cos(k * 1.26) * .32, Math.cos(k * 1.26) * 1.0, 0, -Math.sin(k * 1.26) * 1.0); if (n % 2) for (let k = 0; k < 6; k++) add(g, bx(.02, rr(.4, .9), .01), '#3a4a30', rr(-.8, .8), rr(1.6, 2.6), rr(-.8, .8)); } }
  else if (kind.startsWith('rock')) { const c = region === 'steppe' ? '#7a6a52' : region === 'ember' ? '#2a221e' : STONE; for (let i = 0; i < 3 + n; i++) add(g, ico(rr(.35, .8) * (i ? .6 : 1), 1), i % 2 ? c : shade(c, .7), i ? rr(-.8, .8) : 0, .2, i ? rr(-.8, .8) : 0, rr(0, 3), rr(0, 3), 0, 1, rr(.6, .9), 1); if (region === 'marsh') add(g, sp(.5, 10, 8), MOSS, 0, .42, 0, 0, 0, 0, 1, .35, 1); }
  else if (kind.startsWith('grave')) { if (n === 0) { add(g, bx(.62, .95, .14), STONE, 0, .47, 0, -.06, 0, .05); add(g, cy(.31, .31, .14, 14, 1, false, 0, Math.PI), STONE, 0, .93, 0, Math.PI / 2 - .06, Math.PI / 2, 0); add(g, bx(.3, .03, .16), STONE2, 0, .7, 0, -.06, 0, .05); add(g, bx(.22, .03, .16), STONE2, 0, .58, 0, -.06, 0, .05); }
    else if (n === 1) { add(g, bx(.16, 1.3, .14), STONE2, 0, .65, 0, 0, 0, -.07); add(g, bx(.66, .16, .14), STONE2, -.03, .95, 0, 0, 0, -.07); add(g, bx(.5, .14, .4), STONE, 0, .07, 0); }
    else { add(g, cy(.14, .26, 1.5, 4), STONE, 0, .75, 0, 0, .785, .04); add(g, co(.14, .25, 4), STONE2, .03, 1.62, 0, 0, .785, .04); add(g, bx(.5, .14, .5), STONE2, 0, .07, 0); }
    add(g, sp(.6, 10, 6), '#1c2416', 0, 0, .55, 0, 0, 0, .7, .14, 1.2); add(g, sp(.3, 8, 6), MOSS, .1, .08, .08, 0, 0, 0, 1, .3, 1); }
  else if (kind === 'mound') { add(g, new T.SphereGeometry(2.6, 26, 12, 0, 6.283, 0, Math.PI / 2), '#1c2416', 0, -.1, 0, 0, 0, 0, 1, .58, 1); const d = J(g, 0, 0, 0, 2.15); for (const s of [-1, 1]) add(d, bx(.36, 1.4, .5), STONE, s * .6, .7, 0, 0, 0, s * .04); add(d, bx(1.8, .36, .6), STONE2, 0, 1.55, 0); add(d, bx(.9, 1.3, .1), '#020202', 0, .65, -.1); add(d, bx(.5, .5, .04), G('#3a8a6a'), 0, .4, -.14);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .4; add(g, cy(.16, .26, rr(.8, 1.5), 5), i % 2 ? STONE : MOSS, Math.sin(a) * 3, .5, Math.cos(a) * 3, rr(-.1, .1), 0, rr(-.1, .1), 1, 1, .6); } }
  else if (kind === 'stonecircle') { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, h = rr(1.8, 3.0); if (i === 4) continue; add(g, cy(.3, .48, h, 5), i % 2 ? STONE : MOSS, Math.sin(a) * 4.6, i === 7 ? .32 : h / 2, Math.cos(a) * 4.6, i === 7 ? 1.5 : rr(-.08, .08), a, rr(-.08, .08), 1, 1, .6); }
    for (const s of [-1, 1]) add(g, bx(.7, 3.1, .55), STONE, s * 1.1 + Math.sin(2.79) * 4.6 * 0, 1.55, -4.6); add(g, bx(3.2, .55, .7), MOSS, 0, 3.35, -4.6, 0, .04, .03); }
  else if (kind === 'crystal') { const cs = ['#8fe0f0', '#c8f6ff', '#5ab8d8']; for (let i = 0; i < 7; i++) { const a = i * 1.1, r = i ? rr(.3, .9) : 0, h = i ? rr(.9, 2.2) : 3.0; add(g, oc(.34), i === 0 ? G('#2a8aa0') : cs[i % 3], Math.cos(a) * r, h * .42, Math.sin(a) * r, i ? Math.sin(a) * .5 : 0, rr(0, 3), i ? -Math.cos(a) * .5 : 0, 1, h / .68, 1); } add(g, cy(.9, 1.1, .12, 9), '#5e5040', 0, .03, 0); }
  else if (kind === 'shroom') { for (let i = 0; i < 4; i++) { const x = rr(-.4, .4), z = rr(-.4, .4), h = rr(.25, .6); add(g, cy(.03, .045, h, 6), '#b8b09a', x, h / 2, z); add(g, new T.SphereGeometry(.14, 10, 6, 0, 6.283, 0, 1.6), i % 2 ? G('#5ad8b0') : '#6a8a7a', x, h, z, 0, 0, 0, 1, .6, 1); } }
  else if (kind === 'stair') { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(g, bx(.5, .3 + (i % 3) * .1, .4), i % 2 ? STONE : STONE2, Math.sin(a) * 1.3, .12, Math.cos(a) * 1.3, 0, a, 0); } add(g, cy(1.1, 1.1, .04, 20), '#020202', 0, .03, 0); for (let i = 0; i < 5; i++) add(g, bx(.9 - i * .12, .08, .3), STONE2, 0, -.02 - i * .1, .6 - i * .28); for (const s of [-1, 1]) { add(g, cy(.07, .09, 1.5, 6), IRON, s * 1.35, .75, 1.0); add(g, sp(.1, 8, 6), G('#7affc0'), s * 1.35, 1.6, 1.0); } }
  else if (kind === 'chest' || kind === 'chestOpen') { const open = kind === 'chestOpen'; add(g, bx(.9, .46, .56), '#3a2616', 0, .25, 0); for (const x of [-.36, 0, .36]) add(g, bx(.07, .5, .6), IRON, x, .25, 0); const lid = J(g, 0, 0, .48, -.28, open ? -1.3 : 0); add(lid, cy(.28, .28, .9, 12, 1, false, 0, Math.PI), '#4a3220', 0, 0, .28, 0, 0, Math.PI / 2); for (const x of [-.36, 0, .36]) add(lid, cy(.29, .29, .07, 12, 1, false, 0, Math.PI), IRON, x, 0, .28, 0, 0, Math.PI / 2); add(g, bx(.12, .14, .04), GOLD, 0, .4, .29);
    if (open) { add(g, bx(.8, .1, .46), G('#ffc84a'), 0, .46, 0); for (let i = 0; i < 6; i++) add(g, cy(.06, .06, .02, 8), G('#ffe08a'), rr(-.3, .3), .53, rr(-.15, .15), rr(-.5, .5)); } }
  else if (kind === 'tablet') { add(g, bx(.5, .8, .14), '#5a5660', 0, .5, 0, 0, 0, .08); add(g, cy(.25, .25, .14, 12, 1, false, 0, Math.PI), '#5a5660', -.03, .9, 0, Math.PI / 2, Math.PI / 2, .08); for (let i = 0; i < 4; i++) add(g, bx(.3 - (i % 2) * .08, .04, .16), G('#ffd27a'), 0, .34 + i * .14, 0, 0, 0, .08); }
  else if (kind === 'egg') { add(g, sp(.32, 14, 12), '#8a8470', 0, .4, 0, 0, 0, 0, 1, 1.3, 1); for (let i = 0; i < 6; i++) add(g, bx(.02, rr(.1, .25), .02), G('#b8ff9a'), Math.sin(i) * .29, rr(.25, .6), Math.cos(i) * .29, 0, 0, rr(-.6, .6)); for (let i = 0; i < 7; i++) add(g, cy(.03, .05, .3, 5), '#3a2a1a', Math.sin(i * .9) * .34, .08, Math.cos(i * .9) * .34, Math.cos(i * .9) * 1.2, 0, -Math.sin(i * .9) * 1.2); }
  else if (kind === 'spawner') { if (region === 'ember') { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; add(g, cy(.05, .09, rr(1, 1.6), 5), CHAR, Math.sin(a) * .7, .35, Math.cos(a) * .7, Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1); } add(g, sp(.5, 12, 8), G('#ff5a14'), 0, .2, 0, 0, 0, 0, 1, .4, 1); for (let i = 0; i < 3; i++) add(J(g, 7, rr(-.2, .2), .3, rr(-.2, .2)), co(.14, .7, 6), G(i % 2 ? '#ff7a1a' : '#ffc050'), 0, .35, 0); }
    else if (region === 'steppe') { add(g, oc(.5), '#5ab8d8', 0, 1.5, 0, 0, .4, 0, 1, 3.2, 1); add(g, oc(.2), G('#c8f6ff'), 0, 1.6, 0, 0, .4, 0, 1, 4, 1); for (let i = 0; i < 5; i++) add(g, oc(.2), '#8fe0f0', Math.sin(i * 1.26) * .6, .5, Math.cos(i * 1.26) * .6, Math.cos(i * 1.26) * .5, 0, -Math.sin(i * 1.26) * .5, 1, 2.6, 1); }
    else { add(g, bx(1.1, .14, 2.2), '#0a0806', 0, .02, 0); for (const [x, z, w, d] of [[-.65, 0, .2, 2.4], [.65, 0, .2, 2.4], [0, -1.2, 1.5, .2], [0, 1.2, 1.5, .2]]) add(g, bx(w, .22, d), '#2a241c', x, .1, z); add(g, bx(.62, .95, .14), STONE, 0, .5, -1.4, -.1, 0, .06); add(g, bx(.9, .06, 1.6), G('#3a8a6a'), 0, .04, 0); for (let i = 0; i < 4; i++) add(g, cy(.02, .02, rr(.3, .6), 4), BONE, rr(-.3, .3), .2, rr(-.8, .8), rr(-1, 1), 0, rr(-1, 1)); } }
  else if (kind === 'wyrmhead') { add(g, oc(.9), '#5ab8d8', 0, 0, 0, 0, 0, 0, 1, .8, 1.3); add(g, oc(.5), G('#c8f6ff'), 0, .05, .3, 0, 0, 0, 1, .6, 1.2); for (const s of [-1, 1]) { add(g, co(.18, 1.0, 5), '#24424c', s * .45, -.1, .95, Math.PI / 2 - .3, 0, -s * .4); add(g, sp(.12, 8, 6), G('#ffffff'), s * .34, .32, .66); } for (let i = 0; i < 6; i++) add(g, oc(.14), '#c8f6ff', Math.cos(i * 1.05) * .55, .45, -.3 + Math.sin(i * 1.05) * .3, -.6, 0, 0, 1, 2.6, 1); }
  else if (kind === 'wyrmseg') { add(g, oc(.75), '#5ab8d8', 0, 0, 0, 0, Math.PI / 4, 0, 1, .75, 1); add(g, to(.62, .08), '#24424c', 0, 0, 0, Math.PI / 2); add(g, oc(.2), G('#8ae8ff'), 0, .5, 0, 0, 0, 0, 1, 1.6, 1); for (const s of [-1, 1]) add(g, oc(.12), '#c8f6ff', s * .62, .1, 0, 0, 0, s * 1.2, 1, 2.6, 1); }
  else if (kind === 'brazier') { for (let i = 0; i < 3; i++) { const a = i * 2.094; add(g, cy(.03, .04, 1.3, 5), IRON, Math.sin(a) * .22, .62, Math.cos(a) * .22, Math.cos(a) * .28, 0, -Math.sin(a) * .28); } add(g, new T.SphereGeometry(.36, 16, 8, 0, 6.283, Math.PI / 2, Math.PI / 2), IRON, 0, 1.4, 0); add(g, to(.36, .035), IRON, 0, 1.4, 0, Math.PI / 2); add(g, sp(.28, 10, 6), G('#ff5a14'), 0, 1.36, 0, 0, 0, 0, 1, .35, 1); }
  else if (kind === 'stage') { add(g, cy(2.6, 2.8, .3, 28), STONE2, 0, -.15, 0); add(g, cy(2.0, 2.0, .32, 28), '#3a1216', 0, -.14, 0); add(g, to(2.0, .05, 6.2832, 40), GOLD, 0, .03, 0, Math.PI / 2);
    for (const [x, z] of [[-2.6, -1.6], [2.6, -1.6]]) { add(g, cy(.3, .34, 4.2, 12), STONE, x, 2.1, z); add(g, bx(.9, .3, .9), STONE2, x, .15, z); add(g, bx(.9, .3, .9), STONE2, x, 4.3, z); }
    for (const s of [-1, 1]) { add(g, bx(.8, 1.0, .5), '#2a1c12', s * 1.9, .5, -2.2, 0, -s * .3); add(g, bx(.9, .06, .6), '#3a2616', s * 1.9, 1.02, -2.2, 0, -s * .3); for (let i = 0; i < 5; i++) add(g, cy(.07, .07, .03, 10), G('#ffc84a'), s * 1.9 + rr(-.25, .25), 1.07 + i * .012, -2.2 + rr(-.15, .15)); add(g, bx(.3, .06, .22), '#4a1418', s * 1.7, 1.08, -2.0, 0, .4); }
    for (let i = 0; i < 7; i++) { const a = -1.3 + i * .43, x = Math.sin(a) * 2.9, z = -Math.cos(a) * 2.6 - .2, h = .3 + (i % 3) * .14; add(g, cy(.05, .06, h, 6), '#d8cfb4', x, h / 2, z); add(J(g, 7, x, h, z), co(.04, .14, 5), G('#ffb347'), 0, .07, 0); } }
  return g; }
