// One row per strategy, deck and difficulty. Seed order is fixed across decks.
import fs from 'node:fs';
const rows=new Map();
for(const line of fs.readFileSync(process.argv[2],'utf8').split('\n').filter(Boolean)){
  const [g,d,h,k,seed,win,gate,round,why]=JSON.parse(line);
  if(win==null)throw Error(line);
  const key=[g,d,h,k].join('/');
  if(!rows.has(key))rows.set(key,[]);
  const results=rows.get(key), i=+seed.match(/\d+$/)[0];
  if(results[i])throw Error('Duplicate '+key+seed);
  results[i]=[win,gate,round,why];
}
for(const [k,r] of rows) {
  if(r.filter(Boolean).length!==r.length)throw Error('Missing seed at '+k);
  const why=[...new Set(r.map(a=>a[3]))];
  const bytes=Buffer.from(r.flatMap(([w,g,h,y])=>[w*100+g*3+h,why.indexOf(y)]));
  console.log('SEEDS '+JSON.stringify([k,why,bytes.toString('base64')]));
}
