// Dust, sparks and shock rings on one canvas above the table.
import { h, rand, set, clamp, safe } from './core.js';
export class Fx {
  constructor(root) { this.cv = h('canvas.fx'); root.append(this.cv); this.x = this.cv.getContext('2d'); this.p = []; this.rings = []; this.idle = true; this.motes = []; this.size(); }
  size() {
    this.r = Math.min(2, window.devicePixelRatio || 1);
    this.w = innerWidth;
    this.h = innerHeight;
    this.x0 = safe().l;
    const w = Math.floor(this.w * this.r), h = Math.floor(this.h * this.r);
    if (this.cv.width !== w) this.cv.width = w;
    if (this.cv.height !== h) this.cv.height = h;
  }
  dust(color = '#e9d9b0', n = 26) { this.mote = color; this.motes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), s: rand(.6, 2), v: rand(4, 12), p: rand(0, 6), a: rand(.12, .5) })); }
  burst(x, y, o = {}) { if (set.calm || this.dead) return; const n = Math.min(o.n || 14, 136 - this.p.length); for (let i = 0; i < n; i++) { const a = o.a != null ? o.a + rand(-.6, .6) : rand(0, 6.28), v = rand(.3, 1) * (o.v || 340); this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 700, l: 1, d: rand(1.1, 2.4) * (o.fade || 1), s: rand(1.6, 4.6) * (o.size || 1), c: Array.isArray(o.c) ? o.c[Math.random() * o.c.length | 0] : o.c || '#e3b04b', r: rand(0, 6), vr: rand(-9, 9), k: o.k || 'chip' }); } }
  ring(x, y, o = {}) { if (this.dead || set.calm || this.rings.length >= 6) return; this.rings.push({ x, y, l: 1, r: o.r || 40, R: o.R || 190, c: o.c || '#f7dc8c', w: o.w || 7, d: o.d || 3 }); }
  step(dt) {
    if (set.calm) {
      if (!this.idle) {
        this.x.setTransform(1, 0, 0, 1, 0, 0);
        this.x.clearRect(0, 0, this.cv.width, this.cv.height);
        this.idle = true;
      }
      this.p.length = this.rings.length = 0;
      return;
    }
    if (!this.p.length && !this.rings.length && this.motes.length && (this.skip = !this.skip)) { this.kept = dt; return; } dt += this.kept || 0; this.kept = 0; // drifting dust alone only needs half the frames
    const c = this.x, q = dt / 1000; if (!this.p.length && !this.rings.length && !this.motes.length) { if (!this.idle) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); this.idle = true; } return; }
    this.idle = false; c.setTransform(this.r, 0, 0, this.r, this.x0 * this.r, 0); c.clearRect(-this.x0, 0, this.w, this.h);
    for (const m of this.motes) { m.y -= m.v * q / this.h; m.p += q; if (m.y < -.02) { m.y = 1.02; m.x = Math.random(); } c.globalAlpha = m.a * (.6 + .4 * Math.sin(m.p * 1.7)); c.fillStyle = this.mote; c.beginPath(); c.arc(m.x * this.w - this.x0 + Math.sin(m.p) * 14, m.y * this.h, m.s, 0, 7); c.fill(); }
    for (let i = this.rings.length; i--;) { const r = this.rings[i]; r.l -= q * r.d; if (r.l <= 0) { this.rings.splice(i, 1); continue; } const t = 1 - r.l; c.globalAlpha = r.l; c.strokeStyle = r.c; c.lineWidth = r.w * r.l; c.beginPath(); c.arc(r.x, r.y, r.r + (r.R - r.r) * (1 - (1 - t) ** 3), 0, 7); c.stroke(); }
    for (let i = this.p.length; i--;) { const p = this.p[i]; p.l -= q * p.d; if (p.l <= 0) { this.p[i] = this.p[this.p.length - 1]; this.p.pop(); continue; } p.vy += p.g * q; p.vx *= 1 - q * 1.6; p.x += p.vx * q; p.y += p.vy * q; p.r += p.vr * q; c.globalAlpha = clamp(p.l * 1.6, 0, 1); c.fillStyle = p.c;
      if (p.k === 'smoke') { c.globalAlpha *= .35; c.beginPath(); c.arc(p.x, p.y, p.s * (5 - p.l * 3), 0, 7); c.fill(); } else { c.save(); c.translate(p.x, p.y); c.rotate(p.r); p.k === 'star' ? (c.fillRect(-p.s, -.8, p.s * 2, 1.6), c.fillRect(-.8, -p.s, 1.6, p.s * 2)) : c.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); c.restore(); } }
    c.globalAlpha = 1;
  }
  gone() { this.dead = true; this.cv.width = this.cv.height = 0; this.cv.remove(); }
}
