// node run.mjs out.jsonl years place:step:seed ...  one game each, appended as json
import { play } from './bot.mjs'; import fs from 'fs';
const [out, y, ...jobs] = process.argv.slice(2);
for (const j of jobs) { const [pl, l, s] = j.split(':'), r = play(s, +l, +y, pl); let bad = []; const S = r.G.S; for (const [k, v] of Object.entries(S.g)) if (!(v >= -1e-9)) bad.push(k + '=' + v); if (!(S.pop >= 0) || !(S.m >= 0)) bad.push('pop/m ' + S.pop + ' ' + S.m);
  const at = n => r.H[n]?.pop ?? '-', o = { pl, l: +l, s, won: r.won, err: r.err, pop: [2, 5, 8, 12, 16, 20, 25, 30].map(at), min: Math.min(...r.H.slice(3).map(h => h.pop)), m30: r.H[30]?.m, mood: [2, 5, 10, 20, 30].map(n => r.H[n]?.mood), starve3: r.starve3, bad: [...bad, ...r.bad] };
  console.log(JSON.stringify(o)); fs.appendFileSync(out, JSON.stringify(o) + '\n'); }
