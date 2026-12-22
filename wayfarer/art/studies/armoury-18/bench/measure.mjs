import fs from 'fs';import * as F from '/home/claude/games/wayfarer/js/armfit.js';
const D=JSON.parse(fs.readFileSync('/home/claude/night/bodies.json'));
const out={};for(const k in D){const d=D[k],at={};for(const n in d.J)at[n]=d.J[n].slice(0,3);
 const t=performance.now(),M=F.measure(Float32Array.from(d.P),d.idx,d.jn,at),ms=performance.now()-t;
 console.log(k,ms.toFixed(1)+'ms','trunk',M.size.trunk.toFixed(3),'arm',M.size.arm.toFixed(3),'leg',M.size.leg.toFixed(3),'head',M.size.head.toFixed(3),'c',M.c.map(v=>+v.toFixed(3)).join(),'top',M.top.toFixed(2),'hip',M.hipx.toFixed(3),M.hipz.toFixed(3));out[k]=M}
const R=out['01-courier'];const row=v=>[...Array(8)].map((_,i)=>F.look(R.trunk,i*Math.PI/4,v).toFixed(3)).join(' ');for(let v=0;v<=1.001;v+=.125)console.log('y',(R.y0+v*(R.y1-R.y0)).toFixed(3),row(v));
for(const l of ['armL','foreL','legL','shinL'])console.log(l,[0,.25,.5,.75,1].map(v=>[0,1,2,3].map(i=>F.look(R.limb[l],i*Math.PI/2,v).toFixed(3)).join('/')).join('  '));
for(const b in R.box)console.log(b,R.box[b].map(v=>v.toFixed(3)).join(' '));
for(let v=.1;v<1;v+=.2)console.log('skull v',v.toFixed(1),[0,1,2,3,4,5,6,7].map(i=>F.look(R.skull,i*Math.PI/4,v).toFixed(3)).join(' '));
const ser=T=>({h:T.h,r:T.r,R:[...T.R].map(v=>+v.toFixed(5))});
fs.writeFileSync('/home/claude/night/ref.json',JSON.stringify({at:R.at,y0:R.y0,y1:R.y1,c:R.c,top:R.top,trunk:ser(R.trunk),skull:ser(R.skull),hat:ser(R.hat),limb:Object.fromEntries(Object.entries(R.limb).map(([k,t])=>[k,ser(t)])),box:R.box,size:R.size,hipx:R.hipx,hipz:R.hipz,ev:R.ev,eye:R.eye}));
