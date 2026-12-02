// Human-shaped enemies. Every named one (boss, rare, raid or world boss) is its own model; a monster boss is built to its
// name and need not be person-shaped at all. An ordinary kind (a brigand, a cultist) comes in eight variants of its
// faction's look: BEASTS[name] = [v => model, movement, 8], and beastkit picks a variant for each one it meets.
// People are baked at 1.1 like the shared models they replace, times the game's scale for that kind.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, fac, folk } from './people.js';
import { BEASTS } from './beasts.js';
import { sized } from './far.js';
const octa = r => fac(new THREE.OctahedronGeometry(r)), PI = Math.PI, UP = PI / 2;
const SKIN = ['#e6b48c', '#c8946a', '#8a5a3a', '#f0c8a4', '#a87048', '#d8a47c'];
const ring = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * PI * 2, i); };
// the joints of a built person: head (with the height of its crown), shoulders, and the root
function parts(fig) { fig.updateMatrixWorld(true); let H = null; const sh = {}; fig.traverse(o => { const p = o.userData.part; if (o.isMesh) return; if (p === 5 && !H) H = o; if ((p === 3 || p === 4) && !sh[p]) sh[p] = o; });
  const inv = H.matrixWorld.clone().invert(), bb = new THREE.Box3(), t = new THREE.Box3(), mx = new THREE.Matrix4(); H.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); bb.union(t.copy(o.geometry.boundingBox).applyMatrix4(mx.multiplyMatrices(inv, o.matrixWorld))); });
  const B = H.parent, hy = H.position.y, sy = sh[3] ? sh[3].position.y : hy - .1, sx = sh[4] ? Math.abs(sh[4].position.x) : .3; return { H, B, top: bb.max.y, front: bb.max.z, hy, sy, sx, sh }; }
// a person, then pieces of their own. k is the game's scale for the kind they stand in for
const P = (o, k = 1, extra) => () => { const g = folk(o), w = new THREE.Group(); if (extra) for (const f of [].concat(extra)) f(parts(g), g); g.scale.setScalar(1.1 * k); w.add(g); return w; };

// ---------------- the Kingsroad: bandits of the Vale, levels 1 to 6 ----------------
// Varro Gilt, the Bandit King: a real crown over his hat, more gold than is sensible, a fur collar off someone richer
const varro = (p) => { const { H, B, top, hy, sy, sx } = p, gold = mat('#e8bd4c'), gold2 = mat('#b8862c'), fur = mat('#4a3a2e'), fur2 = mat('#6a5644'), red = mat('#c0392b');
  const C = J(H, 0, top - .05, 0, -.08); A(C, cyl(.185, .2, .07, 10), gold, 0, 0, 0); ring(7, (a, i) => { A(C, cone(.035, i % 2 ? .1 : .15, 4), gold, Math.sin(a) * .185, .08, Math.cos(a) * .185); if (i % 2 === 0) A(C, octa(.022), red, Math.sin(a) * .2, .0, Math.cos(a) * .2); }); A(C, cone(.03, .1, 4), gold2, .1, .1, -.12, .3, 0, -.9);
  ring(9, (a, i) => A(B, sph(.085 + (i % 2) * .02), i % 2 ? fur : fur2, Math.sin(a) * (sx + .02), sy + .05, Math.cos(a) * .17 - .02, 0, 0, 0, 1, .8, 1), .35);
  for (let i = 0; i < 3; i++) A(B, tor(.13 + i * .035, .012), gold, 0, sy - .1 - i * .03, .13, UP - .9); A(B, cyl(.045, .045, .015, 8), gold, 0, sy - .3, .2, UP); A(B, octa(.02), red, 0, sy - .3, .21);
  A(B, box(.035, .5, .02), mat('#3a2414'), .06, sy - .28, .17, 0, 0, .75); for (let i = 0; i < 5; i++) A(B, cyl(.026, .026, .012, 7), gold, -.1 + i * .07, sy - .12 - i * .066, .185, UP);
  A(B, sph(.07), mat('#5a3a22'), -sx * .9, sy - .56, .12, 0, 0, 0, 1, 1.2, 1); A(B, tor(.035, .012), gold2, -sx * .9, sy - .5, .12, UP); for (let i = 0; i < 3; i++) A(B, cyl(.02, .02, .008, 6), gold, -sx * .9 + (i - 1) * .03, sy - .46, .16 + i * .01, UP + i * .4);
  A(H, sph(.018), gold, .05, .02, p.front - .01); };
