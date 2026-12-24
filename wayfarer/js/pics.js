// Pictures of things (Build 16.35). Every item is drawn by its own model: tools on the art branch photograph each one into four
// sheets (art/icons), and the pack, shops, chests, benches and quick slots show those. Until a sheet has come down, or if it never
// does, the line-drawn sign for that kind of thing is shown instead.
import { ICONS } from './iconlist.js';
import { ITEMS, SPELLS } from './data.js';
import { X } from './core.js';

const AT = new Map(ICONS.map((k, i) => [k, i])), V = 1, sheets = [], url = k => new URL(`../art/icons/icons-${k}.webp?v=${k === 3 ? 3 : V}`, import.meta.url).href;
// papers, cups and the like that share a picture with something they look like
const SAME = { q_valelist: 'x_receipt', q_vale_choir: 'x_amaletter', q_vale_folly: 'x_amaletter', q_vale_harron: 'x_amaletter', q_vale_river: 'x_amaletter', q_orders_lich: 'x_writ', q_orders_gold: 'x_writ', q_orders_green: 'x_writ', q_orders_titan: 'x_writ', x_charter: 'x_giltbill', v_cup: 'x_cup', f_saltfish: 'f_saltcod', x_stakes: 'm_shaft', x_rod: 'x_goodrod', w_sweeper: 'x_broom' };
// which picture an item has: its own, that of the plain thing a better one was made from, or for a spell the book or scroll of its school
export function picKey(id) { if (!id) return null; if (ITEMS[id]?.charm) return picKey(ITEMS[id].base); const b = SAME[id] || String(id).replace(/\+[123]$/, ''); if (AT.has(b)) return b; const d = ITEMS[id] || ITEMS[b]; if (!d) return null; const sp = SPELLS[d.spell]; if (sp) { const k = `${d.type === 'scroll' ? 'scroll' : 'tome'}_${sp.sch}_${sp.tier}`; return AT.has(k) ? k : null; } if (d.base && AT.has(d.base)) return d.base; return d.key ? 'z_key' : null; }
export const hasPic = id => typeof document !== 'undefined' && !!picKey(id);
function sheet(k) { const s = sheets[k]; if (s) return s.ok; const im = new Image(), o = sheets[k] = { ok: false }; im.onload = () => { o.ok = true; swap(k); }; im.onerror = () => { sheets[k] = null; }; im.src = url(k); return false; }
const html = i => { const c = i % 16, r = (i >> 4) % 16; return `<i class="itp" style="background-image:url(${url(i >> 8)});background-position:${(c / 15 * 100).toFixed(3)}% ${(r / 15 * 100).toFixed(3)}%"></i>`; };
// the picture, or null while its sheet is on the way (whoever asked draws the sign, marked so that it can be changed over)
export function pic(id) { const k = picKey(id); if (!k) return null; const i = AT.get(k); return sheet(i >> 8) ? html(i) : null; }
function swap(k) { for (const n of document.querySelectorAll('svg[data-pic]')) { const i = AT.get(picKey(n.dataset.pic)); if (i >> 8 === k) n.outerHTML = html(i); } }
// brought down quietly a little after the game opens, so that the first look in the pack is not a row of blanks
export const fetchPics = () => { for (let k = 0; k * 256 < ICONS.length; k++) sheet(k); };
if (typeof document !== 'undefined') { const css = document.createElement('style'); css.textContent = `.itp{display:inline-block;flex:none;width:1.7em;height:1.7em;vertical-align:-.5em;background-size:1600% 1600%;background-repeat:no-repeat}
.row>.itp{width:38px;height:38px;margin:-7px 2px -7px -6px}.pk-tile>.itp{width:92%;height:92%}.pk-slot>.itp{width:94%;height:94%;margin-top:-10%}.pk-slot.full small{text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 3px #fff}
#hot button .itp{width:40px;height:40px}#toasts .itp{width:26px;height:26px;margin:-5px 3px -5px -5px;vertical-align:middle}.pick h3>.itp{width:58px;height:58px;float:right;margin:-6px -4px 2px 8px}`; document.head.appendChild(css); setTimeout(fetchPics, 9000); }
X.picsTest = { AT, picKey, sheets, fetchPics };
