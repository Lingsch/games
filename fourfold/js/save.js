// Fourfold: what is kept between visits. One line for the player, one for the run in progress.
export const BUILD = '1.2';
const K = 'fourfold.me', R = 'fourfold.run', E = 'fourfold.endless';
export const OPT = { music: 60, sound: 80, nums: 'all', names: true, combos: true, shake: true, few: false, calm: false, sharp: 100, auto: false, speed: 1, tips: true, big: false, chokes: true, arrows: true, autoLevel: true, quick: false, nopause: false, hide: true, made: true, gloss: true };
const blank = () => ({ v: 1, xp: 0, wins: 0, runs: 0, fold: 0, best: {}, bestE: {}, opt: { ...OPT }, builds: [], seen: {}, foes: {}, combos: {}, items: {}, tips: {}, last: { diff: 'normal', fold: 0, adv: {} }, stats: { waves: 0, kills: 0, bosses: 0, time: 0 } });
const get = k => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch { return null; } }, put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export let me = blank();
export const KEYS = [K, R, E];
export async function load() { try { if (window.RodSync) await window.RodSync.start({ game: 'fourfold', keys: KEYS }); } catch { } const m = get(K), b = blank(); me = m ? { ...b, ...m, opt: { ...b.opt, ...(m.opt || {}) }, last: { ...b.last, ...(m.last || {}) } } : b; try { window.RodSync?.arm?.(); } catch { } return me; }
let wait = 0; export const keep = () => { clearTimeout(wait); wait = setTimeout(() => put(K, me), 250); }; export const keepNow = () => put(K, me);
export const runs = { get: () => get(R), put: r => put(R, r), end: () => put(R, null), getE: () => get(E), putE: r => put(E, r), endE: () => put(E, null) };
// skills found: each class has its own list of path ids, kept short
export const found = id => !!me.seen[id]; export function find(id) { if (me.seen[id]) return false; me.seen[id] = 1; keep(); return true; }
export function wipe() { for (const k of KEYS) put(k, null); me = blank(); }
// builds taken all the way to level 5 at least once
export const finished = () => { let n = 0; for (const k in me.seen) if (k.length === 6 && me.seen[k] > 1) n++; return n; };
