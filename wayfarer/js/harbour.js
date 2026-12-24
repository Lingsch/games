// Saltmarrow street furniture. Coordinates below are relative to the market.
import {TAU} from './core.js';
import {great} from './propart.js';
import {TILE} from './atlas.js';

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
  // rocks, bushes and shore pines are the open country's own models; the plain shape stands for them from afar
  let rk=0;const rock=(x,y,z,yaw,w,h=w,big=0)=>{g.push(x0+x,y,z0+z,yaw,[w,h,w]);const k=rk++%5;great(g,big?'n_searock1':k===3?'n_searock0':k%2?'n_rock0':'n_rock1',q=>q.ico(big?1.9:1.3,0,{p:[0,.35,0],s:[1,.62,.92],col:[0x394553,0x8599a2]}),'wild',65);g.pop();};
  const bush=(x,y,z,yaw,w,k=0)=>{g.push(x0+x,y,z0+z,yaw,w);great(g,k?'n_scrub':'n_bush0',q=>q.ico(k?.62:1,0,{p:[0,k?.28:.5,0],s:[1.1,.6,.95],col:[0x2c5d4c,0x74984a]}),'wild',60);g.pop();};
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
      g.push(0,0,0,0,.92+i%4*.055);
      great(g,i%2?'k_tubpine1':'k_tubpine0',g=>{const box=(x,y,z,w,h,d,col,roll=0)=>g.box(w,h,d,{p:[x,y,z],r:[0,0,roll],col}),h=3.4;
      g.cyl(1.09,.89,1,8,{p:[0,.5,0],col:[navy,stone]});g.cyl(1.14,1.14,.19,7,{p:[0,1,0],col:linen});
      box(.19,h*.5,0,.48,h,.48,oak,-.15);
      for(const [a,b,c,r] of [[-.9,-.1,-.2,1.1],[1.1,.2,.34,1.1],[.16,1.2,-.1,1.35]])g.ico(r,0,{p:[a,h+b,c],s:[1,.5,.96],col:[0x124942,0x499368]});},'coast',75);
      g.pop();
    });block(x,z,1.09);
  }
  // High pennants spanning the main approaches
  for(const [x,z,yaw,width] of [[0,37,0,7.2],[0,9,0,9.8],[0,-10,0,7.2],[0,-44,0,8.5],[-38,0,TAU/4,5.7],[38,0,TAU/4,5.7]]){
    at(x,z,yaw,()=>{
      for(const s of [-1,1]){
        const a=s*width;
        g.push(a,0,0,s>0?-TAU/4:TAU/4);great(g,'k_bmast',g=>{const post=(x,y,z,r,h,col)=>g.cyl(r,r,h,7,{p:[x,y,z],col});post(0,3.32,0,.14,6.64,navy);post(0,.5,0,.35,1,stone);post(0,6.52,0,.2,.31,ochre);},'coast',60);g.pop();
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
      great(g,'k_hoist',g=>{const box=(x,y,z,w,h,d,col,roll=0)=>g.box(w,h,d,{p:[x,y,z],r:[0,0,roll],col}),post=(x,y,z,r,h,col)=>g.cyl(r,r,h,7,{p:[x,y,z],col});
      post(0,4.2,0,.4,8.4,oak);
      for(const y of [.5,5.4,7.64])post(0,y,0,.46,.3,navy);
      box(1.5,7.55,0,8,.38,.38,oak);box(1.6,6.05,0,.29,4,.3,oak,-.78);
      box(-1.55,6.72,0,1.25,1.15,1.3,stone);
      post(4.82,6.28,0,.05,2,linen);box(4.82,4.55,0,1.76,1.34,1.56,0xc68c49);},'coast',110);
    });block(x,z,.53);
  }

  // Breakwater stones and salt grass flank the moorings.
  for(const s of [-1,1]){
    for(let j=0;j<28;j++){
      const x=s*(3.9+j*1.96),z=-59.8-.8*Math.sin(j*5.12);
      if(Math.abs(Math.abs(x)-34)<4)continue;
      rock(x,-.15,z,j*2.3,1.12+.2*Math.cos(j*1.7),1.25+.4*Math.cos(j*1.7),0);
    }
    for(let j=0;j<30;j++){
      const a=.13+j*.061,r=57+3*Math.sin(4*j),x=s*r*Math.sin(a),z=r*Math.cos(a);
      if(Math.abs(z)<6||Math.abs(x)<8)continue;
      {const y=yOf(x0+x,z0+z);bush(x,y-.05,z,j,1.15+(j%3)*.16);bush(x+1.5*Math.cos(j),y-.05,z+1.5*Math.sin(j),j*2.1,1.1,1);}
    }
  }
  // Stone margins to the square. They stand a hand's breadth out of the paving, with a face and a worn edge (17.3: they were flat strips of one colour)
  const TONE=[0xaab8c4,0x9eacb8,0xb4bfc6,0x96a5b2],slab=(w,d,k)=>{const c=TONE[(Math.abs(Math.round(k*7))%4)],m=.94+.05*Math.sin(k*2.3);g.box(w*m,.085,d*m,{p:[0,.02,0],col:[0x5c6874,c],tile:TILE.rock,uvS:.55});g.box(w*m-.09,.02,d*m-.09,{p:[0,.071,0],col:c,tile:TILE.rock,uvS:.55});};
  for(const s of [-1,1]){
    for(let k=0;k<18;k++){
      const z=-9.75+k*1.15;
      at(15*s,z,0,()=>slab(.66,1.1,k));
    }
    for(let k=0;k<22;k++){
      const x=-13.12+k*1.25;
      if(Math.abs(x)<4)continue;
      at(x,10*s,0,()=>slab(1.19,.66,k));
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
    {const y=yOf(x0+x,z0+z);for(const k of [-1,1])rock(x+k*1.1,y-.25,z+k*.3*Math.sin(i),i*1.9+k,1.0+.12*Math.sin(i+k),.9+.25*Math.sin(i),0);}
  }
  // The coast changes palette without moving the walkable terrain or waterline.
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const x=s*(59+i*3.6),z=-39+Math.sin(i*.93)*2.3;
      paint(x+x0,z0+z,3.5,6.2,.22,0x89977a,.38,3);
      {const y=yOf(x0+x,z0+z);rock(x,y-.4,z,i*1.7,1.45+.2*Math.sin(i),1.5+.55*Math.sin(i*1.84),1);rock(x+2.4*Math.cos(i),y-.2,z+2.2*Math.sin(i),i*2.9,1.15,1.1+.3*Math.cos(i),0);bush(x-1.9*Math.cos(i),y,z-1.9*Math.sin(i),i,1.2);}
      block(x,z,2.64);
    }
    for(let i=0;i<11;i++){
      const a=.26+i*.111,r=65+8*Math.sin(i*1.9+s);
      const x=s*Math.sin(a)*r,z=Math.cos(a)*r;
      if(Math.abs(z)<12)continue;
      paint(x+x0,z0+z,4,4,a,0x779757,.12,3);
      {const y=yOf(x0+x,z0+z),k=(1+(i%4)*.13);g.push(x0+x,y,z0+z,i*2.2+s,k);great(g,i%2?'n_seapine1':'n_seapine0',q=>{q.cyl(.12,.3,4,6,{p:[.7,2,0],r:[0,0,-.3],col:0x634631});q.ico(1.5,0,{p:[1.5,4.1,0],s:[1.1,.42,1],col:[0x144848,0x5cae84]});q.ico(1.1,0,{p:[2.1,3.2,.4],s:[1.1,.4,1],col:[0x144848,0x4a9a78]});},'wild',80);g.pop();rock(x+.9,y-.2,z+.7,i,.62,.55,0);bush(x-1,y-.02,z+.3,i*3,1.1,1);block(x,z,1.0);}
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
      for(let i=start;i<end;i+=1.6)at(s*x,i,0,()=>slab(.4,1.51,i));
    }
  }
}
