// A shift is a new cast at the same machines. The badge, the portrait and
// the person on the floor all derive from the same saved counters.
import {floorFor,end} from './engine.js?v=170';
import {kindFor} from './room.js?v=150';
import {undead} from './undead.js?v=170';
import {trick} from './tricks.js?v=070';
import {foley} from './foley.js?v=170';

const given='Mabel Otis Rose Silas Lenore Rufus Iris Jonah Nell Ace Violet Frankie Grace Hugo Mae Lewis Anna Vera Bea Percy June Bram Nessa Leon Lydia Jasper Clara Mavis Ada Amos Zora Warren Daisy Vinny Etta'.split(' ');
const family='Black Hart Rook Vale Graves Stone Gravesend Bell Sharp Steele Quinn Wolf Glass Knight Lowe West Moss Frost Fox Wells King Pike Lane Ray Reed Bellamy'.split(' ');
const pad=n=>String(n).padStart(3,'0');
const $=id=>document.getElementById(id);
export function guest(s,id,crowd=s.crowd,turn=s.controls[floorFor(id)-1].turn||0){
 if(id<=1||id>=666)return null;
 const f=floorFor(id),j=id+Math.floor(id/35)*7+9*crowd+5*turn;
 const name=given[j%given.length]+' '+family[(Math.floor((id-1)/35)+7*crowd+turn)%family.length];
 const number=(s.cycle+1)+'.'+(crowd+1)+'.'+(turn+1)+'/'+id;
 return {name,number,id,kind:kindFor(id,f),variant:(id+crowd+turn)%6,badge:name+' · '+number}
}
const repairs={
  2:'Skull gate pin replaced',3:'Side chute baited',4:'Silver rim fitted',5:'Lift unlocked'
};
const lines={
  2:'Feel that? The ball goes straight now.',
  3:'You keep the coins. I got the brains.',
  4:'Silver burns. Still better than that cuff.',
  5:'Take the lift. I’ll mind the till.',
  6:'My coat still fits.',
  7:'Pa always said to keep the dice.',
  8:'Abuela was right. Always listen twice.',
  9:'You can put six on the board now.',
  36:'I’ll keep the books. You keep the receipt.'
};
const voices=['I can stand up. Give me a minute.','I’ll play. You go find that door.','Leave it loose. I like the sound it makes.','Do you know how long I’ve had that on?','They said the key was upstairs.','I’ll put the winnings in your tray.'];
const strangers={
 2:'The pin’s in straight. Who fixed it?',
 3:'Who left a brain in the side chute?',
 4:'Silver? Somebody warned me about this job.'
};
const arrivals=['Wrong name. They handed me the badge at the door.','Have we met? I only started tonight.','The last one left a warm seat.','Just show me where the winnings go.'];
export function greeting(s,id){
 const old=s.shiftBook;
 if(old?.seats.includes(id)&&(s.controls[floorFor(id)-1].turn||0)===old.turns[floorFor(id)-1]){
  return strangers[id]||arrivals[(id+s.crowd)%arrivals.length]
 }
 return lines[id]||voices[id%voices.length]
}
export function snapshot(s){
 // Store the outgoing names implicitly. A later win, or a wing reset, must
 // never put someone on a past shift they didn't work.
 return {crowd:s.crowd,turns:s.controls.map(c=>c.turn||0),seats:s.won.slice(1)}
}

