import {fruitShapes} from './fruit.js?v=060';
// Bonus spins are scrubbable. Only the caller's outcome fixes the final stops.
let sheet;
const pending=new Map();
function loadSymbols(canvas,type,frame,t) {
  if(!sheet) {
    sheet=new Image();
    sheet.onload=()=>{
      for(const [target,args] of pending)slotFeature(target,...args);
      pending.clear();
    };
    sheet.onerror=()=>pending.clear();
    sheet.src=new URL('./symbols.webp',import.meta.url).href;
  }
  if(!sheet.complete)pending.set(canvas,[type,frame,t]);
  else pending.delete(canvas);
}

const tau=Math.PI*2, ink='#200e1a', cream='#fff1c1', mint='#79ffdc';
const themes={
  reels:['#811d37','#230e1b'],
  fruit:['#a82927','#390914'],
  hold:['#56204e','#210f28'],
  video:['#09555a','#031921'],
  pachislot:['#8d1632','#170f1a']
};
const clamp=x=>Math.max(0,Math.min(1,x));

export function slotFeature(canvas,type,frame,t) {
  const {cols,rows,cells,lines=[],lock=[],label='',cash=0}=frame;
  const g=canvas.getContext('2d');
  const hits=new Set(lines.flat()),held=new Set(lock);
  t=clamp(t);
  loadSymbols(canvas,type,frame,t);
  const done=t===1, win=done&&hits.size>0;
  const w=912/cols,h=231/rows,top=83;
  const colors=themes[type]||themes.reels;
  g.save();
  g.setTransform(canvas.width/960,0,0,canvas.height/330,0,0);
  g.clearRect(0,0,960,330);
  g.lineJoin='round';
  g.textBaseline='middle';g.textAlign='center';
  g.imageSmoothingEnabled=true;
  function fade(y,height,...colors) {
    const p=g.createLinearGradient(0,y,0,y+height);
    colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
    return p;
  }
  const brass=(y,height)=>fade(y,height,'#fff4bb','#d9892f','#8d3919','#fff099','#e38f2a','#743115');
  function paint(fill,stroke,width=2) {
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
  }
  function box(x,y,w,h,r,color,line,n) {
    g.beginPath();g.roundRect(x,y,w,h,r);paint(color,line,n);
  }
  function disc(x,y,r,fill,line,n) {
    g.beginPath();g.arc(x,y,r,0,tau);paint(fill,line,n);
  }
  function poly(points,fill,stroke,n) {
    g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();paint(fill,stroke,n);
  }
  function text(word,x,y,size,tint,max) {
    g.font='bold '+size+'px Georgia,serif';
    g.fillStyle=ink;g.fillText(word,x,y+3,max);
    g.fillStyle=tint;g.fillText(word,x,y,max);
  }
  function sparkle(x,y,size) {
    poly([x,y-size,x+size*.25,y-size*.23,x+size*.92,y,x+size*.24,y+size*.2,x,y+size,x-size*.24,y+size*.2,x-size*.92,y,x-size*.25,y-size*.23],cream);
  }
  function star() {
    const pts=[];
    for(let j=0;j<10;j++){
      const a=j*tau/10, r=j%2?23:49;
      pts.push(r*Math.sin(a),-r*Math.cos(a)+3);
    }
    poly(pts,'#ffcf37','#4a1d15',6);
    for(let i=0;i<10;i++){
      const next=(i*2+2)%20;
      poly([0,4,pts[2*i],pts[2*i+1],pts[next],pts[next+1]],i%2?'#c55f12':'#ffed8b');
    }
    disc(0,4,12,'#74131d','#fff1a8',3);
    disc(0,4,8,'#f82330');disc(-2,1,3,cream);
  }
  function wild() {
    disc(0,0,48,brass(-48,96),ink,3);
    disc(0,0,40,fade(-40,80,'#158076','#053034','#0c6351'),ink,2);
    text('W',0,4,72,'#fff1a4',72);
  }
  const fruit=type==='fruit'?fruitShapes(g):null;
  function icon(n,x,y,size) {
    if(fruit){
      g.save();g.translate(x,y);g.scale(size/124,size/124);
      fruit.drawFruit(n%4);g.restore();return;
    }
    if(n===9||n===10) {
      g.save();g.translate(x,y);g.scale(size/100,size/100);
      if(n===9)star();else wild();
      g.restore();
    } else if(sheet.naturalWidth) {
      const a=sheet.naturalWidth/3;
      g.globalCompositeOperation='multiply';
      g.drawImage(sheet,a*(n%3),a*Math.floor(n/3),a,a,x-size/2,y-size/2,size,size);
      g.globalCompositeOperation='source-over';
    } else {
      disc(x,y,size*.31,ink);
      text(['S','C','B','G','H','F','K','D','♠'][n],x,y,size*.4,cream,size*.6);
    }
  }
  function padlock(x,y,s) {
    g.save();g.translate(x,y);g.scale(s,s);
    disc(0,0,26,ink,'#ffcf54',3);
    g.beginPath();g.arc(0,-4,9,Math.PI,tau);paint(null,cream,5);
    box(-15,-5,30,21,4,brass(-5,21));
    disc(0,2,3.7,ink);box(-1.8,3,3.6,8,1,ink);
    g.restore();
  }

  // Enamel nameplate and separate payout window.
  box(2,2,956,326,24,brass(0,330),ink,4);
  box(9,9,942,312,17,fade(9,310,...colors),ink,4);
  box(15,14,930,58,11,null,'#ecb757',2);
  box(573,14,372,58,11,'#061d22','#ecb757',2);
  for(const x of [39,550]) {
    poly([x,24,x+13,43,x,62,x-13,43],brass(24,38),ink);
    poly([x,33,x+6,43,x,54,x-6,43],mint);
  }
  text(label,295,45,48,cream,466);
  const amount=(cash>0?'+':cash<0?'−':'')+'$'+Math.abs(cash).toLocaleString('en-US',{maximumFractionDigits:20});
  if(done)text(amount,759,45,52,cash>0?mint:cream,337);
  else {
    for(let j=-2;j<=2;j++) {
      const pulse=.5+.5*Math.cos(t*tau*3-j*1.1);
      disc(759+j*43,43,7+pulse*6,pulse>.57?mint:'#16635e',ink);
    }
  }
  box(20,79,920,239,10,ink,'#ffd47e',2);

  // A moving strip passes behind each locked window. At the stop, source
  // row zero is exactly flush with the top edge, regardless of the frame rate.
  function scroll(col) {
    const stop=.58+.42*col/Math.max(1,cols-1), u=clamp(t/stop);
    const run=clamp(u/.91);
    const travel=(rows===1?6:9)+2*col;
    if(run<1)return travel*(1-run)**1.45;
    return u===1?0:-.068*Math.sin((u-.91)/.09*Math.PI);
  }
  const paper=fade(top,231,'#aa6842','#ffd99a','#fff1cc','#fff5d7','#ffe9ba','#f1c082','#914c30');
  for(let c=0;c<cols;c++) {
    const x=24+w*c;
    const remaining=scroll(c);
    for(let r=0;r<rows;r++) {
      const y=top+r*h, index=r*cols+c, fixed=held.has(index), hit=win&&hits.has(index);
      const offset=fixed?0:remaining;
      const base=Math.floor(offset), frac=offset-base;
      g.save();
      g.beginPath();g.roundRect(x+3,y+2,w-6,h-4,6);g.clip();
      g.fillStyle=rows===1?paper:fade(y,h,'#dcad6f','#fff0c3','#fff5d8','#ffe3a5','#cb9858');
      g.fillRect(x,y,w,h);
      if(hit||fixed) {
        const edge=hit?'#48e6ad':'#ffae31';
        g.fillStyle=fade(y,h,edge,hit?'#defff0':'#fff3c0',hit?'#ebfff7':'#fff5c7',edge);
        g.fillRect(x,y,w,h);
      }
      for(let k=0;k<2;k++) {
        const source=r+base+k, pos=y+h*(.5-frac+k);
        if(pos<y-h*.5||pos>=y+h*1.5)continue;
        const n=source>=0&&source<rows?cells[source*cols+c]:(source*5+c*7+cells[c]+99)%11;
        icon(n,x+w/2,pos,Math.min(w-16,h*(rows===1?.9:.88)));
      }
      if(win&&!hit) {
        g.fillStyle='rgba(45,14,22,.34)';g.fillRect(x,y,w,h);
      }
      if(rows===1) {
        for(const side of [-1,1]) {
          g.save();g.translate(x+w/2,y+h/2);g.scale(side,1);
          poly([w/2-2,-22,w/2-26,0,w/2-2,22],hit?'#008c6d':'#af162f',ink,2);
          g.restore();
        }
      }
      g.restore();
      if(hit||fixed) {
        box(x+6,y+5,w-12,h-10,8,null,hit?'#006246':'#89450d',8);
        box(x+7,y+6,w-14,h-12,7,null,hit?mint:'#ffd74c',5);
        if(hit) {
          sparkle(x+w-23,y+17,rows===1?16:10);
          if(!fixed)sparkle(x+23,y+h-17,rows===1?16:10);
        }
      }
      if(fixed)padlock(x+(rows===1?39:29),y+(rows===1?39:28),rows===1?1.03:.78);
    }
  }
  for(let c=1;c<cols;c++)box(24+c*w-2,top+1,4,229,2,brass(top,229));
  for(const x of [14,946])for(let j=0;j<8;j++) {
    const bright=done?win:(Math.floor(t*26)+j)%4===0;
    disc(x,93+j*30,5,bright?mint:'#e0a140',ink,1);
    disc(x-1,92+j*30,2,cream);
  }
  g.restore();
  if(done||t===0) {
    const names=fruit?['cherries','lemon','plum','orange']:['skull','cherries','bell','ghost','hand','fangs','crown','gem','spade','scatter','wild'];
    const results=cells.map((v,i)=>names[v]+(held.has(i)?' held':'')+(hits.has(i)?' winning':'')).join(', ');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',label+' • '+(done?amount+' • '+results:'Spinning'));
  }
}
