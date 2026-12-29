// The aisle is only loaded when a player leaves the first machine.
const speeches={
 2:'You got up. I used to be able to do that. Win a ball through that skull and I’ll earn your next stake.',
 3:'You can have the coins. Leave me what’s on the top shelf.',
 4:'Someone slipped a sliver of silver into this wheel. I’ll trade you a look through my lens for a turn at it.',
 5:'I gave every man in this room the same chance. Ask any one of them. If you can get him to look up.',
 6:'I checked my coat in here twenty years ago. They tell me I’ve still got an hour.',
 7:'My father carved those dice. I can tell you which tooth he used for each one.',
 8:'My abuela always called the pictures twice. Listen to this one. She never does.',
 9:'See that line in the dirt? I scored on the other side of it last Sunday. Then they moved it.',
 10:'That red thread is all I have left of my dress. It’s tied to the ticket.',
 11:'I’m afraid I need the claim stub. You’re welcome to look through the coats.',
 12:'Every time I get him near the chute, he starts to squeak.',
 13:'Don’t put your fingers up there. I’ve still got two stuck inside.',
 14:'I’ve seen that same lemon go by a thousand times. The mirror shows it coming back.',
 15:'Keep the change if you can catch it. Mind the hole in the floor.',
 16:'I hear one ball. The croupier keeps seeing two.',
 17:'I put my foot on the top rung once. Went straight through.',
 19:'That clatter isn’t the machine. It’s hungry.',
 666:'I promised you a chance to walk out. Read it again. I even put it in writing.'
};
const remarks=[
 'There’s a groove in the floor where I used to drag this chair. See if you can get it to move.',
 'I’ve counted the coins in that tray every day since I died. I’m still one short.',
 'Pull the handle for me. I want to see if the house does it to you, too.',
 'When I got here I could see daylight through that grate. Now there’s another floor above it.',
 'The last fellow who tried this left his watch. It runs backwards in here.',
 'I used to work upstairs. They said the place would close after the last guest went home.',
 'Put your hand where mine was. Feel that tapping under the wood?',
 'I tried to pay the dealer to let me go. He made me change it all into chips.',
 'I keep my winnings in my coat pocket. Every morning they’re back in the tray.',
 'I can still smell the rain outside. There’s a door here somewhere.'
];
import {makeRoom,locate,move,nearby,clamp,wrap,visible} from './room.js?v=080';
const pad=n=>String(n).padStart(3,'0');
const get=id=>document.getElementById(id);
const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
const bearing=(p,s)=>Math.atan2((s.x+s.nx)/2-p.x,(s.z+s.nz)/2-p.z);
const distance=(p,s)=>Math.hypot((s.x+s.nx)/2-p.x,(s.z+s.nz)/2-p.z);
const keys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
export function passage({stage,panel,save,muted,stepSound,enter,fast,describe,inspect}){
 const screen=get('walkway'),stick=get('stick'),nub=get('nub'),go=get('go'),back=get('stepback'),line=get('line');
 const arrow=get('bearing'),compass=get('compass'),map=get('plan'),tip=get('walkingHelp');
 let canvas=get('aisle'),path,room,info,focus,other,opened=false,scene=null,loading=false,soft=false;
 let look=null,thumb=null,sx=0,sy=0,request=0,prev=0,changed=false,steps=0,stamp=0;
 const metres=get('metres'),nearName=get('nearName');
 const mobile=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
 let mode='auto',quality,cap,stress=0,steady=0,painted=0,drawCost=0,samples=0,frameTime=0,fps=0;
 let width=innerWidth,height=innerHeight,stickBox=null,nextHud=0,settle=0,needsStill=false,validLabel=false;
 const prefKey='dml-display';
 function configure(next){
   mode=['auto','fast','detail'].includes(next)?next:'auto';
   cap=mode==='fast'?(soft ? .54 : .59):mode==='detail'?1:soft ? .76 : mobile ? .79 : 1;
   quality=mode==='auto'?(soft ? .65 : mobile ? .75 : .92):cap;
   painted=drawCost=stress=steady=samples=frameTime=fps=0
 }
 try{mode=localStorage.getItem(prefKey)}catch{}
 configure(mode);
 function select(next){
   configure(next);
   try{localStorage.setItem(prefKey,mode)}catch{}
   if(opened&&scene)paint()
 }
 function report(){
   if(!scene)return '';
   const label=soft?'Software 3D':'WebGL';
   return label+(fps?' · '+fps+' fps while moving':'')
 }
 // Time between browser frames also includes work that the GPU does after draw returns.
 // Step down quickly when overloaded. Step up slowly so a borderline phone stays stable.
 function adapt(ms){
   if(!painted)return;
   const elapsed=ms-painted;
   if(elapsed<5)return;
   frameTime+=elapsed;
   if(++samples>=15){fps=Math.round(1000*samples/frameTime);samples=frameTime=0}
   // A stable 30 Hz browser clock is common in low power mode. Once at
   // medium detail, do not keep sacrificing clarity for that clock alone.
   const capped=elapsed>=31&&elapsed<=35&&quality<=.66&&drawCost<16;
   const over=elapsed>38||drawCost>25,late=elapsed>23||drawCost>16;
   stress=capped?0:over?stress+3:late?stress+1:Math.max(0,stress-.65);
   steady=late?0:steady+1;
   if(stress>=7){
     if(quality>.38)quality=Math.max(.38,quality-(over?.15:.09));
     stress=steady=0
   }else if(steady>110&&quality<cap){
     quality=Math.min(cap,quality+.06);stress=steady=0
   }
 }
 const pressed=new Set();
 const blocked=()=>!opened||document.hidden||panel.open||!map.hidden;
 const interact=()=>nearby(room,path,Math.atan(1/Math.min(1.65,1.55*height/width)));
 const chat=()=>path.chat?room.stations[path.chat-room.first]:null;
 function labels(now=performance.now(),force=true){
   const station=chat();
   if(force)screen.classList.toggle('talking',!!station);
   const turn=wrap(bearing(path,focus)-path.yaw);
   const d=distance(path,focus);
   const heading=Math.round(turn*180/Math.PI);
   arrow.style.transform='rotate('+heading+'deg)';
   if(force||now>=nextHud){
     nextHud=now+98;
     set(metres,'#'+pad(focus.id)+'   ·   '+d.toFixed(1)+' m')
   }
   if(station){
     other=station;
     const id=station.id, npc=describe(id),cleared=id<focus.id,active=id===focus.id;
     set(get('traveller'),id===1?'Your first jackpot':npc.name);
     set(get('destination'),'#'+pad(id)+' · '+npc.title);
     const comment=id===1?'An empty stool. Three symbols scratched into the armrest.':
       cleared?['I’ve got this one. Go on, there are still people waiting.','The money’s in your tray. Don’t spend it all upstairs.','I thought I wanted to leave. I can stay a little longer.'][id%3]:
       speeches[id]||(npc.boss?'That lift has one key. It’s under my hand. You can have it if you beat me.':remarks[(id+info.cast)%remarks.length]);
     set(line,id===1?comment:'“'+comment+'”');
     set(get('condition'),active?'':cleared?id===1?'Gate open':'Playing for you':'Unlocks after #'+pad(id-1));
     set(go,active?'Take a seat':cleared?'Paytable':'Face #'+pad(focus.id));
     go.ariaLabel=go.textContent;
     return
   }
   if(!stamp)stamp=now;
   if(!tip.hidden&&(steps>1.6||now-stamp>6500))tip.hidden=true;
   const candidate=interact();
   if(!force&&validLabel&&candidate===other)return;
   validLabel=true;other=candidate;
   set(nearName,other?'#'+pad(other.id)+' · '+describe(other.id).title+(other.id<focus.id?' · Cleared':''):'');
   set(go,other?(other.kind<0?'Inspect':'Talk'):'Face #'+pad(focus.id));
   go.classList.toggle('near',!!other);
   go.ariaLabel=other?(other.kind<0?'Inspect':'Talk at')+' #'+pad(other.id):'Face #'+pad(focus.id);
 }
 async function start(useSoftware=false){
   if(loading)return;
   loading=true;
   const status=get('walkStatus');status.hidden=false;set(status,'Entering the hall…');
   try{
     if(useSoftware){
       const node=canvas.cloneNode(false);canvas.replaceWith(node);canvas=node;
       soft=true;configure(mode);
     }
     const renderer=useSoftware?await import('./software.js?v=090'):await import('./walk.js?v=090');
     scene=await renderer.floorView(canvas,mobile||mode==='fast');
     if(!useSoftware)canvas.addEventListener('webglcontextlost',e=>{
        e.preventDefault();scene=null;start(true)
     },{once:true});
     status.hidden=true;
     if(opened)paint();
   }catch(e){
     scene=null;
     if(!useSoftware){loading=false;return start(true)}
     console.warn('Room unavailable',e);
     set(status,'The hall failed to load. Tap to retry.');status.hidden=false;
     status.onclick=()=>{loading=false;start(true)}
   }finally{loading=false}
 }
 function paint(moving=false,clock=0){
   if(!scene||!opened||document.hidden)return;
   const tm=performance.now();
   if(moving)adapt(clock);
   const bob=fast||mode==='fast'?0:.013*Math.sin(steps*8.3);
   const lowPower=mode==='fast'||(mode==='auto'&&(mobile||soft))||quality<.7;
   // A single sharper view when motion stops. No idle animation loop.
   const scale=moving?quality:Math.max(quality,mode==='fast' ? .74 : soft ? .88 : 1);
   // The conversation camera never changes the player's position or heading.
   let {yaw,pitch}=path;
   const speaker=chat();
   if(speaker&&speaker.id!==1&&visible(room,path,speaker.nx,speaker.nz)){
     const dx=speaker.nx-path.x,dz=speaker.nz-path.z;
     yaw=Math.atan2(dx,dz);
     pitch=Math.atan2(speaker.kind>=4?.16:0,Math.hypot(dx,dz))-.085
   }
   scene.draw({room,x:path.x,y:1.53+bob,z:path.z,yaw,pitch,t:fast?0:tm/1000,
     target:focus.id,talking:path.chat||0,cast:info.cast,quality:scale,moving,lowPower,aspect:width/height});
   painted=moving?clock:0;drawCost=performance.now()-tm;
   needsStill=moving;
 }
 function finishMotion(){
   if(!needsStill)return;
   clearTimeout(settle);
   settle=setTimeout(()=>{if(!blocked()&&!pressed.size&&thumb==null&&!look&&needsStill)paint()},180)
 }
 const refresh=()=>{changed=true;if(!request&&!blocked())request=requestAnimationFrame(frame)};
 function frame(t){
   request=0;
   if(blocked())return;
   const dt=prev?clamp((t-prev)/1000,0,.083):.016;
   prev=t;
   const k=key=>pressed.has(key)?1:0;
   if(!path.chat){
     const rotation=k('ArrowRight')-k('ArrowLeft');
     if(rotation){path.yaw=wrap(path.yaw+rotation*dt*2.2);changed=true}
     const right=k('KeyD')-k('KeyA')+sx,forward=k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown')+sy;
     if(right||forward){
       const scale=dt*(k('ShiftLeft')||k('ShiftRight')?4.6:2.85)/Math.max(1,Math.hypot(right,forward));
       const ds=move(room,path,right*scale,forward*scale);
       if(ds>.0001){
         if(Math.floor((steps+ds)/.75)>Math.floor(steps/.75)&&!fast&&!muted())stepSound();
         steps+=ds;changed=true
       }
     }
   }
   const ongoing=pressed.size||thumb||look;
   // Always draw the first input immediately. Do not drop every other 60 Hz frame.
   if(changed&&(!ongoing||!painted||t-painted>=10)){
     paint(!!ongoing||needsStill,t);
     labels(t,false);changed=false
   }
   if(ongoing||changed)request=requestAnimationFrame(frame);
   else {prev=painted=0;finishMotion()}
 }
 function release(){
   thumb=null;stickBox=null;sx=sy=0;nub.style.transform='';stick.classList.remove('held')
 }
 function stop(){
   release();look=null;pressed.clear();prev=0;
   cancelAnimationFrame(request);request=0;clearTimeout(settle);painted=0;
   if(opened){if(changed){paint();labels()}save()}
   changed=false
 }
 function turnToward(){
   path.chat=0;path.yaw=bearing(path,focus);
   path.pitch=-Math.atan2(.42,Math.max(1.3,distance(path,focus)));
   labels();refresh();save()
 }
 function act(){
   if(blocked()||!scene)return;
   stop();
   const o=chat();
   if(o){
     path.chat=0;labels();save();
     if(o.id<focus.id){paint();return inspect(o.id)}
     if(o.id!==focus.id)return turnToward();
     path.seated=true;enter();return
   }
   const item=interact();
   if(!item)return turnToward();
   path.chat=item.id;needsStill=false;labels();refresh();save()
 }
 function leave(){
   if(!opened)return;
   if(!map.hidden)return closeMap();
   path.chat=0;labels();refresh();save()
 }
 function show(route,details){
   if(!opened||path!==route)hide();
   const same=opened&&path===route&&info.cast===details.cast&&room.floor===details.floor;
   if(same){if(changed||needsStill)refresh();return}
   path=route;info=details;room=makeRoom(details.floor);
   focus=room.stations[path.id-room.first];
   locate(room,path);
   if(path.chat===true)path.chat=focus.id;
   if(!chat())path.chat=0;
   opened=true;stage.classList.add('walking');screen.hidden=false;
   width=screen.clientWidth||innerWidth;height=screen.clientHeight||innerHeight;
   labels();
   needsStill=false;
   if(!scene)start();else refresh()
 }
 function hide(){
   if(opened){
     opened=false;stop();map.hidden=true;screen.hidden=true;stage.classList.remove('walking')
   }
 }

 function openMap(){
   if(!opened||panel.open)return;
   if(!map.hidden)return closeMap();
   stop();map.hidden=false;
   const view=get('planBody'),grid=get('floorMap');
   const wide=room.right-room.left,deep=room.far-room.near;
   const unit=Math.min(37,(view.clientWidth-14)/wide);
   grid.width=2*Math.round(unit*wide);grid.height=2*Math.round(unit*deep);
   grid.style.width=grid.width/2+'px';grid.style.height=grid.height/2+'px';
   const g=grid.getContext('2d'),tx=x=>(x-room.left)*unit,ty=z=>(room.far-z)*unit;
   g.scale(2,2);g.fillStyle='#191b16';g.fillRect(0,0,grid.width,grid.height);
   g.fillStyle='#392822';g.fillRect(tx(-.85),0,unit*1.7,grid.height);
   for(const col of room.posts){
    g.beginPath();g.arc(tx(col.x),ty(col.z),unit*.48,0,Math.PI*2);
    g.fillStyle='#4e4739';g.fill()
   }
   for(const o of room.stations){
    const color=o.id<focus.id?'#859c82':o===focus?'#e6b865':'#847c68';
    const a=tx(o.x),b=ty(o.z),w=2.1*unit;
    g.fillStyle=color;g.fillRect(a-w/2,b-unit*.56,w,unit*1.12);
    g.font='bold '+Math.max(11,unit*.65)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#131410';
    g.fillText(pad(o.id),a,b);
    if(o.kind>=0){
      g.beginPath();g.arc(tx(o.nx),ty(o.nz),unit*.13,0,Math.PI*2);g.fillStyle=color;g.fill()
    }
   }
   g.translate(tx(path.x),ty(path.z));g.rotate(path.yaw);
   g.beginPath();g.moveTo(0,-12);g.lineTo(8,10);g.lineTo(0,6);g.lineTo(-8,10);g.closePath();
   g.strokeStyle='#0e1515';g.lineWidth=3;g.stroke();g.fillStyle='#f4fbef';g.fill();
   set(get('planNext'),'Face #'+pad(focus.id)+' · '+describe(focus.id).title);
   view.scrollTop=ty(path.z)-view.clientHeight*.55;
   get('returnFromMap').focus({preventScroll:true})
 }
 function closeMap(){
   map.hidden=true;refresh()
 }
 go.onclick=act;back.onclick=leave;compass.onclick=turnToward;
 get('mapButton').onclick=openMap;get('returnFromMap').onclick=closeMap;
 get('planNext').onclick=()=>{closeMap();turnToward()};
 function useStick(e){
   const r=stickBox||(stickBox=stick.getBoundingClientRect()),x=e.clientX-r.x-r.width*.5,y=e.clientY-r.y-r.height*.5;
   const d=Math.hypot(x,y),range=r.width*.36,ratio=clamp((d-3)/(range-3),0,1)/Math.max(d,.01);
   sx=x*ratio;sy=-y*ratio;
   nub.style.transform='translate('+(sx*range)+'px,'+(-sy*range)+'px)';refresh()
 }
 screen.addEventListener('pointerdown',e=>{
   if(blocked()||e.button!==0||path.chat)return;
   if(stick.contains(e.target)&&thumb==null){
     thumb=e.pointerId;screen.setPointerCapture(thumb);stick.classList.add('held');useStick(e)
   }else if(e.target===canvas&&!look){
     look={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};
     screen.setPointerCapture(look.id)
   }
 });
 screen.addEventListener('pointermove',e=>{
   if(blocked()||path.chat)return;
   if(thumb===e.pointerId)return useStick(e);
   if(!look||e.pointerId!==look.id)return;
   const dx=e.clientX-look.x,dy=e.clientY-look.y;
   look.x=e.clientX;look.y=e.clientY;look.d+=Math.abs(dx)+Math.abs(dy);
   const speed=e.pointerType==='mouse'?.0053:3.55/Math.min(width,620);
   path.yaw=wrap(path.yaw+dx*speed);
   path.pitch=clamp(path.pitch-dy*speed*.58,-.88,.86);
   refresh()
 });
 function up(e){
   let tap=false;
   if(e.pointerId===thumb)release();
   else if(look&&look.id===e.pointerId){
     tap=e.type==='pointerup'&&look.d<6&&thumb==null;look=null
   }else return;
   if(tap&&!blocked()&&interact())return act();
   refresh();if(thumb==null&&!look)save()
 }
 for(const key of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(key,up);
 screen.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
   if(!opened||panel.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   const code=e.code;
   if(code==='KeyM'&&!e.repeat){e.preventDefault();return openMap()}
   if(code==='Escape'&&!e.repeat){e.preventDefault();return leave()}
   if(!map.hidden)return;
   if(code==='KeyE'||(code==='Space'&&document.activeElement===document.body)){
     e.preventDefault();if(!e.repeat)act();return
   }
   if(code==='KeyF'&&!path.chat){e.preventDefault();turnToward();return}
   if(path.chat||!keys.has(code))return;
   e.preventDefault();pressed.add(code);refresh()
 });
 document.addEventListener('keyup',e=>{
   if(pressed.delete(e.code)&&opened){if(!pressed.size)save();refresh()}
 });
 window.addEventListener('blur',()=>{if(opened)stop()});
 new ResizeObserver(([entry])=>{
   const rect=entry.contentRect;
   if(!opened||!rect.width||!rect.height||(width===rect.width&&height===rect.height))return;
   width=rect.width;height=rect.height;stickBox=null;
   if(!document.hidden)refresh()
 }).observe(screen);
 document.addEventListener('visibilitychange',()=>{if(!opened)return;if(document.hidden)stop();else refresh()});
 return {show,hide,resume:()=>{if(changed||needsStill)refresh()},active:()=>opened,act,stop,paint,select,report,mode:()=>mode}
}
