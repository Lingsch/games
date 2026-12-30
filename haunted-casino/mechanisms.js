// Lobby glass. Each plate is painted in its own cabinet's coordinates. Only
// the artwork is cached. The incoming wager and normalized time determine
// every moving part, including a resumed wager drawn straight at t = 1.
const tau=Math.PI*2, {sin,cos}=Math;
const brass=['#fff8bf','#e7a544','#825022','#ffdd83','#75320f'];
const steel=['#73819c','#f7ffff','#97abc1','#30304a','#c8d6ed','#4a4c65'];
const shade='#1b0e19',mint='#89ffdd',gold='#ffdc73',ivory='#fff2bb';
const limit=x=>Math.max(0,Math.min(x,1));
const sat=(t,a,b)=>limit((t-a)/(b-a));
const cache=new WeakMap();
function plate(w,h,paint){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  const g=el.getContext('2d');
  g.lineJoin='round';g.lineCap='round';
  paint(g);
  return el
}
function stops(p,colors){
  colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
  return p
}
const grad=(g,x,y,w,h,...c)=>stops(g.createLinearGradient(x,y,x+w,y+h),c);
const rad=(g,x,y,r,...c)=>stops(g.createRadialGradient(x,y,0,x,y,r),c);
function ink(g,f,s,w){
  if(f){g.fillStyle=f;g.fill()}
  if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}
}
function box(g,x,y,w,h,r,f,s,l=2){
  g.beginPath();g.roundRect(x,y,w,h,r);ink(g,f,s,l)
}
function oval(g,x,y,a,b,f,s,l=2){
  g.beginPath();g.ellipse(x,y,a,b,0,0,tau);ink(g,f,s,l)
}
const dot=(g,x,y,r,...colors)=>oval(g,x,y,r,r,...colors);
function path(g,d,f,s,l=2){
  const p=new Path2D(d);
  if(f){g.fillStyle=f;g.fill(p)}
  if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke(p)}
}
function lines(g,pts,f,s,l=2){
  g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  if(f)g.closePath();ink(g,f,s,l)
}
function pair(g,x,y,draw){
  for(const d of [-1,1]){
    g.save();g.translate(x,y);g.scale(d,1);draw();g.restore()
  }
}
function glow(g,x,y,r,c){
  dot(g,x,y,r,rad(g,x,y,r,c,c.slice(0,7)+'00'))
}
function spark(g,x,y,r,c=ivory){
  glow(g,x,y,r*1.6,c+'77');
  const a=r*.115;
  lines(g,[x,y-r,x+a,y-a,x+.72*r,y,x+a,y+a,x,y+r,x-a,y+a,x-.72*r,y,x-a,y-a],c)
}
function gem(g,x,y,r,c){
  dot(g,x,y,r+2,shade,'#cb9058',1.5);
  dot(g,x,y,r,rad(g,x-r*.25,y-r*.4,r*1.35,'#fffced',c,c,'#402132'));
  oval(g,x-r*.25,y-r*.47,.38*r,.2*r,'#ffffffaf')
}
function text(g,v,x,y,size,w,color=ivory){
  g.save();g.textBaseline='middle';g.textAlign='center';
  g.font='900 '+size+'px Georgia,serif';
  g.lineWidth=Math.ceil(size*.11);g.strokeStyle='#170b17';
  g.strokeText(v,x,y+2,w);g.fillStyle=color;g.fillText(v,x,y,w);g.restore()
}
function skull(g,x,y,r,paint,outline,eye){
  g.save();g.translate(x,y);g.scale(r/50,r/50);
  const d='M-45 0C-60 -68 60 -68 45 0L49 15 31 24 26 46Q0 54 -26 46L-31 24 -49 15Z';
  path(g,d,paint||grad(g,-42,-25,86,33,'#b18353','#fffcd5','#edc188','#a97752'),outline,5);
  path(g,'M-39 -22Q-32 -44 1 -42Q-23 -39 -39 -22','#fffad4a0');
  pair(g,0,0,()=>{
    path(g,'M6 4L37 -10Q45 17 21 18Q7 18 6 4Z',outline);
    path(g,'M12 1L33 -10 26 -13Z','#70402a90');
    if(eye)gem(g,24,5,4,eye);
    path(g,'M33 22L45 15 30 17Z',outline);
    for(let i=0;i<3;i++)lines(g,[5+8*i,33+i%2*4,4+8*i,48],null,outline,3.5)
  });
  path(g,'M-8 27L0 10 8 27Z',outline);
  g.restore()
}
function pin(g,x,y,r){
  oval(g,x+2,y+7,r+3,r,'#020309a9');
  dot(g,x,y+2,r+1,'#74300a','#180b11',2);
  dot(g,x,y,r,rad(g,x-r*.3,y-r*.47,r*1.5,'#fffbe1','#ffdf8c','#c07626','#6e330e','#ffd184'));
  oval(g,x-r*.19,y-r*.47,r*.47,r*.28,'#fff9d7')
}
function marker(g,x,y,r){
  lines(g,[x-r,y-r*.83,x+r,y-r*.83,x,y+r*.5],grad(g,x-r,y,2*r,0,...brass),shade,4);
  lines(g,[x-r*.5,y-r*.62,x+r*.5,y-r*.62,x,y+r*.06],'#fff2aa')
}

