// The painter. Flat mineral colors, bold ink, worn plaster. Everything is drawn in code.
// Older phones have no roundRect
for (const T of [typeof CanvasRenderingContext2D !== 'undefined' && CanvasRenderingContext2D, typeof Path2D !== 'undefined' && Path2D]) if (T && !T.prototype.roundRect) T.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this; };
// Shapes are lists of points: "x,y x,y! x,y". A "!" makes a sharp corner, everything else is smooth.

export const C = {
  ink: '#1c1815', plaster: '#e6d8b8', lime: '#f3ead2', sand: '#d9c08c', ochre: '#d3942c', gold: '#e3b04b', goldhi: '#f7dc8c', golddk: '#a8741f',
  red: '#b23a24', carnelian: '#c94f2c', brick: '#8f3a22', rust: '#74301d', rose: '#dd8d74',
  lapis: '#24449c', blue: '#2f6fb5', sky: '#7fb4cf', turq: '#3ba99c', aqua: '#a5d6c8', night: '#141a3a', dusk: '#2d2a5e',
  green: '#2f7d55', reed: '#6f9440', leaf: '#a4b85a', violet: '#63428c', lilac: '#a98cc4', wine: '#6d2442',
  man: '#a4552f', mandk: '#7c3b20', woman: '#d69b58', pale: '#e8c08a', black: '#26221f', grey: '#8c8577', stone: '#b9ab8d', dkstone: '#6f6555', white: '#fbf5e4', bone: '#efe2c0', dead: '#7f9a62',
};

export function rng(seed) { // small seeded generator for texture and wobble
  let s = 0; const str = String(seed); for (let i = 0; i < str.length; i++) s = Math.imul(s ^ str.charCodeAt(i), 2654435761) >>> 0; s = s || 1;
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const cache = new Map();
export function shape(str, open) {
  const key = open ? '~' + str : str; let p = cache.get(key); if (p) return p;
  const pts = str.trim().split(/\s+/).map(t => { const c = t.endsWith('!'); const [x, y] = (c ? t.slice(0, -1) : t).split(',').map(Number); return { x, y, c }; });
  p = new Path2D(); const n = pts.length, at = i => open ? pts[Math.max(0, Math.min(n - 1, i))] : pts[(i + n) % n];
  p.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 1 / 6;
    const c1 = b.c ? { x: b.x + (c.x - b.x) / 3, y: b.y + (c.y - b.y) / 3 } : { x: b.x + (c.x - a.x) * k, y: b.y + (c.y - a.y) * k };
    const c2 = c.c ? { x: c.x - (c.x - b.x) / 3, y: c.y - (c.y - b.y) / 3 } : { x: c.x - (d.x - b.x) * k, y: c.y - (d.y - b.y) * k };
    p.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, c.x, c.y);
  }
  if (!open) p.closePath();
  cache.set(key, p); return p;
}
const svg = new Map();
const pathOf = d => { let p = svg.get(d); if (!p) svg.set(d, p = new Path2D(d)); return p; };

// The brush. Line weight stays even however deep the groups are nested.
export class Brush {
  constructor(ctx, lw = 1.8) { this.c = ctx; this.k = 1; this.lw = lw; this.ink = C.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  // draw a group at x,y. s: 1 means 100 units across. r in degrees. f: flip left to right
  at(x, y, s, r, fn, f) { const c = this.c, k = this.k; c.save(); c.translate(x, y); if (r) c.rotate(r * Math.PI / 180); c.scale(f ? -s : s, s); this.k = k * Math.abs(s); fn(this); c.restore(); this.k = k; return this; }
  _do(p, fill, lw, ink) {
    const c = this.c;
    if (fill && fill !== 'none') { c.fillStyle = fill; c.fill(p); }
    if (lw !== 0) { c.strokeStyle = ink || this.ink; c.lineWidth = this.lw * (lw ?? 1) / this.k; c.stroke(p); }
    return this;
  }
  s(pts, fill, lw, ink) { return this._do(shape(pts), fill, lw, ink); }            // closed smooth shape
  l(pts, lw = 1, ink) { return this._do(shape(pts, true), null, lw, ink); }        // open line
  p(d, fill, lw, ink) { return this._do(pathOf(d), fill, lw, ink); }               // svg path
  e(x, y, rx, ry, fill, lw, ink, r = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry ?? rx, r * Math.PI / 180, 0, 7); return this._do(p, fill, lw, ink); }
  o(x, y, r, fill, lw, ink) { return this.e(x, y, r, r, fill, lw, ink); }
  r(x, y, w, h, fill, lw, ink, rad = 0) { const p = new Path2D(); rad ? p.roundRect(x, y, w, h, rad) : p.rect(x, y, w, h); return this._do(p, fill, lw, ink); }
  arc(x, y, r, a0, a1, lw = 1, ink) { const p = new Path2D(); p.arc(x, y, r, a0 * Math.PI / 180, a1 * Math.PI / 180); return this._do(p, null, lw, ink); }
  // a limb through joints with a width at each: [x,y,w, x,y,w, ...]
  limb(j, fill, lw, ink) {
    const L = [], R = [], n = j.length / 3;
    for (let i = 0; i < n; i++) {
      const x = j[i * 3], y = j[i * 3 + 1], w = j[i * 3 + 2] / 2, a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3;
      const dx = j[b] - j[a], dy = j[b + 1] - j[a + 1], d = Math.hypot(dx, dy) || 1;
      L.push(`${(x - dy / d * w).toFixed(2)},${(y + dx / d * w).toFixed(2)}`); R.push(`${(x + dy / d * w).toFixed(2)},${(y - dx / d * w).toFixed(2)}`);
    }
    return this.s([...L, ...R.reverse()].join(' '), fill, lw, ink);
  }
  clip(p, fn) { const c = this.c; c.save(); c.clip(typeof p === 'string' ? shape(p) : p); fn(this); c.restore(); return this; }
  // repeat fn along a line
  row(n, x0, y0, x1, y1, fn) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; fn(this, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, i); } return this; }
}

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

