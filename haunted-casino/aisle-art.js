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
export {allFaces as crests,face} from './toppers.js?v=140';
export function crestPlate(s,top,cz){
  const {type,crest}=livery(s.id);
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
