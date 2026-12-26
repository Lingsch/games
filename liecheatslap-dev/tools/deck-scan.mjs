// Standalone matrix. Example: node tools/deck-scan.mjs sweep.jsonl 12 7
// PER_DECK=1 gives each mode and deck its own seed sequence. Set LCS_CURVE to replay a saved curve.
// Output columns: game, deck, difficulty, policy, seed, win, gate, round, end,
// highest tier played through Gate 3, first such joker, bonus, final tier, final lineup.
import fs from 'node:fs';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { GAMES, Profile } from '../src/core/index.js';
import { simulate } from './advanced.mjs';
import { BaseTable } from '../src/core/table.js';
const [file,count='12',threads='7',levels='1,8,4,6,2,7,3,5',pools='regular',select='all',prefix='PASS28/',offset='0']=process.argv.slice(2);
const wanted=new Set(select.split(','));
function include(game,id){
  return wanted.has('all')||wanted.has(game)||wanted.has(game+':'+id)||
    (wanted.has('start')&&Profile.load().open(game,'decks',id));
}
if(isMainThread){
  if(!file||![count,threads].every(x=>Number.isInteger(+x)&&+x>0)||!Number.isSafeInteger(+offset))throw Error('Bad arguments');
  const diff=levels.split(',').map(Number), strategies=pools.split(',');
  if (+offset<0 || !Number.isSafeInteger(+offset + Number(count)) ||
      !diff.every(v=>Number.isInteger(v) && v>=1 && v<=8) || new Set(diff).size!==diff.length ||
      new Set(strategies).size!==strategies.length) throw Error('Invalid seed or duplicate or invalid group');
  const queue=[];
  for(let k=0;k<+count;k+=6)for(const heart of diff)
    for(const policy of strategies)for(const [game,g] of Object.entries(GAMES))
      for(const deck of Object.keys(g.decks)) if(include(game,deck))queue.push([game,deck,heart,policy,k+Number(offset),Math.min(6,count-k)]);
  if(!queue.length)throw Error('Empty selection');
  const total=queue.reduce((a,r)=>a+r[5],0),start=Date.now();
  let next=0,done=0,last=0;
  fs.writeFileSync(file,'',{flag:'wx'});
  console.log(total,'runs');
  for(let k=0;k<+threads;k++){
    // Each worker must inherit the requested seed prefix as well as the batch offset.
    const w=new Worker(new URL(import.meta.url),{argv:process.argv.slice(2)});
    const send=()=>next<queue.length?w.postMessage(queue[next++]):w.terminate();
    w.on('message',rows=>{
      fs.appendFileSync(file,rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
      done+=rows.length;
      if(done-last>=1000||done===total){console.log(done,total,Math.round((Date.now()-start)/1000)+'s');last=done;}
      send();
    });
    send();
  }
}else{
  const needed=new Set(['score','land','win','turnover','rewind','tell','turn','reveal']);
  if(!process.env.FULL_EVENTS)BaseTable.prototype.emit=function(type,data={}){if(needed.has(type))this.q.push({type,at:Math.round(this.s.at),...data});};
  parentPort.on('message',([game,deck,heart,policy,start,num])=>{
    if(!/^(regular|expert|fresh|freshExpert|rare|legend|pair|bestRare|bestLegend|control)$/.test(policy))throw Error(policy);
    const rows=[];
    for(let k=start;k<start+num;k++){
      const seed=process.env.PER_DECK ? prefix+game+'/'+deck+'/'+k : prefix+k;
      const profile=policy.startsWith('fresh')?Profile.load():null;
      let first='',tier='',gift='',last='';
      const observe=r=>{
        // Gifts are a controlled test, never part of the shipped game.
        const bonus={rare:['R'],legend:['L'],pair:['R','L'],bestRare:['R'],bestLegend:['L']}[policy] || [];
        for (const rarity of bonus){
          // Separate stress cohort, chosen from the earlier 2.7 carry audit.
          const top={
            slap:{R:['rising_nile','rowers_drum','grave_digger'],L:['isis','nut','khonsu']},
            lie:{R:['old_magistrate','scroll_rack','fine_collector'],L:['barnstormer','maat','wool_spinner']},
            cheat:{R:['outlaw','tinroof','baron'],L:['midnight','grace','goldrush']}
          };
          const rng=r.stream('gift',rarity);
          const id=policy.startsWith('best')?rng.pick(top[game][rarity].filter(k=>r.game.jokerFits(r,k))):null;
          const j=r.addJoker(id,{rarity,rng});
          if(r.game.jokers[j.id].r!==rarity)throw Error('Wrong gift');
          gift=gift?gift+'+'+j.id:j.id;
        }
        const sit=r.sit;
        r.sit=function(){
          last='';
          for(const j of this.s.jokers){
            const rank=this.game.jokers[j.id].r;
            if('CURL'.indexOf(rank)>'CURL'.indexOf(last||'?'))last=rank;
            if(this.s.gate<=3 && 'CURL'.indexOf(rank)>'CURL'.indexOf(tier||'?')){tier=rank;first=j.id;}
          }
          return sit.call(this);
        };
      };
      const {s}=simulate({game,deck,heart,seed,profile,curve:Number(process.env.LCS_CURVE)||undefined,start:observe,regular:!['expert','freshExpert'].includes(policy)});
      if(!['lost','won'].includes(s.phase))throw Error('Incomplete '+JSON.stringify({game,deck,heart,seed,policy}));
      rows.push([game,deck,heart,policy,seed,+(s.phase==='won'),s.gate,s.round,s.result.why,tier,first,gift,last,s.jokers.map(x=>x.id)]);
    }
    parentPort.postMessage(rows);
  });
}
