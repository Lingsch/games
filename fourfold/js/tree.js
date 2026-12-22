// Fourfold: the skill trees, read from the sixteen branch files. node(cls, [2, 0, 3]) is the third pick of that road.
import { CAPS, CHAMP } from './caps.js';
import { CLS, hash } from './core.js';
import f0 from './tree/f0.js'; import f1 from './tree/f1.js'; import f2 from './tree/f2.js'; import f3 from './tree/f3.js';
import r0 from './tree/r0.js'; import r1 from './tree/r1.js'; import r2 from './tree/r2.js'; import r3 from './tree/r3.js';
import m0 from './tree/m0.js'; import m1 from './tree/m1.js'; import m2 from './tree/m2.js'; import m3 from './tree/m3.js';
import h0 from './tree/h0.js'; import h1 from './tree/h1.js'; import h2 from './tree/h2.js'; import h3 from './tree/h3.js';
import { fxs } from './dsl.js'; import { BAL } from './balance.js';
export const BRANCH = {
  fighter: [{ kind: 'phys', pw: 8, af: 1, int: 1.15, rng: 1.45, melee: 1, hp: 430, arm: 45, ward: 20, block: 4, threat: 4, shot: 'swing' }, { kind: 'phys', pw: 10, af: 1.1, int: .95, rng: 1.5, melee: 1, n: 2, hp: 330, arm: 15, ward: 5, block: 2, threat: 2, shot: 'swing' }, { kind: 'phys', pw: 8.5, af: 1.05, int: 1.1, rng: 1.7, melee: 1, hp: 345, arm: 25, ward: 15, block: 2, threat: 2, shot: 'swing' }, { kind: 'phys', pw: 10, af: .95, int: .75, rng: 1.6, melee: 1, hp: 315, arm: 25, ward: 10, block: 2, crit: 12, threat: 1.8, shot: 'swing' }],
  rogue: [{ kind: 'phys', pw: 10, af: .95, int: .55, rng: 2.7, melee: 1, hp: 175, arm: 5, ward: 5, dodge: 15, block: 1, crit: 22, threat: .5, shot: 'stab' }, { kind: 'phys', pw: 10, af: 1.35, int: .9, rng: 4.6, hp: 165, arm: 0, ward: 0, block: 1, crit: 10, threat: .7, shot: 'arrow', vel: 15 }, { kind: 'poison', pw: 10, af: .55, int: .8, rng: 3.6, hp: 180, arm: 0, ward: 10, block: 1, threat: .8, shot: 'dart', vel: 13 }, { kind: 'phys', pw: 10, af: .9, int: 1.05, rng: 3.4, hp: 190, arm: 5, ward: 5, dodge: 8, block: 1, threat: .8, splash: 55, sr: .9, shot: 'bomb', vel: 8 }],
  mage: [{ kind: 'fire', pw: 11.5, af: 1.55, int: 1.4, rng: 3.7, hp: 140, arm: 0, ward: 15, block: 1, threat: .9, splash: 45, sr: 1, shot: 'fire', vel: 9 }, { kind: 'frost', pw: 11, af: 1.1, int: 1.15, rng: 3.5, hp: 155, arm: 5, ward: 15, block: 1, threat: .8, shot: 'ice', vel: 11 }, { kind: 'storm', pw: 11, af: 1, int: 1.25, rng: 3.8, hp: 140, arm: 0, ward: 15, block: 1, threat: .9, chain: 2, shot: 'zap', vel: 60 }, { kind: 'arcane', pw: 11.5, af: 2.1, int: 1.5, rng: 4.3, hp: 140, arm: 0, ward: 20, block: 1, threat: .8, shot: 'arc', vel: 10 }],
  healer: [{ kind: 'holy', pw: 9.5, af: 1.9, int: 1.35, rng: 3.8, hp: 185, arm: 5, ward: 20, block: 1, threat: .6, style: 'heal', shot: 'light', vel: 10 }, { kind: 'poison', pw: 9.5, af: 1.9, int: 1.3, rng: 3.6, hp: 215, arm: 10, ward: 15, block: 1, threat: .6, style: 'hot', shot: 'seed', vel: 9 }, { kind: 'arcane', pw: 9.5, af: 1.5, int: 1.5, rng: 3.1, hp: 190, arm: 5, ward: 15, block: 1, threat: .5, style: 'song', shot: 'note', vel: 9 }, { kind: 'shadow', pw: 10, af: 1.25, int: 1.1, rng: 3.7, hp: 175, arm: 0, ward: 20, block: 1, threat: .7, drain: .75, shot: 'dark', vel: 10 }],
};
const SRC = { fighter: [f0, f1, f2, f3], rogue: [r0, r1, r2, r3], mage: [m0, m1, m2, m3], healer: [h0, h1, h2, h3] };
// a branch file: "# name | glyph | code", then "= key: ending of its own", then "> second pick", ">> third pick (the signature)", "- fourth pick | code | Fifth:ending, Fifth:ending, ..."
function read(src, cls, bi) { const own = {}; let root = null, a = null, b = null; for (const raw of src.split('\n')) { const l = raw.trim(); if (!l) continue; const S = l.replace(/^(#|=|>>|>|-)\s*/, '').split('|').map(s => s.trim()); if (l[0] === '#') { root = { n: S[0], g: S[1], code: S[2], kids: [] }; continue; } if (l[0] === '=') { const i = l.indexOf(':'); own[l.slice(1, i).trim()] = l.slice(i + 1).trim(); continue; }
    if (l.startsWith('>>')) { b = { n: S[0], g: S[1], code: S[2], kids: [] }; a.kids.push(b); continue; } if (l[0] === '>') { a = { n: S[0], g: S[1], code: S[2], kids: [] }; root.kids.push(a); continue; }
    const n = { n: S[0], g: b.g, code: S[1], kids: [] }; for (const q of S[2].split(',')) { const i = q.lastIndexOf(':'), key = q.slice(i + 1).trim(); n.kids.push({ n: q.slice(0, i).trim(), cap: key, g: b.g }); } b.kids.push(n); }
  const K = BRANCH[cls][bi].kind, [ch, mi] = CHAMP[cls]; root.kids.forEach((A, i) => A.kids.forEach((B, j) => B.kids.forEach((C, k) => C.kids.forEach((D, l) => { let code = own[D.cap] ?? CAPS[D.cap]; if (!code) throw Error(`${cls} ${root.n}/${A.n}/${B.n}/${C.n}/${D.n}: no ending "${D.cap}"`); code = code.replace(/\$K/g, K).replace(/\$C/g, ch).replace(/\$M/g, mi); if (!/\bsig\b/.test(code)) code += `; sig +dmg${10 + (k * 4 + l) % 5 * 5}`; D.code = code; })))); return root; }
export const TREE = {}; for (const c of CLS) TREE[c] = SRC[c].map((s, i) => read(s, c, i));
for (const c of CLS) for (const b of BRANCH[c]) if (b.add) b.add = fxs(b.add)[0].rd;
export function node(cls, p) { let n = TREE[cls][p[0]]; for (let i = 1; i < p.length; i++) n = n.kids[p[i]]; return n; }
export const kids = (cls, p) => p.length ? p.length >= 5 ? [] : node(cls, p).kids : TREE[cls];
export const pathId = (cls, p) => cls[0] + p.join('');                       // f0213: short and steady, used by saves, the codex and the balance table
export const fromId = id => [CLS.find(c => c[0] === id[0]), [...id.slice(1)].map(Number)];
export const buildName = (cls, p) => p.length ? node(cls, p).n : '';
export const indexOf = p => p.reduce((s, v) => s * 4 + v, 0);
// how strong each build came out in the test fights, evened up: one character a build, 'P' is 1.00 and each step is 4%
export const balOf = (cls, p) => { const s = BAL[cls]?.[p.length]; if (!s) return 1; const ch = s.charCodeAt(indexOf(p)); return ch ? Math.pow(1.04, ch - 80) : 1; };
