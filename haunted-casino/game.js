import {guest,greeting,snapshot,shiftRows,crewFace,handoff} from './crew.js?v=170';
import {livery} from './livery.js?v=140';
import {terms,aimPoints} from './contracts.js?v=130';
import {passage} from './passage.js?v=170';
import {notes,sceneBody,margin,notebook,knock} from './evidence.js?v=150';
import {theatre} from './showtime.js?v=170';
import * as E from './engine.js?v=170';
import * as B from './features.js?v=110';
import {presentation,stops,sample} from './payout.js?v=130';
import {floors,trick} from './tricks.js?v=070';

import {typeOf} from './mix.js';
import {fruit} from './fruit.js?v=130';
import {pinball} from './pinball.js?v=130';
import {euro} from './euro.js?v=130';
import {board} from './board.js?v=160';
import {mechanism} from './mechanisms.js?v=160';
import {casing} from './cabinets.js?v=160';
import {special} from './dice.js?v=130';
import {tabla} from './tabla.js?v=130';
import {video} from './video.js?v=130';

const $=id=>document.getElementById(id), stage=$('stage'),panel=$('panel'),inner=$('inner');
const icons={
 cash:'<circle cx="12" cy="12" r="10" fill="#d88821" stroke="#ffe18a"/><circle cx="12" cy="12" r="7" fill="none" stroke="#7c3f19"/><path d="M12 7 16 12 12 17 8 12Z" fill="#ffeaa6" stroke="none"/>',
 soul:'<path fill="#1b846d" d="M12 2C13 9 5 8 5 15a7 7 0 0 0 14 0c0-6-4-10-7-13Z"/><path d="M13 10c0 4-5 4-4 7s6 3 6-1Z" fill="currentColor"/>',
 favor:'<path d="M4 3 6 10 12 7 18 10 20 3Q25 15 12 22 0 15 4 3Z" fill="#7c336c"/><path d="m7 12 3 2m7-2-3 2"/>',
 lift:'<rect x="3" y="2" width="18" height="20" rx="2"/><path d="m8 10 4-4 4 4m-8 4 4 4 4-4"/>',
 arrow:'<path d="m3 13 9-10 9 10-6-1v6H9v-6Zm6 9h6"/>',
 crown:'<path d="m3 7 5 5 4-8 4 8 5-5-2 11H5Zm3 14h12"/><circle cx="12" cy="14" r="1"/>',
 book:'<path d="M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2Zm0 0v15M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3q-1 1-1 2m0 3v.2"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
 silent:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>'
};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[k]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
// Practice cabinets live entirely in this tab, separate from synced progress.
const query=new URLSearchParams(location.search),trial=query.has('trial');
const demo=trial?Number(query.get('machine')):0;
const firstByType=new Map();
for(let id=1;id<=666;id++)if(!firstByType.has(typeOf(id)))firstByType.set(typeOf(id),id);
const samples=[...firstByType.values()];
// Optional checkpoints for trying the scene without touching a campaign,
// the ordinary practice Lobby or the independent cabinet trials.
const scene=trial&&['release','death','shift'].includes(query.get('scene'))?query.get('scene'):'';
const previewFloor=trial&&(query.get('floor')==='1'||!!scene);
const previewSeat=previewFloor?2:samples.includes(demo)&&demo>1?demo:1;
const storage=scene?'dead-mans-luck-scene-17-'+scene:previewFloor?'dead-mans-luck-trial-lobby-15':trial?(previewSeat===1?'dead-mans-luck-trial-12':'dead-mans-luck-trial-13-'+previewSeat):'dead-mans-luck-1';
const store=()=>trial?sessionStorage:localStorage;
function practice(id){
 const t=E.fresh();
 if(id===1)return t;
 t.id=id;t.won=E.series(1,id-1);t.wins=t.high=t.serial=t.won.length;
 t.floorControl=id>5;t.fate.arrived=true;
 t.route={id,run:0,seated:!previewFloor,chat:0};
 if(scene){
   // Begin at the end of a paid clue, with Night Deposit already staffed.
   t.won.push(4);t.serial=t.wins=t.high=2;t.favors=0;t.souls=4;
   t.features.seed=9;
   E.begin(t);E.choice(t,E.menu(t).correct);
   if(scene==='release'){
     t.pendingWin={id:2,spin:t.spin,cycle:0,after:t.cash,wager:false,moves:0}
   }else if(scene==='death'){
     t.cash=0;E.checkBankroll(t)
   }
   return t
 }
 // A practice seat starts on the same $30 bankroll with earlier helpers
 // paused, so a late cabinet can be tested without a windfall from idle play.
 for(let f=1;f<=E.maxFloor(t);f++)if(E.helpers(t,f))t.controls[f-1].on=false;
 return t
}
let state,persistent=true;
try{
 const source=store().getItem(storage);
 if(source){
   const x=JSON.parse(source);
   if(x.v!==1||!E.validProgress(x)||x.controls.length!==30)throw Error();
   state=x;
 }
}catch{persistent=false}
const s=state||practice(previewSeat);
E.migrate(s);
const found=id=>!!notes[id]&&s.evidence?.[id]===true;
function save(){if(persistent)try{store().setItem(storage,JSON.stringify(s))}catch{persistent=false}}
let timer,ctx,clackBuffer;
function toast(text){$('toast').textContent=text;$('toast').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('on'),3000)}
function audio(){
 if(s.muted)return;
 try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   return ctx
 }catch{}
}
function clack(count=1,win=false){
 if(s.muted)return;
 try{
  if(!audio())return;
  if(!clackBuffer){
    clackBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.06),ctx.sampleRate);
    const data=clackBuffer.getChannelData(0);
    let seed=17;
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      data[i]=(seed/2147483648-1)*.3*Math.exp(-i/(ctx.sampleRate*.009))
    }
  }
  if(quick())count=Math.min(count,4);
  for(let k=0;k<count;k++){
    const src=ctx.createBufferSource(),b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=(win?4700:1250)+(k*507+s.spin*191)%900;b.Q.value=2;
    src.buffer=clackBuffer;src.connect(b);b.connect(ctx.destination);src.start(ctx.currentTime+(win?.052:.078)*k);
  }
 }catch{}
}
function flat(){
 stage.classList.add('flat');
 stage.insertAdjacentHTML('afterbegin','<div id="flat"><div id="flatname"></div><div id="drums"></div><div id="flatmsg"></div></div>');
 return {label:t=>$('flatname').textContent=t,readout:t=>$('flatmsg').textContent=t,pause(){},update(){},setReels(a){$('drums').innerHTML=a.map(n=>n===9?'<div>6</div>':`<div style="background-image:url(symbols.webp);background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></div>`).join('')}}
}
let view;
try{
 const {cabinet}=await import('./iron.js?v=140');
 view=cabinet(stage)
}catch{
 stage.querySelectorAll(':scope > canvas').forEach(el=>el.remove());
 view=flat()
}
// Keep only the current cabinet's dedicated drawing surface in memory.
const factories={fruit,hold:fruit,roulette:euro,ladder:euro,pinball,craps:special,football:special,claw:special,loteria:tabla,spinner:tabla,video,pachislot:video,pachinko:board,pusher:board,wheel:board};
const exhibit=casing(stage),lobbyBoard=root=>board(root,mechanism);
let activeFactory,activeCanvas,mountedId,aimSteps=0;
function mount(type,id){
 const factory=exhibit.has(id)?lobbyBoard:factories[type];
 if(activeFactory!==factory){
   if(insert){
     insert.show('reels',0);
     activeCanvas.remove();
     activeCanvas.width=activeCanvas.height=1;
     activeCanvas=null;insert=null
   }
   if(factory){
     const host=document.createDocumentFragment();
     insert=factory(host);activeCanvas=host.firstElementChild;stage.append(host)
   }
   activeFactory=factory
 }
 if(mountedId!==id){aimSteps=0;mountedId=id}
 insert?.show(type,id);
 exhibit.fit(id,activeCanvas)
}
function setAim(steps){
 if(!insert)return;
 const delta=steps-aimSteps;
 for(let i=0;i<Math.abs(delta);i++)insert.adjust(Math.sign(delta));
 aimSteps=steps
}
const names={fruit:'Fruit machine',hold:'Hold and spin',roulette:'Roulette',ladder:'Risk ladder',pinball:'Pinball',reels:'Classic reels',pachinko:'Pachinko',pusher:'Medal pusher',wheel:'Prize wheel',spinner:'Clock spinner',craps:'Bubble craps',loteria:'Lotería',football:'Graveyard Gridiron',video:'Video reels',claw:'Claw crane',pachislot:'Pachislot'};
const verbs={fruit:'Hold',hold:'Lock',roulette:'Spin',ladder:'Risk',pinball:'Fire',reels:'Spin',pachinko:'Fire',pusher:'Drop',wheel:'Spin',spinner:'Spin',craps:'Roll',loteria:'Call',football:'Play',claw:'Grab',video:'Spin',pachislot:'Spin'};
const badge=id=>guest(s,id)?.badge||'';
const fmt=E.cash;
const short=n=>n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=10000?(n/1e3).toFixed(1)+'K':Math.floor(n).toString();
const pad=n=>String(n).padStart(3,'0');
const num=n=>Math.floor(n).toLocaleString('en-US');
const delay=ms=>new Promise(done=>setTimeout(done,ms));
const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
let locked=false,type,insert,displayId=0,cur,modal='',selected='all',lastSave=0;
const max=()=>E.maxFloor(s),control=()=>s.controls[max()-1];
const action=(key,label,sub='',cl='',disabled=false)=>`<button data-do="${key}" class="${cl}" ${disabled?'disabled':''}>${label}${sub?'<small>'+sub+'</small>':''}</button>`;
const big=(key,t,sub='',dis=false)=>action(key,t,sub,'major',dis);
const row=(a,b)=>'<div class="row">'+a+b+'</div>';
function show(page,title,body,tag='Dead Man’s Luck'){
 if(spinning)toggled(false);
 if(walk.active())walk.stop();
 modal=page;
 inner.innerHTML=`<div class="eyebrow">${tag}</div><h1 id="heading">${title}</h1>${body}`;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
function close(){
 if(panel.open)panel.close();
 modal='';
 if(walk.active())walk.resume()
}
panel.addEventListener('cancel',e=>{e.preventDefault();close()});
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}});
const money=n=>{
 const cents=Math.round(n*100);
 return '$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})
};
const pct=n=>+(n*100).toFixed(2)+'%';
const line=(title,value)=>`<div class="cashline"><span>${title}</span><b>${value}</b></div>`;
const walletText=n=>n<10000?money(n):'$'+short(n);
function wallet(){
 setText('cash',walletText(s.cash));
 setText('souls',short(s.souls));
 setText('favors',short(s.favors))
}
let player=null,tableId=1;
const crew=handoff({s,audio,fast});
const house=theatre({state:s,audio,trial,format:money,odds:id=>E.luckOdds(s,id),refill:()=>E.respawnCash(s)});
function bankMeter(){
 $('bankroll').hidden=s.ending;
 const id=s.id;
 $('bankroll').classList.toggle('low',s.cash<=3*E.price(s));
 setText('funds',money(s.cash));
 const name=id===1?'Match':id===666?'Double':'Bonus';
 setText('luckValue','Luck +'+E.luck(s)+'%  ·  '+name+' '+Math.min(100,E.luckOdds(s,id))+'%')
}
function showDeath(){
 if(panel.open)close();
 if(walk.active())walk.hide();
 toggled(false);locked=true;soundIcon();house.death()
}
function enterGame(key){
 if(!$('curtain').open)return;
 if(key==='sceneaudio')return mute();
 const respawn=key==='respawn';
 if(respawn){
   const ids=s.fate.death?.ids;
   if(!E.respawn(s))return;
   // The certificate shows the whole house. On the next walk, show the
   // same gift on just the cabinets on this floor, even after a reload.
   s.pendingLights=ids.filter(id=>id>1&&E.floorFor(id)===max());
   if(insert){insert.adjust(1);insert.adjust(-1)}
   if(s.route)s.route.seated=true
 }else if(key!=='arrive'||s.fate.arrived)return;
 s.fate.arrived=true;
 locked=false;save();sync();house.reveal(!respawn);
 if(respawn&&!fast&&$('luckValue').animate){
   $('luckValue').animate([{color:'#fff7d7',textShadow:'0 0 12px #fdfa75',background:'#805e14'},
     {color:'#b2ffd0',textShadow:'0 0 8px #7cfa9c',background:'#133125',offset:.7},
     {color:getComputedStyle($('luckValue')).color}],{delay:250,duration:1850})
 }
 // Put keyboard control on the lever, without consuming a pull.
 $('play').focus({preventScroll:true})
}
function mute(){
 s.muted=!s.muted;
 if(s.muted){house.silence();crew.hush()}else clack(1,true);
 save();soundIcon()
}

