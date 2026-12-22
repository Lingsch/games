// Wayfarer: every texture in the game is painted here, in code, at load. Nothing is downloaded.
// 1) the surface set: a stack of tiling 256px paintings (kept pale, so the vertex colour tints them)
// 2) faces: eyes, brows and mouths painted per character, eight expressions each
// 3) the effect sheet (puffs, sparks, slashes, notes), clouds and the soft ground shadow
import * as THREE from './three.js';
import { mulberry32, TAU } from './core.js';

const SZ = 256;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const g8 = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
// draw something at all nine wrap offsets so the tile repeats without a seam
function wrap(g, x, y, r, fn) { for (const ox of [-SZ, 0, SZ]) for (const oy of [-SZ, 0, SZ]) { if (x + ox + r < 0 || x + ox - r > SZ || y + oy + r < 0 || y + oy - r > SZ) continue; g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } }
function blobs(g, r, n, rmin, rmax, tones, a = 1, sq = 1) {
  for (let i = 0; i < n; i++) { const x = r() * SZ, y = r() * SZ, rad = rmin + r() * (rmax - rmin), rot = r() * 3.14, t = tones[(r() * tones.length) | 0], s = sq * (.7 + r() * .6);
    g.fillStyle = typeof t === 'number' ? g8(t) : t; g.globalAlpha = a; wrap(g, x, y, rad * 1.5, () => { g.beginPath(); g.ellipse(0, 0, rad, rad * s, rot, 0, TAU); g.fill(); }); }
  g.globalAlpha = 1;
}
function strokes(g, r, n, len, tones, w, vert = true, a = 1) {
  for (let i = 0; i < n; i++) { const x = r() * SZ, y = r() * SZ, L = len * (.5 + r()), bend = (r() - .5) * L * .4, t = tones[(r() * tones.length) | 0];
    g.strokeStyle = typeof t === 'number' ? g8(t) : t; g.lineWidth = w * (.6 + r() * .8); g.lineCap = 'round'; g.globalAlpha = a;
    wrap(g, x, y, L, () => { g.beginPath(); if (vert) { g.moveTo(0, -L / 2); g.quadraticCurveTo(bend, 0, 0, L / 2); } else { g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, bend, L / 2, 0); } g.stroke(); }); }
  g.globalAlpha = 1;
}
const fill = (g, t) => { g.fillStyle = typeof t === 'number' ? g8(t) : t; g.fillRect(0, 0, SZ, SZ); };
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// name → painter. The first four are the ground set and their order matters to the terrain shader.
const PAINT = [
  ['grass', (g, r) => { fill(g, .93); blobs(g, r, 26, 14, 34, [.87, .9, .97, 1], .8, .7); strokes(g, r, 150, 12, [.8, .84, 1], 2.2, true, .8); blobs(g, r, 14, 2, 4, [1], .9); }],
  ['dirt', (g, r) => { fill(g, .92); blobs(g, r, 18, 16, 36, [.86, .97], .7, .6); blobs(g, r, 46, 2, 6, [.74, .8, 1], .9, .8); strokes(g, r, 16, 50, [.82], 3, false, .5); }],
  ['rock', (g, r) => { fill(g, .9); blobs(g, r, 14, 20, 44, [.82, .98], .7, .5); strokes(g, r, 26, 70, [.7, .76], 3, false, .8); strokes(g, r, 18, 26, [.72], 2, true, .7); blobs(g, r, 10, 6, 12, [1], .6, .5); }],
  ['cobble', (g, r) => { fill(g, .62); const n = 6, s = SZ / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * s + (j % 2 ? s / 2 : 0) + (r() - .5) * 5, y = j * s + (r() - .5) * 4, w = s * (.8 + r() * .12), h = s * (.78 + r() * .12);
      g.fillStyle = g8(.84 + r() * .16); wrap(g, x + s / 2, y + s / 2, s, () => { rrect(g, -w / 2, -h / 2, w, h, 11); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rrect(g, -w / 2 + 3, -h / 2 + 3, w * .5, h * .28, 6); g.fill(); }); } }],
  ['plaster', (g, r) => { fill(g, .97); blobs(g, r, 12, 22, 50, [.92, 1], .6, .6); strokes(g, r, 5, 30, [.78], 1.6, true, .7); blobs(g, r, 6, 3, 7, [.84], .8); }],
  ['stone', (g, r) => { fill(g, .58); const rows = 5, h = SZ / rows; for (let j = 0; j < rows; j++) { let x = (j % 2) * 26 - 10; while (x < SZ) { const w = 44 + r() * 34; g.fillStyle = g8(.8 + r() * .2);
      const xx = x, ww = w; wrap(g, xx + ww / 2, j * h + h / 2, ww, () => { rrect(g, -ww / 2 + 2.5, -h / 2 + 2.5, ww - 5, h - 5, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-ww / 2 + 6, -h / 2 + 5, ww - 14, 4); }); x += w; } } }],
  ['planks', (g, r) => { fill(g, .9); const n = 6, w = SZ / n; for (let i = 0; i < n; i++) { g.fillStyle = g8(.84 + r() * .16); g.fillRect(i * w, 0, w, SZ); g.fillStyle = g8(.55); g.fillRect(i * w, 0, 3, SZ); }
    strokes(g, r, 60, 46, [.74, .8], 1.6, true, .7); blobs(g, r, 6, 3, 6, [.62], .8, 1.6); }],
  ['shingle', (g, r) => { fill(g, .7); const rows = 6, h = SZ / rows, n = 5, w = SZ / n; for (let j = rows; j >= -1; j--) for (let i = -1; i <= n; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * h;
      g.fillStyle = g8(.56); rrect(g, x + 1, y - 2, w - 2, h * 1.5, 16); g.fill(); g.fillStyle = g8(.84 + r() * .16); rrect(g, x + 3, y - 6, w - 6, h * 1.5, 15); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 10, y + h * .5, w - 22, 4); } }],
  ['thatch', (g, r) => { fill(g, .88); strokes(g, r, 420, 46, [.72, .8, .9, 1], 2.4, true, .9); for (const y of [70, 190]) { g.fillStyle = g8(.62); g.fillRect(0, y, SZ, 7); g.fillStyle = g8(.95); g.fillRect(0, y + 7, SZ, 2); } }],
  ['window', (g) => { fill(g, .45); g.fillStyle = g8(.62); rrect(g, 10, 10, SZ - 20, SZ - 20, 26); g.fill(); g.fillStyle = '#fff'; rrect(g, 30, 30, SZ - 60, SZ - 60, 16); g.fill();
    g.fillStyle = 'rgba(190,215,255,.55)'; g.beginPath(); g.moveTo(30, 150); g.lineTo(150, 30); g.lineTo(226, 30); g.lineTo(30, 226); g.fill();
    g.fillStyle = g8(.5); g.fillRect(SZ / 2 - 6, 26, 12, SZ - 52); g.fillRect(26, SZ / 2 - 6, SZ - 52, 12); }],
  ['door', (g, r) => { fill(g, .5); g.fillStyle = g8(.9); g.beginPath(); g.moveTo(22, SZ); g.lineTo(22, 110); g.quadraticCurveTo(22, 14, SZ / 2, 14); g.quadraticCurveTo(SZ - 22, 14, SZ - 22, 110); g.lineTo(SZ - 22, SZ); g.fill();
    for (let i = 1; i < 5; i++) { g.fillStyle = g8(.62); g.fillRect(22 + i * 42.5, 20, 3, SZ); } g.fillStyle = g8(.42); g.fillRect(22, 78, SZ - 44, 16); g.fillRect(22, 190, SZ - 44, 16);
    g.fillStyle = g8(.75); for (const y of [86, 198]) for (const x of [40, 128, 216]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    g.strokeStyle = g8(.35); g.lineWidth = 6; g.beginPath(); g.arc(196, 146, 12, 0, TAU); g.stroke(); }],
  ['bark', (g, r) => { fill(g, .9); strokes(g, r, 120, 70, [.68, .76, 1], 4, true, .8); blobs(g, r, 8, 5, 9, [.6], .7, 1.6); }],
  ['leaf', (g, r) => { fill(g, .86); blobs(g, r, 60, 10, 22, [.78, .92, 1], .85, .8); for (let i = 0; i < 12; i++) { const x = r() * SZ, y = r() * SZ, rad = 12 + r() * 16, a0 = r() * 6;
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.lineCap = 'round'; wrap(g, x, y, rad * 2, () => { g.beginPath(); g.arc(0, 0, rad, a0, a0 + 2.2); g.stroke(); }); } }],
  ['cloth', (g, r) => { fill(g, .95); for (let i = 0; i < 8; i++) { g.fillStyle = g8(i % 2 ? .82 : 1); g.fillRect(i * 32, 0, 32, SZ); } strokes(g, r, 30, 40, [.76], 1.5, false, .5); }],
  ['metal', (g, r) => { fill(g, .9); blobs(g, r, 10, 20, 50, [.82, 1], .6, .5); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.strokeStyle = g8(.6); g.lineWidth = 4; g.strokeRect(i * 128 + 2, j * 128 + 2, 124, 124);
      g.fillStyle = g8(.66); for (const [dx, dy] of [[14, 14], [114, 14], [14, 114], [114, 114]]) { g.beginPath(); g.arc(i * 128 + dx, j * 128 + dy, 5, 0, TAU); g.fill(); } } }],
  ['flag', (g, r) => { fill(g, .5); const n = 4, s = SZ / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = g8(.78 + r() * .22); rrect(g, i * s + 3, j * s + 3, s - 6, s - 6, 5); g.fill(); } strokes(g, r, 10, 34, [.55], 2, r() > .5, .8); }],
  ['crypt', (g, r) => { fill(g, .46); const rows = 4, h = SZ / rows; for (let j = 0; j < rows; j++) { let x = (j % 2) * 30 - 12; while (x < SZ) { const w = 54 + r() * 30, xx = x; g.fillStyle = g8(.74 + r() * .2); wrap(g, xx + w / 2, j * h + h / 2, w, () => { rrect(g, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 4); g.fill(); }); x += w; } }
    strokes(g, r, 12, 40, [.5], 2, true, .8); blobs(g, r, 10, 8, 18, ['rgb(170,205,160)'], .5, .6); }],
  ['crops', (g, r) => { fill(g, .8); for (let i = 0; i < 8; i++) { g.fillStyle = g8(.66); g.fillRect(i * 32 + 12, 0, 8, SZ); } strokes(g, r, 260, 22, [.9, 1], 3, true, .9); }],
  ['floorwood', (g, r) => { fill(g, .9); const n = 5, h = SZ / n; for (let j = 0; j < n; j++) { g.fillStyle = g8(.84 + r() * .16); g.fillRect(0, j * h, SZ, h); g.fillStyle = g8(.56); g.fillRect(0, j * h, SZ, 3); const bx = r() * SZ; g.fillRect(bx, j * h, 3, h); }
    strokes(g, r, 50, 50, [.76], 1.5, false, .6); }],
  ['books', (g, r) => { fill(g, .34); const cols = ['#c44', '#3a6ea8', '#3f8f52', '#d9a441', '#7a4fa0', '#b9683a', '#ddd6c2', '#2f6f73']; for (let j = 0; j < 3; j++) { let x = 6; const y = j * 85 + 8; while (x < SZ - 12) { const w = 10 + r() * 14, h = 54 + r() * 18;
      g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(x, y + 72 - h, w, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y + 72 - h + 6, w - 4, 3); g.fillRect(x + 2, y + 62, w - 4, 3); x += w + 1.5; }
      g.fillStyle = g8(.62); g.fillRect(0, y + 72, SZ, 9); } }],
  ['crate', (g, r) => { fill(g, .86); for (let i = 0; i < 4; i++) { g.fillStyle = g8(.8 + r() * .18); g.fillRect(0, i * 64, SZ, 64); g.fillStyle = g8(.55); g.fillRect(0, i * 64, SZ, 3); }
    g.fillStyle = g8(.68); g.fillRect(0, 0, SZ, 26); g.fillRect(0, SZ - 26, SZ, 26); g.fillRect(0, 0, 26, SZ); g.fillRect(SZ - 26, 0, 26, SZ);
    g.save(); g.translate(SZ / 2, SZ / 2); g.rotate(Math.PI / 4); g.fillRect(-160, -13, 320, 26); g.restore(); g.fillStyle = g8(.4); for (const [x, y] of [[13, 13], [243, 13], [13, 243], [243, 243]]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } }],
  ['rug', (g) => { fill(g, .9); g.strokeStyle = g8(.62); g.lineWidth = 10; g.strokeRect(14, 14, SZ - 28, SZ - 28); g.lineWidth = 4; g.strokeRect(34, 34, SZ - 68, SZ - 68);
    g.fillStyle = g8(.7); for (let i = 0; i < 4; i++) { g.save(); g.translate(SZ / 2, SZ / 2); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -70); g.lineTo(26, -30); g.lineTo(0, -8); g.lineTo(-26, -30); g.fill(); g.restore(); } }],
  ['cave', (g, r) => { fill(g, .8); blobs(g, r, 30, 14, 40, [.66, .74, .92], .8, .7); strokes(g, r, 30, 30, [.56], 2.5, r() > .5, .7); }],
  ['ash', (g, r) => { fill(g, .92); blobs(g, r, 24, 16, 40, [.84, .98], .7, .5); strokes(g, r, 40, 30, [.8], 2, false, .6); blobs(g, r, 30, 1.5, 3.5, [.66], .8); }],
];
export const TILE = {};
PAINT.forEach((p, i) => { TILE[p[0]] = i; });

