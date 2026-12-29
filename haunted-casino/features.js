import {typeOf} from './mix.js';

// Each contract has its own paytable. Staffed seats play every 45 seconds.
export const seconds=45, limit=5;
export const upgrades=[
 ['Encore','Free spins and cabinet rounds',2],
 ['Second wind','An extra play during a round',4],
 ['Jackpot bells','Progressive jackpots',0.25]
];
export const prizes={
 1:[0,2],3:[1,4],5:[2,.25],7:[0,2],9:[1,4],12:[2,.25],
 14:[0,2],17:[1,4],19:[2,.25],21:[0,2],23:[1,4],25:[2,.25],
 27:[0,2],28:[1,4],29:[2,.25]
};
export function award(f){
 const p=prizes[f];
 return p?upgrades[p[0]][0]+' +'+p[1]+' percentage points':''
}
const table={
 reels:['Free spins','Three brass stars start a set of free spins. Match three across the line. Wilds substitute for regular symbols.'],
 video:['Scatter spins','Three stars anywhere unlock free games. Each horizontal line pays on three or more matching symbols from the left. A wild doubles that line.'],
 pachislot:['Bonus game','Lock the center drum and stop the other two around it. Match all three to collect.'],
 fruit:['Hold and nudge','Hold a pair of fruit. The loose reel gets a one-step nudge when a neighbor matches.'],
 hold:['Hold and spin','Stars lock in place. Each new star pays and restores three respins. Fill nine sockets for the full-board award.'],
 pachinko:['Rush balls','Fire free balls through the pins. The marked gate pays four times the stake and opens a double-value shot.'],
 pusher:['Medal drop','Push medals over the lit edge. Build a stack until a hit tips the whole stack into the tray.'],
 wheel:['Prize wheel','Each wedge has a cash value. The lit wedge pays eight times the stake.'],
 spinner:['Stop the clock','A hit on the lit hour pays six stakes. Each neighboring stop pays one.'],
 craps:['Point streak','Roll a pair of dice. Make the point before a seven for five stakes. A pair on the point pays double.'],
 roulette:['Lucky pocket','Land on the marked number for 35 stakes. A matching red or black pocket pays one. Zero has no color.'],
 claw:['Prize grab','Try again for a prize until you catch it. A direct grab pays five stakes and ends the round.'],
 pinball:['Ramp jackpot','The lit ramp pays three stakes. Each hit increases the next ramp prize by two.'],
 ladder:['Risk ladder','The lit rung is your bank. Reach it to collect its value or slide short for zero.'],
 football:['Goal line drive','Get four downs to find the open lane. A touchdown pays six stakes and ends the drive.'],
 loteria:['Picture draw','Draw cards without replacement. Match the caller’s picture to cover the last square and collect six stakes.']
};
const patterns=['Regular','Quick','High prize','Long play'];
const definitions=[];
for(let id=1;id<=666;id++){
 const type=typeOf(id),[name,rule]=table[type],kind=(id*11+Math.floor(id/7))%4;
 definitions[id]={id,type,name,rule,kind,style:patterns[kind],
   chance:id===1?3:16+(id*23%8)+(kind===1?7:0),
   extra:9+id*13%6+(kind===3?7:0),jackpot:.45+(id*17%11)*.05+(kind===2?.35:0),
   minimum:8+id*29%6+(kind===2?5:0),plays:type==='football'?4:type==='hold'?3:3+(id*17%2)+(kind===3?1:0)};
}
export function init(s){
 if(!s.features)s.features={
   seed:Math.floor(Math.random()*4294967296)>>>0,levels:[0,0,0],ticks:Array(30).fill(0),seats:[],recent:[],last:null,
   totals:{plays:0,rounds:0,extras:0,jackpots:0,cash:0}
 };
 return s.features
}
const asCash=n=>Math.round(n*100)/100;
const lookup=new WeakMap();
export function profile(s,id){
 if(id===666)return {id,type:'reels',name:'The Devil’s share',style:'Final contract',rule:'Every spin shows 666. Win the contract to collect six additional stakes once.',chance:0,extra:0,jackpot:0,plays:0,minimum:6};
 const st=init(s),lv=st.levels,tag=s.won.length+'-'+lv[0]+'-'+lv[1]+'-'+lv[2]+'-'+(s.fate?.deaths||0);
 let cache=lookup.get(st);
 if(!cache||cache.tag!==tag){
   const inc=lv.map((n,k)=>Math.min(limit,n)*upgrades[k][2]);
   for(let n=1,boss=0;n<=30;n++){
    boss+=[5,6,7,8,10][(n-1)%5]+6*Math.floor((n-1)/5);
    if(boss>s.won.length)break;
    const p=prizes[n];if(p)inc[p[0]]+=p[1];
   }
   cache={tag,inc,profiles:[]};lookup.set(st,cache);
 }
 // At Last Call luck opens the gate. Puzzle cabinets already pay on
 // a correct solution, so their luck affects the bonus-round roll instead.
 const d=definitions[id],luck=id===1?0:s.fate?.luck[id]||0;
 const chancePoints=d.chance+cache.inc[0]+luck;
 return cache.profiles[id]??(cache.profiles[id]={...d,chancePoints,chance:Math.min(100,chancePoints)/100,extra:(d.extra+cache.inc[1])/100,jackpot:(d.jackpot+cache.inc[2])/100})
}
export function pot(s,id){
 const n=init(s).seats[id]?.dry||0;
 return profile(s,id).minimum+Math.min(20,n*.25)
}
export const price=(s,k)=>2+init(s).levels[k]*2;
export function purchase(s,k){
 const st=init(s);
 if(s.ending||!Number.isInteger(k)||k<0||k>2||st.levels[k]>=limit||s.credits<price(s,k))return false;
 s.credits-=price(s,k);st.levels[k]++;return true
}
// One independent sequence per seat. An idle catch-up can settle in batches.
function mix(x){
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0
}
const red=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
function reels(p,rng,unit,extra){
 const {type,plays}=p,hold=type==='hold',video=type==='video',fruit=type==='fruit',stop=type==='pachislot';
 const cols=video?5:3,rows=video||hold?3:1;
 const sym=()=>Math.floor(rng()* (fruit?4:6)),anchor=sym(),out=[];
 const locked=hold?[0,4,8]:fruit?[0,1]:stop?[1]:[];
 const grid=()=>Array.from({length:cols*rows},()=>!fruit&&rng()<.09?10:sym());
 if(!hold&&!fruit&&!stop){
   const cells=grid(),lines=[0,1,2].map(i=>video?i*5+Math.floor(rng()*5):i);
   for(const k of lines)cells[k]=9;
   out.push({cells,rows,cols,lines,lock:[],label:'3 scatters',cash:0})
 }
 const total=plays+(extra?1:0);
 let left=total;
 // At most six new hold symbols. A miss consumes a try and cannot retrigger itself.
 while(left>0){
  const cells=grid(),lines=[],lock=[...locked];let reward=0;
  const seq=total-left+1;left--;
  let label=extra&&seq===total?'Extra spin':'Free spin '+seq+'/'+total;
  if(hold){
    for(let k=0;k<9;k++)if(!locked.includes(k)&&rng()<.17){locked.push(k);lines.push(k);reward++}
    for(const x of locked)cells[x]=9;
    if(lines.length)left=3;
    label=locked.length+' / 9 held';
    if(locked.length===9){reward+=15;left=0;label='Full board'}
  }else{
    for(const k of locked)cells[k]=anchor;
    if(fruit&&cells[2]!==anchor&&(cells[2]+1)%4===anchor){cells[2]=anchor;label='Nudge'}
    for(let r=0;r<rows;r++){
     const offset=r*cols;
     let chosen=-1,wild=false,count=0;
     for(let j=0;j<cols;j++){
       const v=cells[offset+j];
       if(v===10)wild=true;
       else if(chosen===-1)chosen=v;
       else if(v!==chosen)break;
       count++
     }
     if(count>=3){
       reward+=([0,0,0,3,6,12][count])*(video&&wild?2:1);
       for(let j=0;j<count;j++)lines.push(offset+j);
     }
    }
  }
  out.push({cells,cols,rows,lines,lock,label,cash:asCash(reward*unit)})
 }
 return out
}
function actionGame(p,rng,unit,extra){
 const {id,type,plays}=p,roll=n=>1+Math.floor(rng()*n);
 const size=type==='roulette'?37:['spinner','wheel','loteria'].includes(type)?8:type==='ladder'?6:5;
 const target=type==='craps'?[4,5,6,8,9,10][id%6]:type==='roulette'?id%37:1+id%size;
 const stack=[1,2,3,4,5,6,7,8],out=[];
 let streak=0,total=plays+(extra?1:0);
 for(let j=0;j<total;j++){
  let value=roll(size),a=0,b=0,amount=0,done=false;
  let label=(extra&&j===total-1?'Extra play':'Play '+(j+1)+'/'+total);
  switch(type){
   case 'craps':
    a=roll(6);b=roll(6);value=a+b;
    if(value===target){amount=a===b?10:5;label=a===b?'Hard way':'Point made';done=true}
    else if(value===7){label='Seven out';done=true}
    else label='Roll '+value;break;
   case 'roulette':
    value--;amount=value===target?35:(value&&target&&red.has(value)===red.has(target)?1:0);
    label=value===target?'Straight up':'Pocket '+value;break;
   case 'pachinko':amount=value===target?4*(streak?2:1):0;streak=amount?1:0;label='Rush ball '+(j+1);break;
   case 'pusher':streak++;if(value===target){amount=streak*2;streak=0}label=amount?'Stack drops':'Stack '+streak;break;
   case 'pinball':if(value===target)amount=3+streak++*2;label=amount?'Ramp hit':'Ball '+(j+1);break;
   case 'claw':case 'football':
    done=value===target;amount=done?(type==='claw'?5:6):0;
    label=type==='claw'?(done?'Prize caught':'Grab '+(j+1)):(done?'Touchdown':j===4?'Overtime':'Down '+(j+1));break;
   case 'wheel':amount=value===target?8:[0,1,0,2,0,1,0,3][value-1];label='Wedge '+value;break;
   case 'spinner':amount=value===target?6:([1,7].includes(Math.abs(value-target))?1:0);label='Stop '+value;break;
   case 'ladder':amount=value>=target?target:0;label=amount?'Banked':'Slipped';break;
   case 'loteria':value=stack.splice(roll(stack.length)-1,1)[0];amount=value===target?6:0;done=amount>0;label=done?'¡Lotería!':'Draw '+(j+1);break;
  }
  out.push({value,a,b,target,label,cash:asCash(amount*unit)});
  if(done)break;
 }
 return out
}
// Preserve fractional passive income across long sessions with thousands of small deposits.
export function deposit(s,amount){
 const y=amount-(s.fractionError||0),next=s.cash+y;
 s.fractionError=(next-s.cash)-y;
 s.cash=next;
}
export function play(s,id,unit,source){
 if(s.ending||!Number.isInteger(id)||id<1||id>=666||!Number.isFinite(unit)||unit<=0)return null;
 if(id===1&&source!=='manual')return null;
 const st=init(s),p=profile(s,id),tot=st.totals;
 const seat=st.seats[id]??(st.seats[id]={plays:0,rounds:0,dry:0,jackpots:0,cash:0});
 const key=mix(st.seed^Math.imul(id,0x27d4eb2d)^Math.imul(++seat.plays,0x9e3779b1));
 let seed=key;
 const rng=()=>{seed=(seed+0x9e3779b9)>>>0;return mix(seed)/4294967296};
 const round=rng()<p.chance,jackpot=rng()<p.jackpot,extra=rng()<p.extra;
 const mult=p.minimum+Math.min(20,seat.dry*.25);
 seat.dry=jackpot?0:seat.dry+1;tot.plays++;
 if(!round&&!jackpot)return null;
 let frames=[],award=0;
 if(round){
   seat.rounds++;tot.rounds++;
   const slot=['reels','hold','fruit','video','pachislot'].includes(p.type);
   frames=(slot?reels:actionGame)(p,rng,unit,extra);
   if(extra&&((p.type==='hold'&&frames.length>=4)||frames.length>=p.plays+1+(p.type==='reels'||p.type==='video'?1:0)))tot.extras++;
   for(const frame of frames)award+=frame.cash;
 }
 const prize=jackpot?asCash(unit*mult):0;
 if(jackpot){seat.jackpots++;tot.jackpots++}
 const cash=asCash(award+prize);
 seat.cash=asCash(seat.cash+cash);tot.cash=asCash(tot.cash+cash);deposit(s,cash);
 const result={id,type:p.type,name:round?p.name:'Progressive jackpot',source,unit,frames,round,jackpot:prize,cash,extra:round&&extra,serial:seat.plays};
 if(source==='idle')st.last=result;
 return result
}
export function settle(s,id,unit,auto){
 if(id!==666){
   const event=play(s,id,unit,auto?'auto':'manual');
   if(event)init(s).recent.unshift(event);
   if(init(s).recent.length>5)s.features.recent.pop();
   return event
 }
 if(s.won.length!==666||s.won.some((v,i)=>v!==i+1)||s.ending)return null;
 const cash=6*unit;
 const st=init(s);st.totals.plays++;st.totals.jackpots++;st.totals.cash=asCash(st.totals.cash+cash);deposit(s,cash);
 return {id,type:'reels',name:'The Devil’s share',source:'manual',unit,frames:[],round:false,jackpot:cash,cash,extra:false}
}
