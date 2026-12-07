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
export function wizard(robe, trim, glow, skin, L = {}) { const g = new T.Group(), race = L.race || 'human', bare = L.v2 && !L.hood, eyeG = race === 'sallow' ? '#b8ffd8' : '#cfe6ff', c1 = mute(robe, .7, .36), c2 = mute(robe, .6, .5), tr = mute(trim, .8, .55);
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .11, .86, 0, .42, .4, .07, c1, LEATHER); add(f, sp(.07, 10, 8), LEATHER, 0, -.42, .05, 0, 0, 0, 1, .7, 1.7); }
  add(g, lt([[.5, .04], [.47, .1], [.4, .34], [.31, .72], [.25, 1.0], [.27, 1.24], [.2, 1.46]], 28), c1);                    // the robe
  add(g, lt([[.53, .02], [.5, .06], [.46, .2]], 28), tr);
  add(g, lt([[.4, 1.16], [.37, 1.28], [.27, 1.42], [.15, 1.52]], 24), c2); add(g, to(.385, .022), GOLD, 0, 1.17, 0, Math.PI / 2);                              // mantle and its chain
  add(g, to(.275, .03), LEATHER, 0, .98, 0, Math.PI / 2); add(g, bx(.09, .08, .03), GOLD, 0, .98, .28); add(g, sp(.07, 8, 6), LEATHER, .26, .88, .12);
  add(g, bx(.16, .2, .07), '#4a1418', -.27, .86, .1, 0, -.4, .1); add(g, bx(.15, .19, .075), '#c8bc98', -.275, .86, .1, 0, -.4, .1); add(g, bx(.03, .03, .08), GOLD, -.27, .86, .14, 0, -.4, .1);   // the ledger at his hip
  const cl = J(g, 15, 0, 1.4, -.2); add(cl, bx(.56, 1.15, .03), shade(c2, .8), 0, -.58, -.02, .08); for (let i = 0; i < 4; i++) add(cl, co(.07, .2, 4), shade(c2, .8), -.21 + i * .14, -1.2, -.07, Math.PI, 0, 0, 1, 1, .3);   // a cloak that lifts as he moves
  const h = J(g, 5, 0, 1.63, 0), F = [{}, {}, { beard: .6 }, { scar: 1 }, { beard: 1.2, old: 1 }, { sly: 1 }][L.face || 0], hairC = ['#1a1210', '#3a2a1c', '#6a4424', '#a8482a', '#c9a25a', '#d8d4cc', '#2a3a5a', '#5a2a4a'][L.hair ?? 1], hc = F.old ? '#c8c4bc' : hairC, wide = race === 'grael' ? 1.14 : race === 'sallow' ? .9 : 1;
  if (!bare) { add(h, new T.SphereGeometry(.2, 22, 16, .7, 6.283 - 1.4), c2, 0, 0, -.02, 0, Math.PI / 2, 0, 1.08, 1.18, 1.2); add(h, co(.12, .34, 8), c2, 0, .12, -.24, -2.0);
    add(h, sp(.15, 14, 10), '#030304', 0, -.01, .0); add(h, sp(.1, 12, 8), shade(skin, .55), 0, -.1, .07, 0, 0, 0, .9 * wide, .8, .8);                                  // a chin in the shadow of the hood
    for (const s of [-1, 1]) add(h, sp(.015, 6, 6), G(eyeG), s * .055, .0, .145);
    if (F.beard) add(h, co(.075, .16 + F.beard * .16, 7), shade(hc, .8), 0, -.2 - F.beard * .05, .1, Math.PI + .25); }
  else { add(h, sp(.155, 18, 14), skin, 0, 0, 0, 0, 0, 0, wide, 1.12, 1); add(h, sp(.035, 8, 6), shade(skin, .86), 0, -.03, .15, 0, 0, 0, 1, 1.2, 1); add(h, bx(.07, .012, .02), shade(skin, .5), F.sly ? .012 : 0, -.085, .135, 0, 0, F.sly ? .25 : 0);
    for (const s of [-1, 1]) { add(h, sp(.02, 8, 6), race === 'sallow' ? G(eyeG) : '#0a0a0c', s * .055 * wide, .025, .135); add(h, bx(.06, .014, .03), shade(race === 'grael' ? skin : hc, race === 'grael' ? .6 : .8), s * .055 * wide, .06 + (race === 'grael' ? -.008 : 0), .14, 0, 0, -s * (F.sly ? .35 : .12));
      add(h, sp(.03, 6, 6), shade(skin, .8), s * .15 * wide, 0, 0, 0, 0, 0, .5, 1, .8); if (race === 'varr') add(h, co(.03, .16, 5), shade(skin, .9), s * .17, .08, -.02, 0, 0, -s * .9); if (race === 'sallow') add(h, sp(.03, 6, 6), shade(skin, .55), s * .08, -.05, .11, 0, 0, 0, 1, 1.4, .5); }
    if (race === 'grael') add(h, bx(.2, .035, .06), shade(skin, .8), 0, .075, .12);
    if (F.scar) add(h, bx(.012, .14, .02), '#7a2a22', .06, .02, .142, 0, 0, .3);
    if (F.beard) { add(h, co(.1, .16 + F.beard * .2, 8), hc, 0, -.17 - F.beard * .06, .07, Math.PI + .2, 0, 0, 1, 1, .7); add(h, bx(.12, .03, .03), hc, 0, -.065, .135); }
    const hs = L.hairStyle || 0; if (hs !== 3) { add(h, new T.SphereGeometry(.165, 16, 10, 0, 6.283, 0, 1.45), hc, 0, .03, -.02, -.25, 0, 0, wide, 1.1, 1.05);
      if (hs === 1) add(h, lt([[.15, 0], [.17, -.2], [.12, -.42]], 12), hc, 0, .02, -.06, 0, 0, 0, 1, 1, .8); if (hs === 2) add(h, sp(.075, 10, 8), hc, 0, .16, -.1); }
    add(g, to(.2, .075, 6.283, 16), c2, 0, 1.5, -.06, Math.PI / 2 - .25, 0, 0, 1, 1.25, 1); }                                             // the hood, thrown back
  for (const s of [-1, 1]) { const sh = J(g, s > 0 ? 4 : 3, s * .27, 1.36, 0, s > 0 ? -.75 : -.12, 0, s * .14); add(sh, cy(.075, .1, .34, 10), c2, 0, -.16, 0); const el = J(sh, s > 0 ? 14 : 13, 0, -.32, 0, s > 0 ? -.5 : -.2); add(el, cy(.085, .13, .32, 10), c2, 0, -.15, 0); add(el, sp(.05, 8, 6), shade(skin, .7), 0, -.34, 0);
    if (s > 0) { const st = J(el, 0, 0, -.34, 0, 1.25); add(st, cy(.02, .026, 2.1, 6), IRON, 0, .35, 0); add(st, to(.035, .012), GOLD, 0, 1.3, 0, Math.PI / 2); const sf = L.staff || 0;
      if (sf === 1) { add(st, to(.13, .02, 4.4, 14), GOLD, 0, 1.5, 0, 0, 0, 2.5); add(st, oc(.05), G(glow), 0, 1.5, 0, 0, 0, 0, 1, 1.6, 1); }
      else if (sf === 2) { add(st, bx(.02, .02, .2), IRON, 0, 1.38, .1); add(st, bx(.13, .18, .13), IRON, 0, 1.24, .2); add(st, bx(.1, .13, .14), G(glow), 0, 1.24, .2); add(st, co(.1, .1, 4), IRON, 0, 1.38, .2, 0, .785); }
      else if (sf === 3) { add(st, sp(.085, 10, 8), BONE, 0, 1.46, 0, 0, 0, 0, 1, 1.1, 1.1); add(st, bx(.09, .05, .08), BONE2, 0, 1.39, .03); for (const q of [-1, 1]) add(st, sp(.022, 6, 6), G(glow), q * .035, 1.47, .08); }
      else { for (let i = 0; i < 4; i++) add(st, to(.1, .011, Math.PI, 10), IRON, 0, 1.5, 0, 0, i * .785, Math.PI / 2, 1, 1.5, 1); add(st, sp(.06, 10, 8), G(glow), 0, 1.5, 0); } add(st, co(.02, .12, 5), IRON, 0, -.72, 0, Math.PI); } }
  if (race === 'grael') g.scale.set(1.1, .93, 1.1); else if (race === 'varr') g.scale.set(.96, 1.06, .96); else if (race === 'sallow') g.scale.set(.9, 1.03, .9);
  if (race !== 'human') { const w = new T.Group(); w.add(g); return w; }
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
  if (region === 'storm' && stormScenery(g, kind, n)) return g;
  if (region === 'ruin' && ruinScenery(g, kind, n)) return g;
  if (region === 'vault' && vaultScenery(g, kind, n)) return g;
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

// ======================================================================================================
// THE GUILD STREET (Rod, 2026-12-05: "like Soda Dungeon"): the guild as a row of buildings at night, seen from the street.
// Each building faces +z with its front at z=0 and its back at z=-5, centred on x=0, and is about 8 wide.
const WALL = '#4a4540', WALL2 = '#38342f', TIMBER = '#2a1c12', ROOF = '#2a2626', ROOF2 = '#1e1b1c', TRIM = '#6b6259', DOOR = '#2a1a10';
const WIN = '#ffb35a', DARKWIN = '#0a0a0c';
function walls(g, w, h, d = 5, c = WALL) { add(g, bx(w, h, d), c, 0, h / 2, -d / 2); add(g, bx(w + .3, .5, d + .3), WALL2, 0, .25, -d / 2); add(g, bx(w + .2, .18, d + .2), TRIM, 0, h, -d / 2);
  for (let y = .9; y < h - .3; y += .55) for (let x = -w / 2 + .3 + ((y * 2) % 1 ? .4 : 0); x < w / 2 - .3; x += .8) add(g, bx(.62, .04, .02), WALL2, x, y, .01); }   // courses of stone
function roofPitch(g, w, h, y, d = 5.4, c = ROOF) { const s = new T.Shape(); s.moveTo(-w / 2 - .4, 0); s.lineTo(0, h); s.lineTo(w / 2 + .4, 0); s.lineTo(-w / 2 - .4, 0);
  const r = add(g, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, y, -d + .2); add(g, bx(.14, .14, d + .2), ROOF2, 0, y + h, -d / 2 + .2); add(g, bx(w + .9, .12, .16), ROOF2, 0, y, .28); return r; }
function windowAt(g, x, y, w, h, lit, arch = 1) { add(g, bx(w + .2, h + .2, .12), TRIM, x, y, .06); add(g, bx(w, h, .14), lit ? G(WIN) : DARKWIN, x, y, .07);
  if (arch) add(g, cy(w / 2 + .1, w / 2 + .1, .14, 12, 1, false, 0, Math.PI), TRIM, x, y + h / 2, .06, Math.PI / 2, 0, Math.PI / 2);
  if (arch) add(g, cy(w / 2, w / 2, .15, 12, 1, false, 0, Math.PI), lit ? G(WIN) : DARKWIN, x, y + h / 2, .07, Math.PI / 2, 0, Math.PI / 2);
  add(g, bx(.04, h, .16), TIMBER, x, y, .08); add(g, bx(w, .04, .16), TIMBER, x, y, .08); if (!lit) { add(g, bx(w + .3, .1, .2), '#3a2a1a', x, y + .1, .14, 0, 0, .35); add(g, bx(w + .3, .1, .2), '#3a2a1a', x, y - .15, .14, 0, 0, -.3); } }
function doorAt(g, x, w, h, open = 1, lit = 1) { DOORAT = [x, w, h]; add(g, bx(w + .4, h + .3, .2), TRIM, x, h / 2, .08); add(g, cy(w / 2 + .2, w / 2 + .2, .2, 14, 1, false, 0, Math.PI), TRIM, x, h, .08, Math.PI / 2, 0, Math.PI / 2);
  add(g, bx(w, h, .22), open && lit ? G('#7a4a1e') : DOOR, x, h / 2, .09); add(g, cy(w / 2, w / 2, .22, 14, 1, false, 0, Math.PI), open && lit ? G('#7a4a1e') : DOOR, x, h, .09, Math.PI / 2, 0, Math.PI / 2);
  if (!open) for (let i = 0; i < 3; i++) add(g, bx(w + .5, .16, .12), '#3a2a1a', x, .5 + i * .8, .25, 0, 0, (i % 2 ? .25 : -.2)); }
function sign(g, x, y, emblem, col = '#c9983a') { add(g, cy(.03, .03, 1.1, 5), IRON, x + .45, y + .35, .55, 0, 0, Math.PI / 2); add(g, bx(.02, .3, .02), IRON, x + .2, y + .15, .55); add(g, bx(.02, .3, .02), IRON, x + .7, y + .15, .55);
  const b = J(g, 0, x + .45, y - .25, .55); add(b, bx(.9, .6, .07), '#3a2416'); add(b, bx(.96, .66, .05), GOLD, 0, 0, -.01); emblem(b, col); }
