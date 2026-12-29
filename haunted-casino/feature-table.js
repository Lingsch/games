// A single shot on the bonus table. Only the supplied frame determines results.
const TAU=Math.PI*2, ink='#080d0c', cream='#eedbb4', gold='#dcaf64', mint='#abe4bc';
const cards=['La luna','La llave','El corazón','La corona','La calavera','El sol','La campana','La rosa'];
const pockets=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const lane=i=>290+(i-3)*110;
const cues={
  craps:['POINT','ROLL','Point made','Off point'],
  roulette:['POCKET','BALL','Direct hit','No match'],
  wheel:['WEDGE','STOP','Top prize','Blank'],
  spinner:['MARK','STOP','On mark','Miss'],
  ladder:['RUNG','CLIMB','Banked','Slipped'],
  pachinko:['GATE','BALL','Gate hit','Miss'],
  pusher:['CHUTE','DROP','Stack fell','Stacking'],
  pinball:['RAMP','BALL','Ramp hit','Miss'],
  claw:['PRIZE','GRAB','Caught','Slipped'],
  football:['GAP','RUN','Touchdown','Tackled'],
  loteria:['CALL','DRAW','¡Lotería!','No match']
};
const pocket=n=>n?(pockets.indexOf(n)%2?'Red ':'Black ')+n:'Zero';