// Bone Orchard. The overhead guide feeds a staggered set of brass pins.
// The silver ball travels between contact points in short parabolic hops.
const laneX=i=>350+(i-2)*116;
const pegY=j=>203+60*j;
function orchard(g,aim,goal){
  box(g,0,0,700,900,0,grad(g,0,0,0,900,'#021416','#163a2d','#083235','#081618'));
  glow(g,350,335,439,'#1dd19966');
  // Leaded green glass and branching leaf ribs behind the pins.
  for(let i=-6;i<=6;i++){
    const x=350+95*i;
    lines(g,[350,612,x-27,0,x+26,0],i%2?'#63fdc210':'#7dfae621');
    lines(g,[350,612,x,0],null,'#0c151983',3)
  }
  for(let i=0;i<5;i++){
    const x=laneX(i),active=i===goal;
    if(active)box(g,x-49,181,98,599,40,grad(g,0,181,0,600,'#57ffce05','#57ffce28','#49fadb6c'));
    pair(g,x,0,()=>{
      path(g,'M0 595Q54 520 44 382T0 155Q62 213 53 331L53 562Z','#0e273154','#83efb531',3);
      for(let n=0;n<6;n++){
        const y=266+n*49;
        path(g,'M9 '+y+'q12 -30 36 -39q-6 27 -36 39','#9ffbca1c')
      }
    })
  }
  // Rails, backlit spring channel and brass rails on the opposite side.
  pair(g,350,0,()=>{
    box(g,299,-4,51,785,21,grad(g,299,0,51,0,...brass),'#281316',5);
    box(g,305,22,38,724,21,'#031719','#683211',3);
    for(let y=193;y<740;y+=63){
      lines(g,[314,y+4,324,y-6,334,y+4],null,'#438269',6);
      lines(g,[314,y+2,324,y-8,334,y+2],null,'#88ffe5',2)
    }
    for(let j=0;j<2;j++){
      path(g,'M0 '+(16+j*14)+'Q275 12 323 '+(174+j*21),null,'#160f0e',14);
      path(g,'M0 '+(14+j*14)+'Q275 12 323 '+(172+j*21),null,grad(g,0,8,0,193,...brass),9)
    }
    for(let j=0;j<9;j++){
      const a=j*.157+.137;
      gem(g,266*sin(a),60+112*(1-cos(a)),6,j%2?gold:mint)
    }
    path(g,'M82 102Q171 98 248 177Q196 153 177 162L125 153Z','#134c3b','#d5a454',3);
    for(let n=0;n<3;n++){
      path(g,'M88 '+(83+n*18)+'Q161 81 214 153Q173 118 129 '+(144+n*5)+'Z',grad(g,80,90,70,53,...brass),'#331413',3)
    }
  });
  dot(g,350,108,81,grad(g,273,38,114,155,...brass),shade,6);
  dot(g,350,108,69,'#102522','#ffeba5',3);
  for(let n=0;n<24;n++)pin(g,350+73*cos(n*tau/24),108+73*sin(n*tau/24),3.5);
  // Antlers flank the central memento mori.
  pair(g,350,111,()=>{
    path(g,'M30 -19Q97 -27 100 -86L106 -54Q126 -58 142 -90Q140 -58 119 -43L170 -56Q162 -42 102 -31Q74 -9 34 -9Z',
      grad(g,28,-79,100,74,'#ffecaa','#c8974e','#fffbde','#b27c39'),shade,3)
  });
  skull(g,350,106,50,null,'#2c1518',mint);
  for(let j=0;j<8;j++){
    const y=pegY(j);
    for(let i=0;i<(j%2?9:10);i++){
      const x=89+(j%2)*29+i*58;
      if(j===7&&x===laneX(aim))continue;
      pin(g,x,y,9.3)
    }
  }
  box(g,0,784,700,116,0,grad(g,0,784,0,117,'#754719','#2c1a19','#0a211b','#1b1013'),shade,4);
  for(let i=0;i<5;i++){
    const x=laneX(i),active=i===goal,chosen=i===aim;
    const c=active?mint:chosen?gold:ivory;
    // Each goal is a skull arch with a dark payout well.
    if(chosen||active)glow(g,x,716,104,c+'8a');
    box(g,x-46,698,92,90,[44,44,7,7],'#020e12',chosen?gold:'#925b25',6);
    const bone=active?grad(g,-48,0,96,12,'#30b388','#cbffdf','#51dda8'):chosen?grad(g,-42,0,84,2,'#b67917','#fff49f','#eab43c'):null;
    skull(g,x,680,39,bone,'#2c1714',active?mint:'#ad490f');
    for(const d of [-1,1])pin(g,x+d*48,735,6);
    box(g,x-54,792,108,81,13,grad(g,0,792,0,81,...brass),'#291612',4);
    box(g,x-49,798,98,69,8,active?'#084536':chosen?'#5e3114':'#101821',chosen?gold:'#4c4226',chosen?6:2);
    text(g,(i*20+10)+'%',x,837,41,92,c);
    if(chosen)marker(g,x,799,19)
  }
  for(let j=0;j<6;j++){
    const x=60+j*116;
    box(g,x-5,685,10,105,5,grad(g,x-5,0,10,0,...brass),shade,2);pin(g,x,689,8)
  }
  for(const x of [24,676])for(const y of [783,828,873])pin(g,x,y,11);
  // Thin reflections in the top pane.
  lines(g,[117,0,188,0,64,496,64,254],'#dbfff208');
  lines(g,[570,0,611,0,432,588,397,588],'#dbfff20b')
}
function orchardPlay(g,{aim,goal,t,won,result,spin}){
  const x=laneX(aim),sign=aim===0?1:aim===4?-1:spin%2?1:-1;
  const rig=result?.rig,miss=result?.miss;
  const drift=miss?116*sign:rig?58*sign:0;
  if(rig&&t>.56){
    const u=sat(t,.56,.87);
    const a=x+sign*42*u,b=617+102*u*u;
    dot(g,x,623,12,'#020907','#d6ad61',4);
    if(u===1)glow(g,x,617,44,'#ff390080');
    lines(g,[a-30*sin(u*5),b-30*cos(u*5),a,b],null,'#402112',14);
    lines(g,[a-30*sin(u*5),b-30*cos(u*5),a,b],null,gold,8);
    pin(g,a,b,12)
  }else pin(g,x,623,10);
  // Leave the well clear when the ball comes to rest in it.
  const pocket=miss?aim+sign:won?aim:-1;
  if(t<.8||pocket!==goal)text(g,'+20%',laneX(goal),759,32,91,mint);
  if(t<=0)marker(g,x,547,28);
  function route(u){
    if(u<.15)return [26,703-536*(1-(1-u/.15)**1.45)];
    if(u<.31){
      const f=(u-.15)/.16;
      return [26+(x+sign*29-26)*f,167+6*f-181*f*(1-f)]
    }
    if(u<.88){
      const v=(u-.31)/.57*8,j=Math.floor(v),r=v-j;
      const dx=i=>x+(i%2?0:sign*29)+(miss?58*sign*Math.max(0,Math.min(2,i-5)):0);
      const a=dx(j),b=j===7?x+drift+(won?sign*26:0):dx(j+1);
      return [a+(b-a)*r,pegY(j)-29+r*(j===7?84:60)-r*(1-r)*101]
    }
    const k=(u-.88)/.12;
    return [x+drift+(won?sign*26*(1-k):0),678+(rig?26:84)*k*k-37*k*(1-k)]
  }
  const [a,b]=route(Math.max(0,t));
  if(t>.85&&won){
    const s=sat(t,.85,1),c=result?.jackpot?gold:mint;
    glow(g,a,b,132,c+'ba');
    for(let i=0;i<16;i++){
      const f=tau*i/16,d=25+s*(i%2?88:59);
      spark(g,a+cos(f)*d,b+sin(f)*d,7+5*sin(i+1),c)
    }
    for(const d of [-1,1]){
      const k=350+d*324;
      for(let j=0;j<9*s;j++)gem(g,k,705-63*j,10,j%2?mint:gold)
    }
  }
  for(let i=7;t>0&&t<1&&i>0;i--){
    const [px,py]=route(Math.max(0,t-i*.006));
    dot(g,px,py,17-i*2,'#baffee66')
  }
  const r=won&&t===1?23:19;
  glow(g,a,b,56,'#68fff68f');
  dot(g,a+1,b+5,r+2,'#050a1ba4');
  dot(g,a,b,r,grad(g,a-6,b-r,12,r*2,'#516671','#e8faff','#b7eee8','#29364e','#161924','#6a9aa8','#edfaff'),'#ebf9ee',2);
  oval(g,a-6,b-7,7,5,'#fff');
  if(t<0||t===1)spark(g,a-10,b-12,17,'#f9ffff');

}

