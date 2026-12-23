// Runs the bot once and says where the gold came from and went, water, colors and food by sea.
// node probe-const.mjs seed step years [--nohalls --noshows --noships --onecistern --stop]
import { play } from './bot-const.mjs';
import { CONST as A0 } from '../mortar/js/ages/const-game.js'; import { Game, allAt } from '../mortar/js/sim.js';
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), o = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => [a.slice(2), true]));
const [seed = 'a', lvl = '2', yrs = '40'] = args, L = +lvl;
const G = Game.fresh(A0, { seed, map: { size: 1, water: 2, hills: 2, forest: 2, soil: 2, stone: 2, wild: 2 }, place: 'const', sl: allAt(L), uid: 'bot' });
const LUX = ['silk', 'goldw', 'glass', 'purple'], led = {}, add = (k, v) => { led[k] = (led[k] || 0) + v; };
const wrap = (name, key) => { const f = G[name].bind(G); G[name] = (...a) => { const m = G.S.m, r = f(...a); const d = G.S.m - m; if (d) add(typeof key === 'function' ? key(a, d) : key, d); return r; }; };
wrap('gain', a => LUX.includes(a[0]) ? 'worktax_lux' : 'worktax'); wrap('deal', (a, d) => d > 0 ? (LUX.includes(a[1]) ? 'sell_lux' : 'sell:' + a[1]) : 'buy'); wrap('fill', a => LUX.includes(a[0].g) ? 'contract_lux' : 'contract'); wrap('answer', 'asked'); wrap('show', 'shows'); wrap('upgrade', 'upgrade'); wrap('build', 'build'); wrap('sail', 'fleet'); wrap('claim', 'claim'); wrap('checkTasks', 'tasks'); wrap('nikaDo', 'nika'); wrap('goldsmith', 'goldsmithgold');
{ const lm = G.liveMore.bind(G); G.liveMore = d => { const m = G.S.m; lm(d); add('coin_alms', G.S.m - m); }; const f = G.live.bind(G); G.live = d => { const m = G.S.m, c0 = led.coin_alms || 0, k = G.S.keep || 0; f(d); const net = G.S.m - m - ((led.coin_alms || 0) - c0); add('keep', -(G.S.keep || 0) * d); add('hometax', net + (G.S.keep || 0) * d); }; }
const t0 = Date.now(), r = play(seed, L, +yrs, 'const', { ...o, G, stop: !!o.stop }), S = G.S;
for (const h of r.H) if (h.y % 2 === 0 || h.y === 3) console.log(`y${h.y} pop ${h.pop} m ${h.m} mood ${h.mood} B ${h.blue} G ${h.green} wat ${h.wat}/${h.cap} fav ${h.fav} pal ${h.pal} keys ${h.keys}${h.led ? ' | ' + h.led : ''}`);
const inc = Object.entries(led).filter(([k, v]) => v > 0), tot = inc.reduce((s, [, v]) => s + v, 0), lux = inc.filter(([k]) => /lux/.test(k)).reduce((s, [, v]) => s + v, 0);
console.log('won', r.won, 'pop', G.pop, 'work', r.first.work, 'dry', r.ev.dry || 0, 'starved', r.ev.starved || 0, 'early', r.ev.early || 0, 'nikas', S.c.nikas || 0, 'revolts', r.ev.revolt || 0, 'fights', r.ev.fights || 0, 'err', r.err, r.bad.join(), Math.round((Date.now() - t0) / 1000) + 's');
console.log('first', JSON.stringify(r.first));
console.log('gold', JSON.stringify(Object.fromEntries(Object.entries(led).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(v)]))), 'lux share', (lux / tot).toFixed(2));
const food = ['wheat', 'greens', 'fish', 'cheese'].reduce((s, k) => s + (S.c[k] || 0), 0); console.log('sea share', ((S.c.landed || 0) / food).toFixed(2), 'by period', r.sea.join(' '), 'water use', Math.round(G.useAll), 'cist', S.b.filter(b => b.k === 'cistern').length, 'halls', S.b.filter(b => b.k === 'hall').length, 'shows', S.c.shows || 0);
console.log('lv', [0, 1, 2, 3, 4].map(l => S.b.filter(b => b.k === 'home' && b.lv === l).length).join(), 'inc', (S.inc || 0).toFixed(1), 'keep', (S.keep || 0).toFixed(1), 'fleet', S.fleet, 'idle', G.idle);
