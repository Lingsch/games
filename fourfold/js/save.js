// Fourfold: what is kept between visits. One line for the player, one for the run in progress.
export const BUILD = '1.4';
const K = 'fourfold.me', R = 'fourfold.run', E = 'fourfold.endless';
export const OPT = { music: 60, sound: 80, nums: 'all', names: true, combos: true, shake: true, few: false, calm: false, sharp: 100, auto: false, speed: 1, tips: true, big: false, chokes: true, arrows: true, autoLevel: true, quick: false, nopause: false, hide: true, made: true, gloss: true };
const blank = () => ({ v: 2, xp: 0, wins: 0, runs: 0, fold: 0, best: {}, bestE: {}, opt: { ...OPT }, builds: [], sk: {}, done: [], foes: {}, combos: {}, items: {}, tips: {}, last: { diff: 'normal', fold: 0, adv: {} }, stats: { waves: 0, kills: 0, bosses: 0, time: 0 } });
const get = k => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch { return null; } }, put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export let me = blank();
export const KEYS = [K, R, E];
export async function load() { doneSet = null; try { if (window.RodSync) await window.RodSync.start({ game: 'fourfold', keys: KEYS }); } catch { } const m = get(K), b = blank(); if (m && !(m.v >= 2)) { /* the trees of build 1.4 are new: what was learned and saved in the old ones has no place in them */ delete m.seen; if (m.builds?.length) m.old = 1; m.builds = []; m.v = 2; } me = m ? { ...b, ...m, opt: { ...b.opt, ...(m.opt || {}) }, last: { ...b.last, ...(m.last || {}) } } : b; try { window.RodSync?.arm?.(); } catch { } return me; }
let doneSet = null, wait = 0; export const keep = () => { clearTimeout(wait); wait = setTimeout(() => put(K, me), 250); }; export const keepNow = () => put(K, me);
export const runs = { get: () => get(R), put: r => put(R, r), end: () => put(R, null), getE: () => get(E), putE: r => put(E, r), endE: () => put(E, null) };
// me.sk: which skills have been met on a card (1) or learned (2). me.done: the finished towers, each road once, the newest last
export const isDone = id => (doneSet ||= new Set(me.done)).has(id); export function finish(id) { if (isDone(id)) return false; doneSet.add(id); me.done.push(id); keep(); return true; }
export function wipe() { for (const k of KEYS) put(k, null); me = blank(); doneSet = null; }
export const finished = () => me.done.length, learned = () => { let n = 0; for (const k in me.sk) if (me.sk[k] > 1) n++; return n; };
