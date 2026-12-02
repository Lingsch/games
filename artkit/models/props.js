// Props: gathering nodes, crafting stations, furniture, graves, wagons and the rest of the things that stand about.
// Every area has its own style of thing. A STYLE is a palette and a motif; every prop builder takes one, so the same
// headstone is plain grey in the Vale, rune-cut and snow-capped in the North and hung with rope on the coast.
// Furniture takes its shape from the hero's people, comes plain or rich, and its wood and cloth from the area the house is in.
// PROPS[kind] = [(style, v, o) => model, variants]. propkit (in beastkit.js) picks style by zone and variant by id.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, fac } from './people.js';
const octa = r => fac(new THREE.OctahedronGeometry(r)), dod = r => fac(new THREE.DodecahedronGeometry(r)), PI = Math.PI, UP = PI / 2;
const ring = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * PI * 2, i); };
const rnd = seed => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

export const STYLES = {
  vale: { wood: '#7a5a3a', wood2: '#5a4028', stone: '#8e887c', stone2: '#6a655c', metal: '#74809a', cloth: '#5a6a4a', accent: '#c0392b', glow: '#ffd27a', dress: 'moss' },
  north: { wood: '#5a4a3a', wood2: '#3a2e24', stone: '#9aa8b8', stone2: '#6a7a8a', metal: '#8a9aaa', cloth: '#3a4a7a', accent: '#9fd8f0', glow: '#9fe8ff', dress: 'snow', motif: 'rune' },
  coast: { wood: '#8a7a62', wood2: '#5a5044', stone: '#7a8a8a', stone2: '#5a6a6a', metal: '#5a8a78', cloth: '#2a5a9a', accent: '#f0d8c0', glow: '#7dffe0', dress: 'sea', motif: 'rope' },
  ash: { wood: '#3a3430', wood2: '#2a2420', stone: '#5a5654', stone2: '#3a3634', metal: '#3a3a3a', cloth: '#5a1210', accent: '#ff8a3a', glow: '#ff8a3a', dress: 'ember', motif: 'iron' },
  grave: { wood: '#3a2e3a', wood2: '#2a2030', stone: '#8a8496', stone2: '#5a5466', metal: '#5a5a6a', cloth: '#3a2a4a', accent: '#b9a6ff', glow: '#b9a6ff', dress: 'bone', motif: 'bone' },
};
const ZONE_STYLE = [[/north|kald|glacier|winter|white|frost|rime|ice/, 'north'], [/coast|sea|reach|brine|wreck|fleet|tide|harbo/, 'coast'], [/waste|kiln|slag|ash|forge|caldera|fire/, 'ash'], [/cata|ossuar|hush|belfry|crypt|between|grave|barrow|cathedral|gaol/, 'grave']];
export const styleOf = zone => { for (const [re, s] of ZONE_STYLE) if (re.test(zone || '')) return s; return 'vale'; };

// what the land does to a thing left standing in it
function dress(g, S, pts, r) { const d = S.dress;
  pts.forEach(([x, y, z, k = 1], i) => {
    if (d === 'snow') A(g, sph(.2 * k), mat('#ffffff'), x, y, z, 0, 0, 0, 1.3, .4, 1.2);
    else if (d === 'moss') { A(g, sph(.17 * k), mat(i % 2 ? '#5a7a3a' : '#6a9a44'), x, y, z, 0, 0, 0, 1.3, .45, 1.2); if (i % 2) for (let j = 0; j < 3; j++) A(g, sph(.03), mat(j ? '#fff3c4' : '#ffd0e0'), x + (j - 1) * .07, y + .08, z + .05); }
    else if (d === 'sea') { if (i % 2) for (let j = 0; j < 3; j++) A(g, cone(.04, .07, 5), mat('#c8c8b8'), x + (j - 1) * .07, y - .02, z + .02, r() * 1, 0, r() * 1); else tag(7, A(g, box(.07, .4, .012), mat('#3a6a4a'), x, y - .16, z + .04, .1, 0, .2)); }
    else if (d === 'ember') { A(g, box(.03, .22, .02), mat(S.glow, 1), x, y - .1, z + .02, 0, 0, i % 2 ? .5 : -.5); if (i % 2) tag(7, A(g, octa(.03), mat('#ffb347', 1), x, y + .14, z)); }
    else if (d === 'bone') { A(g, cyl(.02, .02, .22, 4), mat('#e6dcc2'), x, y, z + .03, 0, 0, i % 2 ? 1.2 : -.6); if (i % 3 === 0) { A(g, sph(.07), mat('#e6dcc2'), x + .1, y, z + .04); for (const s of [-1, 1]) A(g, sph(.015), mat('#1a1410'), x + .1 + s * .025, y + .01, z + .1); } }
  }); }

