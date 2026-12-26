// Wayfarer: the Vale. One seamless land, 800 m across: Halwick in the middle where the Kingsroad meets the Shrine Road,
// Little Hollin on the river to the west, the Tuskwood, Dunmere and its marsh to the south, the Grey Waste to the north.
// This file makes the ground, water, sky, weather of light, plants and trees. Buildings and people come from places.js.
import * as THREE from './three.js';
import { G, S, X, WIND, clamp, lerp, smooth, makeNoise, hash2, mulberry32, TAU, hourOf, dayOf } from './core.js';
import { GB } from './geo.js';
import { M, U, SKY, skyMesh, waterMat, toonMat } from './toon.js';
import { TILE, cloudTex } from './atlas.js';
import { PLANTS } from './data.js';

// The Vale is the square -400..400; the north (Saltmarrow's land and sea) runs from -400 up to -1600, and is wider
export const WH = 400, HS = 2, CH = 80, X0 = -1840, X1 = 640, Z0 = -1600, Z1 = 400, NX = (X1 - X0) / HS + 1, NZ = (Z1 - Z0) / HS + 1, NCX = (X1 - X0) / CH, NCZ = (Z1 - Z0) / CH, HN = NX, CXV = (-WH - X0) / CH, CZV = (-WH - Z0) / CH;
const H = new Float32Array(NX * NZ), REG = new Uint8Array(NX * NZ), RD = new Float32Array(NX * NZ), COL = new Float32Array(NX * NZ * 3), PV = new Uint8Array(NX * NZ);
// what the ground is made of at every corner (glsl.js, GROUND): the colour of what grows there, the colour of trodden earth there, how much is
// paved, trodden, bare rock and open earth, and then how far it is woodland floor and which kind of earth lies open
const GT = new Uint8Array(NX * NZ * 3), DT = new Uint8Array(NX * NZ * 3), W4 = new Uint8Array(NX * NZ * 4), K2 = new Uint8Array(NX * NZ * 2), b8 = v => v <= 0 ? 0 : v >= 1 ? 255 : v * 255 + .5 | 0;
const rgb8 = (A, i, o, k = 1) => { A[i * 3] = b8(o[0] * k); A[i * 3 + 1] = b8(o[1] * k); A[i * 3 + 2] = b8(o[2] * k); };
const made = (i, pave, trod, rock, earth, wood, kind) => { W4[i * 4] = b8(pave); W4[i * 4 + 1] = b8(trod); W4[i * 4 + 2] = b8(rock * (1 - trod)); W4[i * 4 + 3] = b8(earth); K2[i * 2] = b8(wood); K2[i * 2 + 1] = kind; };
const SANDY = 3, CLAY = 4, CINDER = 5, EARTH = 2;
export const inPlay = (x, z, m = 4) => z > -WH - m ? (x > -WH + m ? Math.abs(x) < WH - m && z < WH - m : x < -WH - m && x > X0 + m && Math.abs(z) < WH - m) : (Math.abs(x) < X1 - m || (x < -664 - m && x > X0 + m && z < -420 - m && Math.abs(x + 1250) > 6 + m)) && z > Z0 + m;      // inside the walls of the world: the Vale, the north, the west beyond the Vale's wall, and (by river and by magic) the south and the east
export const landOf = (x, z) => z > -WH ? (x < -WH ? 'west' : 'vale') : x > -650 ? 'north' : x > -1250 ? 'south' : 'east';
export const inWest = (x, z) => x < -WH - 2 && z > -WH;
const N = makeNoise(7717);
export const LAKE = { x: -30, z: 304, r: 80 };
export const RIVER = [[-300, -340], [-282, -240], [-262, -150], [-232, -70], [-194, -10], [-184, 34], [-170, 90], [-146, 134], [-110, 190], [-70, 250], [-34, 296]];
export const ROADS = [
  { n: 'The Kingsroad', w: 3.2, p: [[0, -400], [10, -320], [-4, -230], [0, -150], [0, -48]] }, { n: 'The Kingsroad', w: 3.2, p: [[0, 48], [10, 120], [30, 200], [58, 300], [60, 400]] },
  { n: 'The Shrine Road', w: 2.8, p: [[-48, 0], [-110, 14], [-160, 30], [-214, 34], [-290, 44], [-400, 40]] }, { n: 'The Coast Road', w: 2.8, p: [[48, 0], [120, -10], [200, 10], [300, 30], [400, 20]] },
  { n: '', w: 1.6, p: [[-160, 30], [-150, 84], [-136, 120]] }, { n: '', w: 1.6, p: [[-214, 34], [-240, 66], [-252, 88]] }, { n: '', w: 1.6, p: [[200, 10], [226, -60], [238, -120]] },
  { n: '', w: 1.6, p: [[10, 120], [-8, 180], [-18, 226]] }, { n: '', w: 1.8, p: [[-4, -230], [18, -272], [36, -296]] }, { n: '', w: 1.6, p: [[0, -128], [16, -128]] }, { n: '', w: 1.6, p: [[300, 30], [282, 60], [268, 82]] },
  { n: '', w: 1.6, p: [[30, 200], [120, 236], [196, 236]] }, { n: '', w: 1.4, p: [[-290, 44], [-330, 56], [-350, 62]] }, { n: '', w: 1.4, p: [[58, 300], [120, 330], [164, 336]] },
  // the north
  { n: 'The North Road', w: 3.2, p: [[0, -400], [8, -470], [-14, -550], [12, -640], [-6, -740], [6, -850], [0, -942]] }, { n: 'The Salt Road', w: 2.8, p: [[-56, -1004], [-150, -985], [-260, -995], [-360, -988], [-440, -1030], [-512, -1090]] },
  // the west: the Red Reach
  { n: 'The Lift Road', w: 2.8, p: [[-540, 10], [-600, 60], [-680, 120], [-780, 40], [-880, -60]] }, { n: 'The Ore Road', w: 2.8, p: [[-880, -60], [-950, -180], [-1020, -300]] },
  { n: 'The Mesa Trail', w: 2.2, p: [[-880, -60], [-1000, 60], [-1120, 170], [-1190, 236]] }, { n: 'The Hollow Path', w: 2.2, p: [[-880, -60], [-1060, -90], [-1250, -130], [-1440, -220]] }, { n: 'The Star Road', w: 2.2, p: [[-1250, -130], [-1400, -20], [-1560, 70]] },
  // the far lands
  { n: 'The River Path', w: 2.4, p: [[-752, -468], [-830, -540], [-880, -610], [-990, -720], [-1080, -860]] }, { n: 'The Temple Way', w: 2.4, p: [[-1080, -860], [-1020, -1000], [-930, -1100], [-830, -1160]] }, { n: 'The Throne Road', w: 2, p: [[-830, -1160], [-900, -1330], [-990, -1470]] }, { n: '', w: 1.6, p: [[-1080, -860], [-1130, -740], [-1160, -620]] },
  { n: 'The Ash Road', w: 2.6, p: [[-1320, -1520], [-1360, -1280], [-1400, -1000], [-1560, -1110]] }, { n: 'The Ember Trail', w: 2.2, p: [[-1400, -1000], [-1560, -960], [-1720, -980]] }, { n: 'The Forge Road', w: 2.4, p: [[-1400, -1000], [-1360, -780], [-1330, -560]] }, { n: 'The Titan Stair', w: 2.2, p: [[-1360, -780], [-1450, -720], [-1520, -706], [-1560, -700]] },
  { n: 'The Cliff Road', w: 2.8, p: [[56, -1004], [160, -975], [280, -958], [390, -930], [505, -896]] }, { n: '', w: 1.6, p: [[12, -640], [70, -650], [110, -662]] }, { n: '', w: 1.6, p: [[-6, -740], [-90, -780], [-160, -800]] },
];
export const BRIDGE = { x: -184, z: 33, yaw: -.1, len: 24, w: 7, y: 2.3 };
// flat ground for places; y fixed or taken from the land; clear = no trees
export const FLATS = [
  { k: 'halwick', x: 0, z: 0, r: 56, b: 34, y: 5 }, { k: 'hollin', x: -214, z: 34, r: 34, b: 22, y: 3.4 }, { k: 'graveyard', x: 22, z: -128, r: 26, b: 16 }, { k: 'mill', x: -134, z: 124, r: 12, b: 10, y: 1.7 },
  { k: 'granny', x: -254, z: 92, r: 10, b: 10 }, { k: 'tower', x: 238, z: -128, r: 12, b: 26, y: 24 }, { k: 'raid', x: 268, z: 88, r: 20, b: 16 }, { k: 'ossuary', x: 36, z: -306, r: 28, b: 20 },
  { k: 'folly', x: 204, z: 238, r: 14, b: 28, y: 21 }, { k: 'farmN', x: 80, z: -46, r: 24, b: 14 }, { k: 'farmW', x: -102, z: 46, r: 26, b: 14 }, { k: 'farmW2', x: -128, z: -18, r: 20, b: 12 }, { k: 'sty', x: -70, z: 66, r: 12, b: 10 },
  { k: 'varr', x: -352, z: 64, r: 16, b: 14 }, { k: 'grael', x: 168, z: 338, r: 16, b: 14 }, { k: 'sallow', x: -150, z: 334, r: 10, b: 10, y: 1.1 }, { k: 'wolfden', x: 122, z: 258, r: 10, b: 10 }, { k: 'mines', x: 252, z: -272, r: 12, b: 12 },
  { k: 'hollowoak', x: -310, z: -72, r: 13, b: 10 }, { k: 'dock', x: -18, z: 230, r: 7, b: 8, y: 1.0 }, { k: 'shrine', x: -96, z: 22, r: 7, b: 8 }, { k: 'stones', x: -118, z: -206, r: 12, b: 10 }, { k: 'bristle', x: -302, z: 204, r: 12, b: 10 }, { k: 'plot', x: -120, z: 90, r: 16, b: 12 },
  { k: 'farmS', x: 46, z: 96, r: 18, b: 12 }, { k: 'islet', x: -58, z: 318, r: 8, b: 9, y: 1.5 }, { k: 'beastgraves', x: -318, z: 34, r: 8, b: 8 },
  // the north (y left out: taken from the north's own land)
  { k: 'salt', x: 0, z: -1000, r: 54, b: 8, y: 3.2 }, { k: 'gullsend', x: -380, z: -985, r: 24, b: 14, y: 2.2 }, { k: 'bramble', x: -160, z: -800, r: 18, b: 12 }, { k: 'cragwick', x: 400, z: -925, r: 22, b: 14 },
  { k: 'lighthouse', x: -520, z: -1100, r: 10, b: 10 }, { k: 'fortkell', x: 115, z: -665, r: 18, b: 14 }, { k: 'fortgrim', x: 510, z: -895, r: 18, b: 12 },
  { k: 'blackwater', x: -446, z: -1362, r: 18, b: 10, y: 4 }, { k: 'shellhome', x: 300, z: -1300, r: 12, b: 8, y: 3 }, { k: 'mourne', x: 30, z: -1490, r: 30, b: 16, y: 28 }, { k: 'northgate', x: 0, z: -404, r: 9, b: 8 }, { k: 'saltW', x: -92, z: -1026, r: 20, b: 10, y: 2.6 }, { k: 'saltE', x: 92, z: -1026, r: 20, b: 10, y: 2.6 },
  // the west (y from the west's own land)
  { k: 'lifthead', x: -540, z: 10, r: 14, b: 12 }, { k: 'dustwell', x: -680, z: 120, r: 29, b: 12 }, { k: 'ironwater', x: -880, z: -60, r: 51, b: 14 }, { k: 'deepcut', x: -1020, z: -300, r: 22, b: 14 },
  { k: 'redmesa', x: -1200, z: 244, r: 24, b: 12 },
  // the south (the Thornwild) and the east (the Cinderlands)
  { k: 'landing', x: -752, z: -468, r: 18, b: 8 }, { k: 'stockade', x: -880, z: -610, r: 20, b: 10 }, { k: 'itzala', x: -1080, z: -860, r: 51, b: 14 }, { k: 'moontemple', x: -830, z: -1160, r: 28, b: 12 }, { k: 'throne', x: -990, z: -1470, r: 26, b: 14 }, { k: 'apes', x: -1160, z: -620, r: 16, b: 10 }, { k: 'sunshrine', x: -900, z: -1330, r: 12, b: 10 },
  { k: 'ashcircle', x: -1320, z: -1520, r: 12, b: 10 }, { k: 'cragholm', x: -1400, z: -1000, r: 52, b: 14 }, { k: 'lastember', x: -1720, z: -980, r: 33, b: 12 }, { k: 'deepforge', x: -1330, z: -560, r: 22, b: 12 }, { k: 'hydrashore', x: -1560, z: -1110, r: 16, b: 10 }, { k: 'titanseat', x: -1560, z: -700, r: 16, b: 10 }, { k: 'hollow', x: -1440, z: -220, r: 20, b: 12 }, { k: 'crater', x: -1600, z: 80, r: 30, b: 10, y: 2.4 },
];
export const flat = k => FLATS.find(f => f.k === k);

// ---------- the land's shape ----------
const gi = (x, z) => clamp(Math.round((z - Z0) / HS), 0, NZ - 1) * NX + clamp(Math.round((x - X0) / HS), 0, NX - 1);
import {triangle} from './relief.js';
export function hgt(x, z) { const fx = clamp((x - X0) / HS, 0, NX - 1.001), fz = clamp((z - Z0) / HS, 0, NZ - 1.001), ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, i = iz * HN + ix;
  if(Math.abs(x+1400)<=66&&Math.abs(z+1000)<=66)
    return triangle(H[i],H[i+1],H[i+HN],H[i+HN+1],tx,tz,(ix+iz)%2===0);
  return (H[i] * (1 - tx) + H[i + 1] * tx) * (1 - tz) + (H[i + HN] * (1 - tx) + H[i + HN + 1] * tx) * tz; }
