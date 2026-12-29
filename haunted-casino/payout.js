import {slotFeature} from './feature-art.js?v=100';
import {tableFeature} from './feature-table.js?v=100';

const $=id=>document.getElementById(id);
const put=(id,value)=>{$(id).textContent=value};
const money=n=>{
 const cents=Math.round(n*100);
 return '$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})
};
const round=n=>Math.round(n*100)/100;
const spinTypes=new Set(['reels','video','pachislot','fruit','hold']);
const spinWord=e=>spinTypes.has(e?.type)?'spin':'play';

// A paytable demonstration. No call to the game engine, random draws or deposits.
export function sample(){
 const cells=[[9,9,9],[0,1,2],[2,10,2],[3,5,4],[1,1,1],[2,0,3],[2,2,2]];
 const frames=cells.map((cells,i)=>{
   const hit=[2,4,6].includes(i);
   return {cells,cols:3,rows:1,lock:[],lines:hit||!i?[0,1,2]:[],cash:hit?3:0,
     label:i?'Free spin '+i+'/6':'3 scatters'}
 });
 return {id:1,type:'reels',name:'Free spins',source:'preview',unit:1,frames,round:true,jackpot:0,cash:9,extra:true}
}

function breakdown(ticket){
 const {event:e,base}=ticket;
 const parts=[];
 if(!ticket.history)parts.push((ticket.id===1?'Reels ':'Machine ')+money(base));
 if(e?.round)parts.push((['reels','video'].includes(e.type)?'Free spins ':'Bonus ')+money(round(e.cash-e.jackpot)));
 if(e?.jackpot)parts.push((e.id===666?'Devil’s share ':'Pot ')+money(e.jackpot));
 return parts.join(' + ')
}
export function stops(e){
 // The star symbols start a round. They never consume an awarded spin.
 return e?.round?e.frames.slice(['reels','video'].includes(e.type)?1:0):[]
}
function label(s){
 put('roundName',s);$('roundName').classList.toggle('long',s.length>16)
}
function meter(side,name,value,hit=false){
 put(side+'Label',name);
 const b=$(side+'Win');b.textContent=value;
 b.className=(value.length>7?'small ':'')+(hit?'winner':value==='No win'?'miss':'')
}
function button(id,text,hot=false){
 const b=$(id);
 b.textContent=text;b.ariaLabel=text;b.className=hot?'hot':''
}

