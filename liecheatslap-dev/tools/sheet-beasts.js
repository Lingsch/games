import { mural, pave, C } from '../src/art/kit.js'; import { B } from '../src/art/beasts.js';
const opt = { hippo:{}, scarab:{wings:1}, cobra:{disc:1}, baboon:{moon:1}, ox:{disc:1} };
export function sheet(x,w,h){ x.fillStyle=C.plaster; x.fillRect(0,0,w,h); const k=Object.keys(B), n=8, s=w/n; mural(x,w,h,1.6,'b',a=>{ k.forEach((id,i)=>a.at((i%n+.5)*s,(Math.floor(i/n)+.5)*s,s/125,0,b=>{b.k=1.25; B[id](b,opt[id]||{});})); }); x.fillStyle='#000'; x.font='13px sans-serif'; k.forEach((id,i)=>x.fillText(id,(i%n)*s+6,(Math.floor(i/n)+1)*s-6)); }
