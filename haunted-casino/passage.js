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
import {face,ready} from './toppers.js?v=140';
import {livery} from './livery.js?v=140';
import {makeRoom,approach,spotApproach,locate,move,nearby,clamp,wrap,visible} from './room.js?v=150';
const pad=n=>String(n).padStart(3,'0');
const get=id=>document.getElementById(id);
const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
const bearing=(p,s)=>Math.atan2((s.x+(s.nx??s.x))/2-p.x,(s.z+(s.nz??s.z))/2-p.z);
const distance=(p,s)=>Math.hypot((s.x+(s.nx??s.x))/2-p.x,(s.z+(s.nz??s.z))/2-p.z);
const keys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
export function passage({stage,panel,save,muted,stepSound,enter,fast,describe,inspect,found,discover,knock}){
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
 const legend=get('mapKey'),originalKey=legend.innerHTML;
 const pinId=o=>o.key||o.id;
 const places=()=>room.stations.concat(room.spots);
 const pinned=()=>typeof path.pin==='string'?room.spots.find(o=>o.key===path.pin):room.stations[path.pin-room.first];
 let atHatch=false;
 function interact(){
   const half=Math.atan(1/Math.min(1.65,1.55*height/width));
   const guest=nearby(room,path,half);
   for(const o of room.spots){
     const d=distance(path,o);
     if(d>2.65)continue;
     const angle=Math.abs(wrap(bearing(path,o)-path.yaw));
     if(d>.57&&(angle>half+.15||(guest&&angle>Math.abs(wrap(bearing(path,guest)-path.yaw)))))continue;
     if(visible(room,path,o.x,o.z))return o
   }
   return guest
 }
 const activeCount=()=>room.stations.reduce((sum,o)=>sum+Number(describe(o.id).open),0);
 const chat=()=>path.chat?room.stations[path.chat-room.first]:null;
 function labels(now=performance.now(),force=true){
   const station=chat();
   if(force)screen.classList.toggle('talking',!!station);
   const dest=pinned();
   compass.hidden=!dest;
   if(dest){
     arrow.style.transform='rotate('+Math.round(wrap(bearing(path,dest)-path.yaw)*180/Math.PI)+'deg)';
     if(force||now>=nextHud){
       nextHud=now+98;
       set(metres,(dest.key?dest.title:'#'+pad(dest.id))+' · '+distance(path,dest).toFixed(1)+' m')
     }
   }
   if(station){
     other=station;
     const id=station.id, npc=describe(id),cleared=npc.cleared,active=npc.open;
     set(get('traveller'),id===1?'Your first jackpot':npc.name);
     set(get('destination'),'#'+pad(id)+' · '+npc.title);
     const comment=id===1?'An empty stool. Three symbols scratched into the armrest.':
       cleared?npc.greeting:
       speeches[id]||(npc.boss?'That lift has one key. It’s under my hand. You can have it if you beat me.':remarks[(id+info.cast)%remarks.length]);
     set(line,id===1?comment:'“'+comment+'”');
     set(get('condition'),active?(id===666?'Final contract':npc.machine+' · '+npc.stake+' a play · '+npc.chance+' bonus'):
        cleared?id===1?'Gate open':(npc.working?'On duty':'Paused')+' · Luck +'+npc.luck+'%':'Boss locked · '+activeCount()+' left on this floor');
     set(go,active?'Take a seat':cleared?'Paytable':'Choose a machine');
     go.ariaLabel=go.textContent;
     return
   }
   if(!stamp)stamp=now;
   if(!tip.hidden&&(steps>1.6||now-stamp>6500))tip.hidden=true;
   const hatch=room.spots.find(o=>o.key==='hatch');
   if(hatch){
     const d=distance(path,hatch);
     if(d>4.3)atHatch=false;
     if(d<3.65&&!atHatch&&!blocked()){
       atHatch=true;
       if(!muted()&&!found(hatch.id))knock()
     }
   }
   const candidate=interact();
   if(!force&&validLabel&&candidate===other)return;
   validLabel=true;other=candidate;
   go.classList.toggle('near',!!other);
   if(other?.key){
     set(nearName,other.title+(found(other.id)?' · Sketch filed':''));
     set(go,found(other.id)?'Look again':other.key==='mirror'?'Look in mirror':'Check hatch');
     go.ariaLabel=go.textContent+' · '+other.title;
     return
   }
   const person=other&&describe(other.id);
   set(nearName,other?'#'+pad(other.id)+' · '+person.title+(person.cleared?' · Cleared':person.open?'':' · Locked'):
     dest?dest.title||describe(dest.id).title:activeCount()+' open · Your choice');
   set(go,other?(other.kind<0?'Inspect':'Talk'):dest?.key?'Face pin':dest?'Face #'+pad(dest.id):'Browse floor');
   go.ariaLabel=other?go.textContent+' at #'+pad(other.id):go.textContent;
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
     const renderer=useSoftware?await import('./software.js?v=170'):await import('./walk.js?v=170');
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
 // Project the death lights with the same camera as both floor renderers.
 // The lamps move only with the view. No frame loop runs on a still floor.
 let flares=[],timeout;
 function dim(){
   clearTimeout(timeout);
   for(const lamp of flares)lamp.node.remove();
   flares=[]
 }
 function lightRoom(yaw,pitch,bob){
   if(info.flash?.length){
     const ids=info.flash;info.flash=null;
     dim();
     for(const o of room.stations){
       const i=ids.indexOf(o.id);
       if(i<0)continue;
       const node=document.createElement('div');
       node.className='giftLamp'+(i?'':' personal');
       node.textContent='+1%';
       node.setAttribute('aria-hidden','true');
       node.style.animationDelay=(get('handoff').hidden?0:3.42)+Math.min(i,5)*.115+'s';
       canvas.after(node);
       flares.push({node,o})
     }
     timeout=setTimeout(dim,get('handoff').hidden?4400:8000)
   }
   if(!flares.length)return;
   const f=.5*Math.min(1.55*height,1.65*width);
   const c=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
   for(const {o,node} of flares){
     const dx=o.x-path.x,dz=o.z-path.z,z=dx*sn+dz*c;
     const dy=({2:2.17,3:1.8,4:2.14}[o.id]||1.98)-1.53-bob;
     const depth=z*cp+dy*sp;
     node.hidden=depth<.52||depth>11||path.chat>0||!visible(room,path,o.x,o.z);
     if(node.hidden)continue;
     const u=f/depth,X=width*.5+(dx*c-dz*sn)*u,Y=height*.5-(dy*cp-z*sp)*u;
     node.style.transform='translate3d('+Math.round(X)+'px,'+Math.round(Y)+'px,0) translate(-50%,-50%)';
     node.style.fontSize=clamp(u*.21,13,26)+'px'
   }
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
     target:pinned()?.key?0:pinned()?.id||0,won:info.won,talking:path.chat||0,cast:info.cast,quality:scale,moving,lowPower,aspect:width/height});
   lightRoom(yaw,pitch,bob);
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
   const dest=pinned();if(!dest)return openMap();
   path.chat=0;path.yaw=bearing(path,dest);
   path.pitch=dest.key ? .055 : -Math.atan2(.42,Math.max(1.3,distance(path,dest)));
   labels();refresh();save()
 }
 function act(){
   if(blocked()||!scene)return;
   stop();
   const o=chat();
   if(o){
     path.chat=0;labels();save();
     const npc=describe(o.id);
     if(npc.cleared){paint();return inspect(o.id)}
     if(!npc.open){paint();return openMap()}
     enter(o.id);return
   }
   const item=interact();
   if(!item)return turnToward();
   if(item.key)return discover(item.id);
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
   atHatch=false;
   tip.querySelector('.fine').textContent='WASD to walk · Drag to look · Click a machine'+(room.spots.length?' or sign':'');
   tip.querySelector('.coarse').textContent=room.spots.length?'Tap a machine or follow a lit sign':'Tap a machine or walk up to a guest';
   focus=room.stations[path.id-room.first];
   locate(room,path);
   if(path.chat===true)path.chat=focus.id;
   if(!chat())path.chat=0;
   if(!pinned())path.pin=0;
   validLabel=false;
   opened=true;stage.classList.add('walking');screen.hidden=false;
   width=screen.clientWidth||innerWidth;height=screen.clientHeight||innerHeight;
   labels();
   needsStill=false;
   if(!scene)start();else refresh()
 }
 function hide(){
   if(opened){
     dim();opened=false;stop();map.hidden=true;screen.hidden=true;stage.classList.remove('walking')
   }
 }

 let selected,unit,tx,ty;
 function visit(o,talk=false){
   stop();
   Object.assign(path,o.key?spotApproach(room,o):approach(room,o.id),{chat:talk?o.id:0,pin:0});
   labels();refresh();save()
 }
 function openMap(){
   if(!opened||panel.open)return;
   if(!map.hidden)return closeMap();
   stop();map.hidden=false;
   selected=pinned()||room.stations.find(o=>describe(o.id).open)||focus;
   set(get('planTitle'),'Floor '+room.floor+' · '+activeCount()+' open');
   legend.classList.toggle('places',!!room.spots.length);
   legend.innerHTML=room.spots.length?room.spots.slice().reverse().map(o=>
     '<button data-place="'+o.key+'">'+(found(o.id)?'✓ ':o.key==='mirror'?'◇ ':'▤ ')+o.title+'</button>').join(''):originalKey;
   paintMap(true);get('returnFromMap').focus({preventScroll:true})
 }
 // The same marks are used on the map and on the selected destination card.
 function landmark(g,o,x,y,r,active){
   const bar=o.key==='mirror';
   g.save();g.translate(x,y);g.scale(r,r);
   g.fillStyle=bar?'#642036':'#104039';g.lineWidth=active ? .19 : .1;
   g.strokeStyle=active?'#fff3c9':bar?'#ffab90':'#93e9ce';
   g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.stroke();
   g.lineWidth=.1;g.beginPath();
   if(bar){
     g.ellipse(0,-.1,.41,.53,0,0,Math.PI*2);
     g.moveTo(-.17,-.1);g.lineTo(.11,-.38);g.moveTo(-.13,.54);g.lineTo(.13,.54)
   }else{
     g.rect(-.56,-.49,1.12,.98);
     for(const m of [-.21,0,.21]){g.moveTo(-.37,m);g.lineTo(.37,m)}
   }
   g.stroke();g.restore()
 }
 function paintMap(center){
   const view=get('planBody'),grid=get('floorMap');
   const wide=room.right-room.left,deep=room.far-room.near;
   unit=Math.min(34,(view.clientWidth-4)/wide);
   // Keep the whole Lobby in view in either orientation. Longer floors scroll.
   if(room.floor===1){
     grid.style.height='80vh';
     unit=Math.min(unit,Math.max(13,(view.clientHeight-2)/deep))
   }
   grid.width=2*Math.round(unit*wide);grid.height=2*Math.round(unit*deep);
   grid.style.width=grid.width/2+'px';grid.style.height=grid.height/2+'px';
   const g=grid.getContext('2d');
   tx=x=>(x-room.left)*unit;ty=z=>(room.far-z)*unit;
   g.scale(2,2);g.fillStyle='#110f15';g.fillRect(0,0,grid.width,grid.height);
   const wall=(x,w,c)=>{g.fillStyle=c;g.fillRect(tx(x),0,unit*w,grid.height)};
   wall(-5.85,11.7,'#292123');wall(-4.46,8.92,'#451e22');
   for(const side of [-1,1])for(const d of [4.15,4.38])wall(side*d,.045,'#a98757');
   for(let z=room.near;z<room.far;z+=1)for(let j=-3;j<=3;j++){
     const x=tx(j),y=ty(z);g.fillStyle='#9852376b';
     g.beginPath();g.moveTo(x,y-3);g.lineTo(x+2,y);g.lineTo(x,y+3);g.lineTo(x-2,y);g.fill()
   }
   for(const q of room.fixtures){
     g.fillStyle='#805539';g.fillRect(tx(q.x-q.w),ty(q.z+q.h),2*q.w*unit,2*q.h*unit)
   }
   for(const o of room.spots){
     landmark(g,o,tx(o.x),ty(o.z),Math.max(10,unit*.61),o===selected);
     legend.querySelector('[data-place="'+o.key+'"]').setAttribute('aria-pressed',o===selected)
   }
   for(const col of room.posts){
    g.beginPath();g.arc(tx(col.x),ty(col.z),unit*.43,0,Math.PI*2);
    g.fillStyle='#4e4739';g.fill();g.strokeStyle='#b78e56';g.lineWidth=1;g.stroke()
   }
   for(const o of room.stations){
    const meta=describe(o.id),skin=livery(o.id),marked=o===selected;
    const color=meta.cleared?'#90b599':meta.open?skin.light:'#a19493';
    const a=tx(o.x),b=ty(o.z),w=Math.max(35,unit*1.78),h=Math.max(23,unit*1.15);
    g.fillStyle=meta.cleared?'#233027':meta.open?skin.dark:'#292325';
    g.strokeStyle=marked?'#fff8c9':color;g.lineWidth=marked?2.7:1.35;
    g.beginPath();g.roundRect(a-w/2,b-h/2,w,h,6);
    g.shadowColor=marked?color:'#000';g.shadowBlur=marked?16:5;g.fill();g.stroke();g.shadowBlur=0;
    g.font='bold '+Math.max(10,unit*.51)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=color;g.fillText((meta.boss?'♛':meta.cleared?'✓':'')+pad(o.id),a,b,w-5);
    if(meta.luck>0&&o.id!==1){
      g.beginPath();g.arc(a+w*.45,b-h*.44,3.5,0,Math.PI*2);
      g.strokeStyle='#382c14';g.lineWidth=2;g.stroke();
      g.shadowColor='#f9d66e';g.shadowBlur=8;g.fillStyle='#fff5aa';g.fill();g.shadowBlur=0
    }
    if(o.kind>=0){
      g.beginPath();g.arc(tx(o.nx),ty(o.nz),unit*.14,0,Math.PI*2);g.fillStyle=color;g.fill()
    }
   }
   g.translate(tx(path.x),ty(path.z));g.rotate(path.yaw);
   g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,5);g.lineTo(-7,8);g.closePath();
   g.strokeStyle='#0e1515';g.lineWidth=3;g.stroke();g.fillStyle='#f4fbef';g.fill();
   const id=selected.id,n=describe(id),{crest,light}=livery(id);
   const sign=get('mapSign').getContext('2d');
   sign.clearRect(0,0,192,128);
   if(selected.key){
     landmark(sign,selected,96,64,54,false);
     get('seatName').style.color=selected.key==='hatch'?'#99e6c4':'#ffb294';
     set(get('seatName'),selected.title);
     set(get('seatType'),selected.key==='hatch'?'Service passage':'Behind the EXIT sign');
     set(get('seatTerms'),found(id)?'Sketch filed · #'+pad(id):'Optional · Free to explore');
     set(get('planNext'),'Visit')
   }else{
     if(!face(sign,crest,0,0,192,128))ready(crest).then(()=>{if(!selected.key&&selected.id===id)face(sign,crest,0,0,192,128)});
     get('seatName').style.color=light;
     set(get('seatName'),'#'+pad(id)+' · '+n.title);
     set(get('seatType'),n.machine+(n.cleared?' · Cleared':n.boss?' · Boss':'')+(found(id)?' · Sketch filed':'')+
       (!n.cleared&&n.luck?' · Luck +'+n.luck+'%':''));
     set(get('seatTerms'),n.cleared?(id===1?'Gate open':'Crew seat · '+(n.working?'On duty':'Paused')+' · Luck +'+n.luck+'%'):!n.open?'Locked · Clear the other seats first':id===666?'Final contract':n.stake+' bet · '+n.chance+' bonus · '+n.pot+' pot');
     set(get('planNext'),'Visit #'+pad(id))
   }
   set(get('pinSeat'),pinId(selected)===path.pin?'Unpin':'Pin');
   if(center)view.scrollTop=ty(selected.z)-view.clientHeight*.5
 }
 function closeMap(){
   map.hidden=true;labels();refresh()
 }
 function cycle(dir){
   const seats=places();
   selected=seats[(seats.indexOf(selected)+dir+seats.length)%seats.length];paintMap(true)
 }
 go.onclick=act;back.onclick=leave;compass.onclick=turnToward;
 get('mapButton').onclick=openMap;get('returnFromMap').onclick=closeMap;
 legend.onclick=e=>{
   const dest=room.spots.find(o=>o.key===e.target.dataset.place);
   if(dest){selected=dest;paintMap(true)}
 };
 get('floorMap').onclick=e=>{
   const bounds=e.currentTarget.getBoundingClientRect();
   let best=unit*1.32,hit;
   for(const o of places()){
     const d=Math.hypot(e.clientX-bounds.left-tx(o.x),e.clientY-bounds.top-ty(o.z));
     if(d<best){hit=o;best=d}
   }
   if(hit){selected=hit;paintMap(false)}
 };
 get('nextPlace').onclick=()=>cycle(1);
 get('prevPlace').onclick=()=>cycle(-1);
 get('pinSeat').onclick=()=>{path.pin=path.pin===pinId(selected)?0:pinId(selected);closeMap();save()};
 get('planNext').onclick=()=>{closeMap();visit(selected)};
 // Tap a cabinet or guest in the actual 3D view. Use the camera's projection
 // and exclude objects behind the player and behind intervening fixtures.
 function pick(e){
   const box=canvas.getBoundingClientRect(),x=e.clientX-box.left-width/2,y=height/2-e.clientY+box.top;
   const f=.5*Math.min(1.55*height,1.65*width);
   const c=Math.cos(path.yaw),s=Math.sin(path.yaw),cp=Math.cos(path.pitch),sp=Math.sin(path.pitch);
   // The overhead signs sit above the cabinets. On the floor check line of
   // sight before treating a tap as an inspection of the actual fixture.
   for(const o of room.spots){
     for(const a of [o.sign,o]){
       if(path.z>a.z&&!(a===o&&o.key==='hatch'))continue;
       const dx=a.x-path.x,dz=a.z-path.z,dy=a.y-1.53,z=dx*s+dz*c;
       const depth=z*cp+dy*sp;
       if(depth<.2||depth>12)continue;
       const u=f/depth,ax=(dx*c-dz*s)*u,ay=(dy*cp-z*sp)*u;
       if(Math.abs(x-ax)>a.w*u/2+4||Math.abs(y-ay)>a.h*u/2+5)continue;
       if(a===o&&!visible(room,path,o.x,o.z))continue;
       if(a===o.sign||interact()!==o)visit(o);
       paint();discover(o.id);return
     }
   }
   let best=Infinity,pick=null;
   for(const o of room.stations){
    const bounds=({2:[1.58,.76],3:[1.10,.75],4:[1.39,.76]})[o.id]||[1.26,.71];
    for(const [px,pz,h,r] of [[o.x,o.z,...bounds],[o.nx,o.nz,.92,.42]]){
     const dx=px-path.x,dz=pz-path.z,dy=h-1.53,z=dx*s+dz*c;
     const depth=z*cp+dy*sp;if(depth<.18||depth>12)continue;
     const u=f/depth,ax=(dx*c-dz*s)*u,ay=(dy*cp-z*sp)*u;
     if(Math.abs(x-ax)>r*u+4||Math.abs(y-ay)>h*u+4)continue;
     const score=Math.hypot(x-ax,(y-ay)*.6)+depth*.85;
     if(score<best&&visible(room,path,px,pz)){best=score;pick=o}
    }
   }
   if(pick){
     if(pick===interact())act();else visit(pick,true)
   }
 }
 function useStick(e){
   const r=stickBox||(stickBox=stick.getBoundingClientRect()),x=e.clientX-r.x-r.width*.5,y=e.clientY-r.y-r.height*.5;
   const d=Math.hypot(x,y),range=r.width*.36,ratio=clamp((d-3)/(range-3),0,1)/Math.max(d,.01);
   sx=x*ratio;sy=-y*ratio;
   nub.style.transform='translate('+(sx*range)+'px,'+(-sy*range)+'px)';refresh()
 }
 // Open scenes on the completed click, so a phone's synthesized click
 // cannot land on a button in the newly opened dialog.
 let pendingTap=false;
 screen.addEventListener('click',e=>{
   if(!pendingTap)return;
   pendingTap=false;
   if(!blocked()&&!path.chat&&(e.target===screen||e.target===canvas))pick(e)
 });
 screen.addEventListener('pointerdown',e=>{
   pendingTap=false;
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
   if(tap&&!blocked()){pendingTap=true;return}
   refresh();if(thumb==null&&!look)save()
 }
 for(const key of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(key,up);
 screen.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
   if(!opened||panel.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   const code=e.code;
   if(code==='KeyM'&&!e.repeat){e.preventDefault();return openMap()}
   if(code==='Escape'&&!e.repeat){e.preventDefault();return leave()}
   if(!map.hidden){
     if(code==='ArrowRight'||code==='ArrowLeft'){e.preventDefault();cycle(code==='ArrowRight'?1:-1)}
     return
   }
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
   if(!map.hidden)paintMap(true);
   if(!document.hidden)refresh()
 }).observe(screen);
 document.addEventListener('visibilitychange',()=>{if(!opened)return;if(document.hidden)stop();else refresh()});
 function toSeat(id){
   if(opened&&room.floor===1&&(id===2||id===4))visit(room.stations[id-room.first])
 }
 return {show,hide,toSeat,resume:()=>{if(opened)labels();if(changed||needsStill)refresh()},active:()=>opened,browsing:()=>opened&&(!!path.chat||!map.hidden),act,stop,paint,select,report,mode:()=>mode}
}