let LIT = 1, DOORAT = null;
function lantern(g, x, y, z = .5) { add(g, bx(.04, .04, .5), IRON, x, y + .3, z - .2); add(g, bx(.18, .26, .18), IRON, x, y, z); add(g, bx(.13, .2, .19), LIT ? G('#ffc070') : DARKWIN, x, y, z); add(g, co(.13, .14, 4), IRON, x, y + .2, z, 0, .785); }
// emblems for the hanging signs
const EMB = {
  hourglass: (b, c) => { add(b, co(.14, .2, 4), G('#7affd8'), 0, .1, .06, Math.PI); add(b, co(.14, .2, 4), G('#7affd8'), 0, -.1, .06); add(b, bx(.34, .03, .02), c, 0, .21, .05); add(b, bx(.34, .03, .02), c, 0, -.21, .05); },
  key: (b, c) => { add(b, to(.09, .025), mat(c), -.18, 0, .05); add(b, bx(.34, .04, .02), mat(c), .07, 0, .05); add(b, bx(.04, .1, .02), mat(c), .18, -.06, .05); add(b, bx(.04, .07, .02), mat(c), .1, -.05, .05); },
  scroll: (b, c) => { add(b, bx(.34, .42, .02), mat('#e6d6b2'), 0, 0, .05); for (let i = 0; i < 4; i++) add(b, bx(.24, .02, .02), mat('#3a2a18'), 0, .12 - i * .08, .06); add(b, sp(.05, 8, 6), mat('#8a1c16'), .1, -.15, .07); },
  skull: (b, c) => { add(b, sp(.15, 12, 10), mat(BONE), 0, .03, .06); for (const s of [-1, 1]) add(b, sp(.04, 6, 6), '#050404', s * .06, .04, .18); add(b, bx(.14, .08, .08), mat(BONE), 0, -.1, .08); },
  bottle: (b, c) => { add(b, sp(.13, 12, 10), G('#7aff7a'), 0, -.06, .06); add(b, cy(.04, .05, .14, 8), mat('#3a6a3a'), 0, .12, .06); add(b, cy(.05, .05, .04, 8), mat('#6a4a2a'), 0, .2, .06); },
  scales: (b, c) => { add(b, bx(.03, .3, .02), mat(c), 0, 0, .05); add(b, bx(.4, .03, .02), mat(c), 0, .13, .05); for (const s of [-1, 1]) add(b, cy(.08, .02, .04, 10), mat(c), s * .18, -.02, .06); },
  book: (b, c) => { add(b, bx(.36, .26, .06), mat('#6a1c24'), 0, 0, .05, 0, 0, .1); add(b, bx(.33, .23, .07), mat('#efe6cf'), .02, 0, .05, 0, 0, .1); add(b, bx(.03, .26, .08), mat(GOLD), -.16, .01, .06, 0, 0, .1); },
  sack: (b, c) => { add(b, sp(.15, 10, 8), mat('#8a6a3a'), 0, -.04, .06, 0, 0, 0, 1, 1.1, .5); add(b, cy(.05, .08, .08, 8), mat('#6a4a2a'), 0, .13, .06); add(b, cy(.06, .06, .015, 10), G('#ffd060'), .08, -.06, .12, Math.PI / 2); },
  compass: (b, c) => { add(b, to(.17, .02), mat(c), 0, 0, .05); add(b, co(.05, .3, 4), mat('#8a1c16'), 0, .08, .06); add(b, co(.05, .3, 4), mat('#d8d0b8'), 0, -.08, .06, Math.PI); },
};
export const GUILD_PLACES = [
  { k: 'rewind', name: 'The Rewind Chamber', say: 'Where the guild brings you back.' },
  { k: 'board', name: 'The Contract Hall', say: 'Work, posted by the guild.' },
  { k: 'records', name: 'The Hall of Records', say: 'Every death, written down.' },
  { k: 'vault', name: 'The Vault', say: 'Your gear and the guild bank.' },
  { k: 'apoth', name: 'The Apothecary', say: 'Potions for your belt.' },
  { k: 'count', name: 'The Counting House', say: 'Loans at fifty percent.' },
  { k: 'archive', name: 'The Archive', say: 'Shelving and research.', lv: 2 },
  { k: 'merchant', name: 'The Merchant', say: 'New stock after every return.', lv: 3 },
  { k: 'hire', name: "The Debtors' Yard", say: 'Wizards for rent.' },
  { k: 'gate', name: 'The Gate & Map Room', say: 'Travel to the regions.' },
];
GUILD_PLACES.forEach((p, i) => { p.x = i * 9.5; p.door = { rewind: 3.3, gate: 3.8, records: 2.6, merchant: 2.0 }[p.k] || 2.2; });
export function building(k, locked) { LIT = locked ? 0 : 1; DOORAT = null; const g = building0(k, locked); LIT = 1;
  if (locked && DOORAT) { const [x, w, h] = DOORAT; for (let i = 0; i < 4; i++) add(g, bx(w + .7, .16, .06), i % 2 ? '#3a2a1c' : '#4a3624', x + (i % 2 ? .05 : -.04), .35 + i * h * .23, .26, 0, 0, (i % 2 ? 1 : -1) * (.08 + i * .03));
    add(g, bx(.34, .44, .03), '#c8bc98', x + .1, h * .55, .31, 0, 0, -.06); for (let i = 0; i < 4; i++) add(g, bx(.22 - (i % 2) * .06, .02, .01), '#3a3026', x + .1, h * .55 + .12 - i * .07, .33, 0, 0, -.06); add(g, to(.09, .02, 6.283, 10), IRON, x - w * .3, h * .45, .32); }
  return g; }
