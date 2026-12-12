import {frontage} from "./townplans.js";
import {paving} from './relief.js';
import {flat,paintGround,hgt} from './world.js';
import {cragHome} from './kits.js';
// Offset from original center, clockwise quarter turns from +Z, name.
// Preserve row order since the lot number is part of the room's save ID.
const wards={
 cragholm:[
 [-41,-6,1,'Basalt Exchange'],[-41,8,1,'West Bellows'],[-24,-33,0,'The Ore Vault'],
 [-11,-35,0,'Copper Choir'],[2,-35,0,'Pitchstone Hall'],[15,-33,0,'Fireglass House'],
 [35,-22,3,'Ember Archive'],[36,-9,3,'East Bellows'],[36,4,3,'The Cooling House'],
 [36,17,3,'The Obsidian Steps'],[-18,38,2,'Crown of Slag'],[-6,38,2,'Furnace Court'],
 [6,38,2,'Crystal Gallery'],[18,38,2,'The Listening Hall']],
 lastember:[
 [-23,-11,1,'The Old Wagon House'],[-23,3,1,'Ashcloth House'],[-11,-23,0,'The Bread Oven'],
 [4,-24,0,'Cistern House'],[22,-12,3,'The Menders’ Shed'],[23,4,3,'Last Light Lodge']],
 ironwater:[
 [-32,-16,1,'Assay House'],[-29,-29,1,'Dry Gulch Telegraph'],[-15,-34,0,'The Brass Scale'],
 [15,-34,0,'Red Ledger House'],[33,-12,3,'Switchback Rooms'],[34,17,3,'Copper Wash'],
 [29,29,3,'Railhead Lodge'],[15,33,2,'The Long Counter'],[6,39,2,'Dust & Ink'],
 [-7,39,2,'The Boot Room'],[-17,32,2,'Red Mesa Press'],[-32,24,1,'The Water Office'],
 [-41,-5,1,'West Spur House'],[43,6,3,'Dry Creek House'],[-42,15,1,'Haulers’ Hall']],
 dustwell:[
 [-19,3,1,'Clay Jug House'],[-16,15,2,'The Mule Barn'],[-4,-17,0,'Shade House'],
 [9,-17,0,'Ochre Lodge'],[20,1,3,'Pumproom'],[3,17,2,'Sunbaked House']],
 itzala:[
 [-23,-11,1,'The Jade Archive'],[-24,-26,1,'Orchid Court'],[-13,-38,0,'Sunrise Lodge'],
 [1,-41,0,'The Goldleaf Hall'],[15,-37,0,'Rain Court'],[25,-24,3,'House of Feathers'],
 [24,-10,3,'Dawn Gallery'],[37,-13,3,'The Drum House'],[38,1,3,'Copal Lodge'],
 [37,15,3,'The Jaguar Steps'],[33,30,3,'Brocade Hall'],[14,39,2,'The River Loom'],
 [-11,41,2,'Garden of Reeds'],[-36,19,1,'Mosaic House'],[-37,4,1,'The Blue Vessel'],[-36,-12,1,'West Terrace']],
 moontemple:[
 [-17,-10,1,'The Night Archive'],[-16,6,1,'Moonwater House'],[-7,17,2,'The Star Loom'],[7,17,2,'Silver Court']],
 landing:[[-10,-10,0,'The Reed Exchange'],[1,-11,0,'Pilots’ House'],[-5,13,2,'The Rope Loft']]
};
const oldNames=['Flint Hearth','The Twin Stacks','Violet Seam','Chert House','Iron Choir','Ember Crown','Pumice Hearth','Black Kiln','The Quartz Eye'];
export function districts(building){
  const c=flat('cragholm');
  // The workers’ row follows the southwest cut. Four hearths look east
  // across the casting floor. Keep the numbered door IDs stable.
  const homes=[[-28,12,Math.PI],[-19,15,Math.PI],[-10,18,Math.PI],[-1,21,Math.PI],[8,24,Math.PI],
    [15,-21,Math.PI/2],[15,-10,Math.PI/2],[15,1,Math.PI/2],[15,12,Math.PI/2]];
  oldNames.forEach((name,i)=>{
    const [x,z,yaw]=homes[i];
    building('hearth'+i,name,c.x+x,c.z+z,yaw,
      {ward:'cragholm',shell:true,lot:i,w:7.1,d:7.1,smoke:false,owner:'nobody'});
  });
  for(const [ward,rows] of Object.entries(wards)){
    const f=flat(ward);
    rows.forEach(([dx,dz,q,name],i)=>{
      const key="ward_"+ward+"_"+i;
      const [x,z,yaw]=frontage(key,flat,f.x+dx,f.z+dz,q*Math.PI/2);
      const w=[6.8,6,7.2,6.4][i%4],d=[5.4,6,5.8][i%3];
      const lane=/crag|ember/.test(ward)?0x685452:/iron|dust/.test(ward)?0xd8aa76:0xb4ae87;
      paintGround(x+Math.sin(yaw)*4,z+Math.cos(yaw)*4,1.18,3.2,yaw,lane,.72,1);
      building(key,name,f.x+dx,f.z+dz,q*Math.PI/2,{ward,lot:i,w,d,smoke:false,owner:'nobody',
        floors:i%5===0?2:1,h:2.88+.16*(i%3)});
    });
  }
}
export function foundry(g,o){
  if(o.shell)return cragHome(g,o.lot);
  const {w,d,lot:i}=o,x=w/2,z=d/2,H=o.floors*o.h+.4;
  const iron=0x292537,stone=[0x594e62,0x74636a,0x4e526a][i%3],trim=[0xd78742,0x8f99b1,0xf6b24b][i%3];
  const fire=i%4===2?0xb894ff:0xff882b;
  const B=(a,b,c,l,h,p,col,rz=0)=>g.box(l,h,p,{p:[a,b,c],col,r:[0,0,rz]});
  const C=(a,b,c,r,t,h,col)=>g.cyl(r,t,h,6,{p:[a,b,c],col});
  B(0,H/2,0,w,H,d,[iron,stone]);
  for(const y of [.32,H-.22])B(0,y,0,w+.36,.28,d+.36,trim);
  B(0,1.32,z+.09,2.06,2.62,.24,trim);
  B(0,1.18,z+.24,1.61,2.36,.12,iron);
  B(0,1.61,z+.34,.48,.48,.14,fire,.785);
  B(0,.13,z+.39,2.26,.26,.73,stone);
  for(const s of [-1,1])for(const t of [-1,1]){
    C(s*x,H*.5,t*z,.39,.52,H,iron);
    C(s*x,H,t*z,.5,.5,.31,trim);
    for(const y of o.floors===2?[1.8,4.72]:[1.8]){
      B(s*x*.6,y,t*z,.75,1.23,.27,iron);
      B(s*x*.6,y,t*(z+.15),.41,.96,.06,fire);
      B(s*x,y,t*z*.49,.24,1.33,.53,iron);
      B(s*(x+.13),y,t*z*.49,.08,1.05,.24,fire);
    }
  }
  for(let k=0;k<2;k++)B(0,H+.32+k*.62,0,w-.6-k*1.1,.64,d-.6-k*.93,k?iron:stone);
  if(i%3===0)for(let k=-1;k<=1;k++){
    const h=k===0?3.05:1.74;
    C(k*1.23,H+1.2+h/2,0,.49,.71,h,iron);
    C(k*1.23,H+1.19+h,0,.58,.58,.25,fire);
  }else if(i%3===1)for(let k=0;k<3;k++)C(0,H+1.55+.6*k,0,1.65-k*.52,1.95-k*.52,.6,k===1?trim:stone);
  else for(let k=-1;k<=1;k++)g.ico(k===0?1.13:.63,0,{p:[k*1.21,H+1.92,0],s:[1,1.6,1],col:fire});
}
const styles={
 ironwater:['iwcombine iwsmith dwB iwhouseA iwhouseB','215655 af462d 6d3425 b68d36'],
 dustwell:['dwA dwB iwhouseB','ba692e 876439 357177'],
 itzala:['shouse1 shouse2 sland','2c7369 255447 32787b 507838'],
 moontemple:['smoon sland','564886 3d587c'],
 landing:['sland shouse2','456838 396556'],
 lastember:['farmW farmS farmN wickhut','814231 956133 543e42']
};
export function facade(o){
  const [bases,colors]=styles[o.ward],b=bases.split(' '),c=colors.split(' '),i=o.lot;
  return [b[i%b.length],parseInt(c[i%c.length],16)];
}

