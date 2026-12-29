import {fruitShapes} from './fruit.js?v=060';

// The cabinet owns the meters. This layer fits only the original reel glass.
const W=992,H=400,tile=192,tau=2*Math.PI;
const ink='#0c110f',gold='#ffda79',mint='#99f6c9';
const names=['skull','cherries','bell','ghost','hand','fangs','crown','gem','spade','brass star','wild'];
const fruits=['cherries','lemon','plum','orange'];
const clamp=x=>Math.max(0,Math.min(1,x));
let sheet,atlas;
const pending=new Map();

function prepare(canvas,type,frame,t) {
  if(!sheet) {
    sheet=new Image();
    sheet.onload=()=>{
      buildAtlas();
      for(const [target,args] of pending)slotFeature(target,...args);
      pending.clear();
    };
    sheet.onerror=()=>pending.clear();
    sheet.src=new URL('./symbols.webp',import.meta.url).href;
  }
  if(!sheet.complete)pending.set(canvas,[type,frame,t]);
  else pending.delete(canvas);
  if(!atlas)buildAtlas();
}

// Bake the ink and all the fruit, star and wild artwork once. Scrolling
// a drum thereafter needs just a pair of transparent image blits per cell.
function buildAtlas() {
  atlas??=document.createElement('canvas');
  atlas.width=atlas.height=tile*4;
  const g=atlas.getContext('2d',{willReadFrequently:true});
  const {drawFruit,disc,fade,shape,text}=fruitShapes(g);
  const a=sheet.naturalWidth/3;
  for(let n=0;n<15;n++){
    const x=n%4*tile,y=Math.floor(n/4)*tile;
    if(n<9&&a){g.drawImage(sheet,n%3*a,Math.floor(n/3)*a,a,a,x,y,tile,tile);continue}
    g.save();g.translate(x+tile/2,y+tile/2);g.scale(tile/124,tile/124);
    if(n<9)text(names[n][0].toUpperCase(),0,3,73,ink,96);
    else if(n===9){
      const p=[];
      for(let j=0;j<10;j++){
        const r=j%2?27:57;
        p.push([r*Math.sin(j*tau/10),-r*Math.cos(j*tau/10)+4]);
      }
      shape('M'+p.join('L')+'Z',gold,'#38250d',9);
      for(let j=0;j<10;j++){
        shape('M0 4L'+p[j]+'L'+p[(j+1)%10]+'Z',j%2?'#aa651c':'#ffe398',null);
      }
      disc(0,4,14,'#6c2218',gold,3);
      disc(-3,0,4,'#ffe5bb');
    }else if(n===10){
      disc(0,0,54,fade(-54,108,gold,'#806334','#ffdf8e'),ink,5);
      disc(0,0,43,fade(-43,86,'#2e6350','#0d302b','#224539'),ink,3);
      text('W',0,6,75,'#fff0ba',80);
    }else drawFruit(n-11);
    g.restore();
  }
  if(!a)return;
  // Remove the paper from the same symbol sheet used on the main drums.
  const data=g.getImageData(0,0,atlas.width,atlas.height),p=data.data;
  const rowBytes=atlas.width*tile*4;
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;
    const r=p[i],g=p[i+1],b=p[i+2],v=r*.3+g*.55+b*.15;
    // The first nine tiles occupy two entire rows and one more cell.
    if(i<2*rowBytes||(i<3*rowBytes&&i/4%atlas.width<tile)){
      const m=Math.min(r,g,b),alpha=255-v*.45-m*.55;
      p[i+3]=alpha;
      if(alpha<1)continue;
      const tint=.55/alpha;
      p[i]=(r-m)*tint*229;p[i+1]=(g-m)*tint*192;p[i+2]=(b-m)*tint*136;
    }else{
      p[i]=r*.8+v*.2;p[i+1]=g*.78+v*.18;p[i+2]=b*.72+v*.14;
    }
  }
  g.putImageData(data,0,0);
}

