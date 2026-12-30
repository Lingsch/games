// Shared cabinet shop. Both renderers build identical fixtures in metres, using
// four panels cut from a single 256px square for each machine on this floor.
import {livery} from './livery.js?v=140';
import {trick} from './tricks.js?v=070';

const tau=Math.PI*2;
const red='#dd272b',gold='#ffc85c',white='#fff4cc',ink='#160e19';
const color=hex=>parseInt(hex.slice(1),16);
const shade=(n,a)=>Math.min(255,(n>>16)*a)<<16|Math.min(255,(n>>8&255)*a)<<8|Math.min(255,(n&255)*a)|0;
export const panels=[[0,0,256,128],[0,128,256,56],[0,184,128,72],[128,184,128,72]];

export function paintStation(p,id,floor,boss){
  const {type,body,trim,light,dark,style}=livery(id);
  const name=trick(id,floor,boss).title.toUpperCase();
  p.save();
  function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
  function dot(x,y,r,c){
    p.beginPath();p.arc(x,y,r,0,tau);p.fillStyle=c;p.fill()
  }
  function poly(c,...points){
    p.beginPath();p.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1]);
    p.closePath();p.fillStyle=c;p.fill()
  }
  function text(word,x,y,size,c,width,face='Georgia'){
    p.font='900 '+size+'px '+face;p.textAlign='center';p.fillStyle=c;
    p.fillText(word,x,y,width)
  }
  function grad(x,y,w,h,...colors){
    const g=p.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g
  }
  function coin(x,y,r,c=gold){
    dot(x,y,r,ink);dot(x,y,r*.94,c);dot(x,y,r*.81,white);dot(x,y,r*.73,c);
    poly('#6e280e',x,y-r*.62,x+r*.37,y,x,y+r*.62,x-r*.37,y)
  }
  function skull(x,y,r,c=white){
    dot(x,y,r,c);rect(x-r*.58,y,r*1.24,r*1.31,c);
    for(const i of [-1,1]){
      dot(x+r*i*.42,y+.14*r,.31*r,dark);
      rect(x+r*i*.23-r*.066,y+r,.13*r,r*.34,dark)
    }
    poly(dark,x,y+.36*r,x-.19*r,y+.82*r,x+.19*r,y+.82*r)
  }
  function wheel(x,y,r,n,clock=false){
    p.save();p.translate(x,y);p.scale(r/60,r/60);
    dot(0,0,60,trim);dot(0,0,56,ink);
    for(let i=0;i<n;i++){
      if(!clock){
        p.beginPath();p.moveTo(0,0);p.arc(0,0,49,0,tau/n-.023);p.fillStyle=i%2?red:body;p.fill();
        rect(18,1,21,2,i%2?trim:light)
      }
      dot(0,52,2.8,white);p.rotate(tau/n)
    }
    if(clock){rect(-3,-38,6,44,light);p.rotate(2.08);rect(-4,-29,8,33,white)}
    dot(0,0,11,trim);dot(0,0,6,white);p.restore()
  }
  const metal=grad(0,0,256,0,dark,trim,'#fff7d1',trim,'#895b31',trim,dark);
  rect(0,0,256,256,dark);
  rect(0,0,256,128,metal);rect(6,6,244,116,grad(0,0,0,120,body,dark,ink));
  p.save();p.beginPath();p.rect(6,6,244,116);p.clip();
  if(type==='pachinko'||type==='pinball'){
    for(let j=0;j<7;j++)for(let i=0;i<14;i++)dot(17+16*i+8*(j%2),19+15*j,2.3,trim);
    if(type==='pachinko'){
      for(let i=0;i<5;i++){
        const x=32+48*i;
        rect(x-19,94,38,28,i===2?light:trim);rect(x-16,97,32,22,dark);
        text(String(i+1),x,116,20,white,23)
      }
      dot(126,54,43,light);dot(126,54,39,dark);skull(126,50,30);
      for(let i=0;i<12;i++)dot(126+37*Math.cos(i*tau/12),54+37*Math.sin(i*tau/12),2,white)
    }else{
      for(const d of [-1,1]){
        poly(trim,128+d*113,12,128+d*113,119,128+d*28,119,128+d*79,87);
        for(const k of [0,1])coin(128+d*(65-k*23),34+k*38,21-k*4,k?light:red);
        poly(white,128+d*88,89,128+d*17,108,128+d*24,115,128+d*97,100);
      }
      dot(112,76,11,white);dot(116,78,7,'#81abb5')
    }
  }else if(type==='wheel'||type==='spinner'||type==='roulette'){
    for(let i=-1;i<=1;i++)wheel(128+i*84,64,i&&type!=='spinner'?35:50,type==='roulette'?24:12,type==='spinner');
    if(type!=='spinner')poly(white,110,6,146,6,128,34)
  }else if(type==='pusher'||type==='claw'){
    if(type==='claw'){
      rect(124,0,7,43,trim);
      poly(white,119,32,136,32,172,55,158,79,161,58,128,42,95,58,98,79,84,55)
    }else{
      rect(12,27,230,12,trim);rect(22,31,210,5,dark);
      for(let i=0;i<9;i++)rect(24+26*i,11,5,19,light)
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<9;i++){
        const x=16+i*28+j*4,y=52+(id+i*17+j*3)%11+26*j;
        if(type==='claw'){if(j)skull(x,y,13,[light,trim,red,white][(i+j)%4])}
        else coin(x,y,14,(i+j)%5?gold:light)
      }
      if(type==='pusher'){rect(4,69+j*26,248,5,trim);rect(4,74+j*26,248,4,ink)}
    }
  }else if(type==='craps'){
    p.save();p.translate(128,61);
    for(const i of [-1,1]){
      p.save();p.translate(i*55,0);p.rotate(i*.17);
      rect(-44,-44,88,88,i<0?red:white);
      for(const a of [-1,1])for(const b of [-1,1])dot(21*a,21*b,8,i<0?white:ink);
      if(i>0)dot(0,0,8,red);p.restore()
    }p.restore()
  }else if(type==='football'){
    rect(7,9,242,112,'#246341');
    for(let i=0;i<11;i++)rect(11+23*i,10,2,109,white);
    p.save();p.translate(128,62);p.rotate(-.42);p.scale(1.6,1);
    dot(0,0,46,white);dot(0,0,41,'#a93b21');
    rect(-23,-3,46,6,white);for(let i=-2;i<=2;i++)rect(i*8-2,-8,4,16,white);p.restore()
  }else if(type==='loteria'){
    for(let i=0;i<4;i++){
      const x=16+i*58;
      rect(x,14,51,98,white);rect(x+3,20,45,87,[body,red,light,trim][i]);
      text(['☾','♥','♠','✦'][i],x+25,80,42,i<2?white:ink,43)
    }
  }else if(type==='ladder'){
    for(let i=0;i<7;i++){
      const w=30+i*12;
      rect(128-w,12+15*i,2*w,11,i%2?trim:light)
    }
    for(const i of [-1,1])poly(white,128+100*i,30,128+60*i,53,128+100*i,70)
  }else{
    const count=type==='video'?5:3,w=232/count;
    const paper=grad(0,10,0,103,'#855236',white,'#fffff2',white,'#81512f');
    for(let i=0;i<count;i++){
      const x=12+i*w,t=x+.5*w-1;
      if(type==='hold'){
        for(let j=0;j<3;j++)coin(t,28+j*36,17,(i+j)%2?gold:light);
        continue
      }
      rect(x,11,w-3,105,paper);
      const symbol=id===666?'6':type==='fruit'?['♥','♦','♥'][i]:['7','♠','7','★','7'][i];
      text(symbol,t,95,91,symbol==='♠'?dark:red,w-10)
    }
  }
  poly('#fffde725',6,8,99,8,12,124,6,124);poly('#fffde71a',111,8,131,8,49,126,28,126);
  rect(8,10,238,2,'#fffada72');p.restore();
  // Backlit marquees and number plates sit in separate raised fittings.
  rect(0,128,256,56,metal);rect(5,131,246,50,body);rect(9,135,238,42,dark);
  const font=style%2?'Georgia,serif':'Arial,sans-serif';
  text(name,128,170,36,body,222,font);text(name,128,167,36,white,222,font);
  for(let i=0;i<18;i++)for(const y of [132,180])dot(10+i*14,y,2.9,i%3?light:white);
  rect(0,184,128,72,metal);rect(6,189,116,62,ink);
  text('#'+String(id).padStart(3,'0'),64,239,53,white,107,'Arial,sans-serif');
  rect(128,184,128,72,grad(128,184,128,0,dark,trim,body,dark,body,trim,dark));
  rect(136,190,112,60,dark);
  for(let i=0;i<13;i++){
    const x=142+i*8;
    rect(x,191,3,57,grad(x,191,0,57,trim,body,dark,trim));
    rect(x+3,191,3,57,ink)
  }
  for(let i=0;i<2;i++)rect(132,187+62*i,120,4,trim);
  for(const d of [-1,1])for(let j=0;j<3;j++){
    const x=192+d*58,y=201+j*11;
    poly(j===1?light:trim,x,y,x,y+6,x-24*d,y+14,x-24*d,y+8)
  }
  p.restore()
}