// ---- an ore vein: an outcrop of the land's own rock with the ore showing, bright enough to find
const ORE = { orecopper: ['#e08a3a', '#ffb870'], oreiron: ['#8a94a8', '#d8e0f0'], oresilver: ['#e4e8f4', '#ffffff'] };
export function vein(S, v, o = {}) {
  const g = new THREE.Group(), r = rnd(v + 3), st = mat(S.stone), st2 = mat(S.stone2), oc = ORE[o.ore || 'orecopper'], om = mat(oc[0]), og = mat(oc[1], 1), n = 3 + (v % 3);
  A(g, dod(.7), st2, 0, .3, 0, 0, v, 0, 1.3, .7, 1.1); const tops = [];
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + v, R = .34 + r() * .2, h = .6 + r() * .7; A(g, dod(.4), i % 2 ? st : st2, Math.sin(a) * R, h * .5, Math.cos(a) * R, r() * .4, a, r() * .4, .8 + r() * .3, h * 1.5, .8 + r() * .3); tops.push([Math.sin(a) * R, h * .95, Math.cos(a) * R]); }
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + v, R = .3 + r() * .4, y = .2 + r() * .8; A(g, octa(.17 + r() * .1), om, Math.sin(a) * R, y, Math.cos(a) * R + .05, r() * 2, a, 0, 1, 1.3, 1); if (i % 2) tag(7, A(g, octa(.08), og, Math.sin(a) * (R + .1), y + .16, Math.cos(a) * (R + .1) + .05)); }
  for (let i = 0; i < 4; i++) A(g, box(.09, .6, .05), om, Math.sin(i * 2.1 + v) * .5, .5, Math.cos(i * 2.1 + v) * .5, 0, i * 2.1 + v, .4);
  for (let i = 0; i < 3; i++) tag(7, A(g, octa(.035), og, Math.sin(i * 2.3) * .7, 1.1 + i * .22, Math.cos(i * 2.3) * .5));
  dress(g, S, tops, r); return g;
}

