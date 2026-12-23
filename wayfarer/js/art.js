const tideBays = {"sadmiralty": [], "ssaltcellar": [], "schandler": [], "sforge": [], "schapel": [], "swrights": [], "scompany": [], "squiet": [], "shome": [], "srose": [], "shouseA": [], "shouseB": [], "shouseC": [], "shouseD": [], "gullA": [[-2.877, -1.215, 4.095, 4.885], [1.215, 2.877, 4.095, 4.885]], "gullB": [[-2.877, -1.215, 3.282, 4.072], [1.215, 2.877, 3.282, 4.072]], "gullC": [[-2.877, -1.215, 4.125, 4.915], [1.215, 2.877, 4.125, 4.915]], "gullD": [[-2.877, -1.215, 3.215, 4.005], [1.215, 2.877, 3.215, 4.005]], "bramA": [[-3.348, -1.686, 3.945, 4.735], [1.686, 3.348, 3.945, 4.735]], "bramB": [[-3.348, -1.686, 4.635, 5.425], [1.686, 3.348, 4.635, 5.425]], "cragA": [[-3.0475, -1.3855, 3.415, 4.205], [1.3855, 3.0475, 3.415, 4.205]], "cragB": [[-3.0475, -1.3855, 3.586, 4.376], [1.3855, 3.0475, 3.586, 4.376]], "cragC": [[-3.348, -1.686, 5.255, 6.045], [1.686, 3.348, 5.255, 6.045]], "lkeeper": [[-2.7065, -1.0445, 3.275, 4.065], [1.0445, 2.7065, 3.275, 4.065]], "bwA": [[-3.348, -1.686, 5.265, 6.055], [1.686, 3.348, 5.265, 6.055]], "bwB": [[-2.877, -1.215, 4.125, 4.915], [1.215, 2.877, 4.125, 4.915]], "bwC": [[-2.877, -1.215, 3.274, 4.064], [1.215, 2.877, 3.274, 4.064]]};
const quayPoints = {"westHead": [-34, 2.75, -1090.5], "westFoot": [-34, 2.75, -1069.5], "middleHead": [0, 2.75, -1090.5], "middleFoot": [0, 2.75, -1069.5], "eastHead": [34, 2.75, -1090.5], "eastFoot": [34, 2.75, -1069.5], "westCrane": [-29, 1.69756657, -1054], "eastCrane": [29, 1.58662117, -1054], "windRose": [0, 4.900000095, -1000], "highLight": [-520, 27.86747551, -1100]};
import { mountSills } from './sills.js';
import { orchard } from './orchard.js';
import { loadRoom, syncDisplay } from './objects.js';
import {marketFront} from './marketfronts.js';
// Wayfarer: the modelled art from Rod's art handoff 13, worn over the drawn world.
// Nothing about a building changes but how it looks: its walls (collision), door, owner, lock and save data stay as
// places.js made them. Near the player its drawn shell is hidden and the modelled one shown: the light "distance"
// model a way off, the full one close by. Far off, and whenever something else is drawn over the old shell (a ruined
// Vale, a house on fire, burned Gullsend), the drawn shell comes back so nothing floats or pokes through.
// Small things (courtyard trades, home yards, market goods, Far Lands trades) are set down once per place, clear of
// doors, streets and anything else, and drawn only near the player. Files load a few at a time, nearest first, and
// are let go again once the player is well away, so a phone only ever holds what is around it.
import * as THREE from './three.js';
import { GLTFLoader } from './gltf/GLTFLoader.js';
import { MeshoptDecoder } from './gltf/meshopt_decoder.module.js';
import { G, S, X, hash2 } from './core.js';
import { saltFront } from './saltfronts.js';
import { SALT } from './saltplaces.js';
import { toonMat } from './toon.js';
import { TILE, SURF } from './atlas.js';
import { BUILDINGS } from './places.js';
import { flat, landOf, roadDist } from './world.js';
import { ART_B, ART_G } from './artlist.js';

const BASE = new URL('../art/', import.meta.url).href;
export const artOn = () => S.opts?.art !== false;
let MAT = null;      // one cel material for all of it: colour per vertex, and alpha marks what glows at night
const mat = () => MAT || (MAT = toonMat({ arr: 1, fx: 1, band: .12, soft: .03, side: THREE.DoubleSide }));
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);

// how far each kind reaches, by the Sharpness setting (low, medium, high); phones get the medium step a little shorter
const REACH = () => { const q = G.quality ?? 1, t = G.touch;
  return { hd: [10, t ? 30 : 45, t ? 55 : 80][q], hdMax: [1, t ? 4 : 8, t ? 7 : 14][q], d: [170, 240, 320][q], p: [50, t ? 65 : 85, 115][q] }; };

// ---------- files: one load per file, shared by everything that uses it ----------
const FILES = new Map();      // url -> { st, tpl, users, idle, err }
let busy = 0;
function file(f) { let e = FILES.get(f); if (!e) FILES.set(f, e = { f, st: 'idle', tpl: null, users: 0, idle: 0, want: Infinity }); return e; }
function pump() { const max = G.touch ? 2 : 3; if (busy >= max) return;
  const q = [...FILES.values()].filter(e => e.st === 'idle' && e.want < Infinity).sort((a, b) => a.want - b.want);
  for (const e of q.slice(0, max - busy)) { e.st = 'load'; busy++;
    loader.load(BASE + e.f, g => { busy--; e.tpl = prep(g.scene, e.f); e.st = 'ok'; }, undefined, err => { busy--; e.st = 'err'; e.err = String(err?.message || err); (window.wfArtErrors = window.wfArtErrors || []).push(e.f + ': ' + e.err); }); } }
