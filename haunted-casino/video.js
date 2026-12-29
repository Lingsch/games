import {verdict} from './board.js?v=130';

// A multi-line display and a three-button stopping cabinet.
export function video(root){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 canvas.width=1100;canvas.height=444;
 canvas.setAttribute('role','img');
 canvas.style.cssText='position:absolute;inset:auto;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;border-radius:3% / 7%;';
 root.append(canvas);
 const sheet=new Image();
 let type,id,mark,target,frame,atlas,prize,lastT=0,lastWin=false,lastIdle=true;
 let result,spin=0;
 const orders=['123','132','213','231','312','321'];
 sheet.onload=()=>{if(type)draw(lastT,lastWin,lastIdle)};
 // Tint the sheet once at its original resolution. The winning row always
 // uses a single symbol, so the second surface only needs one tile.
 function tint(x,y,w,color) {
   const tile=document.createElement('canvas');
   tile.width=tile.height=w;
   const ctx=tile.getContext('2d',{alpha:false});
   ctx.fillStyle=color;ctx.fillRect(0,0,w,w);
   ctx.globalCompositeOperation='multiply';ctx.drawImage(sheet,x,y,w,w,0,0,w,w);
   return tile;
 }
 function draw(t,won,idle=false){
  lastT=t;lastWin=won;lastIdle=idle;
  const stop=type==='pachislot',n=stop?3:5,w=1080/n,h=stop?330:140;
  g.fillStyle='#100e1e';g.fillRect(0,0,1100,444);
  const seed=(id*17+1+(!idle&&result.miss?spin*5:0))%9,a=sheet.naturalWidth/3;
  const matched=won?n:result?.rig?n-1:stop?1:1+spin%2;
  if(a&&!atlas)atlas=tint(0,0,sheet.naturalWidth,'#fce6b8');
  if(a&&won&&!prize)prize=tint(a*(seed%3),a*Math.floor(seed/3),a,'#9efed6');
  for(let i=0;i<n;i++){
   const slip=!idle&&result.rig&&!stop&&i===n-1;
   const x=10+w*i,finish=stop?.42+orders[mark].indexOf(String(i+1))*.27:slip?.81:.42+i*.12;
   const anim=!idle&&t<finish;
   g.save();g.beginPath();g.rect(x+4,9,w-8,h*(stop?1:3));g.clip();
   // When the brake slips, the row appears complete until the last
   // drum descends one symbol after the others have stopped.
   const offset=anim?(t/finish*7)%1:slip?Math.max(0,Math.min(1,(t-.89)*11)):0;
   for(let j=offset?-1:0;j<(stop?1:3);j++){
    const y=9+(j+offset)*h;
    const row=stop?0:mark;
    const hit=j===row&&!idle&&!anim;
    const symbol=slip&&!anim&&j===row-1?(seed+1)%9:
      hit?(i<matched||slip?seed:(seed+1+i-matched)%9):(seed+i*4+j*2+11+(anim?Math.floor(t*15):0))%9;
    g.fillStyle=hit&&won?'#9efed6':'#fce6b8';g.fillRect(x+4,y,w-8,h-5);
    if(a){
      const bonus=hit&&won;
      g.drawImage(bonus?prize:atlas,bonus?0:a*(symbol%3),bonus?0:a*Math.floor(symbol/3),
        a,a,x+w/2-h*.45,y+.03*h,h*.9,h*.9);
    }
   }
   g.restore();
   if(stop){
    g.fillStyle='#a31d38';g.beginPath();g.roundRect(x+18,352,w-36,82,37);g.fill();
    g.strokeStyle='#ffcf6c';g.lineWidth=6;g.stroke();
    g.font='bold 58px Georgia';g.fillStyle='#ffe799';g.textAlign='center';g.fillText(orders[mark].indexOf(String(i+1))+1,x+w/2,412)
   }
  }
  const gold='#ffb321',green='#3cf4b6';
  g.lineWidth=12;
  if(!stop){
   g.strokeStyle=green;g.strokeRect(8,target*h+14,1084,h-15);
   g.strokeStyle=gold;g.strokeRect(27,mark*h+23,1046,h-34);
  }else{
   g.fillStyle='#0d1927';g.fillRect(0,0,1100,62);
   g.textAlign='center';g.font='bold 49px Georgia';g.fillStyle=green;
   g.fillText('STOP ORDER   '+orders[target].split('').join('  ›  '),550,47);
  }
  if(!idle&&t>=.96){
   g.lineWidth=10;g.strokeStyle=result.rim;g.strokeRect(5,5,1090,434);
  }
  if(idle||t===1){
   const hint=stop?'stop '+orders[target].split('').join('·'):'line '+(target+1);
   canvas.setAttribute('aria-label',setting()+' • +20% on '+hint+(idle?'':' • '+matched+' in a row • '+result.label));
  }
 }
 const setting=()=>type==='pachislot'?'Stop '+orders[mark].split('').join('·'):'Line '+(mark+1);
 return {show(kind,key){
   if(key===id&&kind===type)return;
   cancelAnimationFrame(frame);frame=0;id=key;type=['video','pachislot'].includes(kind)?kind:null;
   canvas.style.display=type?'block':'none';
   prize=null;spin=0;
   if(!type){atlas=null;return;}
   if(!sheet.src)sheet.src=new URL('./symbols.webp',import.meta.url).href;
   mark=0;target=(id*7+Math.floor(id/3))%(type==='video'?3:6);draw(0,false,true)
 },adjust(dir){if(!type||frame)return;const n=type==='video'?3:6;mark=(mark+n+dir)%n;draw(0,false,true)},setting,
 aimed:()=>!!type&&mark===target,
 play(ms,won,outcome='',wager=spin+1){if(!type)return false;cancelAnimationFrame(frame);const begin=performance.now();
 result=verdict(won,outcome);spin=wager;
 function next(t){const k=ms?Math.min(1,(t-begin)/ms):1;draw(k,won);frame=k<1?requestAnimationFrame(next):0}
 next(begin);return mark===target}}
}