function building0(k, locked) { const g = new T.Group(); seed = k.length * 31 + 7; const lit = !locked;
  if (k === 'hire') { const o = new T.Group(); o.position.x = -1.4; g.add(o); walls(o, 4.2, 4.4, 4.2, '#3e3a36'); roofPitch(o, 4.2, 1.6, 4.4, 4.6); doorAt(o, -.6, 1.3, 2.3, 1, lit); windowAt(o, 1.1, 2.7, .7, 1.0, lit); lantern(o, -1.7, 3.0); if (DOORAT) DOORAT[0] -= 1.4;
    for (let i = 0; i < 11; i++) add(g, cy(.035, .035, 2.5, 5), IRON, 1.0 + i * .3, 1.25, .9); for (const y of [.45, 2.45]) add(g, bx(3.2, .08, .08), IRON, 2.5, y, .9); for (let i = 0; i < 11; i++) add(g, co(.05, .16, 4), IRON, 1.0 + i * .3, 2.6, .9);   // the pen where the hired wait
    add(g, bx(3.2, 2.6, .2), '#33302c', 2.5, 1.3, -1.4); add(g, bx(1.3, .12, .4), '#3a2616', 3.2, .5, -.2); for (const x of [2.7, 3.7]) add(g, bx(.1, .5, .34), '#2a1c12', x, .25, -.2); add(g, bx(.45, .3, .45), '#3a2616', 1.6, .15, .1);
    for (let i = 0; i < 3; i++) { const c = J(g, 0, 1.6 + i * .8, 2.3, -1.25); for (let j = 0; j < 6; j++) add(c, to(.045, .012, 6.283, 8), IRON, 0, -j * .075, 0, 0, j % 2 ? 1.57 : 0); add(c, to(.08, .02, 6.283, 8), IRON, 0, -.5, 0); }
    return g; }
  if (k === 'rewind') { walls(g, 7.4, 6.2, 5.5); add(g, cy(1.4, 1.4, .3, 24), WALL2, 0, 5.0, .05, Math.PI / 2); add(g, cy(1.2, 1.2, .32, 24), G('#2a9a88'), 0, 5.0, .06, Math.PI / 2);   // the rose window, lit by the rewind
      for (let i = 0; i < 8; i++) add(g, bx(.06, 2.3, .34), TRIM, 0, 5.0, .07, 0, 0, i * .393); add(g, to(.5, .06), TRIM, 0, 5.0, .08);
      doorAt(g, 0, 1.6, 2.6); for (const s of [-1, 1]) { add(g, cy(.32, .36, 6.0, 10), TRIM, s * 3.4, 3.0, .1); windowAt(g, s * 2.2, 2.2, .7, 1.6, lit); add(g, co(.5, 1.6, 8), ROOF, s * 3.4, 6.8, .1); }
      roofPitch(g, 7.4, 2.6, 6.2, 5.6); add(g, bx(1.4, 3.2, 1.4), WALL, 0, 8.4, -2.4); add(g, co(1.1, 3.0, 4), ROOF, 0, 11.5, -2.4, 0, .785); add(g, bx(.9, 1.1, .1), G('#2a9a88'), 0, 8.8, -1.68);
      for (let i = 0; i < 4; i++) add(g, bx(1.8 - i * .2, .2, .5), WALL2, 0, .1 + i * .2 - .55 * 0, .8 - i * .25); sign(g, 1.2, 3.6, EMB.hourglass); lantern(g, -1.3, 2.6); lantern(g, 1.3, 2.6); }
  else if (k === 'board') { walls(g, 7.4, 3.8, 5, '#3e3a34'); for (let i = -3; i <= 3; i++) add(g, bx(.16, 3.8, .2), TIMBER, i * 1.2, 1.9, .05); add(g, bx(7.6, .18, .22), TIMBER, 0, 2.1, .06);
      roofPitch(g, 7.4, 2.4, 3.8, 5.4); windowAt(g, -2.6, 2.9, .8, .8, lit, 0); windowAt(g, 2.6, 2.9, .8, .8, lit, 0); doorAt(g, -1.2, 1.2, 2.2);
      const B = J(g, 0, 1.6, 0, .9); for (const s of [-1, 1]) add(B, cy(.06, .06, 2.4, 6), TIMBER, s * 1.0, 1.2, 0); add(B, bx(2.3, 1.4, .08), '#4a3420', 0, 1.6, 0); add(B, bx(2.6, .12, .4), ROOF, 0, 2.4, .1, .4);
      for (let i = 0; i < 9; i++) add(B, bx(rr(.3, .5), rr(.3, .45), .02), mat(i % 4 ? '#e6d6b2' : '#d8c08a'), -.8 + (i % 4) * .52 + rr(-.05, .05), 1.95 - Math.floor(i / 4) * .45, .05, 0, 0, rr(-.15, .15));
      sign(g, -2.9, 2.4, EMB.scroll); lantern(g, .3, 2.6); for (let i = 0; i < 3; i++) add(g, cy(.3, .3, .55, 10), '#3a2a1a', -3.3 + i * .5, .28, 1.1); }
  else if (k === 'records') { add(g, bx(7, .5, 5.5), WALL2, 0, .25, -2.6); add(g, bx(6.4, .35, 4.8), WALL, 0, .65, -2.4); walls(g, 5.6, 4.4, 4.2, '#5a5650');
      for (let i = 0; i < 4; i++) { const x = -2.25 + i * 1.5; if (i === 1 || i === 2) continue; add(g, cy(.24, .28, 3.6, 12), '#6a665e', x, 2.6, .6); add(g, bx(.6, .2, .6), TRIM, x, .9, .6); add(g, bx(.6, .2, .6), TRIM, x, 4.4, .6); }
      for (const x of [-.75, .75]) add(g, cy(.24, .28, 3.6, 12), '#6a665e', x, 2.6, .6); add(g, bx(6.2, .45, 1.5), TRIM, 0, 4.7, .2);
      const s = new T.Shape(); s.moveTo(-3.1, 0); s.lineTo(0, 1.3); s.lineTo(3.1, 0); s.lineTo(-3.1, 0); add(g, new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }), '#5a5650', 0, 4.9, -.6);
      add(g, bx(1.6, 2.6, .1), '#020202', 0, 2.1, .05); add(g, bx(.5, .5, .04), G('#7affc0'), 0, 1.6, .08); EMB.skull(J(g, 0, 0, 5.4, .95), ''); roofPitch(g, 5.6, 1.5, 4.4, 4.2, ROOF2);
      for (let i = 0; i < 6; i++) { const x = -3.6 + (i % 3) * .7 + (i > 2 ? 6.6 : 0) - (i > 2 ? 1.4 : 0), z = 1.4 + (i % 2) * .7; add(g, bx(.42, .7, .1), '#5e5a54', x, .35, z, -.06, 0, rr(-.1, .1)); }
      for (let i = 0; i < 8; i++) { const x = rr(-2.8, 2.8), h = rr(.15, .35); add(g, cy(.04, .05, h, 6), mat('#d8cfb4'), x, .82 + h / 2, .9); add(J(g, 7, x, .82 + h, .9), co(.03, .1, 5), G('#ffb347'), 0, .05, 0); } }
  else if (k === 'vault') { walls(g, 7.2, 4.2, 5, '#3a3836'); add(g, bx(7.6, .5, 5.4), '#2e2c2a', 0, 4.2, -2.5); for (let i = 0; i < 9; i++) add(g, bx(.5, .5, .6), '#3a3836', -3.4 + i * .85, 4.7, -.2);
      add(g, cy(1.35, 1.35, .3, 28), '#2a2826', 0, 1.6, .1, Math.PI / 2); add(g, cy(1.15, 1.15, .36, 28), '#4a4440', 0, 1.6, .14, Math.PI / 2); for (let i = 0; i < 12; i++) add(g, sp(.07, 6, 5), mat(GOLD), Math.cos(i * .524) * .95, 1.6 + Math.sin(i * .524) * .95, .34);
      for (let i = 0; i < 4; i++) add(g, bx(.1, 1.6, .1), mat(GOLD), 0, 1.6, .36, 0, 0, i * .785); add(g, cy(.22, .22, .2, 12), mat(GOLD), 0, 1.6, .38, Math.PI / 2);
      for (const s of [-1, 1]) { add(g, bx(.22, .7, .12), G('#ffc84a'), s * 2.6, 2.8, .07); add(g, bx(.5, 1.0, .14), TRIM, s * 2.6, 2.8, .05); } sign(g, 2.0, 3.4, EMB.key); lantern(g, -2.0, 2.6); }
  else if (k === 'apoth') { walls(g, 6.4, 4.6, 4.6, '#4e4a3e'); for (let i = -2; i <= 2; i++) add(g, bx(.14, 4.6, .2), TIMBER, i * 1.5, 2.3, .05); add(g, bx(6.6, .16, .2), TIMBER, 0, 2.4, .06);
      roofPitch(g, 6.4, 2.6, 4.6, 5.0, '#2a2e26'); add(g, cy(.3, .36, 1.6, 8), WALL2, 2.0, 6.6, -2.4);   // crooked chimney
      const bw = J(g, 0, 1.5, 1.4, .4); add(bw, bx(2.0, 1.2, .8), TIMBER); add(bw, bx(1.8, 1.0, .82), lit ? G('#2a4a2a') : DARKWIN);
      if (lit) for (let i = 0; i < 9; i++) add(bw, sp(rr(.07, .12), 8, 6), G(['#7aff7a', '#ff6a8a', '#7ad8ff', '#ffd060'][i % 4]), -.7 + (i % 5) * .35, -.3 + Math.floor(i / 5) * .45, .35);
      doorAt(g, -1.3, 1.1, 2.2); windowAt(g, -1.5, 3.6, .7, .7, lit, 0); windowAt(g, 1.6, 3.6, .7, .7, lit, 0); sign(g, -2.9, 2.8, EMB.bottle);
      add(g, sp(.45, 12, 8, 0, 6.28, Math.PI / 2, Math.PI / 2), IRON, 2.4, .5, 1.4); add(g, cy(.4, .4, .05, 12), G('#7aff7a'), 2.4, .5, 1.4); for (let i = 0; i < 3; i++) add(g, cy(.02, .03, .5, 4), IRON, 2.4 + Math.sin(i * 2.1) * .35, .22, 1.4 + Math.cos(i * 2.1) * .35); }
  else if (k === 'count') { walls(g, 5.6, 6.0, 4.6, '#4a463e'); roofPitch(g, 5.6, 2.2, 6.0, 5.0); for (let r = 0; r < 2; r++) for (const s of [-1, 1]) windowAt(g, s * 1.4, 2.6 + r * 2.0, .7, 1.1, lit);
      doorAt(g, 0, 1.1, 2.2); add(g, bx(1.8, .14, .9), TRIM, 0, 2.7, .45); for (const s of [-1, 1]) add(g, cy(.06, .06, 1.2, 6), TRIM, s * .8, 2.1, .85);
      sign(g, 1.5, 3.1, EMB.scales, '#ffd060'); lantern(g, -1.4, 2.4); for (let i = 0; i < 5; i++) add(g, cy(.12, .12, .05, 10), G('#ffd060'), -2.2 + rr(-.2, .2), .55 + i * .05, .9 + rr(-.1, .1)); add(g, bx(.6, .5, .5), '#3a2616', -2.2, .25, .9); }
  else if (k === 'archive') { walls(g, 5.0, 7.4, 4.6, '#46424a'); add(g, cy(2.6, 2.6, .5, 8), TRIM, 0, 7.6, -2.3); add(g, co(2.8, 2.8, 8), ROOF, 0, 9.2, -2.3);
      for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { add(g, cy(.38, .38, .14, 14), TRIM, s * 1.3, 2.4 + r * 2.0, .06, Math.PI / 2); add(g, cy(.3, .3, .16, 14), lit ? G('#ffcf8a') : DARKWIN, s * 1.3, 2.4 + r * 2.0, .07, Math.PI / 2); if (!lit) add(g, bx(.9, .1, .2), '#3a2a1a', s * 1.3, 2.4 + r * 2.0, .15, 0, 0, .5); }
      doorAt(g, 0, 1.1, 2.3, lit); sign(g, 1.0, 3.0, EMB.book); if (lit) lantern(g, -1.0, 2.6); else { for (let i = 0; i < 2; i++) add(g, to(.18, .03, 6.2832, 8), IRON, -.1 + i * .2, 1.2, .3, 0, 1.57); add(g, bx(.3, .36, .14), IRON, .1, 1.0, .32); }
      for (let i = 0; i < 6; i++) add(g, bx(.5, .14, .36), mat(['#6a1c24', '#2a3a6a', '#3a5a2a'][i % 3]), 2.0 + rr(-.1, .1), .3 + i * .14, .7, 0, rr(-.3, .3)); }
  else if (k === 'merchant') { walls(g, 6.8, 3.2, 4.4, '#423c34'); roofPitch(g, 6.8, 1.6, 3.2, 4.8); doorAt(g, 2.4, 1.0, 2.0, lit);
      const aw = J(g, 0, -.6, 2.9, .2); for (let i = 0; i < 8; i++) add(aw, bx(.6, .06, 2.0), mat(i % 2 ? '#7a1c16' : '#d8c8a0'), -2.1 + i * .6, 0, .9, -.35); for (const s of [-1, 1]) add(g, cy(.06, .06, 2.4, 6), TIMBER, -.6 + s * 2.4, 1.2, 1.9);
      add(g, bx(4.2, .9, 1.1), TIMBER, -.6, .45, 1.2); if (lit) for (let i = 0; i < 7; i++) add(g, i % 2 ? sp(.14, 8, 6) : bx(.26, .2, .22), mat(['#8a6a3a', '#5a6a7a', '#7a3a2a', GOLD][i % 4]), -2.3 + i * .55, 1.0, 1.2);
      for (let i = 0; i < 3; i++) add(g, cy(.32, .28, .8, 10), '#4a3420', 2.8 - i * .1 + (i === 2 ? .7 : 0), .4, 1.3 + (i === 2 ? .5 : 0)); add(g, bx(.8, .7, .7), '#5a4028', -3.4, .35, 1.6, 0, .3); sign(g, 1.4, 2.6, EMB.sack); if (lit) lantern(g, .9, 2.5, 1.9);
      if (!lit) { add(g, bx(4.4, 2.2, .1), '#2e2418', -.6, 1.3, 2.0); for (let i = 0; i < 3; i++) add(g, bx(4.6, .16, .14), '#3a2a1a', -.6, .6 + i * .7, 2.08, 0, 0, i % 2 ? .06 : -.05); } }
  else if (k === 'gate') { for (const s of [-1, 1]) { add(g, bx(2.4, 7.4, 4.6), '#46423c', s * 3.0, 3.7, -2.3); add(g, bx(2.6, .5, 4.8), TRIM, s * 3.0, 7.4, -2.3); for (let i = 0; i < 3; i++) add(g, bx(.6, .6, .6), '#46423c', s * 3.0 - .8 + i * .8, 7.9, -.2); windowAt(g, s * 3.0, 5.4, .45, .9, lit); }
      add(g, bx(3.6, 2.2, 4.6), '#46423c', 0, 6.3, -2.3); add(g, cy(1.8, 1.8, 4.6, 16, 1, false, 0, Math.PI), '#46423c', 0, 5.2, -2.3, Math.PI / 2, 0, Math.PI / 2);
      add(g, bx(3.6, 5.2, .1), '#060608', 0, 2.6, -3.0); for (let i = 0; i < 7; i++) add(g, bx(.08, 1.4, .08), IRON, -1.5 + i * .5, 4.6, .1); add(g, bx(3.4, .08, .08), IRON, 0, 4.0, .1);   // the portcullis, raised
      const T2 = J(g, 0, 0, 0, -1.6); add(T2, cy(1.0, 1.1, .9, 16), TIMBER, 0, .45, 0); add(T2, cy(.95, .95, .05, 20), mat('#c8b48a'), 0, .92, 0); for (let i = 0; i < 6; i++) add(T2, bx(rr(.2, .4), .02, rr(.15, .3)), G(['#7affd8', '#ff8a3c', '#8ae8ff'][i % 3]), rr(-.6, .6), .95, rr(-.6, .6));
      add(g, sp(.6, 12, 10), G('#3a8a9a'), 0, 2.4, -2.9, 0, 0, 0, 2.2, 3.2, .1); sign(g, 2.0, 3.6, EMB.compass); lantern(g, -2.0, 2.8); lantern(g, 2.0, 2.8, .5); }
  return g; }
// the guild's people: a clerk in a robe and hat, carrying what their trade needs. Moves with the person rig (head, arms).
export function guildfolk(k) { const g = new T.Group(); seed = k.length * 13;
  const O = { rewind: ['#2a3a3a', 'hood', 'staff', '#7affd8'], board: ['#3a2a1e', 'cap', 'ledger'], records: ['#1e1e24', 'hood', 'candle'], vault: null, apoth: ['#2e3a2a', 'hat', 'bottle'], count: ['#3a1e1e', 'tall', 'coins'],
    archive: ['#2a2a3a', 'hood', 'book'], merchant: ['#4a3a1e', 'cap', 'pack'], hire: ['#2e2224', 'tall', 'ledger'], gate: ['#2a2e3a', 'helm', 'spear'] }[k];
  if (!O) { const s = skeleton({ v: 0, weapon: 'great', shield: 0, armor: '#3a3632', helm: RUST, eye: '#ffc84a' }); g.add(s); return g; }   // the vault is kept by the dead
  const [robe, hat, tool, gl] = O, r2 = shade(robe, .7), skin = ['#c8946a', '#e6b48c', '#8a5a3a', '#a8b8bc'][k.length % 4];
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .1, .84, 0, .4, .4, .065, robe, LEATHER); add(f, sp(.065, 8, 6), LEATHER, 0, -.4, .05, 0, 0, 0, 1, .7, 1.6); }
  add(g, lt([[.42, .04], [.36, .3], [.28, .7], [.24, 1.0], [.27, 1.24], [.18, 1.42]], 18), robe); add(g, to(.25, .03), LEATHER, 0, .96, 0, Math.PI / 2);
  const h = J(g, 5, 0, 1.6, 0); add(h, sp(.15, 14, 12), skin, 0, 0, 0, 0, 0, 0, .92, 1.05, 1); for (const s of [-1, 1]) add(h, sp(.022, 6, 6), '#1a1210', s * .055, .02, .135); add(h, bx(.08, .02, .02), shade(skin, .6), 0, -.07, .14);
  if (hat === 'hood') { add(h, new T.SphereGeometry(.19, 16, 12, .8, 6.283 - 1.6), r2, 0, .01, -.01, 0, Math.PI / 2, 0, 1.05, 1.15, 1.15); }
  else if (hat === 'cap') add(h, cy(.15, .17, .1, 12), r2, 0, .14, 0, -.15);
  else if (hat === 'hat') { add(h, cy(.3, .3, .03, 16), r2, 0, .1, 0); add(h, co(.15, .4, 10), r2, 0, .3, -.03, -.25); }
  else if (hat === 'tall') { add(h, cy(.14, .15, .3, 12), '#141210', 0, .25, 0); add(h, cy(.24, .24, .02, 14), '#141210', 0, .1, 0); }
  else if (hat === 'helm') { add(h, new T.SphereGeometry(.17, 12, 8, 0, 6.283, 0, 1.6), mat('#5a5e66'), 0, .02, 0); add(h, bx(.03, .14, .03), mat('#5a5e66'), 0, -.03, .16); }
  for (const s of [-1, 1]) { const el = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .26, 1.32, 0, .3, .3, .06, robe, r2, s > 0 ? -1.0 : -.6, s * .12); add(el, sp(.045, 6, 6), skin, 0, -.32, 0);
    if (s > 0) { const w = J(el, 0, 0, -.32, 0, 1.2);
      if (tool === 'staff') { add(w, cy(.02, .025, 1.8, 6), TIMBER, 0, .3, 0); add(w, sp(.06, 8, 6), G(gl), 0, 1.22, 0); }
      else if (tool === 'spear') { add(w, cy(.02, .02, 2.0, 6), TIMBER, 0, .4, 0); add(w, co(.05, .25, 4), mat('#8a8e96'), 0, 1.5, 0); }
      else if (tool === 'ledger') add(w, bx(.22, .28, .06), '#4a1418', 0, .05, .08);
      else if (tool === 'candle') { add(w, cy(.03, .03, .16, 6), mat('#d8cfb4'), 0, .08, .05); add(J(w, 7, 0, .17, .05), co(.025, .08, 5), G('#ffb347'), 0, .04, 0); }
      else if (tool === 'bottle') add(w, sp(.07, 8, 6), G('#7aff7a'), 0, .05, .06);
      else if (tool === 'coins') for (let i = 0; i < 4; i++) add(w, cy(.06, .06, .02, 10), G('#ffd060'), 0, i * .025, .06);
      else if (tool === 'book') add(w, bx(.2, .26, .07), '#2a3a6a', 0, .05, .08);
      else if (tool === 'pack') add(g, sp(.22, 10, 8), '#5a4028', 0, 1.15, -.28, 0, 0, 0, 1, 1.2, .8); } }
  return g; }