// the cel material in place of the file's, and the glow (vertex alpha) moved where the cel shader looks for it
// (the cel shader takes a three-part colour, so the fourth part is read off here and the colour cut to three)
// Build 16.46: what the walls, beams and footings of these buildings are made of. The models carry only a colour for every part; from that
// colour, and from the way a face looks, this tells limewash from timber and timber from stone, and lays the right surface over it (atlas.js,
// SURF), with the grain running along the beam. Small, round or painted parts are left as they were made.
const LIGHTEN = { plaster: .97, timber: 1, stone: .844, hewn: 1, planks: .874, floorwood: .881, thatch: .854 };
// 1 limewash or mud plaster, 2 timber, 3 masonry, 4 painted: a wooden door or shutter, a painted wall or the tiles of a roof, which depends on how big the face is and how it leans, 5 straw, where it is a roof, 6 painted dark, or dark stone
function madeOf(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx / 255, s = mx ? (mx - mn) / mx : 0; let h = 0; if (mx > mn) { h = mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn); h = (h * 60 + 360) % 360; }
  if (h > 30 && h < 62 && s > .32 && v > .88) return 0; if (s < .32 && v > .86 || h > 14 && h < 36 && s > .40 && s < .68 && v > .70 || s > .12 && s < .36 && v > .74 && h > 20 && h < 78) return 1; if (s < .235 && v > .28 && v <= .86) return 3; if (h > 34 && h < 56 && s > .4 && v > .42) return 5;
  if ((h < 38 || h > 352) && s > .30 && s < .88 && v > .16 && v < .62 || h > 14 && h < 40 && s > .5 && v >= .62 && v < .85) return 2; if (h > 74 && h < 136 && s > .3 || v < .08) return 0; return 4; }
