// Small tools everything on screen uses.
// Leaving something out with null never prints the word null
const fill = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...kids) { return fill.apply(this, kids.filter(k => k != null && k !== false)); };
export const $ = (s, r = document) => r.querySelector(s);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const now = () => performance.now();
// Notches and home bars, in pixels, read off an element so every browser works them out
let probe; export function safe() { if (!probe) { probe = document.createElement('i'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:var(--st) var(--sr) var(--sb) var(--sl)'; document.body.append(probe); } const c = getComputedStyle(probe), f = k => parseFloat(c[k]) || 0; return { t: f('paddingTop'), r: f('paddingRight'), b: f('paddingBottom'), l: f('paddingLeft') }; }

export function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'), el = document.createElement(t || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const k in props || {}) { const v = props[k]; if (v == null || v === false) continue;
    if (k === 'on') for (const e in v) el.addEventListener(e, v[e]); else if (k === 'style' && typeof v === 'object') { for (const s in v) s.startsWith('--') ? el.style.setProperty(s, v[s]) : el.style[s] = v[s]; }
    else if (k === 'tap') tap(el, v); else if (k === 'html') el.innerHTML = v; else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v; else el.setAttribute(k, v === true ? '' : v); }
  const add = c => { if (c == null || c === false) return; Array.isArray(c) ? c.forEach(add) : el.append(c.nodeType ? c : String(c)); }; kids.forEach(add); return el;
}
// Buttons answer when the finger lifts in place, so scrolling never presses them.
export function tap(el, fn) {
  let x, y, on = false, id; el.classList.add('tap'); if (!el.hasAttribute('role') && el.tagName !== 'BUTTON') { el.setAttribute('role', 'button'); el.tabIndex = 0; }
  el.addEventListener('pointerdown', e => { if (e.button) return; on = true; id = e.pointerId; x = e.clientX; y = e.clientY; el.classList.add('down'); });
  const off = () => { on = false; el.classList.remove('down'); };
  el.addEventListener('pointermove', e => { if (on && Math.hypot(e.clientX - x, e.clientY - y) > 14) off(); });
  el.addEventListener('pointerup', e => { if (!on || e.pointerId !== id) return; off(); if (el.disabled || el.classList.contains('off')) { sfx('no'); return; } fn(e); if (el.closest('.table')) el.blur(); });
  el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
  // VoiceOver and similar tools can activate a button with just a click.
  // A pointer-generated click has already been handled on pointerup.
  el.addEventListener('click', e => {
    if (e.detail !== 0 || el.disabled || el.classList.contains('off') || e.defaultPrevented) return;
    // The Lie play button and the Cheat result replace their classes on redraw.
    if (e.target === el || e.target.closest('.tap') === el) fn(e);
  });
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (!el.disabled && !el.classList.contains('off')) fn(e); } });
  return el;
}

// "{+4 Boost}" and friends become colored words
const kind = t => /\bBoost\b/.test(t) ? (/[x×]\s?\d/.test(t) ? 'x' : 'm') : /\bBase\b/.test(t) ? 'c' : /gold/.test(t) ? 'g' : /\d in \d/.test(t) ? 'n' : 'b';
export function rich(text) {
  const f = document.createDocumentFragment(); let s = String(text ?? '');
  const put = (str, cls) => { if (!str) return; const p = document.createElement(cls ? 'b' : 'span'); if (cls) p.className = 'k-' + cls; p.textContent = str.replace(/(^|[^a-z])x(?=\d)/g, '$1×'); f.append(p); };
  let m; const re = /\{([^{}]*)\}/g; let i = 0; while ((m = re.exec(s))) { put(s.slice(i, m.index)); put(m[1], kind(m[1])); i = re.lastIndex; } put(s.slice(i)); return f;
}
export const num = n => { n = Math.floor(n); if (Math.abs(n) < 1e6) return n.toLocaleString('en-US'); if (n < 1e9) return (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M'; if (n < 1e12) return (n / 1e9).toFixed(2) + 'B'; return n.toExponential(2).replace('+', ''); };
export const mul = n => n >= 1e6 ? num(n) : n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n * 100) / 100);

