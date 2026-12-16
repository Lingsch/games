// Saltmarrow street furniture. Coordinates below are relative to the market.
import {TAU} from './core.js';

const navy=0x203954, sea=0x217e83, ochre=0xecab41, linen=0xffedc8, red=0xbd4433, stone=0xb3c0c6, oak=0x825038;
export function fountain(g){
  const band=(y,rt,rb,h,col)=>g.cyl(rt,rb,h,12,{p:[0,y,0],col});
  band(.2,1.31,1.35,.4,navy);band(.62,1.31,1.14,.48,stone);
  band(.89,1.34,1.34,.12,linen);band(.96,1.19,1.19,.05,0x42bcce);
  band(1.49,.27,.49,1.1,sea);band(2,.85,.34,.4,stone);band(2.22,.85,.82,.13,ochre);
  band(2.29,.76,.76,.04,0x42bcce);band(2.71,.13,.34,.87,sea);
  g.ico(.35,1,{p:[0,3.23,0],s:[1,1.36,1],col:ochre});
  for(let j=0;j<6;j++){
    g.push(0,0,0,j*TAU/6);
    g.box(.12,1.38,.12,{p:[0,1.61,.93],r:[-.21,0,0],col:0x85dcde});
    g.box(.31,.31,.1,{p:[0,.56,1.24],r:[0,0,.785],col:sea});g.pop();
  }
}

export function booth(g,c){
  g.box(2.81,.94,1.24,{p:[0,.47,0],col:[oak,0xbe864e]});
  for(const s of [-1,1])for(const t of [-1,1])g.box(.13,2.66,.13,{p:[s*1.29,1.33,t*.55],col:navy});
  for(let i=-3;i<=3;i++){
    const col=i%2?c:linen,x=i*.51;
    for(const s of [-1,1])g.box(.514,.13,1.27,{p:[x,2.86,s*.51],r:[s*.56,0,0],col});
    g.poly([[x-.26,2.56,1.03],[x+.26,2.56,1.03],[x,2.14,1.03]],{ds:1,col});
  }
  for(let j=-1;j<=1;j++){
    const x=j*.81;
    g.box(.76,.16,1,{p:[x,1,0],col:oak});
    for(let i=-1;i<=1;i++)g.ico(.15,0,{p:[x+i*.22,1.16,0],s:c===navy?[.72,.64,2.64]:[1,1.2,1.14],col:c===navy?0x84c1cb:[0xe15339,0xf3af42,0x8eb342][j+1]});
  }
}