// The only inputs are snapshots of earlier payments. Replaying or advancing
// the glass has no access to the player's cash or to the settlement function.
export function presentation({ticket,view,fast,quick,clack,onPaid,onExit,onDetails,onTotal,onReplay}){
 const {id,event:e,base,gross,history,after}=ticket,preview=e?.source==='preview';
 const kind=e?.type,hold=kind==='hold';
 const plays=stops(e).map(f=>hold?{...f,unit:e.unit}:f),count=plays.length;
 const trigger=e?.round&&['reels','video'].includes(kind);
 const native=kind==='reels'&&!!view.bonus;
 const word=spinWord(e),roundTitle=trigger?'Free spins':e?.name;
 const bonus=round((e?.cash||0)-(e?.jackpot||0));
 const pot=e?.jackpot||0;
 const glass=$('glass'),rack=$('rack');
 const draw=plays[0]?.cells?slotFeature:tableFeature;
 const extra=!!e?.extra&&count>ticket.plays&&!hold;
 let speed=quick,paused=false,finished=false,replay=history,paid=false;
 let running=0,i=0,remaining=0,awarded=0,timer,task,next,lastPaint;
 const text=preview?'Preview · No bet or payout':'Replay · Already paid';
 const original=history?'':ticket.baseLabel+' '+money(base)+(pot?' + pot '+money(pot):'');
 const cashLine=history?'':('Balance '+money(round(after-gross))+' → '+money(after));
 const winRule=kind==='video'?'Match 3+ from the left · W doubles the line':'Match 3 for '+money(3*(e?.unit||1))+' · W is wild';
 const speak=()=>put('resultVoice',['roundName','playLabel','playWin','sumLabel','sumWin','caption','breakdown','credit'].map(id=>$(id).textContent).join('. '));
 function clear(){
  clearTimeout(timer);cancelAnimationFrame(task);next=null
 }
 function schedule(fn,ms){
  clearTimeout(timer);next=fn;
  if(!paused&&!document.hidden)timer=setTimeout(()=>{next=null;fn()},ms)
 }
 function activeButtons(){
  button('left',paused?'Resume':'Pause',paused);
  button('play','See total');button('right',speed?'Slow':'Fast',speed)
 }
 function place(f,t=1){
  if(native){view.bonus(f,0);return}
  if(glass.hidden){
    glass.width=quick||matchMedia('(pointer:coarse)').matches?620:992;
    glass.height=glass.width*400/992;glass.hidden=false
  }
  draw(glass,kind,f,t)
 }
 function stamp(value){
   const el=document.createElement('span');el.className='stamp';el.textContent=value;rack.replaceChildren(el)
 }
 function spots(upcoming=false){
   if(hold){stamp(remaining+' respin'+(remaining===1?'':'s')+' left');return}
   if(!count)return;
   const size=finished?count:awarded;
   while(rack.children.length<size)rack.append(document.createElement('span'));
   for(let k=0;k<size;k++){
     const cell=rack.children[k],done=k<i,cash=plays[k]?.cash,active=upcoming&&k===i&&!finished;
     const val=done?money(cash):active?'◆':'◇';
     if(cell.textContent!==val)cell.textContent=val;
     cell.className=(done?cash?'winner':'':active?'current':'waiting')+(val.length>5?' tiny':val.length>3?' small':'')
   }
 }
 function settle(){
   if(finished)return;
   clear();finished=true;put('awardMark','');
   if(count&&i<count)place(plays[count-1]);
   i=count;remaining=0;
   if(hold)stamp(plays.at(-1).label);
   else if(count)spots();
   else stamp(id===666?'666':pot?'Progressive':ticket.wager?'Cash hit':'Jackpot');
   if(count)label(trigger?count+' free spins':e.name);
   else label(id===666?'Paid in full':pot?'Pot awarded':ticket.title);
   const left=count?bonus:pot||base;
   meter('play',count?(trigger?'Free spins':'Bonus'):pot?(id===666?'Extra':'Pot'):'Machine',money(left),left>0);
   meter('sum',preview?'Example win':replay?'Already paid':'Total paid',money(gross),gross>0);
   const lost=count&&bonus===0;
   const message=id===1&&!ticket.r?.win&&lost&&!pot?(gross?'Free spins paid $0':'No win · $0 paid'):ticket.result;
   // After the final free game, put the three winning symbols back under
   // the jackpot banner. The original round remains available via Replay.
   if(id===1&&ticket.r?.win&&count&&!replay){
     glass.hidden=true;view.setReels(ticket.reels,0)
   }
   put('caption',preview?'Preview · No money added':history?'Replay · Already paid':message);
   put('breakdown',breakdown(ticket));
   put('credit',preview?'Your balance is unchanged':history?money(gross)+' credited earlier':cashLine);
   if(!paid){paid=true;onPaid()}
   button('left',count?'Replay':history||id===1||ticket.wager?'Rules':'Story');
   button('play',ticket.exit,true);
   button('right',count?'Details':'Payout');
   onTotal?.(replay);
   speak()
 }
 function start(again=false){
   if(again)onReplay?.();
   clear();replay=history||again;finished=paused=false;
   i=running=0;remaining=ticket.plays+(e?.extra?1:0);
   awarded=ticket.plays;
   rack.replaceChildren();glass.hidden=true;
   if(native)view.setReels(ticket.reels,0);
   if(!count)return settle();
   view.label('');view.readout('');
   if(trigger)place(e.frames[0]);
   spots(true);activeButtons();
   label(trigger?awarded+' free spins':roundTitle);
   meter('play',history?'Bet':'Base win',money(history?0:base));
   meter('sum','Bonus total','$0');
   put('caption',preview?'Preview · No bet or payout':replay?'Replay · Already paid':trigger?'Three brass stars':e.name);
   put('breakdown',history?(preview?'Example stake ':'Original stake ')+money(e.unit):original);
   put('credit',trigger?'No extra bet · Original win kept':hold?'New stars pay '+money(e.unit)+' each · No extra bet':'No extra bet · Up to '+remaining+' '+word+'s');
   speak();
   schedule(begin,speed?850:1550)
 }
 function begin(){
   put('awardMark','');spots(true);
   const f=plays[i],elapsed=speed?265:625,ms=fast?0:elapsed;
   if(hold)label('Hold and spin');
   else label((trigger?'Free ':kind==='fruit'?'Nudge ':kind==='pachislot'?'Bonus ':'')+word+' '+(i+1)+' of '+awarded);
   meter('play','This '+word,'…');
   put('caption',replay?(preview?'Preview · No payout':'Replay · Already paid'):trigger?'Free spins · No extra bet':e.name+' · No extra bet');
   put('breakdown',history?roundTitle:original);
   put('credit',trigger?winRule:hold?'New stars pay '+money(e.unit)+' and refill respins':ticket.hint);
   if(native)view.bonus(f,ms);
   if(!ms||native){
     if(!native)place(f);
     timer=setTimeout(()=>land(f),ms+45);return
   }
   const startTime=performance.now();lastPaint=-1;
   function frame(now){
     const t=Math.min(1,Math.max(0,(now-startTime)/ms));
     if(t===1||lastPaint<0||now-lastPaint>=(quick?30:15)){place(f,t);lastPaint=now}
     if(t<1)task=requestAnimationFrame(frame);else land(f)
   }
   task=requestAnimationFrame(frame)
 }
 function land(f){
   running=round(running+f.cash);i++;
   if(hold)remaining=i===count?0:f.lines.length?3:remaining-1;
   spots();
   meter('play','This '+word,f.cash?'+'+money(f.cash):'No win',f.cash>0);
   meter('sum','Bonus total',money(running),!!f.cash);
   if(f.cash)clack(2,true);
   if(hold)label(f.label);
   if(!replay){
     const what=hold&&f.lines.length&&remaining?'Respins reset to 3':f.label==='Nudge'?'Nudge':trigger?(kind==='video'?'Payline win':'Three in a row'):e.name;
     put('caption',f.cash?what+' · +'+money(f.cash):'No win · $0 this '+word)
   }
   speak();
   schedule(i===count?settle:extra&&i===awarded?extend:begin,
     f.cash?(speed?800:1450):(speed?540:980))
 }
 function extend(){
   awarded++;spots(true);put('awardMark','+1 '+(trigger?'free ':'')+word);
   label('Extra '+word+' awarded');
   put('caption',replay?text:'Second wind · Extra '+word);
   put('credit','One more '+word+' at no cost');
   speak();schedule(begin,speed?800:1450)
 }
 function input(key){
   if(finished){
     if(key==='play'){clear();onExit()}
     else if(key==='left'&&count)start(true);
     else if(key==='right'||key==='left')onDetails(key==='left');
   }else if(key==='play')settle();
   else if(key==='right'){speed=!speed;activeButtons()}
   else if(key==='left'){
     paused=!paused;activeButtons();
     // Finish a moving reel before pausing. Timers between stops may be held indefinitely.
     if(next){if(paused)clearTimeout(timer);else schedule(next,150)}
   }
 }
 function visibility(){
   if(!next||finished)return;
   if(document.hidden)clearTimeout(timer);else if(!paused)schedule(next,850)
 }
 return {start,settle,input,visibility}
}
