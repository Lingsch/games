import {typeOf} from './mix.js';

// A short vaulted gallery. Units are metres, with +z into the hall.
export function floorView(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  const atlas=document.createElement('canvas');
  atlas.width=atlas.height=2048;
  const p=atlas.getContext('2d');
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
      for(let k=0;k<125;k++)box(rnd()*127,rnd()*h,1+rnd()*24,rnd()*6,rnd()>.43?'#1b12111a':'#f6d7b911');
      for(let k=0;k<26;k++)box(rnd()*127,0,2+rnd()*7,rnd()*12,'#120f1070');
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
  function insert(id){
    const type=typeOf(id);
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
      p.fillStyle=id===666?'#aa1112':i===1?'#2c231b':'#912422';p.font='bold 75px Georgia,serif';
      const symbols=type==='loteria'?['♥','♠','♦']:type==='fruit'?['●','●','7']:['7','♠','7'];
      p.fillText(id===666?'6':symbols[i],x+36,185);
    }
  }
  const face=(k,num)=>{
    p.save();p.translate(k*320,512);
    const base=['#611d1e','#243936','#422d34'][k];
    const trim=grad(0,0,310,0,'#6d3823','#d09951','#945a30','#e0a95b','#603621');
    box(0,0,320,510,'#211516');box(6,4,308,495,trim);box(15,12,290,480,base);
    for(let i=0;i<9;i++)for(const x of [24,297])dot(x,35+22*i,4,i%3?'#edab4f':'#6d321b');
    for(const y of [22,95,220,280,383])box(34,y,252,7,trim);
    box(37,31,246,61,'#1e1413');p.textAlign='center';p.fillStyle='#ffce7a';
    p.font='bold 49px Georgia,serif';p.fillText(num!=null?'№ '+String(num).padStart(3,'0'):['777','LUCK','DICE'][k],160,78,223);
    insert(num);
    box(53,236,214,29,'#120d0b');
    for(let i=0;i<3;i++)dot(113+i*48,250,6,'#ad7e32');
    box(25,299,270,174,'#281918');box(34,310,252,154,base);
    for(let x=64;x<270;x+=24)box(x,331,12,103,'#1f1517');
    for(let i=0;i<850;i++)box(4+rnd()*311,9+rnd()*480,rnd()*5,rnd()*10,'#15101235');
    p.restore();grunge(k*320,512,320,510,25);
  };
  face(0,1);face(1);face(2);
  // Cut the individual portrait silhouettes and extend their costumes to the floor.
  const people=new Image();let dirty=true;
  function cast(){
    for(let k=0;k<5;k++){
      p.save();p.translate(k*400,1024);
      p.beginPath();p.rect(0,0,400,1000);p.clip();
      const ghost=k===1, king=k===4;
      const base=['#2d1917','#4d8f84','#574332','#2f1922','#482939'][k];
      const trim=['#b28249','#aed9bd','#746047','#99332a','#b19b77'][k];
      const cloth=grad(23,0,357,0,'#100f13',base,'#100d11',base,'#0b0a0c');
      if(ghost)p.globalAlpha=.86;
      for(const s of [-1,1]){
        p.save();p.translate(200,0);p.scale(s,1);
        if(!ghost){
          poly('#100f12',1,545,120,545,98,917,28,958);
          poly('#1f1b1b',28,596,95,630,54,899);
          poly('#100c0d',23,922,90,909,153,972,149,990,17,989);
        }
        poly(base,100,243,155,272,194,453,165,631,112,591,122,420,78,312);
        poly('#110d1077',125,319,161,425,162,567,105,547);
        poly(trim,121,545,183,574,177,589,112,561);
        for(let i=0;i<4;i++){
          const x=117+i*13;
          poly(ghost?'#8dd6bc':'#ae8860',x,574+i*4,x+12,578+i*4,x+4,646+i*4,x-2,661,x-5,629);
        }
        p.restore();
      }
      poly(cloth,46,279,155,211,242,218,358,279,305,500,ghost?393:350,ghost?944:747,221,ghost?980:697,201,ghost?935:624,64,ghost?971:747,98,491);
      for(const s of [-1,1]){
        p.save();p.translate(200,0);p.scale(s,1);
        poly(trim,104,251,120,314,99,347,120,363,1,557,61,378);
        poly(base,94,261,108,313,84,349,111,363,0,556,33,379);
        poly('#0f0d1077',62,557,108,686,51,669);
        p.restore();
      }
      for(let i=0;i<6;i++)dot(200,419+i*36,6,trim);
      if(king)for(const dir of [-1,1]){
        p.save();p.translate(200,0);p.scale(dir,1);
        const fur=grad(27,0,154,0,'#402a39','#936e72','#d9bcb0','#6f515b');
        poly(fur,168,274,72,280,63,398,97,503,146,551,139,480,174,513,187,391);
        for(let i=0;i<14;i++){
          const x=95+((i*71)%64),y=309+i*12;
          poly('#332133',x,y,x+11,y+6,x+3,y+14,x-4,y+8);
        }
        poly('#51253d',58,374,125,490,88,603,180,733,104,713,12,423);
        poly('#b68d4b',68,409,113,502,81,617,69,610,101,503);
        p.restore();
      }
      const masks=[
        'M16 1 H194 L216 72 Q256 49 264 80 Q264 103 217 135 L205 206 L222 246 L266 287 L266 359 L193 399 H72 L0 374 L0 282 L76 223 L80 194 L63 169 Q0 150 6 109 L49 97Z',
        'M3 130 Q0 11 112 1 H182 L173 22 Q262 42 247 116 L239 172 L264 192 Q221 243 175 252 L203 284 L264 316 V397 H0 V312 L69 244 Q-15 226 3 130Z',
        'M4 130 L21 75 L74 26 L113 8 L168 32 Q242 61 249 158 L229 201 L266 237 V399 H0 V240 L74 203 L27 194Z',
        'M25 85 L49 32 L105 1 H184 L222 27 L243 112 L219 155 L205 221 L264 175 V399 H0 V173 L63 210 L31 147Z',
        'M27 9 L50 63 L86 2 L111 60 L131 2 L149 2 L167 53 L198 1 L209 62 L248 14 L237 113 L260 207 L247 252 L265 302 V400 H1 V265 L16 188 L29 113Z'
      ];
      p.save();p.translate(58,0);p.scale(284/266,1.02);
      p.clip(new Path2D(masks[k]));
      p.clip(new Path2D('M0 0H266V315L185 376L132 399L74 362L0 349Z'));
      p.drawImage(people,k%3*267,Math.floor(k/3)*400,265,398,0,0,266,400);
      p.restore();p.restore();
    }
    grunge(0,1024,2000,1000,16);dirty=true;
  }
  people.onload=cast;people.src='people.webp';
  let last, previous='', mesh, count, solid;
  const stone=[0,0,512,512], road=[512,0,512,512], iron=[1792,256,256,256], white=[1600,310,8,8];
  function generate(target,kind,floor){
    seed=193*floor+72;
    const list=[],effects=[];
    const side=target%2?1:-1;
    const focus=side*1.05;
    function quad(a,b,c,d,uv,shade=1,light=false){
      const [x,y,w,h]=uv;
      const color=typeof shade==='number'?[shade,shade,shade]:shade;
      const put=(v,u,t)=>(light?effects:list).push(...v,(x+2+(w-4)*u)/2048,(y+2+(h-4)*t)/2048,...color);
      put(a,0,0);put(b,1,0);put(c,1,1);put(a,0,0);put(c,1,1);put(d,0,1);
    }
    function sprite(x,y,z,w,h,tex,s,light=false){
      quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],tex,s,light);
    }
    function plane(x,y,z,w,d,tex,s){
      quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],tex,s);
    }
    function block(x,y,z,w,h,d,tex,s){
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      sprite(x,y,c,w,h,tex,s);
      for(const i of [a,b])quad([i,y+h,c],[i,y+h,e],[i,y,e],[i,y,c],tex,s*.68);
      plane(x,y+h,z,w,d,tex,s*1.15);
      plane(x,y,z,w,d,tex,s*.4);
    }
    function glow(x,y,z,r,c){
      sprite(x,y-r,z,r*2,r*2,[1536,0,256,256],c,true);
    }
    function lantern(x,y,z){
      block(x,y+.21,z,.025,3,.025,iron,.64);
      for(let j=0;j<4;j++)block(x,y-.22+.13*j,z,.27,.04,.26,iron,1.4);
      sprite(x,y-.18,z-.10,.177,.346,white,[2.7,1.5,.55]);
      for(let i=-1;i<=1;i++)block(x+i*.101,y-.2,z-.126,.013,.411,.015,iron,.6);
      block(x,y+.18,z,.302,.06,.305,iron,.83);
      glow(x,y,z-.16,.94,[1,.82,.52]);
    }
    function character(x,z,id,primary=false){
      const h=primary?2.31:1.93;
      sprite(x,id===1?.075:0,z,h*.4,h,[400*id,1024,400,1000],primary?1.06:.64);
      plane(x,.021,z,.98,.82,[1792,0,256,256],1);
      if(primary)glow(x,1.72,z+.15,1.19,[.72,.48,.24]);
    }
    function station(x,z,j,primary=false){
      const w=primary?1.16:1.03;
      block(x,0,z+.34,w,2.06,.69,iron,.94);
      block(x,.03,z+.32,w+.10,.14,.89,iron,1);
      block(x,2.05,z+.32,w+.06,.106,.78,iron,1.34);
      block(x,2.15,z+.32,w*.87,.119,.6,iron,.86);
      sprite(x,.05,z-.014,w,1.99,[320*(primary?0:1+j%2),512,320,510],primary?1.4:1.17);
      block(x,.801,z-.10,w+.015,.133,.421,iron,1.51);
      for(let i=-1;i<=1;i++)block(x+i*.235,.934,z-.239,.123,.043,.096,white,i? .48:.80);
      block(x+w/2+.07,1.16,z+.108,.038,.47,.045,iron,1.5);
      block(x+w/2+.07,1.61,z+.108,.084,.095,.084,white,.5);
      plane(x,.02,z+.03,w*1.8,1.8,[1792,0,256,256],1);
      glow(x,1.42,z-.104,.79,[.2,.13,.055]);
      if(primary)glow(x,2.3,z+.31,1.65,[.59,.36,.14]);
    }
    for(let z=-12;z<=20;z+=4){
      plane(0,0,z,4,4,road,.8);
      plane(0,.009,z,1.76,4,[1024,0,256,512],1.04);
      for(const k of [-1,1]){
        plane(k*4,0,z,4,4,road,.73);
        const x=k*3.68;
        quad([x,4,z-2],[x,4,z+2],[x,0,z+2],[x,0,z-2],stone,.93);
        const a=k*3.66;
        quad([a,3.27,z-.19],[a,3.27,z+1.38],[a,0,z+1.38],[a,0,z-.19],[1280,0,256,512],.85);
        for(let j=0;j<3;j++)block(k*2.95,j*.94,z+1.88,.48,.94,.53,[128,0,128,256],.92);
        for(const [y,w] of [[0,.87],[.25,.65],[2.39,.67],[2.63,.89]]){
          block(k*2.95,y,z+1.88,w,.208,w,[0,0,192,64],1.07);
        }
        if(z<15)lantern(k*2.46,2.19,z+1.48);
        if(z!==0||k!==side)station(k*2.87,z-.87,Math.round(z/4+6));
        if(z<11&&(z!==0&&z!==-4||k!==side))character(k*2.18,z-.69,(target+z+32+k)%5);
      }
      // Barrel vault with projecting radial voussoirs.
      for(let i=0;i<14;i++){
        const pos=(j,r,d)=>[Math.cos(j*pi/14)*r,2.73+Math.sin(j*pi/14)*r*.76,z+d];
        quad(pos(i,3.65,-2),pos(i+1,3.65,-2),pos(i+1,3.65,2),pos(i,3.65,2),stone,.68);
        for(const d of [1.62,2.02])quad(pos(i,3.55,d),pos(i+1,3.55,d),pos(i+1,2.82,d),pos(i,2.82,d),[0,0,128,126],.86+(.16*rnd()));
        quad(pos(i,2.82,1.61),pos(i+1,2.82,1.61),pos(i+1,2.82,2.03),pos(i,2.82,2.03),[0,128,128,64],.72);
      }
      if(z%8===0)lantern(0,3.55,z+.35);
    }
    for(let i=0;i<3;i++){
      const x=focus*(i%2?-1:1),z=i*8;
      station(x+.485,z,i,i===0);
      character(x-.53,z-.24,i?(kind+i)%5:kind,i===0);
    }
    for(let i=0;i<112;i++){
      const x=(rnd()-.5)*6.6,y=.16+rnd()*3.46,z=rnd()*21-9.6,r=.003+rnd()*.011;
      sprite(x,y,z,r,r*1.7,white,[2,.95,.26]);
    }
    solid=list.length/8;mesh=new Float32Array(list.concat(effects));count=mesh.length/8;
  }
  let render;
  if(gl){
    const program=gl.createProgram();
    function shader(type,src){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 position, tint;
      attribute vec2 uv;
      uniform vec4 view;
      uniform vec2 lens;
      varying mediump vec2 tex;
      varying mediump vec3 color,world;
      varying mediump float dist;
      void main(){
        vec3 a=position-view.xyz;
        float c=cos(view.w), s=sin(view.w);
        float z=c*a.z+s*a.x;
        gl_Position=vec4((c*a.x-s*a.z)*lens.x,a.y*lens.y,z*1.006-.21,z);
        tex=uv;color=tint;world=position;dist=z;
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec2 tex;
      varying vec3 color,world;
      varying float dist;
      uniform sampler2D atlas;
      uniform vec3 mist;
      uniform float time,glow;
      void main(){
        vec4 a=texture2D(atlas,tex);
        if(a.a<.06&&glow<.5)discard;
        float z=mod(world.z+.52,4.)-2.;
        vec3 q=vec3(abs(world.x)-2.46,world.y-2.19,z);
        float flame=(1.+.046*sin(time*7.+world.z))/(1.+dot(q,q)*.63);
        vec3 b=vec3(world.x,world.y-3.56,mod(world.z+3.65,8.)-4.);
        float pool=1./(1.+dot(b,b)*.56);
        float fog=1.-exp(-.0067*max(0.,dist-1.)*max(0.,dist-1.));
        float luma=dot(a.rgb,vec3(.27,.59,.14));
        vec3 base=mix(a.rgb,vec3(luma),.27);
        vec3 lit=base*(vec3(.68,.62,.61)+vec3(.98,.61,.31)*(flame+pool));
        if(glow>.5)gl_FragColor=vec4(a.rgb*color,a.a*(1.-fog));
        else gl_FragColor=vec4(mix(lit*color,mist,fog),a.a);
      }`);
    gl.linkProgram(program);gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [name,n,off] of [['position',3,0],['uv',2,12],['tint',3,20]]){
      const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,n,gl.FLOAT,false,32,off);
    }
    const uniform=name=>gl.getUniformLocation(program,name);
    const view=uniform('view'),lens=uniform('lens'),time=uniform('time'),glow=uniform('glow'),mist=uniform('mist');
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
    render=(m,x,y,z,yaw,h,v)=>{
      if(dirty){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);dirty=false;
      }
      const fog=[[.095,.071,.067],[.073,.087,.093],[.092,.065,.086]][Math.floor((m.floor-1)/5)%3];
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(view,x,y,z,yaw);gl.uniform2f(lens,h,v);gl.uniform1f(time,m.t||0);gl.uniform3f(mist,...fog);
      gl.depthMask(true);gl.uniform1f(glow,0);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES,0,solid);
      gl.depthMask(false);gl.uniform1f(glow,1);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      gl.drawArrays(gl.TRIANGLES,solid,count-solid);gl.depthMask(true);
    };
  }else{
    const g=canvas.getContext('2d');
    render=(m,x,y,z,yaw,h,v)=>{
      const W=canvas.width,H=canvas.height,F=H*v/2, cx=W*.5-F*yaw;
      g.fillStyle='#1d1918';g.fillRect(0,0,W,H);
      const haze=d=>Math.exp(-.0067*d*d);
      // Scanline floor casting preserves perspective on devices without WebGL.
      for(let row=0;row<H;row+=2){
        const top=row<H/2;
        const d=F*(top?4.75-y:y)/Math.abs(H/2-row);
        if(d>18)continue;
        const a=cx-F*x/d, w=4*F/d, b=(d+z+12)%4*127;
        g.globalAlpha=haze(d)*(top?.36:.74);
        for(let j=-2;j<=2;j++)g.drawImage(atlas,top?0:512,b,512,3,a+w*(j-.5),row,w+1,2);
        if(!top)g.drawImage(atlas,1024,b,256,3,a-.22*w,row,.44*w,2);
      }
      const draw=(sx,sy,sw,sh,X,Y,Z,w,l)=>{
        const d=Z-z;
        if(d<.28)return;
        g.globalAlpha=haze(d);
        g.drawImage(atlas,sx,sy,sw,sh,W/2+F*((X-x-w/2)/d-yaw),H/2+F*(y-Y-l)/d,F*w/d,F*l/d);
      };
      for(let zz=15;zz>-10;zz-=4){
        const d=zz+2-z;
        if(d<.2)continue;
        const scale=F/d, base=cx-scale*x, shoulder=H/2-(2.66-y)*scale;
        g.save();g.translate(base,shoulder);g.scale(scale,scale);g.globalAlpha=haze(d);
        for(let i=0;i<13;i++){
          g.fillStyle=i%2?'#564136':'#624e41';g.strokeStyle='#1e1615';g.lineWidth=.03;
          g.beginPath();g.arc(0,0,3.35,pi+i*pi/13,pi+(i+1)*pi/13);
          g.arc(0,0,2.58,pi+(i+1)*pi/13,pi+i*pi/13,true);g.closePath();g.fill();g.stroke();
        }
        g.restore();
        for(const k of [-1,1]){
          draw(0,0,512,512,k*4.59,0,zz+2,3.84,4.35);
          draw(128,0,128,512,k*2.96,0,zz+2,.55,2.7);
          draw(0,0,192,64,k*2.96,2.46,zz+1.98,.88,.24);
          draw(0,0,192,64,k*2.96,0,zz+1.98,.84,.26);
          draw(1280,80,256,381,k*2.75,2.0,zz+1.89,.28,.45);
          draw(1536,0,256,256,k*2.75,1.15,zz+1.88,2.1,2.1);
          draw(1792,0,256,256,k*2.79,-.16,zz,1.9,.31);
          draw(320,512,320,510,k*2.79,0,zz,1.06,2.1);
          if((zz+1)%8===0)draw(((zz+11+m.to+k)%5)*400,1024,400,1000,k*2.02,0,zz,.78,1.92);
        }
      }
      const a=m.to%2?1.05:-1.05;
      draw(1536,0,256,256,a,.24,.5,3.7,3.7);
      draw(1792,0,256,256,a,-.2,.01,3.4,.42);
      draw(0,512,320,510,a+.485,0,0,1.16,2.14);
      draw(m.kind*400,1024,400,1000,a-.53,0,-.24,.93,2.31);
      g.globalAlpha=1;
      const shade=g.createRadialGradient(W*.5,H*.5,H*.1,W*.5,H*.5,Math.max(H,W)*.69);
      shade.addColorStop(0,'#170d0900');shade.addColorStop(1,'#100a09b8');
      g.fillStyle=shade;g.fillRect(0,0,W,H);
    };
  }
  function draw(model){
    last=model;
    const aspect=(canvas.clientWidth||420)/(canvas.clientHeight||280);
    const w=Math.max(2,Math.round(Math.min(544,660*aspect))),h=Math.round(w/aspect);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const key=model.floor+'-'+model.to+'-'+model.kind;
    if(previous!==key){
      face(0,model.to);generate(model.to,model.kind,model.floor);dirty=true;previous=key;
    }
    const t=Math.max(0,Math.min(1,model.progress)), target=model.to%2?1.05:-1.05;
    const x=target*(2*t*t*(3-2*t)-1)+.034*Math.sin(t*9*pi);
    const y=1.37+.034*Math.sin(t*18*pi);
    const z=-10.7+t*8;
    const yaw=Math.atan2(target-x,-z)+(model.turn||0)*.43;
    const v=Math.min(1.59,2.03*aspect);
    render(model,x,y,z,yaw,v/aspect,v);
  }
  people.addEventListener('load',()=>{if(last)draw(last)});
  return {draw,ready:()=>people.naturalWidth>0};
}
