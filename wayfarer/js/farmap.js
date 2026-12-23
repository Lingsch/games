// Wayfarer: the world on one sheet (Build 9.0). Two things. First, New Game asks which world: a seed you can type
// (numbers or words) and how big the planet is. Second, a map of the whole planet: every land coloured by its zone,
// the four ravages' fronts drawn over it, and marks for where you have been, what you finished and what you founded.
// The world wraps, so the map is drawn with the Vale in the middle and the far side of the planet in the corners.
import { G, S, X } from './core.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { ZONES } from './farzones.js';
import { stateOf } from './farrav.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const FS = () => S.world.far || (S.world.far = { lands: {} });
const dayNow = () => Math.floor(S.clock / 1440) + 1;
// ---- seeds ----
// a seed box takes anything: digits are used as they are, words are boiled down to a number, nothing means roll one
export function seedFrom(text) { const t = String(text ?? '').trim(); if (!t) return 100000 + ((Math.random() * 899999) | 0); if (/^\d{1,9}$/.test(t)) return +t;
  let h = 2166136261; for (const ch of t.toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return 100000 + ((h >>> 0) % 900000); }
const SIZE_SAY = { small: 'Small: 8 lands round, 64 in all. You could see most of it.', medium: 'Medium: 16 lands round, 256 in all.', large: 'Large: 32 lands round, 1,024 in all.', massive: 'Massive: 64 lands round, 4,096 in all. Nobody has seen most of it, including us.' };
// the extra part of the last New Game card; screens.js keeps `cr.seed` (text) and `cr.wsize`
X.newWorldHtml = cr => { const sz = cr.wsize || 'medium';
  return `<p class="dim" style="margin-top:12px">The world past the four lands</p><div style="display:flex;gap:6px"><input type="text" id="crSeed" maxlength="18" autocomplete="off" placeholder="World seed (empty: surprise me)" value="${esc(cr.seed || '')}"><button data-a="wroll" style="flex:none">Roll</button></div>
<div class="chips" style="margin-top:6px">${Object.keys(F.SIZES).map(k => `<button class="${sz === k ? 'on' : ''}" data-a="wsize" data-id="${k}">${cap(k)}</button>`).join('')}</div><p class="dim" style="margin-top:6px">${SIZE_SAY[sz]} The same seed and size always make the same world, so you can hand a good one to a friend. Words work as well as numbers.</p>`; };
X.newWorldRead = cr => { const e = document.getElementById('crSeed'); if (e) cr.seed = e.value || ''; };
X.newWorldApply = cr => { S.seed = seedFrom(cr.seed); S.worldSize = F.SIZES[cr.wsize] ? cr.wsize : 'medium'; return S.seed; };
X.seedFrom = seedFrom;
// ---- the map ----
const ZCOL = { frost: '#dfeaf2', storm: '#7f95a6', isles: '#5fc0c8', plains: '#b9c86a', sands: '#e6cf8a', canyon: '#d08a52', jungle: '#2f8a45', river: '#6fb58a', fen: '#6f7f58', peaks: '#a9a9b8', fire: '#c4472e', sky: '#bcd9ff', elder: '#3f6a5a', dead: '#77707f', machine: '#a88a4a', under: '#5a4a80', shire: '#9fd060', empire: '#d9c9a8', giant: '#8a6a4a', bright: '#3fa0e0', market: '#e09a3a', dream: '#c890d8', godbones: '#efe6d0', hive: '#f0c020' };
const RCOL = { lich: ['#15151c', '#7ad0c0'], gold: ['#5a3c14', '#e8c040'], green: ['#1f4a1a', '#d070b0'], titan: ['#3c1e10', '#ff8030'] };
const RKEY = { north: 'lich', west: 'gold', south: 'green', east: 'titan' };
const RNAME = { lich: 'The Dead Fleet', gold: 'The Combine', green: 'The Overgrowth', titan: 'The Brood' };
const size = () => S.worldSize || 'medium', nOf = () => F.SIZES[size()] || 16, seed = () => X.seed();
// the map puts the Vale in the middle: column i shows land gx = i - (n/2 - 1)
const off = n => n / 2 - 1;
const landOn = (i, j, n) => F.landAt(seed(), i - off(n), j - off(n), size());
const here = () => G.cell?.far || G.cell?.makers || null;
// which ravage has a land: the one whose front it lies behind, or the one that took the world
const ravOf = L => FS().worldRav || (X.ruinOf?.(L.dir) || RKEY[L.dir]) || 'lich';
export function draw(cv, sel) { const g = cv.getContext('2d'), W = cv.width, n = nOf(), cs = W / n, H = here(), far = FS();
  g.fillStyle = '#16202c'; g.fillRect(0, 0, W, W); const counts = { whole: 0, afraid: 0, battle: 0, ruined: 0, seen: 0, done: 0, guild: 0 };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const L = landOn(i, j, n), x = i * cs, y = j * cs, home = L.gx === 0 && L.gy === 0, st = home ? 'whole' : stateOf(L), ls = far.lands[L.id];
    g.fillStyle = home ? '#f4e9c8' : ZCOL[L.zone] || '#888'; g.fillRect(x, y, cs, cs);
    if (!home) { counts[st]++; const [dk, lt] = RCOL[ravOf(L)];
      if (st === 'ruined') { g.fillStyle = dk; g.globalAlpha = .82; g.fillRect(x, y, cs, cs); g.globalAlpha = 1; g.strokeStyle = lt; g.lineWidth = Math.max(1, cs / 14); g.save(); g.beginPath(); g.rect(x, y, cs, cs); g.clip(); g.beginPath(); for (let k = -cs; k < cs; k += cs / 3) { g.moveTo(x + k, y + cs); g.lineTo(x + k + cs, y); } g.stroke(); g.restore(); }
      else if (st === 'battle') { g.fillStyle = '#c8281e'; g.globalAlpha = .55; g.fillRect(x, y, cs, cs); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, cs / 10); const m = cs * .3; g.beginPath(); g.moveTo(x + m, y + m); g.lineTo(x + cs - m, y + cs - m); g.moveTo(x + cs - m, y + m); g.lineTo(x + m, y + cs - m); g.stroke(); }
      else if (st === 'afraid') { g.fillStyle = lt; g.globalAlpha = .3; g.fillRect(x, y, cs, cs); g.globalAlpha = 1; const w = Math.max(2, cs / 9); g.lineWidth = w; g.strokeStyle = '#1b1b1b'; g.setLineDash([cs / 5, cs / 7]); g.strokeRect(x + w, y + w, cs - 2 * w, cs - 2 * w); g.setLineDash([]); } }
    g.strokeStyle = 'rgba(20,24,30,.35)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, cs - 1, cs - 1);
    if (home) { g.fillStyle = '#b8860b'; g.beginPath(); g.moveTo(x + cs / 2, y + cs * .15); g.lineTo(x + cs * .85, y + cs / 2); g.lineTo(x + cs / 2, y + cs * .85); g.lineTo(x + cs * .15, y + cs / 2); g.closePath(); g.fill(); }
    else if (L.dir === 'far') { g.fillStyle = '#fff'; g.strokeStyle = '#222'; g.lineWidth = 1.5; star(g, x + cs / 2, y + cs / 2, cs * .34); }
    if (ls && !home) { counts.seen++; if (ls.done) counts.done++; if (ls.guild) counts.guild++;
      if (cs >= 10) { const rr = cs * .12; g.beginPath(); g.arc(x + cs * .24, y + cs * .24, rr, 0, 7); g.strokeStyle = '#1b1b1b'; g.lineWidth = Math.max(3, cs / 9); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, cs / 18); g.stroke(); if (ls.done) { g.fillStyle = '#fff'; g.fill(); }
        if (ls.guild) { g.fillStyle = '#1b1b1b'; g.fillRect(x + cs * .7, y + cs * .12, Math.max(1.5, cs * .05), cs * .34); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(x + cs * .75, y + cs * .12); g.lineTo(x + cs * .95, y + cs * .2); g.lineTo(x + cs * .75, y + cs * .28); g.closePath(); g.fill(); } }
      else { g.fillStyle = '#fff'; g.fillRect(x + cs * .3, y + cs * .3, cs * .4, cs * .4); } }
    if (H && H.id === L.id) { g.strokeStyle = '#fff'; g.lineWidth = Math.max(3, cs / 7); g.strokeRect(x + 2, y + 2, cs - 4, cs - 4); g.strokeStyle = '#d02020'; g.lineWidth = Math.max(1.5, cs / 14); g.strokeRect(x + 2, y + 2, cs - 4, cs - 4); }
    if (sel && sel[0] === i && sel[1] === j) { g.strokeStyle = '#111'; g.lineWidth = Math.max(3, cs / 8); g.setLineDash([cs / 4, cs / 6]); g.strokeRect(x + 1, y + 1, cs - 2, cs - 2); g.setLineDash([]); } }
  // you, when you are at home in the four lands
  if (!H) { const c = off(n) * cs + cs / 2; g.strokeStyle = '#d02020'; g.lineWidth = Math.max(2, cs / 12); g.beginPath(); g.arc(c, c, cs * .42, 0, 7); g.stroke(); }
  // compass letters at the edges
  g.font = `800 ${Math.max(18, W / 30)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const mid = off(n) * cs + cs / 2, pad = W / 34;
  for (const [t, x, y] of [['N', mid, pad], ['S', mid, W - pad], ['W', pad, mid], ['E', W - pad, mid]]) { g.lineWidth = 5; g.strokeStyle = 'rgba(10,14,20,.8)'; g.strokeText(t, x, y); g.fillStyle = '#fff'; g.fillText(t, x, y); }
  return counts; }
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }
// what each front is up to, in a sentence
export function frontsSay() { const far = FS(), fr = far.fronts || {}, out = [], n = nOf();
  if (far.worldRav) out.push(`<b>${RNAME[far.worldRav]}</b> has the whole world, at your word. Lands with one of your societies are only afraid. Any envoy will take "Call it home".`);
  for (const dir of ['north', 'east', 'south', 'west']) { const f = fr[dir], k = X.ruinOf?.(dir) || RKEY[dir]; if (!f) continue; const reach = Math.floor((dayNow() - f.day) / (f.pace || 6)) + 1 - (f.held || 0), r = Math.max(0, Math.min(reach, n / 2));
    out.push(`<b style="color:${RCOL[k][1]};-webkit-text-stroke:.4px #222">■</b> <b>${RNAME[k]}</b>, ${dir}: ${r <= 0 ? 'pushed back to where it started' : r >= n / 2 ? 'has gone as far as there is to go' : `fighting ${r} land${r === 1 ? '' : 's'} out`}, and still spreading${f.held ? `. You have set it back ${f.held}` : ''}.`); }
  if (!out.length) out.push('No front is moving. The four lands have held, or nobody has lost one yet. Enjoy the map while it is all one colour scheme.');
  return out; }
const ST_SAY = { whole: 'untouched', afraid: 'afraid: the front is next door', battle: 'the front is here', ruined: 'taken' };
function infoHtml(i, j) { const n = nOf(), L = landOn(i, j, n), far = FS();
  if (L.gx === 0 && L.gy === 0) return `<div class="pick" style="cursor:default"><h3>The Vale and the four lands</h3><p>Home. Halwick, Saltmarrow, the Red Mesa, the Sunken Throne and the Hydra Shore are all in this one square, which says something about the size of everything else.</p></div>`;
  const st = stateOf(L), ls = far.lands[L.id], k = ravOf(L), H = here();
  const marks = [ls ? (ls.done ? 'you settled its trouble' : 'you have stood here') : 'you have not been here', ls?.guild ? 'your society is here' : '', H && H.id === L.id ? 'you are here now' : ''].filter(Boolean).join(' · ');
  return `<div class="pick" style="cursor:default"><h3>${esc(cap(L.name))} <span class="dim">· ${esc(L.zoneName)}</span></h3><p>${L.dist} land${L.dist === 1 ? '' : 's'} ${L.dir === 'far' ? 'away, on the far side' : L.dir} · about level ${L.level}${L.spike ? ' · deadly' : ''}${L.need ? ' · needs ' + F.NEED[L.need] : ''} · ${esc(cap(L.folk))}, chief town ${esc(L.town)}</p><p><b>${cap(st === 'whole' ? ST_SAY.whole : ST_SAY[st])}</b>${st !== 'whole' ? ` (${RNAME[k]})` : ''} · ${marks}</p>${st !== 'whole' && F.FRONT[L.dir] ? `<p class="dim">${esc(F.frontLine(L.dir, st, L.gx + L.gy))}</p>` : ''}</div><div class="rows" style="margin-top:6px"><div class="row" data-a="story" data-id="${L.gx},${L.gy}"><span class="n">Read its story<small>The ruler, the trouble, the people, and a way to go there for trying things out.</small></span></div></div>`; }
let sel = null;
X.farMap = at => { close(); const n = nOf(); sel = !at ? null : [((at[0] + off(n)) % n + n) % n, ((at[1] + off(n)) % n + n) % n];
  const legend = ZONES.map(z => `<span style="display:inline-block;white-space:nowrap;margin:0 8px 2px 0"><i style="display:inline-block;width:11px;height:11px;border:1px solid #222;border-radius:3px;background:${ZCOL[z.id] || '#888'};vertical-align:-1px"></i> ${esc(cap(z.name.replace(/^the /, '')))}</span>`).join('');
  const k = card({ title: 'The World', sub: `Seed ${seed()} · ${n} lands round`, cls: 'wide', body: `<canvas id="farmapc" width="800" height="800" style="width:min(100%,max(280px,calc(100vh - 230px)));margin:0 auto;display:block;border-radius:14px;border:2px solid var(--ink);touch-action:pan-y;cursor:pointer"></canvas><div id="fmInfo" style="margin-top:8px"></div><div id="fmFronts" style="margin-top:8px"></div><p class="dim" style="margin-top:8px">The gold diamond is home. Go off one edge and you come back on the other: the star in the corner is the far side of the planet, as far from home as you can get. Striped: taken by a ravage. Red with a cross: the front is there now. Dashed edge: afraid, the front is next door. A ring: you have been there; filled: you settled it; a flag: your society. Tap a land.</p><p style="font-size:12px;line-height:1.7;margin-top:6px">${legend}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="list"><span class="n">The Far Lands, as a list</span></div></div>` });
  const cv = k.querySelector('#farmapc'), info = k.querySelector('#fmInfo'), fr = k.querySelector('#fmFronts');
  const paint = () => { const c = draw(cv, sel); info.innerHTML = sel ? infoHtml(sel[0], sel[1]) : `<p class="dim">${c.seen} of ${n * n - 1} lands walked, ${c.done} settled, ${c.guild} with a society of yours. ${c.ruined} taken, ${c.battle} fighting, ${c.afraid} afraid.</p>`; fr.innerHTML = frontsSay().map(t => `<p style="margin:3px 0">${t}</p>`).join(''); return c; };
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * n), j = Math.floor((e.clientY - r.top) / r.height * n); if (i < 0 || j < 0 || i >= n || j >= n) return; sel = sel && sel[0] === i && sel[1] === j ? null : [i, j]; X.sfx?.('ui'); paint(); });
  bind(k, { story: d => X.farPeek?.(d.id.split(',').map(Number)), list: () => X.farPeek?.() }); open(k, { name: 'farmap' }); return paint(); };
X.farMapTest = { draw, frontsSay, seedFrom, infoHtml, off, landOn, pick: (i, j) => { sel = [i, j]; }, ZCOL };