// Casting lanes are flush with the ground. Existing lava bridges and
// the mine, beacon and quest spots retain their original coordinates.
export function forgeCourt(g){
  const f=flat('cragholm');
  const path=paving(g,hgt,true);
  function track(x,z,u,v,w,hot=false){
    const d=Math.hypot(u-x,v-z),yaw=Math.atan2(u-x,v-z);
    const a=f.x+(x+u)/2,b=f.z+(z+v)/2;
    path(a,b,yaw,w,d+.25,0x76646b,.032);
    for(const s of [-1,1]){
      const l=s*(w/2-.2),X=a+l*Math.cos(yaw),Z=b-l*Math.sin(yaw);
      path(X,Z,yaw,.33,d,0x272132,.049);
      path(X,Z,yaw,.15,d,hot?0xff8329:0xdd9a55,.065,hot?1:0);
    }
    if(hot)for(let j=1;j<d/2;j++)path(f.x+x+(u-x)*j*2/d,f.z+z+(v-z)*j*2/d,yaw,w-.8,.21,0x393140,.052);
  }
  track(-34,-26,25,-26,5,true);
  track(25,-26,25,31,7,true);
  track(25,31,-25,31,4);
  track(-34,3,18,20,4);
  track(-34,3,-34,17,4);
  track(-34,17,-25,31,4);
  track(-20,-26,-20,8,4,true);
  track(-20,-12,6,-12,3.7);
  track(6,-26,6,-12,4);
  track(7,0,25,20,3.5);
  track(-34,3,-20,-12,3.7);
  // Revetments on either side of the uphill paths. Each course follows
  // the actual rock face and is interrupted at the cross streets.
  for(const [left,right] of [[-16,-10],[-2,3],[9,20]]){
    for(let j=0;j<6;j++){
      const z=-20.6-j*1.36;
      path(f.x+(left+right)/2,f.z+z,0,right-left,1.25,j%2?0x574951:0x493e49,.035);
      for(let x=left+1+(j%2);x<right;x+=2)
        path(f.x+x,f.z+z,0,.08,1.26,0x2c2633,.054);
    }
    for(const x of [left,right])
      path(f.x+x,f.z-24,0,.37,8.3,0xc88447,.069);
  }
  for(const x of [-20,6]){
    for(let j=0;j<10;j++)
      path(f.x+x,f.z-19-j*.64,0,3.33,.15,0xe9a450,.076);
  }
  // Twin gantries over the east lane. Uprights sit against the workshop walls.
  for(const z of [-9,17]){
    g.push(f.x,hgt(f.x+33,f.z+z),f.z);
    for(const x of [32.91]){
      g.box(.52,8,.61,{p:[x,4,z],col:0x3c3343});
      g.box(.8,.53,.93,{p:[x,7.12,z],col:0xe49c52});
    }
    g.box(10,.69,.83,{p:[28.3,8,z],col:0x2c2831});
    for(let j=0;j<6;j++)g.box(.73,.52,.86,{p:[24.7+j*1.5,8,z],col:0xb47141});
    g.cyl(.85,.89,.94,8,{p:[24,7.15,z],col:0xffac49,glow:1});
    g.pop();
  }
  g.push(f.x-6,hgt(f.x-6,f.z-20),f.z-20);
  for(const y of [4.8,10,15,17.4]){
    g.cyl(3.62,3.42,.58,10,{p:[0,y,0],col:0x8c583b});
    g.cyl(3.66,3.65,.14,10,{p:[0,y+.18,0],col:0xffa539,glow:1});
  }
  for(let i=0;i<8;i++){
    g.push(0,0,0,i*Math.PI/4);
    g.box(.54,11.8,.34,{p:[0,8.83,3.03],col:0xf37528,glow:1});
    g.box(.34,12.9,.42,{p:[.69,8.71,3.06],col:0x302a39});
    g.cone(.47,3.8,5,{p:[0,19.4,2.87],col:0xa26940});
    g.pop();
  }
  g.pop();
}