// a far skyline behind the street: the guild's great tower and the roofs of the town, black against the sky, with a few lit windows
export function skyline() { const g = new T.Group(); seed = 99;
  for (let i = 0; i < 26; i++) { const x = -30 + i * 6.2 + rr(-1, 1), h = rr(5, 12), w = rr(3, 6); add(g, bx(w, h, 3), '#0c0d12', x, h / 2, 0); const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, rr(1.5, 3.5)); s.lineTo(w / 2, 0); add(g, new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }), '#0a0b10', x, h, -1.5);
    for (let k = 0; k < 3; k++) if (rr() < .5) add(g, bx(.4, .6, .05), G(rr() < .7 ? '#d88a3a' : '#5ab8a8'), x + rr(-w / 3, w / 3), rr(1.5, h - 1), 1.52); }
  const t = J(g, 0, 38, 0, -6); add(t, cy(3.2, 4.2, 26, 10), '#0e0f15', 0, 13, 0); add(t, co(4.2, 9, 10), '#0a0b10', 0, 30.5, 0); for (let k = 0; k < 9; k++) add(t, bx(.6, 1.0, .05), G('#d88a3a'), rr(-1.8, 1.8), rr(4, 24), 3.4);
  add(t, sp(.5, 10, 8), G('#7affd8'), 0, 35.5, 0); return g; }

// ======================================================================================================
// VHALKENN, the storm mountains (Build 4.4). Its own creatures and its own land, built from scratch.
const GRAN = '#5a5e66', GRAN2 = '#3a3e46', SNOW = '#dfe6ee', BOLT = '#bfe0ff', BRONZE = '#8a6a3a', WOOL = '#b8b4a8', FLAGS = ['#8a2a2a', '#c8a03a', '#2a4a7a', '#d8d8d0'];
// a mountain ram: a barrel of wool on thin legs, with horns that curl right round
function ram(o = {}) { const g = new T.Group(), c = o.wool || WOOL, c2 = shade(c, .6), hide = o.hide || '#2e2a28';
  add(g, sp(.34, 14, 10), c, 0, .72, -.05, 0, 0, 0, 1, .95, 1.5);
  for (let i = 0; i < 11; i++) add(g, sp(rr(.12, .19), 8, 6), i % 2 ? c : c2, rr(-.24, .24), rr(.62, .98), rr(-.5, .4));
  [[21, -.18, .3], [22, .18, .3], [23, -.18, -.4], [24, .18, -.4]].forEach(([p, x, z]) => { const l = J(g, p, x, .55, z); add(l, cy(.05, .035, .5, 6), hide, 0, -.25, 0); add(l, bx(.07, .06, .09), '#15120f', 0, -.52, .01); });
  const n = J(g, 27, 0, .88, .42, .5); add(n, cy(.12, .16, .3, 8), c, 0, .12, 0); const h = J(n, 0, 0, .3, .05, .6);
  add(h, bx(.17, .2, .34), hide, 0, 0, .1); add(h, bx(.13, .12, .14), shade(hide, 1.4), 0, -.04, .3);
  for (const s of [-1, 1]) { add(h, sp(.025, 6, 6), G(o.eye || '#ffe08a'), s * .09, .04, .2); add(h, to(.17, .05, 4.6, 14), o.horn || '#6a5a44', s * .15, 0, -.02, 0, s * 1.35, .5); add(h, bx(.1, .02, .05), hide, s * .13, .02, .0, 0, 0, s * .3);
    if (o.spark) add(h, oc(.06), G(BOLT), s * .3, .12, -.05); }
  add(J(g, 25, 0, .8, -.55), sp(.07, 6, 5), c2);
  if (o.spark) for (let i = 0; i < 6; i++) add(g, bx(.02, rr(.15, .3), .02), G(BOLT), rr(-.25, .25), 1.05, rr(-.4, .3), rr(-.5, .5), 0, rr(-.5, .5));
  return g; }
// a harpy of the high wind: a lean body hung under two great ragged wings
function harpy(o = {}) { const g = new T.Group(), f = o.feather || '#4a5560', f2 = shade(f, .6), skin = o.skin || '#9aa0a8', y = 1.25;
  add(g, sp(.17, 12, 10), skin, 0, y, 0, .25, 0, 0, 1, 1.5, .8); add(g, co(.2, .5, 8), f, 0, y - .4, -.05, Math.PI);
  for (let i = 0; i < 5; i++) add(J(g, 25, 0, y - .3, -.15), bx(.06, .02, rr(.4, .6)), i % 2 ? f : f2, (i - 2) * .07, 0, -.25, .4, (i - 2) * .15);
  const h = J(g, 5, 0, y + .36, .06); add(h, sp(.12, 12, 10), skin); add(h, co(.035, .14, 4), '#d8b04a', 0, -.02, .15, Math.PI / 2);
  for (const s of [-1, 1]) add(h, sp(.022, 6, 6), G(o.eye || '#ffe08a'), s * .05, .03, .1);
  for (let i = 0; i < 8; i++) add(h, co(.03, rr(.2, .38), 4), i % 2 ? f : f2, rr(-.1, .1), .08, -.08, -1.9 + rr(-.4, .4), 0, rr(-.6, .6));
  for (const s of [-1, 1]) { const w = J(g, s > 0 ? 28 : 29, s * .14, y + .18, -.02), shp = new T.Shape(); shp.moveTo(0, 0); shp.quadraticCurveTo(.5 * s, .45, 1.3 * s, .2);
    for (let i = 0; i < 5; i++) shp.lineTo((1.1 - i * .21) * s, -.12 - (i % 2 ? .02 : .22)); shp.lineTo(0, -.18); const wg = new T.ShapeGeometry(shp, 6);
    add(w, wg, f, 0, 0, 0, -Math.PI / 2); add(w, wg, f2, 0, -.012, .1, -Math.PI / 2, 0, 0, .7, .75, 1); add(w, cy(.022, .012, 1.2, 5), skin, s * .6, .012, -.3, 0, -s * .2, Math.PI / 2);
    const l = J(g, s > 0 ? 2 : 1, s * .08, y - .5, 0); add(l, cy(.03, .02, .4, 5), '#d8b04a', 0, -.2, 0); for (let i = -1; i <= 1; i++) add(l, co(.014, .12, 4), '#1a1612', i * .03, -.43, .04, 2.2, 0, i * .4); }
  if (o.storm) for (let i = 0; i < 6; i++) add(g, bx(.02, rr(.15, .3), .02), G(BOLT), rr(-.9, .9), y + .2, rr(-.3, 0), rr(-.6, .6), 0, rr(-1.2, 1.2));
  return g; }
// a thunderling: a knot of lightning that has pulled a cage of stones around itself
function thunderling(o = {}) { const g = new T.Group(), y = 1.0, rock = o.rock || GRAN2, gl = o.glow || BOLT;
  add(g, ico(.2, 1), G(gl), 0, y, 0); add(g, ico(.11, 0), G('#ffffff'), 0, y, 0);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = .36 + (i % 3) * .06, q = J(g, i % 2 ? 60 : 61, Math.sin(a) * r, y + Math.sin(i * 2.1) * .3, Math.cos(a) * r); add(q, oc(rr(.09, .16)), i % 3 ? rock : GRAN, 0, 0, 0, rr(0, 3), rr(0, 3), 0, 1, rr(1.2, 2), 1); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .6; let x = 0, yy = y - .15, z = 0; for (let k = 0; k < 4; k++) { const nx = x + Math.sin(a) * .12 + rr(-.08, .08), nz = z + Math.cos(a) * .12 + rr(-.08, .08); add(g, bx(.025, .27, .025), G(gl), (x + nx) / 2, yy - .11, (z + nz) / 2, rr(-.5, .5), 0, rr(-.5, .5)); x = nx; z = nz; yy -= .22; } }
  for (const s of [-1, 1]) add(g, sp(.035, 6, 6), '#0a0c12', s * .07, y + .03, .19);
  return g; }
// a cairn that got up: stacked boulders with a light between them, strung with the prayer flags of whoever built it
function cairn(o = {}) { const g = new T.Group(), c = o.c || GRAN, c2 = shade(c, .7), gl = o.glow || BOLT;
  const st = (p, r, x, y, z, sy = .7, col) => add(p, ico(r, 1), col || (rr() < .5 ? c : c2), x, y, z, rr(0, 3), rr(0, 3), rr(0, 3), 1, sy, 1);
  for (const s of [-1, 1]) { const l = J(g, s > 0 ? 2 : 1, s * .32, .75, 0); st(l, .26, 0, -.2, 0); st(l, .3, 0, -.55, .03, .6); }
  st(g, .5, 0, 1.0, 0, .6); add(g, sp(.2, 10, 8), G(gl), 0, 1.3, .1, 0, 0, 0, 1.7, .3, 1.3); st(g, .62, 0, 1.6, 0, .75); st(g, .45, 0, 2.1, -.05, .6);
  const h = J(g, 5, 0, 2.5, .1); st(h, .26, 0, 0, 0, .8, c2); for (const s of [-1, 1]) add(h, sp(.04, 6, 6), G(gl), s * .09, .02, .2);
  for (const s of [-1, 1]) { const a = J(g, s > 0 ? 4 : 3, s * .78, 1.9, 0, 0, 0, s * .15); st(a, .26, 0, -.1, 0); st(a, .22, 0, -.5, 0, .9); const e = J(a, s > 0 ? 14 : 13, 0, -.75, 0); st(e, .24, 0, -.2, 0, .9); st(e, .3, 0, -.6, 0, .8, c2); }
  if (o.ice) for (let i = 0; i < 12; i++) add(g, oc(rr(.1, .22)), i % 2 ? '#bfe6f4' : '#8fc8e0', rr(-.6, .6), rr(1.3, 2.6), rr(-.4, .3), rr(-.4, .4), rr(0, 3), rr(-.4, .4), 1, rr(1.5, 3), 1);
  else for (let i = 0; i < 7; i++) add(J(g, 15, -.6 + i * .2, 2.28 - Math.sin(i / 6 * 3.14) * .2, .5), bx(.12, .16, .01), FLAGS[i % 4], 0, -.08, 0);
  add(g, sp(.4, 10, 6), SNOW, 0, 2.32, -.08, 0, 0, 0, 1, .3, 1); add(h, sp(.2, 8, 6), SNOW, 0, .16, -.02, 0, 0, 0, 1, .4, 1);
  return g; }
// a wind-chanter: a masked singer in a storm-blown robe, a horn in one hand and a bell in the other
function chanter(o = {}) { const g = new T.Group(), c = o.robe || '#2a3040', c2 = shade(c, .65), gl = o.glow || BOLT;
  add(g, lt([[.34, 0], [.26, .5], [.17, 1.1], [.2, 1.45], [.1, 1.55]], 16), c);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(J(g, 15, Math.sin(a) * .3, .3, Math.cos(a) * .3), bx(.14, .5, .02), i % 2 ? c : c2, 0, -.12, 0, 0, a, 0); }
  add(g, co(.42, .22, 14), o.collar || BRONZE, 0, 1.42, 0, Math.PI);
  const h = J(g, 5, 0, 1.68, 0); add(h, sp(.15, 12, 10), c2, 0, 0, -.02, 0, 0, 0, 1, 1.2, 1); add(h, cy(.13, .15, .24, 12, 1, false, -1.2, 2.4), '#c8c0b0', 0, -.01, .02);
  add(h, sp(.045, 8, 6), G(gl), 0, -.06, .15, 0, 0, 0, 1, 1.4, .5); for (const s of [-1, 1]) add(h, bx(.05, .014, .01), '#0a0a0c', s * .055, .045, .16);
  add(h, co(.13, .55, 6), c2, 0, .32, -.06, -.25);
  const a1 = limb(g, 4, 14, .24, 1.4, 0, .3, .3, .045, c, c2, -1.7, .25); add(a1, cy(.02, .13, .55, 10, 1, true), BRONZE, 0, -.42, .22, 1.2);
  const a2 = limb(g, 3, 13, -.24, 1.4, 0, .3, .3, .045, c, c2, -.9, -.25); add(a2, cy(.03, .1, .16, 10), BRONZE, 0, -.42, .05); add(a2, sp(.03, 6, 6), G(gl), 0, -.52, .05);
  if (o.bell) { const b = J(g, 15, 0, 2.5, -.25); add(g, cy(.03, .03, 2.6, 6), IRON, 0, 1.3, -.28); add(g, bx(.5, .05, .05), IRON, 0, 2.55, -.1); add(b, cy(.1, .26, .4, 12), BRONZE, 0, -.25, .3); add(b, sp(.05, 6, 6), G(gl), 0, -.48, .3); }
  return g; }
