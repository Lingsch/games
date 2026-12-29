/* Brick loft. Wall and floor coordinates use a 2:1 isometric grid. */
(function(){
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
const P=(x,y,z=0)=>[199+x-y,105+(x+y)/2-z];
function L(x,y,z,u,v,t,c,r){lin(...P(x,y,z),...P(u,v,t),c,r)}
function xy(x,y,z,w,d,c,o){poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c,o)}
function faceX(x,y,z,w,h,c,o){poly([P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],c,o)}
function faceY(x,y,z,d,h,c,o){poly([P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],c,o)}
function box(x,y,z,w,d,h,a,b,c,o=I){
 faceX(x,y+d,z,w,h,b,o);faceY(x+w,y,z,d,h,c,o);xy(x,y,z+h,w,d,a,o)
}
function shadow(x,y,w,d){xy(x+1,y+2,0,w+3,d+1,'#39233442')}
function tree(x,y,s,ground='#6f9465'){
 const dc='#244945',shade='#297152',mid='#48a84c',light='#92cf43',high='#bbe555';
 oval(x+3,y-1,Math.round(s*.87),Math.round(s*.23),ground);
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
const ivory='#fff2ce',dark='#163552',shade='#987976';
function street(){
 rect(0,0,W,H,'#b9c8c9');
 // The next block, fire escapes and gardens.
 for(let i=0;i<2;i++){
  let x=i?220:-33,y=i?2:71;
  poly([[x,-40],[x+242,-40],[x+242,y+102],[x,y]],i?'#bb8576':'#bc7658','#734e53');
  for(let a=x+10;a<x+210;a+=43){
   const b=y-43+(a-x)*.42;
   poly([[a,b],[a+25,b+11],[a+25,b+37],[a,b+26]],'#45566a','#674b54');
   poly([[a+2,b+3],[a+22,b+12],[a+22,b+32],[a+2,b+24]],'#83a8bf');
   lin(a+11,b+6,a+11,b+29,'#596883',2);lin(a+1,b+13,a+24,b+23,'#525978',2);
   lin(a-1,b+26,a+26,b+37,'#ecd6af',3);
  }
  for(let a=0;a<3;a++)lin(x,y-53+a*4,x+243,y+49+a*4,['#784e54','#fee0a7','#a76556'][a],3)
 }
 poly([[-4,57],[164,-25],[239,-16],[-7,105]],'#776e77',I);
 for(let [x,y] of [[18,8],[54,2],[91,-5]]){
  lin(x,y,x,y+21,'#544459',4);lin(x+19,y,x+19,y+12,'#544459',3)
 }
 for(let i=0;i<2;i++)lin(-6,7+i*5,82,-8+i*5,I);
 tree(336,95,25);tree(385,86,30);tree(296,58,24);tree(111,72,33);tree(20,93,36);tree(67,106,24);
 // Granite sidewalk, asphalt and a crossing.
 rect(0,123,W,220,'#81889e');
 for(let i=0;i<350;i++)rect(rand()*399,162+rand()*178,1+Math.floor(rand()*3),1,rand()>.5?'#979db0':'#757e98');
 for(let x=-29;x<402;x+=67){
  const v=(x-175)/2;
  if(x<175)lin(x,364+v,x+36,382+v,white,3);
  else lin(x,365-v,x+35,347-v,white,3)
 }
 for(let i=0;i<5;i++){
   const x=299+i*15, y=273-i*7.5;
   poly([[x,y],[x+8,y-4],[x+64,y+24],[x+56,y+28]],'#e5e8e5')
 }
 poly([[0,138],[400,138],[400,223],[196,325],[-1,226]],'#a29da0','#55596e');
 poly([[-1,136],[402,136],[402,215],[198,317],[-2,218]],'#e9dfcc','#a59491');
 for(let x=0;x<202;x+=30)lin(x,218+x/2,x+29,203+x/2,'#c4b7b3');
 for(let x=200;x<402;x+=32)lin(x,316-(x-198)/2,x-34,299-(x-198)/2,'#c4b7b3');
 for(let offset of [3,24]){lin(-2,217-offset,198,317-offset,'#c4b7b3');lin(198,317-offset,408,212-offset,'#c4b7b3')}
 lin(5,218,198,315,'#fff7de',2);lin(198,315,400,214,'#fff7de',2);
 for(let x=251;x<398;x+=18)lin(x,292-(x-251)/2,x+9,288-(x-251)/2,'#e6b646',3)
}
// Coupe facing southeast.
function coupe(){
 poly([[13,268],[55,246],[153,292],[112,316]],'#61647a');
 const gold='#ffc039',yellow='#ffdb47',shadow='#d99627',shine='#fff688';
 poly([[15,253],[55,233],[147,279],[110,298]],yellow,I);
 poly([[15,253],[110,298],[111,313],[16,267]],shadow,I);
 lin(19,254,106,297,shine,2);lin(21,259,106,301,'#a96833',2);
 poly([[108,297],[147,278],[146,292],[109,313]],'#f0aa28',I);
 poly([[34,260],[44,245],[78,229],[113,246],[124,266],[87,284]],gold,I);
 poly([[44,245],[78,229],[113,246],[79,263]],yellow,I);lin(46,245,78,230,shine);
 poly([[81,263],[111,248],[121,266],[89,281]],'#315175',I);
 poly([[84,263],[90,260],[98,276],[91,279]],'#74adcb');
 poly([[101,255],[104,254],[111,270],[108,272]],'#72a8c4');
 poly([[39,260],[46,248],[76,263],[83,282]],'#293e5e',I);
 poly([[47,249],[56,254],[58,268],[43,261]],'#476688');
 poly([[58,255],[75,264],[81,279],[64,271]],'#567da0');
 lin(64,259,73,274,'#8eb6c9',2);lin(59,255,63,273,gold,2);
 lin(60,275,60,286,'#965530');lin(63,276,68,278,I,2);lin(22,251,47,239,shine,2);
 for(let [a,b] of [[35,272],[90,299],[132,292]]){
  oval(a+3,b-2,8,10,INK);oval(a,b,8,10,I);oval(a,b,5,7,'#555e72');oval(a,b,4,5,'#ccd4d3');oval(a,b,2,3,'#737682');rect(a-1,b-4,2,1,white)
 }
 lin(109,305,145,288,I,4);lin(109,305,145,288,'#dce1da',2);
 lin(111,301,144,284,INK,4);
 for(let x of [113,118,138,142])oval(x,Math.round(301-(x-113)/2),2,2,shine);
 lin(112,294,143,279,shine,2);lin(120,287,128,283,'#bf7423');
 rect(17,257,4,5,'#e75837');
}
function industrialWindow(start,span,flip){
 function wall(u,z,w,h,c,o){if(flip)faceX(u,0,z,w,h,c,o);else faceY(0,u,z,w,h,c,o)}
 const point=(u,z)=>flip?P(u,0,z):P(0,u,z);
 wall(start-2,25,span+4,48,'#f2c494','#803934');
 wall(start,26,span,45,'#25465a',I);
 wall(start+2,28,span-4,41,'#5aa4d4');
 wall(start+2,28,span-4,31,'#83cbef');
 wall(start+2,28,span-4,18,'#a6e0f5');
 for(let i=3;i<span-10;i+=10){
  wall(start+i,28,8,4+Math.floor(rand()*9),'#77bad7');
  for(let n=0;n<7;n++)wall(start+i+Math.floor(rand()*8),28+Math.floor(rand()*7),2,1,rand()<.5?'#6da9c9':'#d0f1ed')
 }
 for(let i=12;i<span-10;i+=28){
  poly([point(start+i,68),point(start+i+10,68),point(start+i-1,30),point(start+i-9,30)],'#b3e6ff');
  lin(...point(start+i+13,68),...point(start+i+3,29),'#d1f2fc',2);
 }
 for(let i=0;i<=span;i+=16){wall(start+i,27,2,43,'#264260');wall(start+i+2,28,1,41,'#477190')}
 for(let z of [43,56]){wall(start,z,span,2,'#32536c',I);wall(start,z+2,span,1,'#84adbf')}
 if(flip)box(start-3,0,23,span+7,4,3,'#ffddae','#a56c56','#885c56');
 else box(0,start-3,23,4,span+7,3,'#ffe8b6','#be7253','#ad5e47');
}
function room(){
 box(-5,-5,-9,185,185,9,'#dca47a','#8e5f60','#765961');
 for(let i=0;i<175;i+=10){
  let j=0;
  while(j<175){
   const w=Math.min(175-j,Math.round(34+rand()*54));
   xy(j,i,0,w,Math.min(10,175-i),['#e5b489','#f5ce9d','#ebbc90','#edc695','#edc097'][Math.floor(rand()*5)],'#d4966c');
   if(w>14){L(j+3,i+1,0,j+w-4,i+1,0,'#ffdbb0');L(j+5,i+5,0,j+w-9,i+5,0,'#e6b184')}
   j+=w
  }
 }
 // Long side daylight blocks.
 xy(6,12,0,51,77,'#ffe4a737');
 for(let x=0;x<48;x+=15)L(x+12,12,0,x+12,87,0,'#f4cb97',3);
 box(-6,-6,0,6,186,78,'#7e858e','#944b3d','#d69369');
 box(0,-6,0,180,6,78,'#778397','#b97260','#915442');
 for(let j=0;j<12;j++){
  const z=4+j*6;
  for(let i=j%2?-7:0;i<176;i+=14){
   const u=Math.max(0,i),w=Math.min(175,i+13)-u;
   if(w<=0)continue;
   faceY(0,u,z,w,5,['#c66a44','#c86240','#cd6d46','#b8543c','#db8454'][Math.floor(rand()*5)]);
   faceX(u,0,z,w,5,['#a9503e','#ba5d44','#ad5141','#a3503b','#b85c42'][Math.floor(rand()*5)])
  }
 }
 faceX(0,0,0,176,5,'#6c4b49',I);faceY(0,0,0,176,5,'#805045',I);
 industrialWindow(12,80,false);industrialWindow(11,64,true);industrialWindow(86,48,true);
 for(let a of [2,99,173])box(0,a,0,4,5,77,'#ead7af','#653d31','#8f5741');
 for(let a of [78,171])box(a,0,0,5,4,77,'#e8cfac','#67382d','#774338');
 // Boxed steel lintels cap the cutaway.
 box(-7,-7,73,8,188,6,'#8293a6','#30405c','#2b455a');
 box(1,-7,73,181,8,6,'#7c8c9c','#2b405c','#405169');
 L(0,0,78,0,181,78,'#b6cfdd',2);L(0,0,78,181,0,78,'#9bafca',2);
 box(-6,176,-7,8,5,81,'#cee0e5','#88483a','#e19760');
 box(175,-6,-7,6,8,81,'#dae2de','#c17757','#914a3f');
 // Woven rug under the primary desks
 xy(72,70,0,94,96,'#247878',I);xy(74,72,0,90,92,'#459e98','#a8d3b0');
 xy(78,76,0,82,84,'#338c84','#e3c95e');
 for(let i=0;i<19;i++)L(74+i*5,167,0,74+i*5,169,0,'#fff0c3')
}
function desk(x,y,w,d,h=23){
 shadow(x,y,w,d);
 for(let p of [[x+2,y+2],[x+2,y+d-5],[x+w-5,y+2],[x+w-5,y+d-5]])box(...p,0,3,3,h-3,'#9f6e4b','#825347','#61423f');
 box(x,y,h-4,w,d,4,'#ecaa61','#be7742','#aa6a40');
 L(x+1,y+d-1,h,x+w-2,y+d-1,h,'#ffd898')
}
function scope(x,y,z,w=20,d=13,h=13){
 box(x,y,z,w,d,h,'#f7f6e8','#b0bfc4','#747e96');
 faceX(x+2,y+d,z+3,w-9,h-5,'#163846',I);
 for(let a=0;a<w-10;a++)rect(...P(x+3+a,y+d,z+h*.55+2*Math.sin(a*.64)),1,1,'#78ffe2');
 for(let i=0;i<2;i++)rect(...P(x+w-5,y+d,z+h-5-i*5),3,2,I)
}
function monitor(x,y,z){
 box(x,y,z,19,15,17,'#fff5dd','#d2c7af','#999098');
 faceX(x+1,y+15,z+4,16,12,'#244168',I);
 faceX(x+2,y+15,z+5,14,7,'#55ace0');
 faceX(x+3,y+15,z+1,10,1,'#565664');
 rect(...P(x+15,y+15,z+3),2,1,'#ffb66e');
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
function plant(x,y){
 shadow(x,y,11,12);
 box(x,y,1,11,12,10,'#f89c56','#e98c54','#c7573c');
 box(x-1,y-1,10,13,14,3,'#9b553c','#ffbd70','#df6b40');
 const [a,b]=P(x+6,y+6,12);
 for(let i of [-9,10,0,-13,13,-5,5]){
  let u=a+i,v=b-24+Math.abs(i);
  poly([[a,b],[u-4,v+4],[u,v],[u+4,v+5]],i%3?'#4d9c4a':'#89c749','#235643');
  lin(a,b,u,v+5,'#afe959')
 }
}
function lamp(x,y){
 box(x,y,23,7,7,2,'#424b5e','#637989',dark);
 L(x+3,y+3,25,x+3,y+3,45,I,2);L(x+3,y+3,45,x+1,y+12,45,I,2);
 box(x-4,y+9,39,10,7,6,'#ffbb53','#e45140','#bb392a');
 faceX(x-3,y+16,38,8,2,'#fff294')
}
function edit(bench){
 desk(5,49,66,32,23);
 box(10,53,23,10,12,17,'#505264','#464458',I);
 for(let z of [27,35]){
  oval(...P(15,65,z),4,4,I);oval(...P(15,65,z),2,2,'#f4a446')
 }
 monitor(25,51,23);
 faceX(27,66,28,14,9,dark);
 for(let j=0;j<5;j++)faceX(28+j*2,66,29,2,2+j,'#65d4a3');
 xy(23,69,23,24,9,'#ffffe7',I);
 for(let j=0;j<10;j++)faceX(24+j*2,73,23,1,3,I);
 if(bench>0){
  box(48,51,23,19,16,8,ivory,'#7f85a0','#606381');
  for(let x of [52,61]){
   oval(...P(x,59,31),5,3,I);oval(...P(x,59,31),2,1,ivory)
  }
  box(49,69,23,19,10,2,ivory,'#978373',shade);
  for(let i=0;i<8;i++)L(51+i*2,71,25,51+i*2,76,25,i%2?I:'#d05f37');
 }else xy(53,61,23,13,17,ivory,I);
 if(bench>1){
  box(45,49,31,11,11,16,'#516577','#44475a',dark);
  oval(...P(50,60,40),4,4,I);oval(...P(50,60,40),2,2,'#f4a446');
  lamp(62,52);
 }
}
function lab(s){
 desk(52,5,102,30);
 if(s.lab>=1)monitor(58,7,23);
 if(s.lab>=2)scope(79,7,23);
 else if(s.lab<1)lamp(64,9);
 box(63,25,23,18,7,2,ivory,'#8d857d',shade);
 for(let i=0;i<7;i++)rect(...P(65+i*2,29,25),1,2,I);
 box(87,23,23,28,10,2,'#28846a','#195d5a','#214d4e');
 for(let i=0;i<6;i++)L(90+i*4,24,25,90+i*4,32,25,'#f2c354');
 box(96,25,25,10,6,1,I,I,I);
 if(s.kit>0){
  // Cartridge burner and its metal guide rails.
  box(104,7,23,27,14,7,ivory,'#92828a','#586182');
  for(let i of [106,126])box(i,9,30,3,8,15,'#cbd3dd','#85879b','#526586');
  box(104,7,43,27,12,6,'#ffd562','#f48b38','#cf5927');
  box(111,10,38,11,8,5,ivory,'#6785a0',dark);
  faceX(112,18,32,9,6,'#334460',I);
 }
 if(s.kit>1){
  box(132,8,23,18,17,24,'#efead0','#d4c6ae','#958997');
  faceX(134,25,32,13,13,dark,I);
  for(let i=0;i<3;i++)faceX(136,25,34+i*3,7-i,1,'#aaffb9');
  for(let i of [135,139,143])faceX(i,25,26,2,2,I)
 }else lamp(141,8);
 for(let j=0;j<3;j++){
  box(119+j*8,24,23,6,7,3,[ivory,'#ef9053','#4e8099'][j],shade,I);
  faceX(120+j*8,31,24,4,1,'#ffd25a')
 }
}
function shipping(line){
 desk(130,54,38,42,21);
 monitor(143,57,21);
 box(132,75,21,18,9,2,'#fff3d5','#938976',shade);
 for(let i=0;i<6;i++)rect(...P(135+i*2,79,23),1,2,dark);
 if(line>0){
  box(153,76,21,12,15,11,'#66869d','#496c7e','#365068');
  xy(154,78,32,10,9,white);
  for(let j=0;j<3;j++)L(156,80+j*2,32,161,80+j*2,32,'#b69680')
 }
 if(line>1){
  box(154,99,0,17,15,17,'#eeb765','#ce8c41','#af5936');
  xy(160,99,17,3,15,'#fff8c5');faceX(160,114,8,3,9,'#fff8c5');
  faceY(171,103,4,8,8,white)
 }
}
const labels=['#ed674d','#ffdd6d','#4eadd8','#6dbf85','#fca04e','#bc86c9'];
function shelf(s){
 box(2,112,0,16,50,43,'#efc188','#bd6e44','#99533d');
 for(let i=0;i<3;i++){
  let z=i*13+3;
  faceY(18,114,z,45,11,'#522f37',I);
  let n=i===0?7:Math.min(9,(i===1?s.releases:s.ports)||0);
  for(let j=0;j<n;j++){
   let y=115+j*5;
   faceY(18,y,z,4,9,labels[(j+i)%6]);
   faceY(18,y,z+6,3,2,ivory);faceY(18,y,z+1,2,1,dark)
  }
 }
 if(s.ports>0){
  box(6,121,43,8,8,3,ivory,shade,dark);
  box(9,123,46,3,3,6,'#ef972f','#fcdf46','#ef972f');
  box(6,121,51,8,8,6,'#fff0ac','#ffd842','#e88937')
 }
}
// Small, illuminated lightning graphic painted on the rear wall.
function sign(){
 box(1,107,47,3,61,21,'#fff6d3','#872934','#ec5545');
 faceY(4,109,49,57,17,'#762e3f',I);
 const letters=[
  ['1111','1000','1000','1111','0001','0001','1111'],
  ['1111','0110','0110','0110','0110','0110','0110'],
  ['1001','1001','1001','1001','1001','1001','0110'],
  ['1110','1001','1001','1001','1001','1001','1110'],
  ['111','010','010','010','010','010','111'],
  ['0110','1001','1001','1001','1001','1001','0110']
 ];
 let y=164;
 for(let rows of letters){
  rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(row[i]==='1')rect(...P(4,y-i*2,64-j*2),2,2,j<4?'#fff6c9':'#ffcf72')
  });
  y-=rows[0].length*2+2
 }
}
function poster(){
 faceX(139,1,26,29,44,ivory,I);faceX(141,1,28,25,40,'#203758');
 for(let j=0;j<4;j++)faceX(144,1,31+j*3,19,2,['#e96746','#f58f37','#fad751','#f7efb5'][j]);
 const points=[[154,64],[162,64],[156,55],[163,55],[148,43],[152,52],[145,52]];
 poly(points.map(([x,z])=>P(x,1,z)),'#ffdc50','#ffeabe')
}
function base(s){
 seed=721;
 street();room();sign();poster();plant(13,13);
 edit(s.bench);lab(s);shelf(s);plant(30,150);
 shipping(s.line);
 tree(338,234,26,'#b9b8a0');
 coupe();
}
function chair(x,y){
 lin(x,y+16,x,y+28,INK,2);
 lin(x-9,y+26,x+9,y+26,INK,2);
 rect(x-9,y+28,3,2,INK);rect(x+7,y+28,3,2,INK);
 rect(x-10,y+9,20,13,I);rect(x-8,y+10,16,10,'#455673');
 rect(x-7,y+10,14,2,'#91a5af');rect(x-6,y+19,12,1,'#2f445e')
}
function live(s,t){
 const frame=Math.floor(t*(s.working?7:2))%4;
 for(let j=0;j<6;j++){
  faceX(28+j*2,66,29,2,7,dark);
  faceX(28+j*2,66,29,1,s.working?4+Math.round(3*Math.sin(j*.8+t*8)):2,'#7bfdb7')
 }
 if(s.kit>0)rect(...P(109,19,48),2,2,s.working && frame%2?'#6dfa77':I);
 if(s.kit>1)rect(...P(139,25,28),2,2,s.working?'#5efe8b':'#b62c31');
 if(s.staff>=1){
  oval(243,181,11,4,'#ad8772');person(242,151,'#69933f','#487144','#f9b432','#d77e35',frame,true);chair(241,151)
 }
 if(s.staff>=2){
  oval(146,177,12,4,'#ba9781');person(145,147,'#ec6546','#bf3431','#98573e','#653537',(frame+1)%4,true);chair(143,147)
 }
 if(s.staff>=3){
  oval(252,215,12,4,'#216b68');person(251,185,'#9d74ce','#75449e','#633948','#412e42',(frame+2)%4,true);chair(249,185)
 }
 g.save();g.translate(-19,8);
 oval(184,231,18,5,'#2a6469');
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
 }
 g.restore()
}
window.drawStudio=function(canvas,s={},t=0){
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const key=[s.bench,s.lab,s.line,s.kit,Math.min(s.releases||0,9),Math.min(s.ports||0,9)].join('/');
 if(!cache||key!==cached){
  if(!cache){cache=document.createElement('canvas');cache.width=W;cache.height=H}
  g=cache.getContext('2d');base(s);cached=key
 }
 g=canvas.getContext('2d');
 g.drawImage(cache,0,0);live(s,t)
};
})();
