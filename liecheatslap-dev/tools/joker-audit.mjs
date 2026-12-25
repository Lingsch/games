// node tools/joker-audit.mjs output.jsonl [solo=500] [supported=100] [workers=6] [game:id,...] [seed prefix] [gatekeepers=0]
// Same seeds within each scenario. A '-' row is the control, with the test slot empty.
// After each [game, id, scenario, offset] the records are
// [win, score, bet, plays/deals/flips, change in gold at table, joker payment on settlement,
// interest, close reason]. No purchase fee. Use the same command from either version.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import fs from 'node:fs';
import {Run,GAMES} from '../src/core/index.js';
import {markPool} from '../src/core/marks.js';
import {playSlap,PEOPLE} from './bot.mjs';
import {playLie,LIARS,resetAppraisal} from './liebot.mjs';
import {playDeal} from './advanced-cheat.mjs';

const basics = {slap:['jackal_pup','mud_brick'],lie:['stray_dog','limestone_block'],cheat:['lasso','spurs']};
const moves = {slap:['double','ten','sandwich'],lie:['catch','truth','bold'],cheat:['payday','honest','crook']};
function simulate(game,id,build,i,prefix){
  const seed=prefix+(build===2?'BOSS/':build?'ROW/':'')+i;
  const run=Run.start({game,deck:'standard',heart:build===2?3:1,seed,gold:build?14:34});
  const s=run.s;
  s.gate=build?5:3;
  if(build===2){
    s.round=2;
    if(game==='slap')s.gate=6;
    if(game==='lie')s.gate=4;
  }
  run.deal();
  const row=[];
  if(build){
    row.push(...basics[game]);
    for(const k of moves[game]) run.raise(k);
    const marks=markPool(run);
    run.stream('build').sample(s.cards,12).forEach((c,j)=>{
      if(j<8)c.mark=marks[j%marks.length];
      else c.up=j%2?'lapis':'carnelian';
    });
  }
  if(id!=='-'){
    if(['your_own_shadow','fed_crocodile','mimic_ibis','twins'].includes(id)) row.unshift(id);
    else row.push(id);
  }
  // A second copy of a supporting joker is an explicit stacking test.
  for (const k of row) if (!run.addJoker(k)) throw Error('Unknown joker '+k);
  const gold=s.gold,t=run.sit();
  if (game==='lie') {
    resetAppraisal();
    playLie(t,{person:LIARS.sharp,seed});
  } else if(game==='slap') playSlap(t,{person:PEOPLE.sharp,seed});
  else for(let step=0;t.s.phase!=='over';step++){
    if(step>250||!playDeal(t,'standard'))throw Error('Cannot finish deal');
  }
  const r=t.result(),settled=run.settle();
  const paid=why=>settled.lines.filter(l=>l.why===why).reduce((a,l)=>a+l.amount,0);
  return [+r.won,r.score,r.bet,game==='cheat'?t.s.deal:r.dealt,r.gold-gold,paid('joker'),paid('interest'),r.why];
}

if (isMainThread){
  const [path,n='500',m='100',threads='6',select='',prefix='CATCH',b='0']=process.argv.slice(2);
  if(!path || ![n,m,b,threads].every(x=>Number.isSafeInteger(+x)&&+x>=0)||+threads<1)throw Error('Expected output path, sample sizes and number of workers');
  const wanted=new Set(select.split(',').filter(Boolean));
  const tasks=[];
  for (const [game,g] of Object.entries(GAMES)){
    for (const id of ['-',...Object.keys(g.jokers)]) {
      if(id!=='-' && wanted.size&&!wanted.has(game+':'+id)&&!wanted.has(game))continue;
      for (const [build,count] of [[0,+n],[1,+m],[2,+b]])for(let i=0;i<count;i+=100){
        tasks.push([game,id,build,i,Math.min(count-i,100),prefix]);
      }
    }
  }
  if(!tasks.length || !tasks.some(t=>t[1]!=='-'))throw Error('No matching trials');
  const total=tasks.reduce((a,t)=>a+t[4],0);
  fs.writeFileSync(path,'',{flag:'wx'});
  let next=0,done=0,last=0,start=Date.now();
  console.log(total,'tables');
  for(let i=0;i<+threads;i++){
    const w=new Worker(new URL(import.meta.url));
    const send=()=>next<tasks.length?w.postMessage(tasks[next++]):w.terminate();
    w.on('message',row=>{
      fs.appendFileSync(path,JSON.stringify(row)+'\n');
      done+=row[4].length;
      if(done-last>=5000||done===total){
        console.log(done,total,Math.round((Date.now()-start)/1000)+'s');last=done;
      }
      send();
    });
    send();
  }
} else parentPort.on('message',([game,id,build,offset,n,prefix])=>{
  const rows=[];
  for(let i=offset;i<offset+n;i++){
    try{rows.push(simulate(game,id,build,i,prefix));}
    catch(e){throw new Error([game,id,build,i].join('/')+' '+e.stack);}
  }
  parentPort.postMessage([game,id,build,offset,rows]);
});