// The Wind-Choir: three singers back to back under a floating ring of bronze pipes, with the eye of the storm between them
function choir() { const g = new T.Group();
  add(g, sp(.34, 14, 12), G('#eaf6ff'), 0, 2.15, 0); add(g, to(.6, .03), G(BOLT), 0, 2.15, 0, Math.PI / 2); add(g, to(.8, .02), G('#7ab8f0'), 0, 2.15, 0, Math.PI / 2 + .3, .4);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 1.3, hg = .5 + (i % 4) * .25, q = J(g, i % 2 ? 60 : 61, Math.sin(a) * r, 2.75, Math.cos(a) * r); add(q, cy(.07, .1, hg, 8, 1, true), BRONZE, 0, -hg / 2, 0); add(q, to(.1, .015, 6.283, 10), '#c8a05a', 0, -hg, 0, Math.PI / 2); }
  add(g, to(1.3, .045, 6.283, 36), IRON, 0, 2.78, 0, Math.PI / 2);
  for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283, s = J(g, 0, Math.sin(a) * .5, .35, Math.cos(a) * .5, 0, a, 0); s.add(chanter({ robe: ['#2a3040', '#3a2a40', '#22383a'][k], collar: k ? BRONZE : '#c8a05a' })); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; add(J(g, 15, Math.sin(a) * .85, .6, Math.cos(a) * .85), co(.15, .9, 4), i % 2 ? '#1e222c' : '#2c323e', 0, -.35, 0, Math.PI, a, 0, 1, 1, .4); }
  return g; }
Object.assign(FOE_MODELS, {
  'Stormhorn Ram': v => ram({ wool: v % 2 ? '#a8a498' : WOOL }), 'Old Thunder-Ram': v => ram({ wool: '#6a6e78', hide: '#1e1c20', horn: '#c8a05a', spark: 1, eye: BOLT }),
  'Gale Harpy': v => harpy({ feather: v % 2 ? '#4a5560' : '#5a5048' }), 'Stormcrow': v => flyer({ c: '#14141a', wing: '#1e1e26', wing2: '#2a2a36', eye: BOLT, span: 1.15 }),
  'Thunderling': v => thunderling({}), 'Cairn Giant': v => cairn({}), 'The Rime Giant': v => cairn({ c: '#6a7a88', ice: 1, glow: '#8fe8ff' }),
  'Wind-Chanter': v => chanter({ robe: v % 2 ? '#2a3040' : '#30283a' }), 'The Bellringer': v => chanter({ robe: '#3a1e22', collar: '#c8a05a', bell: 1 }),
  'Rime-Bound': v => { const g = corpse({ flesh: '#7a8e9a', cloth: '#2a2e36', eye: BOLT, hair: '#d8e0e8' }); seed = 77 + v; for (let i = 0; i < 7; i++) add(g, oc(rr(.05, .11)), i % 2 ? '#bfe6f4' : '#8fc8e0', rr(-.3, .3), rr(.9, 1.7), rr(-.15, .15), rr(-.4, .4), 0, rr(-.4, .4), 1, rr(1.5, 2.6), 1); return g; },
  'The Wind-Choir': v => choir(),
});
function stormScenery(g, kind, n) {
  if (kind.startsWith('tree')) { if (n % 4 === 3) { const h = 2.6; add(g, cy(.12, .3, h, 7), '#16120f', 0, h / 2, 0, 0, 0, .08); for (const s of [-1, 1]) add(g, co(.1, .9, 4), '#16120f', s * .12, h + .3, 0, 0, 0, -s * .35); add(g, bx(.03, 1.4, .03), G(BOLT), .02, h - .5, .13, 0, 0, .1); add(g, sp(.5, 8, 5), SNOW, 0, .05, 0, 0, 0, 0, 1, .25, 1); return true; }
      const h = 3.2 + (n % 3) * .8, t = J(g, 0, 0, 0, 0, 0, 0, -.14); add(t, cy(.07, .2, h, 7), '#1c1713', 0, h / 2, 0);
      for (let i = 0; i < 6; i++) { const y = h * .3 + i * h * .13, r = .95 - i * .13; add(t, co(r, .8, 7), i % 2 ? '#1e2e2a' : '#263a34', .28 - i * .03, y, 0, 0, 0, -.22, 1, 1, .8); add(t, co(r * .75, .25, 7), SNOW, .3 - i * .03, y + .22, 0, 0, 0, -.22, 1, 1, .8); }
      return true; }
  if (kind.startsWith('rock')) { for (let i = 0; i < 3 + n; i++) { const r = rr(.3, .7) * (i ? .65 : 1), hh = rr(1.6, 3.2) * (i ? .6 : 1), x = i ? rr(-.9, .9) : 0, z = i ? rr(-.9, .9) : 0, ry = rr(0, 3); add(g, cy(r * .35, r, hh, 5), i % 2 ? GRAN : GRAN2, x, hh / 2 - .1, z, rr(-.12, .12), ry, rr(-.12, .12)); add(g, co(r * .42, r * .7, 5), SNOW, x, hh + r * .2 - .1, z, 0, ry, 0); } return true; }
  if (kind.startsWith('grave')) { for (let i = 0; i < 5; i++) add(g, ico(.34 - i * .055, 0), i % 2 ? GRAN : GRAN2, rr(-.04, .04), .14 + i * .24, rr(-.04, .04), rr(0, 3), rr(0, 3), 0, 1, .6, 1);
    if (n !== 1) { add(g, cy(.02, .025, 2.0, 5), '#2a1c12', .3, 1.0, 0, 0, 0, -.1); for (let i = 0; i < 4; i++) add(g, bx(.2, .14, .01), FLAGS[(i + n) % 4], .52 - i * .0, 1.85 - i * .2, 0, 0, 0, .1); } add(g, sp(.5, 8, 5), SNOW, 0, 0, .1, 0, 0, 0, 1, .2, 1); return true; }
  if (kind === 'mound') { for (let i = 0; i < 7; i++) { const a = i * .9, r = i ? rr(.8, 1.9) : 0; add(g, ico(i ? rr(.9, 1.5) : 2.1, 1), i % 2 ? GRAN : GRAN2, Math.sin(a) * r, i ? .4 : .9, Math.cos(a) * r, rr(0, 3), rr(0, 3), 0, 1, i ? .7 : .85, 1); } add(g, sp(1.5, 12, 6), SNOW, 0, 2.3, -.1, 0, 0, 0, 1, .3, 1);
    add(g, bx(.9, 1.3, .2), '#020203', 0, .65, 2.0); for (const s of [-1, 1]) add(g, bx(.25, 1.5, .4), GRAN2, s * .6, .75, 2.05, 0, 0, s * .06); add(g, bx(1.6, .28, .45), GRAN, 0, 1.6, 2.05); return true; }
  if (kind === 'stonecircle') { for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = i / 9 * 6.283, h = rr(3.2, 4.6), x = Math.sin(a) * 4.6, z = Math.cos(a) * 4.6; add(g, cy(.04, .07, h, 6), IRON, x, h / 2, z, rr(-.06, .06), 0, rr(-.06, .06)); add(g, co(.1, .4, 6), BRONZE, x, h + .1, z); add(g, ico(.3, 0), GRAN2, x, .12, z, 0, rr(0, 3), 0, 1, .6, 1); if (i % 3 === 0) add(g, sp(.09, 8, 6), G(BOLT), x, h + .34, z); }
    add(g, cy(1.6, 1.6, .03, 20), '#0e0e12', 0, .03, 0); for (let i = 0; i < 6; i++) add(g, bx(.04, .02, rr(.8, 1.5)), G('#5a8ac8'), 0, .05, 0, 0, i * 1.05, 0); return true; }
  if (kind === 'spawner') { add(g, cy(.45, .7, 1.1, 6), GRAN2, 0, .55, 0); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 * 2, r = .5 + (i % 3) * .08; add(g, cy(.025, .03, rr(.5, .9), 4), i % 2 ? '#2a1c12' : '#3a2a1c', Math.sin(a) * r, 1.15 + (i % 4) * .05, Math.cos(a) * r, Math.PI / 2 + rr(-.3, .3), a + 1.2, 0); }
    for (let i = 0; i < 3; i++) add(g, sp(.16, 10, 8), i ? '#c8ccd4' : G(BOLT), Math.sin(i * 2.1) * .2, 1.3, Math.cos(i * 2.1) * .2, 0, 0, 0, 1, 1.3, 1); for (let i = 0; i < 5; i++) add(g, bx(.03, .25, .1), '#14141a', rr(-.5, .5), 1.4, rr(-.5, .5), rr(-.8, .8), rr(0, 3), 1.2); return true; }
  if (kind === 'shroom') { for (let i = 0; i < 5; i++) add(g, oc(rr(.06, .13)), i % 2 ? '#bfe6f4' : '#8fc8e0', rr(-.4, .4), .12, rr(-.4, .4), rr(-.3, .3), rr(0, 3), rr(-.3, .3), 1, rr(1.5, 3), 1); return true; }
  return false; }

// ---- the people in the street (Build 4.5): other wizards the guild owns, and the people who work for it
function commoner(o) { const g = new T.Group(), c = o.c, skin = o.skin || '#c8946a', hc = o.hatC || '#3a2a1e';
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .1, .84, 0, .4, .4, .07, o.legs || '#2a2622', LEATHER); add(f, sp(.07, 8, 6), LEATHER, 0, -.4, .05, 0, 0, 0, 1, .7, 1.6); }
  add(g, cy(.2, .25, .64, 12), c, 0, 1.14, 0); add(g, cy(.255, .255, .06, 12), LEATHER, 0, .9, 0); add(g, sp(.21, 12, 8), c, 0, 1.44, 0, 0, 0, 0, 1, .5, .9); if (o.apron) add(g, bx(.3, .5, .02), o.apron, 0, 1.0, .24);
  for (const s of [-1, 1]) { const e = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .27, 1.42, 0, .3, .28, .055, c, skin, o.carry ? -1.3 : -.15, s * .12); add(e, sp(.055, 8, 6), skin, 0, -.3, 0); }
  const h = J(g, 5, 0, 1.68, 0); add(h, sp(.13, 14, 12), skin, 0, 0, 0, 0, 0, 0, 1, 1.1, 1); add(h, sp(.03, 6, 6), shade(skin, .85), 0, -.02, .13); for (const s of [-1, 1]) add(h, sp(.016, 6, 6), '#0a0a0c', s * .045, .02, .115);
  if (o.beard) add(h, co(.08, .2, 7), o.beard, 0, -.14, .06, Math.PI + .2, 0, 0, 1, 1, .7);
  if (o.hat === 'wide') { add(h, cy(.27, .27, .02, 14), hc, 0, .09, 0); add(h, co(.13, .2, 10), hc, 0, .2, 0); } else if (o.hat === 'hood') { add(h, new T.SphereGeometry(.17, 14, 10, .7, 6.283 - 1.4), hc, 0, 0, -.02, 0, Math.PI / 2, 0, 1.05, 1.15, 1.15); }
  else { add(h, new T.SphereGeometry(.14, 12, 8, 0, 6.283, 0, 1.5), hc, 0, .03, 0); add(h, cy(.15, .15, .02, 12), hc, 0, .05, .07); }
  if (o.crate) { add(g, bx(.44, .38, .3), '#4a3420', 0, 1.32, -.32); for (const x of [-.16, .16]) add(g, bx(.04, .4, .32), '#2a1c12', x, 1.32, -.32); add(g, bx(.3, .2, .24), '#5a4028', .04, 1.6, -.3, 0, .2); }
  if (o.pole) { add(g, cy(.015, .015, 2.5, 5), IRON, .36, 1.6, .16, .12); add(g, sp(.05, 8, 6), G('#ffc070'), .36, 2.85, .31); }
  if (o.sack) add(g, sp(.2, 10, 8), '#6a5a40', -.3, 1.5, -.12, 0, 0, 0, 1, 1.3, 1);
  if (o.broom) { add(g, cy(.014, .014, 1.5, 5), '#4a3420', .3, 1.0, .25, .5); add(g, co(.1, .3, 6), '#8a7a4a', .3, .22, .62, Math.PI + .5); }
  return g; }
export const TOWNSFOLK = 8;
export function townsfolk(i) { seed = 40 + i;
  return [() => wizard('#8a1c2a', '#4a0e16', '#ffb347', '#c8946a'), () => wizard('#2f6a3a', '#1c4024', '#b8ff9a', '#8a5a3a', { v2: 1, hood: 0, face: 2, hair: 2, staff: 1 }), () => wizard('#b8b0a0', '#7a7266', '#8ad0ff', '#e6b48c', { v2: 1, hood: 0, face: 4, hairStyle: 3, staff: 2, race: 'grael' }),
    () => commoner({ c: '#4a3a2a', crate: 1, carry: 1, hat: 'cap' }), () => commoner({ c: '#2a2e3a', pole: 1, hat: 'wide', hatC: '#1e1e24', skin: '#e6b48c', beard: '#8a8478' }),
    () => { const g = new T.Group(); g.add(skeleton({ v: 1, weapon: 'sword', shield: 0, armor: '#3a3632', helm: RUST, eye: '#ffc84a' })); return g; },
    () => commoner({ c: '#5a2a2a', sack: 1, hat: 'hood', hatC: '#3a1a1a', skin: '#a8b8bc' }), () => commoner({ c: '#3a3a2a', broom: 1, apron: '#8a8068', hat: 'cap', hatC: '#5a4a30', skin: '#8a5a3a' })][i % 8](); }

