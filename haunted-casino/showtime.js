import {switchboard} from './lucky.js?v=170';
import {foley} from './foley.js?v=170';

const $=id=>document.getElementById(id);
const pad=id=>String(id).padStart(3,'0');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

// Effects are downstream of settlement. Decorative variation never consumes
// the random sequence used to choose a stop, and replays never pay again.
export function theatre({state:s,audio,odds,format,trial,refill}){
 const stage=$('stage'),curtain=$('curtain'),sparks=$('sparks');
 const relight=switchboard(curtain);
 let stop,fadeOut,armedAt=0;
 function silence(){ stop?.();stop=null }
 function cue(which){
   silence();if(!s.muted)stop=foley(audio(),which)
 }
 function mechanical(id,ms){
   silence();
   if(!s.muted&&ms>0)stop=foley(audio(),['','','pins','shelf','ratchet'][id],ms/1000)
 }
 function lights(){
   if(reduce.matches||$('embers').childElementCount)return;
   for(let i=0;i<27;i++){
     const e=document.createElement('span');
     e.style.cssText='left:'+(i*13.8%100)+'%;animation-delay:-'+(i*7.2%11)+'s;animation-duration:'+(7+i%6)+'s';
     $('embers').append(e)
   }
 }
 function scene(death){
   fadeOut?.cancel();silence();lights();
   $('arrival').hidden=!!death;
   $('obituary').hidden=!death;
   curtain.classList.toggle('fallen',!!death);
   curtain.setAttribute('aria-labelledby',death?'deathTitle':'sceneHeading');
   if(death)curtain.setAttribute('aria-describedby','reason blessed oddsChange lesson');
   else curtain.removeAttribute('aria-describedby');
   if(trial)$('firstBet').textContent='Trial  ◆  $30 in hand  ◆  $1 a spin';
   if(!curtain.open)curtain.showModal();
   curtain.scrollTop=0;
   $(death?'respawn':'arrive').focus({preventScroll:true});
   if(death)cue('death')
 }
 curtain.addEventListener('cancel',ev=>ev.preventDefault());
 function death(){
   const {id,count,number}=s.fate.death;
   const gate=id===1,first=number===1;
   $('number').textContent='Death '+pad(number)+'  ·  '+(666-s.won.length)+(s.won.length===665?' jackpot owed':' jackpots owed');
   $('reason').textContent='Bankroll $0  ·  '+(gate?'Last Call':'Machine #'+pad(id));
   const lines=['“I thought I was already dead.”<br>“You are. You still owe us.”',
     '“Same machine?”<br>“Same chair.”','“How long have I been here?”<br>“It’s still your first night.”',
     '“Can I at least get a drink?”<br>“You’re sitting at Last Call.”'];
   $('dealer').innerHTML=first?lines[0]:gate?lines[1+(number-2)%3]:
     ['“I’ll keep your seat warm.”','“You said I could leave when I died.”<br>“I said you could leave the chair.”',
      '“I never put a dollar in one of these when I was alive.”<br>“We checked.”',
      '“Do the doors even open?”<br>“Once. Keep playing.”'][number%4];
   $('blessed').textContent=count===1?'1 active machine':count+' active machines';
   relight(s.fate);
   const current=odds(id);
   $('oddsChange').textContent=(gate?'Last Call · Match three':id===666?'Double base pay':'#'+pad(id)+' · Bonus round')+
      (current>=101?'  100% (max)':'  '+ +(current-1).toFixed(2)+'% → '+Math.min(100,current)+'%');
   const grant=format(refill());
   $('lesson').textContent=first?
    'At $0, you die. Respawn with '+grant+' and keep your jackpots. Your machine and each working helper’s machine gain 1% luck every time you die.':
    'You keep your jackpots and luck. The house puts '+grant+' back in your pocket.';
   $('respawn').textContent='Respawn · +'+grant;
   scene(true)
 }
 function reveal(entry,silent=false){
   if(curtain.open)curtain.close();
   if(!silent)cue(entry?'entry':'respawn');
   if(reduce.matches||!stage.animate)return;
   fadeOut=stage.animate([
    {opacity:0,transform:'scale(1.16)',filter:'brightness(.2)'},
    {opacity:1,transform:'scale(.994)',filter:entry?'brightness(1.2)':'brightness(1.5) sepia(.4)',offset:.78},
    {opacity:1,transform:'scale(1)',filter:'none'}
   ],{duration:entry?900:670,easing:'cubic-bezier(.15,.68,.32,1)'})
 }
 function openGate(){
   cue('entry');
   if(reduce.matches||!stage.animate)return;
   // The gate slides apart over the live aisle. No control or save depends
   // on the transition playing to completion.
   const gate=document.createElement('div');
   gate.id='ironGate';gate.setAttribute('aria-hidden','true');
   gate.innerHTML='<div></div><div></div><span>Last Call<br><b>Gate unlocked</b></span>';
   stage.append(gate);
   for(const [i,leaf] of Array.from(gate.querySelectorAll('div')).entries()){
     leaf.animate([{transform:'translateX(0)'},{transform:'translateX('+(i?103:-103)+'%)'}],
       {delay:420,duration:1040,fill:'forwards',easing:'cubic-bezier(.56,.02,.25,1)'})
   }
   const tag=gate.lastElementChild;
   tag.animate([{opacity:1},{opacity:0,transform:'scale(.85)'}],{delay:365,duration:275,fill:'forwards'});
   gate.animate([{opacity:1,offset:.75},{opacity:0}],{duration:1480,fill:'both'}).onfinish=()=>gate.remove()
 }
 function stopShow(){
   stage.classList.remove('celebrating','smallWin');
   $('winnings').hidden=true;
   $('debtDue').textContent='';
   sparks.replaceChildren();armedAt=0
 }
 function shower(){
   if(reduce.matches||!sparks.animate)return;
   const u=$('stage').getBoundingClientRect().height;
   const size=Math.min(u,innerWidth*1.33)/4.606;
   for(let k=0;k<40;k++){
     const point=k%3===0,sign=k%2?1:-1;
     const coin=document.createElement('span');
     coin.className=point?'glint':'token';
     const span=(.8+(k*7%19)/16)*size;
     const x=sign*(.25+k%5*.11)*size;
     const y=(.22-(k*17%10)/24)*size;
     const r=k*67%360;
     const t=(a,b,c,d)=>'translate3d('+a+'px,'+b+'px,0) rotate('+c+'deg) scaleX('+d+')';
     const frames=[];
     const height=.55*size+(k*23%13)/11*size;
     for(let j=0;j<=22;j++){
       const v=j/22;
       const dx=x+sign*span*v,dy=y-4*height*v*(1-v)+(.52*u)*v*v;
       frames.push({transform:t(dx,dy,r+v*500,point?1:Math.cos(12*v+k)),opacity:j<1?0:j>17?(22-j)/5:1})
     }
     sparks.append(coin);
     const animation=coin.animate(frames,{duration:1180+k*53%605,delay:(k*83)%840,easing:'linear',fill:'both'});
     animation.onfinish=()=>coin.remove()
   }
 }
 function celebrate(ticket,resumed=false){
   const {id,event,gross,r,history}=ticket;
   if(history||!gross)return;
   const key=id===1?r.win:!ticket.wager;
   if(!key&&!ticket.wager&&!event?.jackpot&&event?.cash<=0)return;
   const title=id===666?'Paid in full':key?'Jackpot':event?.jackpot?'Cash jackpot':
     ticket.wager&&ticket.base?(gross===r.stake?'Bet back':'Cash hit'):'Bonus win';
   stage.classList.toggle('smallWin',!key&&!event?.jackpot);
   $('awardTitle').textContent=title;
   if(key)$('debtDue').textContent=id===666?'Debt cleared':'Debt  '+(667-s.won.length)+' → '+(666-s.won.length);
   const prize=format(gross);
   $('prizeCash').textContent=prize;
   $('yourPrize').style.setProperty('--amount',String(Math.min(.37,2.52/(3.7+prize.length*.54))));
   stage.classList.add('celebrating');
   $('winnings').hidden=false;
   if(!resumed){
     armedAt=performance.now()+460;
     if(key||event?.jackpot){cue('jackpot');shower()}else cue('coins')
   }
 }
 function caught(){
   cue('latch');
   if(reduce.matches||!stage.animate)return;
   $('play').animate([{filter:'brightness(2.3)'},{filter:'brightness(1)'}],{duration:550});
   $('bankroll').animate([{transform:'translate(-50%,-50%) scale(1.12)'},{transform:'translate(-50%,-50%)'}],{duration:400})
 }
 return {mechanical,intro:()=>scene(false),death,reveal,celebrate,caught,openGate,stopShow,silence,armed:()=>performance.now()>=armedAt}
}
