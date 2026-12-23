// a good city up to year 6, left alone until year 16, then looked after again
import { play } from './bot-sumer.mjs';
for (const l of [0, 2, 4]) { const r = play('a', l, 30, 'ur', { quit: 6, back: 16 }); console.log('L' + l); for (const h of r.H) if (h.y >= 5 && h.y % 2 === 0 || h.y === 17) console.log(' y', h.y, 'pop', h.pop, 'mood', h.mood, 'food', h.food, 'salt', h.salt, 'dry', h.dry + '/' + h.fields, 'ruin', h.ruin, 'bonds', h.bonds); console.log(' err', r.err, r.bad.join()); }
