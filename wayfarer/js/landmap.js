// Wayfarer: the map of the place where you are (Build 17.2). In a far land the Map page used to show the Vale, with your arrow standing in a
// field in Halwick. Now it shows what is round you:
//   in a town    its streets, walls, water and houses, with the inn, the temple, the shops and the hall by name. Tap it for the whole land.
//   in the land  the country, the trails, the wild places and deep places that you have found or been told of, and what lies past each edge.
//   underground  the floor as far as you have walked it: ways on, stairs, gates that are shut, chests that you have seen and not opened.
// What has been walked is kept with the journey (S.world.floors: the last forty floors).
import { G, S, X, on, clamp, esc, dayOf } from './core.js';
import * as THREE from './three.js';
import { townOf, ROLE, SEAT } from './cityfolk.js';
import { cityOf } from './cityplan.js';
import { icon } from './ui.js';
import { sheet, frame, tick } from './mappaint.js';

const { sin, cos, min, max, hypot, floor, round, abs, PI } = Math, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, INK = '#22343c', PAPER = 'rgba(255,250,235,.92)';
const landHere = () => G.cell?.far && G.cell.plan ? G.cell.far : G.cell?.city?.land || null;
let wide = null, wideAt = null;      // null: near the town you see the town, further off the whole land

// ---------- the ground of a land, painted once for the town and once for the whole land (mappaint.js) ----------
const paint = new WeakMap(), _c = new THREE.Color();
function groundOf(c, R) { let q = paint.get(c); if (!q) paint.set(c, q = {}); const key = round(R); if (q[key]) return q[key]; const P = c.plan, wet = P.water && !P.ice ? P.water.d : null, pc = _c.set(P.color).clone();
  return q[key] = sheet({ n: 640, x0: -R, z0: -R, s: 2 * R, hgt: c.hgt, wet: wet || (() => 9), sown: c.sown, town: (x, z) => hypot(x, z) < P.radius + 14 && P.edge(x, z) > -3,
    col: (x, z, o) => { c.gcol?.(x, z, _c); o[0] = _c.r; o[1] = _c.g; o[2] = _c.b; if (hypot(x, z) < P.radius + 14 && P.edge(x, z) > -2) { o[0] += (pc.r * .5 + .36 - o[0]) * .5; o[1] += (pc.g * .5 + .32 - o[1]) * .5; o[2] += (pc.b * .5 + .26 - o[2]) * .5; } return o; } }); }