export function tableFeature(canvas,type,frame,t) {
  const g=canvas.getContext('2d');
  const {value:v,target:goal,a,b}=frame, mid=290;
  const u=clamp(t/.92), settled=t>=1, paid=settled&&frame.cash>0;
  g.save();
  g.setTransform(canvas.width/820,0,0,canvas.height/330,0,0);
  g.lineJoin='round';g.lineCap='round';
  function fade(y,h,...colors) {
    const paint=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>paint.addColorStop(i/(colors.length-1),c));
    return paint;
  }
  const brass=(y,h)=>fade(y,h,'#edd29a','#a98951','#523922','#ccae70','#635036');
  function paint(color,border,width) {
    if(color){g.fillStyle=color;g.fill()}
    if(border){g.strokeStyle=border;g.lineWidth=width;g.stroke()}
  }
  function box(x,y,w,h,r,c,b,n=2) {
    g.beginPath();g.roundRect(x,y,w,h,r);paint(c,b,n);
  }
  function oval(x,y,w,h,c,b,n=2) {
    g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);paint(c,b,n);
  }
  function shape(p,c,b,n=2) {
    g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();paint(c,b,n);
  }
  function text(str,x,y,size,c,w,face='Arial,sans-serif') {
    g.font='900 '+size+'px '+face;
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=ink;g.fillText(str,x,y+4,w);
    g.fillStyle=c;g.fillText(str,x,y,w);
  }
  function skull(x,y,s,c,b) {
    g.save();g.translate(x,y);g.scale(s,s);
    oval(0,-4,24,21,c);box(-14,5,28,20,4,c);
    for(const k of [-1,1]){
      oval(10*k,-3,7,7,b);box(4*k-1,15,3,11,0,b);
    }
    shape([0,2,-4,10,4,10],b);g.restore();
  }
  // Opposite faces total seven. Rotate each basis so its numbered face
  // points at the camera when the die comes to rest.
  const rotations=[[0,0],[0,-1],[1,0],[-1,0],[0,1],[0,2]];
  function die(x,y,size,value,turn,tilt) {
    const [rx,ry]=rotations[value-1], a=rx*TAU/4+turn*TAU*2+.17,
      b=ry*TAU/4+turn*TAU*3-.21;
    const c=Math.cos(a), d=Math.sin(a), e=Math.cos(b), f=Math.sin(b);
    const axes=[[e,0,-f],[d*f,c,d*e],[c*f,-d,c*e]];
    g.save();g.translate(x,y);g.rotate(tilt+turn*TAU);
    for(const [axis,pair] of [[0,[2,5]],[1,[3,4]],[2,[1,6]]]){
      const normal=axes[axis], u=axes[(axis+1)%3], v=axes[(axis+2)%3];
      const side=Math.sign(normal[2]), n=pair[side===1?0:1];
      if(Math.abs(normal[2])<.001)continue;
      g.save();
      g.transform(u[0],u[1],v[0],v[1],normal[0]*side*size,normal[1]*side*size);
      g.scale(size/100,size/100);
      box(-100,-100,200,200,17,'#703424','#3d291a',6);
      box(-97,-97,194,194,18,fade(-96,190,'#eee0bb','#dbc293','#ab754c'),'#fff9ca',4);
      if(Math.abs(normal[2])<.65)box(-98,-98,196,196,18,'#59222876');
      const pip=(i,j)=>{
        const radius=n===1?29:18;
        oval(i*56,j*56,radius,radius,n===1?'#923b32':ink,'#fff6dc',3);
        oval(i*56-5,j*56-6,5,4,'#ffffff47');
      };
      if(n%2)pip(0,0);
      if(n>=2){pip(-1,-1);pip(1,1)}
      if(n>=4){pip(-1,1);pip(1,-1)}
      if(n===6){pip(1,0);pip(-1,0)}
      g.restore();
    }
    g.restore();
  }
  // Low-resolution uniform silhouettes, helmet stripes and face cages.
  function player(x,y,home,phase,angle=0) {
    const color=home?'#266254':'#8f3b32', trim=home?'#e1be7b':'#e2cdaf';
    oval(x,y+29,40,13,'#0314217a');
    g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(3,3);
    const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    for(const k of [-1,1]){
      const step=k*phase;
      block(4*k-3,4+step,6,8,ink);
      block(4*k-2,4+step,4,6,cream);
      block(9*k-3,-4-step,6,10,ink);
      block(9*k-2,-3-step,4,7,color);
      block(9*k-2,1-step,4,2,trim);
      block(9*k-2,4-step,4,3,cream);
    }
    block(-8,-6,16,14,ink);block(-7,-5,14,11,color);
    block(-6,5,12,2,trim);
    block(-8,-10,16,10,ink);block(-6,-13,12,5,ink);
    block(-7,-9,14,9,color);block(-5,-12,10,4,color);
    block(-2,-12,4,8,trim);block(-5,-10,3,2,'#ffffff92');
    if(home){
      block(-5,-4,10,8,ink);block(-4,-3,8,6,cream);
      block(-3,-1,2,2,ink);block(1,-1,2,2,ink);block(-1,2,2,2,ink);
    }else{
      block(-6,-5,12,9,ink);block(-5,-4,10,6,'#ffe2ae');
      block(-4,-3,3,2,ink);block(1,-3,3,2,ink);
      block(-7,1,14,2,'#a8b2a8');
    }
    g.restore();
  }
  function ball(x,y,angle) {
    g.save();g.translate(x,y);g.rotate(angle);
    g.beginPath();g.moveTo(-33,0);g.quadraticCurveTo(0,-39,33,0);
    g.quadraticCurveTo(0,39,-33,0);paint('#9b351a',ink,5);
    box(-16,-2,32,4,0,cream);
    for(let i=-1;i<=1;i++)box(i*9-2,-6,4,12,0,cream);
    g.restore();
  }
  function plush(i,x,y,tilt) {
    const c=['#b6927f','#e1cca1','#95b6ae','#b76150','#776675'][i];
    g.save();g.translate(x,y);g.rotate(tilt);
    if(i===0)for(const k of [-1,1]){
      shape([k*46,-19,k*87,-52,k*101,14,k*78,7,k*71,32,k*43,15],'#584138',ink,7);
    }
    oval(0,25,53,50,c,ink,6);
    oval(0,31,28,29,'#fff0e7ad');
    for(const k of [-1,1]){
      oval(k*42,58,23,19,c,ink,6);
      oval(k*53,20,21,24,c,ink,6);
      if(i===0 || i===4 || i===3)
        shape([k*64,-26,k*62,-90,k*16,-53],i===3?gold:c,ink,7);
      if(i===4)shape([k*55,-42,k*54,-73,k*29,-47],'#c7886e');
    }
    oval(0,-19,71,57,c,ink,7);
    if(i===1)skull(0,-13,2.2,c,ink);
    else {
      for(const k of [-1,1]){
        oval(k*28,-22,15,19,ink);
        oval(k*28-4,-29,5,6,'white');
        oval(k*46,0,10,5,'#b5766b');
      }
      if(i===2)oval(0,4,10,14,ink);
      else {
        shape([-15,1,0,6,15,1,0,17],ink);
        if(i===0||i===3)for(const k of [-1,1])shape([k*6,2,k*15,1,k*9,13],cream);
      }
    }
    g.restore();
  }
  function lamp(x,y,r,c){
    oval(x,y,r,r,c,ink,2);
    oval(x-r*.3,y-r*.3,r*.36,r*.36,'#fffbd9bb');
  }
  function star(x,y,r,color){
    const p=[];
    for(let j=0;j<8;j++){
      const k=j%2?r*.29:r;
      p.push(x+k*Math.cos(j*TAU/8),y+k*Math.sin(j*TAU/8));
    }
    shape(p,color);
  }
  function route(points,c,w){
    g.beginPath();
    points.forEach(([x,y])=>g.lineTo(x,y));
    g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  function label(s,x,y,size,w,c=cream){
    text(s,x,y+2,size,c,w,'Georgia,serif');
  }
  // The machine has its own cash meters. Show what the player was
  // aiming for here, then the actual stop and why it did or didn't pay.
  function scoreboard(){
    const [aim,play,hit,miss]=cues[type];
    const result=n=>type==='loteria'?cards[n-1]:type==='roulette'?pocket(n):n;
    const target=result(goal);
    const actual=type==='craps'?a+' + '+b:result(v);
    let outcome=paid?hit:miss;
    if(type==='craps'&&(v===7||paid&&a===b))outcome=v===7?'Seven out':'Hard way';
    if(type==='roulette'&&paid&&v!==goal)outcome='Color hit';
    if(type==='spinner'&&paid&&v!==goal)outcome='Adjacent';
    if(type==='wheel'&&paid&&v!==goal)outcome='Prize';
    if(type==='pusher'&&!paid)outcome=frame.label;

    const x=697,w=200;
    box(581,8,232,314,12,brass(8,314),ink,4);
    box(587,14,220,302,8,fade(14,302,'#232b27','#101817','#26302a'),ink,3);
    for(const a of [600,794])for(const b of [28,302])lamp(a,b,6,paid?mint:'#997f53');
    text(aim,x,49,35,gold,w-20);
    label(target,x,99,58,192,cream);
    for(const d of [-1,1])route([[x+d*94,136],[x+d*17,136]],'#a38d62',2);
    shape([x-10,136,x,128,x+10,136,x,144],gold,ink);
    text(play,x,169,35,gold,w);
    if(settled) {
      label(actual,x,219,58,192,paid?mint:cream);
      box(592,255,210,54,7,paid?'#13342b':'#171915',paid?mint:'#867452',2);
      label(outcome,x,282,36,193,paid?mint:cream);
    }else{
      for(let j=0;j<3;j++){
        const z=Math.sin(TAU*(t*2-j*.19));
        lamp(x+(j-1)*48,228-10*z,11,z>0?gold:'#8a7652');
      }
    }
    if(t===0||settled) {
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',aim+' '+target+' · '+play+' '+
        (settled?actual+(type==='craps'?' = '+v:'')+' · '+outcome:'in progress'));
    }
  }
  function felt(){
    const warm=['claw','spinner','wheel','loteria','ladder'].includes(type);
    g.fillStyle=ink;g.fillRect(0,0,820,330);
    box(6,8,568,314,12,brass(8,314),ink,4);
    box(13,15,554,300,8,warm?fade(15,300,'#231915','#503029','#251a16'):fade(15,300,'#111e1b','#24483b','#112320'),paid?mint:ink,paid?5:3);
    g.save();
    g.beginPath();g.roundRect(16,18,548,294,6);g.clip();
    g.beginPath();
    for(let i=-300;i<890;i+=47){
      for(const d of [-1,1]){g.moveTo(i,0);g.lineTo(i+330*d,330)}
    }
    g.lineWidth=1.5;g.strokeStyle='#e8c89826';g.stroke();
  }
  function dice(){
    for(const k of [-1,1]){
      const x=mid+k*(117+58*(1-u)**2), y=132-62*Math.abs(Math.sin(u*TAU*1.5))*(1-u);
      oval(x+9,208,94,24,'#14061788');
      die(x,y,77,k===-1?a:b,k*(1-u)**1.7,k*.11);
    }
    box(119,240,342,65,21,'#17211d',brass(240,65),4);
    label(settled?'TOTAL '+(a+b):'ROLLING',mid,275,52,314,paid?mint:cream);
  }
  function wheels(){
    const roulette=type==='roulette', spinner=type==='spinner';
    const n=roulette?37:8, wedge=TAU/n, index=roulette?pockets.indexOf(v):v-1;
    const k=1-(1-u)**2, turn=(TAU*3-index*wedge)*k;
    const at=Math.round(-turn/wedge);
    const result=settled?v:roulette?pockets[(at%n+n)%n]:(at%n+n)%n+1;
    const cx=180;
    g.save();g.translate(cx,165);
    oval(0,0,148,148,brass(-148,296),ink,6);
    oval(0,0,137,137,'#1a1712',ink,3);
    g.save();if(!spinner)g.rotate(turn);
    for(let i=0;i<n;i++){
      const digit=roulette?pockets[i]:i+1;
      const hot=digit===goal;
      const c=(!roulette&&hot)||digit===0?'#305747':i%2?'#7c3229':spinner?'#1e3b35':'#151b19';
      g.beginPath();g.moveTo(0,0);g.arc(0,0,126,-TAU/4-wedge/2,-TAU/4+wedge/2);g.closePath();
      paint(c,hot?gold:'#c9af81',hot?4:roulette?1.25:3);
      text(digit,0,roulette?-111:spinner?-90:-98,roulette?18:spinner?45:36,hot?gold:cream,roulette?17:57);
      if(type==='wheel')text((hot?8:[0,1,0,2,0,1,0,3][i])+'×',0,-63,24,gold,40);
      if(!roulette)lamp(0,-137,7,hot?cream:gold);
      g.rotate(wedge);
    }
    if(roulette){
      oval(0,0,99,99,'#0003',gold,2);
      oval(0,0,69,69,brass(-69,138),ink,3);
      oval(0,0,60,60,'#663531',ink,2);
      for(let j=0;j<4;j++){
        box(-4,-54,8,40,3,gold);lamp(0,-48,10,brass(-56,18));g.rotate(TAU/4);
      }
    }
    g.restore();
    if(spinner){
      g.save();g.rotate(-turn);
      shape([-12,-24,0,-79,12,-24,10,46,-10,46],brass(-79,125),ink,4);
      g.restore();
    }else if(roulette){
      const a=-TAU*3*k, r=134-51*smooth((u-.57)/.4)+Math.sin(u*TAU*7)*9*(1-u);
      lamp(r*Math.sin(a),-r*Math.cos(a),11,'#fffefe');
    }else shape([-21,-143,21,-143,0,-112],gold,ink,3);
    oval(0,0,35,35,brass(-35,70),ink,4);
    skull(0,0,.92,ink,gold);
    g.restore();
    for(let j=0;j<5;j++){
      const w=102-j*6;
      box(445-w,90+j*38,2*w,21,6,brass(90+j*38,21),ink,3);
    }
    oval(445,165,96,96,brass(69,192),ink,6);
    oval(445,165,85,85,fade(80,170,'#1e1714','#482a21','#1b1411'),ink,3);
    text(result,445,175,108,paid?mint:cream,143);
  }
  function ladder(){
    const lit=Math.floor(smooth(u)*v);
    for(let i=1;i<=6;i++){
      const y=330-i*47;
      const hot=i===goal, on=i<=lit, target=paid?mint:gold;
      box(141,y-20,298,40,8,on?fade(y-20,40,'#e3ca91','#966234'):hot?'#584118':'#502422',hot?target:on?gold:'#b66945',hot?5:3);
      text(i,mid,y+4,41,hot&&paid?mint:cream,110);
      for(const s of [-1,1]){
        lamp(mid+s*175,y,15,hot?target:on?gold:'#63322d');
        if(i===lit)shape([mid+s*247,y-21,mid+s*199,y,mid+s*247,y+21],gold,ink,4);
        if(hot)star(mid+s*111,y,16,target);
      }
    }
  }
  function lanes(){
    for(let i=1;i<=5;i++){
      const x=lane(i), hot=i===goal, selected=settled&&v===i;
      const mark=selected?(paid?mint:cream):hot?gold:'#92704e';
      box(x-48,252,96,55,8,hot?'#3c3420':'#131d1b',mark,selected?8:4);
      text(i,x,284,49,hot||selected?mark:cream,66);
      if(selected)shape([x-16,241,x+16,241,x,264],mark,ink,2);
    }
  }
  function rolling(path){
    const here=t=>{
      const n=path.length-1, a=Math.min(n-1,Math.floor(t*n)), f=t*n-a;
      const [x,y]=path[a],[xx,yy]=path[a+1];
      return [x+(xx-x)*f,y+(yy-y)*f-18*Math.sin(f*Math.PI)];
    };
    for(let i=6;i>0;i--){
      const [x,y]=here(clamp(u-i*.012));
      oval(x,y,15-i,15-i,'#ccddc455');
    }
    const [x,y]=here(u);
    lamp(x,y,17,fade(y-17,34,'white','#acccbd','#345748'));
  }
  function pachinko(){
    const x=lane(v), sign=v===5?-1:1;
    const path=[[x,38]];
    for(let j=0;j<5;j++){
      const y=68+j*33;
      for(let a=j%2?70:125;a<=510;a+=110)lamp(a,y,9,brass(y-9,18));
      path.push([x+(j%2?0:sign*55),y+1]);
    }
    path.push([x,227]);
    for(let i=1;i<5;i++)box(lane(i)+51,207,8,38,4,brass(207,38));
    rolling(path);
  }
  function token(x,y,s,c=gold){
    g.save();g.translate(x,y);g.scale(1,s);
    oval(0,5,24,24,'#884421',ink,3);
    oval(0,0,24,24,brass(-25,50),ink,2);
    oval(0,0,19,19,c,'#80512b',2);
    skull(0,0,.56,'#70411e',c);g.restore();
  }
  function pusher(){
    const x=lane(v), push=Math.sin(u*Math.PI)**2;
    box(29,28,522,58+76*push,12,fade(28,140,'#291c16','#8b552b','#e3c483'),ink,4);
    for(let i=1;i<=5;i++){
      const a=lane(i);
      box(a-38,38,76,22,10,ink,i===goal?cream:gold,3);
      for(let j=0;j<4;j++){
        const y=96+j*29+push*(55-j*11);
        for(const d of [-1,1])token(a+d*24+Math.cos(i*j+d)*6,y,.63);
      }
    }
    box(18,207,544,27,7,brass(207,27),ink,3);
    for(let i=1;i<=5;i++){
      const a=lane(i);
      if(i!==v)token(a,193+push*13,.7);
      else token(a,192+push*15+(v===goal?smooth((u-.62)/.38)*35:0),.8,paid?mint:cream);
    }
    if(!settled)token(x,58+smooth(u*1.6)*106,.82,cream);
  }
  function pinball(){
    const path=[[532,215],[532,58],[437,38],[314,103],[217,72],[82,127],[225,167],[lane(v),224]];
    for(const k of [-1,1]){
      const a=mid+k*195;
      route([[a+k*47,185],[a-k*38,212-33*Math.sin(u*TAU)**4]],ink,24);
      route([[a+k*47,185],[a-k*38,212-33*Math.sin(u*TAU)**4]],gold,15);
    }
    route([[505,226],[505,78],[448,28],[330,28]],ink,17);
    route([[505,226],[505,78],[448,28],[330,28]],gold,8);
    for(const [x,y,j] of [[430,90,2],[319,58,3],[191,119,4],[81,78,5],[361,166,6]]){
      const hit=Math.abs(u*7-j)<.4;
      lamp(x,y,39,brass(y-39,78));oval(x,y,29,29,hit?gold:'#822d27',ink,4);
      star(x,y,hit?30:21,cream);
    }
    rolling(path);
  }
  function football(){
    for(let j=0;j<4;j++){
      box(19,25+j*56,542,56,0,j%2?'#305844':'#234535');
      box(19,25+j*56,542,3,0,'#d9ffdf99');
      for(let i=1;i<5;i++)box(lane(i)+52,31+j*56,5,32,0,'#c9ffd84d');
    }
    box(19,22,542,47,0,'#65312e');
    label('END ZONE',mid,47,39,400);
    box(lane(goal)-48,70,96,175,0,'#e3d58c34',paid?mint:gold,3);
    const run=smooth(u), x=mid+(lane(v)-mid)*run;
    const y=215-(v===goal?156:46)*run;
    const step=Math.round(2*Math.sin(u*TAU*3));
    for(let i=1;i<=5;i++)if(i!==goal){
      player(lane(i)+12*Math.sin(u*TAU+i),117+31*run,false,-step);
    }
    player(x,y,true,step,v===goal?0:smooth((u-.7)/.3)*1.35);
    ball(x+(v>3?-27:27),y-4,-.8);
  }
  function claw(){
    const reach=smooth(u/.39), lift=smooth((u-.5)/.5);
    const x=lane(v), y=39+92*(reach-lift), gap=57-20*smooth((u-.38)/.13)+(v===goal?0:26*smooth((u-.65)/.15));
    box(18,21,544,18,6,brass(21,18),ink,3);
    for(let j=0;j<15;j++){
      lamp(38+j*36,30,5,j%2?cream:gold);
      star(38+j*36,72+28*Math.cos(j*3.8),9,'#ffdb9766');
      oval(36+j*37,222,31,29,j%2?'#975344':'#775045',ink,3);
    }
    box(x-6,25,12,y-16,3,gold,ink,3);
    for(const d of [-1,1]){
      const p=[[x,y],[x+d*gap,y+20],[x+d*(gap+3),y+62],[x+d*(gap-11),y+75]];
      route(p,ink,15);route(p,brass(y,70),10);
    }
    lamp(x,y,16,brass(y-16,32));
    for(let i=1;i<=5;i++){
      g.save();g.translate(lane(i),191-(i===v?92*lift*(v===goal?1:1-smooth((u-.69)/.2)):0));g.scale(.56,.56);
      plush(i-1,0,0,.12*Math.sin(i+u*TAU));g.restore();
    }
  }
  function loteria(){
    const colors=['#345856','#3a6755','#d2a76a','#80433c','#7a5c57','#4c746b','#4c5659','#5e8567'];
    const red='#9a4034',tau=TAU;
    const disc=(x,y,r,...args)=>oval(x,y,r,r,...args);
    const sparkle=star;
    function path(d,fill,stroke=ink,width=2.5){
      const p=new Path2D(d);
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
    }
    function printIcon(index) {
      const gold='#d6ad62', orange='#ab6d30',leaf='#17563e';
      switch(index) {
        case 0:
          for(const [x,y] of [[70,19],[85,41],[58,46],[12,15],[22,83]])sparkle(x,y,7,cream);
          path('M54 7 C10 1 -7 65 33 86 Q70 106 92 63 C53 86 23 33 54 7Z',cream);
          path('M31 29 Q35 25 39 30 M33 36 Q36 39 40 36 M41 40 L48 49 L42 50 M43 55 L50 55 Q47 60 43 59 M29 70 Q39 80 53 82',null,ink,2);
          disc(32,50,5,'#ee7855');break;
        case 1:
          g.save();g.translate(50,50);g.rotate(.72);
          path('M-6 -19 H6 V22 H22 V31 H16 V38 H22 V47 H-6Z',gold);
          disc(0,-25,22,gold,ink,3);
          disc(0,-25,12,colors[1],ink,3);
          box(-11,-8,22,9,3,orange,ink);
          path('M-2 5 V41',null,cream,3);
          g.restore();break;
        case 2:
          path('M50 91 C33 74 -5 43 13 19 Q30 0 50 27 Q69 0 87 19 C105 43 67 74 50 91Z','#9e382e',ink,4);
          path('M18 38 Q16 22 31 22',null,'#fff2c8',5);
          path('M80 39 Q69 57 53 72 M76 51 L59 70',null,'#822036',3);
          break;
        case 3:
          path('M18 73 L8 29 L35 49 L50 15 L65 49 L92 29 L82 73Z',gold,ink,3.5);
          for(const x of [9,50,91])disc(x,x===50?15:29,6,cream,ink);
          box(17,67,66,16,4,orange,ink,3);
          for(const x of [29,50,71])disc(x,75,5,'#9ac9ae',ink);
          path('M50 34 L58 48 L50 61 L42 48Z',red);break;
        case 4:
          path('M31 69 Q18 67 20 58 C-18 -7 118 -7 80 58 Q82 67 69 69 L67 86 Q50 94 33 86Z','#fff1c9',ink,3.5);
          for(const x of [34,66]) {
            for(let i=0;i<8;i++)disc(x+Math.cos(i*tau/8)*12,45+Math.sin(i*tau/8)*12,4.5,red);
            disc(x,45,10,ink);disc(x,45,4,gold);
          }
          path('M50 55 L56 65 L44 65Z',ink);
          path('M33 74 Q50 80 67 74 M41 72 V86 M50 74 V88 M59 72 V86',null,ink,2.4);
          sparkle(50,23,10,red);break;
        case 5:
          g.save();g.translate(50,50);
          for(let j=0;j<14;j++) {
            path('M-7 -25 L0 -48 L7 -25Z',j%2?orange:gold,ink,1.8);g.rotate(tau/14);
          }
          disc(0,0,30,gold,ink,3);
          for(const s of [-1,1]) {disc(s*12,-5,3,ink);disc(s*17,6,5,'#eb7934');}
          path('M-9 12 Q0 20 9 12 M0 -2 L-3 5 H2',null,ink,2.3);
          g.restore();break;
        case 6:
          disc(50,15,10,orange,ink,3);disc(50,79,12,orange,ink,3);
          path('M13 77 Q29 62 25 44 C26 9 74 9 75 44 Q71 62 87 77Z',gold,ink,3);
          path('M35 50 Q32 33 46 30',null,'#fffcda',5);
          path('M23 67 H77 M62 36 Q66 51 65 60 M69 45 L69 58',null,'#8c3b20',3);
          box(11,72,78,9,3,orange,ink);
          path('M10 30 L18 38 M9 46 L17 47 M90 30 L82 38 M91 46 L83 47',null,cream,4);
          break;
        case 7:
          path('M50 93 Q48 65 61 45 M50 82 L42 87 M52 69 L61 74',null,ink,4);
          path('M50 77 Q22 85 10 56 Q39 53 50 77Z M50 83 Q88 84 92 55 Q68 56 50 83Z',leaf);
          path('M50 77 L22 63 M50 83 L81 64',null,'#c7e276',2);
          path('M27 31 Q16 7 45 10 Q64 2 73 23 Q92 41 65 56 Q41 69 26 46 Q12 40 27 31Z','#9f362d',ink,3);
          path('M27 31 Q51 26 60 53 M73 23 Q45 27 44 42 M35 29 Q33 15 55 19 Q65 22 51 28 L45 24',null,ink,3);
          break;
      }
    }
    for(const k of [-1,1]){
      const x=mid+k*132, n=k<0?goal-1:(v-1+Math.floor((1-u)*7))%8;
      g.save();g.translate(x,166);
      if(k>0)g.scale(.06+.94*Math.abs(Math.cos((1-u)*Math.PI*7)),1);
      box(-113,-134,226,268,11,cream,k<0?gold:paid?mint:cream,7);
      box(-102,-123,204,197,6,colors[n],ink,3);
      g.save();g.translate(-86,-109);g.scale(1.72,1.72);printIcon(n);g.restore();
      text(n+1,-83,-98,34,cream,31);
      box(-103,84,206,42,8,'#141b17');
      label(cards[n],0,106,36,195,k<0?gold:paid?mint:cream);
      g.restore();
    }
  }
  felt();
  const draw={craps:dice,roulette:wheels,wheel:wheels,spinner:wheels,ladder,pachinko,pusher,pinball,football,claw,loteria};
  draw[type]?.();
  if(['pachinko','pusher','football','claw','pinball'].includes(type))lanes();
  g.restore();
  scoreboard();
  g.restore();
}