// One extra face per Lobby machine, using the free strip to the right of the
// return sign in the shared atlas. The circular wheel has real cutout edges.
export const lobbyFaces={
  2:[300,1298,192,320],
  3:[516,1298,416,96],
  4:Object.assign([958,1298,320,320],{cutout:true})
};
export function paintMechanism(p,id){
  const [,,w,h]=lobbyFaces[id];
  p.save();p.beginPath();p.rect(0,0,w,h);p.clip();p.clearRect(0,0,w,h);
  function circle(x,y,r,c){
    p.beginPath();p.arc(x,y,r,0,tau);p.fillStyle=c;p.fill()
  }
  function fill(d,c,l=0){
    const a=new Path2D(d);
    if(l){p.strokeStyle=c;p.lineWidth=l;p.stroke(a)}
    else{p.fillStyle=c;p.fill(a)}
  }
  function grad(x,y,w,h,...col){
    const c=p.createLinearGradient(x,y,x+w,y+h);
    col.forEach((v,i)=>c.addColorStop(i/(col.length-1),v));return c
  }
  const brass=grad(0,0,w,0,'#8e4716','#fff3ad','#cf7520','#fffcc0','#da922c');
  const cream='#fff5cd',mint='#86ffd6';
  p.lineCap=p.lineJoin='round';
  if(id===2){
    p.fillStyle=grad(0,0,0,h,'#020b17','#006159','#002126','#005c49','#011219');
    p.fillRect(0,0,w,h);
    // A bone-white drop gate sits inside two intertwined boughs.
    for(const d of [-1,1]){
      p.save();p.translate(96,0);p.scale(d,1);
      const bough='M9 10 Q64 50 67 103T39 191 Q23 220 38 274 M62 74 Q48 50 21 61 M64 106 Q73 85 87 76 M38 197 Q54 220 83 188 M39 207 Q67 201 60 183 M39 190 Q24 205 12 178';
      fill(bough,'#15181d',13);fill(bough,'#bb732b',8);fill(bough,'#ffe683',3);
      fill('M58 68 Q44 46 42 32 Q56 34 58 68 M59 199 Q72 178 82 178 Q79 194 59 199 M30 66 Q21 41 7 51 Q13 68 30 66',mint);
      for(let i=0;i<5;i++)circle(77+6*Math.sin(i),113+i*13,3.5,mint);
      p.restore()
    }
    circle(96,146,45,'#080f16');circle(96,146,41,brass);circle(96,146,38,'#013b36');
    fill('M66 145 C57 95 135 95 126 145 Q125 156 114 158 L112 173 H80 L78 158 Q67 156 66 145',cream);
    for(const d of [-1,1]){
      circle(96+13*d,141,9,'#051021');circle(96+13*d,141,3,mint);
      p.fillStyle='#001b1e';p.fillRect(94+d*7,164,4,11)
    }
    fill('M96 150 90 160 102 160Z M88 165 Q96 150 104 165 V182 H88Z','#03151a');
    for(let i=0;i<12;i++)for(let j=0;j<7;j++){
      const x=15+j*25+(i%2?12:0),y=21+i*21;
      if((x-96)**2+(y-146)**2<50**2)continue;
      circle(x,y+2,4.9,'#012b27');circle(x,y,3.7,'#e2a63c');circle(x-1,y-1,2.5,cream)
    }
    for(let i=0;i<5;i++){
      const x=24+36*i;
      p.fillStyle=i===2?mint:brass;p.fillRect(x-16,271,32,46);p.fillStyle='#03171c';p.fillRect(x-13,276,26,41);
      p.fillStyle=cream;p.font='bold 25px sans-serif';p.textAlign='center';p.fillText(i+1,x,305)
    }
    fill('M2 4 H33 L2 76 Z M2 88 L40 4 H51 L2 114 Z','#d9fff833');
    p.fillStyle=brass;for(const x of [3,183])p.fillRect(x,0,5,320);
  }else if(id===3){
    p.fillStyle=grad(0,0,0,h,'#190c21','#55306a','#1a0c18');p.fillRect(0,0,w,h);
    // Struck, ridged medals. The lower lip hides the very bottoms of the coins.
    const edge=grad(0,10,0,81,'#fffacb','#be6522','#ffe367','#9c4f1e');
    for(let row=0;row<2;row++)for(let i=0;i<10;i++){
      const x=8+45*i+row*22,y=23+row*34+9*Math.sin(i*11+row*7),r=23;
      circle(x,y+3,r+2,'#48121e');circle(x,y,r,edge);circle(x,y-1,r-3,'#ffe592');
      circle(x,y-1,r-6,edge);
      p.save();p.translate(x,y);p.rotate(.39*Math.sin(i*2));
      fill('M0 -14 10 0 0 13 -10 0Z','#934510');fill('M0 -14 10 0 0 -2 -10 0Z','#ffcf46');
      p.restore()
    }
    p.fillStyle=brass;p.fillRect(0,86,416,6);
  }else{
    p.translate(160,160);
    const silver=grad(-132,-137,266,270,'#525b77','#fffeec','#9d9cc7','#313451','#f6feff','#888eb5');
    circle(0,0,159,silver);circle(0,0,149,'#340a2f');circle(0,0,136,silver);circle(0,0,133,'#160919');
    for(let i=0;i<12;i++){
      p.save();p.rotate(i*tau/12);
      const skull=i%3===2,red=i%3===1;
      p.beginPath();p.moveTo(0,0);p.arc(0,0,131,-tau*7/24,-tau*5/24);p.closePath();
      p.fillStyle=red?'#cb1135':skull?'#130d19':'#780c2f';p.fill();
      fill('M0 0 0 -130 33 -126Z',red?'#920627':skull?'#22151d':'#500e22');
      fill('M0 0 32 -126 36 -126Z',silver);
      for(const x of [-18,18]){
        circle(x,-141,6.4,'#ff1333');circle(x,-141,3.7,'#ffb88b')
      }
      p.translate(0,-101);
      if(skull){
        circle(0,-4,16,cream);p.fillStyle=cream;p.fillRect(-10,0,20,18);
        for(const d of [-1,1]){
          circle(7*d,-3,5,ink);p.fillStyle=ink;p.fillRect(4*d-1,10,2,8)
        }
        fill('M0 1 3 7 -3 7Z',ink)
      }else{
        p.font='900 39px Georgia';p.textAlign='center';p.fillStyle=cream;
        p.fillText(1+Math.floor(i/3)*2+(i%3),0,14)
      }
      circle(0,34,3.2,silver);p.restore()
    }
    circle(0,0,58,silver);circle(0,0,51,'#500e32');
    fill('M-141 -59 A153 153 0 0 1 102 -116 L-141 60 A153 153 0 0 1 -141 -59','#fff3d917')
  }
  p.restore()
}