const HUE = { seat: '#a8322c', temple: '#f0ead8', inn: '#e08a2c', guard: '#5a6a7a', bank: '#d8b040', school: '#6a8ab8', baths: '#5ab4bc', stable: '#8a6a3c', store: '#9a8a70', villa: '#b0606a', guild: '#6a4a8a' }, TRADE = { goods: 'Goods', smith: 'Smith', food: 'Baker', food2: 'Larder', armour: 'Armoury', tailor: 'Clothes', alchemy: 'Apothecary', books: 'Books, maps', jewels: 'Jewels', magic: 'Spells' }, PLAIN = { temple: 'Temple', guard: 'Guardhouse', bank: 'Counting House', school: 'Learning', baths: 'Baths', stable: 'Stables' };
const text = (g, t, x, y, px, W, col = INK, edge = PAPER) => { g.font = `800 ${px}px ui-rounded,system-ui,sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; const w = g.measureText(t).width / 2 + 5, tx = clamp(x, w, W - w), ty = clamp(y, px + 3, W - 5); g.lineWidth = px * .3; g.strokeStyle = edge; g.strokeText(t, tx, ty); g.fillStyle = col; g.fillText(t, tx, ty); return [tx - w, ty - px, tx + w, ty + 3]; };
const saw = L => { const F = S.world.far?.lands?.[`far_${L.gx}_${L.gy}`]; return F || {}; };

function drawLand(cv, L) { const W = cv.width, g = cv.getContext('2d'), inside = G.cell.city, c = G.cell.far ? G.cell : G.cells[`far_${L.gx}_${L.gy}`] || null, P = c?.plan || cityOf(L), p = G.player, me = inside ? P.lots[inside.i] : p, T = townOf(L), half = c?.half || P.radius + 60;
  if (wideAt !== L.gx + ',' + L.gy) { wide = null; wideAt = L.gx + ',' + L.gy; } const town = wide === null ? hypot(me.x, me.z) < P.radius + 8 : !wide, R = town ? min(half, P.radius + 9) : half, k = W / (2 * R), X1 = x => (x + R) * k, Z1 = z => (z + R) * k;
  g.save(); g.imageSmoothingEnabled = true; g.fillStyle = '#8a9a6a'; g.fillRect(0, 0, W, W); if (c) g.drawImage(groundOf(c, R), 0, 0, W, W);
  g.lineCap = g.lineJoin = 'round'; const line = (A, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); A.forEach((q, i) => i ? g.lineTo(X1(q[0]), Z1(q[1])) : g.moveTo(X1(q[0]), Z1(q[1]))); g.stroke(); };
  for (const q of c?.ways || []) { line(q.p, max(3, 2.6 * k), 'rgba(92,70,44,.55)'); line(q.p, max(1.6, 1.5 * k), 'rgba(214,190,146,.85)'); }
  for (const [ex, col] of [[1.1, 'rgba(70,56,40,.75)'], [0, '#e2d2ae']]) for (const q of P.roads) line(q.p, (q.w + ex) * k, col);
  const quad = (b, hw, hd, col, edge, lw = 1.4) => { g.save(); g.translate(X1(b.x), Z1(b.z)); g.rotate(-b.yaw || 0); g.fillStyle = col; g.strokeStyle = edge; g.lineWidth = lw; g.beginPath(); g.rect(-hw * k, -hd * k, 2 * hw * k, 2 * hd * k); g.fill(); g.stroke(); g.restore(); };
  g.fillStyle = '#e2d2ae'; g.strokeStyle = 'rgba(70,56,40,.75)'; g.lineWidth = 1.2; g.beginPath(); g.arc(X1(0), Z1(0), P.P0 * k, 0, 7); g.fill(); g.stroke(); for (const d of P.decks) if (d.hl || d.hd) quad(d, d.hw || 2, d.hl || d.hd, '#b89a6c', 'rgba(70,56,40,.75)');
  for (const b of P.lots) { const col = HUE[b.role] || (TRADE[b.role] ? '#e6b84a' : b.kind === 'hovel' ? '#a08a72' : '#c09a72'); quad(b, b.hw, b.hd, col, INK, town ? 1.6 : .8); } if (P.guild) quad(P.guild, P.guild.hw, P.guild.hd, HUE.guild, INK, town ? 1.6 : .8);
  for (const w of [P.wall, P.inner?.wall]) if (w) { for (const s of w.segs) { const a = cos(s.yaw) * s.len / 2, b = -sin(s.yaw) * s.len / 2; line([[s.x - a, s.z - b], [s.x + a, s.z + b]], max(2.5, 1.8 * k), '#4a4a50'); } g.fillStyle = '#4a4a50'; for (const t of w.towers) { g.beginPath(); g.arc(X1(t[0]), Z1(t[1]), max(2.6, 1.9 * k), 0, 7); g.fill(); } }
  frame(g, W);
  // what it is all called
  const t = X.tracked?.(), follow = t && t.x != null && !inside ? t.id : null;
  const taken = [], put = (t, x, y, px, col, edge) => { g.font = `800 ${px}px ui-rounded,system-ui,sans-serif`; const w = g.measureText(t).width / 2 + 4; for (const dy of [0, px + 3, -px - 3, 2 * px + 6]) { const bx = [clamp(x, w, W - w) - w, y + dy - px, clamp(x, w, W - w) + w, y + dy + 3]; if (bx[1] < 0 || bx[3] > W || taken.some(q => q[0] < bx[2] && bx[0] < q[2] && q[1] < bx[3] && bx[1] < q[3])) continue; taken.push(bx); text(g, t, x, y + dy, px, W, col, edge); return true; } return false; };
  const px = max(13, W / 54); if (town) { const names = []; P.lots.forEach((b, i) => { const n = b.role === 'seat' ? SEAT[L.zone] || 'Hall' : b.role === 'inn' ? T.house[i].name : PLAIN[b.role] || TRADE[b.role]; if (n) names.push([{ seat: 0, temple: 1, inn: 2, bank: 3, guard: 4 }[b.role] ?? 5, n, b]); }); if (P.guild) names.push([4, 'Guild', P.guild]); names.sort((a, b) => a[0] - b[0]); for (const [, n, b] of names) put(n, X1(b.x), Z1(b.z) + px * .35, px); }
  else { put(L.town, X1(0), Z1(0) + px * .4, px * 1.25); const F = saw(L), dot = (x, z, on1) => { g.fillStyle = INK; g.strokeStyle = PAPER; g.lineWidth = 2; g.beginPath(); g.arc(X1(x), Z1(z), 5.4, 0, 7); if (on1) g.fill(); g.stroke(); if (!on1) { g.strokeStyle = INK; g.stroke(); } };
    (c?.far?.spots || []).forEach((s, i) => { const seen = (F.saw || 0) >> i & 1, told = (F.told || 0) >> i & 1; if (!seen && !told && i < 5) return; const n = i < 5 ? s.name : L.dungeon?.name; dot(s.x, s.z, seen); put(cap(n || '') + (seen ? '' : '?'), X1(s.x), Z1(s.z) - 10, px); });
    if (c?.far && X.fellowSees?.(c.id)) for (const e of G.ents) if (!e.dead && !e.gone && e.hostilePC && e !== G.player && abs(e.x) < half && abs(e.z) < half) { g.fillStyle = '#b8241c'; g.strokeStyle = PAPER; g.lineWidth = 1.6; g.beginPath(); g.arc(X1(e.x), Z1(e.z), 4.4, 0, 7); g.fill(); g.stroke(); }      // the rangers' eyes (fellow.js)
    for (const o of c?.holes || []) { const h = S.world.holes?.[o.q.key]; if (!h || !(h.seen || h.st >= 10)) continue; g.fillStyle = h.st >= 30 ? '#6a7a6a' : INK; g.strokeStyle = PAPER; g.lineWidth = 2; g.beginPath(); const x = X1(o.x), y = Z1(o.z); g.moveTo(x - 7, y + 5); g.lineTo(x - 7, y - 2); g.arc(x, y - 2, 7, PI, 0); g.lineTo(x + 7, y + 5); g.closePath(); g.fill(); g.stroke(); if (follow !== 'hole_' + o.q.key) put(cap(o.q.name) + (h.seen ? '' : '?'), x, y - 13, px); }
    for (const [dx, dy, x, y, a] of [[0, -1, W / 2, px + 6, 'north'], [0, 1, W / 2, W - 8, 'south'], [1, 0, W - 8, W / 2, 'east'], [-1, 0, 8, W / 2, 'west']]) { const N = X.farLand?.(L.gx + dx, L.gy + dy), home = N && !N.gx && !N.gy, known = N && (home || S.world.far?.lands?.[N.id]); put(`${a}: ${home ? 'home' : known ? cap(N.name) : 'not seen yet'}`, x, y, px * .9, '#fff', 'rgba(20,30,38,.85)'); } }
  // the task you follow, and you
  if (t && t.x != null && abs(t.x) < half + 4 && abs(t.z) < half + 4 && !inside) { const x = clamp(X1(t.x), 16, W - 16), y = clamp(Z1(t.z), 40, W - 6); pin(g, x, y); text(g, t.name, x, y > 70 ? y - 36 : y + 18, px, W, '#ffd45a', 'rgba(20,30,38,.9)'); }
  arrow(g, X1(me.x), Z1(me.z), inside ? 0 : p.yaw); g.restore(); }
// the far side of the world: a page of a ledger, ruled in blue with one red margin
function drawMakers(cv, c) { const T = X.farMakersTest, W = cv.width, g = cv.getContext('2d'), h = c.half, k = W / (2 * h), X1 = v => (v + h) * k, m = T.MS(), p = G.player, px = max(13, W / 54); g.save(); g.fillStyle = '#e9e2cb'; g.fillRect(0, 0, W, W); g.lineCap = 'butt';
  for (let v = -h; v <= h; v += 16) { g.strokeStyle = 'rgba(70,96,140,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X1(v), 0); g.lineTo(X1(v), W); g.moveTo(0, X1(v)); g.lineTo(W, X1(v)); g.stroke(); } g.strokeStyle = 'rgba(176,52,40,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X1(-102), 0); g.lineTo(X1(-102), W); g.stroke();
  const disc = (x, z, r, col, edge = INK) => { g.fillStyle = col; g.strokeStyle = edge; g.lineWidth = 2; g.beginPath(); g.arc(X1(x), X1(z), r, 0, 7); g.fill(); g.stroke(); }; disc(0, 0, 16.5 * k, 'rgba(90,110,130,.22)'); disc(0, 0, 6.8 * k, '#7a8a92'); for (let i = 0; i < 6; i++) { const a = (i * 5 + 1.5) / 30 * PI * 2 + .1; g.save(); g.translate(X1(sin(a) * 16), X1(cos(a) * 16)); g.rotate(-a); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); for (let q = -1.5; q <= 1.5; q++) { g.moveTo(q * 4.5, -6); g.lineTo(q * 4.5, 6); } g.moveTo(-10, 4); g.lineTo(10, -4); g.stroke(); g.restore(); }
  T.HALLS.forEach((o, i) => { g.save(); g.translate(X1(o.x), X1(o.z)); g.rotate(-o.a); g.fillStyle = ['#337a80', '#984639', '#514475'][i]; g.strokeStyle = INK; g.lineWidth = 2; g.fillRect(-8 * k, -6 * k, 16 * k, 12 * k); g.strokeRect(-8 * k, -6 * k, 16 * k, 12 * k); g.restore(); text(g, cap(o.name.replace(/^the /, '')) + (m.halls[i] ? ' (shut)' : ''), X1(o.x), X1(o.z) - 9 * k, px, W); });
  T.STONES.forEach((_, i) => { const a = i / 10 * PI * 2 + .31; disc(sin(a) * 40, cos(a) * 40, 4.6, m.read?.[i] ? '#5a6470' : '#f4f0e2'); }); g.fillStyle = '#7a5a3a'; g.fillRect(X1(-2.2), X1(20.2), 4.4 * k, 1.6 * k); text(g, 'The First Machine', X1(0), X1(-19), px * 1.15, W); text(g, 'The Clerk', X1(2), X1(27), px, W); text(g, 'Waystone', X1(-13), X1(20), px, W); disc(-9, 21, 4.6, '#c8b070');
  const t = X.tracked?.(); if (t && t.x != null) { const x = clamp(X1(t.x), 16, W - 16), y = clamp(X1(t.z), 40, W - 6); pin(g, x, y); text(g, t.name, x, y > 70 ? y - 36 : y + 18, px, W, '#ffd45a', 'rgba(20,30,38,.9)'); } arrow(g, X1(p.x), X1(p.z), p.yaw); g.restore(); }
const pin = (g, x, y) => { g.save(); g.translate(x, y); g.fillStyle = '#ffd45a'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-13, -15, -11, -30, 0, -30); g.bezierCurveTo(11, -30, 13, -15, 0, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, -20, 3.6, 0, 7); g.fill(); g.restore(); };
function arrow(g, x, y, yaw) { g.save(); g.translate(x, y); g.rotate(-yaw + PI); g.fillStyle = '#c9443a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(7.5, 8.5); g.lineTo(0, 3.5); g.lineTo(-7.5, 8.5); g.closePath(); g.fill(); g.stroke(); g.restore(); }

// ---------- underground ----------
const floors = () => S.world.floors || (S.world.floors = {}), KEEP = 40;
const pack = (b) => { let s = ''; for (let i = 0; i < b.length; i += 6) { let v = 0; for (let k = 0; k < 6; k++) if (b[i + k]) v |= 1 << k; s += String.fromCharCode(48 + v); } return s.replace(/0+$/, ''); }, unpack = (s, n) => { const b = new Uint8Array(n); for (let i = 0; i < (s || '').length; i++) { const v = s.charCodeAt(i) - 48; for (let k = 0; k < 6; k++) if (v >> k & 1) b[i * 6 + k] = 1; } return b; };
let deep = null;      // { c, b: which squares have been seen, i, j: the square you were on }
const cellOf = (q, x, z) => [round((x - 2) / 4 + q.cols / 2), round((z - 2) / 4 + q.rows / 2)];
const shut = (c, q, i, j) => { const ch = q.at(i, j); if (ch !== 'G' && ch !== 'D') return false; const x = q.px(i), z = q.pz(j); return !!c.dv?.gates.some(g => abs(g.x - x) < 1 && abs(g.z - z) < 1 && !g.open && !g.col?.off); };
function look() { const c = G.cell, q = c?.grid, p = G.player; if (!q || !p) return; if (!deep || deep.c !== c) deep = { c, b: unpack(floors()[c.id]?.s, q.rows * q.cols), i: -9, j: -9 }; const [i, j] = cellOf(q, p.x, p.z); if (i === deep.i && j === deep.j && deep.rev === c.dv?.revision) return; deep.rev = c.dv?.revision; deep.i = i; deep.j = j;
  // as far as you could see from here: four squares, round corners, but not through a gate that is shut
  const Q = [[i, j, 0]], was = new Set([j * 512 + i]); let fresh = 0; while (Q.length) { const [a, b, d] = Q.shift(); if (a < 0 || b < 0 || a >= q.cols || b >= q.rows || q.at(a, b) === '#') continue; const n = b * q.cols + a; if (!deep.b[n]) { deep.b[n] = 1; fresh = 1; } if (d >= 4 || shut(c, q, a, b)) continue; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (b + v) * 512 + a + u; if (!was.has(k)) { was.add(k); Q.push([a + u, b + v, d + 1]); } } }
  if (fresh) { const F = floors(); F[c.id] = { s: pack(deep.b), d: dayOf(), t: (S.stats.floorsAt = (S.stats.floorsAt || 0) + 1) }; const ks = Object.keys(F); if (ks.length > KEEP) { ks.sort((a, b) => F[a].t - F[b].t); for (const k of ks.slice(0, ks.length - KEEP)) delete F[k]; } } }
function drawDeep(cv, c) { const W = cv.width, g = cv.getContext('2d'), q = c.grid, p = G.player; look(); const B = deep?.c === c ? deep.b : unpack('', q.rows * q.cols), seen = (i, j) => i >= 0 && j >= 0 && i < q.cols && j < q.rows && B[j * q.cols + i]; let i0 = 99, j0 = 99, i1 = -1, j1 = -1; for (let j = 0; j < q.rows; j++) for (let i = 0; i < q.cols; i++) if (seen(i, j)) { i0 = min(i0, i); i1 = max(i1, i); j0 = min(j0, j); j1 = max(j1, j); }
  const n = max(13, i1 - i0 + 3, j1 - j0 + 3), ox = (i0 + i1 + 1) / 2 - n / 2, oy = (j0 + j1 + 1) / 2 - n / 2, k = W / n, tint = c.amb?.fog || '#0d1016'; g.save(); g.fillStyle = '#1c222a'; g.fillRect(0, 0, W, W);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!seen(i, j)) continue; const x = (i - ox) * k, y = (j - oy) * k, ch = q.at(i, j); g.fillStyle = ch === 'w' ? '#3a8a98' : ch === 'o' ? '#a08a6a' : (i + j) % 2 ? '#cfc2a4' : '#c8ba9a'; g.fillRect(x - .5, y - .5, k + 1, k + 1); }
  g.strokeStyle = '#5a4a38'; g.lineCap = 'round'; g.lineWidth = max(2.5, k * .11); g.beginPath(); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!seen(i, j)) continue; const x = (i - ox) * k, y = (j - oy) * k; if (q.at(i, j - 1) === '#') { g.moveTo(x, y); g.lineTo(x + k, y); } if (q.at(i, j + 1) === '#') { g.moveTo(x, y + k); g.lineTo(x + k, y + k); } if (q.at(i - 1, j) === '#') { g.moveTo(x, y); g.lineTo(x, y + k); } if (q.at(i + 1, j) === '#') { g.moveTo(x + k, y); g.lineTo(x + k, y + k); } } g.stroke();
  const px = max(13, W / 54), at = (x, z) => { const u = ((x - 2) / 4 + q.cols / 2 + .5 - ox) * k, v = ((z - 2) / 4 + q.rows / 2 + .5 - oy) * k; return [u, v]; }, vis = (x, z) => seen(...cellOf(q, x, z)), dot = (x, y, r, col, edge = '#2a2018') => { g.fillStyle = col; g.strokeStyle = edge; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); };
  for (const o of c.dv?.gates || []) { if (!vis(o.x, o.z)) continue; const [x, y] = at(o.x, o.z), a = o.hz ? [0, k / 2] : [k / 2, 0], open = o.open || o.col?.off; g.strokeStyle = open ? '#3c844a' : o.optional ? '#966217' : '#b03a2c'; g.lineWidth = max(4, k * .2); g.beginPath(); g.moveTo(x - a[0], y - a[1]); g.lineTo(x + a[0], y + a[1]); g.stroke(); }
  for (const o of c.objs) {
    if (o.gone || o.secret && !c.dv?.seam?.open) continue;
    if (!vis(o.x, o.z) && (o.kind !== 'door' || !vis(o.x, o.z - 2) && !vis(o.x, o.z + 2))) continue;
    const [x, y] = at(o.x, o.z), size = max(4, k * .15);
    if (o.kind === 'door') text(g, /^Out/.test(o.name) ? 'Out' : /^Up/.test(o.name) ? 'Up' : /down/i.test(o.name) || o.delve ? 'Down' : o.name || 'Door', x, y + px * .3, px, W, '#fff', '#2a6a8a');
    else if (o.kind === 'container' && !S.world.cont?.[o.cid] && (o.secret || /chest|hoard|left/i.test(o.name || ''))) {
      g.fillStyle = '#e8b83a'; g.strokeStyle = '#4a3010'; g.lineWidth = 2; const s = max(5, k * .22);
      g.fillRect(x - s, y - s * .7, s * 2, s * 1.4); g.strokeRect(x - s, y - s * .7, s * 2, s * 1.4);
    } else if (o.tally) { dot(x, y, size * 1.4, '#1a756e'); dot(x, y, size * .65, '#91ffe5', '#1a756e'); }
    else if (o.latch) dot(x, y, size, '#d2a452');
    else if (/Written|Something Written/.test(o.name || '')) dot(x, y, size, '#f6f0dc');
    else if (/Lever/.test(o.name || '')) dot(x, y, size, '#d86a3a');
    else if (/Key/.test(o.name || '')) dot(x, y, size, '#f0d060');
    else if (o.name === 'A Cold Brazier') dot(x, y, size, c.dv?.braz.some(b => b.x === o.x && b.z === o.z && b.fl.visible) ? '#ff9a3a' : '#637792');
    else if (/Fire/.test(o.name || '')) dot(x, y, size, '#ff9a3a');
  }
  const [mx, my] = at(p.x, p.z); arrow(g, mx, my, p.yaw); text(g, c.name || '', W / 2, px + 8, px * 1.1, W, '#fff', 'rgba(10,14,18,.9)'); g.restore(); }

// ---------- how the Map page asks for it ----------
X.placeMap = cv => { const c = G.cell, L = landHere(); if (c?.makers && X.farMakersTest) { drawMakers(cv, c); return true; } if (c?.grid && c.dungeon) { drawDeep(cv, c); return true; } if (!L) return false; drawLand(cv, L); if (!cv.dataset.tap) { cv.dataset.tap = 1; cv.style.cursor = 'pointer'; cv.addEventListener('click', () => { const me = c.city ? 0 : hypot(G.player.x, G.player.z), P = c.plan || cityOf(L); wide = wide === null ? me < P.radius + 8 : !wide; drawLand(cv, L); X.sfx?.('ui'); }); } return true; };
X.placeMapNote = () => { const c = G.cell, L = landHere(); if (c?.makers) return 'The Tally Ground, on the far side of the world. A white dot is a stone of the inventory that you have not read. The gold pin is the task you follow.'; if (c?.dv?.discovery) {
    const d = c.dv.discovery, state = S.world.dv[c.id];
    const clue = state.s.read && !state.s.seam ? '<br><b>' + esc(d.mark) + '</b> · ' + esc(d.clue) : '';
    const found = state.s.seam ? '<br>Passage open to ' + esc(d.cache) + '.' : '';
    const shortcut = c.dv.gates.some(g => g.optional && g.open) ? ' Shortcut open.' : '';
    return 'North is up. Red bars block the way down. Brass bars open from the far side. Green bars are open. Teal marks a clue, gold squares mark chests and white dots mark notes. Orange dots mark levers or fire, yellow dots mark keys and blue dots mark cold braziers.' + clue + found + shortcut;
  }
  if (c?.grid && c.dungeon) return 'This is as much of the floor as you have walked. A red bar is a gate that is shut. Gold is a chest you have not opened, white is something written, orange a lever, yellow a key.'; if (!L) return null; const held = c.far ? X.cityHeld?.(c) : ''; return `${esc(L.town)}, in ${esc(L.name)}. Tap the map to change between the town and the whole land. ${held ? `The town is held by ${{ lich: 'the Dead Fleet', gold: 'the Combine', green: 'the Overgrowth', titan: 'the Brood' }[held] || 'a ruin'}. ` : ''}Country places appear when you have found them; one with a question mark is only hearsay. The gold pin is the task you follow.`; };
// what of the country has been found
let t0 = 0; { const q0 = X.questTick; X.questTick = dt => { q0?.(dt); tick(dt); if ((t0 -= dt) > 0) return; t0 = .45; const c = G.cell, p = G.player; if (!c || !p || p.dead) return; if (c.grid && c.dungeon) return look(); if (!c.far?.spots || !c.plan) return; const F = S.world.far?.lands?.[c.id]; if (!F) return; c.far.spots.forEach((s, i) => { if (!((F.saw || 0) >> i & 1) && hypot(s.x - p.x, s.z - p.z) < 24) { F.saw = (F.saw || 0) | 1 << i; const n = i < 5 ? s.name : c.far.dungeon?.name; if (n) X.toast?.(cap(n), 'place', 'cell'); } }); }; }
on('enter', () => { if (G.cell?.grid && G.cell.dungeon) look(); });
X.mapTest = { drawLand, drawDeep, look, pack, unpack, floors, seen: () => deep };