// Orthographic portrait of the actual 3D actor. Depth-test individual
// triangles so hat brims, eye sockets and the brooch overlap correctly.
const portraits=new Map();
function head(person,free){
 const {kind,variant}=person,key=(kind*6+variant)*2+Number(free);
 if(portraits.has(key))return portraits.get(key);
 const data=undead(kind,variant,0,free?'free':'bound'),n=336,canvas=document.createElement('canvas');
 canvas.width=canvas.height=n;
 const g=canvas.getContext('2d'),image=g.createImageData(n,n),rgba=image.data;
 const zbuf=new Float32Array(n*n).fill(-1);
 const scale=n/(kind===4?1.03:.91);
 const a=kind===2?-.22:.20,cs=Math.cos(a),sn=Math.sin(a);
 const top=kind===4?2.10:2.042;
 const pos=new Float32Array(9);
 for(let i=0;i<data.length;i+=18){
   for(let j=0;j<3;j++){
     const t=i+j*6,x=data[t],z=data[t+2];
     pos[j*3]=n*.5-scale*(x*cs+z*sn);
     pos[j*3+1]=scale*(top-data[t+1]);
     pos[j*3+2]=z*cs-x*sn
   }
   const [x,y,z,bx,by,bz,cx,cy,cz]=pos;
   const lo=Math.max(0,Math.ceil(Math.min(y,by,cy))),hi=Math.min(n-1,Math.max(y,by,cy));
   if(lo>hi)continue;
   const left=Math.max(0,Math.ceil(Math.min(x,bx,cx))),right=Math.min(n-1,Math.max(x,bx,cx));
   const u=bx-x,v=by-y,w=cx-x,h=cy-y;
   const det=u*h-v*w;
   if(Math.abs(det)<1e-6)continue;
   for(let row=lo;row<=hi;row++){
     for(let col=left;col<=right;col++){
       const b=((col-x)*h-(row-y)*w)/det,c=((row-y)*u-(col-x)*v)/det;
       if(b<0||c<0||b+c>1)continue;
       const d=z+(bz-z)*b+(cz-z)*c,at=row*n+col;
       if(d<=zbuf[at])continue;
       zbuf[at]=d;
       const edge=Math.min(1,Math.abs(col-n/2)/n*2),k=280+30*edge;
       rgba[4*at]=k*data[i+3];rgba[4*at+1]=k*data[i+4]+5*edge;
       rgba[4*at+2]=k*data[i+5]+9*edge;rgba[4*at+3]=255
     }
   }
 }
 g.putImageData(image,0,0);
 if(portraits.size>=12)portraits.delete(portraits.keys().next().value);
 portraits.set(key,canvas);return canvas
}
const tau=2*Math.PI;
function circle(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
}
function gold(g,h){
 const grain=g.createLinearGradient(0,-h,0,h);
 for(const [a,c] of [[0,'#663e22'],[.1,'#fff6be'],[.23,'#e1b364'],[.45,'#95512d'],[.53,'#ffecaf'],[.72,'#b87834'],[.90,'#60351e'],[1,'#efc779']])grain.addColorStop(a,c);
 return grain
}
function cameo(canvas,person,old=false,free=true){
 const n=canvas.width,g=canvas.getContext('2d');
 g.save();g.translate(n/2,n/2);g.scale(n/320,n/320);
 const metal=gold(g,159),ink='#2b1c11';
 circle(g,0,0,159,ink);circle(g,0,0,156,metal);circle(g,0,0,149,'#2c2921');
 circle(g,0,0,137,metal);circle(g,0,0,134,ink);
 for(let i=0;i<48;i++){
   const a=i*tau/48,x=143*Math.cos(a),y=143*Math.sin(a);
   circle(g,x,y,i%3?1.6:3.4,i%3?'#ebc47a':old?'#f19961':'#94f6d5')
 }
 g.beginPath();g.arc(0,0,131,0,tau);g.clip();
 const halo=g.createRadialGradient(0,0,2,0,0,148);
 halo.addColorStop(0,old?'#f88b4a':'#70ebd0');halo.addColorStop(.48,old?'#904834':'#19716a');halo.addColorStop(1,old?'#280d1b':'#02151d');
 circle(g,0,0,134,halo);
 g.fillStyle='#fff9b11c';
 for(let j=0;j<24;j++){
   g.rotate(tau/24);g.beginPath();g.moveTo(0,15);g.lineTo(8,154);g.lineTo(22,154);g.fill()
 }
 const art=head(person,free);
 g.shadowColor='#0008';g.shadowBlur=12;g.shadowOffsetY=5;
 g.drawImage(art,-139,-134,278,278);g.restore()
}
function portrait(person,old=false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=240;
 canvas.setAttribute('aria-hidden','true');cameo(canvas,person,old);return canvas
}
function personCard(person,label,old){
 const card=document.createElement('div');
 card.className='castCard';
 card.innerHTML='<small>'+label+'</small><b>'+person.name+'</b><span>'+person.number+'</span>';
 card.firstChild.after(portrait(person,old));
 return card
}
export function shiftRows(s,book,defaultId,review=false){
 // Paint just two faces. The selector can address any staffed machine,
 // even on a save with hundreds of helpers.
 const root=$('shiftRows'),seats=book.seats;
 let index=Math.max(0,seats.indexOf(defaultId));
 root.innerHTML='<div class="shiftPager"><button aria-label="Previous helper">‹</button><select aria-label="Compare shifts at a machine"></select><button aria-label="Next helper">›</button></div><div class="castPair" aria-live="polite"></div><div class="sameJob"></div>';
 const [prev,next]=root.querySelectorAll('button'),select=root.querySelector('select');
 for(const id of seats){
   const f=floorFor(id),title=trick(id,f,end[f]===id,s.cycle).title;
   select.add(new Option('#'+pad(id)+' · '+title,id))
 }
 function change(i){
   index=(seats.length+i)%seats.length;
   select.selectedIndex=index;
   const id=seats[index],turn=book.turns[floorFor(id)-1];
   const before=guest(s,id,book.crowd,turn),after=guest(s,id,book.crowd+1,turn);
   root.querySelector('.castPair').replaceChildren(
     personCard(before,review?'Signed out':'Leaving',true),personCard(after,review?'Signed in':'Taking over',false));
   root.querySelector('.sameJob').textContent=(repairs[id]||'Repair kept')+'  ·  Luck +'+(s.fate.luck[id]||0)+'%'
 }
 prev.onclick=()=>change(index-1);next.onclick=()=>change(index+1);
 select.onchange=()=>change(select.selectedIndex);
 change(index)
}
export function crewFace(s,id){
 const root=$('crewFace'),actor=guest(s,id);
 const tag=document.createElement('div');
 tag.innerHTML='<small>Badge '+actor.number+'</small><b>'+actor.name+'</b><span>“'+greeting(s,id)+'”</span>';
 root.replaceChildren(portrait(actor),tag)
}