// --- plaster, grain and wear -------------------------------------------------------------
function field(n, seed, oct, base) { // tiling fractal noise, 0..1
  const r = rng(seed), out = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let o = 0, f = base; o < oct; o++, f *= 2, amp *= .55) {
    const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < n; y++) { const v = y / n * f, y0 = v | 0, fy = v - y0, sy = fy * fy * (3 - 2 * fy), a = y0 % f * f, b = (y0 + 1) % f * f;
      for (let x = 0; x < n; x++) { const u = x / n * f, x0 = u | 0, fx = u - x0, sx = fx * fx * (3 - 2 * fx), i = x0 % f, j = (x0 + 1) % f;
        out[y * n + x] += amp * ((g[a + i] * (1 - sx) + g[a + j] * sx) * (1 - sy) + (g[b + i] * (1 - sx) + g[b + j] * sx) * sy); } }
    tot += amp;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
const tex = {};
export function texture(kind) {
  if (tex[kind]) return tex[kind];
  const n = 256, c = canvas(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data, r = rng(kind);
  const a = field(n, kind + 1, 5, 4), b = field(n, kind + 2, 3, 32);
  for (let i = 0; i < n * n; i++) {
    let v = 0, al = 0;
    if (kind === 'wear') { const t = a[i] * .22 + b[i] * .78, q = Math.abs(a[(i * 3) % (n * n)] - .5); al = t > .70 ? 1 : 0; if (q < .0028 && b[i] > .45) al = .7; if (r() > .9975) al = 1; }   // chips, hairline cracks and pinholes
    else if (kind === 'grain') { v = 40; al = Math.max(0, (b[i] - .5) * .55) + r() * .05; }                                                   // darker specks over everything
    else if (kind === 'stain') { v = 60; al = Math.max(0, a[i] - .5) * .55; }                                                                  // large soft stains
    else if (kind === 'light') { v = 255; al = Math.max(0, a[i] - .5) * .5; }
    d[i * 4] = v ? v + 10 : 0; d[i * 4 + 1] = v; d[i * 4 + 2] = v ? v - 12 : 0; d[i * 4 + 3] = al * 255;
  }
  x.putImageData(im, 0, 0); return tex[kind] = c;
}
export function pave(ctx, kind, w, h, alpha = 1, scale = 1, ox = 0, oy = 0) { // lay a texture over an area
  const p = ctx.createPattern(texture(kind), 'repeat'); ctx.save(); ctx.globalAlpha *= alpha; ctx.scale(scale, scale); ctx.translate(ox, oy); ctx.fillStyle = p; ctx.fillRect(-ox, -oy, w / scale, h / scale); ctx.restore();
}
// Paint on its own layer, wear it, and lay it on whatever is below.
export function mural(ctx, w, h, px, seed, fn, { wear = .75, grain = .7 } = {}) {
  const L = canvas(w * px, h * px), x = L.getContext('2d'); x.scale(px, px);
  fn(new Brush(x)); x.setTransform(1, 0, 0, 1, 0, 0);
  const r = rng(seed), s = Math.max(.45, Math.min(1.5, px * .45));
  if (wear) { x.globalCompositeOperation = 'destination-out'; pave(x, 'wear', L.width, L.height, wear, s, r() * 256 | 0, r() * 256 | 0); }
  if (grain) { x.globalCompositeOperation = 'source-atop'; pave(x, 'grain', L.width, L.height, grain, s * .8, r() * 256 | 0, r() * 256 | 0); }
  ctx.drawImage(L, 0, 0, w, h);
}
export const shade = (hex, k) => { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
};