function surface(o, g, rgb, fx, hot) { const pa = g.getAttribute('position'), na = g.getAttribute('normal'), I = g.index?.array; if (!pa || !na || !I) return; const n = pa.count, sx = o.scale.x, sy = o.scale.y, sz = o.scale.z, px = o.position.x, py = o.position.y, pz = o.position.z, A = new Float32Array(n * 3), N = new Float32Array(n * 3), kind = new Uint8Array(n).fill(255), seen = new Map(), vote = new Int8Array(n), uv = new Float32Array(n * 2), big = new Float32Array(n);
  for (let i = 0; i < n; i++) { A[i * 3] = pa.getX(i) * sx + px; A[i * 3 + 1] = pa.getY(i) * sy + py; A[i * 3 + 2] = pa.getZ(i) * sz + pz; N[i * 3] = na.getX(i); N[i * 3 + 1] = na.getY(i); N[i * 3 + 2] = na.getZ(i); if (fx[i * 3 + 2]) kind[i] = 0; }
  const join = (i, k) => { kind[i] = kind[i] === 255 || kind[i] === k ? k : 0; };
  for (let q = 0; q < I.length; q += 3) { const a = I[q], b = I[q + 1], c = I[q + 2], a3 = a * 3, b3 = b * 3, c3 = c * 3; let k = 0, w = 0;
    if (kind[a] && kind[b] && kind[c] && N[a3] * N[b3] + N[a3 + 1] * N[b3 + 1] + N[a3 + 2] * N[b3 + 2] > .97 && N[a3] * N[c3] + N[a3 + 1] * N[c3 + 1] + N[a3 + 2] * N[c3 + 2] > .97) {
      const r = (rgb[a3] + rgb[b3] + rgb[c3]) / 3 | 0, e = (rgb[a3 + 1] + rgb[b3 + 1] + rgb[c3 + 1]) / 3 | 0, f = (rgb[a3 + 2] + rgb[b3 + 2] + rgb[c3 + 2]) / 3 | 0, key = r << 16 | e << 8 | f; k = seen.get(key); if (k === undefined) { k = hot && r > 150 && r > f * 1.8 ? 4 : madeOf(r, e, f); if (k === 4 && Math.max(r, e, f) < 118) k = 6; seen.set(key, k); }
      if (k) { const ux = A[b3] - A[a3], uy = A[b3 + 1] - A[a3 + 1], uz = A[b3 + 2] - A[a3 + 2], vx = A[c3] - A[b3], vy = A[c3 + 1] - A[b3 + 1], vz = A[c3 + 2] - A[b3 + 2], wx = A[a3] - A[c3], wy = A[a3 + 1] - A[c3 + 1], wz = A[a3 + 2] - A[c3 + 2], u = Math.hypot(ux, uy, uz), v = Math.hypot(vx, vy, vz), x = Math.hypot(wx, wy, wz), lo = Math.min(u, v, x), hi = Math.max(u, v, x), T = lo * (u + v + x - lo - hi) / 2; if (T < (k === 1 || k === 3 ? .05 : .004)) k = 0;
        else { if (T > big[a]) big[a] = T; if (T > big[b]) big[b] = T; if (T > big[c]) big[c] = T; if (k !== 1 && k !== 3) { const m = u !== lo && u !== hi ? 0 : v !== lo && v !== hi ? 1 : 2, ex = m ? m === 1 ? vx : wx : ux, ey = m ? m === 1 ? vy : wy : uy, ez = m ? m === 1 ? vz : wz : uz; if (Math.abs(N[a3 + 1]) > .72) w = Math.abs(ex) > Math.abs(ez) ? 1 : -1; else { const l = Math.hypot(N[a3], N[a3 + 2]) || 1; w = Math.abs(ex * N[a3 + 2] - ez * N[a3]) / l > Math.abs(ey) ? 1 : -1; } } } } }
    join(a, k); join(b, k); join(c, k); if (w) { if (Math.abs(vote[a]) < 9) vote[a] += w; if (Math.abs(vote[b]) < 9) vote[b] += w; if (Math.abs(vote[c]) < 9) vote[c] += w; } }
  for (let go = true, t = 0; go && t < 60; t++) { go = false; for (let q = 0; q < I.length; q += 3) { const a = I[q], b = I[q + 1], c = I[q + 2]; if ((kind[a] || kind[b] || kind[c]) && !(kind[a] && kind[b] && kind[c])) { kind[a] = kind[b] = kind[c] = 0; go = true; } } }      // a face is covered whole or not at all
  const which = new Uint8Array(n), even = F => { for (let go = true, t = 0; go && t < 60; t++) { go = false; for (let q = 0; q < I.length; q += 3) { const a = I[q], b = I[q + 1], c = I[q + 2]; if (!kind[a]) continue; const m = Math.max(F[a], F[b], F[c]); if (F[a] !== m || F[b] !== m || F[c] !== m) { F[a] = F[b] = F[c] = m; go = true; } } } }; even(big);
  for (let i = 0; i < n; i++) { const k = kind[i]; if (!k || k === 255) continue; const ny = Math.abs(N[i * 3 + 1]), slope = ny > .25 && ny < .96; const w = k === 1 ? 'plaster' : k === 3 ? 'stone' : k === 5 && slope ? 'thatch' : (k === 4 || k === 6) && slope ? 'hewn' : big[i] <= (k === 2 ? 3 : 1.5) ? 'timber' : k === 2 ? ny > .72 ? 'floorwood' : 'planks' : ny > .3 ? '' : k === 6 || hot ? 'hewn' : 'plaster'; which[i] = w ? TILE[w] : 0; } even(which);
  for (let i = 0; i < n; i++) { const t = which[i]; if (!t) continue; const i3 = i * 3, ny = Math.abs(N[i3 + 1]), k = SURF[t], l = Math.hypot(N[i3], N[i3 + 2]) || 1; let u, v; if (k === 'thatch' || k === 'hewn') { u = l < .2 ? A[i3] : (A[i3] * N[i3 + 2] - A[i3 + 2] * N[i3]) / l; v = l < .2 ? A[i3 + 2] : A[i3 + 1] / l; } else if (ny > .72) { u = A[i3]; v = A[i3 + 2]; } else { u = (A[i3] * N[i3 + 2] - A[i3 + 2] * N[i3]) / l; v = A[i3 + 1]; }
    const m = k === 'timber' ? .83 : k === 'hewn' ? .7 : k === 'planks' || k === 'floorwood' || k === 'thatch' ? .5 : .4, G = 1 / LIGHTEN[k], turn = k === 'timber' && vote[i] > 0; fx[i3] = t; uv[i * 2] = (turn ? v : u) * m; uv[i * 2 + 1] = (turn ? u : v) * m; for (let c = 0; c < 3; c++) rgb[i3 + c] = Math.min(255, rgb[i3 + c] * G); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
const cost = { n: 0, ms: 0 };
function prep(root, name = '') { const hot = /crag|lastember|deepforge/.test(name);      // where orange is ember glass and not new wood
  root.traverse(o => { if (!o.isMesh) return; const g = o.geometry, c = g.getAttribute('color');
    if (c && c.itemSize === 4) { const n = c.count, fx = new Float32Array(n * 3), rgb = new Uint8Array(n * 3);
      for (let i = 0; i < n; i++) { fx[i * 3] = -1; fx[i * 3 + 2] = c.getW(i) > .5 ? 1 : 0; rgb[i * 3] = Math.round(c.getX(i) * 255); rgb[i * 3 + 1] = Math.round(c.getY(i) * 255); rgb[i * 3 + 2] = Math.round(c.getZ(i) * 255); }
      if (S.opts?.plainArt !== true) { const t0 = performance.now(); surface(o, g, rgb, fx, hot); cost.n++; cost.ms += performance.now() - t0; } g.userData.c0 = rgb.slice(); g.setAttribute('color', new THREE.BufferAttribute(rgb, 3, true)); g.setAttribute('aFx', new THREE.BufferAttribute(fx, 3)); toneGeo(g); TONED.add(g); }
    o.material = mat(); o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; o.updateMatrix(); });
  root.matrixAutoUpdate = false; root.updateMatrix(); return root; }
// Build 15.8: the art colour slider. The bake turned the art's linear colours into the sRGB the game draws with
// (bright, matching the world). S.opts.artDark 0..100 mixes back toward the colours as they were made (deep).
const TONED = new Set(); let lutT = -1, LUT = null;
function lut() { const t = Math.max(0, Math.min(100, S.opts?.artDark ?? 0)) / 100; if (t === lutT && LUT) return LUT; lutT = t; LUT = new Uint8Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255, lin = c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); LUT[i] = Math.round((c + (lin - c) * t) * 255); } return LUT; }
function toneGeo(g) { const c0 = g.userData.c0, a = g.getAttribute('color'); if (!c0 || !a) return; const L = lut(), d = a.array; for (let i = 0; i < c0.length; i++) d[i] = L[c0[i]]; a.needsUpdate = true; }
X.artTone = () => { lut(); for (const g of TONED) toneGeo(g); };
function drop(e) { e.tpl?.traverse(o => { if (o.isMesh) { TONED.delete(o.geometry); o.geometry.dispose(); } }); e.tpl = null; e.st = 'idle'; }
function tris(o) { let n = 0; o?.traverse(m => { if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position').count) / 3; }); return n; }

// ---------- slots: one place where a model may be shown ----------
// { key, x, z, holder, files: [near, far] or [one], hide(on), skip(), cur, inst }
const SLOTS = new Set();
function show(s, f) { if (s.cur === f) return; if (s.inst) { s.clearStock?.(); X.slotGone?.(s); s.holder.remove(s.inst); file(s.cur).users--; file(s.cur).idle = 0; s.inst = null; }
  s.cur = f; if (f) { const e = file(f); s.inst = e.tpl.clone(); s.holder.add(s.inst); s.holder.updateMatrixWorld(true); e.users++; if(f===s.files[0]) { if(s.shore) orchard(s); else if(s.b) mountSills(s); } X.slotShown?.(s); }
  s.hide?.(!!f); }
function decide(s, d, R, hdOK) {
  if (!artOn() || s.skip?.()) return null;
  if (s.shore) {
    if (hdOK && d < Math.min(R.hd,G.touch?26:42)+(s.cur===s.files[0]?5:0)) return s.files[0];
    return d < Math.min(R.d,G.touch?112:166)+(s.cur?15:0) ? s.files[1] : null;
  }
  if (s.parent) {
    // The house is processed first at the same distance. Never float a display over
    // the fallback shell, or spend a building's HD slot on the street furniture.
    if (!s.parent.cur || d >= R.p + (s.cur ? 12 : 0)) return null;
    const close = Math.min(R.hd, G.touch ? 19 : 30);
    return hdOK && s.parent.cur === s.parent.files[0] && d < close + (s.cur === s.files[0] ? 5 : 0)
      ? s.files[0] : s.files[1];
  }
  if (s.files.length === 1) return d < R.p || (s.cur && d < R.p + 15) ? s.files[0] : null;
  const [hd, far] = s.files;
  if (hdOK && (d < R.hd || (s.cur === hd && d < R.hd + 10))) return hd;
  return d < R.d || (s.cur && d < R.d + 40) ? far : null;
}
let tA = 0;
function tick(dt) {
  if(G.cell?.frontages) for(const slot of G.cell.frontages) slot.animate(dt);
  if ((tA -= dt) > 0) return; tA = .25; syncInterior(); const c = G.cell, p = G.player; if (!c || !p) return;
  { const v = G.cells.vale; if (v && !v._artSet && v.objs?.length) { v._artSet = 1; setupVale(v); } }
  if(c.frontages) for(const slot of c.frontages) slot.refresh();
  const R = REACH(), list = [];
  const inside = !c.outdoor && !c.far;      // indoors or underground: the world outside keeps what it has, ready for the way out
  for (const s of [...SLOTS]) { if (G.cells[s.cell.id] !== s.cell) { show(s, null); SLOTS.delete(s); continue; }
    if (s.cell !== c && inside) { if (s.cur) file(s.cur).want = 0; continue; } list.push([s, s.cell === c ? Math.hypot(s.x - p.x, s.z - p.z) : Infinity]); }
  list.sort((a, b) => a[1] - b[1]); let hdN = 0, frontN = 0, shoreN = 0;
  for (const e of FILES.values()) if (!(inside && e.users > 0)) e.want = Infinity;
  for (const [s, d] of list) {
    const hdOK = s.shore ? shoreN < (G.touch ? 2 : 4) : s.parent ? frontN < (G.touch ? 2 : 4) : s.files.length === 2 && hdN < R.hdMax;
    const w = decide(s, d, R, hdOK);
    if (w === s.files[0] && s.files.length === 2) { if (s.shore) shoreN++; else if (s.parent) frontN++; else hdN++; }
    if (!w) { show(s, null); continue; }
    const e = file(w); e.want = Math.min(e.want, d);
    if (e.st === 'ok') show(s, w);
    // A frontage can wait for its near file without fetching two models on arrival.
    // If the near file fails, keep the distance set as a fallback.
    else if (s.parent && w === s.files[0] && e.st !== 'err') continue;
    else if (s.files.length === 2 && w === s.files[0]) { const f = file(s.files[1]); f.want = Math.min(f.want, d - 1); if (f.st === 'ok' && !s.cur) show(s, s.files[1]); }      // the far model while the near one comes
    else if (e.st === 'err') show(s, null);
  }
  pump();
  for (const e of FILES.values()) if (e.st === 'ok' && e.users <= 0 && e.want === Infinity && (e.idle += .25) > 20) drop(e);      // let go of what nobody near needs
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { (window.wfArtErrors = window.wfArtErrors || []).push(String(e?.stack || e)); } }; }

// ---------- buildings ----------
const ruined = () => !!X.ruinTest?.built?.();
const burnedGull = () => !!S.world?.flags?.gullBurned;
function buildingSlot(b, cell) {
  const holder = new THREE.Group(); holder.position.set(b.x, b.artY ?? b.y - .12, b.z); holder.rotation.y = b.yaw || 0; holder.matrixAutoUpdate = false; holder.updateMatrix(); cell.group.add(holder);
  const land = landOf(b.x, b.z);
  const s = { key: b.key, b, cell, x: b.x, z: b.z, holder, files: ['b/' + b.key + '.glb', 'd/' + b.key + '.glb'],
    hide: on => { if (b.mesh) b.mesh.visible = !on; },
    skip: () => (b._char && b._char.visible) || (land === 'vale' && ruined()) || (b.key.startsWith('gull') && burnedGull()) };
  SLOTS.add(s); b._art = s;
  const front = saltFront(s) || marketFront(s);
  if (front) SLOTS.add(front);
  if (Object.hasOwn(tideBays,b.key)) {
    const yaw=b.yaw||0, c=Math.cos(yaw), sn=Math.sin(yaw);
    const solids=tideBays[b.key].map(([l,r,back,f])=>{
      const dx=(l+r)/2,dz=(back+f)/2;
      return cell.col.add({x:b.x+dx*c+dz*sn,z:b.z-dx*sn+dz*c,yaw,hw:(r-l)/2,hd:(f-back)/2,low:true,off:true});
    });
    SLOTS.add({key:'tide/'+b.key,cell,parent:s,holder,x:b.x,z:b.z,solids,
      files:['tideline/near/'+b.key+'.glb','tideline/far/'+b.key+'.glb'],
      hide:visible=>{for(const col of solids)col.off=!visible;}});
  }
  return s;
}
// the mill wheel turns: its model hangs where the art puts the axle (1.72 above the mill's base) and copies the drawn
// wheel's turn every frame; the drawn wheel's own shape is hidden by drawing none of it
function wheelSlot(cell) { const w = cell.millWheel, mill = BUILDINGS.mill; if (!w || !mill) return;
  const holder = new THREE.Group(); holder.rotation.order = 'YXZ'; holder.position.set(w.position.x, (mill.artY ?? mill.y - .12) + 1.72, w.position.z); holder.rotation.y = w.rotation.y; cell.group.add(holder);
  const n = w.geometry.drawRange.count;
  SLOTS.add({ key: 'wheel', cell, x: mill.x, z: mill.z, holder, files: ['b/wheel.glb', 'd/wheel.glb'], hide: on => w.geometry.setDrawRange(0, on ? 0 : n), skip: () => mill._art?.skip?.() });
  { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (holder.children.length && holder.parent) holder.rotation.x = w.rotation.x; }; } }

// ---------- small things: where each group goes ----------
const R2 = (lx, lz, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw); return [lx * c + lz * s, -lx * s + lz * c]; };
function clearAt(cell, x, z, r, near) {
  const q = { x, z }; if (cell.col.resolve(q, r)) return false;
  for (const o of cell._artAt || []) if (Math.hypot(o.x - x, o.z - z) < o.r + r + 2.4) return false;      // two groups never share ground, and keep a walk between them
  for (const o of cell.objs) if (Math.hypot(o.x - x, o.z - z) < (o.kind === 'door' ? 3.6 : 2.2) + r * .5) return false;
  for (const b of near) { const [lx, lz] = R2(x - b.x, z - b.z, -(b.yaw || 0)); if (Math.abs(lx) < b.w / 2 + r + .8 && Math.abs(lz) < b.d / 2 + r + (lz > 0 ? 2.2 : .8)) return false; }
  for (const k of cell.brk || []) if (Math.hypot(k.x - x, k.z - z) < 1.6 + r) return false;
  if (cell.outdoor) for (const k of X.wreckTest?.BR || []) if (!k.gone && Math.hypot(k.x - x, k.z - z) < (k.r || 1) + r + 1.2) return false;      // hay bales, lines, sheds
  for (const k of cell.pots || []) if (Math.hypot(k.x - x, k.z - z) < r + .9) return false;
  if (roadDist && cell.outdoor && (roadDist(x, z) ?? 99) < 2.2 + r) return false;
  const y0 = cell.hgt(x, z); if (y0 < .7) return false;
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(cell.hgt(x + dx, z + dz) - y0) > .45) return false;
  return true;
}
// three pieces about a centre, turned to face the same way as the house (or the square's middle)
const LAYOUT = [[-1, -.35], [1, -.25], [0, .85]];
function place(cell, g, at, yaw) {
  const items = g.items, out = []; let k = 0;
  for (const it of items) { const [mn, mx] = it.b, w = mx[0] - mn[0], dd = mx[2] - mn[2], o = items.length === 1 ? [0, 0] : LAYOUT[k++ % 3], sp = items.length === 1 ? 0 : 1.05;
    const [ox, oz] = R2(o[0] * sp * Math.max(1, w * .6), o[1] * sp * Math.max(1, dd * .7), yaw), x = at.x + ox, z = at.z + oz, ry = yaw + (hash2(x, z, 3) - .5) * .5;
    out.push({ f: it.f, x, y: cell.hgt(x, z) - .02, z, yaw: ry, r: Math.max(.25, Math.min(w, dd) * .42), low: mx[1] < 1.2 }); }
  return out;
}
function spotNearBuilding(cell, b, rad) { const near = Object.values(BUILDINGS).filter(o => o.w && Math.hypot(o.x - b.x, o.z - b.z) < 40);
  const W = b.w / 2 + rad + 1.4, D = b.d / 2 + rad + 1.4;
  const tries = [[0, -D], [-W, -b.d * .2], [W, -b.d * .2], [-W, b.d * .2], [W, b.d * .2], [-b.w * .3, -D], [b.w * .3, -D], [-W - 1.2, 0], [W + 1.2, 0], [0, -D - 1.5], [-W, b.d / 2 + rad + 1.2], [W, b.d / 2 + rad + 1.2], [-W - 2.5, -b.d * .3], [W + 2.5, -b.d * .3], [-b.w * .3, -D - 2.5], [b.w * .3, -D - 2.5], [-W - 2.5, b.d * .3], [W + 2.5, b.d * .3]];
  for (const [lx, lz] of tries) { const [ox, oz] = R2(lx, lz, b.yaw || 0), x = b.x + ox, z = b.z + oz; if (clearAt(cell, x, z, rad, near)) return { x, z, yaw: (b.yaw || 0) + (lz < -b.d / 2 ? Math.PI : lx < 0 ? -Math.PI / 2 : lx > 0 ? Math.PI / 2 : 0) }; }
  for (const out of [1.5, 3, 4.5, 6]) for (let i = 0; i < 16; i++) { const a = (b.yaw || 0) + Math.PI + i / 16 * Math.PI * 2, R = Math.max(W, D) + out, x = b.x + Math.sin(a) * R, z = b.z + Math.cos(a) * R;      // then all the way round, further out
    if (clearAt(cell, x, z, rad, near)) return { x, z, yaw: a + Math.PI }; }
  return null; }
