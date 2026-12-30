// Short, pre-mixed mechanical sounds. One source per cue, no game RNG or timers.
const clips=new Map(), rate=22050, tau=2*Math.PI;
const lengths={chains:1.47,entry:1.32,jackpot:2.18,death:1.62,respawn:1.03,coins:.78,latch:.95,pins:1.24,shelf:1.28,ratchet:1.15};

function render(ctx,cue){
 const out=ctx.createBuffer(2,Math.ceil(lengths[cue]*rate),rate);
 const left=out.getChannelData(0),right=out.getChannelData(1);
 let seed=1729;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const noise=()=>rand()*2-1;
 function layer(start,len,pan,amp,wave){
   const at=Math.round(start*rate),size=Math.min(left.length-at,Math.round(len*rate));
   const l=1-Math.max(0,pan),r=1+Math.min(0,pan);
   for(let i=0;i<size;i++){
     const t=i/rate,v=amp*Math.min(1,t*2000,(size-1-i)/240)*wave(t,t/len);
     left[at+i]+=v*l;right[at+i]+=v*r
   }
 }
 // Heavy striker, followed by the short, uneven resonance of its housing.
 function clunk(at,hz,amp,pan=0){
   let rumble=0;
   layer(at,.52,pan,amp,t=>{
     const phase=tau*hz*t;
     rumble+=.13*(noise()-rumble);
     return (.6*Math.sin(phase+1-Math.exp(-t*130))+.7*rumble)*Math.exp(-t*13)
       +.34*Math.sin(phase*2.43)*Math.exp(-t*24)+noise()*Math.exp(-t*104)
   })
 }
 // A struck metal object has several independent, non-harmonic resonances.
 // Advance each sine by recurrence to keep the shower cheap on phones.
 function resonator(hz){
   const omega=tau*hz/rate,coef=2*Math.cos(omega);
   let a=-Math.sin(omega),b=0;
   return ()=>{const next=b*coef-a;a=b;b=next;return a}
 }
 function metal(at,hz,amp,pan,decay){
   const one=resonator(hz),two=resonator(hz*1.38),three=resonator(hz*2.16);
   const fall=Math.exp(-1/(rate*decay)),attack=Math.exp(-240/rate);
   let d=1,hit=1;
   layer(at,5*decay,pan,amp,()=>{
     d*=fall;hit*=attack;
     return d*(one()+.52*two()*d+.36*three()*d*d)+noise()*hit
   })
 }
 if(cue==='chains'){
   clunk(.045,172,.105);metal(.31,870,.053,.21,.04);
   clunk(.554,124,.195);metal(.56,2412,.045,-.25,.117);
   for(let i=0;i<17;i++){
     const side=i%2?1:-1;
     metal(.60+i*.026+rand()*.021,678+rand()*1681,.028+rand()*.021,side*(.1+.04*i),.05)
   }
   clunk(.99,87,.16);metal(1.06,911,.038,0,.1)
 }else if(cue==='pins'){
   clunk(0,126,.13,-.45);
   for(let i=0;i<7;i++)metal(.315+i*.093,1540+rand()*340,.043,i%2?.22:-.2,.042);
   clunk(.97,254,.1);metal(.992,1120,.046,0,.10)
 }else if(cue==='shelf'){
   clunk(0,210,.08);metal(.06,1690,.045,0,.06);
   let rumble=0;
   layer(.19,.54,0,.084,(t,u)=>{rumble+=.11*(noise()-rumble);return Math.sin(u*Math.PI)*(rumble+.35*Math.sin(t*440))});
   clunk(.62,97,.15);
   for(let i=0;i<13;i++)metal(.68+(i+rand())*.031,1210+rand()*1800,.027,noise()*.54,.05)
 }else if(cue==='ratchet'){
   // The pointer skips teeth as the wheel eases to a stop.
   for(let i=0;i<26;i++){
     const at=1-Math.cbrt(1-i/26);
     metal(at,1320+70*noise(),.043,0,.012);clunk(at,340,.025)
   }
   clunk(.96,163,.14);metal(.97,731,.056,.2,.061)
 }else if(cue==='coins'){
   for(let i=0;i<6;i++)metal(i*.047,1770+rand()*1620,.037,noise()*.6,.075)
 }else if(cue==='latch'){
   clunk(0,145,.14,-.4);clunk(.085,195,.12,.3);
   metal(.12,873,.047,0,.14);metal(.121,879,.04,0,.14)
 }else if(cue==='jackpot'){
   clunk(0,235,.11);
   metal(.065,1272,.077,0,.31);
   metal(.066,1277,.039,0,.28);
   // Coins hit the tray, then bounce once with a shorter ring.
   for(let i=0;i<33;i++){
     const at=.21+(i+rand()*.8)*.045,hz=1510+rand()*2090,pan=noise()*.74;
     metal(at,hz,.019+rand()*.02,pan,.037+rand()*.035);
     metal(at+.04+rand()*.056,hz,.013,pan,.022)
   }
 }else if(cue==='entry'){
   clunk(0,156,.16,-.3);clunk(.14,189,.12,.3);
   layer(.15,.63,0,.05,(t,u)=>Math.sin(Math.PI*u)*(
     noise()*.33+Math.sin(1520*t+2*Math.sin(65*t))*.48+Math.sin(415*t)));
   for(let i=0;i<7;i++)metal(.23+i*.072,515+rand()*250,.025,noise()*.5,.046);
   clunk(.76,72,.22);metal(.775,391,.042,0,.09)
 }else if(cue==='death'){
   clunk(0,174,.13);
   layer(.04,.76,0,.078,(t,u)=>{
     const phase=715*(1-Math.exp(-u*3.7));
     return Math.sin(Math.PI*u)*(.8*Math.sin(phase)+.3*Math.sin(phase*2.18)+.14*noise())
   });
   clunk(.71,58,.2);
   metal(.72,141,.055,0,.15)
 }else{
   layer(0,.55,0,.062,(t,u)=>u*(Math.sin(48*Math.exp(2.36*u))+.62*noise())*(1+.28*Math.sin(131*t)));
   clunk(.49,151,.14);metal(.525,853,.044,0,.065);metal(.61,1653,.029,0,.05)
 }
 clips.set(cue,out);
 return out
}

const silent=()=>{};
export function foley(ctx,cue,seconds=0){
 if(!ctx||ctx.state==='closed'||ctx.state==='interrupted'||!Object.prototype.hasOwnProperty.call(lengths,cue))return silent;
 let source;
 const stop=()=>{
   if(!source)return;
   source.onended=null;
   try{source.disconnect()}catch{}
   try{source.stop()}catch{}
   source=null
 };
 try{
   if(ctx.state==='suspended'&&!ctx.startRendering)ctx.resume().catch(stop);
   source=ctx.createBufferSource();
   source.buffer=clips.get(cue)||render(ctx,cue);
   if(seconds>0)source.playbackRate.value=1/Math.max(.42,seconds);
   source.connect(ctx.destination);
   source.onended=stop;
   source.start();
   return stop
 }catch{stop();return silent}
}
