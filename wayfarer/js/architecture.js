// Named buildings have stable keys. No random draws or extra materials.
import { TILE } from './atlas.js';
import { shade } from './geo.js';
const pi=Math.PI, oak=0x57352b, coal=0x283347, bone=0xffebbf, gold=0xf1b944, tile=0xba4631, pine=0x427354, blue=0x295575, sea=0x22867d;
const ash=0x8d8d93, snow=0xe2dfcf;
function joinery(g) {
  const box=(x,y,z,w,h,d,col,rz=0,rx=0,extra={})=>g.box(w,h,d,{p:[x,y,z],r:[rx,0,rz],col,...extra});
  const drum=(x,y,z,t,b,h,col,n=8)=>g.cyl(t,b,h,n,{p:[x,y,z],col});
  const coin=(x,y,z,r,col,n=10)=>g.poly(Array.from({length:n},(_,j)=>[x+r*Math.cos(2*pi*j/n),y+r*Math.sin(2*pi*j/n),z]),{col});
  const beam=(x,y,u,v,z,t,c)=>box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),t,t,c,Math.atan2(v-y,u-x));
  const hip=(w,d,y,h,c,tw=.52,td=.08)=>g.box(w,h,d,{p:[0,y+h/2,0],def:v=>{if(v.y>0){v.x*=tw;v.z*=td;}},col:[shade(c,.58),c]});
  function glass(x,y,z,w,h,trim=oak,light=0xffdc91){
    box(x,y,z,w+.19,h+.24,.21,trim);
    g.plane(w,h,{p:[x,y,z+.116],col:light,tile:TILE.window,uvFit:1,glow:1});
    box(x,y,z+.135,.085,h,.06,trim);
    box(x,y+h*.12,z+.139,w,.083,.06,trim);
    box(x,y-h/2-.12,z+.06,w+.42,.13,.39,trim);
  }
  function gable(w,d,y,h,c,wall,trim,over=.49){
    const a=Math.atan2(h,w),len=Math.hypot(w,h)+over/Math.cos(a);
    for(const s of [-1,1]){
      g.poly([[-w,y-.06,d*s],[w,y-.06,d*s],[0,y+h,d*s]],{col:wall,ds:1});
      box(s*(w+over)*.5,y+h*.5-over*h/(2*w),0,len+.1,.26,d*2+.95,[shade(c,.65),c],-s*a,0,{tile:TILE.shingle,uvS:.55});
      for(const t of [-1,1])beam(0,y+h,s*(w+over),y-over*h/w,t*(d+.49),.23,trim);
    }
    box(0,y+h+.05,0,.31,.22,2*d+1.17,shade(c,.62));
  }
  return {box,drum,coin,beam,hip,glass,gable};
}
// Roof, rise, finish, defining feature. The side and back elevations use the same timber frame.
const plans={
 inn:['double',3.75,tile,'gallery'],smithy:['hip',2.25,coal,'hood'],houseB:['front',3.85,blue,'bay'],houseB2:['side',3.1,pine,'dormers'],
 watch:['hip',2.55,blue,'lookout'],temple:['front',4.65,0x943a51,'lantern'],houseC:['hip',2.14,0xc7872e,'herbs'],houseD:['front',2.86,0x8d4161,'porch'],
 bank:['hip',2.5,sea,'portico'],registrar:['front',3.8,coal,'archive'],wenlock:['side',2.58,blue,'repair'],houseE:['side',2.9,tile,'cloth'],
 store:['hip',2.58,pine,'market'],tanner:['side',2.2,0x91522f,'rack'],hobb:['front',3.43,0xd68a32,'hoist'],houseF:['front',2.9,0x81416a,'loom'],wallside:['lean',2.53,0x496683,'shed'],
 mayor:['hip',3.16,0x972f36,'portico'],school:['side',2.72,0xb46e29,'bell'],cotA:['front',3.05,0xc79b45,'herbs'],cotB:['side',2.7,0xaf7336,'awning'],cotC:['lean',2.6,0xbb8532,'shed'],cotD:['hip',2.26,0xb88b42,'repair'],
 granny:['front',3.57,0x56804a,'herbs'],farmN:['side',2.57,0xbf8633,'bay'],farmW:['front',3.17,0xc69642,'hoist'],farmW2:['double',2.88,0xaa592e,'dormers'],farmS:['hip',2.03,0x997032,'porch'],
 mill:['front',3.66,tile,'hoist'],wickhut:['lean',2.27,0x586451,'repair'],fisher:['side',2.44,sea,'floats'],plothall:['front',3.37,0xa1492b,'porch'],
 gullA:['side',2.25,blue,'repair'],gullB:['front',3.24,0x397f80,'hoist'],gullC:['hip',1.96,0x667496,'porch'],gullD:['side',2.04,coal,'vents'],
 bramA:['front',3.88,0xa25a36,'herbs'],bramB:['side',2.72,0x91542e,'barn'],cragA:['hip',1.66,coal,'lookout'],cragB:['lean',2.41,0x4b626e,'rocks'],cragC:['side',2.56,0x325e72,'gallery'],lkeeper:['hip',1.86,0x853f33,'rocks'],
 bwA:['hip',2.05,0x423844,'stern'],bwB:['lean',1.96,0x6d4640,'repair'],bwC:['hip',1.19,coal,'grille'],
 dwA:['lean',1.46,0x825231,'repair'],dwB:['flat',.7,sea,'porch'],iwsmith:['flat',.76,0x783c31,'vents'],iwcombine:['flat',1,0x3f4651,'portico'],iwhouseA:['flat',.87,0x95442a,'gallery'],iwhouseB:['lean',1.58,0x9b6433,'shed'],
 sland:['hip',3.5,0x38664e,'porch'],shouse1:['step',2.72,0x316967,'guard'],shouse2:['step',1.75,0x328573,'cloth'],smoon:['hip',1.7,0x56577f,'moon']
};
export function exterior(g,id,o){
  if(!Object.hasOwn(plans,id))return false;
  const [shape,rise,baseColor,f]=plans[id],c=o.finish??baseColor,{box:B,drum:C,coin,beam,hip,glass,gable}=joinery(g);
  const coast=/^(gull|crag|bw|lkeeper)/.test(id),reach=/^(iw|dw)/.test(id),south=/^(sland|shouse|smoon)/.test(id);
  const masonry=o.style==='stone'||south||f==='lantern', log=o.style==='log'||id==='bramB';
  const W=o.w/2,D=o.d/2,fl=o.floors||1,level=o.h||3,H=.48+level*fl;
  const dark=coast||south||masonry?coal:oak, accent=o.shut|| (south?gold:reach?0x207973:c);
  const wall=reach?0xdf965c:south?(id==='smoon'?0xe6e4ed:0xc5be91):masonry?0xc1bcb2:log?0xb87944:(o.wall||bone);
  const foundation=masonry?.78:.48;
  B(0,foundation/2,0,o.w+.34,foundation,o.d+.34,[0x62616a,ash],0,0,{tile:TILE.stone,uvS:.48});
  B(0,(H+foundation)/2,0,o.w,H-foundation,o.d,[shade(wall,.73),wall],0,0,{tile:reach?TILE.plaster:masonry?TILE.stone:log?TILE.planks:TILE.plaster,uvS:.46});
  for(const a of [-1,1])for(const b of [-1,1])B(a*W,H/2,b*D,.31,H,.31,masonry?snow:dark);
  B(0,H-.09,0,o.w+.42,.28,o.d+.42,dark);
  if(fl>1)B(0,level+.45,0,o.w+.54,.32,o.d+.54,dark);
  for(let j=0;j<4;j++){
    g.push(0,0,0,j*pi/2);
    const w=j%2?D:W,d=j%2?W:D;
    for(let i=0;i<fl;i++){
      const y=1.84+i*level;
      for(const x of (j&&w<4?[0]:[-w*.65,w*.65])){
        if(id==='mill'&&j===1)continue;
        const wide=!j&&['loom','market','hood'].includes(f);
        const width=wide?w*.47:Math.min(w*.34,1.34);
        glass(x,y,d,width,f==='lantern'?2.28:1.25,dark,f==='hood'?0xff922a:0xffdc91);
        if(!j&&!wide&&!masonry&&w>3.3)for(const a of [-1,1])B(x+a*(width/2+.28),y,d+.06,.32,1.33,.12,accent);
        if(!j&&f==='grille')for(const a of [-1,1])B(x+a*.31,y,d+.2,.08,1.42,.1,coal);
      }
      if(!j&&i)glass(0,y,d,1.38,1.4,dark);
    }
    if(!masonry&&!reach&&w>3.45)for(const a of [-1,1])B(a*w*.35,H*.5,d,.19,H,.19,dark);
    if(fl>1)for(const a of [-1,1])beam(a*w,H-1.4,a*(w-1.25),H-.19,d+.11,.16,dark);
    g.pop();
  }
  const dx=o.doorX||0;
  B(dx,1.63,D+.07,1.94,2.58,.3,dark);
  g.plane(1.53,2.25,{p:[dx,1.54,D+.24],col:accent,tile:TILE.door,uvFit:1});
  B(dx+.52,1.48,D+.29,.17,.17,.1,gold);
  B(dx,2.87,D+.12,2.22,.17,.48,masonry?snow:dark);
  for(let i=0;i<2;i++)B(dx,.12+i*.22,D+.49-.18*i,2.45-i*.35,.24,1.02-i*.33,ash);
  const swatch=(x,y,z,r)=>{coin(x,y,z,r,dark);coin(x,y,z+.02,r*.72,gold);B(x,y,z+.061,r*1.59,.085,.07,dark);B(x,y,z+.064,.085,r*1.59,.07,dark);};
  if(shape==='hip'){
    hip(o.w+1.3,o.d+1.25,H,rise,c);
    B(0,H+rise,0,(o.w+1.3)*.53,.22,.82,shade(c,.6));
  }else if(shape==='front'||shape==='double'){
    const half=shape==='double'?W/2:W;
    for(const x of (shape==='double'?[-half,half]:[0])){
      g.push(x,0,0);gable(half,D,H,rise,c,wall,dark,shape==='double'?.23:.5);
      for(const s of [-1,1]){
        g.push(0,H,s*D,s===1?0:pi);
        for(const a of [-1,1])beam(a*half*.87,.03,a*half*.25,rise*.61,.08,.16,dark);
        if(f==='archive'||f==='hoist')B(0,1.02,.1,1.43,1.94,.24,dark);
        else if(f!=='lantern')swatch(0,rise*.39,.16,Math.min(.69,rise*.21));
        g.pop();
      }
      g.pop();
    }
  }else if(shape==='side'){
    g.push(0,0,0,pi/2);gable(D,W,H,rise,c,wall,dark);g.pop();
  }else if(shape==='lean'){
    const a=Math.atan2(rise,o.w);
    B(0,H+rise/2,0,Math.hypot(o.w,rise)+1.25,.34,o.d+1.2,c,a);
    for(const t of [-1,1])g.poly([[-W,H-.06,t*D],[W,H-.06,t*D],[W,H+rise,t*D]],{col:wall,ds:1});
    B(W,H+rise/2,0,.15,rise,o.d,wall);B(W,H+rise/2,D,.25,rise,.25,dark);
  }else if(shape==='flat'){
    B(0,H,0,o.w+.2,.32,o.d+.22,0x995338);
    for(const a of [-1,1]){
      B(a*(W-.12),H+.28,0,.29,.77,o.d,wall);
      B(0,H+.28,a*(D-.1),o.w,.77,.3,wall);
    }
    for(let i=0;i<3;i++)B(0,H+.64+i*.34,D,o.w+.14-i*o.w*.28,.37,.42,i%2?bone:accent);
  }else for(let j=0;j<4;j++)B(0,H+rise*(j+.5)/4,0,o.w+1.1-j*1.66,rise/4+.02,o.d+1.1-j*1.29,j%2?c:0x344941);
  // Public facades and working structures
  if(['gallery','stern','cloth','porch','repair','awning','market','portico','shed','rack','hood','barn','loom'].includes(f)){
    const width=f==='repair'?3.76:f==='portico'?o.w*.72:f==='awning'?o.w*.69:o.w+.44;
    const height=f==='gallery'&&fl===2?level+.52:3.24;
    const x=f==='awning'||f==='shed'?-.61:0;
    const stone=f==='portico', stripe=f==='market'||f==='loom';
    if(stripe)for(let j=-4;j<=4;j++)B(x+j*width/9,height,D+.76,width/9+.008,.14,1.96,j%2?bone:c,0,.32);
    else B(x,height,D+.68,width,.25,1.84,f==='hood'?coal:c,0,f==='gallery'&&fl===2?0:.16);
    for(const a of [-1,1]){
      const k=x+a*(width/2-.37);
      B(k,height/2,D+1.18,stone?.45:.2,height,.27,stone?snow:dark);
      B(k,.3,D+1.18,stone?.62:.32,.59,.46,stone?ash:dark);
      beam(k,height-.91,k-a*.69,height-.22,D+1.18,.15,stone?gold:dark);
    }
    if(stone){
      g.poly([[-width/2,height,D+1.61],[width/2,height,D+1.61],[0,height+1.76,D+1.61]],{col:accent,ds:1});
      for(const s of [-1,1])beam(s*width/2,height,0,height+1.76,D+1.62,.22,snow);
      coin(0,height+.63,D+1.66,.45,gold);
    }
    if(f==='gallery'||f==='stern'){
      B(0,height+.87,D+1.51,width,.15,.19,dark);
      for(let j=-6;j<=6;j++)B(j*(width-.3)/12,height+.42,D+1.51,.105,.86,.11,f==='stern'?gold:dark);
      if(fl>1)for(const s of [-1,1])B(s*(width/2-.4),height+1.37,D+1.37,.19,2.85,.19,dark);
    }
    if(f==='cloth'||f==='rack')for(const a of [-1,1]){
      const x=a*W*.63;
      B(x,2.43,D+1.34,1.36,1.14,.09,f==='rack'?0x97502e:a>0?0x238e99:0xc4423c);
      B(x,2.07,D+1.4,1.36,.13,.05,f==='rack'?oak:bone);
    }
    if(f==='repair')for(let j=0;j<3;j++)B(-.91+j*.28,height+.16,D+.67,.24,.066,1.72,j%2?oak:0xb67745,0,.16);
  }
  if(f==='lookout'||f==='bell'||f==='lantern'||f==='archive'||id==='iwcombine'){
    const large=f==='lantern', w=large?4.36:f==='bell'?1.71:f==='archive'?2.12:3.12;
    const base=H+rise, h=large?3.74:f==='bell'?1.94:2.86;
    g.push(large||f==='bell'?0:-W*.51,0,0);
    B(0,(H+base+h)/2,0,w,base+h-H,w,large?bone:masonry?snow:wall);
    for(let i=0;i<4;i++){
      g.push(0,0,0,i*pi/2);
      if(f==='bell'){
        B(0,base+.93,w/2,w*.77,1.42,.16,coal);
        C(0,base+.98,w/2+.23,.21,.47,.74,gold,7);
      }else glass(0,base+h*.49,w/2,w*.52,h*.61,dark);
      g.pop();
    }
    B(0,base+h,0,w+.76,.29,w+.76,dark);
    hip(w+.88,w+.88,base+h,large?4.22:2.08,c,.06,.06);
    C(0,base+h+(large?4.23:2.11),0,.08,.23,.9,gold);
    g.pop();
    if(large){
      swatch(0,H+.95,D+.29,1.59);
      for(const a of [-1,1])B(a*4.68,2.42,D,.74,4.94,1.06,snow);
    }
  }
  if(f==='dormers'&&shape==='side')for(const a of [-1,1]){
    g.push(a*W*.52,H-.12,D-.36);
    B(0,.86,-.48,1.78,1.74,1.78,wall);
    glass(0,.86,.42,.83,.84,dark);gable(.98,.84,1.71,1.14,c,wall,dark,.18);g.pop();
  }
  if(f==='hoist'){
    B(0,H+1.74,D+.99,.21,.23,2.36,dark);
    C(0,H+1.07,D+2,.044,.044,1.34,coal,5);
    B(0,H+.21,D+2,1.04,.84,.98,0xb87a43);
    for(const s of [-1,1])B(s*.34,H+.21,D+2,.11,.89,1.04,dark);
  }
  if(f==='vents'||f==='hood'){
    B(0,H+rise+.16,0,o.w*.72,.61,.95,coal);
    B(0,H+rise+.51,0,o.w*.8,.15,1.37,0x94462b);
    for(let j=-3;j<=3;j++)B(j*.65,H+rise+.2,.49,.35,.19,.08,0xff9d43);
  }
  if(f==='herbs'||f==='bay'||f==='rocks'||f==='floats')for(const a of [-1,1]){
    const x=a*W*.65;
    if(f==='bay'){B(x,1.45,D+.27,1.59,1.9,.7,wall);glass(x,1.84,D+.64,1.14,1.25,dark);B(x,2.74,D+.42,1.88,.18,1.14,c,0,.27);}
    else if(f==='rocks')for(let i=0;i<3;i++)B(a*(W-.3),.54+i*.71,D,.74-i*.08,.66,.8,ash);
    else{
      B(x,1.08,D+.18,1.44,.34,.44,dark);
      for(let j=-2;j<=2;j++)g.ico(.216,0,{p:[x+j*.25,1.39,D+.23],col:f==='floats'?(j%2?tile:bone):(j%2?pine:0xe88a54)});
    }
  }
  if(f==='guard')for(const a of [-1,1]){
    B(a*1.35,1.79,D+.24,.48,3.28,.68,0x9c422c);B(a*1.35,3.41,D+.24,.73,.3,.89,gold);
    B(a*W*.66,H+1,D+.49,1.14,3.4,.12,tile);B(a*W*.66,H+.71,D+.6,.58,.58,.11,gold,.785);
  }
  if(f==='moon'){
    C(0,H+1.2,0,2.22,2.33,1.58,0xd8e1ea,12);g.sph(2.42,12,6,{p:[0,H+2,0],s:[1,.72,1],col:[blue,0x95b5cf]});
    for(const s of [-1,1])C(s*1.66,1.65,D+.89,.22,.28,3.3,snow);
    C(0,3.28,D-.36,2.27,2.27,.24,0x879cc0,12);
    coin(0,H+.11,D+.25,.78,bone);coin(.25,H+.27,D+.27,.67,c);
  }
  if(o.chimney!==false&&o.smoke!==false){
    const top=H+D+1.22;
    B(W*.56,(H+top)/2,0,.78,top-H,.73,[0x6b4940,0xb97151],0,0,{tile:TILE.stone,uvS:.5});
    B(W*.56,top-.15,0,1.04,.29,.96,dark);
  }
  if(o.sign){
    B(-1.29,3,D+.55,.12,.13,1.24,dark);
    B(-1.29,2.56,D+.86,.13,.81,.93,o.sign);
    B(-1.29,2.14,D+.86,.16,.1,.97,gold);
  }
  return true;
}

