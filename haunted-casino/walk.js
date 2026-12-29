import {typeOf} from './mix.js';
import {undead} from './undead.js?v=080';

// A short vaulted gallery. Units are metres, with +z into the hall.
export async function floorView(canvas,compact=false){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)throw new Error('The hall requires WebGL');
  // Let the driver compile both stages while the CPU paints the texture atlas.
  const parallel=gl.getExtension('KHR_parallel_shader_compile');
  const program=gl.createProgram();
  function shader(type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    gl.attachShader(program,sh);
  }
  // mark.x encodes cabinet identity, mark.y encodes billboard radius.
  shader(gl.VERTEX_SHADER,`
    attribute vec3 position, tint;
    attribute vec2 uv, mark;
    uniform vec3 eye;
    uniform vec4 camera, pose;
    uniform vec2 lens;
    uniform float actor, target;
    uniform vec2 sway;
    uniform mediump float time;
    varying mediump vec3 color;
    varying mediump vec2 tex;
    varying mediump float air;
    uniform vec3 actorLight;
    uniform float fogScale;
    void main(){
      vec3 v=position;
      vec3 rgb=tint;
      tex=uv;
      if(actor>.5){
        v.x+=sway.x*v.y*v.y;
        v.y+=sway.y*v.y*(v.y-1.);
        rgb*=actorLight;
        v.xz=pose.xy+mat2(pose.z,-pose.w,pose.w,pose.z)*v.xz;
        tex=vec2(.81,.17);
      }
      if(mark.x>0.){
        if(mark.x<target-.5)rgb*=vec3(.52,.91,.79);
        else if(mark.x>target+.5)rgb*=vec3(.59,.56,.59);
        else rgb*=vec3(1.26,1.21,1.05);
      }
      if(mark.x<0.){
        if(-mark.x<target-.5)rgb=vec3(.22,1.45,1.06);
        else if(-mark.x>target+.5)rgb=vec3(.21,.11,.08);
        else rgb*=1.+.1*sin(time*4.);
      }

      vec3 a=v-eye;
      float z=camera.x*a.z+camera.y*a.x;
      vec3 d=vec3(camera.x*a.x-camera.y*a.z,camera.z*a.y-camera.w*z,camera.z*z+camera.w*a.y);
      float glow=mark.y;
      if(glow>0.){
        d.xy+=(uv-vec2(.8125,.0625))*vec2(16.,-16.)*glow;
        d.z-=min(.2,glow*.18);
        if(glow<.06)d.xy+=vec2(.063*sin(time*.86+v.z),.13*sin(time+v.x*4.));
      }
      gl_Position=vec4(d.xy*lens,d.z*1.003-.112,d.z);
      float fog=exp2(-fogScale*dot(a,a));
      color=rgb*fog;
      air=glow>0.?0.:1.-fog;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 color;
    varying vec2 tex;
    varying float air;
    uniform sampler2D atlas;
    uniform vec3 mist;
    void main(){
      vec4 a=texture2D(atlas,tex);
      gl_FragColor=vec4(a.rgb*color+mist*air,a.a);
    }`);
  gl.linkProgram(program);gl.flush();
  const atlas=document.createElement('canvas');
  const texel=compact ? .5 : 1;
  atlas.width=atlas.height=2048*texel;
  const p=atlas.getContext('2d',{willReadFrequently:true});
  p.scale(texel,texel);
  let seed=739;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tau=Math.PI*2,pi=Math.PI;
  function box(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
  function poly(c,...a){
    p.fillStyle=c;p.beginPath();
    for(let i=0;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);
    p.closePath();p.fill();
  }
  function dot(x,y,r,c){p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,tau);p.fill()}
  function grad(x,y,w,h,...colors){
    const g=p.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function grunge(x,y,w,h,strength){
    x*=texel;y*=texel;w*=texel;h*=texel;
    const img=p.getImageData(x,y,w,h), d=img.data;
    for(let i=0;i<d.length;i+=4)if(d[i+3]){
      let f=(rnd()-.51)*strength;
      for(let j=0;j<3;j++)d[i+j]+=f;
    }
    p.putImageData(img,x,y);
  }
  // Chipped edges, tool marks and mineral streaks break up the masonry.
  for(let j=0;j<2;j++){
    p.save();p.translate(512*j,0);box(0,0,512,512,'#282323');
    const h=j?128:64;
    for(let y=0;y<512;y+=h)for(let x=((y/h)%2&&!j?-64:0);x<512;x+=128){
      p.save();p.translate(x,y);
      p.beginPath();p.rect(0,0,128,h);p.clip();
      const l=32+rnd()*17;
      poly('#938371',3,1,119,1,127,7,124,h-3,4,h-3,1,h-10);
      poly(grad(0,1,24,h,'hsl(31,9%,'+l+'%)','hsl(29,6%,'+(l-14)+'%)'),5,4,120,3,126,8,123,h-5,6,h-4,2,h-11);
      for(let k=0;k<48;k++)box(rnd()*127,rnd()*h,1+rnd()*24,rnd()*6,rnd()>.43?'#1b12111a':'#f6d7b911');
      for(let k=0;k<14;k++)box(rnd()*127,0,2+rnd()*7,rnd()*12,'#120f1070');
      if(rnd()<.46){
        const a=rnd()*105;
        poly('#271e1d99',a,1,a+8,13,a+3,18,a+23,36,a+6,18,a+12,14,a+3,2);
      }
      p.restore();
    }
    p.restore();
  }
  grunge(0,0,1024,512,45);
  // Faded runner and iron grille.
  p.save();p.beginPath();p.rect(1024,0,256,512);p.clip();
  box(1024,0,256,512,'#62232a');
  for(let x=0;x<=256;x+=32)for(let y=0;y<=512;y+=64){
    const a=x+1024,b=y+x%64;
    poly('#401c22',a-29,b,a,b-29,a+29,b,a,b+29);
    poly('#a6673e',a-4,b,a,b-8,a+4,b,a,b+8);
  }
  for(const x of [1025,1045,1256,1274])box(x,0,5,512,'#9f7342');
  p.restore();grunge(1024,0,256,512,55);
  box(1280,0,256,512,grad(0,0,0,512,'#080809','#6d2816','#ce6633','#170e0b'));
  for(let i=0;i<9;i++)box(1280+i*31,0,13,512,'#160f10');
  for(const y of [37,116,344,471])box(1280,y,256,17,'#271819');
  for(let i=0;i<480;i++)dot(1280+rnd()*250,100+rnd()*390,rnd()*2,'#f38d4e88');
  for(let k=0;k<2;k++){
    const x=1664+256*k,g=p.createRadialGradient(x,127,0,x,127,126);
    g.addColorStop(0,k?'#08050ad9':'#ffcc7de8');
    g.addColorStop(.23,k?'#08050abf':'#f6893b72');g.addColorStop(1,k?'#08050a00':'#fc602000');
    box(x-127,0,254,254,g);
  }
  box(1536,256,256,256,'#ffffff');
  box(1792,256,256,256,grad(1792,0,256,0,'#231918','#674632','#3b2722','#170f10'));
  for(let i=0;i<120;i++)box(1792+rnd()*254,256,1+rnd()*2,256,'#1007092a');
  grunge(1792,256,256,256,27);
  function insert(type){
    const amber='#ffbf58', mint='#9adcad', red='#b52424', ivory='#ffdf91';
    box(36,109,248,105,'#130e0d');
    if(['wheel','spinner','roulette'].includes(type)){
      for(const x of [88,160,232]){
        p.save();p.translate(x,161);p.scale(x===160?1:.58,x===160?1:.58);
        dot(0,0,50,amber);
        for(let i=0;i<12;i++){poly(i%2?red:'#242129',0,0,-12,-44,12,-44);p.rotate(tau/12)}
        dot(0,0,15,ivory);poly(mint,-12,-47,12,-47,0,-22);p.restore();
      }
    }else if(type==='craps'){
      for(const x of [110,209]){
        p.save();p.translate(x,161);p.rotate(x<150?-.12:.13);box(-39,-39,78,78,ivory);
        for(const k of [-21,21])for(const j of [-21,21])dot(k,j,9,'#311711');
        if(x<150)dot(0,0,10,red);
        p.restore();
      }
    }else if(type==='football'){
      box(42,115,236,93,'#205b3c');
      for(let i=0;i<7;i++)box(50+36*i,119,4,86,mint);
      p.save();p.translate(160,161);p.rotate(-.52);p.scale(1.74,1);
      dot(0,0,34,'#53180c');dot(0,0,29,'#a6401c');box(-16,-3,32,6,ivory);
      for(const x of [-10,0,10])box(x-2,-9,4,18,ivory);p.restore();
    }else if(type==='pusher'||type==='claw'){
      box(44,116,232,18,'#863926');
      for(let i=0;i<19;i++){
        const x=59+24*(i%9),y=164+i*1.8+Math.sin(i)*6;
        dot(x,y,16,'#85371b');dot(x,y,13,type==='claw'&&i%2?mint:amber);
        dot(x,y,8,'#b46323');
      }
      if(type==='claw')poly(ivory,150,113,170,113,170,129,205,146,191,180,187,152,160,137,133,152,129,180,115,146,150,129);
    }else if(type==='pachinko'||type==='pinball'){
      for(let j=0;j<4;j++)for(let i=0;i<7;i++)dot(57+31*i+15*(j%2),126+j*23,5,amber);
      dot(153,144,16,mint);dot(147,138,6,ivory);
      if(type==='pinball')for(const x of [95,223])dot(x,170,23,red);
    }else if(type==='ladder'){
      for(let i=0;i<5;i++)box(89,114+19*i,142,14,i===2?mint:amber);
      poly(ivory,46,129,79,160,46,191);poly(ivory,274,129,241,160,274,191);
    }else for(let i=0;i<3;i++){
      const x=42+i*80;
      box(x,116,73,91,grad(0,116,0,91,'#734929','#ebca8d','#fae2a8','#7b532e'));
      p.fillStyle=type==='devil'?'#aa1112':i===1?'#2c231b':'#912422';p.font='bold 75px Georgia,serif';
      const symbols=type==='loteria'?['♥','♠','♦']:type==='fruit'?['●','●','7']:['7','♠','7'];
      p.fillText(type==='devil'?'6':symbols[i],x+36,185);
    }
  }
  const face=(slot,type)=>{
    const x=slot%9*204, y=512+Math.floor(slot/9)*304, k=slot%3;
    p.save();p.translate(x,y);p.scale(204/320,304/512);
    const base=['#611d1e','#243936','#422d34'][k];
    const trim=grad(0,0,310,0,'#6d3823','#d09951','#945a30','#e0a95b','#603621');
    box(0,0,320,510,'#211516');box(6,4,308,495,trim);box(15,12,290,480,base);
    for(let i=0;i<9;i++)for(const x of [24,297])dot(x,35+22*i,4,i%3?'#edab4f':'#6d321b');
    for(const y of [22,95,220,280,383])box(34,y,252,7,trim);
    box(37,31,246,61,'#1e1413');p.textAlign='center';p.fillStyle='#ffce7a';
    insert(type);
    box(53,236,214,29,'#120d0b');
    for(let i=0;i<3;i++)dot(113+i*48,250,6,'#ad7e32');
    box(25,299,270,174,'#281918');box(34,310,252,154,base);
    for(let x=64;x<270;x+=24)box(x,331,12,103,'#1f1517');
    for(let i=0;i<98;i++)box(4+rnd()*311,9+rnd()*480,rnd()*5,rnd()*10,'#15101235');
    p.restore();return [x,y,204,303];
  };
  // The last atlas column contains the textile, doors and fluted metal trim.
  const stone=[0,0,512,512],floorTile=[512,0,512,512],runner=[1024,0,256,512];
  const grille=[1280,0,256,512],metal=[1792,256,256,256],plain=[1600,336,12,12];
  const shadow=[1792,0,256,256],flare=[1536,0,256,256];
  const door=[1838,512,208,510],banner=[1838,1024,208,510],brass=[1838,1536,208,510];
  p.save();p.translate(1838,512);
  box(0,0,208,510,'#231516');
  for(let i=0;i<8;i++){
    box(i*26,2,24,508,grad(i*26,0,24,0,'#37272a','#654031','#39251c'));
    for(let j=0;j<14;j++)box(i*26+rnd()*24,rnd()*407,1,100,'#170a1159');
  }
  for(const y of [22,103,362,463]){
    box(0,y,208,24,'#151619');box(0,y,208,2,'#837258');
    for(let i=0;i<8;i++)dot(12+i*26,y+10,4,'#716053');
  }
  box(101,0,6,510,'#100910');
  for(const x of [75,134]){
    dot(x,247,20,'#b47833');dot(x,247,15,'#231619');dot(x,233,6,'#bf9456');
  }
  p.translate(0,512);
  poly('#822d25',0,0,208,0,208,510,102,433,0,510);
  for(const x of [10,18,187,195])box(x,8,3,439,'#c78846');
  poly('#cd914a',103,65,183,208,103,376,23,208);
  poly('#652123',103,82,170,208,103,349,35,208);
  dot(103,197,49,'#d9a967');box(75,209,56,51,'#d9a967');
  for(const x of [83,123])dot(x,193,16,'#4a1413');
  poly('#4a1413',103,209,113,226,93,226);
  for(let j=0;j<4;j++)box(82+j*13,242,4,22,'#4a1413');
  for(let j=0;j<11;j++)box(j*19,0,15,440,'#1707181d');
  box(0,512,208,512,grad(0,512,208,0,'#6c4029','#d7a262','#8f5924','#563022'));
  p.restore();grunge(1838,512,208,1536,33);
  // Permanent face tiles and separate number glyphs let every floor share the
  // same texture. No redraw, readback or mipmap generation on floor changes.
  const faces={};
  for(const [i,type] of ['reels','pachinko','pusher','wheel','craps','loteria','football','claw','fruit','ladder','pinball','devil'].entries()){
    faces[type]=face(i,type);
  }
  faces.roulette=faces.spinner=faces.wheel;
  const digits=[];
  box(0,1150,1130,140,'#1e1413');
  p.textAlign='center';p.fillStyle='#ffda89';p.font='bold 101px Georgia,serif';
  for(let i=0;i<=10;i++){
    p.fillText(i===10?'№':i,50+100*i,1250,88);
    digits.push([i*100+1,1152,98,125]);
  }
  if(parallel){
    const timeout=performance.now()+2500;
    while(!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)&&performance.now()<timeout){
      if(gl.isContextLost())throw Error('WebGL unavailable');
      await new Promise(done=>setTimeout(done,12))
    }
  }
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const attr=name=>gl.getAttribLocation(program,name);
  const pos=attr('position'),uv=attr('uv'),tint=attr('tint'),mark=attr('mark');
  const loc=name=>gl.getUniformLocation(program,name);
  const eye=loc('eye'),camera=loc('camera'),lens=loc('lens'),clock=loc('time'),goal=loc('target');
  const actor=loc('actor'),pose=loc('pose'),sway=loc('sway'),mist=loc('mist');
  const actorLight=loc('actorLight'),fogScale=loc('fogScale');
  const buffer=gl.createBuffer(), npcCache=new Map();
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  atlas.width=atlas.height=1;
  gl.enable(gl.DEPTH_TEST);
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(tint);
  // Pre-bake the warm lamp pools into the static vertex colors. The same
  // attenuation is sampled once per nearby person, not per visible pixel.
  function light(x,y,z){
    const dz=z-Math.floor(z*.2)*5-2.5;
    const dx=Math.abs(x)-4.765;
    const d=Math.abs(x)-6.85;
    return 1/(1+.61*(dx*dx+(y-2.47)**2+dz*dz))+
      1/(1+.31*(x*x+(y-4.5)**2+dz*dz))+
      1/(1+.74*(d*d+(y-1.3)**2+(dz-1.4)**2));
  }
  let previous;
  const groups=[], visible=[];
  function build(room){
    seed=193*room.floor+72;
    groups.length=0;
    const {near:N,far:F}=room;
    let setup=null,detail=false;
    const bins=new Map();
    function quad(a,b,c,d,texture,shade=1,id=0,r=0){
      const [x,y,w,h]=texture;
      const flat=typeof shade==='number';
      const red=flat?shade:shade[0],green=flat?shade:shade[1],blue=flat?shade:shade[2];
      const z=setup?setup.z:(a[2]+c[2])*.5, xx=setup?setup.x:(a[0]+c[0])*.5;
      const row=Math.round((z+1)*.2), side=Math.abs(xx)>1.95?Math.sign(xx):0;
      const layer=r?2:texture===shadow||texture===banner?1:0;
      const fine=layer===2?r<.1:layer===0&&detail;
      const key=((row*3+side)*3+layer)*2+(fine?1:0);
      let batch=bins.get(key);
      if(!batch){
        batch={layer,fine,row,side,loX:Infinity,hiX:-Infinity,loZ:Infinity,hiZ:-Infinity,data:new Float32Array(2560),used:0};
        bins.set(key,batch);
      }
      if(batch.used+60>batch.data.length){
        const next=new Float32Array(batch.data.length*2);
        next.set(batch.data);batch.data=next;
      }
      const out=batch.data;
      let o=batch.used;
      function put(v,u,t){
        let vx=v[0],vy=v[1],vz=v[2];
        if(setup){
          const sx=setup.x+vx*setup.c+vz*setup.s;
          vz=setup.z-vx*setup.s+vz*setup.c;vx=sx;
        }
        batch.loX=Math.min(batch.loX,vx-r);batch.hiX=Math.max(batch.hiX,vx+r);
        batch.loZ=Math.min(batch.loZ,vz-r);batch.hiZ=Math.max(batch.hiZ,vz+r);
        const l=light(vx,vy,vz),occlusion=.68+.32*Math.min(1,vy*2.6);
        out[o++]=vx;out[o++]=vy;out[o++]=vz;
        out[o++]=(x+2+(w-4)*u)/2048;out[o++]=(y+2+(h-4)*t)/2048;
        out[o++]=r?red:red*(.78+l)*occlusion;
        out[o++]=r?green:green*(.72+.67*l)*occlusion;
        out[o++]=r?blue:blue*(.70+.36*l)*occlusion;
        out[o++]=id;out[o++]=r;
      }
      put(a,0,0);put(b,1,0);put(c,1,1);
      for(let i=0;i<10;i++)out[o+i]=out[o+i-30];
      o+=10;
      for(let i=0;i<10;i++)out[o+i]=out[o+i-20];
      o+=10;
      put(d,0,1);batch.used=o;
    }
    function wall(x,y,z,w,h,tex,s,id=0){
      quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],tex,s,id);
    }
    function plane(x,y,z,w,d,tex,s){
      quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],tex,s);
    }
    function block(x,y,z,w,h,d,tex,s=1){
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      detail=Math.min(w,h,d)<.042||Math.max(w,h,d)<.21;
      wall(x,y,c,w,h,tex,s);wall(x,y,e,w,h,tex,s);
      for(const i of [a,b])quad([i,y+h,c],[i,y+h,e],[i,y,e],[i,y,c],tex,s*.81);
      plane(x,y+h,z,w,d,tex,s*1.13);
      if(y>.05)plane(x,y,z,w,d,tex,s*.56);
      detail=false;
    }
    function glow(x,y,z,r,c,id=0){
      const q=[x,y,z];quad(q,q,q,q,flare,c,id,r);
    }
    function lantern(x,y,z){
      for(const i of [-1,1]){
        block(x,y+i*.22,z,.27,.056,.27,metal);
        for(const j of [-1,1])block(x+.11*i,y-.21,z+.11*j,.019,.46,.019,metal);
      }
      block(x,y-.19,z,.149,.38,.149,plain,2.2);
      block(x,y,z,.26,.029,.26,metal);
      glow(x,y,z,.99,[.96,.8,.62]);
    }
    function station(s,k){
      setup={x:s.x,z:s.z,s:Math.sin(s.yaw),c:Math.cos(s.yaw)};
      const id=s.id;
      plane(0,.033,0,2.05,1.96,shadow,1);
      block(0,.025,0,1.14,2.05,.86,metal);
      block(0,0,0,1.22,.14,1.06,metal,1.44);
      block(0,.138,0,1.17,.027,.93,brass);
      block(0,2.06,0,1.23,.115,.96,metal,1.48);
      block(0,2.17,0,1.02,.09,.81,metal,1.15);
      block(0,2.25,0,.21,.085,.20,brass);
      for(const d of [-1,1]){
        block(d*.558,.176,0,.055,1.86,.905,metal,1.38);
        block(d*.533,.167,.457,.034,1.91,.041,brass,.9);
        block(d*.533,.167,-.458,.034,1.91,.041,brass,.65);
        block(d*.586,.207,0,.009,1.78,.75,metal,.78);
        for(const j of [-1,1])block(d*.595,.217,j*.351,.009,1.76,.018,brass,.74);
        wall(0,2.31,d*.075,.139,.196,plain,[2.9,1.88,.64],-id);
        quad([d*.07,2.51,-.08],[d*.07,2.51,.08],[d*.07,2.31,.08],[d*.07,2.31,-.08],plain,[2.9,1.88,.64],-id);
      }
      block(0,2.49,0,.17,.03,.17,brass);
      glow(0,2.399,0,.96,[1.15,.88,.47],-id);
      wall(0,.122,.444,-1.05,1.915,id===666?faces.devil:faces[typeOf(id)]||faces.reels,1.17,id);
      wall(.207,1.692,.451,-.184,.218,digits[10],1.14,id);
      for(let i=0;i<3;i++)wall(.036-i*.127,1.692,.451,-.147,.218,digits[Math.floor(id/(100/10**i))%10],1.14,id);
      block(0,.799,.495,1.16,.137,.22,metal,1.54);
      block(0,.811,.603,1.12,.023,.027,brass);
      for(let j=-1;j<=1;j++)block(j*.227,.936,.523,.126,.046,.11,plain,j?.53:.91);
      block(.593,1.04,.137,.103,.135,.152,brass);
      block(.631,1.12,.139,.035,.39,.04,brass);
      block(.631,1.49,.139,.106,.119,.117,metal,1.91);
      for(let i=0;i<5;i++)block(0,.54+i*.083,-.436,.79,.044,.051,metal,.48);
      glow(0,1.48,.47,.69,[.28,.19,.096],id);
      setup=null;
      if(s.kind>=0)plane(s.nx,.028,s.nz,1.21,1.1,shadow,.83);
    }
    // Slabs, nave, and continuous shell of the barrel vault.
    for(let z=N;z<F;z+=4){
      const d=Math.min(4,F-z),mid=z+d/2;
      for(let x=-6;x<=6;x+=4)for(const j of [-1,1]){
        plane(x,0,mid+j*d*.25,4,d*.5,[512,j<0?256:0,512,256],1.04);
      }
      plane(0,.011,mid,1.92,d,runner,1.2);
      for(const s of [-1,1]){
        const x=7*s;
        plane(s*6,3.43,mid,2.2,d,stone,.63);
        quad([x,3.61,z],[x,3.61,z+d],[x,0,z+d],[x,0,z],stone,.87);
      }
      for(let i=0;i<18;i++){
        const pos=(j,zz)=>[Math.cos(j*pi/18)*5.25,3.31+Math.sin(j*pi/18)*2.88,zz];
        quad(pos(i,z),pos(i+1,z),pos(i+1,z+d),pos(i,z+d),[0,0,128,512],.72);
      }
    }
    for(const z of [N,F]){
      for(let x=-6;x<=6;x+=4)for(const y of [0,3.5])wall(x,y,z,4,3.5,stone,.94);
      const s=z===F?-1:1;
      wall(0,0,z+.018*s,2.91,3.83,door,1.18);
      for(const k of [-1,1]){
        for(let j=0;j<6;j++)block(1.67*k,j*.645,z+.06*s,.47,.625,.22,[0,128,128,128],1.1);
        wall(3.42*k,1.05,z+.046*s,1.42,3.38,banner,1.02);
        block(3.42*k,4.41,z+.06*s,1.63,.089,.127,brass);
        lantern(2.04*k,2.51,z+.21*s);
      }
      block(0,3.82,z+.07*s,3.88,.36,.26,[0,128,512,64],1.08);
      for(let i=0;i<13;i++){
        const pos=(a,r)=>[Math.cos(a*pi/13)*r,3.86+Math.sin(a*pi/13)*r*.72,z+.208*s];
        quad(pos(i,2.016),pos(i+1,2.016),pos(i+1,1.56),pos(i,1.56),[0,0,128,64],.98);
      }
      wall(0,4.21,z+.05*s,.89,.68,grille,1.3);
      glow(0,4.46,z+.12*s,1.18,[1,.5,.3]);
    }
    for(const {x,z,r} of room.posts){
      const sign=Math.sign(x);
      for(let i=0;i<5;i++)block(x,.63*i,z,.606,.628,.606,[0,0,128,128],1-.023*i);
      for(const [y,w,h] of [[0,.79,.2],[.2,.71,.146],[2.92,.72,.178],[3.09,.97,.32]]){
        block(x,y,z,w,h,w,[0,128,128,64],1.09);
      }
      plane(x,.024,z,1.95,1.95,shadow,1);
      lantern(x-sign*.415,2.47,z);
      const a=sign*6.973;
      const b=z+1.6;
      quad([a,2.89,b-.74],[a,2.89,b+.74],[a,.39,b+.74],[a,.39,b-.74],grille,.93);
      for(let j=-2;j<=2;j++)block(a-sign*.049,.4,b+.29*j,.079,2.54,.04,metal,.81);
      for(const y of [.34,2.88])block(a-sign*.067,y,b,.169,.12,1.78,[0,0,256,64]);
      glow(a-sign*.145,1.33,b,1.24,[.69,.33,.08]);
      for(const d of [-1,1]){
        wall(x,1.72,z+d*.316,.473,1.085,banner,.94);
        block(x,2.796,z+d*.341,.565,.052,.061,brass,.83);
      }
      if(x<0)continue;
      // Raised stone arch rings span the columns. Both faces remain visible.
      for(let i=0;i<18;i++){
        const pos=(j,d,outer)=>[Math.cos(j*pi/18)*(outer?5.23:4.76),3.22+Math.sin(j*pi/18)*(outer?2.96:2.51),z+d];
        for(const d of [-.23,.23])quad(pos(i,d,1),pos(i+1,d,1),pos(i+1,d,0),pos(i,d,0),[0,0,128,64],.86+rnd()*.2);
        quad(pos(i,-.23,0),pos(i+1,-.23,0),pos(i+1,.23,0),pos(i,.23,0),[0,0,128,64],.78);
      }
      block(0,4.06,z,.049,1.86,.049,metal);
      for(let j=0;j<6;j++){
        const a=j*tau/6;
        setup={x:0,z,c:Math.cos(a),s:Math.sin(a)};
        block(0,4.02,.46,.061,.064,.93,metal);
        block(0,3.98,.784,.96,.123,.069,metal,1.33);
        block(0,4.1,.89,.085,.29,.085,plain,2.5);
        glow(0,4.31,.89,.562,[.86,.65,.34]);
        setup=null;
      }
      glow(0,4.24,z,1.59,[.4,.29,.19]);
      for(let i=0;i<26;i++){
        const a=[(rnd()-.5)*12,.18+rnd()*4.09,z+(rnd()-.5)*5];
        quad(a,a,a,a,flare,[2.3,1.22,.45],0,.011+rnd()*.043);
      }
    }
    room.stations.forEach(station);
    let length=0;
    for(const b of bins.values())length+=b.used;
    const data=new Float32Array(length);
    let offset=0;
    // Neighbouring visible chunks coalesce into a single draw. Small details
    // are kept separate so distant trim can drop out without splitting rows.
    const ordered=Array.from(bins.values()).sort((a,b)=>a.layer-b.layer||a.fine-b.fine||a.row-b.row||a.side-b.side);
    for(const b of ordered){
      const rx=(b.hiX-b.loX)*.5, rz=(b.hiZ-b.loZ)*.5;
      groups.push({x:b.loX+rx,z:b.loZ+rz,r:Math.sqrt(rx*rx+rz*rz),fine:b.fine,
        layer:b.layer,first:offset/10,count:b.used/10,used:0,depth:0});
      data.set(b.data.subarray(0,b.used),offset);offset+=b.used;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  }
  function geometry(){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(uv);gl.enableVertexAttribArray(mark);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,40,0);
    gl.vertexAttribPointer(uv,2,gl.FLOAT,false,40,12);
    gl.vertexAttribPointer(tint,3,gl.FLOAT,false,40,20);
    gl.vertexAttribPointer(mark,2,gl.FLOAT,false,40,32);
    gl.uniform1f(actor,0);
  }
  function person(kind,variant,lod){
    const key=kind*16+variant*2+lod;
    if(npcCache.has(key))return npcCache.get(key);
    const data=undead(kind,variant,lod);
    const shape={buffer:gl.createBuffer(),length:data.length/6};
    gl.bindBuffer(gl.ARRAY_BUFFER,shape.buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    npcCache.set(key,shape);
    return shape;
  }
  const fog=[[.089,.094,.112],[.076,.108,.113],[.10,.083,.115]];
  const frontFirst=(a,b)=>a.layer-b.layer||a.depth-b.depth;
  let viewportW=0,viewportH=0;
  // Keep the display surface resident. Changing the WebGL backing dimensions
  // during a turn otherwise forces a GPU sync and reallocates the depth buffer.
  function viewport(aspect,quality){
    const W=Math.round(Math.min(626,794*aspect)),H=Math.round(W/aspect);
    const w=Math.max(2,Math.round(W*quality)),h=Math.max(2,Math.round(H*quality));
    if(canvas.width!==W||canvas.height!==H){
      canvas.width=W;canvas.height=H;
      viewportW=0;
    }
    if(w===viewportW&&h===viewportH)return;
    gl.viewport(0,H-h,w,h);
    canvas.style.transformOrigin='0 0';
    canvas.style.transform=w===W?'translateZ(0)':'scale3d('+(W/w)+','+(H/h)+',1)';
    viewportW=w;viewportH=h;
  }
  function draw(model){
    const {room,x,z,y=1.5,yaw,pitch=0,t=0,target,quality=1,moving=false}=model;
    const low=model.lowPower||quality<.76;
    const aspect=model.aspect||(canvas.clientWidth||450)/(canvas.clientHeight||300);
    viewport(aspect,quality);
    if(previous!==room){build(room);previous=room}
    const v=Math.min(1.55,1.65*aspect),h=v/aspect;
    const [fr,fg,fb]=fog[Math.floor((room.floor-1)/5)%3];
    gl.clearColor(fr,fg,fb,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const c=Math.cos(yaw),s=Math.sin(yaw), cp=Math.cos(pitch),sp=Math.sin(pitch);
    gl.uniform3f(eye,x,y,z);gl.uniform4f(camera,c,s,cp,sp);
    gl.uniform2f(lens,h,v);gl.uniform1f(clock,t%600);gl.uniform1f(goal,target);gl.uniform3f(mist,fr,fg,fb);
    gl.uniform1f(fogScale,low?.0145:.0057);
    // A conservative horizontal frustum includes raised and lowered views.
    const limit=low?17:28, side=Math.sqrt(1+h*h);
    const shift=sp>0?sp*(6.2-y):-sp*y;
    visible.length=0;
    let run=null;
    for(const group of groups){
      const dx=group.x-x,dz=group.z-z,r=group.r;
      const depth=(dx*s+dz*c)*cp+shift;
      if(depth < -r||Math.abs(dx*c-dz*s)*h>depth+side*r)continue;
      const reach=(group.fine?(low?5:10):limit)+r;
      if(dx*dx+dz*dz>reach*reach)continue;
      if(run&&run.layer===group.layer&&run.first+run.used===group.first){
        run.used+=group.count;
      }else{
        group.depth=depth;
        group.used=group.count;
        visible.push(group);
        run=group;
      }
    }
    visible.sort(frontFirst);
    geometry();
    gl.disable(gl.BLEND);
    let j=0;
    for(;j<visible.length&&visible[j].layer===0;j++){
      const group=visible[j];
      gl.drawArrays(gl.TRIANGLES,group.first,group.used);
    }
    gl.uniform1f(actor,1);
    gl.disableVertexAttribArray(uv);gl.disableVertexAttribArray(mark);
    gl.vertexAttrib2f(mark,0,0);
    const cast=Number(model.cast)||0;
    const range=low?14:24;
    const animate=!moving||!low;
    if(!animate)gl.uniform2f(sway,0,0);
    for(const npc of room.stations){
      if(npc.kind<0)continue;
      const dx=npc.nx-x,dz=npc.nz-z,d=dx*dx+dz*dz;
      if(d>range*range)continue;
      const view=(dz*c+dx*s)*cp+sp*(1-y);
      if(view< -1.45||Math.abs(dx*c-dz*s)*h>view+side*1.45)continue;
      const chat=model.talking===npc.id;
      const lod=!chat&&d>(low?(moving?8:16):56)?1:0;
      const variant=(npc.id+cast)%3;
      const mesh=person(npc.kind,variant,lod);
      const facing=chat?Math.atan2(-dx,-dz):npc.nyaw;
      const l=light(npc.nx,1.45,npc.nz);
      gl.uniform3f(actorLight,.78+l,.72+.67*l,.70+.36*l);
      gl.uniform4f(pose,npc.nx,npc.nz,Math.cos(facing),Math.sin(facing));
      if(animate)gl.uniform2f(sway,.0045*Math.sin(t*1.7+npc.id),.004*Math.cos(t*1.9+npc.id));
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
      gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);
      gl.vertexAttribPointer(tint,3,gl.FLOAT,false,24,12);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length);
    }
    geometry();
    gl.enable(gl.BLEND);gl.depthMask(false);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    for(;j<visible.length&&visible[j].layer===1;j++){
      const group=visible[j];
      gl.drawArrays(gl.TRIANGLES,group.first,group.used);
    }
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    for(;j<visible.length;j++){
      const group=visible[j];gl.drawArrays(gl.TRIANGLES,group.first,group.used);
    }
    gl.depthMask(true);
  }
  return {draw,ready:()=>true};
}