function spotInFlat(cell, f, rad) { const near = Object.values(BUILDINGS).filter(o => o.w && Math.hypot(o.x - f.x, o.z - f.z) < f.r + 30);
  for (const k of [.5, .65, .35, .8]) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .4, x = f.x + Math.sin(a) * f.r * k, z = f.z + Math.cos(a) * f.r * k;
    if (clearAt(cell, x, z, rad, near)) return { x, z, yaw: a + Math.PI }; }
  return null; }
const SKIPPED = [];      // groups with no clear ground found: listed for the build note, never forced in
function propSlot(cell, it) {
  const holder = new THREE.Group(); holder.position.set(it.x, it.y, it.z); holder.rotation.y = it.yaw; holder.matrixAutoUpdate = false; holder.updateMatrix(); cell.group.add(holder);
  const col = cell.col.add({ x: it.x, z: it.z, r: it.r, low: it.low });
  const s = { key: it.f, cell, x: it.x, z: it.z, holder, files: [it.f], col, hide: () => {}, skip: () => false };
  SLOTS.add(s); return s; }
const PLACED = [];
function setGroup(cell, g, spot, rad = 2) { if (!spot) { SKIPPED.push(g.site + (g.yard ? ' ' + g.yard : '')); return; } (cell._artAt = cell._artAt || []).push({ x: spot.x, z: spot.z, r: rad });
  for (const it of place(cell, g, spot, spot.yaw)) { propSlot(cell, it); PLACED.push([g.site, it.f, +it.x.toFixed(1), +it.z.toFixed(1)]); } }