export function slotFeature(canvas,type,frame,t) {
  const {cols,rows,cells,lines=[],lock=[],label='',cash=0}=frame;
  const g=canvas.getContext('2d'),hold=type==='hold',fruit=type==='fruit';
  t=clamp(t);prepare(canvas,type,frame,t);
  const done=t===1,win=done&&cash>0&&lines.length>0;
  const trigger=done&&!cash&&(type==='video'||type==='reels')&&lines.length===3&&lines.every(i=>cells[i]===9);
  const w=W/cols,h=H/rows;
  g.save();
  g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  g.lineJoin='round';
  g.fillStyle=ink;
  g.fillRect(0,0,W,H);
  function fade(y,height,...colors) {
    const p=g.createLinearGradient(0,y,0,y+height);
    colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
    return p;
  }
  function edge(x,y,width,height,color,weight) {
    g.beginPath();g.roundRect(x,y,width,height,7);
    g.strokeStyle=color;g.lineWidth=weight;g.stroke();
  }
  function diamond(x,y,r,color) {
    g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
    g.fillStyle=color;g.fill();g.strokeStyle=ink;g.lineWidth=3;g.stroke();
  }
  function padlock(x,y,size) {
    g.save();g.translate(x,y);g.scale(size,size);
    g.fillStyle=ink;g.beginPath();g.arc(0,0,27,0,tau);g.fill();
    g.beginPath();g.arc(0,-5,10,Math.PI,tau);g.strokeStyle=gold;g.lineWidth=5;g.stroke();
    g.fillStyle=gold;g.fillRect(-15,-5,30,21);
    g.fillStyle=ink;g.beginPath();g.arc(0,2,4,0,tau);g.fill();g.fillRect(-2,3,4,8);
    g.restore();
  }
  // Held drums never turn, including during a nudge or a respin.
  function scroll(col) {
    const u=clamp(t/(.58+.42*col/(cols-1)));
    const travel=(rows===1?6:9)+2*col;
    if(u<.91)return travel*(1-u/.91)**1.45;
    return u===1?0:-.068*Math.sin((u-.91)/.09*Math.PI);
  }
  const brass=fade(0,H,'#c6a471','#6c5133','#e4c07d','#805c33','#372a1e');
  const paper=fade(0,H,'#4d331d','#c79d63','#f5dca5','#dbb578','#51391e');
  const size=Math.min(w*.83,h*(rows===1?.77:.86));
  for(let c=0;c<cols;c++) {
    const x=w*c,remaining=scroll(c);
    if(c){g.fillStyle=brass;g.fillRect(x-2,0,4,H)}
    for(let r=0;r<rows;r++) {
      const y=r*h,index=r*cols+c,fixed=lock.includes(index),hit=win&&lines.includes(index);
      const star=trigger&&lines.includes(index),offset=fixed?0:remaining;
      const base=Math.floor(offset),frac=offset-base;
      g.save();
      g.beginPath();g.roundRect(x+5,y+3,w-10,h-6,6);g.clip();
      g.fillStyle=hold||star?'#17221e':hit?'#cdf2cd':paper;g.fillRect(x,y,w,h);
      // A hold board pays only on new stars. Empty sockets have no reel
      // symbols which might suggest a separate line win.
      if(hold){
        g.beginPath();g.arc(x+w/2,y+h/2,h*.41,0,tau);g.fillStyle='#080d0b';g.fill();
        g.lineWidth=5;g.strokeStyle=hit?mint:fixed?gold:'#534b38';g.stroke();
      }
      for(let k=0;k<2;k++) {
        const source=r+base+k,pos=y+h*(.5-frac+k);
        if(pos<y-h*.5||pos>=y+h*1.5)continue;
        const n=source>=0&&source<rows?cells[source*cols+c]:
          hold?(source%2?9:0):(source*5+c*7+cells[c]+99)%11;
        if(hold&&n!==9)continue;
        const ix=fruit?11+n%4:n;
        g.drawImage(atlas,ix%4*tile,Math.floor(ix/4)*tile,tile,tile,x+w/2-size/2,pos-size/2,size,size);
      }
      if((win||trigger)&&!hit&&!star&&!fixed) {
        g.fillStyle='#14151070';g.fillRect(x,y,w,h);
      }
      if(rows===1){
        for(const dx of [19,w-19])diamond(x+dx,y+h/2,16,hit?mint:'#8a472c');
      }
      g.restore();
      if(hit||star||fixed) {
        const light=hit?mint:star?gold:'#b39258';
        edge(x+10,y+9,w-20,h-18,ink,15);
        edge(x+10,y+9,w-20,h-18,light,8);
      }
      // The opening locks carry no cash. Only a new star stamps its prize
      // onto the glass, where it stays for every subsequent respin.
      if(hold&&frame.unit&&![0,4,8].includes(index)&&(fixed||hit)){
        const v='$'+frame.unit.toLocaleString('en-US',{maximumFractionDigits:2});
        g.textAlign='center';g.textBaseline='middle';g.font='bold 52px Georgia';
        g.fillStyle=ink;g.fillRect(x+66,y+h/2-29,w-132,62);
        g.fillStyle=hit?mint:gold;g.fillText(v,x+w/2,y+h/2+3,w-140);
      }
      if(fixed||hold&&hit)padlock(x+(rows===1?45:42),y+(rows===1?44:40),rows===1?1.1:.93);
    }
  }
  // Mark just the paying run in each row. A scatter trigger and isolated
  // hold awards never draw a payline.
  if(win&&!hold)for(let r=0;r<rows;r++){
    let count=0;
    while(count<cols&&lines.includes(r*cols+count))count++;
    if(count<3)continue;
    const y=h*(r+1)-(rows===1?33:14),left=30,right=w*count-30;
    g.fillStyle=ink;g.fillRect(left,y-8,right-left,16);
    g.fillStyle=mint;g.fillRect(left,y-4,right-left,8);
    for(let c=0;c<=count;c++)diamond(c===0?left:c===count?right:c*w,y,13,mint);
  }
  g.restore();
  if(done||t===0) {
    const results=cells.map((v,i)=>{
      if(hold&&v!==9)return 'empty';
      const symbol=(fruit?fruits:names)[v];
      return symbol+(lock.includes(i)?' held':'')+(win&&lines.includes(i)?' winning':'');
    });
    const outcome=trigger?'Free spins triggered':win?'Won $'+cash.toFixed(2):'No win';
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',label+' • '+(done?outcome+' • '+results.join(', '):'Spinning'));
  }
}
