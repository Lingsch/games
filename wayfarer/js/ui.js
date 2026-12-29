import { readMark } from './inscriptions.js';
import { examine } from './examine.js';
import { returnTarget, canReturn, inspectTarget, moveCursor, steerCursor, pointDisplay, startMove, rotateMove, endMove } from './objects.js';
// Wayfarer: the screen. Pictographs drawn here (no emoji, no icon packs), controls for keys, mouse and thumbs,
// the small HUD, speech bubbles, and the frame every panel opens in.
import * as THREE from './three.js';
import { G, S, X, WIND, clamp, angDiff, fmtTime, dayOf, esc, hourOf } from './core.js';
import { ITEMS, SKILLS, EFFECTS, SPELLS } from './data.js';
import { pic, hasPic } from './pics.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { wake } from './audio.js';

export const $ = id => document.getElementById(id);
export const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
// ---------- pictographs ----------
const IC = { hook: 'M14 3a1.8 1.8 0 1 0 .01 0M14 6.6V15a4.6 4.6 0 0 1-9.2 0v-2M4.8 13l-2 3.2M4.8 13l3 2.2', dive: 'M12 2.5v11M7.8 9.4l4.2 4.2 4.2-4.2M3 18.5c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0', surf: 'M12 21.5v-11M7.8 14.6l4.2-4.2 4.2 4.2M3 5.5c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0', sword: 'M4 20l3-3M5 14l5 5M8 16L20 4l-4 1L6 15', axe: 'M6 20L16 6M13 4c4 0 7 3 7 7l-5-1-3-3z', mace: 'M5 19l8-8M12 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M16 2v2M22 8h-2M20 4l-1.2 1.2', spear: 'M4 20L17 7M15 4h5v5l-4 1z', bow: 'M6 3c9 2 13 8 12 18M6 3l12 18M4 13l9-2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', helm: 'M5 14a7 7 0 0 1 14 0v5h-4v-4H9v4H5z', armor: 'M8 4l4 2 4-2 4 3-2 4-2-1v10H8V10l-2 1-2-4z', boots: 'M8 4h5v9l5 3v3H8z', hand: 'M8 20v-8M8 12V6M11 12V4M14 12V5M17 13V8M8 20h7l2-7',
  potion: 'M10 3h4M10 3v5l-4 8a3 3 0 0 0 3 5h6a3 3 0 0 0 3-5l-4-8V3M8 15h8', food: 'M5 13a7 5 0 0 1 14 0v4H5zM9 10v2M12 9v3M15 10v2', leaf: 'M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l9-9', ore: 'M4 17l4-8 5-3 7 5-2 7H7zM8 9l4 5 8-3M12 14l-5 4',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6', key: 'M4 14a4 4 0 1 0 8 0a4 4 0 1 0-8 0M11 11l9-8M17 5l2 2M15 7l2 2', coin: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 8v8M10 10h3a1.5 1.5 0 0 1 0 3h-2', gem: 'M7 4h10l4 6-9 11L3 10zM3 10h18M9 4l3 6 3-6',
  alter: 'M20 4c-8 0-14 6-14 14v2M6 18c4 0 9-2 11-6M9 13h6M12 9h5', conj: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7l4 8H8z', reck: 'M4 3v18M20 3v18M4 7h16M4 12h16M4 17h16M8 5.4v3.2M11 5.4v3.2M16 10.4v3.2M8 15.4v3.2M11 15.4v3.2M14 15.4v3.2', myst: 'M12 12m-2 0a2 2 0 1 0 4 0a4 4 0 1 0-8 0a6 6 0 1 0 12 0M12 2v2M12 20v2', rune: 'M7 3h10l2 18H5zM12 7v10M12 7l3 3-3 3M9.5 15l2.5 2', bag: 'M6 9h12l2 11H4zM9 9V6a3 3 0 0 1 6 0v3', lamp: 'M9 8h6l2 10H7zM10 8V5h4v3M12 2v3M7 21h10', pick: 'M4 20l10-10M14 10l3-6 3 1-2 5zM8 16l2 2',
  flame: 'M12 3c4 5 6 7 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 3 1 4 2 4 0-4-1-6 1-10z', skull: 'M5 11a7 7 0 0 1 14 0c0 3-1 4-2 5v3H7v-3c-1-1-2-2-2-5zM9 11h.01M15 11h.01M11 16l1-2 1 2', paw: 'M12 13c3 0 5 2 5 4s-2 3-5 3-5-1-5-3 2-4 5-4zM6 9h.01M10 6h.01M14 6h.01M18 9h.01',
  sun: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4', eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0', knot: 'M5 12a7 7 0 1 0 14 0a7 7 0 1 0-14 0M12 5c-4 3-4 11 0 14M12 5c4 3 4 11 0 14M5 12h14',
  hammer: 'M14 4l6 6-3 3-6-6zM12.5 8.5L4 17l3 3 8.5-8.5', needle: 'M4 20L18 6M18 6l2-2M15 9c2-3 6-3 5 1M7 17c-2 1-3 3-2 3', pot: 'M4 10h16v5a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 10h20M9 6c0-2 2-2 2-4M14 6c0-2 2-2 2-4',
  sneak: 'M7 4c2 0 3 2 3 5s-1 6-3 6-3-3-3-6 1-5 3-5zM7 18v2M16 9c2 0 3 2 3 4s-1 5-3 5-3-3-3-5 1-4 3-4zM16 21v1', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2', speech: 'M4 5h16v11H10l-5 4v-4H4z',
  run: 'M12.5 4a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M8 21l3-6-2-3 3-4 3 3 3 1M11 15l4 2v4M9 9l-3 2', jump: 'M10.5 4a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M6 8l6 2 6-2M12 10v5l-4 5M12 15l4 5M4 22h16', basket: 'M4 11h16l-2 9H6zM8 11l4-7 4 7M9 14v3M12 14v3M15 14v3',
  heart: 'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5c0 3.5-2 6.5-9 11.5z', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', gear: 'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  star: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7z', spark: 'M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z', menu: 'M4 6h16M4 12h16M4 18h16', x: 'M6 6l12 12M18 6L6 18',
  up: 'M12 20V5M5 12l7-7 7 7', target: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 1v4M12 19v4M1 12h4M19 12h4', roll: 'M5 12a7 7 0 1 1 7 7M12 19l-3-3M12 19l-3 3', arrow: 'M4 20L20 4M20 4h-6M20 4v6M4 20l2-6M4 20l6-2',
  cloak: 'M9 4h6l1 3 4 13H4L8 7zM9 4c0 2 1.5 3 3 3s3-1 3-3M12 7v13', legs: 'M7 3h10l1 18h-4.5L12 9l-1.5 12H6zM7 7h10',
  bed: 'M3 18V8M3 14h18v4M21 18v-6a3 3 0 0 0-3-3h-7v5M5 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0', clock: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3 2', person: 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-5 3-8 8-8s8 3 8 8' };