export const regionAt = (x, z) => REG[gi(x, z)];     // 0 fields 1 wood 2 waste 3 marsh 4 hills 5 moor 6 coast 7 pinewood
export const roadDist = (x, z) => RD[gi(x, z)];
export const slopeAt = (x, z) => Math.hypot(hgt(x + 1, z) - hgt(x - 1, z), hgt(x, z + 1) - hgt(x, z - 1)) / 2;
export const groundCol = (x, z, out) => { const i = gi(x, z) * 3; out[0] = COL[i]; out[1] = COL[i + 1]; out[2] = COL[i + 2]; return out; };
function segD(pts, x, z) { let b = 1e9; for (let i = 0; i < pts.length - 1; i++) { const ax = pts[i][0], az = pts[i][1], dx = pts[i + 1][0] - ax, dz = pts[i + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; } return b; }
const wasteM = (x, z) => smooth((-176 + (N.fbm(x * .01 + 5, z * .01, 2) - .5) * 90 - z) / 44);
const marshM = (x, z) => Math.max(smooth((132 - Math.hypot(x - LAKE.x, z - LAKE.z)) / 50), smooth((z - 306 - (N.n2(x * .02, 3) - .5) * 50) / 40) * smooth((120 - x) / 40));
const woodM = (x, z) => { const n = (N.fbm(x * .012 + 11, z * .012 + 4, 2) - .5) * 90; return Math.max(smooth((-232 + n - x) / 40), Math.min(smooth((-112 + n - x) / 40), smooth((z - 150 - n * .3) / 40)), Math.min(smooth((x - 76 - n) / 40), smooth((z - 176 + n * .4) / 40))); };
const hillM = (x, z) => Math.max(smooth((Math.max(Math.abs(x), Math.abs(z)) - 318) / 40), Math.min(smooth((x - 170) / 40), smooth((-40 - z) / 40)) * (1 - wasteM(x, z)));

// ---------- the north: Saltmarrow's land and sea ----------
// the coast runs east-west a little over a kilometre north of Halwick; north of it, the sea and its islands
export const COASTZ = x => { let c = -1000 + (N.fbm(x * .0045 + 31, 7.3, 3) - .5) * 110;
  c = lerp(c, -1066, Math.exp(-((x / 130) ** 2)));          // Saltmarrow's harbour
  c = lerp(c, -1022, Math.exp(-(((x + 380) / 70) ** 2)));    // the beach at Gullsend
  c = lerp(c, -1122, Math.exp(-(((x + 520) / 32) ** 2)));    // the lighthouse headland
  c = lerp(c, -988, Math.exp(-(((x - 400) / 90) ** 2)));     // under Cragwick's cliffs
  return c; };
const cliffM = x => clamp(smooth((x - 170) / 90) + Math.exp(-(((x + 520) / 46) ** 2)), 0, 1);
export const ISLES = [
  { k: 'blackwater', x: -420, z: -1340, r: 74, h: 16, cove: { x: -396, z: -1314, r: 27 } },
  { k: 'shellhome', x: 300, z: -1300, r: 46, h: 9 }, { k: 'sealrock', x: 120, z: -1195, r: 18, h: 6 }, { k: 'gullisle', x: -150, z: -1235, r: 30, h: 11 },
  { k: 'shoals', x: 470, z: -1160, r: 14, h: 4 }, { k: 'mourne', x: 30, z: -1490, r: 88, h: 34, dead: 1 },
];
// how each town paves: 1 pale flagstones (the coast), 2 packed and rutted earth (the Reach), 3 great carved slabs with moss in the joints (the Thornwild), 4 six-sided basalt with fire in the cracks (the Cinderlands). The Vale keeps its cobbles.
export const PAVE = [[0, -1000, 56, 1], [-90, -1028, 16, 1], [90, -1028, 16, 1], [-380, -985, 20, 1], [400, -925, 18, 1], [-880, -60, 40, 2], [-680, 120, 15, 2], [-1200, 244, 18, 2], [-1440, -220, 14, 2], [-1080, -860, 44, 3], [-830, -1160, 20, 3], [-752, -468, 10, 3], [-1400, -1000, 32, 4], [-1720, -980, 16, 4], [-1330, -560, 18, 4]];
let paved = false;
function applyPave() { for (const [px, pz, r, sty] of PAVE) { const R = r + 8; for (let zi = Math.max(0, Math.floor((pz - R - Z0) / HS)); zi <= Math.min(NZ - 1, Math.ceil((pz + R - Z0) / HS)); zi++) for (let xi = Math.max(0, Math.floor((px - R - X0) / HS)); xi <= Math.min(NX - 1, Math.ceil((px + R - X0) / HS)); xi++) { const i = zi * HN + xi, d = Math.hypot(X0 + xi * HS - px, Z0 + zi * HS - pz); if (d > R) continue; PV[i] = sty; const k = 1 - smooth((d - r) / 6); W4[i * 4] = Math.max(W4[i * 4], b8(k * (sty === 2 ? .85 : 1))); } } }
export const COBBLE = [[0, 0, 44], [0, -1000, 50], [-90, -1028, 15], [90, -1028, 15]];
// ---------- the west: the Red Reach, beyond the Vale's west wall: canyon floor, terraced mesas, the Red Gash, the crater ----------
export const GASH = [[-470, -330], [-560, -260], [-700, -230], [-820, -270], [-960, -210], [-1100, -80], [-1240, -10], [-1360, 130], [-1500, 200], [-1660, 250], [-1800, 230]];
export const CRATER = { x: -1600, z: 80, r: 64 };
// ---------- the far lands, placed in the world's empty north-west corner and reached only by river or by magic ----------
export const SRIVER = [[-700, -440], [-760, -560], [-820, -700], [-860, -820], [-930, -960], [-1000, -1080], [-1080, -1200], [-1120, -1330], [-1150, -1460], [-1170, -1600]];
export const TERR = [[-1018, 1.7], [-988, 1.7]], saltTerrace = z => TERR.reduce((a, [z0, dy]) => a + dy * clamp((z - z0) / 5, 0, 1), 0);
export const LAVA = [{ x: -1600, z: -1300, r: 150 }, { x: -1420, z: -820, r: 50 }, { x: -1720, z: -560, r: 60 }, { x: -1320, z: -1460, r: 40 }];
export const TITAN = { x: -1560, z: -700, r: 110 };
const lavaAt = (x, z) => { let m = 0; for (const L of LAVA) { const d = Math.hypot(x - L.x, z - L.z) / (L.r * (.85 + N.fbm(x * .02 + L.r, z * .02, 2) * .3)); m = Math.max(m, 1 - smooth((d - .7) / .3)); } return m; };
export const lavaMask = lavaAt;
function southH(x, z, rd) {
  let h = 5 + (N.fbm(x * .005 + 200, z * .005 + 30, 4) - .5) * 16 + (N.fbm(x * .03, z * .03 + 30, 2) - .5) * 2;
  h += Math.max(0, N.fbm(x * .008 + 9, z * .008 + 300, 3) - .55) * 70;                       // jungle hills, with ruins on some
  const edge = Math.max(smooth((x + 720) / 40), smooth((-1200 - x) / 40), smooth((-1540 - z) / 40), smooth((z + 470) / 30) * smooth((-760 - x) / 60));
  h += edge * (30 + N.fbm(x * .02, z * .02 + 7, 2) * 30);
  const rv = segD(SRIVER, x, z) + (N.fbm(x * .03, z * .03 + 70, 2) - .5) * 8; if (rv < 40) h = lerp(-2.2, h, smooth((rv - 9) / 26));
  return h;
}
function eastH(x, z, rd) {
  let h = 8 + (N.fbm(x * .004 + 400, z * .004 + 90, 4) - .5) * 22 + Math.abs(N.fbm(x * .02 + 3, z * .02 + 400, 3) - .5) * 14;
  const t = Math.hypot(x - TITAN.x, z - TITAN.z) / TITAN.r; if (t < 2.2) h = Math.max(h, (1 - smooth((t - .25) / 1.6)) * 70 + (t < .3 ? -6 : 0));   // the Titan's mountain, with a seat cut into its top
  const edge = Math.max(smooth((-1780 - x) / 50), smooth((x + 1300) / 40), smooth((-1540 - z) / 40), smooth((z + 470) / 40));
  h += edge * (40 + N.fbm(x * .02 + 5, z * .02, 2) * 30);
  const lv = lavaAt(x, z); if (lv > 0) h = lerp(h, .7, lv);
  return Math.max(h, .7);
}
const farH = (x, z, rd) => x > -1250 ? southH(x, z, rd) : eastH(x, z, rd);
function farReg(x, z, h, sl) { if (x > -1250) { const rv = segD(SRIVER, x, z); return rv < 14 ? 13 : h > 22 ? 12 : 11; } return lavaAt(x, z) > .5 ? 15 : sl > .9 || h > 30 ? 16 : 14; }
let gashBox = null;
function westH(x, z, rd) {
  let h = 8 + (N.fbm(x * .004 + 70, z * .004 + 20, 4) - .5) * 12 + (N.fbm(x * .03, z * .03 + 3, 2) - .5) * 1.6;
  let mk = smooth((N.fbm(x * .0055 + 120, z * .0055 + 60, 3) - .555) / .03) * smooth((rd - 7) / 16);
  if (mk > 0) { const top = 30 + N.fbm(x * .002, z * .002 + 9, 2) * 16, t = lerp(h, top, mk) / 5.5, f = t - Math.floor(t); h = (Math.floor(t) + smooth((f - .3) / .34)) * 5.5; }
  const edge = Math.max(smooth((-1680 - x) / 110), smooth((z - 300) / 80), smooth((-300 - z) / 90), smooth((x + 560) / 90) * (1 - Math.exp(-(((z - 10) / 60) ** 2))));
  h += edge * (34 + N.fbm(x * .02 + 9, z * .02, 3) * 40);
  if (!gashBox) gashBox = 1; const gd = segD(GASH, x, z) + (N.fbm(x * .02 + 4, z * .02, 2) - .5) * 10; if (gd < 40) h = lerp(1.2 + (N.fbm(x * .05, z * .05, 2) - .5) * 1.2, h, smooth((gd - 7) / 16));
  const cd = Math.hypot(x - CRATER.x, z - CRATER.z) / CRATER.r; if (cd < 1.8) h = cd < 1 ? lerp(2.2, 13, smooth((cd - .35) / .65)) : lerp(13, h, smooth((cd - 1) / .8));
  return Math.max(h, .8);
}
function westReg(x, z, h, sl) { if (Math.hypot(x - CRATER.x, z - CRATER.z) < CRATER.r * .9) return 10; return h > 24 ? 9 : 8; }      // paved town ground: Halwick's square, Saltmarrow and its harbour rows
export const NOGRASS = [[0, 0, 49]];
export const noGrass = (x, z) => NOGRASS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
function isleAt(x, z) { for (const I of ISLES) { const d = Math.hypot(x - I.x, z - I.z) / I.r; if (d < 1.25) return { I, d }; } return null; }
function northH(x, z, rd) {
  const cz = COASTZ(x), d = z - cz, cl = cliffM(x);
  let land = 7 + (N.fbm(x * .006 + 50, z * .006 + 9, 4) - .5) * 30 + (N.fbm(x * .022 + 3, z * .022, 3) - .5) * 5;
  const mt = smooth((z + 640) / 120), pass = 1 - smooth((rd - 5) / 30);
  land += mt * (26 + N.fbm(x * .02 + 70, z * .02, 3) * 50) * (1 - pass) + mt * pass * 5;
  land += smooth((Math.abs(x) - 520) / 70) * (48 + N.fbm(x * .02, z * .02 + 5, 2) * 30) * smooth(d / 50);
  land = Math.max(land, 2.6);
  land = lerp(land, Math.max(land, 15 + N.fbm(x * .03, z * .03, 2) * 6), cl * (1 - smooth((d - 70) / 60)));      // the cliff tops
  let h = d >= 0 ? lerp(1.0, land, smooth(d / lerp(46, 5, cl))) : lerp(1.0, -2 - Math.min(18, -d * .09) - N.fbm(x * .02, z * .02 + 40, 2) * 3, smooth(-d / lerp(12, 2.5, cl)));
  for (const I of ISLES) { const dd = Math.hypot(x - I.x, z - I.z) / (I.r * (.85 + N.fbm(x * .03 + I.r, z * .03, 2) * .3)); if (dd > 1.6) continue;
    let ih = dd < 1 ? lerp(I.h + (N.fbm(x * .04, z * .04 + I.r, 2) - .5) * I.h * .5, .9, smooth((dd - .2) / .8)) : lerp(.9, h, smooth((dd - 1) / .6));
    if (I.cove) { const cd = Math.hypot(x - I.cove.x, z - I.cove.z) / I.cove.r; if (cd < 1.5) ih = lerp(-4.5, ih, smooth((cd - .75) / .75)); }
    h = Math.max(h, ih); }
  return h;
}
function northReg(x, z, h) {
  const is = isleAt(x, z), d = z - COASTZ(x), fm = smooth((N.fbm(x * .009 + 12, z * .009 + 3, 3) - .53) / .08), mt = smooth((z + 640) / 120), ed = smooth((Math.abs(x) - 520) / 70);
  if (is && is.I.dead) return { reg: 2, wm: 1, wd: 0 };
  if (h < .4 || is || d < 34) return { reg: 6, wm: 0, wd: 0 };
  if (mt > .55 || ed > .5) return { reg: 4, wm: 0, wd: fm * .4 };
  return fm > .5 ? { reg: 7, wm: 0, wd: fm } : { reg: 5, wm: 0, wd: 0 };
}

function genTerrain() {
  // distance to the nearest road and to the river, per grid point
  const boxes = ROADS.map(r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of r.p) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return [a - 24, b - 24, c + 24, d + 24]; });
  const RV = new Float32Array(NX * NZ);
  for (let zi = 0; zi < NZ; zi++) for (let xi = 0; xi < NX; xi++) { const x = X0 + xi * HS, z = Z0 + zi * HS, i = zi * HN + xi; let d = 24;
    for (let k = 0; k < ROADS.length; k++) { const bx = boxes[k]; if (x < bx[0] || z < bx[1] || x > bx[2] || z > bx[3]) continue; const dd = segD(ROADS[k].p, x, z) - (ROADS[k].w - 1.6); if (dd < d) d = dd; }
    RD[i] = d; RV[i] = (x > -340 && x < 10 && z > -360 && z < 320) ? segD(RIVER, x, z) : 99; }
  for (const f of FLATS) if (f.y === undefined) f.y = 0;
  const raw = (x, z) => {
    let h = (N.fbm(x * .0055 + 3.1, z * .0055 + 7.7, 4) - .5) * 40 + 8 + (N.fbm(x * .021, z * .021, 3) - .5) * 5;
    const wm = wasteM(x, z), mm = marshM(x, z), hm = hillM(x, z);
    h = lerp(h, 3.5 + (N.fbm(x * .012 + 40, z * .012, 3) - .5) * 11 + Math.abs(N.fbm(x * .03, z * .03 + 9, 2) - .5) * 9, wm * .85);
    h += hm * (10 + N.fbm(x * .02 + 90, z * .02, 3) * 16) * (1 - mm);
    h = lerp(h, .45 + (N.fbm(x * .05, z * .05 + 20, 2) - .5) * 1.7, mm);
    h = lerp(h, -6, smooth((LAKE.r + 6 - Math.hypot(x - LAKE.x, z - LAKE.z)) / 44));
    return Math.max(h, -6);
  };
  for (let zi = 0; zi < NZ; zi++) for (let xi = 0; xi < NX; xi++) { const x = X0 + xi * HS, z = Z0 + zi * HS, i = zi * HN + xi; if (x < -664 && z < -400) { H[i] = z > -420 ? 40 : farH(x, z, RD[i]); continue; } if (x < -480 && z > -380) { H[i] = westH(x, z, RD[i]); continue; } let h = raw(x, z);
    const e = Math.max(Math.abs(x), Math.abs(z)), rim = smooth((e - 336) / 64), pass = 1 - smooth((RD[i] - 5) / 34); h += (rim * rim * 78 + rim * 12) * (1 - pass) + rim * pass * 3;
    if (z < -400) { const nh = northH(x, z, RD[i]); h = z < -440 ? nh : lerp(nh, h, (z + 440) / 40); }
    if (x < -400 && z > -420) { const wh = westH(x, z, RD[i]); h = x < -440 ? wh : lerp(wh, h, (x + 440) / 40); }
    H[i] = h; }
  for (const f of FLATS) { if (!f.y) f.y = Math.max(1.5, f.x < -664 && f.z < -420 ? farH(f.x, f.z, 0) : f.z < -420 ? northH(f.x, f.z, 99) : f.x < -420 ? westH(f.x, f.z, 0) : raw(f.x, f.z)); const R = f.r + f.b, x0 = Math.max(0, Math.floor((f.x - R - X0) / HS)), x1 = Math.min(NX - 1, Math.ceil((f.x + R - X0) / HS)), z0 = Math.max(0, Math.floor((f.z - R - Z0) / HS)), z1 = Math.min(NZ - 1, Math.ceil((f.z + R - Z0) / HS));
    for (let zi = z0; zi <= z1; zi++) for (let xi = x0; xi <= x1; xi++) { const d = Math.hypot(X0 + xi * HS - f.x, Z0 + zi * HS - f.z), i = zi * HN + xi; H[i] = lerp(f.y, H[i], smooth((d - f.r) / f.b)); } }
  // Saltmarrow climbs away from the sea in three terraces (the steps are drawn in saltplaces.js)
  { const sx = 0, sz = -1000, RR = 62; for (let zi = Math.max(0, Math.floor((sz - RR - Z0) / HS)); zi <= Math.min(NZ - 1, Math.ceil((sz + RR - Z0) / HS)); zi++) for (let xi = Math.max(0, Math.floor((sx - RR - X0) / HS)); xi <= Math.min(NX - 1, Math.ceil((sx + RR - X0) / HS)); xi++) { const x = X0 + xi * HS, z = Z0 + zi * HS, d = Math.hypot(x - sx, z - sz); if (d > RR) continue; H[zi * HN + xi] += saltTerrace(z) * (1 - smooth((d - 53) / 9)); } }
  // roads: soften the ground they run on (three passes of a small blur, weighted by closeness)
  const T = new Float32Array(NX * NZ);
  for (let pass = 0; pass < 3; pass++) { T.set(H); for (let zi = 3; zi < NZ - 3; zi++) for (let xi = 3; xi < NX - 3; xi++) { const i = zi * HN + xi, k = 1 - smooth((RD[i] - 1.5) / 8); if (k <= 0) continue; let s = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) s += T[i + a * HN + b]; H[i] = lerp(T[i], s / 49, k * .9); } }
  // the river (and the bridge that crosses it)
  const bc = Math.cos(BRIDGE.yaw), bs = Math.sin(BRIDGE.yaw);
  for (let zi = 0; zi < NZ; zi++) for (let xi = 0; xi < NX; xi++) { const i = zi * HN + xi, d = RV[i]; if (d > 30) continue; const x = X0 + xi * HS, z = Z0 + zi * HS;
    const k = 1 - smooth((d - 4.5) / 22); let h = lerp(H[i], Math.min(H[i], -1.9), k * k);
    const lx = (x - BRIDGE.x) * bc - (z - BRIDGE.z) * bs, lz = (x - BRIDGE.x) * bs + (z - BRIDGE.z) * bc;
    if (Math.abs(lz) < BRIDGE.w / 2 + .5 && Math.abs(lx) < BRIDGE.len / 2 + 6) h = lerp(BRIDGE.y, Math.max(h, H[i]), smooth((Math.abs(lx) - BRIDGE.len / 2) / 6));
    H[i] = h; }
  // Cragholm's lower works stay level under the four bridges. The
  // northern cliff carries the casting houses. Blend into the ash beyond.
  {
    const f=flat('cragholm');
    for(let z=-64;z<=64;z+=HS)for(let x=-64;x<=64;x+=HS){
      const r=Math.hypot(x,z);
      if(r>=64)continue;
      const upper=7.2*smooth((-z-20)/10)*(1-smooth((Math.abs(x)-26)/10));
      const east=5.6*smooth((x-20)/10)*(1-smooth((Math.abs(z)-26)/12));
      const south=3.8*smooth((z-26)/8)*(1-smooth((Math.abs(x)-22)/12));
      const west=3.6*smooth((-x-30)/6)*smooth((z+12)/4);
      H[gi(f.x+x,f.z+z)]+=(upper+east+south+west)*(1-smooth((r-46)/18));
    }
  }
  // regions, colours and which painted ground goes where
  const c = h => { const k = new THREE.Color(h); return [k.r, k.g, k.b]; }, mixc = (a, b, t, o) => { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; };
  const P = { f1: c('#86d24a'), f2: c('#a2e05a'), f3: c('#74c044'), w1: c('#5cae40'), w2: c('#489636'), a1: c('#a9a3b6'), a2: c('#8f899e'), m1: c('#86b064'), m2: c('#93805a'), rock: c('#aeb3c0'), rock2: c('#9196a6'),
    sand: c('#f0e2ac'), n1: c('#6db45a'), dirt: c('#dbb880'), cob: c('#d2cbbd'), under: c('#6aa0b8'), soil: c('#b08a5e'),
    j1: c('#4f9a3c'), j2: c('#3a7a32'), j3: c('#6aa84a'), mud: c('#7a6a42'), ruin: c('#8a9a7a'), ash1: c('#6a6668'), ash2: c('#4e4a4e'), obs: c('#2a2430'), lava1: c('#ff7a1a'), lava2: c('#ffc040'),
    r1: c('#e2a468'), r2: c('#d08a56'), r3: c('#c9a46a'), top: c('#d8bc78'), top2: c('#c2a85c'), red: c('#b8623e'), red2: c('#9a4e34'), gash: c('#eccb92'), crat: c('#8a7a70') };
  const o = [0, 0, 0], t = [0, 0, 0];
  for (let zi = 0; zi < NZ; zi++) for (let xi = 0; xi < NX; xi++) { const x = X0 + xi * HS, z = Z0 + zi * HS, i = zi * HN + xi, h = H[i];
    if (x < -664 && z < -400) { farCol(x, z, xi, zi, i, h); continue; }
    if (x < -420 && z > -400) { westCol(x, z, xi, zi, i, h); continue; }
    const NO = z < -420, nr = NO ? northReg(x, z, h) : null;
    const wm = NO ? nr.wm : wasteM(x, z), mm = NO ? 0 : marshM(x, z), wd = NO ? nr.wd : woodM(x, z) * (1 - wm) * (1 - mm), hm = NO ? 0 : hillM(x, z);
    REG[i] = NO ? nr.reg : mm > .5 ? 3 : wm > .5 ? 2 : wd > .5 ? 1 : hm > .45 ? 4 : 0;
    const n1 = N.fbm(x * .03 + 7, z * .03 + 2, 2), n2 = N.n2(x * .11, z * .11);
    mixc(P.f1, n1 > .5 ? P.f2 : P.f3, Math.abs(n1 - .5) * 1.7, o);
    mixc(o, n2 > .5 ? P.w1 : P.w2, wd, o); mixc(o, n2 > .5 ? P.a1 : P.a2, wm, o); if (NO && REG[i] !== 2) mixc(o, P.n1, .35 + n1 * .2, o); mixc(P.m1, P.m2, clamp((n1 - .35) * 2.5, 0, 1), t); mixc(o, t, mm, o); rgb8(GT, i, o, .94 + n2 * .1); rgb8(DT, i, P.dirt, .94 + n2 * .1);
    const xi0 = Math.min(NX - 2, Math.max(1, xi)), zi0 = Math.min(NZ - 2, Math.max(1, zi)), sl = Math.hypot(H[zi0 * HN + xi0 + 1] - H[zi0 * HN + xi0 - 1], H[(zi0 + 1) * HN + xi0] - H[(zi0 - 1) * HN + xi0]) / (2 * HS);
    const rk = smooth((sl - .62) / .3), sand = smooth((1.0 - h) / .8) * (1 - mm * .6), rd = (1 - smooth((RD[i] - .9) / 1.5)) * (h > .2 ? 1 : 0);
    const cob = COBBLE.reduce((m, [cx, cz, r]) => Math.max(m, 1 - smooth((Math.hypot(x - cx, z - cz) - r) / 6)), 0);
    mixc(o, P.sand, sand, o); mixc(o, h < 0 ? P.under : o, smooth(-h / 1.5), o); mixc(o, n2 > .5 ? P.rock : P.rock2, rk, o); mixc(o, P.dirt, rd * (1 - cob), o); mixc(o, P.cob, cob, o);
    const sh = .94 + n2 * .1; COL[i * 3] = o[0] * sh; COL[i * 3 + 1] = o[1] * sh; COL[i * 3 + 2] = o[2] * sh;
    made(i, cob, rd, rk, Math.max(sand, wm * .82), Math.min(1, wd * .9 + mm * .55), wm > .3 ? CINDER : SANDY); }
  function farCol(x, z, xi, zi, i, h) {
    const xi0 = Math.min(NX - 2, Math.max(1, xi)), zi0 = Math.min(NZ - 2, Math.max(1, zi)), sl = Math.hypot(H[zi0 * HN + xi0 + 1] - H[zi0 * HN + xi0 - 1], H[(zi0 + 1) * HN + xi0] - H[(zi0 - 1) * HN + xi0]) / (2 * HS);
    const reg = REG[i] = farReg(x, z, h, sl), n1 = N.fbm(x * .03 + 7, z * .03 + 2, 2), n2 = N.n2(x * .11, z * .11), rk = smooth((sl - .6) / .3), rd = 1 - smooth((RD[i] - .9) / 1.5);
    if (reg <= 13) { mixc(P.j1, n1 > .5 ? P.j2 : P.j3, Math.abs(n1 - .5) * 1.8, o); if (reg === 13) mixc(o, P.mud, .55, o); if (reg === 12) mixc(o, P.ruin, .25, o); mixc(o, P.sand, smooth((1.0 - h) / .8) * .6, o); mixc(o, h < 0 ? P.under : o, smooth(-h / 1.5), o); mixc(o, n2 > .5 ? P.rock : P.rock2, rk, o); }
    else { if (reg === 15) mixc(P.lava1, P.lava2, n1, o); else mixc(P.ash1, P.ash2, n1, o); if (reg !== 15) mixc(o, P.obs, Math.max(rk, reg === 16 ? .6 : 0), o); }
    { const k = .94 + n2 * .1; if (reg <= 13) { mixc(P.j1, n1 > .5 ? P.j2 : P.j3, Math.abs(n1 - .5) * 1.8, t); if (reg === 13) mixc(t, P.mud, .55, t); if (reg === 12) mixc(t, P.ruin, .25, t); rgb8(GT, i, t, k); } else rgb8(GT, i, o, k); rgb8(DT, i, P.dirt, k); }
    mixc(o, P.dirt, rd * (reg === 15 ? 0 : 1), o);
    const sh = reg === 15 ? 1 : .94 + n2 * .1; COL[i * 3] = Math.min(1, o[0] * sh); COL[i * 3 + 1] = Math.min(1, o[1] * sh); COL[i * 3 + 2] = Math.min(1, o[2] * sh);
    const shore = smooth((1.0 - h) / .8); if (reg <= 13) made(i, 0, rd, rk, Math.max(shore * .8, reg === 13 ? .45 : 0), reg === 11 ? .72 : reg === 12 ? .55 : .85, shore > .1 ? SANDY : EARTH); else made(i, 0, reg === 15 ? 0 : rd, rk, 1, 0, CINDER); }
  function westCol(x, z, xi, zi, i, h) {
    const xi0 = Math.min(NX - 2, Math.max(1, xi)), zi0 = Math.min(NZ - 2, Math.max(1, zi)), sl = Math.hypot(H[zi0 * HN + xi0 + 1] - H[zi0 * HN + xi0 - 1], H[(zi0 + 1) * HN + xi0] - H[(zi0 - 1) * HN + xi0]) / (2 * HS);
    const reg = REG[i] = westReg(x, z, h, sl), n1 = N.fbm(x * .03 + 7, z * .03 + 2, 2), n2 = N.n2(x * .11, z * .11), rk = smooth((sl - .55) / .3), rd = 1 - smooth((RD[i] - .9) / 1.5);
    if (reg === 9) mixc(P.top, P.top2, clamp((n1 - .3) * 2.5, 0, 1), o); else if (reg === 10) mixc(P.crat, P.red2, n1 * .6, o); else mixc(P.r1, n1 > .5 ? P.r2 : P.r3, Math.abs(n1 - .5) * 1.8, o);
    const gd = segD(GASH, x, z); mixc(o, P.gash, (1 - smooth((gd - 5) / 8)) * .7, o); rgb8(GT, i, o, .94 + n2 * .1); rgb8(DT, i, P.dirt, .94 + n2 * .1); mixc(o, n2 > .5 ? P.red : P.red2, rk, o); mixc(o, P.dirt, rd, o);
    const sh = .94 + n2 * .1; COL[i * 3] = o[0] * sh; COL[i * 3 + 1] = o[1] * sh; COL[i * 3 + 2] = o[2] * sh;
    made(i, 0, rd, rk, reg === 9 ? .62 : .93, 0, CLAY); }
}
// paint a patch of ground (crop plots, yards, graves): colour and "dirt" texture
export function paintGround(x, z, hw, hd, yaw, hex, dirt = 1, soft = 1.5) {
  const cc = new THREE.Color(hex), co = Math.cos(yaw), si = Math.sin(yaw), R = Math.hypot(hw, hd) + 2;
  for (let zz = z - R; zz <= z + R; zz += HS) for (let xx = x - R; xx <= x + R; xx += HS) { const i = gi(xx, zz), gx = X0 + (i % HN) * HS, gz = Z0 + Math.floor(i / HN) * HS, lx = (gx - x) * co - (gz - z) * si, lz = (gx - x) * si + (gz - z) * co;
    const k = (1 - smooth((Math.abs(lx) - hw) / soft)) * (1 - smooth((Math.abs(lz) - hd) / soft)); if (k <= 0) continue;
    COL[i * 3] = lerp(COL[i * 3], cc.r, k); COL[i * 3 + 1] = lerp(COL[i * 3 + 1], cc.g, k); COL[i * 3 + 2] = lerp(COL[i * 3 + 2], cc.b, k);
    rgb8(DT, i, [cc.r, cc.g, cc.b]); if (dirt) W4[i * 4 + 1] = Math.max(W4[i * 4 + 1], b8(k * dirt)); else { GT[i * 3] = lerp(GT[i * 3], cc.r * 255, k); GT[i * 3 + 1] = lerp(GT[i * 3 + 1], cc.g * 255, k); GT[i * 3 + 2] = lerp(GT[i * 3 + 2], cc.b * 255, k); } RD[i] = Math.min(RD[i], 3 - k * 2.9); }
}
function darken(x, z, r, amt) { for (let zz = z - r; zz <= z + r; zz += HS) for (let xx = x - r; xx <= x + r; xx += HS) { const d = Math.hypot(xx - x, zz - z); if (d > r) continue; const i = gi(xx, zz) * 3, k = 1 - amt * (1 - d / r); COL[i] *= k; COL[i + 1] *= k * 1.01; COL[i + 2] *= k * 1.04; for (const A of [GT, DT]) { A[i] *= k; A[i + 1] = Math.min(255, A[i + 1] * k * 1.01); A[i + 2] = Math.min(255, A[i + 2] * k * 1.04); } } }