export function dressHarbour(g,cell,x0,z0,yOf,paint,create,mesh){
  const at=(x,z,yaw,fn)=>{g.push(x0+x,yOf(x0+x,z0+z),z0+z,yaw);fn();g.pop();};
  const box=(x,y,z,w,h,d,col,roll=0)=>g.box(w,h,d,{p:[x,y,z],r:[0,0,roll],col});
  const post=(x,y,z,r,h,col)=>g.cyl(r,r,h,7,{p:[x,y,z],col});
  const block=(x,z,r)=>cell.col.add({x:x+x0,z:z+z0,r});
  for(const [x,z,w,d,c] of [[0,0,5,53,0xb6b6ae],[0,-1,53,3.4,0xb6b6ae],[0,-49,51,6.2,0x85969d],[0,0,15,10,0xd1c4a8],[0,23,34,2.7,0xc6beab],[0,-29,40,2.6,0xacb5b8],[-12,-39,2.6,14,0xabb4b2],[12,-39,2.6,14,0xabb4b2]])paint(x+x0,z+z0,w,d,0,c,1,1.3);
  // Inlaid wind rose, centered on the square between the existing entrances
  at(0,0,0,()=>{
    g.cyl(4.4,4.4,.042,24,{p:[0,.012,0],col:navy});
    g.cyl(4.18,4.18,.044,24,{p:[0,.025,0],col:linen});
    for(let i=0;i<8;i++){
      g.push(0,.061,0,i*TAU/8);
      const r=i%2?2.49:4;
      for(const s of [-1,1])g.poly([[0,0,0],[s*.65,0,.87],[0,0,r]],{col:s===1?sea:navy,ds:1});
      g.pop();
    }
    post(0,.072,0,.58,.034,ochre);
  });
  // Squat coastal pines, planted in stone tubs
  for(const [i,[x,z]] of [[-20,-9],[20,-7],[-20,7],[20,6],[-9,27],[9,27],[-32,31],[24,33],[-30,-25],[30,-26],[-46,-10],[46,-10],[-10,43],[10,43],[-39,11],[39,11]].entries()){
    at(x,z,i*2.41,()=>{
      const h=3.25+i%4*.48;
      g.cyl(1.09,.89,1,8,{p:[0,.5,0],col:[navy,stone]});post(0,1,0,1.14,.19,linen);
      box(.19,h*.5,0,.48,h,.48,oak,-.15);
      for(const s of [-1,1])box(.41+s*.58,h-.45,0,.28,1.94,.27,oak,-s*.82);
      for(const [a,b,c,r] of [[-1,0,-.2,1.64],[1.49,.44,.34,1.89],[.16,1.64,-.29,2.23],[1,2.39,0,1.27]]){
        g.ico(r,0,{p:[a,h+b,c],s:[1,.72,.96],col:[0x124942,i%3===0?0x80a948:0x499368]});
      }
    });block(x,z,1.09);
  }
  // High pennants spanning the main approaches
  for(const [x,z,yaw,width] of [[0,37,0,7.2],[0,9,0,9.8],[0,-10,0,7.2],[0,-44,0,8.5],[-38,0,TAU/4,5.7],[38,0,TAU/4,5.7]]){
    at(x,z,yaw,()=>{
      for(const s of [-1,1]){
        const a=s*width;
        post(a,3.32,0,.15,6.64,navy);post(a,.5,0,.35,1,stone);post(a,6.52,0,.27,.31,ochre);
        block(x+Math.cos(yaw)*a,z-Math.sin(yaw)*a,.34);
      }
      const px=i=>width*(i/7-1),py=i=>5.16+1.21*((i-7)/7)**2;
      for(let j=0;j<14;j++){
        const a=px(j),b=px(j+1),h=py(j),k=py(j+1);
        box((a+b)/2,(h+k)/2,0,Math.hypot(b-a,k-h)+.02,.067,.068,navy,Math.atan2(k-h,b-a));
        g.poly([[a+.06,h,0],[b-.06,k,0],[(a+b)/2,(h+k)/2-.93,0]],{col:[red,linen,sea,ochre,navy][j%5],ds:1});
      }
    });
  }
  // Two dock hoists, with the loads above walking height
  for(const s of [-1,1]){
    const x=s*29,z=-54;
    at(x,z,s===1?0:Math.PI,()=>{
      post(0,4.2,0,.4,8.4,oak);
      for(const y of [.5,5.4,7.64])post(0,y,0,.52,.58,navy);
      box(1.46,7.53,0,7.7,.41,.42,oak);box(1.53,6.05,0,.31,4.3,.36,oak,-.78);
      box(-1.46,6.98,0,1.4,1.33,1.44,navy);
      post(4.82,6.28,0,.077,2.6,navy);box(4.82,4.77,0,1.82,1.46,1.61,0xc68c49);
      for(const a of [-.64,.64])box(4.82+a,4.77,0,.15,1.54,1.67,navy);
    });block(x,z,.53);
  }

  // Breakwater stones and salt grass flank the moorings.
  for(const s of [-1,1]){
    for(let j=0;j<28;j++){
      const x=s*(3.9+j*1.96),z=-59.8-.8*Math.sin(j*5.12);
      if(Math.abs(Math.abs(x)-34)<4)continue;
      g.ico(1.48,0,{p:[x0+x,.62,z0+z],s:[1.44,1.2+.47*Math.cos(j*1.7),.9],r:[0,j,0],col:[0x394553,0x8599a2]});
    }
    for(let j=0;j<30;j++){
      const a=.13+j*.061,r=57+3*Math.sin(4*j),x=s*r*Math.sin(a),z=r*Math.cos(a);
      if(Math.abs(z)<6||Math.abs(x)<8)continue;
      at(x,z,j,()=>{
        g.ico(1,0,{p:[0,.22,0],s:[1.83,.72,1.35],col:[0x285f50,0x97af48]});
        for(const k of [-1,1])g.ico(.86,0,{p:[k,.61,.15],s:[1,j%3===0?1.52:.81,1],col:[0x2c5d4c,0x568848]});
      });
    }
  }
  // Stone margins to the square, flush with the walking surface
  for(const s of [-1,1]){
    for(let k=0;k<18;k++){
      const z=-9.75+k*1.15;
      at(15*s,z,0,()=>box(0,.016,0,.66,.048,1.1,k%3===0?stone:0x939898));
    }
    for(let k=0;k<22;k++){
      const x=-13.12+k*1.25;
      if(Math.abs(x)<4)continue;
      at(x,10*s,0,()=>box(0,.017,0,1.19,.044,.66,k%3===0?stone:0x939898));
    }
  }
  // Cargo groups clear of the clickable containers
  for(const [x,z] of [[-39,-51],[40,-51],[-16,-44],[17,-44]]){
    const original=g;if(create)g=create();
    at(x,z,.24,()=>{
      for(const [a,b] of [[-.68,0],[.68,0],[.22,1.24]]){
        box(a,b+.62,0,1.26,1.24,1.28,[0x8e512d,0xc28b52]);
        for(const k of [-1,1])box(a+k*.46,b+.62,0,.12,1.27,1.31,navy);
        box(a,b+.62,.66,.13,1.32,.07,oak,.73);
      }
    });
    if(create){
      const key=({'-39':'wharf_west','40':'wharf_east','-16':'salt_load','17':'cloth_load'})[x];
      const base=mesh(g);cell.shoreBase[key]=base;cell.group.add(base);g=original;
    }
    cell.col.add({x:x+x0,z:z+z0,hw:1.34,hd:.72,yaw:.24});
  }
  // A band of damp sand under the boards, with a broken line of shale.
  paint(x0,z0-63,58,5.65,0,0xc7b593,1,1.25);
  for(let i=-18;i<=18;i++){
    const x=i*3.12;
    if(Math.min(Math.abs(x),Math.abs(Math.abs(x)-34))<3.3)continue;
    const z=-62.5+1.4*Math.sin(i*3.71);
    at(x,z,i*.68,()=>{
      for(const k of [-1,1])g.ico(1.51,0,{p:[k*.82,.16,0],s:[1.23,.75+.24*Math.sin(i),.91],r:[.3,i,.12],col:[0x374757,0x88939c]});
    });
  }
  // The coast changes palette without moving the walkable terrain or waterline.
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const x=s*(59+i*3.6),z=-39+Math.sin(i*.93)*2.3;
      paint(x+x0,z0+z,3.5,6.2,.22,0x89977a,.38,3);
      at(x,z,i*.63,()=>{
        for(let j=0;j<3;j++){
          const h=1.6+1.15*Math.sin(i*1.84+j*.8);
          g.cyl(1.33,1.87,h+2,6,{p:[(j-1)*1.58,h/2-1,-j*.58],r:[.12,0,.12*s],col:[0x38495c,0x839599],flat:1});
        }
        for(let j=-1;j<=1;j++)g.ico(.89,0,{p:[j,1.14,.76],s:[1.6,.71,1.13],col:[0x3e614b,0x849c50]});
      });
      block(x,z,2.64);
    }
    for(let i=0;i<11;i++){
      const a=.26+i*.111,r=65+8*Math.sin(i*1.9+s);
      const x=s*Math.sin(a)*r,z=Math.cos(a)*r;
      if(Math.abs(z)<12)continue;
      paint(x+x0,z0+z,4,4,a,0x779757,.12,3);
      at(x,z,s*1.55,()=>{
        const h=4+i%4;
        box(0,h*.45,0,.62,h*1.18,.58,0x634631,.14);
        for(let k=0;k<3;k++){
          const y=h*(.66+k*.24),radius=h*(.46-.083*k);
          g.cyl(.1,radius,h*.62,7,{p:[-.16*k,y,0],r:[0,k*.54,.16],col:[0x144848,k===2?0x62a470:0x398278],flat:1});
        }
        for(const k of [-1,1])g.ico(1.21,0,{p:[k,.21,0],s:[1.44,.91,1.1],col:[0x394b54,0x8e9c90]});
      });block(x,z,1.37);
    }
    for(const x of [6,15,24,44,51]){
      const z=-56;
      at(s*x,z,0,()=>{
        for(let j=0;j<6;j++){
          const a=j*TAU/6;
          g.cone(.18,.87+.27*Math.cos(j*3),4,{p:[.34*Math.cos(a),.34,.38*Math.sin(a)],r:[.39*Math.sin(a),0,-.46*Math.cos(a)],col:[0x497453,0xd4bf73],sway:.05});
        }
      });
    }
    // Short runs of curb stones lead to the quay and define a clear cart lane.
    for(const [start,end,x] of [[-52,-38,4.4],[19,45,4.4],[-10,10,5.25]]){
      for(let i=start;i<end;i+=1.6)at(s*x,i,0,()=>box(0,.016,0,.4,.045,1.51,i%3<1?0x879498:0xa7aeac));
    }
  }
}
