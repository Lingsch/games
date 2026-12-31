import {clamp} from './core.js';

export function controls(screen,menu){
  const held=new Set(),edges=new Set(),stick=document.querySelector('#stick'),nub=stick.firstElementChild;
  let left=null,right=null,x=0,z=0,lx=0,ly=0,rx=0,ry=0,dx=0,dy=0;
  let prev=[],padIndex=-1,manualTime=0,assist=0;
  const radius=38;
  function release(id){
    if(id===left){
      left=null;x=z=assist=0;
      nub.style.transform='none';
      stick.classList.remove('down');
    }
    if(id===right)right=null;
  }
  function clear(keepMovement=false){
    if(!keepMovement)held.clear();
    edges.clear();dx=dy=0;
    // Keep a held left thumb moving through an upgrade, just like a held key.
    // The global up/cancel handlers also run while a menu covers the canvas.
    if(!keepMovement){release(left);manualTime=0}
    release(right);
  }
  const code={Space:'jump',ShiftLeft:'slide',ShiftRight:'slide',KeyC:'slide',Escape:'pause',KeyP:'pause',KeyR:'retry',Digit1:'one',Digit2:'two',Digit3:'three'};
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Enter'&&!e.target.closest?.('button')){menu('jump');return}
    if(code[e.code]&&!menu(code[e.code]))edges.add(code[e.code]);
    held.add(e.code);
  });
  addEventListener('keyup',e=>held.delete(e.code));
  function stop(){clear();menu('blur')}
  addEventListener('blur',stop);
  addEventListener('pagehide',stop);
  addEventListener('orientationchange',()=>clear());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  for(const el of document.querySelectorAll('[data-move]')){
    el.onpointerdown=e=>{e.preventDefault();edges.add(el.dataset.move)};
    el.oncontextmenu=e=>e.preventDefault();
  }
  function capture(e){
    try{screen.setPointerCapture(e.pointerId)}catch{/* Global input listeners back up implicit touch capture. */}
  }
  function moveStick(px,py){
    const a=px-lx,b=py-ly,d=Math.hypot(a,b);
    const force=clamp((d-4)/(radius-4),0,1)/Math.max(.001,d);
    x=a*force;z=b*force;
    nub.style.transform='translate('+x*32+'px,'+z*32+'px)';
  }
  screen.onpointerdown=e=>{
    if(e.pointerType!=='mouse')document.body.classList.add('touch');
    if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.48){
      if(left!==null)return;
      left=e.pointerId;assist=0;
      const b=stick.getBoundingClientRect();
      const cx=b.left+b.width/2,cy=b.top+b.height/2;
      const onStick=Math.hypot(e.clientX-cx,e.clientY-cy)<=b.width*.5;
      lx=onStick?cx:e.clientX;ly=onStick?cy:e.clientY;
      stick.style.left=lx+'px';stick.style.top=ly+'px';stick.classList.add('down');
      moveStick(e.clientX,e.clientY);
    }else{
      if(right!==null)return;
      right=e.pointerId;rx=e.clientX;ry=e.clientY;
    }
    capture(e);
  };
  addEventListener('pointermove',e=>{
    if(e.pointerId===left)moveStick(e.clientX,e.clientY);
    else if(e.pointerId===right){
      const speed=e.pointerType==='mouse'?.005:clamp(2.45/Math.min(innerWidth,innerHeight),.004,.008);
      dx+=(e.clientX-rx)*speed;dy+=(e.clientY-ry)*speed*.72;
      rx=e.clientX;ry=e.clientY;
    }
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    addEventListener(name,e=>release(e.pointerId),true);
  }
  screen.oncontextmenu=e=>e.preventDefault();
  const key=k=>held.has(k)?1:0,axis=a=>Math.abs(a||0)<.18?0:a;
  const mapping=[[0,'jump'],[1,'slide'],[9,'pause'],[12,'up'],[13,'down'],[14,'prev'],[15,'next']];
  let gamepadAccess=true;
  function poll(){
    let pad;
    if(gamepadAccess){
      try{pad=navigator.getGamepads?.()?.find(p=>p&&p.connected!==false)}
      catch{gamepadAccess=false}
    }
    if((pad?.index??-1)!==padIndex){prev=[];padIndex=pad?.index??-1}
    if(pad){
      for(const [id,k] of mapping){
        const on=!!pad.buttons[id]?.pressed;
        if(on&&!prev[id]&&!menu(k))edges.add(k);
        prev[id]=on;
      }
    }
    return pad;
  }
  function sample(camera,dt){
    const pad=poll();
    const turn=dx+(key('ArrowRight')-key('ArrowLeft')+axis(pad?.axes[2]))*dt*2.5;
    const tilt=dy+(key('ArrowDown')-key('ArrowUp')+axis(pad?.axes[3]))*dt*1.65;
    const h=key('KeyD')-key('KeyA')+axis(pad?.axes[0]),v=key('KeyS')-key('KeyW')+axis(pad?.axes[1]);
    camera.yaw+=turn;camera.pitch=clamp(camera.pitch+tilt,.06,.95);dx=dy=0;
    // Follow forward turns, never force a turn on a strafe or when backing up.
    // Subtract the accumulated assist from the input frame so holding the stick
    // at an angle still runs in a straight line instead of drawing a spiral.
    if(right!==null||turn||tilt){manualTime=1.1;assist=0}
    manualTime=Math.max(0,manualTime-dt);
    if(!camera.follow||left===null||h||v||Math.hypot(x,z)<.08)assist=0;
    else if(manualTime===0){
      const target=clamp(Math.atan2(x,-z),-.67,.67)*clamp((-z-.24)*3.8,0,1);
      const delta=clamp((target-assist)*(1-Math.exp(-3*dt)),-dt*.94,dt*.94);
      camera.yaw+=delta;assist+=delta;
      camera.pitch+=(.36-camera.pitch)*(1-Math.exp(-1.4*dt));
    }
    const u=x+h,w=z+v,s=Math.sin(camera.yaw-assist),c=Math.cos(camera.yaw-assist),mag=Math.max(1,Math.hypot(u,w));
    const state={x:(u*c-w*s)/mag,z:(u*s+w*c)/mag,jump:edges.has('jump'),slide:edges.has('slide')};
    edges.clear();return state;
  }
  return {sample,clear,poll};
}
