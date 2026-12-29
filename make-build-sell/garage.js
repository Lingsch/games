/* Little garage, 1977. Integer scan lines keep the diagonal edges crisp at 1x. */
(function () {
'use strict';
const W=400,H=340,I='#202d49',INK='#182741',white='#fff8e7';
let g,cache,cached,seed=1;
function rand(){ seed = (Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function lin(x,y,a,b,c,r=1){
  let n=Math.max(1,Math.round(Math.max(Math.abs(a-x),Math.abs(b-y))));
  g.fillStyle=c;
  for(let i=0;i<=n;i++) g.fillRect(Math.round(x+(a-x)*i/n),Math.round(y+(b-y)*i/n),r,r)
}
function poly(pts,c,o){
 let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),m=pts.length;
 let lo=Math.max(0,Math.ceil(Math.min(...ys))),hi=Math.min(H,Math.ceil(Math.max(...ys)));
 g.fillStyle=c;
 for(let y=lo;y<hi;y++){
  let cuts=[];
  for(let i=0;i<m;i++){
    const j=(i+1)%m;if((ys[i]<=y)!=(ys[j]<=y))cuts.push(xs[i]+(y-ys[i])*(xs[j]-xs[i])/(ys[j]-ys[i]))
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i<cuts.length;i+=2)g.fillRect(Math.round(cuts[i]),y,Math.round(cuts[i+1])-Math.round(cuts[i]),1)
 }
 if(o)for(let i=0;i<m;i++)lin(...pts[i],...pts[(i+1)%m],o)
}
function oval(x,y,w,h,c){
 g.fillStyle=c;
 for(let a=-h;a<=h;a++){let d=Math.round(Math.sqrt(1-a*a/h/h)*w);g.fillRect(x-d,y+a,2*d+1,1)}
}
const P=(x,y,z=0)=>[212+x-y,107+(x+y)/2-z];
function L(x,y,z,u,v,t,c,r){lin(...P(x,y,z),...P(u,v,t),c,r)}
function xy(x,y,z,w,d,c,o){poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c,o)}
function faceX(x,y,z,w,h,c,o){poly([P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],c,o)}
function faceY(x,y,z,d,h,c,o){poly([P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],c,o)}
function box(x,y,z,w,d,h,a,b,c,o=I){
 faceX(x,y+d,z,w,h,b,o);faceY(x+w,y,z,d,h,c,o);xy(x,y,z+h,w,d,a,o)
}
function shadow(x,y,w,d){xy(x+1,y+2,0,w+3,d+1,'#b99384')}
function tree(x,y,s){
 const dc='#244945',shade='#297152',mid='#48a84c',light='#92cf43',high='#bbe555';
 oval(x+3,y-1,Math.round(s*.87),Math.round(s*.23),'#72b153');
 poly([[x-3,y],[x-4,y-22],[x+3,y-21],[x+3,y-3],[x+7,y],[x+1,y+1],[x-7,y+1]],'#985840',I);
 rect(x-2,y-20,2,19,'#df9650');
 let dots=[[-.37,.49,.59],[.43,.47,.58],[.04,.57,.52],[.35,-.02,.55],[-.3,-.07,.57],[0,-.47,.5]];
 for(let outline=1;outline>=0;outline--)for(let [a,b,k] of dots){
  const cx=Math.round(x+a*s),cy=Math.round(y-s*1.47+b*s),r=Math.round(s*k);
  if(outline){oval(cx,cy,r+2,r+2,dc);continue}
  oval(cx,cy,r,r,shade);oval(cx-1,cy-3,r-1,r-2,mid);
  oval(cx-2,cy-4,r-2,r-5,light);rect(cx-Math.floor(r*.58),cy-r+3,Math.ceil(.44*r),2,high)
  rect(cx+2,cy-2,3,2,mid);rect(cx-r+5,cy+1,4,2,light);
  for(let j=0;j<6;j++){let u=Math.round(cx+Math.sin(j*4+cy)*r*.65),v=Math.round(cy+Math.cos(j*3+cx)*r*.65);rect(u,v,3,2,j%3===1?mid:light);rect(u+2,v-1,2,2,j%3===1?mid:light)}
 }
}
function outside(){
 rect(0,0,W,H,'#9ed55b');
 for(let i=0;i<340;i++){
 let x=Math.floor(rand()*400),y=Math.floor(rand()*315);
 let col=rand()<.67?'#81be54':'#bde664';
 rect(x,y,2,3,col);rect(x+4,y+1,1,2,col);
 }
 // Neighbor's bungalow and garden fence
 poly([[217,-6],[410,-6],[410,111],[217,18]],'#d49c7c','#55475b');
 poly([[218,-6],[410,-6],[410,101],[218,9]],'#ffdda9',I);
 for(let x=268;x<400;x+=65){
 let y=(x-218)/2-17;
 poly([[x,y-7],[x+34,y+10],[x+34,y+36],[x,y+19]],white,I);
 poly([[x+3,y-3],[x+31,y+11],[x+31,y+32],[x+3,y+18]],'#76a4cb','#48567a');
 lin(x+17,y+5,x+17,y+25,white,2);
 }
 poly([[171,-1],[404,-1],[404,64],[270,0]],'#ad8280','#463248');
 for(let y=-32;y<4;y+=6)lin(265,y,405,y+66,'#946e74');
 lin(268,0,400,63,white,3);lin(268,3,400,66,I,2);
 tree(385,108,27);tree(287,63,19);tree(36,54,33);tree(153,27,23);tree(111,57,26);
 for(let x=-5;x<410;x+=10){
 let y=8+x*.22;
 poly([[x,y],[x+9,y+2],[x+9,y+34],[x,y+32]],'#d89b63','#945f4d');
 lin(x+1,y+1,x+8,y+3,'#ffe197',2);rect(x+1,y+3,2,28,'#f5c27b')
 }
 tree(14,102,31);tree(78,102,22);
 // Driveway, road and curb
 poly([[30,191],[191,270],[52,349],[-2,349],[-2,205]],'#ddd5cd','#9694a0');
 for(let a=-2;a<100;a+=45)lin(a,241-a/2,a+78,280-a/2,'#c0b7b7');
 lin(120,237,-4,299,'#c3bcbf');
 poly([[-2,310],[401,265],[401,347],[-2,347]],'#858da4');
 poly([[-2,313],[401,268],[401,289],[-2,334]],'#b9b1b8','#625f70');
 poly([[-2,310],[401,265],[401,284],[-2,329]],'#f0e6d9','#9e8f93');
 for(let x=0;x<=396;x+=32)lin(x,310-x*.112,x+9,328-x*.112,'#c6b6b3');
 for(let x=0;x<444;x+=69)lin(x,354-x*.112,x+41,349-x*.112,white,3);
 // Mailbox
 rect(143,264,5,25,I);rect(144,265,2,23,'#c78546');
 box(102,171,-23,8,12,9,'#fffef3','#97adc4','#e5e8e1');lin(145,268,151,265,'#e74637',2);lin(151,265,151,261,'#e74637',2);rect(151,261,5,3,'#e74637');
 for(let i=0;i<28;i++){let x=Math.round(243+Math.cos(i*2.9)*7),y=Math.round(274+Math.sin(i)*6);rect(x,y,2,3,'#4f9c47');if(i%3===1)rect(x,y-1,2,2,['#ffe26a','#fff1d8','#fc8e47'][i%5%3])}
}
function wheels(u,v){
 for(let i=0;i<2;i++){
  let x=u+i*40,y=v-i*20;oval(x-3,y-2,7,10,I);oval(x,y,7,10,INK);oval(x,y,5,7,'#415574');oval(x,y,3,5,'#d8d4c3');rect(x-1,y-3,2,3,white)
 }
}
function car(){
 // Two-door hatchback
 poly([[9,277],[83,241],[128,263],[51,302]],'#8e8790');
 const a='#e3d75d',b='#c8ac41',c='#978137',d='#f9e987';
 poly([[9,278],[11,264],[77,232],[115,249],[114,263],[46,295]],b,I);
 poly([[11,264],[77,232],[115,249],[47,282]],a,I);
 poly([[47,282],[115,249],[114,264],[110,266],[109,258],[104,254],[98,255],[93,259],[91,273],[70,283],[68,276],[64,273],[57,274],[52,281],[51,291],[47,294]],c,I);
 poly([[9,278],[10,264],[47,282],[47,296]],b,I);
 poly([[29,256],[43,235],[66,224],[101,241],[96,258],[68,274]],d,I);
 poly([[33,255],[44,238],[76,254],[66,271]],'#354762',I);
 poly([[35,254],[45,239],[52,243],[42,258]],'#596f8c');
 poly([[57,248],[61,249],[50,263],[47,261]],'#94b7cb');
 poly([[70,269],[79,253],[98,244],[98,257]],'#354762',I);
 lin(86,251,86,261,b,2);lin(90,265,90,273,'#695b3d');lin(74,276,74,282,'#695b3d');
 lin(82,267,86,265,I,2);lin(45,236,65,226,white);
 lin(15,265,30,258,d,2);lin(42,279,61,270,d,2);lin(11,269,44,285,INK,4);
 lin(12,269,17,272,'#fff5ad',3);lin(38,282,43,285,'#fff5ad',3);
 wheels(62,285);lin(9,275,45,293,I,4);lin(10,275,45,293,'#e1e4ea',2);
}
function room(){
 // Slab and floor tiles
 box(-4,-4,-5,174,186,5,'#efd3ad','#ab8c79','#856f6e');
 xy(0,0,0,166,178,'#efd3b9');
 for(let x=0;x<166;x+=22)L(x,0,0,x,178,0,'#dfbea6');
 for(let y=0;y<178;y+=22)L(0,y,0,166,y,0,'#dfbea6');
 xy(0,0,0,166,9,'#deb8a0');xy(0,8,0,6,170,'#d5ac97');
 box(-5,-5,0,5,183,71,'#d6d2cc','#f7efcf','#ffda89');
 box(0,-5,0,171,5,71,'#d9d4cb','#ffe9a9','#f0e7d6');
 faceX(0,0,0,166,4,'#af7761','#865445');faceY(0,0,0,178,4,'#bc8265','#8c5b46');
 // High glass panes
 faceY(0,27,31,64,22,'#ffefc3','#ae824e');
 faceY(0,29,33,60,18,'#68b6ef',I);
 faceY(0,30,34,58,13,'#96d7fa');
 for(let y of [37,45,66])L(0,y,35,0,y-5,49,'#d5effa',2);
 for(let y of [48,69])L(0,y,33,0,y,51,I,2);
 L(0,25,30,0,92,30,'#fff9da',2);
 // Tool board
 faceX(13,0,29,59,24,'#d49358','#683e37');
 for(let x=15;x<72;x+=4)for(let z=31;z<52;z+=4)rect(...P(x,0,z),1,1,'#ad6948');
 for(let x=19;x<70;x+=11){
 let [a,b]=P(x,0,43);
 rect(a-1,b,3,8,I);rect(a,b,1,7,'#9195a0');
 if(x%2){rect(a-3,b-4,7,6,I);rect(a,b+1,2,6,'#e44731');rect(a-1,b-3,3,3,'#d49358')}
 else {rect(a-4,b-3,10,4,I);rect(a-3,b-2,7,2,'#a6afb4')}
 }
 // Faded race poster and stripes
 faceX(132,0,23,20,26,white,'#9f754e');
 faceX(134,0,25,16,22,'#285e8a');
 for(let z=0;z<3;z++)L(134,0,30+z*3,149,0,44+z,'#ffb545',2);
 faceX(135,0,26,11,1,white);
 // Eaves, roof and trim
 faceX(-2,0,62,174,10,'#eeebdb',I);faceY(0,0,62,183,10,'#e6e1dc',I);
 faceX(-2,0,68,174,4,'#77829c');faceY(0,0,68,183,4,'#7888a6');
 L(0,0,63,170,0,63,I);L(0,0,63,0,181,63,I);
 poly([[213,33],[386,119],[390,114],[217,28]],'#51627c',I);
 poly([[213,33],[27,126],[-8,111],[179,18]],'#637392',I);
 for(let i=0;i<5;i++)lin(208-i*6,31-i*3,22-i*6,124-i*3,'#51617c',2);
 poly([[176,17],[216,28],[213,34]],'#637392',I);lin(180,19,216,28,'#a6adb8',2);lin(216,28,389,114,'#9faec1');
 // Exterior clapboard exposed on left
 poly([[26,126],[26,201],[-4,188],[-4,113]],'#e5e2df',I);
 for(let i=0;i<8;i++)lin(-2,120+i*9,25,133+i*9,'#b5b3bb');
 faceY(2,174,0,8,64,'#fff9e5',I);faceX(-5,182,0,7,64,'#bebaca',I);
 faceX(164,0,0,8,65,'#f5edcf',I);faceY(172,-5,0,5,65,'#bab4ac',I);
}
function desk(x,y,w,d,h=23){
 shadow(x,y,w,d);
 for(let p of [[x+2,y+2],[x+2,y+d-5],[x+w-5,y+2],[x+w-5,y+d-5]])box(...p,0,3,3,h-3,'#9f6e4b','#825347','#61423f');
 box(x,y,h-4,w,d,4,'#ecaa61','#be7742','#aa6a40');
 L(x+1,y+d-1,h,x+w-2,y+d-1,h,'#ffd898')
}
function toolbox(x,y){
 shadow(x,y,23,16);
 box(x,y,1,24,16,20,'#ff7050','#d3442b','#ae332c');
 for(let k=0;k<3;k++){
  L(x+2,y+16,4+k*6,x+21,y+16,4+k*6,'#812e2e',2);
  L(x+2,y+16,5+k*6,x+21,y+16,5+k*6,white,2)
 }
 faceX(x+6,y+9,21,12,3,'#f76146',I);L(x+6,y+9,24,x+18,y+9,24,I,2)
}
function carton(x,y,w=15,d=15,h=15){
 shadow(x,y,w,d);
 box(x,y,1,w,d,h,'#ffda86','#ecad60','#bd7948');
 xy(x+w/2-2,y,h+1,4,d,'#fff4b9');
 faceX(x+w/2-2,y+d,h-4,4,5,'#ffcf8c');
 faceY(x+w,y+3,4,5,4,'#f0cb8c')
}
function arcade(x,y){
 shadow(x,y,33,24);
 box(x,y,0,33,24,5,'#444d6c','#445073','#293550');
 box(x,y,4,33,24,24,'#95d9ee','#2878c1','#245289');
 box(x,y,29,24,24,31,'#50abf0','#2878c1','#224477');
 faceX(x+1,y+24,6,1,50,'#65acdf');faceY(x+24,y+1,31,22,24,'#8798a5',I);
 faceY(x+24,y+3,33,18,20,'#13263e',I);
 faceY(x+24,y+4,36,16,16,'#163650');
 L(x+24,y+4,51,x+24,y+14,51,'#2d586f');
 box(x,y,56,30,24,11,'#4cacfc','#2878c1','#85d1ff');
 faceY(x+30,y+2,57,20,8,'#ffad20',I);faceY(x+30,y+4,60,16,3,'#ffe279');
 L(x+1,y+22,67,x+29,y+22,67,'#a9e6ff');
 // joystick and fire keys
 box(x+24,y,26,12,24,4,'#d3e4ed','#4b658e','#8dacca');
 const [m,n]=P(x+30,y+18,30);rect(m-2,n-2,5,3,I);rect(m,n-5,1,4,I);
 oval(m,n-6,3,3,I);oval(m,n-7,2,2,'#f25024');rect(m-1,n-8,2,1,white);
 for(let k=0;k<2;k++){const [a,b]=P(x+30,y+5+5*k,31);rect(a-2,b,4,2,I);rect(a-2,b-1,4,2,'#f53527')}
 faceY(x+33,y+8,9,9,10,I);L(x+33,y+12,14,x+33,y+12,17,'#ff3933',2);
 let [u,v]=P(x+4,y+24,36);
 const points=[[7,-13],[17,-9],[11,0],[18,1],[5,17],[7,5],[1,4]];
 poly(points.map(([i,j])=>[u+i,v+j]),'#ffac1a','#d8761e');
 lin(u+8,v-12,u+3,v+2,'#ffe448',2);lin(u+5,v+3,u+10,v+4,'#ffe448',2);
}
function cabinetScreen(x,y,t){
 for(let i=0;i<3;i++){
  let [a,b]=P(x+24,y+6+i*5,47+2*Math.sin(t*3+i));
  rect(a,b,3,2,['#f7655e','#ffda5f','#f86881'][i]);rect(a+1,b-1,1,1,'#fee5ba');
 }
 let [a,b]=P(x+24,y+Math.round(9+Math.sin(t*2)*5),37);
 rect(a,b,4,1,'#7fe1fd');rect(a+1,b-2,2,2,white);rect(a+1,b-4-Math.floor((t*11)%5),1,1,'#ffef9e')
}
function scope(x,y,z,w=20,d=13,h=13){
 box(x,y,z,w,d,h,'#f7f6e8','#b0bfc4','#747e96');
 faceX(x+2,y+d,z+3,w-9,h-5,'#163846',I);
 for(let a=0;a<w-10;a++)rect(...P(x+3+a,y+d,z+h*.55+2*Math.sin(a*.64)),1,1,'#78ffe2');
 for(let i=0;i<2;i++)rect(...P(x+w-5,y+d,z+h-5-i*5),3,2,I)
}
function workstation(bench){
 desk(6,4,78,27,23);
 // articulated lamp
 let [x,y]=P(17,16,23);
 oval(x,y,6,3,I);oval(x,y-1,5,2,'#737a92');
 lin(x,y-2,x-2,y-11,I,2);lin(x-2,y-11,x+6,y-18,I,2);
 poly([[x+6,y-18],[x+10,y-18],[x+13,y-15],[x+13,y-11],[x+6,y-11],[x+4,y-14]],'#df513e',I);
 rect(x+6,y-11,7,2,'#ffffbc');
 if(bench){
   box(44,6,23,30,17,2,'#cc8b41','#9e673e','#724339');
   poly([P(45,6,38),P(73,6,38),P(73,22,25),P(45,22,25)],'#fff4d2','#95552b');
   poly([P(47,7,37),P(60,7,37),P(60,19,28),P(47,19,28)],'#77bcdd');
   for(let k=0;k<4;k++)L(62,9+3*k,36-2*k,69,9+3*k,36-2*k,'#9baeb5');
   L(48,13,33,60,13,33,'#d6fcff');
   L(54,7,37,54,18,28,'#d6fcff')
 }else scope(51,9,23);
 if(bench>=2){
  box(27,5,23,10,10,21,'#f9b545','#4979b1','#355488');
  for(let i=0;i<4;i++)L(29,15,27+i*4,35,15,27+i*4,white)
 }
 xy(24,13,23,17,13,'#558447','#35604a');
 for(let i=0;i<5;i++)xy(26+2*i,19,23,1,4,'#d4c462');
 if(bench)xy(46,26,23,26,4,'#f8e4c1',I)
}
function assembly(l){
 if(!l){toolbox(103,6);carton(139,7,15,12);return}
 desk(90,5,68,26);
 box(91,9,22,66,16,4,'#636d89','#3c5262','#354461');
 for(let i=0;i<16;i++)L(93+i*4,9,26,93+i*4,24,26,'#adbac4',2);
 for(let x of [96,138]){
  box(x,10,26,13,13,7,'#f7ce7b','#b46634','#cb8b4d');
  xy(x+5,10,33,3,13,white)
 }
 if(l===2){
  box(115,4,23,10,8,25,'#ffdf69','#f28d36','#9e4336');
  box(115,5,47,10,20,4,'#fffbd4','#f28d36','#d3523d');
  box(118,15,34,4,4,15,'#99a7c0','#687792','#495874');
  box(115,13,32,10,7,5,'#ffdf69','#f28d36','#9e4336');
 }
}
function monitor(x,y,z){
 box(x,y,z,19,15,17,'#fff5dd','#d2c7af','#999098');
 faceX(x+1,y+15,z+4,16,12,'#244168',I);
 faceX(x+2,y+15,z+5,14,7,'#55ace0');
 faceX(x+3,y+15,z+1,10,1,'#565664');
 rect(...P(x+15,y+15,z+3),2,1,'#ffb66e');
}
function tester(l){
 if(!l)return;
 desk(22,62,24,34,20);
 if(l>1){scope(26,69,20);monitor(26,69,33)}else monitor(26,69,20);
 xy(26,85,20,18,9,'#faf1d5',I);L(30,90,20,40,90,20,'#526377',2)
}
function person(x,y,a,b,hair,dark,frame,back=false,glasses=false){
 // 26px worker with feet just inside the chair
 const skin='#ffd393',shadow='#d88359';
 function q(i,j,w,h,c){rect(x+i,y+j,w,h,c)}
 q(-7,20,7,8,I);q(2,21,8,8,I);q(-7,26,8,3,INK);
 q(-8,6,16,14,I);q(-9,9,18,9,I);q(-7,8,14,10,a);q(-6,16,15,4,b);q(-6,20,13,1,I);
 let n=frame%2;
 if(back){
  q(5,9,6,8,b);q(-11,10,5,7,b);q(-10,5-n,4,6,skin);
 }else{
  q(6,10,9,6,I);q(7,11,6,3,b);q(13,10+n,4,4,skin);
  q(-5,12,7,9,I);q(-4,12,5,8,b);q(-4,13,5,4,a);q(0,15-n,8,5,I);q(0,16-n,5,3,a);q(5,16-n,6,3,skin);
 }
 y-=frame===3?1:0;
 q(-11,-9,21,17,I);q(-13,-6,2,11,I);q(-8,-12,16,3,I);q(-5,-13,10,1,I);q(9,-7,3,11,I);q(-8,6,15,4,I);q(5,5,5,3,I);
 q(-10,-7,19,14,hair);q(-8,-10,16,4,hair);q(-11,-4,3,8,hair);
 q(-5,-11,8,1,hair);q(0,-8,11,4,hair);
 q(-9,-4,2,9,dark);q(-6,0,4,8,dark);
 if(back){q(-7,4,15,4,dark);q(-11,-2,2,6,skin);q(-5,-7,13,2,dark);return}
 q(-2,-2,12,8,skin);q(1,-4,8,6,skin);q(-2,4,10,4,skin);q(-4,0,3,5,shadow);q(-5,1,4,3,skin);
 q(-1,-3,3,3,hair);q(3,-5,2,2,hair);q(2,0,2,3,I);q(9,-1,1,3,I);q(3,4,3,1,'#f9a06a');
 if(glasses){q(-1,-1,12,1,I);q(-1,0,1,3,I);q(-1,3,7,1,I);q(6,0,1,4,I)}
}
function pc(){
 // Wood desk with a beige terminal turned toward the founder.
 desk(117,100,36,59,20);
 box(122,103,20,24,28,3,'#f2ead8','#b3a18e','#7a7181');
 box(124,105,23,21,24,21,'#fff8e1','#c6b8a5','#e2d5b7');
 faceX(125,129,24,2,18,'#fffbe9');
 for(let i=0;i<4;i++)L(133+i*2,129,35,133+i*2,129,39,'#766e72');
 for(let i=0;i<3;i++)L(145,108,28+i*3,145,122,28+i*3,'#948579');
 L(145,108,39,145,126,39,'#fff2da',2);
 xy(119,136,20,12,19,'#fff7e3',I);
 for(let i=0;i<4;i++)L(122,139+i*4,20,128,139+i*4,20,'#bca995');
 box(141,144,20,5,6,6,'#fcfcf2','#bc4233','#992c24');
 xy(142,145,26,3,4,'#814437');
}
function base(s){
 seed=703;
 outside();car();room();
 workstation(s.bench);assembly(s.line);tester(s.lab);
 arcade(10,119);carton(10,150,20,17,20);carton(33,156);
 if(s.releases)carton(145,77,17,16,13);
 if(s.releases>2)carton(148,58,13,13,13);
 if(s.releases>4)carton(124,56,12,11,11);
 // Release jackets
 for(let i=0;i<Math.min(s.releases||0,3);i++){
  let u=82+i*14;
  faceX(u,0,31,11,16,'#fff3ca','#a67340');
  faceX(u+1,0,34,9,12,['#1b3976','#b84538','#367747'][i]);
  let [a,b]=P(u+5,0,40);
  if(!i){rect(a-2,b,5,2,'#82f4f2');rect(a,b-3,1,4,'#fff4ac');rect(a,b+2,1,2,'#f18330')}
  else if(i===1){lin(a-2,b+2,a+1,b-2,white,2);lin(a-1,b+3,a+1,b+2,'#fcbc49',2)}
  else {poly([[a-3,b],[a,b-3],[a+3,b],[a,b+3]],'#eede70')}
 }
 tree(368,253,28);
}
function butterfly(t){
 // A single wandering monarch stays over the front lawn.
 const x=Math.round(272+26*Math.sin(t*.92)),y=Math.round(252+11*Math.cos(1.1*t)+3*Math.cos(2*t));
 const spread=Math.floor(t*6)%2;
 rect(x,y,1,3,'#663437');
 rect(x-1-spread,y-1,2+spread,2,'#e97722');rect(x+1,y-1,1+spread,2,'#ffe355');
 if(spread)rect(x-2,y-1,1,1,'#863638');
}
function live(s,t){
 let frame=Math.floor(t*(s.working?7:2))%4;
 butterfly(t);
 if(s.staff>=1){
  oval(211,154,12,4,'#ba9781');person(210,125,'#ec6546','#bf3431','#98573e','#653537',frame,true);
 }
 if(s.staff>=2){
  oval(277,183,12,4,'#ba9781');person(275,153,'#69933f','#487144','#f9b432','#d77e35',frame,true);
 }
 if(s.staff>=3){
  oval(157,173,12,4,'#ba9781');person(155,143,'#9d74ce','#75449e','#633948','#412e42',frame,true,true);
 }
 cabinetScreen(10,119,t);
 oval(185,231,19,7,'#b49686');
 rect(179,216,4,15,I);rect(170,229,22,3,I);rect(174,226,13,2,I);
 lin(170,231,189,225,I,2);rect(170,232,3,2,I);rect(189,232,3,2,I);
 rect(170,199,15,20,I);rect(172,201,13,16,'#627b9b');rect(171,217,17,4,I);
 person(182,198,'#299ddd','#186abb','#30344c','#242739',frame);
 pc();
 const eye=frame===3?197:198;
 if(t%4.75<.15){
   rect(184,eye,2,2,'#ffd393');rect(191,eye-1,1,2,'#ffd393')
 }
 if(s.working){
   // Fingers move over the keys in short bursts
   rect(190,213+(frame%2),8,4,I);
   rect(190,214+(frame%2),7,2,'#ffd393');
   rect(182,213+(frame%2),9,5,I);
   rect(183,214+(frame%2),7,3,'#299ddd');
   rect(194,208-(frame%2),6,3,'#ffd393');
 }
 rect(241,210,2,1,s.working&&frame%2?'#fbef70':'#659671');
 if(s.working){
  const d=1+Math.round((Math.sin(t*2)+1)*2);
  rect(210,190+d,1,4,'#f1ffff');
  if(s.staff>=1&&s.bench===2)rect(217+frame,128,4,3,'#ffd393');
  if(s.staff>=2&&s.line===2)rect(286,157+frame,2,4,'#ffd393');
 }
 if(s.line>1&&s.working)rect(318,147,2,2,frame%2?'#81ffb0':'#346979');
}
window.drawGarage=function(canvas,s={},t=0){
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const key=[s.bench,s.lab,s.line,Math.min(s.releases||0,6)].join('/');
 if(!cache||key!==cached){
  if(!cache){cache=document.createElement('canvas');cache.width=W;cache.height=H}
  g=cache.getContext('2d');base(s);cached=key
 }
 g=canvas.getContext('2d');
 g.drawImage(cache,0,0);live(s,t);
};
})();