// ---- a grave marker: eight of them, cut the way this land cuts stone
export function headstone(S, v) {
  const g = new THREE.Group(), r = rnd(v + 11), st = mat(S.stone), st2 = mat(S.stone2), wd = mat(S.wood), ac = mat(S.accent, S.motif === 'rune' ? 1 : 0), lean = (r() - .5) * .3, pts = [];
  A(g, sph(.6), mat(shade(S.stone2, .8)), 0, .02, .3, 0, 0, 0, 1, .16, 1.5);
  const B = J(g, 0, 0, 0, (r() - .5) * .16, (r() - .5) * .3, lean), k = v % 8;
  if (k === 0) { A(B, box(.7, 1.0, .18), st, 0, .5, 0); A(B, cyl(.35, .35, .18, 10), st, 0, 1.0, 0, UP); pts.push([0, 1.34, 0]); }
  else if (k === 1) { A(B, box(.2, 1.5, .18), st, 0, .75, 0); A(B, box(.8, .2, .18), st, 0, 1.05, 0); A(B, box(.5, .14, .4), st2, 0, .07, 0); pts.push([0, 1.5, 0], [.34, 1.16, 0]); }
  else if (k === 2) { A(B, cyl(.16, .26, 1.6, 4), st, 0, .8, 0, 0, PI / 4, 0); A(B, cone(.2, .3, 4), st2, 0, 1.74, 0, 0, PI / 4, 0); A(B, box(.6, .2, .6), st2, 0, .1, 0); pts.push([0, 1.86, 0]); }
  else if (k === 3) { A(B, box(.7, .6, .18), st, 0, .3, 0); A(B, box(.4, .3, .18), st, -.14, .7, 0, 0, 0, .3); A(g, box(.5, .16, .3), st2, .5, .08, .3, 0, .6, .1); pts.push([-.1, .86, 0], [.5, .18, .3]); }
  else if (k === 4) { A(B, box(.8, 1.2, .2), st, 0, .6, 0); A(B, cone(.57, .3, 4), st, 0, 1.35, 0, 0, PI / 4, 0, 1, 1, .26); A(B, box(.9, .1, .24), st2, 0, 1.2, 0); pts.push([0, 1.5, 0], [-.4, 1.26, 0]); }
  else if (k === 5) { for (const s of [-1, 1]) { A(B, box(.44, .8 + s * .1, .16), s > 0 ? st : st2, s * .3, .4 + s * .05, 0, 0, 0, s * .06); A(B, cyl(.22, .22, .16, 8), s > 0 ? st : st2, s * .3, .8 + s * .1, 0, UP); pts.push([s * .3, 1.04 + s * .1, 0]); } }
  else if (k === 6) { A(B, box(.12, 1.3, .1), wd, 0, .65, 0); A(B, box(.7, .12, .1), wd, 0, .95, 0, 0, 0, .06); A(B, box(.5, .3, .06), mat(S.wood2), 0, .6, .06); pts.push([0, 1.3, 0]); }
  else { for (let i = 0; i < 7; i++) A(B, dod(.24 - (i > 3 ? .06 : 0)), i % 2 ? st : st2, Math.sin(i * 1.3) * (i > 3 ? .12 : .3), i > 3 ? .5 + (i - 4) * .22 : .16, Math.cos(i * 1.3) * (i > 3 ? .1 : .26), i, i, 0, 1, .8, 1); pts.push([0, 1.04, 0]); }
  // the land's own cut
  const y = k === 3 || k === 7 ? .34 : .62;
  if (S.motif === 'rune') for (let i = 0; i < 3; i++) A(B, box(.04, .14, .02), ac, (i - 1) * .12, y + (i % 2) * .05, .1, 0, 0, i % 2 ? .4 : -.4);
  else if (S.motif === 'rope') { A(B, tor(.2, .03), mat('#a89a78'), 0, y, .08, 0, 0, 0, 1, 1, .5); A(B, box(.03, .2, .02), mat(S.metal), 0, y - .26, .1); A(B, tor(.07, .02, PI), mat(S.metal), 0, y - .34, .1, 0, 0, PI); }
  else if (S.motif === 'iron') { A(B, box(.5, .06, .22), mat(S.metal), 0, y - .2, 0); for (let i = 0; i < 3; i++) A(B, cone(.03, .2, 4), mat(S.metal), (i - 1) * .2, k === 3 ? .7 : 1.2 + (i === 1 ? .2 : 0), 0); }
  else if (S.motif === 'bone') { A(B, sph(.09), mat('#e6dcc2'), 0, y + .05, .11, 0, 0, 0, 1, 1.1, .5); for (const s of [-1, 1]) { A(B, sph(.02), mat(S.glow, 1), s * .035, y + .07, .16); A(B, cyl(.015, .015, .26, 4), mat('#e6dcc2'), 0, y - .12, .11, 0, 0, s * .8); } }
  else { A(B, box(.3, .03, .02), st2, 0, y + .06, .1); A(B, box(.22, .03, .02), st2, 0, y - .04, .1); if (v % 2) { A(g, cyl(.03, .035, .12, 6), mat('#f4e8c8'), .34, .06, .34); tag(7, A(g, cone(.02, .06, 4), mat(S.glow, 1), .34, .16, .34)); } else for (let i = 0; i < 3; i++) A(g, sph(.04), mat(i ? '#ffd0e0' : '#fff3c4'), -.3 + i * .06, .08, .36); }
  dress(g, S, pts, r); return g;
}

