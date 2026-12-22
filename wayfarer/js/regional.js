// Local coordinates, street facing +Z. Variants use the lot index so the
// procedural stream, town layout and save data are independent of art edits.
const wood=0x513327, brass=0xe7a33e, ivory=0xffedc1, blue=0x246093, night=0x272236;
export function regional(g,zone,w,h,village,index,roof) {
  const side=index%2?1:-1, v=index%3, z=w*.4, trim=village?wood:brass;
  const box=(x,y,d,width,height,depth,col,rz=0,rx=0)=>g.box(width,height,depth,{p:[x,y,d],col,r:[rx,0,rz]});
  const ring=(x,y,d,r,col,n=8)=>g.torus(r,.085,4,n,{p:[x,y,d],col});
  const stripe=(y,d,width,c)=>box(0,y,d,width,.14,.17,c);
  function awning(y,d,c,n=5){
    const b=w*.78/n;
    for(let i=0;i<n;i++) box((i-(n-1)/2)*b,y,d+.36,b,.11,.96,i%2?ivory:c,0,.26);
  }
  function frame(y,d,c){
    for(const a of [-1,1])box(.59*a,y/2,d,.16,y,.18,c);
    stripe(y,d,1.52,c);
  }
  // Hillside roads expose the side and rear elevations of the houses.
  if(!village&&['frost','godbones','peaks','sands','bright','canyon','market','shire','dead','river','fen','isles'].includes(zone)){
    const long=zone==='frost'||zone==='godbones',raised=zone==='isles'||zone==='fen';
    const trim=zone==='bright'?blue:zone==='river'?0x982f24:zone==='canyon'?0x7a4130:wood;
    const height=raised?2.79:long?1.16:1.36;
    for(let side=1;side<=3;side++){
      g.push(0,0,0,Math.PI*.5*side);
      const face=(side===2?(long?.35:.4):(long?.65:.5))*w;
      const span=(side===2?(long?.65:.5):(long?.35:.4))*w;
      box(0,height-.68,face,span*2.03,.112,.13,trim);
      for(const i of [-1,1]){
        const x=i*span*.49;
        box(x,height,face+.035,.76,.92,.13,trim);
        box(x,height,face+.11,.51,.69,.045,index%3===0?0xffce78:0x475364);
        box(x,height+.49,face+.14,.92,.11,.41,trim);
      }
      g.pop();
    }
  }
  switch(zone){
    case 'frost':
      for(const a of [-1,1])box(w*.49*a,h*.7+w*.18,0,.16,.2,w*.84,ivory,0,.12);
      frame(1.66,w*.35+.06,wood); break;
    case 'storm':
      for(const a of [-1,1])box(a*w*.48,w*.27,0,.15,w*.62,.19,wood,a*.19);
      stripe(w*.51,0,w*1.49,brass); frame(1.54,w*.262,wood);break;
    case 'isles': case 'fen':
      box(0,2.44,z+.04,1,1.7,.11,night);stripe(3.35,z+.09,1.47,wood);
      box(0,1.59,z,1.86,.14,.72,wood);
      for(const a of [-1,1]){
        box(a*w*.4,.9,w*.3,.3,.15,.3,zone==='isles'?ivory:0x4e7051);
        box(a*w*.32,2.74,z+.1,.45,.56,.2,zone==='fen'?0xffb243:blue);
        box(a*w*.32,3.07,z+.1,.64,.13,.39,wood);
      }
      if(zone==='fen')box(0,3.46,z+.25,w,.14,1.15,0x677346,0,.25);
      break;
    case 'plains':
      g.cyl(w*.514,w*.518,.18,10,{p:[0,h*.52,0],col:roof});
      frame(1.57,w*.51,trim);break;
    case 'sands':
      awning(2.07,z,roof);for(const a of [-1,1])box(a*w*.45,h+.16,0,.23,.38,z*2,ivory);break;
    case 'canyon':
      for(let i=0;i<5;i++)box((.24+i*.053)*w,h*(i+.5)/10,z+.12,.25,h*(i+1)/5,.42,0xb86b46);
      awning(2,z,0x934b36,3);break;
    case 'jungle':
      for(let i=0;i<3;i++)stripe(h*(.43+i*.45),z*(1-i*.22),w*(1-i*.22),i===1?brass:0x38614f);
      frame(1.53,z+.08,wood);break;
    case 'river':
      for(const a of [-1,1])box(a*w*.55,h+.14,0,w*.28,.19,w*1.22,roof,a*.28);
      stripe(h-.15,z+.1,w,brass);break;
    case 'peaks':
      for(const a of [-1,1])g.ico(.35,0,{p:[a*w*.38,h*.9+.39,0],s:[1.4,.8,1],col:0x57535a});
      frame(1.7,z+.06,wood);break;
    case 'fire':
      g.cyl(.34,.51,.86,7,{p:[side*w*.27,h*.9+.73,0],col:0x523432});
      g.cyl(.41,.41,.18,7,{p:[side*w*.27,h*.9+1.1,0],col:0xf37530});frame(1.65,w*.53,0x954634);break;
    case 'sky':
      for(const a of [-1,1])box(a*.99,h+2,0,.08,3.7,.08,wood,a*.16);
      box(side*w*.35,h+.7,0,.1,2.1,.1,wood);
      box(side*(w*.35+.35),h+1.53,0,.7,.39,.08,brass);break;
    case 'elder':ring(0,.9,w*.57,.81,wood,12);box(0,.1,w*.56,1.95,.2,.51,0x887e72);break;
    case 'dead':
      for(const a of [-1,1]){box(a*w*.31,1.31,z+.03,.52,1.1,.14,night);box(a*w*.31,1.04,z+.13,.19,.39,.09,ivory);}
      stripe(h*.87,z,w*1.08,night);break;
    case 'machine':ring(0,1,w*.525,.93,brass);g.cyl(.18,.22,h+1.2,6,{p:[side*w*.38,h*.5+.6,0],col:wood});break;
    case 'under':
      for(let i=-2;i<=2;i++)box(i*.41,h*.87,w*.36,.12,1,.2,0xf9c992,-i*.41);
      frame(1.55,w*.37,wood);break;
    case 'shire':awning(2.04,z,0x446043,1);for(const a of [-1,1])box(a*w*.32,.97,z+.69,.13,1.94,.13,wood);break;
    case 'empire':
      stripe(h+.26,w*.37,w*.95,brass);
      for(const a of [-1,1])box(a*w*.4,h+.15,w*.37,.61,.21,.61,ivory);break;
    case 'giant':
      for(const a of [-1,1])box(a*w*.32,h*1.04,w*.32,.14,h*.44,.18,wood,-a*.5);
      box(0,h*1.21,z,w*.86,.16,.91,wood);break;
    case 'bright':
      for(let i=0;i<3;i++)box(-w*.33,.11+i*.22,z+.44-i*.18,.96,.22,.39,blue);
      stripe(h,z,w,blue);frame(1.88,z+.1,blue);break;
    case 'market':awning(2.08,z,[0xc14b31,0x227076,0xb27623][v],7);
      for(const a of [-1,1])box(a*w*.31,.93,z+.19,w*.28,.13,.54,wood);break;
    case 'dream':
      ring(side*w*.24,1.22+v*.2,w*.365,.36,0xa27bdd);
      box(-side*w*.26,h+2.27+v*.27,0,1.22,1.04,1.22,0xc49aee,.25);
      box(-side*w*.26,h+2.27+v*.27,.62,.45,.44,.09,ivory,.25);break;
    case 'godbones':
      for(const a of [-1,1])for(const d of [-1,1])box(a*w*.44,h*.72,d*w*.36,.24,h*1.57,.21,ivory,a*.45);
      frame(1.77,w*.365,ivory);break;
    case 'hive':
      ring(0,1.05,w*.47,.98,wood,6);
      g.cyl(w*.51,w*.51,.22,6,{p:[0,h*1.16,0],col:0x8b4922});break;
  }
}
export function shelter(g,x,y,z,yaw,color,i) {
  g.push(x,y,z,yaw);
  const height=2.1+i*.17;
  g.cone(1.6,height,6,{p:[0,height/2,0],col:[color,ivory]});
  g.cone(.59,height*.37,6,{p:[0,height*.83,0],col:color});
  g.poly([[-.44,0,1.46],[.44,0,1.46],[0,1.41,1.62*(1-1.41/height)+.1]],{col:night,ds:1});
  g.pop();
}