// ---------- collision: circles and turned boxes in a coarse grid ----------
export class CGrid {
  constructor(cs = 16) { this.cs = cs; this.m = new Map(); this.all = []; }
  _cells(x0, z0, x1, z1, fn) { const cs = this.cs; for (let iz = Math.floor(z0 / cs); iz <= Math.floor(z1 / cs); iz++) for (let ix = Math.floor(x0 / cs); ix <= Math.floor(x1 / cs); ix++) fn((ix + 512) * 2048 + iz + 512); }
  add(c) { // circle {x,z,r} or box {x,z,hw,hd,yaw}; optional top (y) so tall things can be jumped onto later, low: true to ignore for sight
    if (c.hw !== undefined) { c.c = Math.cos(c.yaw || 0); c.s = Math.sin(c.yaw || 0); c.R = Math.hypot(c.hw, c.hd); } else c.R = c.r;
    this._cells(c.x - c.R, c.z - c.R, c.x + c.R, c.z + c.R, k => { let a = this.m.get(k); if (!a) this.m.set(k, a = []); a.push(c); }); this.all.push(c); return c;
  }
  // Reindex a movable circle or box without leaving stale entries or growing all.
  moveCollider(c, x, z) {
    if (c.x === x && c.z === z) return;
    const visit = fn => this._cells(c.x-c.R, c.z-c.R, c.x+c.R, c.z+c.R, fn);
    visit(k => {
      const a = this.m.get(k), index = a?.indexOf(c) ?? -1;
      if (index >= 0) a.splice(index,1);
      if (a && !a.length) this.m.delete(k);
    });
    c.x = x; c.z = z;
    visit(k => {
      if (!this.m.has(k)) this.m.set(k,[]);
      this.m.get(k).push(c);
    });
  }
  remove(c) { c.off = true; }
  // push a circle (x,z,r) out of everything; returns true if it touched something
  resolve(p, r, y = 0) {
    let hit = false; const cs = this.cs, ix = Math.floor(p.x / cs), iz = Math.floor(p.z / cs);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const list = this.m.get((ix + a + 512) * 2048 + iz + b + 512); if (!list) continue;
      for (const c of list) { if (c.off || (c.top !== undefined && y > c.top - .25)) continue;
        if (c.hw === undefined) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-5) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; hit = true; } }
        else { const dx = p.x - c.x, dz = p.z - c.z, lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, qx = clamp(lx, -c.hw, c.hw), qz = clamp(lz, -c.hd, c.hd); let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
          if (d < r) { let nx, nz; if (d > 1e-5) { nx = qx + ex / d * r; nz = qz + ez / d * r; } else { const px = c.hw - Math.abs(lx), pz = c.hd - Math.abs(lz); if (px < pz) { nx = (lx > 0 ? 1 : -1) * (c.hw + r); nz = lz; } else { nx = lx; nz = (lz > 0 ? 1 : -1) * (c.hd + r); } }
            p.x = c.x + nx * c.c + nz * c.s; p.z = c.z - nx * c.s + nz * c.c; hit = true; } } } }
    return hit;
  }
  // is the straight line between two points blocked by a wall-sized thing (for sight and the camera)
  // A short sweep can cross a thin wall between the sight test's samples.
  // Test the segment against each nearby solid in its own coordinate system.
  blocksBlow(a, b) {
    const dx = (b.x - a.x) * .5, dz = (b.z - a.z) * .5;
    const x = a.x + dx, z = a.z + dz, y = Math.min(a.y || 0, b.y || 0) + .8;
    const x0 = Math.floor(Math.min(a.x, b.x) / this.cs), x1 = Math.floor(Math.max(a.x, b.x) / this.cs);
    const z0 = Math.floor(Math.min(a.z, b.z) / this.cs), z1 = Math.floor(Math.max(a.z, b.z) / this.cs);
    for (let i = x0; i <= x1; ++i) for (let j = z0; j <= z1; ++j) {
      const list = this.m.get((i + 512) * 2048 + j + 512);
      if (!list) continue;
      for (const c of list) {
        if (c.off || c.low || c.top < y) continue;
        const u = x - c.x, v = z - c.z;
        if (c.hw === undefined) {
          if (!(c.r > 1.2)) continue;
          const t = clamp(-(u * dx + v * dz) / (dx * dx + dz * dz || 1), -1, 1);
          if ((u + dx * t) ** 2 + (v + dz * t) ** 2 < c.r * c.r) return true;
        } else {
          const ax = u * c.c - v * c.s, az = u * c.s + v * c.c;
          const hx = dx * c.c - dz * c.s, hz = dx * c.s + dz * c.c;
          if (Math.abs(ax) >= c.hw + Math.abs(hx) || Math.abs(az) >= c.hd + Math.abs(hz)) continue;
          if (Math.abs(az * hx - ax * hz) <= c.hw * Math.abs(hz) + c.hd * Math.abs(hx)) return true;
        }
      }
    }
    return false;
  }
  blocked(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 1.2)), p = { x: 0, z: 0 };
    for (let i = 1; i < n; i++) { p.x = x0 + (x1 - x0) * i / n; p.z = z0 + (z1 - z0) * i / n; const cs = this.cs, list = this.m.get((Math.floor(p.x / cs) + 512) * 2048 + Math.floor(p.z / cs) + 512); if (!list) continue;
      for (const c of list) { if (c.off || c.low) continue; if (c.hw === undefined) { if (c.r > 1.2 && Math.hypot(p.x - c.x, p.z - c.z) < c.r * .8) return true; } else { const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx * c.c - dz * c.s) < c.hw && Math.abs(dx * c.s + dz * c.c) < c.hd) return true; } } }
    return false; }
}

