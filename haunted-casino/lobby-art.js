// The side passages use the same geometry in both renderers. Only the Lobby
// needs these tiles. They fit in the three unused rows below its five seats.
export const lobbyTiles=['exit','service','bar','mirror','oak','lift','stripes','hatch','grate','bottles','orchard','deposit','return'];
export function paintLobby(p,key){
  p.save();p.beginPath();p.rect(0,0,256,256);p.clip();
  const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()};
  function path(c,d,w=0){
    const a=new Path2D(d);
    if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke(a)}
    else{p.fillStyle=c;p.fill(a)}
  }
  function gradient(x,y,w,h,...colors){
    const g=p.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
  }
  function type(word,x,y,w,h,c,face='Arial, sans-serif'){
    p.save();p.textAlign='center';p.textBaseline='middle';p.font='bold 80px '+face;
    p.fillStyle=c;p.translate(x,y);p.scale(w/p.measureText(word).width,h/56);
    p.fillText(word,0,3);p.restore()
  }
  let seed=321;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const dark='#120d13',cream='#fff0c5',brass='#d8974a',teal='#7cdad4';
  const gold=gradient(0,0,0,256,'#8e451c','#ffe4a1','#b67231','#773719','#f6af52');
  function bolt(x,y){
    dot(x,y+2,6,dark);dot(x,y,5,'#a79068');dot(x-1,y-1,3,'#d9c8a1');rect(x-3,y,6,2,'#664b3a')
  }
  rect(0,0,256,256,dark);
  if(key==='exit'||key==='service'||key==='return'){
    const exit=key!=='service',rim=exit?'#ff3b36':'#4fc9c8';
    rect(3,5,250,246,rim);rect(6,16,244,224,exit?'#4b0710':'#0c282e');
    rect(9,25,238,206,gradient(0,25,0,206,...(exit?['#32040f','#7b0b1d','#32040f']:['#0c1e2b','#194649','#0c1e2b'])));
    p.shadowColor=exit?'#ff0026':'#4bfcd3';p.shadowBlur=6;
    for(let i=0;i<2;i++){
      if(key==='return'){
        type('EXIT',160,125,150,142,cream);
        path(cream,'M75 108H42V63L18 128L42 193V148H75Z')
      }else if(exit){
        type('EXIT',96,125,150,142,cream);
        path(cream,'M181 108H214V63L238 128L214 193V148H181Z')
      }else{
        type('SERVICE',152,125,168,123,cream);
        path('#b9fff0','M62 108H39V63L15 128L39 193V148H62Z')
      }
    }
  }else if(key==='orchard'||key==='deposit'){
    const left=key==='orchard';
    rect(0,0,256,256,left?teal:gold);rect(4,12,248,232,dark);
    type(left?'#002':'#004',left?156:100,128,147,138,cream);
    if(!left){p.translate(256,0);p.scale(-1,1)}
    path(left?teal:gold,'M65 105H42V61L13 128L42 195V151H65Z');
  }else if(key==='mirror'){
    // Reverse lettering and the reflection of the burning ring sit behind
    // the cracks. Keep the gloved fingers legible on the dimmer renderer.
    rect(0,0,256,256,gradient(20,15,218,248,'#91c8d8','#204659','#152133','#386679','#0d1724'));
    for(const [x,y] of [[-40,148],[104,135],[244,136]]){
      p.save();p.translate(x,y);
      path('#0a1625','M-74 132 V7 Q-74 -64 0 -92 Q74 -64 74 7 V132 H54 V7 Q57 -59 0 -74 Q-57 -59 -54 7 V132Z');
      path('#7293a3','M-57 127 V7 Q-57 -61 0 -77 Q57 -61 57 7 V126',2);
      for(let i=-1;i<=1;i++){
        rect(i*12-2,-24,4,49,'#253644');dot(i*12,-25,2,'#ffd994')
      }
      p.restore()
    }
    p.save();p.translate(256,0);p.scale(-1,1);
    rect(145,60,73,30,'#6b1c2a');type('EXIT',181,76,59,19,'#ff8a74');p.restore();
    path('#95bfcf55','M35 0H70L0 144V67Z M76 0H83L0 170V156Z M196 0H253L131 256H67Z M255 7V35L150 256H136Z');
    // A black evening glove reaching around the far edge of the wheel.
    const glove='M256 231L198 188L178 177L171 194L151 205Q139 205 145 194L160 178L159 153L140 147L119 151L94 161Q85 160 90 151L115 133L145 129L116 122L78 136Q67 136 75 126L108 105L136 102L113 98L73 110Q59 110 69 99L108 80Q120 77 163 84L206 106L225 142L256 157Z';
    path('#94c8d4',glove,3);path('#100f20',glove);
    path('#524655','M135 102L167 105L186 117 M145 129L157 127L178 139 M165 87L193 105L212 121',2);
    path('#d4b393','M210 197L242 149L256 156V168L222 206Z');
    p.save();p.shadowColor='#ff3406';p.shadowBlur=24;
    for(let i=0;i<2;i++)path('#ff7a27','M125 124Q127 112 123 101L139 102L141 124Z');
    path('#efffff','M127 124Q130 112 125 101L136 102L140 124Z');
    dot(131,112,6,'#ffec7e');dot(131,112,4,'#fff');p.restore();
    path('#ffda6a','M121 110L110 106L122 115 M136 97L146 77L140 100 M141 126L151 136L148 127 M124 98L117 89L118 98');
    const crack='M46 0L51 25L36 55L53 72L45 99L63 149L24 198L40 226L27 256M63 149L56 193L92 218L90 242L100 256M63 149L35 129L3 131M36 55L21 55L0 40M205 0L199 24L176 45L202 58L225 42L256 41M176 45L157 19L159 0M202 58L203 86L219 100L212 116M202 58L247 87L256 117';
    path('#102636',crack,3);p.translate(1,0);path('#ccf3ff',crack,1.4);
    for(let i=0;i<4;i++){
      p.save();p.translate(i%2?256:0,i>1?256:0);p.scale(i%2?-1:1,i>1?-1:1);
      path(gold,'M1 58V0H54L47 9H13V53Z M17 12H45L18 39Z');p.restore()
    }
  }else if(key==='oak'){
    for(let i=0;i<8;i++){
      const x=i*32;
      rect(x,0,32,256,gradient(x,0,32,0,'#2e1121','#693427','#472026','#290f1a'));
      for(let j=0;j<13;j++)rect(x+rnd()*31,rnd()*161,1,102,'#12070d66')
    }
    path(gold,'M9 9H247V247H9ZM14 14V242H242V14Z');
    path('#a96e3d','M128 33L199 128L128 223L57 128Z M128 42L64 128L128 214L192 128Z');
    path(gold,'M128 47L119 134L128 201L137 134Z M115 132L77 118L84 131L116 144Z M141 132L179 118L172 131L140 144Z M115 151L92 140L103 157L118 166Z M141 151L164 140L153 157L138 166Z');
    dot(128,121,19,dark);dot(128,121,15,brass);dot(128,121,11,'#8b1f31');
    for(const x of [26,230])for(const y of [26,230])bolt(x,y)
  }else if(key==='bottles'){
    rect(4,0,248,256,gradient(0,0,256,0,'#36111b','#652227','#36111b'));
    for(let j=0;j<3;j++){
      const y=78+j*84;
      rect(0,y,256,8,brass);rect(0,y+4,256,5,'#502427');
      for(let x=14;x<240;x+=40){
        const c=['#2e7b63','#ae442a','#273a59','#6c4353'][rnd()*4|0];
        const b=y-33-rnd()*12;
        rect(x,b,26,y-b,c);rect(x+7,b-21,12,22,c);rect(x+6,b-23,14,6,brass);
        rect(x+1,b+9,24,16,'#d4b18c');rect(x+2,b+17,22,3,'#701624');
        rect(x+3,b+1,4,y-b-5,'#fff9d359');rect(x+8,b-16,3,16,'#fff9d35e')
      }
    }
  }else if(key==='bar'||key==='hatch'){
    const bar=key==='bar';
    rect(0,0,256,256,bar?gold:teal);rect(4,13,248,230,dark);
    if(bar){
      for(const d of [1,-1]){
        p.save();p.translate(128,128);p.scale(d,1);
        for(let i=-1;i<=1;i++)rect(60,i*39-4,55-Math.abs(i)*12,11,gold);
        p.restore()
      }
      type('BAR',128,128,100,133,cream,'Georgia,serif')
    }else{
      type('HATCH',128,128,190,141,'#bfffea');
      for(const x of [17,239])dot(x,128,7,teal)
    }
  }else if(key==='stripes'){
    rect(0,0,256,256,'#15171e');
    for(let x=0;x<288;x+=32)path('#f3a534','M'+x+' 0h15l-17 256h-15Z');
    for(let i=0;i<450;i++)rect(rnd()*254,rnd()*248,1,rnd()*19,'#140e16aa')
  }else if(key==='grate'){
    rect(0,0,256,256,'#172129');
    for(let i=0;i<16;i++){
      rect(0,i*16,256,8,'#334853');rect(0,i*16+2,256,2,'#628083');
      rect(0,i*16+9,256,5,dark)
    }
    for(const x of [0,62,125,188,250]){
      rect(x,0,7,256,'#263338');rect(x+2,0,2,256,'#56706d');
      for(const y of [12,244])bolt(x+3,y)
    }
  }else if(key==='lift'){
    rect(0,0,256,256,gradient(0,0,256,0,'#162126','#354e50','#28424a','#19303c'));
    for(let i=0;i<180;i++)rect(rnd()*254,rnd()*122,rnd()*2,rnd()*162,'#08081355');
    for(const x of [4,245]){
      rect(x,0,6,256,'#77948a');for(const y of [13,67,126,188,240])bolt(x+3,y)
    }
    for(const y of [15,145]){
      rect(38,y,180,99,dark);
      for(let i=0;i<7;i++){
        rect(45,y+6+i*13,166,6,'#617372');rect(45,y+7+i*13,166,2,'#89937c')
      }
    }
  }
  p.restore()
}