// '@id' is the picture of an item (pics.js), with the line-drawn sign for its kind until that is here
export const icon = (n, style = '') => { if (n?.[0] === '@') { const id = n.slice(1); return pic(id) || `<svg class="ic" data-pic="${id}" viewBox="0 0 24 24" style="${style}"><path d="${IC[signOf(id)] || IC.bag}"/></svg>`; } return `<svg class="ic" viewBox="0 0 24 24" style="${style}"><path d="${IC[n] || IC.bag}"/></svg>`; };
export const SKILL_IC = { blade: 'sword', axe: 'axe', mace: 'mace', spear: 'spear', archery: 'bow', block: 'shield', heavy: 'helm', light: 'armor', blast: 'flame', touch: 'hand', shaping: 'rune', druid: 'paw', necro: 'skull', lamp: 'sun', illusion: 'eye', binding: 'knot', alter: 'alter', conj: 'conj', myst: 'myst', reck: 'reck', smith: 'hammer', leather: 'needle', alchemy: 'potion', cooking: 'pot', rune: 'rune', sneak: 'sneak', lock: 'lock', pick: 'hand', speech: 'speech', athletics: 'run', acrobatics: 'jump', forage: 'basket' };
export const itemIcon = id => hasPic(id) ? '@' + id : signOf(id);
export function signOf(id) { const d = ITEMS[id]; if (!d) return 'bag'; if (d.type === 'weapon') return { dagger: 'sword', sword: 'sword', axe: 'axe', mace: 'mace', hammer: 'hammer', spear: 'spear', staff: 'spear', bow: 'bow' }[d.wtype] || 'sword'; if (d.type === 'shield') return 'shield';
  if (d.type === 'armor') return d.slot === 'head' ? 'helm' : d.slot === 'feet' ? 'boots' : d.slot === 'hands' ? 'hand' : d.slot === 'back' ? 'cloak' : d.slot === 'legs' ? 'legs' : 'armor'; if (d.type === 'potion') return 'potion'; if (d.type === 'food') return 'food'; if (d.type === 'ingr') return 'leaf'; if (d.type === 'book') return 'book'; if (d.type === 'ammo') return 'arrow';
  if (d.key) return 'key'; if (d.rune) return 'rune'; if (id.startsWith('gem')) return 'gem'; if (id === 'gold' || id === 'bonecoin') return 'coin'; if (id === 'lockpick') return 'pick'; if (d.use === 'torch' || id.startsWith('wick')) return 'lamp'; if (id.startsWith('o_') || id.startsWith('g_')) return 'ore'; return 'bag'; }

// ---------- panels ----------
let onCloseFn = null;
// Build 11.5: a menu that redraws itself (a click on a chip, a tab, an item) keeps where it was scrolled to.
// Every scrolled element in the old card is found again in the new one by its place in the tree.
const menuKey = (name, n) => `${name}|${n.querySelector?.('header h2')?.textContent || ''}|${n.querySelector?.('.tabs .on, .tabs .sel, [role=tab].on')?.textContent || ''}`;
const pathOf = (root, e) => { const p = []; while (e && e !== root) { const par = e.parentElement; if (!par) return null; p.unshift([...par.children].indexOf(e)); e = par; } return p; };
const atPath = (root, p) => { let e = root; for (const i of p) { e = e?.children?.[i]; if (!e) return null; } return e; };
function keepScroll(m, name, node) { const old = m.firstElementChild; if (!old || name === 'talk' || m.classList.contains('hide') || G.menu !== name || menuKey(name, old) !== menuKey(name, node)) return null;
  const out = []; for (const e of [old, ...old.querySelectorAll('*')]) if (e.scrollTop > 0 || e.scrollLeft > 0) { const p = pathOf(old, e); if (p) out.push([p, e.scrollTop, e.scrollLeft, e.className]); } return out.length ? out : null; }
function putScroll(node, list) { if (!list) return; const go = () => { for (const [p, t, l, c] of list) { const e = atPath(node, p); if (e && e.className === c) { e.scrollTop = t; e.scrollLeft = l; } } }; go(); setTimeout(go, 0); requestAnimationFrame(go); }
export function open(node, o = {}) { const m = $('modal'), prev = onCloseFn, kept = keepScroll(m, o.name || 'panel', node); onCloseFn = null; if (prev) prev(); m.innerHTML = ''; m.appendChild(node); putScroll(node, kept); m.classList.remove('hide'); m.classList.toggle('low', !!o.low); G.menu = o.name || 'panel'; G.paused = o.pause !== false; onCloseFn = o.onClose || null; if (document.pointerLockElement) { wasLocked = true; document.exitPointerLock(); } releaseKeys(); return node; }
// Build 12.8: closing a menu gives the camera back at once (Rod: "you have to double click out of the menu to be able
// to move the camera"). If the view was locked when the menu opened, it is locked again as the menu closes, unless
// another menu opened in its place.
let wasLocked = false;
export function close() { const m = $('modal'); if (m.classList.contains('hide')) return; m.classList.add('hide'); m.innerHTML = ''; G.menu = null; G.paused = false; const f = onCloseFn; onCloseFn = null; if (f) f(); for (const e of G.ents) e.talking = false;
  if (wasLocked && !G.touch && !G.creator) queueMicrotask(() => { if (isOpen() || document.pointerLockElement) return; const cv = $('c'); try { const pr = cv?.requestPointerLock(); if (pr && pr.catch) pr.catch(() => {}); } catch (er) { /* fine */ } wasLocked = false; }); }
export const isOpen = () => !$('modal').classList.contains('hide'); X.closeMenu = () => close();
// a card: { title, sub, body (html), foot (html), cls, tabs }
export function card(o) { const c = el(`<div class="card ${o.cls || ''}"><header><h2>${o.title || ''}</h2>${o.sub ? `<small>${o.sub}</small>` : ''}${o.noX ? '' : `<button class="x flat" data-a="close">${icon('x')}</button>`}</header>${o.tabs || ''}<div class="body">${o.body || ''}</div>${o.foot ? `<footer>${o.foot}</footer>` : ''}</div>`); return c; }
// clicks: every element with data-a="name" calls acts.name(dataset, element)
export function bind(root, acts) { root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !root.contains(b) || b.disabled) return; const a = b.dataset.a; if (a === 'close') return close(); if (acts[a]) { X.sfx?.('ui'); acts[a](b.dataset, b); } else X.noAct?.(a, b); }); return root; }
export function confirmBox(title, text, yes, fn, no = 'Never mind') { const c = card({ title, body: `<p class="say">${text}</p>`, foot: `<button data-a="close">${no}</button><button class="pri" data-a="yes">${yes}</button>`, cls: 'sm' }); bind(c, { yes: () => { close(); fn(); } }); open(c); }

// ---------- toasts and bubbles ----------
const toasts = []; let crowd = false;
// a notice stays for as long as it takes to read it
const lasts = (text, cls) => cls === 'place' ? 2.6 : Math.min(11, Math.max(cls === 'perk' ? 6.5 : 3.4, 1.4 + String(text).length * .055));
// and there is only so much of the screen for them: one that does not fit waits, unseen, and its time does not run
function room() { crowd = false; const box = $('toasts'), H = innerHeight, max = Math.max(96, H * (H > 560 ? .42 : .55) - box.getBoundingClientRect().top); let full = false; toasts.forEach((t, i) => { const n = t.node; full = full || i > 0 && n.offsetTop + n.offsetHeight > max; if (full !== !!t.wait) { t.wait = full; n.style.opacity = full ? 0 : ''; n.style.pointerEvents = full ? 'none' : 'auto'; } }); }
// what you just picked up, by its name, for the small picture beside it
let named = null; const idNamed = t => { if (!named || named.n !== Object.keys(ITEMS).length) { named = { n: Object.keys(ITEMS).length, m: new Map() }; for (const id in ITEMS) if (!named.m.has(ITEMS[id].name)) named.m.set(ITEMS[id].name, id); } return named.m.get(String(text1(t))); }, text1 = t => String(t).replace(/ ×\d+$/, '');
X.toast = (text, cls = '', key) => { const box = $('toasts'); if (key) { const o = toasts.find(t => t.key === key); if (o) { o.node.textContent = text; o.t = lasts(text, cls); crowd = true; return; } } if (cls === 'warn') { const o = toasts.find(t => t.warn === text); if (o) { o.t = lasts(text, cls); return; } } const got = cls === 'loot' && idNamed(text); const node = el(`<div class="${cls}">${(got && pic(got)) || ''}${esc(text)}</div>`); node.style.pointerEvents = 'auto'; node.style.cursor = 'pointer'; node.addEventListener('click', ev => { ev.stopPropagation(); const i = toasts.findIndex(t => t.node === node); if (i >= 0) toasts.splice(i, 1); node.remove(); crowd = true; }); box.appendChild(node); toasts.push({ node, t: lasts(text, cls), key, warn: cls === 'warn' ? text : 0 }); while (toasts.length > 9) toasts.shift().node.remove(); room();
  if (cls === 'warn' && toasts.length > 1 && toasts[toasts.length - 1].wait) { toasts.unshift(toasts.pop()); box.prepend(node); room(); } };      // why something did not work is an answer: it does not wait its turn behind the others
