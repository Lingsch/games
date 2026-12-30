import {undead} from './undead.js?v=080';
import {lobbyArt,lobbyTiles,paintLobby} from './lobby-art.js?v=150';
import {sculpt,panels,paintStation,crests,face,crestPlate,enamel,lobbyFaces,paintMechanism,ornaments,paintToken,attract} from './aisle-art.js?v=160';

// The fallback uses the same camera and world units as the GPU renderer.
// Positions are clipped in view space. Screen spans interpolate 1/z, u/z and v/z.
export async function floorView(canvas){
  await crests();
  const ctx=canvas.getContext('2d',{alpha:false});
  const near=.085, sin=Math.sin, cos=Math.cos, pi=Math.PI;
  let w,h,f,depth,image,pixels,eye,cy,sy,cp,sp,room,stamp;
  const scratch=Array.from({length:5},()=>new Float64Array(8));
  function vertex(p,x,y,z,u=0,v=0){
    const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z;
    const forward=sy*dx+cy*dz;
    p[0]=cy*dx-sy*dz;
    p[1]=cp*dy-sp*forward;
    p[2]=sp*dy+cp*forward;
    p[3]=u;p[4]=v;
  }
  function project(a){
    const iz=1/a[2];
    a[5]=w*.5+f*a[0]*iz;
    a[6]=h*.5-f*a[1]*iz;
    a[7]=iz;
    return a;
  }
  function intersection(p,a,b){
    const t=(near-a[2])/(b[2]-a[2]);
    for(let j=0;j<5;j++)p[j]=a[j]+(b[j]-a[j])*t;
    p[2]=near;
    return project(p);
  }
  function triangle(a,b,c,color,tex){
    const mask=(a[2]<near?1:0)|(b[2]<near?2:0)|(c[2]<near?4:0);
    if(mask===7)return;
    if(!mask){paint(project(a),project(b),project(c),color,tex);return}
    // Rotate so the vertex on its own side of the plane is first.
    if(mask===2||mask===5){const tmp=a;a=b;b=c;c=tmp}
    if(mask===4||mask===3){const tmp=a;a=c;c=b;b=tmp}
    const ab=intersection(scratch[3],a,b),ac=intersection(scratch[4],a,c);
    if(a[2]>=near)paint(project(a),ab,ac,color,tex);
    else{
      paint(ab,project(b),project(c),color,tex);
      paint(c,ac,ab,color,tex);
    }
  }
  function paint(a,b,c,color,tex){
    if(a[6]>b[6]){const tmp=b;b=a;a=tmp}
    if(b[6]>c[6]){const tmp=b;b=c;c=tmp}
    if(a[6]>b[6]){const tmp=b;b=a;a=tmp}
    const ax=a[5],ay=a[6],bx=b[5],by=b[6],cx=c[5],cy=c[6];
    const y0=Math.max(0,Math.ceil(ay-.5)),y1=Math.min(h,Math.ceil(cy-.5));
    if(y0>=y1||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>=w)return;
    const slope=(cx-ax)/(cy-ay),dy=(by-ay)/(cy-ay);
    const span=bx-ax-(cx-ax)*dy;
    if(Math.abs(span)<.00001)return;
    const iz=a[7],uz=a[3]*iz,vz=a[4]*iz;
    const ds=(c[7]-iz)/(cy-ay),dx=(b[7]-iz-(c[7]-iz)*dy)/span;
    const us=(c[3]*c[7]-uz)/(cy-ay),ux=(b[3]*b[7]-uz-us*(by-ay))/span;
    const vs=(c[4]*c[7]-vz)/(cy-ay),vx=(b[4]*b[7]-vz-vs*(by-ay))/span;
    const r=color>>16&255,g=color>>8&255,bv=color&255;
    const packed=0xff000000|bv<<16|g<<8|r;
    for(let y=y0;y<y1;y++){
      const q=y+.5,off=q-ay,x=ax+slope*off;
      const end=q<by?ax+off*(bx-ax)/(by-ay):bx+(q-by)*(cx-bx)/(cy-by);
      const l=Math.max(0,Math.ceil(Math.min(x,end)-.5)),right=Math.min(w,Math.ceil(Math.max(x,end)-.5));
      const start=l+.5-x;
      let z=iz+off*ds+start*dx,i=y*w+l;
      if(!tex){
        for(let j=l;j<right;j++,i++,z+=dx)if(z>depth[i]){depth[i]=z;pixels[i]=packed}
      }else{
        let u=uz+off*us+start*ux,v=vz+off*vs+start*vx;
        for(let j=l;j<right;j++,i++,z+=dx,u+=ux,v+=vx){
          if(z<=depth[i])continue;
          const scale=128/z;
          const c=tex[((u*scale|0)&127)|(((v*scale|0)&127)<<7)];
          if(c>>>24<110)continue;
          depth[i]=z;
          pixels[i]=c;
        }
      }
    }
  }
  // All tile and enamel maps are generated once at the console's native resolution.
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const pen=tile.getContext('2d',{willReadFrequently:true});
  const box=(x,y,w,h,c)=>{pen.fillStyle=c;pen.fillRect(x,y,w,h)};
  function disc(x,y,r,c){pen.fillStyle=c;pen.beginPath();pen.arc(x,y,r,0,pi*2);pen.fill()}
  let seed=73;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function texture(amount=0){
    const img=pen.getImageData(0,0,128,128);
    if(amount)for(let i=0;i<img.data.length;i+=4){
      const d=(random()-.5)*amount;
      img.data[i]+=d;img.data[i+1]+=d;img.data[i+2]+=d;
    }
    return new Uint32Array(img.data.buffer);
  }
  function stone(step){
    box(0,0,128,128,'#292429');
    for(let y=0;y<128;y+=step)for(let x=(y/step%2&&step===32?-32:0);x<128;x+=64){
      const light=41+random()*14;
      box(x,y,63,step-1,'#514a44');
      box(x+2,y+1,60,step-4,'#a59a84');
      box(x+2,y+3,60,step-5,'hsl(27,8%,'+light+'%)');
      for(let j=0;j<72;j++)box(x+random()*55+2,y+random()*(step-6)+2,1+random()*7,random()*5,random()<.5?'#22171238':'#ffdec71b');
      pen.strokeStyle='#1d1d2059';pen.beginPath();
      const xx=x+12+random()*28;
      pen.moveTo(xx,y);pen.lineTo(xx+6,y+7);pen.lineTo(xx+3,y+10);pen.lineTo(xx+12,y+17);pen.stroke();
    }
    return texture(29);
  }
  const brick=stone(32),slab=stone(64);
  box(0,0,128,128,'#542228');

  for(let x=16;x<=112;x+=24)for(let y=0;y<=128;y+=32){
    pen.save();pen.translate(x,y+(x%48===16?16:0));pen.rotate(pi*.25);
    box(-8,-8,16,16,'#38161e');box(-1,-1,3,3,'#c39350');pen.restore();
  }
  for(const x of [32,96])for(const y of [32,96]){
    pen.save();pen.translate(x,y);
    for(let i=0;i<8;i++){
      pen.rotate(pi/4);pen.fillStyle='#8d573a';
      pen.beginPath();pen.moveTo(0,-22);pen.lineTo(4,-12);pen.lineTo(0,-8);pen.lineTo(-4,-12);pen.fill()
    }
    disc(0,0,6,'#925939');disc(0,0,4,'#46171e');pen.restore()
  }
  const rug=texture(27);
  box(0,0,128,128,'#392720');
  for(let i=0;i<100;i++)box(random()*128,0,random()*4,128,random()<.5?'#0000002b':'#d6854b19');
  const oak=texture(19);
  enamel(pen,0,0,128);
  const gloss=texture(6);
  const art=document.createElement('canvas');
  art.width=art.height=256;
  const brush=art.getContext('2d',{willReadFrequently:true});
  const crestsByType=[],plates=new Map();
  function glass(s,crest){
    if(plates.has(s.id))return plates.get(s.id);
    paintStation(brush,s.id,room.floor,s.id===room.last);
    const faces=panels.map(([x,y,w,h])=>{
      pen.drawImage(art,x,y,w,h,0,0,128,128);
      return texture()
    });
    const plate=lobbyFaces[s.id];
    if(plate){
      pen.save();pen.scale(128/plate[2],128/plate[3]);paintMechanism(pen,s.id);pen.restore();
      const t=texture();t.alpha=plate.cutout;faces.push(t)
    }
    if(ornaments[s.id]){
      const sc=128/ornaments[s.id][2];pen.save();pen.scale(sc,sc);paintToken(pen,s.id);pen.restore();
      const t=texture();t.alpha=true;faces.push(t)
    }
    if(!crestsByType[crest.crest]){
      pen.clearRect(0,0,128,128);
      face(pen,crest.crest,0,0,128,128);
      const badge=texture();badge.alpha=true;
      crestsByType[crest.crest]=badge
    }
    plates.set(s.id,faces);
    return faces
  }
  const groups=[],flames=[],figures=new Map(),scenery={},exitSigns=[];
  let batch;
  function start(x,z,yaw=0,radius=2){
    batch={x,z,c:cos(yaw),s:sin(yaw),radius,faces:[]};groups.push(batch);
  }
  // Tint repeated stone and wood during construction, once per material.
  const finishes=new WeakMap();
  function tinted(tex,color){
    let colors=finishes.get(tex);
    if(!colors){colors=new Map();finishes.set(tex,colors)}
    if(colors.has(color))return colors.get(color);
    const out=new Uint32Array(tex.length);
    const r=color>>16&255,g=color>>8&255,b=color&255;
    for(let i=0;i<tex.length;i++){
      const c=tex[i];
      out[i]=0xff000000|((c&255)*r>>8)|(((c>>8&255)*g)&65280)|(((c>>16&255)*b&65280)<<8);
    }
    colors.set(color,out);return out;
  }
  function quad(color,tex,a,b,c,d,u=1,v=1,side=0){
    const world=([x,y,z])=>[batch.x+batch.c*x+batch.s*z,y,batch.z-batch.s*x+batch.c*z];
    batch.faces.push([color,tex?color===0xffffff||tex.alpha?tex:tinted(tex,color):null,world(a),world(b),world(c),world(d),u,v,side,side?a[Math.abs(side)-1]:0]);
  }
  function shade(color,k){
    return ((color>>16)*k<<16)|((color>>8&255)*k<<8)|((color&255)*k|0);
  }
  function block(x,y,z,a,b,d,color,tex){
    const l=x-a*.5,r=x+a*.5,t=y+b*.5,k=y-b*.5,p=z+d*.5,n=z-d*.5;
    for(const j of [n,p])quad(color,tex,[l,t,j],[r,t,j],[r,k,j],[l,k,j],1,1,j===n?-3:3);
    for(const i of [l,r])quad(shade(color,.75),tex,[i,t,n],[i,t,p],[i,k,p],[i,k,n],1,1,i===l?-1:1);
    quad(color,tex,[l,t,n],[r,t,n],[r,t,p],[l,t,p],1,1,2);
    quad(shade(color,.53),tex,[l,k,n],[r,k,n],[r,k,p],[l,k,p],1,1,-2);
  }
  const brass=0xb17b43,iron=0x292427,light=0xffd992;
  function cabinet(s,target,won){
    start(s.x,s.z,s.yaw);
    const cleared=won.includes(s.id),active=target===s.id;
    const materials=glass(s,crestPlate(s,0,0));
    const {top,cz,neon}=sculpt(s,s.id===room.last,(color,tile,a,b,c,d,side,lamp)=>{
      const c0=lamp?(active?light:cleared?0x36d7c1:color):cleared?shade(color,.72):color;
      quad(c0,tile===-2?gloss:materials[tile],a,b,c,d,.999,.999,side);
      if(tile===5||tile===4&&s.id===4){
        const face=batch.faces.at(-1);
        batch.moving={id:s.id,face,home:face.slice(2,6).map(v=>v.slice())}
      }
    });
    const {start:y,z,w,h,crest}=crestPlate(s,top,cz);
    quad(0xffffff,crestsByType[crest],[w/2,y+h,z],[-w/2,y+h,z],[-w/2,y,z],[w/2,y,z],.999,.999);
    batch.glow=[s.x+sin(s.yaw)*z,y+.12,s.z+cos(s.yaw)*z,active?true:'#'+(cleared?0x36d7c1:neon).toString(16).padStart(6,'0')]
  }
  function vault(z,d){
    const point=(i,r,t)=>{
      const a=i*pi/16;
      return [5.18*r*cos(a),3.15+3.1*r*(1-Math.pow(1-sin(a),.7)),t];
    };
    start(0,z,0,9);
    for(let i=0;i<16;i++){
      const p=(r,t)=>point(i,r,t),q=(r,t)=>point(i+1,r,t);
      quad(0x827872,brick,p(1,0),q(1,0),q(1,d),p(1,d),.65,d*.5);
      for(const t of [0,.32])quad(i%2?0x62594d:0x4c4844,null,p(1,t),q(1,t),q(.925,t),p(.925,t));
      quad(0x968578,brick,p(.925,0),q(.925,0),q(.925,.32),p(.925,.32),.57,.25);
    }
    for(const x of [-7,7]){
      quad(0xcdbdb0,brick,[x,4.7,0],[x,4.7,d],[x,0,d],[x,0,0],d*.5,2.35);
      quad(0x83736e,brick,[x,4.7,0],[x,4.7,d],[x*.74,3.15,d],[x*.74,3.15,0],d*.5,1);
      block(x*.978,.24,d*.5,.295,.48,d,0x464044);
      // Recessed, barred furnace between piers.
      const side=x>0?1:-1;
      block(x-side*.035,1.79,d*.52,.08,1.97,1.56,iron);
      block(x-side*.084,1.77,d*.52,.07,1.72,1.29,0x74381e);
      for(let i=-3;i<=3;i++)block(x-side*.14,1.77,d*.52+i*.18,.07,1.72,.08,0x241a1b);
      for(const y of [1.28,2.15])block(x-side*.17,y,d*.52,.07,.095,1.53,iron);
    }
    quad(0xada8a5,slab,[-7,0,0],[7,0,0],[7,0,d],[-7,0,d],7,d*.5);
    for(let i=-1;i<=1;i++){
      const a=2.72*i-1.36,b=a+2.72;
      quad(0xdac6b3,rug,[a,.009,0],[b,.009,0],[b,.009,d],[a,.009,d],1,d/2.3)
    }
  }
  // Cache contact shadows in a low-resolution map of the actual floor.
  let shadeMap;
  const stride=256;
  function shadow(x,z,rx,rz){
    const cx=(x+8)*16,cz=(z+8)*16;
    for(let j=Math.floor(cz-rz*16);j<=cz+rz*16;j++){
      for(let i=Math.floor(cx-rx*16);i<=cx+rx*16;i++){
        const q=1-((i-cx)/(rx*16))**2-((j-cz)/(rz*16))**2;
        if(q>0)shadeMap[j*stride+i]=Math.max(shadeMap[j*stride+i],q*q*180);
      }
    }
  }
  function architecture(model){
    groups.length=flames.length=exitSigns.length=0;room=model.room;plates.clear();finishes.delete(gloss);
    for(let z=room.near;z<room.far;){
      const d=z===room.near?3.5:Math.min(5,room.far-z);
      vault(z,d);z+=d;
    }
    for(const z of [room.near,room.far]){
      start(0,z,z===room.near?0:pi,9);
      quad(0xbfae9d,brick,[-7,6.6,0],[7,6.6,0],[7,0,0],[-7,0,0],7,3.3);
      block(0,1.67,.04,3.35,3.34,.13,0xd3beae,oak);
      for(let i=-4;i<=4;i++)block(i*.407,1.67,.12,.088,3.33,.06,iron);
      for(const y of [.29,1.84,3.22])block(0,y,.15,3.36,.12,.09,iron);
      for(const x of [-1.87,1.87])block(x,1.72,.094,.4,3.45,.31,0xb5a599,brick);
      block(0,3.56,.094,4.2,.41,.34,0xcabbad,brick);
    }
    for(const z of [room.near,room.far]){
      start(0,z,z===room.near?0:pi,6);
      for(const x of [-2.38,2.38]){
        block(x,2.05,.16,.18,.68,.25,iron);
        block(x,1.98,.285,.095,.145,.42,brass);
        block(x,2.16,.51,.12,.4,.12,brass);
        block(x,2.38,.51,.27,.12,.27,iron);
        for(let i=0;i<6;i++){
          const flame=t=>[x+.15*cos(t),2.44,.51+.15*sin(t)];
          quad(i%2?0xffb341:0xffe8a6,null,flame(i*pi/3),flame((i+1)*pi/3),[x-.064,2.9,.55],flame(i*pi/3));
        }
        flames.push([x,2.57,z+(z===room.near?.52:-.52),false]);
      }
    }
    for(const p of room.posts){
      const sign=Math.sign(p.x);
      start(p.x,p.z,0,4);
      for(let i=0;i<8;i++){
        const a=i*pi/4,b=a+pi/4;
        const at=(k,y)=>[cos(k)*.434,y,sin(k)*.434];
        quad(i%2?0xd3b799:0xa29a93,brick,at(a,3.18),at(b,3.18),at(b,0),at(a,0),.25,1.75);
      }
      for(const y of [.14,3.11])block(0,y,0,1,.28,1,0xd2c2ae,slab);
      for(const y of [.33,1.25,2.81])block(0,y,0,.815,.105,.815,iron);
      block(-sign*.48,1.8,0,.36,.105,.105,iron);
      block(-sign*.65,1.93,0,.105,.31,.105,brass);
      block(-sign*.65,2.11,0,.26,.12,.26,iron);
      for(let j=0;j<6;j++){
        const a=j*pi/3,b=a+pi/3;
        const root=t=>[-sign*.65+.13*cos(t),2.17,.13*sin(t)];
        quad(j%2?0xffae45:0xffdf85,null,root(a),root(b),[-sign*.65+.056,2.58,0],root(a));
      }
      flames.push([p.x-sign*.65,2.34,p.z,false]);
    }
    shadeMap=new Uint8Array(stride*Math.ceil((room.far+10)*16));
    for(const s of room.stations){
      shadow(s.x,s.z,1.36,1.23);
      if(s.kind>=0){
        shadow(s.nx,s.nz,.79,.49);
        shadow(s.nx,s.nz+.26,.65,.91);
      }
    }
    for(const p of room.posts)shadow(p.x,p.z,1.24,1.19);
    if(room.floor===1){
      for(const f of room.fixtures)shadow(f.x,f.z,f.w+.71,f.h+.77);
      for(const key of lobbyTiles)if(!scenery[key]){
        pen.save();pen.scale(.5,.5);paintLobby(pen,key);pen.restore();scenery[key]=texture()
      }
      start(0,0,0,9);
      lobbyArt(room,(n,key,a,b,c,d,side)=>{
        const tex=scenery[key];
        quad(n,tex,a,b,c,d,1,1,side);
        if(key==='exit'||key==='return')exitSigns.push({face:batch.faces.at(-1),tex,dim:tinted(tex,0xbebebe)})
      },(x,y,z,r,n)=>flames.push([x,y,z,'#'+n.toString(16).padStart(6,'0')]))
    }
    cabinetStart=groups.length;torchCount=flames.length;
    setTarget(model.target,model.won||[]);
  }
  let cabinetStart,torchCount;
  function setTarget(target,won,previous){
    flames.length=torchCount;
    for(const s of room.stations){
      const i=cabinetStart+s.id-room.first;
      if(previous==null||s.id===target||s.id===previous){
        cabinet(s,target,won);
        const group=groups.pop();
        groups[i]=group
      }
      flames.push(groups[i].glow)
    }
  }
  function visible(x,z,r){
    const a=x-eye.x,b=z-eye.z;
    if(a*a+b*b>(18+r)*(18+r))return false;
    return a*sy+b*cy>-r&&Math.abs(a*cy-b*sy)<(a*sy+b*cy)*w/(2*f)+r*2;
  }
  function guest(s){
    if(s.kind<0||!visible(s.nx,s.nz,1.3))return;
    const limit=eye.moving?(eye.lowPower?2.8:4):6;
    const lod=(s.nx-eye.x)**2+(s.nz-eye.z)**2>limit*limit?1:0;
    const cast=(s.id+eye.cast)%6,key=12*s.kind+2*cast+lod;
    if(!figures.has(key))figures.set(key,undead(s.kind,cast,lod));
    const facing=eye.talking===s.id?Math.atan2(eye.x-s.nx,eye.z-s.nz):s.nyaw;
    const data=figures.get(key),c=cos(facing),sn=sin(facing);
    for(let i=0;i<data.length;i+=18){
      for(let k=0,j=i;k<3;k++,j+=6){
        const x=data[j],z=data[j+2];
        vertex(scratch[k],s.nx+c*x+sn*z,data[j+1],s.nz-sn*x+c*z);
      }
      const color=(data[i+3]*255<<16)|(data[i+4]*255<<8)|(data[i+5]*255|0);
      triangle(scratch[0],scratch[1],scratch[2],color,null);
    }
  }
  // Fog and torch falloff vary slowly across a surface. Share the light across
  // a short span, breaking it at depth discontinuities to preserve silhouettes.
  function lighting(){
    const d=image.data,inv=1/f,step=eye.moving?4:2;
    const nearWall=room.near,farWall=room.far,xx=eye.x,yy=eye.y,zz=eye.z;
    const cx=cy*inv,sx=sy*inv,lossX=.6/(w*w);
    for(let y=0,i=0;y<h;y++){
      const dy=(h*.5-y)*inv,vertical=sp+cp*dy,fwd=cp-sp*dy;
      const gain=1-.14*((y/h-.5)*2)**2;
      const rowX=sy*fwd,rowZ=cy*fwd;
      for(let x=0;x<w;){
        const q=depth[i];
        if(!q){x++;i++;continue}
        const length=x+step<=w&&Math.abs(q-depth[i+step-1])<q*.035?step:1;
        const mid=(length-1)>>1,z=1/depth[i+mid],dx=x+mid-w*.5;
        if(!Number.isFinite(z)){i++;x++;continue}
        const wx=xx+(cx*dx+rowX)*z,wy=yy+vertical*z,wz=zz+(rowZ-sx*dx)*z;
        const a=Math.abs(wx)-4.53,b=wy-2.32,c=wz+7.5-5*(((wz+10)*.2)|0);
        const edge=Math.min(wz-nearWall,farWall-wz);
        const heat=1/(.7+.9*(a*a+b*b+c*c))+(edge<3?1.5/(.8+edge*edge+b*b+(a+2.15)**2):0);
        const ao=wy<.03?shadeMap[((wz+8)*16|0)*stride+((wx+8)*16|0)]/256:0;
        const k=(1-ao)*(gain-lossX*dx*dx)/(1+.0045*z*z);
        const red=(.99+heat*.78)*k,green=(.965+heat*.31)*k,blue=(.94+heat*.046)*k;
        const fr=21*(1-k),fg=19*(1-k),fb=22*(1-k);
        const stop=i+length;x+=length;
        for(;i<stop;i++){
          const j=i*4;
          d[j]=fr+d[j]*red;
          d[j+1]=fg+d[j+1]*green;
          d[j+2]=fb+d[j+2]*blue;
        }
      }
    }
  }
  function glow(x,y,z,marker){
    const a=scratch[0];vertex(a,x,y,z);
    if(a[2]<.15)return;
    project(a);
    const u=a[5],v=a[6],r=f*(marker?.7:1.23)*a[7];
    if(u<0||u>=w||v<0||v>=h||depth[(v|0)*w+(u|0)]>1/(a[2]-.23))return;
    const g=ctx.createRadialGradient(u,v,0,u,v,r);
    g.addColorStop(0,typeof marker==='string'?marker+'54':marker?'#ffc05994':'#ffb352ce');
    g.addColorStop(.32,marker?'#e09a341a':'#ff7e3144');g.addColorStop(1,'#c2591300');
    ctx.fillStyle=g;ctx.fillRect(u-r,v-r,r*2,r*2);
  }
  function draw(model){
    const aspect=model.aspect||(canvas.clientWidth||360)/(canvas.clientHeight||550);
    const q=Math.max(.38,Math.min(1,model.quality||1));
    const size=Math.min(670,Math.sqrt(220000/aspect))*q;
    const width=Math.max(2,Math.round(size*aspect)),height=Math.max(2,Math.round(size));
    const key=[model.room.floor,model.won?.length,model.x,model.y,model.z,model.yaw,model.pitch,model.target,model.talking,model.cast,model.moving,model.lowPower,width,height].join('/');
    if(key===stamp&&model.room===room&&(room.floor!==1||eye.t===model.t))return;
    if(model.room!==room)architecture(model);
    else if((model.won?.length||0)!==eye.cleared)setTarget(model.target,model.won||[]);
    else if(model.target!==eye.target)setTarget(model.target,model.won||[],eye.target);
    stamp=key;
    eye={...model,cleared:model.won?.length||0};sy=sin(eye.yaw);cy=cos(eye.yaw);sp=sin(eye.pitch);cp=cos(eye.pitch);
    if(w!==width||h!==height){
      canvas.width=w=width;canvas.height=h=height;
      depth=new Float32Array(w*h);image=ctx.createImageData(w,h);
      pixels=new Uint32Array(image.data.buffer);
    }
    f=h*Math.min(1.55,1.65*aspect)*.5;
    for(const sign of exitSigns)sign.face[1]=(model.t+2)%7.5<.18?sign.dim:sign.tex;
    depth.fill(0);pixels.fill(0xff161315);
    const shifts=room.floor===1?attract(room,model.t||0):null;
    for(const group of groups){
      if(!visible(group.x,group.z,group.radius))continue;
      if(group.moving){
        const {id,face,home}=group.moving;
        for(let j=0;j<4;j++)for(let k=0;k<3;k++){
          const delta=id===4?shifts[2][k]*(j===0||j===3?1:-1)+shifts[3][k]*(j<2?1:-1):shifts[id-2][k];
          face[2+j][k]=home[j][k]+delta
        }
      }
      const relX=eye.x-group.x,relZ=eye.z-group.z;
      const lx=group.c*relX-group.s*relZ,lz=group.s*relX+group.c*relZ;
      for(const face of group.faces){
        // The faces of an opaque box can only be seen from its outer half-space.
        const side=face[8];
        if(side){
          const axis=Math.abs(side),pos=axis===1?lx:axis===2?eye.y:lz;
          if((pos-face[9])*side<=0)continue;
        }
        const a=scratch[0],b=scratch[1],c=scratch[2];
        const x=face[2],y=face[3],z=face[4],t=face[5];
        vertex(a,x[0],x[1],x[2]);
        vertex(b,y[0],y[1],y[2],face[6],0);
        vertex(c,z[0],z[1],z[2],face[6],face[7]);
        triangle(a,b,c,face[0],face[1]);
        vertex(b,t[0],t[1],t[2],0,face[7]);
        triangle(a,c,b,face[0],face[1]);
      }
    }
    for(const s of room.stations)guest(s);
    lighting();ctx.putImageData(image,0,0);
    ctx.globalCompositeOperation='lighter';
    for(const p of flames)glow(...p);
    ctx.globalCompositeOperation='source-over';
  }
  return {draw};
}
