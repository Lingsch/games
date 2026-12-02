// The kit every prop is built from: the area styles, what each land does to a thing left standing in it (dress),
// each land's own mark (motif), and the small parts props share (barrels, crates, books, candles, flames).
// Every area has its own style of thing: a STYLE is a palette, a dress and a motif, and every prop builder takes one.
import { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, fac } from './people.js';
export { THREE, A, J, tag, mat, shade, sph, cyl, cone, box, tor, lathe, dome, fac };
export const octa = r => fac(new THREE.OctahedronGeometry(r)), dod = r => fac(new THREE.DodecahedronGeometry(r)), ico = r => fac(new THREE.IcosahedronGeometry(r)), PI = Math.PI, UP = PI / 2;
export const ring = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * PI * 2, i); };
export const rnd = seed => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
export const Gp = () => new THREE.Group();
export const arc = (r, h, n = 10, a0 = 0, a = PI) => fac(new THREE.CylinderGeometry(r, r, h, n, 1, false, a0, a));
export const BONE = '#e6dcc2', GOLD = '#e8bd4c', SILV = '#c9d2e0', DARK = '#1a1410', PAPER = '#efe4c4';

const ST = (wood, wood2, stone, stone2, metal, cloth, accent, glow, leaf, dress, motif) => ({ wood, wood2, stone, stone2, metal, cloth, accent, glow, leaf, dress, motif });
export const STYLES = {
  vale: ST('#7a5a3a', '#5a4028', '#8e887c', '#6a655c', '#74809a', '#5a6a4a', '#c0392b', '#ffd27a', '#5a8a3a', 'moss', 'leaf'),      // the green Vale
  weald: ST('#5a4a2e', '#3a3020', '#6a7062', '#4a5046', '#5a6a5a', '#3a5a34', '#d8a23a', '#b8ff7a', '#2e6a34', 'fern', 'knot'),     // the deep wood
  marsh: ST('#5a5440', '#3a362a', '#6a7068', '#4a5048', '#6a7a6a', '#4a5a5a', '#c8d8a0', '#c8ffb0', '#5a7a4a', 'reed', 'bell'),     // the Hush
  ash: ST('#3a3430', '#2a2420', '#5a5654', '#3a3634', '#3a3a3a', '#5a1210', '#ff8a3a', '#ff8a3a', '#4a3a30', 'ember', 'iron'),      // the Kiln
  coast: ST('#8a7a62', '#5a5044', '#7a8a8a', '#5a6a6a', '#5a8a78', '#2a5a9a', '#f0d8c0', '#7dffe0', '#4a8a5a', 'sea', 'rope'),      // the coast
  grave: ST('#3a2e3a', '#2a2030', '#8a8496', '#5a5466', '#5a5a6a', '#3a2a4a', '#b9a6ff', '#b9a6ff', '#4a4a3a', 'bone', 'bone'),     // the Wastes
  north: ST('#5a4a3a', '#3a2e24', '#9aa8b8', '#6a7a8a', '#8a9aaa', '#3a4a7a', '#9fd8f0', '#9fe8ff', '#2e5a4a', 'snow', 'rune'),     // Kaldmark and the Frostcrown
  crown: ST('#6a4a34', '#4a3020', '#c8c0b0', '#989082', '#b8a060', '#7a1a2a', '#e8bd4c', '#ffe08a', '#4a7a3a', 'gilt', 'crown'),    // the Crownlands
  deep: ST('#4a4458', '#2e2a3a', '#4a4a5c', '#2e2e3c', '#6a7a9a', '#2a3a6a', '#7ab8ff', '#7ad8ff', '#3a6a7a', 'cap', 'star'),       // the Deep
  sky: ST('#c8b890', '#a89870', '#e8e8f0', '#b8bcd0', '#d8b24a', '#4a8ad8', '#ffd23a', '#fff0a0', '#6ab07a', 'cloud', 'sun'),       // the sky islands
  void: ST('#2a2230', '#1a1420', '#3a3444', '#22202c', '#4a4458', '#3a1a5a', '#b07aff', '#c88aff', '#3a3048', 'shard', 'eye'),      // the Wound, the March, the Throat
  lamp: ST('#3a3028', '#241c18', '#4a4648', '#2e2c30', '#b8903a', '#5a3a1a', '#ffb84a', '#ffd27a', '#3a3a2a', 'wick', 'lamp'),      // the Lampless Reach to the Great Lamp
  dusk: ST('#4a5a5a', '#2e3a3c', '#5a7078', '#3a4a52', '#b8a05a', '#1a5a6a', '#d8f0e8', '#8affe0', '#2a7a6a', 'sea', 'pearl'),      // the Dusk Hollows
  moon: ST('#8a8a98', '#5a5a6a', '#b8bcc8', '#8a8e9c', '#c9d2e0', '#5a4a8a', '#d8e0ff', '#b07aff', '#7a8a9a', 'silver', 'moon'),    // the moon lands
  ember: ST('#2e2624', '#1e1816', '#3a3030', '#221c1c', '#a86a3a', '#8a2a12', '#ffb347', '#ff7a2a', '#3a2a24', 'ember', 'flame'),   // the Ember Isles
  night: ST('#4a3a34', '#2e2420', '#6a6a78', '#4a4a58', '#5a5a6a', '#2a2a4a', '#8a9ac8', '#9ab8ff', '#2e4a3a', 'soot', 'crown'),    // Corrandel by night
  market: ST('#5a3a5a', '#3a2440', '#6a6078', '#4a4258', '#c8a04a', '#6a2a7a', '#ffd27a', '#ffe8a0', '#4a6a5a', 'jar', 'wing'),     // the Night Market
  steppe: ST('#8a6a44', '#5a4028', '#9a9080', '#6a6254', '#7a6a5a', '#a0502a', '#e6dcc2', '#ffcf6a', '#b8a85a', 'grass', 'horn'),   // the Giants' Steppe
  brass: ST('#6a5a3a', '#4a3e28', '#7a7884', '#56545e', '#c8a04a', '#2a3a6a', '#e8f0ff', '#bfe6ff', '#5a6a5a', 'star', 'star'),     // the Observatory
};
for (const k in STYLES) STYLES[k].id = k;
// every land, dungeon and raid, by the area it belongs to (x_ and h_ are the hard versions of the same places)
const LANDS = {
  vale: 'vale catacombs mines cellars12 folly12 house ghall plot bg_ctf bg_hold bg_hold12 bg_war keep grove', weald: 'weald hollowoak12', marsh: 'hush belfry12', ash: 'kiln slagpits12',
  coast: 'coast brinevaults bonewhale undercroft12 fleet teeth shrine', grave: 'wastes cathedral between gaol ossuary', north: 'north kaldkeep glaciertomb wintercrown xf13 whitethrone tithecells',
  crown: 'crown ashmanor undercity gilded spire', deep: 'deep door starless hollowtemple echovault', sky: 'sky1 sky2 sky3 thunderthrone galeforge stormspire prismcourt prismvault sunpalace stargate unmaking greatlens',
  void: 'xw13 undergate hollowspine xm13 lightlesscath shadowcourt xt13 throat heartless', lamp: 'lr14 glutted blindabbey sf14 scoutwreck scoutheart mf14 anvil cradle gl14 greatlamp lampthroat', dusk: 'dh14 drownedchoir lamphouse',
  moon: 'cv15 faultbelow fallenkeep ht15 broodnest warmdeep mr15 moonwardeye lanternvault sh15 tether undershell wh15 wakingheart moonhold', ember: 'ei16 drownedfire16 firetemple16', night: 'co16 undercroft16 lightless16',
  market: 'nm16 kepthoard16 brokerhouse16', steppe: 'gs16 thunderroad16 drovecamp16', brass: 'os16 burninglens16 orrery16',
};
const ZS = {}; for (const s in LANDS) for (const z of LANDS[s].split(' ')) ZS[z] = s;
const GUESS = [[/north|kald|glacier|winter|white|frost|rime|ice/, 'north'], [/coast|sea|reach|brine|wreck|fleet|tide|harbo/, 'coast'], [/kiln|slag|ash|forge|caldera/, 'ash'], [/cata|ossuar|crypt|grave|barrow|cathedral|gaol/, 'grave'], [/sky|storm|sun|star/, 'sky']];
export const styleOf = zone => { const z = String(zone || '').replace(/^[xh]_/, ''); if (ZS[z]) return ZS[z]; for (const [re, s] of GUESS) if (re.test(z)) return s; return 'vale'; };

