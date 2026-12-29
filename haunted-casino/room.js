import {end} from './engine.js?v=070';

const pi=Math.PI;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const kindFor=(id,f)=>id===1?-1:id===666?5:id===end[f]?4:([0,1,0,2,3][id]??((id+f)%4));
const body=.27;
const rooms=new Map();
export function makeRoom(floor){
 if(rooms.has(floor))return rooms.get(floor);
 const first=end[floor-1]+1,last=end[floor],stations=[],posts=[],obstacles=[];
 const room={floor,first,last,left:-7,right:7,near:-6,far:0,stations,posts,obstacles};
 for(let id=first;id<=last;id++){
  // Leave the first machine at the door. Each subsequent pair stands in a separate bay.
  const i=id-Math.max(first,2),row=Math.floor(i/2);
  const side=(row%2?1:-1)*(i%2?-1:1),z=id===1?-5.18:5*row;
  const x=id===1?0:side*(2.85+.16*Math.sin(row*1.73+floor*.41));
  const yaw=id===1?0:pi+.26*side;
  const sn=Math.sin(yaw),cs=Math.cos(yaw);
  const nx=x-side*1.22,nz=z-.22,nyaw=yaw+.16*side;
  const item={id,x,z,yaw,kind:kindFor(id,floor),nx,nz,nyaw};
  stations.push(item);
  obstacles.push({x,z,sn,cs,w:.67,h:.64});
  if(id!==1)obstacles.push({x:nx,z:nz,r:item.kind>=4?.45:.37});
 }
 room.far=stations.at(-1).z+5;
 for(let z=-2.5;z<room.far;z+=5)for(const side of [-1,1]){
  const p={x:side*5.18,z,r:.42};posts.push(p);obstacles.push(p)
 }
 rooms.set(floor,room);return room
}
export function landing(room,id){
 const item=room.stations[id-room.first]||room.stations[0];
 const x=(item.x+item.nx)*.5+(item.x<0?.48:-.48);
 const z=item.z-3.85;
 return {x,z,yaw:Math.atan2((item.x+item.nx)/2-x,(item.nz+item.z)*.5-z),pitch:-.094};
}
export function locate(room,route){
 if(route.floor===room.floor&&[route.x,route.z,route.yaw,route.pitch].every(Number.isFinite)){
   route.pitch=clamp(route.pitch,-.88,.86);route.yaw=wrap(route.yaw);
   resolve(room,route);return
 }
 // Old saves had a progress bar. Place those players by their current machine.
 const t=room.stations[route.id-room.first];
 const start=landing(room,route.id);
 if(t&&(route.seated||route.at>=.98)){
   start.z=t.z-2.08;
   start.yaw=Math.atan2(.5*(t.x+t.nx)-start.x,.5*(t.z+t.nz)-start.z)
 }
 Object.assign(route,start,{floor:room.floor});delete route.at;delete route.turn;
 resolve(room,route)
}
function resolve(room,p){
 p.x=clamp(p.x,room.left+body+.15,room.right-body-.15);
 p.z=clamp(p.z,room.near+body+.15,room.far-body-.15);
 for(let k=0;k<3;k++){
  let adjusted=false;
  for(const o of room.obstacles){
   const x=p.x-o.x,z=p.z-o.z;
   if(Math.abs(x)>1.5||Math.abs(z)>1.5)continue;
   if(o.r){
    const d=Math.hypot(x,z),r=o.r+body;
    if(d<r){p.x=o.x+(d?x/d:1)*r;p.z=o.z+(d?z/d:0)*r;adjusted=true}
   }else{
    const a=o.cs*x-o.sn*z,b=o.sn*x+o.cs*z;
    const dx=a-clamp(a,-o.w,o.w),dz=b-clamp(b,-o.h,o.h),d=Math.hypot(dx,dz);
    if(d>=body)continue;
    let qx=0,qz=0;
    if(d>.00001){qx=dx*(body/d-1);qz=dz*(body/d-1)}
    else if(o.w-Math.abs(a)<o.h-Math.abs(b))qx=(a<0?-1:1)*(o.w+body)-a;
    else qz=(b<0?-1:1)*(o.h+body)-b;
    p.x+=o.cs*qx+o.sn*qz;p.z+=o.cs*qz-o.sn*qx;adjusted=true
   }
  }
  if(!adjusted)break
 }
}
export function move(room,p,right,forward){
 const n=Math.max(1,Math.ceil(Math.hypot(right,forward)/.11)),x=p.x,z=p.z;
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw),dx=(right*c+forward*s)/n,dz=(forward*c-right*s)/n;
 for(let i=0;i<n;i++){p.x+=dx;p.z+=dz;resolve(room,p)}
 return Math.hypot(p.x-x,p.z-z)
}
export function visible(room,p,ax,az){
 const dx=ax-p.x,dz=az-p.z;
 for(const o of room.obstacles){
  if(o.r&&o.r!==.42)continue;
  const x=p.x-o.x,z=p.z-o.z;
  if(o.r){
    const t=clamp(-(dx*x+dz*z)/(dx*dx+dz*dz),0,1);
    if((x+t*dx)**2+(z+t*dz)**2<o.r**2)return false;
  }else{
    if(ax===o.x&&az===o.z)continue;
    const a=o.cs*x-o.sn*z,b=o.sn*x+o.cs*z;
    const u=(o.cs*dx-o.sn*dz)||1e-9,v=(o.sn*dx+o.cs*dz)||1e-9;
    const x1=(-o.w-a)/u,x2=(o.w-a)/u,z1=(-o.h-b)/v,z2=(o.h-b)/v;
    if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<Math.min(1,Math.max(x1,x2),Math.max(z1,z2)))return false
  }
 }
 return true
}
export function nearby(room,p,halfAngle=.72){
 let best=Infinity,item=null;
 for(const s of room.stations){
   if(Math.abs(s.z-p.z)>3.4)continue;
   for(const [x,z] of s.id===1?[[s.x,s.z]]:[[s.nx,s.nz],[s.x,s.z]]){
     const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
     if(d>2.65)continue;
     const off=Math.abs(wrap(Math.atan2(dx,dz)-p.yaw));
     if(off>halfAngle+.12)continue;
     const score=d+off*1.36;
     if(score<best&&visible(room,p,x,z)){item=s;best=score}
   }
 }
 return item
}