// ======================================================================================================
// TESKAROTH, the ruins of the first runewrights (Build 4.6). What they made is still at work.
const SAND = '#a89878', SAND2 = '#7a6e58', RUNE = '#b48cff', RGOLD = '#ffd27a', INK = '#0c0a14', PARCH = '#d8cca8', BRZ = '#8a6a3a';
// loose pages that fly as a flock: a spine of nothing, and paper for wings
function pages(o = {}) { const g = new T.Group(), y = .95;
  for (let k = 0; k < 3; k++) { const z = (k - 1) * .22, yy = y + (k % 2) * .12; for (const s of [-1, 1]) { const w = J(g, s > 0 ? 8 : 9, 0, yy, z); add(w, bx(.3, .008, .2), k === 1 ? PARCH : shade(PARCH, .85), s * .16, 0, 0, 0, 0, s * .15); for (let i = 0; i < 3; i++) add(w, bx(.2, .01, .012), '#3a3026', s * .16, .006, -.06 + i * .05, 0, 0, s * .15); } }
  add(g, oc(.045), G(o.glow || RUNE), 0, y + .04, 0); return g; }
// a rune-scribe: a robe that kept writing after the scribe was gone. A quill, a slate, and nobody in the hood
function scribe(o = {}) { const g = new T.Group(), c = o.robe || '#5a4a6a', c2 = shade(c, .6), gl = o.glow || RUNE;
  add(g, lt([[.08, .3], [.3, .42], [.24, .9], [.2, 1.3], [.26, 1.45], [.12, 1.56]], 16), c); add(g, lt([[.1, .32], [.27, .43]], 16), c2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; add(J(g, 15, Math.sin(a) * .24, .45, Math.cos(a) * .24), co(.07, .45, 4), i % 2 ? c : c2, 0, -.22, 0, Math.PI, a, 0, 1, 1, .35); }
  add(g, bx(.1, 1.0, .02), RGOLD, 0, .95, .245, -.07); for (let i = 0; i < 5; i++) add(g, bx(.06, .02, .01), G(gl), 0, .6 + i * .16, .27 - i * .012);
  const h = J(g, 5, 0, 1.66, 0); add(h, new T.SphereGeometry(.2, 18, 14, .7, 6.283 - 1.4), c2, 0, 0, -.02, 0, Math.PI / 2, 0, 1.05, 1.2, 1.2); add(h, sp(.15, 12, 10), '#020203', 0, 0, 0); add(h, oc(.05), G(gl), 0, 0, .1, 0, 0, 0, 1, 1.5, 1);
  const q = J(g, 4, .34, 1.35, .1); add(q, cy(.008, .012, .5, 4), PARCH, 0, 0, 0, .5, 0, -.3); add(q, bx(.08, .3, .005), '#e8e0c8', .04, .16, -.08, .5, 0, -.3); add(q, sp(.02, 6, 6), G(gl), -.07, -.22, .12);
  const sl = J(g, 61, -.36, 1.2, .2, -.4, .3); add(sl, bx(.3, .4, .03), o.slate || '#3a3640'); for (let i = 0; i < 4; i++) add(sl, bx(.2 - (i % 2) * .06, .025, .01), G(gl), 0, .12 - i * .08, .02);
  if (o.crown) { add(h, to(.19, .02, 6.283, 14), RGOLD, 0, .2, 0, Math.PI / 2); for (let i = 0; i < 5; i++) add(h, co(.03, .14, 4), RGOLD, Math.sin(i * 1.26) * .19, .27, Math.cos(i * 1.26) * .19); }
  return g; }
// a bronze sentinel: an empty suit of plate round a rune that has not been told to stop
function sentinel(o = {}) { const g = new T.Group(), c = o.c || BRZ, c2 = shade(c, .6), gl = o.glow || RGOLD;
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .17, .95, 0, .45, .45, .1, c2, c); add(f, bx(.2, .1, .3), c2, 0, -.46, .05); }
  add(g, cy(.3, .22, .5, 8), c2, 0, 1.15, 0); add(g, cy(.4, .32, .5, 8), c, 0, 1.6, 0); add(g, oc(.12), G(gl), 0, 1.6, .3, 0, 0, 0, 1, 1.4, .5); add(g, to(.16, .03, 6.283, 8), c2, 0, 1.6, .31);
  for (const s of [-1, 1]) { add(g, sp(.2, 10, 8), c, s * .5, 1.8, 0, 0, 0, 0, 1, .8, 1); const e = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .5, 1.72, 0, .42, .4, .09, c2, c, s > 0 ? -.9 : -.3, s * .1);
    if (s > 0) { add(e, cy(.03, .03, 1.9, 6), '#2a2826', 0, -.1, .0, 1.57 - .2); add(e, bx(.05, .5, .22), c, 0, -.1, .95, -.2); } else add(e, cy(.42, .42, .05, 8), c, -.08, -.3, .1, 0, 0, Math.PI / 2); }
  const h = J(g, 5, 0, 2.05, 0); add(h, cy(.15, .17, .3, 8), c); add(h, bx(.2, .03, .04), '#020203', 0, .02, .14); add(h, bx(.18, .012, .05), G(gl), 0, .02, .14); add(h, co(.06, .3, 4), o.plume || '#5a2a6a', 0, .28, -.05, -.3);
  return g; }
// a glyph-hound: slabs of the floor that got up on four legs to chase whoever stepped on them
function ghound(o = {}) { const g = new T.Group(), c = o.c || SAND, c2 = shade(c, .65), gl = o.glow || RUNE;
  add(g, bx(.36, .3, .9), c, 0, .68, -.05, 0, 0, 0); add(g, bx(.3, .22, .4), c2, 0, .86, -.15, .1); for (let i = 0; i < 3; i++) add(g, bx(.2, .02, .04), G(gl), 0, .84, -.3 + i * .26);
  [[21, -.2, .3], [22, .2, .3], [23, -.2, -.4], [24, .2, -.4]].forEach(([p, x, z]) => { const l = J(g, p, x, .6, z); add(l, bx(.12, .34, .14), c2, 0, -.15, 0); add(l, bx(.1, .3, .1), c, 0, -.45, .03); });
  const n = J(g, 27, 0, .78, .42); add(n, bx(.3, .28, .34), c, 0, .08, .16, .2); add(n, bx(.26, .08, .2), c2, 0, -.07, .26, .35); for (const s of [-1, 1]) { add(n, bx(.05, .05, .02), G(gl), s * .08, .13, .34); add(n, bx(.06, .2, .1), c2, s * .13, .28, .06, -.3, 0, s * .2); }
  for (let i = 0; i < 3; i++) add(J(g, 25, 0, .75, -.5 - i * .14), bx(.1 - i * .02, .1 - i * .02, .14), i % 2 ? c : c2);
  return g; }
// an inkling: a blot that learned to walk. Low, glossy, too many small legs
function inkling(o = {}) { const g = new T.Group(), r = o.r || .2;
  add(g, sp(r, 12, 10), INK, 0, r * .8, 0, 0, 0, 0, 1.2, .7, 1.3); add(g, sp(r * .6, 10, 8), '#1a1630', 0, r * 1.15, .05, 0, 0, 0, 1, .6, 1);
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = -.15 + ((i / 2) | 0) * .1, l = J(g, 41 + i, s * r * .9, r * .7, z); add(l, cy(.012, .006, r * 1.6, 4), INK, s * r * .5, -r * .2, 0, 0, 0, s * 1.0); }
  for (const s of [-1, 1]) add(g, sp(.025, 6, 6), G(o.eye || RGOLD), s * .06, r * 1.0, r * 1.15); for (let i = 0; i < 4; i++) add(g, sp(rr(.03, .06), 6, 5), INK, rr(-.3, .3), .02, rr(-.4, -.1), 0, 0, 0, 1, .3, 1);
  return g; }
// a bound tome: a book the size of a door that opens like a mouth
function tome(o = {}) { const g = new T.Group(), y = 1.1, c = o.c || '#4a1a22';
  for (const s of [-1, 1]) { const w = J(g, s > 0 ? 28 : 29, 0, y, 0); add(w, bx(.5, .05, .68), c, s * .26, 0, 0); add(w, bx(.46, .04, .62), PARCH, s * .25, .04, 0); for (let i = 0; i < 5; i++) add(w, bx(.32, .012, .012), '#3a3026', s * .26, .065, -.22 + i * .11);
    for (let i = 0; i < 4; i++) add(w, co(.03, .1, 4), '#e8e0c8', s * .46, .08, -.24 + i * .16); add(w, bx(.08, .06, .08), BRZ, s * .46, 0, .3); add(w, bx(.08, .06, .08), BRZ, s * .46, 0, -.3); }
  add(g, cy(.05, .05, .7, 8), shade(c, .6), 0, y - .02, 0, Math.PI / 2); add(g, sp(.07, 8, 6), G(o.glow || RUNE), 0, y + .1, .2); add(g, bx(.03, .5, .01), '#8a1c2a', .05, y - .3, .3, .2);
  return g; }
// an obelisk eye: the top of a ward-stone, broken off and still looking
function obeliskEye(o = {}) { const g = new T.Group(), y = 1.2, gl = o.glow || RUNE;
  const b = J(g, 60, 0, y, 0); add(b, cy(.06, .24, .9, 4), SAND, 0, .1, 0, 0, .785); add(b, co(.085, .2, 4), RGOLD, 0, .65, 0, 0, .785); add(b, sp(.1, 10, 8), G(gl), 0, .1, .15, 0, 0, 0, 1, 1.4, .5); add(b, sp(.04, 8, 6), '#0a0a0c', 0, .1, .2);
  for (let i = 0; i < 5; i++) { const a = i * 1.26, q = J(g, 61, Math.sin(a) * .4, y - .5 + (i % 2) * .15, Math.cos(a) * .4); add(q, oc(rr(.06, .11)), i % 2 ? SAND : SAND2, 0, 0, 0, rr(0, 3), rr(0, 3)); }
  for (let i = 0; i < 3; i++) add(g, bx(.02, .16, .02), G(gl), Math.sin(i * 2.1) * .17, y - .25 + i * .2, Math.cos(i * 2.1) * .17);
  return g; }
// The Last Archivist: what is left of a runewright, grown into his desk, with his library going round him
function archivist() { const g = new T.Group();
  add(g, bx(1.7, .12, .9), '#3a2616', 0, 1.25, .5); add(g, bx(1.5, .9, .08), '#2a1c12', 0, .8, .9); for (const s of [-1, 1]) add(g, bx(.1, 1.25, .8), '#2a1c12', s * .78, .62, .5);                       // the desk, floating
  add(g, bx(.6, .04, .44), PARCH, -.2, 1.33, .5, 0, .2); add(g, cy(.07, .09, .14, 8), INK, .55, 1.38, .45); for (let i = 0; i < 3; i++) add(J(g, 7, -.6 + i * .08, 1.32, .3 + i * .1), co(.03, .12, 5), G(RGOLD), 0, .16, 0); add(g, cy(.03, .04, .14, 6), PARCH, -.56, 1.38, .34);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(J(g, 15, Math.sin(a) * .7, .3, Math.cos(a) * .5 + .1), co(.12, .7, 4), i % 2 ? '#2a2036' : '#3a2c4a', 0, -.3, 0, Math.PI, a, 0, 1, 1, .4); }
  add(g, lt([[.5, .2], [.45, .9], [.3, 1.6], [.34, 2.0], [.2, 2.2]], 16), '#2a2036', 0, 0, -.15); add(g, co(.6, .3, 14), RGOLD, 0, 2.02, -.15, Math.PI);
  const h = J(g, 5, 0, 2.42, -.1); add(h, sp(.17, 14, 12), BONE, 0, 0, 0, 0, 0, 0, 1, 1.15, 1.1); add(h, bx(.2, .1, .14), BONE2, 0, -.15, .05); for (const s of [-1, 1]) { add(h, sp(.045, 8, 6), '#020203', s * .065, .02, .13); add(h, sp(.02, 6, 6), G(RUNE), s * .065, .02, .15); }
  add(h, lt([[.2, 0], [.22, .15], [.1, .7], [.02, .95]], 12), '#2a2036', 0, .06, -.02); add(h, to(.2, .02, 6.283, 14), RGOLD, 0, .1, 0, Math.PI / 2); for (let i = 0; i < 6; i++) add(h, cy(.01, .006, .5, 4), '#d8d4cc', rr(-.1, .1), -.4, .1, .15, 0, rr(-.25, .25));
  for (const s of [-1, 1]) { const e = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .36, 1.95, -.1, .5, .5, .06, '#2a2036', BONE, -1.1, s * .3); for (let i = -1; i <= 1; i++) add(e, cy(.01, .006, .22, 4), BONE, i * .03, -.6, 0, .2, 0, i * .3); if (s > 0) add(e, cy(.008, .012, .6, 4), PARCH, 0, -.55, .1, .6); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = J(g, i % 2 ? 60 : 61, Math.sin(a) * 1.7, 1.9 + (i % 3) * .35, Math.cos(a) * 1.7, 0, a + 1.57, rr(-.3, .3)); add(q, bx(.3, .4, .09), ['#4a1a22', '#1e3a4a', '#3a3a1e', '#3a1e4a'][i % 4]); add(q, bx(.27, .37, .1), PARCH, .02, 0, 0); add(q, bx(.04, .1, .1), G(i % 3 ? RUNE : RGOLD), -.1, 0, 0); }
  add(g, to(1.7, .015, 6.283, 40), G('#5a3a9a'), 0, 2.1, 0, Math.PI / 2);
  return g; }