// Grave Shift. Broad stepped shelves, each a little wider and nearer than
// the one above. The three rows advance in sequence before the spill.
const chute=(i,y)=>500+(i-2)*(129+y*.103);
function stamp(g){
  g.translate(64,64);
  dot(g,0,0,60,grad(g,-64,0,128,0,...brass),'#351219',4);
  dot(g,0,0,54,grad(g,-41,-50,91,92,'#fef2a5','#dc7116','#ffdc54'),'#97431b',3);
  dot(g,0,0,44,null,'#f7c452',3);
  for(let i=0;i<24;i++)dot(g,49*cos(tau*i/24),49*sin(tau*i/24),2.2,ivory);
  skull(g,0,3,35,'#b5610b','#843715');
  skull(g,0,-1,33,grad(g,-34,-24,65,56,'#fdcf48','#fff8ac','#f9be22'),'#b15e11')
}
function chuteBack(g,aim,goal){
  box(g,0,0,1000,580,0,grad(g,0,0,0,580,'#1a0e31','#090719','#482056','#170820','#150a18'));
  pair(g,500,0,()=>{
    // Recessed lamp sockets bolted into scissored side rails.
    for(let i=0;i<6;i++){
      const x=361+21*i,y=13+i*70;
      lines(g,[x,y,496,y-10,496,y+50,x+24,y+65],grad(g,x,y,0,66,'#5e4370','#190f36','#382151'),'#080819',4);
      lines(g,[x+18,y+14,490,y+8,x+21,y+24],grad(g,x,y,0,28,...brass))
    }
    lines(g,[339,0,363,0,498,452,452,452],grad(g,333,0,39,-12,...brass),shade,5);
    lines(g,[367,70,464,437],null,'#aa69ff',11);
    lines(g,[367,70,464,437],null,'#efccff',4);
    for(let i=0;i<6;i++){
      const x=404+13*i,y=43+74*i;
      glow(g,x,y,48,'#9c4dff6f');gem(g,x,y,14,i%2?'#ca78ff':gold)
    }
  });
  for(let i=0;i<5;i++){
    const x=chute(i,62),chosen=aim===i,active=i===goal,c=active?mint:chosen?gold:'#c385f4';
    lines(g,[x-61,9,x+61,9,x+69,101,x-69,101],
      grad(g,0,9,0,92,active?'#11755a':chosen?'#894515':'#532870','#170e24'),chosen?gold:active?mint:'#906634',chosen?7:3);
    if(active)glow(g,x,51,75,'#4cffb363');
    text(g,i+1,x,48,72,74,c);
    if(chosen){
      for(const d of [-1,1])spark(g,x+44*d,43,17,gold);
      marker(g,x,97,17)
    }
    box(g,x-50,79,100,13,6,'#080514',c,2)
  }
  oval(g,500,541,485,36,'#000000b0');
  box(g,8,462,984,104,12,grad(g,0,462,0,104,...brass),shade,6);
  box(g,24,476,952,77,9,grad(g,0,476,0,77,'#06040c','#130c24','#412151'),'#482754',4);
  for(let i=0;i<5;i++){
    const x=chute(i,500);
    if(i===goal)text(g,'+20%',x,519,46,157,mint);
    else for(let d=-1;d<=1;d++)gem(g,x+d*44,515,d?6:12,aim===i?gold:'#6d427f')
  }
}
function reach(g,x,u){
  g.save();g.translate(x,611-u*122);
  g.rotate(-.13*Math.min(1,u*2));
  const green=grad(g,-45,-122,72,83,'#fef8a2','#829451','#4f6d46','#24392e');
  path(g,'M-60 75L-67 -18Q-60 -50 -18 -51L33 -48 50 -17 76 18 62 69Z',green,'#150e1f',6);
  for(let i=0;i<4;i++){
    const a=-54+i*31,b=-68-28*sin(i*.95),x0=a*1.13+9;
    lines(g,[a,-8,x0,b,x0+9,b-30],null,'#120b17',34);
    lines(g,[a,-6,x0,b,x0+9,b-30],null,green,25);
    lines(g,[a-8,-20,x0-9,b,x0+2,b-25],null,'#bac178',4);
    lines(g,[x0-9,b+4,x0+7,b+3],null,'#385343',3);
    lines(g,[x0,b-26,x0+5,b-50,x0+20,b-29],ivory,'#6c5c2b',2)
  }
  g.restore()
}
function shelf(g,index,edge,depth,aim,goal){
  const y=edge;
  const w=chute(4.54,y)-500,top=y-depth,k=w-depth*.26;
  lines(g,[500-k,top,500+k,top,500+w,y,500-w,y],grad(g,0,top,0,depth,'#291035','#783287','#401b61'),shade,3);
  for(let i=0;i<6;i++){
    lines(g,[chute(i-.5,top),top,chute(i-.5,y),y],null,i===aim||i===aim+1?'#ffd587':'#d9a7f5',3)
  }
  const lip=index===2?37:25;
  box(g,500-w,y,w*2,lip,4,grad(g,0,y,0,lip,'#fef3c1','#d4a85b','#68316f','#2d1b44','#0c0619'),shade,3);
  for(let i=0;i<5;i++){
    const x=chute(i,y),active=i===goal,chosen=i===aim;
    const color=active?mint:chosen?gold:'#d695ff';
    box(g,x-53,y+9,106,index===2?14:6,2,color,shade,2);
    if(chosen||active)glow(g,x,y+9,62,color+'68');
    for(const d of [-1,1])pin(g,x+d*62,y+lip*.5,4)
  }
}
// A rack of static stacks avoids redrawing every coin, shadow and
// stamped edge on every frame. Only the falling medals separate.
function piles(face){
  return plate(1000,420,g=>{
    for(let row=0;row<3;row++)for(let j=0;j<5;j++){
      pile(g,face,row,j,j*200+100,row*140+90,0)
    }
  })
}
function medalSheet(){
  const face=plate(128,128,stamp);
  return plate(512,512,g=>{
    for(let i=0;i<16;i++){
      g.save();g.translate(64+128*(i%4),58+128*(i>>2));
      oval(g,4,11,57,58,'#170616a4');
      dot(g,0,8,55,grad(g,-55,0,110,0,'#682204','#f3a422','#8c3511','#4c1408','#ffb527','#853b12'),'#4a1406',2);
      g.rotate(tau*i/16);g.drawImage(face,-56,-56,112,112);g.restore()
    }
  })
}
function medal(g,face,x,y,r,tilt,turn){
  const i=Math.round(turn*16/tau)&15,w=r/55;
  g.drawImage(face,128*(i%4),128*(i>>2),128,128,x-64*w,y-58*w*tilt,128*w,128*w*tilt)
}
function pile(g,face,row,j,x0,y0,u){
  const phase=11*row+7*j+4;
  for(let k=0;k<2;k++){
    const x=x0+(k?1:-1)*(30+5*row)+8*sin(phase+k),y=y0+10*k;
    const r=36+4*row,n=1+(phase+k*3)%4;
    for(let z=0;z<n;z++){
      const prog=sat(u,.16+row*.19+k*.05+z*.031,.48+row*.19+k*.045+z*.031);
      const h=prog*prog;
      const f=x+(k?1:-1)*h*(20+8*sin(phase+z));
      const b=y-z*9+h*(row===2?140:92)-sin(prog*Math.PI)*18;
      medal(g,face,f,b,r,prog?(.58+.39*sin(prog*3.12)):.58,.37*sin(phase+z*3)+prog*3)
    }
  }
  if(row&&u<.26+row*.16)medal(g,face,x0,y0-38,34+4*row,.58,phase)
}
function gravePlay(g,{aim,spin,t,won,result},art){
  const u=Math.max(0,t),jackpot=result?.jackpot,rig=result?.rig;
  const front=sin(Math.PI*sat(u,.08,.67))**2;
  g.drawImage(art.mid,0,181+13*front);
  g.drawImage(art.upper,0,99+32*front);
  for(let row=0;row<3;row++){
    const edge=182+row*119,shift=sin(Math.PI*sat(u,.1+row*.1,.73+row*.1))**2;
    for(let j=0;j<5;j++){
      const focus=j===aim,phase=11*row+7*j+4;
      const cascade=won&&(focus||jackpot&&Math.abs(j-aim)===1);
      const force=focus?(result?.miss?13:31):row?8:20;
      const y=edge-31+force*shift+3*cos(phase),x=chute(j,y);
      if(cascade&&u>.16+row*.19){
        pile(g,art.coin,row,j,x,y,u)
      }else g.drawImage(art.piles,j*200,row*140,200,140,Math.round(x)-100,Math.round(y)-90,200,140)
    }
  }
  // The last medal enters edge-on, bounces once and tilts onto the deck.
  const drop=sat(u,.03,.36),push=sat(u,.38,.75),spill=won?sat(u,.69,.97):0;
  const y=116+97*drop*drop+176*push+132*spill*spill-30*sin(Math.PI*push);
  const x=chute(aim,y);
  glow(g,x,y,91,'#fff29794');medal(g,art.coin,x,y,46+8*push,1-.42*drop+.32*sin(Math.PI*spill),u*2.9);
  spark(g,x-25,y-24,18);
  if(rig&&u>.5)reach(g,chute(aim,460),sat(u,.5,.77));
  if(won&&u>.60){
    for(let i=0;i<(jackpot?18:6);i++){
      const p=sat(u,.58+(i%7)*.023,.90+(i%5)*.026);
      if(!p)continue;
      const x0=chute(aim,440),dx=(sin(43*i+spin)*.43+.5);
      const x=x0+(62+876*dx-x0)*p,y=416-127*sin(Math.PI*p)+p*p*(90+21*cos(i*3));
      const r=34+11*sin(i*3);
      medal(g,art.coin,x,y,r,.85-.45*Math.abs(sin(p*8+i)),p*6+i);
      if(i%3===0)spark(g,x-r*.6,y-r*.6,18)
    }
  }
  g.drawImage(art.rail,0,552)
}

