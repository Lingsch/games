import fs from 'fs'; const L = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
for (const o of L) console.log(`${o.pl.padEnd(8)}${o.l} ${o.s} won ${String(o.won).padStart(5)} pop ${o.pop.map(v => String(v).padStart(4)).join('')} min ${o.min} m30 ${o.m30} mood ${o.mood.join('/')} st3 ${o.starve3}${o.bad.length ? ' BAD ' + o.bad : ''}${o.err ? ' ERR' : ''}`);