export function gate(g,i){
  const {box:B,coin,hip,beam,drum}=joinery(g),c=[blue,pine,tile,0x91552b][i];
  for(const s of [-1,1]){
    for(const [h,r] of [[3.4,2.83],[8.78,2.90]])drum(s*5.6,h,0,r,r+.04,.34,c,20);
    for(const side of [-1,1]){
      B(s*5.6,6.3,side*2.63,1.22,3.66,.16,c);
      B(s*5.6,6.72,side*2.76,.71,.71,.15,gold,.785);
      beam(s*3.31,3.79,s*1.52,5.48,side*.94,.41,oak);
    }
  }
  B(0,7.98,0,7.06,.34,2.7,oak);
  if(i===0)for(let k=-2;k<=2;k++)B(k*1.26,8.52,0,.79,.83,1.46,snow);
  if(i===1||i===3)hip(7.35,3.44,8,i===1?2.84:1.35,c,.5,.08);
  if(i===2){B(0,8.79,0,3.32,1.99,2.36,bone);hip(4.05,3.02,9.71,2.02,c,.1,.1);}
  for(const s of [-1,1]){
    g.push(0,0,0,s===1?0:pi);
    B(0,6.49,1.21,2.41,2.68,.24,c);
    coin(0,6.57,1.35,1.04,gold,12);coin(0,6.57,1.38,.86,c,12);
    if(i===0)for(const k of [-1,0,1])B(k*.39,6.48,1.41,.21,k===0?1.24:.81,.08,bone);
    if(i===1){B(0,5.99,1.4,.17,.36,.08,bone);for(const [y,w,h] of [[6.12,.6,.54],[6.47,.47,.5],[6.8,.33,.45]])g.poly([[-w,y,1.42],[w,y,1.42],[0,y+h,1.42]],{col:bone});}      // a fir tree
    if(i===2)for(const k of [-1,1])B(0,6.57,1.41,.23,1.36,.08,bone,k*.785);
    if(i===3){coin(0,6.57,1.42,.61,bone,8);coin(0,6.57,1.44,.38,c,8);}
    g.pop();
  }
}
export function towerBands(g){
 const {drum,box}=joinery(g);
 for(const h of [3.45,7.4,12.43])drum(0,h,0,4.37-h*.06,4.42-h*.06,.28,0x463360,12);
 for(let i=0;i<12;i++){
   g.push(0,0,0,i*pi/6);box(0,13.35,4.06,.52,.52,.2,gold,.785);g.pop();
 }
}