// the ordinary Kingsroad sort: eight of them
const KR = { tunic: ['#6a4a32', '#5a5240', '#4a4038', '#7a5a3a'], legs: ['#3f3a34', '#2f3338', '#4a3a2a'], hood: '#3a4a34', red: '#8a2a22' };
const HATS = ['hood', 'bandana', null, 'cap', 'hood', 'wrap', null, 'bandana'], ARMS = ['sword', 'axe', 'club', 'sword', 'mace', 'dagger', 'axe', 'spear'], OFF = [null, null, 'dagger', 'shield', null, 'dagger', null, null];
const HAIR = ['#1a1210', '#5a3a22', '#a8482a', '#3a2a1c', '#8a7a5a', '#1a1210', '#6a4a2a', '#c8a060'];
const brigand = v => { const o = { c1: KR.tunic[v % 4], legs: KR.legs[v % 3], boots: '#2a1c14', skin: SKIN[(v * 5 + 1) % 6], hat: HATS[v], hatC: v % 2 ? KR.red : KR.hood, right: ARMS[v], left: OFF[v], hair: HAIR[v], brow: -.2 - (v % 3) * .04 };
  if (v === 0 || v === 4) o.mask = KR.hood; if (v === 2) { o.hairStyle = 'bald'; o.beard = 1; o.belly = 1.3; o.wide = 1.12; o.bareArms = 1; } if (v === 6) { o.hairStyle = 'long'; o.thin = .88; o.scar = 1; } if (v === 1 || v === 5) o.stubble = shade(o.skin, .8); if (v === 3) { o.beard = .6; o.pauld = .8; o.pauldC = '#5c3b22'; }
  if (v === 7) { o.cape = KR.hood; o.capeLen = .5; o.scar = 1; o.mouth = 'grin'; } if (v === 5) { o.thin = .9; o.mouth = 'smirk'; } if (v === 1) { o.wide = 1.1; o.pauld = .7; o.pauldC = '#3f3a34'; }
  // the band's mark: a strip of red rag tied on the left arm, on every one of them
  return P(o, 1, p => { const L = p.sh[3]; if (L) { A(L, tor(.07, .022), mat(KR.red), 0, -.16, 0, UP); A(L, box(.03, .13, .012), mat(KR.red), -.06, -.24, -.02, 0, 0, .25); } })(); };