// ---------- things that grow ----------
export const PR = {};
const blobDef = seed => v => { const n = 1 + Math.sin(v.x * 5.1 + seed) * Math.cos(v.z * 4.3 + seed * 2) * .09 + Math.sin(v.y * 6 + seed) * .05; v.multiplyScalar(n); };
function initProtos() {
  const LEAF = [0x2f8f3e, 0x86d84e];
  // the Salt Coast: pines the wind has leaned on for a century, pale rock with a tide-line, heather, and driftwood
  for (let v = 0; v < 2; v++) { const gb = new GB(), lean = .32 + v * .14, th = 3.4 + v * .8, SP = [0x1f4a44, 0x3f8a6a];
    gb.cyl(.14, .3, th, 6, { p: [th * lean * .45, th / 2, 0], r: [0, 0, -lean], col: [0x4a3a30, 0x6a5444], tile: TILE.bark, uvS: .6 });
    for (let i = 0; i < 4; i++) gb.sph(1, 7, 5, { p: [th * lean * .9 + .5 + i * .55, th * .96 - i * .22 + (i % 2) * .3, (i % 2 - .5) * .7], s: [1.5 - i * .2, .5, 1.1 - i * .12], col: SP, tile: TILE.leaf, uvS: .42, sway: .2 });
    gb.sph(1, 6, 4, { p: [th * lean * .5, th * .62, .2], s: [.8, .3, .7], col: SP, tile: TILE.leaf, uvS: .42, sway: .2 });
    PR['seapine' + v] = { pr: gb.proto(), r: .3, sh: 1.6 }; }
  for (let v = 0; v < 2; v++) { const gb = new GB(), s = 1 + v * .5;
    gb.ico(1, 1, { p: [0, .55 * s, 0], s: [1.2 * s, .75 * s, 1 * s], col: [0x4a5058, 0xc8ccd0], flat: 1 }); gb.ico(.6, 0, { p: [.9 * s, .3 * s, .3], s: [1, .7, 1], col: [0x4a5058, 0xb4b8bc], flat: 1 });
    gb.ico(.5, 0, { p: [-.1, 1.02 * s, 0], s: [1.3 * s, .22, 1.1 * s], col: 0xf0f0ea, flat: 1 }); gb.cyl(1.22 * s, 1.26 * s, .14, 8, { p: [0, .16, 0], col: 0x2a3a34, open: true });
    PR['searock' + v] = { pr: gb.proto(), r: .95 * s, sh: 1.4 * s }; }
  { const gb = new GB(); for (let i = 0; i < 6; i++) gb.sph(.34, 6, 4, { p: [Math.cos(i * 1.1) * .45, .2 + (i % 2) * .08, Math.sin(i * 1.1) * .45], s: [1, .7, 1], col: i % 3 ? [0x6a3a6a, 0xc878b8] : [0x4a5a3a, 0x8a9a5a], sway: .1 }); PR.heather = { pr: gb.proto(), r: 0, sh: 0 }; }
  { const gb = new GB(); gb.cyl(.13, .2, 2.6, 6, { p: [0, .16, 0], r: [0, 0, Math.PI / 2 - .06], col: [0xb4aa98, 0xe4dccc] }); gb.cyl(.06, .09, .9, 5, { p: [.5, .4, .1], r: [.6, 0, .9], col: 0xd4ccbc }); gb.cyl(.05, .08, .7, 5, { p: [-.6, .35, -.1], r: [-.7, 0, -.8], col: 0xc4bcac }); PR.drift = { pr: gb.proto(), r: 0, sh: 0 }; }
  for (let v = 0; v < 3; v++) { const gb = new GB(), r = mulberry32(100 + v), th = 2.2 + r() * 1.3, tr = .3 + r() * .12, cr = 2.1 + r() * .8, cy = th + cr * .55;
    gb.lathe([[tr * 1.8, 0], [tr * 1.15, .4], [tr * .9, th * .6], [tr * .8, th + .4]], 7, { col: [0x6c4629, 0x91633a], tile: TILE.bark, uvS: .6 });
    const blob = (x, y, z, s) => gb.sph(1, 7, 5, { p: [x, y, z], s: [s * 1.08, s * .84, s * 1.08], col: LEAF, tile: TILE.leaf, uvS: .42, sway: .15, def: blobDef(v + x), puff: [0, cy - cr * .3, 0, .8] });
    blob(0, cy, 0, cr); blob(cr * .64, cy - cr * .28, cr * .2, cr * .62); blob(-cr * .56, cy - cr * .2, -cr * .32, cr * .66); blob(.1, cy + cr * .44, -cr * .1, cr * .58); if (v) blob(-cr * .1, cy - cr * .3, cr * .6, cr * .5);
    PR['oak' + v] = { pr: gb.proto(), r: tr * 1.1, sh: cr * 1.25 }; }
  for (let v = 0; v < 3; v++) { const gb = new GB(), n = 3 + (v > 0), tall = 1 + v * .16;
    gb.cyl(.2, .3, 1.8, 6, { p: [0, .9, 0], col: [0x5a3c26, 0x7a5434], tile: TILE.bark, uvS: .6 });
    for (let i = 0; i < n; i++) { const rr = (1.95 - i * (1.5 / n)) * (v === 2 ? .82 : 1); gb.cone(rr, 2.3 * tall, 8, { p: [0, 1.5 + i * 1.3 * tall + 1.1, 0], col: [0x1d6a3c, 0x55b458], tile: TILE.leaf, uvS: .5, sway: .05 + i * .05 }); }
    PR['pine' + v] = { pr: gb.proto(), r: .32, sh: 2.1 }; }
  { const gb = new GB(); gb.cyl(.12, .17, 4.4, 6, { p: [0, 2.2, 0], col: [0xd8d2c4, 0xf2eee4], tile: TILE.bark, uvS: .7 });
    for (const [x, y, z, s] of [[0, 4.9, 0, 1.25], [.7, 4.3, .2, .85], [-.6, 4.1, -.3, .9], [.1, 5.7, -.1, .8]]) gb.sph(1, 7, 5, { p: [x, y, z], s: [s, s * .95, s], col: [0x6fae3e, 0xd0e866], tile: TILE.leaf, uvS: .5, sway: .2, def: blobDef(x * 3), puff: [0, 4.5, 0, .8] });
    PR.birch = { pr: gb.proto(), r: .22, sh: 1.6 }; }
  for (let v = 0; v < 2; v++) { const gb = new GB(), r = mulberry32(300 + v), C = [0x5c525c, 0x8e8490];
    gb.lathe([[.5, 0], [.3, .5], [.24, 2.4], [.15, 3.6 + v]], 6, { col: C, tile: TILE.bark, uvS: .6 });
    for (let i = 0; i < 5; i++) { const a = r() * TAU, y = 1.6 + r() * 2, L = 1 + r() * 1.3; gb.cyl(.04, .1, L, 5, { p: [Math.cos(a) * L * .38, y + L * .32, Math.sin(a) * L * .38], r: [0, -a, -.9], col: C }); }
    PR['dead' + v] = { pr: gb.proto(), r: .34, sh: 1.2 }; }
  { const gb = new GB(); gb.lathe([[.62, 0], [.4, .5], [.34, 2.2], [.3, 3]], 7, { col: [0x5c4a30, 0x7c6a44], tile: TILE.bark, uvS: .6 });
    gb.sph(1, 12, 8, { p: [0, 4.0, 0], s: [2.9, 1.9, 2.9], col: [0x4f9450, 0xa4d878], tile: TILE.leaf, uvS: .4, sway: .16, def: blobDef(5), puff: [0, 3.0, 0, .85] });
    // the hanging part: a skirt that swells in the middle and ends in strands, so it reads as a willow and not as a drum
    gb.add(new THREE.CylinderGeometry(2.7, 2.15, 2.9, 16, 2, true), { p: [0, 2.85, 0], col: [0x5a9e54, 0x86c46a], tile: TILE.leaf, uvS: .4, sway: .34, def: v => { const a = Math.atan2(v.z, v.x), t = (v.y + 1.45) / 2.9, k = 1 + Math.sin(Math.PI * t) * .1 + Math.sin(a * 3 + 1) * .04; v.x *= k; v.z *= k; if (t < .1) v.y -= Math.abs(Math.sin(a * 4)) * 1.0 - .2; }, puff: [0, 3.0, 0, .85] });
    PR.willow = { pr: gb.proto(), r: .46, sh: 3 }; }
  { const gb = new GB(); gb.lathe([[.34, 0], [.2, .3], [.18, 1.3]], 6, { col: [0x6c4629, 0x91633a], tile: TILE.bark, uvS: .6 });
    for (const [x, y, z, s] of [[0, 2.1, 0, 1.3], [.7, 1.8, .2, .8], [-.6, 1.9, -.2, .85]]) gb.sph(1, 8, 6, { p: [x, y, z], s: [s, s * .85, s], col: [0x3f9a3e, 0x9ae052], tile: TILE.leaf, uvS: .45, sway: .12, def: blobDef(x), puff: [0, 1.75, 0, .8] });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = 1.05 + (i % 3) * .12; gb.sph(.1, 5, 4, { p: [Math.cos(a) * rr, 1.8 + Math.sin(i * 1.7) * .5, Math.sin(a) * rr], col: 0xe83a30 }); }
    PR.apple = { pr: gb.proto(), r: .26, sh: 1.6 }; }
  for (let v = 0; v < 2; v++) { const gb = new GB(); for (const [x, y, z, s] of [[0, .45, 0, .75], [.5, .35, .2, .5], [-.45, .38, -.15, .55]]) gb.sph(1, 7, 5, { p: [x, y, z], s: [s, s * .78, s], col: v ? [0x2f7f3e, 0x66bc4a] : [0x3f9a3e, 0x9ae052], tile: TILE.leaf, uvS: .6, sway: .06, def: blobDef(x + v), puff: [0, .1, 0, .8] });
    PR['bush' + v] = { pr: gb.proto(), r: 0, sh: 1 }; }
  for (let v = 0; v < 3; v++) { const gb = new GB(), r = mulberry32(500 + v), ks = [r(), r(), r(), r(), r(), r()];
    gb.ico(1, 1, { p: [0, .42, 0], s: [1.1 + ks[0] * .5, .7 + ks[1] * .5, .9 + ks[2] * .5], flat: 1, col: [0x83889a, 0xc0c5d2], tile: TILE.rock, uvS: .5, def: p => { p.multiplyScalar(.8 + (Math.sin(p.x * 3.3 + ks[3] * 9) * Math.cos(p.y * 2.9 + ks[4] * 9) + Math.sin(p.z * 3.7 + ks[5] * 9)) * .16); } });
    PR['rock' + v] = { pr: gb.proto(), r: .9, sh: 0 }; }
  { const gb = new GB(); gb.cyl(.38, .46, .5, 8, { p: [0, .25, 0], col: [0x6c4629, 0x91633a], tile: TILE.bark, uvS: .6 }); gb.cyl(.37, .37, .02, 8, { p: [0, .51, 0], col: 0xe0c898 }); PR.stump = { pr: gb.proto(), r: .45, sh: 0 }; }
  { const gb = new GB(); gb.cyl(.3, .34, 2.6, 7, { p: [0, .3, 0], r: [0, 0, Math.PI / 2], col: 0x7a5232, tile: TILE.bark, uvS: .6 }); gb.cyl(.29, .29, .02, 7, { p: [1.31, .3, 0], r: [0, 0, Math.PI / 2], col: 0xe0c898 }); PR.log = { pr: gb.proto(), r: 0, sh: 0 }; }
  { const gb = new GB(); for (let i = 0; i < 7; i++) { const a = i * .9; gb.cone(.035, 1.3 + (i % 3) * .3, 4, { p: [Math.cos(a) * .22, .7, Math.sin(a) * .22], r: [Math.sin(a) * .15, 0, Math.cos(a) * .15], col: [0x4f8a3e, 0xa8d060], sway: .3, swayY: 1 }); if (i % 3 === 0) gb.cyl(.045, .045, .22, 5, { p: [Math.cos(a) * .25, 1.35, Math.sin(a) * .25], col: 0x6a4428, sway: .3 }); }
    PR.reeds = { pr: gb.proto(), r: 0, sh: 0 }; }
  { const gb = new GB(); gb.sph(1, 9, 6, { p: [0, .7, 0], s: [1.3, 1.25, 1.3], col: [0xd4b048, 0xf0d870], tile: TILE.thatch, uvS: .5 }); PR.hay = { pr: gb.proto(), r: 1.25, sh: 1.6 }; }
  { const gb = new GB(); gb.box(.9, 3.4, .5, { p: [0, 1.6, 0], r: [.06, 0, -.05], col: [0x7d8291, 0xb9bfcc], tile: TILE.rock, uvS: .4 }); PR.menhir = { pr: gb.proto(), r: .6, sh: 1.2 }; }
  { const gb = new GB(), C = [0x3f7a4a, 0x7ab468]; gb.cyl(.32, .36, 4.2, 8, { p: [0, 2.1, 0], col: C, tile: TILE.leaf, uvS: .7 }); gb.sph(.32, 8, 5, { p: [0, 4.2, 0], col: C });
    for (const [s, y, h] of [[1, 1.7, 1.5], [-1, 2.3, 1.1]]) { gb.cyl(.2, .22, .8, 7, { p: [s * .5, y, 0], r: [0, 0, s * Math.PI / 2], col: C }); gb.cyl(.2, .2, h, 7, { p: [s * .86, y + h / 2, 0], col: C }); gb.sph(.2, 7, 5, { p: [s * .86, y + h, 0], col: C }); }
    for (let i = 0; i < 3; i++) gb.sph(.09, 5, 4, { p: [Math.sin(i * 2.1) * .2, 4.45, Math.cos(i * 2.1) * .2], col: 0xff8a50 }); PR.spine = { pr: gb.proto(), r: .4, sh: .9 }; }
  { const gb = new GB(); for (const [x, y, z, s] of [[0, .35, 0, .6], [.45, .28, .2, .42], [-.4, .3, -.15, .45]]) gb.sph(1, 6, 4, { p: [x, y, z], s: [s, s * .7, s], col: [0x8a9060, 0xc0c08a], tile: TILE.leaf, uvS: .6, sway: .08 }); PR.scrub = { pr: gb.proto(), r: 0, sh: .6 }; }
  for (let v = 0; v < 2; v++) { const gb = new GB(), r = mulberry32(700 + v), ks = [r(), r(), r()]; gb.ico(1, 1, { p: [0, .5, 0], s: [1.3 + ks[0] * .6, .8 + ks[1] * .7, 1.1 + ks[2] * .5], flat: 1, col: [0xa0543a, 0xe0926a], tile: TILE.rock, uvS: .5 }); PR['redrock' + v] = { pr: gb.proto(), r: 1.1, sh: 0 }; }
  for (let v = 0; v < 2; v++) { const gb = new GB(), H = 7 + v * 2.5; gb.lathe([[.9, 0], [.5, .8], [.38, 2], [.32, H]], 7, { col: [0x5a4a32, 0x8a7a52], tile: TILE.bark, uvS: .6 }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + v; gb.box(.12, 1.4, 1, { p: [Math.cos(a) * .55, .6, Math.sin(a) * .55], r: [0, -a, 0], col: [0x5a4a32, 0x8a7a52] }); }
    for (const [y, s] of [[H, 3.4], [H - 1.6, 2.6]]) gb.sph(1, 10, 6, { p: [0, y, 0], s: [s, s * .32, s], col: [0x1f5a2a, 0x4a9a3a], tile: TILE.leaf, uvS: .4, sway: .08, def: blobDef(v * 3 + y) });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + v, r = 1.6 + (i % 2) * .8; gb.cyl(.03, .03, 2.4, 3, { p: [Math.cos(a) * r, H - 1.6, Math.sin(a) * r], col: 0x3a6a2a, sway: .3, swayY: 1 }); } PR['jtree' + v] = { pr: gb.proto(), r: .6, sh: 3.2 }; }
  { const gb = new GB(); for (let i = 0; i < 9; i++) { const a = i * .7; gb.box(.18, .03, 1.3, { p: [Math.cos(a) * .5, .45 + (i % 3) * .08, Math.sin(a) * .5], r: [-.6, -a + Math.PI / 2, 0], col: [0x2f7a3a, 0x7ac85a], sway: .25 }); } PR.fern = { pr: gb.proto(), r: 0, sh: .8 }; }
  { const gb = new GB(); for (let i = 0; i < 6; i++) gb.cyl(.17 - i * .015, .19 - i * .015, 1.1, 6, { p: [i * .12, .55 + i * 1.02, 0], r: [0, 0, -.11], col: [0x7a6a48, 0xa8946a], tile: TILE.bark, uvS: .6 });
    for (let i = 0; i < 7; i++) { const a = i * .9; gb.box(.5, .04, 2.6, { p: [.7 + Math.cos(a) * 1.1, 6.3, Math.sin(a) * 1.1], r: [-.35, -a + Math.PI / 2, 0], col: [0x3a8a3a, 0x8ad05a], sway: .2 }); } PR.palm = { pr: gb.proto(), r: .3, sh: 1.6 }; }
  { const gb = new GB(); gb.box(1.4, 1.6, .8, { p: [0, .8, 0], r: [.08, .3, .05], col: [0x7a8a6a, 0xb0b89a], tile: TILE.stone, uvS: .4 }); gb.box(1, .3, 1.2, { p: [.9, .15, .4], col: [0x6a7a5a, 0x9aa88a], tile: TILE.stone, uvS: .4 }); gb.sph(.5, 6, 4, { p: [-.3, 1.6, 0], s: [1.2, .3, 1], col: 0x3a7a32 }); PR.ruinbit = { pr: gb.proto(), r: .9, sh: 0 }; }
  { const gb = new GB(); for (let i = 0; i < 4; i++) gb.cone(.5 + (i % 2) * .3, 3 + i * 1.3, 5, { p: [Math.cos(i * 1.6) * .5, (3 + i * 1.3) / 2, Math.sin(i * 1.6) * .5], r: [Math.sin(i) * .15, 0, Math.cos(i) * .15], col: [0x1a161e, 0x4a3a5a], tile: TILE.rock, uvS: .4 }); PR.spire = { pr: gb.proto(), r: 1, sh: 1 }; }
  { const gb = new GB(); for (let i = 0; i < 6; i++) gb.cyl(.45, .45, 1.2 + (i * 7 % 5) * .5, 6, { p: [Math.cos(i * 1.1) * .7, (1.2 + (i * 7 % 5) * .5) / 2, Math.sin(i * 1.1) * .7], col: [0x2a2a30, 0x5a5a64], tile: TILE.rock, uvS: .5 }); PR.basalt = { pr: gb.proto(), r: 1.2, sh: .5 }; }
  { const gb = new GB(); let y = 0; for (const [w, h] of [[2.2, 2.4], [1.7, 2.6], [1.9, 2], [1.3, 2.2], [1.8, 1.1]]) { gb.ico(1, 1, { p: [0, y + h / 2, 0], s: [w, h * .62, w * .9], flat: 1, col: [0xa0543a, 0xe8a070], tile: TILE.rock, uvS: .4 }); y += h * .86; } PR.hoodoo = { pr: gb.proto(), r: 1.6, sh: 1.6 }; }
  { const gb = new GB(), b = 0xeee8d6; gb.cyl(.035, .035, .9, 5, { p: [0, .1, 0], r: [0, 0, 1.4], col: b }); for (let i = 0; i < 4; i++) gb.torus(.18, .025, 4, 7, { p: [-.3 + i * .16, .2, 0], r: [0, Math.PI / 2, 0], s: [1, 1.2, 1], col: b }); gb.sph(.13, 6, 5, { p: [.55, .14, .1], col: b }); PR.bones = { pr: gb.proto(), r: 0, sh: 0 }; }
}
// plants you can pick: one small model per kind
const plantGeo = {};
// the plain one always, or the model (wildart.js) if it has come and nobody asked for the plain
export const plantMesh = (kind, plain) => new THREE.Mesh(!plain && X.pickGeo?.(kind) || plantShape(kind), M.world);
export function plantShape(kind) {
  if (!plantGeo[kind]) { const p = PLANTS[kind], gb = new GB(), c = p.col, G1 = [0x3f8a3a, 0x8ad050];
    if (p.shape === 'flower') { for (let i = 0; i < 3; i++) { const x = (i - 1) * .13, h = .3 + i * .07; gb.cyl(.012, .016, h, 4, { p: [x, h / 2, i * .05], col: G1 }); gb.sph(.07, 6, 5, { p: [x, h + .03, i * .05], s: [1, .6, 1], col: c }); gb.sph(.03, 5, 4, { p: [x, h + .06, i * .05], col: 0xfff2a0 }); } for (let i = 0; i < 4; i++) gb.cone(.05, .2, 4, { p: [Math.cos(i * 1.6) * .1, .08, Math.sin(i * 1.6) * .1], r: [Math.sin(i * 1.6) * .7, 0, -Math.cos(i * 1.6) * .7], col: G1 }); }
    else if (p.shape === 'bush') { gb.sph(1, 7, 5, { p: [0, .4, 0], s: [.6, .5, .6], col: [0x2f7f3e, 0x6cc04a], tile: TILE.leaf, uvS: .7 }); for (let i = 0; i < 10; i++) { const a = i * 2.4; gb.sph(.055, 5, 4, { p: [Math.cos(a) * .5, .35 + Math.sin(i * 1.3) * .25, Math.sin(a) * .5], col: c }); } }
    else if (p.shape === 'root') { for (let i = 0; i < 4; i++) gb.cone(.07, .45, 4, { p: [Math.cos(i * 1.6) * .07, .22, Math.sin(i * 1.6) * .07], r: [Math.sin(i * 1.6) * .5, 0, -Math.cos(i * 1.6) * .5], s: [1, 1, .3], col: G1 }); gb.sph(.1, 6, 5, { p: [0, .04, 0], col: c }); }
    else if (p.shape === 'shroom') { for (const [x, z, s] of [[0, 0, 1], [.16, .08, .7], [-.12, .12, .6]]) { gb.cyl(.03 * s, .04 * s, .2 * s, 5, { p: [x, .1 * s, z], col: 0xf0e8d8 }); gb.sph(.11 * s, 7, 5, { p: [x, .2 * s, z], s: [1, .6, 1], col: [shadeHex(c, .7), c] }); } }
    else if (p.shape === 'thistle') { gb.cyl(.02, .03, .6, 4, { p: [0, .3, 0], col: 0x7a8a6a }); gb.ico(.09, 0, { p: [0, .64, 0], col: c }); for (let i = 0; i < 5; i++) gb.cone(.04, .3, 4, { p: [Math.cos(i * 1.26) * .12, .2 + i * .06, Math.sin(i * 1.26) * .12], r: [Math.sin(i * 1.26) * 1.1, 0, -Math.cos(i * 1.26) * 1.1], col: 0x8a9a7a }); }
    else if (p.shape === 'moss') { for (let i = 0; i < 5; i++) gb.sph(.14, 6, 4, { p: [Math.cos(i * 1.3) * .18, .04, Math.sin(i * 1.3) * .18], s: [1, .4, 1], col: c }); }
    else if (p.shape === 'reed') { for (let i = 0; i < 5; i++) { gb.cone(.03, 1.2, 4, { p: [Math.cos(i * 1.3) * .14, .6, Math.sin(i * 1.3) * .14], col: [0x4f8a3e, 0xa8d060], sway: .25, swayY: 1 }); } gb.cyl(.04, .04, .2, 5, { p: [0, 1.15, 0], col: c }); }
    else if (p.shape === 'wheat') { for (let i = 0; i < 6; i++) { const a = i * 1.05; gb.cone(.025, .95, 4, { p: [Math.cos(a) * .12, .48, Math.sin(a) * .12], col: [0xb89a40, c], sway: .22, swayY: 1 }); gb.sph(.04, 5, 4, { p: [Math.cos(a) * .13, .93, Math.sin(a) * .13], s: [1, 2.2, 1], col: c, sway: .22 }); } }
    else if (p.shape === 'ore') { gb.ico(1, 1, { p: [0, .35, 0], s: [.8, .6, .7], flat: 1, col: [0x6d7282, 0xa9aebc], tile: TILE.rock, uvS: .6, def: v => v.multiplyScalar(.85 + Math.sin(v.x * 4) * Math.cos(v.z * 3) * .18) }); for (let i = 0; i < 6; i++) { const a = i * 1.05; gb.ico(.13, 0, { p: [Math.cos(a) * .52, .32 + Math.sin(i * 2.1) * .2, Math.sin(a) * .46], col: c, flat: 1 }); } }
    plantGeo[kind] = gb.build(); }
  return plantGeo[kind];
}
const _sc = new THREE.Color(); const shadeHex = (h, k) => { _sc.set(h).multiplyScalar(k); return _sc.getHex(); };

