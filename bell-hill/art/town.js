import * as T from '../vendor/three.module.min.js';

// All town pieces are baked once, in world space. No object per brick, shrub or tile.
export function makeTown(scene){
  let seed=721;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const pi=Math.PI, tau=2*pi,{sin,cos}=Math;
  const group=new T.Group(); group.name='Bell Hill • market';scene.add(group);
  function surface(n){
    const c=document.createElement('canvas'); c.width=c.height=n;
    return c.getContext('2d',{alpha:false});
  }
  function map(ctx){
    const t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping; return t;
  }
  function layer(m){
    const p=[],colors=[],uv=[];
    return {p,colors,uv,m,finish(){
      const g=new T.BufferGeometry();
      for(const [attr,arr,size] of [['position',p,3],['color',colors,3],['uv',uv,2]])
        g.setAttribute(attr,new T.Float32BufferAttribute(arr,size));
      g.computeVertexNormals();g.computeBoundingSphere();
      const out=new T.Mesh(g,m);out.name='Bell Hill / '+m.name;
      out.matrixAutoUpdate=false;group.add(out);
    }};
  }
  const solid=layer(new T.MeshLambertMaterial({name:'painted town',vertexColors:true,side:T.DoubleSide}));
  // The follow camera may move behind the stalls at the outer wall. Cull only
  // decorations on the camera's side of the square, never the walkable ramps.
  solid.m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 plaza;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n plaza=position.xz;');
    shader.fragmentShader='varying vec2 plaza;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        vec2 outside = step(vec2(24.02), abs(cameraPosition.xz));
        vec2 sameSide = outside * sign(cameraPosition.xz) * plaza;
        if(max(sameSide.x,sameSide.y)>24.15 && length(plaza-cameraPosition.xz)<9.) discard;`);
  };
  let tx=0,tz=0,cs=1,sn=0;
  function at(x,z,a=0){tx=x;tz=z;cs=cos(a);sn=sin(a)}
  function pt(x,y,z){return [tx+x*cs+z*sn,y,tz+z*cs-x*sn]}
  const swatches=new Map();
  function color(s){if(!swatches.has(s))swatches.set(s,new T.Color(s));return swatches.get(s)}
  function tri(a,b,c,col,l=solid,ua=0,va=0,ub=1,vb=0,uc=1,vc=1){
    const {r,g,b:blue}=color(col);
    for(const v of [a,b,c]){l.p.push(v[0],v[1],v[2]);l.colors.push(r,g,blue)}
    l.uv.push(ua,va,ub,vb,uc,vc)
  }
  function quad(a,b,c,d,col,l=solid,u0=0,v0=0,u1=1,v1=1){
    tri(a,b,c,col,l,u0,v0,u1,v0,u1,v1);
    tri(c,d,a,col,l,u1,v1,u0,v1,u0,v0)
  }
  function box(x,y,z,w,h,d,col){
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;
    const a=pt(x0,y0,z1),b=pt(x1,y0,z1),c=pt(x1,y1,z1),e=pt(x0,y1,z1);
    const f=pt(x0,y0,z0),g=pt(x1,y0,z0),i=pt(x1,y1,z0),j=pt(x0,y1,z0);
    quad(a,b,c,e,col);quad(g,f,j,i,col);quad(f,a,e,j,col);quad(b,g,i,c,col);
    quad(e,c,i,j,col);quad(f,g,b,a,col)
  }
  function panel(x,y,z,w,h,c,l=solid){
    quad(pt(x-w/2,y-h/2,z),pt(x+w/2,y-h/2,z),pt(x+w/2,y+h/2,z),pt(x-w/2,y+h/2,z),c,l)
  }
  function taper(x,y,z,lo,hi,h,c,n=7){
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n;
      const u=pt(x+lo*sin(a),y,z+lo*cos(a)),v=pt(x+lo*sin(b),y,z+lo*cos(b));
      if(hi>0){
        const w=pt(x+hi*sin(b),y+h,z+hi*cos(b)),r=pt(x+hi*sin(a),y+h,z+hi*cos(a));
        quad(u,v,w,r,c);tri(r,w,pt(x,y+h,z),c)
      }else tri(u,v,pt(x,y+h,z),c)
    }
  }
  function line(x,y,z,X,Y,Z,r,c){
    const a=new T.Vector3(...pt(x,y,z)),b=new T.Vector3(...pt(X,Y,Z)),axis=b.clone().sub(a).normalize();
    const u=axis.clone().cross(Math.abs(axis.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r);
    const v=axis.clone().cross(u);
    const end=(p,t)=>p.clone().addScaledVector(u,cos(t)).addScaledVector(v,sin(t)).toArray();
    for(let i=0;i<4;i++)quad(end(a,i*pi/2),end(a,(i+1)*pi/2),end(b,(i+1)*pi/2),end(b,i*pi/2),c)
  }
  // Cobbles share the same hand-cut edges and warm highlights on all slopes.
  function pave(n,cols,rows,base,stones){
    const c=surface(n); c.fillStyle=base;c.fillRect(0,0,n,n);
    const w=n/cols,h=n/rows;const jitter=()=>rand()*.11-.055;
    for(let j=0;j<rows;j++){
      const offset=j%2?.5:0;
      for(let i=-1;i<=cols;i++){
        const x=(i+offset)*w,y=j*h,k=.10+rand()*.1;
        const shape=[[k,.05],[1-k,.04],[.98,k],[.98,1-k],[1-k,.96],[k,.96],[.02,1-k],[.02,k]]
          .map(([u,v])=>[x+(u+jitter()*.4)*w,y+(v+jitter()*.45)*h]);
        c.beginPath();shape.forEach(([a,b])=>c.lineTo(a,b));c.closePath();
        c.fillStyle=pick(stones);c.fill();
        const edge=(start,count,col,sz)=>{
          c.beginPath(); for(let t=start;t<=start+count;t++)c.lineTo(...shape[t%8]);
          c.strokeStyle=col;c.lineWidth=h*sz;c.lineJoin='round';c.stroke()
        };
        edge(2,4,'rgba(71,40,55,.19)',.067);edge(6,4,'rgba(255,234,186,.38)',.057);
        c.fillStyle=rand()>.5?'rgba(255,227,190,.11)':'rgba(69,36,38,.066)';
        for(let k=0;k<8;k++) c.fillRect(x+w*(.18+rand()*.56),y+h*(.22+rand()*.56),w*rand()*.16,h*rand()*.11);
      }
    }
    return map(c)
  }
  const paving=layer(new T.MeshLambertMaterial({name:'limestone',map:pave(768,18,25,'#867272',['#c4ada0','#c8b0a1','#ceb9ad','#bfa79b','#c6b09f','#c7ada0','#cfb8a2','#bba59e']),vertexColors:true,side:T.DoubleSide}));
  // A low-resolution wash of colored light keeps the ground from looking tiled.
  const tone=(x,z)=>{
    const distance=Math.max(Math.abs(x),Math.abs(z));
    const d=Math.min(1,Math.max(0,(distance-19)/7));
    const k=.86+.087*sin(x*.48+z*.15)+.038*cos(z*.80-x*.6);
    return new T.Color().setRGB(k*(1-.42*d),k*.94*(1-.32*d),k*.92*(1-.15*d))
  }
  const grid=2;
  for(let x=-34;x<34;x+=grid)for(let z=-34;z<34;z+=grid){
    quad(pt(x,0,z+grid),pt(x+grid,0,z+grid),pt(x+grid,0,z),pt(x,0,z),0xffffff,paving,x/11,-(z+grid)/11,(x+grid)/11,-z/11);
    for(let j=0;j<6;j++){
      const i=paving.p.length-18+j*3, tint=tone(paving.p[i],paving.p[i+2]);
      paving.colors[i]=tint.r;paving.colors[i+1]=tint.g;paving.colors[i+2]=tint.b;
    }
  }
  const shade=layer(new T.MeshBasicMaterial({name:'cool shadows',vertexColors:true,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  function shadow(x1,z1,x2,z2,dx,dz,col=0x26162f){
    const P=(x,z)=>pt(x,.014,z);
    quad(P(x1,z1),P(x2,z2),P(x2+dx,z2+dz),P(x1+dx,z1+dz),col,shade)
  }
  function disc(x,y,z,rad,inner,c,n=52){
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const p=(r,t)=>pt(x+r*cos(t),y,z+r*sin(t));
      quad(p(inner,a),p(inner,b),p(rad,b),p(rad,a),c)
    }
  }
  // A stone compass is an orientation point even when the tower is off screen.
  disc(0,.014,0,4.9,4.65,0x996b5b);disc(0,.015,0,4.62,4.48,0xe6c087);
  disc(0,.014,0,1.3,.94,0xa0745d);
  for(let j=0;j<16;j++){
    const a=j*pi/8,r=j%2?2.8:4.35;
    const P=(t,s)=>pt(cos(t)*s,.012,sin(t)*s);
    tri(P(a-.17,1.28),P(a,r),P(a,1.28),0xb88168);
    tri(P(a,1.28),P(a,r),P(a+.17,1.28),0xf7d69c)
  }
  const wall=layer(new T.MeshLambertMaterial({name:'cut masonry',map:pave(512,8,12,'#79605e',['#b98e75','#b89983','#cfa98f','#c89e81','#ad8a79']),vertexColors:true,side:T.DoubleSide}));
  // Exact solid top contract. Horizontal extent 8..16 on each side, ramps 9..18.
  for(const center of [-12,12]){
    at(center,0);
    const edge=3.6;
    for(const [z0,z1,h0,h1] of [[-18,-9,0,edge],[-9,9,edge,edge],[9,18,edge,0]]){
      const P=(x,a,b=0)=>pt(x,(a?h1:h0)+b,a?z1:z0);
      quad(P(-4,1),P(4,1),P(4,0),P(-4,0),h0===h1?0xffe7ca:0xf8d1a7,paving,0,-z1/11,8/11,-z0/11);
      for(const side of [-1,1]){
        const x=side*4;
        const point=(y,z)=>[pt(x,y,z),z/7,y/5.6];
        const a=point(0,z0),b=point(0,z1),c=point(h1,z1),d=point(h0,z0);
        function piece(i,j,k){tri(i[0],j[0],k[0],0xddd1c3,wall,i[1],i[2],j[1],j[2],k[1],k[2])}
        if(h1)piece(a,b,c);if(h0)piece(c,d,a);
        quad(P(x,0,.015),P(x,1,.015),P(x-side*.29,1,.015),P(x-side*.29,0,.015),0xf5cc91);
        quad(P(x+.008*side,0),P(x+.008*side,1),P(x+.008*side,1,-.21),P(x+.008*side,0,-.21),0xe5b589);
        quad(P(x+.012*side,0,-.21),P(x+.012*side,1,-.21),P(x+.012*side,1,-.37),P(x+.012*side,0,-.37),0x825547);
      }
      if(h0!==h1){
        const direction=h0?1:-1;
        for(let q=0;q<3;q++){
          const z=direction*(15.8-q*1.3);
          const V=(x,t)=>pt(x,.4*(18-Math.abs(t))+.025,t);
          for(const s of [-1,1]){
            const x=s*1.8;
            quad(V(0,z-.73*direction),V(x,z),V(x,z+.35*direction),V(0,z-.38*direction),0xffedb9);
          }
        }
      }
    }
    for(const s of [-1,1])for(let z=-9;z<=9;z+=4.5){
      box(3.99*s,1.62,z,.13,3.23,.38,0xb88772);
      box(3.98*s,2.97,z,.21,.42,.69,0xd4ac90);
      box(3.99*s,.23,z,.18,.46,.66,0xb2846a)
    }
    shadow(4,-9,4,9,4.1,-3.45);
    shadow(-4,-9,4,-9,4.1,-3.45);
    for(let s of [-1,1])shadow(4*s,-16,4*s,16,.52*s,0);
    for(let side of [-1,1])for(let q=0;q<4;q++){
      at(center+side*4,q*4.5-6.75,side*pi/2);
      const c=q%2?0x236767:0x9d3439;
      panel(0,2.34,.043,1.15,1.66,c);
      tri(pt(-.575,1.51,.043),pt(.575,1.51,.043),pt(0,1.06,.043),c);
      line(-.78,3.16,.09,.78,3.16,.09,.056,0x633831);
      for(let t=0;t<8;t++){
        const u=t*pi/4;tri(pt(-.11*sin(u),2.13+.11*cos(u),.054),pt(.11*sin(u),2.13-.11*cos(u),.054),pt(.41*cos(u),2.13+.41*sin(u),.054),0xffd175)
      }
    }
  }
  // Circular dial uses hand-drawn marks so the hour reads cleanly at a distance.
  const dial=surface(384);
  dial.translate(192,192);
  dial.fillStyle='#f4c169';dial.fillRect(-192,-192,384,384);
  dial.strokeStyle='#643427';
  for(const r of [173,145,26]){
    dial.lineWidth=r===173?7:3;
    dial.beginPath();dial.arc(0,0,r,0,tau);dial.stroke()
  }
  for(let i=0;i<60;i++){
    dial.fillStyle='#6b3c32';
    if(i%5===0){
      dial.fillRect(-6,-162,12,46);
      dial.beginPath();dial.moveTo(-11,-125);dial.lineTo(0,-103);dial.lineTo(11,-125);dial.fill();
    }else dial.fillRect(-2,-161,4,11);
    dial.rotate(tau/60)
  }
  for(const [a,l] of [[-.96,87],[.76,127]]){dial.save();dial.rotate(a);dial.fillStyle='#301d25';dial.fillRect(-7,-l,14,l+24);dial.restore()}
  dial.fillStyle='#552b2c';dial.beginPath();dial.arc(0,0,16,0,tau);dial.fill();
  const face=layer(new T.MeshBasicMaterial({name:'gilt dial',map:map(dial),vertexColors:true,side:T.DoubleSide}));
  function arch(x,y,z,w,h,rim,fill,trim,steps=8){
    const radius=w/2,cy=y+h-radius;
    panel(x,(cy+y)/2,z,w,cy-y,fill);
    for(const s of [-1,1])panel(x+s*(radius+rim/2),(cy+y)/2,z,rim,cy-y,trim);
    const v=(r,t)=>pt(x+r*cos(t),cy+r*sin(t),z);
    for(let i=0;i<steps;i++){
      const a=pi*i/steps,b=pi*(i+1)/steps;
      tri(v(radius,a),v(radius,b),pt(x,cy,z),fill);
      quad(v(radius,a),v(radius+rim,a),v(radius+rim,b),v(radius,b),trim)
    }
  }
  const trim=0xf7d198, dark=0x4d3036, red=0xb64327;
  function roof(x,y,z,w,d,rise,tiles,c){
    const a=pt(x-w/2,y,z+d/2),b=pt(x+w/2,y,z+d/2),f=pt(x-w/2,y,z-d/2),e=pt(x+w/2,y,z-d/2),
    m=pt(x-w*.27,y+rise,z),n=pt(x+w*.27,y+rise,z);
    quad(a,b,n,m,c);quad(e,f,m,n,c);tri(a,m,f,c);tri(e,n,b,c);
    if(tiles){
      const cols=Math.floor(w/.58);
      for(let j=0;j<cols;j++){
        const u=(j+.5)/cols-.5;
        line(x+w*u,y+.05,z+d/2,x+w*u*.54,y+rise+.04,z,.085,pick([0xe07642,0xc75a34,0xbb4629,0xa44334]))
      }
      box(x,y+rise,z,w*.56,.21,.19,0x85382c);
      box(x,y-.085,z+d/2-.09,w,.18,.22,0x733824);
    }
  }
  function cypress(x,y,z,k){
    const c=pick([0x344633,0x364636,0x293e33,0x324139]);
    taper(x,y,z,.20*k,.12*k,2.8*k,0x543935,5);
    taper(x,y+k*.62,z,k*.37,k*.96,k*1.75,c,8);
    taper(x,y+k*1.8,z,k*.97,k*.62,k*3.25,c,8);
    taper(x+.12*k,y+k*4.6,z,k*.68,0,k*(2.83+rand()),c);
    taper(x-.28*k,y+k*1.8,z+.37*k,k*.54,0,k*4.1,0x495537,6)
  }
  function building(x,z,w,h,wallColor,detail){
    const depth=7;
    box(x,h/2,z-depth/2,w,h,depth,wallColor);
    const roofCol=pick([red,0x973a31,0xb45138,0xaf4230,0xc15d39]);
    roof(x,h+.13,z-depth/2,w+.62,depth+.72,1.4+rand(),detail,roofCol);
    if(rand()>.34)box(x+.22*w,h+1,z-2,.62,2.95,.73,0xb58269);
    if(!detail)return;
    box(x,h-.15,z,w+.27,.4,.4,0xe9b180);
    box(x,.7,z,w,1.4,.17,0xb78c76);
    const floors=Math.floor((h-.9)/3.2),cols=Math.max(2,Math.floor(w/2.43));
    const shutters=pick([0x446864,0x7f4030,0x526c62,0x70433d]);
    for(let j=0;j<floors;j++){
      const y=1+j*3.35;
      for(let i=0;i<cols;i++){
        const X=x+w*((i+.5)/cols-.5),door=i===1&&!j;
        if(door){arch(X,.1,z+.114,1.76,3.01,.29,dark,trim,6);continue}
        const glow=rand()<.24;
        panel(X,y+1.16,z+.094,1.31,1.97,0xe8bb8a);
        panel(X,y+1.14,z+.11,1.05,1.72,dark);
        panel(X,y+1.22,z+.13,.77,1.36,glow?0xf0ac59:0x5b4d51);
        panel(X,y+1.23,z+.14,.093,1.41,dark);panel(X,y+1.39,z+.15,.91,.085,dark);
        for(const s of [-1,1])panel(X+s*.73,y+1.2,z+.115,.39,1.76,shutters);
        box(X,y+.21,z+.19,1.61,.20,.45,trim)
      }
    }
  }
  function bouquet(x,y,z,k=1){
    taper(x,y,z,.27*k,.44*k,.73*k,0xa9573e);
    taper(x,y+.67*k,z,.48*k,.48*k,.15*k,0xe08750);
    taper(x,y+.81*k,z,.45*k,0,.51*k,0x486330);
    for(let i=0;i<6;i++){
      const a=tau*i/6,h=y+(.85+rand()*.34)*k;
      const X=x+k*cos(a)*.33,Z=z+k*sin(a)*.33;
      taper(X,h,Z,.17*k,.14*k,.2*k,pick([0xff8020,0xf9a81d,0xf05120,0xffce33]),5)
    }
  }
  function stall(x,z,pigment){
    const w=6,n=11;
    for(const side of [-1,1]){
      box(x+side*(w/2-.35),1.52,z,.15,3.04,.15,0x693828);
      box(x+side*(w/2-.35),1.99,z-1.92,.16,3.98,.16,0x602d23)
    }
    box(x,.64,z-.19,w-.31,1.28,1.28,0x874526);
    box(x,1.13,z-.19,w-.13,.25,1.46,0xba6e3a);
    for(let i=0;i<6;i++){
      const X=x+(i-2.5)*.91;
      box(X,1.37,z-.28,.87,.38,.92,0x613e29);
      const col=pick([0xf7a525,0xa4b340,0xdd4728,0xf18217,0x818938]);
      for(let j=0;j<4;j++)taper(X+(j%2-.5)*.38,1.53,z-.3+(j>1?.2:-.2),.2,.1,.22,col,5);
    }
    for(let i=0;i<n;i++){
      const x0=x-w/2+w*i/n,x1=x0+w/n,m=(x0+x1)/2,tint=i%2?0xffdf9e:pigment;
      quad(pt(x0,3,z+.37),pt(x1,3,z+.37),pt(x1,4.05,z-2.1),pt(x0,4.05,z-2.1),tint);
      panel(m,2.92,z+.37,w/n,.16,tint);
      const P=t=>pt(m+cos(t)*w/(n*2),2.84-sin(t)*.31,z+.37);
      for(let j=0;j<5;j++)tri(pt(m,2.84,z+.37),P(pi*j/5),P(pi*(j+1)/5),tint)
    }
    bouquet(x-3.26,0,z+.49,1.32)
  }
  const stucco=[0xe0a174,0xe3a67b,0xe5b486,0xf4c895,0xcc8269,0xdf9578,0xdd936b];
  const awnings=[0x1a7279,0xc33c31,0x297067,0xa23242,0x935066];
  for(let k=0;k<4;k++){
    const a=k*pi/2;at(0,0,a);
    for(let i=-4;i<=4;i++){
      const x=i*8+rand()*.5;
      if(i===0&&k===0)continue;
      building(x,-32-rand()*2,8.1+rand()*.7,6.7+Math.floor(rand()*3)*3.2+rand()*.8,pick(stucco),true);
    }
    for(let i=-3;i<=3;i++){
      const x=i*7.7;
      if(i%2!==0||!i&&k===2)stall(x,-26.4,pick(awnings));
      else {
        cypress(x+(i||k?2.2:5.9),0,-29,1.31+rand()*.68);
        if(i)cypress(x-1.35,0,-30,.86+rand()*.7);
        bouquet(x+1.2,0,-25.97,1.76);
        bouquet(x-.19,0,-25.3,1.02);
      }
    }
    // Square boundary and low repeated paving accents.
    box(0,.42,-25,50,.84,.78,0xae775c);
    box(0,.87,-25,50,.16,.88,0xe3b67c);
    quad(pt(-24,.018,-23.88),pt(24,.018,-23.88),pt(24,.018,-24.25),pt(-24,.018,-24.25),0xf5cb91);
    for(let x=-22;x<=22;x+=4){
      box(x,.62,-25,.97,1.24,.99,0xc59270);box(x,1.27,-25,1.11,.17,1.1,0xf1bf82);
      if(rand()>.58)bouquet(x,1.35,-25,.88);
      shadow(x-.68,-24.67,x+.68,-24.67,.62,1.14)
    }
    // Three spans of scalloped lantern cord and cloth pennants, outside all jump arcs.
    for(const X of [-24,-8,8,24]){
      box(X,3.36,-26.68,.15,6.72,.17,0x563932);
      taper(X,6.65,-26.68,.24,0,.56,0xe4a536);
    }
    for(let j=0;j<3;j++){
      const steps=17,l=16/steps,Y=t=>6.6-1.87*sin(t/steps*pi);
      for(let i=0;i<steps;i++){
        const x=j*16-24+i*l,z=-26.67;
        line(x,Y(i),z,x+l,Y(i+1),z,.032,0x4d3131);
        tri(pt(x+.12,Y(i)-.03,z),pt(x+l-.12,Y(i+1)-.03,z),pt(x+l*.57,Y(i+.5)-.77,z+.08),
          pick([0xf1b02c,0xdf4938,0xffd888,0x206168,0xf09b23]))
      }
    }
    for(let j=-5;j<=5;j++){
      const x=j*11+rand()*3;
      if(!k&&Math.abs(x)<9)continue;
      building(x,-43-rand()*9,11+rand()*2,12+rand()*9,pick(stucco),false);
      cypress(x+5,7,-41,1.25+rand()*.58)
    }
  }
  at(0,0);
  // The clock, bronze bell and octagonal cap mark north.
  box(0,9,-36,8.7,18,8.4,0xdf9d69);
  for(const y of [3.8,8.37,16.03,17.73]){
    box(0,y-.26,-36,9.05,.31,8.66,0x994831);
    box(0,y,-36,9.54,.36,9.08,0xf1c58c)
  }
  for(const s of [-1,1]){
    box(s*3.74,9,-31.65,.59,17.94,.65,trim);
    for(const f of [-1,1])box(s*2.87,20,-36+2.87*f,1.05,4.6,1.04,0xe3a168);
  }
  arch(0,0,-31.75,4.1,6.7,.52,0x422734,trim);
  for(let i=0;i<48;i++){
    const p=(j,r,z)=>pt(r*cos(j*tau/48),12.19+r*sin(j*tau/48),z);
    const U=j=>.5+.5*cos(j*tau/48),V=j=>.5+.5*sin(j*tau/48);
    quad(p(i,3.19,-31.33),p(i+1,3.19,-31.33),p(i+1,3.56,-31.33),p(i,3.56,-31.33),0xa34e2e);
    tri(pt(0,12.19,-31.32),p(i,3.20,-31.32),p(i+1,3.20,-31.32),0xffffff,face,.5,.5,U(i),V(i),U(i+1),V(i+1))
  }
  box(0,22.31,-36,8.22,.61,8.2,trim);
  taper(0,18.92,-36,1.95,1.25,.58,0xc17b30,12);
  taper(0,19.45,-36,1.28,.94,1.85,0xffbe46,12);
  taper(0,18.63,-36,.37,.37,.53,0x583929);
  box(0,21.53,-36,.33,1.42,.34,0x492722);
  taper(0,22.58,-36,6.09,1.26,4.2,0xb34c31,8);
  taper(0,26.78,-36,1.33,.23,1.98,0x693f39,8);
  taper(0,28.70,-36,.22,0,1.34,0xf5c560,8);
  for(const side of [-1,1]){
    cypress(side*5,0,-30.9,1.42);
    cypress(side*6,0,-31.53,1.05)
  }
  // Faceted mountain ribbons. Keep the highest point away from the clock silhouette.
  for(let j=0;j<2;j++){
    const n=64,range=Array.from({length:n},(_,i)=>{
      const a=i*tau/n,r=69+22*j+rand()*6;
      const Y=13+9*j+rand()*9+sin(7*a+j)*5+cos(3*a)*4;
      return [cos(a)*r,Y,sin(a)*r]
    });
    const base=(v,f=1)=>[v[0]*f,-3,v[2]*f];
    for(let k=0;k<n;k++){
      const a=range[k],b=range[(k+1)%n],m=base(b,.91);
      tri(a,b,m,j?0xba8590:0x956d7a);
      tri(a,base(a,.91),m,j?0xd59b92:0x83667a)
    }
  }
  for(const l of [paving,wall,solid,face,shade])l.finish();
  return group;
}