// ---------------- the Belfry, level 5 ----------------
// The Drowned Bell: the bell itself, green from the sea-bed, and what drowned under it still inside
export function drownedBell() {
  const g = new THREE.Group(), br = mat('#5fa08a'), br2 = mat('#3a7262'), br3 = mat('#a8904a'), dark = mat('#0a1a1c'), wood = mat('#4a3a2a'), wood2 = mat('#2e241a'), rope = mat('#a89a78'), pale = mat('#8fb8b0'), pale2 = mat('#b8dcd4'), gl = mat('#7dffe0', 1), kelp = mat('#2e5a3a'), kelp2 = mat('#3a6a4a'), shell = mat('#c8c8b8'), wt = mat('#4a8a9a');
  const B = J(g, 0, 1.25, 0, 0, 0, .1);
  // the bell
  A(B, lathe([[.64, -.02], [.7, -.08], [.78, -.06], [.74, 0], [.56, .16], [.46, .45], [.42, .8], [.34, 1.0], [.2, 1.05], [.01, 1.08]], 12), br, 0, 0, 0); A(B, cyl(.68, .68, .03, 12), dark, 0, -.03, 0); A(B, tor(.52, .035), br3, 0, .3, 0, UP); A(B, tor(.45, .035), br3, 0, .78, 0, UP); A(B, tor(.76, .05), br3, 0, -.03, 0, UP); A(B, sph(.2), br3, 0, 1.02, 0, 0, 0, 0, 1, .5, 1);
  for (const [a, y, l, rz] of [[.4, .5, .4, .3], [2.2, .7, .3, -.4], [3.6, .3, .36, .2], [5.0, .62, .3, -.2]]) A(B, box(.035, l, .03), br2, Math.sin(a) * .5, y, Math.cos(a) * .5, 0, a, rz);
  ring(11, (a, i) => A(B, cone(.045, .07, 5), shell, Math.sin(a) * (.5 + (i % 3) * .06), .12 + (i % 4) * .2, Math.cos(a) * (.5 + (i % 3) * .06), Math.cos(a) * 1.3, 0, -Math.sin(a) * 1.3), .3);
  // the yoke it hung from, snapped, and its rope
  A(B, cyl(.07, .1, .2, 6), br2, 0, 1.12, 0); A(B, box(1.3, .2, .24), wood, 0, 1.3, 0, 0, .1, 0); A(B, box(.3, .22, .26), wood2, -.74, 1.26, .02, 0, .1, .5); for (const s of [-1, 1]) A(B, box(.06, .34, .28), mat('#3a3a3a'), s * .22, 1.22, 0);
  for (let i = 0; i < 4; i++) A(B, cone(.03, .14, 4), wood2, .62 + (i % 2) * .05, 1.3 + (i - 1.5) * .05, (i - 1.5) * .05, 0, 0, -UP);
  const Rp = tag(7, J(B, .5, 1.2, .14)); for (let i = 0; i < 6; i++) A(Rp, cyl(.022, .022, .2, 5), rope, Math.sin(i * .9) * .03, -i * .18, 0, 0, 0, Math.sin(i * .9) * .2); A(Rp, sph(.04), rope, 0, -1.1, 0);
  // inside: the drowned, looking out from under the rim
  const H = tag(5, J(B, 0, -.22, .16)); A(H, sph(.3), dark, 0, .16, -.1, 0, 0, 0, 1.6, .7, 1.4); A(H, sph(.2), pale, 0, .02, .34, 0, 0, 0, .9, 1.1, .8); A(H, sph(.14), pale2, 0, -.1, .4, 0, 0, 0, .8, .8, .6);
  for (const s of [-1, 1]) { A(H, sph(.05), dark, s * .08, .06, .5, 0, 0, 0, 1.2, 1, .5); A(H, sph(.03), gl, s * .08, .06, .52); } A(H, sph(.05), dark, 0, -.12, .5, 0, 0, 0, 1, 1.6, .5);
  for (let i = 0; i < 5; i++) tag(7, A(H, box(.03, .34 + (i % 2) * .16, .012), i % 2 ? kelp : kelp2, (i - 2) * .08, -.1, .36 - Math.abs(i - 2) * .05, .1, 0, (i - 2) * .12));
  // the clapper, swinging
  const Cl = tag(7, J(B, -.2, -.02, -.2, .25, 0, -.3)); A(Cl, cyl(.03, .03, .3, 5), br2, 0, -.15, 0); A(Cl, sph(.12), br3, 0, -.36, 0);
  // two long arms from under the rim, one with the bell-rope's end
  for (const s of [-1, 1]) { const Sh = tag(s > 0 ? 4 : 3, J(B, s * .5, -.02, .2, -.4, 0, s * .5)), El = tag(s > 0 ? 14 : 13, J(Sh, 0, -.5, 0, -.7, 0, 0)); A(Sh, cyl(.05, .07, .5, 6), pale, 0, -.25, 0); A(Sh, tor(.08, .02), kelp, 0, -.2, 0, UP); A(El, sph(.06), pale2); A(El, cyl(.04, .05, .46, 6), pale2, 0, -.23, 0);
    for (let i = 0; i < 4; i++) A(El, cone(.018, .2, 4), pale2, (i - 1.5) * .035, -.54, .02, PI, 0, (i - 1.5) * .22); if (s > 0) for (let i = 0; i < 3; i++) A(El, tor(.03, .012), mat('#3a3a3a'), 0, -.36 - i * .05, .05, i % 2 ? UP : 0); }
  // what trails from it: a shroud of sea-water and weed, dripping
  for (let i = 0; i < 6; i++) { const t = i / 5; tag(i > 2 ? 6 : 15, A(B, cyl(.5 - t * .42, .56 - t * .44, .18, 9), i % 2 ? wt : mat('#2e6a7a'), Math.sin(i * 1.3) * .05, -.16 - t * .86, Math.cos(i * 1.3) * .05)); }
  ring(7, (a, i) => tag(7, A(B, box(.05, .5 + (i % 3) * .2, .012), i % 2 ? kelp : kelp2, Math.sin(a) * .62, -.36, Math.cos(a) * .62, 0, a, 0)), .2);
  for (let i = 0; i < 6; i++) tag(7, A(g, sph(.035), mat('#9fd8e8', 1), Math.sin(i * 1.9) * .5, .5 - (i % 3) * .16, Math.cos(i * 1.9) * .4, 0, 0, 0, .7, 1.5, .7));
  A(g, cyl(.6, .7, .02, 10), mat('#2e6a7a'), 0, .01, 0); ring(5, (a, i) => A(g, sph(.07), mat('#9fd8e8'), Math.sin(a) * .6, .03, Math.cos(a) * .6, 0, 0, 0, 1, .3, 1));
  return g;
}

Object.assign(BEASTS, {
  'Varro Gilt, the Bandit King': [P({ c1: '#8a1c1c', c2: '#e8bd4c', c3: '#e8bd4c', legs: '#2a2420', boots: '#3a2414', gloves: '#3a2414', skin: SKIN[1], hat: 'tricorn', hatC: '#2a1c14', cape: '#5a1210', capeLen: .78, right: 'cutlass', left: 'dagger', weapK: 1.12, beard: 1.15, hair: '#1a1210', brow: -.28, pauld: .95, pauldC: '#e8bd4c', scar: 1, mouth: 'smirk', wide: 1.06 }, 1.08, varro), 'person'],
  'Kingsroad Brigand': [brigand, 'person', 8],
  'The Drowned Bell': [sized(drownedBell, 2.5), 'wraithlike'],
});