// --- saved things. Every read and write is allowed to fail (private windows, full storage)
import { createStore } from './save-storage.js';
export const store = createStore(() => localStorage);
export const set = Object.assign({ sound: .8, music: .55, speed: 1, playSpeed: 1, hints: true, four: false, shake: true, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, big: false, contrast: false, call: 'Bullshit', confirmSales: true, lefty: false, cast: 'named', tips: true, buzz: true }, store.get('settings', {}));
export function save(k, v) { set[k] = v; store.set('settings', set); applySettings(); for (const f of listeners) f(k, v); }
const listeners = new Set(); export const onSetting = f => { listeners.add(f); return () => listeners.delete(f); };
// Menus grow on big screens. The table does its own scaling
// How much bigger things get on an upright tablet. 0 means it isn't one
export const tallK = (w, k) => w <= k * 1.12 && w >= 640 && k >= 860 ? clamp(Math.min(w / 560, k / 960), 1, 1.6) : 0;
export let zoom = 1; export function setZoom() { zoom = innerWidth >= 1000 && innerHeight >= 620 && innerWidth > innerHeight * 1.12 ? clamp(Math.min(innerWidth / 1060, innerHeight / 700), 1, 1.75) : tallK(innerWidth, innerHeight) || 1; document.documentElement.style.setProperty('--z', zoom); }
setZoom(); addEventListener('resize', setZoom);
// Calls fn when the window has settled at a new size. Phones can report the size late after turning, so it looks again twice
export function onSize(fn, first = 140) {
  let w = innerWidth, k = innerHeight, ts = []; const look = () => { if (innerWidth !== w || innerHeight !== k) { w = innerWidth; k = innerHeight; setZoom(); fn(); } };
  const rs = () => { ts.forEach(clearTimeout); ts = [first, 600, 1500].map(ms => setTimeout(look, ms)); }, ev = ['resize', 'orientationchange', 'pageshow', 'focus']; ev.forEach(e => addEventListener(e, rs)); document.addEventListener('visibilitychange', rs);
  return () => { ts.forEach(clearTimeout); ev.forEach(e => removeEventListener(e, rs)); document.removeEventListener('visibilitychange', rs); };
}
export function applySettings() { const c = document.documentElement.classList; c.toggle('big', !!set.big); c.toggle('contrast', !!set.contrast); c.toggle('calm', !!set.calm); c.toggle('lefty', !!set.lefty); }

// sound is plugged in later by src/audio
let player = null; export const setPlayer = p => player = p;
export const sfx = (id, o) => { try { player?.play(id, o); } catch {} };
export const music = (id, o) => { try { player?.music(id, o); } catch {} };
export const canBuzz = 'vibrate' in navigator && matchMedia('(pointer:coarse)').matches; export const buzz = p => { try { if (set.buzz && canBuzz) navigator.vibrate(p); } catch {} };
export const beat = (o) => { try { player?.beat?.(o); } catch {} };

// One clock for live tables, input and moving springs. An idle menu or a
// paused table does not need a frame. Discard wall time spent off screen.
const live = new Set();
let listenersForFrame = [], last = null, request = null, away = false;
function scheduleFrame() {
  if (!away && !document.hidden && (live.size || listenersForFrame.length)) {
    if (request == null) request = requestAnimationFrame(frame);
  } else {
    if (request != null) cancelAnimationFrame(request);
    request = last = null;
  }
}
export const loop = {
  add(f) {
    // Copy only on a subscription change, so a frame can run through its
    // original list even when a callback opens a menu or changes tables.
    if (!listenersForFrame.includes(f)) listenersForFrame = [...listenersForFrame, f];
    scheduleFrame();
    return () => {
      listenersForFrame = listenersForFrame.filter(fn => fn !== f);
      scheduleFrame();
    };
  }
};
function frame(t) {
  request = null;
  if (document.hidden || away) { last = null; return; }
  const dt = Math.min(64, t - (last ?? t) || 16);
  last = t;
  for (const s of live) {
    try { s.step(dt); } catch (e) { console.error(e); }
    if (s.sleep) live.delete(s);
  }
  for (const f of listenersForFrame) {
    try { f(dt, t); } catch (e) { console.error(e); }
  }
  scheduleFrame();
}
document.addEventListener('visibilitychange', scheduleFrame);
function stopFrames() { away = true; scheduleFrame(); }
function startFrames() { away = false; scheduleFrame(); }
addEventListener('pagehide', stopFrames);
addEventListener('pageshow', startFrames);
document.addEventListener('freeze', stopFrames);
document.addEventListener('resume', startFrames);

