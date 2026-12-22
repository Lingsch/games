// Fourfold: a hero's picks, turned into one compiled build the battle can run.
import { parse, fit } from './dsl.js';
import { BRANCH, node, balOf } from './tree.js';
import { RES } from './core.js';
export const LVP = [0, 1, 1.34, 1.8, 2.45, 3.4], LVH = [0, 1, 1.3, 1.7, 2.25, 3];
export const COST = [60, 80, 120, 175, 270];
export const codesOf = (cls, path) => path.map((_, i) => node(cls, path.slice(0, i + 1)));
const add = (o, q) => { for (const k in q) { if (k === 'add' || k === 'hit') (o[k] ||= []).push(...q[k]); else if (k === 'kind') o.kind = q.kind; else o[k] = (o[k] || 0) + q[k]; } };
// extra: lines from relics, gear, potions, folds that apply to this hero
export function compile(cls, path, extra = []) {
  const N = codesOf(cls, path), b = BRANCH[cls][path[0]], o = { cls, path: path.slice(), lvl: path.length, b, nodes: N, stats: [], auras: [], withers: [], acts: [], trigs: {}, flags: {}, base: {}, sig: null, res: RES[cls] }, sigm = {};
  const eat = (code, name, tier) => { const p = parse(code); o.stats.push(...p.stats); o.auras.push(...p.auras); o.withers.push(...p.withers); for (const a of p.acts) { const q = { ...a, name: a.quiet ? null : name, tier, t: a.cd * .35, m: null }; if (tier === 3 && !o.sig) { o.sig = q; q.sig = true; } o.acts.push(q); }
    for (const t of p.trigs) (o.trigs[t.ev] ||= []).push({ ...t, name, tier, left: 0 }); if (p.base) add(o.base, p.base); if (p.sig) add(sigm, p.sig); for (const f in p.flags) o.flags[f] = Math.max(o.flags[f] || 0, p.flags[f]); };
  N.forEach((n, i) => eat(n.code, n.n, i + 1)); for (const x of extra) eat(x.code, x.n, 0);
  if (o.sig) { const sm = fit(o.sig.fx, sigm); o.sig.m = sm; if (sm.kind) o.sig.kind = sm.kind; o.sig.cd *= Math.max(.25, 1 + (sigm.cd || 0) / 100); o.sig.cost = Math.max(0, Math.round(o.sig.cost * (1 + (sigm.cost || 0) / 100))); if (sm.add) o.sig.fx = o.sig.fx.concat(sm.add); }
  else if (Object.keys(sigm).length) o.sigm = sigm;
  o.acts.sort((a, b) => (b.tier === 5) - (a.tier === 5) || (b.sig ? 1 : 0) - (a.sig ? 1 : 0) || b.cd - a.cd);
  o.bal = balOf(cls, path); o.nth = Object.keys(o.trigs).filter(k => k.startsWith('nth')).map(k => [+k.slice(3), k]); return o; }
