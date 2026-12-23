// Fourfold: small shared tools.
export const TAU = Math.PI * 2, KINDS = ['phys', 'fire', 'frost', 'storm', 'poison', 'holy', 'shadow', 'arcane'];
export const KNAME = { phys: 'physical', fire: 'fire', frost: 'frost', storm: 'storm', poison: 'poison', holy: 'holy', shadow: 'shadow', arcane: 'arcane' };
export const KCOL = { phys: '#e8dcc6', fire: '#ff7a2e', frost: '#7fd8ff', storm: '#ffe14d', poison: '#8fdc4a', holy: '#ffd98a', shadow: '#b06cff', arcane: '#ff6cc8' };
export const CLS = ['fighter', 'rogue', 'mage', 'healer'], CNAME = { fighter: 'Fighter', rogue: 'Rogue', mage: 'Mage', healer: 'Healer' };
export const CCOL = { fighter: '#e0683c', rogue: '#58c06a', mage: '#5a8cf0', healer: '#f0c04a' };
export const RES = { fighter: 'rage', rogue: 'combo points', mage: 'mana', healer: 'faith' }, RCOL = { fighter: '#e24b3c', rogue: '#ffd24a', mage: '#4f8cff', healer: '#fff0b8' };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const hyp = (x, y) => Math.sqrt(x * x + y * y);
export const angTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
// a small fast repeatable random source (mulberry32)
export class RNG { constructor(s) { this.s = s >>> 0; } f() { let t = this.s = this.s + 0x6D2B79F5 >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  r(a, b) { return a + (b - a) * this.f(); } i(n) { return this.f() * n | 0; } pick(a) { return a[this.f() * a.length | 0]; } chance(p) { return this.f() < p; }
  shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = this.i(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  weighted(list, w) { let t = 0; for (const q of list) t += w(q); let k = this.f() * t; for (const q of list) { k -= w(q); if (k <= 0) return q; } return list[list.length - 1]; } }
export const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(1) + 'b' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'm' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(Math.round(n));
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const num = v => String(+(+v).toFixed(v < 10 ? 1 : 0));
// "1 map", "2 maps"
export const count = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;
