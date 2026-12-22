import { play } from './bot.mjs'; import { buildName } from '../fourfold/js/tree.js';
const seed = +(process.argv[2] || 1), diff = process.argv[3] || 'normal'; const t0 = performance.now(); const r = play({ seed, diff, map: process.argv[4] || 'bend' }); const ms = performance.now() - t0;
for (const h of r.hist) console.log(Array.isArray(h) ? h.join('\t') : h); const B = r.B;
console.log('over', B.over, 'keep', B.keep, 'wave', B.wave, 'sim s', Math.round(B.t), 'ms', Math.round(ms)); for (const h of B.heroes) console.log(h.cls.padEnd(8), h.path.join(''), buildName(h.cls, h.path).padEnd(22), 'lvl', h.lvl, 'dmg', Math.round(h.dmg), 'heal', Math.round(h.healed), 'took', Math.round(h.took), 'kills', h.kills, 'falls', h.falls);
console.log(JSON.stringify(B.log), JSON.stringify(B.combosSeen));
