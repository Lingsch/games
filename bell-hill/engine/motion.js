import {clamp,previous} from './core.js';
// World heights are shared between movement, camera and crowd queries.
export function ground(x,z){
  return Math.abs(x)>=8 && Math.abs(x)<=16 ? clamp((18-Math.abs(z))*.4,0,3.6):0;
}
export function newBody(){
  return previous({x:0,z:14,y:0,vx:0,vy:0,vz:0,yaw:Math.PI,air:false,slide:0,lock:0,slam:false,grace:.1,buffer:0,peak:0,springs:false,extra:0});
}
export function move(p,input,dt){
  previous(p);
  const ax=input.x||0,az=input.z||0,mag=Math.hypot(ax,az);
  const dirX=mag>.08?ax/mag:Math.sin(p.yaw),dirZ=mag>.08?az/mag:Math.cos(p.yaw);
  p.buffer=input.jump?.13:Math.max(0,p.buffer-dt);
  p.lock=Math.max(0,p.lock-dt);
  p.grace=p.air?Math.max(0,p.grace-dt):.1;
  if(p.buffer>0&&p.grace>0&&!p.slam){
    p.vy=11.6;p.grace=0;p.buffer=0;p.air=true;p.slide=0;p.peak=p.y;
  }
  // A held jump must not consume the second spring. Input edges come from controls().
  else if(input.jump&&p.air&&p.extra>0&&!p.slam){
    p.extra--;p.vy=11.6;p.buffer=0;p.slide=0;
  }
  if(input.slide){
    if(p.air){p.slam=true;p.vy=-22;p.vx*=.55;p.vz*=.55}
    else if(p.lock<=0){
      p.slide=.46;p.lock=.95;p.vx=dirX*15;p.vz=dirZ*15;
      p.yaw=Math.atan2(dirX,dirZ);
    }
  }
  if(p.slide>0){
    p.slide=Math.max(0,p.slide-dt);
    const down=ground(p.x,p.z)>ground(p.x,p.z+p.vz*dt);
    const factor=down?1.01:.991;p.vx*=factor;p.vz*=factor;
  }else if(!p.slam){
    const a=1-Math.exp(-(p.air?3.2:19)*dt);
    p.vx+=(ax*8.5-p.vx)*a;p.vz+=(az*8.5-p.vz)*a;
    if(mag>.08)p.yaw=Math.atan2(ax,az);
  }
  const nx=clamp(p.x+p.vx*dt,-23.85,23.85),nz=clamp(p.z+p.vz*dt,-23.85,23.85);
  if(ground(nx,p.z)<=p.y+.13)p.x=nx;
  if(ground(p.x,nz)<=p.y+.13)p.z=nz;
  const floor=ground(p.x,p.z);
  p.vy-=27*dt;p.y+=p.vy*dt;p.peak=Math.max(p.peak,p.y);
  let energy=0;
  if(p.y<=floor+.001||(!p.air&&p.y-floor<.17)){
    if(p.slam) energy=clamp(p.peak-floor,.75,7);
    p.y=floor;p.vy=0;p.air=false;p.slam=false;p.peak=floor;p.extra=p.springs?1:0;
  }else {p.air=true;p.slide=0}
  return energy;
}