// ---- small shared parts
export const flame = (g, x, y, z, s = 1, c = '#ff8a3a', c2 = '#ffd27a') => { const f = tag(7, J(g, x, y, z)); A(f, cone(.1 * s, .34 * s, 6), mat(c, 1), 0, .17 * s, 0); A(f, cone(.055 * s, .22 * s, 5), mat(c2, 1), .01 * s, .13 * s, .02 * s); return f; };
export const candle = (g, x, y, z, h = .2, lit = 1, c = '#f4ecd8', gl = '#ffd27a', r = .035) => { A(g, cyl(r, r * 1.15, h, 6), mat(c), x, y + h / 2, z); if (lit) flame(g, x, y + h, z, r * 9, '#ffb347', gl); else A(g, cyl(.006, .006, .04, 3), mat(DARK), x, y + h + .02, z); };
export const barrel = (g, S, x, y, z, r = .3, h = .7, rx = 0, rz = 0, ry = 0) => { const b = J(g, x, y, z, rx, ry, rz); A(b, lathe([[r * .8, -h / 2], [r, -h * .2], [r, h * .2], [r * .8, h / 2]], 10), mat(S.wood));
  for (const s of [-1, 1]) { A(b, tor(r * .95, .025), mat(S.metal), 0, s * h * .26, 0, UP); A(b, cyl(r * .79, r * .79, .03, 10), mat(S.wood2), 0, s * h * .49, 0); } return b; };