// Four world-space offsets keep both renderers in sync. The projected face
// of the wheel turns around its axle while the physical pointer stays fixed.
// No independent animation loop, payouts or random draws for display motion.
export function attract(room,t){
  const [,orchard,grave,deposit]=room.stations;
  const shift=(s,x,y,z=0)=>[Math.cos(s.yaw)*x+Math.sin(s.yaw)*z,y,Math.cos(s.yaw)*z-Math.sin(s.yaw)*x];
  // The silver ball bounces down four pins, then returns through the riser.
  const phase=t%3,fall=Math.min(4,phase*5/3),k=fall%1;
  const ball=shift(orchard,phase>2.4?.07*Math.sin((phase-2.4)*Math.PI/.6):.084*Math.sin(fall*Math.PI/2),
    phase>2.4?-.394*(3-phase)/.6:-.0985*fall+.048*4*k*(1-k));
  const tray=shift(grave,0,0,.038*Math.sin(t*3.6));
  const r=.745,c=(Math.cos(t*.34)-1)*r,s=Math.sin(t*.34)*r;
  return [ball,tray,shift(deposit,c,s),shift(deposit,-s,c)]
}

// The two free miniature decals use a transparent square. Clear it before
// reuse so a previous floor cannot show through the edge of a glass token.
export const ornaments={
  2:Object.assign([1300,1298,96,96],{cutout:true}),
  3:Object.assign([1416,1298,160,160],{cutout:true})
};
export function paintToken(p,id){
  const w=ornaments[id][2];
  p.save();p.scale(w/160,w/160);p.clearRect(0,0,160,160);
  if(id===2){
    const g=p.createRadialGradient(58,43,4,80,80,76);
    for(const [x,c] of [[0,'#fff'],[.2,'#faffff'],[.51,'#acddff'],[.67,'#406080'],[.89,'#faffff'],[1,'#163349']])g.addColorStop(x,c);
    p.beginPath();p.arc(80,80,77,0,tau);p.fillStyle=g;p.fill();p.strokeStyle='#031118';p.lineWidth=5;p.stroke()
  }else{
    const brain=new Path2D('M68 33 C53 14 22 35 25 50 C10 53 7 74 12 86 C2 111 24 129 43 124 C60 144 85 142 99 130 C125 140 154 114 147 96 C160 78 148 55 132 51 C125 23 97 17 86 28 Q75 25 68 33Z');
    const g=p.createLinearGradient(0,36,0,138);g.addColorStop(0,'#ffb9e4');g.addColorStop(.52,'#ff539c');g.addColorStop(1,'#920941');
    p.strokeStyle='#4e0b32';p.lineWidth=15;p.stroke(brain);p.fillStyle=g;p.fill(brain);
    const folds=new Path2D('M83 35 C59 57 94 72 75 83 C54 94 82 106 70 131 M25 56 Q39 45 46 56 M116 38 Q95 37 98 62 Q103 76 120 68 M14 88 Q28 89 34 74 T60 77 M30 120 Q28 103 48 99 M145 92 Q136 76 118 89 T88 91 M105 127 Q92 111 109 105 M129 118 Q137 109 127 102');
    p.lineWidth=9;p.stroke(folds);p.translate(0,-5);p.strokeStyle='#ffb9d9';p.lineWidth=4;p.stroke(folds)
  }
  p.restore()
}