Object.assign(FOE_MODELS, {
  'Whisperleaf': v => pages({ glow: v % 2 ? RUNE : RGOLD }), 'Rune-Scribe': v => scribe({ robe: v % 2 ? '#5a4a6a' : '#4a5a6a' }), 'Bronze Sentinel': v => sentinel({ plume: v % 2 ? '#5a2a6a' : '#6a2a2a' }),
  'Glyph-Hound': v => ghound({}), 'Inkling': v => inkling({}), 'Bound Tome': v => tome({ c: ['#4a1a22', '#1e3a4a', '#3a1e4a'][v % 3] }), 'Obelisk Eye': v => obeliskEye({}),
  'The Proofreader': v => sentinel({ c: '#6a6a72', glow: '#ff5a4a', plume: '#8a1c2a' }), 'The Ink-Mother': v => { const g = inkling({ r: .5, eye: RUNE }); for (let i = 0; i < 6; i++) add(g, sp(.12, 8, 6), INK, Math.sin(i) * .5, .5 + (i % 3) * .2, Math.cos(i) * .5 - .1); return g; },
  'The Index': v => ghound({ c: '#5a5460', glow: RGOLD }), 'The Last Archivist': v => archivist(),
});
function ruinScenery(g, kind, n) { const glyph = (p, x, y, z, s = 1, c = RUNE) => { for (let i = 0; i < 3; i++) add(p, bx((.2 - (i % 2) * .08) * s, .03 * s, .02), G(c), x, y - i * .09 * s, z); };
  if (kind.startsWith('tree')) { const h = n % 3 === 0 ? 1.6 : 3.4 + (n % 2); add(g, bx(1.0, .3, 1.0), SAND2, 0, .15, 0); add(g, cy(.3, .34, h, 12), n % 2 ? SAND : shade(SAND, .9), 0, h / 2 + .3, 0); for (let i = 0; i < 4; i++) add(g, to(.33, .03, 6.283, 12), SAND2, 0, .5 + i * h / 4, 0, Math.PI / 2);
    if (n % 3 === 0) { add(g, cy(.3, .3, 1.2, 12), SAND, .9, .32, .3, Math.PI / 2, 0, .5); add(g, ico(.3, 0), SAND2, -.5, .15, .5); } else { add(g, bx(.9, .25, .9), SAND2, 0, h + .42, 0); if (n % 2) add(g, bx(1.8, .35, .7), SAND, .5, h + .7, 0, 0, 0, -.08); glyph(g, 0, h * .6, .33, 1, n % 2 ? RUNE : RGOLD); } return true; }
  if (kind.startsWith('rock')) { for (let i = 0; i < 3 + n; i++) add(g, bx(rr(.4, .9), rr(.3, .6), rr(.4, .8)), i % 2 ? SAND : SAND2, i ? rr(-.8, .8) : 0, .2 + (i === 0 ? .25 : 0), i ? rr(-.8, .8) : 0, rr(-.2, .2), rr(0, 3), rr(-.2, .2)); glyph(g, 0, .6, .42, .8); return true; }
  if (kind.startsWith('grave')) { if (n === 1) { add(g, cy(.2, .26, .5, 8), SAND, 0, .25, 0); add(g, cy(.16, .2, .7, 8), SAND, .3, .14, .5, 1.3, 0, .4); add(g, sp(.17, 10, 8), SAND, .7, .14, .2, 0, 0, 0, 1, 1.15, 1); add(g, bx(.06, .04, .1), SAND2, .7, .14, .36); }   // a toppled statue
    else { add(g, bx(.5, 1.3, .16), SAND, 0, .65, 0, 0, 0, .06); add(g, bx(.6, .12, .3), SAND2, 0, .06, 0); glyph(g, .0, 1.05, .09); glyph(g, 0, .65, .09, 1, RGOLD); } return true; }
  if (kind === 'mound') { add(g, new T.SphereGeometry(2.5, 20, 10, 0, 5.2, 0, Math.PI / 2), SAND, 0, .9, 0, 0, 1.2, 0, 1, .8, 1); add(g, cy(2.6, 2.7, 1.0, 20), SAND2, 0, .5, 0); for (let i = 0; i < 6; i++) add(g, cy(.16, .18, 1.0, 8), SAND, Math.sin(i / 6 * 6.283) * 2.75, .5, Math.cos(i / 6 * 6.283) * 2.75);
    add(g, bx(.9, 1.2, .2), '#020203', 0, .6, 2.6); add(g, bx(1.3, .2, .4), SAND, 0, 1.3, 2.65); for (let i = 0; i < 5; i++) add(g, bx(rr(.3, .6), rr(.2, .4), rr(.3, .5)), SAND2, rr(-2, 2), .15, rr(2.4, 3.3), 0, rr(0, 3), 0); glyph(g, 0, 1.75, 2.5, 1.4, RGOLD); return true; }
  if (kind === 'stonecircle') { for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = i / 9 * 6.283, h = rr(2.2, 3.4), x = Math.sin(a) * 4.6, z = Math.cos(a) * 4.6; add(g, cy(.12, .3, h, 4), i % 2 ? SAND : SAND2, x, h / 2, z, 0, a + .785, 0); add(g, co(.17, .35, 4), RGOLD, x, h + .17, z, 0, a + .785); glyph(g, x * .93, h * .7, z * .93, 1, i % 2 ? RUNE : RGOLD); }
    add(g, to(1.6, .04, 6.283, 30), G('#5a3a9a'), 0, .04, 0, Math.PI / 2); add(g, oc(.4), SAND2, 0, 1.6, 0, 0, .4, 0, 1, 1.5, 1); add(g, oc(.14), G(RUNE), 0, 1.6, 0, 0, .4, 0, 1, 2, 1); return true; }
  if (kind === 'spawner') { add(g, bx(.9, .14, .9), SAND2, 0, .07, 0); add(g, cy(.12, .2, 1.0, 6), SAND, 0, .6, 0); add(g, bx(.9, .06, .6), '#3a2616', 0, 1.15, 0, -.5); add(g, bx(.8, .04, .5), PARCH, 0, 1.19, .02, -.5); for (let i = 0; i < 4; i++) add(g, bx(.5, .012, .02), G(RUNE), 0, 1.3 - i * .05, -.1 + i * .09, -.5);
    for (let i = 0; i < 5; i++) add(g, bx(.22, .01, .16), PARCH, rr(-.7, .7), 1.5 + i * .25, rr(-.4, .4), rr(-.6, .6), rr(0, 3), rr(-.6, .6)); add(g, sp(.5, 8, 5), INK, .2, .02, .5, 0, 0, 0, 1, .06, .7); return true; }
  if (kind === 'shroom') { for (let i = 0; i < 4; i++) add(g, bx(.24, .05, .3), ['#4a1a22', '#1e3a4a', '#3a3a1e', PARCH][i], rr(-.4, .4), .03 + i * .01, rr(-.4, .4), 0, rr(0, 3), 0); add(g, cy(.03, .03, .3, 6), PARCH, .3, .03, 0, Math.PI / 2, 0, rr(0, 3)); return true; }
  return false; }

// ======================================================================================================
// AURMOUTH, beneath the guild (Build 4.7). Where the guild keeps what it is owed.
const TEAL = '#5affd8', COIN = '#c8a03a', BAS = '#2e2e36', BAS2 = '#1e1e24', WAX = '#8a1c2a';
const chain = (p, x, y, z, n, rx = 0, rz = 0) => { const c = J(p, 0, x, y, z, rx, 0, rz); for (let i = 0; i < n; i++) add(c, to(.045, .012, 6.283, 8), IRON, 0, -i * .075, 0, 0, i % 2 ? 1.57 : 0); return c; };
// a collector: the guild's long coat and wide hat, a hooked staff for the necks of debtors and a satchel of writs
function collector(o = {}) { const g = new T.Group(), c = o.c || '#1e1a1c', c2 = shade(c, .6);
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .11, .95, 0, .46, .46, .065, '#141214', LEATHER); add(f, sp(.07, 8, 6), '#0a0a0a', 0, -.46, .06, 0, 0, 0, 1, .7, 1.8); }
  add(g, lt([[.34, .45], [.25, .8], [.2, 1.3], [.26, 1.62], [.14, 1.74]], 14), c); for (let i = 0; i < 6; i++) add(J(g, 15, Math.sin(i / 6 * 6.283) * .3, .6, Math.cos(i / 6 * 6.283) * .3), bx(.2, .4, .02), i % 2 ? c : c2, 0, -.15, 0, 0, i / 6 * 6.283);
  for (let i = 0; i < 4; i++) add(g, sp(.022, 6, 6), COIN, .04, 1.0 + i * .16, .22 - i * .012); add(g, bx(.24, .22, .1), LEATHER, -.26, .95, .12, 0, .3); add(g, bx(.16, .2, .02), PARCH, -.27, 1.08, .15, 0, .3, .1); add(g, sp(.03, 6, 6), WAX, -.27, 1.06, .17);
  const h = J(g, 5, 0, 1.88, 0); add(h, sp(.12, 12, 10), '#b8b0a4', 0, 0, 0, 0, 0, 0, .9, 1.2, 1); add(h, bx(.15, .1, .1), c, 0, -.09, .05); for (const s of [-1, 1]) add(h, sp(.016, 6, 6), G(o.eye || TEAL), s * .04, .03, .11);
  add(h, cy(.34, .34, .02, 16), '#0e0c0e', 0, .1, 0); add(h, cy(.13, .15, .2, 12), '#0e0c0e', 0, .2, 0); add(h, cy(.155, .155, .04, 12), o.band || WAX, 0, .13, 0);
  const a1 = limb(g, 4, 14, .3, 1.6, 0, .36, .36, .05, c, c2, -1.2, .2); add(a1, cy(.018, .018, 2.3, 5), IRON, 0, -.1, .1, .4); add(a1, to(.14, .02, 3.6, 10), IRON, 0, .92, .62, 0, 1.57, 2.6);
  limb(g, 3, 13, -.3, 1.6, 0, .36, .36, .05, c, c2, -.3, -.2);
  return g; }
// a mis-rewound: a wizard the guild put back together in the wrong order, and charged for it anyway
function misrewound(o = {}) { const g = new T.Group(), c = o.c || '#4a4650', c2 = shade(c, .6), sk = '#8a9a98';
  for (const s of [-1, 1]) { const f = limb(g, s > 0 ? 2 : 1, s > 0 ? 12 : 11, s * .14, .8, s * .08, .4, .36, .07, c2, sk); add(f, sp(.07, 8, 6), sk, 0, -.36, .05, 0, 0, 0, 1, .7, 1.6); }
  const q = J(g, 0, 0, 0, 0, .35, 0, .12); add(q, lt([[.3, .5], [.3, .8], [.22, 1.2], [.3, 1.5], [.16, 1.62]], 12), c); for (let i = 0; i < 5; i++) add(q, bx(.5, .014, .02), G(TEAL), 0, .7 + i * .2, .2 + (i % 2) * .05, 0, 0, rr(-.5, .5));
  const h = J(q, 5, .16, 1.72, .05, 0, 0, -.5); add(h, sp(.14, 12, 10), sk, 0, 0, 0, 0, 0, 0, 1, 1.15, 1); add(h, bx(.1, .05, .05), '#0a0a0c', 0, -.07, .11); for (const s of [-1, 1]) add(h, sp(.022, 6, 6), G(TEAL), s * .05, .03, .12);
  const h2 = J(q, 61, -.2, 1.55, .1, .3, 0, .8); add(h2, sp(.1, 10, 8), sk, 0, 0, 0, 0, 0, 0, 1, 1.15, 1); add(h2, sp(.018, 6, 6), G(TEAL), .02, .02, .09);
  const a = limb(q, 4, 14, .34, 1.45, 0, .4, .5, .06, c, sk, -1.0, .3); for (let i = -1; i <= 1; i++) add(a, cy(.012, .006, .25, 4), sk, i * .03, -.6, 0, .2, 0, i * .3);
  limb(q, 3, 13, -.3, 1.2, .1, .3, .3, .05, c, sk, -1.5, -.4); limb(q, 13, 0, -.1, 1.5, -.2, .34, .34, .05, c2, sk, .8, -.9);
  chain(q, -.25, 1.0, .2, 6, .3); return g; }
// a coinling: a fee that got up and came looking for you
function coinling(o = {}) { const g = new T.Group();
  for (let i = 0; i < 6; i++) add(g, cy(.13, .13, .03, 12), i % 2 ? COIN : '#a8842a', rr(-.03, .03), .2 + i * .034, rr(-.03, .03), rr(-.08, .08), 0, rr(-.08, .08)); add(g, cy(.13, .13, .03, 12), G('#ffd27a'), 0, .42, 0, .5);
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, l = J(g, 41 + i, s * .1, .22, -.08 + ((i / 2) | 0) * .08); add(l, cy(.012, .006, .3, 4), '#6a5420', s * .1, -.08, 0, 0, 0, s * 1.0); }
  for (const s of [-1, 1]) add(g, sp(.02, 6, 6), '#0a0a0c', s * .05, .44, .1); return g; }