// something written to read: a note, a grave, a stone, a scratching on a wall. A page, not a notice in the corner.
X.say = (title, lines, o = {}) => { const k = card({ title: esc(title || 'Something Written'), cls: 'sm', body: `<div style="background:#f6ecd2;color:#3a2e22;border-radius:6px;padding:14px 16px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.55;box-shadow:inset 0 0 18px rgba(120,90,40,.18)">${(lines || []).map(l => `<p style="margin:0 0 10px">${esc(l).replace(/\n/g, '<br>')}</p>`).join('')}</div>${o.foot ? `<p class="say" style="margin-top:10px;font-size:13px;opacity:.75">${esc(o.foot)}</p>` : ''}`, foot: '<button data-a="close">Put it down</button>' }); bind(k, {}); open(k, { name: 'read' }); X.sfx?.('page'); return true; };
const barks = [], _v = new THREE.Vector3(), heard = t => Math.min(8, Math.max(3.4, 1.4 + String(t).length * .05));
X.bark = (e, text) => { if (!e || e.gone || barks.some(b => b.e !== e && b.s === text)) return; const old = barks.find(b => b.e === e); if (old) { old.node.textContent = old.s = text; old.hw = 0; old.t = heard(text); return; } const node = el(`<div>${esc(text)}</div>`); $('barks').appendChild(node); barks.push({ e, node, s: text, t: heard(text) }); if (barks.length > 5) barks.shift().node.remove(); };
function updateBubbles(dt) {
  if (crowd) room(); if (!document.body.classList.contains('busking')) for (let i = toasts.length - 1; i >= 0; i--) { const t = toasts[i]; if (t.wait) continue; t.t -= dt; if (t.t <= 0) { t.node.remove(); toasts.splice(i, 1); crowd = true; } else if (t.t < .4) t.node.style.opacity = t.t / .4; }
  const w = innerWidth, h = innerHeight, L = [];
  for (let i = barks.length - 1; i >= 0; i--) { const b = barks[i]; b.t -= dt; if (b.t <= 0 || b.e.gone) { b.node.remove(); barks.splice(i, 1); continue; } _v.set(b.e.x, b.e.y + (b.e.h || 1.7) + .45, b.e.z).project(G.cam); const d = Math.hypot(b.e.x - G.player.x, b.e.z - G.player.z);
    if (_v.z > 1 || d > 34 || G.menu) { b.node.style.display = 'none'; b.sx = null; continue; } b.node.style.display = ''; if (!b.hw) { b.hw = b.node.offsetWidth / 2 + 6 || 70; b.hh = b.node.offsetHeight || 30; } b.d = d; b.tx = clamp((_v.x * .5 + .5) * w, b.hw, Math.max(b.hw, w - b.hw)); b.ty = Math.max(40, (-_v.y * .5 + .5) * h); L.push(b); }
  // two people who talk at the same time do not talk over each other: whoever is nearer keeps their place, and the other goes above it
  L.sort((a, b) => a.d - b.d); L.forEach((b, i) => { const at = b.ty; for (let n = 0; n < 4; n++) { const o = L.slice(0, i).find(o => Math.abs(o.tx - b.tx) < o.hw + b.hw - 8 && b.ty > o.ty - o.hh - 9 && b.ty - b.hh < o.ty + 3); if (!o) break; b.ty = o.ty - o.hh - 11; } if (b.ty < b.hh + 4 || at - b.ty > 74) { b.node.style.display = 'none'; b.sx = null; b.ty = -999; return; }      // too far from whoever says it: it waits for room
    if (b.sx == null || Math.abs(b.tx - b.sx) > 160 || Math.abs(b.ty - b.sy) > 160) { b.sx = b.tx; b.sy = b.ty; } else { const k = 1 - Math.exp(-12 * dt); b.sx += (b.tx - b.sx) * k; b.sy += (b.ty - b.sy) * k; } const px = Math.round(b.sx), py = Math.round(b.sy); if (px !== b.px || py !== b.py) { b.px = px; b.py = py; b.node.style.left = px + 'px'; b.node.style.top = py + 'px'; } b.node.style.opacity = Math.min(1, b.t * 3); });
}

// ---------- controls ----------
const keys = {}; let mouseAtk = false, mouseAlt = false, tAtk = false, tAlt = false, tJmp = false, tCast = false, stickId = null, sx = 0, sy = 0, camId = null, cmx = 0, cmy = 0, dragging = false;
const tap = {};      // one-frame presses, read then cleared by poll()
let eAt = null;      // when E went down on something that can be lifted as well as used
// Interrupted presses must not become a delayed lift, dodge or spell
// when a menu closes or the game regains focus.
function cancelCharge(bow = true, spell = true) {
  if (bow && G.player?.aim > 0) {
    G.player.aim = 0;
    X.bowRelease?.(G.player);
  }
  if (spell) X.cancelCast?.();
}
function releaseKeys() {
  cancelCharge();
  for (const k in keys) delete keys[k];
  for (const k in tap) delete tap[k];
  eAt = null;
  mouseAtk = mouseAlt = false;
}
// Standard gamepads feed the same movement and combat paths as keyboard and touch.
const padKeys = { confirm:0, back:1, use:2, cast:3, block:6, attack:7, nearby:5, aim:4, shortcuts:8, menu:9,
  run:10, target:11, up:12, down:13, left:14, right:15 };
