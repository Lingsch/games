// Small pieces every screen is made from.
import { icon, TINT } from './icons.js'; import { fmt } from './util.js';
export const $ = (s, r = document) => r.querySelector(s);
// h('div.cls', {props}, ...children). Text is always put in as text.
export function h(tag, p, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' '); if (p !== null && p !== undefined && (typeof p !== 'object' || p.nodeType || Array.isArray(p))) { kids.unshift(p); p = null; }
  for (const k in p || {}) { const v = p[k]; if (v === undefined || v === false || v === null) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (k === 'value') { e.value = v; e.setAttribute('value', v); } else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false && c !== '') e.append(c.nodeType ? c : String(c)); return e;
}
// what stands on the card of something that is laid and not built
export const toolIc = d => d.path ? 'path' : ({ rail: 'rails', tube: 'tubet', cable: 'tram', el: 'rails', ave: 'path', cut: 'canal' })[d.tool] || d.tool || 'tree';
export const ic = (n, cls = '', col) => { const t = document.createElement('template'); t.innerHTML = icon(n, cls); const e = t.content.firstChild; if (col) e.style.color = col; return e; };
export const tint = k => TINT[k];
export const btn = (label, on, o = {}) => h('button' + (o.cls ? '.' + o.cls.split(' ').join('.') : ''), { type: 'button', onclick: on, disabled: o.off, 'aria-label': o.aria, title: o.title }, o.ic ? ic(o.ic) : null, label);
// a row of choices where one is picked
export const seg = (list, cur, on, cls = 'sm') => h('div.seg', list.map(([v, l, i]) => h('button.' + cls + (v === cur ? '.on' : '.soft'), { type: 'button', onclick: () => on(v), 'aria-pressed': v === cur ? 'true' : 'false' }, i ? ic(i, 's') : null, l)));
export const meter = (k, cls = '') => h('div.mt', h('i' + (cls ? '.' + cls : ''), { style: `width:${Math.round(Math.max(0, Math.min(1, k)) * 100)}%` }));
export const cost = (G, c, left) => { const A = G.A, l = []; if (c.m) l.push(h('span' + (G.S.m < c.m ? '.no' : ''), ic(A.moneyIc, '', tint('money')), fmt(c.m))); for (const k in c.g) l.push(h('span' + ((G.S.g[k] || 0) < c.g[k] ? '.no' : ''), ic(A.goods[k].ic, '', tint(k)), fmt(c.g[k]))); return h('div.cost' + (left ? '.l' : ''), l.length ? l : h('span', 'Free')); };
export const slider = (o) => { const out = h('b.num', o.fmt ? o.fmt(o.v) : o.v), i = h('input', { type: 'range', min: o.min ?? 0, max: o.max, step: o.step ?? 1, value: o.v, 'aria-label': o.n, oninput: e => { const v = +e.target.value; out.textContent = o.fmt ? o.fmt(v) : v; o.on(v, sub); } }), sub = h('div.dim.sub', o.sub ? o.sub(o.v) : ''); return h('div.sl', h('div.row.sp', h('span', o.n), out), i, o.sub ? sub : null); };
// swap the children only when something really changed, so taps and scrolling are never interrupted
let down = 0, keyed = false; addEventListener('pointerdown', () => { down = performance.now(); keyed = false; }, true); addEventListener('keydown', () => { keyed = true; }, true); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { down = 0; }, true);
export const busy = () => down && performance.now() - down < 60000;
export function fill(el, kids, force) { if (busy() && !force) return false; const t = h('div', kids); if (!force && el._sig === t.innerHTML) return false; el._sig = t.innerHTML; const y = el.scrollTop, x = el.scrollLeft; el.replaceChildren(...t.childNodes); el.scrollTop = y; el.scrollLeft = x; return true; }
// a card in the middle of the screen. Buttons: [label, action, class]
// Opened from inside another one, it lies on top and the first is still there underneath.
export function modal(root, o) { const close = v => { if (!m.isConnected) return; m.remove(); o.close?.(v); }, m = h('div.modal', { role: 'dialog', 'aria-modal': 'true' }, h('div', o.pic ? h('div.pic', o.pic) : null, o.t ? h('h2', o.t) : null, o.p ? [].concat(o.p).map(t => t?.nodeType ? t : h('p', t)) : null, o.body || null, h('div.btns', (o.b || [['Close', null, 'main']]).map(([l, f, c, off]) => btn(l, () => { if (f && f() === false) return; close(l); }, { cls: c || 'soft', off: !!off }))))); if (o.free) m.addEventListener('click', e => { if (e.target === m) close(); }); root.append(m); if (keyed) m.querySelector('button.main')?.focus({ preventScroll: true }); m.shut = close; return m; }