// ---- a bed. Shape by people, plain or rich, wood and cloth by the area the house stands in
export const PEOPLES = ['human', 'varr', 'grael', 'sallow'];
export function bed(S, v, o = {}) {
  const g = new THREE.Group(), P = o.people || 'human', rich = o.rich, gold = mat('#e8bd4c'), W = 1.4, L = 2.3;
  const cloth = mat(rich ? shade(S.cloth, 1.1) : shade(S.cloth, .85)), sheet = mat(rich ? '#f4f0e8' : '#d8cfc0'), pil = mat(rich ? '#ffffff' : '#e4dcc8');
  if (P === 'human') { const wd = mat(S.wood), wd2 = mat(S.wood2);
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { A(g, box(.16, rich ? 1.5 : (z < 0 ? 1.1 : .7), .16), wd2, x * W / 2, (rich ? 1.5 : (z < 0 ? 1.1 : .7)) / 2, z * L / 2); if (rich) A(g, sph(.11), gold, x * W / 2, 1.56, z * L / 2); }
    A(g, box(W, .2, L), wd, 0, .4, 0); A(g, box(W, .7, .1), wd, 0, .8, -L / 2); A(g, box(W, .36, .1), wd, 0, .56, L / 2); A(g, box(W - .16, .16, L - .2), sheet, 0, .58, 0); A(g, box(W - .1, .14, L * .62), cloth, 0, .62, L * .16);
    A(g, box(.5, .14, .34), pil, -.3, .7, -L * .36); A(g, box(.5, .14, .34), pil, .3, .7, -L * .36);
    if (rich) { A(g, box(W + .2, .06, L + .2), mat(S.cloth), 0, 1.5, 0); for (const x of [-1, 1]) A(g, box(.04, .9, L), mat(shade(S.cloth, .8)), x * (W / 2 + .06), 1.02, 0); A(g, box(W - .1, .03, .1), gold, 0, .7, L * .46); A(g, octa(.08), mat(S.accent), 0, 1.2, -L / 2 + .06, 0, 0, 0, 1, 1, .4); }
    else { A(g, box(W - .1, .03, .12), mat(S.accent), 0, .7, L * .2); for (let i = 0; i < 3; i++) A(g, box(.3, .02, .3), mat(i % 2 ? S.accent : shade(S.cloth, 1.3)), -.4 + i * .4, .7, L * .34); } }
  else if (P === 'varr') { const wd = mat(shade(S.wood, .8)), hide = mat('#8a6a48'), fur = mat(rich ? '#e4dcc8' : '#6a5a48'), horn = mat('#e6dcc2');
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, cyl(.13, .16, .5, 6), wd, x * W / 2, .25, z * L / 2 * .9);
    A(g, box(W + .1, .22, L), wd, 0, .5, 0); A(g, box(W - .1, .12, L - .2), hide, 0, .66, 0); for (let i = 0; i < 6; i++) A(g, sph(.3), fur, (i % 2 ? .28 : -.28), .74, -.2 + Math.floor(i / 2) * .5, 0, 0, 0, 1.2, .3, 1);
    A(g, box(W + .1, .9, .14), wd, 0, .95, -L / 2); for (const s of [-1, 1]) { A(g, tor(.34, .07, PI * .7), horn, s * .5, 1.42, -L / 2, 0, 0, s > 0 ? -.3 : PI * .4); if (rich) A(g, tor(.07, .02), gold, s * .5, 1.2, -L / 2 + .08); }
    A(g, sph(.22), fur, 0, .76, -L * .36, 0, 0, 0, 1.6, .5, 1); if (rich) { A(g, sph(.5), mat('#c8a060'), 0, .78, L * .3, 0, 0, 0, 1.3, .2, 1); for (let i = 0; i < 5; i++) A(g, cone(.035, .12, 4), horn, -W / 2 + .1 + i * .3, 1.46, -L / 2); } else A(g, box(W, .04, .1), mat(S.accent), 0, .64, L * .3); }
  else if (P === 'grael') { const st = mat(S.stone), st2 = mat(S.stone2), em = mat('#ff8a3a', 1), ir = mat('#3a3a3a');
    A(g, box(W + .2, .5, L + .1), st2, 0, .25, 0); A(g, box(W, .14, L - .1), st, 0, .57, 0); A(g, box(W + .2, 1.0, .24), st, 0, .9, -L / 2); A(g, box(W - .2, .1, L * .6), cloth, 0, .66, L * .14); A(g, box(.8, .12, .3), st, 0, .7, -L * .36);
    for (let i = 0; i < (rich ? 5 : 2); i++) A(g, box(.05, .5, .02), em, -.4 + i * (rich ? .2 : .8), 1.0, -L / 2 + .13, 0, 0, i % 2 ? .3 : -.3); for (const s of [-1, 1]) A(g, box(.04, .04, L * .8), em, s * (W / 2 + .11), .3, 0);
    if (rich) { for (const s of [-1, 1]) { A(g, cyl(.14, .18, 1.5, 6), st2, s * (W / 2 + .2), .75, -L / 2); A(g, cyl(.16, .1, .12, 6), ir, s * (W / 2 + .2), 1.56, -L / 2); tag(7, A(g, cone(.08, .2, 5), em, s * (W / 2 + .2), 1.72, -L / 2)); } A(g, box(W, .04, .12), gold, 0, .72, L * .4); } else A(g, box(.5, .04, .5), ir, 0, .6, L * .45); }
  else { const wd = mat('#d8d4cc'), wd2 = mat('#a8a49c'), gl = mat('#e8ffb0', 1), sil = mat('#c9d2e0');
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(g, cyl(.04, .06, rich ? 1.9 : .6, 6), wd2, x * W / 2, (rich ? 1.9 : .6) / 2, z * L / 2);
    A(g, box(W, .1, L), wd, 0, .5, 0); A(g, box(W - .1, .12, L - .14), sheet, 0, .6, 0); A(g, box(W - .06, .1, L * .6), mat(shade(S.cloth, 1.2)), 0, .64, L * .16); A(g, sph(.2), pil, 0, .72, -L * .36, 0, 0, 0, 1.8, .4, 1);
    A(g, tor(W / 2, .04, PI), wd2, 0, .6, -L / 2, 0, 0, 0, 1, 1.5, 1); const Lm = tag(7, J(g, W / 2 + .2, 0, -L / 2 + .2)); A(Lm, cyl(.02, .04, 1.2, 5), sil, 0, .6, 0); A(Lm, sph(.1), gl, 0, 1.26, 0);
    if (rich) { for (const x of [-1, 1]) for (let i = 0; i < 4; i++) A(g, box(.012, 1.3, .3), mat('#e4f0ee'), x * W / 2, 1.2, -L / 2 + .3 + i * .56); A(g, tor(W / 2, .03), sil, 0, 1.9, 0, UP, 0, 0, 1, L / W, 1); for (let i = 0; i < 4; i++) tag(7, A(g, octa(.04), gl, (i % 2 ? .5 : -.5), 1.7, -.8 + i * .5)); } else A(g, box(W, .03, .1), sil, 0, .66, L * .4); }
  return g;
}

