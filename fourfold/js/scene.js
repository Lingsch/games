// Fourfold: how each land looks from above, and what stands where on a map. The same map is always dressed the same way.
import { RNG, hash, hyp, clamp } from './core.js';
// g ground (three tones), r road, l water or what there is instead, f flowers. det: how the ground is drawn; rs: how the road is; lk: what the water is
const L = (id, g, r, l, o) => ({ id, g: g.split(' '), r: r.split(' '), l: l.split(' '), f: (o.f || '#ffffff #ffd84a #ff8ab0').split(' '), det: 0, rs: 0, lk: 0, ...o, ...(o.f ? { f: o.f.split(' ') } : {}) });
const l3 = (o) => { o.f = Array.isArray(o.f) ? o.f : o.f.split(' '); return o; };
export const LOOKS = Object.fromEntries([
  L('frost', '#c4d9ee #dfecf8 #f4faff', '#9fb4cd #b9cbdf #cfdded', '#4aa3d0 #7cc6e6 #effcff', { det: 2, rs: 4, sea: 1, ponds: 1, shade: [.62, .68, .92] }),
  L('storm', '#42705c #58876c #71a07b', '#6b6d78 #868892 #9fa1a8', '#1d4a6e #2c6a8e #d4ecf4', { sea: 1, rs: 1, ponds: 1, f: '#cfe0ff #ffffff #9ab8e8', cloud: .15, sun: [.95, .98, 1.02] }),
  L('isles', '#dfc88a #eedba4 #fbefc6', '#94643a #b57f49 #cc9a61', '#1397b2 #37bfce #effdff', { det: 1, rs: 2, sea: 1, ponds: 2 }),
  L('plains', '#8cb04c #a4c55b #bdd972', '#a47d4b #c0965f #d6b179', '#3484c4 #54abdf #ecfaff', { f: '#ffffff #ffcf3a #e8604a', ponds: 1 }),
  L('sands', '#dcb870 #ebcc8b #f8e1ae', '#bd9054 #d2a869 #e2be82', '#2a9ab0 #4cc0cc #f0fff8', { det: 1, rs: 3, ponds: 1, sun: [1.03, 1, .95] }),
  L('canyon', '#c16d45 #d48555 #e6a070', '#9b5133 #b16441 #c77a53', '#2a8a9a #46b0b8 #f0fff8', { det: 3, rs: 0, sun: [1.03, .99, .95] }),
  L('jungle', '#2d7538 #3d8f45 #54a851', '#76865a #90a06c #aab884', '#157266 #259a86 #d0fbe6', { rs: 3, f: '#ff5a8a #ffd23a #ffffff', ponds: 2 }),
  L('river', '#6cab56 #84c067 #9ed37b', '#a8824f #c29b64 #d8b47e', '#2683b2 #44abd1 #edfbff', { rs: 2, sea: 1, f: '#ffffff #ffc0dc #b8a0ff', ponds: 3 }),
  L('fen', '#566638 #687844 #7d8c52', '#654e34 #7b6042 #927554', '#26342a #37493a #a4b46a', { det: 10, rs: 2, lk: 4, sea: 1, ponds: 3, sun: [.96, 1, .92], cloud: .14 }),
  L('peaks', '#84957a #9aa98b #b3c0a0', '#827e79 #9a968f #b1ada4', '#3a86b8 #5aa8d2 #f0fbff', { det: 3, rs: 1, ponds: 1 }),
  L('fire', '#382e38 #483a44 #5a4852', '#5c4c4c #6f5d59 #846e66', '#c4340c #ff8216 #ffe57c', { det: 3, rs: 6, lk: 1, sea: 1, glow: 1, ponds: 2, dark: 1, sun: [1.05, .97, .92], shade: [.72, .52, .66], cloud: .05 }),
  L('sky', '#d2e3f3 #e5f0fa #f9fdff', '#b0bed6 #c7d3e6 #dee7f3', '#4e98de #72b4ec #ffffff', { det: 4, rs: 3, lk: 2, sea: 1, ponds: 2, shade: [.68, .7, .94], cloud: 0 }),
  L('elder', '#3b6632 #4d7d3c #65944a', '#735434 #886742 #9f7c55', '#2a7a70 #3c9c8c #defce8', { f: '#ffffff #ffe08a #c8a0ff', ponds: 1 }),
  L('dead', '#565064 #676076 #7a7289', '#47424f #595365 #6d6779', '#2a4a40 #3c6a54 #aef0b4', { det: 3, rs: 1, lk: 4, dark: 1, ponds: 1, shade: [.58, .54, .8], cloud: .14 }),
  L('machine', '#565249 #69645a #7e776b', '#84563a #9c6a46 #b57f55', '#17171d #24242b #f0983e', { det: 5, rs: 5, lk: 3, sea: 1, ponds: 1 }),
  L('under', '#383860 #464874 #585c8c', '#4c4c6a #606086 #7878a2', '#15356a #22629a #a2f4ff', { det: 3, rs: 6, lk: 0, sea: 1, ponds: 2, dark: 1, shade: [.56, .52, .86], cloud: 0 }),
  L('shire', '#7eb74a #95cb59 #b0dd72', '#aa834e #c39a61 #dab47c', '#3a8cc6 #58b0e0 #effbff', { det: 9, f: '#ffffff #ff8a9a #e8cc5a', ponds: 1 }),
  L('empire', '#a9b87c #c9c3a0 #e2dcc0', '#c0af8a #d4c5a1 #e8dcbd', '#3a8ab4 #58b0cc #f4fffa', { det: 6, rs: 3, mix: 1, ponds: 1 }),
  L('giant', '#669c46 #7bb155 #95c669', '#93744c #ab8b60 #c2a479', '#3280b4 #50a6d0 #ecfaff', { f: '#fff0a0 #ffffff #ff9a5a', ponds: 1 }),
  L('bright', '#e9dcb8 #f5ecd2 #fffaea', '#d0c8b8 #e2dccd #f4f0e6', '#138ccc #34b0e6 #f6feff', { det: 1, rs: 3, sea: 1, ponds: 1, sun: [1.02, 1.01, .98] }),
  L('market', '#ad8f76 #c2a68a #d6bca0', '#8f2436 #a93444 #e6b64e', '#3a86a4 #56a8c0 #f4fffa', { det: 6, rs: 7 }),
  L('dream', '#463786 #5747a0 #6d5dbe', '#a992e0 #bfaaee #dccdff', '#15103a #261d5c #ffe2ff', { det: 8, rs: 3, lk: 3, sea: 1, ponds: 2, dark: 1, shade: [.6, .5, .92], cloud: 0 }),
  L('godbones', '#b2a282 #c4b595 #d6c9ac', '#816c52 #988265 #af9879', '#4a7a70 #6a9a88 #f0fff0', { det: 3, rs: 6, ponds: 1 }),
  L('hive', '#ce8f22 #e2a834 #f2c456', '#80521c #976626 #b07b35', '#c07006 #ec9a14 #fff2b4', { det: 7, rs: 6, lk: 4, sea: 1, ponds: 1, sun: [1.02, 1, .95] }),
].map(o => [o.id, o]));
// the road as straight pieces, few enough to hand to the painter
function pieces(P, tol = .018) { const n = P.X.length, keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const go = (a, b) => { let m = 0, k = -1; const dx = P.X[b] - P.X[a], dy = P.Y[b] - P.Y[a], l = hyp(dx, dy) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((P.X[i] - P.X[a]) * dy - (P.Y[i] - P.Y[a]) * dx) / l; if (d > m) { m = d; k = i; } } if (m > tol) { keep[k] = 1; go(a, k); go(k, b); } }; go(0, n - 1); const L = []; for (let i = 0; i < n; i++) if (keep[i]) L.push(i); return L; }
const cache = new Map();
export function makeScene(map, sheets) { if (cache.has(map.id)) return cache.get(map.id); const look = LOOKS[map.land], g = new RNG(hash('look' + map.id)), seg = [], segS = []; const seen = new Set();
  for (const p of map.paths) { const K = pieces(p, map.paths.length > 2 ? .03 : .018); for (let j = 1; j < K.length; j++) { const a = K[j - 1], b = K[j], id = [p.X[a], p.Y[a], p.X[b], p.Y[b]].map(v => v.toFixed(1)).join(); if (seen.has(id)) continue; seen.add(id); seg.push([p.X[a], p.Y[a], p.X[b], p.Y[b]]); segS.push(a * .08); } const e = K[0]; const an = p.A[0]; seg.push([p.X[e] - Math.cos(an) * 5, p.Y[e] - Math.sin(an) * 5, p.X[e], p.Y[e]]); segS.push(-5); } if (seg.length > 110) { seg.length = 110; segS.length = 110; }
  const S = sheets?.[map.land], ponds = [], big = [], flat = [], R = i => S['b' + i], nb = S ? Object.keys(S).filter(k => /^b\d/.test(k)).length : 0, ns = S ? Object.keys(S).filter(k => /^s\d/.test(k)).length : 0; let wet = look.ponds || 0, last = -1; const pick = n => { let k = g.i(n); if (k === last) k = (k + 1) % n; last = k; return k; };
  for (const b of map.blocks) { const isBig = b[3] === 'big'; if (isBig ? look.sea || look.ponds : wet > 0 && b[2] > .72 && g.chance(.75)) { ponds.push([b[0], b[1], b[2] * (isBig ? .96 : 1.02), g.r(-1, 1)]); if (!isBig) wet--; if (isBig && S) { const k = pick(nb); big.push({ r: R(k), x: b[0], y: b[1], k: 1 / 96 * .95, a: g.r(0, 6.28), lift: .8 }); } } else if (S) { const k = pick(nb), fit = b[2] / R(k)[6]; big.push({ r: R(k), x: b[0], y: b[1], k: fit / 96 * 1.14, a: g.r(0, 6.28), lift: clamp(b[2], .5, 1.2) }); } }
  // past the edge: whatever grows here, thick, or open water with a rock in it
  if (S) { const out = look.sea ? 9 : 40; for (let t = 0, n = 0; t < 700 && n < out; t++) { const x = g.r(-4.6, map.w + 4.6), y = g.r(-3.6, map.h + 3.6); if (x > .1 && x < map.w - .1 && y > .1 && y < map.h - .1) continue; let bad = false; for (const q of seg) { const dx = q[2] - q[0], dy = q[3] - q[1], u = clamp(((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (hyp(x - q[0] - dx * u, y - q[1] - dy * u) < 1.55) { bad = true; break; } } const r = g.r(.6, 1.25), m = Math.max(-x, x - map.w, -y, y - map.h); if (bad || m < r * .72 || big.some(b => hyp(b.x - x, b.y - y) < (b.w || 1) + r * (look.sea ? 1.6 : .62))) continue; const k = look.sea ? (map.land === 'sky' || map.land === 'dream' ? pick(nb) : pick(Math.min(nb, 3))) : pick(Math.min(nb, 4)); big.push({ r: R(k), x, y, w: r * .8, k: r / R(k)[6] / 96 * 1.14, a: g.r(0, 6.28), lift: r, far: 1 }); n++; }
    for (let t = 0, n = 0; t < 900 && n < 26; t++) { const x = g.r(-2, map.w + 2), y = g.r(-1.5, map.h + 1.5), k = g.i(ns), r = S['s' + k], sz = r[6]; if (map.roadDist(clamp(x, 0, map.w), clamp(y, 0, map.h)) < map.roadW / 2 + sz * .9 + .06) continue; if (map.blocks.some(b => hyp(b[0] - x, b[1] - y) < b[2] + sz)) continue; if (hyp(x - map.end[0], y - map.end[1]) < 2 + sz) continue; if (look.sea && (x < .6 || y < .6 || x > map.w - .6 || y > map.h - .6)) continue; if (flat.some(b => hyp(b.x - x, b.y - y) < 1.1)) continue; flat.push({ r, x, y, k: 1 / 96 * g.r(.8, 1.08), a: g.r(0, 6.28) }); n++; } }
  const sc = { map, look, seg, segS, ponds: ponds.slice(0, 14), big, flat, seed: g.r(1, 60), keep: S ? { r: S.keep, x: map.end[0], y: map.end[1], k: 1 / 96 * .82 } : null }; if (S) cache.set(map.id, sc); return sc; }
