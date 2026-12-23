// node sweep-sumer.mjs seeds steps place years  -> one line per run
import { play } from './bot-sumer.mjs';
const [seeds = 'abcd', steps = '2', pl = 'ur', yrs='60'] = process.argv.slice(2);
for (const l of steps) for (const s of seeds) { const r = play(s, +l, +yrs, pl, { stop: 1 }); const at = y => r.H.find(h => h.y === y) || {}; const pre = r.H.filter(h => !r.won || h.y <= r.won); console.log(pl, 'L' + l, s, 'won', r.won, 'ks', r.won ? (pre.at(-1).keys) : r.keys, 'pop', [2,5,8,12,16,20,25,30,40,50].map(y => at(y).pop ?? '-').join(' '), 'm', [2,5,8,12,16,20,25,30,40,50].map(y => at(y).m ?? '-').join(' '), 'mood', [2,5,8,12,16,20,25].map(y => at(y).mood ?? '-').join(' '), 'maxm', Math.max(...pre.map(h=>h.m)), 'st', r.ev.starved || 0, 'early', r.ev.early||0, 'err', r.err, r.bad.join()); }
