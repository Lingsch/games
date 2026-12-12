// All heights use the local ground as zero. Home towns reuse existing foundations.
// Far capitals keep their 1.6 radius pillar, with galleries above the circulation space.
export function civic(g,key){
 const pi=Math.PI, gold=0xffbc47, ink=0x323043, brass=0xbe6531, pearl=0xffefcd,
 wood=0x84402b, blue=0x295890, jade=0x249987, red=0xc83c39, ice=0x89e5ff, fire=0xff7626
 const box=(x,y,z,w,h,d,col,rz=0)=>g.box(w,h,d,{p:[x,y,z],col,r:[0,0,rz]})
 const drum=(y,b,t,h,col,n=8,x=0,z=0)=>g.cyl(t,b,h,n,{p:[x,y+h/2,z],col,flat:true})
 const orb=(x,y,z,r,col,sy=1)=>g.sph(r,10,6,{p:[x,y,z],s:[1,sy,1],col,flat:true})
 const ring=(x,y,z,r,t,col,n=18)=>g.torus(r,t,5,n,{p:[x,y,z],col})
 const cloth=(pts,col)=>g.poly(pts,{col,ds:true})
 function radial(n,fn){for(let i=0;i<n;i++){g.push(0,0,0,i*2*pi/n);fn(i);g.pop()}}
 function spoke(n,y,z,fn){for(let i=0;i<n;i++){g.push(0,y,z,0,1,0,i*2*pi/n);fn(i);g.pop()}}
 function cap(y,r,h,c,n=8){
  drum(y,r,r,.19,gold,n);drum(y+.18,r,.14,h,c,n);orb(0,y+h+.28,0,.24,gold)
 }
 function posts(y,r,h,c,n=8){radial(n,()=>{box(0,y+h/2,r,.22,h,.22,c);box(0,y+h-.2,r,.53,.31,.44,gold)})}
 function bell(x,y,z,s){
  g.push(x,y,z,0,s);drum(0,1,.94,.23,gold);drum(.23,.91,.56,.5,brass);drum(.73,.56,.49,.8,gold);orb(0,1.52,0,.49,brass,.7);orb(0,-.12,0,.23,ink);drum(1.6,.1,.1,.72,ink);g.pop()
 }
 function flags(y,w,c){
  box(0,y,0,2*w,.17,.17,wood)
  for(const d of [-1,1])for(let i=0;i<3;i++){
   let x=d*(w-.55-i*.97)
   cloth([[x-.41,y,0],[x+.41,y,0],[x+.36,y-1.3-i*.35,.27],[x-.44,y-1.3-i*.35,.27]],i===1?pearl:c)
  }
 }
 function sails(y,c){
  box(0,y/2,0,.36,y+.8,.36,wood)
  for(let i=0;i<2;i++){
   const a=y-i*3.6,w=3.1+i*1.4
   box(0,a,0,w*2+.6,.2,.2,brass)
   for(const d of [-1,1]){
    cloth([[0,a,.15],[d*w,a,.15],[d*(w-.3),a-1.6,.84],[0,a-1.6,.84]],c)
    cloth([[0,a-1.6,.84],[d*(w-.3),a-1.6,.84],[d*(w+.14),a-3,.23],[0,a-3,.23]],i?c:pearl)
   }
  }
  cloth([[0,y+.3,0],[0,y+2,0],[3,y+1,0]],red)
 }
 function wheel(y,z,r,c,n=12){
  ring(0,y,z,r,.19,c,n*2);orb(0,y,z,.6,gold)
  spoke(n,y,z,i=>{box(0,r*.52,0,.15,r,.14,ink);box(.2,r*.83,0,.55,r*.62,.17,i%2?c:pearl,.16)})
 }
 function sun(y,z,r){
  ring(0,y,z,r,.32,gold,24);orb(0,y,z,r*.73,fire)
  spoke(16,y,z,i=>{drum(r,r*.18,0,i%2?1.3:2.25,i%2?brass:gold,5);box(0,r*.83,0,.15,r*.39,.16,gold)})
 }
 switch(key){
 case 'salt':
  g.push(-1.9,0,1.9)
  drum(10,2.45,2.45,5.8,blue);drum(15.7,3.12,3.12,.4,brass)
  box(0,18.2,0,4.6,4.4,4.6,blue)
  radial(4,()=>{
   g.cyl(1.92,1.92,.19,24,{p:[0,18.2,2.34],r:[pi/2,0,0],col:pearl})
   ring(0,18.2,2.48,1.95,.15,gold,24)
   spoke(12,18.2,2.49,i=>box(0,1.54,0,.13,.33,.12,i%3?ink:red))
   box(.33,18.71,2.58,.18,1.53,.12,ink,-.57);box(-.39,18,2.59,.19,1,.12,red,2.04);orb(0,18.2,2.67,.21,gold)
  })
  posts(16.1,3.21,4.35,pearl,4);cap(20.35,3.98,3.3,jade)
  drum(23.7,.1,.1,3.4,gold);flags(25.3,4,red)
  cloth([[0,27,0],[4,26.5,0],[0,26,0]],blue);g.pop();break
 case 'halwick':
  drum(11,2.4,2.2,5.2,0x98455a);drum(16,3.55,3.55,.58,wood)
  posts(16.5,3,3.55,pearl,8)
  radial(4,()=>bell(0,17.62,1.68,1.1));cap(20,4,3.8,0xa43341);break
 case 'hollin':
  drum(5.3,1.6,1.6,4.9,pearl);drum(9.6,2.1,2.1,.24,wood)
  radial(8,()=>{box(0,8.83,1.51,.52,.72,.14,ink);box(0,8.43,1.61,.84,.12,.55,wood)})
  cap(10,2.36,2.2,red);drum(12.3,.08,.08,1.5,wood);orb(.22,13.71,0,.46,gold,.72);orb(.58,14,0,.24,gold);break
 case 'gullsend':
  box(0,8,0,.59,9,.59,wood);box(-2.45,11,0,8,.46,.44,wood,.21);box(-1.98,9.2,0,5.4,.36,.41,brass,.46)
  for(let i=0;i<3;i++){box(-5.85+i*.68,8,0,.08,4.2,.08,ink);orb(-5.85+i*.68,6,0,.45,i===1?red:pearl,1.5)}
  flags(12.4,3,jade);break
 case 'bramble':
  drum(4,1.74,1.24,6.6,pearl);cap(10.4,2,1.7,red)
  spoke(4,9.7,1.95,()=>{box(0,2.72,0,.19,5.65,.17,wood);box(.7,3.4,0,1.2,4,.11,0xffce76);for(let i=0;i<5;i++)box(.7,1.5+i*.93,.08,1.3,.09,.13,wood)})
  orb(0,9.7,1.95,.56,red);break
 case 'cragwick':
  drum(5,1.41,1.15,6,ink);drum(10,1.23,2.67,1.4,brass);posts(11.4,2.44,3.5,ink)
  orb(0,12.9,0,1.37,fire,1.28);cap(14.9,3,2,ink);break
 case 'blackwater':g.push(0,5,0);sails(11,ink);g.pop();break
 case 'shellhome':
  for(let i=-4;i<=4;i++){g.push(0,1,0,0,1,0,i*.26);drum(1,.23,.84,7-Math.abs(i)*.5,i%2?0xee8b85:0xffc1a3);orb(0,8-Math.abs(i)*.5,0,.85,pearl);g.pop()}
  orb(0,5,1,1.73,[0x74bfe4,0xfffafa]);break
 case 'ironwater':
  box(0,12.2,0,8.3,.29,1,ink);box(0,11,1.55,.53,.53,3.11,ink);wheel(11,2.74,3.93,0xda6434,16)
  for(const x of [-3.9,3.9])box(x,9.7,0,.3,5,.3,brass)
  break
 case 'dustwell':g.push(0,0,0,.6);wheel(7.3,1.19,3.4,red,10);g.pop();break
 case 'hollow':
  for(let i=-2;i<=2;i++){const h=6-Math.abs(i)*1.7;drum(3,1.22,.86,h+1,0xbb6948,6,i*1.7);drum(4+h,1.25,1,.37,pearl,6,i*1.7)}
  box(0,8.1,1.31,8,.28,.35,wood);flags(9,4,jade);box(0,2,5.16,3,3.9,.44,0x211521);box(0,4,4.9,4,.48,2.04,wood);
  for(const d of [-1,1])box(d*1.67,2,5.23,.33,4,.58,brass);break
 case 'redmesa':
  drum(0,.24,.18,11,wood);drum(4,5.5,.2,4,red,10);drum(3.5,5.5,5.5,.52,gold,10);flags(10.4,3.5,red);break
 case 'landing':
  box(0,6,0,1.7,.48,7,jade);box(0,7,0,.48,2,.48,wood)
  for(const d of [-1,1])for(let i=0;i<4;i++)box(d*(3-i*.44),9-i*.48,0,5-i*.44,.44,.82,i%2?blue:jade,d*.37)
  orb(0,8.66,0,.94,blue);box(0,8.54,1.12,.6,.48,1.83,gold);break
 case 'itzala':
  for(const d of [-1,1])for(let i=0;i<5;i++)box(d*(3+i*.63),18+i*.49,-1,.53,3+i,.8,i%2?jade:brass)
  sun(23,-1,3.66);break
 case 'moontemple':
  radial(6,()=>box(0,8.66,4, .35,.45,8.65,0x8890cb))
  for(let i=0;i<3;i++)g.torus(7.48-i*1.3,.19,5,32,{p:[0,8.6,0],r:[pi/2-i*.54,i*1.24,0],col:i===2?gold:ice})
  radial(12,()=>box(0,7.4,7.49,.23,2.6,.23,pearl));orb(0,8.6,0,2.47,[0x6961bf,0xf6ffff]);break
 case 'cragholm':
  radial(6,()=>{
   box(0,10,3,.92,16,1.1,ink);box(0,10,3.6,.37,14,.18,fire)
   box(0,9,4.33,.82,10,.91,brass,-.08)
   box(0,13,3.7,1,.85,2.38,brass);box(0,5,3.7,1,.85,2.38,brass)
   drum(13,1.55,1.25,10,ink,8,0,4.24)
   for(const y of [14,19,22])drum(y,1.53,1.53,.47,brass,8,0,4.24)
   drum(23,1.18,1.18,.09,fire,8,0,4.24)
  })
  drum(15,3.6,3.6,.6,gold,12);drum(18,3.5,2,9,ink)
  for(let i=0;i<4;i++)drum(24+i,.1+2.6-i*.13,2.7-i*.13,.39,i%2?brass:fire)
  drum(27.2,2,2,.26,fire);break
 case 'lastember':
  drum(7,1.4,2.8,1,ink);posts(8,2.46,2.6,brass)
  drum(10.55,2.6,2.6,.22,ink);orb(0,9,0,1.5,fire)
  for(let i=-1;i<=1;i++)drum(9,.85,0,i?2.7:4.54,i?fire:gold,6,i)
  break
 case 'deepforge':
  for(const d of [-1,1]){
   box(d*5,12,0,3.6,7,4,ink);box(d*5,14.4,0,4,.72,4.5,brass)
   for(let i=0;i<4;i++)ring(d*(5-i*1.26),14-i*.54,2.39,.9,.23,i%2?brass:gold)
  }
  box(0,11,0,8,2,3,ink);box(0,11,2.42,2.8,2.8,.56,fire,pi/4);break
 default: capital()
 }
 function capital(){
  function shaft(y,c,trim=gold){
   drum(-1.4,1.58,1.55,2,c)
   drum(.6,1.43,1.04,y-.6,c)
   for(const a of [.7,y-1,y-.44])drum(a,1.52,1.52,.19,trim)
   radial(6,()=>box(0,y/2,1.28,.17,y-2,.22,trim))
  }
  function gallery(y,r,h,c){
   drum(y-1.3,1.12,r,1.3,c);drum(y,r,r,.28,gold)
   posts(y+.28,r-.34,h,wood);cap(y+h+.28,r+.81,r*.61,c)
  }
  switch(key){
  case 'frost': // Whalebone moot
   shaft(6,blue,ice);box(0,6,0,10,.67,2,wood)
   for(const d of [-1,1])for(let i=0;i<4;i++){
    const x=d*(1.13+i*1.15)
    box(x,9,0,.43,6.4,.54,pearl,-d*.19)
    box(x+d*.36,13,0,.36,3,.49,pearl,d*.24)
    drum(14.4,.33,0,1.84,ice,5,x)
   }
   ring(0,10,1,2.43,.29,blue);orb(0,10,1,1.47,ice)
   break
  case 'storm':
   drum(-1,1.42,.37,20,wood)
   for(let i=0;i<3;i++){
    const y=8+i*4,w=6-i*1.2
    box(0,y,0,2*w,.33,.35,ink)
    for(const d of [-1,1]){
     box(d*w*.51,y-1.65,0,.17,Math.hypot(w,3.4),.17,wood,-d*Math.atan2(w,3.4))
     cloth([[d*w,y,0],[d*1.1,y,0],[d*1.1,y+3.61,0]],(d===1)!==!!(i%2)?red:pearl)
    }
   }
   drum(18,.52,1.44,1,ink);orb(0,19.55,0,.9,gold);break
  case 'isles':
   shaft(10,wood,jade)
   for(let i=0;i<3;i++){
    const y=5+i*3.42
    drum(y,2.2,2.68,3.4,i%2?jade:brass,6)
    radial(3,()=>{for(const d of [-1,1]){
     box(d*.77,y+2,2.1,1.1,.8,.56,pearl,d*.24);orb(d*.74,y+2,2.43,.29,ink)
    }box(0,y+.63,2.06,1.9,.44,.42,ink)})
   }
   cap(15.2,4.14,2.27,jade,6);break
  case 'plains':
   drum(-1,1,.19,19.5,wood)
   for(let i=0;i<3;i++)flags(16-i*3,3.38+i*1.4,[blue,red,jade][i])
   drum(4.3,5.42,.53,3.56,0xd48434,12);drum(4,5.42,5.42,.3,pearl,12);orb(0,18.53,0,.55,gold);break
  case 'sands':
   shaft(6,0xe2a963,blue);gallery(6,4,3.3,blue)
   drum(9.6,3.51,3.51,1.1,pearl,12);orb(0,11,0,3.47,[brass,gold],1.19)
   drum(14.6,.19,.09,1.7,gold);ring(0,17,0,1.01,.18,gold)
   break
  case 'canyon':
   shaft(7,0xbc6244,pearl);
   for(const d of [-1,1])box(d*2,5.86,0,.58,5.2,1.52,wood,-d*.48);drum(5,1.23,4.24,3,0xb25132,6)
   for(let i=-1;i<=1;i++){
    const h=i?6:10,x=i*2.42
    box(x,8+h/2,0,2.64,h,3.25,[0xb55433,0xffb46d])
    box(x,8+h,0,3,.68,3.77,pearl)
    for(let a=0;a<3;a++)box(x,7+h-a*1.82,1.66,.72,1.15,.16,ink)
    box(x,7.95+h,0,3.5,.2,4,wood)
   }
   drum(18,.1,.1,3,wood);cloth([[0,21,0],[3.8,20,0],[0,19,0]],jade);break
  case 'jungle':
   shaft(6,0x37776a);drum(4.4,1.23,4,2,jade,6)
   box(0,9,0,6,5.4,4,0x427369);box(0,8,2,4,1.45,.72,ink)
   for(const d of [-1,1]){
    box(d*1.72,10.3,2,2.16,.86,.71,gold,d*.24)
    drum(7.5,0,.33,1.13,pearl,5,d*1.5,2.39)
    ring(d*3.21,8.8,0,1.03,.26,gold)
   }
   for(let i=-4;i<=4;i++)box(i*.96,13.8,0,.89,8-Math.abs(i),1,i%2?jade:0x49c197,-i*.18)
   box(0,11.63,0,7.44,.66,4.8,brass);break
  case 'river':
   shaft(6,red);for(let i=0;i<3;i++){
    const y=6+i*4,r=4.7-i
    drum(y-1,2,2,4,red);posts(y,r*.62,2,wood)
    drum(y-1,1.1,r*.77,1,jade)
    radial(8,()=>{box(0,y+1.88,r*.78,.33,.32,2.7,gold);orb(0,y+2,r,.36,red)})
    cap(y+2,r,2,jade)
   }
   drum(18,.2,0,3,gold);break
  case 'fen':
   shaft(8,wood,jade);radial(5,()=>{
    box(0,9.3,2,.22,.22,4.22,wood);box(0,8,4,.13,2.8,.13,ink)
    orb(0,6.51,4,.97,[fire,gold],1.56)
   });orb(0,10,0,2.1,[fire,pearl],1.56);cap(13,3,2.6,0x396456);break
  case 'peaks':
   shaft(8,0x949191,red);gallery(8,4.4,5.8,red);bell(0,8.87,0,2.22)
   drum(14,2.24,2.24,4,pearl);cap(18,3.2,2.3,red)
   for(const d of [-1,1]){box(4*d,13,0,1.56,9,1.66,pearl);drum(17,1.73,0,3,brass,6,4*d)}
   break
  case 'fire':
   shaft(7,ink,fire);drum(5,1.37,5.38,4,ink,12);drum(8.7,5.44,5.44,.54,brass,12)
   radial(8,()=>{box(0,8,4,.36,4,.4,brass);drum(9,.63,0,4.3,fire,6,0,3.65)})
   orb(0,10,0,3,fire,.91);drum(10,2.92,0,8.44,[fire,gold]);break
  case 'sky':
   drum(-1,1.44,.22,18,wood)
   for(let i=-1;i<=1;i++){
    g.push(i*3.52,i?11:15,0,0,i?.63:1,0,-i*.38)
    for(const d of [-1,1]){
     cloth([[0,4,0],[d*3.34,0,.66],[0,-5,0]],d>0?blue:pearl)
     box(1.66*d,0,.3,3.5,.12,.12,gold)
    }
    box(0,0,.04,.13,9,.14,wood);box(0,-6,0,.22,4,.1,red);g.pop()
   }
   flags(11,4,jade);break
  case 'elder':
   shaft(10,wood,0x664132);radial(7,i=>{
    const y=9+i%3*1.83
    box(0,y-2,2,.82,.72,6.1,wood)
    drum(y-2,.49,.23,3,wood,6,0,4)
    orb(0,y+1,4,3.32,i%2?0x41804b:0x78a84f,.87)
    orb(0,y-3,4,.46,gold,1.52)
   });orb(0,14,0,4.72,[0x28634e,0x87b354]);break
  case 'dead':
   shaft(8,0x484252,0x92889f);drum(3.6,1.21,4.26,2.5,ink)
   for(let i=-2;i<=2;i++){
    const h=10-2*Math.abs(i)
    box(i*1.66,6+h/2,0,1.65,h,2.15,ink);drum(6+h,1.23,0,4,0x645784,5,i*1.66)
    box(i*1.66,3.7+h,1.1,.36,2.77,.11,ice)
   }
   ring(0,12,1.39,2.8,.24,0xa28a76);break
  case 'machine':
   shaft(9,ink,brass);box(2,12.35,-.6,.52,6.6,.55,ink,-.7)
   for(const [x,y,r,z] of [[0,10,4.4,0],[4,14.7,1.93,.17],[-4,6.24,1.36,.58]]){
    ring(x,y,z,r,.48,brass);g.push(x,0,0);spoke(16,y,z,i=>{
     box(0,r+.56,0,r*.24,.82,.86,gold);if(i%2===0)box(0,r/2,0,.28,r,.25,brass)
    });orb(0,y,z,1,ink);g.pop()
   }break
  case 'under':
   shaft(8,0x483769,0x9975e9)
   radial(6,i=>{g.push(0,5,1.21,0,1,.38)
    drum(0,.33,1.1,5,0x824ce0,5);drum(5,1.1,0,i%2?3:5,ice,5);g.pop()})
   drum(6,1,2,8,0x9466ff,6);drum(14,2,0,6,ice,6);break
  case 'shire':
   shaft(10,pearl,wood);drum(9,2,2,3,pearl);cap(12,2.8,3,red)
   g.push(0,10,2.26,0,1,0,.54)
   spoke(4,0,0,()=>{box(0,3,0,.22,6,.25,wood);box(.72,3.6,0,1.21,4.37,.16,0xffbc57)})
   orb(0,0,0,.68,red);g.pop();break
  case 'empire':
   shaft(7,pearl,brass);drum(5,1.2,4.62,2,pearl)
   for(let i=-2;i<=2;i++)drum(7,.8,.65,i===2?3:6,pearl,10,i*1.84)
   box(-.92,13,0,7.8,1,2.5,brass);sun(15.1,0,1.79);break
  case 'giant':
   drum(-1,1.6,1.42,14,wood);gallery(10,4.53,3.4,0x558549)
   radial(6,()=>{box(0,7.6,2.7,.4,.4,4.6,wood);drum(7.6,.48,.29,3,wood,6,0,4)})
   orb(0,17,0,4.49,[0x3b794a,0x93ba59],.77);break
  case 'bright':
   shaft(13,pearl,blue)
   for(let i=0;i<3;i++)drum(3+i*3,1.46-i*.09,1.42-i*.09,1.17,blue)
   drum(11,1.3,3,2,blue);posts(13,2.54,3.36,pearl);orb(0,14.6,0,1.5,gold)
   cap(16.3,3.4,2.76,blue);break
  case 'market':
   shaft(10,wood,brass);gallery(9,5.28,3.48,red)
   radial(10,i=>{
    box(0,8,4.3,1.96,2,.16,i%2?jade:gold);orb(0,7,4.3,.28,brass,1.6)
   })
   orb(0,14,0,2.76,0x9a3978,1.42);drum(17.7,.19,0,2.5,gold);break
  case 'dream':
   shaft(7,0x7452b0,ice)
   for(let i=0;i<4;i++)g.torus(5.4-i*.58,.19,5,28,{p:[0,11,0],r:[i*.92,i*.53,0],col:i%2?gold:ice})
   orb(0,11,0,2.23,[0x8356d1,0xffbae2]);orb(0,16.36,0,.74,gold);break
  case 'godbones':
   shaft(13,0xc29767,pearl)
   for(let i=0;i<5;i++)for(const d of [-1,1]){
    const r=5.6-i*.68,y=5+i*2
    box(d*r/2,y,0,r+.33,.75,.99,pearl,d*.27)
    box(d*r,y+2.24,0,.48,3.42,.62,pearl,d*.17)
   }
   orb(0,15,0,2.32,pearl,1.3);for(const d of [-1,1])orb(d*.85,15,2,.61,ink)
   break
  case 'hive':
   shaft(8,brass,gold);drum(3.6,1.3,3.3,3.1,brass,6)
   for(const [x,y] of [[0,10],[0,6.3],[0,13.7],[3.2,8.15],[3.2,11.85],[-3.2,8.15],[-3.2,11.85]]){
    g.cyl(2.14,2.14,3,6,{p:[x,y,0],r:[pi/2,0,pi/6],col:[brass,gold]})
    for(const z of [-1.52,1.52]){
     ring(x,y,z,2.1,.25,gold,6);orb(x,y,z,1.28,x?0xb05021:0xffda63)
    }
   }break
  default:throw Error('Unknown civic plan '+key)
  }
 }
}