// --- springs: anything that sits on the table
export class Spr {
  constructor(el, o = {}) { this.el = el; this.x = o.x || 0; this.y = o.y || 0; this.r = o.r || 0; this.s = o.s ?? 1; this.tx = this.x; this.ty = this.y; this.tr = this.r; this.ts = this.s; this.vx = this.vy = this.vr = this.vs = 0; this.k = o.k || 260; this.d = o.d || 24; this.z = o.z || 0; this.fly = null; this.ox = this.oy = 0; this.sleep = true; this.draw(); }
  wake() {
    if (this.removed || !this.sleep) return;
    this.sleep = false;
    live.add(this);
    scheduleFrame();
  }
  to(x, y, r, s) { if (x != null) this.tx = x; if (y != null) this.ty = y; if (r != null) this.tr = r; if (s != null) this.ts = s; this.wake(); return this; }
  jump(x, y, r, s) { this.to(x, y, r, s); this.x = this.tx; this.y = this.ty; this.r = this.tr; this.s = this.ts; this.vx = this.vy = this.vr = this.vs = 0; this.draw(); return this; }
  kick(vs = 3, vr = 0, vy = 0, vx = 0) { if (set.calm) return this; this.vs += vs; this.vr += vr; this.vy += vy; this.vx += vx; this.wake(); return this; }
  // travel in exactly ms, for things that must land on time
  toss(x, y, r, s, ms, lift = 0) { this.tx = x; this.ty = y; this.tr = r; this.ts = s; if (this.removed) return Promise.resolve(); this.wake(); return new Promise(done => { this.fly?.done?.(); this.fly = { x0: this.x, y0: this.y, r0: this.r, s0: this.s, t: 0, ms: Math.max(1, ms), lift, done }; }); }
  step(dt) {
    if (set.calm && (this.fly || !this.sleep)) {
      // Keep the exact landing time even without the arc.
      if (this.fly && (this.fly.t += dt) < this.fly.ms) return;
      const fly = this.fly;
      this.fly = null;
      this.jump();
      this.sleep = true;
      fly?.done();
      return;
    }
    if (this.fly) { const f = this.fly; f.t += dt; const p = clamp(f.t / f.ms, 0, 1), e = 1 - (1 - p) ** 2.2; this.x = lerp(f.x0, this.tx, e); this.y = lerp(f.y0, this.ty, e) - Math.sin(p * Math.PI) * f.lift; this.r = lerp(f.r0, this.tr, e); this.s = lerp(f.s0, this.ts, e) + Math.sin(p * Math.PI) * .06; if (p >= 1) { this.fly = null; this.vx = this.vy = this.vr = this.vs = 0; f.done(); } this.draw(); return; }
    if (this.sleep) return; let n = Math.ceil(dt / 9), q = dt / n / 1000, m = 0;
    for (let i = 0; i < n; i++) { this.vx += ((this.tx - this.x) * this.k - this.vx * this.d) * q; this.vy += ((this.ty - this.y) * this.k - this.vy * this.d) * q; this.vr += ((this.tr - this.r) * this.k - this.vr * this.d * .7) * q; this.vs += ((this.ts - this.s) * this.k * 1.3 - this.vs * this.d * .8) * q; this.x += this.vx * q; this.y += this.vy * q; this.r += this.vr * q; this.s += this.vs * q; }
    m = Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y) + Math.abs(this.tr - this.r) + Math.abs(this.ts - this.s) * 90 + (Math.abs(this.vx) + Math.abs(this.vy) + Math.abs(this.vr) + Math.abs(this.vs) * 60) * .02;
    if (m < .06) { this.x = this.tx; this.y = this.ty; this.r = this.tr; this.s = this.ts; this.sleep = true; } this.draw();
  }
  draw() { this.el.style.transform = `translate3d(${this.x.toFixed(2)}px,${this.y.toFixed(2)}px,0) rotate(${this.r.toFixed(2)}deg) scale(${this.s.toFixed(4)})`; }
  gone() { this.removed = true; live.delete(this); this.fly?.done?.(); this.fly = null; }
}

// numbers that roll to their new value
export function roll(el, to, ms = 320, fmt = num) { const from = el._v ?? to; el._v = to; cancelAnimationFrame(el._r); if (set.calm || from === to || ms <= 0) { el.textContent = fmt(to); return; } const t0 = now(); const f = t => { const p = clamp((t - t0) / ms, 0, 1), e = 1 - (1 - p) ** 3; el.textContent = fmt(p < 1 ? lerp(from, to, e) : to); if (p < 1) el._r = requestAnimationFrame(f); }; el._r = requestAnimationFrame(f); }
export const pop = (el, k = 1.25, ms = 220) => { if (!set.calm) el.animate([{ transform: `scale(${k}) rotate(${rand(-3, 3)}deg)` }, { transform: 'scale(1) rotate(0)' }], { duration: ms, easing: 'cubic-bezier(.2,1.6,.4,1)' }); };
