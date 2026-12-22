// Fourfold bake: scenery from straight above.
import * as THREE from '../wayfarer/js/three.js';
import './bake.js';
import { loadProps, propNames, prop } from '../wayfarer/js/props.js';
import { propGeo } from '../wayfarer/js/propart.js';
import { M, U } from '../wayfarer/js/toon.js';
Object.assign(window, { loadProps, propNames, prop, propGeo, MM: M });
window.propMeshOf = (k, o) => { const g = propGeo(k, o); if (!g) return null; const m = new THREE.Mesh(g, M.world); const r = new THREE.Group(); r.add(m); return r; };
window.propSheet = async (names, px = 110, cols = 14) => { const c = document.createElement('canvas'); c.width = cols * px; c.height = Math.ceil(names.length / cols) * (px + 12); const x = c.getContext('2d'); x.fillStyle = '#7a9a58'; x.fillRect(0, 0, c.width, c.height); x.font = '10px sans-serif'; x.imageSmoothingQuality = 'high'; U.uSunDir.value.set(.45, .6, .55).normalize(); U.uShade.value.set(.6, .58, .78); U.uSunCol.value.set(1, 1, 1); const info = {};
  names.forEach((n, i) => { const r = window.propMeshOf(n); if (!r) return; const b = window.reach(r); info[n] = [+b.r.toFixed(1), +b.h.toFixed(1)]; const im = window.snap(r, px * 2, Math.max(.3, b.r * 1.05)), X = (i % cols) * px, Y = Math.floor(i / cols) * (px + 12); x.drawImage(im, X, Y, px, px); x.fillStyle = '#fff'; x.fillText(n + ' ' + b.r.toFixed(1), X + 2, Y + px + 9); }); return { url: c.toDataURL(), info }; };
window.propsReady = true;
import { LAND } from './landart.js'; window.LAND = LAND; U.uSee.value.set(0, 0, 0, 0);
// one sheet for a land: everything that stands there, the big things at the size of the largest space, with where each one sits
window.bakeLand = async (land, PX = 96) => { const D = LAND[land], items = []; const add = (q, r, opt, slot) => { const n = Array.isArray(q) ? q[0] : q, o = Array.isArray(q) ? q[1] : opt; const root = window.propMeshOf(n, o); if (!root) throw Error('no prop ' + n); const L = window.listOf(root), f = window.grab(L), H = window.reach(root).r * 1.15 + .1, b = window.box(root, L, [f], H), R = Math.max(-b.x0, b.x1, -b.z0, b.z1), ppm = r * PX / R; items.push({ root, L, f, r, slot, n, ...window.frameOf(b, ppm, 3) }); };
  add(D.keep, 1.75, null, 'keep'); D.big.forEach((q, i) => add(q, 1.3, null, 'b' + i)); D.small.forEach((q, i) => add(q[0], q[1] * 1.15, q[2], 's' + i));
  items.sort((a, b) => b.h - a.h); const W = 1024; let x = 0, y = 0, sh = 0; for (const q of items) { if (x + q.w > W) { x = 0; y += sh; sh = 0; } q.X = x; q.Y = y; x += q.w; sh = Math.max(sh, q.h); } const H = Math.ceil((y + sh) / 2) * 2, C = document.createElement('canvas'), N = document.createElement('canvas'); C.width = W; C.height = H; N.width = W / 2; N.height = H / 2; const cx = C.getContext('2d'), nx = N.getContext('2d'); nx.fillStyle = '#8080ff'; nx.fillRect(0, 0, W, H); nx.imageSmoothingQuality = 'high'; const out = {};
  for (const q of items) { const S = window.shootSheet(q.root, q.L, [{ frames: [q.f], w: q.w, h: q.h, b: q.b }], { line: 1.3, raw: 1 }); cx.drawImage(S.C, q.X, q.Y); nx.drawImage(S.N, q.X / 2, q.Y / 2); out[q.slot] = [q.X, q.Y, q.w, q.h, q.px, q.py, q.r]; }
  return { c: C.toDataURL('image/webp', .86), n: N.toDataURL('image/webp', .8), W, H, out }; };
window.landReady = true;