// Local +Z is the player's side. A box uses its bottom as origin. The
// separately tilted control deck and backglass share the same collision hull.
export function sculpt(station,boss,emit){
  const l=livery(station.id), {type:t,style:k}=l;
  const shell=color(l.body), dark=color(l.dark), rim=color(l.trim), neon=color(l.light);
  const black=0x130f16,ivory=0xfff6d2,brass=0xcc883d;
  function box(x,y,z,w,h,d,c){
    const a=x-w/2,b=x+w/2,m=z-d/2,n=z+d/2,u=y+h;
    const finish=w>.16||h>.16?-2:-1;
    for(const q of [a,b])emit(shade(c,q===a?.74:.57),finish,[q,u,m],[q,u,n],[q,y,n],[q,y,m],q===a?-1:1);
    for(const q of [m,n])emit(q===m?shade(c,.67):c,finish,[a,u,q],[b,u,q],[b,y,q],[a,y,q],q===m?-3:3);
    emit(shade(c,1.16),-1,[a,u,m],[b,u,m],[b,u,n],[a,u,n],2);
    if(y>.06)emit(shade(c,.44),-1,[a,y,m],[b,y,m],[b,y,n],[a,y,n],-2)
  }
  function front(x,y,z,w,h,c,tex=-1,tilt=0,lamp=0){
    emit(c,tex,[x+w/2,y+h,z-tilt],[x-w/2,y+h,z-tilt],[x-w/2,y,z],[x+w/2,y,z],tilt?0:3,lamp)
  }
  function side(d,x,y,z,w,h,c,tex=-1){
    emit(c,tex,[x,y+h,z-w*d/2],[x,y+h,z+w*d/2],[x,y,z+w*d/2],[x,y,z-w*d/2],d)
  }
  // A real extruded rim casts the silhouette. Distinct inset wedge faces
  // remain legible at small sizes without hundreds of individual bulb meshes.
  function disk(x,y,z,r,slices,kind){
    const q=(i,rad,d)=>[x+Math.sin(i*tau/slices)*rad,y+Math.cos(i*tau/slices)*rad,z+d];
    for(let i=0;i<slices;i++){
      emit(shade(rim,i<slices/2?.78:.5),-1,q(i,r,0),q(i+1,r,0),q(i+1,r,-.15),q(i,r,-.15));
      emit(i%2?rim:neon,-1,q(i,r,0),q(i+1,r,0),q(i+1,r*.86,.022),q(i,r*.86,.022),3);
      emit(kind==='clock'?dark:i%2?shell:kind==='sun'?neon:black,-1,q(i,r*.86,.022),q(i+1,r*.86,.022),[x,y,z+.024],[x,y,z+.024]);
      if(kind==='wheel'){
        emit(i%2?ivory:rim,-1,q(i+.28,r*.723,.029),q(i+.72,r*.723,.029),q(i+.72,r*.569,.029),q(i+.28,r*.569,.029));
        emit(ivory,-1,q(i-.11,r*.968,.017),q(i+.11,r*.968,.017),q(i+.11,r*.899,.025),q(i-.11,r*.899,.025))
      }
      emit(shade(shell,.54),-1,q(i,r,-.15),q(i+1,r,-.15),[x,y,z-.15],[x,y,z-.15],-3)
    }
    if(kind==='clock'){
      front(x,y,z+.028,r*.10,r*.67,ivory);
      emit(ivory,-1,[x,y+.015,z+.03],[x+.014,y-.025,z+.03],[x-r*.49,y-r*.31,z+.03],[x-r*.48,y-r*.21,z+.03],3)
    }
    box(x,y-r*.115,z+.055,.22*r,.23*r,.08,ivory);
    if(kind==='wheel')emit(ivory,-1,q(-.5,r*1.08,.052),q(.5,r*1.08,.052),q(0,r*.55,.052),q(0,r*.55,.052),3)
  }
  function backglass(y,z,w,h){
    box(0,y-.03,z-.09,w+.075,h+.06,.17,shell);
    front(0,y,z,w,h,0xffffff,1)
  }
  // The three Lobby cabinets are separate chassis. The name, number, targeting
  // light and collector plates keep the same contract as later machines.
  if(station.id>=2&&station.id<=4){
    function plate(y,z){
      box(0,y-.012,z-.036,.484,.249,.096,rim);
      front(0,y,z+.025,.46,.225,0xffffff,2);
      front(0,y-.047,z+.027,.33,.037,neon,-1,0,1)
    }
    function point(x,y,z,w,h,c){
      const apex=[x,y+h,z],v=(a,b)=>[x+w*a,y,z+w*b];
      emit(c,-1,v(-1,1),v(1,1),apex,apex);
      emit(shade(c,.72),-1,v(1,-1),v(-1,-1),apex,apex);
      for(const d of [-1,1])emit(shade(c,d<0?.87:.55),-1,v(d,-1),v(d,1),apex,apex)
    }
    if(station.id===2){
      // The tall backboard sits between narrow organ pipes and stepped spires.
      box(0,0,0,1.022,.123,.914,dark);
      box(0,.124,0,.923,.758,.807,shell);
      for(const d of [-1,1]){
        box(d*.415,.172,.41,.059,.689,.072,brass);
        front(d*.415,.223,.45,.037,.586,neon)
      }
      box(0,.148,0,.946,.049,.831,rim);
      front(0,.233,.409,.711,.533,0xffffff,3);
      plate(.376,.445);
      box(0,.857,.015,1.113,.103,.958,rim);
      box(0,.917,.034,1.059,.067,.96,dark);
      front(0,.926,.519,1,.029,neon);
      for(let i=-1;i<=1;i++)box(i*.16,.985,.397,.104,.046,.112,i?rim:neon);
      box(0,.979,-.08,.89,1.49,.646,dark);
      front(0,.981,.258,.832,1.449,0xffffff,4);
      front(0,2.251,.281,.106,.106,0xffffff,5);
      for(const d of [-1,1]){
        const x=d*.45;
        box(x,.98,-.015,.094,1.802,.68,shell);
        front(x,.983,.332,.074,1.71,rim);
        front(x,1.01,.339,.026,1.65,neon);
        for(let k=0;k<2;k++){
          const u=.508*d,height=1.88-k*.265,z=.096-k*.282;
          box(u,.987,z,.094,height,.128,rim);
          box(u,.982+height,z,.121,.046,.154,dark);
          point(u,1.028+height,z,.078,.201-k*.04,rim)
        }
        side(d,.498*d,1.335,-.023,.517,.38,0xffffff,3);
        side(d,.465*d,.22,0,.631,.408,0xffffff,3);
        for(let j=0;j<6;j++)front(x,1.11+j*.219,.348,.065,.035,ivory)
      }
      backglass(2.419,.343,1.03,.237);
      box(0,2.662,-.057,.693,.18,.445,shell);
      point(0,2.842,-.08,.23,.246,rim);
      emit(0xffffff,3,[-.35,2.19,-.409],[.35,2.19,-.409],[.35,1.72,-.409],[-.35,1.72,-.409],-3);
      box(0,1.004,-.419,.873,.044,.04,rim);
      return {top:3.111,cz:.359,neon}
    }
    if(station.id===3){
      // Rows of medals project past each other. The side outline steps down
      // towards an open collection well instead of a box of upright glass.
      box(0,0,0,1.368,.105,1.153,dark);
      box(0,.099,0,1.245,.616,1.113,shell);
      box(0,.136,0,1.283,.048,1.151,rim);
      box(0,.668,.013,1.477,.117,1.239,dark);
      front(0,.687,.639,1.404,.059,neon);
      front(0,.212,.565,.942,.408,0xffffff,3);
      front(0,.41,.582,.751,.181,black);
      front(0,.57,.585,.752,.038,rim);
      plate(.196,.6);
      box(0,.757,-.478,1.263,.881,.255,shell);
      for(let j=0;j<3;j++){
        const y=.779+.237*j,z=.549-.314*j,w=1.338-.115*j;
        box(0,.781,z-.157,w+.03,y-.766,.32,dark);
        box(0,y,z-.156,w+.05,.084,.329,rim);
        front(0,y+.052,z+.012,w,.043,neon);
        front(0,y+.099,z,j===1?-(w-.043):w-.043,.179,0xffffff,4,.173);
        if(j===1)front(-.128,y+.048,z+.058,.324,.315,0xffffff,5);
        for(const d of [-1,1]){
          const x=w*.5*d;
          box(x,y+.078,z-.154,.072,.233,.331,shell);
          box(x,y+.269,z-.153,.081,.05,.345,rim);
          front(x,y+.11,z+.022,.042,.128,neon)
        }
      }
      for(const d of [-1,1]){
        side(d,.63*d,.212,0,.67,.328,0xffffff,3);
        side(d,.639*d,.822,-.477,.204,.673,0xffffff,3);
        box(.565*d,.791,.602,.225,.063,.11,rim);
        box(.565*d,.856,.609,.146,.037,.103,neon)
      }
      emit(0xffffff,3,[-.424,1.414,-.613],[.424,1.414,-.613],[.424,1.013,-.613],[-.424,1.013,-.613],-3);
      backglass(1.554,-.238,1.361,.253);
      box(0,1.755,-.4,.657,.186,.243,dark);
      return {top:2.26,cz:-.219,neon}
    }
    // A prize wheel on a narrow cast stand. Its tips, axle, side wall
    // and all of the back are geometry. Only the hand-painted face is glass.
    const silver=0xd3dcff,r=.745,y=1.868,z=.141,n=36;
    box(0,0,0,1.15,.09,.894,black);
    box(0,.094,0,1.034,.076,.767,silver);
    box(0,.17,0,.817,.17,.662,shell);
    box(0,.341,0,.593,.387,.539,dark);
    front(0,.347,.275,.563,.343,0xffffff,3);
    plate(.417,.296);
    box(0,.681,0,.847,.13,.672,shell);
    box(0,.799,.074,1.207,.061,.976,silver);
    box(0,.857,.076,1.207,.031,.976,dark);
    front(0,.834,.568,1.148,.024,neon);
    box(0,.881,-.168,.304,1.164,.346,black);
    for(const d of [-1,1]){
      const a=.253*d,b=.424*d;
      emit(silver,-2,[b-.041,1.655,-.066],[b+.041,1.655,-.066],[a+.041,.801,-.066],[a-.041,.801,-.066]);
      box(.418*d,.889,.453,.17,.038,.117,silver);
      box(.418*d,.927,.453,.129,.022,.098,neon);
      side(d,.299*d,.357,0,.409,.217,0xffffff,3)
    }
    backglass(.916,.319,1.084,.185);
    box(.582,.887,.405,.026,.114,.032,rim);
    box(.582,.981,.405,.062,.058,.074,0xe71238);
    const q=(j,d)=>[r*Math.sin(j*tau/n),y+r*Math.cos(j*tau/n),z+d];
    for(let j=0;j<n;j++){
      const cast=shade(silver,.69+.28*Math.cos(j*tau/n));
      emit(cast,-1,q(j,0),q(j+1,0),q(j+1,-.052),q(j,-.052));
      emit(j%3===0?neon:shell,-1,q(j,-.052),q(j+1,-.052),q(j+1,-.212),q(j,-.212));
      emit(cast,-1,q(j,-.212),q(j+1,-.212),q(j+1,-.265),q(j,-.265));
      emit(j%4?shell:dark,-1,q(j,-.265),q(j+1,-.265),[0,y,z-.265],[0,y,z-.265],-3)
    }
    front(0,y-r,z+.006,2*r,2*r,0xffffff,4);
    box(0,y-.151,-.153,.236,.318,.128,silver);
    box(0,2.59,-.01,.113,.148,.317,silver);
    box(0,2.69,.072,.231,.065,.358,rim);
    const tip=[0,2.325,.267];
    emit(black,-1,[-.171,2.69,.248],[.171,2.69,.248],tip,tip);
    emit(ivory,-1,[-.132,2.701,.265],[.132,2.701,.265],tip,tip);
    emit(0xd9214a,-1,[-.076,2.68,.272],[.076,2.68,.272],[0,2.436,.276],[0,2.436,.276]);
    return {top:y,cz:z+.065,neon}
  }
  const wide=t==='roulette'||t==='pusher'||t==='craps';
  const table=t==='pinball'||wide;
  const isTall=t==='video'||t==='ladder'||t==='hold';
  const w=boss?1.25:wide?1.33:t==='claw'?1.17:t==='pinball'?.94:isTall?.925:1.06+.032*k;
  const depth=table?1.22:t==='claw'?1.08:.95;
  const y=table?.815:t==='claw'?.94:.945+(.025*k);
  const fw=depth/2;
  let top,cz=.1;
  if(t==='pinball'){
    for(const d of [-1,1])for(const z of [-.54,.54])box(.407*d,0,z,.062,y,.065,rim);
    box(0,y-.2,0,w,.22,depth,shell);
    front(0,y-.148,fw+.009,w*.87,.072,neon);
  }else{
    const sw=wide?w-.29:w-.086,base=fw-.04;
    box(0,0,0,sw+.06,.105,depth,dark);
    box(0,.108,0,sw,y-.106,depth-.08,shell);
    box(0,.113,0,sw+.026,.034,depth-.054,neon);
    front(0,.196,base+.003,sw*.78,.39,0xffffff,3);
    for(const d of [-1,1]){
      side(d,d*(sw/2+.003),.21,0,depth*.8,.36,0xb5ada1,3);
      front(d*(sw/2-.044),.17,base+.008,.037,y-.21,rim);
      side(d,d*(sw/2+.007),.68,0,depth*.85,.04,neon)
    }
    front(0,.651,base+.011,.39,.097,black);
    front(0,.713,base+.016,.32,.012,rim);
  }
  box(0,y,0,w+.069,.089,depth+.07,rim);
  box(0,y+.045,.008,w+.09,.049,depth+.078,dark);
  front(0,y+.052,fw+.051,w+.038,.027,neon);
  const sill=y+.096;
  if(table){
    // Bidirectional play surface reflected in the tall, upright backglass.
    const slope=t==='pinball'?.25:.14;
    front(0,sill,fw-.044,w-.09,slope,0xffffff,0,depth-.32);
    for(const d of [-1,1]){
      const x=(w/2-.014)*d;
      emit(shell,-1,[x,sill-.007,fw],[x,sill+.024,fw],[x,sill+slope+.056,-fw+.17],[x,sill-.017,-fw+.16]);
      emit(neon,-1,[x-.033,sill+.027,fw],[x+.033,sill+.027,fw],[x+.033,sill+slope+.056,-fw+.16],[x-.033,sill+slope+.056,-fw+.16]);
    }
    box(0,sill,-fw+.1,w,.92,.26,shell);
    front(0,sill+.143,-fw+.235,w-.076,.69,0xffffff,0);
    top=sill+.88;cz=-fw+.275;
    if(t==='pusher'){
      for(const d of [-1,1]){
        box(d*(w/2-.03),sill,fw-.06,.06,.91,.06,rim);
        front(d*(w/2-.03),sill,fw-.024,.026,.89,neon);
        side(d,d*(w/2+.003),sill+.37,0,depth*.9,.03,neon)
      }
      for(let j=0;j<2;j++){
        const yy=sill+.241+j*.194,zz=.31-j*.29;
        box(0,yy,zz-.15,w-.13,.044,.32,brass);
        front(0,yy+.049,zz+.013,w-.14,.047,neon)
      }
      box(0,top,0,w+.08,.132,depth,rim);cz=fw+.02;top+=.043
    }
    backglass(top,cz,w,.24);
    top+=.288;
    if(t==='roulette'){disk(0,top+.21,cz-.045,.45,16,'wheel');top+=.66}
    if(t==='craps'){
      for(const d of [-1,1]){
        box(.194*d,top,cz-.14,.333,.33,.32,d<0?shell:ivory);
        for(const i of [-1,1])for(const j of [-1,1])front(.194*d+i*.083,top+.145+.083*j,cz+.028,.054,.054,d<0?ivory:dark)
      }top+=.33
    }
    if(t==='pinball')for(const d of [-1,1])box(d*.484,sill,-fw+.118,.038,1.15,.31,neon)
  }else{
    const tall=t==='claw'||isTall, height=t==='wheel'?.56:t==='pachinko'?1.03:tall?1.088:t==='spinner'?.69:.774;
    const tilt=t==='claw'?0:tall?.119:.19;
    const edge=t==='claw'?fw-.027:fw-.231;
    const back=-fw+.032;
    const depthUpper=edge-tilt-back;
    box(0,sill,(edge-tilt+back)/2,w,height,depthUpper,shell);
    front(0,sill,edge+.007,w-.075,height,0xffffff,0,tilt);
    for(const d of [-1,1]){
      const x=w*d/2;
      emit(shade(shell,.78),-1,[x,sill+height,edge-tilt],[x,sill+height,back],[x,sill,back],[x,sill,edge],d);
      side(d,x+d*.008,sill+.172,(edge-tilt+back)/2,depthUpper-.065,height*.49,0xdfded8,3);
      for(const dz of [back+.032,edge-tilt-.051])side(d,x+d*.011,sill,dz,.024,height,neon);
      front(x-.022*d,sill,edge+.012,.07,height,rim,-2,tilt);
      front(x-.022*d,sill,edge+.018,.034,height,neon,-1,tilt);
      for(let j=0;j<7;j++){
        const m=(j+.43)/7;
        front(x-.022*d,sill+height*m,edge+.024-m*tilt,.041,.034,ivory,-1,tilt*.034/height)
      }
    }
    top=sill+height;cz=edge-tilt+.059;
    if(t==='claw'){
      for(const d of [-1,1])box(d*(w/2-.089),sill,edge+.04,.031,height,.038,neon);
      box(0,top,0,w+.104,.11,depth+.148,rim);
      for(let i=-3;i<=3;i++)front(i*.167,top-.13,fw+.084,.166,.22,i%2?rim:shell);
      top+=.105;
    }
    if(t==='wheel'||t==='spinner'){
      const r=t==='wheel'?.613:.476;
      disk(0,top+r*.76,cz+.054,r,16,t==='wheel'?'wheel':'clock');
      backglass(top-.105,cz+.193,w+.05,.222);
      top+=r*1.76;
    }else{
      const marquee=t==='football'?.32:.231;
      backglass(top,cz,w+.055,marquee);
      top+=marquee+.04;
      if(t==='pachinko'||t==='pachislot'||t==='fruit'||t==='hold'){
        disk(0,top+.022,cz-.186,t==='fruit'?.287:.391,14,'sun');
        for(const d of [-1,1]){box(d*w*.456,top-.115,cz-.16,.106,.305,.172,rim);box(d*w*.456,top+.116,cz-.155,.072,.125,.091,neon)}
        top+=.42
      }else if(boss||t==='ladder'||t==='reels'){
        for(let j=0;j<(boss?5:3);j++)box(0,top+j*.079,cz-.176,w*(.92-j*.14),.083,.293,j%2?rim:shell);
        if(boss)for(const i of [-1,1])box(i*.46,top-.084,cz-.074,.09,.467,.074,neon);
        top+=boss?.42:.248
      }else if(t==='football'){
        for(const d of [-1,1])for(let i=0;i<3;i++)box(d*(.2+.128*i),top,cz-.08,.1,.15,.096,ivory);
        top+=.154
      }else if(t==='video'||t==='claw'||t==='loteria'){
        const dy=t==='video'?.33:.22;
        for(const d of [-1,1]){
          const x=d*(w/2+.021);
          box(x,sill,cz-.068,.058,top+dy-sill,.078,neon);
          box(x,top+dy-.091,cz-.07,.093,.119,.108,rim)
        }
        top+=dy;
      }
    }
    for(let i=-1;i<=1;i++)box(i*.22,sill+.008,fw-.08,.144,.057,.115,i===0?neon:rim);
    if(t==='reels'||t==='fruit'||t==='pachislot'){
      box(-w/2-.062,sill+.178,.079,.126,.152,.146,rim);
      box(-w/2-.069,sill+.298,.079,.043,.393,.045,ivory);
      box(-w/2-.069,sill+.655,.079,.111,.114,.115,0xff4239)
    }
  }
  const plateY=t==='pinball'?sill+.598:.382,plateZ=t==='pinball'?-fw+.26:fw-.011;
  box(0,plateY-.012,plateZ-.038,.543,.254,.103,rim);
  front(0,plateY,plateZ+.02,.517,.225,0xffffff,2);
  front(0,plateY-.072,plateZ+.022,.368,.046,neon,-1,0,1);
  // Rear cooling grille and matching enamel trim when circling a bank.
  if(t!=='pinball'){
    const z=-depth/2+.032;
    emit(0xb0a08e,3,[-w*.4,.68,z],[w*.4,.68,z],[w*.4,.245,z],[-w*.4,.245,z],-3)
  }
  return {top,cz,neon}
}