let padMotion = null, padIndex = -1, padButtons = 0, padContext = null, padNeedsRelease = true;
let padAiming = false, padPointing = false, padGrab = false, padUse = null, padActive = false, inspecting = null;
let touchAim = false;
function leavePadAim() {
  if (!padPointing) return;
  if (padGrab) endMove();
  padGrab = padPointing = false;
  G.input.precise = !!keys.KeyZ || touchAim;
}
const padStick = value => {
  const v = Number.isFinite(value) ? clamp(value, -1, 1) : 0;
  return Math.abs(v) <= .18 ? 0 : Math.sign(v) * (Math.abs(v) - .18) / .82;
};
function resetPad() {
  if (padMotion?.attack || padMotion?.cast)
    cancelCharge(padMotion.attack && !mouseAtk && !tAtk && !keys.KeyJ, padMotion.cast && !tCast && !keys.KeyQ);
  padAiming = false;
  leavePadAim();
  X.padLock?.(0, false, false);
  padUse = null;
  padMotion = null;
  padButtons = 0;
  padNeedsRelease = true;
}
function focusPadOption(option) {
  if (!option.matches('button, input, select, a[href], [tabindex]')) option.tabIndex = -1;
  option.classList.add('pad-focus');
  option.focus();
}
function padMenu(root, pressed) {
  const options = [...root.querySelectorAll('button, [data-a], input, select, a[href]')].filter(el =>
    !el.matches(':disabled, [aria-disabled="true"], .off') && !el.closest('[hidden], [inert]') && el.getClientRects().length);
  const focus = document.activeElement;
  const at = options.indexOf(focus);
  const right = pressed(padKeys.right), left = pressed(padKeys.left);
  const forward = pressed(padKeys.down) || right;
  const previous = pressed(padKeys.up) || left;
  if (pressed(padKeys.back) || pressed(padKeys.menu)) {
    const exit = root.querySelector('header .x') || options.find(el => /^back$|^cancel$|^close$/i.test(el.textContent.trim()));
    exit?.click();
    return;
  }
  if ((left || right) && focus?.matches('select') && root.contains(focus)) {
    let i = focus.selectedIndex;
    do { i += right ? 1 : -1; } while (focus.options[i]?.disabled);
    if (focus.options[i]) {
      focus.selectedIndex = i;
      focus.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }
  if ((left || right) && focus?.matches('input[type="range"]') && root.contains(focus)) {
    if (right) focus.stepUp(); else focus.stepDown();
    focus.dispatchEvent(new Event('input', { bubbles: true }));
    focus.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  if ((forward || previous) && options.length) {
    const i = at < 0 ? (previous ? options.length - 1 : 0) : (at + (previous ? -1 : 1) + options.length) % options.length;
    focusPadOption(options[i]);
  } else if (pressed(padKeys.confirm) && options.length) {
    if (at >= 0) {
      const name = G.menu, path = pathOf(root, focus);
      focus.click();
      // A setting or inventory selection can rebuild the current card.
      // Restore only the same action and item. Never hop to its replacement.
      const next = $('modal').firstElementChild;
      if (path && next && root !== next && name === G.menu && name !== 'talk' &&
          menuKey(name, root) === menuKey(name, next) && document.activeElement === document.body) {
        const el = atPath(next, path);
        if (el && !el.matches(':disabled,.off,[aria-disabled="true"]') && el.tagName === focus.tagName &&
            (focus.id || focus.dataset.a) && el.id === focus.id &&
            JSON.stringify(el.dataset) === JSON.stringify(focus.dataset) &&
            el.getClientRects().length) focusPadOption(el);
      }
    }
    else focusPadOption(options[0]);
  }
}
// View pauses play while choosing. Activate only after closing so spell and
// item handling use the ordinary hotbar, including ownership and cooldowns.
function shortcuts() {
  const slots = S.hot.map((h, i) => {
    if (!h) return '';
    const spell = h.t === 'spell', name = spell ? SPELLS[h.id]?.n : ITEMS[h.id]?.name;
    if (!name) return '';
    const n = spell ? null : R.itemCount(h.id);
    return `<button data-a="slot" data-i="${i}" ${n === 0 ? 'disabled' : ''}>${i + 1} · ${esc(name)}${spell ? ' · Cast' : ' × ' + n}</button>`;
  }).join('');
  const actions = [
    ['Switch view', () => X.fpToggle?.()], ['Draw or sheathe', () => X.sheath?.()],
    ['Two-handed casting', () => X.dualToggle?.()], ['Wait', () => X.wait?.()],
    ['Throw weapon', () => X.throwWeapon?.()], ['Use daily power', () => Gm.usePower()]
  ];
  const panel = card({ title:'Quick actions', sub:'A chooses · B goes back',
    body:`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${slots}
    ${actions.map(([name],i)=>`<button data-a="act" data-i="${i}">${name}</button>`).join('')}</div>` });
  bind(panel, {
    slot: d => { close(); hotUse(+d.i); },
    act: d => { close(); actions[+d.i][1](); }
  });
  open(panel, {name:'shortcuts'});
  focusPadOption(panel.querySelector('button[data-i]:enabled'));
}
function canLift() {
  return G.focus?.thing && !G.player.carry && X.thingInfo?.(G.focus.thing)?.two;
}
function usePad(pressed, held) {
  if (pressed) {
    if (!canLift()) return Gm.interact();
    padUse = {thing:G.focus.thing, at:performance.now()};
  }
  if (!padUse) return;
  // Never apply the release to a different item as the player walks past it.
  if (padUse.thing !== G.focus?.thing || !canLift()) { padUse = null; return; }
  if (performance.now() - padUse.at > 330) { padUse = null; X.useTwo?.(); }
  else if (!held) { padUse = null; Gm.interact(); }
}
export function pollPad(dt = 1 / 60) {
  if (!navigator.getGamepads || document.hidden || !document.hasFocus()) {
    resetPad();
    return;
  }
  let pad;
  try {
    const pads = navigator.getGamepads();
    const mapped = p => p?.connected && p.mapping === 'standard' && p.axes.length >= 4;
    pad = pads && (mapped(pads[padIndex]) ? pads[padIndex] : Array.from(pads).find(mapped));
  } catch {
    resetPad();
    return;
  }
  if (!pad) {
    padActive = false;
    padIndex = -1;
    resetPad();
    return;
  }
  const title = $('title');
  const root = isOpen() ? $('modal').firstElementChild : !title.classList.contains('hide') ? title : null;
  const context = root || G.player;
  if (padIndex !== pad.index || padContext !== context) resetPad();
  padIndex = pad.index;
  padContext = context;

  const axes = [0, 1, 2, 3].map(i => padStick(pad.axes[i]));
  let bits = 0;
  for (let i = 0; i < Math.min(16, pad.buttons.length); i++) {
    if (pad.buttons[i].pressed || pad.buttons[i].value > .55) bits |= 1 << i;
  }
  if (padNeedsRelease) {
    if (!bits && axes.every(v => !v)) padNeedsRelease = false;
    return;
  }
  const justPressed = bits & ~padButtons;
  padButtons = bits;
  const pressed = id => !!(justPressed & (1 << id)), held = id => !!(bits & (1 << id));
  if (justPressed || axes.some(Boolean)) padActive = true;
  if (root) {
    padMotion = null;
    if (G.menu === 'lock' && X.padLock) {
      const step = Number(pressed(padKeys.right)) - Number(pressed(padKeys.left));
      const button = held(padKeys.confirm) || held(padKeys.attack);
      if (pressed(padKeys.back) || pressed(padKeys.menu)) { close(); return; }
      X.padLock(step * 3 + axes[0] * dt * 95, button,
        pressed(padKeys.confirm) || pressed(padKeys.attack));
      return;
    }
    if (inspecting && G.menu === 'examine') {
      if (axes[2] || axes[3]) inspecting.turn(axes[2]*dt*3, axes[3]*dt*3);
      if (pressed(padKeys.attack)) inspecting.zoom(1.25);
      if (pressed(padKeys.block)) inspecting.zoom(.8);
    }
    if (justPressed) {
      wake();
      padMenu(root, pressed);
    }
    return;
  }
  if (!G.player || G.creator || G.cut || G.player.dead) {
    resetPad();
    return;
  }
  if (justPressed) wake();
  padMotion = { x: axes[0], y: -axes[1], sprint: held(padKeys.run), attack: held(padKeys.attack),
    block: held(padKeys.block), jump: held(padKeys.confirm), cast: held(padKeys.cast) };
  if (pressed(padKeys.menu)) { resetPad(); X.menu?.('items'); return; }
  if (pressed(padKeys.shortcuts) && !G.fishing && !G.busk) { resetPad(); shortcuts(); return; }
  if (pressed(padKeys.nearby)) { X.nearby?.(); if (isOpen()) { resetPad(); return; } }
  // Releasing LB before RT cancels placement. Require neutral before
  // returning to combat so the held trigger cannot strike the merchant.
  if (held(padKeys.aim) && !G.fishing) {
    if (!padAiming) cancelCharge();
    padAiming = true;
    padUse = null;
    padMotion.attack = padMotion.block = padMotion.jump = padMotion.cast = false;
    // Reserve chords even before art streams in, and in low-detail rooms.
    if (!steerCursor(axes[2], axes[3], dt, !padPointing)) {
      leavePadAim();
      if (pressed(padKeys.aim)) X.toast?.('No detailed display here. Use RB for Nearby.', '', 'padAim');
      return;
    }
    padPointing = G.input.precise = true;
    if (pressed(padKeys.attack)) padGrab = startMove(true);
    if (padGrab) {
      if (pressed(padKeys.left)) rotateMove(-1);
      if (pressed(padKeys.right)) rotateMove(1);
      if (!held(padKeys.attack)) { endMove(true); padGrab = false; }
    } else if (pressed(padKeys.cast)) showObject();
    else if (pressed(padKeys.back)) returnTarget();
    else if (pressed(padKeys.use)) {
      pointDisplay();
      if (G.focus?.precise) Gm.interact();
    }
    return;
  }
  if (padAiming) {
    padAiming = false;
    leavePadAim();
    if (bits) { resetPad(); return; }
  }
  const lookStep = 330 * dt;
  G.input.camDX += axes[2] * lookStep;
  G.input.camDY += axes[3] * lookStep;
  if (pressed(padKeys.confirm)) tap.jump = 1;
  if (pressed(padKeys.back)) tap.roll = 1;
  if (pressed(padKeys.cast)) tap.cast = 1;
  usePad(pressed(padKeys.use), held(padKeys.use));
  if (isOpen()) return;
  if (pressed(padKeys.target)) Gm.toggleLock();
  if (pressed(padKeys.up)) tap.sneak = 1;
  if (pressed(padKeys.down)) hotUse(2);
  if (pressed(padKeys.left)) X.menu?.('journal');
  if (pressed(padKeys.right)) X.menu?.('map');
}

export function poll() {
  if (eAt && eAt.thing !== G.focus?.thing) eAt = null;
  if (eAt && performance.now() - eAt.at > 330) { eAt = null; X.useTwo?.(); }
  const I = G.input; let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + sx + (padMotion?.x ?? 0), my = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + sy + (padMotion?.y ?? 0);
  I.mx = clamp(mx, -1, 1); I.my = clamp(my, -1, 1); I.sprint = !!(keys.ShiftLeft || keys.ShiftRight || padMotion?.sprint) || (G.touch && Math.hypot(sx, sy) > .96 && !G.player?.sneak);
  const atk = mouseAtk || tAtk || !!(keys.KeyJ || padMotion?.attack); I.atkDown = atk && !I.atk || !!tap.atk; I.atk = atk; I.alt = mouseAlt || tAlt || !!(keys.KeyK || padMotion?.block);
  I.jumpHeld = !!(keys.Space || tJmp || padMotion?.jump); I.castHeld = !!(keys.KeyQ || tCast || padMotion?.cast); I.jumpTap = !!tap.jump; I.sneakTap = !!tap.sneak; I.cast = !!tap.cast; I.roll = !!tap.roll; for (const k in tap) delete tap[k];
  X.walkStep?.(I, Math.hypot(mx, my) > .2);      // everything.js: on your way to what you tapped
}
function hotUse(i) { const h = S.hot[i]; if (!h) return; if (h.t === 'spell') { S.spell = h.id; tap.cast = 1; hotDirty = true; } else if (R.itemCount(h.id)) { R.useItem(h.id); hotDirty = true; } else X.toast('None left.', 'warn', 'none'); }
export function initInput() {
  const cv = $('c');
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; padActive = false; wake(); const c = e.code; if (c === 'Tab' || c === 'Space' || c.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return;
    if (G.creator) return; if (isOpen()) { if (G.menu === 'nearby' && nearbyKey(c)) return; if (c === 'Escape' || c === 'Tab') { const m = $('modal'); if (!m.querySelector('.card') || m.querySelector('.card > header .x')) close(); } else X.menuKey?.(c); return; } if (!G.player || $('title') && !$('title').classList.contains('hide')) return; keys[c] = true;
    if (c === 'KeyN') X.nearby();
    else if (c === 'KeyZ') G.input.precise = true;
    else if (c === 'KeyR' && G.input.precise) returnTarget();
    else if (c === 'KeyI' && G.input.precise) showObject();
    else if (c === 'Space') tap.jump = 1; else if (c === 'KeyC' || c === 'ControlLeft') tap.sneak = 1; else if (c === 'KeyQ') tap.cast = 1; else if (c === 'KeyR') tap.roll = 1; else if (c === 'KeyV') X.throwWeapon?.(); else if (c === 'KeyE') { if (canLift()) eAt = {at:performance.now(), thing:G.focus.thing}; else Gm.interact(); } else if (c === 'KeyF') Gm.toggleLock(); else if (c === 'KeyG') Gm.usePower(); else if (c === 'KeyT') X.wait?.(); else if (c === 'KeyX') X.sheath?.(); else if (c === 'KeyB') X.fpToggle?.(); else if (c === 'KeyH') X.dualToggle?.();
    else if (c === 'Tab' || c === 'KeyI' || c === 'Escape') X.menu?.('items'); else if (c === 'KeyM') X.menu?.('map'); else if (c === 'KeyL') X.menu?.('journal'); else if (c === 'KeyP') X.menu?.('magic'); else if (c === 'KeyU') X.menu?.('skills'); else if (c === 'F5') { e.preventDefault(); R.save(); X.toast('Saved.'); }
    else if (/^Digit[1-8]$/.test(c)) hotUse(+c.slice(5) - 1); });
  addEventListener('keyup', e => { delete keys[e.code]; if (e.code === 'KeyE' && eAt) { const use = eAt.thing === G.focus?.thing; eAt = null; if (use && !isOpen()) Gm.interact(); } if (e.code === 'KeyZ' && !padPointing) { endMove(); G.input.precise = touchAim; } });
  addEventListener('blur', () => { endMove(); G.input.precise = false; releaseKeys(); resetPad(); });
  cv.addEventListener('mousedown', e => { padActive = false; wake(); if (G.touch || isOpen() || G.creator) return; if (e.button === 0 && startMove()) return; if (document.pointerLockElement !== cv) { dragging = true; try { const pr = cv.requestPointerLock(); if (pr && pr.catch) pr.catch(() => {}); } catch (er) { /* fine */ } if (e.button === 0) return; } if (e.button === 0) mouseAtk = true; else if (e.button === 2) mouseAlt = true; else if (e.button === 1) Gm.toggleLock(); });
  addEventListener('mouseup', e => { if (e.button === 0) endMove(true); dragging = false; if (e.button === 0) mouseAtk = false; else if (e.button === 2) mouseAlt = false; });
  addEventListener('mousemove', e => { if (isOpen() || G.touch || moveCursor(e)) return; if (document.pointerLockElement === cv || dragging) { G.input.camDX += e.movementX; G.input.camDY += e.movementY; } });
  cv.addEventListener('wheel', e => { if (!rotateMove(e.deltaY)) G.input.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
  // thumbs
  const setTouch = () => { padActive = false; if (!G.touch) { G.touch = true; document.body.classList.add('touch'); hotDirty = true; } };
  if (matchMedia('(pointer: coarse)').matches) setTouch();
  const aim = $('bAim'), inspect = $('bInspect');
  const setTouchAim = active => {
    touchAim = active;
    G.input.precise = active || padPointing || !!keys.KeyZ;
    aim.setAttribute('aria-pressed', String(active));
    aim.classList.toggle('on', active);
    inspect.hidden = !active;
    if (!active) endMove();
  };
  aim.addEventListener('click', () => setTouchAim(!G.input.precise));
  inspect.addEventListener('click', showObject);
  addEventListener('blur', () => setTouchAim(false));
  const st = $('stick'), nub = st.firstElementChild, stickMove = t => { const r = st.getBoundingClientRect(), dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2), m = Math.hypot(dx, dy), k = Math.min(1, m / 52), a = Math.atan2(dy, dx); sx = Math.cos(a) * k; sy = -Math.sin(a) * k; if (k < .15) sx = sy = 0; nub.style.transform = `translate(${Math.cos(a) * k * 40}px,${Math.sin(a) * k * 40}px)`; };
  st.addEventListener('touchstart', e => { setTouch(); wake(); const t = e.changedTouches[0]; stickId = t.identifier; stickMove(t); e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier === stickId) stickMove(t); else if (t.identifier === camId) { G.input.camDX += (t.clientX - cmx) * 1.5; G.input.camDY += (t.clientY - cmy) * 1.5; cmx = t.clientX; cmy = t.clientY; } } }, { passive: false });
  const endT = e => { for (const t of e.changedTouches) { if (t.identifier === stickId) { stickId = null; sx = sy = 0; nub.style.transform = ''; } if (t.identifier === camId) camId = null; } }; addEventListener('touchend', endT); addEventListener('touchcancel', endT);
  let tapId = null, tapX = 0, tapY = 0, tapT = 0; cv.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === tapId) { tapId = null; if (performance.now() - tapT < 260 && Math.hypot(t.clientX - tapX, t.clientY - tapY) < 12 && !G.input.precise && !isOpen()) X.tapWorld?.(t.clientX, t.clientY); } }, { passive: true });
  cv.addEventListener('touchstart', e => { setTouch(); wake(); if (isOpen()) return; const t = e.changedTouches[0]; tapId = t.identifier; tapX = t.clientX; tapY = t.clientY; tapT = performance.now(); if (G.input.precise) moveCursor(t); if (camId === null) { camId = t.identifier; cmx = t.clientX; cmy = t.clientY; } e.preventDefault(); }, { passive: false });
  const hold = (id, on, off) => { const b = $(id); b.addEventListener('touchstart', e => { setTouch(); wake(); on(); b.classList.add('on'); e.preventDefault(); e.stopPropagation(); }, { passive: false }); const up = e => { off && off(); b.classList.remove('on'); e.preventDefault(); }; b.addEventListener('touchend', up); b.addEventListener('touchcancel', up); b.addEventListener('mousedown', e => { on(); e.stopPropagation(); }); b.addEventListener('mouseup', () => off && off()); };
  // Build 16.46: the attack button can be pulled. With a blade in your hand, the way you pull it is the way you strike (up is straight ahead of the view). With a
  // bow, or through your own eyes, pulling it turns the view, so that one thumb can draw, aim and loose.
  { const b = $('bAtk'); let id = null, x0 = 0, y0 = 0, lx = 0, ly = 0, off = 0; b.addEventListener('touchstart', e => { const t = e.changedTouches[0]; id = t.identifier; x0 = lx = t.clientX; y0 = ly = t.clientY; clearTimeout(off); G.input.aim = null; }, { passive: true });
    addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier !== id) continue; if (X.pullsView?.()) { G.input.camDX += (t.clientX - lx) * 1.2; G.input.camDY += (t.clientY - ly) * 1.2; } else if (Math.hypot(t.clientX - x0, t.clientY - y0) > 20) G.input.aim = -Math.atan2(t.clientX - x0, y0 - t.clientY); lx = t.clientX; ly = t.clientY; } }, { passive: true });
    const up = e => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; off = setTimeout(() => { G.input.aim = null; }, 260); } }; b.addEventListener('touchend', up); b.addEventListener('touchcancel', up); }
  hold('bAtk', () => { tAtk = true; tap.atk = 1; }, () => { tAtk = false; }); hold('bBlk', () => { tAlt = true; }, () => { tAlt = false; }); hold('bCast', () => { tap.cast = 1; tCast = true; }, () => { tCast = false; }); hold('bJmp', () => { tap.jump = 1; tJmp = true; }, () => { tJmp = false; }); hold('bSnk', () => { tap.sneak = 1; }); hold('bLock', () => Gm.toggleLock()); hold('bRoll', () => { tap.roll = 1; });
  $('bAtk').innerHTML = icon('sword'); $('bBlk').innerHTML = icon('shield'); $('bCast').innerHTML = icon('spark'); $('bJmp').innerHTML = icon('up'); $('bSnk').innerHTML = icon('sneak'); $('bLock').innerHTML = icon('target'); $('bRoll').innerHTML = icon('roll'); { const d = $('bDual'); if (d) { d.innerHTML = icon('spark') + icon('spark'); d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); X.dualToggle?.(); }); } } $('menuB').innerHTML = icon('menu');
  $('menuB').addEventListener('click', () => { wake(); X.menu?.('items'); }); $('prompt').addEventListener('click', e => { if (e.target.closest('[data-nearby]')) X.nearby(); else if (e.target.closest('[data-two]')) X.useTwo?.(); else Gm.interact(); });
  $('hot').addEventListener('click', e => { const b = e.target.closest('button'); if (b) hotUse(+b.dataset.i); });
}

