import {clamp,previous,rng,Grid,STEP} from '../engine/core.js';
import {newBody,ground,move} from '../engine/motion.js';
export const upgrades={
  reach:['Long reach','Widen your automatic swing by 25%.'],
  fast:['Quick hands','Swing 22% faster.'],
  launch:['Heavy hitter','Launch enemies 30% faster and hit harder.'],
  slam:['Aftershock','Gain 1.5 m of slam range and 10 impact damage.'],
  heal:['Second wind','Gain 20 max health and heal 40.'],
  magnet:['Stamp collector','Pull in gold stamps from 3 m farther away.'],
  echo:['Double trouble','Every third swing hits twice.'],
  trail:['Hot heels','Slides leave bursting sparks behind you.'],
  tacks:['Thumbtacks','Fire piercing tacks at the closest threat. Ranks add damage and shots.'],
  wreath:['Silver Wreath','Orbiting blades cut down nearby enemies. Ranks add power and blades.'],
  bank:['Bank Shot','Launched enemies bounce off walls once, hitting a second row.'],
  room:['Standing Room','One extra collision per chain. The fourth transfer explodes.'],
  chamber:['Echo Chamber','Each slam repeats at half power after a short delay.'],
  confetti:['Confetti','Every fifth collision knockout bursts into paper stars.'],
  springs:['Spare Springs','Jump again in midair.'],
  steady:['Steady hands','Gain 5% more swing damage.'],
  vigor:['Vigor','Gain 5 more damage per slam.'],
  boots:['Big Boots','Widen each landing by 1.5 m.'],
  heels:['Hot Heels','Leave sparks as you slide.']
};
const basic=['reach','fast','launch','slam','heal','magnet','echo','trail'];
const passives=['bank','room','chamber','confetti'];
const weapons=['tacks','wreath'];
const limits={reach:4,fast:5,launch:5,slam:4,magnet:3,echo:1,trail:1,tacks:5,wreath:5};
function notify(r,text,time=3){r.notice=text;r.noticeEnd=r.time+time}
function damageHero(r,amount){
  if(r.immune>0||r.hp<=0)return;
  r.hp=Math.max(0,r.hp-amount);r.immune=.96;r.events.push('hit');
}
export function start(kind='mags',seed=41,mode='quick'){
  const player=newBody(),full=mode==='brawl';
  const r={kind,seed,random:rng(seed),loot:rng(seed^0x527d),grid:new Grid(),phase:'live',player,foes:[],flowers:[],drops:[],fx:[],events:[],
    mode,duration:full?360:90,boss:null,pickType:'upgrade',passiveIndex:0,found:[],keepsakes:[],tacks:[],wreaths:[],hazards:[],
    tackAt:0,passiveLoot:rng(seed^0x322a),nextStapler:18,nextKite:43,nextThreat:0,notice:'',noticeEnd:0,echoes:[],stars:[],pinKills:0,
    tick:0,time:0,id:0,due:.85,nextStamp:10,warning:null,elite:22,hp:100,max:100,immune:0,kills:0,slams:0,pins:0,
    chain:0,chainTime:0,best:0,swing:0,attack:.48,strike:0,xp:0,level:1,need:7,offers:[],perks:{},lastTrail:0};
  if(full){
    const paths=[[-12,-5],[12,5],[-21,17],[20,-18]],offset=seed&3;
    r.keepsakes=['springs','boots','heels','reach'].map((key,i)=>{
      const [x,z]=paths[(i+offset)%paths.length];return {x,z,y:ground(x,z),key};
    });
  }
  for(let i=0;i<20;i++){
    const a=i*2.4,dist=3+i*.69;
    spawn(r,Math.sin(a)*dist,10+Math.cos(a)*dist*.84,false);
  }
  return r;
}
export function spawn(r,x,z,elite=false,type='envelope'){
  x=clamp(x,-23,23);z=clamp(z,-23,23);
  const full=r.mode==='brawl',base=full?14+Math.floor(r.time/45)*4:14+Math.floor(r.time/20)*3;
  const hp=type==='boss'?3850:type==='stapler'?base*3.8:type==='kite'?base*1.85:elite?86+r.time*(full?.54:.95):base;
  const e=previous({x,z,y:ground(x,z),yaw:Math.atan2(r.player.x-x,r.player.z-z),id:++r.id,type,maxHp:hp,action:'move',progress:0,ready:r.time+1.4,
    speed:elite?4.6:1.6+r.random()*1.15+r.time*(full?.0068:.018),elite,hp,vx:0,vz:0,vy:0,flash:0,flight:0,depth:0,contact:0});
  if(type==='kite'){e.y+=3.9;e.speed=5}
  if(type==='stapler')e.speed=4.2;
  if(type==='boss'){r.boss=e;e.speed=4.8;e.ready=r.time+1.7}
  r.foes.push(e);return e;
}
function wave(r){
  const p=r.player;
  const full=r.mode==='brawl';
  if(full&&r.time>=300&&!r.boss){
    spawn(r,p.x>0?-6:6,p.z>0?-7:7,false,'boss');
    r.nextStamp=Infinity;r.warning=null;
    notify(r,'Defeat the Rubber Stamp!',4);r.events.push('warning');
  }
  if(full&&r.time<300){
    for(const type of ['stapler','kite']){
      const key=type==='stapler'?'nextStapler':'nextKite';
      if(r.time<r[key])continue;
      r[key]=r.time+Math.max(5.6,(type==='kite'?14:12)-r.time*.027);
      if(r.foes.reduce((n,e)=>n+(e.type===type),0)>=(type==='kite'?5:6))continue;
      const a=r.random()*6.28;
      const x=p.x>0?Math.min(-1,p.x-14):Math.max(1,p.x+14);
      const z=p.z>0?Math.min(-1,p.z-14):Math.max(1,p.z+14);
      spawn(r,x+Math.sin(a)*4,z+Math.cos(a)*4,false,type);
    }
  }
  if(r.time<r.due||r.foes.length>=(full?(r.boss?90:146):220))return;
  r.due=r.time+(full?(r.boss?.68:Math.max(.38,.88-r.time*.002)):Math.max(.26,.85-r.time*.007));
  const a=r.random()*6.283,makeElite=r.time>=r.elite;
  if(makeElite)r.elite+=22;
  const count=full?(r.boss?3:3+Math.floor(r.time/85)):3+Math.floor(r.time/27);
  for(let i=0;i<count;i++){
    let x=0,z=0;
    for(let n=0;n<8;n++){
      const dir=a+i*.23+n*2.3;
      x=clamp(p.x+Math.sin(dir)*(16+r.random()*6),-23,23);
      z=clamp(p.z+Math.cos(dir)*(16+r.random()*6),-23,23);
      if(Math.hypot(x-p.x,z-p.z)>10)break;
    }
    spawn(r,x,z,makeElite&&i===0);
  }
}
function burst(r,x,y,z,radius,kind){
  r.fx.push({x,y,z,radius,kind,age:0});
  if(r.fx.length>56)r.fx.shift();
}
function hit(r,e,damage,ux,uz,v,depth=0){
  if(e.hp<=0)return;
  if(e.type==='boss'){
    const stagger=depth>0&&depth<=4;
    if(stagger&&e.action==='recover')e.until=Math.min(e.until+.06,r.time+1.9);
    const exposed=e.action==='recover'&&!e.second;
    e.hp=Math.max(0,e.hp-Math.round(damage*(stagger?1.7:exposed?1.2:v===0?.57:1)));e.flash=1;
    if(e.hp===0){r.kills++;burst(r,e.x,e.y+1,e.z,5,'slam')}
    return;
  }
  e.hp-=damage;e.flash=1;
  if(e.type!=='envelope'){
    if(e.hp<=0||v>0&&['windup','charge','dive'].includes(e.action)){
      if(v>=18||e.hp<=0)recover(r,e,1);
      else v=0;
    }
    v*=e.type==='stapler'?.42:.62;
  }
  v*=e.elite?.23:1;
  if(v>0){e.vx=ux*v;e.vz=uz*v;e.vy=Math.max(e.vy,v*.24);e.flight=.37;e.depth=depth;e.banked=false}
  if(e.hp<=0){
    r.kills++;r.chain=r.chainTime>0?r.chain+1:1;r.chainTime=1.12;r.best=Math.max(r.best,r.chain);
    const f={x:e.x,y:ground(e.x,e.z),z:e.z};
    r.drops.push({...f,value:e.elite?5:1});
    if(r.kind==='mags'&&depth!==9){r.flowers.push({...f,armed:r.time+.32,expires:r.time+8});if(r.flowers.length>72)r.flowers.shift()}
    if(e.elite&&r.hp>0)r.hp=Math.min(r.max,r.hp+15);
    if(depth>0&&depth<=4&&r.perks.confetti&&++r.pinKills%5===0)r.stars.push(f);
    burst(r,e.x,e.y+.5,e.z,1.28,'paper');
  }
}
function radial(r,center,radius,damage,speed,kind,depth=0){
  burst(r,center.x,center.y+.13,center.z,radius,kind);
  r.grid.visit(center.x,center.z,radius+(r.boss?2:.6),e=>{
    const dx=e.x-center.x,dz=e.z-center.z,d=Math.hypot(dx,dz)||.001;
    if(d<=radius+(e.type==='boss'?1.95:e.elite?.55:0)&&Math.abs(e.y-center.y)<(e.type==='boss'?4.4:2.1))hit(r,e,damage,dx/d,dz/d,speed,depth);
  });
}
function attacks(r,energy,dt){
  const p=r.player,k=r.perks,heavy=r.kind==='bruno',power=1+(k.launch||0)*.3;
  const reach=(heavy?3.45:3.05)*(1+(k.reach||0)*.25);
  r.strike=Math.max(0,r.strike-dt/.28);r.attack-=dt;
  if(energy>0){
    r.slams++;r.events.push('slam');r.immune=Math.max(r.immune,.53);
    const radius=(heavy?5.4:4)+energy*.48+1.5*((k.slam||0)+(k.boots||0));
    const damage=21+energy*4+10*(k.slam||0)+5*(k.vigor||0);
    radial(r,p,radius,damage,22*power,'slam');
    if(k.chamber)r.echoes.push({x:p.x,y:p.y,z:p.z,radius,damage:damage*.5,at:r.time+.38});
  }
  if(p.slide>0){
    r.immune=Math.max(r.immune,.16);
    if((k.trail||k.heels)&&r.time>r.lastTrail){r.lastTrail=r.time+.13;radial(r,p,2.6,8,0,'petal')}
    r.grid.visit(p.x,p.z,2.4,e=>{
      if(e.hp<=0||e.contact>0||Math.abs(e.y-p.y)>1.6||Math.hypot(p.x-e.x,p.z-e.z)>1.68)return;
      e.contact=.46;hit(r,e,13*power,Math.sin(p.yaw),Math.cos(p.yaw),(18+Math.hypot(p.vx,p.vz)*.6)*power);
      burst(r,e.x,e.y+.5,e.z,1.5,'paper');
    });
  }
  if(r.attack<=0&&r.foes.some(e=>e.hp>0&&Math.abs(e.y-p.y)<(e.type==='boss'?4.4:2)&&Math.hypot(e.x-p.x,e.z-p.z)<=reach+(e.type==='boss'?1.95:0))){
    const twice=k.echo&&++r.swing%3===0;
    r.attack=(heavy?.76:.66)/Math.pow(1.22,k.fast||0);r.strike=1;r.events.push('swing');
    radial(r,p,reach,(heavy?19:15)*power*(twice?2:1)*(1+.05*(k.steady||0)),(heavy?21:16)*power,twice?'slam':'swing');
  }
  for(let i=r.flowers.length-1;i>=0;i--){
    const f=r.flowers[i];
    if(f.expires<r.time){r.flowers.splice(i,1);continue}
    if(f.armed<=r.time&&(energy||p.slide>0)&&Math.hypot(p.x-f.x,p.z-f.z)<(energy?5:2.3)&&Math.abs(f.y-p.y)<1.6){
      r.flowers.splice(i,1);radial(r,f,4.1,24,15,'petal',9);
    }
  }
}
// Each telegraph is locked to the ground as the attack begins, even if the player turns.
function aim(r,e,seconds){
  const p=r.player,dx=p.x-e.x,dz=p.z-e.z;
  e.yaw=Math.atan2(dx,dz);
  const cx=Math.sin(e.yaw),cz=Math.cos(e.yaw);
  e.fromX=e.x;e.fromY=e.y;e.fromZ=e.z;
  const length=clamp(Math.hypot(dx,dz)+3,7,17);
  e.targetX=e.type==='stapler'?clamp(e.x+cx*length,-23.6,23.6):p.x;
  e.targetZ=e.type==='stapler'?clamp(e.z+cz*length,-23.6,23.6):p.z;
  const w=e.type==='boss'?7:e.type==='kite'?4.8:2.15;
  const x=e.type==='stapler'?(e.x+e.targetX)/2:p.x,z=e.type==='stapler'?(e.z+e.targetZ)/2:p.z;
  e.hazard={type:e.type,x,y:ground(x,z),z,yaw:e.yaw,width:w,length:e.type==='stapler'?Math.hypot(e.targetX-e.x,e.targetZ-e.z):e.type==='boss'?10:w,progress:0};
  e.action='windup';e.until=r.time+seconds;e.span=seconds;e.progress=0;
  r.events.push('warning');r.nextThreat=r.time+1;
}
function recover(r,e,delay){
  e.action='recover';e.hazard=null;e.progress=0;e.until=r.time+delay;e.span=delay;e.ready=e.until+2.3;
}
function special(r,e,dt){
  const p=r.player,dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz)||.001;
  const boss=e.type==='boss',kite=e.type==='kite';
  if(e.hp<=0)return;
  if(e.action==='move'){
    e.yaw=Math.atan2(dx,dz);
    const canAim=e.ready<=r.time&&(boss||r.nextThreat<=r.time);
    if(canAim&&(boss||dist<(kite?14:12))){
      aim(r,e,boss?1.6:kite?1.12:1.25);
      if(boss)e.second=e.hp<=e.maxHp*.5;
    }else{
      const v=(dist>(boss?3:1.7)?e.speed:0)*dt;
      e.x+=v*dx/dist;e.z+=v*dz/dist;
      const targetHeight=ground(e.x,e.z)+(kite?3.9+.25*Math.sin(3*r.time+e.id):0);
      e.y+=clamp(targetHeight-e.y,-12*dt,12*dt);
    }
  }else if(e.action==='windup'){
    e.progress=e.hazard.progress=clamp(1-(e.until-r.time)/e.span,0,1);
    if(r.time>=e.until){
      const h=e.hazard;
      if(boss){
        const ax=p.x-h.x,az=p.z-h.z,c=Math.cos(h.yaw),s=Math.sin(h.yaw);
        if(Math.abs(ax*c-az*s)<=h.width/2&&Math.abs(ax*s+az*c)<=h.length/2&&p.y-ground(p.x,p.z)<1.25)damageHero(r,24);
        e.lastImpact={x:h.x,y:h.y,z:h.z,yaw:h.yaw,time:r.time};
        burst(r,h.x,h.y+.13,h.z,3.5,'ink');r.events.push('slam');
        recover(r,e,e.second?.2:1.6);
      }else{
        e.action=kite?'dive':'charge';e.progress=0;e.span=kite?.32:.52;e.until=r.time+e.span;
        if(!kite)e.hazard=null;
      }
    }
  }else if(e.action==='dive'||e.action==='charge'){
    const u=e.progress=clamp(1-(e.until-r.time)/e.span,0,1);
    e.x=e.fromX+(e.targetX-e.fromX)*u;e.z=e.fromZ+(e.targetZ-e.fromZ)*u;
    e.y=kite?e.fromY+(ground(e.targetX,e.targetZ)-e.fromY)*u:ground(e.x,e.z);
    if(!kite&&Math.hypot(e.x-p.x,e.z-p.z)<1.1&&Math.abs(e.y-p.y)<1.4)damageHero(r,14);
    if(u>=1){
      if(kite){
        if(Math.hypot(e.x-p.x,e.z-p.z)<=2.4&&Math.abs(e.y-p.y)<1.25)damageHero(r,12);
        burst(r,e.x,e.y+.13,e.z,2.4,'ink');
      }
      recover(r,e,kite?1.7:2);
    }
  }else{
    e.progress=clamp(1-(e.until-r.time)/(e.span||1),0,1);
    if(r.time>=e.until){
      if(boss&&e.second){e.second=false;aim(r,e,1.6)}
      else {e.action='move';e.progress=0}
    }
  }
  if(e.hazard)r.hazards.push(e.hazard);
}
// Weapon paths and damage are stepped in world space, independent of visual frame rate.
function weaponry(r,dt){
  const p=r.player,{tacks=0,wreath=0}=r.perks;
  if(r.echoes.length&&r.echoes[0].at<=r.time){
    const e=r.echoes.shift();radial(r,e,e.radius,e.damage,12,'slam');
  }
  while(r.stars.length)radial(r,r.stars.pop(),4.3,32,16,'paper',9);
  if(tacks&&r.tackAt<=r.time){
    let target=null,best=24;
    for(const o of r.foes){
      if(o.hp<=0)continue;
      const d=Math.hypot(o.x-p.x,o.z-p.z);
      if(d<=24&&(o.type==='boss'||d<best)){target=o;best=d;if(o.type==='boss')break}
    }
    if(target){
      const n=1+Math.floor((tacks-1)/2);
      const a=Math.atan2(target.x-p.x,target.z-p.z);
      for(let j=0;j<n;j++){
        const yaw=a+(j-(n-1)*.5)*.09;
        const vy=clamp((target.y+(target.type==='boss'?1.8:.84)-(p.y+.96))*31/Math.max(.1,best),-19,19);
        r.tacks.push({x:p.x,z:p.z,y:p.y+.96,yaw,vy,vx:31*Math.sin(yaw),vz:31*Math.cos(yaw),left:2+(tacks>=4),until:r.time+.8,seen:new Set()});
      }
      r.tackAt=r.time+.54-.036*tacks;
    }
  }
  for(let j=r.tacks.length-1;j>=0;j--){
    const b=r.tacks[j];
    b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
    r.grid.visit(b.x,b.z,r.boss?2.3:1,o=>{
      if(o.hp<=0||!b.left||b.seen.has(o.id))return;
      const boss=o.type==='boss';
      if(b.y<o.y-.15||b.y>o.y+(boss?4.4:o.elite?2.55:1.75)||Math.hypot(b.x-o.x,b.z-o.z)>(boss?2:.81))return;
      hit(r,o,10+4*tacks,b.vx/31,b.vz/31,0);
      b.seen.add(o.id);b.left--;burst(r,b.x,b.y,b.z,.45,'pin');
    });
    if(!b.left||r.time>b.until||Math.abs(b.x)>24||Math.abs(b.z)>24||b.y<ground(b.x,b.z)-.05)r.tacks.splice(j,1);
  }
  if(wreath){
    const n=1+Math.floor((wreath-1)/2);
    for(let j=0;j<n;j++){
      const angle=r.time*(3.7+.45*wreath)+j*2*Math.PI/n,blade=r.wreaths[j]??={};
      blade.x=p.x+Math.sin(angle)*2.8;blade.z=p.z+Math.cos(angle)*2.8;blade.y=p.y+.88;
      r.grid.visit(blade.x,blade.z,r.boss?3:1.7,o=>{
        if(o.hp<=0||o.wreathUntil>r.time||blade.y<o.y-.1||blade.y>o.y+(o.type==='boss'?4:2.25))return;
        const dx=o.x-blade.x,dz=o.z-blade.z;
        if(Math.hypot(dx,dz)>(o.type==='boss'?2.62:1.32))return;
        hit(r,o,12+4*wreath,0,0,0);o.wreathUntil=r.time+.32;
      });
    }
  }
}
// A flying enemy remains a physical object briefly, even when the launch was lethal.
function crowd(r,dt){
  const p=r.player;
  for(const e of r.foes){
    previous(e);e.flash=Math.max(0,e.flash-dt*5);e.contact=Math.max(0,e.contact-dt);
    let a=0,b=0;
    if(e.type!=='envelope'&&e.flight<=0){special(r,e,dt);continue}
    if(e.flight>0){
      e.flight-=dt;e.vx*=.978;e.vz*=.978;
      a=e.vx;b=e.vz;
      if(e.depth<(r.perks.room?4:3)&&Math.hypot(a,b)>6)r.grid.visit(e.x,e.z,r.boss?2.5:1.6,o=>{
        if(o===e||o.hp<=0||o.flight>0||Math.abs(o.y-e.y)>1.45||e.flight<=0)return;
        const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);
        if(d>(o.type==='boss'?2.2:1.08)||dx*a+dz*b<0)return;
        const speed=Math.hypot(a,b);
        hit(r,o,Math.round(10+speed*.53),a/speed,b/speed,speed*.84,e.depth+1);
        if(e.depth===3&&r.perks.room)radial(r,o,3.4,26,11,'petal',9);
        r.pins++;burst(r,o.x,o.y+.6,o.z,1.35,'pin');e.flight=0;
      });
    }else if(e.hp>0){
      const dx=p.x-e.x,dz=p.z-e.z,d=Math.max(.01,Math.hypot(dx,dz));
      e.yaw=Math.atan2(dx,dz);
      if(d>.65){a=dx/d*e.speed;b=dz/d*e.speed}
      r.grid.visit(e.x,e.z,1.25,o=>{
        if(o===e||o.hp<=0||Math.abs(o.y-e.y)>1)return;
        const x=e.x-o.x,z=e.z-o.z,sq=x*x+z*z;
        if(sq>=1.15||sq<.00001)return;
        const push=4*(1.08/Math.sqrt(sq)-1);a+=x*push;b+=z*push;
      });
      if(r.immune<=0&&d<(e.elite?1.43:.97)&&Math.abs(p.y-e.y)<1.4&&!(p.slide>0&&!e.elite)){
        r.hp=Math.max(0,r.hp-(e.elite?14:8));r.immune=.96;r.events.push('hit');
      }
    }
    const x=clamp(e.x+a*dt,-23.9,23.9),z=clamp(e.z+b*dt,-23.9,23.9),g=ground(x,z);
    if(r.perks.bank&&e.flight>0&&!e.banked&&(g>e.y+.14||Math.abs(x)>=23.9||Math.abs(z)>=23.9)){
      if(ground(x,e.z)>e.y+.14||Math.abs(x)>=23.9)e.vx=-e.vx;
      else e.vz=-e.vz;
      e.banked=true;e.flight=.35;burst(r,e.x,e.y+.15,e.z,.9,'pin');
    }else if(g<=e.y+.14){e.x=x;e.z=z}
    else if(e.vy<=0&&e.y<=ground(e.x,e.z)+.02)e.vy=14.8;
    e.vy-=26*dt;e.y+=e.vy*dt;
    if(e.y<=ground(e.x,e.z)){e.y=ground(e.x,e.z);e.vy=0}
  }
  r.foes=r.foes.filter(e=>e.hp>0||e.flight>0);
}
function pickups(r,dt){
  const p=r.player;
  for(let i=r.drops.length-1;i>=0;i--){
    const o=r.drops[i],x=p.x-o.x,z=p.z-o.z,d=Math.hypot(x,z);
    if(d<5.8+3*(r.perks.magnet||0))o.pull=true;
    if(o.pull){
      if(d<.8){r.xp+=o.value;r.drops.splice(i,1);continue}
      o.x+=x/d*dt*21;o.z+=z/d*dt*21;o.y+=(p.y-o.y)*.23;
    }
  }
  if(r.drops.length>260){
    const excess=r.drops.splice(0,r.drops.length-260);
    for(const old of excess)r.drops[0].value+=old.value;
  }
  if(r.mode==='brawl'){
    for(let i=r.keepsakes.length-1;i>=0;i--){
      const o=r.keepsakes[i];
      if(Math.abs(o.y-p.y)>1.95||Math.hypot(o.x-p.x,o.z-p.z)>1.66)continue;
      r.keepsakes.splice(i,1);r.found.push(o.key);
      r.perks[o.key]=(r.perks[o.key]||0)+1;
      if(o.key==='springs'){p.springs=true;p.extra=1}
      notify(r,upgrades[o.key][0]+' acquired');r.events.push('level');
      burst(r,o.x,o.y+.3,o.z,2.2,'pin');
    }
    if(r.passiveIndex<2&&r.time>=[60,180][r.passiveIndex]){
      const pool=passives.filter(k=>!r.perks[k]);
      r.offers=[];
      while(r.offers.length<2)r.offers.push(pool.splice(Math.floor(r.passiveLoot()*pool.length),1)[0]);
      r.passiveIndex++;r.pickType='passive';r.phase='pick';r.events.push('level');return;
    }
  }
  if(r.xp>=r.need){
    r.xp-=r.need;r.level++;r.need+=r.level+3;
    const full=r.mode==='brawl';
    const pool=full?[...basic,...weapons].filter(k=>k!=='trail'&&(r.perks[k]||0)<(limits[k]||Infinity)):basic.filter(k=>!(r.perks[k]&&['echo','trail'].includes(k)));
    if(full){
      r.hp=Math.min(r.max,r.hp+5);
      if(pool.length<3)pool.push('steady','vigor');
    }
    r.offers=[];r.pickType='upgrade';
    if(full){
      const ready=weapons.filter(k=>pool.includes(k));
      if(ready.length&&(r.level<=3||r.level%2===0)){
        const missing=ready.filter(k=>!r.perks[k]);
        const group=missing.length?missing:ready;
        const k=group[Math.floor(r.loot()*group.length)];
        pool.splice(pool.indexOf(k),1);r.offers.push(k);
      }
    }
    while(r.offers.length<3)r.offers.push(pool.splice(Math.floor(r.loot()*pool.length),1)[0]);
    r.phase='pick';r.events.push('level');
  }
}
export function choose(r,i){
  if(r.phase!=='pick'||!r.offers[i])return;
  const k=r.offers[i];r.perks[k]=(r.perks[k]||0)+1;
  if(k==='heal'){r.max+=20;r.hp=Math.min(r.max,r.hp+40)}
  r.offers=[];r.phase='live';r.immune=Math.max(r.immune,.38);
}
export function step(r,input={}){
  r.events.length=0;
  if(r.phase!=='live')return;
  const dt=STEP;r.time=++r.tick*dt;r.immune=Math.max(0,r.immune-dt);r.chainTime-=dt;
  r.fx=r.fx.filter(f=>(f.age+=dt)<.35);
  const energy=move(r.player,input,dt);
  // Telegraph a fixed location. A moving hero can leave, jump or slide through it.
  if(r.time>=r.nextStamp){
    r.warning={x:r.player.x,y:ground(r.player.x,r.player.z),z:r.player.z,at:r.time+1.38};
    r.nextStamp+=r.mode==='quick'?Math.max(3.1,5.2-r.time*.024):Math.max(4,6-r.time*.01);
    r.events.push('warning');
  }
  if(r.warning&&r.time>=r.warning.at){
    const w=r.warning, p=r.player;
    if(Math.hypot(p.x-w.x,p.z-w.z)<=2.85&&Math.abs(p.y-w.y)<1.25&&r.immune<=0){
      r.hp=Math.max(0,r.hp-18);r.immune=.96;r.events.push('hit');
    }
    burst(r,w.x,w.y+.14,w.z,2.85,'ink');r.warning=null;
  }
  if(r.time>=r.noticeEnd)r.notice='';
  r.hazards.length=0;
  wave(r);r.grid.build(r.foes);attacks(r,energy,dt);
  if(r.mode==='brawl')weaponry(r,dt);
  crowd(r,dt);
  if(r.hp<=0)r.phase='lost';
  else if(r.boss&&r.boss.hp<=0)r.phase='won';
  else if(r.tick>=r.duration*60)r.phase=r.mode==='quick'?'won':'lost';
  else pickups(r,dt);
}