// how far each painted surface is pulled toward its own average colour (detail pieces like doors and windows are left alone)
const SOFT = { grass: .36, dirt: .42, rock: .36, cobble: .5, plaster: .3, stone: .4, planks: .36, shingle: .22, thatch: .22, bark: .28, leaf: .2, flag: .4, crypt: .38, floorwood: .34, cave: .4, ash: .3 };
export function buildSurfaceSet() {
  const n = PAINT.length, data = new Uint8Array(SZ * SZ * 4 * n), c = cv(SZ, SZ), g = c.getContext('2d', { willReadFrequently: true });
  PAINT.forEach(([name, fn], i) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, SZ, SZ); fn(g, mulberry32(1000 + i * 77));
    const px = g.getImageData(0, 0, SZ, SZ).data, off = i * SZ * SZ * 4, k = SOFT[name] || 0;
    if (k) { let r = 0, gr = 0, b = 0; const N = SZ * SZ * 4; for (let q = 0; q < N; q += 4) { r += px[q]; gr += px[q + 1]; b += px[q + 2]; } r /= SZ * SZ; gr /= SZ * SZ; b /= SZ * SZ; for (let q = 0; q < N; q += 4) { px[q] += (r - px[q]) * k; px[q + 1] += (gr - px[q + 1]) * k; px[q + 2] += (b - px[q + 2]) * k; } }      // pull the paint toward its own average: flatter, calmer surfaces
    for (let y = 0; y < SZ; y++) data.set(px.subarray((SZ - 1 - y) * SZ * 4, (SZ - y) * SZ * 4), off + y * SZ * 4);   // flipped so v runs upward
  });
  const tex = new THREE.DataArrayTexture(data, SZ, SZ, n);
  tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  return tex;
}