// ---------- scatter: decide what stands where (cheap), build the meshes later (per chunk, when near) ----------
export const chunks = [];
const SCN = { 0: [['oak0', .012], ['oak1', .01], ['apple', .006], ['birch', .008], ['bush0', .03], ['rock0', .012], ['rock1', .008]],
  1: [['oak0', .16], ['oak1', .16], ['oak2', .14], ['pine0', .07], ['pine1', .06], ['birch', .05], ['bush0', .07], ['bush1', .07], ['rock2', .03], ['stump', .025], ['log', .02]],
  2: [['dead0', .05], ['dead1', .05], ['rock0', .04], ['rock1', .04], ['rock2', .03], ['bones', .03], ['menhir', .004]],
  3: [['willow', .05], ['reeds', .22], ['bush1', .04], ['rock1', .02], ['log', .02]], 4: [['pine0', .08], ['pine1', .07], ['pine2', .08], ['rock0', .07], ['rock1', .06], ['rock2', .06], ['bush1', .03]],
  5: [['seapine0', .02], ['seapine1', .014], ['heather', .06], ['searock0', .018], ['searock1', .012], ['birch', .006], ['drift', .008]], 6: [['searock0', .04], ['searock1', .03], ['heather', .035], ['drift', .03], ['rock2', .01]],
  7: [['seapine0', .15], ['seapine1', .13], ['pine2', .09], ['heather', .06], ['searock1', .025], ['stump', .02], ['log', .02]],
  8: [['scrub', .035], ['spine', .016], ['hoodoo', .006], ['redrock0', .02], ['redrock1', .014], ['dead1', .006], ['bones', .006]], 9: [['scrub', .06], ['spine', .01], ['redrock1', .02], ['dead0', .008]],
  10: [['redrock0', .02], ['redrock1', .02], ['bones', .01]],
  11: [['jtree0', .09], ['jtree1', .08], ['palm', .04], ['fern', .14], ['bush1', .06], ['oak2', .03], ['log', .015], ['rock2', .01]], 12: [['fern', .08], ['palm', .03], ['ruinbit', .03], ['jtree1', .03], ['rock1', .02]],
  13: [['reeds', .2], ['fern', .05], ['willow', .02], ['palm', .03]], 14: [['spire', .02], ['basalt', .015], ['dead1', .01], ['rock0', .015], ['bones', .006]], 15: [], 16: [['spire', .04], ['basalt', .03]] };
