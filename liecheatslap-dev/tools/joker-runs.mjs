// Full runs, including ordinary sales and trades. Given for free before the first deal.
// node tools/joker-runs.mjs out.jsonl [seed count] [worker count] [game:id,...]
// [game,id,seed,won,tables won,spent,still owned,last bank value or null]
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import fs from 'node:fs';
import {GAMES} from '../src/core/index.js';
import {simulate} from './advanced.mjs';

if(isMainThread){
  const [file,count='20',threads='6',filter='']=process.argv.slice(2);
  if(!file||![count,threads].every(n=>Number.isSafeInteger(+n)&&+n>0))throw Error('Expected new output file and positive integer counts');
  const tasks=[],sel=new Set(filter.split(',').filter(Boolean));
  for(const [game,g] of Object.entries(GAMES))for(const id of ['-',...Object.keys(g.jokers)]){
    if(id==='-'||!sel.size||sel.has(game)||sel.has(game+':'+id))tasks.push([game,id,+count]);
  }
  fs.writeFileSync(file,'',{flag:'wx'});
  const start=Date.now();
  let next=0,done=0;
  for(let w=0;w<+threads;w++){
    const worker=new Worker(new URL(import.meta.url));
    const send=()=>next<tasks.length ? worker.postMessage(tasks[next++]) : worker.terminate();
    worker.on('message',rows=>{
      fs.appendFileSync(file,rows.map(r=>JSON.stringify(r)+'\n').join(''));
      done++;
      if(done%10===0 || done===tasks.length)console.log(done,tasks.length,Math.round((Date.now()-start)/1000)+'s');
      send();
    });
    send();
  }
}else parentPort.on('message',([game,id,count])=>{
  const rows=[];
  for(let n=0;n<count;n++){
    const seed='CARRY27/'+n;
    let key;
    const {s}=simulate({game,seed,deck:'standard',heart:1,start:run=>{if(id!=='-')key=run.addJoker(id).key;}});
    if(!['won','lost'].includes(s.phase))throw Error('Incomplete run '+game+'/'+id+'/'+seed);
    const kept=s.jokers.find(j=>j.key===key);
    rows.push([game,id,seed,+(s.phase==='won'),s.stats.rounds,s.stats.spent,!!kept,kept?.state?.n??null]);
  }
  parentPort.postMessage(rows);
});