export const crate = (g, S, x, y, z, s = .5, ry = 0, rz = 0) => { const b = J(g, x, y + s / 2, z, 0, ry, rz); A(b, box(s, s, s), mat(S.wood)); for (const k of [-1, 1]) { A(b, box(s * 1.04, s * .12, s * 1.04), mat(S.wood2), 0, k * s * .42, 0); A(b, box(s * .12, s * .9, s * 1.04), mat(S.wood2), k * s * .44, 0, 0); } return b; };
export const sack = (g, x, y, z, s = .3, c = '#b8a070') => { A(g, sph(s), mat(c), x, y + s * .8, z, 0, 0, 0, 1, .85, .9); A(g, cone(s * .3, s * .4, 6), mat(shade(c, .8)), x, y + s * 1.62, z, PI); };
export const book = (g, x, y, z, c = '#7a2a2a', w = .3, ry = 0, rx = 0, rz = 0) => { const b = J(g, x, y, z, rx, ry, rz); A(b, box(w, .07, w * 1.3), mat(c)); A(b, box(w * .92, .05, w * 1.24), mat(PAPER), .012, 0, 0); A(b, box(w, .072, .03), mat(shade(c, .7)), 0, 0, -w * .64); return b; };
export const openBook = (g, x, y, z, s = 1, c = '#7a2a2a', rx = -.35, ry = 0) => { const b = J(g, x, y, z, rx, ry, 0); A(b, box(.56 * s, .04 * s, .4 * s), mat(c));
  for (const k of [-1, 1]) { A(b, box(.25 * s, .05 * s, .36 * s), mat(PAPER), k * .135 * s, .03 * s, 0, 0, 0, k * -.08); for (let i = 0; i < 3; i++) A(b, box(.17 * s, .006, .014 * s), mat('#8a7a5a'), k * .135 * s, .058 * s, -.1 * s + i * .09 * s, 0, 0, k * -.08); } return b; };