// Nearby lists regular Use targets in front of you. At a crowded stall or
// windowsill, choose the person or the individual action without precision aim.
function nearbyKey(code) {
  if (code === 'KeyN') { close(); return true; }
  if (!['ArrowDown','ArrowUp'].includes(code)) return false;
  const buttons = [...$('modal').querySelectorAll('[data-a="choose"]:enabled')];
  if (buttons.length) {
    const i = buttons.indexOf(document.activeElement);
    const j = i < 0 ? 0 : (i + (code === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length;
    buttons[j].focus();
  }
  return true;
}
const focusTarget = f => f?.ent || f?.ob;
X.nearby = preferred => {
  if (isOpen() || G.creator || G.titleCam) return;
  const list = Gm.nearbyChoices(), cell = G.cell;
  const lead = list.find(f => focusTarget(f) === (preferred || focusTarget(G.focus)));
  if (preferred && !lead) return X.toast?.('Move closer to the goods.');
  if (!list.length) return X.toast?.('Nothing in reach.');
  if (lead) list.unshift(...list.splice(list.indexOf(lead), 1));
  // Keep the aimed target first, then people, then stock and other objects.
  const priority = f => f === lead ? 0 : f.ent || f.peek ? 1 : f.ob?.kind === 'display' ? 2 : 3;
  list.sort((a,b) => priority(a) - priority(b));
  const rows = [], groups = new Map();
  for (const f of list) {
    const info = Gm.focusInfo(f), o = f.ob;
    if (!info) continue;
    // Stack only interchangeable display goods. The price and action are for one.
    const id = o?.kind === 'display' ? o.owner + '/' + o.item + '/' + info.verb :
      f.thing?.k === 'fruit' ? [o.owner,info.name,info.verb,info.val,info.red].join('/') :
      f.peek ? 'peek/' + o.id : focusTarget(f);
    if (groups.has(id)) { groups.get(id).n++; continue; }
    const line = {f, info, n:1};
    rows.push(line);
    groups.set(id,line);
  }
  const body = '<div class="rows">' + rows.map(({info:v,n},i) => {
    const same = rows.some((r,j) => i !== j && v.name === r.info.name && v.verb === r.info.verb);
    let where = '';
    if (same) {
      const p = G.player, o = focusTarget(rows[i].f), dx = o.x-p.x, dz = o.z-p.z;
      const side = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw);
      where = (Math.abs(side)<.2 ? 'Ahead' : side<0 ? 'Left' : 'Right') + ' · ' + Math.hypot(dx,dz).toFixed(1) + ' m';
    }
    const sub = [v.sub, n > 1 ? n + ' in reach' : '', where].filter(Boolean).join(' · ');
    const verb = v.verb === 'Buy' && v.val ? 'Buy · ' + v.val + ' coin' : v.verb;
    return `<button class="row" data-a="choose" data-id="${i}" ${v.verb === 'Seller unavailable' ? 'disabled' : ''}>
      <span class="n">${esc(v.name)}${sub ? '<small>' + esc(sub) + '</small>' : ''}</span>
      <b style="color:var(--${v.red ? 'red' : 'acc'})">${esc(verb)}</b></button>`;
  }).join('') + '</div>';
  const panel = card({title:'Nearby', sub:G.touch ? 'Choose an action' : padActive ? 'D-pad chooses · A confirms · B goes back' : '↑ ↓ Choose · Enter · Esc', cls:'sm', body});
  bind(panel, { choose: d => {
    const row = rows[+d.id];
    if (!row || G.menu !== 'nearby') return;
    close();
    // A vendor may have left or a replacement model loaded. Never substitute
    // another object, a different price or theft for the player's choice.
    const live = cell === G.cell && Gm.nearbyChoices().find(f => focusTarget(f) === focusTarget(row.f) && f.peek === row.f.peek);
    const now = live && Gm.focusInfo(live);
    if (!now || now.verb !== row.info.verb || !!now.red !== !!row.info.red || now.val !== row.info.val)
      return X.toast?.('That choice has changed. Look again.');
    G.focus = live;
    Gm.interact();
  }});
  eAt = null;
  open(panel, {name:'nearby'});
  if (!G.touch) panel.querySelector('[data-a="choose"]:enabled')?.focus();
};

// ---------- HUD ----------
let hotDirty = true, lastFocus = undefined, lastClock = '', fxT = 0, lastW = {}, cmpCtx = null;
export const markHot = () => { hotDirty = true; };
export const MAPN = { halwick: 'Halwick', hollin: 'Little Hollin', graveyard: 'The Old Graveyard', mill: "Haskett's Mill", tower: "Harron's Tower", raid: 'The Gilt Camp', ossuary: 'The Ossuary', folly: "Gharro's Folly", dock: 'Dunmere Dock', stones: 'The Standing Stones', varr: 'The Varr Camp', grael: 'The Grael Traders', sallow: 'The Marsh Lamps', shrine: 'Shrine of the Four', wolfden: 'A Wolf Den', hollowoak: 'The Hollow Oak', mines: 'The Mines under the Waste', islet: "Pearler's Rock", beastgraves: 'The Beast-Graves',
  northgate: 'The North Gate', salt: 'Saltmarrow', gullsend: 'Gullsend', bramble: 'Bramblemoor', cragwick: 'Cragwick', lighthouse: 'The Gullwatch Light', fortkell: 'Fort Kell', fortgrim: 'Fort Grimhold', blackwater: 'Blackwater Cove', shellhome: 'Shellhome', sealrock: 'Seal Rock', gullisle: 'Gull Isle', shoals: 'The Shoals', mourne: 'The Isle of Mourne' , lifthead: 'The Lift-Head', dustwell: 'Dustwell', ironwater: 'Ironwater', deepcut: 'Deepcut', redmesa: 'The Red Mesa', hollow: 'The Hollow', crater: 'The Crater', landing: 'The Landing', stockade: 'The Thorn Stockade', itzala: 'Itzala', moontemple: 'The Moon Temple', apes: 'The Ape Ruins', sunshrine: 'The Sun Shrine', throne: 'The Sunken Throne', ashcircle: 'The Ash Circle', cragholm: 'Cragholm', lastember: 'Last Ember', deepforge: 'Deepforge', hydrashore: 'The Burning Mere', titanseat: "The Titan's Seat"};
export const placeName = k => MAPN[k] || k;
X.found = k => { X.toast(`Found: ${placeName(k)}`, 'quest'); X.sfx?.('quest'); };
const setW = (id, v) => { v = Math.round(clamp(v, 0, 1) * 200) / 2; if (lastW[id] !== v) { lastW[id] = v; $(id).style.width = v + '%'; } };
function drawCompass() {
  const g = cmpCtx || (cmpCtx = $('cmp').getContext('2d')), W = 680, H = 56, p = G.player, head = -G.camYaw, span = 2.2; g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  const xOf = b => W / 2 + angDiff(head, b) / span * W; g.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 16; i++) { const x = xOf(i * Math.PI / 8); if (x < 0 || x > W) continue; if (i % 4 === 0) { g.font = '800 26px ui-rounded,system-ui,sans-serif'; g.fillStyle = i === 0 ? '#ffd45a' : '#fff'; g.fillText('NESW'[i / 4], x, H / 2 + 1); g.fillStyle = 'rgba(255,255,255,.5)'; } else g.fillRect(x - 1.5, i % 2 ? 22 : 16, 3, i % 2 ? 12 : 24); }
  if (!G.cell.outdoor) return; { const wx = xOf(Math.atan2(WIND.x, -WIND.z)); if (wx > 12 && wx < W - 12) { g.strokeStyle = 'rgba(200,236,255,.9)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const y = 9 + k * 6, o = (k - 1) * 3; g.beginPath(); g.moveTo(wx - 10 + o, y); g.quadraticCurveTo(wx + o, y - 4, wx + 10 + o, y); g.stroke(); } } } const mark = (x, z, col, r, ring) => { const d = Math.hypot(x - p.x, z - p.z); if (d < 4) return; const xx = xOf(Math.atan2(x - p.x, -(z - p.z))); if (xx < 8 || xx > W - 8) return; g.beginPath(); g.arc(xx, 44, r, 0, 7); if (ring) { g.strokeStyle = col; g.lineWidth = 3; g.stroke(); } else { g.fillStyle = col; g.fill(); } };
  for (const k in MAPN) { const s = k === 'halwick' ? { x: 0, z: 0 } : G.cell.spots[k]; if (!s) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (S.world.found[k]) { if (d < 260) mark(s.x, s.z, '#fff', 6); } else if (d < 130) mark(s.x, s.z, '#fff', 6, true); }
  for (const m of X.questMarks?.() || []) mark(m.x, m.z, '#ffd45a', 8);
}
function buildHot() {
  hotDirty = false; const n = G.touch ? 4 : 6; let h = '';
  for (let i = 0; i < n; i++) { const s = S.hot[i]; if (!s) { h += `<button data-i="${i}" style="opacity:.45">${G.touch ? '' : `<u>${i + 1}</u>`}</button>`; continue; } const sp = s.t === 'spell', cnt = sp ? '' : R.itemCount(s.id), ic = sp ? ({ blast: 'flame', touch: 'hand', shaping: 'rune', druid: 'paw', necro: 'skull', lamp: 'sun', illusion: 'eye', binding: 'knot', alter: 'alter', conj: 'conj', myst: 'myst' }[SPELLS[s.id].sch]) : itemIcon(s.id);
    h += `<button data-i="${i}" class="${sp && S.spell === s.id ? 'on' : ''}" title="${esc(sp ? SPELLS[s.id].n : ITEMS[s.id].name)}">${G.touch ? '' : `<u>${i + 1}</u>`}${icon(ic, sp ? 'color:#2d7fd3' : '')}${cnt !== '' ? `<b>${cnt}</b>` : ''}</button>`; }
  $('hot').innerHTML = h; $('bRoll').classList.remove('hide');
}
X.hud = dt => {
  const p = G.player; if (!p) return; setW('bHp', p.hp / R.maxHp()); setW('bMp', p.mp / R.maxMp()); setW('bSt', p.st / R.maxSt());
  const ck = `Day ${dayOf()} · ${fmtTime()}${S.bounty ? ` · Bounty ${S.bounty}` : ''}`; if (ck !== lastClock) { lastClock = ck; $('clock').textContent = ck; }
  const eye = $('eye'); if (X.eyeDraw) X.eyeDraw(eye, p.sneak); else if (p.sneak) { eye.classList.add('on'); eye.classList.toggle('seen', !!G.detected); eye.textContent = G.detected ? 'SEEN' : 'HIDDEN'; } else eye.classList.remove('on');
  const t = G.lockOn || (p.lastHit && !p.lastHit.dead && !p.lastHit.gone && G.combatT > 0 ? p.lastHit : null), tg = $('tgt'); if (t && !t.dead) { tg.classList.remove('hide'); const nm = (G.lockOn === t ? '◎ ' : '') + t.name; if (tg.dataset.n !== nm) { tg.dataset.n = nm; $('tgtN').textContent = nm; } setW('tgtB', t.hp / t.hpMax); } else tg.classList.add('hide');
  const f = G.focus, more = f?.more && !G.menu && !G.input.precise && !p.carry && !p.swim && !p.boat &&
    !p.ride && !p.glide && !p.climb && !G.cut && !(G.combatT > 0) && !G.lockOn && !G.busk && !G.fishing;
  const pad = padActive && !G.touch;
  const fk = f ? (pad ? 'pad-' : '') + (more ? 'more-' : '') + (f.ent ? f.ent.id + (f.ent.dead ? 'd' : '') + (p.sneak ? 's' : '') : (f.ob.id || f.ob.cid || f.ob.name) + (f.ob.kind === 'display' ? Gm.focusInfo(f).verb : '') + (f.ob.gone ? 'g' : '')) + '|' + (G.menu ? 1 : 0) : 'none' + (G.menu ? 1 : 0);
  const pr = $('prompt'); if (fk !== lastFocus || (f && (G.time * 2 | 0) !== (lastW.pt | 0))) { lastFocus = fk; lastW.pt = G.time * 2; const info = !G.menu && Gm.focusInfo(f); if (!info) pr.classList.add('hide'); else { pr.classList.remove('hide'); pr.classList.toggle('red', !!info.red); pr.classList.toggle('two', !!(info.two && G.touch)); const html = `<b>${esc(info.name)}</b><span>${G.touch ? '' : pad ? '<kbd>X</kbd>' : '<kbd>E</kbd>'}<em>${esc(info.verb)}</em>${info.two && !G.touch ? ` · <kbd>hold ${pad ? 'X' : 'E'}</kbd><em>${esc(info.two)}</em>` : ''}${f?.precise && !G.touch && !f.tooFar && info.verb!=='Move closer' ? ` · <kbd>${pad ? 'Y' : 'I'}</kbd> Examine` : ''}${f?.precise && canReturn(f.ob) ? ` · <kbd>${pad ? 'B' : 'R'}</kbd> Put back` : ''}${info.sub ? ' · ' + esc(info.sub) : ''}${info.val ? ` · worth ${info.val}` : ''}${more ? ` <button class="flat" data-nearby style="font-size:12px;padding:3px 8px;min-height:${G.touch ? 36 : 24}px">${G.touch ? '' : pad ? '<kbd>RB</kbd>' : '<kbd>N</kbd>'}Nearby</button>` : ''}</span>${info.two && G.touch ? `<button data-two>${esc(info.two)}</button>` : ''}`; if (html !== lastW.html || pr.dataset.k !== fk) { lastW.html = html; pr.dataset.k = fk; pr.innerHTML = html; } } } mark(f);
  if (hotDirty) buildHot();
  fxT -= dt; if (fxT <= 0) { fxT = .5; const seen = {}; let h = ''; for (const q of p.fx) { if (seen[q.id]) continue; seen[q.id] = 1; const e = EFFECTS[q.id]; if (!e) continue; h += `<span class="${e.bad ? 'bad' : ''}">${e.n} ${q.t > 60 ? Math.round(q.t / 60) + 'm' : Math.ceil(q.t) + 's'}</span>`; } if (S.lvlReady) h += '<span>Level up ready</span>'; h += X.needChips?.() || ''; if (R.carried() > R.carryMax()) h += '<span class="bad">Overloaded</span>'; if (S.poisoned) h += '<span>Blade poisoned</span>'; $('fxrow').innerHTML = h; hotDirty = true; }
  drawCompass(); updateBubbles(dt);
};
// a small gold mark over what you would use, so that you can tell which of several things is meant
let dot = null; function mark(f) { const o = f?.ob; if (!o || G.menu || o.y == null) { if (dot && !dot.hidden) dot.hidden = true; return; } if (!dot) { dot = el('<i id="useDot"></i>'); $('hud').appendChild(dot); } const h = f.thing ? Math.min(o.h, 2.1) + .12 : o.kind === 'display' || o.sill ? .2 : o.kind === 'item' ? .34 : o.kind === 'plant' ? .7 : o.kind === 'door' ? 2.4 : 1.25; _v.set(o.x, (o.y || 0) + h, o.z).project(G.cam); if (_v.z > 1 || Math.abs(_v.x) > 1 || Math.abs(_v.y) > 1) { dot.hidden = true; return; } dot.hidden = false; dot.style.transform = `translate(${((_v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-_v.y * .5 + .5) * innerHeight).toFixed(1)}px)`; }
export function showHud(on) { $('hud').classList.toggle('hide', !on); }

function showObject() {
  const selection=inspectTarget();
  if (!selection) return;
  const panel=card({title:esc(selection.name),sub:padPointing ? 'Right stick turns · LT and RT zoom' : 'Drag to turn · Scroll to zoom',
    body:'<canvas width="512" height="512" style="display:block;width:min(100%,56vh);height:auto;margin:auto;cursor:grab;touch-action:none;border-radius:14px"></canvas>',
    foot:'<button data-a="out">Zoom out</button><button data-a="in">Zoom in</button><button data-a="reset">Reset</button><button data-a="close">Done</button>'});
  panel.style.width='min(540px,96vw)';
  if (selection.mark) {
    const label=panel.querySelector('header small');
    label.textContent='Turn it over and zoom in';
    selection.onRead=visible=>{
      if (visible) readMark(selection.mark);
      label.textContent=visible ? selection.mark.text+' · Recorded in Journal' : 'Turn it over and zoom in';
    };
  }
  let view;
  try { view=examine(panel.querySelector('canvas'),selection); }
  catch (err) { console.warn(err); X.toast('Unable to open the model viewer.','warn'); return; }
  bind(panel,{out:()=>view.zoom(.8),in:()=>view.zoom(1.25),reset:view.reset});
  G.focus=null;
  $('prompt').classList.add('hide');
  const cursor=$('objectCursor');
  if (cursor) cursor.hidden=true;
  inspecting = view;
  open(panel,{name:'examine',onClose:()=>{ inspecting=null; view.dispose(); }});
}

// The normal key and lockpick routes remain available without the clues.
X.deskCode=(o,unlock,pickLock)=>{
  const panel=card({title:esc(o.name),sub:'Four brass wheels',cls:'sm',
    body:'<p>Two pairs of figures. The first ledger is marked I, the second II.</p>'+
      '<p class="dim" data-entry aria-live="polite" style="letter-spacing:8px;font-size:24px"></p>'+
      '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">'+
      [...'1234567890'].map(d=>'<button data-a="digit" data-id="'+d+'">'+d+'</button>').join('')+
      '</div><p data-hint>Check the notes in your journal if you need a reminder.</p>',
    foot:'<button data-a="pick">Pick lock</button><button data-a="clear">Clear</button><button data-a="try">Try</button>'});
  let digits='';
  const refresh=()=>{panel.querySelector('[data-entry]').textContent=digits.padEnd(4,'·');};
  refresh();
  bind(panel,{
    digit:d=>{if(digits.length<4) digits+=d.id;refresh();},
    clear:()=>{digits='';refresh();},
    pick:()=>{close();pickLock();},
    try:()=>{
      if(digits==='4729'){close();unlock();return;}
      panel.querySelector('[data-hint]').textContent='The drawer stays shut.';
      digits='';refresh();
    }
  });
  open(panel,{name:'deskCode'});
};
