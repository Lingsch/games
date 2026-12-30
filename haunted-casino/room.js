import {end} from './engine.js?v=140';

const pi=Math.PI;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const kindFor=(id,f)=>id===1?-1:id===666?5:id===end[f]?4:([0,1,0,2,3][id]??((id+f)%4));
const body=.27,layout=14;
const rooms=new Map();

// Each arrangement spans two arch bays. Coordinates are the centre of the
// cabinet and its guest, the direction the glass faces and the guest's side.
// Some banks have two fronts. Leave space to walk around both ends.
const lounges=[
 // The bar. A crooked counter with two seats tucked in behind it.
 [[-2.06,.28,143,1],[1.26,1.04,-168,-1],[4.03,4.8,-114,1],[-3.68,4.52,67,1],[-.15,5.48,12,1]],
 // A freestanding island with four faces.
 [[-1.68,1.25,-157,1],[1.68,1.25,157,-1],[1.68,4.02,23,1],[-1.68,4.02,-23,-1]],
 // Horseshoe facing the open carpet.
 [[-3.83,-.03,99,1],[3.84,.27,-107,-1],[-3.6,4.09,128,-1],[-.05,5.37,182,1],[3.68,4.35,-130,1]],
 // Two offset bays. The short end of each bank points into the next one.
 [[-3.72,.28,127,1],[.08,.78,-155,1],[3.8,.27,-101,1],[3.7,5.02,-127,-1],[.05,4.16,35,1],[-3.75,5.2,86,-1]],
 // A central pair flanked by private side booths.
 [[-.36,.76,167,-1],[-3.75,1.6,85,1],[3.49,3.65,-105,1],[.22,4.34,6,-1],[-3.85,5.49,117,-1]],
 // Split banks. Look around the ends to see the rear pair.
 [[-2.36,.41,152,-1],[2.32,.74,-141,1],[-2.64,4.19,46,1],[2.35,4.9,-36,-1]]
];
export function makeRoom(floor){
 if(rooms.has(floor))return rooms.get(floor);
 const first=end[floor-1]+1,last=end[floor],stations=[],posts=[],obstacles=[];
 const spots=[],fixtures=[];
 const room={floor,first,last,left:-7,right:7,near:-6,far:0,stations,posts,obstacles,spots,fixtures};
 function place(cx,cz,degrees,side){
   const id=first+stations.length,yaw=wrap(degrees*pi/180),sn=Math.sin(yaw),cs=Math.cos(yaw);
   const d=side*(id===last?.69:.64);
   const x=cx-cs*d,z=cz+sn*d,nx=cx+cs*d+(side?sn*.3:0),nz=cz-sn*d+(side?cs*.3:0);
   const item={id,x,z,yaw,kind:kindFor(id,floor),nx,nz,nyaw:wrap(yaw-.24*side)};
   stations.push(item);
   obstacles.push({x,z,sn,cs,w:.75,h:.72});
   if(id!==1)obstacles.push({x:nx,z:nz,r:item.kind>=4?.45:.37});
 }
 if(floor===1){
   // The gate is behind the player. The three playable faces curve around
   // the entrance, with the king presiding over the far side of the room.
   place(0,-5.07,0,0);
   place(-1.75,1.87,155,-1);
   place(.10,4.24,181,-1);
   place(1.75,1.87,-155,1);
   place(2.37,8.81,-153,1);
   // Both passages face the entrance. Target the near edge of the bar or
   // the open threshold, not the solid cabinet behind the glass.
   function spot(key,id,side,title){
     spots.push({key,id,title,x:side*4.12,y:1.98,z:4.28,w:1.78,h:2.22,ax:0,az:-1,
       sign:{x:side*2.32,y:3.78,z:2.1,w:2.12,h:.64}});
   }
   spot('mirror',4,1,'Bar mirror');
   spot('hatch',3,-1,'Service hatch');
   function fixture(x,z,width,depth){
     const box={x,z,w:width/2,h:depth/2,cs:1,sn:0};
     fixtures.push(box);obstacles.push(box)
   }
   // A return on the bar leaves a walkable alley along the outer wall.
   fixture(4.12,4.8,2.78,1);
   fixture(5.22,3.7,.58,2.2);
   // An open 1.74 m doorway between the two sides of the service lift.
   for(const side of [-1,1])fixture(-4.12+side*1.18,4.7,.62,.78);
 }else{
   let bay=0,far=-Infinity;
   while(first+stations.length<last){
     const group=lounges[(floor-2+bay*5+Math.floor(bay/6))%lounges.length];
     const mirror=((floor+Math.floor(floor/6)+bay)%2)?-1:1;
     for(const [x,z,a,seat] of group){
       if(first+stations.length===last)break;
       place(x*mirror,z+10*bay,a*mirror,seat*mirror);
       far=Math.max(far,z+10*bay)
     }
     bay++
   }
   // Leave a separate space near the far door for the boss.
   place(floor%2?-.68:.68,far+4.15,180,floor%2?-1:1);
 }
 room.far=Math.ceil((stations.at(-1).z+.38)/5)*5+2.5;
 for(let z=-2.5;z<room.far;z+=5)for(const side of [-1,1]){
   const p={x:side*5.18,z,r:.42};posts.push(p);obstacles.push(p)
 }
 rooms.set(floor,room);return room
}
export function landing(room,id){
 // The starting view frames a group of machines. Selecting an individual
 // cabinet on the map uses approach() instead of changing this composition.
 return {x:0,z:room.floor===1?-3.91:-4.1,yaw:0,pitch:-.072,layout}
}
export function spotApproach(room,spot){
 if(!room.spots.includes(spot))return landing(room);
 return {x:spot.x,z:spot.z-2.08,yaw:0,pitch:.096,layout}
}
export function approach(room,id){
 const s=room.stations[id-room.first];
 if(!s)return landing(room,id);
 const guest=s.kind>=4?.42:.32;
 const x=s.x+(s.nx-s.x)*guest,z=s.z+(s.nz-s.z)*guest;
 // Try the front, then oblique approaches if the space faces another bank.
 for(const reach of [2.47,2.23,1.94,1.67,1.36]){
   for(const skew of [0,.29,-.29,.53,-.53,.76,-.76]){
     const a=s.yaw+skew;
     const p={x:x+Math.sin(a)*reach,z:z+Math.cos(a)*reach,yaw:wrap(a+pi),pitch:.028,layout};
     const projected={...p};resolve(room,projected);
     if(Math.hypot(p.x-projected.x,p.z-projected.z)>.001)continue;
     if(nearby(room,p,.53)===s&&visible(room,p,s.x,s.z)&&visible(room,p,s.nx,s.nz))return p
   }
 }
 return landing(room,id)
}
export function locate(room,route){
 if(route.layout===layout&&route.floor===room.floor&&[route.x,route.z,route.yaw,route.pitch].every(Number.isFinite)){
   route.pitch=clamp(route.pitch,-.88,.86);route.yaw=wrap(route.yaw);
   resolve(room,route);return
 }
 // Old aisle coordinates may put the player inside an island. Keep their
 // conversation or paid seat, otherwise let them see the new entrance.
 const id=Number.isInteger(route.chat)&&route.chat?route.chat:route.id;
 const bySeat=route.chat||route.seated||route.at>=.98||route.floor===room.floor;
 Object.assign(route,bySeat?approach(room,id):landing(room,id),{floor:room.floor});
 delete route.at;delete route.turn;
 resolve(room,route)
}
function resolve(room,p){
 p.x=clamp(p.x,room.left+body+.15,room.right-body-.15);
 p.z=clamp(p.z,room.near+body+.15,room.far-body-.15);
 for(let k=0;k<3;k++){
  let adjusted=false;
  for(const o of room.obstacles){
   const x=p.x-o.x,z=p.z-o.z;
   if(Math.abs(x)>1.7||Math.abs(z)>1.5)continue;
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
     // At the side of an island a closer guest may be just at the edge of
     // vision. Give the machine under the reticle priority.
     const score=d+off*2.5;
     if(score<best&&visible(room,p,x,z)){item=s;best=score}
   }
 }
 return item
}
