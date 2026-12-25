// A reproducible public-information blackjack player. The only strategy inputs
// are t.view(), the available market offers and its own row of cards.
import { pathToFileURL } from 'node:url';
import { Run, GAME_LIST } from '../src/core/run.js';
import { CHEAT } from '../src/core/cheat/game.js';
GAME_LIST.cheat=CHEAT;
export function act(t,skill='smart'){
  const v=t.view();
  if(v.phase==='result')return t.next();
  if(v.phase!=='play')return false;
  if(skill!=='honest'&&v.canSwap&&v.heat+v.cost<v.maxHeat){
    const best=Math.max(0,...v.preview.filter(n=>n<=21));
    if((best>=20&&best>v.total)||(v.total>21&&best>0)||(best===19&&v.total<=16))
      return t.swap(v.preview.indexOf(best));
  }
  const soft=v.soft&&v.total<=17;
  const risk=v.dealerTotal>=7||v.dealerTotal===1;
  const stop=skill==='basic'?17:risk?17:v.dealerTotal<=3?13:12;
  if(v.canHit&&(soft||v.total<stop))return t.hit();
  return t.stand();
}
function shop(run,skill){
  if(skill==='bare'){run.leave();return;}
  const market=run.shop();
  const postScore=id=>['wanted_payday','wanted_honest','wanted_crook'].includes(id)?3:1;
  const power=j=>{
    const score={spurs:5,lasso:4,saddle:2,colt:5,denim:8,snake:2,baron:11,tinroof:7,outlaw:9,timetable:10,night:8,beacon:7,twins:3,clutch:6};
    return (score[j.id]||3)+(j.finish?5:0)-(j.tablesLeft?2:0);
  };
  for(const j of market.goods.filter(g=>g.kind==='joker'&&!g.tablesLeft)){
    if(run.jokerSpace()>0)run.buy(j.key);
    else if(skill==='smart'){
      const v=run.s.jokers.map(power),i=v.indexOf(Math.min(...v));
      if(power(j)>v[i])run.trade(j.key,i);
    }
  }
  for(const p of market.goods.filter(g=>g.kind==='god')){
    if(run.buy(p.key).ok)run.useItem(0);
  }
  const jar=market.jars.find(j=>j.id.startsWith('god'));
  if(jar&&run.buy(jar.key).ok){
    while(run.s.phase==='jar'){
      const choices=run.jar().cards, score=choices.map(p=>p.taken?0:postScore(p.id));
      if(!run.take(score.indexOf(Math.max(...score))).ok)run.skip();
    }
  }
  run.leave();
}
export function play({seed,heart=1,deck='standard',skill='smart',profile=null}){
  const run=Run.start({game:'cheat',seed,heart,deck,profile});
  while(run.s.phase==='offer'){
    const t=run.sit();
    while(t.s.phase!=='over') if(!act(t,skill)) throw Error('No action');
    run.settle();
    if(profile)profile.record(run);
    if(run.s.phase==='shop')shop(run,skill);
  }
  return run.s;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, , n='100',hearts='1,4,8',skills='smart',decks='standard',batch='SIM']=process.argv;
  for(const heart of hearts.split(','))for(const skill of skills.split(','))for(const deck of decks.split(',')){
    const losses=Array(8).fill(0);let wins=0, hands=0;
    for(let i=0;i<Number(n);i++){
      const r=play({seed:batch+i,heart:+heart,skill,deck});
      hands+=r.stats.deals;
      if(r.phase==='won')wins++;
      else losses[r.gate-1]++;
    }
    console.log(deck,skill,heart,wins+'/'+n,losses.join(','),'deals/run',Math.round(hands/Number(n)));
  }
}