export const paper = (g, x, y, z, w = .26, h = .34, rx = 0, ry = 0, rz = 0, c = PAPER) => { const p = J(g, x, y, z, rx, ry, rz); A(p, box(w, h, .012), mat(c)); for (let i = 0; i < 4; i++) A(p, box(w * .7, .012, .016), mat('#6a5a44'), 0, h * .3 - i * h * .18, 0); return p; };
export const rock = (g, S, x, y, z, r, i = 0, sy = .8, sx = 1) => A(g, dod(r), mat(i % 2 ? S.stone : S.stone2), x, y, z, i * 1.3, i * 2.1, i * .7, sx, sy, 1);
export const mound = (g, c, x, z, r, h) => A(g, sph(r), mat(c), x, 0, z, 0, 0, 0, 1, h / r, 1);
export const lorelight = (g, y, x = 0, z = 0) => tag(7, A(g, octa(.09), mat('#ffd34d', 1), x, y, z));
export const wheel = (g, S, x, y, z, r = .55, rz = 0, rx = 0) => { const w = J(g, x, y, z, rx, 0, rz); A(w, tor(r, r * .1), mat(S.wood2), 0, 0, 0, 0, UP); A(w, cyl(r * .16, r * .16, .16, 8), mat(S.metal), 0, 0, 0, 0, 0, UP); for (let i = 0; i < 4; i++) A(w, box(.04, r * 1.9, .05), mat(S.wood), 0, 0, 0, i * PI / 4, 0, 0); return w; };
export const lantern = (g, S, x, y, z, s = 1, lit = 1) => { const l = J(g, x, y, z); A(l, box(.2 * s, .26 * s, .2 * s), mat(lit ? S.glow : '#3a3a40', lit ? 1 : 0)); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) A(l, box(.03 * s, .28 * s, .03 * s), mat(S.metal), a * .1 * s, 0, b * .1 * s);
  A(l, cone(.19 * s, .12 * s, 4), mat(S.metal), 0, .2 * s, 0, 0, PI / 4, 0); A(l, box(.26 * s, .03 * s, .26 * s), mat(S.metal), 0, -.14 * s, 0); A(l, tor(.05 * s, .012 * s), mat(S.metal), 0, .3 * s, 0); return l; };

// ---- what the land does to a thing left standing in it. pts = [[x, y, z, size]]
export function dress(g, S, pts, r = Math.random) { const d = S.dress;
  pts.forEach(([x, y, z, k = 1], i) => {
    if (d === 'snow') A(g, sph(.2 * k), mat('#ffffff'), x, y, z, 0, 0, 0, 1.3, .4, 1.2);
    else if (d === 'moss') { A(g, sph(.17 * k), mat(i % 2 ? '#5a7a3a' : '#6a9a44'), x, y, z, 0, 0, 0, 1.3, .45, 1.2); if (i % 2) for (let j = 0; j < 3; j++) A(g, sph(.03), mat(j ? '#fff3c4' : '#ffd0e0'), x + (j - 1) * .07, y + .08, z + .05); }
    else if (d === 'fern') { for (let j = 0; j < 4; j++) A(g, cone(.05 * k, .34 * k, 4), mat(j % 2 ? '#3a7a3a' : '#2e6a34'), x + Math.sin(j * 1.6) * .1, y + .08, z + Math.cos(j * 1.6) * .1, Math.cos(j * 1.6) * .9, 0, -Math.sin(j * 1.6) * .9);
      if (i % 2) { A(g, cyl(.02, .025, .1, 5), mat('#e8e0cc'), x + .12, y + .05, z + .06); A(g, dome(.06), mat('#c0392b'), x + .12, y + .1, z + .06); A(g, sph(.014), mat('#ffffff'), x + .13, y + .15, z + .08); } }
    else if (d === 'reed') for (let j = 0; j < 3; j++) { const X = x + (j - 1) * .07, h = .4 + j * .1; A(g, cyl(.01, .012, h, 4), mat('#6a7a4a'), X, y + h / 2, z + j * .03, 0, 0, (j - 1) * .12); A(g, cyl(.025, .025, .12, 5), mat('#4a3a2a'), X + (j - 1) * .05, y + h, z + j * .03); }
    else if (d === 'sea') { if (i % 2) for (let j = 0; j < 3; j++) A(g, cone(.04, .07, 5), mat('#c8c8b8'), x + (j - 1) * .07, y - .02, z + .02, r() * 1, 0, r() * 1); else tag(7, A(g, box(.07, .4, .012), mat('#3a6a4a'), x, y - .16, z + .04, .1, 0, .2)); }
    else if (d === 'ember') { A(g, box(.03, .22, .02), mat(S.glow, 1), x, y - .1, z + .02, 0, 0, i % 2 ? .5 : -.5); if (i % 2) tag(7, A(g, octa(.03), mat('#ffb347', 1), x, y + .14, z)); }
    else if (d === 'bone') { A(g, cyl(.02, .02, .22, 4), mat(BONE), x, y, z + .03, 0, 0, i % 2 ? 1.2 : -.6); if (i % 3 === 0) { A(g, sph(.07), mat(BONE), x + .1, y, z + .04); for (const s of [-1, 1]) A(g, sph(.015), mat(DARK), x + .1 + s * .025, y + .01, z + .1); } }
    else if (d === 'gilt') { for (let j = 0; j < 3; j++) A(g, sph(.06 * k), mat(j % 2 ? '#3a6a3a' : '#4a7a3a'), x + (j - 1) * .08, y - j * .05, z + .04, 0, 0, j, 1, .6, .4); if (i % 2) A(g, sph(.03), mat(GOLD), x, y + .04, z + .05); }
    else if (d === 'cap') for (let j = 0; j < 2; j++) { const X = x + (j ? .09 : -.05), h = .1 + j * .06; A(g, cyl(.015, .02, h, 5), mat('#c8d0e0'), X, y + h / 2, z + .03); tag(7, A(g, dome(.05 + j * .02), mat(S.glow, 1), X, y + h, z + .03)); }
    else if (d === 'cloud') { for (let j = 0; j < 2; j++) A(g, sph(.13 * k), mat('#ffffff'), x + (j ? .12 : -.06), y - .02, z + .03, 0, 0, 0, 1.2, .6, 1); if (i % 2) tag(7, A(g, octa(.028), mat(S.glow, 1), x, y + .16, z)); }
    else if (d === 'shard') { A(g, sph(.1 * k), mat('#1a1420'), x, y, z, 0, 0, 0, 1.2, .4, 1.1); tag(7, A(g, octa(.05), mat(S.glow, 1), x, y + .2, z, 0, 0, 0, .7, 1.8, .7)); }
    else if (d === 'wick') { A(g, sph(.1 * k), mat('#1a1614'), x, y, z, 0, 0, 0, 1.3, .3, 1.1); if (i % 2) candle(g, x, y + .02, z, .09, 1, '#e8d8a8', S.glow, .03); }
    else if (d === 'silver') { A(g, box(.025, .26, .02), mat('#f0f4ff', 1), x, y - .12, z + .03, 0, 0, i % 2 ? .4 : -.4); A(g, sph(.035), mat(SILV), x, y + .03, z + .02); }
    else if (d === 'soot') { A(g, sph(.11 * k), mat('#1a1a20'), x, y, z, 0, 0, 0, 1.3, .3, 1.1); if (i % 2) candle(g, x, y + .02, z, .08, 0, '#c8c0a8', S.glow, .03); }
    else if (d === 'jar') { A(g, cyl(.045, .045, .09, 7), mat(S.glow, 1), x, y + .05, z + .03); A(g, cyl(.05, .05, .02, 7), mat('#6a4a2a'), x, y + .105, z + .03); }
    else if (d === 'grass') for (let j = 0; j < 4; j++) A(g, cone(.025, .26 * k, 3), mat(j % 2 ? '#c8b46a' : '#a89a52'), x + (j - 1.5) * .05, y + .1, z + .03, 0, 0, (j - 1.5) * .2);
    else if (d === 'star') { const s = tag(7, J(g, x, y + .14, z)); A(s, octa(.05), mat(S.glow, 1), 0, 0, 0, 0, 0, 0, 1, .22, .22); A(s, octa(.05), mat(S.glow, 1), 0, 0, 0, 0, 0, 0, .22, 1, .22); }
  }); }