function remember(id,wager=false){
 // The original spin and its cash are saved together. A reload can show the
 // same receipt again without making another draw or crediting a second win.
 s.pendingWin={id,spin:s.spin,cycle:s.cycle,after:s.cash,wager,moves:s.moves||0}
}
const prizes={
  2:'Your first helper · +1 soul',3:'Cash Out unlocked · +1 favor',
  5:'Floor Control unlocked · +1 soul and favor',666:'The exit is open'
};
const hints={
  hold:'Each new star pays and refills three respins.',fruit:'A nudge can complete a pair.',pachislot:'Match the locked center drum.',
  wheel:'Land on the lit wedge for 8×.',pachinko:'The skull gate pays 4×. Consecutive hits pay 8×.',
  pusher:'Get the stack over the ledge.',craps:'Make the point before a seven.',football:'Find the open lane for a touchdown.',
  loteria:'Match the caller’s picture.',roulette:'Match the number or the pocket color.',claw:'Catch the prize to collect.',
  spinner:'The marked stop and its neighbors pay.',pinball:'Hit the lit ramp. Each hit raises the prize.',ladder:'Reach the lit rung to collect.'
};
function makeTicket(replay){
 const {id,after}=replay||s.pendingWin,history=!!replay;
 const m=E.menu({id,cycle:s.cycle}),entry=id===1;
 const wager=!history&&!!s.pendingWin.wager;
 const r=history?null:entry?s.opening:wager?s.hand:s.receipt;
 const event=replay||r.feature,gross=history?event.cash:entry?r.cash:r.payout;
 const base=history?0:entry?Math.round((gross-(event?.cash||0))*100)/100:r.base;
 const reels=wager?r.reels:entry&&!history?r.reels:entry?[1,0,2]:Array(3).fill(id===666?9:E.symbols(id));
 const result=history?'Replay':wager?
   (r.forfeit?'One soul lost':base||!gross?r.label:event?.jackpot?'Pot collected':'Bonus paid')+
     (s.fate.death?' · Out of cash':gross?' · Stay at #'+pad(id):' · No win'):
   entry?r.win?'Gate open · '+r.label:s.fate.death?'Gate closed · Out of cash':'Gate closed · Keep spinning':
   prizes[s.won.length]||(m.boss?'Floor cleared · +1 soul and favor':badge(id).split(' · ')[0]+' joins your crew');
 const exit=history?'Back':wager?s.fate.death?'Continue':'Return':entry?!r.win?s.fate.death?'Continue':'Return':'To aisle':id===666?'Exit':m.boss?'Take lift':'Stand up';
 const baseLabel=history?'Replay':wager?r.forfeit?'Boss wager':r.label:entry?'Base spin · '+r.label:r.bonus===2?'Machine win · Doubled':'Machine win';
 return {id,after,history,wager,m,r,event,gross,base,reels,result,exit,title:m.title,baseLabel,plays:B.profile(s,id).plays,hint:hints[event?.type]||''}
}
function details(ticket,story){
 const {id,m,event:e,r,base,history,baseLabel,gross,after}=ticket;
 const preview=e?.source==='preview';
 const list=stops(e),word=list[0]?.cells?'Spin':'Play';
 const prize=s.won.length===5?'Floor Control unlocked. Give orders to any open floor, a wing or the entire casino.':s.won.length===3?'One demon favor. Cash Out is available.':s.won.length===2?'The chain falls away. “Go on. I’ll play this one for you.” You gain a soul. Your first helper now earns cash and souls.':id===9?'The Pallbearers have been penalized for too many men in the grave.':'';
 const notes=history||id===1||ticket.wager?'':('<p>'+m.after+'</p>'+(prize?'<p class="hint">'+prize+'</p>':'')+
   (m.boss&&id!==666?'<p><em>'+m.data.mechanic+' · '+m.data.perk+(B.award(m.floor)?'<br>'+B.award(m.floor):'')+'</em><br>+1 soul and +1 demon favor</p>':'')+
   (E.wingEnd.includes(id)?'<p>Reincarnation is ready for this wing.</p>':'')+
   (id===666?'':'<p class="mini">'+badge(id)+'<br>This seat now plays for you.</p>'));
 const charge=history||r.house?0:id===1||ticket.wager?r.stake:s.price;
 const receipt=(history?'<p>'+(preview?'Preview only. No money changed hands.':'Replay only. This bonus was already paid.')+'</p>':
  line('Stake paid',money(charge))+line(baseLabel,money(base))+(r.extra?'<p class="mini">Includes '+money(r.extra)+' for aim.</p>':''))+
  (list.length?'<h2>'+e.name+'</h2>'+list.map((f,i)=>line(word+' '+(i+1)+(f.label==='Nudge'?' · Nudge':''),f.cash?'+'+money(f.cash):'No win · $0')).join('')+
   line('Bonus total',money(e.cash-e.jackpot)):'')+
  (e?.jackpot?line(id===666?'Devil’s share':'Progressive jackpot',money(e.jackpot)):'')+
  line(preview?'Example total':'Total paid',money(gross))+
  (history?'':line('Net after stake',(gross>=charge?'+':'−')+money(Math.abs(gross-charge)))+
   line('Balance after payout',money(after)))+
  (id===1&&!history?'<p>'+(r.win?'You matched three on the original spin. The gate opens.':'Only three matching symbols on the original spin open the gate.')+'</p>':'');
 const rules=(ticket.wager?stakeRules(id):'')+(id===1?'<p>Match three on a regular spin to open the gate. Three skulls pay 5×, cherries 8× and bells 12×. A pair returns your stake. Free spins cost nothing. You die only if your bankroll is $0 after all payouts.</p>':'')+'<p>'+B.profile(s,id).rule+'</p>';
 show('slip',story?(notes?m.title:'Machine rules'):'Payout details',(story?notes||rules:receipt+notes)+big('close','Back to cabinet'),'#'+pad(id)+' · '+(preview?'Preview':history?'Replay':m.title))
}
function soundIcon(){
 for(const id of ['volume','sceneAudio']){
   $(id).innerHTML=svg(s.muted?'silent':'sound');$(id).ariaLabel=s.muted?'Enable effects':'Mute effects'
 }
}
function present(replay=null,resume=false){
 const ticket=makeTicket(replay),{id,event:e,m,history}=ticket;
 locked=true;
 walk.hide();view.pause(document.hidden);
 $('toast').classList.remove('on');
 stage.classList.add('inplay');
 $('feature').hidden=false;
 $('loc').disabled=$('wallet').disabled=true;soundIcon();
 $('floor').textContent='Floor '+String(m.floor).padStart(2,'0')+'  /  30';
 $('title').textContent=m.data.name;
 $('progress').textContent=(history?(e.source==='preview'?'Preview':'Replay'):'Machine')+' '+pad(id)+' / 666';
 if(resume||history){
   const kind=typeOf(id);
   view.update({id,type:kind,floor:m.floor,won:!ticket.wager||ticket.r.outcome==='cash'});
   if(history){
     exhibit.clear();
     if(activeCanvas)activeCanvas.style.visibility='hidden';
     if(!e.round&&kind!=='reels')view.update({type:'reels'});
   }else{
     mount(kind,id);
     setAim(s.pendingWin.moves||0);
     const hit=!ticket.wager||ticket.r.outcome==='cash';
     insert?.play(0,hit,ticket.wager?ticket.r.outcome:'jackpot',s.spin)
   }
   view.setReels(ticket.reels,0)
 }
 view.label('');view.readout('');
 if(!history){wallet();$('cash').textContent=walletText(ticket.after-ticket.gross)}
 player=presentation({ticket,view,fast,quick:quick(),clack,
   onTotal:again=>{if(!again)house.celebrate(ticket,resume&&!!state)},
   onReplay:house.stopShow,
   onPaid(){
     wallet();
     // The receipt covers just this wager. Ongoing helper income becomes
     // visible again on return to the floor, separate from the win.
     if(!history)$('cash').textContent=walletText(ticket.after)
   },
   onDetails:story=>details(ticket,story),
   onExit(){
     house.stopShow();player=null;locked=false;
     if(!history)delete s.pendingWin;
     stage.classList.remove('inplay');
     $('feature').hidden=$('glass').hidden=true;
     $('loc').disabled=$('wallet').disabled=false;
     $('glass').width=$('glass').height=1;
     $('play').className='';$('play').removeAttribute('aria-label');
     if(activeCanvas)activeCanvas.style.visibility='';
     displayId=0;sync();save();
     if(history)bonuses(tableId);
     else if(s.fate.death)showDeath();
     else if(s.ending)ending();
     else if(id===1&&ticket.r.win)house.openGate();
     else if(!ticket.wager&&id>1&&id<666)crew.play(id);
   }
 });
 if(resume)player.settle();else player.start()
}
let replays=[];
function stakeRules(id){
 if(id===1||id===666)return '';
 const p=terms(id),arrows=p.type!=='reels';
 const fee=E.stake(s,E.floorFor(id));
 const boss=id===E.end[E.floorFor(id)];
 const prize=E.jackpotBase(s,id,fee);
 return '<h2>Paid play · '+money(fee)+'</h2><p>'+tips[p.type]+'</p>'+
   '<div class="box">'+line(p.win+' · '+p.multiplier+'×',p.hit+'%')+
   line('Spot the rig',p.rig+'%'+(arrows?' · '+terms(id,true).rig+'% aimed':''))+
   line('Solve for jackpot',money(prize)+(arrows?' · '+money(prize+Math.ceil(.2*prize))+' aimed':''))+'</div>'+
   '<p>Cash hits keep you seated. Catch the house cheating and tap Inspect to solve the trick on the same bet. A jackpot can also double. '+(arrows?'Good aim also adds 20% to the jackpot, rounded up. ':'')+
    (boss?'A wrong answer costs one soul and the wager.':'Wrong answers get a free retry.')+'</p>'+
   '<p class="mini">Every settled bet gets a chance at the bonus and the pot. You die only at $0 after the last payout.</p>'
}
function bonuses(id=s.id){
 tableId=id;
 const st=B.init(s),tot=st.totals,p=B.profile(s,id),seat=st.seats[id],f=E.floorFor(id);
 const known=E.cleared(s,id),base=id===1?(known?s.opening?.stake??1:E.openingBet(s)):known?Math.max(.01,Math.round(E.idle(s,f)[0]*300/E.helpers(s,f))/100):E.price(s);
 const intro=id===1;
 const info=intro?'':(known||id===666?'':stakeRules(id)+'<h2>'+p.name+' · Free plays</h2>')+`<p>${p.rule}</p>`+(id===666?'':p.type==='reels'||p.type==='pachislot'?'<p>Three matching symbols pay 3× the stake. W is wild.</p>':p.type==='video'?'<p>Three, four or five in a row from the left pay 3×, 6× or 12×. W is wild and doubles that line.</p>':p.type==='fruit'?'<p>A matching trio pays 3× the stake.</p>':p.type==='hold'?'<p>Each new star pays one stake. Fill all nine to add 15 stakes.</p>':'');
 const pay=id===666?info:info+
 (intro?'<p>Match three on a regular spin to open the gate. Each spin costs $1. If you have less, you bet the remaining change and wins scale with that bet. A pair refunds your bet.</p><div class="box"><b>Three of a kind · '+E.gateOdds(s)+'% per spin</b><br>Skulls 5× · Cherries 8× · Bells 12×<br>Pair · '+E.pairOdds(s)+'% per spin</div><p class="mini">Three brass stars on the glass start free spins at no extra cost. Your original win stays yours, even if every free spin misses. Match three in a row for 3× your stake. A W stands in for any symbol. Only the original spin opens the gate. The house checks for $0 after every payout, including your free spins. This seat has no helper.</p>'+action('preview','Preview free spins','Try a sample round with no bet or payout.'):'')+
 `<div class="box">${line('Bonus round · '+p.plays+' plays',pct(p.chance))}${line('Extra try during a round',pct(p.extra))}${line('Progressive jackpot',pct(p.jackpot))}${line('Current pot',B.pot(s,id)+'×') }
 <small>${known&&!intro&&!s.controls[f-1].on?'Floor paused':(known&&!intro?'Helper':'Your')+' stake '+money(base)+' · Pot '+money(Math.round(base*B.pot(s,id)*100)/100)}</small></div>`+
 (seat?`<p class="mini">This seat earned ${money(seat.cash)} from ${num(seat.rounds)} rounds and ${num(seat.jackpots)} pots.</p>`:'');
 replays=[st.last,...st.recent].filter(Boolean);
 const list=replays.map((e,k)=>action('replay-'+k,'#'+pad(e.id)+' · '+e.name+'  +'+money(e.cash),
   (e.source==='idle'?'Last helper bonus':e.source==='auto'?'Auto':'Manual')+(e.frames.length?' · Watch replay':' · View payout'))).join('');
 const luckInfo=line('Luck at #'+pad(id),'+'+E.luck(s,id)+'%')+
   (id===666?line('Double the base payout',E.doubleOdds(s)+'%'):'')+
   '<p class="mini">Each death adds one percentage point to '+(intro?'your chance to match three.':id===666?'the chance to double the base payout. Your six extra stakes stay fixed.':'the bonus round chance shown above.')+' Odds stop at 100%.</p>';
 const staffed=known&&!intro&&!s.ending;
 show('bonuses',intro?'Last Call':known||id===666?p.name:names[p.type],(staffed?'<div id="crewFace"></div>':'')+pay+luckInfo+action('odds','Upgrade bonus chances',s.credits+' credits available')+
 '<h2>Casino bonus totals</h2>'+line('Cash earned',money(tot.cash))+line('Rounds / extra plays',num(tot.rounds)+' / '+num(tot.extras))+line('Cash jackpots',num(tot.jackpots))+
 (list?'<h2>Recent bonuses</h2>'+list:'')+
 `<details><summary>How bonuses work</summary><p>Free spins cost nothing. The upper windows record each stop. This spin shows its individual payout. Bonus total adds up all the free plays. Total paid includes your original win, the bonus and any progressive jackpot. A round can pay $0.</p><p>Every settled wager from #1 through #665 gets a chance at a round and a separate chance at the pot. A missed pot grows by a quarter stake, up to 20 more stakes. A win resets it. Extra tries go unused if the round ends early.</p>
 <p>Every 45 seconds each running floor gives all its helpers another chance, even while you’re away. Each uses three seconds of its own cash production as a free stake. Pausing the floor freezes this clock.</p>
 <p>Bonus cash never opens a lock. Your own win at #666 opens the exit.</p></details>`+action('register','All cleared machines'),
 `#${pad(id)} · ${names[p.type]} · ${p.style}`);
 if(staffed)crewFace(s,id)
}
function watch(i){
 const e=i===-1?sample():replays[i];if(!e)return;
 close();present(e)
}
function odds(){
 const id=Math.min(665,s.id),p=B.profile(s,id),values=[p.chance,p.extra,p.jackpot];
 const list=B.upgrades.map(([name,desc,points],k)=>{
   const lv=s.features.levels[k],maxed=lv>=B.limit,cost=B.price(s,k);
   const details=maxed?'Max level':cost+' credits · +'+points+' percentage points';
   const sub=desc+'<br>'+pct(values[k])+(maxed?'':' → '+pct(Math.min(1,values[k]+points/100)))+' · '+details;
   return action('bonusbuy-'+k,name+' · '+lv+'/'+B.limit,sub,'',s.ending||maxed||s.credits<cost)
 }).join('');
 show('odds','Bonus upgrades',`<p>These upgrades improve every machine through #665, including helpers and Auto. Here’s how they affect #${pad(id)}.</p>`+
 list+'<p class="mini">Earn credits at Cash Out after three wins. Keep your levels through Cash Out and Reincarnation. Ascension clears them.</p>'+
 action('bonuses','View bonuses and replays')+action('shop','Other upgrades')+action('prestige','Prestige'),s.credits+' credits available')
}