export const PROPS = {
  orecopper: [(S, v) => vein(S, v, { ore: 'orecopper' }), 3], oreiron: [(S, v) => vein(S, v, { ore: 'oreiron' }), 3], oresilver: [(S, v) => vein(S, v, { ore: 'oresilver' }), 3],
  headstone: [headstone, 8], furn_bed: [bed, 1],
};
// for the sample page: name -> model
export const PROP_SAMPLES = {};
for (const s of ['vale', 'north', 'coast', 'ash', 'grave']) PROP_SAMPLES['Copper vein (' + s + ')'] = () => vein(STYLES[s], 1, { ore: 'orecopper' });
PROP_SAMPLES['Silver vein (north)'] = () => vein(STYLES.north, 2, { ore: 'oresilver' });
for (let v = 0; v < 8; v++) PROP_SAMPLES['Headstone ' + (v + 1) + ' (vale)'] = () => headstone(STYLES.vale, v);
for (const s of ['north', 'coast', 'ash', 'grave']) for (const v of [0, 1]) PROP_SAMPLES['Headstone ' + (v + 1) + ' (' + s + ')'] = () => headstone(STYLES[s], v);
for (const p of PEOPLES) for (const rich of [0, 1]) PROP_SAMPLES['Bed, ' + p + (rich ? ' rich' : ' plain')] = () => bed(STYLES.vale, 0, { people: p, rich });
PROP_SAMPLES['Bed, human rich (north)'] = () => bed(STYLES.north, 0, { people: 'human', rich: 1 }); PROP_SAMPLES['Bed, human plain (coast)'] = () => bed(STYLES.coast, 0, { people: 'human', rich: 0 });
