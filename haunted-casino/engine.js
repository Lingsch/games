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
// Five paid pulls constitute one life at the gate. Free play never visits
// normalSpin. Store luck by cabinet number, independent of the crew on duty.
export const pulls=5;
const newFate=()=>({arrived:false,left:pulls,deaths:0,luck:{},death:null});
export const luck=(s,id=s.id)=>s.fate?.luck[id]||0;
// Uncapped percentage points also let the death slip show both odds.
export function luckOdds(s,id){
 if(id===1)return 2+luck(s,1);
 if(id===666)return Math.ceil(100*(.06+sum(s,'critical'))-1e-9)+luck(s,666);
 return B.profile(s,id).chancePoints
}
export const gateOdds=s=>Math.min(100,luckOdds(s,1));
export const doubleOdds=s=>Math.min(100,luckOdds(s,666));
function die(s,id){
 const fate=s.fate;
 if(fate.death||s.ending)return;
 let count=0;
 const bless=k=>{fate.luck[k]=luck(s,k)+1;count++};
 bless(id); // The cabinet being played is active even with its crew paused.
 for(let f=1;f<=maxFloor(s);f++){
  if(!s.controls[f-1].on)continue;
  for(let k=Math.max(2,end[f-1]+1);k<=Math.min(s.won.length,end[f]);k++)bless(k)
 }
 fate.death={id,count,number:++fate.deaths};
}
export function respawn(s){
 if(!s.fate?.death)return false;
 if(s.id===1)s.fate.left=pulls;
 s.fate.death=null;
 return true
}
export function fresh(){
 const s={v:1,fate:newFate(),fractionError:0,cash:24,souls:3,favors:0,cycle:0,id:1,stage:'ready',seen:0,won:[],receipt:null,opening:null,credits:0,claimed:0,spin:0,crowd:0,
  floorControl:false,stamp:0,black:0,perks:[],wings:[],runLevels:[0,0,0],boosts:[0,0,0],controls:all.map(()=>({on:true,auto:false,budget:100,reserve:5,level:0,carry:0,mode:'cash'})),time:Date.now(),wins:0,
  serial:0,history:[],ending:false,price:0,muted:false,showHelp:false,high:0};
 B.init(s);return s;
}
export function migrate(s){
 B.init(s);
 s.opening??=null;
 // Previous releases had no life counter. Start a full set on old saves,
 // and never force a player out of a wager or an already unlocked aisle.
 if(!s.fate)s.fate={...newFate(),arrived:!!(s.spin||s.won.length||s.pendingWin||s.cycle)};
 s.fractionError??=0;
 // Old saves could have a paid, unresolved puzzle at the entrance.
 if(s.id===1&&!s.won.length&&s.stage==='clue'){
   B.deposit(s,Number.isFinite(s.price)&&s.price>0?s.price:price(s));
   s.price=0;s.spin=Math.max(0,s.spin-1);
   s.stage='ready';s.seen=0;s.aimed=false;s.moves=0;s.paidSpin=0;
 }
 return s;
}
export const maxFloor=s=>Math.min(30, floorFor(Math.min(666,s.won.length+1)));
export const count=(s,f)=>Math.min(end[f]-end[f-1],Math.max(0,s.won.length-end[f-1]));
// The entrance lights a number on the register, but nobody occupies it.
export const helpers=(s,f)=>f==null?Math.max(0,s.won.length-1):Math.max(0,count(s,f)-(f===1?1:0));
export const open=s=>s.won.length>=665&&s.won.every((id,i)=>id===i+1);
export const menu=s=>{const f=floorFor(s.id);return {...trick(s.id,f,s.id===end[f],s.cycle),floor:f,boss:s.id===end[f],data:floors[f-1]}};
export function sum(s,key){let x=0;for(let f=1;f<=30&&s.won.length>=end[f];f++)if(floors[f-1].bonus===key)x+=floors[f-1].rate;return x}
export const stake=(s,f=maxFloor(s))=>Math.ceil((1+(f-1)**2*.48)*(1+.18*s.cycle));
export function price(s){let pay=stake(s);return s.id===666?pay*3:pay}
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
 if(s.id===1)return '';
 if(s.id===666&&!open(s))return 'Missing jackpots';
 if(s.id===666&&s.favors<1)return 'You need a demon favor';
 if(s.id===end[maxFloor(s)]&&s.souls<1)return 'You need a soul';
 if(s.cash<price(s))return 'You need '+cash(price(s));
 return '';
}
export const symbols=id=>[2,0,4,5,6][id-1]??([0,2,3,4,5,6,7,8][id%8]);
export function miss(s){if(s.id===666)return [9,9,9];let n=symbols(s.id);return [n,n,(n+1)%9]}
export function normalSpin(s){
 if(s.id!==1||s.won.length||s.ending||s.stage!=='ready'||s.fate.death)return null;
 const stake=price(s),house=s.cash<stake;
 if(!house)B.deposit(s,-stake);
 s.price=stake;s.spin++;s.aimed=false;
 // Weighted drum strips. First pick a paytable outcome, then draw uniformly
 // within that group. All 24 non-triples and all three triples are possible.
 const win=Math.random()*100<gateOdds(s);
 const stop=Math.floor(Math.random()*(win?3:24));
 const code=stop+1+(stop>=12?1:0); // omit 000, 111 and 222 in base three
 const reels=win?[stop,stop,stop]:[Math.floor(code/9),Math.floor(code/3)%3,code%3];
 const distinct=new Set(reels).size;
 s.fate.arrived=true;s.fate.left--;
 const factor=win?[5,8,12][reels[0]]:distinct===2?1:0;
 const label=win?['Skull jackpot','Cherry jackpot','Bell jackpot'][reels[0]]:factor?'Pair':'No match';
 const base=stake*factor;
 B.deposit(s,base);
 const feature=B.settle(s,1,stake,false);
 const cash=Math.round((base+(feature?.cash||0))*100)/100;
 s.opening={reels,win,cash,feature,label,stake,house};
 if(win){
   s.won.push(1);s.wins++;s.high=Math.max(1,s.high);s.id=2;s.seen=0;
   s.receipt={id:1,payout:cash,base,extra:0,bonus:1,serial:++s.serial,feature};
 }
 if(!win&&s.fate.left===0)die(s,1);
 return s.opening;
}
export function begin(s){
 if(s.id===1||s.stage!=='ready'||reason(s))return false;
 s.price=price(s);s.cash-=s.price;s.spin++;s.aimed=false;s.stage='clue';return true;
}
export function choice(s,k){
 if(s.id===1||s.stage!=='clue')return null;
 const m=menu(s);
 if(m.correct!==k){
   if(m.boss){s.souls=Math.max(0,s.souls-1);s.stage='ready';die(s,s.id);}
   s.seen++;return false;
 }
 if(s.id===666){if(!open(s)||s.favors<1)return null;s.favors-=1;}
 return finish(s,false);
}
function finish(s,auto){
 const f=maxFloor(s),id=s.id;
 if(id!==s.won.length+1||s.ending||(auto&&id===end[f]))return null;
 const threshold=id===666?doubleOdds(s):100*(.06+sum(s,'critical'));
 const bonus=((id*37+s.spin*17+s.cycle*11)%100)<threshold?2:1;
 const payout=Math.ceil(s.price*(auto?.85:(id===end[f]?5:2.4))*(1+sum(s,'cash')+s.boosts[2]*.15)*bonus);
 const extra=!auto&&s.aimed?Math.ceil(.2*payout):0;
 s.cash+=payout+extra;
 // Settle at the published odds. A new floor award takes effect on the following play.
 const standard=id===666?null:B.settle(s,id,s.price,auto);
 s.won.push(id);s.wins++;s.high=Math.max(s.high,s.won.length);
 if(id===5)s.floorControl=true;
 if(id===2||id===end[f])s.souls+=1;
 if(id===3||id===end[f])s.favors+=1;
 const feature=id===666?B.settle(s,id,s.price,auto):standard;
 s.receipt={id,payout:Math.round(100*(payout+extra+(feature?.cash||0)))/100,base:payout+extra,extra,bonus,serial:++s.serial,feature};
 s.id=Math.min(666,id+1);s.stage='ready';s.seen=0;
 if(id===666){s.ending=true;s.history.push({cycle:s.cycle,serial:s.serial,time:Date.now()})}
 return s.receipt;
}
export function canAuto(s,f){
 const c=s.controls[f-1];
 return !s.fate?.death&&s.floorControl&&s.stage==='ready'&&f===maxFloor(s)&&s.id!==end[f]&&s.id!==666&&f>1&&count(s,f)>=1&&c.on&&c.auto&&s.cash-price(s)>=c.reserve&&c.budget>=price(s);
}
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
   const first=Math.max(2,end[f-1]+1);
   for(let j=0;j<draws;j++)for(let id=first;id<first+n;id++)B.play(s,id,unit,'idle');
  }
 };
 const waitToTick=()=>Math.min(...st.ticks.map((v,i)=>s.controls[i].on&&helpers(s,i+1)?B.seconds-v:Infinity));
 while(left>1e-8){
  const f=maxFloor(s),c=s.controls[f-1];
  if(!canAuto(s,f)){
   if(!s.fate?.death&&s.floorControl&&f>1&&s.id!==end[f]&&s.stage==='ready'&&count(s,f)>=1&&c.on&&c.auto&&c.budget>=price(s)&&s.cash<price(s)+c.reserve&&income(s)[0]>0){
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
 return {spent,changed};
}

export const period=(s,f)=>Math.max(2,(8+f*1.75)*(1+s.cycle*.15)/speed(s));