let spinning=false,autoTimer=0;
function toggled(on){
 spinning=on;
 clearTimeout(autoTimer);
 $('right').textContent=on?'Stop':'Auto';
 $('right').ariaLabel=on?'Stop spinning':'Auto spin until a jackpot, bonus or death';
 $('right').classList.toggle('lit',on)
}
function observation(id,review=false){
 const n=notes[id],known=found(id);
 if(!n||(review&&!known))return;
 show(review?'archive':'observation',known?n.title:n.where,sceneBody(id,known,review,action),
   review?'Lobby sketches · '+n.where:known?'Lobby · '+n.where:id===4?'Lobby · EXIT':'Lobby · Service passage')
}
const walk=passage({stage,panel,save,muted:()=>s.muted,found,
 discover:id=>observation(id),knock:()=>knock(audio()),
 // Keep audio initialization out of the movement loop.
 stepSound:()=>{if(ctx?.state==='running')clack()},fast,
 describe(id){
   const f=E.floorFor(id),boss=id===E.end[f];
   const p=B.profile(s,id);
   return {title:trick(id,f,boss,s.cycle).title,boss,cleared:E.cleared(s,id),open:E.playable(s,id),
     machine:names[typeOf(id)],chance:pct(p.chance),pot:money(B.pot(s,id)*E.stake(s,f)),stake:money(E.stake(s,f)*(id===666?3:1)),
     luck:E.luck(s,id),working:s.controls[f-1].on,
     greeting:id>1&&id<666&&E.cleared(s,id)?greeting(s,id):'',
     name:id===666?'The Devil':id===1?'':guest(s,id).name}
 },
 inspect:id=>bonuses(id),
 enter(id){
   if(!E.select(s,id))return;
   Object.assign(s.route,{id,seated:true,chat:0,pin:0});
   displayId=0;sync();save();house.reveal(true)
 }
});
function locationSync(){
 const id=s.id,open=id===1,free=!open&&s.stage==='ready'&&!s.ending;
 stage.classList.toggle('opening',open);
 const old=s.route;
 if(!old||old.id!==id||old.run!==s.cycle){
   s.route={id,run:s.cycle,seated:!free,chat:0};
   if(old&&old.run===s.cycle&&old.floor===cur.floor&&Number.isFinite(old.x)){
     const {floor,x,z,yaw,pitch,layout}=old;
     Object.assign(s.route,{floor,x,z,yaw,pitch,layout,pin:E.playable(s,old.pin)?old.pin:0})
   }
 }
 const route=s.route;
 if(!free)route.seated=true;
 $('stand').hidden=!free||!route.seated;
 if(free&&!route.seated){
   walk.show(route,{floor:cur.floor,won:s.won,flash:s.pendingLights,cast:s.crowd+(control().turn||0)});
   delete s.pendingLights;
   view.pause(true);
   return true
 }
 walk.hide();view.pause(document.hidden);return false
}
function quick(){return walk.mode()==='fast'}
function openingStatus(){
 const r=s.opening;
 return !r?'THREE OF A KIND':r.feature?'TOTAL PAID '+money(r.cash):r.label.toUpperCase()+(r.cash?'  +'+money(r.cash):'  ·  SPIN AGAIN')
}
async function natural(){
 if(locked||panel.open||s.id!==1)return;
 const r=E.normalSpin(s);
 if(!r){
   if(s.fate.death){save();showDeath()}
   return
 }
 if(r.win||r.feature)remember(1);
 locked=true;save();
 $('cash').textContent=walletText(s.cash-r.cash);
 const ms=fast?0:quick()?240:spinning?465:690;
 $('play').textContent='…';
 view.readout('');view.setReels(r.reels,ms);clack(6);
 await delay(ms+45);
 if(r.win||r.feature||s.fate.death||document.hidden)toggled(false);
 const base=Math.round((r.cash-(r.feature?.cash||0))*100)/100;
 view.readout(r.label.toUpperCase()+'  ·  '+money(base),r.win);
 bankMeter();
 if(base&&!r.win)clack(2,true);
 if(r.win||r.feature){
   await delay(fast?220:quick()?340:620);
   return present()
 }
 wallet();
 if(s.fate.death){
   await delay(fast?80:quick()?280:570);
   return showDeath()
 }
 view.readout(openingStatus());locked=false;balance();
 if(spinning)autoTimer=setTimeout(natural,quick()?130:fast?260:310)
}


