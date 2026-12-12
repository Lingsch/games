// Local positions relative to each town centre, with yaw in quarter turns.
// Keep the room table, architecture seeds, landmark mounts and quest locations stable.
export const plots={
 halwick:{houseB:[-29,-28,.24],houseB2:[-17,-35,.23],houseC:[18,-34,-.35],houseD:[29,-26,-.43],houseF:[-30,26,1.4],hobb:[-18,34,1.72],houseE:[9,37,-1.93]},
 hollin:{cotA:[23,-12,-.72],cotB:[22,12,-1.3],cotC:[2,27,2],cotD:[-23,11,1.32]},
 salt:{ssaltcellar:[-32,-5,1],schandler:[20,-26,0],sforge:[-36,24,1],shome:[-27,34,1.62],squiet:[-16,41,1.78],srose:[19,37,-1.64]},
 gullsend:{gullA:[-18,-5,.89],gullC:[-17,8,1.39],gullD:[-6,17,1.89]},
 bramble:{bramB:[10,8,-1.46]},
 cragwick:{cragB:[15,-4,-.92],cragC:[9,13,-1.59]},
 blackwater:{bwB:[13,1,-.89],bwC:[-13,1,1.2]},
 ironwater:{iwhouseA:[-44,5,1],iwhouseB:[44,4,-1]},
};
// District lots are listed in save order. Their kit and role remain attached to the lot number.
const outskirts={
 ironwater:[[-42,-14,1],[-36,-26,.6],[-22,-29,.2],[19,-31,-.12],[41,-19,-1],[44,-8,-1],[42,18,-1.18],[31,24,-1.46],[18,30,2],[7,30,2],[-5,30,2],[-30,22,1.46],[-44,-5,1],[32,12,-1.6],[-38,15,1.3]],
 dustwell:[[-21,-9,.76],[-20,10,1.4],[-13,-19,.32],[1,-22,0],[16,-15,-.55],[22,-4,-.84],[-9,20,1.66]],
 cragholm:[[-42,-4,1],[-42,10,1],[-26,-34,0],[-15,-38,0],[-4,-39,0],[13,-38,0],[37,-20,-1],[38,-9,-1],[40,8,-1],[37,19,-1],[-21,38,2],[-10,41,2],[10,41,2],[21,38,2]],
 lastember:[[-25,-11,.79],[-26,1,1],[-19,-19,.44],[-8,-25,.12],[5,-26,-.19],[18,-19,-.49]],
 landing:[[-12,-9,.65],[-2,-12,0],[-8,12,1.54]],
 itzala:[[-32,-24,1],[-33,-10,1],[-24,-36,.28],[-11,-42,0],[2,-43,0],[15,-42,0],[28,-32,-.35],[34,-20,-1],[34,-9,-1],[34,3,-1],[36,15,-1],[15,40,-1.8],[-11,42,1.7],[-35,19,1.4],[-36,8,1],[-35,-1,1]],
 moontemple:[[-18,-11,.65],[-20,1,1.09],[-14,15,1.52],[0,21,2]]
};
for(const [town,rows] of Object.entries(outskirts)){
 const table=plots[town]??={};
 rows.forEach((lot,i)=>table['ward_'+town+'_'+i]=lot);
}
const index=new Map();
for(const [town,table] of Object.entries(plots))for(const [key,p] of Object.entries(table))index.set(key,[town,...p]);
export function frontage(key,flat,x,z,yaw){
 const plot=index.get(key);
 if(!plot)return [x,z,yaw];
 const [k,a,b,q]=plot,f=flat(k);
 return [f.x+a,f.z+b,q*Math.PI/2];
}
// Repaint the lanes with the existing ground brush. No new collision objects.
const routes={
 halwick:[[3,-35,-20,-19,-27,-7,-29],[3,-22,14,-23,24,-12,29,0,29]],
 hollin:[[3,0,-13,14,-9,19,3,15,15,3,21,-14,11,-13,-3]],
 salt:[[4,-39,-22,28,-22],[5,-25,-22,-25,16,-18,30,10,28,24,15,25,-29],[4,-31,1,25,-13]],
 gullsend:[[3,-12,-10,-10,7,-3,11,7,4]],bramble:[[3,-6,-3,4,2]],
 cragwick:[[3,-5,-5,8,-2,4,9]],blackwater:[[3,-8,0,1,3,8,2]],
 ironwater:[[7,-46,0,46,0],[4,-38,-18,-29,-23,19,-23],[4,-34,12,-25,25,22,25,37,13]],
 dustwell:[[3,-6,16,-15,6,-14,-9,-1,-16,13,-10,16,-4]],
 lastember:[[3,-20,3,-18,-10,-8,-19,6,-20,15,-14]],
 landing:[[3,-4,8,-1,0,-4,-7,12,-7]],
 itzala:[[4,-28,22,-28,-20,-18,-31,21,-31,28,-23,28,13]],
 moontemple:[[3,-11,-10,-14,1,-9,12,1,15,12,10]],
 deepforge:[[5,-15,11,-7,6,0,5,0,-7]],
 redmesa:[[3,0,-20,0,-5,-8,4,0,10,9,4,8,-6]],
 hollow:[[3,-9,9,0,3,8,11]]
};
export function lanes(flat,paint){
 for(const [town,list] of Object.entries(routes)){
  const f=flat(town);
  const color=['ironwater','dustwell','redmesa','hollow'].includes(town)?0xd59b6a:['deepforge','lastember'].includes(town)?0x715b56:0xc6a87c;
  for(const [w,...p] of list)for(let i=0;i+3<p.length;i+=2){
   const [x,z,u,v]=p.slice(i,i+4);
   paint(f.x+(x+u)/2,f.z+(z+v)/2,w/2,Math.hypot(u-x,v-z)/2+.55,Math.atan2(u-x,v-z),color,.83,1.15);
  }
 }
}
