// Cabinet castings. The moving glass and button centers are sockets in the
// cabinet, so the same hit areas remain available at every screen size.
import {livery} from './livery.js?v=140';
import {face,ready} from './toppers.js?v=140';
export function signs(id){return ready(livery(id).crest)}
const tau=2*Math.PI;
const vintage=['reels','fruit','roulette','loteria','craps','wheel'];
const hiTech=['video','pinball','football','pachislot','ladder'];
export function dress(stage,id){
 const {body,dark,light,trim,type,style}=livery(id);
 stage.dataset.machine=type;stage.dataset.model=style;
 stage.dataset.era=hiTech.includes(type)?'electric':vintage.includes(type)?'classic':'arcade';
 for(const [key,col] of Object.entries({body,dark,light,trim}))stage.style.setProperty('--case-'+key,col)
}
export function lettering(g,id,txt,y){
 const {type,trim,light,dark,style}=livery(id);
 const classic=vintage.includes(type),sharp=hiTech.includes(type);
 const name=String(txt).toUpperCase();
 const font=classic?'Georgia,serif':sharp?'Impact,Arial Black,sans-serif':'Trebuchet MS,sans-serif';
 const size=sharp?24:classic?23:21;
 g.save();g.translate(0,y);if(sharp)g.transform(1,0,-.15,1,0,0);
 g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px '+font;
 const w=Math.min(211,g.measureText(name).width);
 const hue=g.createLinearGradient(0,-11,0,11);
 hue.addColorStop(0,'#ffffff');hue.addColorStop(.4,classic?'#fff4bb':'#ffffff');hue.addColorStop(.53,classic?'#f3b34e':light);hue.addColorStop(1,trim);
 g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle='#08050b';
 g.strokeText(name,0,1.4,211);g.fillStyle=dark;g.fillText(name,0,2,211);
 g.shadowColor=light+'99';g.shadowBlur=4;g.fillStyle=hue;g.fillText(name,0,0,211);
 if(w<150&&style%2===0){
  for(const dir of [-1,1]){
   g.fillStyle=light;g.beginPath();
   const x=dir*(w/2+13);
   g.moveTo(x,-6);g.lineTo(x+4,0);g.lineTo(x,6);g.lineTo(x-4,0);g.closePath();g.fill();
   g.fillRect(x+dir*7,-.65,dir*(92-Math.abs(x)),1.3)
  }
 }
 g.restore()
}
export function buildCabinet(g,id,tools){
 const {box,path,oval,poly,grad,glow,mirror,stud,wide,tall,rand}=tools;
 const {type:t,body:b,light:l,trim:m,dark:d,style:v,crest:k}=livery(id);
 const black='#0b060d',cream='#fffbe6',chrome='#d0eef9';
 const tech=hiTech.includes(t),silver=tech||['claw','fruit','spinner'].includes(t);
 const rim=silver?chrome:m;
 const metal=(x,w)=>grad(x,0,x+w,0,'#211822',rim,cream,silver?'#859098':'#ce8634',silver?'#354653':'#703a15','#291c29',rim);
 const bevel=(y,h)=>grad(0,y,0,y+h,cream,rim,silver?'#5d7381':'#a05b25','#38262c',rim,'#4a3030');
 const enamel=(x,w)=>grad(x,0,x+w,0,d,b,d,b,d);
 const vert=(y,h)=>grad(0,y,0,y+h,b,d,b,d);
 function plate(x,y,w,h,r,c,line,n=1){
   g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}
   if(line){g.lineWidth=n;g.strokeStyle=line;g.stroke()}
 }
 function casting(shape,fill,base=rim,n=6){
   path(shape,black,black,n+4);path(shape,fill,base,n);path(shape,null,d,n*.5);
   g.save();g.translate(0,-1);path(shape,null,base,1.1);g.restore()
 }
 function tube(shape,c=l,w=2){
   path(shape,null,black,w+4);path(shape,null,c+'88',w+2);path(shape,null,c,w);path(shape,null,cream,.55)
 }
 function bulb(x,y,r=3,c=l){
   oval(x,y+.9,r+1.25,r+1.25,black);oval(x,y,r+.55,r+.55,m);
   oval(x,y,r,r,c);oval(x-.25*r,y-.3*r,.48*r,.48*r,cream);
   glow(x,y,r*3,c+'79')
 }
 function fan(x,y,n,r,span,base,c){
   for(let i=0;i<n;i++){
     const a=base+span*i/n;
     g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a,a+span/n);g.closePath();
     g.fillStyle=i%2===0?c:d;g.fill()
   }
 }
 function wheel(x,y,r,count,span,from){
   oval(x,y,r,r,bevel(y-r,2*r),black,3);
   fan(x,y,count,r-6,tau,from,b);
   for(let i=0;i<count;i++){
     const a=from+i*span/(count-1);
     const c=Math.cos(a),s=Math.sin(a);
     bulb(x+(r-5)*c,y+(r-5)*s,2.8,i%3?l:rim);
     poly([x+c*(r-11),y+s*(r-11),x+c*(r-36),y+s*(r-36)],null,rim,1)
   }
   oval(x,y,r-15,r-15,null,m,1.5)
 }
 function star(x,y,r,c=l){
   const a=[];for(let j=0;j<10;j++){
     const h=j*tau/10,u=j%2?r*.48:r;
     a.push(x+Math.sin(h)*u,y-Math.cos(h)*u)
   }poly(a,c,black,.85)
 }
 function badge(x,y,r){
   oval(x,y,r,r,bevel(y-r,r*2),black,2);oval(x,y,r*.77,r*.77,d,cream,.75);
   star(x,y,r*.66,rim)
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 // Color reflected on masonry and the tiles behind this particular seat.
 glow(0,-108,278,b+'a8');glow(0,-137,190,l+'51');
 mirror(()=>{glow(142,-31,92,l+'43');glow(111,133,75,b+'58')});
 const boss=livery(id).boss;
 const trunk={
  reels:'M-145 136V28Q-145 11 -138 3V-72Q-138 -113 -88 -113H88Q138 -113 138 -72V3Q145 11 145 28V136Z',
  pachinko:'M-137 147Q-175 6 -146 -87Q-124 -127 0 -127Q124 -127 146 -87Q175 6 137 147Z',
  pusher:'M-155 118L-136 51V-97H136V51L155 118Z',
  wheel:'M-141 130L-127 78L-143 -43L-136 -98L-91 -112H91L136 -98L143 -43L127 78L141 130Z',
  spinner:'M-131 125V69L-157 43V-46L-131 -64V-100Q0 -142 131 -100V-64L157 -46V43L131 69V125Z',
  craps:'M-145 135L-164 29Q-164 -91 -97 -102H97Q164 -91 164 29L145 135Z',
  loteria:'M-146 136V48Q-168 24 -146 -19V-82L-112 -117H112L146 -82V-19Q168 24 146 48Z',
  football:'M-146 -98H146V47L113 102V148H-113V102L-146 47Z',
  video:'M-151 148Q-117 54 -149 -78L-127 -118H127L149 -78Q117 54 151 148Z',
  claw:'M-150 140V-98H150V140Z',
  pachislot:'M-151 139L-133 51L-156 26V-62L-118 -111H118L156 -62V26L133 51L151 139Z',
  fruit:'M-156 142V-43Q-156 -115 -81 -115H81Q156 -115 156 -43V142Z',
  hold:'M-142 132V-51Q-142 -109 -77 -109H77Q142 -109 142 -51V132Z',
  roulette:'M-145 145L-161 17Q-160 -46 -115 -79L-76 -104H76L115 -79Q160 -46 161 17L145 145Z',
  ladder:'M-145 134L-130 80V29L-152 9V-95H152V9L130 29V80Z',
  pinball:'M-162 136L-129 9V-94L-95 -111H95L129 -94V9L162 136Z'
 };
 casting(trunk[t],enamel(-142,284),metal(-153,306),9);
 // Crown. The inner field remains full size on narrow phones. Only the
 // empty space above the sign changes with the aspect ratio.
 const top=Math.min(1.18,Math.max(.61,(tall-99-(wide<289?72:16))/111));
 g.save();g.translate(0,-99);g.scale(1,top);g.translate(0,99);
 switch(t){
 case 'reels':
   mirror(()=>{
     for(let j=0;j<4;j++){
       const x=122-18*j,hi=-121-j*16;
       plate(x-13,hi,26,-hi-92,5,metal(x-13,26),black,3);
       plate(x-10,hi+3,20,-hi-102,4,vert(hi,32),m,1);
       bulb(x,hi+12,4.5);plate(x-1,hi+21,2,Math.max(1,-hi-120),1,m)
     }
     tube('M136 -90 V-105 L66 -163',l,1.5)
   });break;
 case 'pachinko':
   oval(0,-66,133,129,enamel(-133,266),black,5);
   for(let j=0;j<5;j++)oval(0,-66,131-j*4,128-j*4,null,[m,l,d,b,cream][j],j===1?3:1);
   mirror(()=>{for(let j=0;j<9;j++){const a=.3+j*.123;bulb(Math.cos(a)*123,-66-120*Math.sin(a),3.6,j%2?m:l)}
    path('M100 -108Q126 -137 121 -157Q156 -128 139 -86Z',enamel(107,31),m,2)
   });break;
 case 'pusher':
   mirror(()=>{
    for(let j=0;j<3;j++){
      const x=87+j*21,y=-159+j*19;
      for(let h=0;h<(-100-y)/5;h++){
       const a=x+Math.sin(h*3+j)*3,z=y+h*5;
       oval(a,z,16,6,metal(a-16,32),black,1);oval(a,z-2,15,5,'#e38d23','#ffe898',1)
      }
    }
    casting('M125 -69V-160L137 -185L149 -160V-69Z',vert(-170,110),m,3);
    oval(137,-152,6,18,l);glow(137,-152,24,l+'88')
   });break;
 case 'wheel':case 'roulette':case 'spinner':
   wheel(0,-74,t==='spinner'?121:130,t==='roulette'?37:28,tau,Math.PI/2+v*.15);
   if(t==='wheel')mirror(()=>{path('M69 -108 Q110 -156 143 -165 L125 -135 L151 -147 L137 -105Z',vert(-166,61),rim,3)});
   if(t==='spinner')mirror(()=>{for(const [x,y,r] of [[107,-133,31],[135,-103,20]]){
    for(let i=0;i<12;i++){g.save();g.translate(x,y);g.rotate(i*tau/12);box(-4,r-2,8,7,rim,d);g.restore()}
    oval(x,y,r,r,metal(x-r,2*r),black,2);oval(x,y,r*.78,r*.78,d,l);badge(x,y,r*.51)
   }});break;
 case 'claw':
   casting('M-160 -81V-131Q-160 -149 -143 -149H143Q160 -149 160 -131V-81Z',vert(-152,74),chrome,6);
   for(let i=-5;i<=5;i++){
    const x=i*28;plate(x-14,-144,28,46,[0,0,13,13],i%2?'#ffacc7':l,d,1.5);
    bulb(x,-110,4,cream)
   }
   mirror(()=>{oval(141,-166,14,14,'#f29ec3',rim,3);glow(141,-166,26,l+'77')});break;
 case 'fruit':case 'loteria':
   mirror(()=>{for(let j=0;j<5;j++){
      const x=126-17*j,y=-113-12*j;
      if(t==='fruit'){
       plate(x-23,y,48,41,19,j%2?l:b,rim,4);bulb(x+7,y+14,4,cream)
      }else{
       for(let h=0;h<9;h++)oval(x+10*Math.cos(tau*h/9),y+10*Math.sin(tau*h/9),6,6,h%2?'#e15621':'#ffae25',d,.6);
       bulb(x,y,7)
      }
   }});break;
 case 'football':
   mirror(()=>{
     tube('M133 -80V-136H105',rim,4);
     for(let i=0;i<4;i++)for(let j=0;j<3;j++)bulb(92+i*15,-169+j*15,5.7,cream)
   });break;
 case 'hold':
   casting('M-151 -86V-129Q-151 -168 -111 -168H111Q151 -168 151 -129V-86Z',vert(-172,80),m,6);
   mirror(()=>{for(const x of [98,134]){plate(x-6,-161,12,67,3,metal(x-6,12),black,1.5);for(const y of [-154,-140,-126,-112])stud(x,y,3)}});
   break;
 case 'craps':
   mirror(()=>{g.save();g.translate(113,-121);g.rotate(.35);plate(-28,-28,56,56,10,vert(-28,57),rim,3);
    for(const x of [-15,15])for(const y of [-15,15])bulb(x,y,4,cream);bulb(0,0,4,cream);g.restore()});break;
 default:
   mirror(()=>{
    for(let i=0;i<4;i++){
     const x=i*9;
     const h=t==='ladder'?28-i*16:t==='pachislot'?-23+i*7:t==='pinball'?10-i*6:-i*11;
     const shape='M'+(62+x)+' -95 L'+(108+x)+' '+(-164+h)+' L'+(112+x)+' '+(-122+h*.4)+' L'+(134+x*.4)+' -103';
     path(shape,d,black,8);tube(shape,i%2?m:l,2)
    }
   })
 }
 // A distinct backlit sculpted marquee for every family.
 if(boss){
   mirror(()=>{
    const size=id===666?1.06:.94;
    g.save();g.scale(size,size);
    casting('M54 -103 Q94 -136 131 -183 Q133 -132 111 -94Z',metal(57,82),rim,2.5);
    path('M80 -109 Q112 -150 124 -161 L113 -109Z',d,l,1.7);
    for(let j=0;j<3;j++)bulb(102+7*j,-117-12*j,3);
    g.restore()
   })
 }
 {
   const w=boss?184:t==='wheel'||t==='pinball'?207:t==='football'||t==='craps'?163:t==='claw'?183:179;
   const h=boss?124:110+v*3;
   glow(0,-149,99,l+'66');
   face(g,k,-w*.5,-90-h,w,h)
 }
 g.restore();
 // Side furniture changes the outline and the shape of the play box.
 mirror(side=>{
   switch(t){
   case 'reels':
    for(let j=0;j<3;j++){
     const x=128+6*j;
     plate(x,-61+j*13,5,146-j*11,3,metal(x,5),d,.75)
    }
    badge(136,52,10);
    for(let j=0;j<4;j++)bulb(134,-45+19*j,3.5,j===2?cream:l);
    break;
   case 'pachinko':
    tube('M132 -85Q166 -23 136 82',l,3);
    for(let i=0;i<9;i++){
     const x=131+9*Math.sin(i/8*Math.PI);oval(x,i*16-57,4.8,4.8,metal(x-4.8,9.6),black,1)
    }break;
   case 'claw':case 'pusher':
    plate(124,-94,23,188,2,metal(124,23),black,2);
    plate(128,-87,14,164,5,d,chrome);
    if(t==='claw'){
     tube('M135 -81V69',l,7);
     for(let j=0;j<7;j++)box(124,-73+j*22,22,4,m+'8a');
    }else{
     for(let j=0;j<18;j++){
      const y=69-j*8.4;
      oval(135,y,7.5,4,metal(127,15),black,.7);
      oval(135,y-1,7.2,2.8,'#e7a347','#fff8af',.8)
     }
    }break;
   case 'spinner':
    badge(140,1,16);
    for(const y of [-38,40]){plate(128,y-12,21,24,5,metal(128,21),black,1.5);bulb(138,y,6)}
    break;
   case 'football':
    tube('M153 -125V-73H139V49',rim,4);
    for(let j=0;j<10;j++)box(126,-49+j*10,j%5===0?13:7,2,cream);
    break;
   case 'loteria':case 'wheel':case 'hold':
    for(let j=0;j<9;j++){
     const y=-55+15*j,x=t==='wheel'?133-j*.8:133;
     if(t==='loteria')star(x+3,y,7,j%2?m:l);else if(t==='hold'&&j%3===1)stud(x,y,6);else bulb(x,y,3.1,j%2?l:rim)
    }break;
   case 'fruit':
    for(let j=0;j<4;j++){const x=127+j*7;plate(x,-51+j*7,6,110,3,metal(x,6),d)}
    badge(140,58,13);break;
   case 'roulette':case 'craps':
    for(let j=0;j<11;j++){
      const x=130+9*Math.sin(j*.27),y=-42+j*11;
      plate(x,y,11+Math.sin(j*.27)*6,9,2,j%2?'#ae1828':black,rim,1.1);
      bulb(x+7,y+4,2)
    }
    break;
   case 'ladder':
    for(let i=0;i<8;i++){plate(128,-67+13*i,16,10,1,bevel(-65+13*i,8),d);glow(135,-63+13*i,12,l+'70')}
    break;
   default:
    tube(t==='pinball'?'M125 -62V6L143 83':t==='pachislot'?'M120 -83L146 -58V21L130 38':'M137 -76 Q120 5 136 85',l,4);
    for(let i=0;i<5;i++)star(t==='pinball'?130+i*4:t==='video'?134+i:136,9+i*12,4,i%2?m:l);
   }
 });
 // Backlit sign glass, inner gasket and the small mechanical readout.
 const cut=['football','pachislot','video','pinball','ladder','pusher'].includes(t);
 if(cut){
   casting('M-139 -79 L-117 -99H117L139 -79L117 -56H-117Z',vert(-97,44),rim,4);
   for(const y of [-94,-60])tube('M-114 '+y+' H114',l,1.4)
 }else if(t==='fruit'||t==='claw'||t==='craps'){
   plate(-141,-100,282,44,22,bevel(-100,44),black,2);
   plate(-137,-96,274,36,18,vert(-96,36),l,1.7);
   mirror(()=>{for(const y of [-87,-78,-69])bulb(y===-78?126:118,y,2.6,cream)})
 }else{
   casting('M-130 -88L-117 -100H117L130 -88V-67L117 -56H-117L-130 -67Z',bevel(-99,44),black,4);
   plate(-125,-96,250,36,7,vert(-95,34),rim,1.5);
   mirror(()=>{for(let i=0;i<3;i++)bulb(117,-90+i*12,2.9,i===1?cream:l)})
 }
 plate(-114,-94,228,32,6,grad(0,-94,0,-62,b,d,black,d));
 plate(-125,-54,250,108,7,metal(-125,250),black,2.5);
 plate(-122,-51,244,102,4,black,l,1.1);
 plate(-123,57,246,33,cut?3:14,bevel(57,33),black,2);
 plate(-119,60,238,27,cut?2:11,'#090c10',d,1.4);
 for(const s of [-1,1])bulb(s*112,74,2.6,cream);
 // Each plinth wraps around the same three touch targets. The player can
 // change machines without having to relearn the position of the buttons.
 const felt=t==='craps'||t==='roulette', toy=t==='fruit'||t==='claw';
 const plinth={
  pachinko:'M-141 89 Q-173 108 -136 166 Q-114 186 0 183 Q114 186 136 166 Q173 108 141 89Z',
  wheel:'M-118 93L-156 106L-146 168L-102 168L-89 182H89L102 168H146L156 106L118 93Z',
  spinner:'M-127 97 A32 35 0 0 0 -127 170H-90L-76 183H76L90 170H127A32 35 0 0 0 127 97Z',
  pusher:'M-135 87H135L157 117V183H87L75 177H-75L-87 183H-157V117Z',
  hold:'M-145 91H145V155L124 181H-124L-145 155Z',
  football:'M-129 97H129L164 118V179L115 169L82 180H-82L-115 169L-164 179V118Z',
  pinball:'M-144 89H144L164 174L124 182H-124L-164 174Z',
  video:'M-125 103L-168 81L-155 142L-163 163L-102 180H102L163 163L155 142L168 81L125 103Z',
  ladder:'M-144 94L-162 111V173H-123L-111 183H111L123 173H162V111L144 94Z',
  loteria:'M-137 90Q-172 108 -146 158Q-148 180 -116 171Q-92 191 -72 178H72Q92 191 116 171Q148 180 146 158Q172 108 137 90Z'
 };
 const lip=tech?163:151;
 const shape=plinth[t]||(felt?'M-121 91C-174 91 -177 166 -129 173Q0 193 129 173C177 166 174 91 121 91Z':
    toy?'M-122 95H122Q157 95 157 128Q157 181 116 181H-116Q-157 181 -157 128Q-157 95 -122 95Z':
    'M-134 91H134L'+lip+' 113V154L137 181H-137L-'+lip+' 154V113Z');
 casting(shape,felt?grad(0,92,0,163,'#0f9160','#074637','#052f25'):vert(91,88),metal(-lip,lip*2),6);
 if(t==='football'){
   mirror(()=>{for(let i=0;i<4;i++)poly([145,117+12*i,155,123+12*i,155,128+12*i,145,122+12*i],i%2?l:rim);star(117,164,9)});
 }else if(t==='video'){
   mirror(()=>{tube('M82 170 L146 155L160 96L130 105',l,4);tube('M96 175L155 161',m,1.5)});
 }else if(t==='pinball'){
   mirror(()=>{tube('M137 98L154 165L87 174',m,4);for(let i=0;i<6;i++)bulb(142+i*2,105+11*i,2.5)})
 }else if(tech){
   mirror(()=>{for(let i=0;i<3;i++)tube('M'+(129+i*6)+' 100 L'+(148+i*5)+' 117V149L'+(127+i*6)+' 168',i%2?m:l,1.8)})
 }else if(t==='pusher'||t==='hold'){
   for(let i=0;i<28;i++){
     const x=-133+i*9.8;
     oval(x,100,6.5,6.5,bevel(94,12),black,1.4);oval(x,100,4,4,'#8e4b18',rim,.8)
   }
 }else if(felt){
   mirror(()=>{for(let j=0;j<5;j++){
    const y=109+j*10;
    oval(145,y,8,4,j%2?'#cb3034':d,cream,1.5);box(143,y-3,4,6,cream)
   }});
   for(let i=-8;i<=8;i++)poly([i*14,96,i*14+4,100,i*14,104,i*14-4,100],i%2?rim:cream)
 }else if(t==='wheel'){
   mirror(()=>{for(let i=0;i<11;i++)poly([11*i,96,11*i+9,96,11*i+16,106,11*i+6,106],i%2?m:l,black,.7)})
 }else if(t==='claw'){
   for(let i=-9;i<=9;i++){const x=14*i;plate(x-7,98,14,12,[0,0,7,7],i%2?m:cream,black,1)}
 }else if(t==='pachinko'){
   mirror(()=>{tube('M122 98Q160 127 129 161H89',l,3)});
   for(let i=-8;i<=8;i++)oval(i*13,101,4,4,metal(i*13-4,8),black)
 }else if(t==='loteria'){
   for(let i=-8;i<=8;i++)star(15*i,99,6,i%2?l:rim)
 }else if(t!=='spinner'){
   for(let i=0;i<23;i++)bulb((i-11)*11.4,99,2.4,i%2?l:cream)
 }
 const rounded=toy||felt||t==='pachinko'||t==='spinner';
 if(rounded||t==='wheel'){
   // Three separate Bakelite sockets with their own molded surrounds.
   for(let j=-1;j<=1;j++){
     const w=j===0?135:72;
     plate(j*101-w/2,106,w,54,rounded?27:9,metal(j*101-w/2,w),black,2.5);
     plate(j*101-w/2+3,109,w-6,48,rounded?23:7,d,rim,1)
   }
 }else{
   plate(-139,106,278,54,tech?4:10,metal(-130,260),black,2.5);
   plate(-136,109,272,48,tech?3:9,grad(0,109,0,158,b,d,black),rim,1.4)
 }
 mirror(()=>{
   if(t==='wheel'||t==='spinner'||t==='football'||t==='pinball'||t==='video'||felt)return;
   if(t==='claw'||t==='pusher'){
    plate(83,163,47,12,4,d,chrome,1.5);plate(94,166,25,5,2,black,l)
   }else if(t==='loteria'||t==='fruit'||v%2){for(let i=0;i<4;i++)star(85+i*10,169,4,i%2?rim:l)}
   else for(let i=0;i<7;i++){const x=80+i*7;plate(x,163,4,12,2,black,rim,.55)}
 });
 plate(-73,163,146,15,4,black,rim,1.5);
 if(t==='spinner'){
   for(let j=-4;j<=4;j++){oval(j*14,170,6,6,bevel(164,12));oval(j*14,170,3.7,3.7,d)}
 }else if(t==='pachinko'||t==='pinball'){
   for(let i=-5;i<=5;i++){oval(i*12,171,5.7,5.7,bevel(165,11));oval(i*12-1,169,2,2,cream)}
 }else if(!tech&&!toy){
   for(let i=0;i<12;i++){
     const x=-59+i*10+rand()*5;
     oval(x,173-rand()*2,8,3,metal(x-8,16),black,.8)
   }
 }else tube('M-63 170H63',l,1.6);
 g.restore()
}