// market goods sit on the stalls that are already there, one display to a stall (Mabel's bread stall keeps its loaves)
function markets(cell) { const g = s => ART_G.find(x => x.k === 'market' && x.site === s), on = (it, x, z, yaw, top) => propSlot(cell, { f: it.f, x, y: cell.hgt(x, z) - .04 + top, z, yaw, r: 0, low: true });
  const hw = g('Halwick'), hf = f => hw?.items.find(i => i.f.endsWith('/' + f + '.glb'));
  if (hw) for (const [f, x, z, yaw] of [['fruit', -8, 8.5, -.6], ['honey', 8.5, -8, 2.5], ['bread', -9, -7, .7]]) { const it = hf(f); if (it) on(it, x, z, yaw, .82).skip = ruined; }
  const sm = g('Saltmarrow'), cx = SALT.x, cz = SALT.z;
  if (sm && cx != null) { const sf = f => sm.items.find(i => i.f.endsWith('/' + f + '.glb'));
    for (const [f, dx, dz, yaw] of [['fish', -10, -12, .4], ['pots', 11, -13, -.5], ['cloth', 12, 12, 2.6]]) { const it = sf(f); if (it) on(it, cx + dx, cz + dz, yaw, .94); } } }

// ---------- the outdoor world: once it is wholly built (the wards and Cragholm come after places.js's EXTRA list) ----------
const shoreModels = {"fortkell": [115, 10.401056241989135, -665], "fortkell_west_north": [105.102755763036, 17.901445459853857, -683.7628504368041], "fortkell_west_south": [96.23714956319581, 18.829249138059094, -655.102755763036], "fortkell_east_north": [133.76285043680417, 17.95839540513698, -674.897244236964], "fortkell_east_south": [124.897244236964, 19.356987031688913, -646.2371495631959], "fortgrim": [510, 15.24572057723999, -895], "fortgrim_west_north": [490.34280995532697, 24.170845408504828, -902.9746397754135], "fortgrim_west_south": [502.0253602245865, 24.19646855366882, -875.342809955327], "fortgrim_east_north": [517.9746397754135, 23.585539030539802, -914.657190044673], "fortgrim_east_south": [529.657190044673, 23.731989408889785, -887.0253602245865], "mourne_gate": [30, 27.6, -1464], "mourne_keep": [30, 27.6, -1494], "mourne_crown": [30, 53.6, -1494], "mourne_landing": [30, 1.42, -1393.02], "cove_landing": [-400, 1.525, -1296], "grotto": [300, 3, -1304], "gull_isle": [-150, 12.475433349609375, -1238], "packet": [-41.5, -0.6, -1082], "lugger": [27, -0.6, -1084], "merchant": [41.5, -0.6, -1078], "corsair": [-390, -0.6, -1310], "shoals": [476, -1, -1158], "strand": [-250, -1.2, -1012], "reef": [-470, -1.2, -1046], "fishmongers": [-10, 4.860000095367432, -1012], "orchard": [11, 4.690000019073486, -1013], "spices": [12, 4.860000095367432, -988], "fountain": [6, 4.860000095367432, -996], "notices": [8, 3.160000047683716, -1020], "jetty": [-380, 1.525, -1015], "tender": [-388, 2.00713529586792, -1005], "dory": [-373, 2.0928273439407348, -1004], "skiff": [-396, 2.003908061981201, -1002], "netwest": [-384, 2.1955044269561768, -997], "neteast": [-375, 2.1991467475891113, -996], "wharf_west": [-39, 1.7525580823421478, -1051], "wharf_east": [40, 1.638736367225647, -1051], "salt_load": [-16, 3.200000047683716, -1044], "cloth_load": [17, 3.200000047683716, -1044]};
function setupVale(cell) {
  for (const [key,[x,y,z]] of Object.entries(shoreModels)) {
    if (/^(fort(kell|grim)|mourne_(gate|keep|crown)|gull_isle)/.test(key)) continue;      // built whole now (art/props/forts.bin)
    const holder=new THREE.Group(), base=cell.shoreBase[key];
    holder.position.set(x,y,z);
    cell.group.add(holder);
    const gull=['jetty','dory','tender','skiff','neteast','netwest'].includes(key);
    SLOTS.add({key:'shore/'+key,x,z,holder,cell,shore:true,
      files:['coast/near/'+key+'.glb','coast/far/'+key+'.glb'],
      skip:gull?burnedGull:undefined,
      hide:on=>{if(base)base.visible=!on;}});
  }
  for(const [key,[x,y,z]] of Object.entries(quayPoints)){
    if(/Crane$/.test(key))continue;      // the hoists are built whole now
    const holder=new THREE.Group();
    holder.position.set(x,y,z);cell.group.add(holder);
    SLOTS.add({key:'coast/'+key,cell,holder,x,z,hide:()=>{},
      files:['harbour/near/'+key+'.glb','harbour/far/'+key+'.glb']});
  }
  for (const k in BUILDINGS) { const b = BUILDINGS[k]; if (ART_B[k] && b.mesh) buildingSlot(b, cell); }
  wheelSlot(cell);
  // Barn replacements have drawn fallbacks. Outdoor landmarks are additive.
  function detail(key, folder, point, fallback) {
    const holder = new THREE.Group();
    holder.position.set(point.x,point.y,point.z);
    if (fallback) holder.rotation.copy(fallback.rotation);
    cell.group.add(holder);
    SLOTS.add({key,cell,holder,x:point.x,z:point.z,skip:ruined,
      files:['near','far'].map(lod=>folder+'/'+lod+'/'+key+'.glb'),
      hide:fallback ? active=>{fallback.visible=!active;} : undefined});
  }
  for (const {key,mesh} of cell.barns || []) detail(key,'farms',mesh.position,mesh);
  for (const key of ['graveyard','shrine']) detail(key,'landmarks',flat(key));
  try { markets(cell); } catch (e) { SKIPPED.push('markets: ' + e.message); }
  for (const g of ART_G) {
    if (g.k !== 'court' && g.k !== 'yard') continue; const [t, id] = g.host.split(':'), rad = g.items.length === 1 ? 1.6 : 2.3;
    if (t === 'b') { let at = null; for (const k of id.split('|')) { const b = BUILDINGS[k]; if (b && (at = spotNearBuilding(cell, b, rad))) break; } setGroup(cell, g, at, rad); }      // the first house of the list with clear ground
    else { const f = flat(id); setGroup(cell, g, f ? spotInFlat(cell, f, rad) : null, rad); }
  }
}
// the market square at the middle of every Far Lands capital keeps its trades
{ const b0 = X.buildCell; X.buildCell = id => { const c = b0?.(id) ?? null; try { if (c?.far) farTrades(c); } catch (e) { SKIPPED.push('far ' + id + ': ' + e.message); } return c; }; }
let PLANS = null; import('./streets.js').then(m => PLANS = m.plans);
function farTrades(c) { const L = c.far, g = ART_G.find(x => x.k === 'far' && x.zone === L.zone), pl = PLANS?.[L.zone]; if (!g) return;
  if (c.tradeSpot) { for (const it of g.items) { const [mn, mx] = it.b, rad = Math.max(.3, Math.min(mx[0] - mn[0], mx[2] - mn[2]) * .42), q = c.tradeSpot(rad + .3); if (!q) { SKIPPED.push('far ' + L.zone + ' ' + it.n); continue; } propSlot(c, { f: it.f, x: q.x, y: c.hgt(q.x, q.z) - .02, z: q.z, yaw: q.yaw, r: rad, low: mx[1] < 1.2 }); } return; }
  if (!pl?.commons) return;
  const [ox, oz, rr] = pl.commons; let k = 0;
  for (const it of g.items) { const [mn, mx] = it.b; let done = false;
    for (let t = 0; t < 10 && !done; t++) { const a = (k * 2.1 + t * .63 + (L.seed % 7)) , r = rr * (.55 + (t % 3) * .12), x = ox + Math.sin(a) * r, z = oz + Math.cos(a) * r;
      const q = { x, z }, rad = Math.max(.3, Math.min(mx[0] - mn[0], mx[2] - mn[2]) * .42);
      if (c.col.resolve(q, rad + .4) || c.objs.some(o => Math.hypot(o.x - x, o.z - z) < 2.6)) continue;
      propSlot(c, { f: it.f, x, y: c.hgt(x, z) - .02, z, yaw: Math.atan2(ox - x, oz - z), r: rad, low: mx[1] < 1.2 }); done = true; }
    if (!done) SKIPPED.push('far ' + L.zone + ' ' + it.n); k++; } }