// The independent crest plates use a cutout so arches, horns and hand-painted
// metalwork are visible against the ceiling, even on the software renderer.
import {allFaces as crests,face as badge} from './toppers.js?v=140';
export {crests};
export function face(g,k,x,y,w,h){
  // 0–47 occupy the painted sheets. The skull uses the next atlas slot.
  if(k!==48)return badge(g,k,x,y,w,h);
  // The antlers grow into the arch. Paint it on the shared transparent
  // sheet so there's no additional asset request on the way to the Lobby.
  g.save();g.translate(x+w*.5,y);g.scale(w/200,h/128);g.lineJoin=g.lineCap='round';
  const gold=g.createLinearGradient(0,3,0,125);
  for(const [i,c] of [[0,'#a25621'],[.21,'#ffe198'],[.45,'#b36620'],[.56,'#ffec99'],[.82,'#9c511c'],[1,'#ffd780']])gold.addColorStop(i,c);
  function path(d,c,width=0){
    const v=new Path2D(d);
    if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke(v)}
    else{g.fillStyle=c;g.fill(v)}
  }
  const arch='M-95 122 Q-42 89 -26 61 L26 61 Q42 89 95 122Z';
  path(arch,'#01352e');path(arch,gold,7);
  path('M-35 32 C-34 -3 34 -3 35 32 L29 64 19 69 16 86 -16 86 -19 69 -29 64Z',gold);
  path('M-30 30 Q-27 5 -3 10 L0 21 Q-19 15 -30 30','#fffac7');
  for(const d of [-1,1]){
    g.save();g.scale(d,1);
    const branch='M32 65 Q82 64 62 14 M62 39 L45 19 M61 46 Q92 49 95 28 M46 95 Q70 113 87 86';
    path(branch,'#3a170c',10);path(branch,gold,6);
    path('M63 21 Q42 9 66 0 Q73 9 63 21 M78 42 Q76 16 98 13 Q92 32 78 42 M72 99 Q63 73 86 68 Q73 76 72 99',gold);
    path('M4 40 26 31 Q32 55 14 53 Q5 53 4 40','#211217');
    path('M10 42 22 39 Q19 54 10 42','#55ffd0');
    path('M-1 52 8 64 0 63Z M4 72 7 72 7 85 4 85Z M11 73 14 74 13 84 11 84Z','#321513');
    g.restore()
  }
  path('M-13 98 0 87 13 98 0 121Z',gold);
  path('M-8 99 0 91 8 99 0 116Z','#1ee194');
  path('M-8 99 0 91 0 99Z','#ecffca');
  g.restore();
  return true
}