// Night Deposit. Twelve mechanical stops, including the four skulls.
// The passed angle is the exact wheel angle chosen in board.js.
const wedge=tau/12;
function wheelFace(g,aim,goal){
  g.translate(400,400);
  dot(g,0,0,399,grad(g,-199,-342,422,686,...steel),'#120a18',2);
  dot(g,0,0,387,grad(g,-125,-332,338,707,'#35162a','#0e0915','#6b1226','#26081b'),'#fff9ee',3);
  dot(g,0,0,345,grad(g,-83,-330,290,623,...steel),'#19071c',5);
  for(let i=0;i<12;i++){
    const n=i-Math.floor(i/3),lose=i%3===2,chosen=!lose&&aim===n,active=!lose&&goal===n;
    const c=chosen?gold:active?mint:'#c7b3a1';
    g.save();g.rotate(wedge*i);
    g.beginPath();g.moveTo(0,0);g.arc(0,0,327,-tau/4-wedge*.5,-tau/4+wedge*.5);g.closePath();
    const fill=lose?['#23243b','#0c0817','#3b2d3c']:active?['#178e73','#00362e','#157f70']:
      chosen?['#b76118','#63200c','#df8113']:n%2?['#ce294e','#6a0629','#b31f3e']:['#7b1037','#38091f','#861530'];
    ink(g,grad(g,0,-320,0,219,...fill),c,chosen?8:3);
    lines(g,[0,-108,-65,-306,0,-286,65,-306],'#ffdbb71a',c,2);
    lines(g,[-37,-183,0,-78,37,-183,0,-141],'#09021649','#fff6e544',2);
    if(lose)skull(g,0,-246,45,grad(g,-40,-36,74,68,...steel),'#1d1222','#db1c42');
    else{
      if(chosen||active)glow(g,0,-240,86,c+'5c');
      dot(g,0,-245,49,'#180b2199',c,2);
      dot(g,0,-245,45,null,'#fff3d036',2);
      if(chosen){
        marker(g,0,-306,26);
        for(const d of [-1,1])spark(g,d*50,-266,15,gold)
      }
      else gem(g,0,-306,7,active?mint:'#ff6d84')
    }
    g.rotate(wedge*.5);
    dot(g,0,-323,16,'#1c0b1d',steel[1],3);
    dot(g,0,-324,12,grad(g,-9,-334,18,18,...steel));
    oval(g,-2,-330,6,3,'#fff');
    g.restore()
  }
  dot(g,0,0,122,grad(g,-120,-92,212,209,...steel),'#180e20',5);
  dot(g,0,0,108,grad(g,0,-105,0,211,'#270a1e','#7b1335','#26081d'),'#effaff',3);
  for(let i=0;i<16;i++)gem(g,113*cos(tau*i/16),113*sin(tau*i/16),4,gold)
}
function wheelHub(g){
  g.translate(123,123);
  const metal=grad(g,0,-53,0,106,...steel);
  pair(g,0,0,()=>{
    path(g,'M8 -23Q54 -98 105 -32Q84 -37 82 -10Q59 -20 53 10Q39 3 28 32L7 16Z',metal,shade,5);
    path(g,'M24 -9Q56 -72 88 -39L76 -24Q62 -28 54 -9L41 -6 33 11Z','#481527','#62162e',1);
    for(let i=0;i<3;i++)lines(g,[52,-45,36+19*i,4-16*i],null,'#cfbcc2',3);
    path(g,'M2 -28L28 -57 21 -10Z',metal,'#321529',3)
  });
  lines(g,[0,-35,32,-20,32,12,0,61,-32,12,-32,-20],metal,shade,5);
  lines(g,[0,-25,22,-12,22,9,0,45,-22,9,-22,-12],grad(g,-18,-22,33,58,'#ffbebe','#eb114d','#770622','#f70b58'),'#4e0923',3);
  lines(g,[-21,-12,0,-23,20,-12,0,-5],'#ff7a8c');
  lines(g,[-21,-12,0,-5,0,42],'#ffffff38');
  spark(g,-11,-13,16,'#ffffff')
}
function nightPlay(g,{aim,goal,t,angle,won,result},art){
  g.save();g.translate(400,400);
  g.save();g.rotate(angle);g.drawImage(art.base,-400,-400);g.restore();
  // Individually counterweighted number plates keep the 6 legible even
  // when its wedge is at the bottom. The pointer stays fixed at twelve.
  for(let i=0;i<8;i++){
    const a=angle+wedge*(i+Math.floor(i/2)),dx=sin(a),dy=-cos(a);
    text(g,i+1,245*dx,245*dy+3,89,80,aim===i?'#fff8ad':goal===i?'#cdffdf':'#fff1dc');
    if(i===goal){
      box(g,164*dx-40,164*dy-15,80,30,7,'#063023',mint);
      text(g,'+20%',164*dx,164*dy+2,30,76,mint)
    }
  }
  const prize=won?sat(t,.58,.87):0;
  for(let i=0;i<48;i++){
    const x=365*sin(tau*i/48),y=-365*cos(tau*i/48);
    const chase=t<0?i%3===0:((i+48-Math.floor(72*t))%12<4);
    const lit=chase||prize>.3;
    const c=prize?(i%2?'#fff283':result?.jackpot?'#fff1d4':mint):chase?'#ffd593':'#c52340';
    if(lit)glow(g,x,y,32,c+'a8');
    dot(g,x,y,13,'#1c0917','#c5a7af',1.5);
    dot(g,x,y,10,c);
    dot(g,x-2,y-3,lit?6:3,lit?'#fffeed':'#ff778b')
  }
  if(prize){
    const a=angle+wedge*(aim+Math.floor(aim/2));
    g.save();g.rotate(a);g.globalAlpha=prize;
    glow(g,0,-206,119,'#fff28357');
    for(let j=0;j<6;j++){
      const d=j%2?1:-1,k=Math.floor(j/2);
      spark(g,d*(37+12*k),-182-62*k,14+9*sin(j+21*t))
    }
    g.restore()
  }
  g.drawImage(art.hub,-123,-123);
  lines(g,[0,-295,-41,-362,-19,-391,19,-391,41,-362],grad(g,-41,0,82,0,...steel),shade,5);
  lines(g,[0,-313,-25,-361,0,-382,25,-361],grad(g,-27,-340,55,0,...brass),shade,3);
  gem(g,0,-355,14,prize?mint:'#f81b45');
  if(prize)spark(g,0,-305,23);
  g.restore()
}
export function mechanism(g,{id,aim,goal,t,won,result,angle=0,spin=0}){
  const opt={aim,goal,t,won,result,angle,spin};
  const [w,h]=id===2?[700,900]:id===3?[1000,580]:[800,800];
  let art=cache.get(g.canvas);
  if(!art||art.id!==id||art.aim!==aim||art.goal!==goal){
    const draw=id===2?orchard:id===3?chuteBack:wheelFace;
    art={id,aim,goal,base:plate(w,h,p=>draw(p,aim,goal)),
      coin:id===3?(art?.coin||medalSheet()):null,piles:id===3?art?.piles:null,
      hub:id===4?(art?.hub||plate(246,246,wheelHub)):null};
    if(id===3){
      shelf(art.base.getContext('2d'),2,422,131,aim,goal);
      art.upper=plate(1000,116,p=>{p.translate(0,-99);shelf(p,0,181,80,aim,goal)});
      art.mid=plate(1000,155,p=>{p.translate(0,-181);shelf(p,1,301,122,aim,goal)});
      art.piles=art.piles||piles(art.coin);
      art.rail=plate(1000,28,p=>{
        box(p,12,7,976,17,7,grad(p,0,7,0,17,...brass),shade);
        for(let j=0;j<17;j++)pin(p,38+58*j,15,4)
      })
    }
    cache.set(g.canvas,art)
  }
  g.save();g.lineCap='round';g.lineJoin='round';
  if(id===4){
    g.clearRect(0,0,w,h);
    nightPlay(g,opt,art)
  }else{
    g.drawImage(art.base,0,0);
    if(id===2)orchardPlay(g,opt);
    else gravePlay(g,opt,art)
  }
  g.restore()
}
