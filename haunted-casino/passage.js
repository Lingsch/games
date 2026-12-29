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
export function passage({stage,panel,save,muted,stepSound,enter,fast}){
 const get=id=>document.getElementById(id), screen=get('walkway'),canvas=get('aisle'),go=get('go'),talk=get('line'),back=get('stepback');
 let scene=null,request=0,hold=0,auto=false,then=0,lastPaint=0,path,info,down,opened=false,distance=0,load=null;
 const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 function paint(){
   if(!opened||document.hidden||!scene)return;
   scene.draw({floor:info.floor,from:path.id-1,to:path.id,kind:info.kind,
    progress:path.at,turn:path.turn||0,t:performance.now()/1000,arrived:path.at>=1})
 }
 function labels(){
   const arrived=path.at>=1;
   screen.classList.toggle('talking',!!path.chat);
   set(get('destination'),info.label);
   set(get('traveller'),path.chat?info.name:arrived?'At the machine':info.floorStart?'From the lift':'Along the aisle');
   set(talk,path.chat?'“'+info.speech+'”':auto?'Tap to stop':arrived?'Someone is waiting.':'Tap to walk or drag to move.');
   set(go,path.chat?'Take a seat':arrived?'Talk':auto?'Stop':'Walk');
   back.disabled=path.at<=0;
   set(back,path.chat?'Leave':'Back');
   get('distance').style.transform='scaleX('+path.at+')';
 }
 function stop(){
   cancelAnimationFrame(request);request=0;hold=0;auto=false;then=0;
   if(opened){labels();paint();save()}
 }
 function move(inc){
   const prev=path.at;
   path.at=Math.min(1,Math.max(0,prev+inc));
   if(path.at<1)path.chat=false;
   distance+=Math.abs(prev-path.at);
   if(distance>.17&&!muted()&&!fast){stepSound();distance=0}
   get('distance').style.transform='scaleX('+path.at+')'
 }
 function tick(t){
   if(!opened||document.hidden||panel.open||(!hold&&!auto)){stop();return}
   if(!then)then=t;
   if(t-lastPaint>=32){
     move((hold||1)*Math.min(t-then,100)/(fast?430:2050));then=t;lastPaint=t;
     path.turn*=.9;
     if(path.at===1||path.at===0&&hold<0){path.turn=0;stop();return}
     paint()
   }
   request=requestAnimationFrame(tick)
 }
 function begin(dir=0){
   if(!opened||panel.open)return;
   stop();then=performance.now();auto=dir===0;hold=dir;
   labels();request=requestAnimationFrame(tick)
 }
 function act(){
   if(!opened||panel.open)return;
   if(auto||hold){stop();return}
   if(path.at<1){begin();return}
   if(!path.chat){path.chat=true;path.turn=0;labels();paint();save();return}
   path.seated=true;path.chat=false;enter()
 }
 function leave(){
   if(!opened)return;
   stop();
   if(path.chat)path.chat=false;else move(-.25);
   labels();paint();save()
 }
 function show(route,details){
   const was=opened&&path===route;
   if(!was)hide();
   path=route;info=details;
   info.speech=speeches[path.id]||(info.boss?'That lift has one key. It’s under my hand. You can have it if you beat me.':remarks[(path.id+info.cast)%remarks.length]);
   opened=true;stage.classList.add('walking');screen.hidden=false;labels();
   if(!load){
     load=import('./walk.js?v=070').then(m=>{
       scene=m.floorView(canvas);paint()
     }).catch(e=>{
       console.error(e);screen.classList.add('darkroom');
       set(talk,'Follow the sound of the machine.')
     })
   }else paint();
 }
 function hide(){
   if(opened){
     opened=false;stop();screen.hidden=true;stage.classList.remove('walking')
   }
 }
 go.onclick=act;back.onclick=leave;
 canvas.onpointerdown=e=>{
   if(!opened||panel.open||!e.isPrimary)return;
   canvas.setPointerCapture(e.pointerId);
   down={x:e.clientX,y:e.clientY,at:path.at,turn:path.turn||0,drag:false}
 };
 canvas.onpointermove=e=>{
   if(!down||!e.isPrimary)return;
   const x=e.clientX-down.x,y=down.y-e.clientY;
   if(!down.drag&&Math.hypot(x,y)<8)return;
   if(!down.drag){stop();down.drag=true}
   path.turn=Math.max(-1,Math.min(1,down.turn-x/(canvas.clientWidth*.38)));
   move(down.at+y/Math.min(380,canvas.clientHeight*.45)-path.at);labels();
   if(!request)request=requestAnimationFrame(()=>{request=0;paint()})
 };
 canvas.onpointerup=e=>{
   if(!down||!e.isPrimary)return;
   const tap=!down.drag;down=null;
   if(tap)act();else stop()
 };
 canvas.onpointercancel=()=>{down=null;stop()};
 document.addEventListener('keydown',e=>{
   if(!opened||panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
   if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code)){
     e.preventDefault();
     if(!e.repeat)begin(e.code==='KeyW'||e.code==='ArrowUp'?1:-1)
   }else if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)){
     e.preventDefault();path.turn=Math.min(1,Math.max(-1,path.turn+(['KeyA','ArrowLeft'].includes(e.code)?-.15:.15)));paint()
   }else if((e.code==='KeyE'||e.code==='Space'&&document.activeElement===document.body)&&!e.repeat){
     e.preventDefault();act()
   }
 });
 document.addEventListener('keyup',e=>{if(opened&&hold&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))stop()});
 window.addEventListener('blur',()=>{if(opened)stop()});
 new ResizeObserver(paint).observe(canvas);
 document.addEventListener('visibilitychange',()=>{if(!opened)return;if(document.hidden)stop();else paint()});
 return {show,hide,active:()=>opened,act,stop,paint}
}
