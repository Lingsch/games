// node sweep-rome.mjs seeds steps place years [--free] [--slaves=0.2] -> one line per run, stopping at the win
import { play } from './bot-rome.mjs';
const a = process.argv.slice(2).filter(q => !q.startsWith('--')), opt = Object.fromEntries(process.argv.slice(2).filter(q => q.startsWith('--')).map(q => { const [k, v] = q.slice(2).split('='); return [k, v === undefined ? true : +v]; }));
const [seeds = 'abcd', steps = '2', pl = 'rome', yrs = '64'] = a, Y = [2, 5, 8, 12, 16, 20, 25, 30, 40, 50];
for (const l of steps) for (const s of seeds) {
  const t0 = Date.now(), r = play(s, +l, +yrs, pl, { stop: 1, ...opt }), at = y => r.H.find(h => h.y === y), col = f => Y.map(y => at(y) ? f(at(y)) : '-').join(' '), last = r.H.at(-1), hs = r.H.filter(h => h.y >= 2);
  console.log(pl, 'L' + l, s, 'won', r.won, 'ks', r.keys, '| pop', col(h => h.pop), '| m', col(h => h.m), '| mood', col(h => h.mood), '| ship%', col(h => h.ship), '| crowd', col(h => h.crowd), '| idle%', col(h => Math.round(100 * h.idle / Math.max(1, h.adults))), '| maxm', Math.max(...hs.map(h => h.m)), 'spr', last.spr, 'homes', last.homes, 'pipes', last.pipes, 'st', r.ev.starved || 0, 'early', r.ev.early || 0, 'collapse', r.ev.collapse || 0, 'shack', r.ev.homeburned || 0, 'plot', r.first.plot ?? '-', 'revolt', r.ev.revolt || 0, 'riot', r.ev.riot || 0, 'err', r.err, r.bad.join(), Math.round((Date.now() - t0) / 1000) + 's');
}
