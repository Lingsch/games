// The hall, castings and weathering share a static plate. Only the drums,
// lever and engraved readouts need repainting during a pull.
export function cabinet(stage) {
  const make=()=>document.createElement('canvas');
  const canvas=make(), cache=make(), sheet=new Image();
  canvas.className='iron';
  canvas.setAttribute('aria-hidden','true');
  stage.append(canvas);
  const screen=canvas.getContext('2d',{alpha:false});
  let g=cache.getContext('2d',{alpha:false});
  let seed=2165;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const black='#090b0b', tau=2*Math.PI;
  const state={floor:1,won:false,type:'reels'};
  let title='',status='',paid=false,visible=true,icons=[1,0,2],old=icons;
  let base=icons,feature=null,stars=false,wild;
  let began=0,duration=0,task=0,last=0,scale=1,wide=0,tall=0,dirty=true;
  let full=true, sign=true, info=true, rolling=true, pulling=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function color(fill,line,w=1) {
    if(fill){g.fillStyle=fill;g.fill();}
    if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke();}
  }
  function poly(p,fill,line,w) {
    g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    if(fill)g.closePath();color(fill,line,w);
  }
  function path(d,fill,line,w) {
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p);}
  }
  function box(x,y,w,h,c,line,n) {
    g.beginPath();g.rect(x,y,w,h);color(c,line,n);
  }
  function oval(x,y,a,b,c,line,n) {
    g.beginPath();g.ellipse(x,y,a,b,0,0,tau);color(c,line,n);
  }
  function grad(x,y,a,b,...colors) {
    const p=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p;
  }
  const metal=(x,w)=>grad(x,0,x+w,0,'#131817','#5c5a4d','#a39a7e','#575852','#262f2d','#111717','#504c3b');
  const brass=(y,h)=>grad(0,y,0,y+h,'#ccad6c','#7e653c','#45321e','#9e8350','#35291f');
  const slate=(y,h)=>grad(0,y,0,y+h,'#57605a','#252d2b','#1d201e','#343b36','#151a19');
  function glow(x,y,r,c) {
    const f=g.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,f);
  }
  function mirror(draw) {
    for(const s of [-1,1]){g.save();g.scale(s,1);draw(s);g.restore();}
  }
  function stud(x,y,r=3) {
    oval(x,y+1,r+1,r+1,black);
    oval(x,y,r,r,brass(y-r,2*r));
    poly([x-r*.6,y+.3,x+r*.5,y-.8],null,'#31291b',.75);
  }
  // Tileable multiscale oxidation, with coarse pits and fine tool marks.
  function patina() {
    const tile=make();tile.width=tile.height=256;
    const q=tile.getContext('2d'), img=q.createImageData(256,256);
    const field=new Float32Array(65536);
    for(let n=4;n<=256;n*=2) {
      const a=new Float32Array(n*n);
      for(let k=0;k<a.length;k++)a[k]=rand()-.5;
      for(let y=0;y<256;y++) {
        const v=y*n/256,j=v|0,k=(j+1)%n,dy=v-j;
        for(let x=0;x<256;x++) {
          const u=x*n/256,i=u|0,l=(i+1)%n,dx=u-i;
          field[y*256+x]+=((a[j*n+i]*(1-dx)+a[j*n+l]*dx)*(1-dy)+(a[k*n+i]*(1-dx)+a[k*n+l]*dx)*dy)*(n>=128?96:60);
        }
      }
    }
    for(let i=0;i<field.length;i++) {
      const v=field[i],f=127+v;
      img.data[4*i]=f+(v>70?21:0);img.data[4*i+1]=f;
      img.data[4*i+2]=f-(v>48?22:0);img.data[4*i+3]=255;
    }
    q.putImageData(img,0,0);return tile;
  }
  const grain=patina();
  function texture(opacity,step) {
    g.save();g.globalCompositeOperation='overlay';g.globalAlpha=opacity;
    g.scale(step,step);g.fillStyle=g.createPattern(grain,'repeat');
    g.fillRect(-wide/step,-tall/step,2*wide/step,2*tall/step);
    g.restore();
  }
  function stone(x,y,w,h) {
    const v=Math.floor(28+rand()*25),f=`rgb(${v-3},${v+3},${v+2})`;
    const k=rand()*5;
    poly([x+2,y+k,x+w-4,y+1,x+w,y+h*.65,x+w-2,y+h-1,x+3,y+h-1,x,y+h-4],f,'#0d1111',1.6);
    poly([x+2,y+h-4,x+2,y+k,x+w-4,y+2],null,'#93978352',1.6);
    if(rand()>.42)poly([x+w*.6,y+2,x+w*.53,y+h*.46,x+w*.45,y+h*.5,x+w*.47,y+h*.74],null,'#060a0c77',1);
  }
  function chain(x,y,len,lean) {
    g.save();g.translate(x,y);g.rotate(lean);
    for(let j=0;j<len;j++){
      const w=j%2?.95:3.5;
      oval(0,10*j,w,7,null,black,3.9);
      oval(-.55,10*j-.9,w,7,null,j%2?'#4a4c43':'#666456',1);
    }
    g.restore();
  }
  function arch(x,y,w) {
    g.save();g.translate(x,y);g.scale(w/100,w/100);
    const d='M-100 142 V-78 Q-100 -156 0 -224 Q100 -156 100 -78 V142';
    path(d,'#080e10','#111516',65);
    path(d,null,'#444741',54);
    path(d,null,'#1d2423',42);
    path(d,null,'#54564d',36);
    path(d,null,'#313a36',32);
    mirror(()=>{
      for(let j=0;j<9;j++){
        const q=j/9;
        const x=100*(1-q*q),y=-78-156*q+10*q*q;
        const a=Math.atan2(200*q,156-20*q);
        poly([x-25*Math.cos(a),y+25*Math.sin(a),x+25*Math.cos(a),y-25*Math.sin(a)],null,'#121615',2.5);
      }
      for(let j=0;j<7;j++)stone(78,-78+j*32,45,32);
      box(69,-85,64,11,slate(-85,11),black);
      for(let j=0;j<4;j++)box(17+14*j,-138+j*8,4,258-j*8,metal(17+14*j,4));
    });
    glow(0,22,99,'#34585b77');
    g.restore();
  }
  function torch(x,y) {
    g.save();g.translate(x,y);
    glow(0,-23,152,'#d470223f');glow(0,-18,62,'#ff8a2b74');
    box(-5,3,10,40,metal(-5,10),black,2);
    poly([-16,-6,16,-6,7,13,-7,13],brass(-6,19),black,2);
    for(let i=0;i<8;i++){
      const z=rand()*16-8,h=rand()*28+10;
      poly([z-5,-6,z-2,-h*.6,z+rand()*9-6,-h,z+6,-9,z+3,-4],i<4?'#e8661b':'#ffc05c');
    }
    path('M-5 -5 Q4 -14 0 -25 Q8 -12 6 -5Z','#fff6ad');
    glow(0,-13,33,'#ffc36580');g.restore();
  }
  function hall() {
    box(-wide,-tall,wide*2,tall*2,'#101719');
    for(let j=-Math.ceil(tall/34);j<=3;j++){
      for(let x=-wide-50*(j&1);x<wide;x+=84)stone(x,j*34,84,34);
    }
    arch(0,76,153);
    mirror(()=>{
      arch(295,0,101);
      for(let i=0;i<2;i++){
        const x=155+277*i;
        for(let j=-Math.ceil(tall/41);j<4;j++)stone(x-13,j*41,51,41);
        box(x-14,-tall,9,tall+133,metal(x-14,9));
        for(const y of [-126,-116,104,120])box(x-22,y,72,12,slate(y,12),black,1.5);
      }
    });
    box(-wide,94,wide*2,tall,grad(0,94,0,300,'#0a1010','#222d2b','#0a0d0f'));
    for(let y=94;y<tall;y*=1.29){
      for(let j=-9;j<9;j++){
        const a=y*.67*(j+((Math.floor(y)%2)*.5)),b=a+y*.67;
        poly([a,y,b,y,b*1.29,y*1.29,a*1.29,y*1.29],rand()>.5?'#252b28':'#1d2423','#0d1112',2);
        poly([a,y+1,b,y+1],null,'#7486814a');
      }
    }
    box(-wide,-tall,2*wide,2*tall,'#050c10a3');
    glow(0,-136,230,'#65838869');
    mirror(()=>{
      chain(260,-tall-4,Math.ceil((tall+80)/10),.19);
      chain(355,-tall-6,Math.ceil((tall-15)/10),-.07);
      torch(wide<235?135:208,wide<235?-151:-46);
      if(wide<235)chain(104,-tall,Math.ceil((tall-130)/10),.08);
    });
    const vig=g.createRadialGradient(0,0,132,0,0,Math.max(tall,wide)*1.13);
    vig.addColorStop(0,'#060a0b00');vig.addColorStop(1,'#04070aeb');
    box(-wide,-tall,2*wide,2*tall,vig);
    oval(0,188,198,24,'#030709b8');
  }
  function panel(x,y,w,h,r,c,b=black,n=1) {
    poly([x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],c,b,n);
  }
  function casing() {
    panel(-143,-117,286,301,13,'#171a17',black,6);
    panel(-140,-116,280,288,10,slate(-110,260),'#8d7853',2);
    panel(-130,-102,260,211,7,'#222a27',black,5);
    // Ribbed pointed crown, recessed tracery and a tarnished keystone.
    const crown='M-141 -81 L-141 -111 Q-77 -115 0 -180 Q77 -115 141 -111 L141 -81Z';
    path(crown,'#11171a',black,10);
    path(crown,'#242a26','#907849',5);
    path(crown,null,'#3c3323',2);
    mirror(()=>{
      for(let i=0;i<5;i++){
        const x=14+i*22,y=-148+i*9;
        path(`M${x} -98 v-4 L${x} ${y+10} l8 -10 8 10 V-98Z`,'#0f1818','#63593e',1.5);
      }
      path('M6 -160 Q53 -124 125 -109',null,'#a58d5e',1.5);
      path('M16 -131 L96 -106 Q102 -115 106 -109 Q114 -110 108 -103 L100 -100 L91 -101 L15 -121 L8 -119 Q0 -123 8 -128 Q8 -136 16 -131Z',grad(0,-132,0,-102,'#887456','#d5bf91','#67563c'),black,1.5);
      // Flanking iron finials and fluted shafts.
      box(128,-106,17,211,metal(128,17),black,2);
      for(let j=0;j<4;j++)box(128+j*5,-91,1,170,'#131613');
      poly([126,-114,136,-141,147,-114,136,-101],metal(125,22),black,1.8);
      poly([136,-139,136,-104],null,'#ab9770',1);
      for(const y of [-107,-98,-52,43,84,92])box(124,y,24,8,brass(y,8),black);
      for(const y of [-81,-30,0,30,72])stud(136,y,4);
      chain(144,-93,8,-.05);
    });
    poly([0,-176,25,-133,0,-105,-25,-133],brass(-176,71),black,2);
    poly([0,-168,19,-133,0,-112,-19,-133],'#142825',black,2);
    path('M0 -156 Q8 -140 3 -135 Q9 -144 14 -139 Q12 -128 5 -128 L0 -118 L-5 -128 Q-12 -128 -14 -139 Q-9 -144 -3 -135 Q-8 -140 0 -156Z',brass(-156,38));
    panel(-128,-102,256,47,8,brass(-102,47),black,2);
    panel(-125,-99,250,41,7,slate(-99,41),black,1.5);
    panel(-122,-96,244,35,7,'#131916','#807355',1);
    panel(-126,-55,252,110,5,brass(-55,110),black,3);
    panel(-122,-51,244,102,3,'#080b0b','#181713',2);
    panel(-125,57,250,34,6,brass(57,34),black,2);
    panel(-122,60,244,28,5,'#0b1514',black,2);
    mirror(()=>{for(const y of [-79,74])stud(115,y,3)});
    // Projecting button shelf and the collection chute below it.
    poly([-142,94,142,94,154,109,154,159,143,171,-143,171,-154,159,-154,109],metal(-150,300),black,4);
    poly([-142,94,142,94,154,109,-154,109],slate(94,15),black,1.5);
    panel(-153,105,306,57,5,brass(105,57),black,2);
    panel(-150,108,300,51,4,slate(108,51),black,2);
    box(-139,162,278,25,metal(-139,278),black,3);
    panel(-77,164,154,22,4,'#0a0c09','#927843',2);
    poly([-76,183,-62,175,62,175,76,183],'#383931');
    mirror(()=>{
      for(let j=0;j<6;j++)box(87+8*j,166,4,15,black);
      for(const y of [115,151])stud(142,y,3);
    });
    for(let i=0;i<340;i++){
      const x=rand()*284-142,y=rand()*266-99;
      poly([x,y,x+rand()*5-2,y+rand()*7],null,rand()<.5?'#cfbc8f42':'#07080655',.35);
    }
  }
  const stamps=make(), side=196;
  function symbols() {
    // Desaturate and strip the white paper once. A translucent ink atlas
    // needs only ordinary source-over draws while the drums are moving.
    stamps.width=5*side;stamps.height=2*side;
    const ctx=stamps.getContext('2d',{willReadFrequently:true}), a=sheet.naturalWidth/3;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,stamps.width,stamps.height);
    for(let n=0;n<=9;n++){
      const x=(n%5)*side,y=n<5?0:side;
      if(n===9){
        ctx.font='bold 205px Georgia,serif';ctx.fillStyle='#851712';ctx.fillText('6',x+46,y+169);
      } else ctx.drawImage(sheet,n%3*a,Math.floor(n/3)*a,a,a,x,y,side,side);
    }
    const data=ctx.getImageData(0,0,stamps.width,stamps.height),p=data.data;
    for(let i=0;i<p.length;i+=4){
      const r=p[i],g=p[i+1],b=p[i+2],m=Math.min(r,g,b);
      if(m===255){p[i+3]=0;continue;}
      const alpha=255-(r*.3+g*.55+b*.15)*.45-m*.55;
      const tint=.55/alpha;
      p[i]=(r-m)*tint*229;p[i+1]=(g-m)*tint*192;p[i+2]=(b-m)*tint*136;p[i+3]=alpha;
    }
    ctx.putImageData(data,0,0);rolling=true;
    invalidate();
  }
  function lever(t) {
    const a=Math.sin(Math.min(t*1.65,1)*Math.PI),x=Math.min(wide-15,163+3*a),y=-54+95*a;
    box(142,33,26,28,brass(33,28),black,2);
    oval(161,47,10,16,metal(151,20),black,2);
    poly([159,45,x-3,y,x+3,y,165,45],metal(x-3,9),black,1.3);
    stud(161,47,4);
    box(x-8,y+8,16,9,brass(y+8,9),black);
    const f=g.createRadialGradient(x-6,y-7,1,x,y,17);
    ['#eacb8c','#8c5f36','#4e281c','#190f0c','#75512f'].forEach((c,i)=>f.addColorStop(i/4,c));
    oval(x,y,14,15,f,black,1.5);
    oval(x-5,y-7,3,2,'#e4cf9a94');
  }
  function paper() {
    for(let i=0;i<3;i++) {
      const x=(i-1)*79.6;
      g.save();g.beginPath();g.rect(x-38.5,-48,77,96);g.clip();
      box(x-39,-48,78,96,grad(0,-48,0,48,'#281a0e','#93663c','#d4ac6b','#f8daa0','#e9c890','#cbaa71','#8c6033','#291d12'));
      box(x-39,-48,78,96,grad(x-39,0,x+39,0,'#281d1080','#3e241000','#3e241000','#281d1080'));
      g.translate(x-38,-48);g.scale(.58,.58);
      g.globalCompositeOperation='overlay';g.globalAlpha=.29;
      g.drawImage(grain,0,0);g.restore();
    }
    mirror(()=>{
      box(38.6,-48,2.4,96,brass(-48,96));
      poly([126,-9,112,0,126,9],brass(-9,18),black);
    });
  }
  // Cut the wild die once. Its scrolling edges use the same crop as the ink
  // atlas, so the medallion never escapes the physical window of the reel.
  function wildStamp() {
    const surface=g;
    wild=make();wild.width=wild.height=side;
    g=wild.getContext('2d');
    g.scale(side/68,side/68);g.translate(34,34);
    oval(0,1,31,31,'#432c16',black,1.6);
    oval(0,0,31,31,brass(-31,62),'#2c1c10',1.1);
    oval(0,0,26,26,grad(0,-26,0,26,'#3c6459','#122521','#0e1d1b','#34534c'),black,1.6);
    for(let k=0;k<32;k++){
      g.rotate(tau/32);
      box(-.65,27,1.3,2.6,'#ffdb96');
    }
    for(const y of [18,-18])poly([0,y-3,3,y,0,y+3,-3,y],'#f5d486');
    g.font='bold 37px Georgia,serif';g.textAlign='center';
    g.fillStyle=black;g.fillText('W',0,14);
    g.fillStyle=grad(0,-15,0,12,'#ffefb6','#e6be71','#ffefb6');g.fillText('W',0,12);
    g=surface;
    return wild;
  }
  function seal(x,t) {
    // A brass star appears on the glass over the original result. Keep
    // enough of the underlying symbol visible to read both outcomes.
    g.save();g.translate(x+12,19);
    const a=Math.min(1,t*2);
    g.globalAlpha=a;g.scale(.6+.4*a,.6+.4*a);g.lineJoin='round';
    const p=[];
    for(let k=0;k<10;k++){
      const r=k%2?10.5:22;
      p.push(r*Math.sin(k*tau/10),-r*Math.cos(k*tau/10));
    }
    poly(p,'#442908a0','#2b1a0e',4);
    for(let k=0;k<20;k+=2){
      const j=(k+2)%20;
      poly([0,0,p[k],p[k+1],p[j],p[j+1]],k%4?'#b57620e3':'#ffe597f0');
    }
    poly(p,'#e4ba5210','#fff0b9',1.1);
    oval(0,0,4.4,4.4,'#81271c','#5a330c',1.3);
    oval(-1,-1.5,1.7,1.7,'#ffc586');
    g.restore();
  }
  function payline() {
    for(const col of feature.lines){
      const x=(col-1)*79.6;
      panel(x-34,-44,68,88,6,'#ffde670d','#3b230d',3.6);
      panel(x-34,-44,68,88,6,'transparent','#ffe99a',2);
      for(const y of [-39,39]){
        poly([x-15,y,x+15,y],null,'#edc067',1);
        poly([x-5,y,x,y-3.8,x+5,y,x,y+3.8],'#fff4b8','#704819',.8);
      }
    }
    poly([-115,0,115,0],null,'#46250db5',3.4);
    poly([-115,0,115,0],null,'#fff6bcde',1.5);
    mirror(()=>poly([115,-6,107,0,115,6],'#fff3ac','#563113',1));
  }
  function drums(t) {
    if(!sheet.naturalWidth)return;
    for(let i=0;i<3;i++) {
      const x=(i-1)*79.6,n=8+i*2,u=Math.min(t/(.66+i*.17),1);
      const offset=stars||icons[0]===9?0:n*(1-u)**1.45,j=Math.floor(offset);
      for(let k=j;k<=j+1;k++){
        const idx=k===0?icons[i]:k===n?old[i]:(k*5+i)%9;
        const y=(k-offset)*92-34,from=Math.max(0,-48-y),h=Math.min(68,48-y)-from;
        if(h>0)g.drawImage(idx===10?(wild||wildStamp()):stamps,idx%5*side,
            (idx>=5&&idx<10?side:0)+from*side/68,side,h*side/68,x-34,y+from,68,h);
      }
      if(stars)seal(x,t);
    }
    if(t===1&&!stars&&feature?.cash>0&&feature.lines.length)payline();
  }
  function words(txt,y,size,c) {
    g.font='bold '+size+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
    const label=String(txt).toUpperCase();
    g.fillStyle='#010405';g.fillText(label,0,y-1,213);
    g.fillStyle=c;g.fillText(label,0,y,213);
  }
  // Restore only the small windows which changed, in device pixels. An
  // integer crop avoids resampling the backdrop and softening its engraving.
  function restore(x,y,w,h) {
    if(full)return;
    const left=Math.floor(canvas.width/2+x*scale),top=Math.floor(canvas.height/2+y*scale);
    const width=Math.ceil(w*scale)+2,height=Math.ceil(h*scale)+2;
    g.setTransform(1,0,0,1,0,0);
    g.drawImage(cache,left,top,width,height,left,top,width,height);
    g.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  }
  function render(ms) {
    task=0;
    if(!visible||!wide||!tall)return;
    const t=duration?Math.min(1,Math.max(0,(ms-began)/duration)):1;
    if(t<1&&!dirty&&!full&&!sign&&!info&&ms-last<14){invalidate();return;}
    last=ms;
    if(dirty){
      g=cache.getContext('2d');seed=932+state.floor;
      g.setTransform(scale,0,0,scale,cache.width/2,cache.height/2);
      hall();casing();texture(.56,.55);texture(.34,1.38);paper();
      dirty=false;full=true;
    }
    g=screen;
    if(full){
      g.setTransform(1,0,0,1,0,0);g.drawImage(cache,0,0);
      sign=info=rolling=pulling=true;
    }
    g.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    if(sign){
      restore(-110,-96,220,35);
      words(title,-78,19,grad(0,-90,0,-68,'#8b6e44','#ffe5a2','#af8e54'));
    }
    if(info){
      restore(-110,61,220,27);
      words(status,75,13.4,paid?'#fada94':'#aecbb3');
    }
    const reels=state.type==='reels';
    if(rolling&&reels){restore(-118,-49,236,98);drums(t);}
    if(full&&!reels)box(-120,-49,240,98,'#080b0b');
    if(pulling&&(reels||state.type==='wheel')){restore(139,-72,44,136);lever(feature?1:t);}
    full=sign=info=false;
    rolling=reels&&t<1&&icons[0]!==9;
    pulling=!feature&&(reels||state.type==='wheel')&&t<1/1.65;
    if(rolling||pulling)invalidate();
  }
  function invalidate() {
    if(visible&&!task)task=requestAnimationFrame(render);
  }
  function resize() {
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const unit=Math.min(h,w*1.33)/(12*Math.tan(21*Math.PI/180));
    const ratio=Math.min(devicePixelRatio||1,2,1660/Math.max(w,h),Math.sqrt(1500000/(w*h)));
    if(canvas.width===Math.round(w*ratio)&&canvas.height===Math.round(h*ratio)&&scale===unit*ratio/100)return;
    stage.style.setProperty('--u',unit+'px');
    stage.style.setProperty('--cy',h/2+'px');
    canvas.width=cache.width=Math.round(w*ratio);canvas.height=cache.height=Math.round(h*ratio);
    scale=unit*ratio/100;wide=canvas.width/(2*scale);tall=canvas.height/(2*scale);
    dirty=true;invalidate();
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  sheet.onload=symbols;sheet.src=new URL('./symbols.webp',import.meta.url).href;
  return {
    label(txt){if(txt!==title){title=txt;sign=true;invalidate();}},
    readout(txt,win=false){if(txt!==status||paid!==win){status=txt;paid=win;info=true;invalidate();}},
    update(s){
      if(s.floor&&s.floor!==state.floor)dirty=true;
      if(s.type&&s.type!==state.type)full=true;
      if(dirty||full)invalidate();
      Object.assign(state,s);
    },
    setReels(a,ms=0){
      feature=null;stars=false;
      old=icons;base=icons=a.slice();duration=reduced?0:ms;began=performance.now();
      rolling=state.type==='reels';pulling=rolling||state.type==='wheel';
      if(pulling)invalidate();
    },
    bonus(frame,ms=0){
      // The scatter code 9 belongs to the feature glass alone. Ordinary
      // symbol 9 still prints a six for the Devil's Bargain.
      feature=frame;stars=frame.cells.every(n=>n===9);
      old=icons;icons=stars?base:frame.cells.slice();
      duration=reduced?0:ms;began=performance.now();
      rolling=true;invalidate();
    },
    pause(flag){
      if(visible===!flag)return;
      visible=!flag;
      if(flag){cancelAnimationFrame(task);task=0;}
      else invalidate();
    }
  };
}