const PLN = { 11: ['duskcap', 'tuskroot', 'moonmoss', 'sunwort'], 12: ['moonmoss', 'duskcap'], 13: ['reed', 'bogbean'], 14: ['ashthistle', 'iron', 'copper', 'iron'], 15: ['iron'], 16: ['iron', 'copper'], 8: ['ashthistle', 'iron', 'copper'], 9: ['ashthistle', 'sunwort'], 10: ['iron', 'iron', 'copper'], 5: ['sunwort', 'hollin', 'tuskroot'], 6: ['reed', 'sunwort'], 7: ['duskcap', 'tuskroot', 'hollin'], 0: ['sunwort', 'sunwort', 'hollin'], 1: ['tuskroot', 'duskcap', 'hollin', 'tuskroot'], 2: ['gravebloom', 'ashthistle', 'iron'], 3: ['bogbean', 'moonmoss', 'reed', 'duskcap'], 4: ['iron', 'copper', 'ashthistle', 'iron'] };
export const clears = [];     // extra no-tree circles registered by places.js before scatter
function scatter(cell) {
  for (let cz = 0; cz < NCZ; cz++) for (let cx = 0; cx < NCX; cx++) { const ch = { cx, cz, x0: X0 + cx * CH, z0: Z0 + cz * CH, props: [], plants: [], built: false, mesh: null, detail: null, terrain: null }; chunks.push(ch);
    const STEP = 5.4, n = Math.floor(CH / STEP); ch.void = ![[0, 0], [CH, 0], [0, CH], [CH, CH], [CH / 2, CH / 2]].some(([a, b]) => inPlay(ch.x0 + a, ch.z0 + b, -90));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const sx = (cx - CXV) * 64 + i, sz = (cz - CZV) * 64 + j, x = ch.x0 + (i + hash2(sx, sz, 1)) * STEP, z = ch.z0 + (j + hash2(sx, sz, 2)) * STEP, h = hgt(x, z), reg = regionAt(x, z), rd = roadDist(x, z);
      if (!inPlay(x, z, 6)) continue;
      let ok = true; for (const f of FLATS) if (Math.hypot(x - f.x, z - f.z) < f.r + 1.5) { ok = false; break; } if (ok) for (const c of clears) if (Math.hypot(x - c.x, z - c.z) < c.r) { ok = false; break; } if (!ok) continue;
      const roll = hash2(sx, sz, 3), list = SCN[reg]; let acc = 0, type = null; for (const [t, p] of list) { acc += p; if (roll < acc) { type = t; break; } }
      if (type) { const pr = PR[type], small = !pr.r, wet = type === 'reeds'; if (rd < (small ? 2.2 : 4.6)) continue; if (wet ? (h < -.5 || h > .9) : h < .55) continue; if (slopeAt(x, z) > (type.startsWith('rock') ? 1.4 : .75)) continue;
        const s = (.8 + hash2(sx, sz, 4) * .5) * (reg === 1 && pr.sh > 2 ? 1.18 : 1), ry = hash2(sx, sz, 5) * TAU; const pp = { t: type, x, y: h - .05, z, ry, s, id: sx * 100003 + sz }; ch.props.push(pp);
        if (pr.r) pp.col = cell.col.add({ x, z, r: pr.r * s, low: pr.r * s < .5 }); if (pr.sh) darken(x + .8, z + .6, pr.sh * s * 1.25, .27); continue; }
      // something worth picking, now and then
      if (hash2(sx, sz, 6) < (reg === 0 ? .018 : .034) && rd > 2.4 && h > (reg === 3 ? -.3 : .6) && slopeAt(x, z) < .8) { const kinds = PLN[reg], kind = kinds[(hash2(sx, sz, 7) * kinds.length) | 0];
        ch.plants.push({ id: `p${cx - CXV}_${cz - CZV}_${ch.plants.length}`, kind, x, y: h, z, ry: hash2(sx, sz, 8) * TAU }); if (PLANTS[kind].shape === 'ore') cell.col.add({ x, z, r: .7, low: true }); }
    } }
}
const plantQ = [];
export function addPlant(kind, x, z, id, owner) { const ch = chunkAt(x, z); if (!ch) { if (!chunks.length) plantQ.push([kind, x, z, id, owner]); return; } const p = { id, kind, x, y: hgt(x, z), z, ry: hash2(x * 7, z * 7, 9) * TAU, owner }; ch.plants.push(p); return p; }
export const chunkAt = (x, z) => chunks[clamp(Math.floor((z - Z0) / CH), 0, NCZ - 1) * NCX + clamp(Math.floor((x - X0) / CH), 0, NCX - 1)];
function buildTerrain(group) {
  const n = CH / HS, idx = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if ((i + j) % 2) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
  TER = { n, idx, group };
}
let TER = null;
// how far to the left or right of its road a place lies (4 m is the most), and how clearly it lies on one road alone: at crossings and ends the cart tracks lose themselves
function rutAt(x, z, out, o) { let a = 1e9, b = 1e9, sd = 0, end = false; for (const r of ROADS) { let m = 1e9, s = 0, e = false; const p = r.p; for (let i = 0; i < p.length - 1; i++) { const ax = p[i][0], az = p[i][1], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az, t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), q = clamp(t, 0, 1), d = Math.hypot(x - ax - dx * q, z - az - dz * q); if (d < m) { m = d; s = Math.sign((x - ax) * dz - (z - az) * dx) || 1; e = t < 0 && i === 0 || t > 1 && i === p.length - 2; } } if (m < a) { b = a; a = m; sd = s; end = e; } else if (m < b) b = m; }
  out[o] = clamp(sd * a / 4, -1, 1) * 127; out[o + 1] = (end ? 0 : smooth((b - a - 4) / 2.5)) * 127; }
