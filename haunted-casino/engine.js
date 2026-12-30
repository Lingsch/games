import {terms} from './contracts.js?v=130';
import * as B from './features.js?v=110';
import {floors,trick} from './tricks.js?v=070';
export const end=[0];
for(let n=0;n<30;n++)end.push(end[n]+[5,6,7,8,10][n%5]+6*Math.floor(n/5));
export const wingEnd=[36,102,198,324,480,665];
export const wings=['The Lobby','The Bone Works','The Black Archive','The Midnight Revue','The Sunken Palace','The House'];
export const charms=['Five free stakes on cash-out','Free first tuning on each floor','Open clues with a hint','Keep one speed upgrade','Extra 25% idle income','Inspect the final wager early'];
export const floorFor=id=>end.findIndex(n=>n>=id);
export const wingFor=f=>Math.floor((f-1)/5);
export const series=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
export const all=series(1,30);
export const cash=n=>n>=1e6?'$'+(n/1e6).toFixed(2)+'m':'$'+Math.floor(n).toLocaleString('en-US');
// A life is a bankroll. Only check for bankruptcy at a settled balance.
export const startingCash=30,gateBase=.2;
const newFate=()=>({arrived:false,deaths:0,luck:{},death:null});
export const openingBet=s=>Math.max(0,Math.min(s.cash,price(s)));
export const respawnCash=s=>Math.max(startingCash,price(s));
export const luck=(s,id=s.id)=>s.fate?.luck[id]||0;
// Uncapped percentage points also let the death slip show both odds.
export function luckOdds(s,id){
 if(id===1)return gateBase+luck(s,1);
 if(id===666)return Math.ceil(100*(.06+sum(s,'critical'))-1e-9)+luck(s,666);
 return B.profile(s,id).chancePoints
}
export const gateOdds=s=>Math.min(100,luckOdds(s,1));
export const doubleOdds=s=>Math.min(100,luckOdds(s,666));
export const pairOdds=s=>Math.min(20,100-gateOdds(s));
// The player's live wager always counts. A cleared Last Call is empty.
// Use actual seat numbers because a player can clear a floor in any order.
export function activeMachines(s){
 if(s.ending)return [];
 const ids=[s.id];
 for(let f=1;f<=maxFloor(s);f++){
   if(!s.controls[f-1].on)continue;
   for(const k of clearedOn(s,f))if(k!==1&&k!==s.id)ids.push(k)
 }
 return ids
}
export function checkBankroll(s){
 const {fate,id}=s;
 // A paid clue can show an empty wallet while the wager is still live.
 if(s.ending||s.stage!=='ready'||s.cash>0||fate.death)return false;
 s.cash=0;s.fractionError=0;
 const ids=activeMachines(s);
 for(const k of ids)fate.luck[k]=luck(s,k)+1;
 fate.death={id,count:ids.length,ids,number:++fate.deaths};
 return true;
}
export function respawn(s){
 if(!s.fate?.death)return false;
 // Keep any passive income that arrived while the receipt was visible.
 B.deposit(s,respawnCash(s));
 delete s.hand;
 s.fate.death=null;
 return true
}
export function fresh(){
 const s={v:1,fate:newFate(),fractionError:0,cash:startingCash,souls:3,favors:0,cycle:0,id:1,stage:'ready',seen:0,won:[],receipt:null,opening:null,credits:0,claimed:0,spin:0,crowd:0,
  floorControl:false,stamp:0,black:0,perks:[],wings:[],runLevels:[0,0,0],boosts:[0,0,0],controls:all.map(()=>({on:true,auto:false,budget:100,reserve:5,level:0,carry:0,mode:'cash'})),time:Date.now(),wins:0,
  serial:0,history:[],ending:false,price:0,muted:false,showHelp:false,high:0};
 B.init(s);return s;
}
export function migrate(s){
 B.init(s);
 s.opening??=null;
 // Retire the old counter. A 0.11 death with funds still available has
 // already awarded its luck, so dismiss it without paying a second time.
 if(!s.fate)s.fate={...newFate(),arrived:!!(s.spin||s.won.length||s.pendingWin||s.cycle)};
 if('left' in s.fate){
   delete s.fate.left;
   if(s.cash>0)s.fate.death=null;
 }
 s.fractionError??=0;
 // Old saves could have a paid, unresolved puzzle at the entrance.
 if(s.id===1&&!s.won.length&&s.stage==='clue'){
   B.deposit(s,Number.isFinite(s.price)&&s.price>0?s.price:price(s));
   s.price=0;s.spin=Math.max(0,s.spin-1);
   s.stage='ready';s.seen=0;s.aimed=false;s.moves=0;s.paidSpin=0;
 }
 if(s.id===1&&s.stage==='ready'&&!s.spin&&!s.fate.deaths&&s.cash===24)s.cash=startingCash;
 if(s.id===1&&s.stage==='ready')s.cash=Math.round(100*s.cash)/100;
 // Old death certificates already credited these seats. The floor is
 // locked until respawn, so recover the list without applying luck again.
 if(s.fate.death&&!Array.isArray(s.fate.death.ids))s.fate.death.ids=activeMachines(s);
 checkBankroll(s);
 return s;
}
export const maxFloor=s=>Math.min(30, floorFor(Math.min(666,s.won.length+1)));
export const count=(s,f)=>Math.min(end[f]-end[f-1],Math.max(0,s.won.length-end[f-1]));
// Completed floors are a contiguous prefix. On the open floor, the sorted
// entries identify the actual crew even when the player skipped a seat.
export const cleared=(s,id)=>s.won.includes(id);
export const clearedOn=(s,f)=>s.won.slice(end[f-1],end[f]);
export function playable(s,id){
 if(s.ending||!Number.isInteger(id)||cleared(s,id))return false;
 if(!s.won.length)return id===1;
 const f=maxFloor(s);
 if(id<=end[f-1]||id>end[f])return false;
 return id!==end[f]||s.won.length===end[f]-1
}
export function validProgress(s){
 if(!Array.isArray(s?.won))return false;
 const n=s.won.length;
 if(n>666||s.ending!==(n===666))return false;
 const f=maxFloor(s),complete=s.ending?666:Math.max(1,end[f-1]);
 for(let i=0;i<n;i++){
   const id=s.won[i];
   if(i<complete){if(id!==i+1)return false}
   else if(!Number.isInteger(id)||id<=s.won[i-1]||id>=end[f])return false;
 }
 return s.ending?s.id===666:playable(s,s.id)
}
export function select(s,id){
 if(s.stage!=='ready'||s.fate?.death||s.pendingWin||!playable(s,id))return false;
 if(id!==s.id){
   delete s.hand;
   s.id=id;s.moves=0;s.seen=0;s.paidSpin=0;s.aimed=false;s.price=0;
 }
 return true
}
// The entrance lights a number on the register, but nobody occupies it.
export const helpers=(s,f)=>f==null?Math.max(0,s.won.length-1):Math.max(0,count(s,f)-(f===1?1:0));
export const open=s=>s.won.length>=665&&s.won.every((id,i)=>id===i+1);
export const menu=s=>{const f=floorFor(s.id);return {...trick(s.id,f,s.id===end[f],s.cycle),floor:f,boss:s.id===end[f],data:floors[f-1]}};
export function sum(s,key){let x=0;for(let f=1;f<=30&&s.won.length>=end[f];f++)if(floors[f-1].bonus===key)x+=floors[f-1].rate;return x}
export const stake=(s,f=maxFloor(s))=>Math.ceil((1+(f-1)**2*.48)*(1+.18*s.cycle));
export function price(s){if(s.id===1)return 1;let pay=stake(s);return s.id===666?pay*3:pay}
export function pending(s){return s.won.length+end.slice(1).filter(id=>id<=s.won.length).length*2-s.claimed}
export function speed(s){return 1+sum(s,'speed')+s.runLevels[1]*.19+s.boosts[1]*.18}
export function idle(s,f){
 const n=helpers(s,f), c=s.controls[f-1];if(!n||!c.on)return [0,0,0];
 const w=wingFor(f), k=(1+c.level*.3)*(1+.18*s.boosts[0]+.12*s.runLevels[0])*(s.wings.includes(4)?1.25:1);
 const coeff=(c.mode==='cash'?1.5:.7)*k;
 const souls=f===1?1:n/10, favors=f===1?(n>=2?1:0):n/14;
 return [(.13*n*(1+w*.9)*coeff)*(1+sum(s,'passive')),souls*k*(c.mode==='souls'?2:1)*(1+sum(s,'souls'))/240,
 favors*k*(c.mode==='favors'?2:1)*(1+sum(s,'favors'))/480];
}
export function income(s){const v=[0,0,0];for(let f=1;f<=maxFloor(s);f++)idle(s,f).forEach((a,i)=>v[i]+=a);return v}
export function reason(s){
 if(s.ending)return 'The exit is open';
 if(s.fate?.death)return 'Respawn to play';
 if(s.id===1)return s.cash>0?'':'Out of cash';
 if(s.id===666&&!open(s))return 'Missing jackpots';
 if(s.id===666&&s.favors<1)return 'You need a demon favor';
 if(s.id===end[maxFloor(s)]&&s.souls<1)return 'You need a soul';
 if(s.cash<price(s))return 'You need '+cash(price(s));
 return '';
}
export const symbols=id=>[2,0,4,5,6][id-1]??([0,2,3,4,5,6,7,8][id%8]);
export function miss(s){if(s.id===666)return [9,9,9];let n=symbols(s.id);return [n,n,(n+1)%9]}
// Pick the payout first and then a uniform visible stop in that group.
const stops=[[],[],[],[]];
for(let i=0;i<27;i++){
 const reels=[Math.floor(i/9),Math.floor(i/3)%3,i%3];
 stops[new Set(reels).size].push(reels)
}
export function normalSpin(s){
 if(s.id!==1||s.won.length||s.ending||s.stage!=='ready'||s.fate.death||checkBankroll(s))return null;
 // Progressive pots can leave change. The final bet uses exactly that
 // change and scales all awards, including free games, to the actual bet.
 const stake=openingBet(s);
 s.price=stake;s.spin++;s.aimed=false;s.fate.arrived=true;
 const draw=Math.random()*100,odds=gateOdds(s);
 const win=draw<odds,pair=!win&&draw<odds+pairOdds(s);
 const group=stops[win?1:pair?2:3];
 const reels=group[Math.floor(Math.random()*group.length)].slice();
 const factor=win?[5,8,12][reels[0]]:pair?1:0;
 const label=win?['Skull jackpot','Cherry jackpot','Bell jackpot'][reels[0]]:pair?'Pair':'No match';
 const base=Math.round(stake*factor*100)/100;
 // The entrance never earns passive cash. Keep all its balances in cents.
 s.cash=(Math.round(s.cash*100)-Math.round(stake*100)+Math.round(base*100))/100;
 s.fractionError=0;
 const feature=B.settle(s,1,stake,false);
 s.cash=Math.round(s.cash*100)/100;s.fractionError=0;
 const cash=Math.round((base+(feature?.cash||0))*100)/100;
 s.opening={reels,win,cash,feature,label,stake};
 if(win){
   s.won.push(1);s.wins++;s.high=Math.max(1,s.high);s.id=2;s.seen=0;
   s.receipt={id:1,payout:cash,base,extra:0,bonus:1,serial:++s.serial,feature};
 }
 checkBankroll(s);
 return s.opening;
}
export function begin(s){
 if(s.id===1||s.stage!=='ready'||s.pendingWin||!playable(s,s.id)||checkBankroll(s)||reason(s))return false;
 delete s.hand;
 s.price=price(s);s.cash-=s.price;s.spin++;s.aimed=false;s.stage='clue';return true;
}
// Each manual play owns one stake and one chance at the feature. A
// discovered rig keeps that stake open through hints, retries and reloads.
export function wager(s,aimed=false){
 if(!begin(s))return null;
 const id=s.id,p=terms(id,aimed);
 s.aimed=aimed&&p.type!=='reels';
 const roll=id===666?0:Math.random()*100;
 const rig=roll<p.rig,hit=!rig&&roll<p.rig+p.hit;
 const outcome=rig?'rig':hit?'cash':'miss';
 const n=symbols(id),other=(n+1+s.spin%8)%9;
 const last=(other+1)%9;
 const reels=rig?miss(s):hit?[n,other,n]:[n,other,last===n?(last+1)%9:last];
 const hand=s.hand={id,spin:s.spin,stake:s.price,outcome,base:hit?s.price*p.multiplier:0,
   label:rig?p.tell:hit?p.win:p.loss,reels,payout:0,feature:null};
 if(!rig)settleHand(s);
 return hand
}
function settleHand(s){
 const hand=s.hand;
 s.stage='ready';
 if(hand.base)B.deposit(s,hand.base);
 hand.feature=B.settle(s,hand.id,hand.stake,false);
 hand.payout=Math.round((hand.base+(hand.feature?.cash||0))*100)/100;
 checkBankroll(s);
}
export function choice(s,k){
 if(s.id===1||s.stage!=='clue')return null;
 const m=menu(s);
 if(m.correct!==k){
   if(m.boss){
     s.souls=Math.max(0,s.souls-1);
     if(s.id!==666&&s.hand?.outcome==='rig'){
       s.hand.outcome='miss';s.hand.label='Lost one soul';s.hand.forfeit=true;
       settleHand(s)
     }else{delete s.hand;s.stage='ready';checkBankroll(s)}
   }
   s.seen++;return false;
 }
 if(s.id===666){if(!open(s)||s.favors<1)return null;s.favors-=1;}
 return finish(s,false);
}
// Before doubling and the separate aim premium. Cash hits stay below this
// amount, even at the first $1 stake. Bonus games have their own paytables.
export function jackpotBase(s,id,unit,bonus=1,auto=false){
 const multiple=auto?.85:id===end[floorFor(id)]?5:2.4;
 return Math.ceil(unit*multiple*(1+sum(s,'cash')+s.boosts[2]*.15)*bonus)
}
function finish(s,auto){
 const f=maxFloor(s),id=s.id;
 if(!playable(s,id)||(auto&&id===end[f]))return null;
 const threshold=id===666?doubleOdds(s):100*(.06+sum(s,'critical'));
 const bonus=((id*37+s.spin*17+s.cycle*11)%100)<threshold?2:1;
 const payout=jackpotBase(s,id,s.price,bonus,auto);
 const extra=!auto&&s.aimed?Math.ceil(.2*payout):0;
 s.cash+=payout+extra;
 // Settle at the published odds. A new floor award takes effect on the following play.
 const standard=id===666?null:B.settle(s,id,s.price,auto);
 let at=s.won.length;
 while(at>end[f-1]&&s.won[at-1]>id)at--;
 s.won.splice(at,0,id);s.wins++;s.high=Math.max(s.high,s.won.length);
 if(id===5)s.floorControl=true;
 if(s.won.length===2||id===end[f])s.souls+=1;
 if(s.won.length===3||(id===end[f]&&id!==666))s.favors+=1;
 const feature=id===666?B.settle(s,id,s.price,auto):standard;
 s.receipt={id,payout:Math.round(100*(payout+extra+(feature?.cash||0)))/100,base:payout+extra,extra,bonus,serial:++s.serial,feature};
 delete s.hand;
 // Leave the first unclaimed seat as a suggestion. Selection remains free.
 let next=end[f-1]+1;
 while(s.won[next-1]===next)next++;
 s.id=Math.min(666,next);s.stage='ready';s.seen=0;
 if(id===666){s.ending=true;s.history.push({cycle:s.cycle,serial:s.serial,time:Date.now()})}
 checkBankroll(s);
 return s.receipt;
}
function autoReady(s,f){
 const c=s.controls[f-1];
 return !s.pendingWin&&!s.fate?.death&&s.floorControl&&s.stage==='ready'&&
   !(s.route?.seated&&s.route.id===s.id)&&f>1&&f===maxFloor(s)&&
   s.id!==end[f]&&count(s,f)>=1&&c.on&&c.auto&&c.budget>=price(s);
}
export const canAuto=(s,f)=>autoReady(s,f)&&s.cash-price(s)>=s.controls[f-1].reserve;
export function advance(s,now=Date.now()){
 const elapsed=Math.max(0,Math.min((now-s.time)/1000,3600*8*(1+sum(s,'storage'))));
 s.time=Math.max(s.time,now);if(!elapsed||s.ending)return 0;
 let left=elapsed,won=0;
 const st=B.init(s);
 const earn=t=>{
  for(let f=1;f<=maxFloor(s);f++){
   const n=helpers(s,f);if(!n||!s.controls[f-1].on)continue;
   const r=idle(s,f);B.deposit(s,t*r[0]);s.souls+=t*r[1];s.favors+=t*r[2];
   st.ticks[f-1]+=t;
   if(st.ticks[f-1]+1e-8<B.seconds)continue;
   const draws=Math.floor((st.ticks[f-1]+1e-8)/B.seconds);
   st.ticks[f-1]=Math.max(0,st.ticks[f-1]-draws*B.seconds);
   const unit=Math.max(.01,Math.round(300*r[0]/n)/100);
   const first=Math.max(1,end[f-1]); // skip Last Call's register entry
   for(let j=0;j<draws;j++)for(let i=first;i<first+n;i++)B.play(s,s.won[i],unit,'idle');
  }
 };
 const waitToTick=()=>Math.min(...st.ticks.map((v,i)=>s.controls[i].on&&helpers(s,i+1)?B.seconds-v:Infinity));
 while(left>1e-8){
  const f=maxFloor(s),c=s.controls[f-1];
  if(!canAuto(s,f)){
   if(autoReady(s,f)&&s.cash<price(s)+c.reserve&&income(s)[0]>0){
     const wait=Math.min(left,waitToTick(),(price(s)+c.reserve-s.cash)/income(s)[0]+1e-8);earn(wait);left-=wait;continue;
   }
   earn(left);break;
  }
  const interval=period(s,f);
  const step=Math.min(left,Math.max(0,interval-c.carry));earn(step);left-=step;c.carry+=step;
  if(c.carry+1e-8<interval)break;
  c.carry=0;s.price=price(s);s.cash-=s.price;c.budget-=s.price;s.spin++;finish(s,true);won++;
 }
 return won;
}
export function collect(s){
 if(s.ending||s.won.length<3)return false;
 const credits=pending(s);s.credits+=credits;s.claimed+=credits;
 s.fractionError=0;s.cash=12+s.runLevels[2]*8+(s.wings.includes(0)?5*stake(s):0)+(s.perks.includes(1)?stake(s):0);
 s.boosts=[0,s.wings.includes(3)?Math.min(1,s.boosts[1]):0,0];s.crowd++;s.stamp++;
 return true;
}
export function rebirth(s,w){
 if(!Number.isInteger(w)||w<0||w>=6||s.won.length<wingEnd[w]||s.ending||s.stage!=='ready')return false;
 if(!s.wings.includes(w))s.wings.push(w);
 for(const f of all.slice(w*5,w*5+5)){
   const c=s.controls[f-1];c.level=s.wings.includes(1)?1:0;c.carry=0;c.auto=false;c.on=true;c.turn=(c.turn||0)+1;
 }
 s.stamp++;return true;
}
export function ascend(s){
 if(!s.ending||s.stage!=='ready'||s.won.length!==666||s.won.some((k,i)=>k!==i+1)||s.receipt?.id!==666||s.history.at(-1)?.cycle!==s.cycle)return false;
 const {black,cycle,perks,wings,muted,history,high,serial,wins,crowd,stamp,fate}=s;
 const controls=s.controls.map(c=>({...c,on:true,auto:false,level:wings.includes(1)?1:0,carry:0,turn:0}));
 Object.assign(s,fresh(),{black:black+1,cycle:cycle+1,perks,wings,muted,history,high,serial,wins,crowd:crowd+1,stamp:stamp+1,controls,floorControl:true});
 s.fate={...newFate(),arrived:true,deaths:fate.deaths,luck:fate.luck};
 s.paidSpin=0;s.moves=0;s.aimed=false;s.cash=Math.max(s.cash,price(s));
 return true;
}
export function cost(s,f){return Math.ceil((8+f*4)*1.65**s.controls[f-1].level*(1-sum(s,'discount')))}
export function upgrade(s,list,limit,reserve){
 let spent=0,changed=0;
 for(const f of list){if(f>maxFloor(s)||!helpers(s,f))continue;
  const a=cost(s,f);
  if(s.cash-a>=reserve&&spent+a<=limit){s.cash-=a;spent+=a;s.controls[f-1].level++;changed++}
 }
 if(changed)checkBankroll(s);
 return {spent,changed};
}

export const period=(s,f)=>Math.max(2,(8+f*1.75)*(1+s.cycle*.15)/speed(s));