// ---------- faces ----------
// f: { kind:'human'|'varr'|'grael'|'sallow'|'skull'|'risen'|'sack'|'wraith', iris, lid (0 round..1 heavy), eye (size mul), brow (angle, - stern + worried), browCol,
//      browW, mouth (smile -1..1), blush, freckles, old, scar, gap (eye spacing mul), lash }
const FW = 128;
function eye(g, x, y, f, st, side) {
  const s = f.eye || 1, rx = 14.5 * s, ry = (f.kind === 'human' || f.kind === 'sallow' ? 14.6 : 18) * s * (1 - (f.lid || 0) * .25);
  if (st === 'shut' || st === 'happy') { g.strokeStyle = '#1b1210'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); if (st === 'happy') g.arc(x, y + 4, rx * .9, Math.PI * 1.12, Math.PI * 1.88); else g.arc(x, y - 6, rx * .9, Math.PI * .15, Math.PI * .85); g.stroke(); return; }
  if (st === 'hurt') { g.strokeStyle = '#1b1210'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - rx * .8 * side, y - 6); g.lineTo(x + rx * .6 * side, y); g.lineTo(x - rx * .8 * side, y + 6); g.stroke(); return; }
  const sq = st === 'angry' ? .78 : 1;
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, 0, TAU); g.clip();
  // the iris is not painted: the white is marked (alpha three-quarters) and the face shader draws the iris inside the mark, wherever the eyes are looking
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  // heavy lid
  const lid = (f.lid || 0) * ry * .7 + (st === 'angry' ? ry * .25 : 0); if (lid > 0) { g.fillStyle = f.skinDark || '#c98f6a'; g.fillRect(x - rx - 2, y - ry * sq - 2, rx * 2 + 4, lid + 2); }
  g.restore();
  g.strokeStyle = '#1b1210'; g.lineCap = 'round'; g.lineWidth = 4.4; g.beginPath(); g.ellipse(x, y + ((f.lid || 0) * ry * .5), rx + .5, ry * sq + .5 - (f.lid || 0) * ry * .4, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  if (f.lash) { g.lineWidth = 3; g.beginPath(); g.moveTo(x - (rx + 1) * side, y - ry * .35); g.lineTo(x - (rx + 7) * side, y - ry * .7); g.stroke(); }
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(27,18,16,.45)'; g.beginPath(); g.ellipse(x, y, rx, ry * sq, 0, Math.PI * .2, Math.PI * .8); g.stroke();
}
function mouth(g, y, f, st) {
  const sm = f.mouth ?? .3, w = 13; g.lineCap = 'round';
  if (st === 'talk1' || st === 'talk2' || st === 'angry' || st === 'hurt') { const h = st === 'talk1' ? 5 : st === 'talk2' ? 9 : st === 'angry' ? 8 : 10, ww = st === 'angry' ? 14 : 9;
    g.fillStyle = '#5a1a1c'; g.beginPath(); g.ellipse(64, y + 2, ww, h, 0, 0, TAU); g.fill();
    if (st === 'angry') { g.fillStyle = '#fff'; g.fillRect(64 - ww * .7, y - h * .7 + 2, ww * 1.4, 3.5); } else { g.fillStyle = '#d9727a'; g.beginPath(); g.ellipse(64, y + 2 + h * .5, ww * .6, h * .4, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#1b1210'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(64, y + 2, ww, h, 0, 0, TAU); g.stroke(); return; }
  if (st === 'happy') { g.fillStyle = '#5a1a1c'; g.beginPath(); g.moveTo(64 - 15, y - 2); g.quadraticCurveTo(64, y + 20, 64 + 15, y - 2); g.closePath(); g.fill(); g.strokeStyle = '#1b1210'; g.lineWidth = 2.4; g.stroke(); return; }
  g.strokeStyle = '#3a1c16'; g.lineWidth = 3; g.beginPath(); g.moveTo(64 - w, y - sm * 3); g.quadraticCurveTo(64, y + sm * 9, 64 + w, y - sm * 3); g.stroke();
}
function brow(g, x, y, f, st, side) {
  let a = (f.brow || 0) + (st === 'angry' ? -.45 : st === 'hurt' ? .4 : st === 'happy' ? .12 : 0); const w = 15 * (f.eye || 1), th = (f.browW || 5.5);
  g.strokeStyle = f.browCol || '#4a2f1c'; g.lineWidth = th; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * side, y + a * 11); g.quadraticCurveTo(x, y - 5, x + w * side, y - a * 9); g.stroke();
}
const STATES = ['open', 'shut', 'talk1', 'talk2', 'angry', 'hurt', 'happy', 'shut'];
const faceCache = new Map();
export function faceTex(f) {
  const key = JSON.stringify(f); if (faceCache.has(key)) return faceCache.get(key);
  const c = cv(FW * 4, FW * 2), g = c.getContext('2d');
  STATES.forEach((st, i) => {
    g.save(); g.translate((i % 4) * FW, Math.floor(i / 4) * FW); g.beginPath(); g.rect(0, 0, FW, FW); g.clip();
    g.fillStyle = f.skin || '#e8b48c'; g.fillRect(0, 0, FW, FW);
    const gap = 27.5 * (f.gap || 1), ey = 57, k = f.kind || 'human';
    if (k === 'skull') { g.fillStyle = '#0c0a10'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * 24, 54, 14, 16, 0, 0, TAU); g.fill(); g.fillStyle = f.iris || '#9cf2ff'; g.beginPath(); g.arc(64 + s * 24, 56, st === 'shut' ? 1.5 : 4.5, 0, TAU); g.fill(); g.fillStyle = '#0c0a10'; }
      g.beginPath(); g.moveTo(64, 74); g.lineTo(58, 88); g.lineTo(70, 88); g.fill(); g.fillRect(40, 100, 48, st.startsWith('talk') || st === 'angry' ? 15 : 9); g.fillStyle = '#efe8d4'; for (let t = 0; t < 6; t++) g.fillRect(42 + t * 8, 100, 5.5, 9); }
    else if (k === 'wraith') { g.fillStyle = f.iris || '#b8f4ff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * 20, 58, 9, st === 'shut' ? 2 : st === 'angry' ? 5 : 7, s * -.25, 0, TAU); g.fill(); } }
    else if (k === 'sack') { g.strokeStyle = '#2a1c12'; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.fillStyle = '#1c1410'; g.beginPath(); g.arc(64 + s * 24, 56, 10, 0, TAU); g.fill(); g.strokeStyle = '#d8c9a0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(64 + s * 24 - 5, 51); g.lineTo(64 + s * 24 + 5, 61); g.moveTo(64 + s * 24 + 5, 51); g.lineTo(64 + s * 24 - 5, 61); g.stroke(); }
      g.strokeStyle = '#2a1c12'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(36, 98); for (let t = 1; t <= 8; t++) g.lineTo(36 + t * 7, 98 + (t % 2 ? 9 : 0) * (st === 'angry' ? 1.6 : 1)); g.stroke(); }
    else if (k === 'grael') { for (const s of [-1, 1]) { g.fillStyle = '#3a1808'; rrect(g, 64 + s * 24 - 13, 46, 26, 18, 6); g.fill(); g.fillStyle = f.iris || '#ffb040'; const h = st === 'shut' ? 3 : st === 'angry' ? 8 : 12; rrect(g, 64 + s * 24 - 10, 55 - h / 2, 20, h, 4); g.fill(); g.fillStyle = '#fff6c8'; rrect(g, 64 + s * 24 - 5, 55 - h / 4, 10, h / 2, 2); g.fill(); }
      g.strokeStyle = '#2c2622'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 100); g.lineTo(58, 97 + (st.startsWith('talk') ? 6 : 0)); g.lineTo(70, 101); g.lineTo(82, 98); g.stroke(); }
    else {
      if (k === 'sallow' || k === 'risen') { g.fillStyle = k === 'risen' ? 'rgba(40,50,30,.5)' : 'rgba(70,60,100,.38)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * gap, ey + 2, 22, 25, 0, 0, TAU); g.fill(); } }
      if (f.blush) { g.fillStyle = 'rgba(240,110,110,.32)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * (gap + 9), 84, 11, 7, 0, 0, TAU); g.fill(); } }
      if (f.old) { g.strokeStyle = 'rgba(60,30,20,.35)'; g.lineWidth = 1.8; for (const s of [-1, 1]) { g.beginPath(); g.arc(64 + s * (gap + 2), ey + 14, 12, Math.PI * .25, Math.PI * .75); g.stroke(); g.beginPath(); g.moveTo(64 + s * 15, 80); g.quadraticCurveTo(64 + s * 22, 92, 64 + s * 18, 104); g.stroke(); } }
      if (f.freckles) { g.fillStyle = 'rgba(150,80,40,.55)'; for (const [dx, dy] of [[-30, 80], [-24, 84], [-35, 86], [30, 80], [24, 84], [35, 86], [-28, 89], [28, 89]]) { g.beginPath(); g.arc(64 + dx, dy, 1.6, 0, TAU); g.fill(); } }
      const es = st === 'open' || st === 'talk1' || st === 'talk2' ? 'open' : st;
      eye(g, 64 - gap, ey, f, es, 1); eye(g, 64 + gap, ey, f, es, -1);
      brow(g, 64 - gap, ey - 24 * (f.eye || 1), f, st, 1); brow(g, 64 + gap, ey - 24 * (f.eye || 1), f, st, -1);
      if (k !== 'varr') { if (k === 'sallow') { g.strokeStyle = '#3a3448'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(50, 100); g.lineTo(78, 100); g.stroke(); if (st.startsWith('talk') || st === 'angry' || st === 'hurt') mouth(g, 100, f, st); else for (let t = 0; t < 4; t++) { g.beginPath(); g.moveTo(54 + t * 7, 96); g.lineTo(54 + t * 7, 104); g.stroke(); } } else mouth(g, 99, f, st); }
      if (f.scar) { g.strokeStyle = 'rgba(150,60,60,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(88, 34); g.lineTo(98, 78); g.stroke(); }
      if (f.stubble) { g.fillStyle = 'rgba(40,30,25,.3)'; for (let t = 0; t < 46; t++) { const a = Math.PI * (.08 + .84 * ((t * 37) % 46) / 46), rr = 30 + (t * 13 % 9); g.fillRect(64 + Math.cos(a) * rr * 1.2, 92 + Math.sin(a) * rr * .42, 1.6, 1.6); } }
    }
    g.restore();
  });
  const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  { const k = f.kind || 'human'; if (!['skull', 'wraith', 'sack', 'grael'].includes(k)) { const s = f.eye || 1, rx = 14.5 * s, ry = (f.kind === 'human' || f.kind === 'sallow' ? 14.6 : 18) * s * (1 - (f.lid || 0) * .25); tex.eyes = { p: [27.5 * (f.gap || 1) / FW, 1 - 58.5 / FW, rx * .68 / FW, ry * .74 / FW], iris: f.iris || '#3d7a3a', pup: k === 'varr' ? [.29, .81] : k === 'human' ? [.78,.8] : [.56, .62], go: (rx - rx * .68) / FW }; } }
  faceCache.set(key, tex); return tex;
}
export const FACE_FRAME = { open: 0, shut: 1, talk1: 2, talk2: 3, angry: 4, hurt: 5, happy: 6, sleep: 7 };

// ---------- effects sheet (4x4, 64px) ----------
export const FX = { puff: 0, swirl: 1, star: 2, dot: 3, ring: 4, leaf: 5, flame: 6, note: 7, slash: 8, drop: 9, dust: 10, zed: 11, bang: 12, glow: 13, bone: 14, rune: 15 };
export function fxSheet() {
  const c = cv(256, 256), g = c.getContext('2d'); const at = (i, fn) => { g.save(); g.translate((i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 32); fn(); g.restore(); };
  at(0, () => { g.fillStyle = '#fff'; for (const [x, y, r] of [[0, 2, 19], [-12, -6, 13], [12, -4, 14], [-6, 12, 12], [10, 12, 11]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(190,200,230,.9)'; for (const [x, y, r] of [[4, 8, 12], [-8, 14, 8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
  at(1, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,110,160,.95)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 9.5; a += .2) { const r = 2 + a * 2.3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); });
  at(2, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  at(3, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); });
  at(4, () => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke(); });
  at(5, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, -18, 22, 0); g.quadraticCurveTo(0, 18, -22, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke(); });
  at(6, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(22, -2, 13, 16); g.quadraticCurveTo(0, 30, -13, 16); g.quadraticCurveTo(-22, -2, 0, -28); g.fill(); g.fillStyle = 'rgba(255,255,255,.0)'; });
  at(7, () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-8, 16, 10, 7, -.3, 0, TAU); g.fill(); g.fillRect(-1, -22, 5, 38); g.beginPath(); g.moveTo(4, -22); g.quadraticCurveTo(24, -16, 18, 2); g.quadraticCurveTo(16, -10, 4, -10); g.fill(); });
  at(8, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 18, 40, Math.PI * 1.15, Math.PI * 1.85); g.arc(0, 30, 44, Math.PI * 1.78, Math.PI * 1.22, true); g.fill(); });
  at(9, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(18, 6, 0, 20); g.quadraticCurveTo(-18, 6, 0, -24); g.fill(); });
  at(10, () => { g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, r] of [[0, 4, 16], [-12, 0, 10], [12, 2, 11]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
  at(11, () => { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, -18); g.lineTo(16, -18); g.lineTo(-16, 18); g.lineTo(16, 18); g.stroke(); });
  at(12, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-7, -28); g.lineTo(7, -28); g.lineTo(4, 8); g.lineTo(-4, 8); g.fill(); g.beginPath(); g.arc(0, 21, 7, 0, TAU); g.fill(); });
  at(13, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-32, -32, 64, 64); });
  at(14, () => { g.fillStyle = '#fff'; g.save(); g.rotate(.7); g.fillRect(-20, -4, 40, 8); for (const [x, y] of [[-21, -6], [-21, 6], [21, -6], [21, 6]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } g.restore(); });
  at(15, () => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 24); g.moveTo(0, -24); g.lineTo(16, -6); g.lineTo(0, 6); g.moveTo(-14, 10); g.lineTo(0, 22); g.stroke(); });
  const tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; return tex;
}
// a cloud: heaps of round heads, each lit from above and to the left and blue underneath, on a flat soft base. Every sixth is a high thin one, drawn out by the wind
export function cloudTex(seed) {
  const W = 512, H = 256, c = cv(W, H), g = c.getContext('2d'), r = mulberry32(seed * 7919), hx = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`, done = () => { const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; return tex; };
  if (seed % 6 === 5) { g.lineCap = 'round'; for (let k = 0; k < 46; k++) { const y = 70 + r() * 110, x = 50 + r() * 200, L = 90 + r() * 190, a = .05 + r() * .13, w = 1.5 + r() * 9; g.strokeStyle = `rgba(255,255,255,${a})`; for (const [q, o] of [[w, 1], [w * .5, 1]]) { g.lineWidth = q; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L * .5, y - 16 * r() - 6, Math.min(470, x + L), y - 6 + r() * 14); g.stroke(); } } return done(); }
  const base = 190, half = 148 + r() * 42, tall = 96 + r() * 44, lean = (r() - .5) * .5, L = [], hump = u => Math.pow(Math.max(0, 1 - u * u), .62) * (.62 + .38 * Math.sin(u * 5 + seed) * Math.cos(u * 3.1 + seed * 2)); for (let k = 0; k < 4; k++) { const n = 12 + (r() * 4 | 0); for (let i = 0; i < n; i++) { const u = (i + r() * .8) / n * 2 - 1, h = hump(u - lean * (1 - k / 4)) * tall * (1 - k * .26) * (.72 + r() * .28), q = (17 + r() * 24) * (1.05 - Math.abs(u) * .55) * (1 - k * .06); L.push([256 + u * (half - q * .5) * (1 - (3 - k) * .05), Math.max(q + 10, base - h - q * .2), q, k]); } }
  for (const [x, y, q] of L) { const t = Math.min(1, Math.max(0, (y - (base - tall)) / tall)), a = hx([255, 255, 255], [238, 243, 251], t), b = hx([246, 249, 254], [216, 226, 242], t), d = hx([214, 225, 243], [178, 196, 226], t), G1 = g.createRadialGradient(x - q * .30, y - q * .42, q * .08, x, y, q); G1.addColorStop(0, a); G1.addColorStop(.58, b); G1.addColorStop(1, d); g.fillStyle = G1; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; let G2 = g.createLinearGradient(0, base - 54, 0, base + 16); G2.addColorStop(0, 'rgba(168,188,224,0)'); G2.addColorStop(1, 'rgba(150,172,214,.80)'); g.fillStyle = G2; g.fillRect(0, 0, W, H); G2 = g.createLinearGradient(120, 40, 380, 200); G2.addColorStop(0, 'rgba(255,252,240,.34)'); G2.addColorStop(.6, 'rgba(255,252,240,0)'); g.fillStyle = G2; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out'; G2 = g.createLinearGradient(0, base - 2, 0, base + 24); G2.addColorStop(0, 'rgba(0,0,0,0)'); G2.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = G2; g.fillRect(0, base - 2, W, H); g.globalCompositeOperation = 'source-over'; return done();
}
export function blobTex() {
  const c = cv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(.7, 'rgba(0,0,0,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
