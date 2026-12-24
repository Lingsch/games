// Card elements. Pictures are painted once per size and copied from then on.
import { h, Spr, set, now, tap, zoom } from './core.js';
import { render } from '../art/cards.js';
import { canvas } from '../art/kit.js';

export const DPR = Math.min(2.5, window.devicePixelRatio || 1);
const bank = new Map(); let bytes = 0;
// Leave room for the board and particles on phones. The last cache entry
// must survive eviction so picture() can copy it onto the table.
const maxBytes = matchMedia('(pointer:coarse)').matches ? 48 * 1024 * 1024 : 9e7;
function master(kind, o, w) {
  const key = kind + '|' + w + '|' + (kind === 'face' ? [o.game || '', o.rank, o.suit, o.up || '', o.seal || '', o.mark || '', o.markFit || '', set.four ? 4 : 2] : [o.game || '', o.id || o.combo, o.r || '']).join(',');
  let c = bank.get(key); if (c) { bank.delete(key); bank.set(key, c); return c; }
  c = render(kind, kind === 'face' ? { ...o, four: set.four } : o, w); bank.set(key, c); bytes += c.width * c.height * 4;
  while (bytes > maxBytes && bank.size > 1) { const [k, v] = bank.entries().next().value; bank.delete(k); bytes -= v.width * v.height * 4; v.width = 0; }
  return c;
}
export function picture(kind, o, css, big = true) { // a fresh canvas showing that card, css pixels wide
  const w = Math.round(css * Math.min(3, DPR * (big ? zoom : 1)) / 4) * 4, m = master(kind, o, w), c = canvas(m.width, m.height); c.getContext('2d').drawImage(m, 0, 0); c.className = 'pic'; return c;
}
export const warm = (kind, o, css) => master(kind, o, Math.round(css * DPR / 4) * 4);

// Paint faces ahead of time, a few per frame, so nothing hitches when it first turns over
let warming = 0; export function warmFaces(cards, css, game) { const id = ++warming, list = []; for (const s of 'SHDC') for (let r = 1; r < 14; r++) list.push({ rank: r, suit: s }); for (const c of cards || []) if (c.up || c.seal || c.mark || !c.rank) list.push(c); const go = () => { if (id !== warming) return; const t = performance.now(); while (list.length && performance.now() - t < 7) warm('face', { ...list.shift(), game }, css); if (list.length) setTimeout(go, 34); }; setTimeout(go, 260); }

// A thing in the shop, a jar or your row: joker, god, spell, curse, amulet, jar, card
export function goodPicture(game, g, css) {
  const k = g.kind, name = game[k + 's']?.[g.id]?.name; if (k === 'card') return picture('face', { ...g.card, game: game.id }, css); if (k === 'god') return picture('god', { name, game: game.id, combo: game.gods[g.id].combo, id: g.id }, css);
  if (k === 'joker') return picture('joker', { name, game: game.id, id: g.id, r: game.jokers[g.id]?.rarity || game.jokers[g.id]?.r || 'C' }, css);
  return picture(k, { name, id: g.id, game: game.id }, css);
}

// A playing card on the table
export class CardEl {
  constructor(card, w, o = {}) {
    this.card = card; this.game = o.game; this.w = w; this.up = o.up ?? true; this.back = o.back || 'lotus';
    this.in = h('div.in'); this.el = h('div.card', { style: { width: w + 'px', height: w * 1.4 + 'px', marginLeft: -w / 2 + 'px', marginTop: -w * .7 + 'px' } }, h('div.sh'), this.in);
    this.dead = !!o.dead;
    if (!this.dead) this.paint();
    this.sp = new Spr(this.el, o);
  }
  releasePicture() {
    const old = this.in.firstElementChild;
    if (old?.tagName === 'CANVAS') old.width = old.height = 0;
    this.in.replaceChildren();
  }
  paint() {
    if (this.removed) return;
    this.releasePicture();
    this.in.append(this.up ? picture('face', { ...this.card, game: this.game, markFit: this.markFit }, this.w, false)
      : picture('back', { id: this.back }, this.dead ? Math.min(this.w, 64) : this.w, false));
    this.el.classList.toggle('isback', !this.up);
  }
  // All burns keep their place in the pile. Only exposed backs need pixels.
  showBurn(visible) {
    this.el.style.display = visible ? '' : 'none';
    if (!visible && this.in.firstChild) this.releasePicture();
    if (visible && !this.in.firstChild) this.paint();
  }
  face(up, ms = 0) { if (this.up === up) return; this.up = up; if (!ms || set.calm) { this.paint(); return; } const a = [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.04)' }], b = [a[1], a[0]], sh = this.el.firstChild; sh.animate(a, { duration: ms / 2, easing: 'ease-in' }).onfinish = () => sh.animate(b, { duration: ms / 2, easing: 'ease-out' }); this.in.animate(a, { duration: ms / 2, easing: 'ease-in' }).onfinish = () => { this.paint(); this.in.animate(b, { duration: ms / 2, easing: 'ease-out' }); }; }
  change(card) { this.card = card; this.paint(); }
  z(n) { this.el.style.zIndex = n; return this; }
  glow(c) { this.el.classList.toggle('glow', !!c); if (c) this.el.style.setProperty('--gl', c); return this; }
  remove() { this.removed = true; this.sp.gone(); this.releasePicture(); this.el.remove(); }
}
