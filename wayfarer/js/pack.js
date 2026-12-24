// Wayfarer: the pack (Build 6.9). Icon tiles or a list; categories with pictographs; sort; search; a figure showing
// every slot you can wear something in (tap a slot to see what fits it); every item compared with what you wear now;
// favourites; and it remembers where you were. The HUD bars fade away when they are full and nothing is hunting you.
import { G, S, X } from './core.js';
import * as R from './rules.js';
import { ITEMS, EFFECTS } from './data.js';
import { icon, itemIcon } from './ui.js';
import { hasPic } from './pics.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = document.createElement('style'); css.textContent = `
.pk-top{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.pk-top .dim{margin:0;font-size:13px}
.pk-cats{display:flex;gap:4px;overflow-x:auto;touch-action:pan-x;margin-bottom:8px;padding-bottom:2px}
.pk-cats button{flex:none;min-height:40px;min-width:44px;padding:0 9px;box-shadow:none;display:flex;gap:5px;align-items:center;font-size:12.5px;white-space:nowrap;background:#fffaf0}
.pk-cats button.on{background:var(--ink);color:#fff;border-color:var(--ink)}.pk-cats button .ic{width:18px;height:18px}
.pk-cats button b{font-size:10px;opacity:.7;font-weight:700;margin-left:2px}.pk-cats{scrollbar-width:none;padding-right:8px}@media(max-width:560px){.pk-cats button span{display:none}.pk-cats button.on span{display:inline}}
.pk-bar{display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap}.pk-bar button{min-height:30px;padding:0 9px;font-size:12px;box-shadow:none}.pk-bar button.on{background:var(--ink);color:#fff}
.pk-bar input{flex:1;min-width:90px;min-height:30px;font-size:13px;padding:2px 8px;border-radius:10px;border:2px solid var(--line);background:#fffaf0}
.pk-wrap{display:grid;grid-template-columns:132px 1fr;gap:10px;align-items:start}@media(max-width:560px){.pk-wrap{grid-template-columns:1fr}.pk-doll{grid-template-columns:repeat(6,1fr)!important}}
.pk-doll{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}
.pk-slot{aspect-ratio:1;border:2px dashed var(--line);border-radius:10px;display:grid;place-items:center;cursor:pointer;position:relative;background:#fffaf0;color:var(--dim);min-height:38px}
.pk-slot.full{border-style:solid;border-color:var(--ink);color:var(--ink);background:#fff}.pk-slot.on{box-shadow:0 0 0 3px var(--acc)}.pk-slot .ic{width:22px;height:22px}
.pk-slot small{position:absolute;bottom:1px;left:0;right:0;text-align:center;font-size:8px;font-weight:700;color:var(--dim);line-height:1}
.pk-slot.none{border:none;background:none;cursor:default}
.pk-slot.full:has(.itp) small{display:none}
.pk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px}
.pk-tile{aspect-ratio:1;border:2px solid var(--line);border-radius:12px;background:#fffaf0;position:relative;display:grid;place-items:center;cursor:pointer}
.pk-tile .ic{width:30px;height:30px}.pk-tile.sel{border-color:var(--ink);background:#fff;box-shadow:0 3px 0 rgba(34,52,60,.25)}
.pk-tile.eq{border-color:var(--acc)}.pk-tile.eq::after{content:'';position:absolute;top:3px;left:3px;width:9px;height:9px;border-radius:50%;background:var(--acc)}
.pk-tile .n{position:absolute;right:4px;bottom:2px;font-size:11px;font-weight:800}.pk-tile .f{position:absolute;right:3px;top:1px;color:#d9a020;font-size:12px}
.pk-tile .nw{position:absolute;left:3px;bottom:3px;width:7px;height:7px;border-radius:50%;background:var(--red)}
.pk-tile .cd{position:absolute;left:5px;right:5px;bottom:1px;height:3px;border-radius:2px;background:var(--line);overflow:hidden}.pk-tile .cd i{display:block;height:100%;background:var(--acc)}.pk-tile .cd.low i{background:var(--red)}
.pk-tile.st{background:#fff0ec}
.pk-nm{position:absolute;left:0;right:0;top:100%;font-size:9px;text-align:center;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none}
.pk-cmp{display:flex;gap:10px;flex-wrap:wrap;font-size:13px;font-weight:700;margin:4px 0 0}.pk-cmp .up{color:#2a8a3a}.pk-cmp .dn{color:var(--red)}
#bars{transition:opacity .6s}#bars.calm{opacity:0}body.hudmin #clock,body.hudmin #hot,body.hudmin #compass{opacity:0;pointer-events:none}`;
document.head.appendChild(css);
// extra pictographs, drawn here
const XI = { ring: 'M12 8a6 6 0 1 0 .01 0M9 6l3-4 3 4z', amulet: 'M5 3c0 8 3 10 7 12c4-2 7-4 7-12M12 15l-3 4 3 3 3-3z', key: 'M8 8a4 4 0 1 0 .01 0M11 11l9 9M17 17l3-3M14 14l2-2', gem: 'M6 4h12l4 6-10 11L2 10zM2 10h20M9 4l3 6 3-6', ore: 'M4 18l3-9 6-4 7 6-2 8zM9 12l3 2M13 9l2 4', tool: 'M5 19l9-9M14 4a5 5 0 0 0 6 6l-3 1-4-4z', dagger: 'M5 19l3-3M6 15l3 3M8 16l11-12-2 7z', staff: 'M6 20L17 6M15 3a3 3 0 1 0 3 3', coin: 'M12 4a8 8 0 1 0 .01 0M12 8v8M9.5 10h4M10 14h4', star2: 'M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.4 9z' };
const svg = (n, st = '') => XI[n] ? `<svg class="ic" viewBox="0 0 24 24" style="${st}"><path d="${XI[n]}"/></svg>` : icon(n, st);
const hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
function picOf(id) { if (hasPic(id)) return '@' + id; const d = ITEMS[id]; if (d.wear) return d.wear === 'ring' ? 'ring' : 'amulet'; if (d.type === 'weapon' && d.wtype === 'dagger') return 'dagger'; if (d.type === 'weapon' && d.wtype === 'staff') return 'staff';
  if (d.type === 'misc') { if (/^k_/.test(id)) return 'key'; if (/^gem_|^r_/.test(id)) return 'gem'; if (/^[og]_/.test(id)) return 'ore'; if (id === 'gold' || id === 'bonecoin') return 'coin'; if (d.use) return 'tool'; } return itemIcon(id); }
const tint = d => { const c = d.look?.col; if (c == null) return ''; const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, l = (r + g + b) / 3; return `color:${l > 200 ? hex(((r * .6) << 16) | ((g * .6) << 8) | (b * .6)) : hex(c)}`; };
// what kind of thing it is, for the category bar
export const kindOf = d => d.type === 'weapon' || d.type === 'ammo' ? 'weapon' : d.type === 'armor' || d.type === 'shield' || d.wear ? 'armor' : d.type === 'potion' ? 'potion' : d.type === 'food' ? 'food' : d.type === 'ingr' ? 'ingr' : d.type === 'book' ? 'book' : d.use ? 'tool' : /^(m_|o_|g_|gem_|r_)/.test(d.id || '') ? 'mat' : 'keep';
const CATS = [['all', 'All', 'bag'], ['fav', 'Starred', 'star2'], ['weapon', 'Weapons', 'sword'], ['armor', 'Worn', 'armor'], ['tool', 'Tools', 'tool'], ['potion', 'Draughts', 'potion'], ['food', 'Food', 'food'], ['ingr', 'Herbs', 'leaf'], ['mat', 'Materials', 'ore'], ['book', 'Books', 'book'], ['keep', 'Keepsakes', 'key']];
const SLOTS = [['back', 'Back', 'cloak'], ['head', 'Head', 'helm'], ['amulet', 'Neck', 'amulet'], ['weapon', 'Hand', 'sword'], ['chest', 'Body', 'armor'], ['shield', 'Off hand', 'shield'], ['hands', 'Hands', 'hand'], ['legs', 'Legs', 'armor'], ['ring1', 'Ring', 'ring'], ['ammo', 'Arrows', 'arrow'], ['feet', 'Feet', 'boots'], ['ring2', 'Ring', 'ring']];
const SORTS = [['name', 'Name'], ['pow', 'Best'], ['wt', 'Weight'], ['val', 'Worth'], ['new', 'Newest']];
const fits = (d, slot) => slot === 'weapon' ? d.type === 'weapon' : slot === 'shield' ? d.type === 'shield' || d.use === 'torch' : slot === 'ammo' ? d.type === 'ammo' : slot === 'amulet' ? d.wear === 'amulet' : slot === 'ring1' || slot === 'ring2' ? d.wear === 'ring' : d.type === 'armor' && d.slot === slot;
const powOf = d => d.type === 'weapon' ? d.dmg * (d.spd || 1) : d.type === 'ammo' ? d.dmg : d.ar || (d.fx && !Array.isArray(d.fx) ? Object.values(d.fx).reduce((a, v) => a + v, 0) * .2 : 0);
const st8 = () => S.pack || (S.pack = { sort: 'name', view: 'tiles', q: '', fav: {}, seen: {} });
let slotSel = null;
// what this would change if you put it on
export function compare(id) { const d = ITEMS[id]; if (!d || R.isEquipped(id)) return ''; const out = [], dl = (n, v, u = '') => { if (Math.abs(v) < .05) return; out.push(`<span class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? '▲' : '▼'} ${n} ${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}${u}</span>`); };
  if (d.type === 'weapon') { const c = ITEMS[S.eq.weapon]; if (!c) return '<div class="pk-cmp"><span class="up">▲ Your hand is empty</span></div>'; dl('Harm', d.dmg - c.dmg); dl('Speed', (d.spd - c.spd) * 100, '%'); dl('Reach', (d.reach || 0) - (c.reach || 0)); dl('Weight', -(d.wt - c.wt)); return `<div class="pk-cmp"><span class="dim">Against ${esc(c.name)}:</span>${out.join('') || '<span class="dim">the same</span>'}</div>`; }
  if (d.type === 'armor' || d.type === 'shield') { const sl = d.type === 'shield' ? 'shield' : d.slot, c = ITEMS[S.eq[sl]]; if (!c) return '<div class="pk-cmp"><span class="up">▲ Nothing worn there</span></div>'; dl('Armour', (d.ar || 0) - (c.ar || 0)); dl('Weight', -(d.wt - c.wt)); return `<div class="pk-cmp"><span class="dim">Against ${esc(c.name)}:</span>${out.join('') || '<span class="dim">the same</span>'}</div>`; }
  return ''; }
X.packHtml = (mSel, mCat, itemDetail) => {
  const P = st8(), q = (P.q || '').toLowerCase(), cat = slotSel ? 'all' : mCat;
  let list = S.inv.filter(e => { const d = ITEMS[e.id]; if (!d) return false; if (slotSel && !fits(d, slotSel)) return false; if (cat === 'fav' ? !P.fav[e.id] : cat !== 'all' && kindOf(d) !== cat) return false; return !q || d.name.toLowerCase().includes(q); });
  const ord = S.inv.map(e => e.id), key = { name: (a, b) => ITEMS[a.id].name.localeCompare(ITEMS[b.id].name), pow: (a, b) => powOf(ITEMS[b.id]) - powOf(ITEMS[a.id]), wt: (a, b) => ITEMS[b.id].wt * b.n - ITEMS[a.id].wt * a.n, val: (a, b) => ITEMS[b.id].val - ITEMS[a.id].val, new: (a, b) => ord.indexOf(b.id) - ord.indexOf(a.id) }[P.sort] || (() => 0);
  list = list.sort((a, b) => (R.isEquipped(b.id) ? 1 : 0) - (R.isEquipped(a.id) ? 1 : 0) || key(a, b) || ITEMS[a.id].name.localeCompare(ITEMS[b.id].name));
  const count = k => S.inv.filter(e => ITEMS[e.id] && (k === 'all' || (k === 'fav' ? P.fav[e.id] : kindOf(ITEMS[e.id]) === k))).length;
  const cats = `<div class="pk-cats">${CATS.map(([k, n, ic]) => { const c = count(k); return c || k === 'all' ? `<button class="${!slotSel && mCat === k ? 'on' : ''}" data-a="cat" data-id="${k}" title="${n}">${svg(ic)}<span>${n}</span><b>${c}</b></button>` : ''; }).join('')}</div>`;
  const doll = `<div class="pk-doll">${SLOTS.map(([k, n, ic]) => { if (k === 'none') return ''; const id = k === 'shield' ? S.eq.shield || S.eq.left || S.eq.light : S.eq[k], d = ITEMS[id]; return `<div class="pk-slot ${d ? 'full' : ''} ${slotSel === k ? 'on' : ''}" data-a="pkslot" data-id="${k}" title="${n}${d ? ': ' + esc(d.name) : ''}">${svg(d ? picOf(id) : ic, d ? tint(d) : '')}<small>${n}</small></div>`; }).join('')}</div>`;
  const tile = e => { const d = ITEMS[e.id], cd = X.condOf?.(e.id), eq = R.isEquipped(e.id); const t = `<div class="pk-tile ${mSel === e.id ? 'sel' : ''} ${eq ? 'eq' : ''} ${e.s ? 'st' : ''}" data-a="sel" data-id="${e.id}" title="${esc(d.name)}">${svg(picOf(e.id), tint(d))}${e.n > 1 ? `<span class="n">${e.n}</span>` : ''}${P.fav[e.id] ? '<span class="f">★</span>' : ''}${!P.seen[e.id] ? '<span class="nw"></span>' : ''}${cd != null && cd < .995 ? `<span class="cd ${cd <= .25 ? 'low' : ''}"><i style="width:${Math.round(cd * 100)}%"></i></span>` : ''}</div>`; return t; };
  const line = e => { const d = ITEMS[e.id], eq = R.isEquipped(e.id), pw = d.type === 'weapon' ? `harm ${d.dmg}` : d.ar ? `armour ${d.ar}` : ''; return `<div class="row ${mSel === e.id ? 'sel' : ''}" data-a="sel" data-id="${e.id}">${svg(picOf(e.id), tint(d))}<span class="n">${esc(d.name)}${eq ? '<span class="tag">worn</span>' : ''}${e.s ? '<span class="tag red">stolen</span>' : ''}${S.runed[e.id] ? '<span class="tag gold">runed</span>' : ''}${P.fav[e.id] ? ' ★' : ''}${!P.seen[e.id] ? '<span class="tag red">new</span>' : ''}</span><span class="v">${e.n > 1 ? '×' + e.n + ' · ' : ''}${pw ? pw + ' · ' : ''}${d.wt}w · ${d.val}c</span></div>`; };
  const items = list.length ? (P.view === 'tiles' ? `<div class="pk-grid">${list.map(tile).join('')}</div>` : `<div class="rows">${list.map(line).join('')}</div>`) : `<p class="dim">${slotSel ? 'Nothing you carry fits there.' : q ? 'Nothing by that name.' : 'Nothing of that kind.'}</p>`;
  const sel = mSel && S.inv.some(e => e.id === mSel) ? mSel : null; if (sel) P.seen[sel] = 1;
  const det = sel ? itemDetail(sel).replace('<div class="chips"', `${compare(sel)}<div class="chips"`).replace('</div></div>', `<button data-a="pkfav" data-id="${sel}">${P.fav[sel] ? 'Unstar' : 'Star'}</button></div></div>`) : '';
  return `<div class="pk-top"><p class="dim">Carrying ${Math.round(R.carried())} of ${S.world?.nocount ? 'as much as you like' : R.carryMax()} · Armour ${Math.round(R.armorRating())} · ${S.gold} coin</p></div>${cats}
    <div class="pk-bar">${SORTS.map(([k, n]) => `<button class="${P.sort === k ? 'on' : ''}" data-a="pksort" data-id="${k}">${n}</button>`).join('')}<button data-a="pkview">${P.view === 'tiles' ? 'List' : 'Tiles'}</button>${G.touch ? '' : `<input id="pkq" placeholder="Find…" value="${esc(P.q || '')}">`}${slotSel ? `<button class="on" data-a="pkslot" data-id="${slotSel}">Showing: ${SLOTS.find(s => s[0] === slotSel)[1]} ✕</button>` : ''}</div>
    ${det}<div class="pk-wrap">${doll}<div>${items}</div></div>`;
};
X.packActs = re => ({ pksort: d => { st8().sort = d.id; re(); }, pkview: () => { const P = st8(); P.view = P.view === 'tiles' ? 'list' : 'tiles'; re(); }, pkslot: d => { slotSel = slotSel === d.id ? null : d.id; re(); }, pkfav: d => { const P = st8(); if (P.fav[d.id]) delete P.fav[d.id]; else P.fav[d.id] = 1; re(); } });
X.packWire = re => { const q = document.getElementById('pkq'); if (q) q.oninput = () => { st8().q = q.value; const pos = q.selectionStart; re(); const n = document.getElementById('pkq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }; };
X.packCat = () => { slotSel = null; };
// ---------- the HUD goes quiet when there is nothing to say ----------
let tH = 0, calmT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tH -= dt) > 0) return; tH = .3; const p = G.player, b = document.getElementById('bars'); if (!p || !b) return;
  const full = p.hp >= R.maxHp() - .5 && p.st >= R.maxSt() - 1 && (p.mp ?? 0) >= R.maxMp() - 1 && !(p.fx || []).length && !G.threat && !(G.combatT > 0) && !p.swim; calmT = full ? calmT + .3 : 0; b.classList.toggle('calm', calmT > 2.5);
  document.body.classList.toggle('hudmin', !!S.opts?.hudMin && !(G.combatT > 0)); }; }
X.cmpShort = id => { const d = ITEMS[id]; if (!d || R.isEquipped(id)) return ''; let v = null; if (d.type === 'weapon') { const c = ITEMS[S.eq.weapon]; v = c ? d.dmg * (d.spd || 1) - c.dmg * (c.spd || 1) : 1; } else if (d.type === 'armor' || d.type === 'shield') { const c = ITEMS[S.eq[d.type === 'shield' ? 'shield' : d.slot]]; v = (d.ar || 0) - (c?.ar || 0); } if (v == null || Math.abs(v) < .05) return ''; return v > 0 ? ' · <b style="color:#2a8a3a">▲ better than yours</b>' : ' · <b style="color:#b8483a">▼ worse than yours</b>'; };
X.packTest = { st8, kindOf, compare, slot: k => { slotSel = k; } };