function makeTerrain(ch) { if (!paved) { paved = true; applyPave(); } const { n, idx, group } = TER;
  { const cnt = (n + 1) * (n + 1), pos = new Float32Array(cnt * 3), nor = new Float32Array(cnt * 3), col = new Uint8Array(cnt * 3), dc = new Uint8Array(cnt * 3), w0 = new Uint8Array(cnt * 4), w1 = new Uint8Array(cnt * 4), ru = new Int8Array(cnt * 2);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = j * (n + 1) + i, xi = (ch.x0 - X0) / HS + i, zi = (ch.z0 - Z0) / HS + j, g = zi * HN + xi;
      pos[k * 3] = X0 + xi * HS; pos[k * 3 + 1] = H[g]; pos[k * 3 + 2] = Z0 + zi * HS;
      const hl = H[zi * HN + Math.max(0, xi - 1)], hr = H[zi * HN + Math.min(NX - 1, xi + 1)], hd = H[Math.max(0, zi - 1) * HN + xi], hu = H[Math.min(NZ - 1, zi + 1) * HN + xi], nx = hl - hr, nz = hd - hu, ny = 2 * HS, L = Math.hypot(nx, ny, nz);
      nor[k * 3] = nx / L; nor[k * 3 + 1] = ny / L; nor[k * 3 + 2] = nz / L; for (let q = 0; q < 3; q++) { col[k * 3 + q] = GT[g * 3 + q]; dc[k * 3 + q] = DT[g * 3 + q]; } for (let q = 0; q < 4; q++) w0[k * 4 + q] = W4[g * 4 + q]; w1[k * 4] = K2[g * 2]; w1[k * 4 + 1] = K2[g * 2 + 1]; w1[k * 4 + 2] = PV[g]; if (RD[g] < 5) rutAt(pos[k * 3], pos[k * 3 + 2], ru, k * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setAttribute('aDirt', new THREE.BufferAttribute(dc, 3, true)); g.setAttribute('aW0', new THREE.BufferAttribute(w0, 4, true)); g.setAttribute('aW1', new THREE.BufferAttribute(w1, 4)); g.setAttribute('aRut', new THREE.BufferAttribute(ru, 2, true));
    g.setIndex(idx); g.computeBoundingSphere(); ch.terrain = new THREE.Mesh(g, M.terrain); group.add(ch.terrain); }
}
function buildChunk(ch, cell) {
  ch.wild = false; ch.wl = null;
  const gb = new GB(); for (const p of ch.props) { const t = X.propType ? X.propType(p) : p.t; if (t && PR[t]) gb.stamp(PR[t].pr, p.x, p.y, p.z, p.ry, t === p.t ? p.s : Math.min(1.1, p.s)); }
  if (gb.count) { ch.mesh = gb.mesh(M.world); cell.group.add(ch.mesh); }
  ch.detail = new THREE.Group(); cell.group.add(ch.detail);
  for (const p of ch.plants) { const m = plantMesh(p.kind, true); m.position.set(p.x, p.y, p.z); m.rotation.y = p.ry; if (PLANTS[p.kind].shape === 'ore') m.scale.setScalar(1.3); p.mesh = m; m.visible = !X.picked?.(p.id); ch.detail.add(m); }
  for (const f of ch.onBuild || []) f(ch); ch.built = true;
}
export function propsNear(x, z, r) { const out = [], i0 = Math.floor((x - r - X0) / CH), i1 = Math.floor((x + r - X0) / CH), j0 = Math.floor((z - r - Z0) / CH), j1 = Math.floor((z + r - Z0) / CH); for (let j = Math.max(0, j0); j <= Math.min(NCZ - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(NCX - 1, i1); i++) { const ch = chunks[j * NCX + i]; if (ch) for (const p of ch.props) if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) out.push(p); } return out; }
export function rebuildChunkAt(x, z) { const ch = chunkAt(x, z), cell = G.cells.vale; if (!ch || !ch.built || !cell) return; dropChunk(ch, cell); buildChunk(ch, cell); }
function dropChunk(ch, cell) { if (ch.mesh) { cell.group.remove(ch.mesh); ch.mesh.geometry.dispose(); ch.mesh = null; } if (ch.detail) { cell.group.remove(ch.detail); for (const p of ch.plants) p.mesh = null; ch.detail = null; } ch.built = ch.wild = false; ch.wl = null; }
export function updateChunks(cell, px, pz, all = false) {
  let budget = all ? 999 : 1;
  for (const ch of chunks) { const d = Math.hypot(ch.x0 + CH / 2 - px, ch.z0 + CH / 2 - pz);
    if (!ch.terrain && TER && !ch.void && d < 720) makeTerrain(ch); else if (ch.terrain && d > 940) { TER.group.remove(ch.terrain); ch.terrain.geometry.dispose(); ch.terrain = null; }
    if (!ch.built && d < 300 && budget > 0) { buildChunk(ch, cell); budget--; } else if (ch.built && d > 380) dropChunk(ch, cell);
    if (ch.detail) ch.detail.visible = d < (G.quality === 0 ? 95 : 130); if (ch.mesh) ch.mesh.visible = !ch.wild && d < (G.quality === 0 ? 235 : 350); if (ch.terrain) ch.terrain.visible = d < (G.quality === 0 ? 420 : 620); }
  X.wildTick?.(cell);      // the squares close by are drawn piece by piece (wildart.js)
}

// ---------- water ----------
function buildWater(group) {
  // Each patch has its own bounds. Looking inland no longer submits the whole
  // sea. Adjacent patches sample the same world grid, depth and waves at a seam.
  const st = 4, n = (X1 - X0) / st, nz = (Z1 - Z0) / st, side = 60;
  const water = new THREE.Group(), material = waterMat();
  for (let j0 = 0; j0 < nz; j0 += side) for (let i0 = 0; i0 < n; i0 += side) {
    const endI = Math.min(n, i0 + side), endJ = Math.min(nz, j0 + side);
    const pos = [], dep = [], idx = [], vertices = new Int32Array((side + 1) ** 2);
    const vid = (i, j) => {
      const k = (j - j0) * (side + 1) + (i - i0);
      if (vertices[k]) return vertices[k] - 1;
      const x = X0 + i * st, z = Z0 + j * st;
      pos.push(x, 0, z);
      return (vertices[k] = dep.push(Math.max(0, -hgt(x, z)))) - 1;
    };
    for (let j = j0; j < endJ; j++) for (let i = i0; i < endI; i++) {
      const x = X0 + i * st, z = Z0 + j * st;
      if (!inPlay(x + 2, z + 2, -40) || Math.min(hgt(x, z), hgt(x + st, z), hgt(x, z + st), hgt(x + st, z + st)) > .25) continue;
      const a = vid(i, j), b = vid(i + 1, j), c = vid(i, j + 1), d = vid(i + 1, j + 1);
      idx.push(a, c, b, b, c, d);
    }
    if (!idx.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aDepth', new THREE.Float32BufferAttribute(dep, 1));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, material);
    m.renderOrder = 2;
    water.add(m);
  }
  group.add(water);
  return water;
}

// ---------- grass and flowers around you (meadow.js) ----------
export const cutGrass = (x, z, r) => X.meadow?.cut(x, z, r) || [], updateGrass = (x, z) => { X.meadow?.vale(G.cells?.vale?.group); X.meadow?.at(x, z); };
// what lies underfoot at a place, between the corners it is known at: out[0..3] how far it is paved, trodden, rock and open earth, out[4..6] the colour of what grows there, out[7] how far it is woodland floor
export function groundAt(x, z, out) { const fx = clamp((x - X0) / HS, 0, NX - 1.001), fz = clamp((z - Z0) / HS, 0, NZ - 1.001), ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, i = iz * HN + ix, a = (1 - tx) * (1 - tz), b = tx * (1 - tz), c = (1 - tx) * tz, d = tx * tz, mix = (A, n, k) => (A[i * n + k] * a + A[(i + 1) * n + k] * b + A[(i + HN) * n + k] * c + A[(i + HN + 1) * n + k] * d) / 255;
  for (let k = 0; k < 4; k++) out[k] = mix(W4, 4, k); for (let k = 0; k < 3; k++) out[4 + k] = mix(GT, 3, k); out[7] = mix(K2, 2, 0); return out; }

// ---------- sky and the light of day ----------
export const env = { sky: null, clouds: null, sun: new THREE.Vector3(), night: 0 };
const KEYS = [ // hour, top, mid, bottom, sunlight, shade, haze, glow, stars
  [0, '#081640', '#16306c', '#2c4c8e', [.5, .62, .95], [.2, .26, .46], '#243c74', 1, 1], [4.6, '#0a1a48', '#1c3878', '#34589a', [.5, .62, .95], [.2, .26, .46], '#2a4480', 1, 1],
  [6, '#3c64b8', '#f2a878', '#ffdcaa', [1.08, .86, .68], [.5, .46, .64], '#ecc0a8', .5, .15], [7.6, '#2f7fe8', '#7cc4f6', '#d8f0ff', [1.07, 1.0, .88], [.54, .58, .75], '#c4e4ff', 0, 0],
  [12, '#2a78e6', '#74bff5', '#d4efff', [1.08, 1.03, .93], [.56, .61, .78], '#c0e3ff', 0, 0], [17, '#2f7ae0', '#86c2ee', '#e4eef2', [1.09, .99, .84], [.55, .56, .74], '#cfe2f2', 0, 0],
  [19, '#3c3e8c', '#f08256', '#ffc474', [1.1, .76, .52], [.5, .4, .6], '#e6a888', .5, .1], [20.6, '#0e1c50', '#243c7c', '#4a5c9c', [.52, .62, .95], [.22, .27, .48], '#2e4682', 1, .9], [24, '#081640', '#16306c', '#2c4c8e', [.5, .62, .95], [.2, .26, .46], '#243c74', 1, 1] ];
const _a = new THREE.Color(), _b = new THREE.Color();
function initSky(scene) {
  env.sky = skyMesh(); env.sky.scale.setScalar(1); scene.add(env.sky);
  env.clouds = new THREE.Group(); scene.add(env.clouds); env.cmat = []; env.rainFx = rainMesh(); scene.add(env.rainFx); env.gusts = gustMesh(); scene.add(env.gusts);
  // eight clouds, each marched through and lit as a heap of billows (art branch, art/studies/armoury-18, sky/cloud.c); if one does not come, a drawn one stands in
  const clouds = Array.from({ length: 8 }, () => []), L = new THREE.TextureLoader(), hang = (k, t) => { t.minFilter = THREE.LinearMipmapLinearFilter; for (const m of clouds[k]) { m.map = t; m.visible = true; m.needsUpdate = true; } };
  for (let i = 0; i < 22; i++) { const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, visible: false }); env.cmat.push(mat); clouds[i % 8].push(mat);
    const w = 230 + (i * 67 % 190), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .5), mat), a = i / 22 * TAU + (i % 3) * .2, r = 580 + (i * 53 % 230); m.position.set(Math.cos(a) * r, 62 + (i * 41 % 170) + (i % 4 === 0 ? 130 : 0), Math.sin(a) * r); m.userData = { a, r, sp: .0012 + (i % 5) * .0004 }; m.renderOrder = -5; env.clouds.add(m); }
  clouds.forEach((_, k) => L.load(new URL(`../art/sky/cloud${k}.webp?v=1`, import.meta.url).href, t => hang(k, t), undefined, () => hang(k, cloudTex(40 + k))));
}
// rain is one mesh of thin slanted streaks in a box that follows the camera; the shader does the falling
function rainMesh() {
  const N = 900, g = new THREE.BufferGeometry(), base = new Float32Array(N * 12), cor = new Float32Array(N * 8), idx = [], rnd = mulberry32(99);
  for (let i = 0; i < N; i++) { const x = rnd(), y = rnd(), z = rnd(); for (let k = 0; k < 4; k++) { base.set([x, y, z], (i * 4 + k) * 3); cor.set([k % 2 ? 1 : -1, k < 2 ? 0 : 1], (i * 4 + k) * 2); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('aCor', new THREE.BufferAttribute(cor, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uAmt: { value: 0 }, uPx: { value: .002 } },
    vertexShader: `attribute vec2 aCor; uniform float uTime, uPx; varying float vA;
      void main() { vec3 box = vec3(34., 16., 34.); vec3 w = position * box; w.y -= uTime * (19. + position.x * 7.); w.x += uTime * 2.6; w.z += uTime * 1.4;
        w = mod(w - cameraPosition + box * .5, box) + cameraPosition - box * .5; w += vec3(.13, -1., .07) * aCor.y * (.7 + position.z * .6);
        vec4 c = projectionMatrix * viewMatrix * vec4(w, 1.); c.x += aCor.x * uPx * c.w; gl_Position = c; float d = distance(w, cameraPosition); vA = (.2 + aCor.y * .8) * smoothstep(17., 9., d) * smoothstep(.6, 2.5, d); }`,
    fragmentShader: `uniform float uAmt; varying float vA; void main() { gl_FragColor = vec4(.9, .95, 1., vA * uAmt * .6); }` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; m.userData.n = N; return m;
}
// gusts: a few white ribbons that ride the wind, curl once and thin out. Built on the CPU each frame (230 points).
const GN = 5, GS = 44, _g1 = [0, 0, 0], _g2 = [0, 0, 0], _gv = new THREE.Vector3();
function gustMesh() {
  const nv = GN * (GS + 1) * 2, g = new THREE.BufferGeometry(), idx = [];
  for (let i = 0; i < GN; i++) for (let s = 0; s < GS; s++) { const a = (i * (GS + 1) + s) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(nv), 1)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uAmt: { value: 1 } },
    vertexShader: `attribute float aA; varying float vA; void main() { vA = aA; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uAmt; varying float vA; void main() { gl_FragColor = vec4(1., 1., 1., vA * uAmt); }` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 5; m.visible = false;
  m.userData.g = Array.from({ length: GN }, (_, i) => ({ t: 0, dur: 0, wait: .6 + i * 1.4 })); return m;
}
// where a gust is after s metres of travel: straight down the wind, once round a loop, then on
function gustAt(q, s, o) {
  s = Math.max(0, s); const loop = TAU * q.R; let f = s, up = 0; if (s > q.sl) { if (s < q.sl + loop) { const th = (s - q.sl) / q.R; f = q.sl + q.R * Math.sin(th); up = q.R * (1 - Math.cos(th)); } else f = s - loop; }
  o[0] = q.x + WIND.x * f + q.nx * up; o[1] = q.y + q.ny * up + Math.sin(s * .45 + q.ph) * .22; o[2] = q.z + WIND.z * f + q.nz * up;
}
function updateGusts(dt, cam, cell, out, glow, wet) {
  const m = env.gusts; m.visible = out; if (!out) return;
  const pos = m.geometry.attributes.position.array, al = m.geometry.attributes.aA.array, cp = cam.position; m.material.uniforms.uAmt.value = (.58 - glow * .32) * (1 - wet * .5);
  cam.getWorldDirection(_gv); const fy = Math.atan2(_gv.x, _gv.z);
  for (let i = 0; i < GN; i++) { const q = m.userData.g[i], o0 = i * (GS + 1) * 2;
    if (q.t >= q.dur) { q.wait -= dt; if (q.wait > 0) { for (let k = 0; k < (GS + 1) * 2; k++) al[o0 + k] = 0; continue; }
      // a new one: somewhere ahead of the camera, started upwind so that it blows through the view
      const a = fy + (Math.random() - .5) * 1.4, r = 7 + Math.random() * 17, tilt = (Math.random() - .5) * 1.2; q.x = cp.x + Math.sin(a) * r - WIND.x * 9; q.z = cp.z + Math.cos(a) * r - WIND.z * 9;
      q.y = Math.max(cell.hgt(q.x, q.z), cell.hgt(q.x + WIND.x * 12, q.z + WIND.z * 12), cell.hgt(q.x + WIND.x * 24, q.z + WIND.z * 24), 0) + 1 + Math.random() * 1.9;
      q.t = 0; q.dur = 3.4 + Math.random() * 1.6; q.len = 10 + Math.random() * 5; q.sl = 6 + Math.random() * 8; q.R = .35 + Math.random() * .3; q.ph = Math.random() * 6; q.wait = 1.2 + Math.random() * 4.5;
      q.nx = -WIND.z * Math.sin(tilt); q.ny = Math.cos(tilt); q.nz = WIND.x * Math.sin(tilt); }
    q.t += dt; const head = q.t * 7.5, fade = Math.max(0, Math.min(1, q.t / .5) * Math.min(1, (q.dur - q.t) / .9));
    const s0 = head - q.len, la = Math.max(s0, q.sl), lb = Math.min(head, q.sl + TAU * q.R), lo = Math.max(0, lb - la), W = q.len + 4 * lo, pre = la - s0;      // the curl gets five times its share of the points, so it stays round
    for (let s = 0; s <= GS; s++) { const w = s / GS * W, sv = lo <= 0 || w < pre ? s0 + w : w < pre + 5 * lo ? la + (w - pre) / 5 : lb + (w - pre - 5 * lo), u = clamp((sv - s0) / q.len, 0, 1); gustAt(q, sv, _g1); gustAt(q, sv + .06, _g2);
      const tx = _g2[0] - _g1[0], ty = _g2[1] - _g1[1], tz = _g2[2] - _g1[2], vx = cp.x - _g1[0], vy = cp.y - _g1[1], vz = cp.z - _g1[2];
      let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const sl = Math.hypot(sx, sy, sz) || 1, wd = sv < 0 ? 0 : clamp(Math.hypot(vx, vy, vz) * .0034, .02, .09) * Math.pow(Math.max(0, Math.sin(Math.PI * u)), .7) / sl; sx *= wd; sy *= wd; sz *= wd;
      const o = (o0 + s * 2) * 3; pos[o] = _g1[0] + sx; pos[o + 1] = _g1[1] + sy; pos[o + 2] = _g1[2] + sz; pos[o + 3] = _g1[0] - sx; pos[o + 4] = _g1[1] - sy; pos[o + 5] = _g1[2] - sz;
      al[o0 + s * 2] = al[o0 + s * 2 + 1] = fade * Math.max(0, Math.sin(Math.PI * u)); } }
  m.geometry.attributes.position.needsUpdate = true; m.geometry.attributes.aA.needsUpdate = true;
}
// rain: about one day in three, for a few hours. The calendar decides, so nothing needs saving.
export function rainNow() { const d = dayOf(), h = hourOf(); if (d < 2 || hash2(d, 77, 5) > .32) return 0; const a = 5 + hash2(d, 3, 9) * 12, b = a + 3 + hash2(d, 9, 2) * 5; return clamp(Math.min(h - a, b - h) * 2, 0, 1); }
// a rainbow for a minute after daytime rain: small, far off, opposite the sun
function rainbow(dt, cam, cell, ok, wet) {
  if (!env.bow) { const g = new THREE.RingGeometry(74, 90, 64, 6, 0, Math.PI), col = [], pos = g.attributes.position, BAND = [[.6, .3, .95], [.3, .4, 1], [.25, .8, .95], [.35, .9, .35], [1, .95, .35], [1, .62, .22], [1, .3, .25]];
    for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)), t = clamp((r - 74) / 16, 0, .999) * 6, k = Math.floor(t), f = t - k, a = BAND[k], b = BAND[k + 1]; col.push(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); env.bow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })); env.bow.frustumCulled = false; env.bow.visible = false; env.bowT = 0; env.bowA = 0; }
  if (wet > .3) env.bowT = 75; else if (wet < .05) env.bowT = Math.max(0, env.bowT - dt);
  const want = ok && wet < .05 && env.bowT > 0 && env.bowT < 68 ? .55 : 0; env.bowA += (want - env.bowA) * Math.min(1, dt * .7); const B = env.bow; B.visible = env.bowA > .01; if (!B.visible) return;
  if (B.parent !== cell.group) cell.group.add(B); const dx = -env.sun.x, dz = -env.sun.z, dl = Math.hypot(dx, dz) || 1; B.position.set(cam.position.x + dx / dl * 330, -4, cam.position.z + dz / dl * 330); B.lookAt(cam.position.x, -4, cam.position.z); B.material.opacity = env.bowA;
}
export function setWind(yaw) { WIND.yaw = yaw; WIND.x = Math.sin(yaw); WIND.z = Math.cos(yaw); U.uWind.value.set(WIND.x * .136, 0, WIND.z * .136); }      // the grass and the trees lean with it
// how strong the shadows are: the sun's by day, the moon's fainter by night, and none for the few minutes when the one gives way to the other
const day0 = h => h > 5.6 && h < 19.4 ? Math.min(smooth((h - 5.7) / .8), smooth((19.3 - h) / .8)) : .62 * (h > 12 ? smooth((h - 19.5) / .9) : smooth((5.5 - h) / .9));
export function updateEnv(dt, cam, cell) {
  const h = hourOf(); let k = 0; while (k < KEYS.length - 2 && h >= KEYS[k + 1][0]) k++; const A = KEYS[k], B = KEYS[k + 1], t = smooth((h - A[0]) / (B[0] - A[0])), mx = (i, tgt) => { _a.set(A[i]); _b.set(B[i]); tgt.copy(_a).lerp(_b, t); };
  mx(1, SKY.uTop.value); mx(2, SKY.uMid.value); mx(3, SKY.uBot.value);
  const out = cell.outdoor; U.uSunCol.value.setRGB(lerp(A[4][0], B[4][0], t), lerp(A[4][1], B[4][1], t), lerp(A[4][2], B[4][2], t)); U.uShade.value.setRGB(lerp(A[5][0], B[5][0], t), lerp(A[5][1], B[5][1], t), lerp(A[5][2], B[5][2], t));
  (env.dSun || (env.dSun = new THREE.Color())).copy(U.uSunCol.value); (env.dShade || (env.dShade = new THREE.Color())).copy(U.uShade.value); mx(6, env.dHaze || (env.dHaze = new THREE.Color()));      // the hour's own light, kept for places that are lit their own way (farsky.js)
  if (out) mx(6, U.uFogCol.value); const glow = lerp(A[7], B[7], t); env.night = glow; U.uGlow.value = glow; env.day = day0(h); SKY.uStars.value = lerp(A[8], B[8], t);
  const sa = (h - 6) / 12 * Math.PI, day = h > 5.6 && h < 19.4; env.sun.set(Math.cos(sa) * .92, Math.sin(sa) * .92, .62).normalize(); SKY.uMoonDir.value.set(-Math.cos(sa) * .7, Math.max(.25, -Math.sin(sa) * .9 + .1), -.5).normalize();
  if (out) { if (day) U.uSunDir.value.copy(env.sun); else U.uSunDir.value.copy(SKY.uMoonDir.value); if (U.uSunDir.value.y < .22) { U.uSunDir.value.y = .22; U.uSunDir.value.normalize(); } }
  else { U.uSunDir.value.set(.3, .85, .4).normalize(); const a = cell.amb || {}; U.uSunCol.value.setRGB(...(a.sun || [.95, .88, .78])); U.uShade.value.setRGB(...(a.shade || [.42, .4, .52])); U.uFogCol.value.set(a.fog || '#0c0e16'); U.uGlow.value = 1; }
  const wet = env.rain = rainNow(), w = out ? wet : 0; rainbow(dt, cam, cell, out && day, wet);
  if (w > 0) { const k = 1 - glow * .72; SKY.uTop.value.lerp(_b.setRGB(.5 * k, .56 * k, .64 * k), w * .78); SKY.uMid.value.lerp(_b.setRGB(.62 * k, .67 * k, .73 * k), w * .78); SKY.uBot.value.lerp(_b.setRGB(.7 * k, .74 * k, .78 * k), w * .78); U.uFogCol.value.lerp(_b.setRGB(.66 * k, .71 * k, .76 * k), w * .82); U.uSunCol.value.multiplyScalar(1 - w * .26); SKY.uStars.value *= 1 - w; }
  env.rainFx.visible = w > .02; if (w > .02) { env.rainFx.material.uniforms.uAmt.value = .45 + w * .55; env.rainFx.material.uniforms.uPx.value = 1.7 / Math.max(320, innerWidth); env.rainFx.geometry.setDrawRange(0, Math.floor(env.rainFx.userData.n * w) * 6); }
  const lo = G.quality === 0 ? .7 : 1; U.uFogNear.value = out ? (120 - w * 55) * lo : (cell.amb?.near ?? 26); U.uFogFar.value = out ? (360 - w * 140) * lo : (cell.amb?.far ?? 70); U.uFogMax.value = out ? .9 : 1;
  // Keep weather and clock interpolation. Only tint the Vale map near the port.
  if (cell.id === 'vale' && out) {
    const marine = 1 - smooth((Math.hypot(cam.position.x, cam.position.z + 1000) - 125) / 170);
    if (marine > 0) {
      const dusk = marine * (1-w) * Math.max(0,1-Math.abs(Math.abs(h-12)-6)/2.25);
      const mist = marine * (1-glow*.86);
      SKY.uTop.value.lerp(_b.setRGB(.12,.40,.59),.28*mist*(1-w));
      SKY.uMid.value.lerp(_b.setRGB(.45,.71,.77),.29*mist*(1-w));
      SKY.uBot.value.lerp(_b.setRGB(1,.63,.39),.62*dusk);
      U.uFogCol.value.lerp(_b.setRGB(.65,.81,.82),.23*mist).lerp(_b.setRGB(.97,.67,.5),.29*dusk);
      U.uShade.value.multiply(_b.setRGB(1-.08*marine,1,1+.055*marine));
      U.uSunCol.value.multiply(_b.setRGB(1+.083*dusk,1-.04*dusk,1-.16*dusk));
      U.uFogNear.value *= 1-.31*marine;
      U.uFogFar.value *= 1-.16*marine;
    }
  }
  SKY.uSunC.value.setRGB(1, lerp(.96, .8, glow * (day ? 1 : 0)), lerp(.78, .5, glow * (day ? 1 : 0)));
  env.sky.visible = env.clouds.visible = out; env.sky.scale.setScalar(900); env.clouds.position.set(cam.position.x, 0, cam.position.z);
  _a.copy(SKY.uBot.value).lerp(_b.setRGB(1, 1, 1), .55 - glow * .4); if (h > 5 && h < 7.4 || h > 17.6 && h < 20) _a.lerp(_b.set('#ffc8a0'), .35);
  for (const m of env.clouds.children) { m.userData.a += m.userData.sp * dt; m.position.x = Math.cos(m.userData.a) * m.userData.r; m.position.z = Math.sin(m.userData.a) * m.userData.r; m.lookAt(cam.position.x, m.position.y * .6, cam.position.z); }
  if (w > 0) _a.lerp(_b.setRGB(.6, .64, .7).multiplyScalar(1 - glow * .6), w * .7);
  for (const m of env.cmat) m.color.copy(_a);
  updateGusts(dt, cam, cell, out, glow, w);
}

