import {Worker, isMainThread, parentPort} from 'node:worker_threads';
import fs from 'node:fs';
import {GAMES} from '../src/core/index.js';
import {BaseTable} from '../src/core/table.js';
import {playRun,PEOPLE} from './bot.mjs';
import {playLieRun} from './lierun.mjs';
import {LIARS,resetAppraisal} from './liebot.mjs';
import {play} from './cheatbot.mjs';
const modes={slap:['average','sharp'],lie:['good','sharp'],cheat:['smart','basic']};
const decks=Object.entries(GAMES).flatMap(([game,g])=>Object.keys(g.decks).map(id=>({game,id,name:g.decks[id].name,text:g.decks[id].text,hearts:g.hearts.map(x=>x.name)})));
if(isMainThread){
  // Example: node tools/sweep.mjs results 150 4 lie-0,slap-0,cheat 0,1
  // Set PART (zero based) and PARTS to distribute independent deck groups.
  const targets=[["cheat", "lastcall", 8], ["lie", "blind_stuck", 7], ["lie", "blind_stuck", 8], ["lie", "blindfold", 7], ["lie", "cursed_suits", 8], ["lie", "double", 7], ["lie", "double", 8], ["lie", "faces", 6], ["lie", "faces", 8], ["lie", "loud_colors", 8], ["lie", "suits", 8], ["lie", "wild", 8], ["slap", "double", 8]];
  const selected=decks;
  const [out='sweep',count='150',threads='7',flags='lie,cheat,slap',sets='0,1',base='DUST']=process.argv.slice(2);
  fs.writeFileSync(out+'.json',JSON.stringify(decks));
  let queue=[],total=0,done=0,skip=new Set(),path=out+'.jsonl';
  if(fs.existsSync(path)) for(let l of fs.readFileSync(path,'utf8').split('\n').filter(Boolean)){const [g,id,h,k,seed]=JSON.parse(l);skip.add([g,id,h,k,seed].join('/'))}
  for(let start=0;start<+count;start+=5) for(let h of [1,8,4,6,2,7,3,5]) for(let x of sets.split(','))for(let {game:g,id} of selected){
    const position=targets.findIndex(([m,d,level])=>m===g && d===id && level===h); if(position<0||position%Number(process.env.PARTS)!==Number(process.env.PART))continue;
    const k=modes[g][+x]; if(!flags.split(',').includes(g)&&!flags.split(',').includes(g+'-'+x))continue;
    const seeds=Array.from({length:Math.min(5,+count-start)},(_,i)=>base+(start+i)).filter(seed=>!skip.has([g,id,h,k,seed].join('/')));
    if(seeds.length){total+=seeds.length;queue.push([g,id,h,k,seeds])}
  }
  let t=Date.now(),j=0;console.log(total,'new runs');
  for(let i=0;i<threads;i++){
    const w=new Worker(new URL(import.meta.url));
    const next=()=>{if(j<queue.length)w.postMessage(queue[j++]);else w.terminate()};
    w.on('message',rows=>{fs.appendFileSync(path,rows.map(r=>JSON.stringify(r)+'\n').join(''));let was=done;done+=rows.length;if(Math.floor(was/500)!==Math.floor(done/500)||done===total)console.log(done,total,Math.round((Date.now()-t)/1000)+'s');next()}); next();
  }
}else{
  // Only the events consumed by the non-rendering players need to be retained.
  const needed=new Set(['score','land','win','turnover','rewind','tell','turn','reveal']);
  if (!process.env.FULL_EVENTS) BaseTable.prototype.emit=function(type,data={}){if(needed.has(type))this.q.push({type,at:Math.round(this.s.at),...data})};
  parentPort.on('message',([game,deck,heart,k,seeds])=>parentPort.postMessage(seeds.map(seed=>{
    try{
      if(game==='lie')resetAppraisal();
      const opts={deck,heart,seed};const s=game==='slap'?playRun({...opts,person:PEOPLE[k]}).s:game==='lie'?playLieRun({...opts,person:LIARS[k]}).s:play({...opts,skill:k});
      if(!['won','lost'].includes(s.phase))throw Error(s.phase);
      return [game,deck,heart,k,seed,s.phase==='won'?1:0,s.gate,s.round,s.result.why];
    }catch(e){console.error(game,deck,heart,k,seed,e.stack);return [game,deck,heart,k,seed,null,0,0,e.message]}
  })));
}