const setText=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
function balance(){
 if(locked)return;
 wallet();
 const left=E.end[max()]-s.won.length-1;
 const progress=walk.active()?E.count(s,max())+' of '+(E.end[max()]-E.end[max()-1])+' cleared':(trial?'#':'Machine ')+pad(s.id)+' / 666';
 const warning=s.perks.includes(2)&&walk.active()?(left>0?left+' until boss':'Boss ready'):progress;
 setText('progress',(trial?'Trial · ':'')+warning);
 $('control').classList.toggle('flag',s.floorControl&&control().auto);
 $('prestige').classList.toggle('flag',s.ending||s.won.length>=3&&E.pending(s)>0);
 if(walk.active())return;
 bankMeter();
 const blocked=E.reason(s),clue=s.stage==='clue';
 const bet=s.id===1?E.openingBet(s):E.price(s);
 const command=s.ending?'Exit':clue?'Inspect':blocked?'Refill':verbs[type]+' <small>'+money(bet)+'</small>';
 if($('play').innerHTML!==command)$('play').innerHTML=command;
 const auto=E.canAuto(s,max()),c=control();
 const aimed=!!insert?.aimed();
 const chance=terms(s.id,aimed).rig;
 const next=auto?'Auto in '+Math.ceil(E.period(s,max())-c.carry)+'s':
   s.id===666?'Final wager · One favor':'Spot the rig '+chance+'%'+(aimed?' · +20% jackpot':insert?' · Aim +'+aimPoints+' pts':cur.boss?' · Boss':'');
 setText('notice',s.id===1?'Match three to open the gate':s.ending?'666 jackpots  ◆  The exit is open':
   clue?'Wager held · Inspect for jackpot':blocked||next);
 $('notice').ariaLabel=$('notice').textContent+'. Open the paytable';

}
const remarks={
  pachinko:'“I can hear that ball in my sleep.”',
  pusher:'“My last dollar’s been on that edge for years.”',
  wheel:'“I’d like to get off the wheel.”',
  spinner:'“My watch stopped the minute I got here.”',
  craps:'“I buried those dice with my father.”',
  loteria:'“How do you say ‘let me out’?”',
  football:'“How many Sundays have I been here?”',
  video:'“Five reels. I hated it with three.”',
  claw:'“That bat’s been mouthing my name.”',
  pachislot:'“Can I hit all three with a hammer?”',
  fruit:'“I used to like cherries.”',
  hold:'“I swear I locked that one.”',
  roulette:'“I’ve worn a groove in this chair.”',
  ladder:'“I thought those were the stairs out.”',
  pinball:'“Every time it drains, I hear him laugh.”',
  reels:'“Another one? I just beat this thing.”'
};
const aimHelp={
 pachinko:'Use ‹ › to aim for the mint gate.',
 pusher:'Use ‹ › to choose the mint chute.',
 wheel:'Use ‹ › to pick the mint wedge.',
 spinner:'Use ‹ › to match the two clocks.',
 craps:'Use ‹ › to pick the marked point.',
 loteria:'Find the caller’s picture with ‹ ›.',
 football:'Use ‹ › to pick the open lane.',
 video:'Move the gold line to the mint row.',
 claw:'Move the claw over the marked prize.',
 pachislot:'Use ‹ › to match the stop order.',
 fruit:'Hold the fruit above the mint button.',
 hold:'Use ‹ › to lock the marked coin.',
 roulette:'Use ‹ › to match the mint number.',
 ladder:'Select the mint rung with ‹ ›.',
 pinball:'Use ‹ › to line up the lit ramp.'
};
function bill(){
 const id=s.id,clue=s.stage==='clue',hand=s.hand;
 $('bill').hidden=id===1||s.ending;
 if($('bill').hidden)return;
 const aimed=insert?.aimed();
 const naming=id===666?'The Devil’s Bargain':cur.boss?'Floor boss':names[type];
 setText('billType',clue?'House caught cheating':naming);
 setText('billLine',clue?(id===666?'“Read the fine print.”':hand?.label||'The house slipped up'):
   id===666?'“One last signature.”':hand&&insert?insert.setting()+(aimed?' · On target':''):
   cur.boss?'“You’re playing for your soul now.”':remarks[type]);
 setText('billHint',clue?(cur.boss?'A wrong answer costs one soul.':'Solve the trick on the same bet.'):
   id===666?'Win the contract to leave Hell.':insert?(aimed?'Good aim · +20% jackpot':aimHelp[type]||'Use ‹ › to line up gold with mint.'):
   'Catch the rig to unlock Inspect.')
}
function sync(){
 const current=s.id;
 $('audition').hidden=!trial;
 stage.classList.toggle('caught',s.stage==='clue');
 cur=E.menu(s);type=typeOf(current,cur.boss);
 const f=max(),c=control();
 $('floor').textContent='Floor '+String(f).padStart(2,'0')+'  /  30';$('title').textContent=cur.data.name;
 $('handle').hidden=type!=='reels'&&type!=='wheel';
 soundIcon();
 if(locationSync()){exhibit.clear();balance();return}
 view.update({id:current,floor:f,occupant:s.crowd+(c.turn||0),won:s.ending,type});
 view.label(cur.title);
 mount(type,current);
 if(displayId!==current){
   displayId=current;
   setAim(s.moves||0);
   const hand=s.hand;
   if(hand||s.stage==='clue')insert?.play(0,hand?.outcome==='cash',hand?.outcome||'rig',s.spin);
   view.setReels(current===666?[9,9,9]:hand?hand.reels:s.stage==='clue'?E.miss(s):current===1?(s.opening?.reels||[1,0,2]):[E.symbols(current),(current+2)%9,(current+5)%9]);
 }
 const aim=!!insert&&s.stage==='ready';
 stage.classList.toggle('aimed',aim&&insert.aimed());
 $('left').textContent=aim?'‹':'Rules';$('right').textContent=aim?'›':c.auto?'On':'Auto';
 $('left').ariaLabel=aim?'Previous setting':'Rules';$('right').ariaLabel=aim?'Next setting':'Automatic play';
 $('left').className=aim?'aim':'';$('right').className=aim?'aim':c.auto?'lit':'';
 if(current===1)toggled(spinning);
 if(current!==1)$('play').removeAttribute('aria-label');
 bill();
 const r=s.hand;
 const message=current===1?openingStatus():s.ending?'666  •  PAID IN FULL':s.stage==='clue'?'RIGGED · TAP INSPECT':
    r?(r.payout?'PAID '+money(r.payout):r.label.toUpperCase()+' · $0'):insert?insert.setting():cur.boss?'BOSS  •  RISK 1 SOUL':'SPIN TO CATCH THE RIG';
 view.readout(message,!!r?.payout);
 if(exhibit.has(current))exhibit.setting(current,insert,s.stage,r);
 balance();
}
function rescue(){
 show('refill','The cashier’s cage',`<p>${E.reason(s)}. Sort a tray of bent tokens for the cashier. He’ll give you exactly what you need to try again.</p>`+big('tokens','Sort tokens'),'A favor for the house')
}
async function play(){
 if(walk.active())return walk.act();
 if(s.id===1)return natural();
 if(s.ending)return ending();
 if(s.stage==='clue')return investigate();
 const r=E.wager(s,!!insert?.aimed());
 if(!r){if(s.fate.death){save();return showDeath()}return rescue()}
 const hit=r.outcome==='cash',rig=r.outcome==='rig',ticket=!!(r.payout||r.feature);
 if(ticket)remember(s.id,true);
 locked=true;save();
 const ms=fast?0:quick()?370:insert?1060:840;
 if(exhibit.has(s.id))house.mechanical(s.id,ms);
 else clack(8);
 view.readout('BET '+money(r.stake));
 setText('cash',walletText(s.cash-r.payout));
 setText('funds',money(s.cash-r.payout));
 view.setReels(r.reels,ms);
 insert?.play(ms,hit,r.outcome,s.spin);
 $('play').textContent='…';
 await delay(ms+85);
 if(ticket){
   view.readout(r.label.toUpperCase()+'  '+money(r.base),hit);
   await delay(fast?120:quick()?220:440);
   return present()
 }
 locked=false;sync();
 if(rig)house.caught();
 if(s.fate.death){locked=true;$('play').textContent='Out of cash';await delay(fast?75:quick()?240:530);showDeath()}
}
function investigate(hint=false){
 if(s.stage!=='clue')return;
 const help=hint||s.seen||s.wings.includes(2)||s.perks.includes(0);
 const risk=cur.boss?'A wrong call costs your bet and one soul. You die only at $0.':'Retry free on this stake.';
 const detail=s.aimed?' · Aim bonus secured':s.id===666?' · Costs one favor to win':'';
 show('clue',cur.title,`<p>${cur.clue}</p>`+(found(s.id)?margin(s.id):'')+
 `<p class="mini">${risk}${detail}</p>`+
 (help?`<p class="hint">${hint?'':'Clue · '}${cur.hint}</p>`:'')+
 cur.options.map((v,i)=>action('answer-'+i,v)).join('')+
 (!help?action('hint','Show a clue','','quiet'):''),
 `#${pad(s.id)} · ${cur.boss?'Floor boss':names[type]} · Rigged`);
}
async function answer(k){
 const m=cur,id=s.id;
 if(id===36&&!s.cycle&&k===m.correct&&s.paidSpin!==s.spin){
   return confirmCash(true)
 }
 const receipt=E.choice(s,k);
 if(receipt){remember(id);s.moves=0}
 else if(receipt===false&&m.boss&&s.hand?.feature)remember(id,true);
 save();
 if(receipt===null)return;
 if(!receipt){
   clack(2);
   if(!m.boss){investigate(true);inner.querySelector('.hint').prepend('Caught you. Try again. ');return}
   close();
   if(s.pendingWin)return present();
   sync();
   if(s.fate.death)return showDeath();
   return toast('Lost '+money(s.price)+' and one soul. '+money(s.cash)+' left.')
 }
 close();locked=true;
 const ms=fast?0:quick()?270:exhibit.has(id)?1420:850;
 view.update({won:true});view.readout('JACKPOT  +'+fmt(receipt.base),true);
 view.setReels(Array(3).fill(id===666?9:E.symbols(id)),ms);
 insert?.play(ms,true,'jackpot',s.spin);
 if(exhibit.has(id)){
   house.mechanical(id,ms);exhibit.strike(receipt.base,money)
 }else clack(12,true);
 $('play').textContent='Paid';
 await delay(ms+180);
 present()
}
function help(){
 const modes={auto:'Auto',fast:'Fast',detail:'Detail'};
 const tips={auto:'Adjusts 3D detail as you move.',fast:'Lighter 3D graphics and shorter spins. The odds stay the same.',detail:'Sharper graphics when your device can keep up.'};
 const active=walk.mode(),status=walk.report();
 const controls=`<div class="performance"><b>Performance</b>
 <div role="group" aria-label="Performance">${Object.keys(modes).map(k=>`<button data-do="display-${k}" aria-pressed="${active===k}">${modes[k]}</button>`).join('')}</div>
 <small>${tips[active]}${status?'<br>'+status:''}</small></div>`;
 show('guide','Your eternal debt',controls+
 (trial?'<p class="hint">Trial run · Saved in this tab only. <a href="./?v=170">Return to your regular game</a></p>':'')+
 `<p>Hell has a machine for every jackpot you owe. Win all 666 to get out. You still owe <em>${666-s.won.length}</em>.</p>
 <p>You start with $30. At Last Call each spin costs $1, and a pair returns your bet. Match three to leave. Auto stops for a win, a bonus or an empty wallet. Free spins cost nothing.</p>
 <p>Keep playing as long as you have money. If you have less than $1 at Last Call, your remaining change becomes your bet. Elsewhere the cashier can help cover a higher stake.</p>
 <p>You die at $0 once every payout is in. Respawn with $30 or the price of one wager if it costs more. Your jackpots stay lit. A wrong boss answer costs your wager and a soul.</p>
 <p><em>Each death adds 1% luck</em> to your machine and to every working helper’s machine. Paused helpers and locked machines miss out. The bonus stays with the machine, even after Ascension.</p>
 <p>Each 1% adds one percentage point to the chance of matching three at Last Call, starting at ${E.gateBase}%. At #2 through #665, it raises the bonus round chance. At #666, it raises the chance of double base pay. Odds stop at 100%.</p><p>Three brass stars start free spins on the same reels. A lit line pays cash. No win adds $0. The upper windows keep each result. Check Total paid for the full credit, including the original spin. Only the original spin can open the gate.</p>
 <p><em>Explore the floor.</em> Drag the left stick to walk or sidestep. Swipe the view to turn and look up or down. On a keyboard, use WASD to move, Shift to run, the arrow keys or a mouse drag to turn and E to talk.</p>
 <p>In the Lobby, tap the EXIT or SERVICE sign, or follow the passage on foot. Inspect what you find to file a sketch in the register. Your sketch also appears at the matching machine when you tap Inspect. Both detours are free and optional.</p>
 <p>Choose any open machine on this floor. Walk up and talk, or tap Map (M) to compare cabinets. Visit takes you there. Pin gives you a compass so you can walk there yourself. Tap the compass or press F to face your pin. Clear the ordinary machines in any order to challenge the floor boss.</p>
 <p>From #2 through #665 you can miss, win cash or catch the house cheating. Every wager can start a free game or pay the pot. Cash wins keep you seated. When Inspect lights up, solve the trick on your current bet to win the jackpot. When you stand up, the guest’s chain breaks and they play for you. Talk to a helper or open their paytable in the Register to see who’s on duty.</p>
 <p>Use the arrows on special cabinets to match gold to mint before playing. In lotería, match the caller’s riddle to a picture. Good aim raises the chance to spot a rig by eight percentage points and adds 20% to your jackpot, rounded up.</p>
 <p>Favors are for demon bargains. The cashier can get you back on your feet.</p>
 <p>Clear #5 to command entire floors. Tap the balances above for earnings. After three wins, use Prestige to Cash Out. Strangers take over the repaired machines. Compare their badges in the Register. Only a paid win at #666 opens Ascension.</p>`+
 action('bonuses','Bonus rounds and paytables','Check the current odds and replay recent bonuses.')+action('catalog','Cabinet guide')+action('income','Earnings and resources')+
 `<p class="mini">Build 0.17 · ${persistent?trial?'Trial in this tab only.':'Saves on this browser. Keep one tab open.':'Saving is unavailable here. Progress lasts this session.'} All currency is fictional.</p>`)
}
const tips={
 fruit:'Hold the fruit over the mint button. The last reel needs a nudge.',
 hold:'Lock the coin marked on the mint plate to earn an aim bonus.',
 roulette:'Move to the mint number. Watch the ball and the wheel move in opposite directions.',
 ladder:'Choose the rung where you’ll collect. The marked rung gets the bonus.',
 pinball:'Pick the lit target before firing the plunger.',
 reels:'At Last Call, spin for three matching symbols. On later reels matching outer symbols return the stake. Matching the first two exposes the rig. Tap Inspect.',
 pachinko:'Adjust the launch strength to feed the ball through the marked gate.',
 pusher:'Choose the chute lined up with the medal you want to push over the lip.',
 wheel:'Pick the marked wedge before the wheel turns.',
 spinner:'Move the center clock hand to the mint hour.',
 craps:'Pick the marked point. Roll that point to win. Watch for the dealer’s magnet.',
 loteria:'Read the caller’s clue, then select the picture that answers it. Use the Spanish label below the cards.',
 football:'Look for the gap in the defense. Choose a run to either side or pass up the middle.',
 video:'Move the gold payline onto the highlighted row across all five reels.',
 claw:'Aim at the marked toy before dropping the claw.',
 pachislot:'Choose the order to stop the drums. The brass numbers show which button goes first, second and third.'
};
function catalog(){
 const header=trial?'<p class="hint">Practice on $30 with earlier helpers paused. Each trial is saved separately in this tab. Your regular game is separate.</p>':'';
 const list=samples.map(id=>{
   const t=typeOf(id);
   return trial?action('try-'+id,'#'+pad(id)+' · '+names[t],tips[t],'poster crest-'+(livery(id).crest)):
    '<details '+(type===t?'open':'')+'><summary>'+names[t]+'</summary><p>'+tips[t]+'</p></details>'
 }).join('');
 show('guide',trial?'Try a cabinet':'Cabinets',header+(trial?action('lobby','Explore the Lobby','Start on the floor with three open machines.'):'')+list+(trial?'<p><a href="./?v=170">Back to your regular game</a></p>':'')+action('help','Back to guide'))
}
function income(){
 const [c,v,f]=E.income(s);
 show('income','Earnings',`<p><b class="coins">Cash · ${money(s.cash)}</b><br>+${c.toFixed(2)} per second for bets and upgrades.</p>
 <p><b class="spirits">Souls · ${num(s.souls)}</b><br>+${(v*60).toFixed(2)} per minute. A wrong boss answer costs one soul.</p>
 <p><b class="favors">Demon favors · ${num(s.favors)}</b><br>+${(f*60).toFixed(2)} per minute. Keep one to seal the last deal.</p>
 <p>Up to ${(8*(1+E.sum(s,'storage'))).toFixed(1)} hours of idle earnings while you’re away. Fractional resources carry over automatically.</p>`+
 (s.receipt?`<p class="hint">Receipt #${s.receipt.serial} · Machine ${pad(s.receipt.id)} paid ${money(s.receipt.payout)}.</p>`:'')+action('bonuses','Bonuses and replays',money(s.features.totals.cash)+' in bonus cash')+action('control','Floor Control')+action('help','Guide'),E.helpers(s)+' helpers')
}
function register(){
 const entries=E.all.map(f=>{
  const n=E.count(s,f),a=E.end[f-1]+1,b=E.end[f],data=floors[f-1];
  return `<details ${f===max()?'open':''}><summary>${f}. ${data.name} · ${n}/${b-a+1}</summary>
  <small>#${a}–${b} · ${data.mechanic}</small><b>${data.boss}</b><small>${n===b-a+1?'Earned':'Boss reward'} · ${data.perk}${B.award(f)?' · '+B.award(f):''}</small>
  ${f<=max()?E.clearedOn(s,f).map(id=>`<button class="entry" data-do="paytable-${id}">◆ ${pad(id)} · ${trick(id,f,id===b).title}<small>${id===1?'Entrance · Empty stool':s.ending?'Departed':badge(id)}<br>${B.profile(s,id).name} · Luck +${E.luck(s,id)}% · Paytable ›</small></button>`).join(''):''}
  ${f<=max()&&s.floorControl?action('floor-'+f,'Control this floor'):''}</details>`;
 }).join('');
 show('register','Jackpot register',`<p>${s.won.length} / 666 lights · ${s.history.length} escapes<br>Eternal debt · ${666-s.won.length} ${s.won.length===665?'jackpot':'jackpots'} left<br>Deaths · ${s.fate.deaths}</p>`+(s.shiftBook&&!s.ending?action('lastshift','Last Cash Out','Compare badges at '+s.shiftBook.seats.length+' machines.'):'')+notebook(found)+entries,'Casino '+(s.cycle+1)+' · Shift change '+s.stamp)
}
function lastShift(){
 if(!s.shiftBook||s.ending)return;
 show('shiftBook','Last Cash Out','<p>The old crew left. The machines kept their repairs and keep earning while their floors run.</p><div id="shiftRows"></div>'+
   action('register','Back to register'),'Shift '+(s.shiftBook.crowd+1)+' to '+(s.shiftBook.crowd+2));
 shiftRows(s,s.shiftBook,s.receipt?.id,true)
}
function scope(){
 if(selected==='all')return E.series(1,max());
 if(selected.startsWith('w'))return E.series(1,max()).filter(f=>E.wingFor(f)===Number(selected.slice(1)));
 return [Number(selected)]
}
const getN=(id,fallback=0)=>Math.max(0,Math.min(1e9,Math.floor(Number($(id)?.value)||fallback)));
function controlPanel(msg=''){
 if(!s.floorControl)return show('control','Floor Control',`<p>Beat King’s Ransom at #5 to unlock remote management for good. Free any player to start earning automatically.</p>`+big('close',walk.active()?'Back to floor':'Back to #'+pad(s.id)),'Permanent perk · Locked');
 const list=scope(),a=list[0],c=s.controls[a-1],f=max();
 const opts=[['all','All open floors'],...E.wings.map((x,k)=>['w'+k,'Wing '+(k+1)+' · '+x]).slice(0,E.wingFor(f)+1),...E.series(1,f).map(i=>[''+i,i+' · '+floors[i-1].name])];
 const active=list.filter(i=>s.controls[i-1].on),earning=active.reduce((v,i)=>v+E.idle(s,i)[0],0);
 const target=control();
 const status=cur.boss?'Boss waiting for you':s.stage==='clue'?'Finish a wager':f===1?'Play the Lobby yourself':E.count(s,f)===0?'Win any one machine here':!target.on?'Paused':!target.auto?'Auto off':s.route?.seated?'Auto resumes when you leave your seat':target.budget<E.price(s)?'Raise the floor budget':!E.canAuto(s,f)?'Saving for the next stake':'Auto running';
 const min=c.reserve,budget=c.budget;
 show('control','Floor Control',`${msg?'<p class="hint">'+msg+'</p>':''}
 <select aria-label="Choose floors" id="scope">${opts.map(([k,name])=>`<option value="${k}" ${selected===k?'selected':''}>${name}</option>`).join('')}</select>
 <p>${active.length} of ${list.length} floors earning · $${earning.toFixed(2)}/s</p>
 ${row(action('resume','Resume income'),action('pause','Pause floors'))}
 <label>Income priority<select id="focus">${['cash','souls','favors'].map(key=>`<option value="${key}" ${c.mode===key?'selected':''}>${key[0].toUpperCase()+key.slice(1)}</option>`).join('')}</select></label>
 <div class="row"><label>Budget per floor<input id="budget" type="number" min="0" max="1000000000" value="${budget}"></label><label>Keep in wallet<input id="reserve" type="number" min="0" value="${min}"></label></div>
 <div class="mini" id="cap"></div>
 ${big('auto','Apply and run Auto')}
 ${row(action('set','Save limits only'),action('manual','Stop Auto'))}
 <p class="mini">After the Lobby, win any one machine per floor yourself. While you’re away from the controls, Auto handles other ordinary seats at a reduced payout. It stops at the boss. It never spends souls or favors. A new order replaces the selected budgets.</p>
 ${action('tune','Tune selected floors','One level per floor using the combined budget and wallet minimum.')}
 <h2>Needs attention</h2>${action('close',walk.active()&&!cur.boss?'Back to floor · '+(E.end[f]-1-s.won.length)+' open':'#'+pad(s.id)+' · '+cur.title,status)}
 ${list.map(i=>{const k=s.controls[i-1];return `<small>${i} · ${floors[i-1].name} · Lv ${k.level} · ${k.on?(k.auto?'Auto':'Manual'):'Paused'} · ${k.mode} · ${fmt(k.budget)} left</small>`}).join('')}`,fmt(s.cash)+' available');
 $('scope').onchange=e=>{selected=e.target.value;controlPanel()};
 function preview(){$('cap').textContent='Up to '+fmt(getN('budget')*list.length)+' across '+list.length+' floors. Keep '+fmt(getN('reserve'))+' safe. Bosses excluded.'}
 $('budget').oninput=$('reserve').oninput=preview;preview()
}
function command(code){
 const list=scope(),limit=getN('budget'),reserve=getN('reserve');
 if(code==='tune'){
   const sim=JSON.parse(JSON.stringify(s)),result=E.upgrade(sim,list,limit*list.length,reserve);
   if(!result.changed)return controlPanel('No eligible upgrades within budget. Win a seat first or adjust the limits.');
   return show('confirm','Tune floors?',`<p>Spend ${fmt(result.spent)} on ${result.changed} floors. Each gets +30% of base production. The protected minimum is ${fmt(reserve)}.</p>`+big('buytune-'+result.spent+'-'+reserve,'Confirm tuning')+action('control','Cancel'))
 }
 for(const f of list){
   const c=s.controls[f-1];
   if(code==='pause'||code==='resume')c.on=code==='resume';
   if(code==='manual')c.auto=false;
   if(code==='auto'||code==='set'){
    Object.assign(c,{budget:limit,reserve,mode:$('focus').value});
    if(code==='auto'){c.auto=c.on=true}
   }
 }
 save();sync();controlPanel('Updated '+list.length+' floors.')
}
const shifts=['Better seats · +18% production','Well-oiled gears · +18% Auto speed','Loaded tray · +15% payouts'];
const permanent=['Night crew · +12% production','Fast hands · +19% Auto speed','Float · +$8 at Cash Out'];
const chips=['Second opinion · Show clues immediately','Reserve fund · Add one stake at Cash Out','Early warning · Show next boss distance'];
const cost=(k,i)=>k==='boost'?Math.ceil((10+i*6)*1.75**s.boosts[i]):k==='credit'?3+2*s.runLevels[i]:1;
function shop(){
 const buttons=(arr,k)=>arr.map((x,i)=>{
  const price=cost(k,i),lev=k==='boost'?s.boosts[i]:s.runLevels[i];
  const bought=k==='chip'&&s.perks.includes(i);
  return action(k+'-'+i,x,bought?'Owned':(k==='chip'?'1 black chip':'Level '+lev+' · '+(k==='boost'?fmt(price):price+' credits')),'',bought||s.ending)
 }).join('');
 show('shop','Upgrades',action('odds','Bonus upgrades','Free rounds, extra plays and progressive jackpots')+'<h2>Until Cash Out</h2>'+buttons(shifts,'boost')+'<h2>Until Ascension</h2>'+buttons(permanent,'credit')+'<h2>Permanent perks</h2>'+buttons(chips,'chip')+action('prestige','Prestige options'),fmt(s.cash)+' · '+s.credits+' credits · '+s.black+' black chips')
}
function buy(k,i){
 if(s.ending)return;
 const price=cost(k,i),wallet=k==='boost'?'cash':k==='credit'?'credits':'black';
 if(price>s[wallet]){inner.querySelector('.eyebrow').textContent='Short on '+(wallet==='black'?'black chips':wallet)+'. Check Prestige.';return}
 if(k==='chip'&&s.perks.includes(i))return;
 s[wallet]-=price;
 if(k==='chip')s.perks.push(i);else(k==='boost'?s.boosts:s.runLevels)[i]++;
 if(wallet==='cash'&&E.checkBankroll(s)){save();return showDeath()}
 save();shop();sync()
}
function prestige(){
 if(s.ending)return ending();
 const wins=s.won.length;
 show('prestige','Prestige',`<p>People you free leave when their shift ends. Strangers take their seats. You’re the only one who remembers.</p>`+
 action('cashout','Cash Out',wins<3?'Win three jackpots first.':E.pending(s)+' credits · Clear cash and shift boosts.','',wins<3)+
 '<h2>Reincarnate one wing</h2>'+E.wings.map((w,i)=>action('wing-'+i,w,(s.wings.includes(i)?'Owned · ':'After #'+E.wingEnd[i]+' · ')+E.charms[i],'',wins<E.wingEnd[i]||s.stage!=='ready')).join('')+
 (s.stage==='clue'?'<p class="mini">Finish your pending wager before rebuilding a wing.</p>':'')+
 '<h2>Ascension</h2><p>Only a paid jackpot at The Devil’s Bargain after 665 earlier wins unlocks a new casino.</p>'+
 (s.wings.includes(5)?'<p class="hint">Fine print · The house collects on 666. Look for the owner of the lease.</p>':'')+action('shop','Spend rewards'),s.credits+' credits · '+s.black+' black chips')
}
const rate=z=>E.income(z)[0].toFixed(2);
function confirmCash(claim=false){
 const temp=JSON.parse(JSON.stringify(s));if(!E.collect(temp))return;
 const before=rate(s),after=rate(temp);
 const pay=before===after?'stays at $'+after+'/s':'goes from $'+before+'/s to $'+after+'/s';
 show('confirm','Cash out this shift?',`<p>Bank <em>${E.pending(s)} credits</em>. Your wallet resets from ${money(s.cash)} to ${money(temp.cash)} and shift boosts expire. Crew income ${pay}.</p><p>All ${E.helpers(s)} helpers leave. Their replacements keep the same jobs. You keep repairs, jackpots, souls, favors, floor settings and run perks.</p><div id="shiftRows"></div>`+
 (s.stage==='clue'?'<p class="hint">Your wager stays paid. Return to the claim in the new shift.</p>':'')+
 big(claim?'collectclaim':'collect','Confirm Cash Out')+action('close','Cancel'),'Shift reset');
 shiftRows(s,snapshot(s),s.receipt?.id)
}
function wing(i){
 const trial=JSON.parse(JSON.stringify(s));if(!E.rebirth(trial,i))return;
 show('confirm','Rebuild '+E.wings[i]+'?',`<p>Replace the crew and reset production upgrades on Floors ${5*i+1}–${5*i+5}. Auto pauses there. All cash, wins, controls and other wings stay intact.</p><p>Idle cash changes from $${rate(s)}/s to $${rate(trial)}/s.</p><p class="hint">${s.wings.includes(i)?'Already claimed. No duplicate reward.':E.charms[i]}</p>`+big('rebirth-'+i,'Confirm Reincarnation')+action('close','Cancel'),'Reincarnation')
}
function ending(){
 if(!s.ending)return;
 show('ending','The exit opens','<p>The Devil pulls. Three sixes. The coins tumble into your tray. Every lock on the door clicks open.</p>'+'<p>The casino goes quiet. The last guest holds the door for you like a stranger. You walk out together.</p>'+(s.receipt?.feature?'<p class="hint">The Devil’s share · Six extra stakes paid '+money(s.receipt.feature.cash)+'.</p>':'')+big('close','Leave with this ending','Keep your completed save')+action('ascend','Consider Ascension','Start another casino for one black chip.'),'666 / 666 · Paid in full')
}
function confirmAscend(){
 if(!s.ending)return;
 show('confirm','Ascend?',`<p>Bank one black chip. A new cast and harder wagers start at #1. Clear all current wins, cash, souls, favors, crew, credits, Lobby sketches and run upgrades.</p><p>Keep your machine luck, the ending, wing perks, black chips, permanent upgrades, Floor Control and its limits. Auto starts off.</p>`+big('ascendnow','Confirm Ascension')+action('close','Keep this ending'),'New casino')
}
function click(key){
 if($('curtain').open)return enterGame(key);
 if(player){
  if(panel.open){if(key==='close')close();return}
  if(key==='sound'){
    mute();return
  }
  if(key==='play'&&!house.armed())return;
  return player.input(key)
 }
 if(key==='right'&&spinning){toggled(false);return}
 if(locked)return;
 if(spinning){toggled(false);if(key==='play')return}
 if(key!=='play')clack();
 const [code,index,other]=key.split('-'),i=Number(index);
 switch(code){
 case 'stand':
  if(s.id!==1&&s.stage==='ready'&&!s.ending){s.route.seated=false;s.route.chat=0;sync();save()}
  return;
 case 'play':return play();
 case 'hint':return investigate(true);
 case 'answer':return answer(i);
 case 'close':close();return;
 case 'sound':mute();return;
 case 'left':case 'right':
  if(s.id===1){
    if(code==='left')return bonuses();
    toggled(true);return natural()
  }
  if(insert&&s.stage==='ready'){
   const step=code==='left'?-1:1;
   delete s.hand;
   s.moves=((s.moves||0)+step)%({pachinko:5,pusher:5,wheel:8,spinner:12,loteria:6,claw:5,football:3,craps:6,pachislot:6,video:3,hold:9,fruit:3,pinball:3,roulette:37,ladder:6}[type]||100);
   setAim(s.moves);stage.classList.toggle('aimed',insert.aimed());
   view.readout(insert.setting());exhibit.setting(s.id,insert,s.stage);bill();balance();return
  }
  if(code==='left')return bonuses();
  selected=''+max();return controlPanel();
 case 'income':return income();
 case 'register':return register();
 case 'lastshift':return lastShift();
 case 'evidence':return observation(i,true);
 case 'notice':
   if(modal!=='observation'||!walk.active()||!notes[i])return;
   s.evidence={...s.evidence,[i]:true};save();
   observation(i);
   $('inner').querySelector('.returnWalk button').focus({preventScroll:true});return;
 case 'shortcut':
   if(modal!=='observation'||!walk.active()||!found(i))return;
   close();return walk.toSeat(i===3?2:4);
 case 'catalog':return catalog();
 case 'lobby':
   if(trial)location.assign('./?v=170&trial=1&floor=1');
   return;
 case 'try':
   if(trial&&samples.includes(i))location.assign('./?v=170&trial=1&machine='+i);
   return;
 case 'help':return help();
 case 'display':walk.select(index);return help();
 case 'control':return controlPanel();
 case 'floor':selected=''+i;return controlPanel();
 case 'resume':case 'pause':case 'auto':case 'manual':case 'set':case 'tune':return command(code);
 case 'buytune':{
   const r=E.upgrade(s,scope(),i,Number(other));
   save();if(s.fate.death)return showDeath();
   sync();return controlPanel('Tuned '+r.changed+' floors for '+fmt(r.spent)+'.')
 }
 case 'shop':return shop();
 case 'bonuses':return bonuses();
 case 'paytable':return bonuses(i);
 case 'odds':return odds();
 case 'preview':return watch(-1);
 case 'replay':return watch(i);
 case 'bonusbuy':
  if(B.purchase(s,i)){save();balance()}
  return odds();
 case 'boost':case 'credit':case 'chip':return buy(code,i);
 case 'prestige':return prestige();
 case 'wing':return wing(i);
 case 'cashout':return confirmCash();
 case 'collect':case 'collectclaim':{
   if(modal!=='confirm')return;
   const book=snapshot(s);
   const shown=Number($('shiftRows')?.querySelector('select')?.value)||book.seats[0];
   const out=guest(s,shown);
   if(!E.collect(s))return;
   s.shiftBook=book;
   if(s.stage==='clue')s.paidSpin=s.spin;
   save();close();sync();
   if(code==='collectclaim')return answer(cur.correct);
   return crew.play(shown,out)
 }
 case 'rebirth':
  if(!E.rebirth(s,i))return;
  save();close();sync();return toast('The wing reopens with a new crew.');
 case 'ascend':return confirmAscend();
 case 'ascendnow':
  if(!E.ascend(s))return;
  delete s.evidence;delete s.shiftBook;delete s.pendingLights;
  selected='all';displayId=0;save();close();sync();return toast('One black chip. A new casino.');
 case 'tokens':
  if(E.reason(s)&&!s.ending){
   s.cash=Math.max(s.cash,E.price(s));s.souls=Math.max(s.souls,1);if(s.id===666)s.favors=Math.max(1,s.favors)
  }
  close();sync();save();return;
 }
}
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('[data-do]');
 if(btn&&!btn.disabled)click(btn.dataset.do)
});
document.addEventListener('keydown',ev=>{
 if(ev.repeat&&(ev.code==='Space'||ev.key==='Enter')){ev.preventDefault();return}
 if($('curtain').open||walk.active()||ev.defaultPrevented||ev.isComposing)return;
 if(!panel.open&&!ev.repeat&&(ev.key==='ArrowLeft'||ev.key==='ArrowRight')&&insert)click(ev.key==='ArrowLeft'?'left':'right');
 if(!panel.open&&ev.code==='Space'&&document.activeElement===document.body){ev.preventDefault();click('play')}
});
function tick(){
 if(s.id===1&&!locked){s.time=Date.now();return}
 if(locked||modal==='confirm'||modal==='control'||walk.browsing()){
   const c=control(),auto=c.auto;c.auto=false;E.advance(s);c.auto=auto;if(walk.browsing())wallet();if(modal==='control'&&Date.now()-lastSave>3500){save();lastSave=Date.now()}return
 }
 const cleared=E.advance(s);
 if(cleared){
  s.moves=0;sync();save();
  if(!panel.open&&walk.active())crew.play(s.receipt.id,null,cleared);
  else toast('Auto · '+cleared+' paid · '+(cur.boss?'Boss waiting':'Crew working'))
 }else balance();
 if(Date.now()-lastSave>3500){save();lastSave=Date.now()}
}
const away=(Date.now()-s.time)/1000,previous=s.cash,previousRounds=s.features.totals.rounds;
const pending=s.pendingWin;
// Protect the original ticket when a running Auto floor catches up on load.
// Passive income continues, but Auto must not replace the saved receipt.
const floor=control(),autoEnabled=floor.auto;
if(pending||s.route?.chat)floor.auto=false;
const unattended=E.advance(s);
if(unattended)s.moves=0;
floor.auto=autoEnabled;
if(pending&&pending.cycle===s.cycle&&pending.spin===s.spin&&Number.isFinite(pending.after)&&
   (pending.id===1?s.opening?.feature||s.opening?.win:pending.wager?s.hand?.id===pending.id&&s.hand.spin===s.spin&&!!(s.hand.feature||s.hand.payout):s.receipt?.id===pending.id)){
 present(null,true)
}else{
 delete s.pendingWin;sync();
 if(s.fate.death)showDeath();
 else if(!s.fate.arrived&&s.id===1){locked=true;house.intro()}
 else if(!state&&scene==='shift')confirmCash();
 else if(trial&&previewSeat>1&&!s.spin&&s.route.seated)house.reveal(true,true)
}
save();
if(!persistent)toast('Saving unavailable. Keep this session open.');
else if(!player&&s.ending)ending();
else if(!locked&&!player&&away>=60&&s.won.length)toast('Away · '+(s.cash>=previous?'+':'−')+fmt(Math.abs(s.cash-previous))+' · '+unattended+' automatic wins · '+(s.features.totals.rounds-previousRounds)+' bonus rounds');
setInterval(()=>{if(!document.hidden)tick()},800);
document.addEventListener('visibilitychange',()=>{
 player?.visibility();
 if(document.hidden){house.silence();if(spinning)toggled(false)}
 view.pause(document.hidden||walk.active());
 if(document.hidden){tick();save()}else if(!locked){const n=walk.browsing()?(tick(),0):E.advance(s);if(n)s.moves=0;save();sync();if(n)toast(n+' automatic wins')}
});
window.addEventListener('pagehide',save);