// ---------- put it together ----------
export function buildVale(scene) {
  const cell = { id: 'vale', name: 'The Vale', outdoor: true, group: new THREE.Group(), hgt, col: new CGrid(16), objs: [], lights: [], water: 0, ents: [] };
  genTerrain(); initProtos(); return cell;
}
// called after places.js has painted yards and registered clearings
export function finishVale(cell, scene) {
  scatter(cell); for (const a of plantQ.splice(0)) addPlant(...a); buildTerrain(cell.group); cell.waterMesh = buildWater(cell.group); X.meadow?.init(cell.group); initSky(scene);
  for (const ch of chunks) for (const p of ch.plants) cell.objs.push({ kind: 'plant', plant: p, x: p.x, y: p.y, z: p.z, r: PLANTS[p.kind].shape === 'ore' ? 2.2 : 1.7, id: p.id, owner: p.owner });
  // the edge of the world: an unseen wall a little inside the border
  for (const [x, z, hw, hd] of [[0, WH - 4, WH, 2], [-WH + 4, 0, 2, WH + 4], [WH - 4, 0, 2, WH + 4], [-209, -WH + 2, 191, 2], [209, -WH + 2, 191, 2], [-X1 + 4, (Z0 - WH) / 2, 2, (-WH - Z0) / 2], [X1 - 4, (Z0 - WH) / 2, 2, (-WH - Z0) / 2], [0, Z0 + 4, X1, 2], [-(X1 + WH) / 2, -WH - 6, (X1 - WH) / 2, 2], [(X1 + WH) / 2, -WH - 6, (X1 - WH) / 2, 2], [(X0 - WH) / 2, WH - 4, (-WH - X0) / 2, 2], [(X0 - WH) / 2, -WH + 4, (-WH - X0) / 2, 2], [X0 + 4, 0, 2, WH], [-666, -1010, 2, 592], [-1250, -1010, 3, 592], [X0 + 4, -1010, 2, 592], [-1252, -418, 588, 2], [-1252, Z0 + 4, 588, 2]]) cell.col.add({ x, z, hw, hd, yaw: 0, low: true });
}