// a ledger-golem: strongboxes and account books, strapped into the shape of something that can hit you
function ledgerGolem(o = {}) { const g = new T.Group(), w = o.c || '#3a2616', w2 = shade(w, .65);
  const box = (p, sx, sy, sz, x, y, z, ry = 0) => { add(p, bx(sx, sy, sz), w, x, y, z, 0, ry); add(p, bx(sx + .03, .06, sz + .03), IRON, x, y + sy * .3, z, 0, ry); add(p, bx(sx + .03, .06, sz + .03), IRON, x, y - sy * .3, z, 0, ry); add(p, bx(.1, .12, .04), COIN, x, y, z + sz / 2 + .01, 0, ry); };
  for (const s of [-1, 1]) { const l = J(g, s > 0 ? 2 : 1, s * .32, .8, 0); box(l, .34, .4, .34, 0, -.25, 0); box(l, .4, .3, .44, 0, -.62, .04); }
  box(g, 1.0, .6, .6, 0, 1.15, 0); box(g, 1.2, .7, .7, 0, 1.8, 0, .08); for (let i = 0; i < 4; i++) add(g, bx(.5, .1, .36), ['#4a1a22', '#1e3a4a', '#3a3a1e', PARCH][i], -.2 + i * .1, 2.2 + i * .1, 0, 0, i * .3); add(g, bx(.5, .5, .04), G(TEAL), 0, 1.8, .36); add(g, bx(.56, .56, .03), IRON, 0, 1.8, .355);
  const h = J(g, 5, 0, 2.75, .05); box(h, .4, .34, .36, 0, 0, 0); for (const s of [-1, 1]) add(h, bx(.07, .05, .02), G(TEAL), s * .1, .03, .19);
  for (const s of [-1, 1]) { const a = J(g, s > 0 ? 4 : 3, s * .82, 2.0, 0, 0, 0, s * .1); box(a, .3, .5, .3, 0, -.25, 0); const e = J(a, s > 0 ? 14 : 13, 0, -.55, 0); box(e, .28, .46, .28, 0, -.22, 0); box(e, .46, .4, .46, 0, -.66, 0); chain(e, s * .2, -.5, .2, 5); }
  return g; }
// The Founder: the first Luckluster, rewound so many times there is more mark than man. He does not get up from his chair
function founder() { const g = new T.Group(), robe = '#5a4410', robe2 = '#3a2c0a';
  add(g, bx(1.5, .3, 1.3), BAS2, 0, .35, -.1); add(g, bx(1.3, 3.2, .25), BAS, 0, 1.9, -.65); add(g, co(.5, .9, 4), COIN, 0, 3.9, -.65, 0, .785); for (const s of [-1, 1]) { add(g, bx(.22, 1.1, 1.1), BAS, s * .7, 1.0, -.1); add(g, sp(.14, 10, 8), COIN, s * .7, 1.6, .4); add(g, co(.16, .7, 4), COIN, s * .55, 3.6, -.65, 0, .785); }
  for (let i = 0; i < 14; i++) add(J(g, 15, Math.sin(i / 14 * 6.283) * .9, .4, Math.cos(i / 14 * 6.283) * .8 - .1), co(.14, .7, 4), i % 2 ? '#14141a' : '#22222c', 0, -.3, 0, Math.PI, i, 0, 1, 1, .4);
  add(g, lt([[.55, .5], [.5, .9], [.34, 1.5], [.38, 1.95], [.2, 2.12]], 16), robe, 0, 0, 0); add(g, lt([[.57, .5], [.54, .62]], 16), COIN); add(g, co(.56, .3, 16), robe2, 0, 1.98, 0, Math.PI); for (let i = 0; i < 6; i++) add(g, sp(.035, 6, 6), G(TEAL), 0, .8 + i * .2, .5 - i * .045);
  const h = J(g, 5, 0, 2.36, .04); add(h, sp(.16, 14, 12), '#9aa8a4', 0, 0, 0, 0, 0, 0, .9, 1.25, 1); add(h, bx(.16, .1, .1), '#7a8884', 0, -.14, .06); for (const s of [-1, 1]) { add(h, sp(.035, 8, 6), '#020203', s * .06, .03, .12); add(h, sp(.02, 6, 6), G(TEAL), s * .06, .03, .14); }
  for (let i = 0; i < 7; i++) add(h, cy(.012, .005, .7 + (i % 3) * .2, 4), '#e8e4dc', -.09 + i * .03, -.5, .1, .12, 0, (i - 3) * .06); add(h, to(.17, .03, 6.283, 14), COIN, 0, .14, 0, Math.PI / 2); for (let i = 0; i < 7; i++) add(h, co(.03, .2, 4), COIN, Math.sin(i / 7 * 6.283) * .17, .26, Math.cos(i / 7 * 6.283) * .17);
  for (const s of [-1, 1]) { const e = limb(g, s > 0 ? 4 : 3, s > 0 ? 14 : 13, s * .42, 1.9, .05, .5, .5, .07, robe, '#9aa8a4', -1.2, s * .25); for (let i = -1; i <= 1; i++) add(e, cy(.01, .006, .24, 4), '#9aa8a4', i * .03, -.62, 0, .2, 0, i * .3); if (s < 0) { add(e, bx(.34, .44, .08), '#4a1418', 0, -.6, .14, .5); add(e, bx(.3, .4, .09), PARCH, .01, -.6, .14, .5); } }
  // the mark: the hourglass that keeps putting him back
  const m = J(g, 60, 0, 3.3, .3); add(m, co(.2, .3, 10), G(TEAL), 0, .15, 0, Math.PI); add(m, co(.2, .3, 10), G(TEAL), 0, -.15, 0); for (const y of [-.32, .32]) add(m, cy(.24, .24, .04, 12), COIN, 0, y, 0);
  for (let i = 0; i < 3; i++) add(g, to(1.2 + i * .25, .014, 6.283, 40), G(i % 2 ? '#2a9a88' : TEAL), 0, .12 + i * .02, 0, Math.PI / 2);
  for (const s of [-1, 1]) chain(g, s * .6, 3.3, -.5, 14, 0, s * .5);
  return g; }
Object.assign(FOE_MODELS, {
  'Hollow Debtor': v => { const g = new T.Group(), w = wizard(['#5a5a5a', '#4a4440', '#3a4448'][v % 3], '#2a2a2a', TEAL, '#8a9a98'); g.add(w); chain(g, .2, 1.1, .25, 7, .2); chain(g, -.2, 1.1, .25, 5, .2); add(g, to(.14, .025, 6.283, 10), IRON, 0, 1.45, .02, Math.PI / 2); return g; },
  'Mis-Rewound': v => misrewound({ c: v % 2 ? '#4a4650' : '#50464a' }), 'First Debtor': v => misrewound({ c: '#6a5420' }),
  'Collector': v => collector({}), 'The Bailiff': v => collector({ c: '#3a0e14', band: COIN, eye: '#ffd27a' }),
  'Coinling': v => coinling({}), 'Gilt Moth': v => flyer({ c: '#6a5420', wing: '#c8a03a', wing2: '#8a6a20', eye: TEAL, span: 1.1 }),
  'Ledger-Golem': v => ledgerGolem({}), 'The Auditor': v => ledgerGolem({ c: '#14141a' }),
  'Vault Keeper': v => skeleton({ v, armor: '#2a2a30', helm: COIN, weapon: v % 2 ? 'great' : 'axe', shield: v % 2 ? 0 : 1, cape: '#1a3a34', eye: TEAL, bone: '#b8c4c0' }),
  'Seal-Wraith': v => { const g = wraith({ shroud: '#3a0a10', glow: TEAL }); add(g, cy(.2, .2, .04, 14), WAX, 0, 1.15, .26, Math.PI / 2); add(g, to(.12, .02, 6.283, 10), '#5a0e16', 0, 1.15, .285); for (const s of [-1, 1]) add(J(g, 15, s * .1, 1.0, .27), bx(.08, .4, .01), WAX, 0, -.2, 0, 0, 0, s * .2); return g; },
  'The Founder': v => founder(),
});
function vaultScenery(g, kind, n) {
  if (kind.startsWith('tree')) { const h = 4 + (n % 2); add(g, bx(.9, .3, .9), BAS2, 0, .15, 0); add(g, cy(.3, .36, h, 8), BAS, 0, h / 2 + .3, 0); add(g, bx(1.0, .3, 1.0), BAS2, 0, h + .45, 0); add(g, to(.34, .03, 6.283, 10), COIN, 0, 1.2, 0, Math.PI / 2); add(g, to(.32, .03, 6.283, 10), COIN, 0, h - .3, 0, Math.PI / 2);
    if (n % 3 === 0) { chain(g, .7, h + .2, 0, 14); add(g, cy(.3, .3, .7, 8, 1, true), IRON, .7, h - 1.2, 0); add(g, cy(.32, .32, .05, 8), IRON, .7, h - 1.55, 0); add(g, co(.3, .25, 8), IRON, .7, h - .75, 0); add(g, sp(.1, 8, 6), BONE, .7, h - 1.45, 0); }
    else { add(g, bx(.04, .04, .5), IRON, 0, h * .55, .45); add(g, bx(.16, .24, .16), IRON, 0, h * .55 - .15, .68); add(g, bx(.11, .18, .17), G(n % 2 ? TEAL : '#ffc070'), 0, h * .55 - .15, .68); } return true; }
  if (kind.startsWith('rock')) { for (let i = 0; i < 2 + (n % 3); i++) { const x = i ? rr(-.7, .7) : 0, z = i ? rr(-.7, .7) : 0, s = rr(.5, .8); add(g, bx(s, s * .7, s * .75), '#3a2616', x, s * .35 + (i === 2 ? .5 : 0), z, 0, rr(0, 3)); add(g, bx(s + .03, .07, s * .78), IRON, x, s * .5 + (i === 2 ? .5 : 0), z, 0, 0); }
    for (let i = 0; i < 12; i++) add(g, cy(.07, .07, .02, 8), i % 3 ? COIN : G('#ffd27a'), rr(-.9, .9), .02 + rr(0, .05), rr(-.9, .9), rr(-.3, .3), 0, rr(-.3, .3)); return true; }
  if (kind.startsWith('grave')) { add(g, bx(1.1, 1.9, .4), '#2a1c12', 0, .95, 0); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { add(g, bx(.3, .38, .04), r % 2 ? '#3a2616' : '#33200f', -.34 + c * .34, .3 + r * .44, .21); add(g, bx(.1, .03, .03), COIN, -.34 + c * .34, .3 + r * .44, .24); }
    if (n === 1) { add(g, bx(.3, .38, .5), '#3a2616', .34, .74, .45); add(g, bx(.2, .01, .28), PARCH, .5, .05, .8, 0, .4); } add(g, bx(.5, .1, .02), G(TEAL), 0, 1.95, .2); return true; }
  if (kind === 'mound') { add(g, bx(5.4, 4.4, 1.2), BAS, 0, 2.2, -.4); add(g, cy(1.7, 1.7, .3, 24), IRON, 0, 2.0, .3, Math.PI / 2); add(g, cy(1.45, 1.45, .34, 24), '#3a3632', 0, 2.0, .32, Math.PI / 2); for (let i = 0; i < 8; i++) add(g, bx(.1, 2.6, .1), COIN, 0, 2.0, .52, 0, 0, i * .3927); add(g, cy(.3, .3, .2, 12), COIN, 0, 2.0, .55, Math.PI / 2);
    for (let i = 0; i < 12; i++) add(g, sp(.07, 6, 6), COIN, Math.sin(i / 12 * 6.283) * 1.55, 2.0 + Math.cos(i / 12 * 6.283) * 1.55, .5); add(g, to(1.75, .04, 6.283, 30), G(TEAL), 0, 2.0, .46); return true; }
  if (kind === 'stonecircle') { for (let i = 0; i < 3; i++) add(g, to(4.4 - i * 1.2, .05, 6.283, 48), G(i % 2 ? '#2a9a88' : TEAL), 0, .05, 0, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(g, bx(.5, .04, .08), G('#2a9a88'), Math.sin(a) * 3.8, .05, Math.cos(a) * 3.8, 0, a); if (i % 2 || i === 4) continue; const x = Math.sin(a) * 4.7, z = Math.cos(a) * 4.7; add(g, cy(.05, .08, 1.6, 6), IRON, x, .8, z); add(g, co(.12, .2, 8), G(TEAL), x, 1.75, z, Math.PI); add(g, co(.12, .2, 8), G(TEAL), x, 1.5, z); }
    return true; }
  if (kind === 'spawner') { add(g, cy(.9, 1.0, .16, 16), BAS2, 0, .08, 0); add(g, to(.8, .04, 6.283, 24), G(TEAL), 0, .18, 0, Math.PI / 2); for (const s of [-1, 1]) add(g, cy(.04, .04, 2.0, 6), IRON, s * .5, 1.1, 0); for (const y of [.3, 1.9]) add(g, cy(.6, .6, .07, 12), COIN, 0, y + .15, 0);
    add(g, co(.42, .75, 12), G('#2a9a88'), 0, 1.6, 0, Math.PI); add(g, co(.42, .75, 12), G(TEAL), 0, .85, 0); return true; }
  if (kind === 'shroom') { for (let i = 0; i < 9; i++) add(g, cy(.07, .07, .02, 8), i % 3 ? COIN : G('#ffd27a'), rr(-.4, .4), .02 + (i % 3) * .02, rr(-.4, .4), rr(-.2, .2), 0, rr(-.2, .2)); return true; }
  return false; }