// Links initially hang under tension. Once the clasp parts, a wave of
// slack moves outward, the two ends swing wide, then the whole chain drops.
const limit=v=>Math.max(0,Math.min(1,v));
function link(g,x,y,angle,turn,light){
 g.save();g.translate(x,y);g.rotate(angle);
 const w=38,h=6+Math.abs(Math.cos(turn))*15;
 const grad=g.createLinearGradient(0,-h*.6,0,h*.6);
 [['#acaa9d',0],['#fffdea',.19],['#7b7264',.46],['#d4baa0',.66],['#3e3733',1]].forEach(([c,t])=>grad.addColorStop(t,c));
 g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);
 g.lineWidth=10;g.strokeStyle='#17151a';g.stroke();
 g.lineWidth=7;g.strokeStyle=grad;g.stroke();
 if(light){
   g.lineWidth=3;g.strokeStyle='rgba(255,240,171,'+light+')';g.stroke()
 }
 g.restore()
}
function lock(g,y,t){
 g.save();g.translate(0,y);g.rotate(t*3.5);
 const metal=gold(g,37);
 g.lineCap='round';g.lineWidth=15;g.strokeStyle='#291908';
 g.beginPath();g.moveTo(-18,-8);g.lineTo(-18,-23-t*46);
 g.arc(0,-23-t*46,18,Math.PI,0);g.lineTo(18,-8-t*80);g.stroke();
 g.strokeStyle='#f8db95';g.lineWidth=8;g.stroke();
 g.beginPath();g.roundRect(-34,-16,68,56,9);g.strokeStyle='#20130c';g.lineWidth=6;g.stroke();
 g.fillStyle=metal;g.fill();
 circle(g,0,12,20,'#543321');circle(g,0,12,18,'#8c3222');circle(g,0,8,6,'#170c0d');
 g.fillStyle='#170c0d';g.beginPath();g.moveTo(0,7);g.lineTo(-6,23);g.lineTo(6,23);g.fill();
 g.restore()
}
function chains(g,t){
 g.clearRect(0,0,800,530);g.save();g.translate(400,236);
 const free=t-.56;
 for(let side of [-1,1]){
   g.save();g.scale(side,1);
   for(let i=13;i>=0;i--){
     const k=i/14,u=Math.max(0,free-k*.26),sag=32*(1-k*k);
     const x=39+27*i+Math.sin(Math.min(1,u*2.5)*1.45)*(122-64*k);
     const y=16+sag+2*Math.sin(t*40+i)*limit(2*t)-78*u+1580*u*u;
     link(g,x,y,-.17*k-u*1.8,1.52*i+u*5,limit((t-.27)*4))
   }
   g.restore()
 }
 if(free<.51)lock(g,47+1690*Math.max(0,free)**2,Math.max(0,free));
 if(free>=0){
   const life=limit(1-free/.75);
   g.globalCompositeOperation='lighter';
   const halo=g.createRadialGradient(0,45,0,0,45,120);
   halo.addColorStop(0,'rgba(255,255,202,'+life**6+')');halo.addColorStop(1,'rgba(255,136,23,0)');
   circle(g,0,45,120,halo);g.globalAlpha=life;
   for(let j=0;j<37;j++){
     const phi=j*2.4,v=72+(j*173)%440,r=free*v;
     const x=Math.cos(phi)*r,y=46+Math.sin(phi)*r+330*free*free;
     g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(phi)*12,y+Math.sin(phi)*8);
     g.lineWidth=1.5+j%3;g.strokeStyle=j%2?'#ffcc56':'#afffdd';g.stroke()
   }
 }
 g.restore()
}
export function handoff({s,audio,fast}){
 const root=$('handoff');
 let anim,timer,stop;
 function hush(){stop?.();stop=null}
 function clear(){
   cancelAnimationFrame(anim);clearTimeout(timer);root.hidden=true;
   root.replaceChildren();hush()
 }
 // Keep control of the aisle. A tap, a key, or walking past the guest
 // dismisses the vignette and still goes to the intended control.
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,e=>{
   if(!root.hidden&&!e.target.closest?.('#volume'))clear()
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 function play(id,leaver=null,batch=0){
   clear();
   const actor=guest(s,id);
   if(!actor||document.hidden||$('panel').open||$('curtain').open)return;
   const f=floorFor(id),title=trick(id,f,end[f]===id,s.cycle).title;
   const action=leaver?'Shift change':batch?'Auto · '+batch+(batch===1?' helper freed':' helpers freed'):'Helper freed';
   root.classList.toggle('brief',batch>0);
   const phrase=leaver?leaver.name+' signed out. “'+greeting(s,id)+'”':'“'+greeting(s,id)+'”';
   root.innerHTML='<div class="salute"><div class="locket"><canvas width="420" height="420" aria-hidden="true"></canvas></div>'+
     '<div class="ribbon"><span>'+action+'  ◆  #'+pad(id)+'</span><strong>'+actor.name+'</strong><small>'+title+(s.controls[f-1].on?' · On duty':' · Paused')+'</small></div>'+
     '<div class="parting">'+phrase+'</div></div>';
   const canvas=root.querySelector('canvas');
   let released=fast||!!leaver;
   cameo(canvas,actor,false,released);
   root.hidden=false;
   if(!fast){
     if(leaver){
       const old=portrait(leaver,true);
       old.className='outgoing';canvas.before(old);
       old.animate([{opacity:1,transform:'none'},{opacity:1,transform:'rotate(-12deg) translateX(-22%)',offset:.6},{opacity:0,transform:'rotate(-32deg) translateX(-155%)'}],{duration:860,fill:'forwards'});
     }else{
       const overlay=document.createElement('canvas');overlay.width=800;overlay.height=530;
       overlay.className='chainLinks';overlay.setAttribute('aria-hidden','true');
       canvas.after(overlay);
       const g=overlay.getContext('2d'),start=performance.now();
       function tick(now){
         const t=(now-start)/1000;
         if(!released&&t>=.56){
           released=true;cameo(canvas,actor)
         }
         if(t>1.34){overlay.remove();return}
         chains(g,t);anim=requestAnimationFrame(tick)
       }
       tick(start)
     }
     if(!s.muted)stop=foley(audio(),leaver?'latch':'chains')
   }
   timer=setTimeout(clear,batch?1920:fast?3400:3950)
 }
 return {play,clear,hush}
}