X.artSync = () => { tA = 0; for (const s of SLOTS) if (s.col) s.col.off = !artOn(); tick(0); };
X.artTest = { cost, SLOTS, FILES, REACH, SKIPPED, PLACED, tris, decide, artOn,
  shown: () => [...SLOTS].filter(s => s.cur).map(s => [s.key, s.cur]),
  stats: () => { let t = 0, n = 0; for (const s of SLOTS) if (s.inst) { t += tris(s.inst); n++; } return { shown: n, tris: Math.round(t), files: [...FILES.values()].filter(e => e.st === 'ok').length, loading: busy, errs: (window.wfArtErrors || []).slice(0, 5) }; } };

// Model, camera cutaway bounds and wall inset in metres.
const interiors = {
  in_sadmiralty: ["interiors/sadmiralty.glb", 5.6, 4.1, 5.56, 4.03, 4.02],
  in_ssaltcellar: ["interiors/ssaltcellar.glb", 6.6, 5.1, 6.56, 5.03, 5.02],
  in_schandler: ["interiors/schandler.glb", 4.6, 3.6, 4.56, 3.53, 3.52],
  in_sforge: ["interiors/sforge.glb", 4.1, 3.6, 4.06, 3.53, 3.52],
  in_schapel: ["interiors/schapel.glb", 5.1, 7.1, 5.06, 7.03, 7.02],
  in_swrights: ["interiors/swrights.glb", 4.1, 3.6, 4.06, 3.53, 3.52],
  in_scompany: ["interiors/scompany.glb", 4.1, 3.6, 4.06, 3.53, 3.52],
  in_squiet: ["interiors/squiet.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_shome: ["interiors/shome.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_srose: ["interiors/srose.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_shouseA: ["interiors/shouseA.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_shouseB: ["interiors/shouseB.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_shouseC: ["interiors/shouseC.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_shouseD: ["interiors/shouseD.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_gullA: ["interiors/gullA.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_gullB: ["interiors/gullB.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_gullC: ["interiors/gullC.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_gullD: ["interiors/gullD.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_bramA: ["interiors/bramA.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_bramB: ["interiors/bramB.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_cragA: ["interiors/cragA.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_cragB: ["interiors/cragB.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_cragC: ["interiors/cragC.glb", 6.6, 5.1, 6.56, 5.03, 5.02],
  in_lkeeper: ["interiors/lkeeper.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_bwA: ["interiors/bwA.glb", 6.6, 5.1, 6.56, 5.03, 5.02],
  in_bwB: ["interiors/bwB.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_bwC: ["interiors/bwC.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_houseF: ['interiors/Weaver.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_farmN: ["interiors/Hartley.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_farmW: ["interiors/ShrineRoad.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_farmW2: ["interiors/Upper.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_farmS: ["interiors/Pasture.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_mill: ["interiors/Haskett.glb", 4.1, 3.6, 4.06, 3.53, 3.52],
  in_granny: ["interiors/Wenlow.glb", 3.1, 2.85, 3.06, 2.78, 2.77],
  in_wickhut: ["interiors/Wick.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_fisher: ["interiors/Netmender.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_tower: ["interiors/Harron.glb", 4.1, 4.1, 4.06, 4.03, 4.02],
  in_mayor: ["interiors/Pell.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_school: ["interiors/School.glb", 4.1, 3.1, 4.06, 3.03, 3.02],
  in_cotA: ["interiors/Reed.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_cotB: ["interiors/Fenner.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_cotC: ["interiors/Lowe.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_cotD: ["interiors/Widow.glb", 3.6, 3.1, 3.56, 3.03, 3.02],
  in_wallside: ['interiors/Wallside.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_inn:   ['inn/Wrong-Cat-Room.glb', 6.55, 5.0, 6.45, 4.87, 4.93],
  in_smithy: ['interiors/Coalhand.glb', 4.1, 3.6, 4.04, 3.52, 3.46],
  in_registrar: ['interiors/Registrar.glb', 4.6, 3.6, 4.56, 3.52, 3.45],
  in_tanner: ['interiors/Tannery.glb', 4.1, 3.6, 4.04, 3.52, 3.45],
  in_hobb: ['interiors/Workshop.glb', 4.1, 3.6, 4.04, 3.52, 3.45],
  in_houseD: ['interiors/Mott.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_wenlock: ['interiors/Wenlock.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_houseE: ['interiors/Dyer.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_houseB: ['interiors/Tallow.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_houseB2: ['interiors/Holloway.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_houseC: ['interiors/Marsh.glb', 3.6, 3.1, 3.56, 3.03, 3.02],
  in_watch:  ['interiors/Watch.glb', 5.65, 4.1, 5.58, 4.0, 4.05],
  in_temple: ['interiors/Temple.glb', 5.1, 7.1, 5.07, 7.0, 7.0],
  in_bank:   ['interiors/Bank.glb', 5.1, 4.6, 5.07, 4.5, 4.5],
  in_store: ['interiors/Odda.glb', 4.6, 3.6, 4.56, 3.52, 3.45]
};
X.roomFile = c => interiors[c.id]?.[0]; X.artItem = f => { for (const g of ART_G) for (const it of g.items) if (it.f === f) return it; return null; };
// Keep the original mesh until the GLB is ready.
function syncInterior() {
  const c = G.cell;
  if (!c?.roomBase) return;
  if (!c.roomAsset && artOn() && !c.roomPending && Date.now() >= (c.roomRetry || 0)) {
    c.roomPending=true;
    const [file, cx, cz, side, front, back] = interiors[c.id];
    loadRoom(loader,c,file).then(g => {
      const room = prep(g.scene, file);
      const inner=toonMat({arr:1,fx:1,band:.12,soft:.03,lit:.55,side:THREE.DoubleSide});
      // Cut away the wall between the high follow camera and the player.
      inner.fragmentShader=inner.fragmentShader.replace('void main(){',`void main(){
        if (vW.y>.025 && ((cameraPosition.z>${cz.toFixed(2)} && vW.z>${front.toFixed(2)}) ||
          (cameraPosition.z< -${cz.toFixed(2)} && vW.z< -${back.toFixed(2)}) ||
          (cameraPosition.x>${cx.toFixed(2)} && vW.x>${side.toFixed(2)}) ||
          (cameraPosition.x< -${cx.toFixed(2)} && vW.x< -${side.toFixed(2)}))) discard;
      `);
      room.traverse(o=>{ if(o.isMesh)o.material=inner; });
      c.group.add(room); c.roomAsset=room;
      if (c.display) c.cutaway=[cx,cz,side,front,back];
      if (g.nodes) {
        c.display=g.nodes; c.cutaway=[cx,cz,side,front,back];
        syncDisplay(c);
        if (G.cell===c && !G.touch && artOn()) X.toast?.('Hold Z over an apple. Drag to move. E buys or steals while sneaking.');
      }
      room.visible=artOn(); c.roomBase.visible=!room.visible;
    }).catch(e=>{c.roomPending=false; c.roomRetry=Date.now()+60000; (window.wfArtErrors ||= []).push(String(e));});
  }
  if (c.roomAsset) { c.roomAsset.visible=artOn(); c.roomBase.visible=!artOn(); }
}