export function crestPlate(s,top,cz){
  const {type,crest}=livery(s.id);
  if(s.id===2)return {crest:48,w:.845,h:.47,start:top-.47,z:cz};
  if(s.id===3)return {crest,w:.783,h:.522,start:top-.475,z:cz};
  if(s.id===4)return {crest,w:.72,h:.48,start:top-.234,z:cz};
  const crown=['pachinko','pachislot','hold','fruit','wheel','roulette','spinner'].includes(type);
  const tall=['video','claw','loteria','reels','ladder'].includes(type);
  const w=type==='wheel'?1.22:1.346;
  const start=top-(type==='wheel'?.397:crown?.575:tall?.31:.088);
  return {crest,w,h:w*2/3,start,z:cz+(crown?.18:.04)}
}

// A satin reflection across enamel and polished metal, painted into the
// permanent portion of the atlas. Cabinet colors come from the mesh.
export function enamel(p,x,y,size){
  const g=p.createLinearGradient(x,y,x+size*.91,y+size*.23);
  for(const [t,c] of [[0,127],[.032,233],[.081,189],[.18,214],[.56,131],[.71,210],[.92,180],[.989,248],[1,98]])
    g.addColorStop(t,'rgb('+c+','+c+','+c+')');
  p.fillStyle=g;p.fillRect(x,y,size,size);
}
