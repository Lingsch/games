// Fourfold: what a skill's card says. Always written from the same line the battle runs.
import { describe, parse } from './dsl.js'; import { node, BRANCH } from './tree.js'; import { RES, KNAME, cap, num } from './core.js'; import { LVP, LVH } from './build.js';
const memo = new Map();
export const sigOf = (cls, p) => p.length >= 3 ? node(cls, p.slice(0, 3)) : null; export const sigFx = (cls, p) => { const s = sigOf(cls, p); return s ? parse(s.code).acts.find(a => !a.quiet)?.fx : null; };
export function tell(cls, p) { const id = cls[0] + p.join(''); let t = memo.get(id); if (t) return t; const n = node(cls, p), deep = p.length > 3; t = describe(n.code, { sig: deep ? sigOf(cls, p).n : null, sigFx: deep ? sigFx(cls, p) : null, res: RES[cls] }); if (p.length === 3) t = t.replace(/After its signature ability/g, 'After it'); memo.set(id, t); return t; }
export const stepUp = l => l < 2 ? '' : `+${Math.round((LVP[l] / LVP[l - 1] - 1) * 100)}% power, +${Math.round((LVH[l] / LVH[l - 1] - 1) * 100)}% health`;
export function baseLine(cls, b) { const q = BRANCH[cls][b]; return [q.melee ? 'Fights up close' : `Range ${num(q.rng)}`, `${num(q.hp)} health`, q.block > 1 ? `holds ${q.block}` : null, `${KNAME[q.kind]} damage`].filter(Boolean).join(', '); }
export const RESN = { fighter: 'Rage builds from blows given and taken', rogue: 'Combo points come one to a hit', mage: 'Mana comes back by itself', healer: 'Faith comes from healing' };