// A settlement's highest roof doubles as a distant orientation point.
// All details remain over their own lots. No new ground collisions.
export function crown(g,k,i,w,h,c,model=false){
  const B=(x,y,z,a,b,d,col,rz=0)=>g.box(a,b,d,{p:[x,y,z],r:[0,0,rz],col});
  const C=(x,y,z,t,b,d,col,n=8)=>g.cyl(t,b,d,n,{p:[x,y,z],col});
  const mast=(x,top,col)=>{C(x,top/2,0,.08,.16,top,wood,6);
    g.poly([[x,top,0],[x+1.83,top-.39,.2],[x,top-1,0]],{col,ds:1});};
  const spire=(y,base,top,col,n=6)=>{C(0,y/2,0,base*.82,base,y,ivory,n);
    C(0,y,0,base*1.1,base*1.1,.36,brass,n);C(0,y+top/2,0,.065,base*1.18,top,col,n);};
  const key=i===5,secondary=i%6===2;
  if(k==='hive'){
    if(model)return;
    const wax=[0xffc739,0xed8228,0xffec8f,0x864025][i%4];
    for(let t=0;t<(key?4:secondary?2:1);t++){
      const r=w*(.38-t*.065),y=h*1.2+.79+t*1.27;
      C(0,y,0,r,r,1.35,wax,6);C(0,y+.65,0,r*1.08,r*1.08,.22,wood,6);
      C(0,y+.77,0,r*.77,r*.77,.13,brass,6);
    }
    return;
  }
  if(k==='market'){
    const cloth=[0xce3934,0x19948b,0xd88018,0x493164,0x366cab][i%5];
    const z=w*.4;
    if(!model)for(let t=-3;t<=3;t++)B(t*w/7,2.3,z+.85,w/7,.14,1.8,t%2?ivory:cloth);
    if(!model)for(const s of [-1,1])B(s*w*.44,1.13,z+1.58,.1,2.25,.1,wood);
    if(!key&&i%3===0)mast(-.66,h+3.4,cloth);
  }
  if(k==='machine'&&i%2===0)for(let j=0;j<=i%3;j++){
    const y=h+1.7+j*.65;
    C(j-.95,y-.93,0,.31,.38,2.21,0x384655);
    C(j-.95,y+.18,0,.41,.41,.24,brass);
  }
  if(k==='river'&&!key&&secondary&&!model){
    B(0,h+1,0,2,1.1,2,0xb83e26);C(0,h+2,0,.18,2.3,1,0x155555,4);
  }
  if(!key||model)return;      // the modelled great house has banners at its door instead (farland.js, hut)
  switch(k){
    case 'frost':
    case 'godbones':
      for(const s of [-1,1])for(const t of [-1,1])C(s*2.36,5.1,t*1.95,.06,.52,k==='frost'?4.5:8.3,ivory);
      if(k==='frost')mast(0,9.6,0xb7322b);
      else g.torus(2,.24,5,16,{p:[0,7.6,0],col:ivory});break;
    case 'storm':case 'isles':
      C(0,5,0,.16,.26,10,wood);
      for(const y of [7,9.6])B(0,y,0,4.9,.17,.15,wood);
      g.poly([[-2.3,9.6,0],[2.3,9.6,0],[1.74,7,.43],[-1.74,7,.43]],{col:k==='storm'?0x963d37:ivory,ds:1});break;
    case 'plains':for(let j=-1;j<=1;j++)mast(j*1.65,10-Math.abs(j)*1.6,j?c:brass);break;
    case 'sands':spire(8.4,1.47,2.2,blue);g.sph(1.65,10,6,{p:[0,8.88,0],col:blue});break;
    case 'canyon':for(let j=0;j<3;j++)B(0,6.2+j*1.65,0,3.48-j*.7,1.8,3.48-j*.7,j===1?0x994627:0xde9654);break;
    case 'jungle':for(let j=0;j<4;j++)B(0,5+j,0,3.75-j*.7,1,3.75-j*.7,j%2?brass:0x17644e);break;
    case 'river':for(let j=0;j<3;j++){B(0,7+1.62*j,0,2.25-j*.3,1.7,2.25-j*.3,0xbc4324);C(0,8+j*1.62,0,.25,3.8-j*.7,1,0x144346,4);}break;
    case 'fen':spire(8,1,2.5,0x3f604a);g.sph(1.26,8,5,{p:[0,8,0],col:0x9afdc2,glow:1});break;
    case 'peaks':case 'dead':spire(7.5,1.92,k==='dead'?6:3.3,k==='dead'?night:0x7f3626,4);break;
    case 'fire':case 'machine':
      for(let j=-1;j<=1;j++){const y=10-Math.abs(j)*2;C(j*1.56,y/2,0,.63,.92,y,night);C(j*1.56,y,0,.74,.74,.65,k==='fire'?0xff6020:brass);}break;
    case 'sky':case 'dream':
      for(const j of [-1,1]){B(j*1.75,7,0,.1,6,.1,ivory);g.ico(1.23,1,{p:[j*1.75,10.2,0],s:[1,1.55,1],col:k==='sky'?brass:0xc690ff});}break;
    case 'elder':case 'giant':
      C(0,5,0,.54,1.02,10,wood);
      for(const a of [-1,0,1])g.ico(1.88,1,{p:[a*1.57,(k==='giant'?14:8)-Math.abs(a)*1.77,0],s:[1,1.66,1],col:a?0x407341:0x7ba542});break;
    case 'under':for(const s of [-1,0,1])g.ico(1.12,0,{p:[s*1.52,7-Math.abs(s),0],s:[1,3.8,1],col:s?0x8dcdfd:0xb284ff});break;
    case 'shire':spire(7.3,1.44,2.55,0x824831);
      for(let j=0;j<4;j++){g.push(0,7.2,1.98,0,1,0,j*1.571+.5);B(0,1.52,0,.44,3.08,.15,ivory);g.pop();}break;
    case 'empire':C(0,4,0,1.52,1.83,8,ivory);C(0,8,0,2.18,2.18,.5,brass);g.sph(2.03,10,6,{p:[0,8.23,0],col:0x458e84});break;
    case 'bright':spire(9,1.6,1.2,blue);C(0,8,0,1.49,1.49,1,blue);break;
    case 'market':spire(8,1.3,2.55,0xb53836);mast(0,12.12,brass);break;
  }
}