// y is measured from the carpet. For each face, side gives the outward
// normal (signed axis number) so software can skip faces hidden by the solid.
export function lobbyArt(room,emit,glow){
  const iron=0x271e26,copper=0xb87242,gold=0xdba35d,ink=0x140f1b,oak=0x491926,
    moss=0x334c52,mint=0x8bffdc,ruby=0xff3540,white=0xffffff;
  const shade=(n,k)=>((n>>16)*k<<16)|((n>>8&255)*k<<8)|(n&255)*k|0;
  function face(x,y,z,w,h,c,tex,side=-3){
    const l=x-w/2,r=x+w/2,t=y+h;
    emit(c,tex,[l,t,z],[r,t,z],[r,y,z],[l,y,z],side)
  }
  function top(x,y,z,w,d,c,tex,side=2){
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2;
    emit(c,tex,[l,y,b],[r,y,b],[r,y,a],[l,y,a],side)
  }
  function box(x,y,z,w,h,d,c){
    const a=z-d/2,b=z+d/2,t=y+h;
    face(x,y,a,w,h,c);face(x,y,b,w,h,shade(c,.75),null,3);
    for(const k of [-1,1]){
      const i=x+k*w/2;
      emit(shade(c,.69),null,[i,t,a],[i,t,b],[i,y,b],[i,y,a],k)
    }
    top(x,t,z,w,d,c);
    if(y>0)top(x,y,z,w,d,shade(c,.42),null,-2)
  }
  const [mirror,hatch]=room.spots;
  for(const spot of room.spots){
    const bar=spot===mirror,{x,y,z,w,h}=spot.sign;
    for(const k of [-1,1])box(x+k*.81,y+h/2,z,.027,2.06,.027,copper);
    box(x,y-h/2-.03,z,w+.064,h+.06,.135,bar?0x6b2528:moss);
    face(x,y-h/2,z-.07,w,h,white,bar?'exit':'service');
    glow(x,y,z-.084,1.4,bar?0xff1332:0x2bb8cc);
    // Above the sign the cables connect to the arch's underside.
    for(const k of [-1,1])box(x+k*.81,y+h/2,z,.097,.087,.102,gold)
  }
  // Mahogany bar. The angled route from Night Deposit remains open to
  // anyone crossing the carpet. The outer alley passes behind the counter.
  const x=mirror.x;
  box(x,0,4.81,2.69,1,.91,oak);
  for(let i=-1;i<=1;i++)face(x+i*.885,.05,4.348,.861,.873,white,'oak');
  box(x,0,5.06,2.64,2.74,.43,oak);
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)face(x+i*.874,.04+j*.882,5.28,.856,.86,white,'oak',3);
  box(5.22,0,3.6,.54,1,1.55,oak);
  for(const d of [-1,1]){
    const i=5.22+d*.273;
    for(const z of [2.852,3.603])emit(white,'oak',[i,.93,z],[i,.93,z+.732],[i,.04,z+.732],[i,.04,z],d)
  }
  box(x,.943,4.80,2.78,.102,1,gold);
  box(x,.963,4.80,2.79,.071,1.012,0x371626);
  box(5.22,.943,3.57,.58,.102,1.46,gold);
  box(5.22,.965,3.57,.586,.069,1.466,oak);
  box(x,1.06,4.829,1.74,1.535,.16,gold);
  face(x,1.094,4.74,1.66,1.465,white,'mirror');
  for(const d of [-1,1]){
    face(x+d*1.082,1.08,4.829,.431,1.472,white,'bottles');
    for(const y of [1.055,1.536,2.025])box(x+d*1.082,y,4.80,.43,.038,.164,copper);
    box(x+d*1.318,1.045,4.965,.114,1.64,.524,copper);
    box(x+d*.877,1.045,4.795,.076,1.644,.147,oak);
    box(x+d*.877,1.084,4.713,.023,1.535,.022,gold);
    box(x+d*.73,1.046,4.508,.108,.3,.108,d===1?0x8b2734:0x2d675a);
    box(x+d*.73,1.345,4.508,.054,.139,.054,copper);
    face(x+d*.73,1.126,4.449,.108,.112,0xecd9a9);
    // Red channel lighting running up the brass outer columns.
    face(x+d*1.318,1.093,4.698,.054,1.437,ruby);
    glow(x+d*1.318,2.27,4.665,.88,0xd01430)
  }
  box(x,2.598,4.962,2.738,.146,.619,copper);
  box(x,2.663,4.986,2.782,.071,.67,oak);
  box(x,2.736,4.982,2.44,.099,.557,gold);
  box(x,2.827,4.989,2.154,.092,.538,oak);
  box(x,2.732,4.834,1.653,.381,.415,copper);
  face(x,2.736,4.622,1.65,.37,white,'bar');
  box(x,1.46,5.293,1.283,.493,.035,oak);
  face(x,1.49,5.313,-1.196,.432,white,'deposit',3);
  glow(x,2.936,4.57,.78,0xe0442b);
  glow(x,1.91,4.651,.82,0x2b657a);
  // Following the second EXIT around the back of the bar returns the
  // player to the same prize wheel. The outside route has no dead end.
  box(6.109,2.284,6.181,1.51,.551,.112,oak);
  for(const i of [5.58,6.61])box(i,2.835,6.181,.031,1.875,.031,copper);
  face(6.109,2.318,6.12,1.45,.485,white,'return');
  glow(6.109,2.562,6.083,1.125,0xff1332);

  // Service tunnel with a raised shutter. There is no invisible wall
  // under the lintel. The route runs straight through to the rear aisle.
  const a=hatch.x;
  for(const d of [-1,1]){
    const i=a+d*1.18;
    box(i,0,4.7,.597,2.93,.721,moss);
    for(let j=0;j<2;j++){
      face(i,j*1.4+.04,4.331,.566,1.361,white,'lift');
      face(i,j*1.4+.04,5.066,.566,1.361,white,'lift',3)
    }
    box(i,.07,4.701,.62,.172,.776,iron);
    box(i,2.757,4.701,.62,.162,.776,iron);
    box(i-d*.286,.05,4.31,.039,2.437,.048,mint);
    box(i+d*.26,.07,4.309,.072,2.715,.065,copper);
    box(i,.88,4.27,.4,.445,.141,iron);
    for(let k=0;k<3;k++)for(let j=0;j<2;j++)box(i+(j-.5)*.159,.953+k*.119,4.187,.128,.08,.032,k===2?mint:0x7e5534)
  }
  box(a,2.016,4.733,1.759,.765,.636,iron);
  face(a,2.032,4.408,1.737,.697,white,'grate');
  face(a,2.032,5.061,1.737,.697,white,'grate',3);
  box(a,2.012,4.709,1.797,.125,.731,ink);
  face(a,2.026,4.336,1.739,.099,white,'stripes');
  face(a,2.026,5.081,1.739,.099,white,'stripes',3);
  box(a,2.599,4.701,2.973,.456,.781,moss);
  box(a,2.541,4.675,2.944,.054,.818,mint);
  face(a,2.614,4.303,2.911,.278,white,'stripes');
  box(a,2.425,4.51,1.575,.586,.535,iron);
  face(a,2.469,4.236,1.488,.496,white,'hatch');
  face(a,2.604,5.101,-1.341,.427,white,'orchard',3);
  for(const d of [-1,1]){
    box(a+d*1.263,2.91,4.677,.18,.186,.18,0xff7b32);
    glow(a+d*1.263,3.01,4.565,.667,0xee3718);
    glow(a+d*.839,1.79,4.248,.976,0x20acbd)
  }
  top(a,.022,4.743,1.737,1.572,white,'grate');
  for(const z of [3.936,5.543])top(a,.024,z,1.737,.103,white,'stripes');
  // Loose crumbs run from the rear of Grave Shift through the threshold,
  // then around the corner to the back of Bone Orchard.
  for(let i=0;i<44;i++){
    const t=i/43,b=t<.57,l=b?t/.57:(t-.57)/.43;
    const x=(b?-2.27-1.85*l:-4.12+2.63*l*l)+.131*Math.sin(138*t);
    const z=(b?2.91+2.867*l:5.777-.467*l)+.08*Math.sin(97*t);
    const size=.038+.048*Math.abs(Math.sin(58*t));
    top(x,.033,z,size,size*.86,i%3?0xffc967:0xffedac);
    top(x-.067,.033,z+.04,size*.64,size*.342,0xe49c50)
  }
}