// ---- the land's own mark, on a face that looks along +z
export function motif(g, S, x, y, z, s = 1) { const m = J(g, x, y, z), k = S.motif, mt = mat(S.metal), ac = mat(S.accent), gl = mat(S.glow, 1), bn = mat(BONE); m.scale.setScalar(s);
  if (k === 'leaf') { A(m, box(.02, .2, .02), mat(S.wood2), 0, -.02, 0, 0, 0, .3); for (const q of [-1, 1]) A(m, sph(.07), mat(S.leaf), q * .06, .04 + q * .02, 0, 0, 0, q * .6, 1, .5, .2); A(m, sph(.028), ac, .02, .11, .01); }
  else if (k === 'knot') { A(m, tor(.09, .022), ac, -.04, 0, 0); A(m, tor(.09, .022), mat(S.leaf), .04, 0, .01); A(m, sph(.03), ac, 0, 0, .02); }
  else if (k === 'bell') { A(m, cone(.09, .14, 8), mat('#b8902a'), 0, .02, 0); A(m, sph(.028), mat('#8a6a1a'), 0, -.07, 0); A(m, tor(.03, .01), mt, 0, .11, 0); }
  else if (k === 'iron') { A(m, box(.34, .05, .03), mt, 0, -.06, 0); for (let i = 0; i < 3; i++) A(m, cone(.03, .16 + (i === 1 ? .06 : 0), 4), mt, (i - 1) * .11, .04 + (i === 1 ? .03 : 0), 0); }
  else if (k === 'rope') { A(m, tor(.12, .025), mat('#a89a78'), 0, .04, 0); A(m, box(.03, .2, .02), mt, 0, -.02, .01); A(m, tor(.07, .02, PI), mt, 0, -.1, .01, 0, 0, PI); A(m, box(.12, .025, .02), mt, 0, .05, .01); }
  else if (k === 'bone') { A(m, sph(.09), bn, 0, .05, 0, 0, 0, 0, 1, 1.1, .5); for (const q of [-1, 1]) { A(m, sph(.02), gl, q * .035, .07, .05); A(m, cyl(.015, .015, .26, 4), bn, 0, -.1, 0, 0, 0, q * .8); } }
  else if (k === 'rune') for (let i = 0; i < 3; i++) A(m, box(.04, .15, .02), gl, (i - 1) * .1, (i % 2) * .04, 0, 0, 0, i % 2 ? .4 : -.4);
  else if (k === 'crown') { const c = mat(S.id === 'night' ? S.metal : GOLD); A(m, box(.24, .06, .03), c, 0, -.04, 0); for (let i = 0; i < 3; i++) A(m, cone(.035, .1 + (i === 1 ? .04 : 0), 4), c, (i - 1) * .09, .04 + (i === 1 ? .02 : 0), 0); A(m, sph(.022), ac, 0, -.04, .02); }
  else if (k === 'star') { A(m, octa(.12), gl, 0, 0, 0, 0, 0, 0, 1, .22, .2); A(m, octa(.12), gl, 0, 0, 0, 0, 0, 0, .22, 1, .2); }
  else if (k === 'sun') { A(m, cyl(.07, .07, .025, 10), gl, 0, 0, 0, UP); for (let i = 0; i < 8; i++) A(m, box(.02, .07, .016), mat(GOLD), Math.sin(i * PI / 4) * .12, Math.cos(i * PI / 4) * .12, 0, 0, 0, -i * PI / 4); }
  else if (k === 'eye') { A(m, sph(.1), mat('#120e18'), 0, 0, 0, 0, 0, 0, 1.4, .7, .3); A(m, sph(.038), gl, 0, 0, .025); }
  else if (k === 'lamp') { A(m, box(.1, .13, .05), gl, 0, -.02, 0); A(m, cone(.085, .06, 4), mt, 0, .075, 0, 0, PI / 4, 0); A(m, box(.13, .02, .06), mt, 0, -.09, 0); A(m, tor(.03, .01), mt, 0, .12, 0); }
  else if (k === 'pearl') { A(m, tor(.1, .022, PI), ac, 0, -.03, 0); for (let i = 0; i < 3; i++) A(m, box(.015, .1, .015), ac, (i - 1) * .06, .02, 0, 0, 0, (1 - i) * .4); A(m, sph(.04), gl, 0, -.02, .02); }
  else if (k === 'moon') A(m, tor(.1, .028, PI * 1.25), gl, 0, 0, 0, 0, 0, .9);
  else if (k === 'flame') { A(m, cone(.07, .2, 5), gl, 0, .02, 0); A(m, sph(.065), gl, 0, -.07, 0, 0, 0, 0, 1, .8, .6); A(m, cone(.035, .1, 4), mat('#ffe8a0', 1), 0, -.02, .03); }
  else if (k === 'wing') { for (const q of [-1, 1]) { A(m, sph(.09), ac, q * .08, .03, 0, 0, 0, q * -.5, 1, .7, .15); A(m, sph(.06), mat(S.cloth), q * .06, -.06, 0, 0, 0, q * .4, 1, .7, .15); } A(m, cyl(.015, .015, .16, 5), mat(DARK), 0, 0, .01); }
  else if (k === 'horn') for (const q of [-1, 1]) A(m, tor(.1, .028, PI * .6), bn, q * .1, -.04, 0, 0, q > 0 ? 0 : PI, q > 0 ? .3 : .3);
  return m; }

// a standing sign of the land: a post with the motif, used to mark a place
export const marker = (g, S, x, z, h = 1.2) => { A(g, cyl(.05, .07, h, 6), mat(S.wood2), x, h / 2, z); A(g, box(.36, .3, .05), mat(S.wood), x, h - .1, z + .04); motif(g, S, x, h - .1, z + .08, .9); };
